#!/usr/bin/env node
/* Measures how varied the #/decide questionnaire's picks are: answers it at random many times and counts
   the distinct top picks. Usage: node tools/quiz_variety.js [runs] [--file site/js/match.js] [--seed 1] */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const args = process.argv.slice(2);
const runs = Number(args.find((a) => /^\d+$/.test(a)) || 5000);
const fileArg = args.indexOf("--file");
const matchFile = fileArg >= 0 ? args[fileArg + 1] : path.join(__dirname, "..", "site", "js", "match.js");
const seedArg = args.indexOf("--seed");
let seed = seedArg >= 0 ? Number(args[seedArg + 1]) : 1;
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

const root = path.join(__dirname, "..");
const sandbox = { Math: Object.create(Math), console };
sandbox.Math.random = rnd;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, "site", "js", "decider.js"), "utf8"), sandbox);
vm.runInContext(fs.readFileSync(matchFile, "utf8"), sandbox);
const variants = JSON.parse(fs.readFileSync(path.join(root, "site", "data", "index.json"), "utf8")).variants;
sandbox.CV.setVariants(variants);
const M = sandbox.CVMatch;
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
function isShogi(v) {
  if (/shogi/i.test(v.id || "")) return true;
  const parents = ((v.lineage && v.lineage.parents) || []).map((p) => (typeof p === "string" ? p : (p && p.name) || "").toLowerCase());
  const b0 = v.equipment && v.equipment.boards && v.equipment.boards[0];
  const is88 = !!(b0 && b0.shape === "square" && b0.files === 8 && b0.ranks === 8);
  return parents.some((p) => p.includes("shogi")) && !is88;
}
const ctx = { getVariants: () => variants, decide: (inv) => sandbox.CV.decide(inv), isShogi, getHideShogi: () => false };

function randomState(how) {
  const s = { how, answers: {}, asked: M._drawVibes([]) };
  if (how === "screen") s.players = rnd() < 0.6 ? "bot" : "two";
  else {
    s.players = rnd() < 0.85 ? "two" : "group";
    s.gear = ["set"].concat(["set2", "coins", "dice", "shogi", "xiangqi"].filter(() => rnd() < 0.25));
  }
  s.asked.forEach((qid) => { const q = M.VIBES.find((x) => x.id === qid); s.answers[qid] = Math.floor(rnd() * q.opts.length); });
  return s;
}
const byOpt = new Map();   // "qid:option" -> Map(top id -> count): does one answer all but name the game?
function report(label, how) {
  const top = new Map(), top3 = new Set();
  let n = 0;
  for (let i = 0; i < runs; i++) {
    const h = how || (rnd() < 0.6 ? "screen" : "board");
    const st = randomState(h);
    const rows = M.rank(st, ctx);
    if (!rows.length) continue;
    n++;
    if (!how) st.asked.forEach((qid) => {
      const k = qid + ":" + st.answers[qid];
      if (!byOpt.has(k)) byOpt.set(k, new Map());
      const m = byOpt.get(k); m.set(rows[0].v.id, (m.get(rows[0].v.id) || 0) + 1);
    });
    top.set(rows[0].v.id, (top.get(rows[0].v.id) || 0) + 1);
    rows.slice(0, 3).forEach((r) => top3.add(r.v.id));
  }
  const counts = [...top.entries()].sort((a, b) => b[1] - a[1]);
  let H = 0, P2 = 0;
  counts.forEach(([, c]) => { const p = c / n; H -= p * Math.log(p); P2 += p * p; });
  const top5share = counts.slice(0, 5).reduce((s, [, c]) => s + c, 0) / n;
  console.log(`${label}: ${n} runs | distinct #1 picks ${counts.length} | effective picks ${Math.exp(H).toFixed(1)} | ` +
    `same #1 for two people ${(P2 * 100).toFixed(1)}% | five most common = ${(top5share * 100).toFixed(0)}% | distinct in top 3 ${top3.size}`);
  console.log("   most common: " + counts.slice(0, 8).map(([id, c]) => `${id} ${(c / n * 100).toFixed(1)}%`).join(", "));
  return { distinct: counts.length, effective: Math.exp(H), ids: new Set(top.keys()) };
}
console.log(`${M.VIBES.length} questions in the pool, ${variants.length} variants`);
const all = report("all", null);
const never = variants.filter((v) => !all.ids.has(v.id)).map((v) => v.id);
console.log(`never a #1 pick (${never.length}): ${never.join(", ")}`);
const tele = [...byOpt.entries()].map(([k, m]) => {
  const tot = [...m.values()].reduce((a, b) => a + b, 0);
  const [id, c] = [...m.entries()].sort((a, b) => b[1] - a[1])[0];
  const [qid, o] = k.split(":");
  return { label: `${qid} / ${M.VIBES.find((q) => q.id === qid).opts[o].l}`, id, share: c / tot, tot };
}).sort((a, b) => b.share - a.share);
console.log(`answers that steer hardest to one game (share of #1 picks when that answer is given):`);
tele.slice(0, 8).forEach((t) => console.log(`   ${(t.share * 100).toFixed(0)}% ${t.id}  <- ${t.label}`));
console.log(`answers where one game takes over a fifth of #1 picks: ${tele.filter((t) => t.share > 0.2).length} of ${tele.length}`);
report("screen", "screen");
report("table", "board");
