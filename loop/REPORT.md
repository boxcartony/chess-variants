# Round M16-r17 Report (Final Quality Pass)

## Summary
Completed the final quality pass over all 11 M16 renders (3 Grant Acedrex figurines, 4 new variant box covers, and 4 new variant tree thumbnails) inspected side by side against reference assets (`grasshopper.webp`, `makruk.webp`) at full and display sizes (42 px for figurines, 48 px for thumbnails, 200 px for covers). All 11 renders match the studio lighting, felt-green backdrop, antique-gold/parchment parlor cover frame, and silhouette clarity requirements; no re-renders were required.

## Audit of M16 Renders
- **Figurines (`site/art/pieces/`, 512×512, <= 90 KB)**:
  - `anqa.webp` (15.0 KB), `unicorn.webp` (14.1 KB), `lion.webp` (15.5 KB): crisp ivory silhouettes on turned bases, uniform felt-green backdrop, readable at 42 px and 180 px; `grant-acedrex` fairy art repointed.
- **Covers (`site/art/covers/`, 480×640, <= 140 KB)**:
  - `jeson-mor.webp` (82.3 KB), `ouk-chaktrang.webp` (79.0 KB), `coregal-chess.webp` (77.9 KB), `sho-shogi.webp` (62.1 KB): consistent weathered parchment margin, antique-gold filigree border, warm candlelit parlor scenes, zero text artifacts.
- **Thumbnails (`site/art/thumbs/`, 192×192, <= 24 KB)**:
  - `jeson-mor.webp` (3.5 KB), `ouk-chaktrang.webp` (2.8 KB), `coregal-chess.webp` (2.7 KB), `sho-shogi.webp` (3.0 KB): single centered ivory subjects on felt green, instant readability at 48 px.

## Marathon Totals
- **Part L**: 3/3 Grant Acedrex figurines rendered & repointed (`r01`).
- **Part M**: 33/33 variants processed across 11 rounds (`r02`–`r12`), replacing generic sources with opened specific rules pages (and noting `"no specific source found"` where none existed, plus flagging rule differences on `kamikaze-chess`, `rifle-chess`, and `replacement-chess` without altering rule text).
- **Part K**: 4/4 new verified variants added (`jeson-mor`, `ouk-chaktrang`, `coregal-chess`, `sho-shogi`, `r13`–`r16`), each with cover, thumbnail, `play.mode: "free"`, no `demo`, and 2 opened HTTPS sources.

## Checker Result
`PASS: 0 problem(s), 1 warning(s)`
