Round M22-r04: Final quality pass across all M22 renders and data — marathon M22 complete

Audit performed:
- Visual audit of all 10 new M22 WebP renders side-by-side (r04_full_audit.png):
  - All 8 studio ivory figurines (hawk, archer, hoplite, prime-minister, banner, dragon, shinobi-ninja, shinobi-monk) checked at 180 px and 42 px against chancellor.webp; consistent ivory material, felt-green backdrop, upper-left key lighting, turned ivory bases, and clear 42 px silhouettes.
  - shinobi-chess cover (480x640, 72.1 KB) checked against shogun-chess and empire-chess covers; distinct moonlit sakura courtyard scene, matching ornate painterly frame, zero text.
  - shinobi-chess thumb (192x192, 3.0 KB) checked at 192 px, 48 px square, and 48 px circular crop; centered cleanly inside middle 80%, no text.
- Programmatic audit of site/data/variants.json (1,040,190 bytes minified, 178 variants):
  - All 6 Section V fairy art repoints verified (seirawan-chess H, courier-chess L, spartan-chess H, modern-chess M, manchu-chess M, dragon-chess D).
  - Section W shinobi-chess verified: 25 placement entries, exact startFen in notation and verified.notes (2 short sentences), play.mode = "free", no demo, 2 https sources, valid lineage parents, 2-letter fairy codes, all art paths present, zero workshop words.

Files made:
- None (quality pass; 0 redos needed).

Text changes:
- None.

Discarded:
- None.

Checker:
PASS: 0 problem(s), 1 warning(s)

Not checked:
- Live phone browser rendering (checked statically at 42 px, 48 px, 180 px, and 240x320 via Pillow contact sheet).
