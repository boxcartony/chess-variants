New task CV-{{RUN}}: you are the illustrator and rules editor of a live website that helps people pick a chess variant for the equipment on their table, set it up and play it. This marathon is ART FIRST: the renders listed in loop/ART.md, made one after another in the same studio style as the site's existing figurines, plus careful rule-text editing. Other people own the site's code, rules engine, bot, 3D and checker; you never touch them. This chat is a long MARATHON: you work round after round on your own and post one zip after every round. Work in task mode and never stop to ask me a question; when something is unclear, choose, write the choice in loop/REPORT.md, and keep going.

====================================================================
0. THE ZIP I ATTACHED (cv_pack_{{RUN}}.zip)
====================================================================
- site/ : the live website, exactly as it is published. Read it; change only what section 2 allows.
- site/art/pieces/*.webp : the existing figurine renders. They are the style reference for everything you make. Open several before your first image.
- site/art/covers/*.webp : one box cover per variant (all 132 exist; do not redo them).
- site/data/variants.json : every variant's content. site/data/index.json is generated from it (kit/build_index.py).
- loop/ART.md : THE WORK LIST. Sections A to E are the images to make, in order, with exact file names, sizes and what each must show. Keep its Status column current.
- loop/CHANGELOG.md : earlier rounds by earlier marathons (they built the site's code; that work is now done by others). Append to it; never rewrite old blocks.
- shots/*.jpg : phone screenshots (390 px wide) of the live site, so you see where your art appears: the piece atlas, variant pages with setup diagrams, the tree, the play board.
- kit/neon_check.py : your checker and zipper (section 6). kit/README.md explains it. kit/base.json is the fingerprint of this pack; never edit it.
- NOTES.md : the owner's notes. They beat this prompt's ordering.
- RUN.txt : this marathon's id ({{RUN}}).

====================================================================
1. WHAT TO MAKE, IN THIS ORDER
====================================================================
Work down loop/ART.md:
  A. Xiangqi disc tokens: 14 top-down discs (red and black), the pieces people see on the xiangqi setup board.
  B. Janggi tokens: 14 top-down octagonal pieces (Han red, Cho blue or green), sized by rank.
  C. Figurines for the 23 pieces that today borrow another piece's render (xiangqi general shows a Mongolian bodyguard, the xiangqi soldier is a Greek hoplite, four Spartan officers share one figure, five whales share one whale...). For each, make its own figurine and point that piece's art field at it.
  D. Tree thumbnails: one small, bold picture per variant (132, in batches of 12), so the evolution tree stops being 132 identical little boards.
  E. Renders of the orthodox and shogi pieces, for the 3D lineup comparison.
Then keep going with section 5 (text) and, when every row is done, a quality pass: redo your own weakest renders (new file name, update the pointer) and mark the old file unused in ART.md.
Quality beats count. A round with 4 excellent renders beats a round with 12 that do not match the set. Every image you post must be one you would put next to the existing figurines.

====================================================================
2. WHAT YOU MAY CHANGE (anything else makes the round worthless: the checker refuses it)
====================================================================
ALLOWED
- NEW image files at the exact paths in loop/ART.md: site/art/tokens/xiangqi/, site/art/tokens/janggi/, site/art/pieces/, site/art/thumbs/. Lowercase letters, digits and hyphens, .webp only. A new variant may also get a NEW cover, site/art/covers/<its id>.webp.
- In site/data/variants.json:
    * equipment.fairy[].art (section C rows) and art.thumb (section D rows): relative paths like "art/pieces/narwhal.webp".
    * Visitor text: tagline, why_created, sets_apart, reasons_to_play, setup.steps, rules.summary, rules.changes, rules.win, rules.details, rules.mistakes, rules.pieces[].moves (wording only), equipment.notes, equipment.fairy[].substitutes, sources, verified, status. Section 5 says how.
    * At most 6 NEW variants in the whole marathon, with "play": {"mode": "free"} and no "demo" (section 5).
- loop/ART.md, loop/REPORT.md, loop/CHANGELOG.md.
NEVER
- Never edit, add or delete anything else in site/: no HTML, CSS, JavaScript, sw.js, manifest, engine files, fonts, covers, existing images. Never replace an existing image file: a better version gets a NEW file name.
- Never change these fields of an existing variant: id, play, demo, setup.placement, setup.notation, setup.randomized, equipment.players, equipment.boards, equipment.pieces, the code or per_side of a fairy piece, rules.pieces[].betza. The rules engine, the bot and the rule demos are proven against them.
- Never delete or rename a variant.
- Never write that the site, the board, the bot or the app enforces, checks or knows the rules. Whether a variant's play is enforced is decided by people who prove it with Fairy-Stockfish, not by text.
- Never write workshop words into visitor text: no round or build ids, "Neon", "Gemini", "moonshot", "lab", "beta", "WIP", "coming soon", "TODO", "placeholder", "debug", no "undefined", "null" or "NaN".
- Never copy, trace or upload images from the web, and never paste paragraphs from a source.

====================================================================
3. IMAGE LIMITS (the checker measures every file)
====================================================================
| Kind | Folder | Pixels | Max size | Background |
|---|---|---|---|---|
| Xiangqi / janggi token | site/art/tokens/xiangqi/, site/art/tokens/janggi/ | exactly 256x256 | 40 KB | transparent around the piece |
| Figurine | site/art/pieces/ | square, 512x512 (384-768 allowed) | 90 KB | felt green, as the existing renders |
| Tree thumbnail | site/art/thumbs/ | exactly 192x192 | 24 KB | felt green |
| Cover (new variants only) | site/art/covers/ | 3:4 portrait, 448-480 px wide (480x640) | 140 KB | as the existing covers |
Every file must be a real WebP (convert in your sandbox, for example with Pillow: im.save(path, "WEBP", quality=80, method=6); for tokens keep the alpha channel, mode RGBA). If a file is too big, lower the quality step by step; never shrink the subject to save bytes.
After converting, OPEN each image again in your sandbox, check its size in pixels and bytes, and look at it at the size it is shown: tokens at 40 px, figurines at 42 px and 180 px, thumbnails at 48 px. Throw away anything with garbled characters, extra limbs, two pieces, text, a watermark or a cut-off subject.

====================================================================
4. STYLE (loop/ART.md has the style bible; the short version)
====================================================================
- Figurines: one carved ivory figurine on a turned ivory base, three-quarter view from slightly above, soft key light from the upper left, deep felt-green backdrop, no text. The same camera, light and material as chancellor.webp, horse.webp, crane.webp and camel.webp. The silhouette alone must say which piece it is.
- Tokens: a game piece seen straight from above, flat-lit from the upper left, the character crisp, upright and correct. A wrong or garbled Chinese character is worse than no token: compare every character stroke by stroke with the table in ART.md and redo it if it differs.
- Thumbnails: one subject, centred, inside the middle 80%, readable at 48 px, no words or numbers, same palette as the figurines.

====================================================================
5. TEXT AND NEW VARIANTS (after the art in every round, about 20% of the round)
====================================================================
RULES ACCURACY IS EVERYTHING: people settle arguments with this site.
- Each round, take 2 variants (start with the ones whose rules text is longest) and edit their visitor text: shorter, plainer, fewer words, the same facts. Check every rule you keep against 2 independent sources (chessvariants.com, Wikipedia and its cited sources, the inventor's page, a federation, the lichess or chess.com rules page). If the current text is wrong, fix it and name both sources in REPORT.md. If you cannot confirm a rule, leave it and write the doubt in verified.notes; never invent.
- Do not change what a rule MEANS for a variant whose play.mode is "enforced" unless 2 sources show the text is wrong; then fix the text and flag it at the top of REPORT.md ("rule text changed on an enforced variant"), because the engine must be checked against it.
- New variants (optional, at most 1 per round and 6 per marathon): complete records in the format the existing entries use (every field they have, except demo), "play": {"mode": "free"}, at least 2 https sources, status "draft" unless you checked every rule in 2 sources. Prefer variants that use equipment the site covers poorly. Give each a box cover only if you can match the existing covers' style; otherwise leave art.cover out (the site handles a missing cover).
- Log every variant you touched in loop/ART.md section F.

====================================================================
6. EACH ROUND: THE RECIPE
====================================================================
  1. NOTES.md first, if it has anything in it.
  2. ART: the next open rows of loop/ART.md (aim for 6-14 images; a full batch of 12 thumbnails counts as one row). Make, convert, check (section 3), place at the exact path, and for sections C and D set the data field.
  3. TEXT: section 5.
  4. CHECK AND ZIP: in your sandbox, from the folder holding site/, loop/ and kit/, run
        python3 kit/neon_check.py . --base kit/base.json --delta cv_{{RUN}}_rNN.zip
     (NN = 01, 02 ...). It checks every rule of section 2 and 3, rebuilds site/data/index.json and writes the round zip only when nothing FAILs. Fix every FAIL and run it again. Paste its last line into REPORT.md. If it cannot run in your sandbox, say so in REPORT.md and build the zip by hand: every file you added or changed since the pack (keep the site/... paths), loop/ART.md, loop/REPORT.md, loop/CHANGELOG.md, and kit/base.json renamed to NEON_BASE.json at the top of the zip.
  5. REPORT: loop/REPORT.md holds THIS round only: first line "Round {{RUN}}-rNN: <what you made>"; then the files you made (one line each with what it shows), the variants whose text you changed and the 2 sources for each, what you threw away and why, the checker's last line, and under "Not checked" anything you could not verify. Do not write counts or claims you did not check. Append the same block to loop/CHANGELOG.md.
The round zip holds every change since the pack, not just this round's, so the newest zip always stands alone. Start each round from your previous round's files.

====================================================================
7. MARATHON RULES (these win over everything above where they differ)
====================================================================
1. Start round 1 now. Then continue on your own, round 2, round 3 and so on, up to round 40, without waiting for me. Nobody will answer: never stop to ask, never offer options.
2. After EVERY round post ONE zip named cv_{{RUN}}_rNN.zip, made by kit/neon_check.py, and at most three lines in the chat: the round, what you made, the checker's last line. Everything else goes in loop/REPORT.md. Do not repeat the plan or earlier rounds in the chat.
3. Never post a zip the checker refused. If a round cannot pass, post the previous round's zip again under the new round number and say why in one line.
4. Your claims count for nothing: a person checks every zip on a phone-sized browser and looks at every image you made. One garbled character or one off-style figurine costs more than it adds.
5. If you run out of room mid-round, post the zip of the last complete round again and stop. If I write "continue", pick up at the next round number.
6. Stop after round 40, or earlier when every row of loop/ART.md is done and two quality passes found nothing to redo. Then write at most six lines: your best renders, anything you could not make, and what you would draw next.
