/**
* Chess Variants Tonight — Main Application Router & Views (Round M01-r02)
* Pure static JS, relative paths only, hash routing (#/, #/decide, #/variants, #/v/<id>, #/shortlist).
*/
(function () {
"use strict";
const STORAGE_KEY = "cv_inventory_v1";
const SHORTLIST_KEY = "cv_shortlist_v1";
const THEME_KEY = "cv_theme_v1";
const RECENT_KEY = "cv_recent_v1";
const DEFAULT_INVENTORY = {
boards: [{ shape: "square", files: 8, ranks: 8, count: 1 }],
sets: 1,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 0,
dice: 0,
clock: false,
players: 2,
prefs: { mood: "any", maxMinutes: 0, experience: "any" }
};
const PRESETS = [
{
id: "std-1",
label: "1 standard set",
inv: {
boards: [{ shape: "square", files: 8, ranks: 8, count: 1 }],
sets: 1,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 0,
dice: 0,
clock: false,
players: 2
}
},
{
id: "std-coins",
label: "1 set + coins",
inv: {
boards: [{ shape: "square", files: 8, ranks: 8, count: 1 }],
sets: 1,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 30,
dice: 0,
clock: false,
players: 2
}
},
{
id: "kids-easy",
label: "Kids & 7-year-old",
inv: {
boards: [{ shape: "square", files: 8, ranks: 8, count: 1 }],
sets: 1,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 5,
dice: 0,
clock: false,
players: 2
}
},
{
id: "dice-chaos",
label: "Dice & chaos",
inv: {
boards: [{ shape: "square", files: 8, ranks: 8, count: 1 }],
sets: 1,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 5,
dice: 2,
clock: false,
players: 2
}
},
{
id: "three-players",
label: "3 players + 1 board",
inv: {
boards: [{ shape: "square", files: 8, ranks: 8, count: 1 }],
sets: 1,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 15,
dice: 0,
clock: false,
players: 3
}
},
{
id: "two-boards",
label: "2 sets + 2 boards",
inv: {
boards: [{ shape: "square", files: 8, ranks: 8, count: 2 }],
sets: 2,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 0,
dice: 0,
clock: false,
players: 4
}
},
{
id: "shogi-9x9",
label: "9×9 Shogi set",
inv: {
boards: [{ shape: "square", files: 9, ranks: 9, count: 1 }],
sets: 1,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 20,
dice: 0,
clock: false,
players: 2
}
},
{
id: "std-dice",
label: "1 set + 2 dice",
inv: {
boards: [{ shape: "square", files: 8, ranks: 8, count: 1 }],
sets: 1,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 0,
dice: 2,
clock: false,
players: 2
}
},
{
id: "checkers-10",
label: "10×10 board + set",
inv: {
boards: [{ shape: "square", files: 10, ranks: 10, count: 1 }],
sets: 1,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 12,
dice: 0,
clock: false,
players: 2
}
},
{
id: "four-player",
label: "2 sets, 4 players",
inv: {
boards: [{ shape: "square", files: 8, ranks: 8, count: 2 }],
sets: 2,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 0,
dice: 0,
clock: false,
players: 4
}
},
{
id: "no-board",
label: "No board",
inv: {
boards: [],
sets: 0,
spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 },
tokens: 0,
dice: 0,
clock: false,
players: 2
}
}
];
const BOARD_OPTIONS = [
{ key: "sq-8x8-1", label: "1× 8×8 board", shape: "square", files: 8, ranks: 8, count: 1 },
{ key: "sq-8x8-2", label: "2× 8×8 boards", shape: "square", files: 8, ranks: 8, count: 2 },
{ key: "sq-10x10-1", label: "10×10 board", shape: "square", files: 10, ranks: 10, count: 1 },
{ key: "sq-10x8-1", label: "10×8 board", shape: "square", files: 10, ranks: 8, count: 1 },
{ key: "sq-9x9-1", label: "9×9 board", shape: "square", files: 9, ranks: 9, count: 1 },
{ key: "sq-7x7-1", label: "7×7 board", shape: "square", files: 7, ranks: 7, count: 1 },
{ key: "sq-6x6-1", label: "6×6 board", shape: "square", files: 6, ranks: 6, count: 1 },
{ key: "sq-5x5-1", label: "5×5 board", shape: "square", files: 5, ranks: 5, count: 1 },
{ key: "sq-4x5-1", label: "4×5 board", shape: "square", files: 4, ranks: 5, count: 1 },
{ key: "pt-9x10-1", label: "9×10 points", shape: "points", files: 9, ranks: 10, count: 1 },
{ key: "sq-11x10-1", label: "11×10 board", shape: "square", files: 11, ranks: 10, count: 1 },
{ key: "sq-12x8-1", label: "12×8 board", shape: "square", files: 12, ranks: 8, count: 1 },
{ key: "cr-14x14-1", label: "14×14 cross", shape: "cross", files: 14, ranks: 14, count: 1 },
{ key: "hx-11x11-1", label: "91-hex board", shape: "hex", files: 11, ranks: 11, count: 1 },
{ key: "ci-16x4-1", label: "Circular (4×16)", shape: "circular", files: 16, ranks: 4, count: 1 }
];
const MOOD_OPTIONS = [
{ key: "any", label: "Any mood" },
{ key: "chaos", label: "Chaotic & fun" },
{ key: "strategy", label: "Deep strategy" },
{ key: "quick", label: "Quick (≤20 min)" },
{ key: "casual", label: "Beginner / Kids" },
{ key: "asymmetric", label: "Asymmetric" }
];
let variants = [];
let variantsById = new Map();
let inventory = loadInventory();
let shortlist = loadShortlist();
let lastPickedId = null;
let dataLoaded = false;
let dataError = null;
function esc(str) {
return String(str == null ? "" : str)
.replace(/&/g, "&amp;")
.replace(/</g, "&lt;")
.replace(/>/g, "&gt;")
.replace(/"/g, "&quot;");
}
function clone(obj) {
return JSON.parse(JSON.stringify(obj));
}
function loadInventory() {
try {
const raw = window.localStorage.getItem(STORAGE_KEY);
if (raw) {
const norm = window.CV.normalizeInventory(JSON.parse(raw));
norm.prefs = norm.prefs || { mood: "any", maxMinutes: 0, experience: "any" };
return norm;
}
} catch (_) {
}
return clone(DEFAULT_INVENTORY);
}
function saveInventory() {
try {
window.localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory));
} catch (_) {
}
}
function loadRecent() {
try {
const arr = JSON.parse(window.localStorage.getItem(RECENT_KEY) || "[]");
if (Array.isArray(arr)) return arr.filter((x) => typeof x === "string").slice(0, 3);
} catch (_) {}
return [];
}
function recordRecent(id) {
try {
const next = [id].concat(loadRecent().filter((x) => x !== id)).slice(0, 3);
window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
} catch (_) {}
}
function loadShortlist() {
try {
const raw = window.localStorage.getItem(SHORTLIST_KEY);
if (raw) {
const arr = JSON.parse(raw);
if (Array.isArray(arr)) return new Set(arr.filter((x) => typeof x === "string"));
}
} catch (_) {
}
return new Set();
}
function saveShortlist() {
try {
window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(Array.from(shortlist)));
} catch (_) {
}
updateShortlistBadge();
}
function updateShortlistBadge() {
const badge = document.getElementById("shortlist-badge");
if (!badge) return;
const count = shortlist.size;
badge.textContent = String(count);
badge.hidden = count === 0;
}
function toggleShortlist(id) {
if (shortlist.has(id)) shortlist.delete(id);
else shortlist.add(id);
saveShortlist();
}
function starSVG(filled) {
return `<svg viewBox="0 0 24 24" width="20" height="20" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>`;
}
function hasBoardOption(opt) {
return inventory.boards.some(
(b) => b.shape === opt.shape && b.files === opt.files && b.ranks === opt.ranks && b.count === opt.count
);
}
function toggleBoardOption(opt) {
const idx = inventory.boards.findIndex(
(b) => b.shape === opt.shape && b.files === opt.files && b.ranks === opt.ranks
);
if (idx >= 0 && inventory.boards[idx].count === opt.count) {
inventory.boards.splice(idx, 1);
} else if (idx >= 0) {
inventory.boards[idx].count = opt.count;
} else {
inventory.boards.push({ shape: opt.shape, files: opt.files, ranks: opt.ranks, count: opt.count });
}
saveInventory();
}
function editDistance(a, b) {
if (a === b) return 0;
const al = a.length, bl = b.length;
if (Math.abs(al - bl) > 2) return 3;
const dp = new Array(bl + 1);
for (let j = 0; j <= bl; j++) dp[j] = j;
for (let i = 1; i <= al; i++) {
let prev = dp[0];
dp[0] = i;
for (let j = 1; j <= bl; j++) {
const tmp = dp[j];
const cost = a[i - 1] === b[j - 1] ? 0 : 1;
dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
prev = tmp;
}
}
return dp[bl];
}
function fuzzyMatches(haystack, query) {
if (!query) return true;
if (haystack.includes(query)) return true;
const qTokens = query.split(/\s+/).filter(Boolean);
const hTokens = haystack.split(/[^a-z0-9]+/).filter(Boolean);
return qTokens.every((qt) => {
if (haystack.includes(qt)) return true;
const maxDist = qt.length >= 5 ? 2 : qt.length >= 3 ? 1 : 0;
if (maxDist === 0) return false;
return hTokens.some((ht) => editDistance(qt, ht) <= maxDist);
});
}
function encodeShareState(routePath) {
const base = (window.location.href || "").split("#")[0];
const params = new URLSearchParams();
if (routePath === "/decide") {
try {
const json = JSON.stringify({
b: inventory.boards,
s: inventory.sets,
sp: inventory.spare,
t: inventory.tokens,
d: inventory.dice,
c: inventory.clock ? 1 : 0,
p: inventory.players
});
params.set("inv", btoa(unescape(encodeURIComponent(json))));
} catch (_) {}
}
if (shortlist.size > 0) {
params.set("sl", Array.from(shortlist).join(","));
}
const qs = params.toString();
return `${base}#${routePath}${qs ? "?" + qs : ""}`;
}
function applyHashQueryParams() {
const raw = (window.location.hash || "").replace(/^#/, "");
const qIdx = raw.indexOf("?");
if (qIdx < 0) return;
try {
const params = new URLSearchParams(raw.slice(qIdx + 1));
const invParam = params.get("inv");
if (invParam) {
const parsed = JSON.parse(decodeURIComponent(escape(atob(invParam))));
inventory = window.CV.normalizeInventory({
boards: parsed.b,
sets: parsed.s,
spare: parsed.sp,
tokens: parsed.t,
dice: parsed.d,
clock: Boolean(parsed.c),
players: parsed.p
});
inventory.prefs = inventory.prefs || { mood: "any", maxMinutes: 0, experience: "any" };
saveInventory();
}
const slParam = params.get("sl");
if (slParam) {
const ids = slParam.split(",").map((x) => x.trim()).filter(Boolean);
if (ids.length) {
shortlist = new Set(ids);
saveShortlist();
}
}
} catch (_) {
}
}
function copyShareLink(routePath, btnEl) {
const url = encodeShareState(routePath);
const orig = btnEl.textContent;
function done() {
btnEl.textContent = "Link copied!";
setTimeout(() => { btnEl.textContent = orig; }, 1800);
}
if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(url).then(done).catch(() => {
if (typeof window.prompt === "function") window.prompt("Copy this link:", url);
});
} else if (typeof window.prompt === "function") {
window.prompt("Copy this link:", url);
}
}
const STD_PIECE_INFO = {
K: { name: "King", moves: "Moves 1 square in any direction (orthogonal or diagonal). Must be protected from checkmate in most variants." },
Q: { name: "Queen", moves: "Slides any unobstructed distance along ranks, files, or diagonals." },
R: { name: "Rook", moves: "Slides any unobstructed distance horizontally or vertically." },
B: { name: "Bishop", moves: "Slides any unobstructed distance diagonally, always staying on the same square color." },
N: { name: "Knight", moves: "Leaps in an L-shape (2 squares in one axis, 1 in the other), jumping over intervening pieces." },
P: { name: "Pawn", moves: "Advances 1 square forward (2 from start in standard chess) and captures 1 square diagonally forward." }
};
function getPieceInfo(variant, code) {
const fairyRule = (variant.rules && variant.rules.pieces || []).find((p) => p.code === code);
const fairyEq = (variant.equipment && variant.equipment.fairy || []).find((f) => f.code === code);
if (fairyRule) {
return {
name: fairyRule.name,
moves: fairyRule.moves,
sub: fairyEq && fairyEq.substitutes && fairyEq.substitutes.length ? fairyEq.substitutes.join(", ") : ""
};
}
const std = STD_PIECE_INFO[code];
if (std) return { name: std.name, moves: std.moves, sub: "" };
return { name: `Piece (${code})`, moves: "See the rules section below for movement details.", sub: "" };
}
function gearCategoriesFor(v) {
const eq = v.equipment || {};
const cats = [];
const boards = eq.boards || [];
const isStd8x8 = boards.length === 1 && boards[0].shape === "square" && boards[0].files === 8 && boards[0].ranks === 8 && (boards[0].count || 1) === 1;
const isBoardless = boards.length === 0;
const hasTokens = eq.tokens && eq.tokens.count > 0;
const hasDice = (eq.dice || 0) > 0;
const multiSetOrBoard = (eq.standard_sets || 0) >= 2 || boards.some((b) => (b.count || 1) >= 2);
if ((isStd8x8 || isBoardless) && !hasTokens && !hasDice && !multiSetOrBoard && !eq.clock) {
cats.push("zero-extra");
}
if (hasTokens) cats.push("tokens");
if (hasDice) cats.push("dice");
if (multiSetOrBoard) cats.push("multi");
if (!isStd8x8 && !isBoardless) cats.push("odd-board");
return cats.join(" ");
}
function renderDiceKeyHTML(v) {
if (!v.equipment || !(v.equipment.dice > 0)) return "";
const map = [
[1, "P", "Pawn"], [2, "N", "Knight"], [3, "B", "Bishop"],
[4, "R", "Rook"], [5, "Q", "Queen"], [6, "K", "King"]
];
return `
<section class="seat-card" aria-label="Dice to piece quick key">
<span class="eyebrow" style="margin:0;">Pocket Reference · Dice Piece Key</span>
<div class="dice-key-grid">
${map
.map(
([num, code, lbl]) => `
<div class="dice-key-cell">
<span class="dice-pip">${num}</span>
${window.CVBoard.renderPieceSVG(code, "w", 24)}
<span>${lbl}</span>
</div>`
)
.join("")}
</div>
</section>`;
}
function renderSeatCardHTML(v) {
const eq = v.equipment || {};
const isMultiPlayer = eq.players && eq.players.max > 2;
const isAsym = v.family === "asymmetric";
const isMultiMove = v.family === "multi-move";
if (!isMultiPlayer && !isAsym && !isMultiMove) return "";
const pText = eq.players.min === eq.players.max ? `${eq.players.min} players` : `${eq.players.min}–${eq.players.max} players`;
const firstStep = (v.setup && v.setup.steps && v.setup.steps[v.setup.steps.length - 1]) || "";
const turnHint = (v.rules && v.rules.changes && v.rules.changes[0]) || "";
return `
<section class="seat-card" aria-label="Seat, colour and turn order">
<span class="eyebrow" style="margin:0;">Table Quick-Ref · Seat &amp; Turn Order</span>
<div class="seat-grid">
<div class="seat-box"><strong>Headcount</strong>${esc(pText)}</div>
<div class="seat-box"><strong>Format</strong>${esc(formatFamily(v.family))}</div>
</div>
<p style="margin:8px 0 4px;font-size:0.9rem;color:var(--ink-ivory);"><strong>Turn / Army Note:</strong> ${esc(turnHint)}</p>
${firstStep ? `<p style="margin:0;font-size:0.86rem;color:var(--ink-soft);">${esc(firstStep)}</p>` : ""}
</section>`;
}
function renderRegionalAdapterHTML(v) {
if (v.family !== "regional") return "";
const eq = v.equipment || {};
const b0 = (eq.boards && eq.boards[0]) || null;
const is8x8 = b0 && b0.shape === "square" && b0.files === 8 && b0.ranks === 8;
let headline = "Needs its own directional set or flat tiles";
if (eq.standard_sets >= 1 && is8x8) {
headline = "Plays directly with 1 standard Western 8×8 chess set!";
} else if (b0 && b0.shape === "points") {
headline = "Western pieces fit (16/side) — needs a 9×10 points board or masked Go board";
} else if (eq.alt_boards && eq.alt_boards.length > 0) {
headline = `Adaptable on a ${eq.alt_boards[0].files}×${eq.alt_boards[0].ranks} board with flat labeled tokens`;
}
return `
<div class="adapter-banner">
<strong>Western-Set Compatibility</strong>
<p style="margin:0 0 4px;color:var(--ink-ivory);font-weight:600;font-size:0.95rem;">${esc(headline)}</p>
${eq.notes ? `<p style="margin:0;font-size:0.86rem;color:var(--ink-soft);">${esc(eq.notes)}</p>` : ""}

${(v.rules && v.rules.pieces && v.rules.pieces.length) ? `
<details class="spare-drawer" style="margin-top:10px;">
  <summary>Regional Piece Key (${v.rules.pieces.length} pieces — thrift-shop cheat-sheet) <span>▾</span></summary>
  <ul class="rule-list" style="padding:0 14px 12px 30px;margin:0;font-size:0.88rem;">
    ${v.rules.pieces.map((p) => {
      const f = (v.equipment.fairy || []).find((x) => x.code === p.code || x.name === p.name);
      const sub = f && f.substitutes && f.substitutes.length ? ` · Stand-in: ${f.substitutes[0]}` : "";
      return `<li><strong>${esc(p.name)} (${esc(p.code)}):</strong> ${esc(p.moves)}${esc(sub)}</li>`;
    }).join("")}
  </ul>
</details>` : ""}
</div>`;
}

function renderLineageStripHTML(v) {
  const lin = v.lineage || {};
  const parents = lin.parents || [];
  const parentLinks = parents.map((p) => {
    if (typeof p === "string") {
      const pv = variants.find((x) => x.id === p);
      if (pv) return `<a href="#/v/${esc(pv.id)}" class="glossary-pill">↑ ${esc(pv.name)}</a>`;
    } else if (p && p.name) {
      return `<span class="meta-pill">↑ ${esc(p.name)}${p.year ? " (" + p.year + ")" : ""}</span>`;
    }
    return "";
  }).filter(Boolean);
  const myParentKeys = new Set(parents.map((p) => (typeof p === "string" ? p : p && p.name)).filter(Boolean));
  const siblings = myParentKeys.size
    ? variants.filter((other) => other.id !== v.id && other.lineage && (other.lineage.parents || []).some((op) => myParentKeys.has(typeof op === "string" ? op : op && op.name))).slice(0, 4)
    : [];
  const children = variants.filter((other) => other.id !== v.id && other.lineage && (other.lineage.parents || []).includes(v.id)).slice(0, 4);
  return `
    <section class="club-card" aria-label="Variant lineage">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <div>
          <span class="eyebrow">Family Tree</span>
          <h2 style="margin-bottom:0;">Roots &amp; Relatives</h2>
        </div>
        <a href="#/tree?focus=${esc(v.id)}" class="chip" style="border-color:var(--brass);color:var(--brass-hi);">Open in Evolution Tree →</a>
      </div>
      ${lin.note ? `<p style="font-size:0.9rem;margin-bottom:10px;">${esc(lin.note)}</p>` : ""}
      ${parentLinks.length ? `<div class="glossary-links" style="margin-bottom:8px;"><span style="font-size:0.8rem;color:var(--ink-muted);align-self:center;margin-right:4px;">Descended from:</span>${parentLinks.join("")}</div>` : ""}
      ${children.length ? `<div class="glossary-links" style="margin-bottom:8px;"><span style="font-size:0.8rem;color:var(--ink-muted);align-self:center;margin-right:4px;">Inspired:</span>${children.map((c) => `<a href="#/v/${esc(c.id)}" class="glossary-pill">↓ ${esc(c.name)}</a>`).join("")}</div>` : ""}
      ${siblings.length ? `<div class="glossary-links"><span style="font-size:0.8rem;color:var(--ink-muted);align-self:center;margin-right:4px;">Siblings:</span>${siblings.map((s) => `<a href="#/v/${esc(s.id)}" class="glossary-pill">${esc(s.name)}</a>`).join("")}</div>` : ""}
    </section>
  `;
}

function renderRelatedVariantsHTML(v) {
const b0 = (v.equipment && v.equipment.boards && v.equipment.boards[0]) || null;
const scored = variants
.filter((other) => other.id !== v.id)
.map((other) => {
let pts = 0;
if (other.family === v.family) pts += 3;
const ob0 = (other.equipment && other.equipment.boards && other.equipment.boards[0]) || null;
if (b0 && ob0 && b0.shape === ob0.shape && b0.files === ob0.files && b0.ranks === ob0.ranks) pts += 2;
if (other.equipment.players.min === v.equipment.players.min && v.equipment.players.min > 2) pts += 3;
return { other, pts };
})
.sort((a, b) => b.pts - a.pts || a.other.name.localeCompare(b.other.name))
.slice(0, 3);
if (!scored.length) return "";
return `
<section class="club-card">
<span class="eyebrow">Try Next</span>
<h2>Related variants</h2>
<div class="related-grid">
${scored
.map(
({ other }) => `
<a href="#/v/${esc(other.id)}" class="related-link">
<strong>${esc(other.name)}</strong>
<span>${esc(other.tagline)}</span>
</a>`
)
.join("")}
</div>
</section>`;
}
function formatFamily(fam) {
return String(fam || "variant").replace(/-/g, " ");
}
function formatDifficulty(d) {
if (!d) return "";
return `Learn ${d.learn}/5 · Depth ${d.depth}/5`;
}
function getRoute() {
const raw = (window.location.hash || "").replace(/^#/, "");
if (!raw || raw === "/") return { view: "home" };
if (raw === "/decide" || raw.startsWith("/decide?")) return { view: "decide" };
if (raw === "/variants" || raw.startsWith("/variants?")) return { view: "variants" };
if (raw === "/shortlist" || raw.startsWith("/shortlist?")) return { view: "shortlist" };
if (raw === "/pieces" || raw.startsWith("/pieces?")) return { view: "pieces" };
if (raw === "/tree" || raw.startsWith("/tree?") || raw === "/timeline" || raw.startsWith("/timeline?")) return { view: "tree" };
if (raw === "/lab" || raw === "/lab/") return { view: "lab" };
const lm = /^\/lab\/([a-z0-9-]+)\/?$/i.exec(raw);
if (lm) return { view: "lab-exp", name: lm[1].toLowerCase() };
if (raw === "/print" || raw.startsWith("/print?")) return { view: "print" };
if (raw === "/play" || raw === "/play/") return { view: "play", id: null };
const pm = /^\/play\/([a-z0-9-]+)\/?$/i.exec(raw);
if (pm) return { view: "play", id: pm[1].toLowerCase() };
const m = /^\/v\/([a-z0-9-]+)\/?$/i.exec(raw);
if (m) return { view: "variant", id: m[1].toLowerCase() };
return { view: "notfound", raw };
}
function updateNavActive(view) {
document.querySelectorAll(".nav-item").forEach((el) => {
const target = el.getAttribute("data-nav");
const active = target === view || ((view === "variant" || view === "pieces" || view === "lab" || view === "lab-exp" || view === "print") && target === "variants") || (view === "lab-exp" && target === "tree");
if (active) el.setAttribute("aria-current", "page");
else el.removeAttribute("aria-current");
});
}
function pickRandomFrom(list) {
if (!list.length) return null;
const pool = list.length > 1 ? list.filter((x) => x.id !== lastPickedId) : list;
const chosen = pool[Math.floor(Math.random() * pool.length)];
lastPickedId = chosen.id;
return chosen;
}

const STD_CHESS_MAP = {
  a1:"Rw",b1:"Nw",c1:"Bw",d1:"Qw",e1:"Kw",f1:"Bw",g1:"Nw",h1:"Rw",
  a2:"Pw",b2:"Pw",c2:"Pw",d2:"Pw",e2:"Pw",f2:"Pw",g2:"Pw",h2:"Pw",
  a7:"Pb",b7:"Pb",c7:"Pb",d7:"Pb",e7:"Pb",f7:"Pb",g7:"Pb",h7:"Pb",
  a8:"Rb",b8:"Nb",c8:"Bb",d8:"Qb",e8:"Kb",f8:"Bb",g8:"Nb",h8:"Rb"
};

function fingerprintMetrics(v) {
  const tr = v.traits || { chaos: 3, luck: 1, interaction: 4 };
  const diff = v.difficulty || { learn: 2, depth: 3 };
  const mins = v.minutes || { min: 15, max: 45 };
  const b0 = v.equipment && v.equipment.boards && v.equipment.boards[0];
  const speed = mins.max <= 15 ? 5 : mins.max <= 30 ? 4 : mins.max <= 45 ? 3 : mins.max <= 75 ? 2 : 1;
  const cells = b0 ? ((b0.files || 8) * (b0.ranks || 8)) : 36;
  const players = (v.equipment && v.equipment.players && v.equipment.players.max) || 2;
  const scale = Math.min(5, Math.max(1, Math.round((cells / 25) + (players > 2 ? 1.5 : 0))));
  return [
    { key: "Chaos", val: Math.min(5, Math.max(1, tr.chaos || 3)) },
    { key: "Luck", val: Math.min(5, Math.max(1, tr.luck || 1)) },
    { key: "Depth", val: Math.min(5, Math.max(1, diff.depth || 3)) },
    { key: "Ease", val: Math.min(5, Math.max(1, 6 - (diff.learn || 2))) },
    { key: "Speed", val: speed },
    { key: "Scale", val: scale },
  ];
}
function renderFingerprintSVG(v, size, labeled) {
  const S = size || 40;
  const cx = S / 2, cy = S / 2;
  const maxR = labeled ? S * 0.31 : S * 0.42;
  const ms = fingerprintMetrics(v);
  const pts = ms.map((m, i) => {
    const a = (Math.PI * 2 * i) / ms.length - Math.PI / 2;
    const r = (m.val / 5) * maxR;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  });
  let rings = "";
  [0.4, 0.7, 1].forEach((f) => {
    rings += `<circle cx="${cx}" cy="${cy}" r="${(maxR * f).toFixed(1)}" fill="none" stroke="rgba(207,166,81,0.22)" stroke-width="0.7"/>`;
  });
  let axes = "";
  let labels = "";
  ms.forEach((m, i) => {
    const a = (Math.PI * 2 * i) / ms.length - Math.PI / 2;
    const ax = cx + maxR * Math.cos(a), ay = cy + maxR * Math.sin(a);
    axes += `<line x1="${cx}" y1="${cy}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="rgba(207,166,81,0.2)" stroke-width="0.7"/>`;
    if (labeled) {
      const lx = cx + (maxR + 13) * Math.cos(a), ly = cy + (maxR + 13) * Math.sin(a) + 3;
      labels += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" class="fp-lbl">${m.key}</text>`;
    }
  });
  return `<svg class="fp-svg${labeled ? " fp-svg--lg" : ""}" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" role="img" aria-label="Variant fingerprint: ${ms.map((m) => m.key + " " + m.val + "/5").join(", ")}">
    ${rings}${axes}
    <polygon points="${pts.join(" ")}" fill="rgba(207,166,81,0.34)" stroke="#e5c372" stroke-width="${labeled ? "1.8" : "1.3"}" stroke-linejoin="round"/>
    ${labels}
  </svg>`;
}
function simulateDemoAt(v, stepIndex) {
  const dm = v.demo;
  const start = (dm && dm.start) || (v.setup && v.setup.placement) || [];
  const board = new Map();
  start.forEach((it) => board.set(it.sq, { sq: it.sq, p: it.p, c: it.c }));
  const highlights = [];
  if (dm && stepIndex >= 0) {
    const lim = Math.min(stepIndex, dm.steps.length - 1);
    for (let i = 0; i <= lim; i++) {
      const st = dm.steps[i];
      const isCur = i === lim;
      if (st.from) {
        const pc = board.get(st.from);
        board.delete(st.from);
        if (pc) board.set(st.to, { sq: st.to, p: pc.p, c: pc.c });
        if (isCur) { highlights.push(st.from, st.to); }
      } else if (st.to) {
        board.set(st.to, { sq: st.to, p: st.p || "P", c: st.c || "w" });
        if (isCur) { highlights.push(st.to); }
      }
      (st.effects || []).forEach((fx) => {
        if (fx.type === "remove") board.delete(fx.sq);
        else if (fx.type === "add") board.set(fx.sq, { sq: fx.sq, p: fx.p, c: fx.c });
        if (isCur && fx.sq) highlights.push(fx.sq);
      });
    }
  }
  return { placement: Array.from(board.values()), highlights };
}

function renderMiniBoardThumb(v) {
  const b0 = v && v.equipment && v.equipment.boards && v.equipment.boards[0];
  const W = 68, H = 68;
  if (!b0) {
    return `<svg class="vcard-thumb" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
      <rect x="4" y="4" width="60" height="60" rx="10" fill="#17281e" stroke="#cfa651" stroke-width="1.3" stroke-dasharray="4 3"/>
      <circle cx="34" cy="29" r="10" fill="none" stroke="#e5c372" stroke-width="1.6"/>
      <path d="M22 47c4-6 20-6 24 0" fill="none" stroke="#e5c372" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }
  if (b0.shape === "hex") {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      pts.push(`${(34 + 28 * Math.cos(a)).toFixed(1)},${(34 + 28 * Math.sin(a)).toFixed(1)}`);
    }
    return `<svg class="vcard-thumb" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
      <polygon points="${pts.join(" ")}" fill="#1b3024" stroke="#e5c372" stroke-width="1.6"/>
      <polygon points="34,14 51,24 51,44 34,54 17,44 17,24" fill="rgba(229,195,114,0.16)" stroke="rgba(229,195,114,0.5)" stroke-width="1"/>
      <circle cx="34" cy="20" r="3.2" fill="#111512" stroke="#e5c372" stroke-width="0.8"/>
      <circle cx="34" cy="48" r="3.2" fill="#f3ede0" stroke="#e5c372" stroke-width="0.8"/>
    </svg>`;
  }
  if (b0.shape === "circular") {
    return `<svg class="vcard-thumb" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
      <circle cx="34" cy="34" r="28" fill="#1b3024" stroke="#e5c372" stroke-width="1.5"/>
      <circle cx="34" cy="34" r="20" fill="none" stroke="rgba(229,195,114,0.45)" stroke-width="1"/>
      <circle cx="34" cy="34" r="11" fill="#0d120e" stroke="#e5c372" stroke-width="1.2"/>
      <circle cx="15" cy="34" r="3" fill="#f3ede0"/><circle cx="53" cy="34" r="3" fill="#111512" stroke="#e5c372" stroke-width="0.8"/>
    </svg>`;
  }
  if (b0.shape === "cross") {
    return `<svg class="vcard-thumb" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
      <path d="M22 5 h24 v17 h17 v24 h-17 v17 h-24 v-17 h-17 v-24 h17 z" fill="#1b3024" stroke="#e5c372" stroke-width="1.4"/>
      <circle cx="34" cy="12" r="2.6" fill="#e07a70"/><circle cx="34" cy="56" r="2.6" fill="#f3ede0"/>
      <circle cx="12" cy="34" r="2.6" fill="#6cb2eb"/><circle cx="56" cy="34" r="2.6" fill="#68c78a"/>
    </svg>`;
  }
  // Square or Points board: real proportions!
  const files = Math.max(3, b0.files || 8);
  const ranks = Math.max(3, b0.ranks || 8);
  const isStdSize = files === 8 && ranks === 8 && b0.shape === "square";
  // Scale relative to 10x10 max so 5x5 looks noticeably compact and 10x10 fills the frame
  const scaleFactor = Math.min(1, Math.max(0.66, Math.max(files, ranks) / 10));
  const maxBox = 58 * scaleFactor;
  const ratio = files / ranks;
  let bw = maxBox, bh = maxBox;
  if (ratio > 1) bh = maxBox / ratio;
  else bw = maxBox * ratio;
  const bx = (W - bw) / 2;
  const by = (H - bh) / 2;
  const cw = bw / files;
  const ch = bh / ranks;
  const pl = (v.setup && v.setup.placement) || [];
  const plMap = {};
  pl.forEach((it) => { plMap[it.sq] = it.p + it.c; });

  let out = `<svg class="vcard-thumb" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">`;
  out += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="#1b2c21" stroke="${isStdSize ? "rgba(207,166,81,0.5)" : "#e5c372"}" stroke-width="${isStdSize ? "1" : "1.5"}"/>`;
  // Checkerboard shading (light squares) + diff highlights for missing standard squares
  for (let r = 1; r <= ranks; r++) {
    for (let f = 0; f < files; f++) {
      const x = bx + f * cw;
      const y = by + (ranks - r) * ch;
      const sq = String.fromCharCode(97 + f) + r;
      const isLight = (f + r) % 2 === 1;
      const stdHere = STD_CHESS_MAP[sq];
      const curHere = plMap[sq];
      const isDiff = !isStdSize ? (f >= 8 || r > 8) : (stdHere && !curHere);
      if (isDiff) {
        out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" fill="rgba(229,195,114,0.28)"/>`;
      } else if (isLight && b0.shape === "square") {
        out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" fill="rgba(243,237,224,0.11)"/>`;
      }
    }
  }
  if (b0.shape === "points") {
    const ry = by + bh / 2;
    out += `<line x1="${bx.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(bx + bw).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="#e5c372" stroke-width="1" stroke-dasharray="2 2"/>`;
  }
  // Pieces — highlight non-standard or fairy pieces in brass accent!
  for (let i = 0; i < pl.length; i++) {
    const it = pl[i];
    const m = /^([a-z])(\d+)$/.exec(it.sq || "");
    if (!m) continue;
    const f = m[1].charCodeAt(0) - 97;
    const r = parseInt(m[2], 10);
    if (f < 0 || f >= files || r < 1 || r > ranks) continue;
    const px = bx + (f + 0.5) * cw;
    const py = by + (ranks - r + 0.5) * ch;
    const isFairy = !/^[KQRBNP]$/.test(it.p);
    const differs = isFairy || !isStdSize || STD_CHESS_MAP[it.sq] !== (it.p + it.c);
    const rad = Math.max(1.4, Math.min(cw, ch) * 0.36);
    if (differs) {
      out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(rad + 1.1).toFixed(1)}" fill="rgba(229,195,114,0.42)"/>`;
    }
    const fill = isFairy ? "#e5c372" : (it.c === "w" ? "#f3ede0" : "#111512");
    const stroke = it.c === "b" && !isFairy ? "rgba(243,237,224,0.55)" : "none";
    out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${rad.toFixed(1)}" fill="${fill}"${stroke !== "none" ? ` stroke="${stroke}" stroke-width="0.6"` : ""}/>`;
  }
  if (v.setup && v.setup.randomized) {
    out += `<rect x="${(bx + bw - 16).toFixed(1)}" y="${(by + 1).toFixed(1)}" width="15" height="11" rx="3" fill="#cfa651"/><text x="${(bx + bw - 8.5).toFixed(1)}" y="${(by + 9).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="700" fill="#0b0d0a">?</text>`;
  }
  out += `</svg>`;
  return out;
}

function shortBoardLabel(v) {
const b = v.equipment && v.equipment.boards && v.equipment.boards[0];
if (!b) return "No board";
return (b.count > 1 ? b.count + "×" : "") + b.files + "×" + b.ranks;
}
function renderStandInIcons(v, res) {
  const icons = [];
  const eq = v.equipment || {};
  const needsTxt = (res.needs || []).join(" ").toLowerCase();
  if ((eq.fairy && eq.fairy.length) || /spare|flipped|upside|fairy|piece/.test(needsTxt)) {
    icons.push('<span class="sub-icon-pill" title="Flipped or spare piece stand-in"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 21h8M9 17h6l-1-6 2-4H8l2 4-1 6Z"/><path d="M12 3v3"/></svg></span>');
  }
  if ((eq.tokens && eq.tokens.count > 0) || /coin|token|marker|duck/.test(needsTxt)) {
    icons.push('<span class="sub-icon-pill" title="Coins or tokens stand-in"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></svg></span>');
  }
  if (/board|mask|cover|grid/.test(needsTxt)) {
    icons.push('<span class="sub-icon-pill" title="Masked or alternate board"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg></span>');
  }
  if (!icons.length) {
    icons.push('<span class="sub-icon-pill" title="Playable with stand-ins"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L3 10l6-1 3-6Z"/></svg></span>');
  }
  return '<div class="sub-icon-strip" aria-label="Stand-ins">' + icons.join("") + '</div>';
}

function renderResultCard(v, res, includeDataAttr) {
const attr = includeDataAttr ? ' data-cv="variant-card"' : "";
const starred = shortlist.has(v.id);
const dotClass = res.status === "ready" ? "ready-dot--ready" : res.status === "substitute" ? "ready-dot--substitute" : "ready-dot--missing";
const pMin = v.equipment.players.min, pMax = v.equipment.players.max;
const pTxt = pMin === pMax ? pMin + "P" : pMin + "–" + pMax + "P";
return `
<div class="vcard-wrap" data-wrap-id="${esc(v.id)}" data-family="${esc(v.family)}" data-status="${esc(res.status)}" data-players="${pMax >= 3 ? "3p" : "2p"}" data-learn="${v.difficulty.learn}" data-maxmin="${v.minutes.max}" data-letter="${esc((v.name || "A").charAt(0).toUpperCase())}" data-year="${v.year != null ? v.year : 2026}" data-has-art="${v.art && v.art.cover ? "1" : "0"}" data-name="${esc((v.name || "").toLowerCase())}" data-gear="${esc(gearCategoriesFor(v))}" data-search="${esc(
(v.name + " " + (v.aka || []).join(" ") + " " + v.tagline + " " + v.family + " " + (v.best_for || []).join(" ")).toLowerCase()
)}">
<a href="#/v/${esc(v.id)}" class="variant-card"${attr} aria-label="${esc(v.name)}">
<div class="shelf-box-art" aria-hidden="true">
  <span class="shelf-spine"></span>
  ${v.art && v.art.cover
    ? `<img src="${esc(v.art.cover)}" alt="" loading="lazy" width="225" height="300" class="shelf-cover-img">`
    : `<div class="shelf-svg-cover">${renderMiniBoardThumb(v)}${renderFingerprintSVG(v, 54, false)}</div>`
  }
  <div class="shelf-label">
    <strong>${esc(v.name)}</strong>
  </div>
</div>
<div class="vcard-visual-row" style="margin-bottom:0;align-items:center;">
${renderMiniBoardThumb(v)}
<div class="vcard-visual-body">
<div class="vcard-calm-head">
<span class="ready-dot ${dotClass}" aria-hidden="true"></span>
<span class="vcard-title">${esc(v.name)}</span>
</div>
<div class="vcard-calm-meta">
<span>${pTxt}</span>
<span>${esc(shortBoardLabel(v))}</span>
<span>${v.minutes.min}–${v.minutes.max}m</span>
</div>
${!includeDataAttr && res.status === "substitute" ? renderStandInIcons(v, res) : (!includeDataAttr && res.needs && res.needs.length ? `<div class="vcard-needs" style="margin-top:6px;padding:4px 8px;font-size:0.8rem;">${esc(res.needs[0])}</div>` : "")}
</div>
${renderFingerprintSVG(v, 38, false)}
</div>
</a>
<button type="button" class="shelf-peek-btn" data-peek="${esc(v.id)}" aria-label="Preview ${esc(v.name)} box cover">Peek</button>
${!includeDataAttr && res.status === "substitute" ? `<button type="button" class="sub-plan-btn" data-sub-plan="${esc(v.id)}" aria-label="Show stand-in recipe for ${esc(v.name)}">Stand-ins</button>` : ""}
<button type="button" class="star-btn" data-star="${esc(v.id)}" aria-pressed="${starred ? "true" : "false"}" aria-label="${
starred ? "Remove " + esc(v.name) + " from shortlist" : "Add " + esc(v.name) + " to shortlist"
}">
${starSVG(starred)}
</button>
</div>`;
}

function openStandInPopup(id) {
  const v = variants.find((x) => x.id === id);
  if (!v) return;
  const prev = document.getElementById("cv-sub-popup");
  if (prev) prev.remove();
  const res = window.CV.decide(inventory).find((r) => r.id === id) || { needs: [] };
  const fairies = (v.equipment && v.equipment.fairy) || [];
  const altBoards = (v.equipment && v.equipment.alt_boards) || [];
  const overlay = document.createElement("div");
  overlay.id = "cv-sub-popup";
  overlay.className = "shelf-peek-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", v.name + " stand-in recipe");
  overlay.innerHTML = `
    <div class="shelf-peek-sheet">
      <div class="shelf-peek-head">
        <div>
          <span class="eyebrow">Table Stand-In Recipe</span>
          <h2>${esc(v.name)}</h2>
        </div>
        <button type="button" class="tree-sheet-close" id="sub-close" aria-label="Close stand-in recipe">&times;</button>
      </div>
      ${res.needs && res.needs.length ? `<div class="vcard-needs" style="margin:0 0 12px;">${res.needs.map((n) => esc(n)).join(" · ")}</div>` : ""}
      ${fairies.length ? `<ul class="rule-list" style="margin-bottom:12px;">${fairies.map((f) => `<li><strong>${esc(f.name)} (${f.per_side}/side):</strong> ${esc((f.substitutes || []).join(" or "))}</li>`).join("")}</ul>` : ""}
      ${altBoards.length ? `<p style="font-size:0.88rem;margin-bottom:12px;"><strong>Board tip:</strong> ${esc(altBoards[0].how)}</p>` : ""}
      <div class="shelf-peek-actions">
        <a href="#/v/${esc(v.id)}" class="btn btn-primary btn-block" id="sub-open">Open Full Setup &amp; Rules →</a>
      </div>
    </div>
  `;
  const closeSub = () => overlay.remove();
  overlay.addEventListener("click", (ev) => { if (ev.target === overlay) closeSub(); });
  overlay.querySelector("#sub-close").addEventListener("click", closeSub);
  overlay.querySelector("#sub-open").addEventListener("click", closeSub);
  document.body.appendChild(overlay);
}

function openShelfPeek(id) {
  const v = variants.find((x) => x.id === id);
  if (!v) return;
  const prev = document.getElementById("cv-shelf-peek");
  if (prev) prev.remove();
  const res = window.CV.decide(inventory).find((r) => r.id === id) || { status: "ready", reasons: [] };
  const badgeClass = res.status === "ready" ? "tier-badge--ready" : res.status === "substitute" ? "tier-badge--substitute" : "tier-badge--missing";
  const badgeText = res.status === "ready" ? "Ready on your table" : res.status === "substitute" ? "Playable with stand-ins" : "Needs extra gear";
  const overlay = document.createElement("div");
  overlay.id = "cv-shelf-peek";
  overlay.className = "shelf-peek-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", v.name + " quick preview");
  const coverHTML = v.art && v.art.cover
    ? `<img src="${esc(v.art.cover)}" alt="" class="shelf-peek-cover">`
    : `<div class="shelf-peek-cover">${renderMiniBoardThumb(v)}${renderFingerprintSVG(v, 44, false)}</div>`;
  const starred = shortlist.has(v.id);
  overlay.innerHTML = `
    <div class="shelf-peek-sheet">
      <div class="shelf-peek-head">
        <div>
          <span class="eyebrow">${esc(formatFamily(v.family))}${v.year ? " · " + v.year : ""}</span>
          <h2>${esc(v.name)}</h2>
        </div>
        <button type="button" class="tree-sheet-close" id="peek-close" aria-label="Close preview">&times;</button>
      </div>
      <div class="shelf-peek-body">
        ${coverHTML}
        <div class="shelf-peek-meta">
          <span class="tier-badge ${badgeClass}" style="margin-bottom:8px;">${badgeText}</span>
          <p style="font-size:0.92rem;margin:6px 0 8px;">${esc(v.tagline)}</p>
          <p style="font-size:0.82rem;color:var(--ink-muted);margin:0;">${v.minutes.min}–${v.minutes.max} min · ${formatDifficulty(v.difficulty)}</p>
        </div>
      </div>
      <div class="shelf-peek-actions">
        <button type="button" class="btn btn-secondary" id="peek-star" aria-pressed="${starred ? "true" : "false"}" style="flex-shrink:0;">${starred ? "★ Starred" : "☆ Shortlist"}</button>
        <a href="#/v/${esc(v.id)}" class="btn btn-primary" id="peek-open" style="flex:1;">Setup &amp; Rules →</a>
      </div>
    </div>
  `;
  function closePeek() { overlay.remove(); }
  overlay.addEventListener("click", (ev) => { if (ev.target === overlay) closePeek(); });
  overlay.querySelector("#peek-close").addEventListener("click", closePeek);
  overlay.querySelector("#peek-open").addEventListener("click", closePeek);
  const pStar = overlay.querySelector("#peek-star");
  pStar.addEventListener("click", () => {
    toggleShortlist(v.id);
    const on = shortlist.has(v.id);
    pStar.setAttribute("aria-pressed", on ? "true" : "false");
    pStar.textContent = on ? "★ Starred" : "☆ Shortlist";
    document.querySelectorAll(`[data-star="${CSS.escape(v.id)}"]`).forEach((b) => {
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.innerHTML = starSVG(on);
    });
  });
  document.body.appendChild(overlay);
}

function bindStarButtons(root, onToggle) {
  root.querySelectorAll("[data-sub-plan]").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      openStandInPopup(btn.getAttribute("data-sub-plan"));
    });
  });
  root.querySelectorAll("[data-peek]").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      openShelfPeek(btn.getAttribute("data-peek"));
    });
  });
root.querySelectorAll("[data-star]").forEach((btn) => {
btn.addEventListener("click", (ev) => {
ev.preventDefault();
ev.stopPropagation();
const id = btn.getAttribute("data-star");
toggleShortlist(id);
const starred = shortlist.has(id);
btn.setAttribute("aria-pressed", starred ? "true" : "false");
const v = variantsById.get(id);
const name = v ? v.name : id;
btn.setAttribute("aria-label", (starred ? "Remove " : "Add ") + name + (starred ? " from shortlist" : " to shortlist"));
if (btn.classList.contains("star-btn-inline")) {
btn.innerHTML = `${starSVG(starred)} <span>${starred ? "Shortlisted" : "Shortlist"}</span>`;
} else {
btn.innerHTML = starSVG(starred);
}
if (onToggle) onToggle(id, starred);
});
});
}
const homeDeckFilters = { board: "any", players: "any", maxMinutes: 0, mood: "any", zeroExtra: false };

function openBottomSheet(title, bodyHTML, onMount) {
  const prev = document.getElementById("cv-active-sheet");
  if (prev) prev.remove();
  const backdrop = document.createElement("div");
  backdrop.id = "cv-active-sheet";
  backdrop.className = "cv-sheet-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", title);
  backdrop.innerHTML = `
    <div class="cv-sheet">
      <div class="cv-sheet-handle" aria-hidden="true"></div>
      <div class="cv-sheet-head">
        <h2>${esc(title)}</h2>
        <button type="button" class="tree-sheet-close" id="cv-sheet-close" aria-label="Close">&times;</button>
      </div>
      <div class="cv-sheet-body" id="cv-sheet-body">${bodyHTML}</div>
    </div>
  `;
  function close() {
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("hashchange", close);
    backdrop.remove();
  }
  function onKey(ev) { if (ev.key === "Escape") close(); }
  document.addEventListener("keydown", onKey);
  // a sheet belongs to the screen that opened it: leaving the screen (Back, a link) closes it
  window.addEventListener("hashchange", close);
  backdrop.addEventListener("click", (ev) => { if (ev.target === backdrop) close(); });
  document.body.appendChild(backdrop);
  const closeBtn = backdrop.querySelector("#cv-sheet-close");
  if (closeBtn) closeBtn.addEventListener("click", close);
  if (typeof onMount === "function") onMount(backdrop.querySelector("#cv-sheet-body"), close);
  return close;
}

function matchesHomeDeckFilter(v) {
  const b0 = v.equipment && v.equipment.boards && v.equipment.boards[0];
  if (homeDeckFilters.board === "8x8") {
    if (!b0 || b0.shape !== "square" || b0.files !== 8 || b0.ranks !== 8) return false;
  } else if (homeDeckFilters.board === "small") {
    if (!b0 || b0.shape !== "square" || b0.files >= 8) return false;
  } else if (homeDeckFilters.board === "large") {
    if (!b0 || b0.shape !== "square" || b0.files <= 8) return false;
  } else if (homeDeckFilters.board === "odd") {
    if (!b0 || (b0.shape === "square" && b0.files === 8 && b0.ranks === 8)) return false;
  }
  if (homeDeckFilters.players === "2p" && v.equipment.players.min > 2) return false;
  if (homeDeckFilters.players === "3p" && v.equipment.players.max < 3) return false;
  if (homeDeckFilters.maxMinutes > 0 && v.minutes.max > homeDeckFilters.maxMinutes) return false;
    if (homeDeckFilters.zeroExtra && !gearCategoriesFor(v).includes("zero-extra")) return false;
  if (homeDeckFilters.regional && v.family !== "regional") return false;
  if (homeDeckFilters.mood !== "any" || homeDeckFilters.zeroExtra) {
    const tags = (v.best_for || []).join(" ").toLowerCase();
    if (homeDeckFilters.mood === "chaos" && !tags.includes("chaos") && ((v.traits && v.traits.chaos) || 0) < 4) return false;
    if (homeDeckFilters.mood === "strategy" && v.difficulty.depth < 4) return false;
    if (homeDeckFilters.mood === "casual" && v.difficulty.learn > 2) return false;
  }
  return true;
}

function openHomeTableSheet(onChanged) {
  openBottomSheet("Your table", `<div class="chip-row" style="margin:0 0 8px;"><button type="button" class="chip" id="home-tt-std">1 set</button><button type="button" class="chip" id="home-tt-coins">1 set + coins</button><button type="button" class="chip" id="home-tt-party">3–4P party</button><button type="button" class="chip" id="home-tt-10x10">10×10 + 1 set</button><button type="button" class="chip" id="home-tt-nobd">No board</button><button type="button" class="chip" id="home-tt-kids">Kids &amp; easy</button></div><div id="home-tt-mount"></div><div style="margin-top:10px;"><a href="#/decide" class="btn btn-secondary btn-block" id="home-tt-full">All table options</a></div>`, (body, close) => {
    const mount = body.querySelector("#home-tt-mount");
    const fullLink = body.querySelector("#home-tt-full");
    const coinsBtn = body.querySelector("#home-tt-coins");
    const stdBtn = body.querySelector("#home-tt-std");
    if (stdBtn) stdBtn.addEventListener("click", () => {
      inventory.boards = [{ shape: "square", files: 8, ranks: 8, count: 1 }];
      inventory.sets = 1; inventory.tokens = 0; inventory.dice = 0; inventory.players = 2;
      saveInventory(); paint(); if (onChanged) onChanged();
    });
    const kidsBtn = body.querySelector("#home-tt-kids");
    if (kidsBtn) kidsBtn.addEventListener("click", () => {
      inventory.boards = [{ shape: "square", files: 8, ranks: 8, count: 1 }];
      inventory.sets = 1; inventory.tokens = 0; inventory.dice = 0; inventory.players = 2;
      homeDeckFilters.maxMinutes = 20; homeDeckFilters.mood = "casual";
      saveInventory(); paint(); if (onChanged) onChanged();
    });
    const noBdBtn = body.querySelector("#home-tt-nobd");
    if (noBdBtn) noBdBtn.addEventListener("click", () => {
      inventory.boards = []; inventory.sets = 0; inventory.tokens = 0; inventory.dice = 0; inventory.players = 2;
      saveInventory(); paint(); if (onChanged) onChanged();
    });
    const b10Btn = body.querySelector("#home-tt-10x10");
    if (b10Btn) b10Btn.addEventListener("click", () => {
      inventory.boards = [{ shape: "square", files: 10, ranks: 10, count: 1 }];
      inventory.sets = 1; inventory.tokens = 10; inventory.dice = 0; inventory.players = 2;
      saveInventory(); paint(); if (onChanged) onChanged();
    });
    const partyBtn = body.querySelector("#home-tt-party");
    if (partyBtn) partyBtn.addEventListener("click", () => {
      inventory.boards = [{ shape: "square", files: 8, ranks: 8, count: 2 }];
      inventory.sets = 2; inventory.tokens = 0; inventory.dice = 0; inventory.players = 4;
      saveInventory(); paint(); if (onChanged) onChanged();
    });
    if (coinsBtn) coinsBtn.addEventListener("click", () => {
      inventory.boards = [{ shape: "square", files: 8, ranks: 8, count: 1 }];
      inventory.sets = 1; inventory.tokens = 10; inventory.dice = 0; inventory.players = 2;
      saveInventory(); paint(); if (onChanged) onChanged();
    });
    if (fullLink) fullLink.addEventListener("click", close);
    function paint() {
      ensureTabletopLoaded().then(() => {
        if (window.CVTabletop && document.body.contains(mount)) {
          window.CVTabletop.renderTabletop(mount, inventory, () => {
            saveInventory();
            paint();
            if (onChanged) onChanged();
          });
        }
      }).catch(() => {});
    }
    paint();
  });
}

function openHomeFiltersSheet(onChanged) {
  const html = `
    <span class="filter-label" style="margin-top:0;">Board</span>
    <div class="chip-row" style="margin:4px 0 10px;">
      ${[["any","Any"],["8x8","8×8"],["small","Small"],["large","Large"],["odd","Odd"]].map(([k,l]) => `<button type="button" class="chip ${homeDeckFilters.board===k?"is-active":""}" data-df-board="${k}" aria-pressed="${homeDeckFilters.board===k}">${l}</button>`).join("")}
    </div>
    <span class="filter-label">Players</span>
    <div class="chip-row" style="margin:4px 0 10px;">
      ${[["any","Any"],["2p","2P"],["3p","3–4P"]].map(([k,l]) => `<button type="button" class="chip ${homeDeckFilters.players===k?"is-active":""}" data-df-players="${k}" aria-pressed="${homeDeckFilters.players===k}">${l}</button>`).join("")}
    </div>
    <span class="filter-label">Time</span>
    <div class="chip-row" style="margin:4px 0 10px;">
      ${[[0,"Any"],[15,"≤15m"],[30,"≤30m"],[60,"≤60m"]].map(([k,l]) => `<button type="button" class="chip ${homeDeckFilters.maxMinutes===k?"is-active":""}" data-df-time="${k}" aria-pressed="${homeDeckFilters.maxMinutes===k}">${l}</button>`).join("")}
    </div>
    <span class="filter-label">Mood</span>
    <div class="chip-row" style="margin:4px 0 12px;">
      ${[["any","Any"],["chaos","Chaotic"],["strategy","Deep"],["casual","Easy"]].map(([k,l]) => `<button type="button" class="chip ${homeDeckFilters.mood===k?"is-active":""}" data-df-mood="${k}" aria-pressed="${homeDeckFilters.mood===k}">${l}</button>`).join("")}
    </div>
    <div class="chip-row" style="margin:0 0 12px;"><button type="button" class="chip ${homeDeckFilters.zeroExtra ? "is-active" : ""}" id="df-zero-extra" aria-pressed="${homeDeckFilters.zeroExtra}">Zero extra gear</button><button type="button" class="chip ${homeDeckFilters.regional ? "is-active" : ""}" id="df-regional" aria-pressed="${Boolean(homeDeckFilters.regional)}">Regional</button></div>
    <button type="button" class="btn btn-secondary btn-block" id="df-reset">Reset filters</button>
  `;
  openBottomSheet("Deck filters", html, (body, close) => {
    function bindGroup(attr, key, isNum) {
      body.querySelectorAll(`[${attr}]`).forEach((btn) => {
        btn.addEventListener("click", () => {
          const val = btn.getAttribute(attr);
          homeDeckFilters[key] = isNum ? Number(val) : val;
          body.querySelectorAll(`[${attr}]`).forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
          if (onChanged) onChanged();
        });
      });
    }
    bindGroup("data-df-board", "board", false);
    bindGroup("data-df-players", "players", false);
    bindGroup("data-df-time", "maxMinutes", true);
    bindGroup("data-df-mood", "mood", false);
    const zeBtn = body.querySelector("#df-zero-extra");
    if (zeBtn) zeBtn.addEventListener("click", () => {
      homeDeckFilters.zeroExtra = !homeDeckFilters.zeroExtra;
      zeBtn.classList.toggle("is-active", homeDeckFilters.zeroExtra);
      zeBtn.setAttribute("aria-pressed", String(homeDeckFilters.zeroExtra));
      if (onChanged) onChanged();
    });
    const regBtn = body.querySelector("#df-regional");
    if (regBtn) regBtn.addEventListener("click", () => {
      homeDeckFilters.regional = !homeDeckFilters.regional;
      regBtn.classList.toggle("is-active", homeDeckFilters.regional);
      regBtn.setAttribute("aria-pressed", String(homeDeckFilters.regional));
      if (onChanged) onChanged();
    });
    const resetBtn = body.querySelector("#df-reset");
    if (resetBtn) resetBtn.addEventListener("click", () => {
      homeDeckFilters.board = "any"; homeDeckFilters.players = "any"; homeDeckFilters.maxMinutes = 0; homeDeckFilters.mood = "any"; homeDeckFilters.zeroExtra = false; homeDeckFilters.regional = false;
      if (onChanged) onChanged();
      close();
    });
  });
}

function renderHome(root) {
  document.title = "Chess Variants";
  function getPlayableDeck() {
    const results = window.CV.decide(inventory);
    const playable = results.filter((r) => r.status === "ready" || r.status === "substitute");
    const base = playable.length ? playable : results;
    return base.map((r) => ({ v: variantsById.get(r.id), res: r })).filter((x) => x.v && matchesHomeDeckFilter(x.v));
  }
  function getShortlistDeck() {
    const resMap = new Map(window.CV.decide(inventory).map((r) => [r.id, r]));
    return Array.from(shortlist).map((id) => ({ v: variantsById.get(id), res: resMap.get(id) || { status: "ready", reasons: [], needs: [] } })).filter((x) => x.v);
  }
  const deckOpts = {
    getDeck: getPlayableDeck,
    getShortlistDeck,
    getTableCount: () => window.CV.decide(inventory).filter((r) => r.status === "ready" || r.status === "substitute").length,
    getShortlistCount: () => shortlist.size,
    hasActiveFilters: () => homeDeckFilters.board !== "any" || homeDeckFilters.players !== "any" || homeDeckFilters.maxMinutes > 0 || homeDeckFilters.mood !== "any",
    isStarred: (id) => shortlist.has(id),
    onToggleStar: (id) => { toggleShortlist(id); return shortlist.has(id); },
    renderFingerprint: (v, sz) => renderFingerprintSVG(v, sz || 38, false),
    onOpenTable: (cb) => openHomeTableSheet(cb),
    onOpenFilters: (cb) => openHomeFiltersSheet(cb),
  };
  if (window.CVSwipe && window.CVSwipe.mountHomeDeck) {
    window.CVSwipe.mountHomeDeck(root, deckOpts);
  } else {
    root.innerHTML = `<section class="club-card"><p>Dealing the deck…</p></section>`;
    ensureSwipeLoaded().then(() => {
      if (window.CVSwipe && window.CVSwipe.mountHomeDeck && getRoute().view === "home") {
        window.CVSwipe.mountHomeDeck(root, deckOpts);
      }
    }).catch(() => {
      root.innerHTML = `<section class="club-card"><h1>Chess Variants</h1><a href="#/variants" class="btn btn-primary btn-block">Browse</a></section>`;
    });
  }
}

function renderSpotlightHTML(res) {
const v = variantsById.get(res.id);
if (!v) return "";
return `
<div class="pick-spotlight" role="region" aria-label="Picked variant">
<span class="eyebrow" style="margin:0;">Tonight's Pick</span>
<div class="pick-spotlight-title">${esc(v.name)}</div>
<p style="margin:0 0 8px;color:var(--ink-ivory);">${esc(v.tagline)}</p>
<p style="margin:0;font-size:0.9rem;">${esc((res.reasons && res.reasons[0]) || v.reasons_to_play[0])}</p>
<div class="pick-actions">
<a href="#/v/${esc(v.id)}" class="btn btn-primary">Open Setup &amp; Rules →</a>
<button type="button" class="btn btn-secondary" data-reroll-pick>Re-roll</button>
</div>
</div>`;
}
function computeUpgradeNudges(currentPlayableCount) {
const candidates = [];
if (inventory.tokens < 8) {
candidates.push({ key: "tokens", label: "+ Add coins/tokens", apply: (inv) => { inv.tokens = Math.max(inv.tokens, 10); } });
}
if (inventory.dice < 2) {
candidates.push({ key: "dice", label: "+ Add 2 dice", apply: (inv) => { inv.dice = Math.max(inv.dice, 2); } });
}
if (inventory.sets < 2) {
candidates.push({ key: "sets", label: "+ Add 2nd chess set", apply: (inv) => { inv.sets = Math.max(inv.sets, 2); } });
}
if (inventory.players < 4) {
candidates.push({ key: "players4", label: "+ 4 players", apply: (inv) => { inv.players = 4; } });
}
const hits = [];
for (const c of candidates) {
const testInv = clone(inventory);
c.apply(testInv);
const count = window.CV.decide(testInv).filter((r) => r.status !== "missing").length;
const gain = count - currentPlayableCount;
if (gain > 0) hits.push({ key: c.key, label: c.label, gain });
}
hits.sort((a, b) => b.gain - a.gain);
return hits.slice(0, 2);
}
let deciderSort = "fit";
let hideMissingTier = false;
function sortDeciderTier(list) {
if (deciderSort === "fit") return list;
return list.slice().sort((a, b) => {
const va = variantsById.get(a.id), vb = variantsById.get(b.id);
if (!va || !vb) return 0;
if (deciderSort === "short") return (va.minutes.min - vb.minutes.min) || (va.minutes.max - vb.minutes.max) || (b.score - a.score);
if (deciderSort === "easy") return (va.difficulty.learn - vb.difficulty.learn) || (va.minutes.min - vb.minutes.min) || (b.score - a.score);
return b.score - a.score;
});
}
function renderDecider(root, pickedRes) {
document.title = "Your Table — Chess Variants";
const results = window.CV.decide(inventory);
const ready = results.filter((r) => r.status === "ready");
const substitute = results.filter((r) => r.status === "substitute");
const missing = results.filter((r) => r.status === "missing");
const playable = ready.concat(substitute);
const activeMood = (inventory.prefs && inventory.prefs.mood) || "any";
const hasExtraFilters = activeMood !== "any" || Number((inventory.prefs && inventory.prefs.maxMinutes) || 0) > 0;
root.innerHTML = `
<div data-cv="decider">
<h1 class="sr-only">Your Table</h1>
<div class="calm-subbar">
  <div class="cv-seg" role="tablist" aria-label="Input style">
    <button type="button" class="cv-seg-btn ${deciderViewMode === "tabletop" ? "is-active" : ""}" id="dec-mode-tabletop" aria-pressed="${deciderViewMode === "tabletop" ? "true" : "false"}">Table</button>
    <button type="button" class="cv-seg-btn ${deciderViewMode === "list" ? "is-active" : ""}" id="dec-mode-list" aria-pressed="${deciderViewMode === "list" ? "true" : "false"}">List</button>
  </div>
  <button type="button" class="filter-btn ${hasExtraFilters ? "has-filters" : ""}" id="dec-filters-toggle" aria-expanded="false">Filters</button>
</div>
<div id="dec-filters-panel" class="club-card" style="padding:14px;" hidden>
  <span class="filter-label" style="margin-top:0;">Presets</span>
  <div class="chip-row" style="margin:4px 0 10px;">
    ${PRESETS.map((p) => `<button type="button" class="chip" data-preset="${p.id}">${esc(p.label)}</button>`).join("")}
  </div>
  <span class="filter-label">Mood</span>
  <div class="chip-row" style="margin:4px 0 10px;">
    ${MOOD_OPTIONS.map((m) => `<button type="button" class="chip" data-mood-opt="${m.key}" aria-pressed="${activeMood === m.key ? "true" : "false"}">${esc(m.label)}</button>`).join("")}
  </div>
  <span class="filter-label">Max time</span>
  <div class="chip-row" style="margin:4px 0 10px;">
    ${[{ val: 0, label: "Any" }, { val: 15, label: "≤15m" }, { val: 30, label: "≤30m" }, { val: 60, label: "≤60m" }].map((t) => `<button type="button" class="chip" data-maxtime-opt="${t.val}" aria-pressed="${Number((inventory.prefs && inventory.prefs.maxMinutes) || 0) === t.val ? "true" : "false"}">${t.label}</button>`).join("")}
  </div>
  <span class="filter-label">Sort</span>
  <div class="chip-row" style="margin:4px 0 10px;">
    ${[{ k: "fit", l: "Best" }, { k: "short", l: "Shortest" }, { k: "easy", l: "Easiest" }].map((s) => `<button type="button" class="chip" data-decider-sort="${s.k}" aria-pressed="${deciderSort === s.k ? "true" : "false"}">${s.l}</button>`).join("")}
  </div>
  <div class="share-row">
    <button type="button" class="btn btn-secondary" data-share-table>Share</button>
    <button type="button" class="btn btn-secondary" id="dec-hide-missing" aria-pressed="${hideMissingTier ? "true" : "false"}">${hideMissingTier ? "Show missing" : "Hide missing"}</button>
    <button type="button" class="btn btn-secondary" data-reset-table>Reset</button>
  </div>
</div>
<div id="dec-tabletop-mount" ${deciderViewMode === "tabletop" ? "" : "hidden"}></div>
<div id="dec-list-wrap" ${deciderViewMode === "list" ? "" : "hidden"}>
<section class="club-card" aria-label="Table equipment builder">
<div class="chip-row" style="margin-top:0;">
${BOARD_OPTIONS.map((opt) => `<button type="button" class="chip" data-board-opt="${opt.key}" aria-pressed="${hasBoardOption(opt) ? "true" : "false"}">${esc(opt.label)}</button>`).join("")}
</div>
<div class="stepper-grid">
<div class="stepper-row"><div class="stepper-meta"><span class="stepper-label">Players</span></div><div class="stepper-ctrl"><button type="button" class="step-btn" data-step="players" data-delta="-1" aria-label="Decrease players">−</button><span class="step-val">${inventory.players}</span><button type="button" class="step-btn" data-step="players" data-delta="1" aria-label="Increase players">+</button></div></div>
<div class="stepper-row"><div class="stepper-meta"><span class="stepper-label">Sets</span></div><div class="stepper-ctrl"><button type="button" class="step-btn" data-step="sets" data-delta="-1" aria-label="Decrease chess sets">−</button><span class="step-val">${inventory.sets}</span><button type="button" class="step-btn" data-step="sets" data-delta="1" aria-label="Increase chess sets">+</button></div></div>
<div class="stepper-row"><div class="stepper-meta"><span class="stepper-label">Tokens</span></div><div class="stepper-ctrl"><button type="button" class="step-btn" data-step="tokens" data-delta="-5" aria-label="Decrease tokens">−</button><span class="step-val">${inventory.tokens}</span><button type="button" class="step-btn" data-step="tokens" data-delta="5" aria-label="Increase tokens">+</button></div></div>
<div class="stepper-row"><div class="stepper-meta"><span class="stepper-label">Dice</span></div><div class="stepper-ctrl"><button type="button" class="step-btn" data-step="dice" data-delta="-1" aria-label="Decrease dice">−</button><span class="step-val">${inventory.dice}</span><button type="button" class="step-btn" data-step="dice" data-delta="1" aria-label="Increase dice">+</button></div></div>
</div>
<div class="chip-row" style="margin-top:12px;margin-bottom:0;">
<button type="button" class="chip" data-toggle-clock aria-pressed="${inventory.clock ? "true" : "false"}">Clock: ${inventory.clock ? "Yes" : "No"}</button>
<button type="button" class="chip" data-add-one-token>+1 Duck</button>
</div>
<details class="spare-drawer">
<summary><span>Spares (${inventory.spare.K + inventory.spare.Q + inventory.spare.R + inventory.spare.B + inventory.spare.N + inventory.spare.P})</span></summary>
<div class="spare-grid">
${[["Q", "Queens"], ["R", "Rooks"], ["B", "Bishops"], ["N", "Knights"], ["P", "Pawns"], ["K", "Kings"]].map(([code, lbl]) => `
<div class="spare-cell"><span class="spare-name">${lbl}</span><div class="stepper-ctrl"><button type="button" class="step-btn" style="width:42px;height:42px;font-size:1rem;" data-spare="${code}" data-delta="-1" aria-label="Decrease spare ${lbl}">−</button><span class="step-val" style="min-width:22px;font-size:1rem;">${inventory.spare[code] || 0}</span><button type="button" class="step-btn" style="width:42px;height:42px;font-size:1rem;" data-spare="${code}" data-delta="1" aria-label="Increase spare ${lbl}">+</button></div></div>`).join("")}
</div>
</details>
</section>
</div>
<div class="home-cta-row" style="margin:12px 0 14px;">
  ${playable.length > 0 ? `<button type="button" class="btn btn-primary" data-pick-for-us aria-label="Pick a random playable variant">Pick</button><button type="button" class="btn btn-secondary" id="decider-swipe-btn">Swipe</button>` : `<button type="button" class="btn btn-secondary" id="dec-hide-missing" aria-pressed="${hideMissingTier ? "true" : "false"}">${hideMissingTier ? "Show missing" : "Hide missing"}</button>
    <button type="button" class="btn btn-secondary" data-reset-table>Reset</button>`}
</div>
<div id="pick-spotlight-slot">${pickedRes ? renderSpotlightHTML(pickedRes) : ""}</div>
${renderTierSection("Ready", "tier-badge--ready", sortDeciderTier(ready))}
${(() => {
const nudges = computeUpgradeNudges(playable.length);
if (!nudges.length) return "";
return `<div class="nudge-row" style="margin:14px 0;">${nudges.map((n) => `<button type="button" class="nudge-btn" data-nudge="${n.key}">${esc(n.label)} <strong>+${n.gain}</strong></button>`).join("")}</div>`;
})()}
${renderTierSection("Stand-ins", "tier-badge--substitute", sortDeciderTier(substitute))}
${hideMissingTier ? "" : renderTierSection("Missing", "tier-badge--missing", sortDeciderTier(missing))}
</div>
`;
bindDeciderEvents(root, playable);
const fltBtn = root.querySelector("#dec-filters-toggle");
const fltPanel = root.querySelector("#dec-filters-panel");
if (fltBtn && fltPanel) {
  fltBtn.addEventListener("click", () => {
    const open = fltPanel.hidden;
    fltPanel.hidden = !open;
    fltBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
}
const hmBtn = root.querySelector("#dec-hide-missing");
if (hmBtn) hmBtn.addEventListener("click", () => { hideMissingTier = !hideMissingTier; renderDecider(root); });
const ttBtn = root.querySelector("#dec-mode-tabletop");
const lsBtn = root.querySelector("#dec-mode-list");
const ttMount = root.querySelector("#dec-tabletop-mount");
if (ttBtn) ttBtn.addEventListener("click", () => { deciderViewMode = "tabletop"; renderDecider(root); });
if (lsBtn) lsBtn.addEventListener("click", () => { deciderViewMode = "list"; renderDecider(root); });
if (deciderViewMode === "tabletop" && ttMount) {
  ensureTabletopLoaded().then(() => {
    if (window.CVTabletop && document.body.contains(ttMount)) {
      window.CVTabletop.renderTabletop(ttMount, inventory, () => {
        saveInventory();
        renderDecider(root);
      });
    }
  }).catch(() => {
    deciderViewMode = "list";
    renderDecider(root);
  });
}
bindStarButtons(root);
}

function renderTierSection(title, badgeClass, items) {
if (!items.length) return "";
return `
<section>
<div class="tier-header">
<h2>${esc(title)}</h2>
<span class="tier-badge ${badgeClass}">${items.length}</span>
</div>
<div class="variant-list">
${items
.map((res) => {
const v = variantsById.get(res.id);
return v ? renderResultCard(v, res, false) : "";
})
.join("")}
</div>
</section>`;
}
function bindDeciderEvents(root, playable) {
root.querySelectorAll("[data-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const preset = PRESETS.find((p) => p.id === btn.getAttribute("data-preset"));
if (preset) {
inventory = Object.assign(clone(preset.inv), { prefs: inventory.prefs || { mood: "any", maxMinutes: 0, experience: "any" } });
saveInventory();
renderDecider(root);
}
});
});
root.querySelectorAll("[data-board-opt]").forEach((btn) => {
btn.addEventListener("click", () => {
const opt = BOARD_OPTIONS.find((o) => o.key === btn.getAttribute("data-board-opt"));
if (opt) {
toggleBoardOption(opt);
renderDecider(root);
}
});
});
root.querySelectorAll("[data-maxtime-opt]").forEach((btn) => {
btn.addEventListener("click", () => {
inventory.prefs = inventory.prefs || {};
inventory.prefs.maxMinutes = Number(btn.getAttribute("data-maxtime-opt")) || 0;
saveInventory();
renderDecider(root);
});
});
root.querySelectorAll("[data-mood-opt]").forEach((btn) => {
btn.addEventListener("click", () => {
const mood = btn.getAttribute("data-mood-opt");
inventory.prefs = inventory.prefs || {};
inventory.prefs.mood = mood;
inventory.prefs.maxMinutes = mood === "quick" ? 20 : 0;
inventory.prefs.experience = mood === "casual" ? "beginner" : "any";
saveInventory();
renderDecider(root);
});
});
root.querySelectorAll("[data-step]").forEach((btn) => {
btn.addEventListener("click", () => {
const field = btn.getAttribute("data-step");
const delta = Number(btn.getAttribute("data-delta")) || 0;
if (field === "players") inventory.players = Math.max(1, Math.min(8, inventory.players + delta));
else if (field === "sets") inventory.sets = Math.max(0, Math.min(6, inventory.sets + delta));
else if (field === "tokens") inventory.tokens = Math.max(0, Math.min(100, inventory.tokens + delta));
else if (field === "dice") inventory.dice = Math.max(0, Math.min(6, inventory.dice + delta));
saveInventory();
renderDecider(root);
});
});
const clockBtn = root.querySelector("[data-toggle-clock]");
if (clockBtn) {
clockBtn.addEventListener("click", () => {
inventory.clock = !inventory.clock;
saveInventory();
renderDecider(root);
});
}
const resetTableBtn = root.querySelector("[data-reset-table]");
if (resetTableBtn) {
resetTableBtn.addEventListener("click", () => {
inventory = clone(DEFAULT_INVENTORY);
saveInventory();
renderDecider(root);
});
}
root.querySelectorAll("[data-decider-sort]").forEach((btn) => {
btn.addEventListener("click", () => {
deciderSort = btn.getAttribute("data-decider-sort") || "fit";
renderDecider(root);
});
});
root.querySelectorAll("[data-nudge]").forEach((btn) => {
btn.addEventListener("click", () => {
const key = btn.getAttribute("data-nudge");
if (key === "tokens") inventory.tokens = Math.max(inventory.tokens, 10);
else if (key === "dice") inventory.dice = Math.max(inventory.dice, 2);
else if (key === "sets") inventory.sets = Math.max(inventory.sets, 2);
else if (key === "players4") inventory.players = 4;
saveInventory();
renderDecider(root);
});
});
const oneTokBtn = root.querySelector("[data-add-one-token]");
if (oneTokBtn) {
oneTokBtn.addEventListener("click", () => {
inventory.tokens = Math.min(100, inventory.tokens + 1);
saveInventory();
renderDecider(root);
});
}
function triggerPick() {
const chosen = pickRandomFrom(playable);
const slot = root.querySelector("#pick-spotlight-slot");
if (chosen && slot) {
slot.innerHTML = renderSpotlightHTML(chosen);
const reroll = slot.querySelector("[data-reroll-pick]");
if (reroll) reroll.addEventListener("click", triggerPick);
}
}
const decSwipeBtn = root.querySelector("#decider-swipe-btn");
if (decSwipeBtn) {
  decSwipeBtn.addEventListener("click", () => {
    const entries = playable.map((r) => ({ v: variantsById.get(r.id), res: r })).filter((x) => x.v);
    if (entries.length) launchSwipe(entries, 0);
  });
}
const pickBtn = root.querySelector("[data-pick-for-us]");
if (pickBtn) pickBtn.addEventListener("click", triggerPick);
const rerollBtn = root.querySelector("[data-reroll-pick]");
if (rerollBtn) rerollBtn.addEventListener("click", triggerPick);
root.querySelectorAll("[data-spare]").forEach((btn) => {
btn.addEventListener("click", () => {
const code = btn.getAttribute("data-spare");
const delta = Number(btn.getAttribute("data-delta")) || 0;
inventory.spare[code] = Math.max(0, Math.min(36, (inventory.spare[code] || 0) + delta));
saveInventory();
renderDecider(root);
});
});
const shareBtn = root.querySelector("[data-share-table]");
if (shareBtn) {
shareBtn.addEventListener("click", () => copyShareLink("/decide", shareBtn));
}
}
function renderVariantsBrowse(root) {
document.title = "Browse — Chess Variants";
const resultsMap = new Map(window.CV.decide(inventory).map((r) => [r.id, r]));
const families = Array.from(new Set(variants.map((v) => v.family))).sort();
root.innerHTML = `
<h1 class="sr-only">All Variants</h1>
<div class="calm-topbar">
  <input type="search" id="cv-browse-search" class="search-box" placeholder="Search ${variants.length} variants…" aria-label="Filter variants">
  <button type="button" class="filter-btn" id="cv-browse-filters-btn" aria-expanded="false">Filters</button>
</div>
<div class="calm-subbar">
  <span class="calm-count" id="cv-browse-count" aria-live="polite">${variants.length}</span>
  <div style="display:inline-flex;align-items:center;gap:6px;">
    <div class="cv-seg" role="group" aria-label="View style">
      <button type="button" class="cv-seg-btn is-active" id="browse-list-btn" aria-pressed="true">List</button>
      <button type="button" class="cv-seg-btn" id="browse-shelf-btn" aria-pressed="false">Shelf</button>
    </div>
    <button type="button" class="icon-btn" id="browse-swipe-btn" aria-label="Swipe deck" title="Swipe deck">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 12h6M12 9l3 3-3 3"/></svg>
    </button>
  </div>
</div>
<div id="cv-browse-filter-panel" class="club-card" style="padding:14px;" hidden>
  <span class="filter-label" style="margin-top:0;">Quick</span>
  <div class="chip-row" style="margin:4px 0 8px;">
    <button type="button" class="chip" id="cv-playable-only" aria-pressed="false">Playable</button>
    <button type="button" class="chip" id="cv-multi-only" aria-pressed="false">3–4P</button>
    <button type="button" class="chip" id="cv-quick-only" aria-pressed="false">≤15m</button>
    <button type="button" class="chip" id="cv-easy-only" aria-pressed="false">Easy</button>
    <button type="button" class="chip" id="cv-art-only" aria-pressed="false">Box art</button>
    <button type="button" class="chip" id="cv-nofairy-only" aria-pressed="false">No fairy</button>
    <button type="button" class="chip" id="cv-demo-only" aria-pressed="false">Demos</button>
    <button type="button" class="chip" id="cv-bot-only" aria-pressed="false">Bot rules</button>
    <button type="button" class="chip" id="cv-small-only" aria-pressed="false">Small ≤6×6</button>
    <button type="button" class="chip" id="cv-regional-only" aria-pressed="false">Regional</button>
    <button type="button" class="chip" id="cv-large-only" aria-pressed="false">Large ≥10</button>
    <button type="button" class="chip" id="cv-asym-only" aria-pressed="false">Asymmetric</button>
    <button type="button" class="chip" id="cv-drop-only" aria-pressed="false">Drop</button>
    <button type="button" class="chip" id="cv-hidden-only" aria-pressed="false">Hidden info</button>
    <button type="button" class="chip" id="cv-multi-move-only" aria-pressed="false">Multi-move</button>
    <button type="button" class="chip" id="cv-cap-only" aria-pressed="false">Capture-goal</button>
    <button type="button" class="chip" id="cv-fairy-only" aria-pressed="false">Fairy pieces</button>
    <button type="button" class="chip" id="cv-fourp-only" aria-pressed="false">4-Player</button>
    <button type="button" class="chip" id="cv-shuffle-only" aria-pressed="false">Shuffle</button>
    <button type="button" class="chip" id="cv-kids-only" aria-pressed="false">Kids</button>
    <button type="button" class="chip" id="browse-sort-btn" data-sort="az">Sort: A–Z</button>
  </div>
  <span class="filter-label">Gear</span>
  <div class="chip-row" style="margin:4px 0 8px;">
    <button type="button" class="chip is-active" data-gear-filter="all" aria-pressed="true">Any</button>
    <button type="button" class="chip" data-gear-filter="zero-extra" aria-pressed="false">1 set</button>
    <button type="button" class="chip" data-gear-filter="tokens" aria-pressed="false">Coins</button>
    <button type="button" class="chip" data-gear-filter="dice" aria-pressed="false">Dice</button>
    <button type="button" class="chip" data-gear-filter="multi" aria-pressed="false">2+ sets</button>
    <button type="button" class="chip" data-gear-filter="odd-board" aria-pressed="false">Odd boards</button>
  </div>
  <span class="filter-label">Family</span>
  <div class="chip-row" style="margin:4px 0 8px;">
    <button type="button" class="chip is-active" data-fam-filter="all" aria-pressed="true">All</button>
    ${families.map((f) => `<button type="button" class="chip" data-fam-filter="${esc(f)}" aria-pressed="false">${esc(formatFamily(f))}</button>`).join("")}
  </div>
  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;">
    <a href="#/pieces" class="tap-link" style="font-size:0.9rem;">Fairy Pieces &rarr;</a>
    <button type="button" class="btn btn-secondary" id="cv-reset-filters" style="min-height:44px;padding:6px 14px;">Reset</button>
  </div>
</div>
<div class="variant-list" id="cv-browse-list">
${variants.map((v) => {
const res = resultsMap.get(v.id) || { status: "ready", reasons: v.reasons_to_play.slice(0, 2), needs: [] };
return renderResultCard(v, res, true);
}).join("")}
</div>
<div id="cv-browse-empty" class="club-card empty-state" hidden>
<h2>No matches</h2>
<button type="button" class="btn btn-secondary" id="cv-reset-filters-empty">Reset</button>
</div>
<div style="margin-top:18px;text-align:center;">
<button type="button" class="btn btn-secondary" id="cv-browse-top">Top &uarr;</button>
</div>
`;
let activeFam = "all";
let activeGear = "all";
let playableOnly = false;
let multiOnly = false;
let quickOnly = false;
let easyOnly = false;
let artOnly = false;
let noFairyOnly = false;
let demoOnly = false;
let botOnly = false;
let smallOnly = false;
let regionalOnly = false;
let largeOnly = false;
let asymOnly = false;
let dropOnly = false;
let hiddenOnly = false;
let multiMoveOnly = false;
let capOnly = false;
let fairyOnly = false;
let fourpOnly = false;
let shuffleOnly = false;
let kidsOnly = false;
try {
const hRaw = (window.location.hash || "").replace(/^#/, "");
const qPos = hRaw.indexOf("?");
if (qPos >= 0) {
const qp = new URLSearchParams(hRaw.slice(qPos + 1));
if (qp.get("fam")) activeFam = qp.get("fam");
if (qp.get("gear")) activeGear = qp.get("gear");
if (qp.get("learn") === "1") easyOnly = true;
if (qp.get("max") === "15") quickOnly = true;
}
} catch (_) {}
const searchEl = root.querySelector("#cv-browse-search");
const filtersBtn = root.querySelector("#cv-browse-filters-btn");
const filterPanel = root.querySelector("#cv-browse-filter-panel");
const playableBtn = root.querySelector("#cv-playable-only");
const multiBtn = root.querySelector("#cv-multi-only");
const quickBtn = root.querySelector("#cv-quick-only");
const easyBtn = root.querySelector("#cv-easy-only");
const artBtn = root.querySelector("#cv-art-only");
const noFairyBtn = root.querySelector("#cv-nofairy-only");
const demoOnlyBtn = root.querySelector("#cv-demo-only");
const botOnlyBtn = root.querySelector("#cv-bot-only");
const smallOnlyBtn = root.querySelector("#cv-small-only");
const regionalOnlyBtn = root.querySelector("#cv-regional-only");
const largeOnlyBtn = root.querySelector("#cv-large-only");
const asymOnlyBtn = root.querySelector("#cv-asym-only");
const dropOnlyBtn = root.querySelector("#cv-drop-only");
const hiddenOnlyBtn = root.querySelector("#cv-hidden-only");
const multiMoveOnlyBtn = root.querySelector("#cv-multi-move-only");
const capOnlyBtn = root.querySelector("#cv-cap-only");
const fairyOnlyBtn = root.querySelector("#cv-fairy-only");
const fourpOnlyBtn = root.querySelector("#cv-fourp-only");
const shuffleOnlyBtn = root.querySelector("#cv-shuffle-only");
const kidsOnlyBtn = root.querySelector("#cv-kids-only");
const variantById = new Map(variants.map((v) => [v.id, v]));
const countEl = root.querySelector("#cv-browse-count");
const emptyEl = root.querySelector("#cv-browse-empty");
const wraps = Array.from(root.querySelectorAll(".vcard-wrap"));

if (filtersBtn && filterPanel) {
  filtersBtn.addEventListener("click", () => {
    const open = filterPanel.hidden;
    filterPanel.hidden = !open;
    filtersBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
}

function applyFilter() {
const q = (searchEl.value || "").trim().toLowerCase();
let shown = 0;
wraps.forEach((wrap) => {
const fam = wrap.getAttribute("data-family");
const status = wrap.getAttribute("data-status");
const gear = wrap.getAttribute("data-gear") || "";
const playersTag = wrap.getAttribute("data-players") || "2p";
const learnLvl = Number(wrap.getAttribute("data-learn") || "3");
const maxMin = Number(wrap.getAttribute("data-maxmin") || "60");
const hay = wrap.getAttribute("data-search") || "";
const hasArt = wrap.getAttribute("data-has-art") === "1";
const okFam = activeFam === "all" || fam === activeFam;
const okGear = activeGear === "all" || gear.includes(activeGear);
const okPlay = !playableOnly || status === "ready" || status === "substitute";
const okMulti = !multiOnly || playersTag === "3p";
const okQuick = !quickOnly || maxMin <= 15;
const okEasy = !easyOnly || learnLvl <= 1;
const okArt = !artOnly || hasArt;
const vObj = variantById.get(wrap.getAttribute("data-wrap-id"));
const okNoFairy = !noFairyOnly || !(vObj && vObj.equipment && vObj.equipment.fairy && vObj.equipment.fairy.length);
const okDemo = !demoOnly || !!(vObj && (vObj.has_demo || (vObj.demo && vObj.demo.steps && vObj.demo.steps.length)));
const okBot = !botOnly || !!(vObj && vObj.play && vObj.play.mode === "enforced");
const okSmall = !smallOnly || !!(vObj && vObj.equipment && vObj.equipment.boards && vObj.equipment.boards.length && vObj.equipment.boards[0].files <= 6 && vObj.equipment.boards[0].ranks <= 6);
const okReg = !regionalOnly || fam === "regional";
const okLarge = !largeOnly || !!(vObj && vObj.equipment && vObj.equipment.boards && vObj.equipment.boards.length && (vObj.equipment.boards[0].files >= 10 || vObj.equipment.boards[0].ranks >= 10));
const okAsym = !asymOnly || fam === "asymmetric";
const okDrop = !dropOnly || fam === "drop";
const okHidden = !hiddenOnly || fam === "hidden-information";
const okMM = !multiMoveOnly || fam === "multi-move";
const okCap = !capOnly || fam === "capture-goal";
const okFairy = !fairyOnly || !!(vObj && vObj.equipment && vObj.equipment.fairy && vObj.equipment.fairy.length);
const okFourp = !fourpOnly || !!(vObj && vObj.equipment && vObj.equipment.players && vObj.equipment.players.max >= 4);
const okShuffle = !shuffleOnly || fam === "shuffle";
const okKids = !kidsOnly || !!(vObj && ((vObj.best_for && (vObj.best_for.includes("kids") || vObj.best_for.includes("beginners"))) || (vObj.difficulty && vObj.difficulty.learn === 1 && vObj.minutes && vObj.minutes.max <= 20)));
const okQ = !q || fuzzyMatches(hay, q);
const vis = okFam && okGear && okPlay && okMulti && okQuick && okEasy && okArt && okNoFairy && okDemo && okBot && okSmall && okReg && okLarge && okAsym && okDrop && okHidden && okMM && okCap && okFairy && okFourp && okShuffle && okKids && okQ;
wrap.classList.toggle("is-hidden", !vis);
if (vis) shown++;
});
countEl.textContent = shown === variants.length ? `${variants.length}` : `${shown} / ${variants.length}`;
emptyEl.hidden = shown > 0;
const anyActive = activeFam !== "all" || activeGear !== "all" || playableOnly || multiOnly || quickOnly || easyOnly || artOnly || noFairyOnly || demoOnly || botOnly || smallOnly || regionalOnly || largeOnly || asymOnly || dropOnly || hiddenOnly || multiMoveOnly || capOnly || fairyOnly || fourpOnly || shuffleOnly || kidsOnly;
if (filtersBtn) { filtersBtn.classList.toggle("has-filters", anyActive); filtersBtn.textContent = anyActive ? `Filters (${shown})` : "Filters"; }
}

searchEl.addEventListener("input", applyFilter);
playableBtn.addEventListener("click", () => { playableOnly = !playableOnly; playableBtn.classList.toggle("is-active", playableOnly); playableBtn.setAttribute("aria-pressed", String(playableOnly)); applyFilter(); });
multiBtn.addEventListener("click", () => { multiOnly = !multiOnly; multiBtn.classList.toggle("is-active", multiOnly); multiBtn.setAttribute("aria-pressed", String(multiOnly)); applyFilter(); });
quickBtn.addEventListener("click", () => { quickOnly = !quickOnly; quickBtn.classList.toggle("is-active", quickOnly); quickBtn.setAttribute("aria-pressed", String(quickOnly)); applyFilter(); });
easyBtn.addEventListener("click", () => { easyOnly = !easyOnly; easyBtn.classList.toggle("is-active", easyOnly); easyBtn.setAttribute("aria-pressed", String(easyOnly)); applyFilter(); });
if (artBtn) artBtn.addEventListener("click", () => { artOnly = !artOnly; artBtn.classList.toggle("is-active", artOnly); artBtn.setAttribute("aria-pressed", String(artOnly)); applyFilter(); });
if (noFairyBtn) noFairyBtn.addEventListener("click", () => { noFairyOnly = !noFairyOnly; noFairyBtn.classList.toggle("is-active", noFairyOnly); noFairyBtn.setAttribute("aria-pressed", String(noFairyOnly)); applyFilter(); });
if (demoOnlyBtn) demoOnlyBtn.addEventListener("click", () => { demoOnly = !demoOnly; demoOnlyBtn.classList.toggle("is-active", demoOnly); demoOnlyBtn.setAttribute("aria-pressed", String(demoOnly)); applyFilter(); });
if (botOnlyBtn) botOnlyBtn.addEventListener("click", () => { botOnly = !botOnly; botOnlyBtn.classList.toggle("is-active", botOnly); botOnlyBtn.setAttribute("aria-pressed", String(botOnly)); applyFilter(); });
if (smallOnlyBtn) smallOnlyBtn.addEventListener("click", () => { smallOnly = !smallOnly; smallOnlyBtn.classList.toggle("is-active", smallOnly); smallOnlyBtn.setAttribute("aria-pressed", String(smallOnly)); applyFilter(); });
if (regionalOnlyBtn) regionalOnlyBtn.addEventListener("click", () => { regionalOnly = !regionalOnly; regionalOnlyBtn.classList.toggle("is-active", regionalOnly); regionalOnlyBtn.setAttribute("aria-pressed", String(regionalOnly)); applyFilter(); });
if (largeOnlyBtn) largeOnlyBtn.addEventListener("click", () => { largeOnly = !largeOnly; largeOnlyBtn.classList.toggle("is-active", largeOnly); largeOnlyBtn.setAttribute("aria-pressed", String(largeOnly)); applyFilter(); });
if (asymOnlyBtn) asymOnlyBtn.addEventListener("click", () => { asymOnly = !asymOnly; asymOnlyBtn.classList.toggle("is-active", asymOnly); asymOnlyBtn.setAttribute("aria-pressed", String(asymOnly)); applyFilter(); });
if (dropOnlyBtn) dropOnlyBtn.addEventListener("click", () => { dropOnly = !dropOnly; dropOnlyBtn.classList.toggle("is-active", dropOnly); dropOnlyBtn.setAttribute("aria-pressed", String(dropOnly)); applyFilter(); });
if (hiddenOnlyBtn) hiddenOnlyBtn.addEventListener("click", () => { hiddenOnly = !hiddenOnly; hiddenOnlyBtn.classList.toggle("is-active", hiddenOnly); hiddenOnlyBtn.setAttribute("aria-pressed", String(hiddenOnly)); applyFilter(); });
if (multiMoveOnlyBtn) multiMoveOnlyBtn.addEventListener("click", () => { multiMoveOnly = !multiMoveOnly; multiMoveOnlyBtn.classList.toggle("is-active", multiMoveOnly); multiMoveOnlyBtn.setAttribute("aria-pressed", String(multiMoveOnly)); applyFilter(); });
if (capOnlyBtn) capOnlyBtn.addEventListener("click", () => { capOnly = !capOnly; capOnlyBtn.classList.toggle("is-active", capOnly); capOnlyBtn.setAttribute("aria-pressed", String(capOnly)); applyFilter(); });
if (fairyOnlyBtn) fairyOnlyBtn.addEventListener("click", () => { fairyOnly = !fairyOnly; fairyOnlyBtn.classList.toggle("is-active", fairyOnly); fairyOnlyBtn.setAttribute("aria-pressed", String(fairyOnly)); applyFilter(); });
if (fourpOnlyBtn) fourpOnlyBtn.addEventListener("click", () => { fourpOnly = !fourpOnly; fourpOnlyBtn.classList.toggle("is-active", fourpOnly); fourpOnlyBtn.setAttribute("aria-pressed", String(fourpOnly)); applyFilter(); });
if (shuffleOnlyBtn) shuffleOnlyBtn.addEventListener("click", () => { shuffleOnly = !shuffleOnly; shuffleOnlyBtn.classList.toggle("is-active", shuffleOnly); shuffleOnlyBtn.setAttribute("aria-pressed", String(shuffleOnly)); applyFilter(); });
if (kidsOnlyBtn) kidsOnlyBtn.addEventListener("click", () => { kidsOnly = !kidsOnly; kidsOnlyBtn.classList.toggle("is-active", kidsOnly); kidsOnlyBtn.setAttribute("aria-pressed", String(kidsOnly)); applyFilter(); });

root.querySelectorAll("[data-gear-filter]").forEach((btn) => {
btn.addEventListener("click", () => {
activeGear = btn.getAttribute("data-gear-filter");
root.querySelectorAll("[data-gear-filter]").forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
applyFilter();
});
});
root.querySelectorAll("[data-fam-filter]").forEach((btn) => {
btn.addEventListener("click", () => {
activeFam = btn.getAttribute("data-fam-filter");
root.querySelectorAll("[data-fam-filter]").forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
applyFilter();
});
});

function resetAllFilters() {
searchEl.value = "";
activeFam = "all"; activeGear = "all";
playableOnly = false; multiOnly = false; quickOnly = false; easyOnly = false; artOnly = false;
noFairyOnly = false; demoOnly = false; botOnly = false; smallOnly = false; regionalOnly = false; largeOnly = false; asymOnly = false; dropOnly = false; hiddenOnly = false; multiMoveOnly = false; capOnly = false; fairyOnly = false; fourpOnly = false; shuffleOnly = false; kidsOnly = false;
[playableBtn, multiBtn, quickBtn, easyBtn, artBtn, noFairyBtn, demoOnlyBtn, botOnlyBtn, smallOnlyBtn, regionalOnlyBtn, largeOnlyBtn, asymOnlyBtn, dropOnlyBtn, hiddenOnlyBtn, multiMoveOnlyBtn, capOnlyBtn, fairyOnlyBtn, fourpOnlyBtn, shuffleOnlyBtn, kidsOnlyBtn].forEach((b) => { if (b) { b.classList.remove("is-active"); b.setAttribute("aria-pressed", "false"); } });
root.querySelectorAll("[data-gear-filter]").forEach((b) => { const on = b.getAttribute("data-gear-filter") === "all"; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
root.querySelectorAll("[data-fam-filter]").forEach((b) => { const on = b.getAttribute("data-fam-filter") === "all"; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
applyFilter();
}
root.querySelector("#cv-reset-filters").addEventListener("click", resetAllFilters);
const resetEmpty = root.querySelector("#cv-reset-filters-empty");
if (resetEmpty) resetEmpty.addEventListener("click", resetAllFilters);

if (activeFam !== "all" || activeGear !== "all" || easyOnly || quickOnly) {
if (easyOnly) { easyBtn.classList.add("is-active"); easyBtn.setAttribute("aria-pressed", "true"); }
if (quickOnly) { quickBtn.classList.add("is-active"); quickBtn.setAttribute("aria-pressed", "true"); }
root.querySelectorAll("[data-fam-filter]").forEach((b) => { const on = b.getAttribute("data-fam-filter") === activeFam; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
root.querySelectorAll("[data-gear-filter]").forEach((b) => { const on = b.getAttribute("data-gear-filter") === activeGear; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
applyFilter();
}

const browseListBtn = root.querySelector("#browse-list-btn");
const browseShelfBtn = root.querySelector("#browse-shelf-btn");
const browseListEl = root.querySelector("#cv-browse-list");
function setBrowseMode(isShelf) {
  if (!browseListEl) return;
  browseListEl.classList.toggle("is-shelf", isShelf);
  if (browseShelfBtn) { browseShelfBtn.classList.toggle("is-active", isShelf); browseShelfBtn.setAttribute("aria-pressed", String(isShelf)); }
  if (browseListBtn) { browseListBtn.classList.toggle("is-active", !isShelf); browseListBtn.setAttribute("aria-pressed", String(!isShelf)); }
  try { localStorage.setItem("cv_browse_mode", isShelf ? "shelf" : "list"); } catch (_) {}
}
try { if (localStorage.getItem("cv_browse_mode") === "shelf") setBrowseMode(true); } catch (_) {}
if (browseListBtn) browseListBtn.addEventListener("click", () => setBrowseMode(false));
if (browseShelfBtn) browseShelfBtn.addEventListener("click", () => setBrowseMode(true));

const browseSortBtn = root.querySelector("#browse-sort-btn");
if (browseSortBtn && browseListEl) {
  const modes = [{ key: "az", label: "Sort: A–Z" }, { key: "playable", label: "Sort: Ready" }, { key: "era", label: "Sort: Era" }];
  let mIdx = 0;
  const rankStatus = (s) => (s === "ready" ? 0 : s === "substitute" ? 1 : 2);
  browseSortBtn.addEventListener("click", () => {
    mIdx = (mIdx + 1) % modes.length;
    const mode = modes[mIdx];
    browseSortBtn.textContent = mode.label;
    const items = Array.from(browseListEl.querySelectorAll(".vcard-wrap"));
    items.sort((a, b) => {
      if (mode.key === "playable") {
        const d = rankStatus(a.getAttribute("data-status")) - rankStatus(b.getAttribute("data-status"));
        if (d !== 0) return d;
      } else if (mode.key === "era") {
        const d = Number(a.getAttribute("data-year") || 2026) - Number(b.getAttribute("data-year") || 2026);
        if (d !== 0) return d;
      }
      return (a.getAttribute("data-name") || "").localeCompare(b.getAttribute("data-name") || "");
    });
    const frag = document.createDocumentFragment();
    items.forEach((el) => frag.appendChild(el));
    browseListEl.appendChild(frag);
  });
}

const browseSwipeBtn = root.querySelector("#browse-swipe-btn");
if (browseSwipeBtn) {
  browseSwipeBtn.addEventListener("click", () => {
    const visible = [];
    root.querySelectorAll(".vcard-wrap:not(.is-hidden)").forEach((w) => {
      const id = w.getAttribute("data-wrap-id");
      const v = variantsById.get(id);
      const r = resultsMap.get(id);
      if (v && r) visible.push({ v, res: r });
    });
    if (visible.length) launchSwipe(visible, 0);
  });
}
root.querySelectorAll("[data-peek]").forEach((btn) => {
  btn.addEventListener("click", (ev) => { ev.preventDefault(); ev.stopPropagation(); openShelfPeek(btn.getAttribute("data-peek")); });
});
const topBtn = root.querySelector("#cv-browse-top");
if (topBtn) topBtn.addEventListener("click", () => { if (typeof window.scrollTo === "function") window.scrollTo(0, 0); });
bindStarButtons(root);
}

function renderShortlist(root) {
  document.title = "Shortlist — Chess Variants";
  const resMap = new Map(window.CV.decide(inventory).map((r) => [r.id, r]));
  const items = Array.from(shortlist).map((id) => ({ v: variantsById.get(id), res: resMap.get(id) })).filter((x) => x.v && x.res);
  if (!items.length) {
    root.innerHTML = `
      <section class="club-card empty-state">
        <h1>Shortlist</h1>
        <p style="margin:8px 0 16px;">Heart variants on the deck to compare them here.</p>
        <div class="home-cta-row">
          <a href="#/" class="btn btn-primary">Deck</a>
          <a href="#/variants" class="btn btn-secondary">Browse</a>
        </div>
      </section>
    `;
    return;
  }
  const compareItems = items.slice(0, 3);
  const maxPlayers = Math.max(...items.map((x) => x.v.equipment.players.max));
  const maxSets = Math.max(...items.map((x) => x.v.equipment.standard_sets || 0));
  const maxTokens = Math.max(...items.map((x) => (x.v.equipment.tokens && x.v.equipment.tokens.count) || 0));
  const maxDice = Math.max(...items.map((x) => x.v.equipment.dice || 0));
  const boardsNeeded = Array.from(new Set(items.flatMap((x) => (x.v.equipment.boards || []).map((b) => `${b.count > 1 ? b.count + "× " : ""}${b.files}×${b.ranks}`))));

  root.innerHTML = `
    <div class="detail-calm-bar">
      <a href="#/" class="icon-btn" aria-label="Back">&larr;</a>
      <div class="detail-calm-title"><h1>Shortlist (${items.length})</h1></div>
      <button type="button" class="icon-btn" id="shortlist-clear" aria-label="Clear shortlist" title="Clear">&times;</button>
    </div>
    <div class="home-cta-row" style="margin-bottom:14px;">
      <button type="button" class="btn btn-primary" id="shortlist-swipe-btn">Swipe (${items.length})</button>
      <button type="button" class="btn btn-secondary" id="shortlist-pick-btn">Pick one</button>
      <button type="button" class="btn btn-secondary" id="shortlist-play-btn">Play random</button>
    </div>
    <div id="shortlist-spotlight"></div>
    <div class="variant-list" style="margin-bottom:14px;">
      ${items.map((x) => renderResultCard(x.v, x.res, false)).join("")}
    </div>
    ${compareItems.length >= 2 ? `
    <details class="calm-details">
      <summary>Compare (${compareItems.length})</summary>
      <div class="calm-details-body">
        <div class="compare-scroll">
          <table class="compare-table">
            <thead><tr><th></th>${compareItems.map((x) => `<th>${esc(x.v.name)}</th>`).join("")}</tr></thead>
            <tbody>
              <tr><td>Board</td>${compareItems.map((x) => `<td>${esc(shortBoardLabel(x.v))}</td>`).join("")}</tr>
              <tr><td>Time</td>${compareItems.map((x) => `<td>${x.v.minutes.min}–${x.v.minutes.max}m</td>`).join("")}</tr>
              <tr><td>Learn</td>${compareItems.map((x) => `<td>${x.v.difficulty.learn}/5</td>`).join("")}</tr>
              <tr><td>Depth</td>${compareItems.map((x) => `<td>${x.v.difficulty.depth}/5</td>`).join("")}</tr>
            </tbody>
          </table>
        </div>
      </div>
    </details>` : ""}
    <details class="calm-details">
      <summary>Bring to game night</summary>
      <div class="calm-details-body">
        <ul class="rule-list" style="margin-top:0;">
          <li><strong>Boards:</strong> ${boardsNeeded.length ? esc(boardsNeeded.join(", ")) : "None"}</li>
          <li><strong>Sets:</strong> ${maxSets} · <strong>Players:</strong> up to ${maxPlayers}</li>
          ${maxTokens > 0 ? `<li><strong>Tokens:</strong> ${maxTokens}</li>` : ""}
          ${maxDice > 0 ? `<li><strong>Dice:</strong> ${maxDice}</li>` : ""}
        </ul>
        <div class="share-row">
          <button type="button" class="btn btn-secondary" id="shortlist-share">Share link</button>
          <button type="button" class="btn btn-secondary" id="shortlist-copy-txt">Copy list</button>
          <button type="button" class="btn btn-secondary" id="shortlist-clear-all">Clear all</button>
        </div>
      </div>
    </details>
  `;
  const swBtn = root.querySelector("#shortlist-swipe-btn");
  if (swBtn) swBtn.addEventListener("click", () => launchSwipe(items, 0));
  const playRndBtn = root.querySelector("#shortlist-play-btn");
if (playRndBtn) {
  playRndBtn.addEventListener("click", () => {
    const pick = items[Math.floor(Math.random() * items.length)];
    if (pick) location.hash = "#/play/" + pick.id;
  });
}
const pickBtn = root.querySelector("#shortlist-pick-btn");
  if (pickBtn) pickBtn.addEventListener("click", () => {
    const picked = pickRandomFrom(items.map((x) => x.res));
    const slot = root.querySelector("#shortlist-spotlight");
    if (picked && slot) slot.innerHTML = renderSpotlightHTML(picked);
  });
  const clearBtn = root.querySelector("#shortlist-clear");
  if (clearBtn) clearBtn.addEventListener("click", () => { shortlist.clear(); saveShortlist(); renderShortlist(root); });
  const shareBtn = root.querySelector("#shortlist-share");
  if (shareBtn) shareBtn.addEventListener("click", () => copyShareLink("#/shortlist", shareBtn));
  const copyTxtBtn = (root.querySelector("#shortlist-clear-all") && root.querySelector("#shortlist-clear-all").addEventListener("click", () => { shortlist.clear(); saveShortlist(); updateShortlistBadge(); renderRoute(); }), root.querySelector("#shortlist-copy-txt"));
  if (copyTxtBtn) copyTxtBtn.addEventListener("click", () => {
    const txt = items.map((x) => `${x.v.name} (${shortBoardLabel(x.v)}, ${x.v.minutes.min}–${x.v.minutes.max}m)`).join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    copyTxtBtn.textContent = "Copied";
  });
  bindStarButtons(root, () => renderShortlist(root));
}

function renderPieceCountBarHTML(v) {
const eq = v.equipment;
const plc = (v.setup && v.setup.placement) || [];
let wCount = 0, bCount = 0, otherCount = 0;
if (plc.length > 0) {
for (const item of plc) {
if (item.c === "w") wCount++;
else if (item.c === "b") bCount++;
else otherCount++;
}
} else if (eq.pieces) {
const sumSide = (obj) => Object.values(obj || {}).reduce((a, n) => a + (Number(n) || 0), 0);
wCount = sumSide(eq.pieces.w);
bCount = sumSide(eq.pieces.b);
for (const k of Object.keys(eq.pieces)) {
if (k !== "w" && k !== "b") otherCount += sumSide(eq.pieces[k]);
}
const fairyPerSide = (eq.fairy || []).reduce((a, f) => a + (Number(f.per_side) || 0), 0);
if (wCount > 0 || bCount > 0) { wCount += fairyPerSide; bCount += fairyPerSide; }
}
const total = wCount + bCount + otherCount;
if (total === 0 && (!eq.boards || eq.boards.length === 0)) return "";
const boardLabel = eq.boards && eq.boards.length
? eq.boards.map((b) => `${b.count > 1 ? b.count + "× " : ""}${b.files}×${b.ranks} ${b.shape}`).join(", ")
: "No board";
const parts = [];
if (total > 0) {
parts.push(`<span><strong>${total}</strong> pieces on board</span>`);
if (otherCount > 0) {
parts.push(`<span>White ${wCount} · Black ${bCount} · Other ${otherCount}</span>`);
} else {
parts.push(`<span>White ${wCount} · Black ${bCount}</span>`);
}
}
parts.push(`<span>Board: <strong>${esc(boardLabel)}</strong></span>`);
return `<div class="piece-count-bar" aria-label="Piece count quick check">${parts.join("")}</div>`;
}
function renderVariantDetail(root, id) {
const v = variantsById.get(id);
if (!v) {
renderNotFound(root, `#/v/${id}`);
return;
}
recordRecent(v.id);
document.title = `${v.name} — Rules & Setup`;
const evalRes = window.CV.decide(inventory).find((r) => r.id === v.id);
const starred = shortlist.has(v.id);
const eq = v.equipment;
const boardsDesc =
eq.boards.length === 0
? "No board required"
: eq.boards
.map((b) => `${b.count > 1 ? b.count + "× " : ""}${b.files}×${b.ranks} ${b.shape} board`)
.join(", ");
const dotClass = evalRes && evalRes.status === "ready" ? "ready-dot--ready" : evalRes && evalRes.status === "substitute" ? "ready-dot--substitute" : "ready-dot--missing";
const pStr = eq.players.min === eq.players.max ? String(eq.players.min) : eq.players.min + "–" + eq.players.max;
const bShort = shortBoardLabel(v);
root.innerHTML = `
<div class="detail-calm-bar">
  <a href="#/variants" class="icon-btn" aria-label="Back">&larr;</a>
  <div class="detail-calm-title">
    <span class="ready-dot ${dotClass}" aria-hidden="true"></span>
    <h1>${esc(v.name)}</h1>
  </div>
  <a href="#/play/${esc(v.id)}" class="btn btn-primary" style="min-height:44px;padding:0 14px;font-size:0.9rem;">Play</a>
  <button type="button" class="icon-btn" data-star="${esc(v.id)}" aria-pressed="${starred ? "true" : "false"}" aria-label="${starred ? "Remove from shortlist" : "Add to shortlist"}">
    ${starSVG(starred)}
  </button>
</div>

<div class="detail-board-first" id="cv-board-frame">
  ${window.CVBoard.renderBoardSVG(v)}
</div>
<div id="cv-piece-inspector"></div>

${eq.boards.length > 0 ? `
<div class="detail-tool-strip" role="group" aria-label="Board tools">
  <button type="button" class="detail-tool-btn" id="cv-diff-board" aria-pressed="false">Diff</button>
  <button type="button" class="detail-tool-btn" id="cv-watch-setup">Watch</button>
  <button type="button" class="detail-tool-btn" id="cv-step-mode" aria-pressed="false">Steps</button>
  <button type="button" class="detail-tool-btn" id="cv-3d-board" aria-pressed="false">3D</button>
  <button type="button" class="detail-tool-btn" id="cv-flip-board" aria-pressed="false">Flip</button>
</div>` : ""}

<div class="diff-legend" id="cv-diff-legend" hidden>
  <span><i class="dl-swatch dl-ring"></i> Changed</span>
  <span><i class="dl-swatch dl-dash"></i> Removed</span>
  <span><i class="dl-swatch dl-arrow"></i> Moved</span>
  <span><i class="dl-swatch dl-extra"></i> Extra</span>
</div>
<div class="step-mode-bar" id="cv-step-bar" hidden>
  <div class="step-mode-readout" id="cv-step-readout"></div>
  <div class="step-mode-btns">
    <button type="button" class="btn btn-secondary" id="cv-step-prev">&larr; Back</button>
    <button type="button" class="btn btn-primary" id="cv-step-next">Next &rarr;</button>
  </div>
</div>

<div class="cv-stat-row" aria-label="Quick facts">
  <div class="cv-stats-group">
    <span class="cv-stat" title="Players"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="7" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><circle cx="17" cy="8" r="2.5"/><path d="M17 14a4 4 0 0 1 4 4v2"/></svg>${esc(pStr)}</span>
    <span class="cv-stat" title="Board"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>${esc(bShort)}</span>
    <span class="cv-stat" title="Duration"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${v.minutes.min}–${v.minutes.max}m</span>
  </div>
  ${renderFingerprintSVG(v, 46, false)}
</div>

${v.id === "chess960" ? `
<div class="c960-bar" id="c960-controls">
  <div style="flex:1;min-width:120px;"><div class="c960-num" id="c960-sp-label">#760</div></div>
  <button type="button" class="btn btn-primary" id="c960-random" style="min-height:44px;padding:8px 14px;">Shuffle</button>
  <button type="button" class="btn btn-secondary" id="c960-518" style="min-height:44px;padding:8px 12px;">#518</button>
  <details class="c960-readout-wrap"><summary aria-label="Show file by file back rank">a–h</summary><div class="c960-readout" id="c960-readout" aria-label="Back rank piece order"></div></details>
</div>` : v.id === "transcendental-chess" ? `
<div class="c960-bar" id="tc-controls">
  <div style="flex:1;min-width:120px;"><div class="c960-num" style="font-size:1rem;">Shuffle</div></div>
  <button type="button" class="btn btn-primary" id="tc-random" style="min-height:44px;padding:8px 14px;">Roll</button>
  <details class="c960-readout-wrap"><summary aria-label="Show file by file back ranks">a–h</summary><div class="c960-readout" id="tc-readout-b" aria-label="Black back rank"></div><div class="c960-readout" id="tc-readout-w" aria-label="White back rank"></div></details>
</div>` : ""}

${v.demo && v.demo.steps && v.demo.steps.length ? `
<section class="club-card demo-card" id="sec-demo">
  <div class="demo-head">
    <div>
      <h2 style="margin:0;">Rule in motion</h2>
      ${v.demo.caption ? `<p class="demo-caption">${esc(v.demo.caption)}</p>` : ""}
    </div>
    <button type="button" class="chip" id="cv-demo-toggle" aria-pressed="false">Autoplay</button>
  </div>
  <div class="board-frame" id="cv-demo-board"></div>
  <div class="demo-step-card" id="cv-demo-note" aria-live="polite"></div>
  <div class="demo-controls">
    <button type="button" class="btn btn-secondary demo-arrow-btn" id="cv-demo-prev" aria-label="Previous step">&larr; Prev</button>
    <div class="demo-dots" id="cv-demo-dots" aria-hidden="true">${v.demo.steps.map((_, i) => `<span class="demo-dot" data-dstep="${i}"></span>`).join("")}</div>
    <button type="button" class="btn btn-primary demo-arrow-btn" id="cv-demo-next" data-cv="demo-next" aria-label="Next step">Next &rarr;</button>
  </div>
</section>` : ""}

<details class="calm-details teach-details" id="sec-teach">
  <summary>Teach in 60 seconds</summary>
  <div class="calm-details-body">
    <ul class="rule-list" style="color:var(--ink-ivory);margin-top:0;">
      ${v.rules.changes.slice(0, 3).map((c) => `<li>${esc(c)}</li>`).join("")}
    </ul>
    ${v.rules.win && v.rules.win.length ? `<div class="vcard-needs" style="margin-top:10px;"><strong>Win:</strong> ${esc(v.rules.win[0])}</div>` : ""}
    <div style="margin-top:10px;"><button type="button" class="chip" id="cv-copy-rules" style="min-height:44px;padding:6px 12px;font-size:0.84rem;">Copy 60s rules</button></div>
  </div>
</details>

${v.rules.pieces && v.rules.pieces.length ? `
<details class="calm-details">
  <summary>Special pieces (${v.rules.pieces.length})</summary>
  <div class="calm-details-body">
    <div class="fairy-legend" style="margin-top:0;">
      ${v.rules.pieces.map((p) => `
      <div class="fairy-row">
        <div class="fairy-icon">${(() => {
          const duck = p.code === "D" && window.CVBoard.pieceKindsFor(v).D === "duck";
          return window.CVBoard.renderPieceSVG(p.code, duck ? "n" : "w", 40, v);
        })()}</div>
        <div><strong>${esc(p.name)}</strong><p style="margin:2px 0 0;font-size:0.9rem;">${esc(p.moves)}</p></div>
      </div>`).join("")}
    </div>
  </div>
</details>` : ""}

<details class="calm-details" id="sec-setup">
  <summary>Setup steps (${v.setup.steps.length})</summary>
  <div class="calm-details-body">
    ${renderPieceCountBarHTML(v)}
    <div class="setup-progress-row" style="margin-top:8px;"><span class="setup-progress-badge" id="cv-setup-progress" aria-live="polite">0 of ${v.setup.steps.length} placed</span></div>
    <ul class="setup-checklist">
      ${v.setup.steps.map((s, idx) => `<li><button type="button" class="setup-step-btn" data-setup-step="${idx}" aria-pressed="false"><span class="setup-check-box" aria-hidden="true"></span><span class="setup-step-text">${esc(s)}</span></button></li>`).join("")}
    </ul>
    <div class="chip-row" style="margin:10px 0 0;"><button type="button" class="chip" id="cv-copy-steps" style="min-height:44px;padding:6px 12px;font-size:0.84rem;">Copy steps</button>${v.setup.notation && v.setup.notation.value ? `<button type="button" class="chip" id="cv-copy-setup-fen" style="min-height:44px;padding:6px 12px;font-size:0.84rem;">Copy FEN</button>` : ""}<button type="button" class="chip" id="cv-share-setup-url" style="min-height:44px;padding:6px 12px;font-size:0.84rem;">Share link</button><button type="button" class="chip" id="cv-reset-steps" style="min-height:44px;padding:6px 12px;font-size:0.84rem;">Reset</button></div>
  </div>
</details>

<details class="calm-details" id="sec-equip">
  <summary>Equipment &amp; stand-ins</summary>
  <div class="calm-details-body">
    ${renderRegionalAdapterHTML(v)}
    ${evalRes ? `<div class="table-plan ${evalRes.status === "substitute" ? "table-plan--sub" : evalRes.status === "missing" ? "table-plan--miss" : ""}"><h3>${evalRes.status === "ready" ? "Ready on your table" : evalRes.status === "substitute" ? "Playable with stand-ins" : "Missing gear"}</h3>${evalRes.needs && evalRes.needs.length ? `<ul class="rule-list" style="margin:4px 0 0;color:var(--ink-ivory);">${evalRes.needs.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}</div>` : ""}
    <ul class="rule-list">
      <li><strong>Board:</strong> ${esc(boardsDesc)}</li>
      <li><strong>Sets:</strong> ${eq.standard_sets === 0 ? "None" : eq.standard_sets}</li>
      ${eq.tokens && eq.tokens.count > 0 ? `<li><strong>Tokens (${eq.tokens.count}):</strong> ${esc(eq.tokens.what)}</li>` : ""}
      ${eq.dice > 0 ? `<li><strong>Dice:</strong> ${eq.dice}</li>` : ""}
      ${eq.clock ? `<li><strong>Clock:</strong> Required</li>` : ""}
      ${eq.other && eq.other.length ? `<li><strong>Other:</strong> ${esc(eq.other.join("; "))}</li>` : ""}
    </ul>
    ${eq.alt_boards && eq.alt_boards.length ? `<p style="margin-top:10px;"><strong>Alt boards:</strong> ${eq.alt_boards.map((ab) => `${ab.files}×${ab.ranks} (${ab.how})`).join("; ")}</p>` : ""}
    ${eq.fairy && eq.fairy.length ? `<div style="margin-top:10px;"><strong>Stand-ins:</strong><ul class="rule-list">${eq.fairy.map((f) => `<li><strong>${esc(f.name)}:</strong> ${esc((f.substitutes || []).join(", "))}</li>`).join("")}</ul></div>` : ""}
    <div style="margin-top:10px;"><button type="button" class="chip" id="cv-copy-gear">Copy gear plan</button></div>
  </div>
</details>

<details class="calm-details" id="sec-rules">
  <summary>Full rules &amp; mistakes</summary>
  <div class="calm-details-body">
    <p style="color:var(--ink-ivory);">${esc(v.rules.summary)}</p>
    <h3 style="color:var(--brass-hi);margin:10px 0 6px;">How to win</h3>
    <ul class="rule-list" style="margin-bottom:12px;">${v.rules.win.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>
    ${v.rules.details.length >= 4 ? `<input type="search" id="cv-rules-filter" class="search-box" placeholder="Search rules…" aria-label="Filter rules details" style="margin:8px 0;">` : ""}
    <div id="cv-rules-details-list">${v.rules.details.map((d) => `<div class="detail-item"><h3>${esc(d.title)}</h3><p style="margin:0;">${esc(d.text)}</p></div>`).join("")}</div>
    ${v.rules.mistakes && v.rules.mistakes.length ? `<div class="brass-rule"></div><h3 style="color:#f2c872;margin-bottom:6px;">Common mistakes</h3><ul class="rule-list">${v.rules.mistakes.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
    <div class="brass-rule"></div>
    <p style="font-size:0.84rem;color:var(--ink-muted);margin:0;">Sources: ${v.sources.map((s) => `<a href="${esc(s.url)}" class="source-link" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`).join(" · ")}</p>
    <div style="margin-top:12px;"><a href="#/play/${esc(v.id)}" class="btn btn-secondary btn-block">Play ${esc(v.name)}</a></div>
  </div>
</details>

<details class="calm-details">
  <summary>Story &amp; lineage</summary>
  <div class="calm-details-body">
    <p style="font-size:0.88rem;color:var(--brass-hi);">${v.creator ? esc(v.creator) : "Traditional"}${v.year ? ` · ${v.year}` : ""}${v.origin ? ` · ${esc(v.origin)}` : ""}</p>
    <p>${esc(v.why_created)}</p>
    <p>${esc(v.sets_apart)}</p>
    ${renderLineageStripHTML(v)}
    <div style="margin-top:10px;"><button type="button" class="chip" id="cv-copy-link" style="min-height:44px;padding:6px 12px;font-size:0.84rem;">Copy link</button></div>
  </div>
</details>

${renderSeatCardHTML(v)}
${renderDiceKeyHTML(v)}
<div style="margin:12px 0;"><button type="button" class="btn btn-secondary btn-block" id="cv-print-variant">Print rules</button></div>
${renderRelatedVariantsHTML(v)}
`;
bindStarButtons(root);
let boardFlipped = false;
let customPlacement = null;
const frameEl = root.querySelector("#cv-board-frame");
const inspectorEl = root.querySelector("#cv-piece-inspector");
function bindPieceTaps() {
if (!frameEl || !inspectorEl) return;
frameEl.querySelectorAll(".cv-piece-tap").forEach((g) => {
g.addEventListener("click", () => {
const code = g.getAttribute("data-piece");
const color = g.getAttribute("data-color") || "w";
const info = getPieceInfo(v, code);
inspectorEl.innerHTML = `
<div class="piece-inspector" role="status" aria-live="polite">
<div class="fairy-icon">${window.CVBoard.renderPieceSVG(code, color, 34, v)}</div>
<div>
<strong>${esc(info.name)}</strong>
<p style="margin:2px 0 0;font-size:0.9rem;color:var(--ink-ivory);">${esc(info.moves)}</p>
${info.sub ? `<p style="margin:4px 0 0;font-size:0.84rem;color:var(--brass-hi);">Stand-in: ${esc(info.sub)}</p>` : ""}
</div>
</div>`;
});
});
}
bindPieceTaps();
let diffMode = false;
let stepActive = false;
let stepIdx = 0;
let watchTimer = null;
function getActivePlacement() {
  return customPlacement || (v.setup && v.setup.placement) || [];
}
function getRankGroups() {
  const pl = getActivePlacement();
  const byRank = new Map();
  pl.forEach((it) => {
    const m = /(\d+)$/.exec(it.sq || "");
    const r = m ? parseInt(m[1], 10) : 0;
    if (!byRank.has(r)) byRank.set(r, []);
    byRank.get(r).push(it);
  });
  return Array.from(byRank.entries()).sort((a, b) => a[0] - b[0]);
}
function redrawBoard(overridePlacement, dropRank) {
if (!frameEl) return;
frameEl.innerHTML = window.CVBoard.renderBoardSVG(v, {
flipped: boardFlipped,
diffMode,
dropRank,
placement: overridePlacement || customPlacement || undefined
});
bindPieceTaps();
}
const b3dBtn = root.querySelector("#cv-3d-board");
let mode3d = false;
if (b3dBtn && frameEl) {
  b3dBtn.addEventListener("click", () => {
    mode3d = !mode3d;
    b3dBtn.setAttribute("aria-pressed", mode3d ? "true" : "false");
    b3dBtn.textContent = mode3d ? "2D" : "3D";
    if (mode3d) {
      ensureBoard3DLoaded().then(() => {
        if (window.CVBoard3D && document.body.contains(frameEl)) {
          window.CVBoard3D.mount3DBoard(frameEl, v, getActivePlacement(), () => {
            mode3d = false;
            b3dBtn.setAttribute("aria-pressed", "false");
            b3dBtn.textContent = "3D";
            redrawBoard();
          });
        }
      }).catch(() => {
        mode3d = false;
        b3dBtn.setAttribute("aria-pressed", "false");
        b3dBtn.textContent = "3D";
        redrawBoard();
      });
    } else {
      redrawBoard();
    }
  });
}
const diffBtn = root.querySelector("#cv-diff-board");
const diffLegend = root.querySelector("#cv-diff-legend");
if (diffBtn) {
  diffBtn.addEventListener("click", () => {
    diffMode = !diffMode;
    diffBtn.setAttribute("aria-pressed", diffMode ? "true" : "false");
    if (diffLegend) diffLegend.hidden = !diffMode;
    redrawBoard();
  });
}
let watchSlow = false;
const watchSpeedBtn = root.querySelector("#cv-watch-speed");
if (watchSpeedBtn) {
  watchSpeedBtn.addEventListener("click", () => {
    watchSlow = !watchSlow;
    watchSpeedBtn.setAttribute("aria-pressed", watchSlow ? "true" : "false");
    watchSpeedBtn.classList.toggle("is-active", watchSlow);
    watchSpeedBtn.textContent = watchSlow ? "Slow" : "1×";
  });
}
const watchBtn = root.querySelector("#cv-watch-setup");
if (watchBtn) {
  watchBtn.addEventListener("click", () => {
    if (watchTimer) { clearInterval(watchTimer); watchTimer = null; }
    const groups = getRankGroups();
    if (!groups.length) return;
    let gIdx = 0;
    const acc = [];
    watchBtn.textContent = "Placing…";
    const stepDrop = () => {
      if (!document.body.contains(frameEl) || gIdx >= groups.length) {
        clearInterval(watchTimer); watchTimer = null;
        watchBtn.textContent = "Watch setup";
        redrawBoard();
        return;
      }
      const [rk, items] = groups[gIdx];
      items.forEach((it) => acc.push(it));
      redrawBoard(acc.slice(), rk);
      gIdx++;
    };
    stepDrop();
    watchTimer = setInterval(stepDrop, watchSlow ? 1050 : 520);
  });
}
const stepBtn = root.querySelector("#cv-step-mode");
const stepBar = root.querySelector("#cv-step-bar");
const stepReadout = root.querySelector("#cv-step-readout");
const stepPrev = root.querySelector("#cv-step-prev");
const stepNext = root.querySelector("#cv-step-next");
function renderStepState() {
  const groups = getRankGroups();
  if (!groups.length || !stepBar) return;
  stepIdx = Math.max(0, Math.min(groups.length - 1, stepIdx));
  const acc = [];
  for (let i = 0; i <= stepIdx; i++) groups[i][1].forEach((it) => acc.push(it));
  const [rk, curItems] = groups[stepIdx];
  const sorted = curItems.slice().sort((a, b) => a.sq.localeCompare(b.sq));
  const desc = sorted.map((it) => `${it.sq}:${it.p}`).join(" · ");
  stepReadout.innerHTML = `<strong>Step ${stepIdx + 1} of ${groups.length} — Rank ${rk}</strong><span>${esc(desc)}</span>`;
  stepPrev.disabled = stepIdx === 0;
  stepNext.textContent = stepIdx === groups.length - 1 ? "Done (show all)" : "Next rank →";
  redrawBoard(acc, rk);
}
if (stepBtn && stepBar) {
  stepBtn.addEventListener("click", () => {
    if (watchTimer) { clearInterval(watchTimer); watchTimer = null; }
    stepActive = !stepActive;
    stepBtn.setAttribute("aria-pressed", stepActive ? "true" : "false");
    stepBar.hidden = !stepActive;
    if (stepActive) { stepIdx = 0; renderStepState(); }
    else redrawBoard();
  });
  stepPrev.addEventListener("click", () => { if (stepIdx > 0) { stepIdx--; renderStepState(); } });
  stepNext.addEventListener("click", () => {
    const groups = getRankGroups();
    if (stepIdx < groups.length - 1) { stepIdx++; renderStepState(); }
    else { stepActive = false; stepBtn.setAttribute("aria-pressed", "false"); stepBar.hidden = true; redrawBoard(); }
  });
}
root.querySelectorAll("[data-jump]").forEach((btn) => {
btn.addEventListener("click", () => {
const target = document.getElementById(btn.getAttribute("data-jump"));
if (target && typeof target.scrollIntoView === "function") {
target.scrollIntoView({ behavior: "smooth", block: "start" });
}
});
});

if (v.demo && v.demo.steps && v.demo.steps.length) {
  const dBoard = root.querySelector("#cv-demo-board");
  const dNote = root.querySelector("#cv-demo-note");
  const dToggle = root.querySelector("#cv-demo-toggle");
  const dPrev = root.querySelector("#cv-demo-prev");
  const dNext = root.querySelector("#cv-demo-next");
  const dDots = root.querySelectorAll("[data-dstep]");
  let dIdx = 0;
  let dPlaying = false;
  let dTimer = null;

  function renderDemoFrame() {
    if (!dBoard || !document.body.contains(dBoard)) {
      if (dTimer) clearInterval(dTimer);
      return;
    }
    const sim = simulateDemoAt(v, dIdx);
    dBoard.innerHTML = window.CVBoard.renderBoardSVG(v, { placement: sim.placement, highlights: sim.highlights });
    const st = v.demo.steps[dIdx];
    const mvTag = st.from && st.to ? `<span class="demo-move-pill">${esc(st.from)} &rarr; ${esc(st.to)}</span>` : (st.to ? `<span class="demo-move-pill">Drop ${esc(st.to)}</span>` : "");
    dNote.innerHTML = `<div class="demo-step-meta"><span class="demo-step-num">Step ${dIdx + 1} of ${v.demo.steps.length}</span>${mvTag}</div><p class="demo-step-body">${esc(st.note || "")}</p>`;
    dDots.forEach((dot, i) => dot.classList.toggle("is-active", i === dIdx));
  }
  function stopLoop() {
    dPlaying = false;
    if (dTimer) { clearInterval(dTimer); dTimer = null; }
    if (dToggle) { dToggle.textContent = "Autoplay"; dToggle.setAttribute("aria-pressed", "false"); }
  }
  function startLoop() {
    if (dTimer) clearInterval(dTimer);
    if (!dPlaying) return;
    dTimer = setInterval(() => {
      if (!document.body.contains(dBoard)) { clearInterval(dTimer); return; }
      dIdx = (dIdx + 1) % v.demo.steps.length;
      renderDemoFrame();
    }, 2400);
  }
  if (dToggle) {
    dToggle.textContent = "Autoplay";
    dToggle.setAttribute("aria-pressed", "false");
    dToggle.addEventListener("click", () => {
      dPlaying = !dPlaying;
      dToggle.textContent = dPlaying ? "Pause" : "Autoplay";
      dToggle.setAttribute("aria-pressed", dPlaying ? "true" : "false");
      if (dPlaying) startLoop();
      else if (dTimer) { clearInterval(dTimer); dTimer = null; }
    });
  }
  if (dPrev) dPrev.addEventListener("click", () => { stopLoop(); dIdx = (dIdx - 1 + v.demo.steps.length) % v.demo.steps.length; renderDemoFrame(); });
  if (dNext) dNext.addEventListener("click", () => { stopLoop(); dIdx = (dIdx + 1) % v.demo.steps.length; renderDemoFrame(); });
  renderDemoFrame();
}

const copyGearBtn = root.querySelector("#cv-copy-gear");
if (copyGearBtn) {
copyGearBtn.addEventListener("click", () => {
const parts = [`${v.name} — Equipment & Stand-Ins`, `Board: ${boardsDesc}`, `Standard sets: ${eq.standard_sets}`];
if (eq.tokens && eq.tokens.count > 0) parts.push(`Tokens (${eq.tokens.count}): ${eq.tokens.what}`);
if (eq.dice > 0) parts.push(`Dice: ${eq.dice}`);
if (eq.fairy && eq.fairy.length) parts.push("Stand-ins: " + eq.fairy.map((f) => `${f.name} = ${(f.substitutes || [])[0] || "marker"}`).join("; "));
if (eq.notes) parts.push(`Tip: ${eq.notes}`);
copyText(parts.join("\n"), copyGearBtn, "Gear copied!");
});
}
const printVarBtn = root.querySelector("#cv-print-variant");
if (printVarBtn) printVarBtn.addEventListener("click", () => { if (typeof window.print === "function") window.print(); });
const rulesFilterEl = root.querySelector("#cv-rules-filter");
if (rulesFilterEl) {
  rulesFilterEl.addEventListener("input", () => {
    const q = (rulesFilterEl.value || "").trim().toLowerCase();
    root.querySelectorAll("#cv-rules-details-list .detail-item").forEach((el) => {
      el.hidden = !!q && !el.textContent.toLowerCase().includes(q);
    });
  });
}
const copyFenBtn = root.querySelector("#cv-copy-fen");
if (copyFenBtn && v.setup && v.setup.notation && v.setup.notation.value) {
  copyFenBtn.addEventListener("click", () => {
    const val = v.setup.notation.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(() => {
        copyFenBtn.textContent = "Copied!";
        setTimeout(() => { copyFenBtn.textContent = "Copy " + (v.setup.notation.type || "FEN").toUpperCase(); }, 1800);
      }).catch(() => {});
    }
  });
}
const copyLinkBtn = root.querySelector("#cv-copy-link");
if (copyLinkBtn) {
  copyLinkBtn.addEventListener("click", () => {
    const url = location.href.split("#")[0] + "#/v/" + v.id;
    copyText(url, copyLinkBtn, "Copied!");
  });
}
const resetStepsBtn = root.querySelector("#cv-reset-steps");
if (resetStepsBtn) {
  resetStepsBtn.addEventListener("click", () => {
    const stepBtns = root.querySelectorAll("[data-setup-step]");
    stepBtns.forEach((b) => b.setAttribute("aria-pressed", "false"));
    const prog = root.querySelector("#cv-setup-progress");
    if (prog) prog.textContent = "0 of " + stepBtns.length + " placed";
  });
}
const copySetupFenBtn = root.querySelector("#cv-copy-setup-fen");
if (copySetupFenBtn && v.setup.notation && v.setup.notation.value) {
  copySetupFenBtn.addEventListener("click", () => {
    copyText(v.setup.notation.value, copySetupFenBtn, "FEN copied!");
  });
}
const shareSetupBtn = root.querySelector("#cv-share-setup-url");
if (shareSetupBtn) {
  shareSetupBtn.addEventListener("click", () => {
    const shareUrl = window.location.href.split("#")[0] + "#/v/" + v.id;
    copyText(shareUrl, shareSetupBtn, "Link copied!");
  });
}
const copyStepsBtn = root.querySelector("#cv-copy-steps");
if (copyStepsBtn) {
  copyStepsBtn.addEventListener("click", () => {
    const txt = v.name + " setup:\n" + v.setup.steps.map((s, i) => (i + 1) + ". " + s).join("\n");
    copyText(txt, copyStepsBtn, "Copied!");
  });
}
const copyRulesBtn = root.querySelector("#cv-copy-rules");
if (copyRulesBtn) {
copyRulesBtn.addEventListener("click", () => {
const text = `${v.name} — ${v.tagline}\n\nQuick Rules: ${v.rules.summary}\n\nKey Changes:\n- ${v.rules.changes.join("\n- ")}\n\nFull setup & diagram: ${window.location.href}`;
const orig = copyRulesBtn.textContent;
function ok() {
copyRulesBtn.textContent = "Copied!";
setTimeout(() => { copyRulesBtn.textContent = orig; }, 1800);
}
if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(text).then(ok).catch(() => {});
}
});
}
const flipBtn = root.querySelector("#cv-flip-board");
if (flipBtn) {
flipBtn.addEventListener("click", () => {
boardFlipped = !boardFlipped;
flipBtn.setAttribute("aria-pressed", boardFlipped ? "true" : "false");
flipBtn.textContent = boardFlipped ? "Black at bottom" : "Flip board";
redrawBoard();
});
}
if (v.id === "chess960") {
const spLabel = root.querySelector("#c960-sp-label");
const readout = root.querySelector("#c960-readout");
const files = "abcdefgh";
function apply960(num) {
const gen = window.CVBoard.chess960FromNumber(num);
customPlacement = gen.placement;
if (spLabel) spLabel.textContent = `#${gen.spNumber}${gen.spNumber === 518 ? " (Classical)" : ""}`;
if (readout) {
readout.innerHTML = gen.backRank
.map((pc, i) => `<div class="c960-cell"><span>${files[i]}</span><strong>${pc}</strong></div>`)
.join("");
}
redrawBoard();
}
apply960(760);
const randBtn = root.querySelector("#c960-random");
if (randBtn) {
randBtn.addEventListener("click", () => apply960(Math.floor(Math.random() * 960)));
}
const c518Btn = root.querySelector("#c960-518");
if (c518Btn) {
c518Btn.addEventListener("click", () => apply960(518));
}
}
if (v.id === "transcendental-chess") {
const rb = root.querySelector("#tc-readout-b");
const rw = root.querySelector("#tc-readout-w");
const files = "abcdefgh";
function applyTC() {
const gen = window.CVBoard.randomTranscendental();
customPlacement = gen.placement;
if (rb) rb.innerHTML = gen.bRank.map((pc, i) => `<div class="c960-cell"><span>${files[i]}8</span><strong>${pc}</strong></div>`).join("");
if (rw) rw.innerHTML = gen.wRank.map((pc, i) => `<div class="c960-cell"><span>${files[i]}1</span><strong>${pc}</strong></div>`).join("");
redrawBoard();
}
applyTC();
const tcBtn = root.querySelector("#tc-random");
if (tcBtn) tcBtn.addEventListener("click", applyTC);
}
root.querySelectorAll("[data-setup-step]").forEach((btn) => {
btn.addEventListener("click", () => {
const done = btn.getAttribute("aria-pressed") === "true";
btn.setAttribute("aria-pressed", done ? "false" : "true");
const box = btn.querySelector(".setup-check-box");
if (box) box.textContent = done ? "" : "✓";
const progEl = root.querySelector("#cv-setup-progress");
if (progEl) {
const allBtns = root.querySelectorAll("[data-setup-step]");
const doneCount = Array.from(allBtns).filter((b) => b.getAttribute("aria-pressed") === "true").length;
progEl.textContent = doneCount === allBtns.length ? "Board ready — let's play!" : `${doneCount} of ${allBtns.length} placed`;
progEl.classList.toggle("is-done", doneCount === allBtns.length);
}
});
});
}
function renderPiecesGlossary(root) {
document.title = "Fairy & Regional Piece Glossary — Chess Variants";
const byName = new Map();
for (const v of variants) {
const rulePieces = (v.rules && v.rules.pieces) || [];
const eqFairy = (v.equipment && v.equipment.fairy) || [];
for (const rp of rulePieces) {
const key = rp.name.toLowerCase();
const eqMatch = eqFairy.find((f) => f.code === rp.code);
if (!byName.has(key)) {
byName.set(key, {
code: rp.code,
name: rp.name,
moves: rp.moves,
betza: rp.betza || "",
subs: eqMatch && eqMatch.substitutes ? eqMatch.substitutes : [],
variants: [],
vobj: v
});
}
const entry = byName.get(key);
if (!entry.variants.some((x) => x.id === v.id)) {
entry.variants.push({ id: v.id, name: v.name });
}
}
}
const list = Array.from(byName.values()).sort((a, b) => a.name.localeCompare(b.name));
root.innerHTML = `
<a href="#/variants" class="back-link">← Back to Catalog</a>
<span class="eyebrow">Rules Reference</span>
<h1>Piece Glossary (${list.length})</h1>
<p>Every non-standard fairy and regional piece across our ${variants.length} variants, with movement rules and table stand-ins.</p>
<input type="search" id="cv-glossary-search" class="search-box" placeholder="Filter pieces (e.g. Cannon, Camel, Hawk, Duck)..." aria-label="Filter piece glossary">
<div class="variant-list" id="cv-glossary-list">
${list
.map(
(p) => `
<div class="club-card" style="margin-bottom:0;" data-gloss-item="${esc((p.name + " " + p.moves + " " + p.variants.map((x) => x.name).join(" ")).toLowerCase())}">
<div class="fairy-row" style="padding:0;background:none;border:none;">
<div style="display:flex;flex-direction:column;align-items:center;gap:6px;flex-shrink:0;">
<div class="fairy-icon">${window.CVBoard.renderPieceSVG(p.code, p.code === "D" && window.CVBoard.pieceKindsFor(p.vobj).D === "duck" ? "n" : "w", 36, p.vobj)}</div>
${p.betza ? window.CVBoard.renderMoveMiniSVG(p.betza, p.code) : ""}
</div>
<div>
<h2 style="font-size:1.18rem;margin-bottom:4px;">${esc(p.name)}</h2>
<p style="margin:0 0 6px;color:var(--ink-ivory);font-size:0.95rem;">${esc(p.moves)}</p>
${
p.subs.length
? `<p style="margin:0;font-size:0.86rem;color:var(--brass-hi);"><strong>Stand-ins:</strong> ${esc(p.subs.join(", "))}</p>`
: ""
}
<div class="glossary-links">
${p.variants.map((v) => `<a href="#/v/${esc(v.id)}" class="glossary-pill">${esc(v.name)} →</a>`).join("")}
</div>
</div>
</div>
</div>`
)
.join("")}
</div>
`;
}
function renderTimeline(root) {
document.title = "History & Family Tree — Chess Variants";
const eras = [
{ title: "Ancient & Medieval Roots (550–1599)", items: [] },
{ title: "17th–19th Century Classics (1600–1899)", items: [] },
{ title: "20th Century Innovations (1900–1999)", items: [] },
{ title: "21st Century Modern Variants (2000+)", items: [] },
{ title: "Traditional & Collective Club Variants", items: [] }
];
for (const v of variants) {
if (v.year == null) eras[4].items.push(v);
else if (v.year < 1600) eras[0].items.push(v);
else if (v.year < 1900) eras[1].items.push(v);
else if (v.year < 2000) eras[2].items.push(v);
else eras[3].items.push(v);
}
eras.forEach((e) => e.items.sort((a, b) => (a.year || 9999) - (b.year || 9999) || a.name.localeCompare(b.name)));
root.innerHTML = `
<a href="#/variants" class="back-link">← Back to Catalog</a>
<span class="eyebrow">1,500 Years of Chess</span>
<h1>Variant Timeline (${variants.length})</h1>
<p>Trace how 6th-century Indian Chaturanga branched into regional traditions, medieval grand boards, and modern club twists.</p>
<div class="chip-row" role="group" aria-label="Filter by era">
<button type="button" class="chip is-active" data-era-filter="all" aria-pressed="true">All eras</button>
${eras.map((e, idx) => `<button type="button" class="chip" data-era-filter="${idx}" aria-pressed="false">${esc(e.title.split(" (")[0])}</button>`).join("")}
</div>
${eras
.filter((e) => e.items.length > 0)
.map(
(era, idx) => `
<section data-era-sec="${idx}">
<h2>${esc(era.title)}</h2>
<div class="timeline-list">
${era.items
.map(
(v) => `
<a href="#/v/${esc(v.id)}" class="timeline-item">
<div>
<span class="timeline-year">${v.year ? v.year : "Trad."}</span>
<strong>${esc(v.name)}</strong>
<span style="font-size:0.82rem;color:var(--ink-muted);margin-left:6px;">(${esc(formatFamily(v.family))})</span>
</div>
<p style="margin:4px 0 0;font-size:0.88rem;color:var(--ink-soft);">${esc(v.origin || v.tagline)}</p>
</a>`
)
.join("")}
</div>
</section>`
)
.join("")}
`;
root.querySelectorAll("[data-era-filter]").forEach((btn) => {
btn.addEventListener("click", () => {
const pick = btn.getAttribute("data-era-filter");
root.querySelectorAll("[data-era-filter]").forEach((b) => {
const on = b === btn;
b.classList.toggle("is-active", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
root.querySelectorAll("[data-era-sec]").forEach((sec) => {
sec.classList.toggle("is-hidden", pick !== "all" && sec.getAttribute("data-era-sec") !== pick);
});
});
});
}
function renderPrintBoards(root) {
document.title = "Printable Odd Boards & Stand-In Labels — Chess Variants";
const templates = [
{ id: "10x8", label: "10×8 (Capablanca / Gothic)", mock: { name: "10×8 Board", equipment: { boards: [{ shape: "square", files: 10, ranks: 8, count: 1 }] }, setup: { placement: [] } } },
{ id: "10x10", label: "10×10 (Grand / Omega)", mock: { name: "10×10 Board", equipment: { boards: [{ shape: "square", files: 10, ranks: 10, count: 1 }] }, setup: { placement: [] } } },
{ id: "9x10", label: "9×10 Points (Xiangqi / Janggi)", mock: { name: "9×10 Points Board", equipment: { boards: [{ shape: "points", files: 9, ranks: 10, count: 1 }] }, setup: { placement: [] } } },
{ id: "9x9", label: "9×9 (Shogi)", mock: { name: "9×9 Shogi Board", equipment: { boards: [{ shape: "square", files: 9, ranks: 9, count: 1 }] }, setup: { placement: [] } } },
{ id: "hex91", label: "91-Hex (Gliński / McCooey)", mock: { name: "91-Hex Board", equipment: { boards: [{ shape: "hex", files: 11, ranks: 11, count: 1 }] }, setup: { placement: [] } } },
{ id: "circ", label: "Circular (4×16 Rings)", mock: { name: "Circular Chess Board", equipment: { boards: [{ shape: "circular", files: 16, ranks: 4, count: 1 }] }, setup: { placement: [] } } }
];
let selected = templates[0];
const cutTokens = [
{ kind: "archbishop", name: "Archbishop" }, { kind: "chancellor", name: "Chancellor" },
{ kind: "archbishop", name: "Hawk" }, { kind: "chancellor", name: "Elephant (Seirawan)" },
{ code: "D", name: "Duck" }, { kind: "amazon", name: "Maharajah" },
{ code: "G", set: "shogi", name: "Gold Gen." }, { code: "S", set: "shogi", name: "Silver Gen." }
];
function paint() {
root.innerHTML = `
<a href="#/decide" class="back-link">← Back to Decider</a>
<span class="eyebrow">Table Rescue Kit</span>
<h1>Printable Boards &amp; Stand-In Tokens</h1>
<p class="no-print">Missing a 10×8, 9×10, or 91-hex board? Pick a grid below and print a clean sheet right from your browser.</p>
<div class="chip-row no-print">
${templates
.map(
(t) => `<button type="button" class="chip" data-print-tpl="${t.id}" aria-pressed="${
t.id === selected.id ? "true" : "false"
}">${esc(t.label)}</button>`
)
.join("")}
</div>
<div class="no-print" style="margin-bottom:14px;">
<button type="button" class="btn btn-primary btn-block" id="cv-do-print">Print this sheet</button>
</div>
<section class="club-card">
<h2 style="margin-bottom:10px;">${esc(selected.label)}</h2>
<div class="board-frame">
${window.CVBoard.renderBoardSVG(selected.mock)}
</div>
</section>
<section class="club-card">
<h2>Cut-Out Stand-In Tokens</h2>
<p style="font-size:0.88rem;">Tape onto coins, bottle caps, or checkers for fairy and regional pieces.</p>
<div class="token-sheet">
${cutTokens
.map(
(t) => `
<div class="token-cut">
${t.kind ? window.CVBoard.renderKindSVG(t.kind, "w", 28) : window.CVBoard.renderPieceSVG(t.code, t.code === "D" ? "n" : "w", 28, t.set)}
<strong>${esc(t.name)}</strong>
</div>`
)
.join("")}
</div>
</section>
`;
root.querySelectorAll("[data-print-tpl]").forEach((btn) => {
btn.addEventListener("click", () => {
const hit = templates.find((t) => t.id === btn.getAttribute("data-print-tpl"));
if (hit) { selected = hit; paint(); }
});
});
const printBtn = root.querySelector("#cv-do-print");
if (printBtn) printBtn.addEventListener("click", () => { if (typeof window.print === "function") window.print(); });
}
paint();
}
function renderNotFound(root, badHash) {
document.title = "Not Found — Chess Variants";
root.innerHTML = `
<section class="club-card empty-state">
  <h1>Off the board</h1>
  <p style="margin:8px 0 18px;">Nothing on that square.</p>
  <div class="home-cta-row">
    <a href="#/" class="btn btn-primary">Home</a>
    <a href="#/variants" class="btn btn-secondary">Browse</a>
  </div>
</section>
`;
}

let fullVariantsLoaded = false;
let fullVariantsPromise = null;
function expandCompactPlacement(list) {
  list.forEach((v) => {
    if (v.setup && typeof v.setup.pl === "string" && !Array.isArray(v.setup.placement)) {
      v.setup.placement = v.setup.pl ? v.setup.pl.split(",").map((tok) => {
        const parts = tok.split(":");
        return { sq: parts[0], p: parts[1], c: parts[2] };
      }) : [];
    }
  });
  return list;
}
function ensureFullVariantsLoaded() {
  if (fullVariantsLoaded) return Promise.resolve();
  if (fullVariantsPromise) return fullVariantsPromise;
  fullVariantsPromise = fetch("data/variants.json", { cache: "no-cache" })
    .then((resp) => {
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      return resp.json();
    })
    .then((json) => {
      const full = Array.isArray(json.variants) ? json.variants : [];
      variants = full;
      variantsById = new Map(variants.map((v) => [v.id, v]));
      window.CV.setVariants(variants);
      fullVariantsLoaded = true;
    })
    .catch((err) => {
      fullVariantsPromise = null;
      throw err;
    });
  return fullVariantsPromise;
}
let swipeLoadPromise = null;
function ensureSwipeLoaded() {
  if (window.CVSwipe) return Promise.resolve();
  if (swipeLoadPromise) return swipeLoadPromise;
  swipeLoadPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "js/swipe.js";
    s.onload = () => resolve();
    s.onerror = () => { swipeLoadPromise = null; reject(new Error("Failed to load js/swipe.js")); };
    document.head.appendChild(s);
  });
  return swipeLoadPromise;
}
function launchSwipe(entries, startIndex) {
  ensureSwipeLoaded().then(() => {
    if (window.CVSwipe) {
      window.CVSwipe.openSwipeViewer(entries, startIndex || 0, {
        isStarred: (id) => shortlist.has(id),
        onToggleStar: (id) => {
          toggleShortlist(id);
          const on = shortlist.has(id);
          document.querySelectorAll(`[data-star="${CSS.escape(id)}"]`).forEach((btn) => {
            btn.setAttribute("aria-pressed", on ? "true" : "false");
            btn.innerHTML = starSVG(on);
          });
          return on;
        },
      });
    }
  }).catch(() => {});
}
let board3dLoadPromise = null;
function ensureBoard3DLoaded() {
  if (window.CVBoard3D) return Promise.resolve();
  if (board3dLoadPromise) return board3dLoadPromise;
  board3dLoadPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "js/board3d.js";
    s.onload = () => resolve();
    s.onerror = () => { board3dLoadPromise = null; reject(new Error("Failed to load js/board3d.js")); };
    document.head.appendChild(s);
  });
  return board3dLoadPromise;
}
let cameraLabLoadPromise = null;
function ensureCameraLabLoaded() {
  if (window.CVCameraLab) return Promise.resolve();
  if (cameraLabLoadPromise) return cameraLabLoadPromise;
  cameraLabLoadPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "js/camera-lab.js";
    s.onload = () => resolve();
    s.onerror = () => { cameraLabLoadPromise = null; reject(new Error("Failed to load js/camera-lab.js")); };
    document.head.appendChild(s);
  });
  return cameraLabLoadPromise;
}
let lineupLoadPromise = null;
function ensureLineupLoaded() {
  if (window.CVLineup) return Promise.resolve();
  if (lineupLoadPromise) return lineupLoadPromise;
  lineupLoadPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "js/lineup-lab.js";
    s.onload = () => resolve();
    s.onerror = () => { lineupLoadPromise = null; reject(new Error("Failed to load js/lineup-lab.js")); };
    document.head.appendChild(s);
  });
  return lineupLoadPromise;
}
let deciderViewMode = "tabletop";
let tabletopLoadPromise = null;
function ensureTabletopLoaded() {
  if (window.CVTabletop) return Promise.resolve();
  if (tabletopLoadPromise) return tabletopLoadPromise;
  tabletopLoadPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "js/tabletop.js";
    s.onload = () => resolve();
    s.onerror = () => { tabletopLoadPromise = null; reject(new Error("Failed to load js/tabletop.js")); };
    document.head.appendChild(s);
  });
  return tabletopLoadPromise;
}
let atlasLoadPromise = null;
function ensureAtlasLoaded() {
  if (window.CVAtlas) return Promise.resolve();
  if (atlasLoadPromise) return atlasLoadPromise;
  atlasLoadPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "js/pieces-atlas.js";
    s.onload = () => resolve();
    s.onerror = () => { atlasLoadPromise = null; reject(new Error("Failed to load js/pieces-atlas.js")); };
    document.head.appendChild(s);
  });
  return atlasLoadPromise;
}
let treeLoadPromise = null;
function ensureTreeLoaded() {
  if (window.CVTree) return Promise.resolve();
  if (treeLoadPromise) return treeLoadPromise;
  treeLoadPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "js/tree.js";
    s.onload = () => resolve();
    s.onerror = () => { treeLoadPromise = null; reject(new Error("Failed to load js/tree.js")); };
    document.head.appendChild(s);
  });
  return treeLoadPromise;
}
function renderLab(root) {
  document.title = "Moonshot Lab — Chess Variants";
  root.innerHTML = `
    <section class="club-card">
      <span class="eyebrow">Work in Progress</span>
      <h1>Moonshot Lab</h1>
      <p>Visual experiments built for phone-first chess nights before graduating to the main navigation.</p>
      <div class="lab-grid">
        <a href="#/lab/tree" class="lab-card">
          <div class="lab-card-top">
            <span class="vcard-title">Evolution Tree</span>
            <span class="tier-badge tier-badge--ready">Live in nav</span>
          </div>
          <p class="vcard-tagline">Zoomable, pannable family tree from 6th-century Chaturanga to today—with playable glow and ancestry search.</p>
        </a>
        <a href="#/variants" class="lab-card">
          <div class="lab-card-top">
            <span class="vcard-title">Setup at a Glance + Morphing Swipe</span>
            <span class="tier-badge tier-badge--ready">Live</span>
          </div>
          <p class="vcard-tagline">Real-proportion mini boards on every card and FLIP piece-morphing swipe viewer.</p>
        </a>
        <a href="#/lab/lineup" class="lab-card">
          <div class="lab-card-top">
            <span class="vcard-title">3D Piece Lineup</span>
            <span class="tier-badge tier-badge--substitute">Experimental Lab</span>
          </div>
          <p class="vcard-tagline">Every 3D piece model on a slow turntable, kitbashed from shared turned parts. Tap one to compare it with its render.</p>
        </a>
        <a href="#/lab/camera" class="lab-card">
          <div class="lab-card-top">
            <span class="vcard-title">Camera Setup Overlay</span>
            <span class="tier-badge tier-badge--substitute">Experimental Lab</span>
          </div>
          <p class="vcard-tagline">Point your phone camera at a real board, drag 4 corners to align, and place pieces into local-only glowing ghosts.</p>
        </a>
      </div>
    </section>
  `;
}
function renderTreeRoute(root) {
  document.title = "Evolution Tree — Chess Variants";
  const results = window.CV.decide(inventory);
  let focusId = null;
  try {
    const hRaw = (window.location.hash || "").replace(/^#/, "");
    const qPos = hRaw.indexOf("?");
    if (qPos >= 0) focusId = new URLSearchParams(hRaw.slice(qPos + 1)).get("focus");
  } catch (_) {}
  window.CVTree.renderTreeView(root, variants, results, focusId ? { focusId } : {});
}
let boardLoadPromise = null;
function ensureBoardLoaded() {
if (window.CVBoard) return Promise.resolve();
if (boardLoadPromise) return boardLoadPromise;
boardLoadPromise = new Promise((resolve, reject) => {
const s = document.createElement("script");
s.src = "js/board.js";
s.onload = () => resolve();
s.onerror = () => { boardLoadPromise = null; reject(new Error("Failed to load js/board.js")); };
document.head.appendChild(s);
});
return boardLoadPromise;
}
let playLoadPromise = null;
function ensurePlayLoaded() {
  if (window.CVPlay) return Promise.resolve();
  if (playLoadPromise) return playLoadPromise;
  playLoadPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "js/play.js";
    s.onload = () => resolve();
    s.onerror = () => { playLoadPromise = null; reject(new Error("Failed to load js/play.js")); };
    document.head.appendChild(s);
  });
  return playLoadPromise;
}
function renderCurrentRoute() {
const root = document.getElementById("app-root");
if (!root) return;
const staleSheet = document.getElementById("cv-active-sheet");
if (staleSheet) staleSheet.remove();
if (dataError) {
root.innerHTML = `<section class="club-card"><h1>Could not load variants</h1><p>${esc(dataError)}</p></section>`;
return;
}
if (!dataLoaded) {
root.innerHTML = `<section class="club-card"><p>Setting up the board…</p></section>`;
return;
}
applyHashQueryParams();
const route = getRoute();
updateNavActive(route.view);
const needsFull = route.view === "variant" || route.view === "pieces" || route.view === "print" || route.view === "play";
if (needsFull && !fullVariantsLoaded) {
root.innerHTML = `<section class="club-card"><p>Loading full rules…</p></section>`;
ensureFullVariantsLoaded().then(() => renderCurrentRoute()).catch(() => {
root.innerHTML = `<section class="club-card"><h1>Could not load full rules</h1><p>Please reload the page.</p></section>`;
});
return;
}
const needsBoard = route.view === "variant" || route.view === "pieces" || route.view === "print" || route.view === "play";
if (needsBoard && !window.CVBoard) {
root.innerHTML = `<section class="club-card"><p>Drawing the board…</p></section>`;
ensureBoardLoaded().then(() => renderCurrentRoute()).catch(() => {
root.innerHTML = `<section class="club-card"><h1>Board renderer unavailable</h1><p>Please reload the page.</p></section>`;
});
return;
}
const needsTree = route.view === "tree" || (route.view === "lab-exp" && route.name === "tree");
if (needsTree && !window.CVTree) {
root.innerHTML = `<section class="club-card"><p>Charting the evolution tree…</p></section>`;
ensureTreeLoaded().then(() => renderCurrentRoute()).catch(() => {
root.innerHTML = `<section class="club-card"><h1>Evolution tree unavailable</h1><p>Please reload the page.</p></section>`;
});
return;
}
if (route.view === "home") renderHome(root);
else if (route.view === "decide") renderDecider(root);
else if (route.view === "variants") renderVariantsBrowse(root);
else if (route.view === "shortlist") renderShortlist(root);
else if (route.view === "pieces") {
  if (!window.CVAtlas) {
    root.innerHTML = `<section class="club-card"><p>Opening the Fairy Piece Atlas…</p></section>`;
    ensureAtlasLoaded().then(() => renderCurrentRoute()).catch(() => renderPiecesGlossary(root));
    return;
  }
  document.title = "Fairy Piece Atlas — Chess Variants";
  window.CVAtlas.renderAtlas(root, variants);
}
else if (route.view === "tree") renderTreeRoute(root);
else if (route.view === "lab") renderLab(root);
else if (route.view === "lab-exp" && route.name === "tree") renderTreeRoute(root);
else if (route.view === "lab-exp" && route.name === "camera") {
  if (!window.CVCameraLab) {
    root.innerHTML = `<section class="club-card"><p>Opening Camera Setup Lab…</p></section>`;
    ensureCameraLabLoaded().then(() => renderCurrentRoute()).catch(() => renderLab(root));
    return;
  }
  document.title = "Camera Setup Overlay (Lab) — Chess Variants";
  window.CVCameraLab.renderCameraLab(root, variants);
}
else if (route.view === "lab-exp" && route.name === "lineup") {
  if (!window.CVLineup) {
    root.innerHTML = `<section class="club-card"><p>Opening the piece lineup…</p></section>`;
    ensureLineupLoaded().then(() => renderCurrentRoute()).catch(() => renderLab(root));
    return;
  }
  window.CVLineup.render(root);
}
else if (route.view === "print") renderPrintBoards(root);
else if (route.view === "play") {
  if (!window.CVPlay) {
    root.innerHTML = `<section class="club-card"><p>Setting up board…</p></section>`;
    ensurePlayLoaded().then(() => renderCurrentRoute()).catch(() => {
      root.innerHTML = `<section class="club-card"><h1>Play unavailable</h1><a href="#/" class="btn btn-primary">Home</a></section>`;
    });
    return;
  }
  const pv = route.id ? variantsById.get(route.id) : null;
  window.CVPlay.renderPlayView(root, pv, variants, {
    openSheet: openBottomSheet,
    ensureBoard3D: ensureBoard3DLoaded
  });
}
else if (route.view === "variant") renderVariantDetail(root, route.id);
else renderNotFound(root, route.raw);
window.scrollTo(0, 0);
}
function applyTheme(theme) {
const isLight = theme === "light";
if (isLight) document.documentElement.setAttribute("data-theme", "light");
else document.documentElement.removeAttribute("data-theme");
const btn = document.getElementById("theme-toggle");
if (btn) {
btn.setAttribute("aria-label", isLight ? "Switch to dark club theme" : "Switch to daylight theme");
btn.setAttribute("title", isLight ? "Switch to dark club theme" : "Switch to daylight theme");
}
const meta = document.querySelector('meta[name="theme-color"]');
if (meta) meta.setAttribute("content", isLight ? "#f4efe4" : "#0b0d0a");
}
function initTheme() {
let saved = "dark";
try {
const val = window.localStorage.getItem(THEME_KEY);
if (val === "light" || val === "dark") saved = val;
} catch (_) {}
applyTheme(saved);
const btn = document.getElementById("theme-toggle");
if (btn) {
btn.addEventListener("click", () => {
const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
applyTheme(next);
try { window.localStorage.setItem(THEME_KEY, next); } catch (_) {}
});
}
}
async function init() {
initTheme();
try {
if (typeof navigator !== "undefined" && "serviceWorker" in navigator && window.location.protocol !== "file:") {
navigator.serviceWorker.register("sw.js").catch(() => {});
}
} catch (_) {}
updateShortlistBadge();
window.addEventListener("hashchange", renderCurrentRoute);
try {
let resp = await fetch("data/index.json", { cache: "no-cache" });
if (!resp.ok) {
  resp = await fetch("data/variants.json", { cache: "no-cache" });
  if (!resp.ok) throw new Error(`HTTP ${resp.status} loading variant data`);
  fullVariantsLoaded = true;
}
const json = await resp.json();
variants = expandCompactPlacement(Array.isArray(json.variants) ? json.variants : []);
variantsById = new Map(variants.map((v) => [v.id, v]));
window.CV.setVariants(variants);
dataLoaded = true;
} catch (err) {
dataError = err && err.message ? err.message : "Failed to load data/variants.json";
}
renderCurrentRoute();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();
