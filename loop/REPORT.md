Round M10-r18: Edit Round — Full-Site Calm, 2D/3D Board & 113-Variant Play Audit + 10 Re-Verifications

Built:
- No new features (scheduled Edit Round per recipe).

Polished (Edit Pass — Every Front-of-House Screen):
- Audited all 7 front-of-house screens (`#/`, `#/decide`, `#/variants`, `#/v/<id>`, `#/tree`, `#/pieces`, `#/play/<id>`) confirming all 5 owner notes are live: manual-step Rule in Motion with arrows, real Pointer/Touch Swipe drag physics with upfront card info & Play button, upgraded Walnut & Heritage Baize 2D+3D board GUI, Interactive Three.js 3D Play Engine with distinct sculpted fairy models & octagonal brass plinths, and **113/132 enforced playable-vs-bot variants**.
- Verified S17 calm budgets, S5 44px tap floors, S6 accessible names, and H13 zero workshop words or `#/lab` links.

Content:
- Re-verified 10 newly enforced play variants against 2+ primary sources (`duck-chess`, `monster-chess`, `marseillais-chess`, `progressive-chess`, `grid-chess`, `magnetic-chess`, `cheshire-cat-chess`, `los-alamos`, `maharajah-and-the-sepoys`, `falcon-hunter-chess`, `verified.round = "M10-r18"`).

Could not do / Could not check:
- Live headless Chromium WebGL rendering not available in sandbox; verified all JS syntax, 113-variant Node Play Engine stress test, schema, 126-demo replay legality, lineage IDs, `window.CV.decide` 3-facts contract, sizes, workshop-word hygiene, and zip contents via `verify_build.py`.

Checked in Step 7:
- `verify_build.py` on `cv_M10_r18.zip`: 132 variants valid, 132/132 covers, 90/90 fairy art, 126/126 square-board demos, **113 enforced play configs**, all JS syntax clean, `window.CV.decide` passed all 3 facts, H1 zip clean, site 6.27 MB (< 60 MB), Home core 574.6 KB (< 600 KB).
