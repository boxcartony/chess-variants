/* Moonshot #2: Full-Screen Morphing Swipe Viewer (FLIP piece gliding + board resizing) */
(function (global) {
  "use strict";

  const STD_MAP = {
    a1:"Rw",b1:"Nw",c1:"Bw",d1:"Qw",e1:"Kw",f1:"Bw",g1:"Nw",h1:"Rw",
    a2:"Pw",b2:"Pw",c2:"Pw",d2:"Pw",e2:"Pw",f2:"Pw",g2:"Pw",h2:"Pw",
    a7:"Pb",b7:"Pb",c7:"Pb",d7:"Pb",e7:"Pb",f7:"Pb",g7:"Pb",h7:"Pb",
    a8:"Rb",b8:"Nb",c8:"Bb",d8:"Qb",e8:"Kb",f8:"Bb",g8:"Nb",h8:"Rb"
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function reducedMotion() {
    return typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function pieceGlyph(p, c) {
    const isW = c === "w";
    const fill = isW ? "#f3ede0" : "#181d18";
    const stroke = isW ? "#1a1712" : "#e5c372";
    const isFairy = !/^[KQRBNP]$/.test(p);
    if (isFairy) {
      return `<svg viewBox="0 0 36 36" class="sw-piece-svg"><polygon points="18,4 31,18 18,32 5,18" fill="${isW ? "#e5c372" : "#2b1e15"}" stroke="${isW ? "#12100b" : "#e5c372"}" stroke-width="2"/><text x="18" y="22.5" text-anchor="middle" font-size="13" font-weight="700" fill="${isW ? "#12100b" : "#f3ede0"}">${esc(p)}</text></svg>`;
    }
    const shapes = {
      K: `<path d="M18 6v6M15 9h6M11 28h14l2-11-5 3-4-6-4 6-5-3z" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>`,
      Q: `<path d="M10 28h16l2-12-5 4-5-8-5 8-5-4z" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="18" cy="9" r="2" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`,
      R: `<path d="M11 28h14v-3l-2-2v-8l2-2V9h-3v2h-2.5V9h-3v2H14V9h-3v4l2 2v8l-2 2z" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>`,
      B: `<path d="M12 28h12l-1.5-5c2.5-2.5 2.5-7 0-10L18 8l-4.5 5c-2.5 3-2.5 7.5 0 10z" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="18" cy="7" r="2" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`,
      N: `<path d="M11 28h15l-1-5c0-6-1-12-6-14l-2-3-1.5 3c-3 1.5-5.5 5-5.5 8l3.5 1.5 2.5-2c.5 2.5-2.5 6-5 11.5z" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>`,
      P: `<circle cx="18" cy="12" r="4.5" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><path d="M12 28h12l-2-9h-8z" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>`,
    };
    return `<svg viewBox="0 0 36 36" class="sw-piece-svg">${shapes[p] || shapes.P}</svg>`;
  }

  function openSwipeViewer(items, startIndex, opts) {
    opts = opts || {};
    if (!items || !items.length) return;
    // Remove any existing overlay
    const prev = document.getElementById("cv-swipe-overlay");
    if (prev) prev.remove();

    let idx = Math.max(0, Math.min(items.length - 1, startIndex || 0));
    let prevPieceCoords = new Map(); // key "p:c:ord" -> {x, y}
    let touchStartX = 0, touchStartY = 0;

    const overlay = document.createElement("div");
    overlay.id = "cv-swipe-overlay";
    overlay.className = "swipe-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Morphing variant swipe viewer");

    overlay.innerHTML = `
      <div class="swipe-shell">
        <div class="swipe-top">
          <span class="swipe-counter" id="sw-counter">1 / ${items.length}</span>
          <div class="swipe-top-actions">
            <button type="button" class="sw-star-btn" id="sw-star" aria-pressed="false" aria-label="Add to shortlist">
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6 6.2 20.7l1.1-6.5-4.7-4.6 6.5-.9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
            </button>
            <button type="button" class="tree-sheet-close" id="sw-close" aria-label="Close swipe viewer">&times;</button>
          </div>
        </div>
        <div class="swipe-stage" id="sw-stage">
          <div class="swipe-board-box" id="sw-board-box"></div>
        </div>
        <div class="swipe-info" id="sw-info"></div>
        <div class="swipe-controls">
          <button type="button" class="btn btn-secondary sw-nav-btn" id="sw-prev" aria-label="Previous variant">&larr; Prev</button>
          <a href="#/" class="btn btn-primary sw-open-btn" id="sw-open">Setup &amp; Rules</a>
          <button type="button" class="btn btn-secondary sw-nav-btn" id="sw-next" aria-label="Next variant">Next &rarr;</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";

    const counterEl = overlay.querySelector("#sw-counter");
    const boardBox = overlay.querySelector("#sw-board-box");
    const infoEl = overlay.querySelector("#sw-info");
    const openLink = overlay.querySelector("#sw-open");
    const stageEl = overlay.querySelector("#sw-stage");
    const starBtn = overlay.querySelector("#sw-star");

    function paintStar(v) {
      if (!starBtn) return;
      const on = typeof opts.isStarred === "function" ? !!opts.isStarred(v.id) : false;
      starBtn.setAttribute("aria-pressed", on ? "true" : "false");
      starBtn.setAttribute("aria-label", on ? "Remove " + v.name + " from shortlist" : "Add " + v.name + " to shortlist");
      const p = starBtn.querySelector("path");
      if (p) p.setAttribute("fill", on ? "currentColor" : "none");
    }
    if (starBtn) {
      starBtn.addEventListener("click", () => {
        const v = items[idx] && items[idx].v;
        if (!v) return;
        if (typeof opts.onToggleStar === "function") opts.onToggleStar(v.id);
        paintStar(v);
      });
    }

    function close() {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      overlay.remove();
    }

    function renderCurrent(animate) {
      const entry = items[idx];
      const v = entry.v;
      const res = entry.res;
      counterEl.textContent = `${idx + 1} / ${items.length}`;
      paintStar(v);
      openLink.setAttribute("href", `#/v/${v.id}`);
      openLink.onclick = () => close();

      const b0 = v.equipment && v.equipment.boards && v.equipment.boards[0];
      const badgeClass = res.status === "ready" ? "tier-badge--ready" : res.status === "substitute" ? "tier-badge--substitute" : "tier-badge--missing";
      const badgeText = res.status === "ready" ? "Ready on your table" : res.status === "substitute" ? "Playable with stand-ins" : "Needs extra gear";
      const boardLabel = b0 ? (b0.shape === "square" || b0.shape === "points" ? `${b0.files}×${b0.ranks} ${b0.shape}` : b0.shape + " board") : "No board needed";

      infoEl.innerHTML = `
        <div class="sw-meta-row">
          <span class="tier-badge ${badgeClass}">${badgeText}</span>
          <span class="meta-pill">${esc(boardLabel)}</span>
          <span class="meta-pill">${v.minutes.min}–${v.minutes.max}m</span>
        </div>
        <h2 class="sw-title">${esc(v.name)}</h2>
        <p class="sw-tagline">${esc(v.tagline)}</p>
      `;

      // Compute physical board dimensions inside 312x312 arena so board visibly grows/shrinks!
      const ARENA = 304;
      const useAnim = animate && !reducedMotion();

      if (!b0 || (b0.shape !== "square" && b0.shape !== "points")) {
        // Non-grid board (hex, cross, circular, blindfold): smooth crossfade morph
        boardBox.style.width = "260px";
        boardBox.style.height = "260px";
        const shapeLabel = !b0 ? "Blindfold / Mind Board" : (b0.shape.toUpperCase() + " BOARD");
        boardBox.innerHTML = `
          <div class="sw-special-board">
            <span class="eyebrow">${esc(shapeLabel)}</span>
            <p>${esc(v.tagline)}</p>
          </div>
        `;
        prevPieceCoords.clear();
        return;
      }

      const files = Math.max(3, b0.files || 8);
      const ranks = Math.max(3, b0.ranks || 8);
      const isStdSize = files === 8 && ranks === 8 && b0.shape === "square";
      const sizeScale = Math.min(1, Math.max(0.58, Math.max(files, ranks) / 10));
      const maxDim = ARENA * sizeScale;
      const ratio = files / ranks;
      let bw = maxDim, bh = maxDim;
      if (ratio > 1) bh = maxDim / ratio;
      else bw = maxDim * ratio;

      boardBox.style.width = `${Math.round(bw)}px`;
      boardBox.style.height = `${Math.round(bh)}px`;

      const cw = bw / files;
      const ch = bh / ranks;
      const pl = (v.setup && v.setup.placement) || [];
      const plMap = {};
      pl.forEach((it) => { plMap[it.sq] = it.p + it.c; });

      // Build grid squares
      let gridHTML = `<div class="sw-grid" style="grid-template-columns:repeat(${files},1fr);grid-template-rows:repeat(${ranks},1fr);">`;
      for (let r = ranks; r >= 1; r--) {
        for (let f = 0; f < files; f++) {
          const sq = String.fromCharCode(97 + f) + r;
          const isLight = (f + r) % 2 === 1;
          const diffSq = !isStdSize ? (f >= 8 || r > 8) : (STD_MAP[sq] && !plMap[sq]);
          gridHTML += `<div class="sw-sq ${isLight ? "is-light" : "is-dark"}${diffSq ? " is-diff" : ""}"></div>`;
        }
      }
      gridHTML += `</div>`;

      // Build pieces with FLIP keys ("P:w:0", "P:w:1", ...)
      const counts = {};
      const nextCoords = new Map();
      let piecesHTML = `<div class="sw-pieces">`;
      pl.forEach((it) => {
        const m = /^([a-z])(\d+)$/.exec(it.sq || "");
        if (!m) return;
        const f = m[1].charCodeAt(0) - 97;
        const r = parseInt(m[2], 10);
        if (f < 0 || f >= files || r < 1 || r > ranks) return;
        const baseKey = `${it.p}:${it.c}`;
        const ord = counts[baseKey] || 0;
        counts[baseKey] = ord + 1;
        const key = `${baseKey}:${ord}`;
        const x = f * cw;
        const y = (ranks - r) * ch;
        nextCoords.set(key, { x, y });
        const differs = !/^[KQRBNP]$/.test(it.p) || !isStdSize || STD_MAP[it.sq] !== (it.p + it.c);
        piecesHTML += `<div class="sw-piece${differs ? " is-diff" : ""}" data-pkey="${esc(key)}" style="width:${cw.toFixed(1)}px;height:${ch.toFixed(1)}px;transform:translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0);">${pieceGlyph(it.p, it.c)}</div>`;
      });
      piecesHTML += `</div>`;

      boardBox.innerHTML = gridHTML + piecesHTML;

      // Apply FLIP glide from previous coordinates!
      if (useAnim && prevPieceCoords.size > 0) {
        const els = boardBox.querySelectorAll(".sw-piece");
        els.forEach((el) => {
          const k = el.getAttribute("data-pkey");
          const next = nextCoords.get(k);
          const old = prevPieceCoords.get(k);
          if (old && next) {
            el.style.transition = "none";
            el.style.transform = `translate3d(${old.x.toFixed(1)}px,${old.y.toFixed(1)}px,0)`;
          } else if (next) {
            el.style.transition = "none";
            el.style.opacity = "0";
            el.style.transform = `translate3d(${next.x.toFixed(1)}px,${(next.y - 16).toFixed(1)}px,0) scale(0.75)`;
          }
        });
        // Force reflow once, then glide cleanly to target
        void boardBox.offsetWidth;
        els.forEach((el) => {
          const k = el.getAttribute("data-pkey");
          const next = nextCoords.get(k);
          if (!next) return;
          el.style.transition = "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease";
          el.style.opacity = "1";
          el.style.transform = `translate3d(${next.x.toFixed(1)}px,${next.y.toFixed(1)}px,0) scale(1)`;
        });
      }
      prevPieceCoords = nextCoords;
    }

    function step(delta) {
      idx = (idx + delta + items.length) % items.length;
      renderCurrent(true);
    }

    function onKey(ev) {
      if (ev.key === "Escape") close();
      else if (ev.key === "ArrowRight") step(1);
      else if (ev.key === "ArrowLeft") step(-1);
    }
    document.addEventListener("keydown", onKey);

    overlay.querySelector("#sw-close").addEventListener("click", close);
    overlay.querySelector("#sw-prev").addEventListener("click", () => step(-1));
    overlay.querySelector("#sw-next").addEventListener("click", () => step(1));

    // Touch swipe left/right on stage
    stageEl.addEventListener("touchstart", (ev) => {
      if (ev.touches.length !== 1) return;
      touchStartX = ev.touches[0].clientX;
      touchStartY = ev.touches[0].clientY;
    }, { passive: true });
    stageEl.addEventListener("touchend", (ev) => {
      if (!ev.changedTouches.length) return;
      const dx = ev.changedTouches[0].clientX - touchStartX;
      const dy = ev.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
        step(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    renderCurrent(false);
  }

  global.CVSwipe = { openSwipeViewer };
})(typeof window !== "undefined" ? window : globalThis);
