# SCORECARD: cv_M01_r14

**PASS**: 12/12 hard gates; soft score **98%**; checked 2026-12-06 21:32

## Hard gates

| Gate | Check | Result | Detail |
|---|---|---|---|
| H1 | zip holds only site/** and loop/{BACKLOG,CHANGELOG,REPORT}.md | PASS | ok |
| H2 | site/index.html exists and the placeholder is gone | PASS | ok |
| H3 | site/data/variants.json parses | PASS | ok |
| H4 | every variant follows the data format (prompt section 4) | PASS | 78 variants ok |
| H5 | at least 10 variants | PASS | 78 variants |
| H6 | outside resources only from jsdelivr, cdnjs or Google Fonts | PASS | ok |
| H7 | every local file the pages reference exists, by a relative path | PASS | ok |
| H8 | size: site under 8 MB, no file over 1 MB | PASS | site 0.53 MB |
| H12 | window.CV.decide follows the contract and the three facts (prompt section 5) | PASS | ok |
| H9 | required routes load with no console errors, page errors or failed local requests | PASS | ok |
| H10 | no sideways scrolling at 360 and 390 px | PASS | ok |
| H11 | page hooks (data-cv="decider", one data-cv="variant-card" per variant, <h1> = name) | PASS | ok |

## Soft score

| Id | Measure | Score | Detail |
|---|---|---|---|
| S1 | variant count toward 100 | 78% | 78 |
| S2 | variants with 2+ sources | 100% | 78/78 |
| S3 | variants marked verified | 100% | 78/78 |
| S4 | square/points variants with a placement diagram | 100% | 72/72 |
| S9 | offline support (manifest + service worker files) | 100% | manifest yes, service worker yes |
| S10 | unknown paths show a not-found view | 100% | 226 characters of text |
| S11 | browse page works with the CDNs blocked | 100% | 78 cards |
| S5 | tap targets at least 40x40 px | 98% | 494/506 |
| S6 | buttons and links have an accessible name | 100% | 505/505 |
| S7 | home ready fast (DOMContentLoaded, local) | 100% | 126 ms |
| S8 | home page weight under 600 KB | 100% | 543 KB |

## Screenshots (390 px wide, for the owner's eye)

- shots/01_home.png
- shots/02_decide.png
- shots/03_variants.png
- shots/04_variants_scrolled.png
- shots/05_v-chess960.png
- shots/06_v-chess960_scrolled.png
- shots/07_v-omega-chess.png
- shots/08_v-omega-chess_scrolled.png
- shots/09_v-silverman-4x5.png
- shots/10_v-silverman-4x5_scrolled.png
- shots/11_notfound.png

The checker cannot judge beauty, copy quality or whether the rules are right. That part is the owner's job (NOTES.md).
