"""Play checks for check.py (season 3): is the in-browser game telling the truth?

H14  play honesty: every variant whose data says play.mode "enforced" proves it.
       engine "fairy-stockfish": the site's own window.CV.play.probe() must agree, move for move, with a
         Fairy-Stockfish oracle (ffish, vendored in kit/vendor) over seeded random games; the start
         position must match setup.placement; the board UI must highlight exactly the legal targets.
       engine "custom": the variant's play.tests (at least 3, one of them negative) must all pass.
       The bot's move, where the site has one, must be legal.
H15  3D play renders (#/play/<id>, the 3D toggle gives a WebGL canvas, not an apology).
H16  play boards are square-celled and fit the phone.
S19  no button or link whose label overflows its box.
S20  bot reply time at the strongest level.
S21  share of two-player grid variants with honest, enforced rules.
"""
import json
import os
import re

TOOLS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(TOOLS)
# the project keeps engines in kit/vendor; inside a pack the checker itself lives in kit/tools
VENDOR = next((d for d in (os.path.join(ROOT, "kit", "vendor", "npm"), os.path.join(ROOT, "vendor", "npm")) if os.path.isdir(d)),
              os.path.join(ROOT, "kit", "vendor", "npm"))
FFISH_PKG = "ffish-es6@0.7.10"
ORACLE = "https://cv-oracle.invalid/"
JSDELIVR = re.compile(r"^https://cdn\.jsdelivr\.net/npm/([^/]+@[^/]+)/([^?#]+)")
CTYPE = {".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".json": "application/json",
         ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".html": "text/html"}
CORS = {"access-control-allow-origin": "*", "cross-origin-resource-policy": "cross-origin"}
MOVE = re.compile(r"^([a-z])(\d{1,2})([a-z])(\d{1,2})")
DROP = re.compile(r"@([a-z])(\d{1,2})")
PREFER_UI = ["chess960", "xiangqi", "shogi", "capablanca-chess", "grand-chess", "janggi", "makruk", "atomic"]
PLIES, SEEDS = 16, (11, 29)


def vendor_file(pkg, rel):
    f = os.path.join(VENDOR, pkg, *rel.split("/"))
    return f if os.path.isfile(f) else None


def _fulfill(route, path):
    with open(path, "rb") as fh:
        body = fh.read()
    ext = os.path.splitext(path)[1].lower()
    route.fulfill(status=200, body=body, headers={"content-type": CTYPE.get(ext, "application/octet-stream"), **CORS})


def install_routes(ctx):
    """Serve pinned CDN files from kit/vendor when present (same bytes, works offline), and the oracle."""
    def cdn(route):
        m = JSDELIVR.match(route.request.url)
        f = vendor_file(m.group(1), m.group(2)) if m else None
        if f:
            return _fulfill(route, f)
        return route.continue_()

    def oracle(route):
        name = route.request.url[len(ORACLE):].split("?")[0]
        f = vendor_file(FFISH_PKG, name)
        if f:
            return _fulfill(route, f)
        return route.fulfill(status=404, body="not vendored", headers=CORS)

    ctx.route(re.compile(r"^https://cdn\.jsdelivr\.net/npm/.*"), cdn)
    ctx.route(re.compile(r"^https://cv-oracle\.invalid/.*"), oracle)


# ---------------------------------------------------------------- data rules for the play field
def board0(v):
    b = ((v.get("equipment") or {}).get("boards") or [None])[0]
    return b if isinstance(b, dict) else None


def is_grid2(v):
    b = board0(v)
    pl = ((v.get("equipment") or {}).get("players") or {})
    return bool(b and b.get("shape") in ("square", "points") and pl.get("max", 2) <= 2)


def config_name(cfg):
    m = re.search(r"^\s*\[([A-Za-z0-9_\-]+)(?::[A-Za-z0-9_\-]+)?\]", cfg or "", re.M)
    return m.group(1) if m else None


def validate_play(v):
    """Problems with v['play'] as data (prompt section 4b)."""
    tag, p, e = v.get("id"), v.get("play"), []
    if p is None:
        return e
    if not isinstance(p, dict) or p.get("mode") not in ("enforced", "free"):
        return [f"{tag}.play.mode must be enforced or free"]
    if p["mode"] == "free":
        return e
    eng = p.get("engine")
    if eng not in ("fairy-stockfish", "custom"):
        return [f'{tag}.play: enforced play needs engine "fairy-stockfish" or "custom" (or mode "free")']
    if not is_grid2(v):
        e.append(f"{tag}.play: enforced play is only checked on two-player square/points boards; use free")
    if eng == "fairy-stockfish":
        if not isinstance(p.get("engine_variant"), str) or not p["engine_variant"]:
            e.append(f"{tag}.play.engine_variant missing")
        cfg = p.get("config")
        if cfg is not None:
            nm = config_name(cfg)
            if nm != p.get("engine_variant"):
                e.append(f"{tag}.play.config section [{nm}] must be named like engine_variant {p.get('engine_variant')!r}")
            elif not nm.startswith("cv"):
                e.append(f"{tag}.play.config: name your own definitions cv<something> (e.g. [cv{tag.replace('-', '')}:chess]) so they never collide with a built-in Fairy-Stockfish variant")
    else:
        tests = p.get("tests")
        if not (isinstance(tests, list) and len(tests) >= 3):
            e.append(f"{tag}.play.tests: custom rules need at least 3 tests")
        else:
            neg = 0
            for j, t in enumerate(tests):
                if not (isinstance(t, dict) and isinstance(t.get("moves"), list) and all(isinstance(m, str) for m in t["moves"])):
                    e.append(f"{tag}.play.tests[{j}] needs a moves list of strings")
                    continue
                keys = set(t) - {"moves", "note"}
                if not keys & {"illegal", "legal_includes", "legal_excludes", "result"}:
                    e.append(f"{tag}.play.tests[{j}] checks nothing (illegal / legal_includes / legal_excludes / result)")
                if t.get("illegal") or t.get("legal_excludes"):
                    neg += 1
            if not neg:
                e.append(f"{tag}.play.tests: at least one test must prove something is REFUSED (illegal or legal_excludes)")
    return e


# ---------------------------------------------------------------- FEN vs placement
def fen_pieces(fen, ranks):
    """{(file, rank): (colour, letter)} from a Fairy-Stockfish FEN (promotion marks dropped)."""
    occ = {}
    brd = re.sub(r"\[.*?\]", "", str(fen).split(" ")[0])
    rows = brd.split("/")[:ranks]
    for i, row in enumerate(rows):
        r, f, j = ranks - i, 0, 0
        while j < len(row):
            ch = row[j]
            if ch.isdigit():
                k = j
                while k < len(row) and row[k].isdigit():
                    k += 1
                f += int(row[j:k])
                j = k
                continue
            if ch in "+~":
                j += 1
                continue
            if ch == "*":
                f += 1
            elif ch.isalpha():
                occ[(f, r)] = ("w" if ch.isupper() else "b", ch.lower())
                f += 1
            j += 1
    return occ


def placement_pieces(v):
    occ = {}
    for it in ((v.get("setup") or {}).get("placement") or []):
        m = re.match(r"^([a-z])(\d{1,2})$", str(it.get("sq", "")))
        if m and it.get("c") in ("w", "b"):
            occ[(ord(m.group(1)) - 97, int(m.group(2)))] = (it["c"], str(it.get("p", "")))
    return occ


def start_mismatch(v, fen):
    """How the engine's start differs from setup.placement: squares, colours, and the letters of standard pieces
    (K Q R B N P must be k q r b n p in the FEN unless play.letters maps them, e.g. {"N": "m"}; a promoted form
    such as Shogun's {"Q": "+f"} matches its letter, since FEN promotion marks are dropped)."""
    b = board0(v) or {}
    eng, site = fen_pieces(fen, b.get("ranks", 8)), placement_pieces(v)
    if not site:
        return None
    letters = (v.get("play") or {}).get("letters") or {}
    diff = set(eng) ^ set(site)
    wrong = []
    for k in set(eng) & set(site):
        (ec, el), (sc, sp) = eng[k], site[k]
        if ec != sc:
            diff.add(k)
        elif sp in "KQRBNP" and len(sp) == 1 and el != str(letters.get(sp, sp)).replace("+", "").lower():
            wrong.append(f"{chr(97 + k[0])}{k[1]} {sp}->{el}")
    if diff or wrong:
        return (f"{len(diff)} squares differ" if diff else "") + ("; " if diff and wrong else "") + \
               (f"different pieces: {', '.join(sorted(wrong)[:4])}" if wrong else "")
    return None


def squares_of(moves, frm):
    out = set()
    for mv in moves:
        m = MOVE.match(mv)
        if m and f"{m.group(1)}{m.group(2)}" == frm:
            out.add(f"{m.group(3)}{m.group(4)}")
    return out


# ---------------------------------------------------------------- in-page JS
ORACLE_JS = """async (a) => {
  if (!window.__cvOracle) {
    const mod = await import(a.oracle + 'ffish.js');
    const ff = await mod.default({ locateFile: (f) => a.oracle + f });
    try { ff.loadVariantConfig('[cvcheckernoop:chess]\\n'); } catch (e) {}
    window.__cvOracle = ff;
    window.__cvBuiltin = ff.variants().split(' ').filter(Boolean);
  }
  return window.__cvBuiltin.length;
}"""

PROBE_JS = """async (a) => {
  const res = { problems: [], fen0: null, legal0: null, botMs: null, resultSeen: false };
  const fail = (m) => res.problems.push(m);
  const api = window.CV && window.CV.play;
  if (!api || typeof api.probe !== 'function') { fail('window.CV.play.probe(id, moves) is missing'); return res; }
  const probe = async (moves) => {
    const r = await api.probe(a.id, moves.slice());
    if (!r || !Array.isArray(r.legal)) throw new Error('probe must resolve to {legal: [...], result, fen}');
    return r;
  };
  let p0;
  try { p0 = await probe([]); } catch (e) { fail('probe(id, []) failed: ' + String(e && e.message || e).slice(0, 120)); return res; }
  res.fen0 = p0.fen || null;
  const ff = window.__cvOracle;
  if (a.engine === 'fairy-stockfish') {
    if (typeof p0.fen !== 'string' || !p0.fen) { fail('probe must return the Fairy-Stockfish FEN of the position'); return res; }
    if (a.config) {
      if (window.__cvBuiltin.includes(a.variant)) { fail('config name ' + a.variant + ' collides with a built-in Fairy-Stockfish variant'); return res; }
      try { ff.loadVariantConfig(a.config); } catch (e) { fail('Fairy-Stockfish refused play.config: ' + e); return res; }
    }
    if (!ff.variants().split(' ').includes(a.variant)) { fail('Fairy-Stockfish has no variant named ' + a.variant); return res; }
    let rnd;
    for (const seed of a.seeds) {
      let s = seed >>> 0; rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      let b;
      try { b = new ff.Board(a.variant, p0.fen, !!a.chess960); } catch (e) { fail('Fairy-Stockfish cannot read the site FEN ' + p0.fen); return res; }
      const moves = [];
      try {
        for (let ply = 0; ply < a.plies; ply++) {
          const want = b.legalMoves().split(' ').filter(Boolean).sort();
          let got;
          try { got = (await probe(moves)).legal.map(String).slice().sort(); }
          catch (e) { fail('after ' + (moves.join(' ') || 'the start') + ': probe threw ' + String(e && e.message || e).slice(0, 100)); break; }
          if (ply === 0 && seed === a.seeds[0]) res.legal0 = want;
          const ws = new Set(want), gs = new Set(got);
          const missing = want.filter((m) => !gs.has(m)), extra = got.filter((m) => !ws.has(m));
          if (missing.length || extra.length) {
            fail('after ' + (moves.join(' ') || 'the start') + ': site misses [' + missing.slice(0, 6).join(' ') + '] allows [' + extra.slice(0, 6).join(' ') + ']');
            break;
          }
          if (!want.length || b.isGameOver()) {
            try { const r = await probe(moves); res.resultSeen = !!r.result; } catch (e) {}
            break;
          }
          const mv = want[Math.floor(rnd() * want.length)];
          b.push(mv); moves.push(mv);
        }
      } finally { b.delete(); }
      if (res.problems.length) break;
    }
  } else {
    for (const [j, t] of (a.tests || []).entries()) {
      let r = null, threw = null;
      try { r = await probe(t.moves || []); } catch (e) { threw = e; }
      const where = 'test ' + j + (t.note ? ' (' + String(t.note).slice(0, 40) + ')' : '');
      if (t.illegal) { if (!threw) fail(where + ': the sequence should be refused but probe accepted it'); continue; }
      if (threw) { fail(where + ': probe refused ' + (t.moves || []).join(' ') + ': ' + String(threw && threw.message || threw).slice(0, 80)); continue; }
      const L = new Set(r.legal.map(String));
      for (const m of (t.legal_includes || [])) if (!L.has(m)) fail(where + ': ' + m + ' should be legal');
      for (const m of (t.legal_excludes || [])) if (L.has(m)) fail(where + ': ' + m + ' should be refused');
      if ('result' in t) {
        const w = r.result ? (r.result.winner || r.result) : null;
        if ((t.result || null) !== (w || null)) fail(where + ': result should be ' + t.result + ' but is ' + w);
      }
    }
  }
  if (typeof api.bot === 'function' && a.botLevel) {
    const t0 = performance.now();
    try {
      const mv = await Promise.race([api.bot(a.id, [], a.botLevel), new Promise((_, rej) => setTimeout(() => rej(new Error('no reply in 30 s')), 30000))]);
      res.botMs = Math.round(performance.now() - t0);
      if (a.engine === 'fairy-stockfish' && res.legal0 && !res.legal0.includes(String(mv))) fail('the bot played an illegal move ' + mv);
      res.botMove = String(mv);
    } catch (e) { fail('bot(id, [], "' + a.botLevel + '") failed: ' + String(e && e.message || e).slice(0, 80)); }
  }
  return res;
}"""

DEMO_JS = """async (a) => {
  const ff = window.__cvOracle; const bad = [];
  let b;
  try { b = new ff.Board(a.variant, a.fen, !!a.chess960); } catch (e) { return ['cannot start the oracle from ' + a.fen]; }
  try {
    for (const [k, st] of a.steps.entries()) {
      if (!st.from || !st.to) break;                       // drops and placements: not judged here
      const legal = b.legalMoves().split(' ').filter(Boolean);
      const mv = legal.find((m) => m.startsWith(st.from + st.to) && !/^\\d/.test(m.slice((st.from + st.to).length)));
      if (!mv) { bad.push('step ' + (k + 1) + ' ' + st.from + '-' + st.to + ' is not a legal move there'); break; }
      b.push(mv);
    }
  } finally { b.delete(); }
  return bad;
}"""

CELLS_JS = """() => [...document.querySelectorAll('[data-cv="play"] [data-sq]')].filter((el) => !el.closest('[hidden]')).map((el) => {
  const b = el.getBoundingClientRect();
  return { sq: el.getAttribute('data-sq'), w: b.width, h: b.height, l: b.left, r: b.right, legal: el.hasAttribute('data-legal') };
}).filter((c) => c.w > 0 && c.h > 0)"""

TEXT_OVERFLOW_JS = """() => {
  const bad = []; let n = 0;
  for (const el of document.querySelectorAll('button, a, [role=button], summary')) {
    const b = el.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (!el.innerText || !el.innerText.trim()) continue;
    n++;
    if (el.scrollWidth > el.clientWidth + 2 && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') bad.push(el.innerText.trim().slice(0, 24));
  }
  return { n, bad };
}"""


def run(browser, new_ctx, base, all_vars, out, card, shot):
    """All play checks. new_ctx(**kw) makes a browser context with the site and vendor routes installed."""
    by_id = {v["id"]: v for v in all_vars}
    data_problems = []
    for v in all_vars:
        data_problems += validate_play(v)
    enforced = [v for v in all_vars if isinstance(v.get("play"), dict) and v["play"].get("mode") == "enforced"]
    grid2 = [v for v in all_vars if is_grid2(v)]
    problems = list(data_problems)
    honest_ids = set()
    demos_checked, demo_bad = 0, []
    bot_ms = []
    ui_ids = []
    if not vendor_file(FFISH_PKG, "ffish.js"):
        card.warn.append("kit/vendor/npm/ffish-es6@0.7.10 is missing: the Fairy-Stockfish oracle cannot run")
    first = (enforced[0]["id"] if enforced else ("chess960" if "chess960" in by_id else (all_vars[0]["id"] if all_vars else "chess")))
    ctx = new_ctx(viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True, service_workers="block")
    page = ctx.new_page()
    page.set_default_timeout(60000)
    try:
        page.goto(base + f"#/play/{first}", wait_until="networkidle", timeout=30000)
        page.wait_for_timeout(800)
        oracle_ok = True
        try:
            page.evaluate(ORACLE_JS, {"oracle": ORACLE})
        except Exception as ex:
            oracle_ok = False
            card.warn.append(f"Fairy-Stockfish oracle did not load: {str(ex).splitlines()[0][:140]}")
        strongest = "strong"
        for v in enforced:
            p = v["play"]
            if validate_play(v):
                continue
            if p.get("engine") == "fairy-stockfish" and not oracle_ok:
                problems.append(f"{v['id']}: not checked (oracle missing)")
                continue
            arg = {"id": v["id"], "engine": p.get("engine"), "variant": p.get("engine_variant"), "config": p.get("config"),
                   "chess960": bool(p.get("chess960")), "plies": PLIES, "seeds": list(SEEDS), "tests": p.get("tests") or [],
                   "botLevel": strongest if v["id"] in ("chess960", "grand-chess", "xiangqi") else None}
            try:
                r = page.evaluate(PROBE_JS, arg)
            except Exception as ex:
                problems.append(f"{v['id']}: probe crashed: {str(ex).splitlines()[0][:120]}")
                continue
            mine = [f"{v['id']}: {m}" for m in r.get("problems", [])]
            if p.get("engine") == "fairy-stockfish" and r.get("fen0") and not (v.get("setup") or {}).get("randomized") and not p.get("setup_phase"):
                why = start_mismatch(v, r["fen0"])
                if why:
                    mine.append(f"{v['id']}: the game does not start from setup.placement ({why}); wrong engine_variant or start FEN?")
            dm = v.get("demo")
            if (not mine and p.get("engine") == "fairy-stockfish" and r.get("fen0") and isinstance(dm, dict)
                    and not dm.get("start") and isinstance(dm.get("steps"), list)):
                try:
                    bad = page.evaluate(DEMO_JS, {"variant": p.get("engine_variant"), "fen": r["fen0"], "chess960": bool(p.get("chess960")),
                                                  "steps": [x for x in dm["steps"] if isinstance(x, dict)]})
                    demos_checked += 1
                    demo_bad += [f"{v['id']}: {x}" for x in bad]
                except Exception:
                    pass
            if r.get("botMs") is not None:
                bot_ms.append((v["id"], r["botMs"]))
            if mine:
                problems += mine
            else:
                honest_ids.add(v["id"])
                if p.get("engine") == "fairy-stockfish" and r.get("legal0") and len(ui_ids) < 3 and v["id"] in PREFER_UI:
                    ui_ids.append((v["id"], r["legal0"]))
        if len(ui_ids) < 2:
            for v in enforced:
                if len(ui_ids) >= 2:
                    break
                if v["id"] not in [u[0] for u in ui_ids] and v["play"].get("engine") == "fairy-stockfish" and not any(x.startswith(v["id"] + ":") for x in problems):
                    try:
                        r = page.evaluate(PROBE_JS, {"id": v["id"], "engine": "fairy-stockfish", "variant": v["play"].get("engine_variant"),
                                                     "config": None, "chess960": bool(v["play"].get("chess960")), "plies": 1, "seeds": [1], "tests": []})
                        if r.get("legal0"):
                            ui_ids.append((v["id"], r["legal0"]))
                    except Exception:
                        pass
    except Exception as ex:
        problems.append(f"#/play/{first} did not load: {str(ex).splitlines()[0][:120]}")
    finally:
        ctx.close()

    # ---- the board UI shows the same legal targets, and its cells are square (H14 part, H16)
    geom = []
    for vid, legal0 in ui_ids:
        ctx = new_ctx(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, service_workers="block")
        page = ctx.new_page()
        try:
            page.goto(base + f"#/play/{vid}", wait_until="networkidle", timeout=30000)
            page.wait_for_timeout(900)
            cells = page.evaluate(CELLS_JS)
            if not cells:
                problems.append(f'#/play/{vid}: 2D squares need data-sq="e4" (prompt section 3)')
                continue
            worst = max(abs(c["w"] - c["h"]) / max(c["w"], c["h"]) for c in cells)
            off = [c["sq"] for c in cells if c["l"] < -1 or c["r"] > 391]
            if worst > 0.1:
                geom.append(f"#/play/{vid}: cells are not square (worst {worst:.0%} off)")
            if off:
                geom.append(f"#/play/{vid}: {len(off)} squares off-screen at 390 px")
            have = {c["sq"] for c in cells}
            frm = None
            for mv in legal0:
                m = MOVE.match(mv)
                if m and f"{m.group(1)}{m.group(2)}" in have:
                    frm = f"{m.group(1)}{m.group(2)}"
                    if len(squares_of(legal0, frm)) >= 2:
                        break
            if frm:
                page.locator(f'[data-cv="play"] [data-sq="{frm}"]').first.click()
                page.wait_for_timeout(400)
                lit = {c["sq"] for c in page.evaluate(CELLS_JS) if c["legal"]}
                want = squares_of(legal0, frm)
                if lit != want:
                    honest_ids.discard(vid)
                    problems.append(f"#/play/{vid}: tapping {frm} marks {sorted(lit)[:8]} as legal (data-legal), the rules say {sorted(want)[:8]}")
                shot(page, f"play_{vid}_tap")
        except Exception as ex:
            problems.append(f"#/play/{vid}: UI check crashed: {str(ex).splitlines()[0][:120]}")
        finally:
            ctx.close()

    # ---- 3D (H15)
    three = []
    vid3 = "chess960" if "chess960" in by_id else first
    for vid in [vid3] + ([u[0] for u in ui_ids if u[0] != vid3][:1]):
        ctx = new_ctx(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, service_workers="block")
        page = ctx.new_page()
        cdn_fail = []
        page.on("requestfailed", lambda r, cdn_fail=cdn_fail: cdn_fail.append(r.url) if "cdn.jsdelivr.net" in r.url else None)
        try:
            page.goto(base + f"#/play/{vid}", wait_until="networkidle", timeout=30000)
            page.wait_for_timeout(600)
            tog = page.locator('[data-cv="play"] [data-cv="view-3d"]')
            if not tog.count():
                tog = page.locator('[data-cv="play"] button', has_text=re.compile(r"^\s*3D\s*$"))
                if tog.count():
                    card.warn.append('the 3D toggle should carry data-cv="view-3d"')
            if not tog.count():
                three.append(f"#/play/{vid}: no 3D toggle")
                continue
            tog.first.click()
            ok = False
            for _ in range(24):
                page.wait_for_timeout(500)
                st = page.evaluate("""() => { const root = document.querySelector('[data-cv="play"]'); if (!root) return {c: 0, sorry: false};
                    const cs = [...root.querySelectorAll('canvas')].filter((c) => c.getBoundingClientRect().width > 150 && c.getBoundingClientRect().height > 150);
                    return { c: cs.length, sorry: /unavailable|not available|could not load/i.test(root.innerText) }; }""")
                if st["sorry"]:
                    break
                if st["c"]:
                    ok = True
                    break
            page.wait_for_timeout(1200)
            shot(page, f"play_{vid}_3d")
            if not ok:
                if cdn_fail and not st["sorry"]:
                    card.warn.append(f"#/play/{vid} 3D: not judged, the CDN was unreachable ({cdn_fail[0][:80]})")
                else:
                    three.append(f"#/play/{vid}: the 3D view shows no WebGL board" + (" (it says 3D is unavailable)" if st["sorry"] else ""))
        except Exception as ex:
            three.append(f"#/play/{vid}: 3D check crashed: {str(ex).splitlines()[0][:100]}")
        finally:
            ctx.close()

    claimed = len(enforced)
    # the same message for many variants reads better once, with the ids after it
    groups = {}
    for prob in problems:
        vid, _, msg = prob.partition(": ")
        if vid.startswith("#") or not msg:
            groups.setdefault(prob, []).append("#")
            continue
        vid, dot, field = vid.partition(".")
        groups.setdefault((field + ": " if dot else "") + msg, []).append(vid)
    problems = [k if ids[0] == "#" else
                (f"{len(ids)} variants: {k} ({', '.join(ids[:6])}{', ...' if len(ids) > 6 else ''})" if len(ids) > 2 else
                 "; ".join(f"{i}: {k}" for i in ids)) for k, ids in groups.items()]
    card.h("H14", "play honesty: every 'enforced' variant proves its rules (Fairy-Stockfish oracle or its own tests)", not problems,
           (f"{claimed} variants claim enforced play; " + "; ".join(problems[:10]) + (f" ... and {len(problems) - 10} more" if len(problems) > 10 else ""))
           if problems else f"{claimed} enforced variants proved")
    card.h("H15", "3D play renders a WebGL board", not three, "; ".join(three) if three else "ok")
    card.h("H16", "play boards: square cells that fit the phone", not geom, "; ".join(geom) if geom else ("ok" if ui_ids else "not measured (no enforced variant to open)"))
    honest = len(honest_ids)
    card.s("S21", "two-player grid variants with honest enforced rules", honest / max(1, len(grid2)), f"{honest}/{len(grid2)}")
    if demos_checked:
        card.s("S22", "rule demos that are legal play (checked by Fairy-Stockfish)", 1 - len(demo_bad) / demos_checked,
               (f"{len(demo_bad)} of {demos_checked}: " + "; ".join(demo_bad[:6])) if demo_bad else f"{demos_checked} checked")
    if bot_ms:
        worst = max(ms for _, ms in bot_ms)
        card.s("S20", "bot reply time at the strongest level (desktop)", 1.0 if worst <= 3000 else max(0.0, 1 - (worst - 3000) / 12000),
               ", ".join(f"{i} {ms / 1000:.1f}s" for i, ms in bot_ms))
    return {"problems": problems, "honest": honest}


def text_overflow(page):
    try:
        return page.evaluate(TEXT_OVERFLOW_JS)
    except Exception:
        return {"n": 0, "bad": []}
