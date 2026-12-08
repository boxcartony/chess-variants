# Moonshots, season 3: the game (owner's notes and QC of M10 r18, Dec 7 2026)

Season 2 is live: calm pass, swipe deck as the front door, tree v2, play mode, sculpted 3D pieces, 132/132 covers, 31 studio figurines, 126 rule demos. The owner's notes before M10 r10, in his words:
- "The rules in motion section doesn't read. It shouldn't autoplay and there should be arrows."
- "Swipe mode needs swipe functionality." / "Swipe mode needs more info right up front on every variant's card."
- "The chess board GUI we're using is very ugly. It needs to be looked at and polished every round."
- "Every variant needs to be playable vs a bot that follows the rules, and the rules need to work for every game. Make the in-browser chess game a much higher priority."
- "Use three.js to start building assets for it on every turn. We want very distinct and identifiable models for every piece and every fairy piece. And a working 3D chess engine in three.js."

What M10 delivered, judged on a phone-sized browser with a Fairy-Stockfish oracle:
- DONE WELL, keep and protect: the rule-in-motion stepper (manual, arrows, step card, move pill); real drag-to-swipe with tilt; the walnut/baize board on variant pages; the fairy figurine renders and the atlas move diagrams; 132 box covers; the illustrated tabletop decider.
- NOT DONE: "113/132 enforced" is not true. The play engine (js/play.js) knows about 15 piece letters; every other letter moves like a king (xiangqi chariots, horses, advisors and cannons; janggi; courier, spartan, wildebeest, tori, kyoto, hiashatar, whale shogi). Xiangqi soldiers move like shogi silver generals, shogi pawns capture diagonally, the shatranj ferz moves like a queen, cylinder chess does not wrap, dark chess has no fog, checkless chess allows checks, kamikaze and Benedict ignore their one rule, chess960 can never castle when the king is not on the e-file. ffish is downloaded after the first move and the result is thrown away. 28 of the 113 engine_variant names do not exist in Fairy-Stockfish, microchess points at micro SHOGI, and 16 configs reuse built-in names, so Fairy-Stockfish silently ignores them.
- BROKEN ON EVERY DEVICE: 3D play. get3DSyncPayload() in js/play.js reads state.moves.length; the state has history, not moves, so the 3D view always says "3D unavailable offline". With that one word fixed the 3D board renders (see shots).
- UGLY: on #/play the board's empty ranks collapse to half height (the grid has no row template), so the board is not square. The home deck card still uses the old flat board, not the walnut/baize one.
- The bot is a depth-2/3 search with material + centre only: weak, and "Strong" takes 11 s per move on Grand Chess on a desktop (a phone is 3-5x slower).
- The tree at "Fit" is a cloud of 132 identical tiny 8x8 thumbnails with no names and a fan of lines into one node. Browse thumbnails also all look the same.
- Smaller: the deck action row puts 5 buttons into a 4-column grid, so the "→" button wraps onto its own row; the deck filter sheet stays open after leaving the home screen; the "Autoplay" pill's text spills out of its border; demo step dots wrap around Prev/Next when a demo has more than 3 steps; xiangqi and janggi diagrams show chariots and advisors as letters in circles ("X", "V"); the atlas says the Chancellor is "also called Advisor (Guard), Bodyguard (Hia)" (different pieces merged by letter); 3D crops the a- and h-files at 390 px; the Chess960 rule demo plays "2. Nf3" as g1-f3, but g1 holds a ROOK in the example position, so a rook jumps like a knight (the judge now replays demos through Fairy-Stockfish: S22).
- Drift: M08 and M09 spent ~50 rounds adding presets, quick filters and demos. The front of house has more toggles than ever. That stops now (prompt 2b, "the control freeze").

Work these in order. Keep the status column current (open / lab / live / blocked: why). "live" needs proof: the checker passes it AND its screenshot shows it working. Your own sandbox tests are welcome but are not proof.

| # | Moonshot | Status |
|---|---|---|
| 0 | Round-1 punch list (everything under "NOT DONE", "BROKEN" and "Smaller" above) | open |
| 1 | Honest rules: Fairy-Stockfish as the rules core, proven by the checker | open |
| 2 | A bot worth playing: Fairy-Stockfish engine, levels from beginner to strong | open |
| 3 | The board, polished every round, one renderer everywhere | open |
| 4 | 3D that looks like the renders: a distinct model for every piece | open |
| 5 | Tree v3: readable at a glance | open |
| 6 | Swipe deck v2: the cover art and the setup, full bleed | open |

## 0. Round-1 punch list
Fix every item above in round 1 (most are one-line fixes), then make H14, H15 and H16 pass. The fastest honest path for H14 in round 1: wire ffish (moonshot 1) for the variants Fairy-Stockfish knows built in, mark every other variant "free" for now, and promote them back one by one, with proof, in later rounds.

## 1. Honest rules (the owner's top priority)
- ffish (Fairy-Stockfish's rules library, vendored in kit/vendor; copy it into site/engine/ffish/) decides legal moves, check, game end and the FEN for every variant it can express: its built-in variants (list in kit/README.md) and your own definitions in the variants.ini format, named cv<id> (e.g. [cvmonochromatic:chess]). Check every definition against the researched rules: the start position, every piece's moves, promotion, castling, drops, win conditions. One code path: the board, the bot, the move list and window.CV.play.probe all ask the same engine.
- Rules Fairy-Stockfish cannot express (double moves, Andernach colour flips, Circe rebirth, Magnetic pushes, vanishing squares, Grid lines...) may use your own engine ("engine": "custom"), but only with play.tests that prove the special rule, including at least one thing it must REFUSE. Write the tests from the researched rules, not from what your engine happens to do.
- Everything else is "free" play with an honest one-line note. Hidden information (Kriegspiel, dark chess, fog of war) is free until it really hides pieces.
- Promote at least 8 variants per round from free to proven. Target: 80+ honest variants (S21 at 65% or more).
- Chess960: real random starts (and the castling rules), via Fairy-Stockfish's chess960 flag.

## 2. A bot worth playing
- Fairy-Stockfish itself (kit/vendor/npm/fairy-stockfish-nnue.wasm@1.1.12, GPL-3.0; copy into site/engine/fairy-stockfish/ with its Copying.txt) in a Web Worker, speaking UCI: UCI_Variant (or a loaded cv definition), Skill Level and short movetimes for levels Beginner, Casual, Club, Strong. It needs SharedArrayBuffer, so it only runs when crossOriginIsolated is true (the site's service worker already adds COOP/COEP; it takes effect after the first reload). Where it cannot run (iOS without isolation, first visit), fall back to your search over ffish's legal moves, and say so quietly in the level picker ("Strong needs a reload" or similar, never an error).
- A reply within 2 s at every level on a phone. window.CV.play.bot(id, moves, level) is the same code the game uses.
- Credit Fairy-Stockfish and ffish (GPL-3.0) with a link to their source on an About sheet.

## 3. The board, polished every round (owner's note, standing order)
- ONE board renderer for every board on the site: home deck card, browse, tree nodes, variant page, play, demos. Square cells always (or the variant's true geometry), walnut frame, baize and parchment squares, crisp coordinates.
- Pieces readable at 28 px, a distinct silhouette for every piece type in the catalog. Regional sets drawn properly: xiangqi and janggi as discs with a drawn emblem per piece type (never a letter in a circle), shogi pieces as pentagons pointing at the opponent with distinct marks, whale shogi's six whales distinct. The figurine renders as tokens where the board is big enough.
- Play feel: drag or tap-tap, legal targets, last move, check glow, captured pieces tray, promotion picker, a short piece-slide animation, optional subtle move sound and haptic tap (off by default, one switch).
- Each round: name in REPORT.md the one board detail you polished, and check it in the screenshots.

## 4. 3D that looks like the renders (owner's note: build assets every round)
- A distinct, identifiable model for EVERY piece type in the catalog, standard and fairy. Kitbash from shared parts the way the renders do it (Chancellor = rook tower + knight head, Archbishop = bishop body + knight head, Cannon = carriage + barrel, Elephant = trunked head...). At least 3 models made or improved every round.
- Make #/lab/lineup: every 3D piece model in one labelled turntable grid (behind the curtain, so labels are fine). The checker screenshots it each pack, so the owner and you can see every model side by side.
- Look: environment lighting (RoomEnvironment from three's addons or a baked equivalent), soft contact shadows, ivory and ebony with real material difference, walnut frame, camera framed so every file is visible at 390 px. Render on demand, shared geometry.
- 3D play keeps working (H15): tap to move, the same legal targets, piece glide.

## 5. Tree v3: readable at a glance
- At "Fit" a person must see a tree, not a cloud: era bands labelled (Ancient, Medieval, 1500-1899, 20th century, Internet), the main trunk named (Chaturanga to Shatranj to modern chess), families as named branches you can open, counts on collapsed branches.
- Node thumbnails that differ: draw piece TYPES in distinct colours or shapes at thumbnail size so a 10x8 board with archbishops looks different from plain chess; or use the cover art crop.
- Filters (the existing sheet) re-lay out into labelled groups, with names under the nodes.

## 6. Swipe deck v2
- The card is the cover art, full bleed, with the big setup board on it, the name, and one row of facts (players, board, time) plus the fingerprint. The board fills the card's width.
- One action row that fits (back, shortlist, Play, Open, next) on a 360 px phone. "Play" starts a game against the bot immediately.
- An end-of-deck state, and the shortlist as a stack you can swipe.
