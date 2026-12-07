/**
 * Chess Variants Tonight — Main Application Router & Views (Round M01-r02)
 * Pure static JS, relative paths only, hash routing (#/, #/decide, #/variants, #/v/<id>, #/shortlist).
 */
(function () {
  "use strict";

  const STORAGE_KEY = "cv_inventory_v1";
  const SHORTLIST_KEY = "cv_shortlist_v1";
  const THEME_KEY = "cv_theme_v1";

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
    { key: "sq-6x6-1", label: "6×6 board", shape: "square", files: 6, ranks: 6, count: 1 },
    { key: "sq-5x5-1", label: "5×5 board", shape: "square", files: 5, ranks: 5, count: 1 },
    { key: "sq-4x5-1", label: "4×5 board", shape: "square", files: 4, ranks: 5, count: 1 },
    { key: "pt-9x10-1", label: "9×10 points", shape: "points", files: 9, ranks: 10, count: 1 },
    { key: "sq-12x8-1", label: "12×8 board", shape: "square", files: 12, ranks: 8, count: 1 },
    { key: "cr-14x14-1", label: "14×14 cross", shape: "cross", files: 14, ranks: 14, count: 1 },
    { key: "hx-11x11-1", label: "91-hex board", shape: "hex", files: 11, ranks: 11, count: 1 }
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
      // ignore storage restrictions
    }
    return clone(DEFAULT_INVENTORY);
  }

  function saveInventory() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory));
    } catch (_) {
      // ignore storage restrictions
    }
  }

  function loadShortlist() {
    try {
      const raw = window.localStorage.getItem(SHORTLIST_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set(arr.filter((x) => typeof x === "string"));
      }
    } catch (_) {
      // ignore
    }
    return new Set();
  }

  function saveShortlist() {
    try {
      window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(Array.from(shortlist)));
    } catch (_) {
      // ignore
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
      // ignore malformed shared URLs gracefully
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
    const m = /^\/v\/([a-z0-9-]+)\/?$/i.exec(raw);
    if (m) return { view: "variant", id: m[1].toLowerCase() };
    return { view: "notfound", raw };
  }

  function updateNavActive(view) {
    document.querySelectorAll(".nav-item").forEach((el) => {
      const target = el.getAttribute("data-nav");
      const active = target === view || ((view === "variant" || view === "pieces") && target === "variants");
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
      <div class="vcard-wrap" data-wrap-id="${esc(v.id)}" data-family="${esc(v.family)}" data-status="${esc(res.status)}" data-search="${esc(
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
      </section>

      <section>
        <div class="tier-header">
          <h2>Ready on your current table</h2>
          <a href="#/decide" style="font-size:0.9rem;font-weight:600;">Customize →</a>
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
          </div>
          <div id="pick-spotlight-slot">${pickedRes ? renderSpotlightHTML(pickedRes) : ""}</div>
        </div>

        ${renderTierSection("Ready now", "tier-badge--ready", ready)}
        ${renderTierSection("Playable with stand-ins", "tier-badge--substitute", substitute)}
        ${renderTierSection("Missing equipment", "tier-badge--missing", missing)}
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
      <p>Every game is verified against primary rulesets with starting diagrams and stand-in tips. <a href="#/pieces" style="font-weight:600;text-decoration:underline;">Browse Fairy &amp; Regional Piece Glossary →</a></p>

      <input type="search" id="cv-browse-search" class="search-box" placeholder="Search by name, alias, or vibe (e.g. Fischer, duck, 5x5, cannon)..." aria-label="Filter variants">

      <div class="chip-row" role="group" aria-label="Filter by family">
        <button type="button" class="chip" id="cv-playable-only" aria-pressed="false">Playable now only</button>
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
    `;

    let activeFam = "all";
    let playableOnly = false;
    const searchEl = root.querySelector("#cv-browse-search");
    const playableBtn = root.querySelector("#cv-playable-only");
    const countEl = root.querySelector("#cv-browse-count");
    const emptyEl = root.querySelector("#cv-browse-empty");
    const wraps = Array.from(root.querySelectorAll(".vcard-wrap"));

    function applyFilter() {
      const q = (searchEl.value || "").trim().toLowerCase();
      let shown = 0;
      wraps.forEach((wrap) => {
        const famOk = activeFam === "all" || wrap.getAttribute("data-family") === activeFam;
        const playOk = !playableOnly || wrap.getAttribute("data-status") !== "missing";
        const textOk = !q || fuzzyMatches(wrap.getAttribute("data-search") || "", q);
        const visible = famOk && playOk && textOk;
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
      playableOnly = false;
      playableBtn.setAttribute("aria-pressed", "false");
      root.querySelectorAll("[data-fam-filter]").forEach((b) => {
        const on = b.getAttribute("data-fam-filter") === "all";
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyFilter();
    });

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
          <button type="button" class="btn btn-secondary btn-block" id="cv-shortlist-clear">Clear shortlist</button>
        </div>
        <div id="shortlist-spotlight-slot"></div>
      </div>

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
                  ${starredVariants.slice(0, 3).map((v) => `<th><a href="#/v/${esc(v.id)}">${esc(v.name)}</a></th>`).join("")}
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
    root.querySelector("#cv-shortlist-clear").addEventListener("click", () => {
      shortlist.clear();
      saveShortlist();
      renderShortlist(root);
    });
    bindStarButtons(root, () => renderShortlist(root));
  }

  function renderVariantDetail(root, id) {
    const v = variantsById.get(id);
    if (!v) {
      renderNotFound(root, `#/v/${id}`);
      return;
    }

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
      </div>

      <section class="teach-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <h2 style="margin:0;">Teach it in 60 seconds</h2>
          <button type="button" class="chip" id="cv-copy-rules" style="min-height:40px;padding:6px 12px;font-size:0.84rem;">Copy rules</button>
        </div>
        <p style="color:var(--ink-ivory);margin-bottom:10px;">${esc(v.rules.summary)}</p>
        <ul class="rule-list" style="color:var(--ink-ivory);">
          ${v.rules.changes.map((c) => `<li>${esc(c)}</li>`).join("")}
        </ul>
      </section>

      <section class="club-card">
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
            : v.setup.randomized
            ? `<p style="font-size:0.9rem;color:var(--brass-hi);">Example randomized layout shown below.</p>`
            : ""
        }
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
        <h3 style="margin-top:16px;">Interactive setup checklist</h3>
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

      <section class="club-card">
        <span class="eyebrow">Equipment &amp; Stand-Ins</span>
        <h2>What you need on the table</h2>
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

      <section class="club-card">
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

    root.querySelectorAll("[data-setup-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const done = btn.getAttribute("aria-pressed") === "true";
        btn.setAttribute("aria-pressed", done ? "false" : "true");
        const box = btn.querySelector(".setup-check-box");
        if (box) box.textContent = done ? "" : "✓";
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
      <div class="variant-list">
        ${list
          .map(
            (p) => `
          <div class="club-card" style="margin-bottom:0;">
            <div class="fairy-row" style="padding:0;background:none;border:none;">
              <div class="fairy-icon">${window.CVBoard.renderPieceSVG(p.code, p.code === "D" ? "n" : "w", 36)}</div>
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

    if (route.view === "home") renderHome(root);
    else if (route.view === "decide") renderDecider(root);
    else if (route.view === "variants") renderVariantsBrowse(root);
    else if (route.view === "shortlist") renderShortlist(root);
    else if (route.view === "pieces") renderPiecesGlossary(root);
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
