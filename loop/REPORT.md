Round M06-r10: Balanced 2x4 Tabletop Tray (4P/2-Board Party), Family/Easy Decider Toggle & Fairy Piece Card Badges

Built:
- **4P / 2-Board Party Preset in Tabletop Decider** (Backlog #94, #97): balanced the mobile 2-column gear tray (`js/tabletop.js`) into a symmetrical 4×2 grid with a 1-tap `4P / 2-Board` tile for Bughouse & Alice Chess.
- **Family / Easy 1-Tap Toggle** (Backlog #92, #99): added a `Family / Easy` chip right inside the Decider header bar so parents and casual hosts can immediately surface beginner-friendly variants.
- **Fairy Piece Count Badges** (Backlog #100): added compact `+N fairy` pills alongside `Rule demo` pills on variant cards so players immediately spot which games introduce non-standard pieces.

Polished:
- Tabletop Decider (`#/decide`): symmetrical 4×2 mobile / 2×4 desktop gear grid; updated `loop/MOONSHOTS.md` (#1–#9 `live`, #10 `blocked: live in #/lab/camera; requires real phone camera hardware validation outside sandbox`).
- Bumped offline service worker cache to `cv-afterhours-m06-r10`.

Content:
- Re-verified 4 flagship variants against 2+ primary sources: `crazyhouse`, `bughouse`, `duck-chess`, `capablanca-chess` (`verified.round = "M06-r10"`).

Checked in Step 7:
- `variants.json` schema, 132 unique IDs, all 35 demos legal & in bounds, all 46 bespoke covers + 8 studio fairy figurines (all <= 80 KB), `variants.json` compacted under 1 MB, site 3.51 MB, home 426.9 KB (< 600 KB).
- `node --check` passed on all 10 JS files; `window.CV.decide` contract (Facts 1, 2, 3) & `index.json` parity passed across all 132 variants.
- All Moonshots live (1–9) or hardware-blocked in lab (#10) and all remaining open backlog items score <= 9.0 (< 12), completing Marathon M06 cleanly.

Could not check:
- Headless Chromium and live mobile camera `getUserMedia` remain unavailable in this sandbox VM.
