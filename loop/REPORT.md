Round M17-r10: Final Quality Pass (Section N + Section P complete)

Audit of all 18 M17 renders (inspected side by side against shogi-gold.webp, shogi-dragon.webp, and sho-shogi.webp at full resolution and display sizes: 42 px / 180 px for tiles, 48 px for thumbnails, 200 px for covers):
- Section N Sho Shogi tiles (512x512, <= 90 KB):
  - site/art/pieces/shogi-drunk-elephant.webp (20.0 KB, black 酔象): exact Japanese shinjitai strokes, matches shogi-gold.webp studio lighting and boxwood grain; sho-shogi DE art repointed.
  - site/art/pieces/shogi-crown-prince.webp (19.7 KB, red 太子): exact strokes, matches shogi-dragon.webp crimson lacquer and angle; no data change.
- Section P New Fairy-Stockfish variants (8/8 added, play.mode: "free", no demo, exact Fairy-Stockfish startFens in setup.notation and verified.notes, 2 opened HTTPS sources each):
  - chigorin-chess (cover 74.8 KB, thumb 2.8 KB) — FS [chigorin]
  - manchu-chess (cover 76.1 KB, thumb 5.0 KB) — FS [manchu]
  - minixiangqi (cover 77.8 KB, thumb 4.1 KB) — FS [minixiangqi]
  - hoppel-poppel (cover 79.5 KB, thumb 2.7 KB) — FS [hoppelpoppel]
  - gorogoro-shogi (cover 76.2 KB, thumb 2.4 KB) — FS [gorogoro]
  - yari-shogi (cover 70.5 KB, thumb 3.7 KB) — FS [yarishogi]
  - new-zealand-chess (cover 83.1 KB, thumb 3.0 KB) — FS [newzealand]
  - asean-chess (cover 85.2 KB, thumb 2.5 KB) — FS [asean]

Discarded:
- None; all 18 renders passed side-by-side visual and size inspection with zero re-renders needed.

Not checked:
- None.

Checker: PASS: 0 problem(s), 1 warning(s)
