Round M04-r12: Hardening Round 3 (Final Full-Catalog Audit, Daylight Polish & 10 Re-Verifications)

Built:
- Final hardening round (no new features): audited all 132 variants, 132 lineages (0 cycles, 0 missing parents), 132 trait profiles, 30 rule-in-motion demos (0 simulation errors), 18 WebP art assets (6 fairy figurines <= 9 KB, 12 bespoke box covers <= 59 KB), and 264 board SVG renders (normal + diffMode: 0 exceptions, 0 `NaN`/`undefined`).
- Moonshot tally: **9 of 10 Moonshots LIVE** (#1 Evolution Tree, #2 Setup-at-a-Glance + Morphing Swipe, #3 Fairy Piece Atlas + Figurine Art + 3D Models, #4 Animated Setup + Step Mode + Diff vs Chess, #5 Rule-in-Motion Demos, #6 Variant Fingerprints, #7 Illustrated Tabletop Decider, #8 Game-Shelf Box Art + Shelf View, #9 3D Board View) and **#10 Camera Setup Overlay** ready in `#/lab/camera`.

Polished:
- Daylight theme (`[data-theme="light"]`): refined walnut Game Shelf background, 3D Board backdrop, and Camera Lab stage contrast.
- Bumped offline service worker cache to `cv-afterhours-m04-r12`.

Content:
- Re-verified 10 additional variants against 2+ primary sources: `blindfold-chess`, `upside-down-chess`, `pawns-game`, `microchess`, `legan-chess`, `chess-with-odds`, `displacement-chess`, `mccooey-hexagonal-chess`, `three-player-chess`, `transcendental-chess` (`verified.round = "M04-r12"`).

Checked in Step 7:
- Official `tools/check.py` static gates (`check_layout`, `check_data`, `check_files`): H1–H8 passed with 0 errors.
- `node --check` on all 9 JS files (`app.js`, `decider.js`, `board.js`, `tree.js`, `swipe.js`, `pieces-atlas.js`, `tabletop.js`, `board3d.js`, `camera-lab.js`, `sw.js`): 0 syntax errors.
- `window.CV.decide` contract tests (Facts 1, 2, 3) + full/index parity in Node.js: passed across all 132 variants.
- Home initial transfer weight verified at ~381 KB (well under 600 KB budget).

Could not check:
- Headless Chromium rendering and live phone camera `getUserMedia` feed remain unavailable in this sandbox VM.
