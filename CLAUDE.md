# Chess Variants: repository guide for Claude

The site: a mobile-first static website that helps people pick a chess variant from the equipment on their table, gives complete setup and rules, and lets them play any variant against a bot or a friend in 2D or 3D. Live at https://boxcartony.github.io/chess-variants/ (GitHub Pages, published from `site/` by `.github/workflows/pages.yml` on every push to `main`).

Project direction, history and open decisions live in `docs/coordinator/` (start with `BRIEF.md`). This file is about working in the repository.

## Layout
| Path | What it is |
|---|---|
| `site/` | The website. Plain HTML/CSS/JS, no build step. `site/data/` is generated from `data/variants.json` (see Conventions). `js/app.js` (router, views), `js/play.js` (play mode), `js/board.js` (2D boards), `js/board3d.js` (three.js), `js/tree.js`, `js/swipe.js`, `js/decider.js` (`window.CV.decide`), `sw.js` (offline + COOP/COEP) |
| `data/variants.json` | Every variant's content, the single source (not published; `tools/build_index.py` generates `site/data/` from it) |
| `tools/check.py`, `tools/check_play.py` | The judge: hard gates H1-H16 and soft scores S1-S22. A build that fails a hard gate must not reach `main` |
| `kit/` | Vendored, pinned engines and libraries for offline tests: ffish-es6@0.7.10 (Fairy-Stockfish rules), fairy-stockfish-nnue.wasm@1.1.12 (engine), three@0.160.0. `kit/README.md` has usage and gotchas; `kit/oracle_check.mjs` pre-checks play data |
| `loop/` | The Gemini Neon loop, scoped to art and content: `PROMPT.md`, `ART.md` (render work list), `INTAKE.md`; plus `MOONSHOTS.md` (season 3 code plan), `BACKLOG.md`, `CHANGELOG.md`, `REPORT.md`, last `SCORECARD.md` |
| `tools/*.ps1`, `tools/loop.py` | The owner's Windows scripts for the Neon loop (pack, gather, status). install/rollback are retired: nothing pushes to main except merged PRs |
| `tools/neon_check.py`, `tools/build_index.py`, `loop/INTAKE.md` | Neon scope check and round zipper (packed as Neon's kit), intake merge of a Neon zip into a PR, and the generator of `site/data/` from `data/variants.json` |
| `docs/coordinator/` | Brief, QC report with screenshots, history, project instructions, kickoff |
| `starter/` | First-run files for the Neon loop |

## Hard technical rules (the judge enforces most of them)
- GitHub Pages serves the site from a SUB-PATH with no rewrites: hash routes only (`#/`, `#/v/<id>`, `#/play/<id>`...), every asset path relative with no leading `/`.
- Outside resources only from cdn.jsdelivr.net, cdnjs.cloudflare.com and Google Fonts; core pages work with those blocked. Engines live in `site/engine/` (files up to 15 MB there; elsewhere 1 MB per file, 300 KB per image, 60 MB site, 600 KB home page).
- No console errors, no failed local requests, no sideways scroll at 360 and 390 px on any route.
- Front of house (everything reachable from the public navigation) shows no workshop text: no round/build ids, "Neon", "moonshot", "lab", "beta", WIP, TODO, "coming soon", debug, leaked `undefined`/`null`/`NaN`, no link to `#/lab`. Unfinished work lives at `#/lab/<name>`.
- `window.CV.decide(inventory)` contract (loop/PROMPT.md section 5) and the play contract `window.CV.play.probe/bot` plus hooks `data-sq`, `data-legal`, `data-cv="view-3d"`, `deck-card`, `demo-next` (section 5b).
- Rules honesty: a variant is `play.mode: "enforced"` only if proven (Fairy-Stockfish oracle or `play.tests`); otherwise `"free"` with an honest note.
- ffish and Fairy-Stockfish are GPL-3.0: keep their licence files next to them in `site/engine/` and credit them in the site.

## Check your work (cloud sessions)
```bash
pip install --break-system-packages playwright 2>/dev/null || pip install playwright   # Python package only
python3 tools/check.py . --out /tmp/gate --repo --intercept       # uses $CHROME_PATH if Playwright has no browser
node kit/oracle_check.mjs                                        # play data vs Fairy-Stockfish, no browser
```
- `--intercept` serves the site by request interception, so no local server or network is needed; pinned CDN files come from `kit/vendor`.
- Read `/tmp/gate/SCORECARD.md` and LOOK at every image in `/tmp/gate/shots/`: they are what the owner sees on his phone. A change to anything visible is not done until you have looked at it at 390 px.
- In a pull request, paste the judge's verdict line and attach or describe the relevant screenshots.

## Conventions
- Branch from `main`, one pull request per thread. Merging to `main` publishes to the public site.
- `data/variants.json` (repository root, not published) is the single source of variant content (177 variants), so no one file in `site/` nears the 1 MB cap. Never edit `site/data/` by hand: run `python3 tools/build_index.py` after every change to `data/variants.json`. It writes `site/data/index.json` (the slim list for home, browse, tree and matches), `site/data/v/<id>.json` (one full record, loaded by `#/v/<id>` and `#/play/<id>` and by `CV.play.probe/bot` through `window.CV.loadVariant`) and `site/data/pieces.json` (rules.pieces for `#/pieces`). The judge's H3 fails when they are out of step (`--check` shows which).
- Do not hand-edit `loop/BACKLOG.md`, `CHANGELOG.md` or `REPORT.md` unless the coordinator says the Neon loop is retired or you are writing for it.
