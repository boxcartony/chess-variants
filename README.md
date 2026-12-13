# Chess variants site: the Neon art loop

Claude threads build and check the site and open pull requests; `main` changes only by pull request, and merging publishes `site/` to GitHub Pages. Gemini Neon is scoped to what it does best: figurine renders, tokens, thumbnails and covers, plus rule-text editing and new free-play variants (`loop/PROMPT.md`, work list in `loop/ART.md`). It never touches code.

Your loop:

| When | What | |
|---|---|---|
| start a marathon | download the pack zip a Claude thread posts (or run `.\tools\pack.ps1`) | the pack holds the live site, the art list, screenshots and Neon's checker |
| (in Gemini) | new chat, Neon, task mode, attach the pack zip, paste the prompt | Neon works round after round and holds its zips; when you want the result type the line in `loop/STOP.md` and it posts the newest `cv_M13_rNN.zip`. Save it to Downloads |
| when it is done | `.\tools\gather.ps1`, then drag the zip it selects into the Claude project | each round zip holds everything since the pack, so the newest one is enough |
| on your phone | review the pull request's screenshots, tap merge | the site updates in a minute or two |

Also: `.\tools\status.ps1`, `.\tools\preview.ps1` (view locally). `install.ps1` and rollback are retired (they pushed to main); a revert is a pull request a thread opens for you.

Files:
- `loop/PROMPT.md`: Neon's prompt (art and content scope). `{{RUN}}` is filled in by pack.
- `loop/ART.md`: the renders to make, in order, with file names, sizes and status. Neon keeps it current.
- `loop/INTAKE.md`: how a Claude thread checks a Neon zip and turns it into a pull request.
- `loop/NEON_KIT.md`: the kit README packed for Neon. `tools/neon_check.py` (scope check, round zip, intake merge) and `tools/build_index.py` (regenerates `site/data/` from `data/variants.json`) go into the pack's `kit/`.
- `loop/BACKLOG.md`, `loop/MOONSHOTS.md`: the season 3 code plan, now worked by Claude threads.
- `loop/CHANGELOG.md`, `loop/REPORT.md`: what each round did.
- `loop/SCORECARD.md`: the checker's verdict on the last build it looked at.
- `NOTES.md`: your notes for the next marathon (packed with it).
- `tools/check.py` (+ `tools/check_play.py`): the judge. Hard gates (H1-H16) refuse a build; the soft score (S1-S22) steers. Since season 3 it also plays every "enforced" variant against a Fairy-Stockfish oracle (H14), opens 3D play (H15) and measures the play board (H16). `--intercept` serves the site without a local server (Neon uses that in its sandbox).
- `CLAUDE.md` and `docs/coordinator/`: the Claude Code project that now manages the site (brief, QC report with screenshots, history, project instructions, kickoff message, cloud environment setup script). The coordinator decides how the Neon loop below is used.
- `kit/`: the test bench for threads and CI: the vendored engines (ffish, Fairy-Stockfish, three.js), `kit/README.md` (how to use them) and `kit/oracle_check.mjs`. Not packed for Neon any more.
- `.github/workflows/pages.yml`: publishes `site/` on every push to main.
- `starter/`: first-run files; setup copies them only where nothing exists yet.
- `work/`: scratch space (not in git): packs, gathered zips.
