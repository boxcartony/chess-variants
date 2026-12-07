Round M07-r08: Finish the Art Batch 1 (+10 Box Covers -> 71/132), Play Copy Moves & Regional Re-Verification

Built:
- **Moonshot #6 — Finish the Art (Batch 1: 10 Heirloom Box Covers)**:
  - Generated 10 new after-hours matte editorial box covers and converted all 10 to WebP (< 45 KB each): `checkless-chess`, `kamikaze-chess`, `baroque-chess`, `circular-chess`, `hexapawn`, `benedict-chess`, `avalanche-chess`, `torpedo-chess`, `madrasi-chess`, `monochromatic-chess`. Total box art now **71/132 (54%)**.
- **Play Move Log Copy (`js/play.js`, Backlog #122)**: added 1-tap `Copy moves` button inside the Play Move List bottom sheet.

Polished (Edit Pass):
- **Browse Shelf View & Play Move List**: verified all 71 bespoke cover WebP paths resolve cleanly under relative `art/covers/<id>.webp` paths and stay under 55 KB; bumped `sw.js` to `cv-afterhours-m07-r08`.

Content:
- Re-verified 3 ancient/regional classics against 2+ primary sources (`makruk`, `shatranj`, `chaturanga`, `verified.round = "M07-r08"`), synced `data/index.json`.

Checked in Step 7:
- `node --check work/site/js/play.js` passed; all 71 cover WebPs and 9 studio piece WebPs verified present and <= 55 KB; total site 4.19 MB (< 60 MB).

Could not check:
- Headless Chromium remains blocked from local HTTP/file navigation by sandbox browser policy.
