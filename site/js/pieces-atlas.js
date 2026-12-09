/* Moonshot #3: Fairy Piece Atlas (Merged Aliases, Figurine Art, Animated Moves, Stand-in Drawings, Lazy 3D Three.js Viewer) */
(function (global) {
  "use strict";

  const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";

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

  let threePromise = null;
  function loadThree() {
    if (global.THREE) return Promise.resolve(global.THREE);
    if (threePromise) return threePromise;
    threePromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = THREE_CDN;
      s.onload = () => global.THREE ? resolve(global.THREE) : reject(new Error("THREE missing"));
      s.onerror = () => { threePromise = null; reject(new Error("Three.js CDN blocked")); };
      document.head.appendChild(s);
    });
    return threePromise;
  }

  function buildProceduralPieceMesh(THREE, shape, isDark) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x262925 : 0xf0e4cd,
      roughness: 0.45,
      metalness: 0.08,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4aa54,
      roughness: 0.28,
      metalness: 0.72,
    });

    // Shared weighted lathe pedestal
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.75, 0.0),
      new THREE.Vector2(0.75, 0.14),
      new THREE.Vector2(0.62, 0.28),
      new THREE.Vector2(0.42, 0.48),
      new THREE.Vector2(0.32, 0.95),
      new THREE.Vector2(0.42, 1.05),
      new THREE.Vector2(0.28, 1.15),
    ];
    const base = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mat);
    group.add(base);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 12, 28), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.08;
    group.add(ring);

    if (shape === "cannon") {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.15, 20), mat);
      barrel.rotation.z = Math.PI / 2.3;
      barrel.position.set(0.05, 1.38, 0);
      group.add(barrel);
      const wheel1 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 20), brassMat);
      wheel1.rotation.x = Math.PI / 2;
      wheel1.position.set(0, 1.18, 0.34);
      const wheel2 = wheel1.clone();
      wheel2.position.z = -0.34;
      group.add(wheel1, wheel2);
    } else if (shape === "duck") {
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), mat);
      body.scale.set(1.2, 0.85, 0.9);
      body.position.set(0, 1.38, 0);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), mat);
      head.position.set(0.32, 1.82, 0);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 12), brassMat);
      beak.rotation.z = -Math.PI / 2;
      beak.position.set(0.62, 1.8, 0);
      group.add(body, head, beak);
    } else if (shape === "chancellor" || shape === "tower") {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.72, 20), mat);
      tower.position.y = 1.48;
      group.add(tower);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.14), mat);
        merlon.position.set(Math.cos(a) * 0.3, 1.9, Math.sin(a) * 0.3);
        group.add(merlon);
      }
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 14), brassMat);
      crest.position.set(0.06, 2.15, 0);
      crest.rotation.z = -0.25;
      group.add(crest);
    } else if (shape === "amazon") {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.28, 0.65, 8), mat);
      crown.position.y = 1.5;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), brassMat);
      orb.position.y = 1.98;
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.22), brassMat);
      wingL.position.set(-0.36, 1.48, 0);
      wingL.rotation.z = 0.35;
      const wingR = wingL.clone();
      wingR.position.x = 0.36;
      wingR.rotation.z = -0.35;
      group.add(crown, orb, wingL, wingR);
    } else if (shape === "shogi") {
      const tile = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.0, 0.24), mat);
      tile.position.y = 1.55;
      tile.rotation.x = -0.14;
      group.add(tile);
    } else {
      // Archbishop / Elephant / Ferz / Wizard sculpted mitre + finial
      const mitre = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 16), mat);
      mitre.scale.set(0.9, 1.45, 0.9);
      mitre.position.y = 1.62;
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), brassMat);
      finial.position.y = 2.24;
      group.add(mitre, finial);
    }

    group.position.y = -1.05;
    return group;
  }

  function mount3DViewer(container, shape) {
    container.innerHTML = `<p class="atlas-3d-status">Loading 3D studio…</p>`;
    loadThree().then((THREE) => {
      container.innerHTML = `
        <div class="atlas-3d-wrap">
          <div class="atlas-3d-canvas" id="atlas-3d-canvas"></div>
          <div class="atlas-3d-bar">
            <button type="button" class="chip" id="atlas-3d-color">Switch to Ebony</button>
            <span class="atlas-3d-hint">Drag with one finger to spin</span>
          </div>
        </div>
      `;
      const host = container.querySelector("#atlas-3d-canvas");
      const w = Math.max(240, host.clientWidth || 300);
      const h = 230;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 50);
      camera.position.set(0, 0.65, 4.4);
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      host.appendChild(renderer.domElement);

      const key = new THREE.DirectionalLight(0xfff6e5, 1.5);
      key.position.set(3, 5, 4);
      const fill = new THREE.AmbientLight(0xd8e8dc, 0.85);
      const rim = new THREE.DirectionalLight(0xd4aa54, 0.8);
      rim.position.set(-3, 2, -3);
      scene.add(key, fill, rim);

      let isDark = false;
      let mesh = buildProceduralPieceMesh(THREE, shape, isDark);
      scene.add(mesh);

      let dragging = false, lastX = 0, rotY = 0.4, rotX = 0.1;
      const dom = renderer.domElement;
      dom.style.touchAction = "none";
      dom.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; });
      window.addEventListener("pointerup", () => { dragging = false; });
      dom.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        rotY += (e.clientX - lastX) * 0.015;
        lastX = e.clientX;
      });

      const colorBtn = container.querySelector("#atlas-3d-color");
      colorBtn.addEventListener("click", () => {
        isDark = !isDark;
        colorBtn.textContent = isDark ? "Switch to Ivory" : "Switch to Ebony";
        scene.remove(mesh);
        mesh = buildProceduralPieceMesh(THREE, shape, isDark);
        mesh.rotation.y = rotY;
        scene.add(mesh);
      });

      let rafId = 0;
      function tick() {
        if (!document.body.contains(dom)) { cancelAnimationFrame(rafId); renderer.dispose(); return; }
        if (!dragging) rotY += 0.006;
        mesh.rotation.y = rotY;
        mesh.rotation.x = rotX;
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(tick);
      }
      tick();
    }).catch(() => {
      container.innerHTML = `<p class="atlas-3d-status">3D preview requires cdn.jsdelivr.net (offline/blocked fallback active — figurine portrait and move diagram work fully offline).</p>`;
    });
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

      detailEl.querySelector("#atlas-close").addEventListener("click", () => { detailEl.hidden = true; });
      detailEl.querySelector("#atlas-spin-3d").addEventListener("click", () => {
        mount3DViewer(detailEl.querySelector("#atlas-3d-mount"), p.shape);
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
