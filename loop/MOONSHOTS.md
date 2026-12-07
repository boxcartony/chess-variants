# Moonshots, season 2 (owner's beta notes, Dec 7 2026)

Season 1 (tree, glance cards + swipe, atlas, animated setup + diff, demos, fingerprints, tabletop, box art, 3D board) is live. The owner tested it on his phone. His verdict, in his words:
- "It's all way too word focused. Show, don't tell a LOT more. Anything that can be explained (better) by using a visual should be. Wayyyy too much text and too many different bubbles and sections that don't seem related."
- "The site is WAY too busy."
- "The swipe mode is really hard to find and should be a lot more prominent and fleshed out."
- "The image-gen renders of the fairy pieces are awesome!! I wish the versions in the 3D model spinner were anywhere near that quality." / "The art for the pieces, especially the variant pieces, doesn't read clearly at all, especially in 3D. It all needs more polish."
- Evolution tree: "needs more filters and animations between the filters, like a board size filter that then only shows the 8x8 variants and rearranges them for visibility. Each variant in the tree should have an image showing its setup."
- "I want to be able to play vs the bot in 2D or 3D. We can put a human-level chess engine in it, and the rules for every variant, so we can test playing any of them vs a bot. And a hotseat mode too."

Work these in order. Keep the status column current (open / lab / live / blocked: why). The CALM pass (#1) is not a one-off: it continues as the EDIT step of every round (prompt section 7).

| # | Moonshot | Status |
|---|---|---|
| 1 | CALM: show, don't tell (whole-site visual edit) | live (ongoing edit pass) |
| 2 | Swipe deck becomes the front door | live |
| 3 | Evolution tree v2: filters that rearrange, setup on every node | live |
| 4 | Play: hotseat and vs bot, in 2D and 3D | live |
| 5 | Pieces that read: 2D clarity and 3D models up to the renders | live |
| 6 | Finish the art: every fairy piece rendered, every variant boxed | live (132/132 covers, 31 studio figurines — 90/90 fairy entries) |

## 1. CALM: show, don't tell
Rebuild the look of every public screen around ONE picture per screen and as few words as possible. Concretely:
- A fixed component kit, at most 6 kinds: board, variant card, button, bottom sheet, segmented control, stat. Retire the rest. No rows of pills: a filter row is one segmented control or one "Filters" button that opens a sheet. No pill used as a label; no chip that is not a control.
- Words budget per first screen (390x844): home 25 words, decider 30, variant page 35, tree 15, swipe 20. Everything else lives one tap away (a sheet, "Full rules", "Setup steps"). The checker counts the first-screen words of every public view.
- Variant page order: the board (setup) is the first thing, full width, with the morph from wherever you came from; under it ONE row of three visual facts (players, board, time as icons + numbers, not pills); then the rule demo; then "What's different" as a visual diff; then the "Teach it in 60 seconds" in at most 3 short lines with one visual each; full rules, equipment, stand-ins, history and sources in sheets or collapsed sections.
- Replace explanations with visuals wherever one exists: equipment as drawn objects, not "8x8 square board" text; difficulty as the fingerprint, not "Learn 1/5 · Depth 5/5"; "ready on your table" as a single glowing mark, not a badge with words.
- Kill the clutter that did not earn its place: duplicate entry points, explanatory subtitles under every heading, "complete catalog"-style headers, eyebrow labels above titles, stat boxes nobody needs. When in doubt, cut.
- The header shrinks to the logo and one action; the bottom nav to at most 4 tabs.

## 2. Swipe deck becomes the front door
The home screen IS the swipe deck: full-screen cards of the variants playable at your table (or all of them before the table is set), each card the big setup board plus the name and fingerprint. Swipe left/right to move (with the board morph), swipe up or tap to open the variant, a heart to shortlist. A slim "Your table" control at the top opens the tabletop sheet; changing the table reshuffles the deck with an animation. Flesh it out: deck filters in a sheet (board, players, time, mood), a "surprise me" shuffle, an end-of-deck state, and the shortlist as a compact stack you can swipe too. On desktop the deck sits centred with arrow keys.

## 3. Evolution tree v2
- Every node shows the variant's starting position as a small image (a rendered mini board, crisp at its size), not a text box. Names appear when zoomed in or on tap.
- Filters in a sheet: board size (8x8, smaller, larger, odd shapes), family, players, era, playable at my table. Applying a filter ANIMATES: nodes that drop out shrink and fade, the remaining ones glide into a re-laid-out tree (or a tidy grid by era when the lineage no longer connects), lines redraw. Clearing it animates back.
- Readable lines: route edges so they do not cross through nodes; thin, calm, coloured by branch. No spaghetti at the default zoom.
- Tap a node: a sheet with the big board, the fingerprint, "play" and "open".

## 4. Play: hotseat and vs bot, in 2D and 3D
Play is now IN scope (the owner asked for it). Build it at #/play/<id> (root element data-cv="play") and as a big "Play" button on each variant page.
- Rules: use ffish.js (the WebAssembly variant library from Fairy-Stockfish, npm package ffish-es6, from cdn.jsdelivr.net) for legal moves, check, game end and FEN in every variant Fairy-Stockfish supports. For variants it supports only through a custom definition, write the definition (Fairy-Stockfish variant configuration, the variants.ini format) in the variant's data and load it; check it against the rules you researched. Variants that cannot be defined honestly get FREE play (pieces move anywhere, no rules enforced) with a small clear note, never fake enforcement.
- Bot: Fairy-Stockfish compiled to WebAssembly. It needs SharedArrayBuffer, which GitHub Pages only allows with cross-origin isolation: add that through the site's OWN service worker (one service worker for the whole site: merge it with the offline worker; use COEP credentialless so fonts and the CDN keep loading). If isolation is unavailable, fall back to a single-threaded build or a lighter search, and say "Bot unavailable on this device" rather than failing silently. Strength levels from beginner to strong (skill level and short think times), so it plays like a human at the low end. Credit Fairy-Stockfish (GPL) on an About sheet.
- Modes: vs bot (pick side and level) and hotseat (two people, one phone; optional board flip each move). Undo, new game, resign, the move list in a sheet, and a result screen.
- 2D board first (the same board the site uses everywhere, tap-tap and drag to move, legal targets shown, last move marked, check glow, promotion picker, drops from a hand for drop variants). Then 3D (the same three.js scene as the 3D board view, with tap-to-move and smooth piece animation).
- Engine and rules files may live in site/engine/ if the CDN route does not work (the checker allows files up to 15 MB there), and they load only when a game starts.
- Data: an optional "play" field per variant (prompt section 4b).

## 5. Pieces that read
- 2D: every piece must be identifiable at 28 px. Redraw the fairy piece glyphs as bold, simple silhouettes that echo their render (a Cannon looks like a cannon, an Archbishop like a bishop-knight). Use the renders as tokens wherever a board is big enough (setup boards, play, the atlas). Consistent ivory/ebony treatment for all pieces, standard ones included.
- 3D: bring the models up to the renders: proper lathe profiles with bevels and real detail (crowns, mitre slits, manes), physically based materials (ivory with subsurface feel, lacquered ebony), environment lighting and soft contact shadows, a felt board with wood frame. Fairy pieces modelled from their render (combine parts, e.g. bishop body + knight head). Aim for the spinner to look like the renders. Keep it fast: share geometry, cap triangles, render on demand.

## 6. Finish the art
- A matte figurine render for EVERY distinct fairy piece (merge aliases), same style as the ones the owner loved (keep that style exactly).
- Box art for every variant (about 10 per round until all 132 have one).
- Tree and card thumbnails generated from the data (SVG or canvas), so they never fall behind.
