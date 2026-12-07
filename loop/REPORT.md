Round M02-r06: Shortlist Packing List, Static Tally Keys, Print Rules Button & 6 New Variants (108 Total — Backlog Cleared!)

### Built
- **Item #50 (Shortlist "Bring to Game Night" Packing List)**: Automatically summarizes the combined boards, max standard sets, coins/tokens, and dice needed to play every game on your `#/shortlist` so one friend knows exactly what to pack.
- **Item #32 (Static Table-Side Tally Reference Strip)**: Added clean static rules-reference strips on `#/v/three-check` (3-coin check tracker guide) and `#/v/chaturaji` (piece capture point values + Sinhasana bonus).
- **Item #42 (1-Tap "Print This Variant's Rules Sheet" Button)**: Added a full-width 48px print button at the bottom of every variant detail page wired to the clean `@media print` stylesheet.
- Bumped `sw.js` cache to `cv-afterhours-m02-r06`.

### Polished
- **Shortlist (`#/shortlist`) & Variant Detail (`#/v/<id>`)**: Completed every open backlog item scoring ≥ 12.0 while preserving 44px+ tap targets, zero horizontal overflow, and fast non-blocking loads.

### Content Added (6 new) & Re-Verified (4 existing)
- Added and verified against 2 independent sources each: `cheshire-cat-chess`, `baby-chess`, `jacobs-meirovitz-chess`, `mallett-5x5`, `sort-of-almost-chess`, and `casablanca-chess` (bringing the catalog to **108 verified variants**).
- Re-verified 4 existing variants (`extinction-chess`, `maharajah-and-the-sepoys`, `berolina-chess`, `upside-down-chess`) and updated `verified.round` to `M02-r06`.

### Self-Checks Run
- Ran `verify_all.py`: H1–H8 & H12 PASS across all 108 verified variants (zero Unicode chess glyphs, zero leading-slash paths, `node --check` clean on all JS files, all 3 `window.CV.decide` contract facts PASS, and normal + flipped SVGs PASS for all 108 variants).
- Ran full simulated-DOM route audit in Node.js across all 8 core routes (`#/`, `#/decide`, `#/variants` with 108 `data-cv="variant-card"` elements, `#/shortlist`, `#/pieces`, `#/timeline`, `#/print`, `#/bogus-404`) and all 108 `#/v/<id>` pages (`<h1>` exact match, zero runtime errors).
- **Could not check**: Headless Chromium hangs in this non-root container; live browser rendering was not run in-sandbox.
