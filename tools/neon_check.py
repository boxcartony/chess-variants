"""Scope check for a Neon build: art, rule text and new variant content only. Needs Python 3.8+; Pillow for image sizes.

Neon (in its sandbox, from the unzipped pack folder):
  python3 kit/neon_check.py . --base kit/base.json                       check only
  python3 kit/neon_check.py . --base kit/base.json --delta cv_M11_r01.zip  check, rebuild site/data, write the round zip

Claude intake thread (in the repository, on the unzipped round zip):
  python3 tools/neon_check.py /tmp/neon/in --base /tmp/neon/in/NEON_BASE.json
  python3 tools/neon_check.py /tmp/neon/in --base /tmp/neon/in/NEON_BASE.json --apply .

Seed (tools/loop.py pack does this):
  python3 tools/neon_check.py --make-base site OUT.json --run M11 --commit <sha>

BUILD is a folder holding site/ (a full site or only the changed files), data/variants.json (the variant source, next to
site/, never published) and optionally loop/. The site's data files (site/data/index.json, v/<id>.json, pieces.json) are
generated from data/variants.json by build_index.py, so they are not checked or carried; a pack made before the source
moved has it at site/data/variants.json, and that is still read.
The round zip (--delta) holds every file changed since the pack, not just this round's, so the newest zip stands alone.
--apply copies the allowed changes into REPO: new or changed images, and a field-by-field merge of data/variants.json onto
the repository's current file (fields Neon did not change keep the repository's value; locked fields are never taken).
The base file carries the pack's own copy of variants.json, so the merge does not depend on git history.
Exit code 0 = no FAIL, 1 = at least one FAIL, 2 = the tool itself broke.
"""
import argparse
import copy
import hashlib
import json
import os
import re
import subprocess
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
try:
    import check as judge  # the judge's own data rules (stdlib only on import)
except Exception:  # Neon's kit always has it; the tool still runs without
    judge = None
import build_index  # noqa: E402

# Where Neon may write, and the limits for each kind of image: (folder regex, max KB, size rule, description)
ART_RULES = [
    (re.compile(r"^site/art/pieces/[a-z0-9]+(?:-[a-z0-9]+)*\.webp$"), 90, ("square", 384, 768), "figurine render"),
    (re.compile(r"^site/art/covers/[a-z0-9]+(?:-[a-z0-9]+)*\.webp$"), 140, ("portrait34", 440, 480), "box cover"),
    (re.compile(r"^site/art/tokens/xiangqi/(?:red|black)-(?:general|advisor|elephant|horse|chariot|cannon|soldier)\.webp$"),
     40, ("square", 256, 256), "xiangqi disc token"),
    (re.compile(r"^site/art/tokens/janggi/(?:han|cho)-(?:general|guard|elephant|horse|chariot|cannon|soldier)\.webp$"),
     40, ("square", 256, 256), "janggi token"),
    (re.compile(r"^site/art/tokens/shogi/(?:king|rook|bishop|gold|silver|knight|lance|pawn|dragon|horse|prom-silver|prom-knight|prom-lance|tokin)\.webp$"),
     40, ("square", 256, 256), "shogi token"),
    (re.compile(r"^site/art/thumbs/[a-z0-9]+(?:-[a-z0-9]+)*\.webp$"), 24, ("square", 192, 192), "tree thumbnail"),
]
SOURCES = ("data/variants.json", "site/data/variants.json")  # the variant source; the second is the layout before 2026-12-13


def generated(rel):
    """Files build_index.py writes from the source: never Neon's to change, rebuilt on intake."""
    return rel in ("site/data/index.json", "site/data/pieces.json") or rel.startswith("site/data/v/")

LOOP_FILES = {"loop/ART.md", "loop/REPORT.md", "loop/CHANGELOG.md"}
IMAGE_HARD_MAX = 300 * 1024

# Fields of an existing variant that Neon may never change (the rules engine, the bot and the demos depend on them).
LOCKED_TOP = ["id", "play", "demo"]
LOCKED_SUB = {"setup": ["placement", "notation", "randomized"], "equipment": ["players", "boards", "pieces"]}
# Fields that are not visitor-facing text, so the workshop-word scan skips them.
SCAN_SKIP = {"id", "play", "verified", "sources", "art", "updated_round", "betza", "lineage", "notation", "placement", "demo"}
WORKSHOP_EXTRA = [(re.compile(r"\b(?:Gemini|Claude|placeholder)\b", re.I), "tool or placeholder word")]
CLAIM = re.compile(r"\b(?:this|the|our) (?:site|app|engine|bot|play mode)\b[^.]{0,60}\b(?:enforc\w*|checks? (?:the|every|all) rules?|knows? (?:the|every|all) rules?)|"
                   r"\benforc\w*[^.]{0,40}\b(?:by|on|in) (?:this|the|our) (?:site|app|engine|bot|board)\b", re.I)


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def walk(site_dir):
    out = {}
    for dp, dns, fs in os.walk(site_dir):
        dns.sort()
        for f in sorted(fs):
            full = os.path.join(dp, f)
            rel = "site/" + os.path.relpath(full, site_dir).replace("\\", "/")
            out[rel] = full
    return out


def locked_of(v):
    out = {k: v.get(k) for k in LOCKED_TOP}
    for sec, keys in LOCKED_SUB.items():
        out[sec] = {k: (v.get(sec) or {}).get(k) for k in keys}
    out["fairy"] = [[f.get("code"), f.get("per_side")] for f in ((v.get("equipment") or {}).get("fairy") or []) if isinstance(f, dict)]
    out["piece_betza"] = {p.get("code"): p.get("betza") for p in ((v.get("rules") or {}).get("pieces") or []) if isinstance(p, dict)}
    return out


def source_files(root):
    """The variant source(s) in a build: {rel: full path}."""
    return {rel: os.path.join(root, *rel.split("/")) for rel in SOURCES if os.path.isfile(os.path.join(root, *rel.split("/")))}


def make_base(site, out, run, commit):
    files = {rel: sha(full) for rel, full in walk(site).items()}
    src = build_index.source_path(site)
    files[os.path.relpath(src, os.path.dirname(os.path.abspath(site))).replace("\\", "/")] = sha(src)
    with open(src, encoding="utf-8") as f:
        data = json.load(f)
    base = {"run": run, "commit": commit, "files": files, "locked": {v["id"]: locked_of(v) for v in data["variants"]},
            "text": {v["id"]: text_hashes(v) for v in data["variants"]}, "seed_variants": data}
    with open(out, "w", encoding="utf-8") as f:
        json.dump(base, f, ensure_ascii=False, separators=(",", ":"))
    return base


def find_root(path):
    if any(os.path.exists(os.path.join(path, x)) for x in ("site", "data", "NEON_BASE.json")):
        return path
    entries = [e for e in os.listdir(path) if not e.startswith("__MACOSX")]
    if len(entries) == 1 and os.path.isdir(os.path.join(path, entries[0])):
        return find_root(os.path.join(path, entries[0]))
    return path


def image_info(path):
    with open(path, "rb") as f:
        head = f.read(12)
    is_webp = head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    try:
        from PIL import Image
        with Image.open(path) as im:
            return is_webp, im.size, ("A" in im.getbands())
    except ImportError:
        return is_webp, None, None
    except Exception:
        return is_webp, "unreadable", None


def check_image(rel, full, fails, warns):
    rule = next((r for r in ART_RULES if r[0].match(rel)), None)
    size = os.path.getsize(full)
    if rule is None:
        fails.append(f"{rel}: not an allowed art path (see the prompt's ART RULES: folder, lowercase-hyphen name, .webp)")
        return
    _, max_kb, (kind, lo, hi), what = rule
    if size > min(max_kb * 1024, IMAGE_HARD_MAX):
        fails.append(f"{rel}: {size // 1024} KB, a {what} may be at most {max_kb} KB")
    is_webp, dims, alpha = image_info(full)
    if not is_webp:
        fails.append(f"{rel}: not a real WebP file (renamed PNG/JPEG?)")
    if dims == "unreadable":
        fails.append(f"{rel}: the image does not open")
    elif dims is None:
        warns.append(f"{rel}: Pillow missing, size in pixels not checked")
    else:
        w, h = dims
        if kind == "square" and not (w == h and lo <= w <= hi):
            fails.append(f"{rel}: {w}x{h}, a {what} must be square, {lo}-{hi} px" if lo != hi else f"{rel}: {w}x{h}, a {what} must be {lo}x{lo}")
        if kind == "portrait34" and not (lo <= w <= hi and abs(h / w - 4 / 3) < 0.02):
            fails.append(f"{rel}: {w}x{h}, a {what} must be 3:4 portrait, {lo}-{hi} px wide")
        if "token" in what and alpha is False:
            warns.append(f"{rel}: no transparency; a token should be the piece alone on a transparent background")


def strings(obj, path=""):
    if isinstance(obj, str):
        yield path, obj
    elif isinstance(obj, list):
        for i, x in enumerate(obj):
            yield from strings(x, f"{path}[{i}]")
    elif isinstance(obj, dict):
        for k, x in obj.items():
            if k in SCAN_SKIP:
                continue
            yield from strings(x, f"{path}.{k}" if path else k)


def short_hash(s):
    return hashlib.sha1(s.encode("utf-8")).hexdigest()[:10]


def text_hashes(v):
    return {path: short_hash(s) for path, s in strings(v)}


def text_issues(v, old):
    """Workshop words and enforcement claims in visitor-facing text that Neon wrote or changed (old: path -> hash at pack time)."""
    out = []
    rx = (judge.WORKSHOP if judge else []) + WORKSHOP_EXTRA
    for path, s in strings(v):
        if old.get(path) == short_hash(s):
            continue  # unchanged since the pack: not Neon's text
        for r, what in rx:
            m = r.search(s)
            if m:
                out.append(f"{v.get('id')}.{path}: {what} ('...{s[max(0, m.start() - 20):m.end() + 20]}...')")
        m = CLAIM.search(s)
        if m:
            out.append(f"{v.get('id')}.{path}: claims rules enforcement ('...{s[max(0, m.start() - 20):m.end() + 20]}...'): "
                       "only a thread that proves it may say so")
    return out


def art_paths(v):
    art = v.get("art") or {}
    for k in ("cover", "thumb"):
        if art.get(k):
            yield f"art.{k}", art[k]
    for f in (v.get("equipment") or {}).get("fairy") or []:
        if isinstance(f, dict) and f.get("art"):
            yield f"fairy {f.get('code')}.art", f["art"]


def check_variants(build_site, path, base, fails, warns):
    rel = os.path.relpath(path, os.path.dirname(os.path.abspath(build_site))).replace("\\", "/")
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except Exception as ex:
        fails.append(f"{rel} does not parse: {ex}")
        return None
    vs = data.get("variants") if isinstance(data, dict) else None
    if not isinstance(vs, list):
        fails.append(f"{rel}: no variants list")
        return None
    ids = [v.get("id") for v in vs if isinstance(v, dict)]
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        fails.append(f"variants.json: duplicate ids {dup}")
    locked = base["locked"]
    gone = sorted(set(locked) - set(ids))
    if gone:
        fails.append(f"variants.json: variant(s) removed {gone}: never delete variants")
    new = []
    for i, v in enumerate(vs):
        if not isinstance(v, dict):
            fails.append(f"variants[{i}] is not an object")
            continue
        vid = v.get("id")
        if judge:
            for e in judge.validate_variant(v, i):
                fails.append(f"variants.json: {e}")
        if vid in locked:
            now = locked_of(v)
            for k, was in locked[vid].items():
                if now.get(k) != was:
                    fails.append(f"{vid}: locked field '{k}' changed (play, demo, placement, boards, pieces, fairy codes and betza belong to the rules engine)")
        else:
            new.append(vid)
            play = v.get("play")
            if not (isinstance(play, dict) and play.get("mode") == "free" and set(play) <= {"mode", "note"}):
                fails.append(f"{vid}: a new variant's play must be {{\"mode\": \"free\"}} (optionally with a note); enforcement is proven by a thread")
            if "demo" in v:
                fails.append(f"{vid}: a new variant may not carry a demo (demos are replayed by the rules engine; a thread adds them)")
            if len([s for s in v.get("sources") or [] if isinstance(s, dict) and str(s.get("url", "")).startswith("https://")]) < 2:
                fails.append(f"{vid}: a new variant needs at least 2 https sources")
        for where, rel in art_paths(v):
            if not isinstance(rel, str) or rel.startswith("/") or not rel.startswith("art/"):
                fails.append(f"{vid}: {where} {rel!r} must be a relative path starting art/")
            elif not (os.path.exists(os.path.join(build_site, *rel.split("/"))) or ("site/" + rel) in base["files"]):
                fails.append(f"{vid}: {where} points at {rel}, which does not exist")
        fails.extend(text_issues(v, base.get("text", {}).get(vid, {})))
    if new:
        warns.append(f"new variants: {', '.join(new)}")
    return data


def changed_files(root, base):
    site = os.path.join(root, "site")
    full_build = os.path.isfile(os.path.join(site, "index.html"))
    changes, deleted = {}, []
    files = walk(site) if os.path.isdir(site) else {}
    files.update(source_files(root))
    for rel, full in files.items():
        if base["files"].get(rel) != sha(full):
            changes[rel] = full
    if full_build:
        deleted = sorted(set(base["files"]) - set(files))
    return changes, deleted


def run_check(root, base):
    fails, warns = [], []
    changes, deleted = changed_files(root, base)
    for rel in deleted:
        if not generated(rel) and rel not in SOURCES:
            fails.append(f"{rel}: deleted (never delete published files)")
    art = 0
    for rel, full in sorted(changes.items()):
        if rel in SOURCES or generated(rel):
            continue
        if rel.startswith("site/art/"):
            if rel in base["files"]:
                fails.append(f"{rel}: replaces an existing image; give the new render a new file name (see loop/ART.md)")
            check_image(rel, full, fails, warns)
            art += 1
        else:
            fails.append(f"{rel}: outside Neon's scope (only site/art/** images and data/variants.json may change)")
    data = None
    src = next((rel for rel in SOURCES if rel in changes), None)
    if src:
        data = check_variants(os.path.join(root, "site"), changes[src], base, fails, warns)
    for rel in sorted(os.listdir(os.path.join(root, "loop"))) if os.path.isdir(os.path.join(root, "loop")) else []:
        if f"loop/{rel}" not in LOOP_FILES:
            warns.append(f"loop/{rel}: ignored (only ART.md, REPORT.md and CHANGELOG.md travel back)")
    return fails, warns, changes, data, art


def write_delta(root, changes, base, out):
    changes = {rel: full for rel, full in changes.items() if not generated(rel)}  # rebuilt on intake
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for rel, full in sorted(changes.items()):
            z.write(full, rel)
        for rel in sorted(LOOP_FILES):
            full = os.path.join(root, *rel.split("/"))
            if os.path.isfile(full):
                z.write(full, rel)
        z.writestr("NEON_BASE.json", json.dumps(base, ensure_ascii=False, separators=(",", ":")))
    return len(changes)


# ------------------------------------------------------------------ intake: merge into the repository
def get(d, path):
    for k in path:
        if not isinstance(d, dict) or k not in d:
            return None
        d = d[k]
    return d


def put(d, path, value):
    for k in path[:-1]:
        d = d.setdefault(k, {})
    d[path[-1]] = value


def editable_paths(v):
    for k in v:
        if k in LOCKED_TOP:
            continue
        if k in ("setup", "equipment", "rules", "art") and isinstance(v[k], dict):
            for kk in v[k]:
                if kk in LOCKED_SUB.get(k, []) or (k, kk) in (("equipment", "fairy"), ("rules", "pieces")):
                    continue
                yield (k, kk)
        else:
            yield (k,)


def merge_list_by_code(repo_list, seed_list, neon_list, keys, vid, where, conflicts):
    """Take Neon's changes to some keys of a list of {code: ...} entries, matched by code."""
    seed_by = {x.get("code"): x for x in seed_list or []}
    neon_by = {x.get("code"): x for x in neon_list or []}
    changed = 0
    for x in repo_list or []:
        c = x.get("code")
        s, n = seed_by.get(c), neon_by.get(c)
        if s is None or n is None:
            continue
        for k in n:
            if k not in keys or n.get(k) == s.get(k):
                continue
            if x.get(k) == s.get(k):
                x[k] = n[k]
                changed += 1
            else:
                conflicts.append(f"{vid}.{where}[{c}].{k}: changed in the repository too; kept the repository's")
    return changed


def apply(root, base, repo, seed_full):
    changes, _ = changed_files(root, base)
    copied, conflicts = [], []
    repo_files = walk(os.path.join(repo, "site"))
    for rel, full in sorted(changes.items()):
        if not rel.startswith("site/art/"):
            continue
        dest = os.path.join(repo, *rel.split("/"))
        if rel in repo_files and base["files"].get(rel) and sha(dest) != base["files"][rel]:
            conflicts.append(f"{rel}: changed in the repository since the pack; kept the repository's")
            continue
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(full, "rb") as s, open(dest, "wb") as d:
            d.write(s.read())
        copied.append(rel)
    fields = added = 0
    src = next((rel for rel in SOURCES if rel in changes), None)
    if src:
        with open(changes[src], encoding="utf-8") as f:
            neon = json.load(f)
        vpath = os.path.join(repo, "data", "variants.json")
        with open(vpath, encoding="utf-8") as f:
            cur = json.load(f)
        seed_by = {v["id"]: v for v in seed_full["variants"]}
        cur_by = {v["id"]: v for v in cur["variants"]}
        for nv in neon["variants"]:
            vid = nv["id"]
            if vid not in seed_by:
                if vid in cur_by:
                    conflicts.append(f"{vid}: new in Neon's build but the repository already has it; kept the repository's")
                else:
                    cur["variants"].append(copy.deepcopy(nv))
                    added += 1
                continue
            sv, rv = seed_by[vid], cur_by.get(vid)
            if rv is None:
                conflicts.append(f"{vid}: no longer in the repository; Neon's edits dropped")
                continue
            for path in editable_paths(nv):
                n, s = get(nv, path), get(sv, path)
                if n == s:
                    continue
                if get(rv, path) == s:
                    put(rv, path, copy.deepcopy(n))
                    fields += 1
                else:
                    conflicts.append(f"{vid}.{'.'.join(path)}: changed in the repository too; kept the repository's")
            fields += merge_list_by_code((rv.get("equipment") or {}).get("fairy"), (sv.get("equipment") or {}).get("fairy"),
                                         (nv.get("equipment") or {}).get("fairy"), {"art", "name", "substitutes"}, vid, "equipment.fairy", conflicts)
            fields += merge_list_by_code((rv.get("rules") or {}).get("pieces"), (sv.get("rules") or {}).get("pieces"),
                                         (nv.get("rules") or {}).get("pieces"), {"name", "moves"}, vid, "rules.pieces", conflicts)
        with open(vpath, "w", encoding="utf-8") as f:
            json.dump(cur, f, ensure_ascii=False, separators=(",", ":"))
        build_index.build(os.path.join(repo, "site"))
    for rel in sorted(LOOP_FILES):
        src = os.path.join(root, *rel.split("/"))
        if os.path.isfile(src):
            with open(src, "rb") as s, open(os.path.join(repo, *rel.split("/")), "wb") as d:
                d.write(s.read())
    return copied, fields, added, conflicts


def seed_variants(base, repo):
    if isinstance(base.get("seed_variants"), dict):
        return base["seed_variants"]
    if not base.get("commit"):
        raise SystemExit("--apply needs the pack's commit in the base file")
    for rel in SOURCES:
        r = subprocess.run(["git", "show", f"{base['commit']}:{rel}"], cwd=repo, capture_output=True)
        if r.returncode == 0:
            return json.loads(r.stdout.decode("utf-8"))
    raise SystemExit(f"git show {base['commit']}:data/variants.json failed: {r.stderr.decode(errors='replace')}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("build", nargs="?")
    ap.add_argument("--base")
    ap.add_argument("--delta")
    ap.add_argument("--apply")
    ap.add_argument("--make-base", nargs=2, metavar=("SITE", "OUT"))
    ap.add_argument("--run", default="")
    ap.add_argument("--commit", default="")
    a = ap.parse_args()
    if a.make_base:
        b = make_base(a.make_base[0], a.make_base[1], a.run, a.commit)
        print(f"base: {len(b['files'])} files, {len(b['locked'])} variants")
        return 0
    if not (a.build and a.base):
        ap.error("give BUILD and --base")
    with open(a.base, encoding="utf-8") as f:
        base = json.load(f)
    root = find_root(a.build)
    seed_full = seed_variants(base, a.apply) if a.apply else None
    if a.delta:
        build_index.build(os.path.join(root, "site"))
    fails, warns, changes, data, art = run_check(root, base)
    print(f"Neon scope check against pack {base.get('run') or '?'}: {len(changes)} changed file(s), {art} image(s)")
    for w in warns:
        print(f"  WARN {w}")
    for e in fails:
        print(f"  FAIL {e}")
    print(f"{'FAIL' if fails else 'PASS'}: {len(fails)} problem(s), {len(warns)} warning(s)")
    if fails:
        return 1
    if a.delta:
        n = write_delta(root, changes, base, a.delta)
        print(f"Wrote {a.delta}: {n} changed file(s) since the pack, plus loop/ART.md, REPORT.md, CHANGELOG.md")
    if a.apply:
        copied, fields, added, conflicts = apply(root, base, a.apply, seed_full)
        print(f"Applied to {a.apply}: {len(copied)} image(s), {fields} field(s) in existing variants, {added} new variant(s); site/data rebuilt")
        for c in conflicts:
            print(f"  CONFLICT {c}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except SystemExit:
        raise
    except Exception as ex:  # the tool broke, not the build
        print(f"neon_check broke: {ex!r}")
        sys.exit(2)
