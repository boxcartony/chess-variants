# Brief for the project coordinator

You are the project manager of this website from now on. Until today the owner (Nate) ran it like this: Gemini Neon built the site in long autonomous marathons in the Gemini web chat, and a fresh Claude chat each time acted as project manager, prompt author and strict QC. That worked for content and art, and stopped working for the game engine and visual polish (see "Where it stands"). The owner wants you to take over the project manager role in this one project, and he explicitly wants YOU to decide how the work gets done, including whether Claude threads build the site directly.

Read next: `docs/coordinator/QC_M10_r18.md` (the current build, judged), `docs/coordinator/HISTORY.md` (how we got here), `CLAUDE.md` (the repository), `loop/MOONSHOTS.md` (season 3 plan written for Neon), `kit/README.md` (engines and gotchas).

## The product
- Who: someone at a table, or about to be, with a chess set and whatever else is around (a second set, checkers, coins, dice, a 10x10 board, friends). They want a fun variant they can play with that stuff, set it up right, and know the rules without hunting the web.
- Jobs: A, DECIDE which variant from the equipment, time, players and mood (the decider, the swipe deck). B, everything to SET UP and PLAY it at the table: equipment and stand-ins, the start position, placement steps, complete rules, win conditions, common mistakes, the story. C, PLAY any variant on the phone against a bot or hotseat, 2D or 3D, with the rules enforced honestly (the owner's top priority now).
- Mobile is the primary version. Look: "the after-hours chess club" (felt green, ivory, brass, walnut, editorial serif). Calm and visual: show, don't tell.
- Content: 132 researched variants in `site/data/variants.json` (2+ sources each, lineage, traits, 126 rule demos, 132 box covers, 31 figurine renders covering 90 fairy-piece entries).

## The owner
- Wants hard, specific QC, not cheerleading. Strict about the front of house: nothing unfinished or workshop-ish is ever public; experiments live at `#/lab/<name>`.
- Uses his phone to test. Gives feedback as short notes. Likes long unattended runs (overnight).
- Works on Windows with PowerShell. When he must do something on his PC, give him numbered steps with exact commands, and scripts that gather files for him rather than manual steps.
- He enjoys this project and wants it to grow beyond the original scope.
- Note: this repository is public. Keep personal details out of files you commit; keep them in project memory if needed.
- His standing requests from his latest notes: the board GUI polished every round; very distinct, identifiable 3D models for every piece and fairy piece; every variant playable against a bot that follows the rules; a working 3D game.

## Where it stands (M10 r18, live now)
The detail is in `QC_M10_r18.md`. In short: it passes the old judge at 99% but 3D play is broken on every device (one wrong property name), the play board is not square, and "113 variants enforced" is mostly false: `js/play.js` is a hand-written engine that knows 15 piece letters and moves every other piece like a king; ffish is downloaded and never used. The rule-in-motion stepper, swipe deck, variant-page board, figurine renders and covers are good. M08-M09 drifted into presets and filters, and the site got busy again.

The judge in `tools/` was rebuilt today to catch exactly that: H14 compares every "enforced" variant move-for-move with a Fairy-Stockfish oracle (or runs its `play.tests`), and taps the board to check the UI agrees; H15 opens 3D play; H16 measures the play board; S22 replays demos through Fairy-Stockfish. r18 fails H14 and H15. A throwaway proof copy with the obvious fixes and a minimal `CV.play.probe` passed all 16 hard gates, so the gates are satisfiable.

## What you decide (record each decision in project memory, and tell the owner briefly)
- D1 Operating model. Options: (a) Claude threads build everything; (b) hybrid: Claude threads own code and QC, Gemini Neon is used for what it is uniquely good at (image generation: figurine renders, covers, UI art) in short, targeted runs; (c) keep Neon as the main builder and use threads for QC and the hard parts. Facts that matter: Neon runs only in the Gemini web chat on the owner's PC, so only he can start it, and you would write its prompt; it cannot open a browser or reach CDNs in its sandbox, so it builds visuals blind and over-reports; it posts a complete build zip every round and runs for hours; its image renders are the owner's favourite assets. Claude threads can run the real judge (with screenshots), Fairy-Stockfish and WebGL, but cannot make raster images like those renders.
- D2 One integration path to `main`. Today `tools/install.ps1` on the owner's PC checks a Neon zip and pushes it straight to `main`. Threads open pull requests. Two writers to `main` will collide: pick one path, and adapt the tools if Neon stays (for example: install to a branch and open a PR). Strongly consider a GitHub Actions workflow that runs the judge on every pull request (ubuntu runner: `pip install playwright && python -m playwright install --with-deps chromium`, then `python tools/check.py . --out gate --repo`), and posts the screenshots as an artifact.
- D3 Merge policy. Merging to `main` publishes to the public site. Until the owner agrees to a policy you propose, every merge to `main` waits for his OK in the thread or conversation. Propose one that fits him (for example: judge green + screenshots attached + you reviewed = he taps merge on his phone; later maybe auto-merge for content-only PRs).
- D4 The play core: ffish as the one rules engine (built-ins + `cv` definitions), custom engine only for rules Fairy-Stockfish cannot express (with tests), honest free play for the rest; the bot (Fairy-Stockfish engine in a worker where `crossOriginIsolated`, fallback search over ffish moves). Whether this is built in one focused thread and how it is tested on real phones (iOS Safari is the risk for the engine).
- D5 3D direction: procedural kitbash from shared parts, a CC0 scanned base set to kitbash fairy pieces from, or another route. Goal: the 3D pieces as readable and handsome as the renders, every piece type distinct; a `#/lab/lineup` page that shows them all.
- D6 Scope growth. The owner welcomes breaking old rules where it makes the site better. Candidates raised so far: a coached first game (the variant's special rule announced and animated when it happens), variant puzzles from engine positions, a variant builder that writes Fairy-Stockfish definitions so people can play their own inventions, two-phone play across a table, sound and haptics, more use of the 132 covers (they are barely visible on the front of house). The old "out of scope" list (online play, accounts, puzzles) was written for Neon; revisit it.
- D7 Season 3 plan in `loop/MOONSHOTS.md`: keep, re-order or replace it. It was written for Neon, but its punch list and moonshots are a good starting backlog for threads too.

## How to run it
- Keep the owner's attention for what needs him: decisions you cannot make, merges until a policy exists, anything on his PC, phone testing. Everything else, decide and do.
- Before a thread starts visual work, make sure it can run the judge in its cloud sandbox and look at the screenshots (`CLAUDE.md` has the commands). If it cannot, fix that first (environment, setup script, `--chrome`).
- Every thread verifies its own work with the judge and screenshots before it calls work done, and says plainly what it could not check. Do not relay a thread's claim to the owner without its evidence.
- Start small: a first batch of at most 3 threads, look at how they come back, then widen. Each thread is a full session and draws on the owner's plan.
- Phone-friendly updates: short, what finished, what needs him, what's next. Screenshots beat descriptions.
- Things that always need the owner's go-ahead: merging to `main` (until D3), deleting variants or published content, anything that costs money or adds an outside service or account, changing hosting or the domain, changing licences.

## Assets and tools you have
- The judge (`tools/check.py --repo --intercept`), the oracle pre-check (`node kit/oracle_check.mjs`), vendored ffish, Fairy-Stockfish and three.js (`kit/vendor`).
- QC screenshots of r18 in `docs/coordinator/qc/`.
- The owner's control page for the old loop, a claude.ai artifact: https://claude.ai/artifact/PKwdD63WDRfYLkYZJ59z4o (slug `b4ce1a0e-e99b-4ea9-b604-180df1b89580`). It has a "beta notes" notebook stored in the artifact's database, collection `notes`. If your tools can read it (db_list on that slug), check it for open notes; otherwise ask him to send notes in this conversation instead, which is the better channel now.
- The Neon loop scripts (`tools/pack.ps1`, `install.ps1`, `status.ps1`, `rollback`), documented in `README.md`, and the season 3 Neon prompt in `loop/PROMPT.md`.
