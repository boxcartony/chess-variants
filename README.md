# Chess variants site: the Neon marathon loop

Gemini Neon builds the site, round after round, in one Gemini web chat. Every round is a complete build in a zip. A local checker opens each build in a phone-sized Chrome. The newest build that passes goes onto a free Netlify preview, and you ship it to the live site when you like it.

Your loop (PowerShell, in this folder):

| When | Command | What it does |
|---|---|---|
| start a marathon | `.\tools\pack.ps1` | zips the current site, backlog, last scorecard, screenshots and your NOTES.md, puts the big prompt on the clipboard |
| (in Gemini) | new chat, Neon, task mode, attach the pack zip, Ctrl+V | Neon builds up to 12 rounds and posts `cv_M01_r01.zip`, `cv_M01_r02.zip`... Save them to Downloads |
| any time | `.\tools\install.ps1` | checks the zips newest first, installs the first that passes, pushes to the `preview` branch (free branch deploy) |
| on your phone | open `https://preview--<site>.netlify.app` | write what you notice in NOTES.md |
| when you like it | `.\tools\ship.ps1` | puts preview live on `https://<site>.netlify.app` (one production deploy, 15 credits) |

Also: `.\tools\status.ps1` (what's installed or waiting), `.\tools\preview.ps1` (view locally), `.\tools\install.ps1 -Zip <path>` (install one particular round), `.\tools\install.ps1 -Rollback`.

Files:
- `loop/PROMPT.md`: the big prompt. Edit it to change the product, the look or the rules. `{{RUN}}` is filled in by pack.
- `loop/BACKLOG.md`: Neon's ranked idea list (Neon rewrites it every round).
- `loop/CHANGELOG.md`, `loop/REPORT.md`: what each installed round did.
- `loop/SCORECARD.md`: the checker's verdict on the last build it looked at.
- `NOTES.md`: your notes for the next marathon (archived to `loop/NOTES_DONE.md` when a build installs).
- `tools/check.py`: the judge. Hard gates (H1-H12) refuse a build; the soft score (S1-S11) steers.
- `work/`: scratch space (not in git): packs, gate runs with screenshots, old site versions.
