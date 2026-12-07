Round M08-r15: Edit Round — All-132 SVG & Figurine Token Stress Test + 10 Flagship Re-Verifications

Built:
- No new features (scheduled Edit Round per recipe).

Polished (Edit Pass — Every Front-of-House Screen & Board Renderer):
- Stress-tested `CVBoard.renderBoardSVG` (both normal and flipped+diffMode) across all 132 variants in Node: **0 errors**, **0 `undefined`/`NaN` tokens**, confirming circular studio figurine tokens render cleanly across all fairy-piece boards.
- Audited all 132 variants, 132/132 box covers (100%), 31 studio fairy renders (90/90 = 100%), 57 legal demos, and 77 enforced Play configs; bumped offline service worker cache to `cv-afterhours-m08-r15`.

Content:
- Re-verified 10 flagship variants against 2+ primary sources (`chess960`, `duck-chess`, `crazyhouse`, `atomic`, `king-of-the-hill`, `three-check`, `antichess`, `horde`, `racing-kings`, `los-alamos-chess`, `verified.round = "M08-r15"`).

Checked in Step 7:
- `sync_and_check.py` + exhaustive 132-board SVG render check: 132 variants valid, 132/132 covers (100%), 31 studio fairy renders (90/90 = 100%), 57 legal demos, 77 enforced Play configs, all JS syntax clean, `window.CV.decide` passed all 3 facts, site 6.18 MB (< 60 MB), Home ~585 KB (< 600 KB), zero workshop words or `#/lab` links in front of house.

Could not check:
- Live headless Chromium rendering over local HTTP remains blocked by sandbox policy.
