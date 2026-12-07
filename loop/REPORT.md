Round M01-r14: Visual 5×5/7×7 Piece Movement Mini-Diagrams, Recently Viewed Strip, Timeline Era Filters & 6 New Variants (78 Total)

### Built
- **Item #37 (Visual Movement Mini-Diagrams in Piece Glossary)**: Added `CVBoard.renderMoveMiniSVG(betza, code)` rendering crisp 5×5 (or 7×7 for Camel/Wildebeest/Wizard 3,1 leaps) SVG movement diagrams directly beside every fairy and regional piece on `#/pieces`.
- **Item #38 ("Recently Viewed" 3-Variant Strip on Home)**: Persists the last 3 opened variant pages in `localStorage` (`cv_recent_v1`, wrapped in `try/catch`) and displays a "Jump Back In" pill bar on `#/` for effortless table-side resumption.
- **Item #40 (Timeline Era Filter Chips)**: Added 1-tap era filter chips at the top of `#/timeline` to jump straight to Ancient & Medieval, 17th–19th C., 20th C., 21st C., or Traditional variants.
- Bumped `sw.js` cache to `cv-afterhours-r14`.

### Polished
- **Historical Timeline (`#/timeline`) & Piece Glossary (`#/pieces`)**: Added visual movement clarity to every glossary card and clean era scoping on the timeline.

### Content Added (6 new) & Re-Verified (4 existing)
- Added and verified against 2 independent sources each: `pre-chess`, `hostage-chess`, `janus-chess`, `embassy-chess`, `bird-chess`, and `silverman-4x5`.
- Re-verified 4 existing variants (`benedict-chess`, `avalanche-chess`, `torpedo-chess`, `madrasi-chess`) and updated `verified.round` to `M01-r14`.

### Self-Checks Run
- Schema, relative paths, zero Unicode chess glyphs, and size budget check (78 verified variants, 543.8 KB total — still comfortably under the 600 KB home transfer budget!).
- Node.js `window.CV.decide` 3-facts contract check + `CVBoard.renderBoardSVG` (normal & flipped across all 5 board shapes) + full simulated-DOM route audit across `#/`, `#/decide`, `#/variants` (78 cards), `#/shortlist` (empty + Compare), `#/pieces`, `#/timeline`, `#/print`, `#/404`, and all 78 `#/v/<id>` pages.
- **Could not check**: Headless Chromium could not launch inside this non-root container due to dbus/zygote restrictions.
