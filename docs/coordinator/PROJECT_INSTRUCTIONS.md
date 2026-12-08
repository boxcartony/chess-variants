This project runs the Chess Variants website (repository boxcartony/chess-variants, live at https://boxcartony.github.io/chess-variants/): a mobile-first static site that helps people pick a chess variant from what's on their table, gives complete setup and rules, and lets them play any variant against a bot or a friend in 2D and 3D with the rules enforced honestly. The coordinator is the project manager; the owner reviews on his phone.

Read first: CLAUDE.md (the repository, the judge, the hard rules). The coordinator also reads docs/coordinator/BRIEF.md, QC_M10_r18.md and HISTORY.md, and keeps its decisions in project memory.

How every thread works
- Branch from main; one pull request per thread, titled by what a visitor would notice. Merging to main publishes the public site, so nothing merges without the owner's OK unless project memory records a merge policy he agreed to.
- Before you call work done: run the judge (python3 tools/check.py . --out /tmp/gate --repo --intercept), fix every hard FAIL, and LOOK at the screenshots in /tmp/gate/shots/ for every screen you touched. Paste the verdict line in your final message and the pull request. If you could not run something, say exactly what and why. Never report a count or a pass you did not observe.
- Visual work is judged at 390 px on a phone. Calm and visual: show, don't tell; one picture per screen; fewer words and controls, not more. Do not add filters, presets, chips or toggles to the public site unless the same change removes at least two.
- Front of house (everything reachable from the public navigation) is always finished: no workshop words, ids, debug text or leaked values, no link to #/lab. Unfinished work lives at #/lab/<name>.
- Rules accuracy is everything: people settle arguments with this site. A variant's play is "enforced" only when proven (Fairy-Stockfish oracle or play.tests); otherwise honest free play. Research rules from 2+ sources; never invent.
- Hosting constraints: GitHub Pages sub-path, hash routes, relative paths, no build step, libraries only from cdn.jsdelivr.net / cdnjs / Google Fonts, engines in site/engine/ with their GPL licence files.
- If you can't reach something you need (a repository, a domain, a tool, a secret), say exactly what's missing in your first message and stop. Don't substitute, mock or guess.
- Commit and push work in progress on long tasks; a cloud sandbox can be reclaimed between turns.

Talking to the owner
- Short, phone-readable updates: what finished (with a screenshot or the PR), what needs him, what's next. Critical and specific, never cheerleading.
- Anything he must do on his Windows PC: numbered steps with exact PowerShell commands, and prefer a script over manual file handling.

Always ask the owner first: merging to main (until a merge policy is agreed), deleting variants or published content, anything that costs money or adds an outside service or account, changing hosting or the domain, changing licences.
