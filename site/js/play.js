/* Play mode (#/play/<id>): the game is played on the 2D board, against the bot or a friend; a 3D view beside it
   turns slowly and mirrors every move.
   Every rule comes from js/rules.js (Fairy-Stockfish's rules library); this file only draws and listens. */
(function (global) {
  "use strict";

  const R = () => global.CVRules;
  let allVariantsRef = [];

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function sqName(f, r) { return String.fromCharCode(97 + f) + (r + 1); }
  function parseSq(sq) {
    const m = /^([a-z])(\d+)$/.exec(sq || "");
    return m ? { f: m[1].charCodeAt(0) - 97, r: parseInt(m[2], 10) - 1 } : null;
  }

  const LEVELS = [["beginner", "Beginner"], ["casual", "Casual"], ["club", "Club"], ["strong", "Strong"]];
  const LEVEL_NAME = { beginner: "Beginner", easy: "Beginner", casual: "Casual", club: "Club", strong: "Strong" };

  /* ---------------------------------------------------------------- the public play contract */
  function findVariant(id) {
    return allVariantsRef.find((v) => v.id === id) || null;
  }
  // the list holds slim records; the site loads a variant's full record (data/v/<id>.json) on demand
  async function fullVariant(id) {
    const load = global.CV && global.CV.loadVariant;
    if (typeof load === "function") {
      const v = await load(id);
      if (v) return v;
    }
    return findVariant(id);
  }
  async function gameAfter(id, moves) {
    const v = await fullVariant(id);
    if (!v) throw new Error("unknown variant " + id);
    const game = await R().newGame(v);
    try {
      for (const m of moves || []) game.push(String(m));
    } catch (e) { game.delete(); throw e; }
    return game;
  }
  async function probe(id, moves) {
    const game = await gameAfter(id, moves);
    try {
      return { legal: game.legal().slice(), result: game.result(), fen: game.fen() };
    } finally { game.delete(); }
  }
  async function bot(id, moves, level) {
    const game = await gameAfter(id, moves);
    try {
      const mv = await R().botMove(game, level || "club");
      if (!mv) throw new Error("no legal move");
      return mv;
    } finally { game.delete(); }
  }
  function installContract(allVariants) {
    if (allVariants && allVariants.length) allVariantsRef = allVariants;
    global.CV = global.CV || {};
    global.CV.play = { probe, bot, levels: LEVELS.map((l) => l[0]) };
  }

  function ensureRules() {
    if (global.CVRules) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "js/rules.js";
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("rules failed to load"));
      document.head.appendChild(s);
    });
  }

  /* ============================================================
     PLAY VIEW UI (#/play and #/play/<id>)
     ============================================================ */
  function renderPlayPicker(root, allVariants) {
    installContract(allVariants);
    document.title = "Play — Chess Variants";
    const enforced = (v) => R() && R().profile(v).mode === "enforced";
    const sorted = allVariants.slice().sort((a, b) => (enforced(a) ? 0 : 1) - (enforced(b) ? 0 : 1) || a.name.localeCompare(b.name));
    root.innerHTML = `
      <section class="play-shell" data-cv="play">
        <div class="detail-calm-bar">
          <a href="#/" class="icon-btn" aria-label="Home">&larr;</a>
          <div class="detail-calm-title"><h1>Play</h1></div>
        </div>
        <input type="search" id="play-pick-search" class="search-box" placeholder="Pick a variant…" aria-label="Search variants to play">
        <div class="variant-list" id="play-pick-list">
          ${sorted.map((v, i) => `
            <a href="#/play/${esc(v.id)}" class="variant-card${i >= 40 ? " is-hidden" : ""}" data-play-name="${esc(v.name.toLowerCase())}">
              <div class="vcard-calm-head">
                <span class="ready-dot ${enforced(v) ? "ready-dot--ready" : "ready-dot--substitute"}" aria-hidden="true"></span>
                <span class="vcard-title">${esc(v.name)}</span>
              </div>
            </a>
          `).join("")}
        </div>
      </section>
    `;
    const inp = root.querySelector("#play-pick-search");
    if (inp) {
      inp.addEventListener("input", () => {
        const q = inp.value.trim().toLowerCase();
        let shown = 0;
        root.querySelectorAll("[data-play-name]").forEach((el) => {
          const hit = q ? el.getAttribute("data-play-name").includes(q) : shown < 40;
          el.classList.toggle("is-hidden", !hit);
          if (hit) shown++;
        });
      });
    }
  }

  function renderPlayView(root, variant, allVariants, opts) {
    opts = opts || {};
    installContract(allVariants);
    if (!global.CVRules) {
      root.innerHTML = `<section class="club-card"><p>Setting up the board…</p></section>`;
      ensureRules().then(() => { if (document.body.contains(root)) renderPlayView(root, variant, allVariants, opts); })
        .catch(() => { root.innerHTML = `<section class="club-card"><h1>Play unavailable</h1><p>Please reload the page.</p></section>`; });
      return;
    }
    if (!variant) { renderPlayPicker(root, allVariants || []); return; }
    document.title = `Play ${variant.name} — Chess Variants`;

    const prof = R().profile(variant);
    const enforced = prof.mode === "enforced";
    const hasBoard = !!(variant.equipment && variant.equipment.boards && variant.equipment.boards.length && prof.files && prof.ranks);
    const files = Math.min(16, Math.max(1, prof.files || 8));
    const ranks = Math.min(16, Math.max(1, prof.ranks || 8));
    // Xiangqi and janggi are played on the points where lines cross, not in squares.
    const pointsBoard = hasBoard && variant.equipment.boards[0].shape === "points" && !!(global.CVBoard && global.CVBoard.pointsLayout);

    let game = null;
    let gameToken = 0;
    let pos = null;            // { grid, hand, handRaw }
    let legal = [];            // parsed legal moves of the position
    let selectedSq = null;     // {f, r}
    let selectedDrop = null;   // Fairy-Stockfish letter in hand
    let targets = [];          // parsed moves from the selection
    let duckPending = null;    // moves that share from/to and wait for a duck square
    let result = null;
    let lastMove = null;
    let flipped = false;
    let opponent = "bot";
    let playerSide = "w";
    let botLevel = "club";
    let autoFlip = false;
    let thinking = false;
    let loading = true;
    let failed = false;

    root.innerHTML = `
      <section class="play-shell" data-cv="play">
        <div class="detail-calm-bar">
          <a href="#/v/${esc(variant.id)}" class="icon-btn" aria-label="Back to rules">&larr;</a>
          <div class="detail-calm-title"><h1>${esc(variant.name)}</h1></div>
          <button type="button" class="icon-btn" id="play-moves-btn" aria-label="Move list" title="Moves">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>
          </button>
          <button type="button" class="icon-btn" id="play-settings-btn" aria-label="Game settings" title="Settings">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>
          </button>
        </div>

        <div class="play-main">
        <div class="play-status-bar">
          <span class="play-turn-pill" id="play-turn-pill"></span>
          <span id="play-mode-note" style="color:var(--brass-hi);font-size:0.8rem;"></span>
        </div>

        <div id="play-result-slot"></div>
        <div id="play-hand-top"></div>

        <div class="play-board-wrap">
          <div id="play-2d-stage"></div>
        </div>

        <div id="play-hand-bottom"></div>
        <p class="play-piece-note" id="play-piece-note" aria-live="polite" hidden></p>
        ${enforced ? "" : `<p class="play-free-note">${esc(prof.note || "Free play: this board doesn't check moves for this variant, so play by the rules on the variant page.")}</p>`}

        <div class="play-actions">
          <button type="button" class="play-act-btn" id="play-undo">Undo</button>
          <button type="button" class="play-act-btn" id="play-flip">Flip</button>
          <button type="button" class="play-act-btn" id="play-new">New</button>
          <button type="button" class="play-act-btn" id="play-resign">Resign</button>
        </div>
        </div>
        ${hasBoard ? `<aside class="play-side" data-cv="view-3d" aria-label="The game in 3D"><div id="play-3d-stage" class="play-3d-stage"></div></aside>` : ""}
      </section>
    `;

    const turnPill = root.querySelector("#play-turn-pill");
    const modeNote = root.querySelector("#play-mode-note");
    const resultSlot = root.querySelector("#play-result-slot");
    const stage2D = root.querySelector("#play-2d-stage");
    const stage3D = root.querySelector("#play-3d-stage");
    const handTop = root.querySelector("#play-hand-top");
    const handBottom = root.querySelector("#play-hand-bottom");
    const pieceNote = root.querySelector("#play-piece-note");
    let noteSq = null; // the square whose piece is named under the board
    function paintNote() {
      const cell = noteSq && pos && pos.grid[noteSq.r] && pos.grid[noteSq.r][noteSq.f];
      const rule = cell ? pieceRule(cell.p, cell.promoted) : null;
      pieceNote.hidden = !rule;
      pieceNote.innerHTML = rule ? `<strong>${esc(rule.name)}</strong> ${esc(rule.moves)}` : "";
    }

    function alive() { return document.body.contains(root) && root.querySelector("#play-2d-stage") === stage2D; }

    /* ---------- position bookkeeping */
    function startPlacement() { return (variant.setup && variant.setup.placement) || []; }
    function placeholderPos() {
      const grid = Array.from({ length: ranks }, () => Array(files).fill(null));
      for (const it of startPlacement()) {
        const p = parseSq(it.sq);
        if (p && p.f < files && p.r < ranks) grid[p.r][p.f] = { p: it.p, c: it.c };
      }
      return { grid, hand: { w: [], b: [] }, handRaw: { w: [], b: [] } };
    }
    function refresh() {
      if (!game) { pos = placeholderPos(); legal = []; result = null; return; }
      pos = game.position();
      legal = game.legal().map(R().parseMove);
      result = game.result();
      const last = game.moves[game.moves.length - 1];
      if (last) {
        const mv = R().parseMove(last);
        lastMove = { from: mv.from ? parseSq(mv.from) : null, to: mv.to ? parseSq(mv.to) : null };
      } else lastMove = null;
    }
    function turn() { return game ? game.turn() : "w"; }
    // what a piece on the board is called and how it moves, for pieces that don't move like the Western set
    const rulePieces = (variant.rules && variant.rules.pieces) || [];
    function pieceRule(code, promoted) {
      return (promoted && rulePieces.find((p) => p.code === "+" + code)) || rulePieces.find((p) => p.code === code) || null;
    }
    function clearSel() { selectedSq = null; selectedDrop = null; targets = []; duckPending = null; }
    function checkSq() {
      if (!game || !enforced) return null;
      const sq = game.inCheck() ? game.checkSquares()[0] : null;
      return sq ? parseSq(sq) : null;
    }

    function currentPlacementList() {
      const out = [];
      if (!pos) return out;
      for (let r = 0; r < ranks; r++) for (let f = 0; f < files; f++) {
        const cell = pos.grid[r] && pos.grid[r][f];
        if (cell) out.push({ sq: sqName(f, r), p: cell.p, c: cell.neutral ? "n" : cell.c, promoted: !!cell.promoted });
      }
      return out;
    }

    /* ---------- 3D: a companion view that mirrors the 2D game. It starts when it scrolls near the screen. */
    let companion = null;
    function targetSquares() {
      if (duckPending) return duckPending.map((m) => Object.assign(parseSq(m.duckTo), { capture: false }));
      const seen = new Map();
      for (const m of targets) {
        const p = parseSq(m.to); if (!p) continue;
        const cell = pos.grid[p.r] && pos.grid[p.r][p.f];
        seen.set(m.to, { f: p.f, r: p.r, capture: !!(cell && !cell.neutral && cell.c !== turn()) });
      }
      return Array.from(seen.values());
    }
    function companionState() {
      return { placement: currentPlacementList(), vanished: (pos && pos.vanished) || [], lastMove, checkSq: checkSq(), flipped, moveCount: game ? game.moves.length : 0 };
    }
    function sync3D() { if (companion) companion.sync(companionState()); }
    function start3D() {
      if (companion || !stage3D || typeof opts.ensureBoard3D !== "function") return;
      companion = { sync() {} }; // a placeholder until the script is in
      opts.ensureBoard3D().then(() => {
        if (!alive() || !global.CVBoard3D || !global.CVBoard3D.mountCompanion) return;
        companion = global.CVBoard3D.mountCompanion(stage3D, variant, Object.assign({}, companionState()));
        sync3D();
      }).catch(() => {
        stage3D.innerHTML = `<p class="c3d-note">The 3D board needs a connection the first time.</p>`;
      });
    }
    if (stage3D) {
      if (typeof IntersectionObserver === "function") {
        const io = new IntersectionObserver((en) => {
          if (en.some((x) => x.isIntersecting)) { io.disconnect(); start3D(); }
        }, { rootMargin: "240px 0px" });
        io.observe(stage3D);
      } else start3D();
    }

    /* ---------- hands (pieces in hand for drop variants) */
    function paintHand(el, color) {
      const raw = (pos && pos.handRaw && pos.handRaw[color]) || [];
      if (!raw.length) { el.innerHTML = ""; return; }
      const counts = new Map();
      raw.forEach((t, i) => {
        const e = counts.get(t) || { n: 0, code: pos.hand[color][i] };
        e.n++; counts.set(t, e);
      });
      el.innerHTML = `<div class="play-hand">${Array.from(counts.entries()).map(([t, e]) => `
        <button type="button" class="play-hand-btn ${selectedDrop === t && turn() === color ? "is-sel" : ""}" data-drop="${esc(t)}" data-drop-c="${color}" aria-label="Drop ${esc(e.code)}">
          ${global.CVBoard ? global.CVBoard.renderPieceSVG(e.code, color, 26, variant, { flipped }) : esc(e.code)} <span>&times;${e.n}</span>
        </button>`).join("")}</div>`;
      el.querySelectorAll("[data-drop]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!canAct() || turn() !== color) return;
          const dp = btn.getAttribute("data-drop");
          const was = selectedDrop;
          clearSel();
          if (was !== dp) {
            selectedDrop = dp;
            targets = legal.filter((m) => m.drop === dp);
          }
          paint();
        });
      });
    }

    /* ---------- moves */
    function canAct() {
      return !!game && !result && !thinking && !(opponent === "bot" && enforced && turn() !== playerSide);
    }
    function commit(uci) {
      if (!game) return;
      try { game.push(uci); } catch (e) { clearSel(); paint(); return; }
      clearSel();
      noteSq = null;
      refresh();
      if (opponent === "hotseat" && autoFlip && !result) flipped = turn() === "b";
      paint();
      maybeTriggerBot();
    }
    function maybeTriggerBot() {
      if (!game || !enforced || opponent !== "bot" || result || turn() === playerSide || thinking) return;
      thinking = true;
      const token = gameToken;
      paint();
      setTimeout(() => {
        R().botMove(game, botLevel).then((mv) => {
          if (token !== gameToken || !alive()) return;
          thinking = false;
          if (mv) commit(mv); else paint();
        }).catch(() => { if (token === gameToken) { thinking = false; paint(); } });
      }, 220);
    }

    function choiceLabel(m, all) {
      const suf = m.suffix;
      const hasLetters = all.some((x) => /^[a-z]$/i.test(x.suffix));
      if (/^[a-z]$/i.test(suf)) {
        const code = game && game.namer ? game.namer(suf.toLowerCase()) : suf.toUpperCase();
        return { svg: global.CVBoard ? global.CVBoard.renderPieceSVG(code.replace("+", ""), turn(), 36, variant, { flipped, promoted: code.charAt(0) === "+" }) : esc(code), label: code };
      }
      // a '+' promotion, and declining it, show the piece itself when the game can name it (Shogun: Knight or General)
      const shown = (suf === "+" || (suf === "" && !hasLetters && all.some((x) => x.suffix === "+"))) && game && typeof game.movingCode === "function" && game.prof && Object.keys(game.prof.promotedAs || {}).length ? game.movingCode(m.uci, suf === "+") : null;
      if (shown && global.CVBoard) return { svg: `<span class="play-piece-wrap${shown.charAt(0) === "+" ? " is-promoted" : ""}">${global.CVBoard.renderPieceSVG(shown.replace("+", ""), turn(), 36, variant, { flipped, promoted: shown.charAt(0) === "+" })}</span>`, label: suf === "+" ? "Promote" : "Keep" };
      if (suf === "+") return { text: "Promote" };
      if (suf === "-") return { text: "Turn back" };
      if (suf === "") return { text: hasLetters ? "No piece" : "Keep" };
      return { text: suf };
    }
    function openChoice(moves) {
      if (typeof opts.openSheet !== "function") { commit(moves[0].uci); return; }
      const hasLetters = moves.some((x) => /^[a-z]$/i.test(x.suffix));
      const title = hasLetters && moves.some((x) => x.suffix === "") ? "Bring in a piece?" : (hasLetters ? "Promote to" : "Promote?");
      const html = `<div class="play-actions">${moves.map((m, i) => {
        const c = choiceLabel(m, moves);
        return `<button type="button" class="play-act-btn" data-choice="${i}" aria-label="${esc(c.label || c.text)}">${c.svg || esc(c.text)}</button>`;
      }).join("")}</div>`;
      opts.openSheet(title, html, (body, close) => {
        body.querySelectorAll("[data-choice]").forEach((b) => {
          b.addEventListener("click", () => {
            const m = moves[+b.getAttribute("data-choice")];
            close();
            commit(m.uci);
          });
        });
      });
    }

    function handleSquareTap(f, r) {
      // tapping any piece, either side's, names it under the board
      const tapped = pos && pos.grid[r] && pos.grid[r][f];
      noteSq = tapped ? { f, r } : null;
      if (!canAct()) { paintNote(); return; }
      const sq = sqName(f, r);
      if (duckPending) {
        const hit = duckPending.find((m) => m.duckTo === sq);
        if (hit) commit(hit.uci);
        else { clearSel(); paint(); }
        return;
      }
      const hits = targets.filter((m) => m.to === sq);
      if (hits.length) {
        if (hits.length === 1) { commit(hits[0].uci); return; }
        if (hits.every((m) => m.duckTo)) { duckPending = hits; targets = []; paint(); return; }
        openChoice(hits);
        return;
      }
      const cell = pos.grid[r] && pos.grid[r][f];
      const from = legal.filter((m) => m.from === sq);
      if (cell && !cell.neutral && cell.c === turn() && !(selectedSq && selectedSq.f === f && selectedSq.r === r)) {
        clearSel();
        selectedSq = { f, r };
        targets = from;
      } else {
        clearSel();
      }
      paint();
    }

    /* ---------- drawing */
    function paint() {
      if (!alive()) return;
      const t = turn();
      const inChk = !!(game && enforced && game.inCheck());
      const turnLabel = t === "w" ? "White" : "Black";
      const n = game ? game.moves.length : 0;
      // a turn of several moves (Progressive chess) counts its moves; otherwise the move number
      const step = game && typeof game.turnStep === "function" ? game.turnStep() : null;
      const mvTag = step ? ` · move ${step.step} of ${step.of}` : (n ? ` · ${Math.floor(n / 2) + 1}` : "");
      let status;
      if (failed) status = "The rules didn't load. Reload to try again.";
      else if (loading) status = "Setting up…";
      else if (result) status = result.reason;
      else if (duckPending) status = "Place the duck";
      else if (thinking) status = turnLabel + " is thinking…";
      else status = turnLabel + (inChk ? " · Check" : "") + mvTag;
      turnPill.innerHTML = `<span class="play-turn-dot ${t === "w" ? "is-w" : "is-b"}"></span><span>${esc(status)}</span>`;
      modeNote.textContent = !enforced ? "Free play" : (opponent === "bot" ? `vs Bot · ${LEVEL_NAME[botLevel]}` : "Two players");

      if (result) {
        const winTxt = result.winner === "draw" ? "Draw" : (result.winner === "w" ? "White wins" : "Black wins");
        resultSlot.innerHTML = `<div class="play-result-banner"><div><strong>${winTxt}</strong><div style="font-size:0.84rem;color:var(--ink-soft);">${esc(result.reason)}</div></div><div style="display:flex;gap:6px;flex-wrap:wrap;"><button type="button" class="btn btn-secondary" id="play-swap-rematch" style="min-height:44px;padding:6px 12px;">Swap</button><button type="button" class="btn btn-primary" id="play-rematch" style="min-height:44px;padding:6px 14px;">Rematch</button></div></div>`;
        resultSlot.querySelector("#play-rematch").addEventListener("click", () => resetGame(false));
        resultSlot.querySelector("#play-swap-rematch").addEventListener("click", () => { playerSide = playerSide === "w" ? "b" : "w"; resetGame(false); });
      } else {
        resultSlot.innerHTML = "";
      }

      paintNote();
      paintHand(handTop, flipped ? "w" : "b");
      paintHand(handBottom, flipped ? "b" : "w");

      if (!hasBoard) {
        stage2D.innerHTML = `<div class="cv-board-empty"><div class="cv-board-empty-title">No board needed</div><p class="cv-board-empty-sub">Call moves aloud from memory.</p></div>`;
        return;
      }
      const royal = inChk ? checkSq() : null;
      // free play: any square will do, so the board stays calm and only the picked piece is marked
      const tmap = new Map((enforced ? targetSquares() : []).map((x) => [x.f + "," + x.r, x]));
      const sel = duckPending ? parseSq(duckPending[0].to) : selectedSq;
      let html = `<div class="play-grid${pointsBoard ? " is-points" : ""}" style="grid-template-columns:repeat(${files},minmax(0,1fr));grid-template-rows:repeat(${ranks},minmax(0,1fr));aspect-ratio:${files}/${ranks};">`;
      if (pointsBoard) {
        // one 10-unit cell per point, so the lines run through the middle of every cell
        const L = global.CVBoard.pointsLayout(files, ranks, variant.id);
        html += `<svg class="play-points-lines" preserveAspectRatio="none" viewBox="0 0 ${files * 10} ${ranks * 10}" aria-hidden="true">${global.CVBoard.pointsLinesSVG(L, (c) => c * 10 + 5, (r) => r * 10 + 5, 10, { width: 0.32 })}</svg>`;
      }
      const gone = new Set(pos.vanished || []);
      for (let ri = 0; ri < ranks; ri++) {
        const r = flipped ? ri : (ranks - 1 - ri);
        for (let fi = 0; fi < files; fi++) {
          const f = flipped ? (files - 1 - fi) : fi;
          const isLight = (f + r) % 2 === 1;
          const sqn = sqName(f, r);
          if (gone.has(sqn)) {
            // a vanished square: a hole in the board that nothing can stand on
            const rk = fi === 0 ? ` data-rk="${r + 1}"` : "", fl = ri === ranks - 1 ? ` data-fl="${String.fromCharCode(97 + f)}"` : "";
            html += `<span class="play-sq is-vanished" data-sq="${sqn}" data-vanished${rk}${fl} role="img" aria-label="${sqn} gone"></span>`;
            continue;
          }
          const cell = pos.grid[r] && pos.grid[r][f];
          const isSel = sel && sel.f === f && sel.r === r;
          const isLast = lastMove && ((lastMove.from && lastMove.from.f === f && lastMove.from.r === r) || (lastMove.to && lastMove.to.f === f && lastMove.to.r === r));
          const isChk = royal && royal.f === f && royal.r === r;
          const tgt = tmap.get(f + "," + r);
          const cls = ["play-sq", isLight ? "is-light" : "is-dark", isLast ? "is-last" : "", isSel ? "is-sel" : "", isChk ? "is-check" : "",
            tgt ? (tgt.capture ? "is-capture" : "is-target") : ""].filter(Boolean).join(" ");
          let piece = "";
          if (cell) {
            const colour = cell.neutral ? "n" : cell.c;
            piece = `<span class="play-piece-wrap${cell.promoted ? " is-promoted" : ""}">${global.CVBoard ? global.CVBoard.renderPieceSVG(cell.p, colour, 36, variant, { promoted: cell.promoted, flipped }) : esc(cell.p)}</span>`;
          }
          const rkAttr = fi === 0 ? ` data-rk="${r + 1}"` : "";
          const flAttr = ri === ranks - 1 ? ` data-fl="${String.fromCharCode(97 + f)}"` : "";
          html += `<button type="button" class="${cls}" data-sq="${sqn}" data-sq-f="${f}" data-sq-r="${r}"${tgt ? " data-legal" : ""}${rkAttr}${flAttr} aria-label="${sqn}${cell ? " " + esc(cell.p) : ""}">${piece}</button>`;
        }
      }
      html += `</div>`;
      stage2D.innerHTML = html;
      stage2D.querySelectorAll("[data-sq-f]").forEach((btn) => {
        btn.addEventListener("click", () => handleSquareTap(Number(btn.getAttribute("data-sq-f")), Number(btn.getAttribute("data-sq-r"))));
      });
      sync3D();
    }

    /* ---------- game lifecycle */
    function newPlacement(fresh) {
      // A fresh deal for shuffle starts; the first game uses the position shown on the variant page.
      if (!fresh || !(variant.setup && variant.setup.randomized)) return null;
      if (prof.chess960 && files === 8 && global.CVBoard && global.CVBoard.chess960FromNumber) {
        return global.CVBoard.chess960FromNumber(Math.floor(Math.random() * 960)).placement;
      }
      if (variant.id === "transcendental-chess" && global.CVBoard && global.CVBoard.randomTranscendental) {
        return global.CVBoard.randomTranscendental().placement;
      }
      return null;
    }
    function resetGame(fresh) {
      gameToken++;
      thinking = false;
      const token = gameToken;
      const old = game;
      game = null;
      if (old) old.delete();
      clearSel(); noteSq = null; result = null; lastMove = null; loading = true;
      flipped = opponent === "bot" && enforced && playerSide === "b";
      refresh();
      paint();
      R().newGame(variant, { placement: newPlacement(fresh) }).then((g) => {
        if (token !== gameToken || !alive()) { g.delete(); return; }
        game = g; loading = false; failed = false;
        refresh();
        paint();
        maybeTriggerBot();
      }).catch(() => {
        if (token !== gameToken) return;
        loading = false; failed = true; paint();
      });
    }

    root.querySelector("#play-undo").addEventListener("click", () => {
      if (!game || !game.moves.length) return;
      gameToken++; thinking = false;
      if (Object.prototype.hasOwnProperty.call(game, "result")) delete game.result;
      game.pop();
      if (opponent === "bot" && enforced && game.turn() !== playerSide && game.moves.length) game.pop();
      const token = gameToken;
      clearSel(); refresh(); paint();
      // the bot may owe a move (it played first)
      setTimeout(() => { if (token === gameToken) maybeTriggerBot(); }, 0);
    });
    root.querySelector("#play-flip").addEventListener("click", () => { flipped = !flipped; paint(); });
    root.querySelector("#play-new").addEventListener("click", () => resetGame(true));
    root.querySelector("#play-resign").addEventListener("click", () => {
      if (!game || result) return;
      const loser = opponent === "bot" && enforced ? playerSide : turn();
      result = { winner: loser === "w" ? "b" : "w", reason: "Resigned" };
      gameToken++; thinking = false;
      game.result = () => result;
      paint();
    });

    root.querySelector("#play-moves-btn").addEventListener("click", () => {
      if (typeof opts.openSheet !== "function") return;
      const sans = game ? game.sans : [];
      const rows = [];
      for (let i = 0; i < sans.length; i += 2) {
        rows.push(`<div>${Math.floor(i / 2) + 1}. ${esc(sans[i])}</div><div>${esc(sans[i + 1] || "")}</div>`);
      }
      const text = sans.map((m, i) => (i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ${m}` : m)).join(" ");
      opts.openSheet(sans.length ? `Moves (${sans.length})` : "Moves", rows.length ? `<div class="play-moves-list">${rows.join("")}</div><button type="button" class="btn btn-secondary btn-block" id="play-copy-pgn" style="margin-top:12px;">Copy moves</button>` : `<p>No moves yet.</p>`, (body) => {
        const cp = body.querySelector("#play-copy-pgn");
        if (cp) cp.addEventListener("click", () => {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
          cp.textContent = "Copied";
        });
      });
    });

    root.querySelector("#play-settings-btn").addEventListener("click", () => {
      if (typeof opts.openSheet !== "function") return;
      const html = `
        ${enforced ? `
        <span class="filter-label" style="margin-top:0;">Opponent</span>
        <div class="chip-row" style="margin:4px 0 10px;">
          <button type="button" class="chip ${opponent === "bot" ? "is-active" : ""}" data-ps-opp="bot">Bot</button>
          <button type="button" class="chip ${opponent === "hotseat" ? "is-active" : ""}" data-ps-opp="hotseat">A friend</button>
        </div>
        <span class="filter-label">Play as</span>
        <div class="chip-row" style="margin:4px 0 10px;">
          <button type="button" class="chip ${playerSide === "w" ? "is-active" : ""}" data-ps-side="w">White</button>
          <button type="button" class="chip ${playerSide === "b" ? "is-active" : ""}" data-ps-side="b">Black</button>
        </div>
        <span class="filter-label">Bot strength</span>
        <div class="chip-row" style="margin:4px 0 10px;">
          ${LEVELS.map(([k, label]) => `<button type="button" class="chip ${botLevel === k ? "is-active" : ""}" data-ps-lvl="${k}">${label}</button>`).join("")}
        </div>` : ""}
        <div class="chip-row" style="margin:4px 0 12px;">
          <button type="button" class="chip ${autoFlip ? "is-active" : ""}" id="ps-autoflip" aria-pressed="${autoFlip}">Turn the board each move</button>
        </div>
        ${(variant.rules && variant.rules.changes && variant.rules.changes.length) || rulePieces.length ? `
        <details class="calm-details" style="margin-bottom:10px;">
          <summary>60s rules</summary>
          <div class="calm-details-body">
            ${variant.rules && variant.rules.changes && variant.rules.changes.length ? `<ul class="rule-list" style="margin:0;">
              ${variant.rules.changes.slice(0, 3).map((c) => `<li>${esc(c)}</li>`).join("")}
            </ul>` : ""}
            ${variant.rules && variant.rules.win && variant.rules.win.length ? `<p style="margin:8px 0 0;font-size:0.86rem;color:var(--brass-hi);"><strong>Win:</strong> ${esc(variant.rules.win[0])}</p>` : ""}
            ${rulePieces.length ? `<div class="vd-pieces play-sheet-pieces">${rulePieces.map((p) => `
              <div class="vd-piece">
                <div class="fairy-icon">${global.CVBoard ? global.CVBoard.rulePieceSVG(p.code, "w", 34, variant) : ""}</div>
                <div><strong>${esc(p.name)}</strong><p>${esc(p.moves)}</p></div>
              </div>`).join("")}</div>` : ""}
          </div>
        </details>` : ""}
        <p style="font-size:0.82rem;color:var(--ink-muted);margin:8px 0 0;">${enforced
          ? `Rules by <a href="https://github.com/fairy-stockfish/Fairy-Stockfish" rel="noopener" target="_blank">Fairy-Stockfish</a> and its ffish library (GPL-3.0). Bot: ${esc(R().canRunEngine() ? "Fairy-Stockfish" : "a quick search on the same rules")}.`
          : "This variant's rules aren't checked on this board yet, so both sides move freely."}</p>
      `;
      opts.openSheet("Game settings", html, (body) => {
        body.querySelectorAll("[data-ps-opp]").forEach((b) => b.addEventListener("click", () => {
          opponent = b.getAttribute("data-ps-opp");
          body.querySelectorAll("[data-ps-opp]").forEach((x) => x.classList.toggle("is-active", x === b));
          resetGame(false);
        }));
        body.querySelectorAll("[data-ps-side]").forEach((b) => b.addEventListener("click", () => {
          playerSide = b.getAttribute("data-ps-side");
          body.querySelectorAll("[data-ps-side]").forEach((x) => x.classList.toggle("is-active", x === b));
          flipped = playerSide === "b";
          clearSel(); paint();
          maybeTriggerBot();
        }));
        body.querySelectorAll("[data-ps-lvl]").forEach((b) => b.addEventListener("click", () => {
          botLevel = b.getAttribute("data-ps-lvl");
          body.querySelectorAll("[data-ps-lvl]").forEach((x) => x.classList.toggle("is-active", x === b));
          paint();
        }));
        const af = body.querySelector("#ps-autoflip");
        if (af) af.addEventListener("click", () => { autoFlip = !autoFlip; af.classList.toggle("is-active", autoFlip); af.setAttribute("aria-pressed", String(autoFlip)); });
      });
    });

    if (!enforced) opponent = "hotseat";
    resetGame(false);
  }

  global.CVPlay = { renderPlayView, renderPlayPicker, probe, bot };
})(typeof window !== "undefined" ? window : globalThis);
