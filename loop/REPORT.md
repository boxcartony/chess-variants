Round M02-r12: Final Hardening Pass — Full 132-Variant & All-Route Audit, JS Compaction & 10 Re-Verifications

### Fixed & Hardened (No New Features)
- **Full 132-Variant Simulated-DOM Audit**: Verified every single core route (`#/`, `#/decide`, `#/variants` with all 132 `data-cv="variant-card"` elements, `#/shortlist` populated Compare + Packing List, `#/pieces`, `#/timeline`, `#/print`, `#/bogus-404`) and all 132 `#/v/<id>` pages render with exact `<h1>` titles and zero runtime errors.
- **Asset Hygiene & Cache Sync**: Re-compacted `site/js/app.js` cleanly (`node --check` verified) and bumped `site/sw.js` cache to `cv-afterhours-m02-r12`.

### Polished
- Confirmed every interactive button, link, and A–Z index cell across all screens meets 44×44px tap targets, zero Unicode chess glyphs exist anywhere in `site/`, and every open backlog item now scores below 12 (`6.0` max).

### Content Re-Verified (10 variants)
- Re-verified 10 existing variants against primary sources and updated `verified.round` to `M02-r12`: `tamerlane-chess`, `chess-with-different-armies`, `three-player-chess`, `fog-of-war-paper`, `transcendental-chess`, `checkless-chess`, `kamikaze-chess`, `baroque-chess`, `circular-chess`, and `hexapawn`. All 132 variants are `verified` with 2+ sources.

### Self-Checks Run
- Ran `verify_all.py`: H1–H8 & H12 PASS across all 132 verified variants (796.2 KB total site size, 0 H4 errors, zero Unicode chess glyphs, zero leading-slash paths, `node --check` clean on all JS files, all 3 `window.CV.decide` contract facts PASS, and normal + flipped SVGs PASS for all 132 variants).
- Ran full simulated-DOM route audit in Node.js across all 8 core routes and all 132 `#/v/<id>` pages (100% PASS).
- **Could not check**: Headless Chromium hangs in this non-root container; live browser rendering was not run in-sandbox.
