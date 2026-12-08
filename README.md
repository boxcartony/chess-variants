# Chess variants site: the Neon marathon loop

Gemini Neon builds the site, round after round, in one Gemini web chat. Every round is a complete build in a zip. A local checker opens each build in a phone-sized Chrome, served the way GitHub Pages serves it. The newest build that passes is committed to `main`, and GitHub Pages publishes it at `https://<you>.github.io/chess-variants/`.

Your loop (PowerShell, in this folder):

| When | Command | What it does |
|---|---|---|
| start a marathon | `.\tools\pack.ps1` | zips the current site, backlog, last scorecard, screenshots and your NOTES.md, puts the big prompt on the clipboard |
| (in Gemini) | new chat, Neon, task mode, attach the pack zip, Ctrl+V | Neon builds up to 40 rounds and posts `cv_M01_r01.zip`, `cv_M01_r02.zip`... Save them to Downloads |
| any time | `.\tools\install.ps1` | checks the zips newest first, installs the first that passes, pushes to GitHub = live in a minute or two |
| on your phone | open the site | write what you notice in NOTES.md |

Also: `.\tools\status.ps1` (what's installed or waiting), `.\tools\preview.ps1` (view locally), `.\tools\install.ps1 -Zip <path>` (install one particular round), `.\tools\install.ps1 -Rollback`. `.\tools\setup.ps1 -Remote <repo url>` is safe to run again.

Files:
- `loop/PROMPT.md`: the big prompt. Edit it to change the product, the look or the rules. `{{RUN}}` is filled in by pack.
- `loop/BACKLOG.md`: Neon's ranked idea list (Neon rewrites it every round).
- `loop/CHANGELOG.md`, `loop/REPORT.md`: what each installed round did.
- `loop/SCORECARD.md`: the checker's verdict on the last build it looked at.
- `NOTES.md`: your notes for the next marathon (archived to `loop/NOTES_DONE.md` when a build installs).
- `tools/check.py` (+ `tools/check_play.py`): the judge. Hard gates (H1-H16) refuse a build; the soft score (S1-S22) steers. Since season 3 it also plays every "enforced" variant against a Fairy-Stockfish oracle (H14), opens 3D play (H15) and measures the play board (H16). `--intercept` serves the site without a local server (Neon uses that in its sandbox).
- `CLAUDE.md` and `docs/coordinator/`: the Claude Code project that now manages the site (brief, QC report with screenshots, history, project instructions, kickoff message, cloud environment setup script). The coordinator decides how the Neon loop below is used.
- `kit/`: Neon's test bench, packed into every marathon: the vendored engines (ffish, Fairy-Stockfish, three.js), `kit/README.md` (how to use them) and `kit/oracle_check.mjs`. Pack adds a copy of the judge as `kit/tools/`.
- `.github/workflows/pages.yml`: publishes `site/` on every push to main.
- `starter/`: first-run files; setup copies them only where nothing exists yet.
- `work/`: scratch space (not in git): packs, gate runs with screenshots, old site versions.
