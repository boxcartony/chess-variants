# SCORECARD: cv_M10_r18

**PASS**: 13/13 hard gates; soft score **99%**; checked 2026-12-07 21:16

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
| H8 | size: site under 60 MB, no file over 1 MB (engine/ 15 MB), no image over 300 KB | PASS | site 6.27 MB |
| H12 | window.CV.decide follows the contract and the three facts (prompt section 5) | PASS | ok |
| H9 | required routes load with no console errors, page errors or failed local requests | PASS | ok |
| H10 | no sideways scrolling at 360 and 390 px | PASS | ok |
| H13 | front of house shows no workshop words, leaked values or #/lab links (prompt section 2b) | PASS | ok |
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
| S14 | rule-in-motion demos toward 30 | 100% | 126 |
| S15 | variants with cover art | 100% | 132/132 |
| S9 | offline support (manifest + service worker files) | 100% | manifest yes, service worker yes |
| S16 | evolution tree view at #/tree (data-cv="tree") | 100% | found |
| S18 | play view at #/play/<id> (data-cv="play") | 100% | found |
| S10 | unknown paths show a not-found view | 100% | 105 characters of text |
| S11 | browse page works with the CDNs blocked | 100% | 132 cards |
| S17 | first-screen words within budget (show, don't tell) | 88% | home 30 (budget 25); decide 39 (budget 30); variants 51 (budget 40); variant 44/42/43 (budget 35); tree 14 (budget 15); pieces 24 (budget 40); play 20 (budget 30); notfound 18 (budget 35) |
| S5 | tap targets at least 40x40 px | 97% | 1027/1059 |
| S6 | buttons and links have an accessible name | 95% | 983/1039 |
| S7 | home ready fast (DOMContentLoaded, local) | 100% | 47 ms |
| S8 | home page weight under 600 KB | 100% | 575 KB |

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
- shots/13_play.jpg
- shots/14_lab.jpg
- shots/15_notfound.jpg

The checker cannot judge beauty, copy quality or whether the rules are right. That part is the owner's job (NOTES.md).
