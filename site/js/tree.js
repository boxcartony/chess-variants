/* Evolution Tree v2 — Mini-board nodes, animated filter re-layout, branch-colored edges */
(function (global) {
  "use strict";

  const ERA_BANDS = [
    { id: "ancient", label: "Ancient", sub: "550–1000", minY: 0, maxY: 360, fill: "rgba(207,166,81,0.05)" },
    { id: "medieval", label: "Medieval", sub: "1001–1499", minY: 360, maxY: 760, fill: "rgba(78,168,116,0.04)" },
    { id: "early-modern", label: "1500–1899", sub: "1500–1899", minY: 760, maxY: 1180, fill: "rgba(207,166,81,0.04)" },
    { id: "c20", label: "20th C", sub: "1900–1994", minY: 1180, maxY: 2050, fill: "rgba(78,168,116,0.04)" },
    { id: "internet", label: "Internet", sub: "1995+", minY: 2050, maxY: 2760, fill: "rgba(207,166,81,0.05)" },
  ];

  const FAMILY_COL = {
    "regional": -2.4, "small-board": -1.6, "large-board": -0.8, "fairy-piece": 0.0,
    "shuffle": 0.8, "capture-goal": 1.6, "drop": 2.4, "multi-move": 3.2,
    "asymmetric": -3.1, "multi-player": 3.9, "board-topology": -2.0,
    "board-rule": 1.2, "hidden-information": 2.0, "blocker": 2.8, "luck-and-dice": 3.5,
  };

  const FAMILY_COLOR = {
    "regional": "#cfa651", "small-board": "#78c2ad", "large-board": "#d98a4e",
    "fairy-piece": "#c689d9", "shuffle": "#6cb2eb", "capture-goal": "#e07a70",
    "drop": "#68c78a", "multi-move": "#e8c55a", "asymmetric": "#d9899b",
    "multi-player": "#6fd1c4", "board-topology": "#99a8eb", "board-rule": "#b5c96b",
    "hidden-information": "#a398d9", "blocker": "#f0b84c", "luck-and-dice": "#f29d63",
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function eraOfYear(yr) {
    if (yr == null) return "c20";
    if (yr <= 1000) return "ancient";
    if (yr <= 1499) return "medieval";
    if (yr <= 1899) return "early-modern";
    if (yr <= 1994) return "c20";
    return "internet";
  }

  function boardCategory(v) {
    const b0 = v && v.equipment && v.equipment.boards && v.equipment.boards[0];
    if (!b0) return "odd";
    if (b0.shape !== "square") return "odd";
    if (b0.files === 8 && b0.ranks === 8) return "8x8";
    if (b0.files < 8 && b0.ranks <= 8) return "small";
    return "large";
  }

  function yearToY(yr) {
    if (yr == null) return 1680;
    if (yr <= 600) return 110;
    if (yr <= 1000) return 110 + ((yr - 600) / 400) * 230;
    if (yr <= 1500) return 380 + ((yr - 1000) / 500) * 350;
    if (yr <= 1900) return 780 + ((yr - 1500) / 400) * 370;
    if (yr <= 1995) return 1210 + ((yr - 1900) / 95) * 810;
    return 2080 + Math.min(1, (yr - 1995) / 32) * 600;
  }

  // The variant's own thumbnail render when it has one (art.thumb), else the mini board.
  function nodeThumb(v, x, y, w, h, clipId) {
    const t = v && v.art && v.art.thumb;
    if (!t) return miniBoardDots(v, x, y, w, h);
    return `<image href="${esc(t)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>`;
  }

  function miniBoardDots(v, x, y, w, h) {
    const b0 = v && v.equipment && v.equipment.boards && v.equipment.boards[0];
    if (!b0) {
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#182a20" stroke="#cfa651" stroke-width="1"/>
              <text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="${Math.round(w * 0.28)}" fill="#e5c372" font-weight="700">?</text>`;
    }
    if (b0.shape === "hex") {
      const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.45;
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
      }
      return `<polygon points="${pts.join(" ")}" fill="#223b2c" stroke="#cfa651" stroke-width="1.1"/>`;
    }
    if (b0.shape === "circular") {
      const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.44;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#223b2c" stroke="#cfa651" stroke-width="1.1"/>
              <circle cx="${cx}" cy="${cy}" r="${(r * 0.44).toFixed(1)}" fill="#0e1410" stroke="#cfa651" stroke-width="0.8"/>`;
    }
    if (b0.shape === "cross") {
      return `<path d="M${x + w * 0.3} ${y} h${w * 0.4} v${h * 0.3} h${w * 0.3} v${h * 0.4} h${-w * 0.3} v${h * 0.3} h${-w * 0.4} v${-h * 0.3} h${-w * 0.3} v${-h * 0.4} h${w * 0.3} z" fill="#223b2c" stroke="#cfa651" stroke-width="1.1"/>`;
    }
    const files = Math.max(3, b0.files || 8);
    const ranks = Math.max(3, b0.ranks || 8);
    const ratio = files / ranks;
    let bw = w, bh = h;
    if (ratio > 1) bh = w / ratio;
    else bw = h * ratio;
    const bx = x + (w - bw) / 2;
    const by = y + (h - bh) / 2;
    const cw = bw / files;
    const ch = bh / ranks;
    const pl = (v.setup && v.setup.placement) || [];
    let out = `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="#1e3426" stroke="rgba(207,166,81,0.5)" stroke-width="0.9"/>`;
    if (b0.shape === "square" && files <= 12 && ranks <= 12) {
      let lightRects = "";
      for (let ri = 0; ri < ranks; ri++) {
        for (let fi = 0; fi < files; fi++) {
          if ((fi + ri) % 2 === 0) {
            lightRects += `<rect x="${(bx + fi * cw).toFixed(1)}" y="${(by + ri * ch).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}"/>`;
          }
        }
      }
      out += `<g fill="rgba(243,237,224,0.11)">${lightRects}</g>`;
    }
    for (let i = 0; i < pl.length; i++) {
      const item = pl[i];
      const m = /^([a-z])(\d+)$/.exec(item.sq || "");
      if (!m) continue;
      const fi = m[1].charCodeAt(0) - 97;
      const ri = parseInt(m[2], 10);
      if (fi < 0 || fi >= files || ri < 1 || ri > ranks) continue;
      const px = bx + (fi + 0.5) * cw;
      const py = by + (ranks - ri + 0.5) * ch;
      const isFairy = !/^[KQRBNP]$/.test(item.p);
      const fill = isFairy ? "#e5c372" : (item.c === "w" ? "#f3ede0" : "#111511");
      const r = Math.max(1.1, Math.min(cw, ch) * 0.38);
      out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}"${item.c === "b" && !isFairy ? ' stroke="rgba(229,195,114,0.55)" stroke-width="0.35"' : ""}/>`;
    }
    return out;
  }

  function miniFingerprintSVG(v, size) {
    const s = size || 54, cx = s / 2, cy = s / 2, r = s * 0.39;
    const t = v.traits || {};
    const vals = [
      (t.chaos || 3) / 5,
      (t.luck || 1) / 5,
      (v.difficulty ? v.difficulty.depth : 3) / 5,
      (v.difficulty ? v.difficulty.learn : 2) / 5,
      Math.min(1, (v.minutes ? v.minutes.max : 30) / 60)
    ];
    const pts = vals.map((val, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return `${(cx + Math.cos(a) * r * Math.max(0.18, val)).toFixed(1)},${(cy + Math.sin(a) * r * Math.max(0.18, val)).toFixed(1)}`;
    }).join(" ");
    const ring = [0, 1, 2, 3, 4].map((i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
    }).join(" ");
    return `<svg viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" class="fp-svg" aria-hidden="true"><polygon points="${ring}" fill="rgba(207,166,81,0.08)" stroke="rgba(207,166,81,0.35)" stroke-width="1"/><polygon points="${pts}" fill="rgba(207,166,81,0.36)" stroke="#e5c372" stroke-width="1.5"/></svg>`;
  }

  function routeEdgePath(ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    // Route smoothly outside straight vertical lines so curves hug branch lanes instead of cutting through nodes
    const bend = Math.abs(dx) < 20 ? (dx >= 0 ? 34 : -34) : dx * 0.22;
    const c1x = ax + bend * 0.5;
    const c1y = ay + dy * 0.42;
    const c2x = bx - bend * 0.5;
    const c2y = by - dy * 0.42;
    return `M${ax.toFixed(1)},${ay.toFixed(1)} C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`;
  }

  function buildGraph(variants, resultsById) {
    const waypoints = new Map();
    const wpIdFor = (name) => "wp:" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const modernWpId = wpIdFor("Modern Chess (Mad Queen)");
    waypoints.set(modernWpId, {
      id: modernWpId, isWaypoint: true, name: "Modern Chess", year: 1475,
      parents: ["shatranj"], note: "15th-century European revolution giving the Queen and Bishop their modern range."
    });

    const nodes = new Map();
    const edges = [];

    variants.forEach((v) => {
      if (v.lineage && Array.isArray(v.lineage.parents)) {
        v.lineage.parents.forEach((p) => {
          if (p && typeof p === "object" && p.name) {
            const wid = wpIdFor(p.name);
            if (!waypoints.has(wid)) {
              waypoints.set(wid, {
                id: wid, isWaypoint: true, name: p.name, year: p.year || 1200,
                parents: p.year && p.year < 900 ? ["chaturanga"] : ["shatranj"],
                note: `Historical bridge (${p.year || "medieval"}).`
              });
            }
          }
        });
      }
    });

    waypoints.forEach((wp) => {
      nodes.set(wp.id, {
        id: wp.id, isWaypoint: true, name: wp.name, year: wp.year, era: eraOfYear(wp.year),
        family: "regional", parents: wp.parents, note: wp.note, x: 0, y: yearToY(wp.year), origX: 0, origY: 0
      });
    });

    variants.forEach((v) => {
      let parentIds = [];
      let lineageNote = "";
      if (v.lineage && Array.isArray(v.lineage.parents)) {
        lineageNote = v.lineage.note || "";
        v.lineage.parents.forEach((p) => {
          if (typeof p === "string") parentIds.push(p);
          else if (p && typeof p === "object" && p.name) parentIds.push(wpIdFor(p.name));
        });
      } else {
        parentIds = v.family === "regional" ? [v.year && v.year < 1100 ? "chaturanga" : "shatranj"] : [modernWpId];
        lineageNote = v.family === "regional" ? "Regional chess lineage." : "Descended from modern chess.";
      }
      const res = resultsById.get(v.id);
      nodes.set(v.id, {
        id: v.id, isWaypoint: false, variant: v, name: v.name, year: v.year, era: eraOfYear(v.year),
        boardCat: boardCategory(v),
        family: v.family || "capture-goal", status: res ? res.status : "missing",
        res, parents: parentIds, note: lineageNote, x: 0, y: yearToY(v.year), origX: 0, origY: 0
      });
    });

    const WORLD_W = 2400;
    const CENTER_X = WORLD_W / 2;
    const COL_STEP = 230;
    const fixedX = {
      "chaturanga": CENTER_X, "shatranj": CENTER_X + 240, "xiangqi": CENTER_X - 500,
      "janggi": CENTER_X - 610, "shogi": CENTER_X - 280, "makruk": CENTER_X - 90,
      "sittuyin": CENTER_X - 390, [modernWpId]: CENTER_X + 150,
    };

    const nodeList = Array.from(nodes.values());
    nodeList.sort((a, b) => (a.y - b.y) || a.name.localeCompare(b.name));

    nodeList.forEach((n, idx) => {
      if (fixedX[n.id] != null) n.x = fixedX[n.id];
      else if (n.isWaypoint) n.x = CENTER_X + (n.name.toLowerCase().includes("shogi") || n.name.toLowerCase().includes("xiangqi") ? -360 : 170);
      else {
        const col = FAMILY_COL[n.family] != null ? FAMILY_COL[n.family] : 0;
        n.x = CENTER_X + col * COL_STEP + ((idx % 5) - 2) * 32;
      }
    });

    const MIN_DX = 96, MIN_DY = 86;
    for (let iter = 0; iter < 12; iter++) {
      for (let i = 0; i < nodeList.length; i++) {
        for (let j = i + 1; j < nodeList.length; j++) {
          const a = nodeList[i], b = nodeList[j];
          const dy = b.y - a.y;
          if (Math.abs(dy) < MIN_DY) {
            const dx = b.x - a.x;
            if (Math.abs(dx) < MIN_DX) {
              const pushX = (MIN_DX - Math.abs(dx)) * 0.55;
              const dir = dx >= 0 ? 1 : -1;
              if (fixedX[a.id] == null) a.x -= dir * pushX * 0.5;
              if (fixedX[b.id] == null) b.x += dir * pushX * 0.5;
              if (Math.abs(b.x - a.x) < MIN_DX * 0.7 && fixedX[b.id] == null) b.y += 18;
            }
          }
        }
      }
    }

    nodeList.forEach((n) => {
      n.origX = n.x;
      n.origY = n.y;
      n.parents.forEach((pid) => {
        if (nodes.has(pid)) edges.push({ from: pid, to: n.id, color: FAMILY_COLOR[n.family] || "#cfa651" });
      });
    });

    let minX = Infinity, maxX = -Infinity, maxY = 0;
    nodeList.forEach((n) => {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y > maxY) maxY = n.y;
    });
    return { nodes, nodeList, edges, modernWpId, bounds: { minX: minX - 110, maxX: maxX + 110, minY: 0, maxY: maxY + 110 } };
  }

  function renderTreeView(root, variants, results, opts) {
    const options = opts || {};
    const resultsById = new Map(results.map((r) => [r.id, r]));
    const graph = buildGraph(variants, resultsById);
    const playableCount = results.filter((r) => r.status === "ready" || r.status === "substitute").length;

    const filterState = { board: "all", family: "all", players: "all", era: "all", playableOnly: false };

    root.innerHTML = `
      <div class="tree-shell tree-shell--calm" data-cv="tree">
        <h1 class="sr-only">Evolution of Chess</h1>
        <div class="tree-float-bar">
          <div class="tree-float-left">
            <button type="button" class="filter-btn" id="tree-filter-toggle" aria-label="Filter tree">Filters</button>
            <button type="button" class="icon-btn" id="tree-search-toggle" aria-label="Search tree" aria-expanded="false">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            </button>
          </div>
          <div class="tree-float-right" role="group" aria-label="Tree zoom controls">
            <button type="button" class="tree-ctrl-btn" id="tree-zoom-in" aria-label="Zoom in">+</button>
            <button type="button" class="tree-ctrl-btn" id="tree-zoom-out" aria-label="Zoom out">&minus;</button>
            <button type="button" class="tree-ctrl-btn" id="tree-fit" aria-label="Fit tree">Fit</button>
          </div>
        </div>

        <div id="tree-search-wrap" hidden>
          <input type="search" id="tree-search" class="search-box tree-search" placeholder="Find a variant…" autocomplete="off" aria-label="Search variants in the evolution tree">
          <div class="tree-search-hits" id="tree-search-hits" hidden></div>
        </div>

        <div class="tree-stage tree-stage--calm" id="tree-stage" aria-label="Interactive chess evolution tree">
          <svg id="tree-svg" class="tree-svg" viewBox="0 0 390 540" preserveAspectRatio="xMidYMid meet">
            <defs>
              <clipPath id="cv-thumb-clip"><rect x="-24" y="-22" width="48" height="48" rx="6"/></clipPath>
              <filter id="cv-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            <g id="tree-viewport"></g>
          </svg>
        </div>

        <div class="tree-sheet" id="tree-sheet" hidden role="region" aria-live="polite" aria-label="Selected variant"></div>
      </div>
    `;

    const svg = root.querySelector("#tree-svg");
    const viewport = root.querySelector("#tree-viewport");
    const stage = root.querySelector("#tree-stage");
    const sheet = root.querySelector("#tree-sheet");
    const filterToggle = root.querySelector("#tree-filter-toggle");
    const searchToggle = root.querySelector("#tree-search-toggle");
    const searchWrap = root.querySelector("#tree-search-wrap");
    const searchInput = root.querySelector("#tree-search");
    const searchHits = root.querySelector("#tree-search-hits");

    let activeAncestry = null;

    // Build SVG world content
    const { minX, maxX, maxY } = graph.bounds;
    const bandW = maxX - minX + 400;
    const bandX = minX - 200;

    let worldHTML = `<g class="tree-bands" id="tree-bands">`;
    ERA_BANDS.forEach((b) => {
      const h = (b.id === "internet" ? Math.max(b.maxY, maxY) : b.maxY) - b.minY;
      worldHTML += `
        <rect x="${bandX}" y="${b.minY}" width="${bandW}" height="${h}" fill="${b.fill}"/>
        <line x1="${bandX}" y1="${b.minY}" x2="${bandX + bandW}" y2="${b.minY}" stroke="rgba(207,166,81,0.18)" stroke-dasharray="6 6"/>
        <text x="${minX + 18}" y="${b.minY + 28}" class="tree-era-title" data-label="${esc(b.label)}"></text>
      `;
    });
    worldHTML += `</g><g class="tree-edges" id="tree-edges">`;
    graph.edges.forEach((e) => {
      const a = graph.nodes.get(e.from);
      const b = graph.nodes.get(e.to);
      if (!a || !b) return;
      worldHTML += `<path class="tree-edge" data-from="${esc(e.from)}" data-to="${esc(e.to)}" data-edge="${esc(e.from + "->" + e.to)}" stroke="${e.color}" d="${routeEdgePath(a.x, a.y, b.x, b.y)}"/>`;
    });
    worldHTML += `</g><g class="tree-nodes" id="tree-nodes">`;

    graph.nodeList.forEach((n) => {
      if (n.isWaypoint) {
        worldHTML += `
          <g class="tree-node tree-node--wp" data-node="${esc(n.id)}" style="transform:translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px)" tabindex="0" role="button" aria-label="${esc(n.name)} (${n.year})">
            <rect x="-30" y="-30" width="60" height="60" fill="transparent"/>
            <polygon points="0,-16 16,0 0,16 -16,0" fill="#2b1e15" stroke="#e5c372" stroke-width="2"/>
            <text y="-22" text-anchor="middle" class="tree-wp-name" data-label="${esc(n.name)}"></text>
            <text y="30" text-anchor="middle" class="tree-wp-year" data-label="${esc(n.year)}"></text>
          </g>
        `;
      } else {
        const playable = n.status === "ready" || n.status === "substitute";
        const fcol = FAMILY_COLOR[n.family] || "#cfa651";
        const shortName = n.name.length > 16 ? n.name.slice(0, 15) + "…" : n.name;
        const capW = Math.max(66, shortName.length * 6.2 + 12);
        worldHTML += `
          <g class="tree-node ${playable ? "is-playable" : "is-unplayable"}" data-node="${esc(n.id)}" style="transform:translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px)" tabindex="0" role="button" aria-label="${esc(n.name)}">
            <rect x="-30" y="-30" width="60" height="60" rx="10" class="tree-tile-bg" ${playable ? 'filter="url(#cv-glow)"' : ""}/>
            <rect x="-30" y="-30" width="60" height="3.5" rx="2" fill="${fcol}"/>
            <g class="tree-node-thumb">${nodeThumb(n.variant, -24, -22, 48, 48, "cv-thumb-clip")}</g>
            <g class="tree-node-caption" transform="translate(0,39)">
              <rect x="${(-capW / 2).toFixed(1)}" y="-10" width="${capW.toFixed(1)}" height="18" rx="6" class="tree-caption-bg"/>
              <text y="2.5" text-anchor="middle" class="tree-caption-txt" data-label="${esc(shortName)}"></text>
            </g>
          </g>
        `;
      }
    });
    worldHTML += `</g>`;
    viewport.innerHTML = worldHTML;

    const stageRect = stage.getBoundingClientRect ? stage.getBoundingClientRect() : { width: 390, height: 540 };
    const stageW = Math.max(320, stageRect.width || 390);
    const stageH = Math.max(420, stageRect.height || 540);
    svg.setAttribute("viewBox", `0 0 ${stageW} ${stageH}`);

    const modernNode = graph.nodes.get(graph.modernWpId) || graph.nodeList[0];
    const cam = { scale: 0.70, tx: 0, ty: 0 };
    cam.tx = stageW / 2 - modernNode.x * cam.scale;
    cam.ty = stageH * 0.18 - modernNode.y * cam.scale;

    let lastZoomedOut = null;
    function syncTreeLabels(force) {
      const zoomedOut = cam.scale < 0.78;
      if (!force && zoomedOut === lastZoomedOut) return;
      lastZoomedOut = zoomedOut;
      svg.classList.toggle("is-zoomed-out", zoomedOut);
      viewport.querySelectorAll(".tree-era-title, .tree-wp-name, .tree-wp-year").forEach((el) => {
        el.textContent = zoomedOut ? "" : (el.getAttribute("data-label") || "");
      });
      viewport.querySelectorAll(".tree-node").forEach((g) => {
        const txt = g.querySelector(".tree-caption-txt");
        if (!txt) return;
        const show = !zoomedOut || g.classList.contains("is-selected") || g.classList.contains("is-ancestor");
        txt.textContent = show ? (txt.getAttribute("data-label") || "") : "";
      });
    }
    function applyCamera() {
      viewport.setAttribute("transform", `translate(${cam.tx.toFixed(1)},${cam.ty.toFixed(1)}) scale(${cam.scale.toFixed(3)})`);
      syncTreeLabels(false);
    }

    function fitBounds(bMinX, bMaxX, bMinY, bMaxY) {
      const w = Math.max(180, bMaxX - bMinX);
      const h = Math.max(180, bMaxY - bMinY);
      const s = Math.min(1.15, Math.max(0.16, Math.min((stageW - 36) / w, (stageH - 36) / h)));
      cam.scale = s;
      cam.tx = stageW / 2 - ((bMinX + bMaxX) / 2) * s;
      cam.ty = stageH / 2 - ((bMinY + bMaxY) / 2) * s;
      applyCamera();
    }

    function fitAll() {
      const vis = graph.nodeList.filter((n) => !n.filteredOut);
      if (!vis.length) {
        fitBounds(graph.bounds.minX, graph.bounds.maxX, graph.bounds.minY, graph.bounds.maxY);
        return;
      }
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      vis.forEach((n) => {
        if (n.x < x0) x0 = n.x;
        if (n.x > x1) x1 = n.x;
        if (n.y < y0) y0 = n.y;
        if (n.y > y1) y1 = n.y;
      });
      fitBounds(x0 - 70, x1 + 70, y0 - 70, y1 + 85);
    }

    function centerOnNode(n, targetScale) {
      if (!n) return;
      cam.scale = targetScale || Math.max(cam.scale, 0.9);
      cam.tx = stageW / 2 - n.x * cam.scale;
      cam.ty = stageH * 0.46 - n.y * cam.scale;
      applyCamera();
    }

    function isAnyFilterActive() {
      return filterState.board !== "all" || filterState.family !== "all" || filterState.players !== "all" || filterState.era !== "all" || filterState.playableOnly;
    }

    function matchesFilters(n) {
      if (n.isWaypoint) return !isAnyFilterActive();
      const v = n.variant;
      if (filterState.playableOnly && n.status !== "ready" && n.status !== "substitute") return false;
      if (filterState.board !== "all" && n.boardCat !== filterState.board) return false;
      if (filterState.family !== "all" && n.family !== filterState.family) return false;
      if (filterState.era !== "all" && n.era !== filterState.era) return false;
      if (filterState.players === "2p" && v.equipment.players.min > 2) return false;
      if (filterState.players === "3p" && v.equipment.players.max < 3) return false;
      return true;
    }

    function applyFilterLayout() {
      const active = isAnyFilterActive();
      if (filterToggle) {
        filterToggle.classList.toggle("has-filters", active);
        filterToggle.textContent = active ? "Filters •" : "Filters";
      }
      const bandsEl = viewport.querySelector("#tree-bands");
      if (bandsEl) bandsEl.style.opacity = active ? "0.18" : "1";

      const visibleNodes = [];
      graph.nodeList.forEach((n) => {
        n.filteredOut = !matchesFilters(n);
        if (!n.filteredOut) visibleNodes.push(n);
      });

      if (!active) {
        graph.nodeList.forEach((n) => { n.x = n.origX; n.y = n.origY; });
      } else {
        // Tidy era-grouped re-layout for remaining nodes so they glide cleanly into view!
        const eraOrder = ["ancient", "medieval", "early-modern", "c20", "internet"];
        const byEra = new Map(eraOrder.map((e) => [e, []]));
        visibleNodes.forEach((n) => {
          const list = byEra.get(n.era) || byEra.get("c20");
          list.push(n);
        });
        let curY = 120;
        const COLS = Math.min(5, Math.max(2, Math.ceil(Math.sqrt(visibleNodes.length))));
        const STEP_X = 104, STEP_Y = 106;
        eraOrder.forEach((eraId) => {
          const group = byEra.get(eraId);
          if (!group || !group.length) return;
          group.sort((a, b) => (a.year || 2000) - (b.year || 2000) || a.name.localeCompare(b.name));
          group.forEach((n, i) => {
            const col = i % COLS;
            const row = Math.floor(i / COLS);
            const rowCount = Math.min(COLS, group.length - row * COLS);
            n.x = 1200 + (col - (rowCount - 1) / 2) * STEP_X;
            n.y = curY + row * STEP_Y;
          });
          curY += Math.ceil(group.length / COLS) * STEP_Y + 46;
        });
      }

      // Animate node positions & filtered-out shrink/fade
      viewport.querySelectorAll(".tree-node").forEach((el) => {
        const id = el.getAttribute("data-node");
        const n = graph.nodes.get(id);
        if (!n) return;
        el.classList.toggle("is-filtered-out", !!n.filteredOut);
        el.style.transform = n.filteredOut
          ? `translate(${n.origX.toFixed(1)}px,${n.origY.toFixed(1)}px) scale(0.2)`
          : `translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px) scale(1)`;
      });

      // Redraw edges for visible pairs
      viewport.querySelectorAll(".tree-edge").forEach((el) => {
        const a = graph.nodes.get(el.getAttribute("data-from"));
        const b = graph.nodes.get(el.getAttribute("data-to"));
        const show = a && b && !a.filteredOut && !b.filteredOut;
        el.classList.toggle("is-hidden-edge", !show);
        if (show) el.setAttribute("d", routeEdgePath(a.x, a.y, b.x, b.y));
      });

      if (active) fitAll();
      else centerOnNode(modernNode, 0.56);
    }

    function openFilterSheet() {
      const prev = document.getElementById("cv-active-sheet");
      if (prev) prev.remove();
      const families = ["all", "regional", "shuffle", "drop", "large-board", "small-board", "fairy-piece", "capture-goal", "multi-move", "asymmetric"];
      const backdrop = document.createElement("div");
      backdrop.id = "cv-active-sheet";
      backdrop.className = "cv-sheet-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.setAttribute("aria-label", "Tree filters");
      backdrop.innerHTML = `
        <div class="cv-sheet">
          <div class="cv-sheet-handle" aria-hidden="true"></div>
          <div class="cv-sheet-head">
            <h2>Filter tree</h2>
            <button type="button" class="tree-sheet-close" id="tf-close" aria-label="Close">&times;</button>
          </div>
          <span class="filter-label" style="margin-top:0;">Board</span>
          <div class="chip-row" style="margin:4px 0 10px;">
            ${[["all","All"],["8x8","8×8"],["small","Small"],["large","Large"],["odd","Odd"]].map(([k,l]) => `<button type="button" class="chip ${filterState.board===k?"is-active":""}" data-tf-board="${k}" aria-pressed="${filterState.board===k}">${l}</button>`).join("")}
          </div>
          <span class="filter-label">Table &amp; Players</span>
          <div class="chip-row" style="margin:4px 0 10px;">
            <button type="button" class="chip ${filterState.playableOnly?"is-active":""}" id="tf-playable" aria-pressed="${filterState.playableOnly}">Playable (${playableCount})</button>
            ${[["all","Any P"],["2p","2P"],["3p","3–4P"]].map(([k,l]) => `<button type="button" class="chip ${filterState.players===k?"is-active":""}" data-tf-players="${k}" aria-pressed="${filterState.players===k}">${l}</button>`).join("")}
          </div>
          <span class="filter-label">Era</span>
          <div class="chip-row" style="margin:4px 0 10px;">
            ${[["all","All"],["ancient","Ancient"],["medieval","Medieval"],["early-modern","1500–1899"],["c20","20th C"],["internet","Internet"]].map(([k,l]) => `<button type="button" class="chip ${filterState.era===k?"is-active":""}" data-tf-era="${k}" aria-pressed="${filterState.era===k}">${l}</button>`).join("")}
          </div>
          <span class="filter-label">Family</span>
          <div class="chip-row" style="margin:4px 0 12px;">
            ${families.map((f) => `<button type="button" class="chip ${filterState.family===f?"is-active":""}" data-tf-fam="${f}" aria-pressed="${filterState.family===f}">${f === "all" ? "All" : esc(f.replace(/-/g, " "))}</button>`).join("")}
          </div>
          <button type="button" class="btn btn-secondary btn-block" id="tf-clear">Clear filters</button>
        </div>
      `;
      function close() { backdrop.remove(); }
      backdrop.addEventListener("click", (ev) => { if (ev.target === backdrop) close(); });
      backdrop.querySelector("#tf-close").addEventListener("click", close);
      function bind(attr, key) {
        backdrop.querySelectorAll(`[${attr}]`).forEach((btn) => {
          btn.addEventListener("click", () => {
            filterState[key] = btn.getAttribute(attr);
            backdrop.querySelectorAll(`[${attr}]`).forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
            applyFilterLayout();
          });
        });
      }
      bind("data-tf-board", "board");
      bind("data-tf-players", "players");
      bind("data-tf-era", "era");
      bind("data-tf-fam", "family");
      const plBtn = backdrop.querySelector("#tf-playable");
      plBtn.addEventListener("click", () => {
        filterState.playableOnly = !filterState.playableOnly;
        plBtn.classList.toggle("is-active", filterState.playableOnly);
        plBtn.setAttribute("aria-pressed", String(filterState.playableOnly));
        applyFilterLayout();
      });
      backdrop.querySelector("#tf-clear").addEventListener("click", () => {
        filterState.board = "all"; filterState.family = "all"; filterState.players = "all"; filterState.era = "all"; filterState.playableOnly = false;
        applyFilterLayout();
        close();
      });
      document.body.appendChild(backdrop);
    }

    function computeAncestry(nodeId) {
      const visitedNodes = new Set([nodeId]);
      const visitedEdges = new Set();
      const q = [nodeId];
      while (q.length) {
        const cur = q.shift();
        const n = graph.nodes.get(cur);
        if (!n) continue;
        n.parents.forEach((pid) => {
          if (graph.nodes.has(pid)) {
            visitedEdges.add(pid + "->" + cur);
            if (!visitedNodes.has(pid)) { visitedNodes.add(pid); q.push(pid); }
          }
        });
      }
      return { id: nodeId, visitedNodes, visitedEdges };
    }

    function updateVisualState() {
      svg.classList.toggle("has-ancestry", !!activeAncestry);
      viewport.querySelectorAll(".tree-node").forEach((el) => {
        const id = el.getAttribute("data-node");
        el.classList.toggle("is-ancestor", !!(activeAncestry && activeAncestry.visitedNodes.has(id)));
        el.classList.toggle("is-selected", !!(activeAncestry && activeAncestry.id === id));
      });
      viewport.querySelectorAll(".tree-edge").forEach((el) => {
        const key = el.getAttribute("data-edge");
        el.classList.toggle("is-ancestor", !!(activeAncestry && activeAncestry.visitedEdges.has(key)));
      });
    }

    function openSheet(nodeId) {
      const n = graph.nodes.get(nodeId);
      if (!n) return;
      activeAncestry = computeAncestry(nodeId);
      updateVisualState();

      if (n.isWaypoint) {
        sheet.innerHTML = `
          <div class="tree-sheet-head">
            <div class="tree-sheet-title-col"><h2>${esc(n.name)} <span class="tree-sheet-yr">(${esc(n.year)})</span></h2></div>
            <button type="button" class="tree-sheet-close" id="tree-sheet-close" aria-label="Close">&times;</button>
          </div>
          <p class="tree-sheet-note">${esc(n.note)}</p>
        `;
      } else {
        const v = n.variant;
        const dotClass = n.status === "ready" ? "ready-dot--ready" : n.status === "substitute" ? "ready-dot--substitute" : "ready-dot--missing";
        sheet.innerHTML = `
          <div class="tree-sheet-head" style="align-items:center;">
            <svg viewBox="0 0 92 92" width="84" height="84" class="tree-sheet-thumb" aria-hidden="true"><defs><clipPath id="cv-sheet-thumb-clip"><rect x="2" y="2" width="88" height="88" rx="8"/></clipPath></defs>${nodeThumb(v, 2, 2, 88, 88, "cv-sheet-thumb-clip")}</svg>
            <div class="tree-sheet-title-col">
              <div class="vcard-calm-head"><span class="ready-dot ${dotClass}" aria-hidden="true"></span><h2 style="margin:0;">${esc(v.name)}</h2></div>
              <p class="tree-sheet-note" style="margin:4px 0 0;">${v.year ? v.year + " · " : ""}${esc(n.note || v.tagline)}</p>
            </div>
            ${miniFingerprintSVG(v, 50)}
            <button type="button" class="tree-sheet-close" id="tree-sheet-close" aria-label="Close">&times;</button>
          </div>
          <div class="tree-sheet-actions">
            <a href="#/v/${esc(v.id)}" class="btn btn-primary">Open</a>
            <a href="#/play/${esc(v.id)}" class="btn btn-secondary">Play</a>
          </div>
        `;
      }
      sheet.hidden = false;
      const closeBtn = sheet.querySelector("#tree-sheet-close");
      if (closeBtn) closeBtn.addEventListener("click", () => { sheet.hidden = true; activeAncestry = null; updateVisualState(); });
    }

    // Pan & pinch zoom
    const pointers = new Map();
    let dragStart = null, pinchStartDist = 0, pinchStartScale = 1, moved = false;

    stage.addEventListener("pointerdown", (ev) => {
      if (ev.target.closest("button")) return;
      if (stage.setPointerCapture) stage.setPointerCapture(ev.pointerId);
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      moved = false;
      if (pointers.size === 1) dragStart = { x: ev.clientX, y: ev.clientY, tx: cam.tx, ty: cam.ty };
      else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        pinchStartScale = cam.scale;
      }
    });

    stage.addEventListener("pointermove", (ev) => {
      if (!pointers.has(ev.pointerId)) return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 1 && dragStart) {
        const dx = ev.clientX - dragStart.x, dy = ev.clientY - dragStart.y;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
        cam.tx = dragStart.tx + dx; cam.ty = dragStart.ty + dy;
        applyCamera();
      } else if (pointers.size === 2 && pinchStartDist > 0) {
        moved = true;
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const nextScale = Math.min(2.2, Math.max(0.14, pinchStartScale * (dist / pinchStartDist)));
        const rect = stage.getBoundingClientRect();
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
        const wx = (midX - cam.tx) / cam.scale, wy = (midY - cam.ty) / cam.scale;
        cam.scale = nextScale;
        cam.tx = midX - wx * cam.scale; cam.ty = midY - wy * cam.scale;
        applyCamera();
      }
    });

    function endPointer(ev) {
      pointers.delete(ev.pointerId);
      if (pointers.size < 2) pinchStartDist = 0;
      if (pointers.size === 0) dragStart = null;
    }
    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);

    stage.addEventListener("wheel", (ev) => {
      ev.preventDefault();
      const factor = ev.deltaY < 0 ? 1.14 : 0.88;
      const rect = stage.getBoundingClientRect();
      const mx = ev.clientX - rect.left, my = ev.clientY - rect.top;
      const wx = (mx - cam.tx) / cam.scale, wy = (my - cam.ty) / cam.scale;
      cam.scale = Math.min(2.2, Math.max(0.14, cam.scale * factor));
      cam.tx = mx - wx * cam.scale; cam.ty = my - wy * cam.scale;
      applyCamera();
    }, { passive: false });

    viewport.addEventListener("click", (ev) => {
      if (moved) return;
      const nodeEl = ev.target.closest("[data-node]");
      if (!nodeEl) return;
      const id = nodeEl.getAttribute("data-node");
      const n = graph.nodes.get(id);
      if (n && !n.filteredOut) { centerOnNode(n, Math.max(cam.scale, 0.9)); openSheet(id); }
    });

    function zoomBy(factor) {
      const mx = stageW / 2, my = stageH / 2;
      const wx = (mx - cam.tx) / cam.scale, wy = (my - cam.ty) / cam.scale;
      cam.scale = Math.min(2.2, Math.max(0.14, cam.scale * factor));
      cam.tx = mx - wx * cam.scale; cam.ty = my - wy * cam.scale;
      applyCamera();
    }
    root.querySelector("#tree-zoom-in").addEventListener("click", () => zoomBy(1.28));
    root.querySelector("#tree-zoom-out").addEventListener("click", () => zoomBy(0.78));
    root.querySelector("#tree-fit").addEventListener("click", fitAll);
    svg.addEventListener("dblclick", (e) => {
      if (!e.target.closest(".tree-node")) fitAll();
    });
    filterToggle.addEventListener("click", openFilterSheet);
    searchToggle.addEventListener("click", () => {
      const open = searchWrap.hidden;
      searchWrap.hidden = !open;
      searchToggle.setAttribute("aria-expanded", String(open));
      if (open && searchInput) searchInput.focus();
    });

    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) { searchHits.hidden = true; searchHits.innerHTML = ""; return; }
      const matches = graph.nodeList
        .filter((n) => !n.isWaypoint && !n.filteredOut && (n.name.toLowerCase().includes(q) || (n.variant.aka || []).some((a) => a.toLowerCase().includes(q))))
        .slice(0, 6);
      searchHits.hidden = false;
      searchHits.innerHTML = matches.length
        ? matches.map((n) => `<button type="button" class="tree-hit-btn" data-jump="${esc(n.id)}">${esc(n.name)}</button>`).join("")
        : `<span class="tree-hit-empty">No match</span>`;
      searchHits.querySelectorAll("[data-jump]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-jump");
          const n = graph.nodes.get(id);
          if (n) { centerOnNode(n, 1.05); openSheet(id); searchHits.hidden = true; }
        });
      });
    });

    applyCamera();
    if (options.focusId && graph.nodes.has(options.focusId)) {
      centerOnNode(graph.nodes.get(options.focusId), 1.05);
      openSheet(options.focusId);
    }
  }

  global.CVTree = { renderTreeView };
})(typeof window !== "undefined" ? window : globalThis);
