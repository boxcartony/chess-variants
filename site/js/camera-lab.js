/* Moonshot #10 (Lab): Camera Setup Overlay — local-only AR-style 4-corner board alignment */
(function (global) {
  "use strict";

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function renderCameraLab(root, variants) {
    const gridVariants = variants.filter((v) => v.equipment && v.equipment.boards && v.equipment.boards[0] && v.equipment.boards[0].shape === "square" && v.setup && v.setup.placement && v.setup.placement.length);
    let selected = gridVariants.find((v) => v.id === "chess960") || gridVariants[0];
    let stream = null;
    let ghostOpacity = 0.85;

    // 4 normalized corners (TL, TR, BR, BL) inside 340x340 viewport
    const corners = [
      { x: 52, y: 58 },
      { x: 288, y: 58 },
      { x: 306, y: 292 },
      { x: 34, y: 292 },
    ];

    root.innerHTML = `
      <section class="club-card cam-shell">
        <a href="#/lab" class="back-link">&larr; Moonshot Lab</a>
        <span class="eyebrow">Moonshot #10 · Experimental Lab</span>
        <h1>Camera Setup Overlay</h1>
        <p style="margin:6px 0 12px;">Point your phone at a physical chessboard, drag the 4 brass corners to align with your board, and place pieces into the glowing ghosts. <strong>100% local — nothing leaves your phone.</strong></p>

        <div class="cam-toolbar">
          <select id="cam-variant" class="search-box" style="margin:0;flex:1;" aria-label="Choose variant to overlay">
            ${gridVariants.slice(0, 45).map((v) => `<option value="${esc(v.id)}" ${v.id === selected.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}
          </select>
          <button type="button" class="btn btn-primary" id="cam-start-btn">Start camera</button>
        </div>

        <div class="cam-stage" id="cam-stage">
          <video id="cam-video" class="cam-video" playsinline muted hidden></video>
          <div class="cam-sim-bg" id="cam-sim-bg">Camera off — drag the 4 brass corners to test alignment</div>
          <svg id="cam-svg" class="cam-svg" viewBox="0 0 340 340" aria-label="Board corner alignment overlay"></svg>
        </div>

        <div class="cam-slider-row">
          <label for="cam-opacity">Ghost brightness</label>
          <input type="range" id="cam-opacity" min="0.25" max="1" step="0.05" value="0.85">
        </div>
        <p id="cam-status" style="font-size:0.86rem;color:var(--ink-muted);margin:6px 0 0;"></p>
      </section>
    `;

    const svg = root.querySelector("#cam-svg");
    const video = root.querySelector("#cam-video");
    const simBg = root.querySelector("#cam-sim-bg");
    const startBtn = root.querySelector("#cam-start-btn");
    const selEl = root.querySelector("#cam-variant");
    const opEl = root.querySelector("#cam-opacity");
    const statusEl = root.querySelector("#cam-status");

    function bilerp(u, v) {
      const [tl, tr, br, bl] = corners;
      const topX = tl.x + (tr.x - tl.x) * u;
      const topY = tl.y + (tr.y - tl.y) * u;
      const botX = bl.x + (br.x - bl.x) * u;
      const botY = bl.y + (br.y - bl.y) * u;
      return { x: topX + (botX - topX) * v, y: topY + (botY - topY) * v };
    }

    function drawOverlay() {
      const b0 = selected.equipment.boards[0];
      const files = b0.files || 8, ranks = b0.ranks || 8;
      const [tl, tr, br, bl] = corners;
      let out = `<g opacity="${ghostOpacity}">`;
      out += `<polygon points="${tl.x},${tl.y} ${tr.x},${tr.y} ${br.x},${br.y} ${bl.x},${bl.y}" fill="rgba(19,38,28,0.22)" stroke="#e5c372" stroke-width="2"/>`;
      for (let i = 1; i < files; i++) {
        const p1 = bilerp(i / files, 0), p2 = bilerp(i / files, 1);
        out += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="rgba(229,195,114,0.38)" stroke-width="1"/>`;
      }
      for (let j = 1; j < ranks; j++) {
        const p1 = bilerp(0, j / ranks), p2 = bilerp(1, j / ranks);
        out += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="rgba(229,195,114,0.38)" stroke-width="1"/>`;
      }
      (selected.setup.placement || []).forEach((it) => {
        const m = /^([a-z])(\d+)$/.exec(it.sq || "");
        if (!m) return;
        const f = m[1].charCodeAt(0) - 97;
        const r = parseInt(m[2], 10);
        if (f < 0 || f >= files || r < 1 || r > ranks) return;
        const pt = bilerp((f + 0.5) / files, (ranks - r + 0.5) / ranks);
        const fill = it.c === "w" ? "#f3ede0" : "#181d18";
        const stroke = it.c === "w" ? "#181d18" : "#e5c372";
        out += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="10.5" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
        out += `<text x="${pt.x.toFixed(1)}" y="${(pt.y + 3.8).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="${it.c === "w" ? "#12100b" : "#f3ede0"}">${esc(it.p)}</text>`;
      });
      out += `</g>`;
      corners.forEach((c, idx) => {
        out += `<circle class="cam-handle" data-ci="${idx}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="14" fill="rgba(207,166,81,0.35)" stroke="#e5c372" stroke-width="2.5"/>`;
      });
      svg.innerHTML = out;
    }

    let dragIdx = -1;
    function toSvgPt(ev) {
      const rect = svg.getBoundingClientRect();
      return {
        x: Math.max(10, Math.min(330, ((ev.clientX - rect.left) / rect.width) * 340)),
        y: Math.max(10, Math.min(330, ((ev.clientY - rect.top) / rect.height) * 340)),
      };
    }
    svg.addEventListener("pointerdown", (ev) => {
      const h = ev.target.closest("[data-ci]");
      if (!h) return;
      dragIdx = parseInt(h.getAttribute("data-ci"), 10);
      svg.setPointerCapture(ev.pointerId);
    });
    svg.addEventListener("pointermove", (ev) => {
      if (dragIdx < 0) return;
      const pt = toSvgPt(ev);
      corners[dragIdx].x = pt.x;
      corners[dragIdx].y = pt.y;
      drawOverlay();
    });
    svg.addEventListener("pointerup", () => { dragIdx = -1; });
    svg.addEventListener("pointercancel", () => { dragIdx = -1; });

    selEl.addEventListener("change", () => {
      const found = gridVariants.find((v) => v.id === selEl.value);
      if (found) { selected = found; drawOverlay(); }
    });
    opEl.addEventListener("input", () => { ghostOpacity = parseFloat(opEl.value) || 0.85; drawOverlay(); });

    startBtn.addEventListener("click", () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
        stream = null;
        video.hidden = true;
        simBg.hidden = false;
        startBtn.textContent = "Start camera";
        statusEl.textContent = "Camera stopped.";
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        statusEl.textContent = "Camera API not available in this browser (requires HTTPS on a phone). Corner alignment still works in preview mode.";
        return;
      }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
        .then((s) => {
          stream = s;
          video.srcObject = s;
          video.hidden = false;
          simBg.hidden = true;
          video.play().catch(() => {});
          startBtn.textContent = "Stop camera";
          statusEl.textContent = "Camera live locally. Drag the 4 brass corners onto your board.";
        })
        .catch(() => {
          statusEl.textContent = "Camera permission denied or unavailable. You can still drag the 4 corners in preview mode.";
        });
    });

    drawOverlay();
  }

  global.CVCameraLab = { renderCameraLab };
})(typeof window !== "undefined" ? window : globalThis);
