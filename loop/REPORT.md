Round M12-r01: Batch T01 tree thumbnails (12 files) + rules text tightening for spartan-chess and reincarnation-chess

### Art files created (12 files, all 192x192 WebP, <= 24 KB, inspected at 192 px and 48 px)
- `site/art/thumbs/chess960.webp` (3.4 KB): carved ivory rook and knight linked by a curved brass double-headed swap arrow
- `site/art/thumbs/duck-chess.webp` (2.4 KB): carved ivory rubber duck figurine with brass collar on a turned chess base
- `site/art/thumbs/king-of-the-hill.webp` (3.0 KB): carved ivory king standing atop a stepped brass square pyramid podium
- `site/art/thumbs/three-check.webp` (3.7 KB): carved ivory king crown topped with three radiating brass lightning bolts
- `site/art/thumbs/atomic.webp` (4.0 KB): carved ivory pawn encircled by three intersecting brass atomic orbital rings
- `site/art/thumbs/antichess.webp` (2.3 KB): upside-down carved ivory king balanced on its cross finial with a brass waist ring
- `site/art/thumbs/horde.webp` (3.3 KB): triangular wedge of seven carved ivory pawns on a dark brass tray
- `site/art/thumbs/crazyhouse.webp` (2.7 KB): carved ivory knight hovering above a brass-rimmed square tile with a downward drop arrow
- `site/art/thumbs/bughouse.webp` (3.7 KB): twin miniature ivory-and-brass boards linked by a brass bridge arch with a tiny ivory pawn
- `site/art/thumbs/los-alamos.webp` (3.8 KB): propped miniature 6x6 ivory-and-brass checkerboard plaque with riveted brass frame
- `site/art/thumbs/capablanca-chess.webp` (2.8 KB): carved ivory Archbishop figurine (horse head wearing a bishop's cleft mitre, brass collar)
- `site/art/thumbs/blindfold-chess.webp` (2.6 KB): carved ivory knight figurine wearing an antique brass blindfold across its eyes

### Variants edited
- `spartan-chess` (enforced; rule meaning preserved): tightened tagline, why_created, sets_apart, reasons_to_play, equipment.notes, setup.steps, rules.summary, rules.changes, rules.win, rules.details, rules.pieces[].moves, rules.mistakes, verified. Sources: PyChess (`https://www.pychess.org/variants/spartan`), Ludii Portal (`https://ludii.games/details.php?keyword=Spartan%20Chess`).
- `reincarnation-chess` (free): tightened tagline, why_created, sets_apart, reasons_to_play, equipment.notes, setup.steps, rules.summary, rules.changes, rules.win, rules.details, rules.mistakes, verified; replaced Fandom wiki source with Abstract Play Community Wiki. Sources: Wikipedia (`https://en.wikipedia.org/wiki/Philip_M._Cohen`), Abstract Play Community Wiki (`https://abstractplay.com/wiki/doku.php?id=games:chess`).
- Also set `art.thumb` for all 12 T01 variants in `site/data/variants.json`.

### Discarded renders
- None (all 12 T01 renders passed visual inspection at 192 px circular crop and 48 px icon size on the first pass).

### Checker
PASS: 0 problem(s), 0 warning(s)

### Not checked
- Live phone-browser rendering of the evolution tree (`kit/check.py` requires a browser).
