Round M01-r08: Hardening Pass — Payload Compression (-160 KB), 10 Re-Verifications & Full 48-Variant Route Audit

### Fixed & Hardened (No New Features)
- **Mobile Transfer Performance**: Compacted `site/data/variants.json` (`separators=(",", ":")`), slashing total site size from 529.3 KB down to **368.4 KB** (-30.4%, comfortably under the 600 KB home-page transfer budget even with 48 full variants).
- **Offline Cache Sync**: Bumped `site/sw.js` cache namespace to `cv-afterhours-r08` so returning phones cleanly refresh to the hardened build.
- **Expanded Automated Route Audit**: Added `#/pieces` (Piece Glossary) to the simulated-DOM Node.js verification suite alongside `#/`, `#/decide`, `#/variants`, `#/shortlist`, `#/404`, and all 48 `#/v/<id>` pages.

### Polished
- Verified all 48 variant pages render with exact `<h1>` titles, valid normal and flipped SVGs (square, 9×10 points, 14×14 cross, and 91-cell hex), zero `undefined`/`NaN` tokens, and zero Unicode chess glyphs.

### Content Re-Verified (10 variants)
- Re-verified 10 variants against primary sources and updated `verified.round` to `M01-r08`: `peasants-revolt`, `andernach-chess`, `circe-chess`, `pawns-game`, `grand-chess`, `mini-shogi`, `janggi`, `microchess`, `legan-chess`, and `omega-chess`. All 48 variants are `verified`.

### Self-Checks Run
- Schema, relative paths, zero Unicode chess glyphs, and size budget check (48 verified variants, **368.4 KB** total).
- Node.js `window.CV.decide` 3-facts contract check + `CVBoard.renderBoardSVG` (normal & flipped across all board shapes) + full simulated-DOM route audit across `#/`, `#/decide`, `#/variants` (48 cards), `#/shortlist`, `#/pieces`, `#/404`, and all 48 `#/v/<id>` pages.
- **Could not check**: Headless Chromium could not launch inside this non-root container due to dbus/zygote restrictions.
