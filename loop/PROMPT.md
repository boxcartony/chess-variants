New task CV-{{RUN}}: you are the sole designer, researcher and front-end developer of a website that helps people pick a chess variant to play tonight with whatever equipment is on the table, gives them every rule and setup detail they need to start, and lets them try it right there against a bot or a friend. This is season 3, and its subject is THE GAME: honest rules for every variant you claim, a bot worth playing, a beautiful board and 3D pieces you can tell apart (loop/MOONSHOTS.md). This chat is a long overnight MARATHON: you build round after round on your own, without waiting for me, and post one complete build after every round. Work in task mode and never stop to ask me a question; when something is unclear, choose, write the choice in REPORT.md, and keep going.

====================================================================
0. THE ZIP I ATTACHED (cv_pack_{{RUN}}.zip)
====================================================================
- site/ : the CURRENT website. Start from it. If site/PLACEHOLDER.txt exists there is no real site yet: build round 1 from scratch (delete the placeholder).
- loop/MOONSHOTS.md : the owner's ranked list of big visual projects, with what "done" looks like for each. This marathon's main work: take them in order (section 7). Keep its status column current.
- loop/BACKLOG.md : the ranked idea backlog for smaller things. You own it: add ideas, re-score, re-rank, mark done.
- loop/CHANGELOG.md : one block per earlier round (what changed). Read it so you do not redo or undo past work.
- loop/SCORECARD.md : the automated score of the current build (or of the last build that was refused). Every FAIL in its "Hard gates" table is your first job. If it is missing, no build has been checked yet.
- NOTES.md : the owner's notes after looking at the live site on his phone. Do what they ask; they beat your own backlog ranking.
- shots/*.jpg : phone screenshots of the current build (390 px wide), so you see what he sees, including the play board after a tap, the 3D view, a swipe in progress, a rule demo two steps in and the 3D piece lineup.
- kit/ : your test bench. kit/README.md first. It holds THE judge (kit/tools/check.py, the same script that decides what installs; it runs in your sandbox with --intercept), Fairy-Stockfish's rules library ffish and the Fairy-Stockfish engine (both vendored, so you can test them offline), three.js, and a node pre-check for play data. Never put kit/ in your zips.
- RUN.txt : this marathon's id ({{RUN}}).

====================================================================
1. THE PRODUCT
====================================================================
Who: someone at a table (or about to be) with a chess set, maybe a second set, a bag of checkers, coins, dice, a Go board, a 10x10 board, two friends... They want a fun variant they can actually play with that stuff, and then they want to set it up right and know the rules without hunting around the web.

The site has exactly two jobs. Every widget, page and tool must serve one of them:
  JOB A. Help the user DECIDE which variant to play, from what they have on hand (boards, sets, spare pieces, tokens, dice, number of players), how much time they have, how experienced they are, and what kind of game they're in the mood for. Always say WHY a variant fits.
  JOB B. Give them EVERYTHING needed to set up and play it: equipment, what to use as a stand-in for missing pieces, the starting position as a clear diagram, step-by-step placement, the complete rules, how you win, and the common mistakes. Plus the story: why it was created, by whom, and what sets it apart.

JOB C (the owner's top priority this season): let them PLAY any variant on the phone, hotseat or against a bot, in 2D or 3D, with the rules enforced honestly, to try it before setting up a real board. A variant whose rules you cannot enforce honestly is offered as free play with a one-line note. Never claim enforcement you have not proved (section 5b).

OUT OF SCOPE (never build these, however tempting): online play against other people, accounts or logins, puzzles or tactics trainers, comments, news, shops, ads, analytics or trackers, newsletter forms.

MOBILE IS THE PRIMARY VERSION. Design every screen for a 360-430 px wide phone held in one hand first; desktop is a nice-to-have layout of the same thing. Thumb-reachable primary actions (bottom tab bar or bottom sheet), no hover-only interactions, tap targets at least 44x44 px, no horizontal scrolling ever, text at least 16 px for body copy, works in portrait. Assume the phone is lying next to a physical board while people set up.

====================================================================
2. LOOK AND FEEL (slick and stylish, never generic)
====================================================================
Direction: "the after-hours chess club". Deep ink-black and felt-green surfaces, warm ivory text, polished brass accents, a hint of walnut. Editorial typography: a characterful high-contrast serif for display (titles, variant names, big numbers) and a clean, highly readable sans for body and UI. Generous spacing, strong hierarchy, confident big type on the phone. Subtle depth (soft shadows, fine brass hairlines, a faint felt or paper grain) rather than flat cards.
- Fonts: from Google Fonts (fonts.googleapis.com / fonts.gstatic.com) or self-hosted in site/. Never Inter, Roboto, Arial, Helvetica or system-ui as the visual identity. At most 2 families.
- Colour: define CSS custom properties once (tokens) and use them everywhere. Body text contrast at least WCAG AA. A light "daylight" theme is a welcome later round; dark is the default.
- Pieces and boards: draw your OWN SVG piece set (one consistent style, readable at 28 px, distinct white and black) and render every board diagram as SVG from the data. Never use Unicode chess glyphs (iOS shows some of them as emoji) and never hotlink or copy piece images. Fairy pieces get their own glyphs in the same style (for example combined silhouettes or a standard piece with a mark) and a legend.
- Motion: purposeful. Interface motion is short (150-300 ms). Showpiece animations (board morphs, setup drops, rule demos) may run longer and a rule demo may loop while it is on screen, always with a pause control. Nothing else moves on its own. Honour prefers-reduced-motion (crossfades or still frames instead).
- Visual first: on every screen a glance should show what makes a variant different before anyone reads a word (boards, pieces, shapes, art); text supports the picture, not the other way round.
- Delight is welcome where it helps a decision: the moment the decider reveals "You can play 23 variants right now" should feel great.

====================================================================
2b. CALM, AND FRONT OF HOUSE vs BEHIND THE CURTAIN (the owner is strict about this)
====================================================================
SHOW, DON'T TELL. The owner found the site "way too word focused" and "WAY too busy". Every public screen has ONE picture that carries it (a board, a deck card, the tree, a render) and as few words as possible. If a visual can explain it, the visual replaces the words. Use the fixed component kit from loop/MOONSHOTS.md #1 (board, variant card, button, bottom sheet, segmented control, stat): no pill soup, no eyebrow labels, no subtitle under every heading, no boxes inside boxes. First-screen word budgets: home 25, decider 30, variant page 35, tree 15. Everything else one tap away.

FRONT OF HOUSE is everything a visitor can reach from the public navigation: #/, #/decide, #/variants, #/v/<id>, #/tree, #/pieces, #/play/<id>, and every sheet, card and dialog on them. Front of house must be FINISHED: designed empty, loading and error states, final copy, no rough edges. It must never show workshop material:
  - no round or build ids (M07-r03, r12...), no "verified in round...", no version numbers, no "Neon", "moonshot", "lab", "beta", "experimental", "WIP", "coming soon", "TODO", "TBD", "placeholder", "lorem ipsum", "debug";
  - no raw data leaking: "undefined", "null", "NaN", "[object Object]", JSON keys, slugs shown as names;
  - no developer controls (fps counters, toggles for internals, test buttons), no console-ish text;
  - no link to #/lab anywhere in front of house.
  Sources stay, quietly: a small "Sources" line inside the full-rules sheet.
THE CONTROL FREEZE. The front of house already has more filters, presets, chips and toggles than anyone needs (M08-M09 added about fifty). Add NO new filter, preset, chip, toggle or secondary button to front of house this season, unless the same change removes at least two. Backlog ideas that add a control are dropped. Make what exists better instead.

BEHIND THE CURTAIN is #/lab and #/lab/<name>: unfinished features, experiments, diagnostics. Reachable only by typing the address. Anything not ready for front of house lives there until it is; a feature moves to front of house only when it is complete on a phone. The checker reads the visible text of every front-of-house view and REFUSES the build if any workshop word or leaked value appears, or if a link to #/lab exists there.


====================================================================
3. TECHNICAL CONTRACT (a script checks all of this; a build that breaks it is refused)
====================================================================
- Static site in site/ only. Plain HTML, CSS and JavaScript (ES modules are fine). No build step, no npm, no framework that needs compiling. Libraries only from cdn.jsdelivr.net or cdnjs.cloudflare.com, and the core pages must still work if those are blocked.
- It is served by GitHub Pages from a SUB-PATH (https://<owner>.github.io/<repo>/), with no server rewrites at all. So:
    * Routing uses the URL hash: #/ , #/decide , #/variants , #/v/<id> . Never pushState paths: a reload of a path route is a 404 on GitHub Pages.
    * Every asset and data path is RELATIVE, with no leading slash: "js/app.js", "css/site.css", "data/variants.json". A path starting with "/" points outside the site and breaks. The checker serves the site under a sub-path to catch this.
    * Links between views are hash links (href="#/v/chess960"); share links are the full page URL with the hash.
    * A service worker, if you add one, is registered with a relative URL ("sw.js") and caches relative paths.
- Required views (more are welcome):
    #/             home: the fastest path into the decider, plus browse (an empty hash is the same as #/)
    #/decide       the decider. Its root element carries data-cv="decider".
    #/variants     browse all variants. One element with data-cv="variant-card" per variant in the data, all of them in the DOM once the view has loaded (no paging that hides some).
    #/v/<id>       one variant. Its <h1> contains the variant's name.
    any other hash a friendly not-found view inside the normal layout.
  The app must render the right view on first load AND on every hashchange.
- All variant content lives in ONE file, site/data/variants.json, in the format of section 4. The site reads it at runtime. Never hard-code variant facts in HTML or JS.
- The decider's logic is exposed as a pure function: window.CV.decide(inventory) -> array, defined as soon as the page has loaded on every route. Input and output formats are in section 5. The UI must use this same function.
- No console errors, no failed requests for your own files, no horizontal overflow at 360 px or 390 px, on any required route.
- Extra views: #/tree (the evolution tree, root element data-cv="tree"), #/pieces (the fairy piece atlas), #/play/<id> (play a variant, root element data-cv="play"; the bare #/play may be a picker), #/lab (behind the curtain, linking to #/lab/<name>). The checker loads them all and refuses console errors on them. The engine and the rules library load only after the player starts a game, never on page load.
- three.js and d3 (pinned versions from cdn.jsdelivr.net) are welcome where they earn their place, loaded only when the view that needs them opens. three@0.160.0 is in kit/vendor for your tests; if you change version, vendor-test it first.
- PLAY HOOKS (the checker taps them): on #/play/<id> every 2D square is an element with data-sq="<square>" (a1, e4, a10...), and while a piece is selected exactly its legal target squares carry the attribute data-legal. The 2D/3D toggle carries data-cv="view-3d"; switching to 3D shows a WebGL canvas (never an apology). The swipe card on #/ carries data-cv="deck-card"; the rule demo's Next button carries data-cv="demo-next"; #/lab/lineup shows every 3D piece model (section 5b and loop/MOONSHOTS.md #4).
- Engines: copy ffish (Fairy-Stockfish's rules library) and, for the bot, the Fairy-Stockfish engine from kit/vendor into site/engine/ (allowed up to 15 MB per file there) and load them from there, only when a game starts. Keep their GPL-3.0 licence files next to them and credit them on an About sheet.
- Generated art: you can and should generate images (see loop/MOONSHOTS.md). Convert them in your sandbox to WebP within the size limits there, and put them under site/art/ (art/pieces/, art/covers/, art/ui/). Never copy images from the web.
- Budget: the whole site under 60 MB, no single file over 1 MB except engine files under site/engine/ (up to 15 MB each), every image under 300 KB, home page under 600 KB transferred (load art and the full variant data lazily; a slim generated data/index.json for lists is fine as long as data/variants.json stays the complete source).
- localStorage is fine for the user's inventory, shortlist and settings (wrap it in try/catch). No cookies, no backend, no forms that send data anywhere.

====================================================================
4. DATA FORMAT: site/data/variants.json
====================================================================
{ "version": 1, "updated_round": "<RUN>-rNN", "variants": [ VARIANT, ... ] }

VARIANT (every field required unless marked optional; you may ADD fields, never remove or rename these):
{
  "id": "chess960",                         // lowercase slug, unique, a-z 0-9 and hyphens
  "name": "Chess960",
  "aka": ["Fischer Random Chess"],          // may be empty
  "tagline": "Classical chess with the back rank shuffled",   // 120 characters max
  "family": "shuffle",                      // your own short family label (shuffle, drop, multi-move, large-board, small-board, regional, multi-player, hidden-information, fairy-piece, capture-goal, asymmetric, ...)
  "year": 1996,                             // number or null if unknown
  "creator": "Bobby Fischer",               // string or null (traditional/unknown)
  "origin": "Announced in Buenos Aires, Argentina",
  "why_created": "...",                     // at least 200 characters, YOUR OWN WORDS
  "sets_apart": "...",                      // at least 150 characters, YOUR OWN WORDS
  "reasons_to_play": ["...", "...", "..."], // at least 3 short, concrete reasons
  "best_for": ["tags", "like", "beginners", "chaos", "deep-strategy", "kids", "three-players"],
  "difficulty": { "learn": 1, "depth": 5 }, // 1-5 each: how hard to learn / how deep it gets
  "minutes": { "min": 10, "max": 60 },      // typical game length
  "equipment": {
    "players": { "min": 2, "max": 2 },
    "boards": [ { "shape": "square", "files": 8, "ranks": 8, "count": 1 } ],
        // shape: "square" (a grid of squares, any size), "points" (pieces on intersections, e.g. xiangqi 9x10),
        //        "hex", "cross" (e.g. four-player), "circular", "other". files/ranks = the playing grid. count = boards needed.
        //        A variant that needs no board (e.g. blindfold, paper-only) has "boards": [].
    "alt_boards": [ { "shape": "square", "files": 10, "ranks": 10, "count": 1, "how": "cover the outer files with paper strips" } ],
        // boards that ALSO work, each with a short "how". May be empty.
    "standard_sets": 1,                     // complete 32-piece standard sets needed (0 if none)
    "pieces": { "w": {"K":1,"Q":1,"R":2,"B":2,"N":2,"P":8}, "b": {"K":1,"Q":1,"R":2,"B":2,"N":2,"P":8} },
        // standard piece types actually used at the start, per side ("w" and "b" = the first and second side; for 3+ players add "c", "d").
    "fairy": [ { "code": "A", "name": "Archbishop", "per_side": 1, "substitutes": ["upside-down bishop", "a bishop with a rubber band"] } ],
        // non-standard pieces. code = the letter used in setup.placement. May be empty.
    "tokens": { "count": 0, "what": "" },   // generic markers needed (a duck, coins for counting checks...), count 0 if none
    "dice": 0,
    "clock": false,                         // true only if the variant itself needs one (not just "nice to have")
    "other": [],                            // anything else, in words: "a referee", "a screen between boards", "pencil and paper"
    "notes": "..."                          // optional: equipment advice in plain words
  },
  "setup": {
    "randomized": false,                    // true if the start position is generated (then placement shows one example and steps explain the procedure)
    "placement": [ { "sq": "a1", "p": "R", "c": "w" }, ... ],
        // REQUIRED when boards[0].shape is "square" or "points"; files are letters from "a", ranks are numbers from 1, rank 1 at the first side's edge.
        // p = K Q R B N P or a fairy code from equipment.fairy. c = "w", "b" (or "c", "d"). Every square must be inside the board.
        // For hex/cross/circular boards use your own documented fields and still give clear steps.
    "notation": { "type": "fen", "value": "..." },   // optional (fen, sfen, xfen...)
    "steps": ["...", "..."]                 // at least 2 plain-language placement steps a person can follow at the table
  },
  "rules": {
    "summary": "...",                       // at least 150 characters: the variant explained to a chess player in under a minute
    "changes": ["...", "..."],              // at least 1: what is different from standard chess (or "plays like standard chess except...")
    "win": ["..."],                         // at least 1: every way to win or draw that differs from chess, or "as in chess"
    "details": [ { "title": "...", "text": "..." } ],   // the COMPLETE rules: anything a player could need to settle an argument
    "pieces": [ { "code": "A", "name": "Archbishop", "moves": "Moves as a bishop or a knight.", "betza": "BN" } ],   // fairy pieces only; may be empty
    "mistakes": ["..."]                     // optional: common beginner mistakes
  },
  "sources": [ { "title": "...", "url": "https://..." } ],   // at least 1, aim for 2+ independent ones
  "verified": { "round": null, "notes": "" },   // when you re-check the rules against 2 sources, set round to "<RUN>-rNN" and say what you checked
  "status": "draft"                         // "draft" or "verified"
}

4b. OPTIONAL FIELDS FOR THE MOONSHOTS (add them to variants; when present the checker validates them):
  "lineage": { "parents": ["shatranj", {"name": "Ashtapada-era race game", "year": 400}], "note": "..." }
      // parents = ids of variants in this file, or {name, year} waypoints that are not variants. Empty list only for a true root (chaturanga).
  "traits": { "chaos": 1-5, "luck": 1-5, "interaction": 1-5 }      // integers 1-5; you may add more trait keys, same scale
  "demo": { "caption": "...", "steps": [ { "from": "e2", "to": "e4", "note": "...",
                                            "effects": [ {"type": "remove", "sq": "d5"}, {"type": "add", "sq": "e5", "p": "N", "c": "b"},
                                                         {"type": "mark", "sq": "d4"} ] } ] }
      // starts from setup.placement unless "start" (a placement list) is given; "from" may be null for a drop or placement
      // (then "p" and "c" say what lands on "to"). Every square must be on the board; pieces as in placement. Must be LEGAL play.
  "art": { "cover": "art/covers/<id>.webp" }                      // relative paths to files that exist in site/
  Fairy pieces can carry "art": "art/pieces/<piece-id>.webp" inside equipment.fairy entries.
  "play": { "mode": "enforced" | "free", "engine": "fairy-stockfish" | "custom", ... }
      // free: no rules enforcement (pieces move freely), shown honestly to the player. Always allowed.
      // enforced + engine "fairy-stockfish": "engine_variant": a built-in name (kit/README.md) or your own definition's name;
      //     "config": optional variants.ini text "[cv<name>:<parent>]\n..." whose section name equals engine_variant and starts
      //     with "cv"; "chess960": true for shuffle starts; "setup_phase": true when the game begins by placing pieces;
      //     "letters": {"Q": "m"} when Fairy-Stockfish writes a standard-letter piece differently (makruk's Met is m).
      //     The game must start from setup.placement (the checker compares squares, colours and standard piece letters).
      // enforced + engine "custom": your own rules code, for rules Fairy-Stockfish cannot express. Needs "tests":
      //     [ { "moves": ["e2e4", "e4e5"], "legal_includes": ["e7e6"], "legal_excludes": ["e5e6"], "illegal": false,
      //         "result": null | "w" | "b" | "draw", "note": "white moves twice" }, ... ]  at least 3 tests, and at least one
      //     must prove something is REFUSED (legal_excludes, or "illegal": true for a move list that must be rejected).
      //     Moves use Fairy-Stockfish's notation: e2e4, e7e8q, P@e4. Write tests from the researched rules.
      // Enforced play is only for two-player square or points boards.

RULES ACCURACY IS EVERYTHING. People will settle arguments with this site. Research every variant on the web before writing it. Good sources: chessvariants.com, Wikipedia (and its cited sources), the rules pages of lichess.org and chess.com for the variants they host, the FIDE Handbook (Chess960 is in the Laws of Chess), national and international federations for regional games (xiangqi, shogi, janggi, makruk), and the inventors' own pages. Write everything in your own words; never paste paragraphs from a source. If two sources disagree, say so in rules.details and pick the most authoritative one. Commercial or trademarked variants (for example Omega Chess) can be described, with the owner credited. If you cannot confirm a rule, leave the variant as "draft" and write the doubt in verified.notes, never invent.

====================================================================
5. THE DECIDER CONTRACT: window.CV.decide(inventory)
====================================================================
inventory (the UI builds it; the minimal form below must always work, you may add fields):
{
  "boards":  [ { "shape": "square", "files": 8, "ranks": 8, "count": 1 } ],
  "sets":    1,                                  // complete standard sets
  "spare":   { "K":0, "Q":2, "R":0, "B":0, "N":0, "P":0 },   // loose extra standard pieces (any colour)
  "tokens":  10,                                 // coins, checkers, Go stones, bottle caps: anything usable as a marker or stand-in
  "dice":    0,
  "clock":   false,
  "players": 2
}
returns one entry per variant in variants.json, best first:
  { "id": "chess960", "status": "ready" | "substitute" | "missing", "score": 0-100, "needs": ["..."], "reasons": ["..."] }
  - ready: everything needed is on hand as listed (a listed alt_board counts).
  - substitute: playable now with stand-ins (spare pieces, tokens, flipped pieces, a bigger board masked off); "needs" says exactly what stands in for what.
  - missing: cannot be played with this inventory; "needs" says what is missing.
  - reasons: why this variant fits (from the variant's data and the user's preferences, if your UI collects them).
The checker tests three facts on your function: (1) with an empty inventory (no boards, no sets, nothing) no variant that needs a board or pieces is "ready"; (2) with exactly the equipment a variant lists, that variant is "ready" or "substitute"; (3) with one 8x8 board and one set, a variant with no 8x8 square board in boards or alt_boards is never "ready".

====================================================================
5b. THE PLAY CONTRACT: window.CV.play (checked by gates H14-H16)
====================================================================
Once #/play/<id> has rendered (it may load lazily), window.CV.play exists with:
  await window.CV.play.probe(id, moves) -> { legal: ["e2e4", ...], result: null | { winner: "w" | "b" | "draw", reason: "..." }, fen: "..." }
      Starts from the position the game starts from (setup.placement; for chess960 the example placement), plays the
      Fairy-Stockfish-notation moves in order, and REJECTS (throws) if one is illegal. legal = every legal move in the
      resulting position. fen = the Fairy-Stockfish FEN of that position (required for engine "fairy-stockfish", null for custom).
      It must use the SAME code path the board uses to decide what a tap may do: one rules engine, not two.
  await window.CV.play.bot(id, moves, level) -> "e7e5"      levels: "easy", "club", "strong" (more are fine). Must be legal.
How the checker judges every variant whose data says enforced:
  - engine "fairy-stockfish": it loads the same definition into its own Fairy-Stockfish (kit/vendor) and plays two seeded
    random games of 16 plies against your probe: at every ply your legal moves must equal Fairy-Stockfish's exactly. It
    compares your start position with setup.placement. It opens #/play/<id> for a few variants, taps a piece and compares
    the squares marked data-legal with the rules. It asks the bot for a move and times it.
  - engine "custom": every play.tests entry must pass through probe.
  - Any failure fails H14, so a build that claims one dishonest variant does not install. When unsure, mark it free.
  - H15: the 3D toggle on #/play/chess960 must show a WebGL board. H16: 2D play cells are square and fit 390 px.
  - S22: the rule demo of every proven Fairy-Stockfish variant is replayed by the oracle; every from-to step must be legal there.

====================================================================
6. SCOPE OF CONTENT
====================================================================
Aim for 100+ well-researched variants over the marathons, with breadth across equipment so every kind of table has good options. Starting list (add more you find worthwhile; quality beats count):
- Standard set, 8x8: Chess960, Atomic, King of the Hill, Three-check, Antichess (Losing Chess), Horde, Racing Kings, Knightmate, Monster Chess, Marseillais Chess, Progressive Chess, Extinction Chess, Andernach, Circe, Upside-Down Chess, Pawns Game, Dunsany's Chess, Maharajah and the Sepoys, Berolina Chess, Cylinder Chess, Displacement Chess, Legan Chess, Peasants' Revolt, Chess with handicaps (odds).
- Standard set + a few extras or tokens: Duck Chess, Crazyhouse (note: needs spare pieces or markers for colour changes), Seirawan Chess (S-Chess), Dice Chess, Kriegspiel, Fog-of-War style paper versions, Alice Chess (two boards), Bughouse (two boards, two sets, four players), Spartan Chess, Chess with Different Armies.
- Small boards: Los Alamos (6x6), Gardner Minichess (5x5), Microchess, Speed Chess (Mini).
- Large boards and fairy pieces: Capablanca Chess (10x8), Gothic Chess, Grand Chess (10x10), Omega Chess, Courier Chess (12x8), Wildebeest Chess, Tamerlane Chess.
- Regional and historical: Shogi, Xiangqi, Janggi, Makruk, Sittuyin, Shatranj, Chaturanga, Senterej, Shatar, Tori Shogi, Mini Shogi.
- Hex and multi-player: Gliński's Hexagonal Chess, McCooey's Hexagonal Chess, Four-Player Chess, Three-player chess variants, Chess for three on a hex board.
- No board needed: Blindfold Chess and similar (equipment.boards is []).
For each regional game, note whether it can be played with a western set plus stickers/labels, on a western board (and how), or needs its own set.

====================================================================
7. EACH ROUND: THE RECIPE
====================================================================
Run these steps in order every round. Budget roughly: 15% fixing, 50% the next moonshot, 25% the EDIT PASS (board polish and 3D assets included), 10% content.
  1. FIX: every FAIL in loop/SCORECARD.md (first round of this marathon) or found by your own checks (later rounds), then everything NOTES.md asks.
  2. THINK: add at least 3 new ideas to loop/BACKLOG.md. Imagine specific people: two friends with one set and a bag of coins; a family with a 10x10 checkers board; a chess club with spare sets; a parent and a 7-year-old; three people and one board; someone who just found a shogi set in a thrift shop. What would make their decision faster or their setup easier?
  3. RANK: score every open idea: Value (1-5, how much it helps decide or set up) x Fit (1-5, how squarely it serves Job A or B) x Mobile (1-3, how well it works on a phone) / Effort (1-3). Sort the table by score. Drop ideas that drift out of scope.
  4. BUILD: the next moonshot in loop/MOONSHOTS.md that is not live yet (or the next chunk of it), following its description, on phone first, behind #/lab until it is finished enough for front of house (section 2b). If a moonshot is blocked, write why in its status and move to the next. Only when every moonshot is live or blocked: the top 1-2 backlog ideas.
  5. EDIT PASS (every round, never skipped). Three parts, every round, owner's standing orders:
     a. BOARD POLISH: polish one concrete detail of the board (2D play, setup diagrams, deck card, tree nodes); name it in REPORT.md.
     b. 3D ASSETS: make or improve at least 3 piece models; check them in #/lab/lineup in the judge's screenshots.
     c. SCREEN EDIT: take one front-of-house screen (rotate through them all) and edit it like a ruthless magazine art director: cut at least 30% of its words, replace at least one block of text with a visual, merge or delete at least one section or control that does not earn its place, bring every element onto the component kit, fix spacing and alignment, check its empty/loading/error states and its first-screen word budget. Then read every front-of-house string you touched this round once more for workshop words. Name the screen and what you cut in REPORT.md.
  6. CONTENT: feed the moonshots: art batches (box art about 10 per round until every variant has one; fairy piece renders until every distinct piece has one), at least 8 variants per round promoted from free to PROVEN enforced play (built-in, your own cv definition, or custom with tests; run node kit/oracle_check.mjs), legal demos only where a variant has none. Re-verify at least 3 existing variants against two sources. Tighten their text: shorter, plainer, fewer words. New variants are optional (at most 2 per round).
  7. SELF-CHECK in your code sandbox before you zip. First run the judge: python kit/tools/check.py . --out /tmp/gate --intercept (kit/README.md). Fix every hard FAIL it prints and LOOK at every screenshot in /tmp/gate/shots/ before you zip. If it cannot run in your sandbox, say so once in REPORT.md and do the rest by hand: variants.json parses and every variant has every required field with the right types; every placement square is on its board; every fairy code used in placement is defined; ids are unique; every file referenced by the HTML exists; window.CV.decide passes the three facts of section 5 (run it under node or a JS engine on the real data). If you can run a headless browser, serve the site from a sub-path (for example /test/), load #/, #/decide, #/variants, #/tree, #/pieces, #/play/chess960, #/lab and one #/v/<id> at 390 px wide and look at them; count the first-screen words; search the visible text of every front-of-house view for workshop words (section 2b); check that every demo replays legally and every lineage parent id exists; play a few legal moves in a couple of variants and confirm illegal ones are refused.
  8. WRITE loop/REPORT.md (this round only): first line "Round <RUN>-rNN: <theme>"; then what you built, what you polished, which variants you added and re-verified, what you could not do, the judge's verdict line (PASS/FAIL, hard x/y, soft z%) and what you saw in the screenshots, and under "Not checked" everything you could not run. Counts you could not verify are not written as facts ("113/113 verified" from a static script is not verification). Append the same block to loop/CHANGELOG.md (keep all earlier blocks).
Every 3rd round (r03, r06, r09 ...) is an EDIT ROUND instead: no new features. Run the edit pass on EVERY front-of-house screen, remove anything half-finished from front of house (move it behind the curtain), test every variant page and every play mode you have built, re-verify 10 variants, tighten performance and accessibility. Leave the site calmer than you found it.

====================================================================
8. MARATHON RULES (these win over everything above where they differ)
====================================================================
1. Build round 1 now. Then continue on your own: round 2, round 3 and so on, up to round 40, without waiting for me. The owner is asleep: nobody will answer, so never stop to ask, never wait for approval, never offer options. Each round starts from your previous round's build.
1b. Keep the chat short so the marathon can run long: after each round write ONLY the zip and at most three lines (round, theme, one-line result). Everything else goes in loop/REPORT.md inside the zip. Do not repeat the plan, the rules or earlier rounds in the chat.
2. After EVERY round post ONE zip named cv_{{RUN}}_rNN.zip (NN = 01, 02 ...) holding the COMPLETE build: the whole site/ folder (every file including all art, not just the changed ones) plus loop/MOONSHOTS.md, loop/BACKLOG.md, loop/CHANGELOG.md and loop/REPORT.md. Nothing else in the zip: no NOTES.md, no shots, no SCORECARD.md, no RUN.txt. Each zip must stand alone: a script later installs the newest one that passes the checks and skips the rest. Installing publishes it live, so a passing build must be one you would show people.
3. Never trade a working feature for a new one. If a change would break something that works, skip it and say so in REPORT.md.
4. Your own claims count for nothing: a script runs a real phone-sized browser over every zip and refuses any build that fails a hard check. You have the same script in kit/tools: run it. Write what you changed and what you checked, and mark a moonshot "live" only when the judge passes it and its screenshot shows it working.
5. If you run out of room in the middle of a round, post the zip of the last COMPLETE round again under its own name and stop. If I write "continue", pick up at the next round number. When the moonshots and backlog run dry, keep going with edit rounds and art batches: there is always something to cut, sharpen or draw.
6. Stop only after round 40. Then write in the chat, in at most six lines: which round is your best build and why, and the three ideas you would do next.
