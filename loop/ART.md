# Art list for the Neon marathons

The renders the site is missing, in the order to make them. Neon keeps the Status column current: open, done (rNN), or blocked: why.
"done" means the file is in site/art/ at the exact path below, passes kit/neon_check.py, and (where a row says so) the data points at it.
Claude threads wire new kinds of art into the screens (tokens, thumbnails, shogi and orthodox renders); Neon never edits code.

## Next marathon: continue section D at batch T02
Sections A, B and C are done and live (M11). T01 thumbnails are done (M12) and shown on the tree. Work the rest of D (T02 to T11), then E (orthodox and shogi renders), then the quality pass.
- Owner decisions: keep the janggi Cho characters in the clear serif (no semi-cursive redo). Quality pass item: the Tamerlane picket reads as a rook at 42 px; redo it as a mounted scout on horseback under a NEW file name (site/art/pieces/picket-scout.webp) and point tamerlane-chess fairy T at it.
- Thumbnails are the visitor-facing priority: a full batch of 12 per round, every one distinct from its neighbours. The T01 set (chess960, duck, atomic...) is the bar: one bold carved-ivory-and-brass subject per variant.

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
| picket | tamerlane-chess, T | Tamerlane picket (tali'a): a mounted scout or a lookout on a small watchtower | dabbaba | done (r04) |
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
