Round M08-r08: 132/132 Box Covers Complete (100% S15!), 77 Enforced Play Variants & 53 Legal Demos

Built:
- **Moonshot #6 — 132/132 Heirloom Box Covers COMPLETE (100%!)**: generated the final 11 matte after-hours box covers converted to WebP (< 36 KB each): `chancellor-chess`, `modern-chess`, `dynamo-chess`, `screen-chess`, `reincarnation-chess`, `hiashatar`, `march-hare-chess`, `tweedledum-tweedledee`, `mad-hatter-chess`, `four-seasons-chess`, `whale-shogi`. Every single one of the 132 variants now has bespoke heirloom box art!
- **Play Mode Expansion (`data/variants.json`)**: expanded enforced Play metadata to **77 variants** (+8 this round).

Polished (Edit Pass — Wildebeest Demo Fix & Final Asset Verification):
- Fixed `wildebeest-chess` demo step 3 to move the Knight from `b1->c3` (matching actual placement) and bumped offline service worker cache to `cv-afterhours-m08-r08`.

Content:
- Added 3 legal Rule-in-Motion demos (`tori-shogi`, `whale-shogi`, `hiashatar` -> **53 demos** total).
- Re-verified 3 variants against 2+ primary sources (`whale-shogi`, `four-seasons-chess`, `hiashatar`, `verified.round = "M08-r08"`).

Checked in Step 7:
- `sync_and_check.py`: 132 variants valid, **132/132 covers (100%)**, 13 studio fairy renders, 53 legal demos, 77 enforced Play configs, all JS syntax clean, `window.CV.decide` passed all 3 facts, site ~6.0 MB (< 60 MB), Home ~582 KB (< 600 KB), zero workshop words or `#/lab` links in front of house.

Could not check:
- Live headless Chromium rendering over local HTTP remains blocked by sandbox policy.
