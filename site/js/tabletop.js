/* Moonshot #7: Illustrated Tabletop Decider — overhead felt club table with tappable/draggable gear */
(function (global) {
  "use strict";

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function hasBoard(inv, shape, files, ranks) {
    return (inv.boards || []).some((b) => b.shape === shape && b.files === files && b.ranks === ranks);
  }

  function toggleBoard(inv, shape, files, ranks) {
    const idx = (inv.boards || []).findIndex((b) => b.shape === shape && b.files === files && b.ranks === ranks);
    if (idx >= 0) inv.boards.splice(idx, 1);
    else inv.boards.push({ shape, files, ranks, count: 1 });
  }

  function renderTabletop(container, inv, onChange) {
    const has8 = hasBoard(inv, "square", 8, 8);
    const has10 = hasBoard(inv, "square", 10, 10);
    const hasPts = hasBoard(inv, "points", 9, 10);
    const sets = inv.sets || 0;
    const tokens = inv.tokens || 0;
    const dice = inv.dice || 0;
    const players = inv.players || 2;

    const results = global.CV.decide(inv);
    const ready = results.filter((r) => r.status === "ready").length;
    const sub = results.filter((r) => r.status === "substitute").length;

    container.innerHTML = `
      <div class="tt-wrap">
        <div class="tt-felt" id="tt-felt" aria-label="Illustrated felt chess table">
          <!-- Chairs around table -->
          <div class="tt-chair tt-chair--top is-on" title="Player 2"></div>
          <div class="tt-chair tt-chair--bottom is-on" title="Player 1"></div>
          <div class="tt-chair tt-chair--left ${players >= 3 ? "is-on" : ""}" title="Player 3"></div>
          <div class="tt-chair tt-chair--right ${players >= 4 ? "is-on" : ""}" title="Player 4"></div>

          <div class="tt-live-pill" aria-label="${ready + sub} playable variants"><span class="ready-dot ready-dot--ready" aria-hidden="true"></span> <strong>${ready + sub}</strong></div>

          <div class="tt-surface">
            ${has8 ? `
              <div class="tt-item tt-board-8 tt-bounce" aria-label="8x8 chessboard on table">
                <svg viewBox="0 0 64 64" width="68" height="68"><rect x="2" y="2" width="60" height="60" rx="4" fill="#2b1e15" stroke="#e5c372" stroke-width="2"/><g fill="#f3ede0" opacity="0.85">${[0,1,2,3].map(r=>[0,1,2,3].map(c=>(r+c)%2===0?`<rect x="${6+c*13}" y="${6+r*13}" width="13" height="13"/>`:"").join("")).join("")}</g></svg>
                <span>8×8</span>
              </div>` : ""}
            ${has10 ? `
              <div class="tt-item tt-board-10 tt-bounce" aria-label="10x10 board on table">
                <svg viewBox="0 0 64 64" width="64" height="64"><rect x="2" y="2" width="60" height="60" rx="4" fill="#1e2f24" stroke="#cfa651" stroke-width="2"/><path d="M14 2v60M26 2v60M38 2v60M50 2v60M2 14h60M2 26h60M2 38h60M2 50h60" stroke="rgba(229,195,114,0.45)" stroke-width="1"/></svg>
                <span>10×10</span>
              </div>` : ""}
            ${hasPts ? `
              <div class="tt-item tt-board-pts tt-bounce" aria-label="9x10 points board on table">
                <svg viewBox="0 0 64 64" width="62" height="62"><rect x="4" y="2" width="56" height="60" rx="4" fill="#3a2a1a" stroke="#e5c372" stroke-width="2"/><line x1="4" y1="32" x2="60" y2="32" stroke="#e5c372" stroke-width="2.5" stroke-dasharray="4 3"/></svg>
                <span>9×10</span>
              </div>` : ""}
            ${sets > 0 ? `
              <div class="tt-item tt-sets tt-bounce" aria-label="${sets} chess set(s) on table">
                <svg viewBox="0 0 56 56" width="52" height="52"><path d="M16 44h24l-2-7c0-9-2-17-9-20l-3-5-2 5c-5 2-8 7-8 12l5 2 3-3c1 4-4 9-8 16z" fill="#f3ede0" stroke="#181c17" stroke-width="2"/></svg>
                <span>${sets}&times;</span>
              </div>` : ""}
            ${tokens > 0 ? `
              <div class="tt-item tt-tokens tt-bounce" aria-label="${tokens} coins or duck on table">
                <svg viewBox="0 0 56 56" width="50" height="50"><circle cx="22" cy="30" r="13" fill="#cfa651" stroke="#f3ede0" stroke-width="1.6"/><circle cx="34" cy="24" r="13" fill="#e5c372" stroke="#181c17" stroke-width="1.6"/></svg>
                <span>${tokens}</span>
              </div>` : ""}
            ${dice > 0 ? `
              <div class="tt-item tt-dice tt-bounce" aria-label="${dice} dice on table">
                <svg viewBox="0 0 48 48" width="46" height="46"><rect x="6" y="6" width="36" height="36" rx="8" fill="#f3ede0" stroke="#181c17" stroke-width="2"/><circle cx="16" cy="16" r="3" fill="#181c17"/><circle cx="24" cy="24" r="3" fill="#181c17"/><circle cx="32" cy="32" r="3" fill="#181c17"/></svg>
                <span>${dice}</span>
              </div>` : ""}
            ${!has8 && !has10 && !hasPts && sets === 0 && tokens === 0 && dice === 0 ? `<p class="tt-empty-hint">Tap any gear below to drop it onto the felt</p>` : ""}
          </div>

          <button type="button" class="tt-clear-btn" data-tt-act="clear" aria-label="Clear table">&times;</button>
        </div>

        <div class="tt-tray--calm" role="group" aria-label="Table gear">
          <button type="button" class="tt-tray-btn--calm ${has8 ? "is-on" : ""}" data-tt-act="b8" aria-pressed="${has8 ? "true" : "false"}" aria-label="Toggle 8 by 8 board">
            <strong>8&times;8</strong>
          </button>
          <button type="button" class="tt-tray-btn--calm ${has10 ? "is-on" : ""}" data-tt-act="b10" aria-pressed="${has10 ? "true" : "false"}" aria-label="Toggle 10 by 10 board">
            <strong>10&times;10</strong>
          </button>
          <button type="button" class="tt-tray-btn--calm ${hasPts ? "is-on" : ""}" data-tt-act="bpts" aria-pressed="${hasPts ? "true" : "false"}" aria-label="Toggle 9 by 10 points board">
            <strong>9&times;10</strong>
          </button>
          <button type="button" class="tt-tray-btn--calm ${sets > 0 ? "is-on" : ""}" data-tt-act="sets" aria-pressed="${sets > 0 ? "true" : "false"}" aria-label="Cycle chess sets (${sets})">
            <span class="tt-ic-row"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 20h10v-2H7v2Zm1-4h8l-1-6c0-3-1.5-5-4-6l-1-2-1 2c-2 1-3 3-3 5l2 1 1-1c0 2-1 4-1 7Z"/></svg><strong>${sets}&times;</strong></span>
          </button>
          <button type="button" class="tt-tray-btn--calm ${tokens > 0 ? "is-on" : ""}" data-tt-act="tokens" aria-pressed="${tokens > 0 ? "true" : "false"}" aria-label="Cycle coins or tokens (${tokens})">
            <span class="tt-ic-row"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></svg>${tokens ? `<strong>${tokens}</strong>` : ""}</span>
          </button>
          <button type="button" class="tt-tray-btn--calm ${dice > 0 ? "is-on" : ""}" data-tt-act="dice" aria-pressed="${dice > 0 ? "true" : "false"}" aria-label="Cycle dice (${dice})">
            <span class="tt-ic-row"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/></svg>${dice ? `<strong>${dice}</strong>` : ""}</span>
          </button>
          <button type="button" class="tt-tray-btn--calm ${players > 2 ? "is-on" : ""}" data-tt-act="players" aria-label="Cycle player count (${players} players)">
            <strong>${players}P</strong>
          </button>
          <button type="button" class="tt-tray-btn--calm ${sets >= 2 && players >= 4 ? "is-on" : ""}" data-tt-act="party4" aria-pressed="${sets >= 2 && players >= 4 ? "true" : "false"}" aria-label="4 players with 2 sets">
            <strong>4P&times;2</strong>
          </button>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-tt-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-tt-act");
        if (act === "b8") toggleBoard(inv, "square", 8, 8);
        else if (act === "b10") toggleBoard(inv, "square", 10, 10);
        else if (act === "bpts") toggleBoard(inv, "points", 9, 10);
        else if (act === "sets") inv.sets = (inv.sets || 0) >= 2 ? 0 : (inv.sets || 0) + 1;
        else if (act === "tokens") inv.tokens = (inv.tokens || 0) === 0 ? 1 : (inv.tokens < 10 ? 10 : 0);
        else if (act === "dice") inv.dice = (inv.dice || 0) >= 2 ? 0 : (inv.dice || 0) + 1;
        else if (act === "players") inv.players = (inv.players || 2) >= 4 ? 2 : (inv.players || 2) + 1;
        else if (act === "party4") { inv.boards = [{ shape: "square", files: 8, ranks: 8, count: 2 }]; inv.sets = 2; inv.players = 4; }
        else if (act === "clear") { inv.boards = []; inv.sets = 0; inv.tokens = 0; inv.dice = 0; inv.players = 2; }
        if (onChange) onChange();
      });
    });
  }

  global.CVTabletop = { renderTabletop };
})(typeof window !== "undefined" ? window : globalThis);
