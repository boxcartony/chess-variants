# kit/: tools and engines for the marathon (read this before round 1)

Everything here is for testing in YOUR sandbox. Nothing in kit/ goes back in your zips (the checker ignores it if it does).

```
kit/
  README.md                 this file
  oracle_check.mjs          node pre-check of your play data against real Fairy-Stockfish (no browser needed)
  tools/check.py            THE judge, the same script that decides whether a build installs
  tools/check_play.py       its play checks (H14-H16)
  tools/serve.py            used by check.py
  vendor/npm/ffish-es6@0.7.10/                 Fairy-Stockfish rules library (ES module + wasm, GPL-3.0)
  vendor/npm/fairy-stockfish-nnue.wasm@1.1.12/ Fairy-Stockfish engine (UCI, threads, GPL-3.0)
  vendor/npm/three@0.160.0/build/              three.min.js (what the site loads today) and three.module.min.js
```

## 1. Run the judge yourself, every round

Your sandbox blocks local HTTP, so the judge can serve the site by request interception instead:

```
pip install playwright && python -m playwright install chromium     # once, if missing
python kit/tools/check.py . --out /tmp/gate --intercept               # from the folder holding site/ and loop/
```

It prints PASS/FAIL, writes /tmp/gate/SCORECARD.md and phone screenshots in /tmp/gate/shots/. LOOK at every screenshot: they are what the owner sees. Pinned CDN files (three@0.160.0, ffish-es6@0.7.10, fairy-stockfish-nnue.wasm@1.1.12) are served from kit/vendor, so it works offline. If Playwright or Chromium cannot run at all, say so once in REPORT.md, run `python kit/tools/check.py . --out /tmp/gate --no-browser` for the data gates, and `node kit/oracle_check.mjs` for the play data.

## 2. ffish (the rules) in node

```js
import fs from "fs";
const dir = "kit/vendor/npm/ffish-es6@0.7.10/";
const mod = await import("./" + dir + "ffish.js");                 // a "module type" warning is harmless
const ff = await mod.default({ wasmBinary: fs.readFileSync(dir + "ffish.wasm") });
ff.loadVariantConfig("[cvmonochromatic:chess]\n...");              // your own definitions, variants.ini format
const b = new ff.Board("xiangqi");                                 // or new ff.Board(name, fen, isChess960)
b.legalMoves();       // "a1a2 a1a3 ... h3e3 ..." space-separated UCI moves (drops P@e4, shogi promotion +)
b.push("h3e3"); b.fen(); b.isGameOver(); b.result(); b.delete();  // always delete boards
```

Gotchas found while testing:
- `ff.variants()` is empty until the first `loadVariantConfig` call; load your configs (or a no-op `[cvnoop:chess]`) first.
- A definition whose name already exists is IGNORED with only a console line ("Variant 'courier' already exists"). Name yours `cv<something>`; the checker refuses anything else.
- `micro` is Micro SHOGI, not Microchess. `chaturanga`, `shatranj`, `makruk` and friends use their own letters (makruk: m = Met, s = Khon); map them with `play.letters` (e.g. `{"Q": "m", "B": "s"}`) or the start-position check fails. Fairy-Stockfish's `shatranj` puts the kings on d1/d8: if your research says e1/e8, write a cv definition with your startFen.

## 3. ffish in the site (browser)

Copy `ffish.js` and `ffish.wasm` into `site/engine/ffish/`, then from any script under `site/js/`:

```js
const base = new URL("../engine/ffish/", import.meta.url).href;   // in a classic script use document.baseURI + "engine/ffish/"
const ff = await (await import(base + "ffish.js")).default({ locateFile: (f) => base + f });
```

Load it when a game starts (the play view), never on page load.

## 4. Fairy-Stockfish the engine (the bot)

`fairy-stockfish-nnue.wasm@1.1.12`: copy stockfish.js, stockfish.worker.js, stockfish.wasm and Copying.txt into `site/engine/fairy-stockfish/`. It is the full UCI engine compiled with threads: it needs `crossOriginIsolated === true` (the site's service worker adds COOP/COEP; isolation starts after the first reload). Typical use: `const sf = await Stockfish(); sf.addMessageListener(line => ...); sf.postMessage("uci"); sf.postMessage("setoption name UCI_Variant value xiangqi"); sf.postMessage("position fen ... moves ..."); sf.postMessage("go movetime 800")` and read `bestmove`. For your own definitions, write the ini text into the engine's virtual file system and point the engine at it: `sf.FS.writeFile("/variants.ini", text); sf.postMessage("setoption name VariantPath value /variants.ini")` (the package's own uci.js uses `FS.writeFile` the same way for network files). If that fails, keep those variants on the ffish-based fallback bot. This package was not run in the kit author's sandbox: test it in yours and report what works. Without isolation, fall back to your own search over ffish moves.

## 5. Fairy-Stockfish built-ins that share a start position with catalog variants

Same start position is NOT the same rules: check each against your sources before you claim it.

| Catalog id | Built-in to try |
|---|---|
| chess960 | chess with the chess960 flag (play.chess960: true; generate the start) |
| atomic, king-of-the-hill, three-check, antichess, horde, crazyhouse, racing-kings, knightmate, extinction-chess, berolina-chess, co-regal-chess, duck-chess, legan-chess, torpedo-chess, no-castling-chess, kinglet-chess | atomic, kingofthehill, 3check, antichess, horde, crazyhouse, racingkings, knightmate, extinction, berolina, coregal, duck, legan, torpedo, nocastle, kinglet |
| seirawan-chess, pocket-knight-chess, almost-chess, sort-of-almost-chess | seirawan, pocketknight, almost, sortofalmost |
| capablanca-chess, gothic-chess, embassy-chess, janus-chess, capablanca-random-chess, grand-chess, shako-chess, chancellor-chess, modern-chess, courier-chess | capablanca, gothic, embassy, janus, caparandom, grand, shako, chancellor, modern, courier |
| los-alamos, gardner-minichess | losalamos, gardner |
| xiangqi, janggi, shogi, mini-shogi, tori-shogi, kyoto-shogi, judkins-shogi, dobutsu-shogi | xiangqi, janggi, shogi, minishogi, torishogi, kyotoshogi, judkins, dobutsu |
| shatranj, chaturanga, makruk, sittuyin, shatar | shatranj, chaturanga, makruk, sittuyin (has a setup phase: play.setup_phase: true), shatar |
| pre-chess | placement (setup phase) |

Everything else needs your own `cv` definition (many rule changes are one or two lines in variants.ini: `castling = false`, `checking = false`, `mustCapture = true`, `extinctionValue`, `flagPiece`...; see the variants.ini in the Fairy-Stockfish repository for the full list) or the custom engine with tests, or honest free play.
