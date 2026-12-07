# SCORECARD: cv_M02_r06

**PASS**: 12/12 hard gates; soft score **99%**; checked 2026-12-06 23:28

## Hard gates

| Gate | Check | Result | Detail |
|---|---|---|---|
| H1 | zip holds only site/** and loop/{BACKLOG,CHANGELOG,REPORT}.md | PASS | ok |
| H2 | site/index.html exists and the placeholder is gone | PASS | ok |
| H3 | site/data/variants.json parses | PASS | ok |
| H4 | every variant follows the data format (prompt section 4) | PASS | 108 variants ok |
| H5 | at least 10 variants | PASS | 108 variants |
| H6 | outside resources only from jsdelivr, cdnjs or Google Fonts | PASS | ok |
| H7 | every local file the pages reference exists, by a relative path | PASS | ok |
| H8 | size: site under 8 MB, no file over 1 MB | PASS | site 0.66 MB |
| H12 | window.CV.decide follows the contract and the three facts (prompt section 5) | PASS | ok |
| H9 | required routes load with no console errors, page errors or failed local requests | PASS | ok |
| H10 | no sideways scrolling at 360 and 390 px | PASS | ok |
| H11 | page hooks (data-cv="decider", one data-cv="variant-card" per variant, <h1> = name) | PASS | ok |

## Soft score

| Id | Measure | Score | Detail |
|---|---|---|---|
| S1 | variant count toward 100 | 100% | 108 |
| S2 | variants with 2+ sources | 100% | 108/108 |
| S3 | variants marked verified | 100% | 108/108 |
| S4 | square/points variants with a placement diagram | 100% | 102/102 |
| S9 | offline support (manifest + service worker files) | 100% | manifest yes, service worker yes |
| S10 | unknown paths show a not-found view | 100% | 226 characters of text |
| S11 | browse page works with the CDNs blocked | 100% | 108 cards |
| S5 | tap targets at least 40x40 px | 98% | 637/649 |
| S6 | buttons and links have an accessible name | 100% | 647/647 |
| S7 | home ready fast (DOMContentLoaded, local) | 100% | 47 ms |
| S8 | home page weight under 600 KB | 91% | 653 KB |

## Screenshots (390 px wide, for the owner's eye)

- shots/01_home.png
- shots/02_decide.png
- shots/03_variants.png
- shots/04_variants_scrolled.png
- shots/05_v-chess960.png
- shots/06_v-chess960_scrolled.png
- shots/07_v-tori-shogi.png
- shots/08_v-tori-shogi_scrolled.png
- shots/09_v-casablanca-chess.png
- shots/10_v-casablanca-chess_scrolled.png
- shots/11_notfound.png

The checker cannot judge beauty, copy quality or whether the rules are right. That part is the owner's job (NOTES.md).
