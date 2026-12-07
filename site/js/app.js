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
</div>`;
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
if (raw === "/timeline" || raw.startsWith("/timeline?")) return { view: "timeline" };
if (raw === "/print" || raw.startsWith("/print?")) return { view: "print" };
const m = /^\/v\/([a-z0-9-]+)\/?$/i.exec(raw);
if (m) return { view: "variant", id: m[1].toLowerCase() };
return { view: "notfound", raw };
}
function updateNavActive(view) {
document.querySelectorAll(".nav-item").forEach((el) => {
const target = el.getAttribute("data-nav");
const active = target === view || ((view === "variant" || view === "pieces" || view === "timeline" || view === "print") && target === "variants");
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
function renderResultCard(v, res, includeDataAttr) {
const attr = includeDataAttr ? ' data-cv="variant-card"' : "";
const starred = shortlist.has(v.id);
const badgeClass =
res.status === "ready"
? "tier-badge--ready"
: res.status === "substitute"
? "tier-badge--substitute"
: "tier-badge--missing";
const badgeText =
res.status === "ready" ? "Ready" : res.status === "substitute" ? "Stand-ins" : "Missing";
return `
<div class="vcard-wrap" data-wrap-id="${esc(v.id)}" data-family="${esc(v.family)}" data-status="${esc(res.status)}" data-players="${v.equipment.players.max >= 3 ? "3p" : "2p"}" data-learn="${v.difficulty.learn}" data-maxmin="${v.minutes.max}" data-letter="${esc((v.name || "A").charAt(0).toUpperCase())}" data-gear="${esc(gearCategoriesFor(v))}" data-search="${esc(
(v.name + " " + (v.aka || []).join(" ") + " " + v.tagline + " " + v.family + " " + (v.best_for || []).join(" ")).toLowerCase()
)}">
<a href="#/v/${esc(v.id)}" class="variant-card"${attr}>
<div class="vcard-top">
<span class="vcard-title">${esc(v.name)}</span>
<span class="tier-badge ${badgeClass}">${badgeText}</span>
</div>
<p class="vcard-tagline">${esc(v.tagline)}</p>
<div class="vcard-meta">
<span>${v.minutes.min}–${v.minutes.max} min</span>
<span>${formatDifficulty(v.difficulty)}</span>
<span>${esc(formatFamily(v.family))}</span>
</div>
${
res.reasons && res.reasons.length
? `<ul class="vcard-why">${res.reasons.slice(0, 2).map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`
: ""
}
${
res.needs && res.needs.length
? `<div class="vcard-needs">${res.needs.map((n) => esc(n)).join(" · ")}</div>`
: ""
}
</a>
<button type="button" class="star-btn" data-star="${esc(v.id)}" aria-pressed="${starred ? "true" : "false"}" aria-label="${
starred ? "Remove " + esc(v.name) + " from shortlist" : "Add " + esc(v.name) + " to shortlist"
}">
${starSVG(starred)}
</button>
</div>`;
}
function bindStarButtons(root, onToggle) {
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
function renderHome(root) {
document.title = "After-Hours Chess Variants — Pick & Play Tonight";
const results = window.CV.decide(inventory);
const readyCount = results.filter((r) => r.status === "ready").length;
const subCount = results.filter((r) => r.status === "substitute").length;
const featured = results.filter((r) => r.status !== "missing").slice(0, 4);
root.innerHTML = `
<section class="hero">
<span class="eyebrow">Table-Side Variant Guide</span>
<h1>Pick a chess variant with what's on the table.</h1>
<p class="hero-lead">Tell us your boards, sets, coins, dice, or headcount. We'll match what you can play right now—with setup diagrams and complete rules to settle every table argument.</p>
<div class="hero-actions">
<a href="#/decide" class="btn btn-primary btn-block">What's on my table?</a>
<a href="#/variants" class="btn btn-secondary btn-block">Browse all ${variants.length} variants</a>
</div>
</section>
<div class="stat-strip" aria-label="Catalog overview">
<div class="stat-tile">
<span class="stat-num">${readyCount}</span>
<span class="stat-lbl">Ready now</span>
</div>
<div class="stat-tile">
<span class="stat-num">${subCount}</span>
<span class="stat-lbl">With stand-ins</span>
</div>
<div class="stat-tile">
<span class="stat-num">${variants.length}</span>
<span class="stat-lbl">Verified games</span>
</div>
</div>
<section class="club-card">
<span class="eyebrow">One-Tap Table Presets</span>
<h2>Jump straight in</h2>
<p>Tap what matches your table tonight to open the decider pre-filled.</p>
<div class="chip-row">
${PRESETS.map(
(p) => `<button type="button" class="chip" data-home-preset="${p.id}">${esc(p.label)}</button>`
).join("")}
</div>
<div class="brass-rule" style="margin:12px 0;"></div>
<span class="eyebrow">Quick Collections</span>
<div class="chip-row" style="margin-bottom:0;">
<a href="#/variants?gear=zero-extra" class="chip">Zero extra gear</a>
<a href="#/variants?learn=1" class="chip">Kids &amp; Beginners</a>
<a href="#/variants?max=15" class="chip">Quick ≤15 min</a>
<a href="#/variants?fam=regional" class="chip">Regional classics</a>
<a href="#/variants?gear=tokens" class="chip">With coins / tokens</a>
<a href="#/pieces" class="chip">Piece glossary</a>
<a href="#/timeline" class="chip">History timeline</a>
<a href="#/print" class="chip">Print odd boards</a>
</div>
</section>
${(() => {
const rec = loadRecent().map((id) => variantsById.get(id)).filter(Boolean);
if (!rec.length) return "";
return `
<section class="club-card" style="padding:14px 16px;">
<span class="eyebrow">Jump Back In</span>
<div class="chip-row" style="margin:6px 0 0;">
${rec.map((rv) => `<a href="#/v/${esc(rv.id)}" class="chip">${esc(rv.name)} →</a>`).join("")}
</div>
</section>`;
})()}
<section>
<div class="tier-header">
<h2>Ready on your current table</h2>
<a href="#/decide" class="tap-link" style="font-size:0.9rem;">Customize →</a>
</div>
<div class="variant-list">
${featured
.map((res) => {
const v = variantsById.get(res.id);
return v ? renderResultCard(v, res, false) : "";
})
.join("")}
</div>
</section>
`;
root.querySelectorAll("[data-home-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const preset = PRESETS.find((p) => p.id === btn.getAttribute("data-home-preset"));
if (preset) {
inventory = Object.assign(clone(preset.inv), { prefs: inventory.prefs || { mood: "any", maxMinutes: 0, experience: "any" } });
saveInventory();
window.location.hash = "#/decide";
}
});
});
const topBtn = root.querySelector("#cv-browse-top");
if (topBtn) topBtn.addEventListener("click", () => { if (typeof window.scrollTo === "function") window.scrollTo(0, 0); });
bindStarButtons(root);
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
document.title = "What's on Your Table? — Chess Variants Decider";
const results = window.CV.decide(inventory);
const ready = results.filter((r) => r.status === "ready");
const substitute = results.filter((r) => r.status === "substitute");
const missing = results.filter((r) => r.status === "missing");
const playable = ready.concat(substitute);
const activeMood = (inventory.prefs && inventory.prefs.mood) || "any";
root.innerHTML = `
<div data-cv="decider">
<span class="eyebrow">Table Decider</span>
<h1>What's on your table?</h1>
<p>Tap what you have within reach. Saved automatically on this phone.</p>
<section class="club-card" aria-label="Table equipment builder">
<span class="eyebrow">Quick Presets</span>
<div class="chip-row">
${PRESETS.map(
(p) => `<button type="button" class="chip" data-preset="${p.id}">${esc(p.label)}</button>`
).join("")}
</div>
<div class="brass-rule"></div>
<span class="eyebrow">Boards on Hand</span>
<div class="chip-row">
${BOARD_OPTIONS.map(
(opt) => `
<button type="button" class="chip" data-board-opt="${opt.key}" aria-pressed="${
hasBoardOption(opt) ? "true" : "false"
}">${esc(opt.label)}</button>`
).join("")}
</div>
<div class="stepper-grid">
<div class="stepper-row">
<div class="stepper-meta">
<span class="stepper-label">Players</span>
<span class="stepper-hint">People ready to play</span>
</div>
<div class="stepper-ctrl">
<button type="button" class="step-btn" data-step="players" data-delta="-1" aria-label="Decrease players">−</button>
<span class="step-val">${inventory.players}</span>
<button type="button" class="step-btn" data-step="players" data-delta="1" aria-label="Increase players">+</button>
</div>
</div>
<div class="stepper-row">
<div class="stepper-meta">
<span class="stepper-label">Standard Chess Sets</span>
<span class="stepper-hint">Full 32-piece sets</span>
</div>
<div class="stepper-ctrl">
<button type="button" class="step-btn" data-step="sets" data-delta="-1" aria-label="Decrease chess sets">−</button>
<span class="step-val">${inventory.sets}</span>
<button type="button" class="step-btn" data-step="sets" data-delta="1" aria-label="Increase chess sets">+</button>
</div>
</div>
<div class="stepper-row">
<div class="stepper-meta">
<span class="stepper-label">Tokens / Coins</span>
<span class="stepper-hint">Checkers, coins, caps, duck</span>
</div>
<div class="stepper-ctrl">
<button type="button" class="step-btn" data-step="tokens" data-delta="-5" aria-label="Decrease tokens">−</button>
<span class="step-val">${inventory.tokens}</span>
<button type="button" class="step-btn" data-step="tokens" data-delta="5" aria-label="Increase tokens">+</button>
</div>
</div>
<div class="stepper-row">
<div class="stepper-meta">
<span class="stepper-label">Dice</span>
<span class="stepper-hint">Standard 6-sided dice</span>
</div>
<div class="stepper-ctrl">
<button type="button" class="step-btn" data-step="dice" data-delta="-1" aria-label="Decrease dice">−</button>
<span class="step-val">${inventory.dice}</span>
<button type="button" class="step-btn" data-step="dice" data-delta="1" aria-label="Increase dice">+</button>
</div>
</div>
</div>
<div class="chip-row" style="margin-top:14px;margin-bottom:0;">
<button type="button" class="chip" data-toggle-clock aria-pressed="${
inventory.clock ? "true" : "false"
}">Chess clock: ${inventory.clock ? "Yes" : "No"}</button>
<button type="button" class="chip" data-add-one-token>+1 single token (e.g. Duck)</button>
</div>
<details class="spare-drawer">
<summary>
<span>Spare pieces in a bag (${
inventory.spare.K + inventory.spare.Q + inventory.spare.R + inventory.spare.B + inventory.spare.N + inventory.spare.P
})</span>
<span style="color:var(--brass-hi);font-size:0.85rem;">Tap to edit</span>
</summary>
<div class="spare-grid">
${[
["Q", "Queens"], ["R", "Rooks"], ["B", "Bishops"],
["N", "Knights"], ["P", "Pawns"], ["K", "Kings"]
]
.map(
([code, lbl]) => `
<div class="spare-cell">
<span class="spare-name">${lbl}</span>
<div class="stepper-ctrl">
<button type="button" class="step-btn" style="width:36px;height:36px;font-size:1rem;" data-spare="${code}" data-delta="-1" aria-label="Decrease spare ${lbl}">−</button>
<span class="step-val" style="min-width:22px;font-size:1rem;">${inventory.spare[code] || 0}</span>
<button type="button" class="step-btn" style="width:36px;height:36px;font-size:1rem;" data-spare="${code}" data-delta="1" aria-label="Increase spare ${lbl}">+</button>
</div>
</div>`
)
.join("")}
</div>
</details>
<div class="brass-rule"></div>
<span class="eyebrow">Mood &amp; Vibe (Optional)</span>
<div class="chip-row" style="margin-bottom:0;">
${MOOD_OPTIONS.map(
(m) => `
<button type="button" class="chip" data-mood-opt="${m.key}" aria-pressed="${
activeMood === m.key ? "true" : "false"
}">${esc(m.label)}</button>`
).join("")}
</div>
<span class="filter-label" style="margin-top:12px;">Max game length</span>
<div class="chip-row" role="group" aria-label="Max game length" style="margin-top:4px;">
${[
{ val: 0, label: "Any length" },
{ val: 15, label: "≤ 15 min" },
{ val: 30, label: "≤ 30 min" },
{ val: 60, label: "≤ 60 min" }
].map((t) => `<button type="button" class="chip" data-maxtime-opt="${t.val}" aria-pressed="${Number((inventory.prefs && inventory.prefs.maxMinutes) || 0) === t.val ? "true" : "false"}">${t.label}</button>`).join("")}
</div>
</section>
<div class="reveal-banner" role="status" aria-live="polite">
<div class="reveal-count">You can play <strong>${playable.length}</strong> ${
playable.length === 1 ? "variant" : "variants"
} right now</div>
<p class="reveal-sub">${ready.length} ready as-is · ${substitute.length} playable with stand-ins · ${missing.length} missing gear</p>
<div class="share-row">
${
playable.length > 0
? `<button type="button" class="btn btn-primary" style="flex:1;" data-pick-for-us>Pick for us (${playable.length})</button>`
: ""
}
<button type="button" class="btn btn-secondary" data-share-table>Share table link</button>
<button type="button" class="btn btn-secondary" data-reset-table>Reset table</button>
</div>
${(() => {
const nudges = computeUpgradeNudges(playable.length);
if (!nudges.length) return "";
return `<div class="nudge-strip"><p class="nudge-label">Unlock more games right now</p><div class="nudge-row">${nudges
.map((n) => `<button type="button" class="nudge-btn" data-nudge="${n.key}">${esc(n.label)} <strong>+${n.gain}</strong></button>`)
.join("")}</div></div>`;
})()}
<div class="nudge-strip"><p class="nudge-label">Sort results</p><div class="chip-row" role="group" aria-label="Sort decider results">${[
{ k: "fit", l: "Best fit" },
{ k: "short", l: "Shortest" },
{ k: "easy", l: "Easiest" }
].map((s) => `<button type="button" class="chip" data-decider-sort="${s.k}" aria-pressed="${deciderSort === s.k ? "true" : "false"}">${s.l}</button>`).join("")}</div></div>
<div id="pick-spotlight-slot">${pickedRes ? renderSpotlightHTML(pickedRes) : ""}</div>
</div>
${renderTierSection("Ready now", "tier-badge--ready", sortDeciderTier(ready))}
${renderTierSection("Playable with stand-ins", "tier-badge--substitute", sortDeciderTier(substitute))}
${renderTierSection("Missing equipment", "tier-badge--missing", sortDeciderTier(missing))}
</div>
`;
bindDeciderEvents(root, playable);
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
document.title = "Browse All Chess Variants";
const resultsMap = new Map(window.CV.decide(inventory).map((r) => [r.id, r]));
const families = Array.from(new Set(variants.map((v) => v.family))).sort();
root.innerHTML = `
<span class="eyebrow">Complete Catalog</span>
<h1>All ${variants.length} Variants</h1>
<p>Every game is verified against primary rulesets with starting diagrams and stand-in tips. <a href="#/pieces" class="tap-link" style="text-decoration:underline;">Browse Fairy &amp; Regional Piece Glossary →</a></p>
<input type="search" id="cv-browse-search" class="search-box" placeholder="Search by name, alias, or vibe (e.g. Fischer, duck, 5x5, cannon)..." aria-label="Filter variants">
<span class="filter-label">By Equipment</span>
<div class="chip-row" role="group" aria-label="Filter by equipment" style="margin-top:4px;margin-bottom:8px;">
<button type="button" class="chip" id="cv-playable-only" aria-pressed="false">Playable now</button>
<button type="button" class="chip" id="cv-multi-only" aria-pressed="false">3–4 players</button>
<button type="button" class="chip" id="cv-quick-only" aria-pressed="false">≤15 min</button>
<button type="button" class="chip" id="cv-easy-only" aria-pressed="false">Easy (1/5)</button>
<button type="button" class="chip is-active" data-gear-filter="all" aria-pressed="true">Any gear</button>
<button type="button" class="chip" data-gear-filter="zero-extra" aria-pressed="false">Zero extra gear</button>
<button type="button" class="chip" data-gear-filter="tokens" aria-pressed="false">Coins / Tokens</button>
<button type="button" class="chip" data-gear-filter="dice" aria-pressed="false">Dice</button>
<button type="button" class="chip" data-gear-filter="multi" aria-pressed="false">2+ sets / boards</button>
<button type="button" class="chip" data-gear-filter="odd-board" aria-pressed="false">Special boards</button>
</div>
<span class="filter-label">By Family</span>
<div class="chip-row" role="group" aria-label="Filter by family" style="margin-top:4px;">
<button type="button" class="chip is-active" data-fam-filter="all" aria-pressed="true">All (${variants.length})</button>
${families
.map(
(f) =>
`<button type="button" class="chip" data-fam-filter="${esc(f)}" aria-pressed="false">${esc(
formatFamily(f)
)}</button>`
)
.join("")}
</div>
<div class="browse-status">
<span id="cv-browse-count" aria-live="polite">Showing ${variants.length} of ${variants.length} variants</span>
</div>
${(() => {
const letters = Array.from(new Set(variants.map((v) => (v.name || "A").charAt(0).toUpperCase()))).sort();
return `<nav class="alpha-bar" aria-label="Jump by letter">${letters.map((L) => `<button type="button" class="alpha-btn" data-alpha="${L}">${L}</button>`).join("")}</nav>`;
})()}
<div class="variant-list" id="cv-browse-list">
${variants
.map((v) => {
const res = resultsMap.get(v.id) || { status: "ready", reasons: v.reasons_to_play.slice(0, 2), needs: [] };
return renderResultCard(v, res, true);
})
.join("")}
</div>
<div id="cv-browse-empty" class="club-card empty-state" hidden>
<h2>No variants match that filter</h2>
<p>Try clearing your search or switching back to all families.</p>
<button type="button" class="btn btn-secondary" id="cv-reset-filters">Reset filters</button>
</div>
<div style="margin-top:18px;text-align:center;">
<p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:10px;">All ${variants.length} variants verified against 2+ primary sources.</p>
<button type="button" class="btn btn-secondary" id="cv-browse-top">Back to top ↑</button>
</div>
`;
let activeFam = "all";
let activeGear = "all";
let playableOnly = false;
let multiOnly = false;
let quickOnly = false;
let easyOnly = false;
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
const playableBtn = root.querySelector("#cv-playable-only");
const multiBtn = root.querySelector("#cv-multi-only");
const quickBtn = root.querySelector("#cv-quick-only");
const easyBtn = root.querySelector("#cv-easy-only");
const countEl = root.querySelector("#cv-browse-count");
const emptyEl = root.querySelector("#cv-browse-empty");
const wraps = Array.from(root.querySelectorAll(".vcard-wrap"));
function applyFilter() {
const q = (searchEl.value || "").trim().toLowerCase();
let shown = 0;
wraps.forEach((wrap) => {
const famOk = activeFam === "all" || wrap.getAttribute("data-family") === activeFam;
const gearAttr = wrap.getAttribute("data-gear") || "";
const gearOk = activeGear === "all" || gearAttr.split(" ").includes(activeGear);
const playOk = !playableOnly || wrap.getAttribute("data-status") !== "missing";
const multiOk = !multiOnly || wrap.getAttribute("data-players") === "3p";
const quickOk = !quickOnly || Number(wrap.getAttribute("data-maxmin") || 999) <= 15;
const easyOk = !easyOnly || Number(wrap.getAttribute("data-learn") || 5) === 1;
const textOk = !q || fuzzyMatches(wrap.getAttribute("data-search") || "", q);
const visible = famOk && gearOk && playOk && multiOk && quickOk && easyOk && textOk;
wrap.classList.toggle("is-hidden", !visible);
if (visible) shown++;
});
countEl.textContent = `Showing ${shown} of ${variants.length} variants`;
emptyEl.hidden = shown > 0;
}
searchEl.addEventListener("input", applyFilter);
playableBtn.addEventListener("click", () => {
playableOnly = !playableOnly;
playableBtn.setAttribute("aria-pressed", playableOnly ? "true" : "false");
applyFilter();
});
multiBtn.addEventListener("click", () => {
multiOnly = !multiOnly;
multiBtn.classList.toggle("is-active", multiOnly);
multiBtn.setAttribute("aria-pressed", multiOnly ? "true" : "false");
applyFilter();
});
quickBtn.addEventListener("click", () => {
quickOnly = !quickOnly;
quickBtn.classList.toggle("is-active", quickOnly);
quickBtn.setAttribute("aria-pressed", quickOnly ? "true" : "false");
applyFilter();
});
easyBtn.addEventListener("click", () => {
easyOnly = !easyOnly;
easyBtn.classList.toggle("is-active", easyOnly);
easyBtn.setAttribute("aria-pressed", easyOnly ? "true" : "false");
applyFilter();
});
root.querySelectorAll("[data-alpha]").forEach((btn) => {
btn.addEventListener("click", () => {
const L = btn.getAttribute("data-alpha");
const hit = wraps.find((w) => !w.classList.contains("is-hidden") && w.getAttribute("data-letter") === L);
if (hit && typeof hit.scrollIntoView === "function") hit.scrollIntoView({ behavior: "smooth", block: "start" });
});
});
root.querySelectorAll("[data-gear-filter]").forEach((btn) => {
btn.addEventListener("click", () => {
activeGear = btn.getAttribute("data-gear-filter");
root.querySelectorAll("[data-gear-filter]").forEach((b) => {
const on = b === btn;
b.classList.toggle("is-active", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
applyFilter();
});
});
root.querySelectorAll("[data-fam-filter]").forEach((btn) => {
btn.addEventListener("click", () => {
activeFam = btn.getAttribute("data-fam-filter");
root.querySelectorAll("[data-fam-filter]").forEach((b) => {
const on = b === btn;
b.classList.toggle("is-active", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
applyFilter();
});
});
root.querySelector("#cv-reset-filters").addEventListener("click", () => {
searchEl.value = "";
activeFam = "all";
activeGear = "all";
playableOnly = false;
root.querySelectorAll("[data-gear-filter]").forEach((b) => {
const on = b.getAttribute("data-gear-filter") === "all";
b.classList.toggle("is-active", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
playableBtn.setAttribute("aria-pressed", "false");
multiOnly = false;
multiBtn.classList.remove("is-active");
multiBtn.setAttribute("aria-pressed", "false");
quickOnly = false;
quickBtn.classList.remove("is-active");
quickBtn.setAttribute("aria-pressed", "false");
easyOnly = false;
easyBtn.classList.remove("is-active");
easyBtn.setAttribute("aria-pressed", "false");
root.querySelectorAll("[data-fam-filter]").forEach((b) => {
const on = b.getAttribute("data-fam-filter") === "all";
b.classList.toggle("is-active", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
applyFilter();
});
if (activeFam !== "all" || activeGear !== "all" || easyOnly || quickOnly) {
if (easyOnly) { easyBtn.classList.add("is-active"); easyBtn.setAttribute("aria-pressed", "true"); }
if (quickOnly) { quickBtn.classList.add("is-active"); quickBtn.setAttribute("aria-pressed", "true"); }
root.querySelectorAll("[data-fam-filter]").forEach((b) => {
const on = b.getAttribute("data-fam-filter") === activeFam;
b.classList.toggle("is-active", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
root.querySelectorAll("[data-gear-filter]").forEach((b) => {
const on = b.getAttribute("data-gear-filter") === activeGear;
b.classList.toggle("is-active", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
applyFilter();
}
bindStarButtons(root);
}
function renderShortlist(root) {
document.title = "Shortlist — Decide Together";
const resultsMap = new Map(window.CV.decide(inventory).map((r) => [r.id, r]));
const starredVariants = Array.from(shortlist)
.map((id) => variantsById.get(id))
.filter(Boolean);
const starredResults = starredVariants.map((v) => resultsMap.get(v.id)).filter(Boolean);
if (starredVariants.length === 0) {
root.innerHTML = `
<span class="eyebrow">Table Shortlist</span>
<h1>Decide together</h1>
<section class="club-card empty-state">
<h2>Your shortlist is empty</h2>
<p>Tap the star on any variant in the Decider or Catalog to save 2–4 contenders here and pick one together at the table.</p>
<div class="hero-actions" style="margin-top:14px;">
<a href="#/decide" class="btn btn-primary btn-block">Open the Decider</a>
<a href="#/variants" class="btn btn-secondary btn-block">Browse catalog</a>
</div>
</section>`;
return;
}
root.innerHTML = `
<span class="eyebrow">Table Shortlist</span>
<h1>${starredVariants.length} ${starredVariants.length === 1 ? "Contender" : "Contenders"}</h1>
<p>Starred picks for tonight's table. Hand the phone around or let us break the tie.</p>
<div class="club-card">
<div class="hero-actions">
<button type="button" class="btn btn-primary btn-block" id="cv-shortlist-pick">Pick one for us</button>
<button type="button" class="btn btn-secondary btn-block" id="cv-shortlist-share">Share shortlist link</button>
<button type="button" class="btn btn-secondary btn-block" id="cv-shortlist-copy">Copy shortlist summary</button>
<button type="button" class="btn btn-secondary btn-block" id="cv-shortlist-clear">Clear shortlist</button>
</div>
<div id="shortlist-spotlight-slot"></div>
</div>
${(() => {
const maxSets = Math.max(0, ...starredVariants.map((v) => v.equipment.standard_sets || 0));
const maxTok = Math.max(0, ...starredVariants.map((v) => (v.equipment.tokens && v.equipment.tokens.count) || 0));
const maxDice = Math.max(0, ...starredVariants.map((v) => v.equipment.dice || 0));
const boardSet = Array.from(new Set(starredVariants.flatMap((v) => (v.equipment.boards || []).map((b) => `${b.count > 1 ? b.count + "× " : ""}${b.files}×${b.ranks} ${b.shape}`))));
const bits = [];
if (boardSet.length) bits.push(`Boards: ${boardSet.join(", ")}`);
if (maxSets > 0) bits.push(`Standard sets: ${maxSets}`);
if (maxTok > 0) bits.push(`Coins/tokens: ${maxTok}`);
if (maxDice > 0) bits.push(`Dice: ${maxDice}`);
if (!bits.length) return "";
return `<section class="club-card"><span class="eyebrow">Game Night Packing List</span><h2 style="margin-bottom:6px;">Bring to the table</h2><p style="margin:0;color:var(--ink-ivory);">${esc(bits.join(" · "))}</p></section>`;
})()}
${
starredVariants.length >= 2
? `
<section class="club-card">
<span class="eyebrow">Side-by-Side Compare</span>
<h2>Compare top ${Math.min(3, starredVariants.length)} picks</h2>
<div class="compare-scroll">
<table class="compare-table">
<thead>
<tr>
<th>Aspect</th>
${starredVariants.slice(0, 3).map((v) => `<th><a href="#/v/${esc(v.id)}" class="tap-link">${esc(v.name)}</a></th>`).join("")}
</tr>
</thead>
<tbody>
<tr>
<td><strong>Length</strong></td>
${starredVariants.slice(0, 3).map((v) => `<td>${v.minutes.min}–${v.minutes.max}m</td>`).join("")}
</tr>
<tr>
<td><strong>Learn / Depth</strong></td>
${starredVariants.slice(0, 3).map((v) => `<td>${v.difficulty.learn}/5 · ${v.difficulty.depth}/5</td>`).join("")}
</tr>
<tr>
<td><strong>Players</strong></td>
${starredVariants.slice(0, 3).map((v) => `<td>${v.equipment.players.min === v.equipment.players.max ? v.equipment.players.min : v.equipment.players.min + "–" + v.equipment.players.max}</td>`).join("")}
</tr>
<tr>
<td><strong>Status</strong></td>
${starredVariants.slice(0, 3).map((v) => {
const r = resultsMap.get(v.id);
return `<td>${r ? esc(r.status) : "—"}</td>`;
}).join("")}
</tr>
</tbody>
</table>
</div>
</section>`
: ""
}
<div class="variant-list">
${starredVariants
.map((v) => {
const res = resultsMap.get(v.id) || { status: "ready", reasons: v.reasons_to_play.slice(0, 2), needs: [] };
return renderResultCard(v, res, false);
})
.join("")}
</div>
`;
function triggerShortlistPick() {
const chosen = pickRandomFrom(starredResults);
const slot = root.querySelector("#shortlist-spotlight-slot");
if (chosen && slot) {
slot.innerHTML = renderSpotlightHTML(chosen);
const reroll = slot.querySelector("[data-reroll-pick]");
if (reroll) reroll.addEventListener("click", triggerShortlistPick);
}
}
root.querySelector("#cv-shortlist-pick").addEventListener("click", triggerShortlistPick);
const slShare = root.querySelector("#cv-shortlist-share");
if (slShare) slShare.addEventListener("click", () => copyShareLink("/shortlist", slShare));
const copySlBtn = root.querySelector("#cv-shortlist-copy");
if (copySlBtn) {
copySlBtn.addEventListener("click", () => {
const lines = ["Tonight's Chess Variant Shortlist:"].concat(
starredVariants.map((v, i) => `${i + 1}. ${v.name} (${v.minutes.min}–${v.minutes.max}m, Learn ${v.difficulty.learn}/5) — ${v.tagline}`)
);
copyText(lines.join("\n"), copySlBtn, "Summary copied!");
});
}
root.querySelector("#cv-shortlist-clear").addEventListener("click", () => {
shortlist.clear();
saveShortlist();
renderShortlist(root);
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
const badgeClass =
evalRes && evalRes.status === "ready"
? "tier-badge--ready"
: evalRes && evalRes.status === "substitute"
? "tier-badge--substitute"
: "tier-badge--missing";
const badgeLabel =
evalRes && evalRes.status === "ready"
? "Ready on your table"
: evalRes && evalRes.status === "substitute"
? "Playable with stand-ins"
: "Needs extra gear";
root.innerHTML = `
<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px;">
<a href="#/decide" class="back-link" style="margin:0;">← Back to Decider</a>
<button type="button" class="star-btn star-btn-inline" data-star="${esc(v.id)}" aria-pressed="${starred ? "true" : "false"}">
${starSVG(starred)} <span>${starred ? "Shortlisted" : "Shortlist"}</span>
</button>
</div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
<span class="eyebrow" style="margin:0;">${esc(formatFamily(v.family))}</span>
${evalRes ? `<span class="tier-badge ${badgeClass}">${badgeLabel}</span>` : ""}
</div>
<h1>${esc(v.name)}</h1>
${
v.aka && v.aka.length
? `<p style="font-size:0.9rem;color:var(--ink-muted);margin:4px 0 8px;">Also known as: ${esc(v.aka.join(", "))}</p>`
: ""
}
<p style="font-size:1.06rem;color:var(--ink-ivory);margin-top:6px;">${esc(v.tagline)}</p>
<div class="meta-pills">
<span class="meta-pill">${eq.players.min === eq.players.max ? eq.players.min : eq.players.min + "–" + eq.players.max} players</span>
<span class="meta-pill">${v.minutes.min}–${v.minutes.max} min</span>
<span class="meta-pill">${formatDifficulty(v.difficulty)}</span>
<span class="meta-pill">${esc(boardsDesc)}</span>
${v.status === "verified" ? `<span class="meta-pill" style="border-color:var(--brass);color:var(--brass-hi);">Verified · ${(v.sources || []).length} sources</span>` : ""}
</div>
<nav class="jump-bar" aria-label="Jump to section">
<button type="button" class="jump-pill" data-jump="sec-teach">60s Rules</button>
<button type="button" class="jump-pill" data-jump="sec-setup">Setup</button>
<button type="button" class="jump-pill" data-jump="sec-equip">Equipment</button>
<button type="button" class="jump-pill" data-jump="sec-rules">Full Rules</button>
${v.rules.mistakes && v.rules.mistakes.length ? `<button type="button" class="jump-pill" data-jump="sec-mistakes">Mistakes</button>` : ""}
</nav>
<section class="teach-card" id="sec-teach">
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
<h2 style="margin:0;">Teach it in 60 seconds</h2>
<button type="button" class="chip" id="cv-copy-rules" style="min-height:44px;padding:6px 12px;font-size:0.84rem;">Copy rules</button>
</div>
<p style="color:var(--ink-ivory);margin-bottom:10px;">${esc(v.rules.summary)}</p>
<ul class="rule-list" style="color:var(--ink-ivory);">
${v.rules.changes.map((c) => `<li>${esc(c)}</li>`).join("")}
</ul>
</section>
${renderSeatCardHTML(v)}
${renderDiceKeyHTML(v)}
${v.id === "three-check" ? `<div class="tally-strip"><strong>Three-Check Tally Key:</strong> Keep 3 coins beside each player. Slide 1 coin forward after every check delivered — <strong>Check 1 → Check 2 → Check 3 = Instant Win!</strong></div>` : v.id === "chaturaji" ? `<div class="tally-strip"><strong>Chaturaji Capture Points:</strong> Pawn <strong>1</strong> · Boat <strong>2</strong> · Horse <strong>3</strong> · Elephant <strong>4</strong> · Raja <strong>5</strong> · All 3 Enemy Rajas <strong>+54 Bonus</strong>.</div>` : ""}
${v.family === "asymmetric" ? `<div class="asym-banner"><strong>Two-Game Match Tip:</strong> Because the armies or rules are asymmetric, play a two-game mini-match swapping White and Black so both players try each side.</div>` : ""}
<section class="club-card" id="sec-setup">
<span class="eyebrow">Starting Position</span>
<div class="board-toolbar">
<h2 style="margin:0;">Set up the board</h2>
${eq.boards.length > 0 ? `<button type="button" class="chip" id="cv-flip-board" aria-pressed="false" style="min-height:44px;">Flip board</button>` : ""}
</div>
${
v.id === "chess960"
? `
<div class="c960-bar" id="c960-controls">
<div style="flex:1;min-width:140px;">
<span class="eyebrow" style="margin:0;">Scharnagl Position</span>
<div class="c960-num" id="c960-sp-label">#760</div>
</div>
<button type="button" class="btn btn-primary" id="c960-random" style="min-height:44px;padding:8px 14px;">Shuffle new start</button>
<button type="button" class="btn btn-secondary" id="c960-518" style="min-height:44px;padding:8px 12px;">#518</button>
<div class="c960-readout" id="c960-readout" aria-label="Back rank piece order"></div>
</div>`
: v.id === "transcendental-chess"
? `
<div class="c960-bar" id="tc-controls">
<div style="flex:1;min-width:140px;">
<span class="eyebrow" style="margin:0;">Independent Back Ranks</span>
<div class="c960-num" style="font-size:1.05rem;">Non-Mirrored Shuffle</div>
</div>
<button type="button" class="btn btn-primary" id="tc-random" style="min-height:44px;padding:8px 14px;">Shuffle both sides</button>
<div class="c960-readout" id="tc-readout-b" aria-label="Black back rank"></div>
<div class="c960-readout" id="tc-readout-w" aria-label="White back rank"></div>
</div>`
: v.setup.randomized
? `<p style="font-size:0.9rem;color:var(--brass-hi);">Example randomized layout shown below.</p>`
: ""
}
${renderPieceCountBarHTML(v)}
<div class="board-frame" id="cv-board-frame">
${window.CVBoard.renderBoardSVG(v)}
</div>
${eq.boards.length > 0 && v.setup.placement && v.setup.placement.length ? `<p class="piece-inspector-hint">Tap any piece on the diagram to inspect how it moves.</p><div id="cv-piece-inspector"></div>` : ""}
${
v.rules.pieces && v.rules.pieces.length
? `
<h3 style="margin-top:14px;">Special Pieces Legend</h3>
<div class="fairy-legend">
${v.rules.pieces
.map(
(p) => `
<div class="fairy-row">
<div class="fairy-icon">${window.CVBoard.renderPieceSVG(p.code, p.code === "D" ? "n" : "w", 32)}</div>
<div>
<strong>${esc(p.name)}</strong>
<p style="margin:2px 0 0;font-size:0.9rem;">${esc(p.moves)}</p>
</div>
</div>`
)
.join("")}
</div>`
: ""
}
<div class="setup-progress-row"><h3 style="margin:0;">Interactive setup checklist</h3><span class="setup-progress-badge" id="cv-setup-progress" aria-live="polite">0 of ${v.setup.steps.length} placed</span></div>
<p style="font-size:0.86rem;margin-bottom:6px;">Tap each step as you place pieces on the table.</p>
<ul class="setup-checklist">
${v.setup.steps
.map(
(s, idx) => `
<li>
<button type="button" class="setup-step-btn" data-setup-step="${idx}" aria-pressed="false">
<span class="setup-check-box" aria-hidden="true"></span>
<span class="setup-step-text">${esc(s)}</span>
</button>
</li>`
)
.join("")}
</ul>
</section>
<section class="club-card" id="sec-equip">
<span class="eyebrow">Equipment &amp; Stand-Ins</span>
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;"><h2 style="margin:0;">What you need on the table</h2><button type="button" class="chip" id="cv-copy-gear" style="min-height:44px;padding:6px 12px;font-size:0.84rem;">Copy gear plan</button></div>
${renderRegionalAdapterHTML(v)}
${
evalRes
? `
<div class="table-plan ${
evalRes.status === "substitute" ? "table-plan--sub" : evalRes.status === "missing" ? "table-plan--miss" : ""
}">
<h3>Your Table Plan: ${
evalRes.status === "ready"
? "Ready to set up right now"
: evalRes.status === "substitute"
? "Playable now with stand-ins"
: "Missing equipment on your current table"
}</h3>
${
evalRes.needs && evalRes.needs.length
? `<ul class="rule-list" style="margin:4px 0 0;color:var(--ink-ivory);">${evalRes.needs
.map((n) => `<li>${esc(n)}</li>`)
.join("")}</ul>`
: `<p style="margin:0;font-size:0.92rem;color:var(--ink-ivory);">${esc(
(evalRes.reasons && evalRes.reasons[0]) || "Everything required is already on your table."
)}</p>`
}
</div>`
: ""
}
<ul class="rule-list">
<li><strong>Board:</strong> ${esc(boardsDesc)}</li>
<li><strong>Standard sets:</strong> ${eq.standard_sets === 0 ? "None required" : eq.standard_sets}</li>
${eq.tokens && eq.tokens.count > 0 ? `<li><strong>Tokens / markers (${eq.tokens.count}):</strong> ${esc(eq.tokens.what)}</li>` : ""}
${eq.dice > 0 ? `<li><strong>Dice:</strong> ${eq.dice}</li>` : ""}
${eq.clock ? `<li><strong>Clock:</strong> Required</li>` : ""}
${eq.other && eq.other.length ? `<li><strong>Other:</strong> ${esc(eq.other.join("; "))}</li>` : ""}
</ul>
${
eq.alt_boards && eq.alt_boards.length
? `<p style="margin-top:10px;"><strong>Alternative boards:</strong> ${eq.alt_boards
.map((ab) => `${ab.files}×${ab.ranks} (${ab.how})`)
.join("; ")}</p>`
: ""
}
${
eq.fairy && eq.fairy.length
? `<div style="margin-top:10px;"><strong>Piece stand-ins:</strong><ul class="rule-list">${eq.fairy
.map((f) => `<li><strong>${esc(f.name)}:</strong> ${esc((f.substitutes || []).join(", "))}</li>`)
.join("")}</ul></div>`
: ""
}
${eq.notes ? `<p style="margin-top:10px;font-size:0.92rem;">${esc(eq.notes)}</p>` : ""}
</section>
<section class="club-card" id="sec-rules">
<span class="eyebrow">Complete Rules</span>
<h2>How to win &amp; settle arguments</h2>
<h3 style="color:var(--brass-hi);margin-bottom:6px;">Victory conditions</h3>
<ul class="rule-list" style="margin-bottom:14px;">
${v.rules.win.map((w) => `<li>${esc(w)}</li>`).join("")}
</ul>
${v.rules.details
.map(
(d) => `
<div class="detail-item">
<h3>${esc(d.title)}</h3>
<p style="margin:0;">${esc(d.text)}</p>
</div>`
)
.join("")}
${
v.rules.mistakes && v.rules.mistakes.length
? `
<div class="brass-rule"></div>
<h3 style="color:#f2c872;margin-bottom:6px;">Common first-game mistakes</h3>
<ul class="rule-list">
${v.rules.mistakes.map((m) => `<li>${esc(m)}</li>`).join("")}
</ul>`
: ""
}
</section>
<section class="club-card club-card--walnut">
<span class="eyebrow">The Story</span>
<h2>Why it exists &amp; what sets it apart</h2>
<p style="font-size:0.88rem;color:var(--brass-hi);">
${v.creator ? esc(v.creator) : "Traditional / Collective"}${v.year ? ` · ${v.year}` : ""}${v.origin ? ` · ${esc(v.origin)}` : ""}
</p>
<p>${esc(v.why_created)}</p>
<p style="margin-bottom:0;">${esc(v.sets_apart)}</p>
<div class="brass-rule"></div>
<h3 style="margin-bottom:4px;">Verified Sources</h3>
<ul class="source-list">
${v.sources
.map(
(s) =>
`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a></li>`
)
.join("")}
</ul>
</section>
<div style="margin:16px 0;"><button type="button" class="btn btn-secondary btn-block" id="cv-print-variant">Print this variant's rules sheet</button></div>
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
<div class="fairy-icon">${window.CVBoard.renderPieceSVG(code, color, 34)}</div>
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
function redrawBoard() {
if (!frameEl) return;
frameEl.innerHTML = window.CVBoard.renderBoardSVG(v, {
flipped: boardFlipped,
placement: customPlacement || undefined
});
bindPieceTaps();
}
root.querySelectorAll("[data-jump]").forEach((btn) => {
btn.addEventListener("click", () => {
const target = document.getElementById(btn.getAttribute("data-jump"));
if (target && typeof target.scrollIntoView === "function") {
target.scrollIntoView({ behavior: "smooth", block: "start" });
}
});
});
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
variants: []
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
<div class="fairy-icon">${window.CVBoard.renderPieceSVG(p.code, p.code === "D" ? "n" : "w", 36)}</div>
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
{ code: "A", name: "Archbishop" }, { code: "C", name: "Chancellor" },
{ code: "H", name: "Hawk" }, { code: "E", name: "Elephant" },
{ code: "D", name: "Duck" }, { code: "M", name: "Maharajah" },
{ code: "G", name: "Gold Gen." }, { code: "S", name: "Silver Gen." }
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
${window.CVBoard.renderPieceSVG(t.code, t.code === "D" ? "n" : "w", 28)}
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
document.title = "Page Not Found — Chess Variants";
root.innerHTML = `
<section class="club-card empty-state">
<span class="eyebrow">Off the Board</span>
<h1>We couldn't find that square.</h1>
<p style="margin:10px 0 18px;">No variant or view matched <code>${esc(badHash || window.location.hash)}</code>.</p>
<div class="hero-actions">
<a href="#/decide" class="btn btn-primary btn-block">Open the Decider</a>
<a href="#/variants" class="btn btn-secondary btn-block">Browse all variants</a>
</div>
</section>
`;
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
function renderCurrentRoute() {
const root = document.getElementById("app-root");
if (!root) return;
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
const needsBoard = route.view === "variant" || route.view === "pieces" || route.view === "print";
if (needsBoard && !window.CVBoard) {
root.innerHTML = `<section class="club-card"><p>Drawing the board…</p></section>`;
ensureBoardLoaded().then(() => renderCurrentRoute()).catch(() => {
root.innerHTML = `<section class="club-card"><h1>Board renderer unavailable</h1><p>Please reload the page.</p></section>`;
});
return;
}
if (route.view === "home") renderHome(root);
else if (route.view === "decide") renderDecider(root);
else if (route.view === "variants") renderVariantsBrowse(root);
else if (route.view === "shortlist") renderShortlist(root);
else if (route.view === "pieces") renderPiecesGlossary(root);
else if (route.view === "timeline") renderTimeline(root);
else if (route.view === "print") renderPrintBoards(root);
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
const resp = await fetch("data/variants.json", { cache: "no-cache" });
if (!resp.ok) throw new Error(`HTTP ${resp.status} loading data/variants.json`);
const json = await resp.json();
variants = Array.isArray(json.variants) ? json.variants : [];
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
