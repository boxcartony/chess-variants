/* Moonshot #3: Fairy Piece Atlas (Merged Aliases, Figurine Art, Animated Moves, Stand-in Drawings, Lazy 3D Three.js Viewer) */
(function (global) {
  "use strict";


  const CANONICAL_GROUPS = [
    { id: "archbishop", name: "Archbishop", betza: "BN", art: "art/pieces/archbishop.webp", shape: "archbishop", standin: "band", match: ["archbishop", "cardinal", "hawk", "janus", "equerry", "prime minister", "princess", "paladin"] },
    { id: "chancellor", name: "Chancellor", betza: "RN", art: "art/pieces/chancellor.webp", shape: "chancellor", standin: "upside-rook", match: ["chancellor", "marshal", "marshall", "guard", "empress", "centaur"] },
    { id: "amazon", name: "Amazon (Maharajah)", betza: "QN", art: "art/pieces/amazon.webp", shape: "amazon", standin: "queen-coin", match: ["amazon", "maharajah", "terror", "superqueen"] },
    { id: "cannon", name: "Cannon", betza: "mRcpR", art: "art/pieces/cannon.webp", shape: "cannon", standin: "upside-rook", match: ["cannon", "pao"] },
    { id: "duck", name: "The Duck", betza: "Blocker", art: "art/pieces/duck.webp", shape: "duck", standin: "coin", match: ["duck"] },
    { id: "elephant", name: "Elephant (Alfil)", betza: "A", art: "art/pieces/elephant.webp", shape: "elephant", standin: "upside-bishop", match: ["elephant", "alfil", "fil", "minister", "xiang"] },
    { id: "gold-general", name: "Gold General", betza: "WfF", art: "art/pieces/gold-general.webp", shape: "shogi", standin: "coin", match: ["gold general", "gold"] },
    { id: "silver-general", name: "Silver General", betza: "FfW", art: "art/pieces/silver-general.webp", shape: "shogi", standin: "coin", match: ["silver general", "silver", "khon"] },
    { id: "ferz", name: "Ferz (Advisor)", betza: "F", art: null, shape: "ferz", standin: "upside-queen", match: ["ferz", "fers", "advisor", "counselor", "met", "vizier"] },
    { id: "champion", name: "Champion", betza: "WAD", art: null, shape: "tower", standin: "upside-rook", match: ["champion"] },
    { id: "wizard", name: "Wizard", betza: "FC", art: null, shape: "wizard", standin: "upside-bishop", match: ["wizard"] },
    { id: "falcon", name: "Falcon / Hunter", betza: "fBbR", art: null, shape: "archbishop", standin: "band", match: ["falcon", "hunter"] },
    { id: "lance", name: "Lance", betza: "fR", art: null, shape: "shogi", standin: "upside-pawn", match: ["lance"] },
  ];

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function canonicalFor(name) {
    const low = String(name || "").toLowerCase();
    for (let i = 0; i < CANONICAL_GROUPS.length; i++) {
      const g = CANONICAL_GROUPS[i];
      if (g.match.some((m) => low.includes(m))) return g;
    }
    const slug = low.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "piece";
    return { id: slug, name: name || "Fairy Piece", betza: "", art: null, shape: "ferz", standin: "coin", match: [] };
  }

  function renderStandinSVG(kind) {
    if (kind === "upside-rook") {
      return `<svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
        <rect x="2" y="2" width="40" height="40" rx="8" fill="rgba(207,166,81,0.12)" stroke="rgba(207,166,81,0.4)"/>
        <g transform="rotate(180 22 22)">
          <path d="M14 33h16v-3l-2-2v-9l2-2v-4h-3v2h-3v-2h-4v2h-3v-2h-3v4l2 2v9l-2 2z" fill="#f3ede0" stroke="#181c17" stroke-width="1.3"/>
        </g>
        <path d="M33 10a9 9 0 0 1 2 9" fill="none" stroke="#e5c372" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    }
    if (kind === "band") {
      return `<svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
        <rect x="2" y="2" width="40" height="40" rx="8" fill="rgba(207,166,81,0.12)" stroke="rgba(207,166,81,0.4)"/>
        <path d="M15 34h14l-2-6c2.5-3 2.5-8 0-11l-5-5-5 5c-2.5 3-2.5 8 0 11z" fill="#f3ede0" stroke="#181c17" stroke-width="1.3"/>
        <rect x="13" y="23" width="18" height="4" rx="2" fill="#e5c372"/>
      </svg>`;
    }
    if (kind === "queen-coin") {
      return `<svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
        <rect x="2" y="2" width="40" height="40" rx="8" fill="rgba(207,166,81,0.12)" stroke="rgba(207,166,81,0.4)"/>
        <ellipse cx="22" cy="34" rx="12" ry="4" fill="#e5c372"/>
        <path d="M13 31h18l2-12-5 4-6-9-6 9-5-4z" fill="#f3ede0" stroke="#181c17" stroke-width="1.3"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
      <rect x="2" y="2" width="40" height="40" rx="8" fill="rgba(207,166,81,0.12)" stroke="rgba(207,166,81,0.4)"/>
      <circle cx="22" cy="22" r="12" fill="#cfa651" stroke="#f3ede0" stroke-width="1.5"/>
      <circle cx="22" cy="22" r="8" fill="none" stroke="#181c17" stroke-width="1" stroke-dasharray="2 2"/>
    </svg>`;
  }

  function renderAnimatedMoveSVG(betza, code) {
    const N = 7, S = 26, PAD = 4, W = N * S + PAD * 2;
    const cx = 3, cy = 3;
    const b = String(betza || "");
    const rays = [];
    const leaps = [];
    const marks = new Set();

    function addRay(df, dr) {
      let x = cx, y = cy, steps = 0;
      while (x + df >= 0 && x + df < N && y + dr >= 0 && y + dr < N) {
        x += df; y += dr; steps++;
        marks.add(`${x},${y}`);
      }
      if (steps) rays.push([cx, cy, x, y]);
    }
    function addLeap(df, dr) {
      const x = cx + df, y = cy + dr;
      if (x >= 0 && x < N && y >= 0 && y < N) {
        marks.add(`${x},${y}`);
        leaps.push([cx, cy, x, y]);
      }
    }

    if (b.includes("Q") || b.includes("R")) { [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,d]) => addRay(a,d)); }
    if (b.includes("Q") || b.includes("B")) { [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,d]) => addRay(a,d)); }
    if (b.includes("N")) { [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]].forEach(([a,d]) => addLeap(a,d)); }
    if (b.includes("W")) { [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,d]) => addLeap(a,d)); }
    if (b.includes("F")) { [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,d]) => addLeap(a,d)); }
    if (b.includes("A")) { [[2,2],[2,-2],[-2,2],[-2,-2]].forEach(([a,d]) => addLeap(a,d)); }
    if (b.includes("D")) { [[2,0],[-2,0],[0,2],[0,-2]].forEach(([a,d]) => addLeap(a,d)); }
    if (b.includes("C")) { [[1,3],[3,1],[3,-1],[1,-3],[-1,-3],[-3,-1],[-3,1],[-1,3]].forEach(([a,d]) => addLeap(a,d)); }
    if (!rays.length && !leaps.length && b !== "Blocker") {
      [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1]].forEach(([a,d]) => addLeap(a,d));
    }

    let svg = `<svg class="atlas-move-svg" viewBox="0 0 ${W} ${W}" width="${W}" height="${W}" role="img" aria-label="Movement diagram for ${esc(code || "piece")}">`;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const isLight = (x + y) % 2 === 0;
        const isCenter = x === cx && y === cy;
        const hit = marks.has(`${x},${y}`);
        const fill = isCenter ? "rgba(207,166,81,0.4)" : hit ? "rgba(78,168,116,0.34)" : (isLight ? "#243a2c" : "#16261d");
        svg += `<rect x="${PAD + x * S}" y="${PAD + y * S}" width="${S}" height="${S}" fill="${fill}" stroke="rgba(243,237,224,0.06)" stroke-width="0.6"/>`;
      }
    }
    const px = (gx) => PAD + (gx + 0.5) * S;
    const py = (gy) => PAD + (gy + 0.5) * S;

    rays.forEach(([x1, y1, x2, y2], i) => {
      svg += `<line x1="${px(x1)}" y1="${py(y1)}" x2="${px(x2)}" y2="${py(y2)}" class="atlas-ray" style="animation-delay:${i * 70}ms"/>`;
    });
    leaps.forEach(([x1, y1, x2, y2], i) => {
      const mx = (px(x1) + px(x2)) / 2;
      const my = (py(y1) + py(y2)) / 2 - 10;
      svg += `<path d="M${px(x1)} ${py(y1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${px(x2)} ${py(y2)}" class="atlas-leap" style="animation-delay:${i * 55}ms"/>`;
      svg += `<circle cx="${px(x2)}" cy="${py(y2)}" r="4" fill="#e5c372"/>`;
    });
    svg += `<circle cx="${px(cx)}" cy="${py(cy)}" r="9" fill="#cfa651" stroke="#0b0d0a" stroke-width="1.5"/>`;
    svg += `<text x="${px(cx)}" y="${py(cy) + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0b0d0a">${esc((code || "?").slice(0, 2))}</text>`;
    svg += `</svg>`;
    return svg;
  }

  // The 3D models live in js/pieces3d.js (sculpted figures, studio lighting), loaded on first use.
  let piecesPromise = null;
  function loadPieces() {
    if (global.CVPieces3D) return Promise.resolve(global.CVPieces3D);
    if (piecesPromise) return piecesPromise;
    piecesPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "js/pieces3d.js";
      s.onload = () => (global.CVPieces3D ? resolve(global.CVPieces3D) : reject(new Error("3D models missing")));
      s.onerror = () => { piecesPromise = null; reject(new Error("3D models could not load")); };
      document.head.appendChild(s);
    });
    return piecesPromise;
  }

  let viewer = null; // one live 3D view at a time
  function closeViewer() {
    if (!viewer) return;
    viewer.close();
    viewer = null;
  }

  // Turn the piece's model on green felt under studio light; drag to turn it, tap the chip for the other colour.
  function mount3DViewer(container, piece) {
    closeViewer();
    container.innerHTML = `<p class="atlas-3d-status">Loading the 3D model…</p>`;
    const name = piece.name;
    let THREE, P, kind;
    loadPieces()
      .then((p) => {
        P = p;
        kind = modelFor(P, piece);
        if (!kind) throw new Error("no model");
        return P.loadThree();
      })
      .then((T) => { THREE = T; return P.preload(THREE, [kind]); })
      .then(() => {
        if (!container.isConnected) return;
        container.innerHTML = `
          <div class="atlas-3d-wrap">
            <div class="atlas-3d-canvas"><canvas aria-label="${esc(name)} in 3D" role="img"></canvas></div>
            <div class="atlas-3d-bar">
              <button type="button" class="chip" data-side="b">Ebony</button>
              <span class="atlas-3d-hint">Drag to turn</span>
            </div>
          </div>`;
        const canvas = container.querySelector("canvas");
        const size = Math.round(Math.min(container.clientWidth || 320, 420));
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        renderer.setPixelRatio(Math.min(2, global.devicePixelRatio || 1));
        renderer.setSize(size, size, false);
        canvas.style.width = "100%";
        canvas.style.maxWidth = size + "px";
        canvas.style.height = "auto";
        canvas.style.aspectRatio = "1 / 1";
        canvas.style.touchAction = "pan-y";
        const stage = P.stage(THREE, renderer);
        let side = "w";
        let obj = P.build(THREE, kind, side);
        stage.holder.add(obj);
        P.frame(THREE, stage.camera, obj, 1);
        const reduce = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let angle = 0.5, dragging = false, lastX = 0, raf = 0, spin = !reduce, alive = true;
        const draw = () => { obj.rotation.y = angle; renderer.render(stage.scene, stage.camera); };
        const loop = () => {
          if (!alive) return;
          if (!canvas.isConnected) { v.close(); return; }
          raf = requestAnimationFrame(loop);
          if (spin && !dragging && !document.hidden) { angle += 0.01; draw(); }
        };
        draw();
        raf = requestAnimationFrame(loop);
        canvas.addEventListener("pointerdown", (e) => { dragging = true; spin = false; lastX = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
        canvas.addEventListener("pointermove", (e) => { if (!dragging) return; angle += (e.clientX - lastX) * 0.012; lastX = e.clientX; draw(); });
        const up = () => { dragging = false; };
        canvas.addEventListener("pointerup", up);
        canvas.addEventListener("pointercancel", up);
        const chip = container.querySelector(".chip");
        chip.addEventListener("click", () => {
          side = side === "w" ? "b" : "w";
          chip.textContent = side === "w" ? "Ebony" : "Ivory";
          stage.holder.remove(obj);
          obj = P.build(THREE, kind, side);
          stage.holder.add(obj);
          draw();
        });
        const v = {
          close() {
            alive = false;
            cancelAnimationFrame(raf);
            try { renderer.dispose(); renderer.forceContextLoss(); } catch (_) {}
          },
        };
        viewer = v;
      })
      .catch(() => {
        if (container.isConnected) container.innerHTML = `<p class="atlas-3d-status">${kind ? "The 3D model could not load on this device." : "This piece has no 3D model."} The figurine and move diagram above show it.</p>`;
      });
  }

  // Which 3D model shows a piece: the one made for its figurine picture, else by its name.
  const NAME_KIND = [[/archbishop|cardinal/, "archbishop"], [/chancellor|marshal/, "chancellor"], [/amazon|maharajah/, "amazon"],
    [/cannon/, "xq-cannon"], [/chariot/, "xq-chariot"], [/elephant|alfil/, "xq-elephant"], [/camel/, "camel"], [/giraffe/, "giraffe"]];
  function modelFor(P, p) {
    const fromArt = P.kindForArt(p.art);
    if (fromArt) return fromArt;
    const n = String(p.name || "").toLowerCase();
    const hit = NAME_KIND.find(([re]) => re.test(n));
    return hit ? hit[1] : null;
  }

  function renderAtlas(root, variants) {
    // Merge aliases across all 132 variants
    const byCanon = new Map();
    variants.forEach((v) => {
      const rulePieces = new Map(((v.rules && v.rules.pieces) || []).map((p) => [p.code, p]));
      ((v.equipment && v.equipment.fairy) || []).forEach((f) => {
        let g = canonicalFor(f.name);
        // A piece with its own render that differs from its group's gets its own card, so every figurine shows
        // (and unrelated pieces that only share a word, like Guard, stop being merged).
        const first = byCanon.get(g.id);
        if (f.art && first && first.art && first.art !== f.art) {
          const taken = Array.from(byCanon.values()).some((e) => e.name.toLowerCase() === String(f.name).toLowerCase() && e.art !== f.art);
          g = Object.assign({}, g, { id: "art:" + f.art, name: taken ? `${f.name} (${v.name})` : f.name, art: f.art });
        }
        if (!byCanon.has(g.id)) {
          byCanon.set(g.id, {
            id: g.id,
            name: g.name,
            aliases: new Set(),
            codes: new Set(),
            art: f.art || g.art || null,
            shape: g.shape,
            standin: g.standin,
            betza: g.betza,
            moves: "",
            substitutes: new Set(),
            variants: [],
          });
        }
        const entry = byCanon.get(g.id);
        if (f.name && f.name.toLowerCase() !== g.name.toLowerCase()) entry.aliases.add(f.name);
        if (f.code) entry.codes.add(f.code);
        if (f.art && !entry.art) entry.art = f.art;
        (f.substitutes || []).forEach((s) => entry.substitutes.add(s));
        const rp = rulePieces.get(f.code);
        if (rp) {
          if (rp.moves && !entry.moves) entry.moves = rp.moves;
          if (rp.betza && !entry.betza) entry.betza = rp.betza;
        }
        if (!entry.variants.some((x) => x.id === v.id)) {
          entry.variants.push({ id: v.id, name: v.name });
        }
      });
    });

    const list = Array.from(byCanon.values()).sort((a, b) => {
      if (!!a.art !== !!b.art) return a.art ? -1 : 1;
      return b.variants.length - a.variants.length || a.name.localeCompare(b.name);
    });

    root.innerHTML = `
      <section class="atlas-shell">
        <div class="detail-calm-bar">
          <a href="#/" class="icon-btn" aria-label="Back to home">&larr;</a>
          <div class="detail-calm-title"><h1>Fairy Pieces</h1></div>
          <span class="calm-count">${list.length}</span>
        </div>
        <input type="search" id="atlas-search" class="search-box" placeholder="Search pieces…" autocomplete="off" aria-label="Search fairy pieces">
        <div id="atlas-detail" class="atlas-detail" hidden></div>
        <div class="atlas-grid" id="atlas-grid">
          ${list.map((p) => `
            <button type="button" class="atlas-card" aria-label="${esc(p.name)}" data-atlas-id="${esc(p.id)}" data-search="${esc((p.name + " " + Array.from(p.aliases).join(" ") + " " + p.betza + " " + p.moves).toLowerCase())}">
              <div class="atlas-card-media">
                ${p.art
                  ? `<img src="${esc(p.art)}" alt="${esc(p.name)} figurine" loading="lazy" width="120" height="120" class="atlas-img">`
                  : `<div class="atlas-svg-fallback">${window.CVBoard ? window.CVBoard.renderPieceSVG(Array.from(p.codes)[0] || "F", "w", 54) : esc(Array.from(p.codes)[0] || "F")}</div>`
                }
              </div>
              <div class="atlas-card-body">
                <strong class="atlas-card-name">${esc(p.name)}</strong>
              </div>
            </button>
          `).join("")}
        </div>
      </section>
    `;

    const detailEl = root.querySelector("#atlas-detail");
    const searchEl = root.querySelector("#atlas-search");

    function openPiece(id) {
      const p = byCanon.get(id);
      if (!p) return;
      const aliases = Array.from(p.aliases);
      const subs = Array.from(p.substitutes).slice(0, 4);
      const firstCode = Array.from(p.codes)[0] || p.name.charAt(0);
      detailEl.innerHTML = `
        <div class="atlas-detail-head">
          <div>
            <span class="eyebrow">${p.betza ? "Betza: " + esc(p.betza) : "Fairy Piece"}</span>
            <h2>${esc(p.name)}</h2>
            ${aliases.length ? `<p class="atlas-aliases">Also called: ${esc(aliases.join(", "))}</p>` : ""}
          </div>
          <button type="button" class="tree-sheet-close" id="atlas-close" aria-label="Close piece detail">&times;</button>
        </div>
        <div class="atlas-detail-visuals">
          <div class="atlas-portrait-box">
            ${p.art
              ? `<img src="${esc(p.art)}" alt="${esc(p.name)} matte figurine" width="180" height="180" class="atlas-detail-img">`
              : `<div class="atlas-svg-fallback atlas-svg-fallback--lg">${window.CVBoard ? window.CVBoard.renderPieceSVG(firstCode, "w", 84) : esc(firstCode)}</div>`
            }
            <button type="button" class="btn btn-secondary atlas-3d-btn" id="atlas-spin-3d">Spin in 3D</button>
          </div>
          <div class="atlas-move-box">
            ${renderAnimatedMoveSVG(p.betza, firstCode)}
          </div>
        </div>
        <div id="atlas-3d-mount"></div>
        <p class="atlas-moves-text">${esc(p.moves || "Custom variant piece; see linked games below for full rules.")}</p>
        ${subs.length ? `
          <div class="atlas-standin-box">
            ${renderStandinSVG(p.standin)}
            <div>
              <strong>Table stand-ins</strong>
              <p style="margin:2px 0 0;font-size:0.88rem;">${esc(subs.join(" · "))}</p>
            </div>
          </div>
        ` : ""}
        <div class="glossary-links">
          ${p.variants.map((vr) => `<a href="#/v/${esc(vr.id)}" class="glossary-pill">${esc(vr.name)}</a>`).join("")}
        </div>
      `;
      detailEl.hidden = false;
      detailEl.scrollIntoView({ behavior: "smooth", block: "nearest" });

      closeViewer();
      detailEl.querySelector("#atlas-close").addEventListener("click", () => { closeViewer(); detailEl.hidden = true; });
      const spinBtn = detailEl.querySelector("#atlas-spin-3d");
      if (spinBtn) spinBtn.addEventListener("click", () => {
        spinBtn.hidden = true;
        mount3DViewer(detailEl.querySelector("#atlas-3d-mount"), p);
      });
    }

    root.querySelectorAll("[data-atlas-id]").forEach((btn) => {
      btn.addEventListener("click", () => openPiece(btn.getAttribute("data-atlas-id")));
    });

    // #/pieces?p=<id or picture name> opens that piece (the home page links here)
    try {
      const raw = (global.location.hash || "").replace(/^#/, "");
      const q = raw.indexOf("?");
      const want = q >= 0 ? new URLSearchParams(raw.slice(q + 1)).get("p") : null;
      if (want) {
        const hit = list.find((e) => e.id === want) || list.find((e) => e.art && e.art.endsWith("/" + want + ".webp"));
        if (hit) openPiece(hit.id);
      }
    } catch (_) {}

    searchEl.addEventListener("input", () => {
      const q = searchEl.value.trim().toLowerCase();
      root.querySelectorAll("[data-atlas-id]").forEach((card) => {
        const hay = card.getAttribute("data-search") || "";
        card.hidden = !!(q && !hay.includes(q));
      });
    });
  }

  global.CVAtlas = { renderAtlas };
})(typeof window !== "undefined" ? window : globalThis);
