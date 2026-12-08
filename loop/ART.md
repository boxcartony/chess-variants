# Art list for the Neon marathons

The renders the site is missing, in the order to make them. Neon keeps the Status column current: open, done (rNN), or blocked: why.
"done" means the file is in site/art/ at the exact path below, passes kit/neon_check.py, and (where a row says so) the data points at it.
Claude threads wire new kinds of art into the screens (tokens, thumbnails, shogi and orthodox renders); Neon never edits code.

## Style bible (every render)
- Figurines: the studio look of the existing renders in site/art/pieces/ (open chancellor.webp, horse.webp, crane.webp, camel.webp first): one carved ivory figurine on a turned ivory base, three-quarter view from slightly above, soft key light from the upper left, shallow depth of field, deep felt-green backdrop (#123a26 to #0c2418), no table edge, no text, no second piece. The silhouette must say what the piece is at 42 px.
- Tokens: straight top-down view (no perspective, no shadow outside the piece), the piece alone on a TRANSPARENT background, centred, the character upright and engraved, lit from the upper left.
- Thumbnails: one bold subject per variant that shows what makes it different (its odd piece, its board shape, its one rule), centred inside the middle 80% (the tree may crop it to a circle), the same felt-green ground and ivory-and-brass palette as the figurines, no letters, numbers or words. Neighbours in the same family must not look alike.
- Never copy, trace or upload a picture from the web; generate every image.

## A. Xiangqi disc tokens (14 files) -> site/art/tokens/xiangqi/<side>-<piece>.webp, 256x256, transparent, at most 40 KB
Round wooden discs (pale boxwood or ivory-toned), a thin incised ring near the rim, one engraved character in the middle. The disc fills about 94% of the canvas. Red side: characters inked red. Black side: characters inked black.
| File | Character | Status |
|---|---|---|
| red-general | 帥 | open |
| red-advisor | 仕 | open |
| red-elephant | 相 | open |
| red-horse | 傌 | open |
| red-chariot | 俥 | open |
| red-cannon | 炮 | open |
| red-soldier | 兵 | open |
| black-general | 將 | open |
| black-advisor | 士 | open |
| black-elephant | 象 | open |
| black-horse | 馬 | open |
| black-chariot | 車 | open |
| black-cannon | 砲 | open |
| black-soldier | 卒 | open |
Before drawing, confirm the character pairs in 2 sources (Wikipedia "Xiangqi" piece table and one other) and write them in REPORT.md. If a source shows a common alternative (馬/車 on both sides, 包 for the black cannon), keep the pairs above.

## B. Janggi tokens (14 files) -> site/art/tokens/janggi/<side>-<piece>.webp, 256x256, transparent, at most 40 KB
Octagonal pieces, top-down. Size shows rank, as in real sets: general largest (about 94% of the canvas), chariot, elephant, horse and cannon medium (about 80%), guard and soldier smallest (about 66%), always centred. Han (red) characters in regular script, red ink; Cho (blue or green, pick one and keep it) characters in semi-cursive script.
| File | Character | Status |
|---|---|---|
| han-general | 漢 | open |
| han-guard | 士 | open |
| han-elephant | 象 | open |
| han-horse | 馬 | open |
| han-chariot | 車 | open |
| han-cannon | 包 | open |
| han-soldier | 兵 | open |
| cho-general | 楚 | open |
| cho-guard | 士 | open |
| cho-elephant | 象 | open |
| cho-horse | 馬 | open |
| cho-chariot | 車 | open |
| cho-cannon | 包 | open |
| cho-soldier | 卒 | open |
Confirm the sizes and the soldier characters (兵 for Han, 卒 for Cho) in 2 sources first and write them in REPORT.md; if the sources disagree, say so there and keep this table.

## C. Figurines for pieces that borrow another piece's render (23 files) -> site/art/pieces/<file>.webp, 512x512, at most 90 KB
Each of these pieces shows another piece's figurine today. Make its own, then set equipment.fairy[].art for that variant and code to "art/pieces/<file>.webp" in site/data/variants.json (only that field).
| File | Variant, code | Piece and what it should look like | Shows today | Status |
|---|---|---|---|---|
| xiangqi-general | xiangqi, G | Xiangqi general: a Chinese commander in lamellar armour, seated or standing, holding a command flag | bodyguard | open |
| xiangqi-advisor | xiangqi, V | Xiangqi advisor: a Chinese court official in a long robe and winged hat, hands in sleeves | ferz | open |
| xiangqi-soldier | xiangqi, S | Xiangqi soldier: a Chinese foot soldier with a spear and round helmet | soldier (a Greek hoplite) | open |
| janggi-general | janggi, G | Janggi general: a Joseon Korean general in a padded armour coat and helmet with a plume | bodyguard | open |
| janggi-guard | janggi, V | Janggi guard: a Joseon palace guard or scholar-official in a gat (wide-brimmed hat) | bodyguard | open |
| janggi-soldier | janggi, S | Janggi soldier: a Joseon foot soldier with a spear | soldier (a Greek hoplite) | open |
| lieutenant | spartan-chess, L | Spartan lieutenant: a light Greek officer with a short sword and small round shield | bodyguard | open |
| captain | spartan-chess, C | Spartan captain: a Greek officer with a spear held upright and a large round shield | bodyguard | open |
| spartan-general | spartan-chess, G | Spartan general: a Greek general in a transverse-crested helmet and cloak | bodyguard | open |
| warlord | spartan-chess, W | Spartan warlord: the grandest Greek figure, tall horsehair crest, cloak, raised sword | bodyguard | open |
| mann | courier-chess, M | Courier chess Mann (the sage): a bearded medieval German counsellor with a staff | jester | open |
| pheasant | tori-shogi, H | Tori shogi pheasant: a long-tailed pheasant standing on the base | crane | open |
| quail-left | tori-shogi, L | Tori shogi left quail: a round quail, head turned to ITS left | crane | open |
| quail-right | tori-shogi, Q | Tori shogi right quail: a round quail, head turned to ITS right (the mirror of quail-left) | crane | open |
| picket | tamerlane-chess, T | Tamerlane picket (tali'a): a mounted scout or a lookout on a small watchtower | dabbaba | open |
| wazir | tamerlane-chess, W | Tamerlane vizier (wazir): a Persian minister with a scroll, distinct from the turbaned ferz bust | ferz | open |
| humpback | whale-shogi, H | Humpback whale breaching, long pectoral fins | whale | open |
| grey-whale | whale-shogi, G | Grey whale, mottled, low and long | whale | open |
| killer-whale | whale-shogi, W | Killer whale (orca), tall dorsal fin | whale | open |
| narwhal | whale-shogi, N | Narwhal with its long spiral tusk | whale | open |
| blue-whale | whale-shogi, B | Blue whale, very long and slender, small dorsal fin | whale | open |
| withdrawer | baroque-chess, W | Baroque withdrawer: a cloaked figure stepping backwards, one arm raised | coordinator | open |
| long-leaper | baroque-chess, L | Baroque long-leaper: a frog or a leaping hare in mid-jump | hunter | open |

## D. Tree thumbnails (132 files) -> site/art/thumbs/<variant id>.webp, 192x192, at most 24 KB
Set art.thumb for that variant to "art/thumbs/<id>.webp" in variants.json (only that field). Write the subject you chose next to the batch, one or two words per variant.
| Batch | Variant ids | Status |
|---|---|---|
| T01 | chess960, duck-chess, king-of-the-hill, three-check, atomic, antichess, horde, crazyhouse, bughouse, los-alamos, capablanca-chess, blindfold-chess | open |
| T02 | racing-kings, monster-chess, knightmate, marseillais-chess, progressive-chess, cylinder-chess, dice-chess, gardner-minichess, seirawan-chess, xiangqi, shogi, shatranj | open |
| T03 | makruk, alice-chess, extinction-chess, maharajah-and-the-sepoys, berolina-chess, upside-down-chess, peasants-revolt, andernach-chess, circe-chess, pawns-game, grand-chess, mini-shogi | open |
| T04 | janggi, microchess, legan-chess, omega-chess, kriegspiel, four-player-chess, glinski-hexagonal-chess, gothic-chess, courier-chess, sittuyin, dunsanys-chess, chess-with-odds | open |
| T05 | displacement-chess, spartan-chess, wildebeest-chess, chaturanga, senterej, shatar, tori-shogi, mccooey-hexagonal-chess, tamerlane-chess, chess-with-different-armies, three-player-chess, fog-of-war-paper | open |
| T06 | transcendental-chess, checkless-chess, kamikaze-chess, baroque-chess, circular-chess, hexapawn, benedict-chess, avalanche-chess, torpedo-chess, madrasi-chess, monochromatic-chess, almost-chess | open |
| T07 | pre-chess, hostage-chess, janus-chess, embassy-chess, bird-chess, silverman-4x5, chaturaji, plunderchess, charge-of-the-light-brigade, dobutsu-shogi, kyoto-shogi, refusal-chess | open |
| T08 | pocket-knight-chess, rifle-chess, patrol-chess, no-castling-chess, knight-relay-chess, replacement-chess, grid-chess, anti-king-chess, dark-chess, demi-chess, magnetic-chess, apocalypse-chess | open |
| T09 | diana-chess, kinglet-chess, co-regal-chess, doublewide-chess, weak-chess, active-chess, cheshire-cat-chess, baby-chess, jacobs-meirovitz-chess, mallett-5x5, sort-of-almost-chess, casablanca-chess | open |
| T10 | shako-chess, silverman-4x4, tic-tac-chec, micro-shogi, falcon-hunter-chess, lhermittes-game, capablanca-random-chess, judkins-shogi, pocket-mutation-chess, absorption-chess, double-move-chess, swarm-chess | open |
| T11 | beirut-chess, chancellor-chess, modern-chess, dynamo-chess, screen-chess, reincarnation-chess, hiashatar, march-hare-chess, tweedledum-tweedledee, mad-hatter-chess, four-seasons-chess, whale-shogi | open |

## E. Renders for the 3D lineup comparison (14 files) -> site/art/pieces/<file>.webp, 512x512, at most 90 KB (no data change; a thread wires them)
| File | Piece | Status |
|---|---|---|
| king | Western king, Staunton-like but carved in the same ivory style | open |
| queen | Western queen | open |
| rook | Western rook | open |
| bishop | Western bishop | open |
| knight | Western knight | open |
| pawn | Western pawn | open |
| shogi-king | Shogi king tile 玉将, a five-sided wedge with engraved black characters | open |
| shogi-rook | Shogi rook tile 飛車 | open |
| shogi-bishop | Shogi bishop tile 角行 | open |
| shogi-knight | Shogi knight tile 桂馬 | open |
| shogi-pawn | Shogi pawn tile 歩兵 | open |
| shogi-dragon | Promoted rook 龍王, red characters | open |
| shogi-horse | Promoted bishop 龍馬, red characters | open |
| shogi-tokin | Promoted pawn と, red character | open |

## F. Text and new variants (every round, after the art)
See the prompt, section 5. Keep a line per variant you touched here:
| Round | Variant | What changed | Sources checked |
|---|---|---|---|
