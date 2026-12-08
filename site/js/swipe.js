/* Morphing Swipe Deck & Viewer (FLIP piece gliding + board resizing) */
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

  function renderMorphBoard(boardBox, v, prevPieceCoords, animate, arenaSize) {
    const ARENA = arenaSize || 292;
    const useAnim = animate && !reducedMotion();
    const b0 = v.equipment && v.equipment.boards && v.equipment.boards[0];

    if (!b0 || (b0.shape !== "square" && b0.shape !== "points")) {
      boardBox.style.width = "248px";
      boardBox.style.height = "248px";
      const shapeLabel = !b0 ? "Mind Board" : (b0.shape.toUpperCase() + " BOARD");
      boardBox.innerHTML = `<div class="sw-special-board"><span class="eyebrow">${esc(shapeLabel)}</span></div>`;
      return new Map();
    }

    const files = Math.max(3, b0.files || 8);
    const ranks = Math.max(3, b0.ranks || 8);
    const isStdSize = files === 8 && ranks === 8 && b0.shape === "square";
    const sizeScale = Math.min(1, Math.max(0.6, Math.max(files, ranks) / 10));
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

    if (useAnim && prevPieceCoords && prevPieceCoords.size > 0) {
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
      void boardBox.offsetWidth;
      els.forEach((el) => {
        const k = el.getAttribute("data-pkey");
        const next = nextCoords.get(k);
        if (!next) return;
        el.style.transition = "transform 400ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease";
        el.style.opacity = "1";
        el.style.transform = `translate3d(${next.x.toFixed(1)}px,${next.y.toFixed(1)}px,0) scale(1)`;
      });
    }
    return nextCoords;
  }

  function heartSVG(filled) {
    return `<svg viewBox="0 0 24 24" width="20" height="20" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.7-9.4-9.2C1.2 8 3.2 4.5 6.8 4.5c2 0 3.7 1.1 5.2 2.8 1.5-1.7 3.2-2.8 5.2-2.8 3.6 0 5.6 3.5 4.2 6.8-1.9 4.5-9.4 9.2-9.4 9.2z"/></svg>`;
  }

  /* ============================================================
     HOME FRONT-DOOR SWIPE DECK (Moonshot #2)
     ============================================================ */
  let activeHomeKeyHandler = null;

  function mountHomeDeck(container, opts) {
    opts = opts || {};
    if (activeHomeKeyHandler) {
      document.removeEventListener("keydown", activeHomeKeyHandler);
      activeHomeKeyHandler = null;
    }

    let shortlistMode = false;
    let items = [];
    let idx = 0;
    let endOfDeck = false;
    let prevPieceCoords = new Map();
    let touchStartX = 0, touchStartY = 0;

    container.innerHTML = `
      <section class="deck-shell" data-cv="deck">
        <div class="deck-topbar">
          <button type="button" class="deck-table-btn" id="deck-table-btn" aria-label="Edit your table">
            <span class="ready-dot ready-dot--ready" aria-hidden="true"></span>
            <span id="deck-table-label">Your table</span>
          </button>
          <div class="deck-top-icons">
            <button type="button" class="icon-btn" id="deck-shortlist-btn" aria-pressed="false" aria-label="Swipe shortlist stack" title="Shortlist stack">
              <span class="nav-icon-wrap">
                ${heartSVG(false)}
                <span class="nav-badge" id="deck-sl-badge" hidden>0</span>
              </span>
            </button>
            <button type="button" class="icon-btn" id="deck-filter-btn" aria-label="Deck filters" title="Deck filters">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
            </button>
            <button type="button" class="icon-btn" id="deck-shuffle-btn" aria-label="Surprise me" title="Surprise me">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>
            </button>
          </div>
        </div>

        <div class="deck-card" id="deck-card" data-cv="deck-card">
          <div class="deck-board-wrap" id="deck-board-wrap">
            <div class="swipe-board-box" id="deck-board-box"></div>
          </div>
          <div class="deck-end-card" id="deck-end-card" hidden>
            <h2>End of deck</h2>
            <div class="deck-end-btns">
              <button type="button" class="btn btn-primary" id="deck-end-shuffle">Shuffle</button>
              <button type="button" class="btn btn-secondary" id="deck-end-restart">Restart</button>
            </div>
          </div>
          <div class="deck-swipe-hint deck-swipe-hint--left" id="deck-hint-left" aria-hidden="true">Next &rarr;</div>
          <div class="deck-swipe-hint deck-swipe-hint--right" id="deck-hint-right" aria-hidden="true">&larr; Prev</div>
          <div class="deck-footer" id="deck-footer">
            <div class="deck-info-main">
              <div class="deck-title-col">
                <span class="ready-dot ready-dot--ready" id="deck-status-dot" aria-hidden="true"></span>
                <h1 id="deck-title">Chess Variants</h1>
              </div>
              <div class="deck-meta-row" id="deck-meta"></div>
              <p class="deck-tagline" id="deck-tagline"></p>
            </div>
            <div class="deck-fp-col">
              <span class="deck-counter" id="deck-counter"></span>
              <div id="deck-fp"></div>
            </div>
          </div>
        </div>

        <div class="deck-actions" id="deck-actions">
          <button type="button" class="deck-nav-btn" id="deck-prev" aria-label="Previous variant">&larr;</button>
          <button type="button" class="deck-heart-btn" id="deck-heart" aria-pressed="false" aria-label="Shortlist">${heartSVG(false)}</button>
          <a href="#/" class="btn btn-secondary deck-play-btn" id="deck-play">Play</a>
          <a href="#/" class="btn btn-primary" id="deck-open">Open</a>
          <button type="button" class="deck-nav-btn" id="deck-next" aria-label="Next variant">&rarr;</button>
        </div>
      </section>
    `;

    const tableBtn = container.querySelector("#deck-table-btn");
    const tableLabel = container.querySelector("#deck-table-label");
    const slBtn = container.querySelector("#deck-shortlist-btn");
    const slBadge = container.querySelector("#deck-sl-badge");
    const filterBtn = container.querySelector("#deck-filter-btn");
    const shuffleBtn = container.querySelector("#deck-shuffle-btn");
    const cardEl = container.querySelector("#deck-card");
    const boardWrap = container.querySelector("#deck-board-wrap");
    const boardBox = container.querySelector("#deck-board-box");
    const endCard = container.querySelector("#deck-end-card");
    const footerEl = container.querySelector("#deck-footer");
    const statusDot = container.querySelector("#deck-status-dot");
    const titleEl = container.querySelector("#deck-title");
    const counterEl = container.querySelector("#deck-counter");
    const fpEl = container.querySelector("#deck-fp");
    const heartBtn = container.querySelector("#deck-heart");
    const openLink = container.querySelector("#deck-open");
    const playLink = container.querySelector("#deck-play");
    const metaEl = container.querySelector("#deck-meta");
    const tagEl = container.querySelector("#deck-tagline");
    const hintLeft = container.querySelector("#deck-hint-left");
    const hintRight = container.querySelector("#deck-hint-right");

    function updateBadges() {
      const count = typeof opts.getTableCount === "function" ? opts.getTableCount() : items.length;
      tableLabel.innerHTML = shortlistMode ? `Shortlist &middot; <strong>${items.length}</strong>` : `Your table &middot; <strong>${count}</strong>`;
      const slCount = typeof opts.getShortlistCount === "function" ? opts.getShortlistCount() : 0;
      slBadge.textContent = String(slCount);
      slBadge.hidden = slCount === 0;
      slBtn.setAttribute("aria-pressed", shortlistMode ? "true" : "false");
      if (filterBtn && typeof opts.hasActiveFilters === "function") {
        filterBtn.setAttribute("aria-pressed", opts.hasActiveFilters() ? "true" : "false");
      }
    }

    function paintHeart(v) {
      if (!v || !heartBtn) return;
      const on = typeof opts.isStarred === "function" ? !!opts.isStarred(v.id) : false;
      heartBtn.setAttribute("aria-pressed", on ? "true" : "false");
      heartBtn.setAttribute("aria-label", on ? "Remove " + v.name + " from shortlist" : "Shortlist " + v.name);
      heartBtn.innerHTML = heartSVG(on);
    }

    function paintCard(animate) {
      updateBadges();
      if (!items.length || endOfDeck) {
        boardWrap.hidden = true;
        footerEl.hidden = true;
        endCard.hidden = false;
        const h2 = endCard.querySelector("h2");
        if (h2) h2.textContent = !items.length ? (shortlistMode ? "Empty shortlist" : "No matches") : "End of deck";
        return;
      }
      boardWrap.hidden = false;
      footerEl.hidden = false;
      endCard.hidden = true;

      const entry = items[idx];
      const v = entry.v;
      const res = entry.res;
      titleEl.textContent = v.name;
      counterEl.textContent = `${idx + 1}/${items.length}`;
      statusDot.className = "ready-dot " + (res.status === "ready" ? "ready-dot--ready" : res.status === "substitute" ? "ready-dot--substitute" : "ready-dot--missing");
      openLink.setAttribute("href", `#/v/${v.id}`);
      if (playLink) playLink.setAttribute("href", `#/play/${v.id}`);
      if (metaEl && v.equipment) {
        const pMin = v.equipment.players.min, pMax = v.equipment.players.max;
        const pTxt = pMin === pMax ? pMin + "P" : pMin + "–" + pMax + "P";
        const b = v.equipment.boards && v.equipment.boards[0];
        const bTxt = b ? `${b.files}×${b.ranks}` : "0×0";
        const mTxt = v.minutes ? `${v.minutes.min}–${v.minutes.max}m` : "";
        metaEl.textContent = `${pTxt} · ${bTxt} · ${mTxt}`;
      }
      if (tagEl) {
        const rawTag = String(v.tagline || "").trim();
        const words = rawTag.split(/\s+/);
        tagEl.textContent = words.length > 7 ? words.slice(0, 7).join(" ") + "…" : rawTag;
      }
      fpEl.innerHTML = typeof opts.renderFingerprint === "function" ? opts.renderFingerprint(v, 38) : "";
      paintHeart(v);
      prevPieceCoords = renderMorphBoard(boardBox, v, prevPieceCoords, animate, 290);
    }

    function loadDeck(animate, doShuffle) {
      const raw = shortlistMode
        ? (typeof opts.getShortlistDeck === "function" ? opts.getShortlistDeck() : [])
        : (typeof opts.getDeck === "function" ? opts.getDeck() : []);
      items = raw.slice();
      if (doShuffle && items.length > 1) {
        for (let i = items.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = items[i]; items[i] = items[j]; items[j] = tmp;
        }
      }
      idx = 0;
      endOfDeck = false;
      paintCard(animate);
    }

    function step(delta) {
      if (!items.length) return;
      if (endOfDeck) {
        endOfDeck = false;
        idx = delta > 0 ? 0 : items.length - 1;
        paintCard(true);
        return;
      }
      const nextIdx = idx + delta;
      if (nextIdx >= items.length) {
        endOfDeck = true;
        paintCard(false);
        return;
      }
      idx = nextIdx < 0 ? items.length - 1 : nextIdx;
      paintCard(true);
    }

    container.querySelector("#deck-prev").addEventListener("click", () => step(-1));
    container.querySelector("#deck-next").addEventListener("click", () => step(1));
    shuffleBtn.addEventListener("click", () => loadDeck(true, true));
    container.querySelector("#deck-end-shuffle").addEventListener("click", () => loadDeck(true, true));
    container.querySelector("#deck-end-restart").addEventListener("click", () => { endOfDeck = false; idx = 0; paintCard(true); });

    slBtn.addEventListener("click", () => {
      shortlistMode = !shortlistMode;
      loadDeck(true, false);
    });

    tableBtn.addEventListener("click", () => {
      if (typeof opts.onOpenTable === "function") opts.onOpenTable(() => loadDeck(true, false));
    });

    filterBtn.addEventListener("click", () => {
      if (typeof opts.onOpenFilters === "function") opts.onOpenFilters(() => loadDeck(true, false));
    });

    heartBtn.addEventListener("click", () => {
      const entry = items[idx];
      if (!entry) return;
      if (typeof opts.onToggleStar === "function") opts.onToggleStar(entry.v.id);
      paintHeart(entry.v);
      updateBadges();
    });

    let dragging = false, dragPid = null, dragDX = 0, dragDY = 0, wasDrag = false;
    function resetCardTransform(animated) {
      cardEl.style.transition = animated ? "transform 220ms cubic-bezier(0.22,1,0.36,1)" : "none";
      cardEl.style.transform = "";
      if (hintLeft) hintLeft.style.opacity = "0";
      if (hintRight) hintRight.style.opacity = "0";
    }
    function commitSwipe(dir) {
      const flyX = dir > 0 ? -360 : 360;
      cardEl.style.transition = "transform 180ms ease-in, opacity 180ms ease-in";
      cardEl.style.transform = `translate3d(${flyX}px, 0, 0) rotate(${dir > 0 ? -10 : 10}deg)`;
      cardEl.style.opacity = "0.25";
      setTimeout(() => {
        cardEl.style.transition = "none";
        cardEl.style.transform = "";
        cardEl.style.opacity = "1";
        if (hintLeft) hintLeft.style.opacity = "0";
        if (hintRight) hintRight.style.opacity = "0";
        step(dir);
      }, 170);
    }

    boardWrap.addEventListener("click", () => {
      if (wasDrag) { wasDrag = false; return; }
      const entry = items[idx];
      if (entry && !endOfDeck) window.location.hash = `#/v/${entry.v.id}`;
    });

    cardEl.addEventListener("pointerdown", (ev) => {
      if (ev.button && ev.button !== 0) return;
      if (ev.target && ev.target.closest("button, a")) return;
      dragging = true; dragPid = ev.pointerId; wasDrag = false;
      touchStartX = ev.clientX; touchStartY = ev.clientY;
      dragDX = 0; dragDY = 0;
      cardEl.style.transition = "none";
      try { cardEl.setPointerCapture(ev.pointerId); } catch (_) {}
    });

    cardEl.addEventListener("pointermove", (ev) => {
      if (!dragging || ev.pointerId !== dragPid) return;
      dragDX = ev.clientX - touchStartX;
      dragDY = ev.clientY - touchStartY;
      if (Math.abs(dragDX) > 10 || Math.abs(dragDY) > 10) wasDrag = true;
      if (Math.abs(dragDX) > Math.abs(dragDY) * 0.7) {
        const rot = Math.max(-12, Math.min(12, dragDX * 0.04));
        cardEl.style.transform = `translate3d(${dragDX.toFixed(1)}px, ${(dragDY * 0.12).toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
        const ratio = Math.min(1, Math.max(0, (Math.abs(dragDX) - 18) / 72));
        if (hintLeft) hintLeft.style.opacity = dragDX < -18 ? ratio.toFixed(2) : "0";
        if (hintRight) hintRight.style.opacity = dragDX > 18 ? ratio.toFixed(2) : "0";
      }
    });

    function finishDrag(ev) {
      if (!dragging || (ev && ev.pointerId !== dragPid)) return;
      dragging = false;
      try { if (dragPid != null) cardEl.releasePointerCapture(dragPid); } catch (_) {}
      dragPid = null;
      if (Math.abs(dragDX) > 52 && Math.abs(dragDX) > Math.abs(dragDY)) {
        commitSwipe(dragDX < 0 ? 1 : -1);
      } else if (dragDY < -60 && Math.abs(dragDY) > Math.abs(dragDX) && !endOfDeck && items[idx]) {
        resetCardTransform(true);
        window.location.hash = `#/v/${items[idx].v.id}`;
      } else {
        resetCardTransform(true);
      }
    }
    cardEl.addEventListener("pointerup", finishDrag);
    cardEl.addEventListener("pointercancel", finishDrag);

    activeHomeKeyHandler = function (ev) {
      if (!document.body.contains(container)) {
        document.removeEventListener("keydown", activeHomeKeyHandler);
        activeHomeKeyHandler = null;
        return;
      }
      if (document.querySelector(".cv-sheet-backdrop") || document.getElementById("cv-swipe-overlay")) return;
      if (ev.key === "ArrowRight") step(1);
      else if (ev.key === "ArrowLeft") step(-1);
      else if (ev.key === "ArrowUp" && !endOfDeck && items[idx]) window.location.hash = `#/v/${items[idx].v.id}`;
    };
    document.addEventListener("keydown", activeHomeKeyHandler);

    loadDeck(false, false);
    return { refresh: (anim) => loadDeck(anim !== false, false) };
  }

  /* ============================================================
     MODAL SWIPE VIEWER (from Browse, Decider, Shortlist)
     ============================================================ */
  function openSwipeViewer(items, startIndex, opts) {
    opts = opts || {};
    if (!items || !items.length) return;
    const prev = document.getElementById("cv-swipe-overlay");
    if (prev) prev.remove();

    let idx = Math.max(0, Math.min(items.length - 1, startIndex || 0));
    let prevPieceCoords = new Map();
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
              ${heartSVG(false)}
            </button>
            <button type="button" class="tree-sheet-close" id="sw-close" aria-label="Close swipe viewer">&times;</button>
          </div>
        </div>
        <div class="swipe-stage" id="sw-stage">
          <div class="swipe-board-box" id="sw-board-box"></div>
        </div>
        <div class="swipe-info" id="sw-info"></div>
        <div class="swipe-controls">
          <button type="button" class="btn btn-secondary sw-nav-btn" id="sw-prev" aria-label="Previous variant">&larr;</button>
          <a href="#/" class="btn btn-primary sw-open-btn" id="sw-open">Open</a>
          <button type="button" class="btn btn-secondary sw-nav-btn" id="sw-next" aria-label="Next variant">&rarr;</button>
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
      starBtn.innerHTML = heartSVG(on);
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

      const dotClass = res.status === "ready" ? "ready-dot--ready" : res.status === "substitute" ? "ready-dot--substitute" : "ready-dot--missing";
      infoEl.innerHTML = `
        <div class="vcard-calm-head" style="margin-bottom:4px;">
          <span class="ready-dot ${dotClass}" aria-hidden="true"></span>
          <h2 class="sw-title" style="margin:0;">${esc(v.name)}</h2>
        </div>
        <p class="sw-tagline">${esc(v.tagline)}</p>
      `;
      prevPieceCoords = renderMorphBoard(boardBox, v, prevPieceCoords, animate, 300);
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

    stageEl.addEventListener("touchstart", (ev) => {
      if (ev.touches.length !== 1) return;
      touchStartX = ev.touches[0].clientX;
      touchStartY = ev.touches[0].clientY;
    }, { passive: true });
    stageEl.addEventListener("touchend", (ev) => {
      if (!ev.changedTouches.length) return;
      const dx = ev.changedTouches[0].clientX - touchStartX;
      const dy = ev.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
      else if (dy < -55 && Math.abs(dy) > Math.abs(dx) && items[idx]) { close(); window.location.hash = `#/v/${items[idx].v.id}`; }
    }, { passive: true });

    renderCurrent(false);
  }

  global.CVSwipe = { openSwipeViewer, mountHomeDeck };
})(typeof window !== "undefined" ? window : globalThis);
