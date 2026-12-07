# Moonshots (owner's vote, Dec 2026)

The site works and its content is strong, but it reads like a text catalogue. The owner wants it to be VISUAL: someone glancing at a phone should see what makes each variant different before reading a word. These are his picks, in his priority order. Work them top to bottom. They come BEFORE loop/BACKLOG.md this marathon (the backlog is still yours for small items).

Keep the status column current (open / lab / live / blocked: why). "lab" = built behind #/lab (see the rules at the bottom), not yet in the main navigation.

| # | Moonshot | Status |
|---|---|---|
| 1 | Evolution tree (TOP PRIORITY) | live |
| 2 | Setup at a glance + morphing swipe | live |
| 3 | Fairy piece atlas with rendered pieces and 3D models | live |
| 4 | Animated setup + diff vs standard chess | live |
| 5 | Rule-in-motion demos | live |
| 6 | Variant fingerprints | live |
| 7 | Illustrated tabletop decider | live |
| 8 | Game-shelf box art | live |
| 9 | 3D board view | live |
| 10 | Camera setup overlay (long shot, last) | blocked: live in #/lab/camera; requires real phone camera hardware validation outside sandbox |

## 1. Evolution tree (TOP PRIORITY)
The owner's words: "this is exactly what I wanted from the beginning." A zoomable, pannable family tree of chess from chaturanga to today, at #/tree (root element data-cv="tree"), replacing the plain timeline.
- Every variant in the data is a node; historical ancestors that are not full variants (for example ancient Indian ashtapada-era forms, medieval courier/shatranj offshoots) may appear as small labelled waypoints.
- Lines show real lineage: what each variant came from (data field `lineage`, see the prompt's section 4b). Branches group naturally: the Indian root, the eastern branch (xiangqi, janggi, shogi family, makruk, sittuyin), the western branch (shatranj, medieval, modern chess), then the modern variant explosion (shuffle, capture-goal, drop, large-board, fairy, multi-player...).
- A time axis: years run down (phone, portrait) with era bands (ancient, medieval, early modern, 20th century, internet era). Pinch or buttons to zoom, drag to pan, a "fit" button, and the tree opens centred on something interesting rather than the top-left corner.
- Each node shows a tiny starting-position thumbnail (or the family glyph when zoomed far out), the name and the year. Tap = a bottom sheet with the tagline, "playable at your table?" status from the saved inventory, and a link to the full page.
- The variants you can play with your saved table GLOW; a toggle dims the rest.
- Search jumps to a node and highlights its line back to the root ("how did we get here?").
- Smooth at 60 fps on a mid-range phone with 130+ nodes: render with SVG or canvas, no layout thrash, and no library heavier than it needs (d3 from jsdelivr is fine if it earns its place).
- Lineage must be researched like the rules: no invented ancestry. When the honest answer is "inspired by modern chess generally", say so and hang it off modern chess.

## 2. Setup at a glance + morphing swipe (the owner's own idea)
"Immediate visuals for the setup of each variant so you can see what makes them unique at a glance. Animations that shuffle the pieces and transform the size of the board as you swipe between different variants."
- Every variant card everywhere (browse, decider results, shortlist, tree sheet) shows a mini board drawn from its placement: real proportions (6x6 looks small, 10x10 looks big, hex looks hex), with the squares or pieces that differ from standard chess picked out in the accent colour, so the card says "this one is different HERE" at a glance.
- A full-screen swipe viewer (from any list: swipe left/right through the current results). Between variants the board MORPHS: it grows or shrinks to the new size, pieces glide (FLIP-style) from their old squares to their new ones, new pieces fade or drop in, removed ones fly off. It should feel physical, 300-600 ms, interruptible by the next swipe, and honour prefers-reduced-motion (crossfade instead).
- Under the board in the viewer: name, one-line hook, ready/stand-in/missing status, and the button into the full page.

## 3. Fairy piece atlas with rendered pieces and 3D models
#/pieces becomes a gallery of every distinct fairy piece (merge aliases: an Archbishop is an Archbishop whatever a variant calls it; list its other names).
- RENDERED ART: generate a portrait of each distinct piece with your image generation. Style: a matte, smooth figurine render (like a painted vinyl or clay tabletop miniature), soft studio light, three-quarter view, on a plain dark felt-green backdrop (#13261c) so every image sits on the site's colours; one consistent set, ivory and ebony versions where it helps. Readable silhouettes: an Archbishop should look like a bishop-knight hybrid, a Cannon like a cannon. Save each as WebP, at most 768 px and 150 KB, in site/art/pieces/<piece-id>.webp (and -dark.webp for the ebony one if you make both).
- 3D: a small three.js model per piece built from simple shapes (lathe profiles, extrusions, spheres), in the same ivory/ebony materials, that the user can spin with a finger on the piece's detail sheet. Load three.js only when a 3D view opens (pinned version from cdn.jsdelivr.net), so the rest of the site stays light and works without it.
- MOVEMENT: an animated move diagram per piece (rays that draw outward from the piece, leaps that arc), plus its Betza notation, the variants that use it, and what to use as a stand-in (with a small drawing of the stand-in, e.g. an upside-down rook).
- Use the same art for the fairy pieces on every board diagram where it reads at small size; keep your SVG glyphs as the fallback and for tiny boards.

## 4. Animated setup + diff vs standard chess
On each variant page, the board is the FIRST thing under the title (not two screens down).
- "Watch the setup": pieces drop onto the board rank by rank with a satisfying beat; then a STEP MODE for the real table: one rank (or one piece type) at a time, big, with Next/Back buttons the thumb can reach, so you can set up a real board along with the phone.
- "Diff vs chess": a toggle that overlays the standard chess start and highlights exactly what changed: moved pieces (ghost on the old square, arrow to the new), new pieces (accent ring), missing pieces (dashed outline), extra or missing ranks and files (shaded). For non-8x8 boards, show the standard 8x8 outline over the bigger or smaller grid.

## 5. Rule-in-motion demos
Each variant's signature rule as a short looping animation on its page (watch only, not a playable board): an atomic capture blowing up the neighbourhood, the duck being placed, a crazyhouse drop, a Marseillais double move, the Benedict flip, three-check's counter ticking...
- Driven by data: the optional `demo` field (prompt section 4b). The renderer plays steps with effects; a caption explains each step in one line.
- Every demo must be LEGAL under the variant's rules and actually show the rule that makes it special. Start with the 30 most popular variants and grow from there.

## 6. Variant fingerprints
A compact, unique glyph per variant (radar or petal shape) from its traits: chaos, luck, depth, learning curve, game length, player count, board size. Same scale for all, so two fingerprints side by side compare instantly. Shown on cards, in compare, and as the decider's "why it fits" visual. Data: the optional `traits` field (section 4b) plus existing difficulty/minutes/equipment.

## 7. Illustrated tabletop decider
The decider's inventory step as an illustrated felt table seen from above: tap or drag illustrated items (8x8 board, 10x10 board, Go board, chess sets, a pile of coins, dice, a rubber duck, a deck of cards, extra players' chairs) onto the table; each item lands with a little bounce and the "you can play N variants" counter and the result thumbnails update live. The current chip inputs stay available as an accessible "list view" toggle and must keep producing the same inventory object for window.CV.decide.

## 8. Game-shelf box art
Every variant gets cover art: a generated image in a consistent "boxed board game on a shelf" style (no real brands, logos or copied box designs; the variant's name may appear in a clean label you render in HTML over the image, not baked into it). Browse gains a "shelf" view where the boxes stand side by side with their spines. Save as WebP, at most 600 px wide and 120 KB, in site/art/covers/<variant-id>.webp, referenced from the variant's `art.cover`. Generate in batches across rounds (about 15-20 per round); variants without art fall back to a generated SVG cover built from their board and fingerprint.

## 9. 3D board view
A "3D" button on each variant page that opens the starting position as a 3D scene (three.js, lazy-loaded): the board at its real size and shape, the pieces as the same 3D models as the atlas, orbit with one finger, pinch to zoom, a reset view. Must stay above 30 fps on a mid-range phone; fall back to the flat board on error.

## 10. Camera setup overlay (long shot, last)
Only after 1-9 are live. Behind #/lab: open the camera (only after the user taps, never on load), let the user line up the board by dragging its four corners on the camera image, then draw the starting position over the real board so they can place pieces into the ghosts. No uploads, nothing leaves the phone. If it does not work reliably, leave it in the lab with an honest note in REPORT.md.

## Rules for moonshots
- One moonshot (or one clear chunk of a big one) per round. Big ones may take two or three rounds.
- Until a moonshot is good enough for the main navigation, it lives behind #/lab: a simple page listing the experiments in progress with links to them (#/lab/<name>). The owner previews them on his phone from there. A lab page may be rough, but it must not throw console errors (the checker loads #/lab).
- Never let a moonshot break or slow down what already works: lazy-load heavy code (three.js, big art) only on the views that need it; the home page stays light.
- When a moonshot goes live, set its status to "live" and say so in REPORT.md; the owner will judge it on his phone.
