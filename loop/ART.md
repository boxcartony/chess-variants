# Art list for the Neon marathons

The renders the site is missing, in the order to make them. Neon keeps the Status column current: open, done (rNN), or blocked: why.
"done" means the file is in site/art/ at the exact path below, passes kit/neon_check.py, and (where a row says so) the data points at it.
Claude threads wire new kinds of art into the screens (tokens, thumbnails, shogi and orthodox renders); Neon never edits code.

## Next marathon (M15): section J first, then K, then F
A to E, G and H are done (M11-M14). The owner's newest note: a card's description must open with exactly what makes the game different. This marathon is mostly text.
- J. Card lines (taglines) for every variant, 10 per round, in the order of the J table.
- K. New variants: at most 4, only kinds the site can already show (below).
- F. Rule-text tightening, 2 per round, as before.
- Owner decisions: keep the janggi Cho characters in serif. The T01-T11 thumbnails, the M13 shogi tiles and the M14 shogi tokens are the quality bar.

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
