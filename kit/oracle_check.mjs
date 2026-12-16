// Node-only pre-check of the play data against real Fairy-Stockfish (no browser needed).
// usage (from the folder that holds site/ and kit/):  node kit/oracle_check.mjs [data/variants.json]
// For every variant with play.engine "fairy-stockfish": the definition loads, the name exists, the default
// start position matches setup.placement square by square (colour only), and two random games run.
// It cannot test your site's own code: the checker (kit/tools/check.py) does that in a browser.
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ffDir = path.join(here, "vendor", "npm", "ffish-es6@0.7.10");
const vjson = process.argv[2] || "data/variants.json";
const mod = await import(pathToFileURL(path.join(ffDir, "ffish.js")).href);
const ff = await mod.default({ wasmBinary: fs.readFileSync(path.join(ffDir, "ffish.wasm")) });
ff.loadVariantConfig("[cvoraclenoop:chess]\n");
const builtin = new Set(ff.variants().split(" "));
const data = JSON.parse(fs.readFileSync(vjson, "utf8"));

function occFen(fen, ranks) {
  const occ = new Map();
  const rows = fen.split(" ")[0].replace(/\[.*?\]/g, "").split("/").slice(0, ranks);
  rows.forEach((row, i) => {
    let f = 0;
    for (let j = 0; j < row.length; j++) {
      const ch = row[j];
      if (/\d/.test(ch)) { let k = j; while (k < row.length && /\d/.test(row[k])) k++; f += +row.slice(j, k); j = k - 1; continue; }
      if (ch === "+" || ch === "~") continue;
      if (ch === "*") { f++; continue; }
      occ.set(`${f},${ranks - i}`, (ch === ch.toUpperCase() ? "w" : "b") + ch.toLowerCase()); f++;
    }
  });
  return occ;
}
function occPlacement(v) {
  const occ = new Map();
  for (const it of v.setup?.placement || []) {
    const m = /^([a-z])(\d{1,2})$/.exec(it.sq || "");
    if (m && (it.c === "w" || it.c === "b")) occ.set(`${m[1].charCodeAt(0) - 97},${+m[2]}`, it.c + String(it.p || ""));
  }
  return occ;
}
let ok = 0, bad = 0;
for (const v of data.variants) {
  const p = v.play || {};
  if (p.mode !== "enforced" || p.engine !== "fairy-stockfish") continue;
  const out = [];
  const name = p.engine_variant;
  if (p.config) {
    const m = /^\s*\[([A-Za-z0-9_\-]+)/m.exec(p.config);
    if (!m || m[1] !== name) out.push(`config section [${m && m[1]}] must be named ${name}`);
    if (builtin.has(name)) out.push(`${name} is a built-in name: your config would be ignored; call it cv...`);
    try { ff.loadVariantConfig(p.config); } catch (e) { out.push("config refused: " + e); }
  }
  if (!ff.variants().split(" ").includes(name)) out.push(`no Fairy-Stockfish variant named ${name}`);
  else {
    const b = new ff.Board(name);
    const ranks = v.equipment?.boards?.[0]?.ranks || 8;
    if (!v.setup?.randomized && !p.setup_phase) {
      const a = occFen(b.fen(), ranks), c = occPlacement(v);
      const letters = p.letters || {};
      let diff = 0; const wrong = [];
      for (const k of new Set([...a.keys(), ...c.keys()])) {
        const e = a.get(k), s = c.get(k);
        if (!e || !s || e[0] !== s[0]) { diff++; continue; }
        const sp = s.slice(1);
        if (/^[KQRBNP]$/.test(sp) && e.slice(1) !== String(letters[sp] || sp).replace("+", "").toLowerCase()) wrong.push(sp + "->" + e.slice(1));
      }
      if (diff || wrong.length) out.push(`default start differs from setup.placement (${diff} squares; pieces ${wrong.slice(0, 4).join(", ")}); FEN ${b.fen()}`);
    }
    for (let g = 0; g < 2; g++) {
      const bb = new ff.Board(name, b.fen(), !!p.chess960);
      for (let i = 0; i < 40 && !bb.isGameOver(); i++) {
        const ms = bb.legalMoves().split(" ").filter(Boolean);
        if (!ms.length) break;
        bb.push(ms[Math.floor(Math.random() * ms.length)]);
      }
      bb.delete();
    }
    b.delete();
  }
  if (out.length) { bad++; console.log(`FAIL ${v.id}: ${out.join("; ")}`); } else { ok++; }
}
console.log(`${ok} Fairy-Stockfish variants look sound, ${bad} need work. (Rules accuracy beyond the start position is yours to check against the sources.)`);
