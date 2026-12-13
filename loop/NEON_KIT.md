# Your kit

| File | What it is |
|---|---|
| neon_check.py | The scope check and zipper. Run it from the folder that holds site/, loop/ and kit/. |
| build_index.py | Rebuilds site/data/ (index.json, pieces.json, v/<id>.json) from data/variants.json (neon_check.py runs it for you). |
| check.py, check_play.py, serve.py | The site's judge. neon_check.py borrows its data rules; you do not need to run it (it needs a browser). |
| base.json | The fingerprint of the pack: every file's hash and the locked fields of every variant. Never edit it. |

## Check, then zip the round
```
python3 kit/neon_check.py . --base kit/base.json                         # check only
python3 kit/neon_check.py . --base kit/base.json --delta cv_M11_r01.zip  # check, rebuild site/data/, write the round zip
```
It prints one line per problem, then `PASS: ...` or `FAIL: ...`. The zip is only written on PASS.

What it refuses (FAIL):
- any changed, added or deleted file outside site/art/ and data/variants.json (site/data/ is rebuilt from it, so never edit it);
- an image at a path loop/ART.md does not name, not a real WebP, the wrong size in pixels, or over its KB limit; a replaced existing image;
- variants.json that does not parse, breaks the site's data rules, deletes a variant, or changes a locked field (id, play, demo, setup.placement, setup.notation, setup.randomized, equipment.players, equipment.boards, equipment.pieces, fairy code or per_side, betza);
- a new variant whose play is not {"mode": "free"}, that carries a demo, or has fewer than 2 https sources;
- an art path in variants.json that points at a missing file;
- workshop words ("Neon", round ids, "coming soon", "TODO", "placeholder"...) or a claim that the site or bot enforces rules, in text you wrote or changed.

It warns (WARN) about things worth a look, for example a token without transparency. Pillow is needed to measure pixels; without it the pixel check is skipped with a warning.
