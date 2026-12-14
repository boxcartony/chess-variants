# Art list for the Neon marathons

The renders the site is missing, in the order to make them. Neon keeps the Status column current: open, done (rNN), or blocked: why.
"done" means the file is in site/art/ at the exact path below, passes kit/neon_check.py, and (where a row says so) the data points at it.
Claude threads wire new kinds of art into the screens (tokens, thumbnails, shogi and orthodox renders); Neon never edits code.

## Next marathon (M23): X, then Y
A to W are done (M11-M22). This marathon is art first: four figurines that give Shinobi+ its own pieces, then up to six PyChess variants, one per round. It is finite: when X and Y are done, run one quality pass, post the zip and stop.
- X. Four Shinobi+ figurines, then repoint shinobi-chess's equipment.fairy[].art for each (all four in one or two rounds).
- Y. Up to six new variants from PyChess, in the listed order, one per round, each with a cover and a thumbnail.
- The variant file no longer has a size limit, but keep verified.notes to 2 short sentences and do not lengthen existing text.
- Owner decisions: keep the janggi Cho characters in serif. M20-M22's covers (each a different scene) are the bar; keep that variety.

## Style bible (every render)
- Figurines: the studio look of the existing renders in site/art/pieces/ (open chancellor.webp, horse.webp, crane.webp, camel.webp first): one carved ivory figurine on a turned ivory base, three-quarter view from slightly above, soft key light from the upper left, shallow depth of field, deep felt-green backdrop (#123a26 to #0c2418), no table edge, no text, no second piece. The silhouette must say what the piece is at 42 px.
- Tokens: straight top-down view (no perspective, no shadow outside the piece), the piece alone on a TRANSPARENT background, centred, the character upright and engraved, lit from the upper left.
- Thumbnails: one bold subject per variant that shows what makes it different (its odd piece, its board shape, its one rule), centred inside the middle 80% (the tree may crop it to a circle), the same felt-green ground and ivory-and-brass palette as the figurines, no letters, numbers or words. Neighbours in the same family must not look alike.
- Never copy, trace or upload a picture from the web; generate every image.

## A. Xiangqi disc tokens (14 files) -> site/art/tokens/xiangqi/<side>-<piece>.webp, 256x256, transparent, at most 40 KB
Round wooden discs (pale boxwood or ivory-toned), a thin incised ring near the rim, one engraved character in the middle. The disc fills about 94% of the canvas. Red side: characters inked red. Black side: characters inked black.
| File | Character | Status |
|---|---|---|
| red-general | 帥 | done (r01) |
| red-advisor | 仕 | done (r01) |
| red-elephant | 相 | done (r01) |
| red-horse | 傌 | done (r01) |
| red-chariot | 俥 | done (r01) |
| red-cannon | 炮 | done (r01) |
| red-soldier | 兵 | done (r01) |
| black-general | 將 | done (r01) |
| black-advisor | 士 | done (r01) |
| black-elephant | 象 | done (r01) |
| black-horse | 馬 | done (r01) |
| black-chariot | 車 | done (r01) |
| black-cannon | 砲 | done (r01) |
| black-soldier | 卒 | done (r01) |
Before drawing, confirm the character pairs in 2 sources (Wikipedia "Xiangqi" piece table and one other) and write them in REPORT.md. If a source shows a common alternative (馬/車 on both sides, 包 for the black cannon), keep the pairs above.

## B. Janggi tokens (14 files) -> site/art/tokens/janggi/<side>-<piece>.webp, 256x256, transparent, at most 40 KB
Octagonal pieces, top-down. Size shows rank, as in real sets: general largest (about 94% of the canvas), chariot, elephant, horse and cannon medium (about 80%), guard and soldier smallest (about 66%), always centred. Han (red) characters in regular script, red ink; Cho (blue or green, pick one and keep it) characters in semi-cursive script.
| File | Character | Status |
|---|---|---|
| han-general | 漢 | done (r02) |
| han-guard | 士 | done (r02) |
| han-elephant | 象 | done (r02) |
| han-horse | 馬 | done (r02) |
| han-chariot | 車 | done (r02) |
| han-cannon | 包 | done (r02) |
| han-soldier | 兵 | done (r02) |
| cho-general | 楚 | done (r02) |
| cho-guard | 士 | done (r02) |
| cho-elephant | 象 | done (r02) |
| cho-horse | 馬 | done (r02) |
| cho-chariot | 車 | done (r02) |
| cho-cannon | 包 | done (r02) |
| cho-soldier | 卒 | done (r02) |
Confirm the sizes and the soldier characters (兵 for Han, 卒 for Cho) in 2 sources first and write them in REPORT.md; if the sources disagree, say so there and keep this table.

## C. Figurines for pieces that borrow another piece's render (23 files) -> site/art/pieces/<file>.webp, 512x512, at most 90 KB
Each of these pieces shows another piece's figurine today. Make its own, then set equipment.fairy[].art for that variant and code to "art/pieces/<file>.webp" in site/data/variants.json (only that field).
| File | Variant, code | Piece and what it should look like | Shows today | Status |
|---|---|---|---|---|
| xiangqi-general | xiangqi, G | Xiangqi general: a Chinese commander in lamellar armour, seated or standing, holding a command flag | bodyguard | done (r03) |
| xiangqi-advisor | xiangqi, V | Xiangqi advisor: a Chinese court official in a long robe and winged hat, hands in sleeves | ferz | done (r03) |
| xiangqi-soldier | xiangqi, S | Xiangqi soldier: a Chinese foot soldier with a spear and round helmet | soldier (a Greek hoplite) | done (r03) |
| janggi-general | janggi, G | Janggi general: a Joseon Korean general in a padded armour coat and helmet with a plume | bodyguard | done (r03) |
| janggi-guard | janggi, V | Janggi guard: a Joseon palace guard or scholar-official in a gat (wide-brimmed hat) | bodyguard | done (r03) |
| janggi-soldier | janggi, S | Janggi soldier: a Joseon foot soldier with a spear | soldier (a Greek hoplite) | done (r03) |
| lieutenant | spartan-chess, L | Spartan lieutenant: a light Greek officer with a short sword and small round shield | bodyguard | done (r04) |
| captain | spartan-chess, C | Spartan captain: a Greek officer with a spear held upright and a large round shield | bodyguard | done (r04) |
| spartan-general | spartan-chess, G | Spartan general: a Greek general in a transverse-crested helmet and cloak | bodyguard | done (r04) |
| warlord | spartan-chess, W | Spartan warlord: the grandest Greek figure, tall horsehair crest, cloak, raised sword | bodyguard | done (r04) |
| mann | courier-chess, M | Courier chess Mann (the sage): a bearded medieval German counsellor with a staff | jester | done (r04) |
| pheasant | tori-shogi, H | Tori shogi pheasant: a long-tailed pheasant standing on the base | crane | done (r05) |
| quail-left | tori-shogi, L | Tori shogi left quail: a round quail, head turned to ITS left | crane | done (r05) |
| quail-right | tori-shogi, Q | Tori shogi right quail: a round quail, head turned to ITS right (the mirror of quail-left) | crane | done (r05) |
| picket | tamerlane-chess, T | Tamerlane picket (tali'a): a mounted scout or a lookout on a small watchtower | dabbaba | unused (replaced by picket-scout in r12) |
| picket-scout | tamerlane-chess, T | Tamerlane picket (tali'a): a mounted scout on horseback | picket | done (r12) |
| wazir | tamerlane-chess, W | Tamerlane vizier (wazir): a Persian minister with a scroll, distinct from the turbaned ferz bust | ferz | done (r04) |
| humpback | whale-shogi, H | Humpback whale breaching, long pectoral fins | whale | done (r06) |
| grey-whale | whale-shogi, G | Grey whale, mottled, low and long | whale | done (r06) |
| killer-whale | whale-shogi, W | Killer whale (orca), tall dorsal fin | whale | done (r06) |
| narwhal | whale-shogi, N | Narwhal with its long spiral tusk | whale | done (r06) |
| blue-whale | whale-shogi, B | Blue whale, very long and slender, small dorsal fin | whale | done (r06) |
| withdrawer | baroque-chess, W | Baroque withdrawer: a cloaked figure stepping backwards, one arm raised | coordinator | done (r05) |
| long-leaper | baroque-chess, L | Baroque long-leaper: a frog or a leaping hare in mid-jump | hunter | done (r05) |

## D. Tree thumbnails (132 files) -> site/art/thumbs/<variant id>.webp, 192x192, at most 24 KB
Set art.thumb for that variant to "art/thumbs/<id>.webp" in variants.json (only that field). Write the subject you chose next to the batch, one or two words per variant.
| Batch | Variant ids | Status |
|---|---|---|
| T01 | chess960 (rook-knight swap), duck-chess (ivory duck), king-of-the-hill (king on pyramid), three-check (triple lightning crown), atomic (orbital pawn), antichess (inverted king), horde (pawn wedge), crazyhouse (dropping knight), bughouse (twin boards bridge), los-alamos (6x6 board), capablanca-chess (archbishop), blindfold-chess (blindfolded knight) | done (r01) |
| T02 | racing-kings (sprinting king), monster-chess (king + 4 pawns in rings), knightmate (crowned knight), marseillais-chess (rook & knight double arcs), progressive-chess (4-step brass stair), cylinder-chess (tube board), dice-chess (two ivory dice & knight), gardner-minichess (5x5 framed board), seirawan-chess (hawk in brass gate), xiangqi (ivory-brass cannon), shogi (blank wedge tiles & drop arrow), shatranj (war elephant with howdah) | done (r01) |
| T03 | makruk (Thai chedi king), alice-chess (queen & brass mirror), extinction-chess (lone knight & broken pawn), maharajah-and-the-sepoys (parasol maharajah & pawns), berolina-chess (pawn with diagonal arrows), upside-down-chess (pawn & rook on U-turn arrow), peasants-revolt (4 pitchfork pawns & knight), andernach-chess (split ivory-brass pawn), circe-chess (rook in spiral ring), pawns-game (3-pawn wedge & finish bar), grand-chess (cardinal on brass strip), mini-shogi (tile on 5x5 grid) | done (r02) |
| T04 | janggi (octagonal tile & palace X), microchess (4x5 board & king), legan-chess (diamond board), omega-chess (wizard on corner tab), kriegspiel (king behind brass screen), four-player-chess (cross board & 4 pawns), glinski-hexagonal-chess (hex mosaic & rook), gothic-chess (knight in Gothic arch), courier-chess (hooded courier with staff), sittuyin (diagonal X-board & pawn), dunsanys-chess (6-pawn wall & queen), chess-with-odds (queen vs pawn scale) | done (r03) |
| T05 | displacement-chess (king & knight swap arrows), spartan-chess (crested Corinthian helmet), wildebeest-chess (horned gnu bust), chaturanga (two-horse war chariot), senterej (shield & spear king), shatar (seated snow leopard), tori-shogi (long-tailed pheasant), mccooey-hexagonal-chess (hex mosaic & 3 pawns), tamerlane-chess (giraffe & brass citadel), chess-with-different-armies (ivory bishop vs brass gargoyle), three-player-chess (Y-board & 3 pawns), fog-of-war-paper (knight in mist ring) | done (r04) |
| T06 | transcendental-chess (asymmetric pairs & dice), checkless-chess (king behind shield wall), kamikaze-chess (colliding knights), baroque-chess (chameleon with mask), circular-chess (concentric ring board), hexapawn (3x3 board & 3 pawns), benedict-chess (bishop crosier & split pawn), avalanche-chess (knight pushing pawn on chute), torpedo-chess (finned torpedo pawn), madrasi-chess (chained rooks), monochromatic-chess (bishop on glowing ivory tile), almost-chess (queen with rook crown) | done (r05) |
| T07 | pre-chess (king above empty rank), hostage-chess (knight in brass cage), janus-chess (two-faced archbishop), embassy-chess (archbishop and chancellor), bird-chess (winged brass bird), silverman-4x5 (4x5 mini board), chaturaji (four-color die and boat), plunderchess (knight wearing rook crown), charge-of-the-light-brigade (three charging knights), dobutsu-shogi (lion-crowned shogi tile), kyoto-shogi (reversible shogi tile), refusal-chess (hand waving away rook) | done (r06) |
| T08 | pocket-knight-chess (knight on reserve tray), rifle-chess (rook with spyglass), patrol-chess (chained twin knights), no-castling-chess (locked gate between king and rook), knight-relay-chess (knight-queen brass arc), replacement-chess (bishop lifting pawn to tray), grid-chess (knight in 2x2 brass grid), anti-king-chess (inverted king in ring), dark-chess (pawn by hooded lantern), demi-chess (4x8 half board), magnetic-chess (horseshoe magnet between pieces), apocalypse-chess (knight by cracked hourglass) | done (r07) |
| T09 | diana-chess (6x6 queenless plaque), kinglet-chess (crowned pawn), co-regal-chess (twin-crowned king and queen), doublewide-chess (hinged 16x8 boards), weak-chess (king vs knights), active-chess (9x8 board with queen), cheshire-cat-chess (queen by hollow portal), baby-chess (5x5 pawn plaque), jacobs-meirovitz-chess (king on 6x6 plaque), mallett-5x5 (5x5 full back rank), sort-of-almost-chess (chancellor and queen), casablanca-chess (pre-opened board) | done (r08) |
| T10 | shako-chess (elephant and cannon), silverman-4x4 (4x4 pawn plaque), tic-tac-chec (4x4 diagonal line), micro-shogi (4x5 shogi plaque), falcon-hunter-chess (falcon and hunter), lhermittes-game (queen-knight arrow), capablanca-random-chess (archbishop, chancellor, dice cup), judkins-shogi (6x6 shogi plaque), pocket-mutation-chess (knight on pocket tray), absorption-chess (bishop with horse-head crest), double-move-chess (rook-knight twin rings), swarm-chess (four pawns in diamond) | done (r09) |
| T11 | beirut-chess (knight with brass bomb), chancellor-chess (chancellor on 9x9 board), modern-chess (prime minister and bishop), dynamo-chess (rook pushing pawn with gear), screen-chess (king behind folding screen), reincarnation-chess (knight rising from cracked ring), hiashatar (Mongolian horseman and camel), march-hare-chess (leaping hare with collar), tweedledum-tweedledee (twin collared pawns), mad-hatter-chess (bishop in brass top hat), four-seasons-chess (four-quadrant kings plaque), whale-shogi (breaching whale on shogi base) | done (r10) |

## E. Renders for the 3D lineup comparison (14 files) -> site/art/pieces/<file>.webp, 512x512, at most 90 KB (no data change; a thread wires them)
| File | Piece | Status |
|---|---|---|
| king | Western king, Staunton-like but carved in the same ivory style | done (r11) |
| queen | Western queen | done (r11) |
| rook | Western rook | done (r11) |
| bishop | Western bishop | done (r11) |
| knight | Western knight | done (r11) |
| pawn | Western pawn | done (r11) |
| shogi-king | Shogi king tile 玉将, a five-sided wedge with engraved black characters | done (r11) |
| shogi-rook | Shogi rook tile 飛車 | done (r11) |
| shogi-bishop | Shogi bishop tile 角行 | done (r11) |
| shogi-knight | Shogi knight tile 桂馬 | done (r11) |
| shogi-pawn | Shogi pawn tile 歩兵 | done (r11) |
| shogi-dragon | Promoted rook 龍王, red characters | done (r11) |
| shogi-horse | Promoted bishop 龍馬, red characters | done (r12) |
| shogi-tokin | Promoted pawn と, red character | done (r12) |

## G. Shogi board tokens (14 files) -> site/art/tokens/shogi/<piece>.webp, 256x256, transparent, at most 40 KB
The pieces people see on shogi-family boards. Straight top-down view of a flat five-sided wooden tile (pale boxwood, like the M13 shogi renders), point UP, engraved black characters (red for the promoted sides), the tile alone on a transparent background. Size by rank as in real sets: king about 94% of the canvas height, rook/bishop/dragon/horse 88%, gold/silver 84%, knight/lance 80%, pawn/tokin 74%, always centred. One image per piece; the site turns it for the other player.
| File | Characters | Status |
|---|---|---|
| king | 玉将 | done (M14-r01) |
| rook | 飛車 | done (M14-r01) |
| bishop | 角行 | done (M14-r01) |
| gold | 金将 | done (M14-r01) |
| silver | 銀将 | done (M14-r01) |
| knight | 桂馬 | done (M14-r01) |
| lance | 香車 | done (M14-r01) |
| pawn | 歩兵 | done (M14-r01) |
| dragon | 龍王 (red) | done (M14-r01) |
| horse | 龍馬 (red) | done (M14-r01) |
| prom-silver | 成銀 (red) | done (M14-r01) |
| prom-knight | 成桂 (red) | done (M14-r01) |
| prom-lance | 成香 (red) | done (M14-r01) |
| tokin | と (red) | done (M14-r01) |
Use the Japanese forms (将, not 將). Compare every character stroke by stroke with this table and with 2 sources (Wikipedia "Shogi" piece table and one other); write them in REPORT.md.

## H. Redos of the weakest older art (new file names, then repoint the data field)
| New file | Replaces | What it should show | Data field to repoint | Status |
|---|---|---|---|---|
| site/art/pieces/shogi-gold.webp | gold-general.webp (a tile with a pattern, no characters) | Shogi gold general tile 金将, same style as the M13 shogi tiles | equipment.fairy[].art of every gold general (shogi, mini-shogi, judkins-shogi...) | done (M14-r02) |
| site/art/pieces/shogi-silver.webp | silver-general.webp (a tile with dots) | Shogi silver general tile 銀将 | every silver general | done (M14-r02) |
| site/art/pieces/shogi-lance.webp | lance.webp | Shogi lance tile 香車 | every lance | done (M14-r02) |
| site/art/pieces/shogi-king-2.webp | shogi-king.webp (uses 將) | Shogi king tile 玉将 with the Japanese 将 | none (lineup) | done (M14-r02) |
| site/art/thumbs/<id>-v2.webp | 20 thumbnails that are just a plain board and look alike at 48 px: active-chess, baby-chess, casablanca-chess, demi-chess, diana-chess, doublewide-chess, gardner-minichess, hexapawn, janggi, judkins-shogi, legan-chess, los-alamos, mallett-5x5, micro-shogi, microchess, mini-shogi, shogi, silverman-4x4, silverman-4x5, tic-tac-chec | One bold subject that says what makes THIS variant different (its odd rule, its signature piece, its shape), not a board. Small-board variants: show the board's size through one memorable object (a 5x5 tile mosaic, a pocket-sized case), and make each different | art.thumb of that variant | done (M14-r03, M14-r04) |

## I. New variants with covers (at most 6 in the marathon, at most 1 per round)
Complete, sourced records (prompt section 5) that use equipment the site covers poorly: 3-4 players, checkers boards (10x10), go boards, dice, cards, or a second set. Each with a box cover (site/art/covers/<id>.webp, 3:4, 480x640, at most 140 KB, in the style of the existing covers) and a thumbnail (site/art/thumbs/<id>.webp). play is always {"mode": "free"}.

## J. Card lines: the tagline must sell the difference in its first 7 words
The home deck shows only the first 7 words of "tagline", then cuts it. Many taglines spend those words on history ("The 1,300-year-old Persian ancestor of chess...", "Victorian master Henry Bird's 1874...") and never reach what you actually do differently. Rewrite every tagline so that:
- Words 1 to 7 say what you DO differently at the table, as a concrete rule or picture: "Capture everything, lose everything: captures are forced", "Your king races to the center to win", "Drop captured pieces back in as your own".
- No year, century, country, inventor, "classic", "historic", "ancient", "traditional", "famous" or "the ancestor of" in the first 7 words. History belongs in why_created.
- 6 to 14 words in total, plain words, no exclamation marks, no capitals for emphasis, and no rule that the record's rules section does not state.
- Two variants must never share an opening: read the neighbours in the same family.
- Then make the first sentence of sets_apart say the same difference in full (one sentence, at most 25 words); move any history in it to why_created.
Order: first the 29 that open with history now (chess960, king-of-the-hill, los-alamos, xiangqi, shatranj, makruk, courier-chess, dunsanys-chess, chess-with-odds, spartan-chess, chaturanga, shatar, tori-shogi, tamerlane-chess, baroque-chess, bird-chess, chaturaji, dobutsu-shogi, no-castling-chess, diana-chess, weak-chess, baby-chess, sort-of-almost-chess, casablanca-chess, judkins-shogi, chancellor-chess, modern-chess, hiashatar, four-seasons-chess), then every other variant in site/data/index.json order. Log each round's ids in F as "tagline".
Tagline and sets_apart are visitor text: on an enforced variant they must not claim anything the rules text does not.

## K. New variants (at most 4 in the marathon, at most 1 per round)
Only kinds the site can show today: 2 players, one flat square board of at most 12x12, every piece on a square at the start (a full setup.placement), standard pieces or fairy pieces with a clear move. Not: 3D boards, dice used as pieces, 3 or 4 players, Go-stone games, card games. Records as in prompt section 5, each with a cover and a thumbnail in the existing styles. Check every rule and the exact starting squares in 2 sources you could actually open, and name the two in verified.notes. Five M14 drafts (Gess, Enochian, Forchess, Duell, Raumschach) are on hold for exactly these reasons: do not redo them.

## L. Grant Acedrex figurines -> site/art/pieces/<file>.webp, 512x512, at most 90 KB, then repoint equipment.fairy[].art in grant-acedrex
| File | Piece | What it must show | Status |
|---|---|---|---|
| anqa.webp | Anqa (code AQ) | The anqa: a griffin-like bird of Arabic legend with great raised wings, eagle head and lion haunches. Not the existing falcon. | done (M16-r01) |
| unicorn.webp | Unicorn (code UN) | A rearing or standing unicorn with a long spiral horn, clearly not a knight's horse at 42 px. | done (M16-r01) |
| lion.webp | Lion (code LN) | A seated lion with a full mane, not the wildebeest. | done (M16-r01) |
Use the same studio look as the M15 grasshopper.webp and the Grant Acedrex cover. Repoint only grant-acedrex's three entries.

## M. Specific sources instead of generic ones (3 variants per round, until none are left)
Each of these cites a general page (Wikipedia "List of chess variants", "Outline of chess", or a card-game wiki's chess-variant list) that does not state the variant's rules: upside-down-chess, peasants-revolt, pawns-game, grand-chess, displacement-chess, transcendental-chess, checkless-chess, kamikaze-chess, benedict-chess, torpedo-chess, madrasi-chess, monochromatic-chess, pre-chess, plunderchess, charge-of-the-light-brigade, refusal-chess, pocket-knight-chess, rifle-chess, patrol-chess, replacement-chess, anti-king-chess, magnetic-chess, kinglet-chess, weak-chess, active-chess, casablanca-chess, shako-chess, pocket-mutation-chess, absorption-chess, swarm-chess, modern-chess, dynamo-chess, hiashatar.
For each one, find a page you can actually open that states this variant's rules: the inventor's page, a chessvariants.com rules page, a pychess, greenchess or lichess rules page, a federation, or a book page. Replace the general source with it. If the new page disagrees with the record's rules text, do not change the rules: write the difference at the top of REPORT.md. If you cannot find one, leave the source and write "no specific source found" in verified.notes. Never cite a page you could not open. Log each variant in F as "source".

## N. Sho Shogi tiles -> site/art/pieces/<file>.webp, 512x512, at most 90 KB, in exactly the style of shogi-gold.webp
| File | Characters | Then | Status |
|---|---|---|---|
| shogi-drunk-elephant.webp | 酔象 (black) | repoint sho-shogi's DE fairy art to it | done (M17-r01) |
| shogi-crown-prince.webp | 太子 (red, the promoted side) | no data change | done (M17-r01) |
Compare both characters stroke by stroke with 2 sources (Wikipedia "Sho shogi", and one other) and name them in REPORT.md.

## P. Variants Fairy-Stockfish already plays (at most 8, 1 per round, in this order; skip any you cannot source)
| id to use | Variant | Fairy-Stockfish name |
|---|---|---|
| chigorin-chess | Chigorin Chess | chigorin | done (M17-r02) |
| manchu-chess | Manchu Chess | manchu | done (M17-r03) |
| minixiangqi | Minixiangqi | minixiangqi | done (M17-r04) |
| hoppel-poppel | Hoppel-Poppel | hoppelpoppel | done (M17-r05) |
| gorogoro-shogi | Goro Goro Shogi | gorogoro | done (M17-r06) |
| yari-shogi | Yari Shogi | yarishogi | done (M17-r07) |
| new-zealand-chess | New Zealand Chess | newzealand | done (M17-r08) |
| asean-chess | ASEAN Chess | asean | done (M17-r09) |
Same rules as K: 2 players, one flat board, every piece on a square at the start, a cover and a thumbnail in the existing styles, 2 sources you actually opened, play {"mode": "free"}. Also:
- The setup must be exactly Fairy-Stockfish's start position for that name. Check it against the Fairy-Stockfish variants.ini on GitHub (raw.githubusercontent.com/fairy-stockfish/Fairy-Stockfish/master/src/variants.ini) or pychess.org's page for the variant, and write the start position as a FEN in verified.notes.
- A thread will switch the variant on against the bot after checking it with the engine. You never set play to anything but free.

## R. Thumbnail redos -> site/art/thumbs/<id>-v2.webp, 192x192, at most 24 KB, then repoint that variant's art.thumb
| Variant | What the new thumbnail should show | Status |
|---|---|---|
| minixiangqi | the small 7x7 line board with no river, one carved xiangqi disc on it | done (r01) |
| gorogoro-shogi | the 5x6 board with the shogi tiles crowded in the middle | done (r01) |
| yari-shogi | the Yari (spear) pieces: one tall carved spear-like tile | done (r01) |
Each must read at 48 px and must not look like its neighbours (xiangqi, mini-shogi, micro-shogi, shogi).

## Q. More variants Fairy-Stockfish already plays (at most 8, 1 per round, in this order; skip any you cannot source)
| id to use | Variant | Fairy-Stockfish name | Status |
|---|---|---|---|
| euroshogi | EuroShogi | euroshogi | done (r02) |
| okisaki-shogi | Okisaki Shogi | okisakishogi | done (r03) |
| amazon-chess | Amazon Chess | amazon | done (r04) |
| nightrider-chess | Nightrider Chess | nightrider | done (r05) |
| kar-ouk | Kar Ouk | karouk | done (r06) |
| makpong | Makpong | makpong | done (r07) |
| five-check | Five-Check | 5check | done (r08) |
| dragon-chess | Dragon Chess | dragon | done (r09) |
Same rules as P: 2 players, one flat board, every piece on a square or in hand at the start, a cover and a thumbnail in the existing styles, 2 sources you actually opened, play {"mode": "free"}. Also:
- The setup must be exactly Fairy-Stockfish's start position for that name (variants.ini on GitHub: raw.githubusercontent.com/fairy-stockfish/Fairy-Stockfish/master/src/variants.ini, or pychess.org's page for the variant). Write the start position as a FEN in verified.notes.
- Check the id is not already on the site under another name (search variants.json for the name and its words first).
- Kar Ouk and Makpong are Makruk/Ouk relatives: say in one line what differs from Makruk, and nothing you cannot source.
- A thread will switch the variant on against the bot after checking it with the engine. You never set play to anything but free.

## S. A third batch of variants Fairy-Stockfish already plays (at most 8, 1 per round, in this order; skip any you cannot source)
| id to use | Variant | Fairy-Stockfish name | Status |
|---|---|---|---|
| georgian-chess | Georgian Chess | georgian | done (r09) |
| raazuvaa | Raazuvaa (Maldivian chess) | raazuvaa | held: the engine starts it like ordinary chess (King e1) without the stalemate and bare-King wins; see loop/held/README.md |
| losers-chess | Losers Chess | losers | done (r02) |
| perfect-chess | Perfect Chess | perfect | done (r03) |
| centaur-chess | Centaur Chess (Royal Court) | centaur | done (r08) |
| wolf-chess | Wolf Chess | wolf | done (r04) |
| pawn-sideways | Pawn Sideways | pawnsideways | done (r05) |
| pawnback | Pawnback | pawnback | done (r06) |
Same rules as Q. Also:
- The setup must be exactly Fairy-Stockfish's start position for that name; write it as a FEN in verified.notes. Fairy-Stockfish's src/variant.cpp on GitHub names a source above each variant: open it first.
- Losers Chess is not Antichess: say in one line how it differs, from its sources only.
- Lineage parents must be existing variant ids (the checker rejects "chess"); pick the closest relative.

## T. A fourth batch of variants Fairy-Stockfish already plays (at most 8, 1 per round, in this order; skip any you cannot source)
| id to use | Variant | Fairy-Stockfish name | Status |
|---|---|---|---|
| check-shogi | Check Shogi | checkshogi | done (M20-r01) |
| three-kings-chess | Three Kings Chess | threekings | done (M20-r02) |
| codrus | Codrus | codrus | done (M20-r03) |
| paradigm-chess | Paradigm Chess30 | paradigm | done (M20-r04) |
| opulent-chess | Opulent Chess | opulent | done (M20-r05) |
| tencubed | Tencubed | tencubed | done (M20-r06) |
| atomar-chess | Atomar Chess | atomar | done (M20-r07) |
| capahouse | Capahouse | capahouse | done (M20-r08) |
Same rules as Q and S. Also:
- Copy the start FEN for verified.notes from the engine (Fairy-Stockfish src/variant.cpp, or variants.ini), character for character. M19's Raazuvaa was held because its notes quoted a FEN the engine does not use. If your sources describe a different setup or different win rules from the engine's, skip the variant and say why in REPORT.md.
- Atomar is not Atomic and Capahouse is not Crazyhouse: say in one line how each differs, from its sources only.
- Lineage parents must be existing variant ids; pick the closest relative.

## U. Variants from Fairy-Stockfish's variants.ini (at most 8, 1 per round, in this order; skip any you cannot source)
| id to use | Variant | variants.ini section | Status |
|---|---|---|---|
| orda-chess | Orda Chess | [orda:chess] | done (M21-r01) |
| synochess | Synochess | [synochess:pocketknight] | done (M21-r02) |
| empire-chess | Empire Chess | [empire:chess] | done (M21-r03) |
| shinobi-chess | Shinobi Chess | [shinobi:chess] | blocked: pychess.org plays Shinobi+ (adds Fox, different setup & rank-6 promotion) while variants.ini [shinobi:chess] is older pre-Fox version |
| chak | Chak | [chak] | done (M21-r04) |
| khans-chess | Khan's Chess | [khans:chess] | done (M21-r05) |
| shogun-chess | Shogun Chess | [shogun:crazyhouse] | done (M21-r06) |
| dragonfly | Dragonfly | [dragonfly:chess] | done (M21-r07) |
Same rules as T. Also:
- Read the variant's section in raw.githubusercontent.com/fairy-stockfish/Fairy-Stockfish/master/src/variants.ini (and its parent section) and its pychess.org page. Copy the startFen from the ini, character for character, into verified.notes. If the ini's pieces, setup or win rule differ from what pychess.org says, skip it and say why in REPORT.md.
- New fairy piece codes: never use a single letter that the site already draws as something else (D duck, L lance, U cannon, G gold, S silver). Use two letters (for example KH, LI) instead.
- These armies are asymmetric: list both sides' pieces, and say which side moves first.

## V. Figurines for pieces that borrow another piece's render -> site/art/pieces/<file>.webp, 512x512, at most 90 KB, then repoint equipment.fairy[].art of that one entry
| File | Variant, piece (code) | What it must show | Status |
|---|---|---|---|
| hawk.webp | seirawan-chess, Hawk (H) | A hawk with folded wings perched on the base, hooked beak, sharp eye; not the falcon (falcon.webp) or the eagle (imperial-eagle.webp) | done (r01) |
| archer.webp | courier-chess, Alfil / Archer (L) | A standing archer drawing a longbow, medieval European dress; not the steppe horse archer | done (r01) |
| hoplite.webp | spartan-chess, Hoplite (H) | A Greek hoplite with a round hoplon shield and a spear, crested Corinthian helmet; not the existing soldier | done (r01) |
| prime-minister.webp | modern-chess, Prime Minister (M) | A robed statesman holding a scroll, chain of office over the shoulders; not a bishop or a king | done (r02) |
| banner.webp | manchu-chess, Banner (M) | A Manchu banner standard: a tall pole with a square flag and a dragon finial on a base, so it reads as a flag at 42 px | done (r02) |
| dragon.webp | dragon-chess, Dragon (D) | A western dragon rearing with spread wings and coiled tail; not the shogi dragon tile (shogi-dragon.webp) | done (r02) |
Repoint only the named entry (for example seirawan-chess's Hawk from art/pieces/archbishop.webp to art/pieces/hawk.webp). Never change a piece's code, name or per_side.

## W. Shinobi+ (one new variant, from Fairy-Stockfish's variants.ini)
| id to use | Variant | variants.ini section | Status |
|---|---|---|---|
| shinobi-chess | Shinobi+ (Shinobi Chess) | [shinobiplus:crazyhouse] | done (r03) |
- M21 found that pychess.org plays Shinobi+ (with the Fox) while [shinobi:chess] is the older version. Use [shinobiplus:crazyhouse], the one pychess.org plays. Read that section and its pychess.org page. Copy the startFen, hand included, character for character into verified.notes. If the ini's pieces, setup, promotion or win rule differ from what pychess.org says, skip it and say why in REPORT.md.
- List both sides' pieces, the pieces in hand at the start, where drops are allowed, what promotes to what, and which side moves first.
- New fairy piece codes: two letters, never a single letter the site already draws as something else (D duck, L lance, U cannon, G gold, S silver). Reuse the M21 figurines where the piece is the same, and make a figurine only for a piece with no render (name it shinobi-<piece>.webp).
- A cover and a thumbnail in the M20/M21 style, a different scene from the other covers.

## X. Shinobi+ figurines -> site/art/pieces/<file>.webp, 512x512, at most 90 KB, then repoint equipment.fairy[].art of that one shinobi-chess entry
| File | Variant, piece (code) | What it must show | Status |
|---|---|---|---|
| shinobi-dragon.webp | shinobi-chess, Dragon (DR) | An eastern dragon: long serpentine body coiled up around the base, no wings, whiskers and antlers; not the winged western dragon (dragon.webp) | open |
| shinobi-fox.webp | shinobi-chess, Fox (FX) | A kitsune: a seated fox with several fanned tails and a small sacred rope around its neck; not the plain fox (fox.webp) | open |
| shinobi-lance.webp | shinobi-chess, Lance (LA) | A standing ashigaru foot soldier holding a long straight yari spear upright, conical jingasa hat; not a shogi tile (lance.webp) | open |
| shinobi-horse.webp | shinobi-chess, Wooden Horse (WH) | A carved wooden toy horse on a small wheeled platform, plain and wooden-looking in the ivory material; not the xiangqi horse head (horse.webp) | open |
Repoint only the named entry (for example shinobi-chess's Dragon from art/pieces/dragon.webp to art/pieces/shinobi-dragon.webp). Never change a piece's code, name or per_side.

## Y. PyChess variants (at most 6, 1 per round, in this order; skip any you cannot source)
| id to use | Variant | Where its rules are | Status |
|---|---|---|---|
| orda-mirror | Orda Mirror | variants.ini [ordamirror:chess]; pychess.org/variants/ordamirror | open |
| cannon-shogi | Cannon Shogi | variants.ini [cannonshogi:shogi]; pychess.org/variants/cannonshogi | open |
| grandhouse | Grandhouse | variants.ini [grandhouse:grand]; pychess.org/variants/grandhouse | open |
| s-house | S-House | Fairy-Stockfish built-in "shouse" (not in variants.ini: read src/variant.cpp); pychess.org/variants/shouse | open |
| mansindam | Mansindam | variants.ini [mansindam]; pychess.org/variants/mansindam | open |
| chennis | Chennis | variants.ini [chennis]; pychess.org/variants/chennis | open |
- Read the variant's section in raw.githubusercontent.com/fairy-stockfish/Fairy-Stockfish/master/src/variants.ini (and its parent section) and its pychess.org page. Copy the startFen, hand included, character for character into verified.notes. If the engine's pieces, setup, promotion or win rule differ from what pychess.org says, skip it and say why in REPORT.md.
- Cite the pychess.org page and Fairy-Stockfish's own variants.ini (github.com/fairy-stockfish/Fairy-Stockfish/blob/master/src/variants.ini), never a copy of it in another repository. Add a third source only if it is about the same version of the game.
- lineage.parents must be ids of variants already on the site (orda-chess, shogi, grand-chess, seirawan-chess, crazyhouse, kyoto-shogi ...), never "chess" alone.
- New fairy piece codes: two letters, never a single letter the site already draws as something else (D duck, L lance, U cannon, G gold, S silver). Reuse an existing figurine where the piece is the same (same moves, same name); make a new one (named <variant id>-<piece>.webp) only for a piece with no render.
- A cover and a thumbnail in the M20-M22 style, a different scene from the other covers. Every new variant: "play": {"mode": "free"}, no demo.

## F. Text and new variants (every round, after the art)
See the prompt, section 5. Keep a line per variant you touched here:
| Round | Variant | What changed | Sources checked |
|---|---|---|---|
| r01 | xiangqi | Tightened visitor text and rules wording (enforced meaning preserved); updated sources | Wikipedia (Xiangqi), Xiangqi.com |
| r01 | baroque-chess | Tightened visitor text and rules wording; aligned Chameleon-captures-King rule across changes & mistakes | Wikipedia (Baroque chess), Wikibooks (Ultima) |
| r02 | duck-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated sources | Chess.com Help Center, House of Staunton |
| r02 | shogi | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Shogi), Shogi Türkiye |
| r03 | chess960 | Tightened visitor text and rules wording (enforced meaning preserved); updated FIDE source URL | Wikipedia (Chess960), FIDE |
| r03 | janggi | Pointed G/V/S fairy art to new figurines; tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Janggi), PyChess |
| r04 | bughouse | Tightened visitor text and rules wording; updated Chess.com Help Center source | Wikipedia (Bughouse chess), Chess.com Help Center |
| r04 | kyoto-shogi | Tightened visitor text and rules wording (enforced meaning preserved) | Lishogi, PyChess |
| r05 | atomic | Tightened visitor text and rules wording (enforced meaning preserved); fixed verified.notes adjacent-king wording | Lichess, Wikipedia (Atomic chess) |
| r05 | plunderchess | Tightened visitor text and rules wording; updated official site source URL | PlunderChess.com, Wikipedia (List of chess variants) |
| r06 | chaturaji | Tightened visitor text and rules wording; separated 54-point 3-Raja bonus from Sinhasana; updated Ludii source | Wikipedia (Chaturaji), Ludii Portal |
| r06 | seirawan-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated sources | PyChess, Chess.com |
| M12-r01 | spartan-chess | Tightened visitor text and rules wording (enforced meaning preserved) | PyChess, Ludii Portal |
| M12-r01 | reincarnation-chess | Tightened visitor text and rules wording; updated second source to Abstract Play Community Wiki | Wikipedia (Philip M. Cohen), Abstract Play Community Wiki |
| M13-r01 | tamerlane-chess | Tightened visitor text and rules wording; added Citadel/swap clarity | Wikipedia (Great chess), History of Chess (tamerlane.htm) |
| M13-r01 | tori-shogi | Tightened visitor text and rules wording (enforced meaning preserved); updated second source to PyChess | Wikipedia (Tori shogi), PyChess |
| M13-r02 | whale-shogi | Tightened visitor text and rules wording; updated Wikipedia URL to Whale_Shogi | Wikipedia (Whale Shogi), PyChess |
| M13-r02 | four-player-chess | Tightened visitor text and rules wording; updated second source to Chess.com Help Center | Wikipedia (Four-player chess), Chess.com Help Center |
| M13-r03 | dobutsu-shogi | Tightened visitor text and rules wording (enforced meaning preserved); updated second source to PyChess | Wikipedia (Dōbutsu shōgi), PyChess |
| M13-r03 | courier-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated second source to PyChess | Wikipedia (Courier chess), PyChess |
| M13-r04 | sittuyin | Tightened visitor text and rules wording (enforced meaning preserved); updated second source to PyChess | Wikipedia (Sittuyin), PyChess |
| M13-r04 | omega-chess | Tightened visitor text and rules wording | Wikipedia (Omega Chess), Wikibooks |
| M13-r05 | monster-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Monster chess), ChessVariants.com |
| M13-r05 | apocalypse-chess | Tightened visitor text and rules wording; aligned illegal-move penalty rule and updated Wikipedia URL | Wikipedia (Apocalypse), Beasley Encyclopedia |
| M13-r06 | capablanca-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated Wikipedia URL | Wikipedia (Capablanca chess), Mats Winther |
| M13-r06 | kriegspiel | Tightened visitor text and rules wording | Wikipedia (Kriegspiel), Wikipedia (Glossary of chess) |
| M13-r07 | refusal-chess | Tightened visitor text and rules wording | Wikipedia (List of chess variants), Dan Heisman |
| M13-r07 | progressive-chess | Tightened visitor text and rules wording; aligned verified notes with Italian/Scottish rules | Wikipedia (Progressive chess), Wikibooks |
| M13-r08 | shako-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated sources to https | PyChess (Shako), Wikipedia (List of chess variants) |
| M13-r08 | anti-king-chess | Tightened visitor text and rules wording | Wikipedia (List of chess variants), Wikibooks |
| M13-r09 | alice-chess | Tightened visitor text and rules wording | Wikipedia (Alice chess), Wikipedia (V. R. Parton) |
| M13-r09 | dynamo-chess | Tightened visitor text and rules wording | Wikipedia (Dynamo chess), Wikipedia (List of chess variants) |
| M13-r10 | hostage-chess | Tightened visitor text and rules wording | Wikipedia (Hostage chess), Closer To Truth |
| M13-r10 | dice-chess | Tightened visitor text and rules wording | Wikipedia (Dice chess), Wikibooks (Dice Chess) |
| M13-r11 | pocket-mutation-chess | Tightened visitor text and rules wording | Wikipedia (Pocket mutation chess), Wikipedia (List of chess variants) |
| M13-r11 | cylinder-chess | Tightened visitor text and rules wording; fixed en passant example typo | Wikipedia (Cylinder chess), Green Chess |
| M13-r12 | tamerlane-chess | Quality pass: pointed fairy `T` (Picket) to new `art/pieces/picket-scout.webp` (`picket.webp` marked unused) | Owner note in ART.md |
| M13-r12 | three-player-chess | Tightened visitor text and rules wording | Wikipedia (Three-player chess, Three-man chess), Green Chess |
| M13-r12 | marseillais-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Marseillais chess), Mats Winther |
| M13-r13 | shatranj | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Shatranj, Bare king) |
| M13-r13 | makruk | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Makruk), AncientChess.com |
| M13-r14 | crazyhouse | Tightened visitor text and rules wording (enforced meaning preserved) | Lichess (Crazyhouse), Wikipedia (Crazyhouse) |
| M13-r14 | grand-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Grand Chess, List of chess variants) |
| M14-r01 | senterej | Tightened visitor text and rules wording; clarified pawn diagonal capture | Wikipedia (Senterej), Board and Pieces (Senterej) |
| M14-r01 | glinski-hexagonal-chess | Tightened visitor text and rules wording | Wikipedia (Hexagonal chess), Ludii Portal (Glinski Chess) |
| M14-r02 | knightmate | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (List of chess variants), Wikibooks (Knightmate) |
| M14-r02 | wildebeest-chess | Tightened visitor text and rules wording; updated sources to https | Wikipedia (Wildebeest chess), Wikibooks (Wildebeest Chess) |
| M14-r03 | falcon-hunter-chess | Tightened visitor text and rules wording; updated second source to Chess.com | Wikipedia (Falcon–hunter chess), Chess.com |
| M14-r03 | judkins-shogi | Repointed thumb to -v2; tightened visitor text (enforced meaning preserved) | Wikipedia (Judkins shogi), PyChess |
| M14-r04 | mad-hatter-chess | Tightened visitor text and rules wording; updated sources to Wikipedia & Gambiter | Wikipedia (V. R. Parton), Gambiter |
| M14-r04 | chess-with-odds | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Handicap (chess)), Chess.com |
| M14-r05 | gess | New Section I variant (#1) for Go board + 86 stones, cover + thumb | Wikipedia (Gess), World of Abstract Games |
| M14-r05 | micro-shogi | Tightened visitor text and rules wording | Wikipedia (Micro shogi, Shogi variant) |
| M14-r05 | mini-shogi | Tightened visitor text and rules wording (enforced meaning preserved); updated second source to PyChess | Wikipedia (Minishogi), PyChess |
| M14-r06 | knightmare-chess | New Section I variant (#2) for cards + 8x8 set, cover + thumb | Wikipedia (Knightmare Chess), Steve Jackson Games |
| M14-r06 | circular-chess | Tightened visitor text and rules wording; updated second source to Green Chess | Wikipedia (Circular chess), Green Chess |
| M14-r06 | fog-of-war-paper | Tightened visitor text and rules wording | Wikipedia (Dark chess), Chess.com |
| M14-r07 | duell | New Section I variant (#3) for dice as pieces on 9x8, cover + thumb | Wikipedia (Duell (game)), Gambiter |
| M14-r07 | shatar | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Shatar), AncientChess.com |
| M14-r07 | legan-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Legan chess), BrainKing |
| M14-r08 | enochian-chess | New Section I variant (#4) for 4-player 8x8 teams, cover + thumb | Wikipedia (Enochian chess), Medium |
| forchess | site/art/covers/forchess.webp, site/art/thumbs/forchess.webp | done | 4-player 2v2 on 8x8 with 2 standard sets (M14-r09) |
| raumschach | site/art/covers/raumschach.webp, site/art/thumbs/raumschach.webp | done | 5x5x5 3D chess with Unicorn (M14-r10) |
| M14-r08 | maharajah-and-the-sepoys | Tightened visitor text and rules wording (enforced meaning preserved); updated second source to PyChess | Wikipedia (Maharajah and the Sepoys), PyChess |
| M14-r08 | co-regal-chess | Tightened visitor text and rules wording; updated second source to Green Chess | Wikipedia (V. R. Parton), Green Chess |
| M14-r09 | forchess | New Section I variant (#5) for 4-player 2v2 on 8x8 with 2 sets, cover + thumb | Wikipedia (Forchess), Concise Guide to Chess Variants |
| M14-r09 | antichess | Tightened visitor text and rules wording (enforced meaning preserved) | Lichess (Antichess), Wikipedia (Losing chess) |
| M14-r09 | hiashatar | Tightened visitor text and rules wording; updated second source to HTTPS | Wikipedia (List of chess variants), Mats Winther |
| M14-r10 | raumschach | New Section I variant (#6, final) for 5x5x5 3D chess + Unicorn, cover + thumb | Wikipedia (Three-dimensional chess, List of chess variants) |
| M14-r10 | patrol-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Patrol chess, List of chess variants) |
| M14-r10 | benedict-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (List of chess variants), Concise Guide to Chess Variants |
| M14-r11 | xiangqi | Tightened visitor text (enforced meaning preserved) | Wikipedia (Xiangqi), PyChess |
| M14-r11 | tamerlane-chess | Tightened visitor text and rules wording | Wikipedia (Great chess), History of Chess |
| M14-r12 | janggi | Tightened visitor text (enforced meaning preserved) | Wikipedia (Janggi), PyChess |
| M14-r12 | shogi | Tightened visitor text (enforced meaning preserved) | Wikipedia (Shogi), PyChess |
| M14-r13 | spartan-chess | Tightened visitor text (enforced meaning preserved) | PyChess (Spartan), Ludii Portal |
| M14-r13 | baroque-chess | Tightened visitor text and rules wording | Wikipedia (Baroque chess), Wikibooks (Ultima) |
| M14-r14 | doublewide-chess | Tightened visitor text and rules wording | Chess.com, Wikipedia Archive |
| M14-r14 | tori-shogi | Tightened visitor text (enforced meaning preserved) | Wikipedia (Tori shogi), PyChess |
| M14-r15 | capablanca-chess | Tightened visitor text (enforced meaning preserved) | Wikipedia (Capablanca chess), PyChess |
| M14-r15 | horde | Tightened visitor text (enforced meaning preserved) | Lichess (Horde), Wikipedia (Dunsany's chess) |
| M14-r16 | courier-chess | Tightened visitor text (enforced meaning preserved) | Wikipedia (Courier chess), PyChess |
| M14-r16 | whale-shogi | Tightened visitor text and rules wording | Wikipedia (Whale Shogi), PyChess |
| M15-r01 | chess960, king-of-the-hill, los-alamos, xiangqi, shatranj, makruk, courier-chess, dunsanys-chess, chess-with-odds, spartan-chess | tagline (Section J batch 1/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r01 | march-hare-chess | Tightened visitor text and rules wording; updated second source to Gambiter | Wikipedia (V. R. Parton), Gambiter |
| M15-r01 | rifle-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (List of chess variants), LookIntoChess |
| M15-r02 | chaturanga, shatar, tori-shogi, tamerlane-chess, baroque-chess, bird-chess, chaturaji, dobutsu-shogi, no-castling-chess, diana-chess | tagline (Section J batch 2/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r02 | cheshire-cat-chess | Tightened visitor text and rules wording | Wikipedia (V. R. Parton), LookIntoChess |
| M15-r02 | chess-with-different-armies | Tightened visitor text and rules wording; fixed invention year (1979) in verified notes | Wikipedia, Wikibooks |
| M15-r03 | weak-chess, baby-chess, sort-of-almost-chess, casablanca-chess, judkins-shogi, chancellor-chess, modern-chess, hiashatar, four-seasons-chess, duck-chess | tagline (Section J batch 3/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r03 | chaturanga | Tightened visitor text and rules wording | Wikipedia (Chaturanga), Chess.com |
| M15-r03 | dark-chess | Tightened visitor text and rules wording | Wikipedia (Dark chess), Chess.com |
| M15-r04 | three-check, atomic, antichess, horde, crazyhouse, bughouse, capablanca-chess, blindfold-chess, racing-kings, monster-chess | tagline (Section J batch 4/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r04 | knight-relay-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated second source to LookIntoChess | Wikipedia, LookIntoChess |
| M15-r04 | racing-kings | Tightened visitor text and rules wording (enforced meaning preserved) | Lichess, Wikibooks |
| M15-r05 | knightmate, marseillais-chess, progressive-chess, cylinder-chess, dice-chess, gardner-minichess, seirawan-chess, shogi, alice-chess, extinction-chess | tagline (Section J batch 5/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r05 | extinction-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia, Green Chess |
| M15-r05 | magnetic-chess | Tightened visitor text and rules wording | João Pedro Neto, Wikipedia |
| M15-r06 | maharajah-and-the-sepoys, berolina-chess, upside-down-chess, peasants-revolt, andernach-chess, circe-chess, pawns-game, grand-chess, mini-shogi, janggi | tagline (Section J batch 6/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r06 | grid-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Grid chess), Wikibooks |
| M15-r06 | monochromatic-chess | Tightened visitor text and rules wording; updated primary Wikipedia URL | Wikipedia (Monochromatic chess, List of chess variants) |
| M15-r07 | microchess, legan-chess, omega-chess, kriegspiel, four-player-chess, glinski-hexagonal-chess, gothic-chess, sittuyin, displacement-chess, wildebeest-chess | tagline (Section J batch 7/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r07 | replacement-chess | Tightened visitor text and rules wording; updated second source to HTTPS | Wikipedia, Card Game Database Wiki |
| M15-r07 | circe-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia, Wikibooks |
| M15-r08 | senterej, mccooey-hexagonal-chess, chess-with-different-armies, three-player-chess, fog-of-war-paper, transcendental-chess, checkless-chess, kamikaze-chess, circular-chess, hexapawn | tagline (Section J batch 8/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r08 | blindfold-chess | Tightened visitor text and rules wording; updated Chess.com source | Wikipedia, Chess.com |
| M15-r08 | tic-tac-chec | Tightened visitor text; clarified movement stays unlocked after first 3 drops; updated sources | Dream Green, Brian H. Liou |
| M15-r09 | benedict-chess, avalanche-chess, torpedo-chess, madrasi-chess, monochromatic-chess, almost-chess, pre-chess, hostage-chess, janus-chess, embassy-chess | tagline (Section J batch 9/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r09 | four-seasons-chess | Tightened visitor text and rules wording | Trevor Davis, Math-GAMES Compendium |
| M15-r09 | beirut-chess | Tightened visitor text and rules wording | Wikipedia, Wikibooks |
| M15-r10 | silverman-4x5, plunderchess, charge-of-the-light-brigade, kyoto-shogi, refusal-chess, pocket-knight-chess, rifle-chess, patrol-chess, knight-relay-chess, replacement-chess | tagline (Section J batch 10/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r10 | double-move-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated Green Chess source | Green Chess, Wikipedia |
| M15-r10 | andernach-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia, Retrograde Analysis Corner |
| M15-r11 | grid-chess, anti-king-chess, dark-chess, demi-chess, magnetic-chess, apocalypse-chess, kinglet-chess, co-regal-chess, doublewide-chess, active-chess | tagline (Section J batch 11/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r11 | tweedledum-tweedledee | Tightened visitor text and rules wording; updated second source to Gambiter | Wikipedia (V. R. Parton), Gambiter |
| M15-r11 | swarm-chess | Tightened visitor text and rules wording | Wikipedia, Beasley Encyclopedia |
| M15-r12 | cheshire-cat-chess, jacobs-meirovitz-chess, mallett-5x5, shako-chess, silverman-4x4, tic-tac-chec, micro-shogi, falcon-hunter-chess, lhermittes-game, capablanca-random-chess | tagline (Section J batch 12/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r12 | absorption-chess | Tightened visitor text and rules wording; updated second source to Card Game Database Wiki | Wikipedia, Card Game Database Wiki |
| M15-r12 | sort-of-almost-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated sources | Wikipedia (Almost chess), PyChess |
| M15-r13 | pocket-mutation-chess, absorption-chess, double-move-chess, swarm-chess, beirut-chess, dynamo-chess, screen-chess, reincarnation-chess, march-hare-chess, tweedledum-tweedledee | tagline (Section J batch 13/14: 10 variants + sets_apart lead sentences) | Existing verified rules |
| M15-r13 | pocket-knight-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia, Card Game Database Wiki |
| M15-r13 | avalanche-chess | Tightened visitor text and rules wording; updated second source to Wikibooks | Wikipedia, Wikibooks |
| M15-r14 | mad-hatter-chess, whale-shogi, knightmare-chess | tagline (Section J batch 14/14: final 3 variants + sets_apart lead sentences; Section J 133/133 complete) | Existing verified rules |
| M15-r14 | screen-chess | Tightened visitor text and rules wording; updated primary source to PyChess | PyChess, Fairy-Stockfish variants.ini |
| M15-r14 | berolina-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated second source to Wikibooks | Wikipedia, Wikibooks |
| M15-r15 | grant-acedrex | NEW variant (Section K 1/4: 12×12 medieval Spanish great chess) + cover (`site/art/covers/grant-acedrex.webp`, 480×640, 89.5 KB) + thumb (`site/art/thumbs/grant-acedrex.webp`, 192×192, 3.7 KB) | Wikipedia (Grant Acedrex), World Chess Hall of Fame, Cazaux History of Chess |
| M15-r15 | casablanca-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated second source to ChessBase | Wikipedia, ChessBase |
| M15-r15 | charge-of-the-light-brigade | Tightened visitor text and rules wording (enforced meaning preserved) | Green Chess, Wikipedia |
| M15-r16 | jetan | NEW variant (Section K 2/4: 10×10 Martian chess) + cover (`site/art/covers/jetan.webp`, 480×640, 88.3 KB) + thumb (`site/art/thumbs/jetan.webp`, 192×192, 3.2 KB) | Wikipedia (Jetan), The New Abstract Games, ERBzine 3303 |
| M15-r16 | upside-down-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia, Green Chess |
| M15-r16 | lhermittes-game | Tightened visitor text and rules wording; fixed verified.notes castling accuracy; updated sources | Wikipedia (Minichess), Beasley Encyclopedia |
| M15-r17 | tutti-frutti-chess | NEW variant (Section K 3/4: 8×8 Amazon/Chancellor/Archbishop compound chess) + cover (`site/art/covers/tutti-frutti-chess.webp`, 480×640, 81.1 KB) + thumb (`site/art/thumbs/tutti-frutti-chess.webp`, 192×192, 3.6 KB) | Wikipedia (Tutti-frutti chess), Wikibooks |
| M15-r17 | modern-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated second source | Wikipedia (Modern chess), Chess Stack Exchange |
| M15-r17 | demi-chess | Tightened visitor text and rules wording (enforced meaning preserved); fixed verified.notes promotion detail | CCIF (Demi-Chess-86), Beasley Encyclopedia |
| M15-r18 | grasshopper-chess | NEW variant (Section K 4/4 — COMPLETE: 8×8 Grasshopper Chess) + cover (`site/art/covers/grasshopper-chess.webp`, 480×640, 68.1 KB) + thumb (`site/art/thumbs/grasshopper-chess.webp`, 192×192, 3.6 KB) + figurine (`site/art/pieces/grasshopper.webp`, 512×512, 20.2 KB) | Wikipedia (Grasshopper chess), Wikibooks |
| M15-r18 | gardner-minichess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Minichess), ChessBase |
| M15-r18 | kinglet-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Card Game Database Wiki, Wikipedia (V. R. Parton) |
| M15-r19 | quality-pass-1 | Audited all 9 new M15 renders (4 covers, 4 thumbs at 48 px, 1 figurine at 42/180 px) side-by-side against existing references — 0 redos needed | Visual inspection |
| M15-r19 | weak-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia, Card Game Database Wiki |
| M15-r19 | mccooey-hexagonal-chess | Tightened visitor text and rules wording; updated second source to Green Chess | Wikipedia (Hexagonal chess), Green Chess |
| M15-r20 | quality-pass-2 | Second consecutive quality pass across all 9 new M15 WebP images (formats, dimensions, byte limits, silhouettes) and all 137 variants — 0 redos needed; marathon M15 complete | Visual & programmatic audit |
| M15-r20 | capablanca-random-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Capablanca chess), BrainKing |
| M15-r20 | diana-chess | Tightened visitor text and rules wording; updated second source to Green Chess | Wikipedia (Minichess), Green Chess |
| M15-r21 | madrasi-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated primary source | Wikipedia (Madrasi chess), Wikipedia (List of chess variants) |
| M15-r21 | microchess | Tightened visitor text and rules wording (enforced meaning preserved); added Wikibooks source | Wikipedia (Minichess), Green Chess, Wikibooks |
| M15-r22 | kamikaze-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (List of chess variants), Card Game Database Wiki |
| M15-r22 | baby-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Minichess), Wikibooks |
| M15-r23 | falcon-hunter-chess | Tightened visitor text and rules wording; added drop-check detail; updated sources | Wikipedia (Falcon–hunter chess), Wikipedia (List of chess variants) |
| M15-r23 | glinski-hexagonal-chess | Tightened visitor text and rules wording; updated second source to Green Chess | Wikipedia (Hexagonal chess), Green Chess |
| M15-r24 | no-castling-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated second source to Chess.com | Wikipedia (No Castling Chess), Chess.com |
| M15-r24 | dunsanys-chess | Tightened visitor text and rules wording (enforced meaning preserved); fixed verified.notes color swap | Wikipedia (Dunsany's chess), Wikipedia (List of chess variants) |
| M15-r25 | embassy-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Capablanca chess), Wikipedia (List of chess variants) |
| M15-r25 | gothic-chess | Tightened visitor text and rules wording (enforced meaning preserved); fixed verified.notes array typo | Wikipedia (Capablanca chess), Green Chess |
| M15-r26 | chancellor-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Chancellor chess), Wikibooks |
| M15-r26 | janus-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Green Chess, Wikipedia (Capablanca chess) |
| M15-r27 | bird-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Capablanca chess), Mats Winther |
| M15-r27 | los-alamos | Tightened visitor text and rules wording (enforced meaning preserved); named Stein & Wells (1956) | Wikipedia (Los Alamos chess), Green Chess |
| M15-r28 | torpedo-chess | Tightened visitor text and rules wording (enforced meaning preserved); updated second source to AlphaZero paper | Wikipedia (List of chess variants), arXiv 2009.04374 |
| M15-r28 | active-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (List of chess variants), CCIF |
| M15-r29 | pre-chess | Tightened visitor text and rules wording (enforced meaning preserved); fixed verified.notes castling contradiction | Wikipedia (List of chess variants), Card Game Database Wiki |
| M15-r29 | almost-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Almost chess), Green Chess |
| M15-r30 | peasants-revolt | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (List of chess variants), Card Game Database Wiki |
| M15-r30 | checkless-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (List of chess variants), Wikipedia (Outline of chess) |
| M15-r31 | displacement-chess | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Displacement chess), Wikipedia (List of chess variants) |
| M15-r31 | hexapawn | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Hexapawn), HERMMES AI Unplugged Guide |
| M15-r32 | silverman-4x4 | Tightened visitor text and rules wording (enforced meaning preserved) | Wikibooks (Minichess), Wikipedia (Minichess) |
| M15-r32 | transcendental-chess | Tightened visitor text and rules wording (enforced meaning preserved); fixed inventor in verified.notes and postal turn-1 detail | Wikipedia (Transcendental chess), Wikipedia (List of chess variants) |
| M15-r33 | mallett-5x5 | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Minichess), Wikibooks (Minichess) |
| M15-r33 | jacobs-meirovitz-chess | Tightened visitor text and rules wording (enforced meaning preserved); corrected year to 1995 per Wikibooks | Wikipedia (Minichess), Wikibooks (Minichess) |
| M15-r34 | pawns-game | Tightened visitor text and rules wording (enforced meaning preserved); fixed verified.notes no-Kings contradiction | Wikipedia (List of chess variants), Card Game Database Wiki |
| M15-r34 | silverman-4x5 | Tightened visitor text and rules wording (enforced meaning preserved) | Wikibooks (Minichess), Wikipedia (Minichess) |
| M15-r35 | king-of-the-hill | Tightened visitor text and rules wording (enforced meaning preserved) | Lichess, Chess.com |
| M15-r35 | three-check | Tightened visitor text and rules wording (enforced meaning preserved) | Lichess, Wikipedia (Three-check chess) |
| M15-r36 | knightmate | Tightened visitor text and rules wording (enforced meaning preserved); updated primary source to Wikipedia | Wikipedia (List of chess variants), Green Chess |
| M15-r36 | chess-with-odds | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Handicap (chess)), Chess.com |
| M15-r37 | wildebeest-chess | Tightened visitor text and rules wording | Wikipedia (Wildebeest chess), Wikibooks (Wildebeest Chess) |
| M15-r37 | senterej | Tightened visitor text and rules wording | Wikipedia (Senterej), Wikipedia (List of chess variants) |
| M15-r38 | judkins-shogi | Tightened visitor text and rules wording (enforced meaning preserved) | Wikipedia (Judkins shogi), PyChess |
| M15-r38 | mad-hatter-chess | Tightened visitor text; logged source doubt in verified.notes (3-player dual-King vs Parton's Rettah) | Wikipedia (V. R. Parton), Gambiter, Beasley Encyclopedia |
| M15-r39 | reincarnation-chess | Added missing second source (Beasley Encyclopedia p. 57); verified rules | Wikipedia (Philip M. Cohen), Beasley Encyclopedia |
| M15-r39 | bughouse | Tightened rules wording (removed exclamation marks) | Wikipedia (Bughouse chess), Chess.com Help Center |
| M15-r40 | horde | Cleaned remaining ALL-CAPS/exclamation marks (enforced meaning preserved) | Lichess, Wikipedia (Dunsany's chess) |
| M15-r40 | patrol-chess | Cleaned remaining ALL-CAPS emphasis (enforced meaning preserved) | Wikipedia (Patrol chess), Wikipedia (List of chess variants) |
| M15-r41 | doublewide-chess | Cleaned remaining ALL-CAPS/exclamation marks | Chess.com, Wikipedia Archive |
| M15-r41 | maharajah-and-the-sepoys | Cleaned exclamation mark (enforced meaning preserved) | Wikipedia (Maharajah and the Sepoys), PyChess |
| M15-r42 | fog-of-war-paper | Cleaned exclamation mark in mistakes | Wikipedia (Dark chess), Chess.com |
| M15-r42 | blindfold-chess | Cleaned exclamation mark in equipment.notes | Wikipedia (Blindfold chess), Chess.com |
| M15-r43 | tamerlane-chess | Upgraded second source to HTTPS (Wikibooks Tamerlane Chess) and verified rules | Wikipedia (Great chess), Wikibooks (Tamerlane Chess) |
| M15-r43 | doublewide-chess | Upgraded second source to HTTPS (Card Game Database Wiki) | Chess.com, Card Game Database Wiki |
| M15-r44 | mad-hatter-chess | Resolved source confirmation via Card Game Database Wiki (Mad Threeparty Chess) | Wikipedia (V. R. Parton), Card Game Database Wiki |
| M15-r44 | duck-chess | Tightened rules wording (enforced meaning preserved) | Chess.com Help Center, House of Staunton |
| M15-r45 | kyoto-shogi | Tightened rules.summary wording (enforced meaning preserved) | Lishogi, PyChess |
| M15-r45 | chaturaji | Tightened rules.summary wording | Wikipedia (Chaturaji), Ludii Portal |
| M15-r46 | chess960 | Tightened rules.summary wording (enforced meaning preserved) | Wikipedia (Chess960), FIDE |
| M15-r46 | atomic | Tightened rules.summary wording (enforced meaning preserved) | Lichess, Wikipedia (Atomic chess) |
| M15-r47 | seirawan-chess | Tightened rules.summary wording (enforced meaning preserved) | PyChess, Chess.com, Little Golem |
| M15-r47 | plunderchess | Tightened rules.summary wording | PlunderChess Official Site, Wikipedia (List of chess variants) |
| M15-r48 | xiangqi | Tightened rules details wording (enforced meaning preserved) | Wikipedia (Xiangqi), Xiangqi.com |
| M15-r48 | janggi | Tightened rules details wording (enforced meaning preserved) | Wikipedia (Janggi), PyChess |
| M15-r49 | shogi | Tightened rules details wording (enforced meaning preserved) | Wikipedia (Shogi), Shogi Türkiye |
| M15-r49 | baroque-chess | Tightened rules details wording | Wikipedia (Baroque chess), Wikibooks (Ultima) |
| M15-r50 | spartan-chess | Tightened rules.summary wording (enforced meaning preserved) | PyChess, Ludii Portal |
| M15-r50 | whale-shogi | Tightened visitor text and rules wording | Wikipedia (Whale Shogi), PyChess |
| M16-r01 | grant-acedrex | Repointed AQ/UN/LN fairy art to new figurines (anqa.webp, unicorn.webp, lion.webp) | — |
| M16-r02 | upside-down-chess | source: verified Green Chess; no specific second source found | Green Chess (upside-down) |
| M16-r02 | peasants-revolt | source: replaced Card Game Database Wiki with Green Chess (Pawns vs Knights); no specific second source found | Green Chess (pawns-vs-knights) |
| M16-r02 | pawns-game | source: replaced Card Game Database Wiki with Green Chess (Pawn Endgame); no specific second source found | Green Chess (pawn-endgame) |
| M16-r03 | grand-chess | source: replaced Wikipedia list with PyChess (grand) | Wikipedia (Grand Chess), PyChess |
| M16-r03 | displacement-chess | source: replaced Wikipedia list with Green Chess (mongredien) | Wikipedia (Displacement chess), Green Chess |
| M16-r03 | transcendental-chess | source: Wikipedia article specific; no specific second source found | Wikipedia (Transcendental chess) |
| M16-r04 | checkless-chess | source: replaced Wikipedia list with dedicated Wikipedia Checkless chess article; no specific second source found | Wikipedia (Checkless chess) |
| M16-r04 | kamikaze-chess | source: replaced Card Game Database Wiki with OzProblems (Kamikaze Chess); logged King-capture difference | OzProblems (Kamikaze Chess) |
| M16-r04 | benedict-chess | source: replaced Wikipedia list with C/CIF Formalized Board Rules (Benedict Chess) | C/CIF (FBR), Internet Archive |
| `torpedo-chess` | M16-r05 | source |
| `madrasi-chess` | M16-r05 | source |
| `monochromatic-chess` | M16-r05 | source |
| `pre-chess` | M16-r06 | source |
| `plunderchess` | M16-r06 | source |
| `charge-of-the-light-brigade` | M16-r06 | source |
| `refusal-chess` | M16-r07 | source |
| `pocket-knight-chess` | M16-r07 | source |
| `rifle-chess` | M16-r07 | source |
| `patrol-chess` | M16-r08 | source |
| `replacement-chess` | M16-r08 | source |
| `anti-king-chess` | M16-r08 | source |
| `magnetic-chess` | M16-r09 | source |
| `kinglet-chess` | M16-r09 | source |
| `weak-chess` | M16-r09 | source |
| `active-chess` | M16-r10 | source |
| `casablanca-chess` | M16-r10 | source |
| `shako-chess` | M16-r10 | source |
| `pocket-mutation-chess` | M16-r11 | source |
| `absorption-chess` | M16-r11 | source |
| `swarm-chess` | M16-r11 | source |
| `modern-chess` | M16-r12 | source |
| `dynamo-chess` | M16-r12 | source |
| `hiashatar` | M16-r12 | source |
| `jeson-mor` | M16-r13 | new |
| `ouk-chaktrang` | M16-r14 | new |
| `coregal-chess` | M16-r15 | new |
| `sho-shogi` | M16-r16 | new |

| M17-r01 | sho-shogi | Repointed DE (Drunken Elephant) fairy art to `art/pieces/shogi-drunk-elephant.webp`; rendered `shogi-crown-prince.webp` (promoted side, no data change) | Wikipedia (Sho shogi), Jxiv JST preprint 7184 (Sho shogi) |
| M17-r02 | chigorin-chess | NEW variant (Section P 1/8: Chigorin Chess, FS chigorin) + cover + thumb | PyChess, Green Chess |
| M17-r03 | manchu-chess | NEW variant (Section P 2/8: Manchu Chess, FS manchu) + cover + thumb | Wikipedia, PyChess |
| M17-r04 | minixiangqi | NEW variant (Section P 3/8: Minixiangqi, FS minixiangqi) + cover + thumb | PyChess, PlayStrategy |
| M17-r05 | hoppel-poppel | NEW variant (Section P 4/8: Hoppel-Poppel, FS hoppelpoppel) + cover + thumb | PyChess, Wikipedia |
| M17-r06 | gorogoro-shogi | NEW variant (Section P 5/8: Goro Goro Shogi, FS gorogoro) + cover + thumb | Phoenix Shogi, Wikipedia |
| M17-r07 | yari-shogi | NEW variant (Section P 6/8: Yari Shogi, FS yarishogi) + cover + thumb | Wikipedia, CCIF |
| M17-r08 | new-zealand-chess | NEW variant (Section P 7/8: New Zealand Chess, FS newzealand) + cover + thumb | PyChess, Beasley Encyclopedia |
| M17-r09 | asean-chess | NEW variant (Section P 8/8 — COMPLETE: ASEAN Chess, FS asean) + cover + thumb | PyChess, CCIF |
| M18-r01 | minixiangqi, gorogoro-shogi, yari-shogi | Section R thumbnail redos (`-v2.webp`) + repointed `art.thumb` | Style bible (ART.md Section R) |
| M18-r02 | euroshogi | NEW variant (Section Q 1/8: 8×8 Shogi with drops & sideways-stepping Knights) + cover + thumb | Wikipedia (EuroShogi), Gambiter (EuroShogi) |
| M18-r03 | okisaki-shogi | NEW variant (Section Q 2/8: 10×10 Shogi with Western Queen, 8-way Knights & Two-Way Lances) + cover + thumb | Wikipedia (Okisaki shogi), PyChess (Okisaki Shogi) |
| M18-r04 | amazon-chess | NEW variant (Section Q 3/8: 8×8 chess with Queen+Knight Amazons) + cover + thumb | Wikipedia (Amazon (chess)), PyChess (Amazon Chess) |
| M18-r05 | nightrider-chess | NEW variant (Section Q 4/8: 8×8 chess with sliding Nightriders replacing Knights) + cover + thumb | Wikipedia (Nightrider (chess), V. R. Parton) |
| M18-r06 | kar-ouk | NEW variant (Section Q 5/8: Cambodian Ouk Chaktrang where first check wins) + cover + thumb | Wikipedia (Makruk), Fairy-Stockfish GitHub #39 |
| M18-r07 | makpong | NEW variant (Section Q 6/8: Thai Makruk tiebreaker where King cannot flee check) + cover + thumb | PyChess (Makpong), Wikipedia (Makruk) |
| M18-r08 | five-check | NEW variant (Section Q 7/8: standard 8×8 chess where 5th check wins) + cover + thumb | PyChess (5check), Fairy-Stockfish Variants |
| M18-r09 | dragon-chess | NEW variant (Section Q 8/8 FINAL: GM Miguel Illescas's 8×8 Dragon Chess with reserve Bishop+Knight Dragon) + cover + thumb | PyChess (Dragon Chess), Global Chess Festival |
| M19-r01 | raazuvaa | Added Raazuvaa (Maldivian chess) with cover, thumbnail, and Fairy-Stockfish startFen | Board Game Studies Journal (Markov 2023), PyChess |
| M19-r02 | losers-chess | Added Losers Chess (ICC Wild 17) with cover, thumbnail, Antichess distinction, and Fairy-Stockfish startFen | PyChess, GNU XBoard Manual, Wikipedia |
| M19-r03 | perfect-chess | Added Perfect Chess (Köksal Karakus, 2000) with cover, thumbnail, and Fairy-Stockfish startFen | Green Chess, PyChess, CCIF |
| M19-r04 | wolf-chess | Added Wolf Chess (Arno von Wilpert, 1943) with cover, thumbnail, and 8x10 Fairy-Stockfish startFen | Wikipedia, PyChess |
| M19-r05 | pawn-sideways | Added Pawn Sideways (DeepMind/Kramnik 2020) with cover, thumbnail, and Fairy-Stockfish startFen | arXiv:2009.04374, ChessBase, Matthew Sadler |
| M19-r06 | pawnback | Added Pawnback (DeepMind/Kramnik 2020) with cover, thumbnail, and Fairy-Stockfish startFen | arXiv:2009.04374, ChessBase, Tomašev et al. 2022 |
| M19-r08 | centaur-chess | Added Centaur Chess (Royal Court, Sidney LeVasseur 1998) with cover, thumbnail, dedicated centaur.webp figurine, and exact Fairy-Stockfish startFen | Green Chess, Fairy-Stockfish variant.cpp |
| M19-r09 | georgian-chess | Added Georgian Chess (Murray p. 378) with cover, thumbnail, and exact Fairy-Stockfish startFen | Fairy-Stockfish variant.cpp, PyChess |
| M19-r11 | wolf-chess | Repointed W/F/S fairy art to new dedicated figurines (wolf.webp, fox.webp, sergeant.webp) | Existing verified rules |
| M20-r01 | check-shogi | NEW variant (Section T 1/8: Check Shogi, FS checkshogi) + cover + thumb | Lishogi (Checkshogi), Fairy-Stockfish src/variant.cpp |
| M20-r02 | three-kings-chess | NEW variant (Section T 2/8: Three Kings Chess, FS threekings) + cover + thumb | Beasley Encyclopedia (p. 82), Fairy-Stockfish src/variant.cpp |
| M20-r03 | codrus | NEW variant (Section T 3/8: Codrus, FS codrus) + cover + thumb | Beasley Encyclopedia (Brede 1844), Fairy-Stockfish src/variant.cpp |
| M20-r04 | paradigm-chess | NEW variant (Section T 4/8: Paradigm Chess30, FS paradigm) + cover + thumb | Emanuele Saiu (chess-paradigm), Fairy-Stockfish src/variant.cpp |
| M20-r05 | opulent-chess | NEW variant (Section T 5/8: Opulent Chess, FS opulent) + cover + thumb | PyChess (opulent), Fairy-Stockfish src/variant.cpp |
| M20-r06 | tencubed | NEW variant (Section T 6/8: Tencubed, FS tencubed) + cover + thumb | vchess Tencubed rules (David Howe), Fairy-Stockfish src/variant.cpp |
| M20-r07 | atomar-chess | NEW variant (Section T 7/8: Atomar Chess, FS atomar) + cover + thumb | Chronatog (Atomar Chess), Fairy-Stockfish src/variant.cpp |
| M20-r08 | capahouse | NEW variant (Section T 8/8 — COMPLETE: Capahouse, FS capahouse) + cover + thumb | PyChess (capahouse), Wikipedia (Capablanca chess), Fairy-Stockfish src/variant.cpp |
| M20-r09 | quality-pass-1 | Audited all 16 new M20 WebP renders (8 covers side-by-side + 8 thumbs at 192 px & 48 px) and all 8 Section T records (piece counts, exact FS startFens, sources, taglines) — 0 redos needed; marathon M20 complete | Visual & programmatic audit |
| M20-r10 | paradigm-chess, opulent-chess | Added 2 dedicated studio ivory figurines (`dragon-bishop.webp` 16.3 KB, `marquis.webp` 16.8 KB) and repointed `D` and `M` fairy art from borrowed placeholders | Style bible (chancellor.webp reference) |
| M20-r11 | quality-pass-2 | Second full quality pass across all 18 M20 WebP renders (8 covers, 8 thumbs at 192/48 px, 2 dedicated figurines vs chancellor.webp at 180/42 px) and all 8 Section T records — 0 redos needed; marathon M20 complete | Visual & programmatic audit |
| M21-r01 | orda-chess | NEW variant (Section U 1/8: Orda Chess, FS [orda:chess]) + cover + thumb | PyChess (orda), Fairy-Stockfish src/variants.ini |
| M21-r02 | synochess | NEW variant (Section U 2/8: Synochess, FS [synochess:pocketknight]) + cover + thumb | PyChess (synochess), Fairy-Stockfish src/variants.ini |
| M21-r03 | empire-chess | NEW variant (Section U 3/8: Empire Chess, FS [empire:chess]) + cover + thumb | PyChess (empire), Fairy-Stockfish src/variants.ini |
| M21-r04 | shinobi-chess | SKIPPED (Section U 4/8): pychess.org/variants/shinobiplus plays Shinobi+ (new Fox piece, shifted hand/setup, rank-6 Black pawn promotion) which differs from Fairy-Stockfish variants.ini [shinobi:chess] | PyChess (shinobiplus), Fairy-Stockfish src/variants.ini |
| M21-r04 | chak | NEW variant (Section U 5/8: Chak, FS [chak]) + cover + thumb | PyChess (chak), Fairy-Stockfish src/variants.ini |
| M21-r05 | khans-chess | NEW variant (Section U 6/8: Khan's Chess, FS [khans:chess]) + cover + thumb | PyChess (khans), PyChess Spring Update |
| M21-r06 | shogun-chess | NEW variant (Section U 7/8: Shogun Chess, FS [shogun:crazyhouse]) + cover + thumb | PyChess (shogun), Fairy-Stockfish src/variants.ini |
| M21-r07 | dragonfly | NEW variant (Section U 8/8 — COMPLETE: Dragonfly, FS [dragonfly:chess]) + cover + thumb | PyChess (dragonfly), Wikipedia (Dragonfly (chess variant)) |
| M21-r08 | quality-pass-1 | Audited all 14 M21 WebP renders (7 covers side-by-side + 7 thumbs at 192 px & 48 px) and all 7 Section U records (FEN/placement counts, fairy codes, sources, taglines); fixed dragonfly lineage parent id to los-alamos — 0 art redos needed; marathon M21 complete | Visual & programmatic audit |
| M21-r09 | chak, khans-chess, orda-chess | Added 4 dedicated studio ivory figurines (quetzal.webp, jaguar.webp, khatun.webp, yurt.webp) and repointed QZ, JA, KT, YU fairy art from borrowed placeholders | Style bible (chancellor.webp, crane.webp reference) |
| M21-r10 | empire-chess, orda-chess, khans-chess, chak | Added 4 dedicated studio ivory figurines (siege-tower.webp, imperial-eagle.webp, horse-archer.webp, offering.webp) and repointed ST, EA, HA, OF fairy art from borrowed placeholders | Style bible (chancellor.webp, horse.webp reference) |
| M21-r11 | quality-pass-2 | Second full quality pass across all 22 M21 WebP renders (7 covers, 7 thumbs at 192/48 px, 8 dedicated figurines vs chancellor.webp at 180/42 px) and all 7 Section U records — 0 art redos needed; marathon M21 complete | Visual & programmatic audit |
| M21-r12 | orda-chess, khans-chess, chak, empire-chess | Added 4 dedicated studio ivory figurines (lancer.webp, kheshig.webp, shaman.webp, duke.webp) and repointed LA, KH, SH, DK fairy art from borrowed placeholders | Style bible (chancellor.webp, horse.webp reference) |
| M21-r13 | shogun-chess | Added 4 dedicated studio ivory figurines (duchess.webp, shogun-captain.webp, shogun-general.webp, mortar.webp) and repointed DU, CA, GE, MO fairy art from borrowed placeholders | Style bible (chancellor.webp reference) |
| M21-r14 | quality-pass-3 | Third full quality pass across all 30 M21 WebP renders (7 covers, 7 thumbs, 16 dedicated studio ivory figurines including r12-r13 lancer, kheshig, shaman, duke, duchess, shogun-captain, shogun-general, mortar vs chancellor.webp at 180/42 px) and all 7 Section U records — 0 art redos needed; marathon M21 complete | Visual & programmatic audit |
| M21-r15 | synochess, khans-chess, chak, empire-chess | Added 4 dedicated studio ivory figurines (advisor.webp, steppe-scout.webp, chak-pawn.webp, cardinal.webp) and repointed AD, SC, CP, CD fairy art from borrowed placeholders | Style bible (chancellor.webp reference) |
| M21-r16 | quality-pass-4 | Fourth full quality pass across all 34 M21 WebP renders (7 covers, 7 thumbs, 20 dedicated studio ivory figurines including r15 advisor, steppe-scout, chak-pawn, cardinal vs chancellor.webp at 180/42 px) and all 7 Section U records — 0 borrowed fairy placeholders remaining, 0 art redos needed; marathon M21 complete | Visual & programmatic audit |
| M22-r01 | seirawan-chess, courier-chess, spartan-chess | Section V (1-3/6): added dedicated ivory figurines hawk.webp, archer.webp, hoplite.webp and repointed H, L, H fairy art | Style bible (chancellor.webp, falcon.webp, soldier.webp reference) |
| M22-r02 | modern-chess, manchu-chess, dragon-chess | Section V (4-6/6 — COMPLETE): added dedicated ivory figurines prime-minister.webp, banner.webp, dragon.webp and repointed M, M, D fairy art | Style bible (chancellor.webp, mann.webp reference) |
| M22-r03 | shinobi-chess | NEW variant (Section W 1/1 — COMPLETE: Shinobi+, FS [shinobiplus:crazyhouse]) + cover + thumb + 2 dedicated figurines (shinobi-ninja.webp, shinobi-monk.webp) | PyChess (shinobiplus), Fairy-Stockfish variants.ini ([shinobiplus:crazyhouse]) |
| M22-r04 | quality-pass-1 | Audited all 10 M22 WebP renders (8 dedicated studio ivory figurines vs chancellor.webp at 180/42 px, shinobi-chess cover vs shogun-chess & empire-chess covers, shinobi-chess thumb at 192/48 px & circular crop) and all Section V repoints + Section W shinobi-chess record — 0 redos needed; marathon M22 complete | Visual & programmatic audit |
