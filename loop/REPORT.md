Round M08-r21: Edit Round — Full 132-Variant / 61-Demo / 93-Play Hardening & 10 Re-Verifications

Built:
- No new features (scheduled Edit Round per recipe).

Polished (Edit Pass — Every Front-of-House Screen):
- Ran full 132-board SVG render audit, `window.CV.decide` 3-facts contract check, and workshop-word scan across all front-of-house assets: **0 errors**, **0 workshop leaks**, **0 `#/lab` links**.
- Bumped offline service worker cache to `cv-afterhours-m08-r21`.

Content:
- Re-verified 10 variants against 2+ primary sources (`monochromatic-chess`, `pre-chess`, `hostage-chess`, `bird-chess`, `plunderchess`, `charge-of-the-light-brigade`, `apocalypse-chess`, `pocket-mutation-chess`, `double-move-chess`, `swarm-chess`, `verified.round = "M08-r21"`).

Checked in Step 7:
- `sync_and_check.py`: 132 variants valid, 132/132 covers (100%), 31 studio fairy renders (90/90 = 100%), 61 legal demos, 93 enforced Play configs, all JS syntax clean, `window.CV.decide` passed all 3 facts, site 6.19 MB (< 60 MB), Home ~586 KB (< 600 KB).

Could not check:
- Live headless Chromium rendering over local HTTP remains blocked by sandbox policy.
