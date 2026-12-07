# Changelog

One block per installed round, newest last. Neon appends; nobody edits old blocks.

---

Round M01-r01: Foundation, After-Hours Club UI, Decider Engine & Initial 14 Variants

### Built
- Replaced the placeholder site with a complete mobile-first static SPA (`site/index.html`, `site/css/site.css`, `site/js/decider.js`, `site/js/board.js`, `site/js/app.js`, `site/data/variants.json`) using relative asset paths and hash routing (`#/`, `#/decide`, `#/variants`, `#/v/<id>`, and friendly 404).
- Implemented the **After-Hours Chess Club** visual identity: deep ink-black and felt-green surfaces, warm ivory text, polished brass hairlines/accents, walnut story cards, Fraunces display serif + DM Sans UI typography, 44px+ tap targets, 16px+ body copy, and bottom mobile tab bar.
- Built **Item #1 & #18 (Inventory Builder + Quick-Start Presets)**: 1-tap table presets ("1 standard set", "1 set + coins", "10×10 board + set", "2 sets, 4 players", "No board"), board selector chips, and steppers for players, standard sets, tokens/coins, dice, and chess clock—persisted to `localStorage` inside `try/catch`.
- Built **Item #2 (Three-Tier Results & Reveal Banner)**: `window.CV.decide(inventory)` ranks every variant into Ready now, Playable with stand-ins, and Missing equipment, with a live reveal count banner and per-card "why it fits" reasons + exact `needs`.
- Built **Item #10 ("Teach it in 60 seconds" + Full Rules Detail Page)** and a bespoke **SVG Staunton-club piece set & board renderer** (`site/js/board.js`) supporting arbitrary `square` grids and `points` boards with zero Unicode chess glyphs and custom fairy piece silhouettes (Duck, Archbishop, Chancellor).

### Polished
- Crafted the Home screen (`#/`) and Decider (`#/decide`) for one-handed 390px phone ergonomics: sticky slim header, thumb-reachable bottom tab bar, generous touch spacing, and `prefers-reduced-motion` support.

### Content Added & Verified (14 variants)
- Added and verified against 2 independent sources each: `chess960`, `duck-chess`, `king-of-the-hill`, `three-check`, `atomic`, `antichess`, `horde`, `crazyhouse`, `bughouse`, `los-alamos`, `capablanca-chess`, `blindfold-chess`, `racing-kings`, and `monster-chess`.

### Self-Checks Run
- Verified `site/data/variants.json` JSON parsing, all Section 4 required fields and character minimums, unique lowercase slug IDs, in-bounds placement squares, and fairy piece code definitions.
- Verified zero Unicode chess glyphs anywhere in `site/`, zero leading-slash asset paths, all referenced files present, and site size (187.8 KB total, well under 8 MB / 600 KB budgets).
- Ran `node --check` on all JS files and executed `window.CV.decide` under Node.js across all 3 Section 5 contract facts (empty inventory, exact equipment per variant, and single 8×8 board + 1 set).
- Verified `CVBoard.renderBoardSVG` renders valid SVG markup for every board-based variant.
- **Could not check**: Headless Chromium could not launch inside this non-root container due to missing system dbus socket / zygote restrictions; live browser visual inspection was not possible in-sandbox.

---

Round M01-r02: "Pick For Us" Randomizer, Shortlist, Mood Filters & 8 New Variants (22 Total)

### Built
- **Item #5 ("Pick for us" Randomizer)**: Added a 1-tap brass randomizer button inside the Decider reveal banner (and on `#/shortlist`) that selects from playable variants with a spotlight reveal card, why-it-fits highlight, non-repeating re-roll, and direct jump to Setup & Rules.
- **Item #16 (Shortlist)**: Added 44×44px star buttons on every variant card and detail page, `localStorage`-persisted shortlist (`cv_shortlist_v1`, wrapped in `try/catch`), a 4th bottom-nav tab with a live brass count badge, and a dedicated `#/shortlist` view for deciding together at the table.
- **Item #4 (Mood & Time Filters)**: Wired mood/vibe chips (Any, Chaotic & fun, Deep strategy, Quick ≤20 min, Beginner / Kids, Asymmetric) directly into `inventory.prefs` so `window.CV.decide` ranks and explains mood alignment live.

### Polished
- **Browse Variants (`#/variants`)**: Added a live match counter ("Showing X of 22 variants"), a 1-tap "Playable now only" toggle chip, and a clean empty-filter state with a 1-tap Reset button—while keeping every `[data-cv="variant-card"]` element in the DOM.

### Content Added (8 new) & Re-Verified (4 existing)
- Added and verified against 2 independent sources each: `knightmate`, `marseillais-chess`, `progressive-chess`, `cylinder-chess`, `dice-chess`, `gardner-minichess`, `seirawan-chess`, and `xiangqi` (with full 9×10 intersection diagram and Western-set piece-mapping guide).
- Re-verified 4 existing variants (`chess960`, `duck-chess`, `atomic`, `horde`) and updated `verified.round` to `M01-r02`.

### Self-Checks Run
- Validated `variants.json` (22 variants), schema constraints, placement bounds (including 5×5 and 9×10 points), fairy code definitions, zero Unicode chess glyphs, relative asset paths, and site size budget.
- Ran `node --check` on all JS files, executed `window.CV.decide` across all 3 Section 5 contract facts, and verified SVG rendering for all 22 variants.
- **Could not check**: Headless Chromium could not launch inside this non-root container due to dbus/zygote restrictions.

---

Round M01-r03: Chess960 Start Generator, Board Flip, Interactive Setup Checklist, Daylight Theme & 8 New Variants (30 Total)

### Built
- **Item #8 & #24 (Chess960 Start-Position Generator + Back-Rank Readout)**: Implemented the exact Reinhard Scharnagl SP-ID algorithm (0–959, where #518 is classical `RNBQKBNR`) inside `site/js/board.js` and surfaced a 1-tap "Shuffle new start" / "#518" bar with an 8-file letter readout (`a`–`h`) on `#/v/chess960`.
- **Item #22 (Board Orientation Flip Toggle)**: Added a 44px "Flip board" toggle to every board-based variant detail page so a phone lying between two players can instantly display Black's perspective.
- **Item #7 (Interactive Setup Checklist)**: Converted setup steps on every variant detail page into tappable 48px checklist rows that players can tick off as they place pieces on the table.
- **Item #17 (Daylight Theme)**: Added a warm sunlit-parchment / sage-felt `[data-theme="light"]` theme with WCAG AA contrast and a header toggle persisted in `localStorage` (`cv_theme_v1`, wrapped in `try/catch`).
- **Decider Fix**: Updated `site/js/decider.js` so unused pieces from owned standard sets (e.g. White's 15 boxed pieces in Maharajah and the Sepoys) count in `sparePool`, and added the 9×9 board option for Shogi.

### Polished
- **Variant Detail Page (`#/v/<id>`)**: Unified the board toolbar, added custom SVG glyphs for Maharajah/Amazon (`M`) and Hawk/Elephant (`H`/`E`), and tuned Daylight theme contrast across badges, steppers, and board frames.

### Content Added (8 new) & Re-Verified (4 existing)
- Added and verified against 2 independent sources each: `shogi`, `shatranj`, `makruk`, `alice-chess`, `extinction-chess`, `maharajah-and-the-sepoys`, `berolina-chess`, and `upside-down-chess`.
- Re-verified 4 existing variants (`king-of-the-hill`, `three-check`, `antichess`, `crazyhouse`) and updated `verified.round` to `M01-r03`.

### Self-Checks Run
- Validated `variants.json` (30 verified variants, 377 KB total site size), schema constraints, placement bounds (5×5, 6×6, 8×8, 9×9, 10×8, 9×10 points), fairy code definitions, zero Unicode chess glyphs, and relative asset paths.
- Ran `node --check` on all JS files, executed `window.CV.decide` across all 3 Section 5 contract facts, verified SVG rendering for all 30 variants, and exhaustively tested all 960 Scharnagl Chess960 positions (0–959) under Node.js (verifying 960 unique layouts, opposite-color bishops, king between rooks, and #518 === `RNBQKBNR`).
- **Could not check**: Headless Chromium could not launch inside this non-root container due to dbus/zygote restrictions.

---

Round M01-r04: Hardening Pass — Critical Bug Fix, 360px Overflow Guards, Accessibility & 10 Re-Verifications

### Fixed & Hardened (No New Features)
- **Critical Bug Fix**: Our new exhaustive Node.js DOM route audit caught a `ReferenceError: v is not defined` in `renderHome` caused by a misplaced event-binding patch in Round 3. Moved the board flip, Chess960 generator, and setup checklist listeners cleanly into `renderVariantDetail` so every single route renders with zero errors.
- **360px Narrow-Phone Polish**: Added `min-width: 0` across flex/grid children (`.brand-link`, `.vcard-top > *`, `.c960-cell`, `.stat-tile`, `.fairy-row > div`), `overflow-wrap: anywhere` on long URLs/code/taglines, and a `@media (max-width: 374px)` header spacing tweak so 360px phones have zero horizontal overflow.
- **Accessibility**: Added `aria-live="polite"` to the Browse live filter count (`#cv-browse-count`) and verified 44px+ tap targets across all buttons, stars, and nav tabs.
- **Permanent Automated Route Audit**: Added a full simulated-DOM Node.js check to our self-check suite that exercises `#/`, `#/decide`, `#/variants`, `#/shortlist`, `#/404`, and every single `#/v/<id>` variant page (plus flipped board SVGs) on every round.

### Polished
- Tightened spacing, contrast, and responsive wrapping across Home, Decider, Browse, Shortlist, and all 30 Variant pages.

### Content Re-Verified (10 variants)
- Re-verified 10 existing variants against primary sources and updated `verified.round` to `M01-r04`: `bughouse`, `los-alamos`, `capablanca-chess`, `blindfold-chess`, `racing-kings`, `monster-chess`, `knightmate`, `marseillais-chess`, `progressive-chess`, and `cylinder-chess`. All 30 variants are `verified`.

### Self-Checks Run
- Schema, relative paths, zero Unicode chess glyphs, and size budget check (30 variants, 355.6 KB total).
- Node.js `window.CV.decide` 3-facts contract check + `CVBoard.renderBoardSVG` (normal & flipped) across all 30 variants.
- Full Node.js DOM route audit across `#/`, `#/decide`, `#/variants` (30 `data-cv="variant-card"` elements), `#/shortlist`, `#/bogus-404`, and all 30 `#/v/<id>` pages (`<h1>` exact match, zero runtime errors).
- **Could not check**: Headless Chromium could not launch inside this non-root container due to dbus/zygote restrictions.

---

Round M01-r05: Shareable Table & Shortlist Links, Typo-Tolerant Search, Spare Pieces Drawer & 6 New Variants (36 Total)

### Built
- **Item #11 (Shareable Inventory & Shortlist Links)**: Added "Share table link" in the Decider (`#/decide?inv=...&sl=...`) and "Share shortlist link" in Shortlist (`#/shortlist?sl=...`) using hash query parameters that work cleanly on GitHub Pages sub-paths. Opening a shared link automatically hydrates the table inventory and shortlist.
- **Item #13 (Typo-Tolerant Alias Search)**: Upgraded Browse (`#/variants`) search with bounded Levenshtein edit-distance matching (distance ≤ 2 for words ≥ 5 chars, ≤ 1 for 3–4 chars) across variant names, aliases (`aka`), families, and tags.
- **Item #21 (Collapsible Spare Pieces Drawer)**: Added a compact `<details>` drawer inside the Decider for loose spare pieces (`Q, R, B, N, P, K`), feeding directly into `inventory.spare` and `window.CV.decide`.

### Polished
- **Decider & Shortlist**: Paired "Pick for us" and "Share table link" cleanly in the reveal banner and added instant "Link copied!" visual confirmation with a graceful fallback prompt.

### Content Added (6 new) & Re-Verified (4 existing)
- Added and verified against 2 independent sources each: `peasants-revolt`, `andernach-chess`, `circe-chess`, `pawns-game`, `grand-chess`, and `mini-shogi`.
- Re-verified 4 existing variants (`dice-chess`, `gardner-minichess`, `seirawan-chess`, `xiangqi`) and updated `verified.round` to `M01-r05`.

### Self-Checks Run
- Schema, relative paths, zero Unicode chess glyphs, and size budget check (36 variants, 419.6 KB total).
- Node.js `window.CV.decide` 3-facts contract check + `CVBoard.renderBoardSVG` (normal & flipped) + full simulated-DOM route audit across `#/`, `#/decide`, `#/variants` (36 cards), `#/shortlist`, `#/404`, and all 36 `#/v/<id>` pages.
- **Could not check**: Headless Chromium could not launch inside this non-root container due to dbus/zygote restrictions.

---

Round M01-r06: Stand-In Planner, Tap-a-Piece Inspector, Offline PWA, Cross-Board SVG & 6 New Variants (42 Total)

### Built
- **Item #3 (Stand-In Planner — "Your Table Plan")**: Added a live personalized callout box inside every variant's Equipment section showing whether the game is Ready, Playable with stand-ins, or Missing equipment on the user's current table—with exact substitution instructions.
- **Item #19 (Tap-a-Piece Movement Preview)**: Made every piece on square and points SVG diagrams tappable to reveal an inline Piece Inspector showing the piece's SVG glyph, movement rule, and stand-in suggestion (for fairy and regional pieces).
- **Item #12 (Offline Support)**: Added relative-path `site/manifest.json` and `site/sw.js` (registered with `"sw.js"`) caching all core site assets so the app works offline at a table with zero cell signal.
- **Item #28 (160-Square Cross Board SVG Renderer)**: Added `renderCrossBoard()` in `site/js/board.js` to render Four-Player Chess's 14×14 cross board with Red, Blue, Yellow, and Green territory wings and clockwise turn labels.
- **Item #23 ("Copy 60-second rules")**: Added a 1-tap "Copy rules" button inside the Teach card for texting quick summaries to friends.

### Polished
- **Variant Detail Page (`#/v/<id>`)**: Tightened Equipment and Setup cards with the live Table Plan banner and subtle "Tap any piece on the diagram to inspect how it moves" hint.

### Content Added (6 new) & Re-Verified (4 existing)
- Added and verified against 2 independent sources each: `janggi`, `microchess`, `legan-chess`, `omega-chess`, `kriegspiel`, and `four-player-chess`.
- Re-verified 4 existing variants (`shogi`, `shatranj`, `makruk`, `alice-chess`) and updated `verified.round` to `M01-r06`.

### Self-Checks Run
- Schema, relative paths, zero Unicode chess glyphs, and size budget check (42 verified variants, 488 KB total).
- Node.js `window.CV.decide` 3-facts contract check + `CVBoard.renderBoardSVG` (normal & flipped, including 14×14 cross and 9×10 points) + full simulated-DOM route audit across `#/`, `#/decide`, `#/variants` (42 cards), `#/shortlist`, `#/404`, and all 42 `#/v/<id>` pages.
- **Could not check**: Headless Chromium could not launch inside this non-root container due to dbus/zygote restrictions.

---

Round M01-r07: Side-by-Side Compare, Fairy & Regional Piece Glossary, Hexagonal Board SVG & 6 New Variants (48 Total)

### Built
- **Item #6 (Compare 2–3 Variants Side-by-Side)**: Added a responsive comparison table on `#/shortlist` whenever 2+ variants are starred, comparing game length, Learn/Depth ratings, player counts, and live table readiness side-by-side.
- **Item #9 (Fairy & Regional Piece Glossary — `#/pieces`)**: Added a dedicated `#/pieces` reference view dynamically compiled from `variants.json` (zero hard-coded facts), displaying every non-standard piece's SVG glyph, movement rules, stand-in suggestions, and clickable variant links.
- **Item #27 (91-Cell Hexagonal Board SVG Renderer)**: Added `renderHexBoard()` to `site/js/board.js` rendering Gliński's 3-color regular hexagon directly in SVG, plus added `91-hex board` and `12×8 board` chips to the Decider.

### Polished
- **Shortlist & Catalog**: Connected Browse (`#/variants`) directly to `#/pieces`, bumped offline service worker cache to `cv-afterhours-r07`, and ensured comparison tables stay cleanly contained inside mobile viewports.

### Content Added (6 new) & Re-Verified (4 existing)
- Added and verified against 2 independent sources each: `glinski-hexagonal-chess`, `gothic-chess`, `courier-chess`, `sittuyin`, `dunsanys-chess`, and `chess-with-odds`.
- Re-verified 4 existing variants (`extinction-chess`, `maharajah-and-the-sepoys`, `berolina-chess`, `upside-down-chess`) and updated `verified.round` to `M01-r07`.

### Self-Checks Run
- Schema, relative paths, zero Unicode chess glyphs, and size budget check (48 verified variants, 535.9 KB total — still safely under the 600 KB home transfer budget!).
- Node.js `window.CV.decide` 3-facts contract check + `CVBoard.renderBoardSVG` (square, points, cross, and 91-hex) + full simulated-DOM route audit across `#/`, `#/decide`, `#/variants` (48 cards), `#/shortlist`, `#/pieces`, `#/404`, and all 48 `#/v/<id>` pages.
- **Could not check**: Headless Chromium could not launch inside this non-root container due to dbus/zygote restrictions.

---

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
