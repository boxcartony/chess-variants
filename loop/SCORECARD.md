# SCORECARD: cv_M06_r10

**PASS**: 12/12 hard gates; soft score **96%**; checked 2026-12-07 03:27

## Hard gates

| Gate | Check | Result | Detail |
|---|---|---|---|
| H1 | zip holds only site/** and loop/{MOONSHOTS,BACKLOG,CHANGELOG,REPORT}.md | PASS | ok |
| H2 | site/index.html exists and the placeholder is gone | PASS | ok |
| H3 | site/data/variants.json parses | PASS | ok |
| H4 | every variant follows the data format (prompt section 4) | PASS | 132 variants ok |
| H5 | at least 10 variants | PASS | 132 variants |
| H6 | outside resources only from jsdelivr, cdnjs or Google Fonts | PASS | ok |
| H7 | every local file the pages reference exists, by a relative path | PASS | ok |
| H8 | size: site under 40 MB, no file over 1 MB, no image over 300 KB | PASS | site 3.51 MB |
| H12 | window.CV.decide follows the contract and the three facts (prompt section 5) | PASS | ok |
| H9 | required routes load with no console errors, page errors or failed local requests | PASS | ok |
| H10 | no sideways scrolling at 360 and 390 px | PASS | ok |
| H11 | page hooks (data-cv="decider", one data-cv="variant-card" per variant, <h1> = name) | PASS | ok |

## Soft score

| Id | Measure | Score | Detail |
|---|---|---|---|
| S1 | variant count toward 100 | 100% | 132 |
| S2 | variants with 2+ sources | 100% | 132/132 |
| S3 | variants marked verified | 100% | 132/132 |
| S4 | square/points variants with a placement diagram | 100% | 126/126 |
| S12 | variants with researched lineage (evolution tree) | 100% | 132/132 |
| S13 | variants with traits (fingerprints) | 100% | 132/132 |
| S14 | rule-in-motion demos toward 30 | 100% | 35 |
| S15 | variants with cover art | 35% | 46/132 |
| S9 | offline support (manifest + service worker files) | 100% | manifest yes, service worker yes |
| S16 | evolution tree view at #/tree (data-cv="tree") | 100% | found |
| S10 | unknown paths show a not-found view | 100% | 231 characters of text |
| S11 | browse page works with the CDNs blocked | 100% | 132 cards |
| S5 | tap targets at least 40x40 px | 100% | 1053/1053 |
| S6 | buttons and links have an accessible name | 100% | 1049/1049 |
| S7 | home ready fast (DOMContentLoaded, local) | 100% | 50 ms |
| S8 | home page weight under 600 KB | 100% | 427 KB |

## Screenshots (390 px wide, for the owner's eye)

- shots/01_home.jpg
- shots/02_decide.jpg
- shots/03_variants.jpg
- shots/04_variants_scrolled.jpg
- shots/05_v-chess960.jpg
- shots/06_v-chess960_scrolled.jpg
- shots/07_v-benedict-chess.jpg
- shots/08_v-benedict-chess_scrolled.jpg
- shots/09_v-whale-shogi.jpg
- shots/10_v-whale-shogi_scrolled.jpg
- shots/11_tree.jpg
- shots/12_pieces.jpg
- shots/13_lab.jpg
- shots/14_notfound.jpg

The checker cannot judge beauty, copy quality or whether the rules are right. That part is the owner's job (NOTES.md).
