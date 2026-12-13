"""The judge. Checks one build (a folder holding site/ and loop/) and writes a scorecard.

python check.py BUILD_DIR --out OUT_DIR [--no-browser] [--intercept] [--repo] [--chrome PATH]

--intercept serves the site to the browser by request interception on https://cv.test/chess-variants/
instead of a local web server (for sandboxes that block local HTTP). Pinned CDN files are served from
kit/vendor when present, so the checker also runs offline.
--repo checks a repository working tree (the folder holding site/, loop/, tools/...) and skips the zip-layout gate.
--chrome uses that browser binary; without it the checker falls back to $CHROME_PATH when Playwright has no browser.

Exit code 0 = every hard gate passed, 1 = a hard gate failed, 2 = the checker itself broke.
Writes OUT_DIR/SCORECARD.md, OUT_DIR/scorecard.json and OUT_DIR/shots/*.png.
Needs only the Python standard library, plus Playwright with Chromium for the browser gates
(py -m pip install playwright ; py -m playwright install chromium).
"""
import argparse
import json
import os
import re
import sys
import time
import traceback

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import serve  # noqa: E402
import check_play  # noqa: E402
import build_index  # noqa: E402

ALLOWED_LOOP = {"BACKLOG.md", "CHANGELOG.md", "REPORT.md", "MOONSHOTS.md"}
ALLOWED_HOSTS = {"cdn.jsdelivr.net", "cdnjs.cloudflare.com", "fonts.googleapis.com", "fonts.gstatic.com"}
SITE_MAX = 60 * 1024 * 1024
ENGINE_MAX = 15 * 1024 * 1024
IMAGE_MAX = 300 * 1024
IMAGE_EXT = (".webp", ".png", ".jpg", ".jpeg", ".gif", ".avif")
FILE_MAX = 1024 * 1024
HOME_MAX = 600 * 1024
MIN_VARIANTS = 10
TARGET_VARIANTS = 100
SET = {"K": 2, "Q": 2, "R": 4, "B": 4, "N": 4, "P": 16}  # one standard set, both colours
SHAPES = {"square", "points", "hex", "cross", "circular", "other"}
SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
SQ = re.compile(r"^([a-z])(\d{1,2})$")


# ---------------------------------------------------------------- results
class Card:
    def __init__(self):
        self.hard = []   # (id, name, ok, detail)
        self.soft = []   # (id, name, score 0..1, detail)
        self.warn = []
        self.shots = []

    def h(self, gid, name, ok, detail=""):
        self.hard.append((gid, name, bool(ok), detail))

    def s(self, gid, name, score, detail=""):
        self.soft.append((gid, name, max(0.0, min(1.0, score)), detail))

    @property
    def passed(self):
        return all(ok for _, _, ok, _ in self.hard)

    @property
    def soft_pct(self):
        return round(100 * sum(x[2] for x in self.soft) / len(self.soft)) if self.soft else 0


def short(items, n=12):
    items = list(items)
    more = f" ... and {len(items) - n} more" if len(items) > n else ""
    return "; ".join(str(i) for i in items[:n]) + more


# ---------------------------------------------------------------- layout
def find_root(path):
    """The folder that holds site/index.html (tolerates one wrapping folder)."""
    if os.path.isfile(os.path.join(path, "site", "index.html")):
        return path
    entries = [e for e in os.listdir(path) if not e.startswith("__MACOSX")]
    if len(entries) == 1 and os.path.isdir(os.path.join(path, entries[0])):
        return find_root(os.path.join(path, entries[0]))
    return path


TOLERATED = {"NOTES.md", "RUN.txt", "shots", "kit", "loop/SCORECARD.md"}  # pack inputs echoed back: ignored, not installed


def check_layout(root, card, repo=False):
    if repo:
        card.h("H1", "zip holds only site/**, data/variants.json and loop/{MOONSHOTS,BACKLOG,CHANGELOG,REPORT}.md", True,
               "repo mode: checking a working tree, zip layout not judged")
        site = os.path.join(root, "site")
        has_index = os.path.isfile(os.path.join(site, "index.html"))
        card.h("H2", "site/index.html exists and the placeholder is gone",
               has_index and not os.path.exists(os.path.join(site, "PLACEHOLDER.txt")), "ok" if has_index else "missing site/index.html")
        return site
    bad = []
    for e in os.listdir(root):
        p = os.path.join(root, e)
        if e == "site" and os.path.isdir(p):
            continue
        if e == "data" and os.path.isdir(p):
            bad += ["data/" + f for f in os.listdir(p) if f != "variants.json"]
            continue
        if e == "loop" and os.path.isdir(p):
            for f in os.listdir(p):
                if "loop/" + f in TOLERATED:
                    card.warn.append(f"loop/{f} was in the zip (ignored)")
                elif f not in ALLOWED_LOOP:
                    bad.append("loop/" + f)
            continue
        if e in TOLERATED or e.startswith("__MACOSX"):
            card.warn.append(f"{e} was in the zip (ignored)")
            continue
        bad.append(e)
    card.h("H1", "zip holds only site/**, data/variants.json and loop/{MOONSHOTS,BACKLOG,CHANGELOG,REPORT}.md", not bad, short(bad) if bad else "ok")
    site = os.path.join(root, "site")
    has_index = os.path.isfile(os.path.join(site, "index.html"))
    placeholder = os.path.exists(os.path.join(site, "PLACEHOLDER.txt"))
    card.h("H2", "site/index.html exists and the placeholder is gone", has_index and not placeholder,
           "missing site/index.html" if not has_index else ("site/PLACEHOLDER.txt still there" if placeholder else "ok"))
    if not os.path.isfile(os.path.join(root, "loop", "REPORT.md")):
        card.warn.append("loop/REPORT.md is missing")
    return site


# ---------------------------------------------------------------- data
def is_int(x):
    return isinstance(x, int) and not isinstance(x, bool)


def validate_variant(v, i):
    e = []
    tag = v.get("id", f"#{i}") if isinstance(v, dict) else f"#{i}"
    if not isinstance(v, dict):
        return [f"{tag}: not an object"]

    def need(key, typ, cond=None, msg=""):
        val = v.get(key, None)
        if key not in v or not isinstance(val, typ) or (cond and not cond(val)):
            e.append(f"{tag}.{key} {msg or 'missing or wrong type'}")
            return None
        return val

    vid = need("id", str, lambda s: bool(SLUG.match(s)), "must be a lowercase slug")
    need("name", str, lambda s: s.strip() != "")
    need("aka", list)
    need("tagline", str, lambda s: 0 < len(s) <= 120, "must be 1-120 characters")
    need("family", str, lambda s: s.strip() != "")
    if "year" not in v or not (v["year"] is None or is_int(v["year"])):
        e.append(f"{tag}.year must be a number or null")
    if "creator" not in v or not (v["creator"] is None or isinstance(v["creator"], str)):
        e.append(f"{tag}.creator must be a string or null")
    need("origin", str)
    need("why_created", str, lambda s: len(s.strip()) >= 200, "must be at least 200 characters")
    need("sets_apart", str, lambda s: len(s.strip()) >= 150, "must be at least 150 characters")
    need("reasons_to_play", list, lambda a: len([x for x in a if isinstance(x, str) and x.strip()]) >= 3, "needs at least 3 reasons")
    need("best_for", list)
    d = need("difficulty", dict)
    if d is not None:
        for k in ("learn", "depth"):
            if not (is_int(d.get(k)) and 1 <= d[k] <= 5):
                e.append(f"{tag}.difficulty.{k} must be 1-5")
    m = need("minutes", dict)
    if m is not None and not (is_int(m.get("min")) and is_int(m.get("max")) and 0 < m["min"] <= m["max"]):
        e.append(f"{tag}.minutes needs min <= max, both positive")

    eq = need("equipment", dict)
    fairy_codes = set()
    board0 = None
    if eq is not None:
        p = eq.get("players")
        if not (isinstance(p, dict) and is_int(p.get("min")) and is_int(p.get("max")) and 1 <= p["min"] <= p["max"]):
            e.append(f"{tag}.equipment.players needs min <= max")
        for key in ("boards", "alt_boards"):
            bl = eq.get(key)
            if not isinstance(bl, list):
                e.append(f"{tag}.equipment.{key} must be a list")
                continue
            for j, b in enumerate(bl):
                if not (isinstance(b, dict) and b.get("shape") in SHAPES):
                    e.append(f"{tag}.equipment.{key}[{j}].shape must be one of {sorted(SHAPES)}")
                    continue
                if b["shape"] in ("square", "points") and not (is_int(b.get("files")) and is_int(b.get("ranks")) and b["files"] > 0 and b["ranks"] > 0):
                    e.append(f"{tag}.equipment.{key}[{j}] needs files and ranks")
                if not (is_int(b.get("count")) and b["count"] >= 1):
                    e.append(f"{tag}.equipment.{key}[{j}].count must be 1 or more")
                if key == "alt_boards" and not isinstance(b.get("how"), str):
                    e.append(f"{tag}.equipment.alt_boards[{j}].how missing")
        if isinstance(eq.get("boards"), list) and eq["boards"]:
            board0 = eq["boards"][0] if isinstance(eq["boards"][0], dict) else None
        if not (is_int(eq.get("standard_sets")) and eq["standard_sets"] >= 0):
            e.append(f"{tag}.equipment.standard_sets must be 0 or more")
        pcs = eq.get("pieces")
        if not isinstance(pcs, dict):
            e.append(f"{tag}.equipment.pieces must be an object of sides")
        else:
            for side, counts in pcs.items():
                if not isinstance(counts, dict) or any(k not in SET or not is_int(n) or n < 0 for k, n in counts.items()):
                    e.append(f"{tag}.equipment.pieces.{side} must map K Q R B N P to counts")
        fl = eq.get("fairy")
        if not isinstance(fl, list):
            e.append(f"{tag}.equipment.fairy must be a list")
        else:
            for j, f in enumerate(fl):
                if not (isinstance(f, dict) and isinstance(f.get("code"), str) and f["code"] and isinstance(f.get("name"), str)
                        and is_int(f.get("per_side")) and isinstance(f.get("substitutes"), list)):
                    e.append(f"{tag}.equipment.fairy[{j}] needs code, name, per_side, substitutes")
                else:
                    fairy_codes.add(f["code"])
        t = eq.get("tokens")
        if not (isinstance(t, dict) and is_int(t.get("count")) and t["count"] >= 0):
            e.append(f"{tag}.equipment.tokens needs a count")
        if not (is_int(eq.get("dice")) and eq["dice"] >= 0):
            e.append(f"{tag}.equipment.dice must be 0 or more")
        if not isinstance(eq.get("clock"), bool):
            e.append(f"{tag}.equipment.clock must be true or false")
        if not isinstance(eq.get("other"), list):
            e.append(f"{tag}.equipment.other must be a list")

    st = need("setup", dict)
    if st is not None:
        if not isinstance(st.get("randomized"), bool):
            e.append(f"{tag}.setup.randomized must be true or false")
        steps = st.get("steps")
        if not (isinstance(steps, list) and len([s for s in steps if isinstance(s, str) and s.strip()]) >= 2):
            e.append(f"{tag}.setup.steps needs at least 2 steps")
        if board0 and board0.get("shape") in ("square", "points"):
            pl = st.get("placement")
            if not (isinstance(pl, list) and pl):
                e.append(f"{tag}.setup.placement required for a {board0['shape']} board")
            else:
                files, ranks = board0.get("files", 0), board0.get("ranks", 0)
                seen = set()
                for j, x in enumerate(pl):
                    if not isinstance(x, dict):
                        e.append(f"{tag}.setup.placement[{j}] not an object")
                        continue
                    mm = SQ.match(str(x.get("sq", "")))
                    if not mm or not (ord(mm.group(1)) - 96 <= files and 1 <= int(mm.group(2)) <= ranks):
                        e.append(f"{tag}.setup.placement[{j}] square {x.get('sq')!r} is off a {files}x{ranks} board")
                    elif x["sq"] in seen:
                        e.append(f"{tag}.setup.placement square {x['sq']} used twice")
                    else:
                        seen.add(x["sq"])
                    if not (x.get("p") in SET or x.get("p") in fairy_codes):
                        e.append(f"{tag}.setup.placement[{j}] piece {x.get('p')!r} is not K Q R B N P or a fairy code")
                    if not isinstance(x.get("c"), str):
                        e.append(f"{tag}.setup.placement[{j}] needs a side c")

    r = need("rules", dict)
    if r is not None:
        if not (isinstance(r.get("summary"), str) and len(r["summary"].strip()) >= 150):
            e.append(f"{tag}.rules.summary must be at least 150 characters")
        for k in ("changes", "win"):
            if not (isinstance(r.get(k), list) and len(r[k]) >= 1):
                e.append(f"{tag}.rules.{k} needs at least 1 entry")
        dl = r.get("details")
        if not (isinstance(dl, list) and all(isinstance(x, dict) and isinstance(x.get("title"), str) and isinstance(x.get("text"), str) for x in dl) and dl):
            e.append(f"{tag}.rules.details needs at least 1 {{title, text}}")
        if not isinstance(r.get("pieces"), list):
            e.append(f"{tag}.rules.pieces must be a list (empty is fine)")
        else:
            defined = {x.get("code") for x in r["pieces"] if isinstance(x, dict)}
            missing = fairy_codes - defined
            if missing:
                e.append(f"{tag}.rules.pieces does not explain fairy piece(s) {sorted(missing)}")

    src = need("sources", list, lambda a: any(isinstance(x, dict) and str(x.get("url", "")).startswith(("http://", "https://")) for x in a),
               "needs at least 1 source with an http(s) url")
    ver = need("verified", dict)
    if ver is not None and "round" not in ver:
        e.append(f"{tag}.verified.round missing (null is fine)")
    need("status", str, lambda s: s in ("draft", "verified"), "must be draft or verified")

    # ---- optional moonshot fields (validated only when present)
    if "lineage" in v:
        ln = v["lineage"]
        if not (isinstance(ln, dict) and isinstance(ln.get("parents"), list)):
            e.append(f"{tag}.lineage needs a parents list")
        else:
            for j, par in enumerate(ln["parents"]):
                if not (isinstance(par, str) or (isinstance(par, dict) and isinstance(par.get("name"), str))):
                    e.append(f"{tag}.lineage.parents[{j}] must be a variant id or {{name, year}}")
    if "traits" in v:
        tr = v["traits"]
        if not (isinstance(tr, dict) and tr and all(is_int(x) and 1 <= x <= 5 for x in tr.values())):
            e.append(f"{tag}.traits must map names to integers 1-5")
    if "demo" in v:
        e += validate_demo(v, tag, board0, fairy_codes)
    return e


def validate_demo(v, tag, board0, fairy_codes):
    e = []
    dm = v["demo"]
    if not (isinstance(dm, dict) and isinstance(dm.get("caption"), str) and isinstance(dm.get("steps"), list) and dm["steps"]):
        return [f"{tag}.demo needs a caption and at least 1 step"]
    if not (board0 and board0.get("shape") in ("square", "points")):
        return e  # hex/cross/circular demos use their own coordinates
    files, ranks = board0.get("files", 0), board0.get("ranks", 0)

    def on_board(sq):
        m = SQ.match(str(sq))
        return bool(m) and ord(m.group(1)) - 96 <= files and 1 <= int(m.group(2)) <= ranks

    for j, st in enumerate(dm["steps"]):
        if not isinstance(st, dict):
            e.append(f"{tag}.demo.steps[{j}] not an object")
            continue
        if st.get("from") is not None and not on_board(st["from"]):
            e.append(f"{tag}.demo.steps[{j}].from {st.get('from')!r} is off the board")
        if "to" in st and st["to"] is not None and not on_board(st["to"]):
            e.append(f"{tag}.demo.steps[{j}].to {st.get('to')!r} is off the board")
        if st.get("from") is None and st.get("to") is not None and not (st.get("p") in SET or st.get("p") in fairy_codes):
            e.append(f"{tag}.demo.steps[{j}] drops on {st.get('to')} but p is not a piece code")
        for k, fx in enumerate(st.get("effects", []) or []):
            if not (isinstance(fx, dict) and isinstance(fx.get("type"), str)):
                e.append(f"{tag}.demo.steps[{j}].effects[{k}] needs a type")
            elif "sq" in fx and not on_board(fx["sq"]):
                e.append(f"{tag}.demo.steps[{j}].effects[{k}].sq {fx.get('sq')!r} is off the board")
            elif fx.get("type") == "add" and not (fx.get("p") in SET or fx.get("p") in fairy_codes):
                e.append(f"{tag}.demo.steps[{j}].effects[{k}] adds an unknown piece {fx.get('p')!r}")
    return e


def check_data(site, card):
    path = build_index.source_path(site)
    label = "data/variants.json parses; site/data is generated from it"
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        card.h("H3", label, False, "data/variants.json missing")
        return [], []
    except Exception as ex:
        card.h("H3", label, False, f"{type(ex).__name__}: {ex}")
        return [], []
    vs = data.get("variants") if isinstance(data, dict) else None
    if not isinstance(vs, list):
        card.h("H3", label, False, 'no "variants" list at the top')
        return [], []
    if os.path.abspath(path) == os.path.abspath(os.path.join(site, "data", "variants.json")):
        card.h("H3", label, False, "the source is still site/data/variants.json: move it to data/variants.json (it must not be published)")
    else:
        stale = build_index.stale(site, data)
        card.h("H3", label, not stale, short(stale) + " (run python3 tools/build_index.py)" if stale else "ok")
    errs = []
    for i, v in enumerate(vs):
        errs += validate_variant(v, i)
    ids = [v.get("id") for v in vs if isinstance(v, dict)]
    idset = set(ids)
    for v in vs:
        if not isinstance(v, dict):
            continue
        ln = v.get("lineage")
        if isinstance(ln, dict) and isinstance(ln.get("parents"), list):
            for par in ln["parents"]:
                if isinstance(par, str) and par not in idset:
                    errs.append(f"{v.get('id')}.lineage parent {par!r} is not a variant id (use {{name, year}} for waypoints)")
                if par == v.get("id"):
                    errs.append(f"{v.get('id')}.lineage lists itself as a parent")
        arts = []
        if isinstance(v.get("art"), dict):
            arts += [x for x in v["art"].values() if isinstance(x, str)]
        for f in ((v.get("equipment") or {}).get("fairy") or []):
            if isinstance(f, dict) and isinstance(f.get("art"), str):
                arts.append(f["art"])
        for a in arts:
            if a.startswith("/") or not os.path.isfile(os.path.join(site, *a.split("/"))):
                errs.append(f"{v.get('id')}: art file {a!r} missing (paths are relative to site/)")
    dup = sorted({x for x in ids if ids.count(x) > 1})
    if dup:
        errs.append(f"duplicate ids: {dup}")
    names = [v.get("name") for v in vs if isinstance(v, dict)]
    dupn = sorted({x for x in names if names.count(x) > 1 and x})
    if dupn:
        errs.append(f"duplicate names: {dupn}")
    card.h("H4", "every variant follows the data format (prompt section 4)", not errs,
           f"{len(errs)} problem(s): " + short(errs, 25) if errs else f"{len(vs)} variants ok")
    card.h("H5", f"at least {MIN_VARIANTS} variants", len(vs) >= MIN_VARIANTS, f"{len(vs)} variants")
    good = [v for v in vs if isinstance(v, dict) and isinstance(v.get("id"), str)]
    n = max(1, len(good))
    two = sum(1 for v in good if len([s for s in v.get("sources", []) if isinstance(s, dict) and s.get("url")]) >= 2)
    ver = sum(1 for v in good if v.get("status") == "verified")
    sq = [v for v in good if (v.get("equipment") or {}).get("boards") and isinstance(v["equipment"]["boards"][0], dict)
          and v["equipment"]["boards"][0].get("shape") in ("square", "points")]
    diag = sum(1 for v in sq if isinstance((v.get("setup") or {}).get("placement"), list) and v["setup"]["placement"])
    card.s("S1", f"variant count toward {TARGET_VARIANTS}", len(vs) / TARGET_VARIANTS, f"{len(vs)}")
    card.s("S2", "variants with 2+ sources", two / n, f"{two}/{len(good)}")
    card.s("S3", "variants marked verified", ver / n, f"{ver}/{len(good)}")
    card.s("S4", "square/points variants with a placement diagram", diag / max(1, len(sq)), f"{diag}/{len(sq)}")
    lin = sum(1 for v in good if isinstance(v.get("lineage"), dict))
    trt = sum(1 for v in good if isinstance(v.get("traits"), dict))
    dem = sum(1 for v in good if isinstance(v.get("demo"), dict))
    cov = sum(1 for v in good if isinstance(v.get("art"), dict) and v["art"].get("cover"))
    card.s("S12", "variants with researched lineage (evolution tree)", lin / n, f"{lin}/{len(good)}")
    card.s("S13", "variants with traits (fingerprints)", trt / n, f"{trt}/{len(good)}")
    card.s("S14", "rule-in-motion demos toward 30", dem / 30, f"{dem}")
    card.s("S15", "variants with cover art", cov / n, f"{cov}/{len(good)}")
    valid = [v for v in good if not validate_variant(v, 0)]
    return good, valid


# ---------------------------------------------------------------- files
SRC_ATTR = re.compile(r"""<(script|img|source|link|iframe|audio|video|embed)\b[^>]*?\b(src|href|srcset)\s*=\s*["']([^"']+)["']""", re.I)
LINK_REL = re.compile(r"""<link\b[^>]*\brel\s*=\s*["']([^"']+)["']""", re.I)
CSS_URL = re.compile(r"""url\(\s*["']?([^"')]+)["']?\s*\)|@import\s+["']([^"']+)["']""", re.I)
JS_IMPORT = re.compile(r"""(?:^|[;\s])(?:import|export)\s[^'"`;]*?from\s*["']([^"']+)["']|(?:^|[;\s(])import\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)""", re.M)
JS_FETCH_ABS = re.compile(r"""fetch\(\s*["'](https?://[^"']+)["']""")
JS_ROOTED = re.compile(r"""(?:fetch|register|import)\(\s*["'`](/[^/"'`][^"'`]*)["'`]""")


def host_of(url):
    m = re.match(r"^(?:https?:)?//([^/:]+)", url)
    return m.group(1).lower() if m else None


def check_files(site, card):
    total, big, bad_hosts, missing, absolute = 0, [], [], [], []
    files = []
    for dp, _, fs in os.walk(site):
        for f in fs:
            p = os.path.join(dp, f)
            size = os.path.getsize(p)
            total += size
            rel = os.path.relpath(p, site).replace("\\", "/")
            files.append(rel)
            limit = ENGINE_MAX if rel.startswith("engine/") else FILE_MAX
            if size > limit or (rel.lower().endswith(IMAGE_EXT) and size > IMAGE_MAX):
                big.append(f"{rel} ({size // 1024} KB)")

    def resolve(ref, base_rel):
        ref = ref.split("#")[0].split("?")[0].strip()
        if not ref or ref.startswith(("data:", "blob:", "mailto:", "tel:", "javascript:", "#")) or "${" in ref:
            return
        h = host_of(ref)
        if h:
            if h not in ALLOWED_HOSTS:
                bad_hosts.append(f"{base_rel}: {ref}")
            return
        if ref.startswith("/"):
            absolute.append(f"{base_rel}: {ref}")
            return
        else:
            target = os.path.normpath(os.path.join(os.path.dirname(base_rel), ref)).replace("\\", "/")
        if not os.path.isfile(os.path.join(site, target)):
            missing.append(f"{base_rel}: {ref}")

    for rel in files:
        p = os.path.join(site, rel)
        low = rel.lower()
        if not low.endswith((".html", ".htm", ".css", ".js", ".mjs")):
            continue
        try:
            text = open(p, encoding="utf-8", errors="replace").read()
        except Exception:
            continue
        if low.endswith((".html", ".htm")):
            for m in SRC_ATTR.finditer(text):
                tag, attr, val = m.group(1).lower(), m.group(2).lower(), m.group(3)
                if tag == "link":
                    whole = m.group(0)
                    rel_m = LINK_REL.search(whole)
                    kinds = (rel_m.group(1).lower() if rel_m else "")
                    if not any(k in kinds for k in ("stylesheet", "modulepreload", "preload", "icon", "manifest", "apple-touch-icon")):
                        continue
                    if "preconnect" in kinds or "dns-prefetch" in kinds:
                        continue
                if attr == "srcset":
                    for part in val.split(","):
                        resolve(part.strip().split(" ")[0], rel)
                else:
                    resolve(val, rel)
            for style in re.findall(r"<style[^>]*>(.*?)</style>", text, re.S | re.I):
                for a, b in CSS_URL.findall(style):
                    resolve(a or b, rel)
            for script in re.findall(r"<script\b[^>]*type\s*=\s*[\"']module[\"'][^>]*>(.*?)</script>", text, re.S | re.I):
                for a, b, c in JS_IMPORT.findall(script):
                    resolve(a or b or c, rel)
        elif low.endswith(".css"):
            for a, b in CSS_URL.findall(text):
                resolve(a or b, rel)
        else:
            for a, b, c in JS_IMPORT.findall(text):
                resolve(a or b or c, rel)
            for u in JS_FETCH_ABS.findall(text):
                resolve(u, rel)
            for u in JS_ROOTED.findall(text):
                absolute.append(f"{rel}: {u}")

    card.h("H6", "outside resources only from jsdelivr, cdnjs or Google Fonts", not bad_hosts, short(bad_hosts) if bad_hosts else "ok")
    probs = [f"starts with / (breaks on GitHub Pages, use a relative path): {x}" for x in absolute] + [f"missing: {x}" for x in missing]
    card.h("H7", "every local file the pages reference exists, by a relative path", not probs, short(probs) if probs else "ok")
    card.h("H8", "size: site under 60 MB, no file over 1 MB (engine/ 15 MB), no image over 300 KB", total <= SITE_MAX and not big,
           f"site {total / 1048576:.2f} MB" + (f"; too big: {short(big)}" if big else ""))
    has_manifest = any(f.endswith((".webmanifest", "manifest.json")) for f in files)
    has_sw = any(re.search(r"(^|/)(sw|service-worker|serviceworker)\.js$", f) for f in files)
    card.s("S9", "offline support (manifest + service worker files)", (has_manifest + has_sw) / 2,
           f"manifest {'yes' if has_manifest else 'no'}, service worker {'yes' if has_sw else 'no'}")


# ---------------------------------------------------------------- decider facts
def inventory_for(v):
    eq = v["equipment"]
    need = {k: 0 for k in SET}
    for side in eq.get("pieces", {}).values():
        for k, n in side.items():
            need[k] += n
    sets = eq.get("standard_sets", 0)
    spare = {k: max(0, need[k] - sets * SET[k]) for k in SET}
    sides = max(1, len(eq.get("pieces", {})) or eq["players"]["max"])
    fairy = sum(f.get("per_side", 0) for f in eq.get("fairy", [])) * sides
    return {
        "boards": [{k: b.get(k) for k in ("shape", "files", "ranks", "count")} for b in eq.get("boards", [])],
        "sets": sets, "spare": spare,
        "tokens": eq.get("tokens", {}).get("count", 0) + fairy,
        "dice": eq.get("dice", 0), "clock": eq.get("clock", False),
        "players": eq["players"]["min"],
    }


EMPTY = {"boards": [], "sets": 0, "spare": {k: 0 for k in SET}, "tokens": 0, "dice": 0, "clock": False, "players": 2}
BASIC = {"boards": [{"shape": "square", "files": 8, "ranks": 8, "count": 1}], "sets": 1, "spare": {k: 0 for k in SET},
         "tokens": 0, "dice": 0, "clock": False, "players": 2}


def needs_gear(v):
    eq = v["equipment"]
    return bool(eq.get("boards")) or eq.get("standard_sets", 0) > 0 or bool(eq.get("fairy")) or any(
        n for side in eq.get("pieces", {}).values() for n in side.values())


def has_8x8(v):
    eq = v["equipment"]
    return any(b.get("shape") == "square" and b.get("files") == 8 and b.get("ranks") == 8
               for b in eq.get("boards", []) + eq.get("alt_boards", []))


DECIDE_JS = """async (inv) => {
  if (!window.CV || typeof window.CV.decide !== 'function') return {error: 'window.CV.decide is not a function'};
  try { const r = await Promise.resolve(window.CV.decide(JSON.parse(JSON.stringify(inv))));
        return {result: Array.isArray(r) ? r.map(x => ({id: x && x.id, status: x && x.status})) : null, type: typeof r}; }
  catch (e) { return {error: String(e && e.stack || e)}; }
}"""


def check_decider(page, all_vars, variants, card):
    problems = []
    ids = [v["id"] for v in all_vars]

    def run(inv, label):
        out = page.evaluate(DECIDE_JS, inv)
        if out.get("error"):
            problems.append(f"{label}: {out['error'][:200]}")
            return None
        res = out.get("result")
        if not isinstance(res, list):
            problems.append(f"{label}: did not return an array")
            return None
        got = [x["id"] for x in res]
        if sorted(got) != sorted(ids):
            miss = sorted(set(ids) - set(got))
            extra = sorted(set(got) - set(ids))
            problems.append(f"{label}: must return each variant once (missing {miss[:5]}, unknown {extra[:5]}, {len(got)} entries for {len(ids)} variants)")
        bad = [x for x in res if x.get("status") not in ("ready", "substitute", "missing")]
        if bad:
            problems.append(f"{label}: unknown status values {sorted({str(x.get('status')) for x in bad})[:5]}")
        return {x["id"]: x.get("status") for x in res}

    r = run(EMPTY, "empty inventory")
    if r is None:
        card.h("H12", "window.CV.decide follows the contract and the three facts (prompt section 5)", False, short(problems, 6))
        return
    wrong = [v["id"] for v in variants if needs_gear(v) and r.get(v["id"]) == "ready"]
    if wrong:
        problems.append(f"fact 1 (empty inventory): marked ready although they need gear: {short(wrong, 8)}")
    if not problems:
        wrong = []
        for v in variants:
            res = run(inventory_for(v), f"exact gear for {v['id']}")
            if res is None or problems:
                break
            if res.get(v["id"]) not in ("ready", "substitute"):
                wrong.append(f"{v['id']} -> {res.get(v['id'])}")
        if wrong:
            problems.append(f"fact 2 (exactly the listed gear): not ready/substitute: {short(wrong, 8)}")
    r = run(BASIC, "one 8x8 board + one set")
    if r:
        wrong = [v["id"] for v in variants if v["equipment"].get("boards") and not has_8x8(v) and r.get(v["id"]) == "ready"]
        if wrong:
            problems.append(f"fact 3 (8x8 + one set): ready without any 8x8 board: {short(wrong, 8)}")
    card.h("H12", "window.CV.decide follows the contract and the three facts (prompt section 5)", not problems,
           short(problems, 6) if problems else "ok")


# ---------------------------------------------------------------- browser
TAP_JS = """() => {
  const els = [...document.querySelectorAll('a[href],button,[role=button],input:not([type=hidden]),select,summary,textarea')];
  let total = 0, big = 0, named = 0, named_total = 0;
  for (const el of els) {
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (r.width < 1 || r.height < 1 || cs.visibility === 'hidden' || cs.display === 'none') continue;
    const inline = el.tagName === 'A' && el.closest('p,li,td,dd,figcaption') && cs.display === 'inline';
    if (!inline) { total++; if (r.width >= 40 && r.height >= 40) big++; }
    if (el.matches('a[href],button,[role=button]')) {
      named_total++;
      const name = (el.innerText || '').trim() || el.getAttribute('aria-label') || el.getAttribute('title') ||
        el.getAttribute('aria-labelledby') || [...el.querySelectorAll('img[alt],svg title')].map(x => x.alt || x.textContent).join('').trim();
      if (name) named++;
    }
  }
  return {total, big, named, named_total};
}"""

WORKSHOP = [
    (re.compile(r"\bM\d{2}-r\d{2}\b"), "build id"), (re.compile(r"\br\d{2}\b"), "round id"),
    (re.compile(r"\bNeon\b"), "Neon"), (re.compile(r"moonshot", re.I), "moonshot"), (re.compile(r"\blab\b", re.I), "lab"),
    (re.compile(r"\bbeta\b", re.I), "beta"), (re.compile(r"\bWIP\b"), "WIP"), (re.compile(r"coming soon", re.I), "coming soon"),
    (re.compile(r"\b(TODO|TBD|FIXME)\b"), "todo"), (re.compile(r"lorem ipsum", re.I), "lorem ipsum"), (re.compile(r"\bdebug\b", re.I), "debug"),
    (re.compile(r"\bundefined\b"), "undefined"), (re.compile(r"\bNaN\b"), "NaN"), (re.compile(r"\[object Object\]"), "[object Object]"),
    (re.compile(r"\bnull\b(?! move)"), "null"),
]
FIRST_SCREEN_BUDGET = {"home": 25, "decide": 30, "variants": 40, "tree": 15, "pieces": 40, "play": 30}

WORDS_JS = """() => {
  const H = window.innerHeight; let n = 0;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode, txt = t.textContent.trim(); if (!txt) continue;
    const el = t.parentElement; if (!el) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    if (el.closest('script,style,noscript,[aria-hidden="true"]')) continue;
    const r = document.createRange(); r.selectNodeContents(t); const b = r.getBoundingClientRect();
    if (b.width < 1 || b.height < 1 || b.bottom <= 0 || b.top >= H) continue;
    n += (txt.match(/[A-Za-z0-9\u00C0-\u024F]+/g) || []).length;
  }
  return n;
}"""

OVERFLOW_JS = "(w) => Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0, window.innerWidth) - w"


def site_router(site, prefix):
    """Answer requests for https://cv.test<prefix>... from the site folder, like GitHub Pages (no rewrites)."""
    root = os.path.realpath(site)

    def handle(route):
        from urllib.parse import urlsplit, unquote
        path = unquote(urlsplit(route.request.url).path)
        if not path.startswith(prefix):
            return route.fulfill(status=404, body="outside the site")
        rel = path[len(prefix):]
        f = os.path.realpath(os.path.join(root, *[x for x in rel.split("/") if x]))
        if not (f == root or f.startswith(root + os.sep)):
            return route.fulfill(status=404, body="outside the site")
        if os.path.isdir(f):
            f = os.path.join(f, "index.html")
        if not os.path.isfile(f):
            return route.fulfill(status=404, body="not found")
        with open(f, "rb") as fh:
            body = fh.read()
        ext = os.path.splitext(f)[1].lower()
        ctype = check_play.CTYPE.get(ext) or {".woff2": "font/woff2", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
                                               ".webmanifest": "application/manifest+json", ".txt": "text/plain"}.get(ext, "application/octet-stream")
        route.fulfill(status=200, body=body, headers={"content-type": ctype})
    return handle


def interaction_shots(new_ctx, base, all_vars, card, shot_page):
    """Pictures of things that only show when touched: a swipe in progress and a rule demo two steps in."""
    ctx = new_ctx(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, service_workers="block")
    page = ctx.new_page()
    try:
        page.goto(base + "#/", wait_until="networkidle", timeout=20000)
        page.wait_for_timeout(700)
        cardel = page.locator('[data-cv="deck-card"]').first
        if cardel.count():
            b = cardel.bounding_box()
            x, y = b["x"] + b["width"] * 0.7, b["y"] + b["height"] * 0.5
            page.mouse.move(x, y)
            page.mouse.down()
            for i in range(8):
                page.mouse.move(x - i * 22, y + i * 2)
                page.wait_for_timeout(16)
            shot_page(page, "home_midswipe")
            page.mouse.up()
        else:
            card.warn.append('home: the swipe card should carry data-cv="deck-card" (for the mid-swipe screenshot)')
        demo = next((v["id"] for v in all_vars if isinstance(v.get("demo"), dict) and len(v["demo"].get("steps") or []) >= 3), None)
        if demo:
            page.goto(base + f"#/v/{demo}", wait_until="networkidle", timeout=20000)
            page.wait_for_timeout(700)
            nxt = page.locator('[data-cv="demo-next"]').first
            if nxt.count():
                nxt.scroll_into_view_if_needed()
                for _ in range(2):
                    nxt.click()
                    page.wait_for_timeout(500)
                nxt.evaluate("(el) => { el.scrollIntoView({block: 'end'}); window.scrollBy(0, 96); }")
                page.wait_for_timeout(300)
                shot_page(page, f"v-{demo}_demo_step2")
            else:
                card.warn.append('variant page: the demo Next button should carry data-cv="demo-next" (for the demo screenshot)')
        # every 3D piece model side by side (behind the curtain, so labels are fine)
        page.goto(base + "#/lab/lineup", wait_until="networkidle", timeout=20000)
        has_canvas = False
        for _ in range(16):
            page.wait_for_timeout(500)
            if page.locator("canvas").count():
                has_canvas = True
                break
        if has_canvas:
            page.wait_for_timeout(1500)
            shot_page(page, "lab_lineup_3d")
            h = page.evaluate("() => document.documentElement.scrollHeight")
            if h > 1300:
                page.evaluate("() => window.scrollTo(0, 840)")
                page.wait_for_timeout(800)
                shot_page(page, "lab_lineup_3d_more")
        else:
            card.warn.append("#/lab/lineup shows no 3D canvas (moonshot 4: every piece model in one turntable grid)")
    except Exception as ex:
        card.warn.append(f"interaction screenshots failed: {str(ex).splitlines()[0][:120]}")
    finally:
        ctx.close()


GL_ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]


def launch_browser(pw, chrome=None):
    """Playwright's own Chromium if installed; otherwise a system Chrome (cloud sessions ship one at $CHROME_PATH)."""
    import shutil
    if chrome:
        return pw.chromium.launch(executable_path=chrome, args=GL_ARGS)
    try:
        return pw.chromium.launch(args=GL_ARGS)
    except Exception as first:
        for exe in (os.environ.get("CHROME_PATH"), shutil.which("google-chrome"), shutil.which("chromium"), "/usr/bin/google-chrome"):
            if exe and os.path.isfile(exe):
                return pw.chromium.launch(executable_path=exe, args=GL_ARGS)
        raise first


def check_browser(site, all_vars, variants, out, card, intercept=False, chrome=None):
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        for gid, name in (("H9", "required routes load with no errors"), ("H10", "no sideways scrolling at 360 and 390 px"),
                          ("H11", "page hooks"), ("H12", "window.CV.decide contract")):
            card.h(gid, name, False, "Playwright is not installed: run  py -m pip install playwright ; py -m playwright install chromium")
        return
    if intercept:
        srv, origin = None, "https://cv.test"
    else:
        srv, port = serve.start(site, 0, prefix=serve.DEFAULT_PREFIX)
        origin = f"http://127.0.0.1:{port}"
    base = origin + serve.DEFAULT_PREFIX
    router = site_router(site, serve.DEFAULT_PREFIX)
    overflow_text = {"n": 0, "bad": []}

    def shot_page(page, label):
        path = os.path.join(out, "shots", f"{len(card.shots) + 1:02d}_{label}.jpg")
        try:
            page.screenshot(path=path, type="jpeg", quality=72)
            card.shots.append(os.path.basename(path))
        except Exception:
            pass
    os.makedirs(os.path.join(out, "shots"), exist_ok=True)
    pick = []
    if all_vars:
        pick = [all_vars[0]["id"]]
        if len(all_vars) > 2:
            pick.append(all_vars[len(all_vars) // 2]["id"])
        if len(all_vars) > 1:
            pick.append(all_vars[-1]["id"])
    names = {v["id"]: str(v.get("name")) for v in all_vars}
    play_id = "chess960" if "chess960" in names else (all_vars[0]["id"] if all_vars else "chess")
    routes = [("home", "#/"), ("decide", "#/decide"), ("variants", "#/variants")] + [(f"v-{i}", f"#/v/{i}") for i in pick] + [("tree", "#/tree"), ("pieces", "#/pieces"), ("play", f"#/play/{play_id}"), ("lab", "#/lab"), ("notfound", "#/no-such-page-xyz")]
    errors, overflow, hooks, taps = [], [], [], {"total": 0, "big": 0, "named": 0, "named_total": 0}
    workshop, words = [], {}
    dcl, weight = None, None
    try:
        with sync_playwright() as pw:
            browser = launch_browser(pw, chrome)

            def new_ctx(**kw):
                c = browser.new_context(**kw)
                check_play.install_routes(c)
                if intercept:
                    c.route(re.compile(r"^https://cv\.test/.*"), router)
                return c

            for width in (390, 360):
                ctx = new_ctx(viewport={"width": width, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True,
                              service_workers="block")
                page = ctx.new_page()
                log = []

                def on_console(msg, log=log):
                    if msg.type != "error":
                        return
                    url = (msg.location or {}).get("url", "") if hasattr(msg, "location") else ""
                    text = msg.text
                    if "favicon" in text or "favicon" in url:
                        return
                    if text.startswith("Failed to load resource") and url and not url.startswith(origin):
                        return
                    log.append(f"console: {text[:180]}")

                page.on("console", on_console)
                page.on("pageerror", lambda exc, log=log: log.append(f"page error: {str(exc)[:180]}"))
                page.on("response", lambda r, log=log: log.append(f"HTTP {r.status} {r.url[len(origin):]}")
                        if r.url.startswith(origin) and r.status >= 400 and "favicon" not in r.url else None)
                page.on("requestfailed", lambda r, log=log: log.append(f"request failed {r.url[len(origin):]}")
                        if r.url.startswith(origin) and "favicon" not in r.url else None)
                for label, path in routes:
                    log.clear()
                    t0 = time.time()
                    try:
                        page.goto("about:blank")
                        page.goto(base + path, wait_until="networkidle", timeout=20000)
                    except Exception as ex:
                        log.append(f"load: {str(ex).splitlines()[0][:150]}")
                    page.wait_for_timeout(600)
                    if width == 390:
                        for item in log:
                            errors.append(f"{path}: {item}")
                        try:
                            if page.evaluate(OVERFLOW_JS, width) > 1:
                                overflow.append(f"{path} @390")
                        except Exception:
                            pass
                        shot = os.path.join(out, "shots", f"{len(card.shots) + 1:02d}_{label}.jpg")
                        try:
                            page.screenshot(path=shot, type="jpeg", quality=72)
                            card.shots.append(os.path.basename(shot))
                            if label in ("variants",) or label.startswith("v-"):
                                h = page.evaluate("() => document.documentElement.scrollHeight")
                                if h > 1200:
                                    page.evaluate("() => window.scrollTo(0, Math.min(document.documentElement.scrollHeight, 900))")
                                    page.wait_for_timeout(300)
                                    shot2 = os.path.join(out, "shots", f"{len(card.shots) + 1:02d}_{label}_scrolled.jpg")
                                    page.screenshot(path=shot2, type="jpeg", quality=72)
                                    card.shots.append(os.path.basename(shot2))
                                    page.evaluate("() => window.scrollTo(0, 0)")
                        except Exception:
                            pass
                        try:
                            t = page.evaluate(TAP_JS)
                            for k in taps:
                                taps[k] += t[k]
                        except Exception:
                            pass
                        if label != "lab":
                            ov = check_play.text_overflow(page)
                            overflow_text["n"] += ov["n"]
                            overflow_text["bad"] += [f"{path} '{b}'" for b in ov["bad"]]
                        if path == "#/":
                            try:
                                nav = page.evaluate("() => { const n = performance.getEntriesByType('navigation')[0];"
                                                    " const r = performance.getEntriesByType('resource');"
                                                    " return {dcl: n ? n.domContentLoadedEventEnd : null,"
                                                    " bytes: (n ? n.encodedBodySize : 0) + r.reduce((a, x) => a + (x.encodedBodySize || 0), 0)}; }")
                                dcl, weight = nav["dcl"], nav["bytes"]
                            except Exception:
                                pass
                        if path == "#/decide":
                            if page.locator('[data-cv="decider"]').count() < 1:
                                hooks.append('#/decide has no element with data-cv="decider"')
                            if all_vars:
                                check_decider(page, all_vars, variants, card)
                        if path == "#/variants":
                            c = page.locator('[data-cv="variant-card"]').count()
                            if c != len(all_vars):
                                hooks.append(f'#/variants shows {c} data-cv="variant-card" elements for {len(all_vars)} variants')
                        if path.startswith("#/v/"):
                            vid = path[4:]
                            try:
                                h1 = page.locator("h1").first.inner_text(timeout=2000)
                            except Exception:
                                h1 = ""
                            if names.get(vid, "\0").lower() not in h1.lower():
                                hooks.append(f"{path}: <h1> is {h1[:60]!r}, should contain {names.get(vid)!r}")
                        if label != "lab":
                            try:
                                text = page.evaluate("() => document.body ? document.body.innerText : ''")
                                for rx, what in WORKSHOP:
                                    m = rx.search(text)
                                    if m:
                                        a = max(0, m.start() - 30)
                                        workshop.append(f"{path}: {what} in '...{text[a:m.end() + 30].strip()}...'".replace("\n", " "))
                                labs = page.locator('a[href*="#/lab"]').count()
                                if labs:
                                    workshop.append(f"{path}: {labs} link(s) to #/lab")
                            except Exception:
                                pass
                            key = "variant" if label.startswith("v-") else label
                            budget = FIRST_SCREEN_BUDGET.get(key, 35)
                            try:
                                words.setdefault(key, []).append((page.evaluate(WORDS_JS), budget))
                            except Exception:
                                pass
                        if label == "play":
                            has_play = page.locator('[data-cv="play"]').count() > 0
                            card.s("S18", 'play view at #/play/<id> (data-cv="play")', 1.0 if has_play else 0.0, "found" if has_play else "missing")
                        if label == "tree":
                            has_tree = page.locator('[data-cv="tree"]').count() > 0
                            card.s("S16", 'evolution tree view at #/tree (data-cv="tree")', 1.0 if has_tree else 0.0, "found" if has_tree else "missing")
                        if label == "notfound":
                            txt = page.evaluate("() => (document.body && document.body.innerText || '').trim().length")
                            card.s("S10", "unknown paths show a not-found view", 1.0 if txt > 20 else 0.0, f"{txt} characters of text")
                    else:
                        try:
                            if page.evaluate(OVERFLOW_JS, width) > 1:
                                overflow.append(f"{path} @360")
                        except Exception:
                            pass
                ctx.close()
            # CDNs blocked: the browse page must still list every variant
            ctx = new_ctx(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, service_workers="block")
            ctx.route(re.compile(r"https?://(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com)/.*"), lambda route: route.abort())
            page = ctx.new_page()
            try:
                page.goto(base + "#/variants", wait_until="networkidle", timeout=20000)
                page.wait_for_timeout(500)
                c = page.locator('[data-cv="variant-card"]').count()
                card.s("S11", "browse page works with the CDNs blocked", 1.0 if all_vars and c == len(all_vars) else 0.0, f"{c} cards")
            except Exception as ex:
                card.s("S11", "browse page works with the CDNs blocked", 0.0, str(ex)[:120])
            ctx.close()
            interaction_shots(new_ctx, base, all_vars, card, shot_page)
            check_play.run(browser, new_ctx, base, all_vars, out, card, shot_page)
            browser.close()
    finally:
        if srv:
            srv.shutdown()
    if overflow_text["n"]:
        bad = overflow_text["bad"]
        card.s("S19", "no button or link whose label spills out of its box", 1 - len(bad) / overflow_text["n"],
               (f"{len(bad)}: " + short(bad, 6)) if bad else "ok")

    card.h("H9", "required routes load with no console errors, page errors or failed local requests", not errors,
           short(errors, 10) if errors else "ok")
    card.h("H10", "no sideways scrolling at 360 and 390 px", not overflow, short(overflow) if overflow else "ok")
    card.h("H13", "front of house shows no workshop words, leaked values or #/lab links (prompt section 2b)", not workshop,
           short(workshop, 8) if workshop else "ok")
    if words:
        parts, scores = [], []
        for key, lst in words.items():
            for n, b in lst:
                scores.append(min(1.0, b / max(1, n)))
            parts.append(f"{key} {'/'.join(str(n) for n, _ in lst)} (budget {lst[0][1]})")
        card.s("S17", "first-screen words within budget (show, don't tell)", sum(scores) / len(scores), "; ".join(parts))
    card.h("H11", 'page hooks (data-cv="decider", one data-cv="variant-card" per variant, <h1> = name)', not hooks,
           short(hooks) if hooks else "ok")
    if not any(g[0] == "H12" for g in card.hard):
        card.h("H12", "window.CV.decide contract", False, "not tested: #/decide did not run or the data is broken")
    if taps["total"]:
        card.s("S5", "tap targets at least 40x40 px", taps["big"] / taps["total"], f"{taps['big']}/{taps['total']}")
    if taps["named_total"]:
        card.s("S6", "buttons and links have an accessible name", taps["named"] / taps["named_total"], f"{taps['named']}/{taps['named_total']}")
    if dcl is not None:
        card.s("S7", "home ready fast (DOMContentLoaded, local)", 1.0 if dcl <= 800 else max(0, 1 - (dcl - 800) / 2000), f"{dcl:.0f} ms")
    if weight is not None:
        card.s("S8", "home page weight under 600 KB", 1.0 if weight <= HOME_MAX else max(0, 1 - (weight - HOME_MAX) / HOME_MAX), f"{weight / 1024:.0f} KB")


# ---------------------------------------------------------------- report
def write(card, out, build):
    os.makedirs(out, exist_ok=True)
    js = {"build": build, "passed": card.passed, "soft_pct": card.soft_pct,
          "hard": [dict(id=a, name=b, ok=c, detail=d) for a, b, c, d in card.hard],
          "soft": [dict(id=a, name=b, score=round(c, 3), detail=d) for a, b, c, d in card.soft],
          "warnings": card.warn, "shots": card.shots, "checked_at": time.strftime("%Y-%m-%d %H:%M")}
    with open(os.path.join(out, "scorecard.json"), "w", encoding="utf-8") as f:
        json.dump(js, f, indent=2)
    fails = [x for x in card.hard if not x[2]]
    lines = [f"# SCORECARD: {build}", "",
             f"**{'PASS' if card.passed else 'FAIL'}**: {len(card.hard) - len(fails)}/{len(card.hard)} hard gates; soft score **{card.soft_pct}%**; checked {js['checked_at']}", ""]
    if fails:
        lines += ["## Fix these first", ""] + [f"- **{a}** {b}: {d}" for a, b, _, d in fails] + [""]
    lines += ["## Hard gates", "", "| Gate | Check | Result | Detail |", "|---|---|---|---|"]
    lines += [f"| {a} | {b} | {'PASS' if c else 'FAIL'} | {d.replace('|', '/')} |" for a, b, c, d in card.hard]
    lines += ["", "## Soft score", "", "| Id | Measure | Score | Detail |", "|---|---|---|---|"]
    lines += [f"| {a} | {b} | {round(c * 100)}% | {d.replace('|', '/')} |" for a, b, c, d in card.soft]
    if card.warn:
        lines += ["", "## Warnings", ""] + [f"- {w}" for w in card.warn]
    if card.shots:
        lines += ["", "## Screenshots (390 px wide, for the owner's eye)", ""] + [f"- shots/{s}" for s in card.shots]
    lines += ["", "The checker cannot judge beauty, copy quality or whether the rules are right. That part is the owner's job (NOTES.md)."]
    with open(os.path.join(out, "SCORECARD.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("build")
    ap.add_argument("--out", required=True)
    ap.add_argument("--name", default=None)
    ap.add_argument("--no-browser", action="store_true")
    ap.add_argument("--intercept", action="store_true", help="serve the site by request interception instead of a local server")
    ap.add_argument("--repo", action="store_true", help="check a repository working tree (skips the zip-layout gate H1)")
    ap.add_argument("--chrome", default=None, help="path to a Chrome/Chromium binary (default: Playwright's, else $CHROME_PATH)")
    a = ap.parse_args()
    card = Card()
    try:
        root = find_root(os.path.abspath(a.build))
        site = check_layout(root, card, repo=a.repo)
        all_vars, variants = check_data(site, card)
        if os.path.isdir(site):
            check_files(site, card)
        if not a.no_browser and os.path.isfile(os.path.join(site, "index.html")):
            check_browser(site, all_vars, variants, a.out, card, intercept=a.intercept, chrome=a.chrome)
    except Exception:
        card.h("X", "checker crashed", False, traceback.format_exc().splitlines()[-1])
        write(card, a.out, a.name or os.path.basename(a.build))
        traceback.print_exc()
        return 2
    write(card, a.out, a.name or os.path.basename(a.build))
    print(f"{'PASS' if card.passed else 'FAIL'}  hard {sum(1 for x in card.hard if x[2])}/{len(card.hard)}  soft {card.soft_pct}%")
    for gid, name, ok, detail in card.hard:
        if not ok:
            print(f"  FAIL {gid} {name}: {detail[:300]}")
    return 0 if card.passed else 1


if __name__ == "__main__":
    sys.exit(main())
