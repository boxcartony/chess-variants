# History (to Dec 7 2026)

## Operating model until now
- Gemini Neon (Gemini web chat, task mode) built the site in overnight "marathons": one chat, many rounds, a complete build zip after every round, never stopping to ask.
- A fresh Claude chat each time acted as project manager: wrote `loop/PROMPT.md` and `loop/MOONSHOTS.md`, built and tightened the judge (`tools/check.py`), did QC on the owner's phone screenshots and notes, shipped kit updates as zips the owner unzipped over the project, and kept a control page (a claude.ai artifact with checklists and a beta-notes notebook).
- The owner's PC runs the plumbing: `tools/pack.ps1` (re-checks the current site, zips site + loop files + scorecard + screenshots + notes + kit into a pack, puts the prompt on the clipboard), `tools/install.ps1` (checks Neon's zips in Downloads newest first, installs the first that passes every hard gate, commits and pushes `main`, so GitHub Pages publishes it), `status.ps1`, `install.ps1 -Rollback`.

## Timeline
1. M01-M02: base site, 132 researched variants (2+ sources each), the decider (`window.CV.decide`), offline support.
2. Hosting moved from Netlify to GitHub Pages: hash routes, relative paths; the judge serves the site under a sub-path to catch mistakes.
3. Season 1 (M03-M06): evolution tree, glance cards and morphing swipe, fairy piece atlas (image renders plus three.js models), animated setup and diff vs chess, rule-in-motion demos, fingerprints (traits), illustrated tabletop decider, box art, 3D board. Camera setup overlay stayed in the lab.
4. The owner's season 1 verdict: "way too word focused", "WAY too busy", swipe too hidden; loved the figurine renders, disliked the 3D models; wanted the tree to filter with animation and show setups; asked for play vs a bot and hotseat in 2D and 3D.
5. Season 2 (M07-M10, 77 rounds): calm pass with first-screen word budgets, swipe deck as the home screen, tree v2, play mode, sculpted 3D pieces, 132/132 covers, 31 figurine renders, 126 demos. M08-M09 drifted into presets and filters. Before M10 r10 the owner asked for: manual rule demos with arrows, real swipe, more info on cards, a polished board every round, every variant playable against a rules-following bot, three.js assets every round with distinct models for every piece, and a working 3D game. M10 r10-r18 answered those, with the results in `QC_M10_r18.md`.
6. Dec 7 2026: the second Claude chat judged r18, rebuilt the judge (H14-H16, S19-S22, `--intercept`, `--repo`, system Chrome fallback), vendored the engines into `kit/`, wrote season 3 (`loop/PROMPT.md`, `loop/MOONSHOTS.md`). The owner then decided to move project management into a Claude Code project with a coordinator, and to let the coordinator decide the operating model.

## Lessons
- A judge the builder cannot run is not enough: the builder must see what it built. Neon could not, and over-reported.
- Every hard rule that could be checked mechanically held (relative paths, workshop words, routes). Everything judged by eye or by claims slipped (3D, rules, board polish).
- The owner notices visual quality and busyness first; words and controls accumulate unless something removes them.
- Rules accuracy matters: people settle arguments with this site.
