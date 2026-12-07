/* Evolution Tree — Zoomable, pannable family tree of chess from Chaturanga to today */
(function (global) {
  "use strict";

  const ERA_BANDS = [
    { id: "ancient", label: "Ancient Roots", sub: "550 – 1000 CE", minY: 0, maxY: 360, fill: "rgba(207,166,81,0.06)" },
    { id: "medieval", label: "Medieval Expansion", sub: "1001 – 1499", minY: 360, maxY: 760, fill: "rgba(78,168,116,0.05)" },
    { id: "early-modern", label: "Early Modern", sub: "1500 – 1899", minY: 760, maxY: 1180, fill: "rgba(207,166,81,0.04)" },
    { id: "c20", label: "20th Century Explosion", sub: "1900 – 1994", minY: 1180, maxY: 2050, fill: "rgba(78,168,116,0.04)" },
    { id: "internet", label: "Internet Era", sub: "1995 – Today", minY: 2050, maxY: 2760, fill: "rgba(207,166,81,0.06)" },
  ];

  const FAMILY_COL = {
    "regional": -2.4,
    "small-board": -1.6,
    "large-board": -0.8,
    "fairy-piece": 0.0,
    "shuffle": 0.8,
    "capture-goal": 1.6,
    "drop": 2.4,
    "multi-move": 3.2,
    "asymmetric": -3.1,
    "multi-player": 3.9,
    "board-topology": -2.0,
    "board-rule": 1.2,
    "hidden-information": 2.0,
    "blocker": 2.8,
    "luck-and-dice": 3.5,
  };

  const FAMILY_COLOR = {
    "regional": "#cfa651",
    "small-board": "#78c2ad",
    "large-board": "#d98a4e",
    "fairy-piece": "#c689d9",
    "shuffle": "#6cb2eb",
    "capture-goal": "#e07a70",
    "drop": "#68c78a",
    "multi-move": "#e8c55a",
    "asymmetric": "#d9899b",
    "multi-player": "#6fd1c4",
    "board-topology": "#99a8eb",
    "board-rule": "#b5c96b",
    "hidden-information": "#a398d9",
    "blocker": "#f0b84c",
    "luck-and-dice": "#f29d63",
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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

  function miniBoardDots(v, x, y, w, h) {
    const b0 = v.equipment && v.equipment.boards && v.equipment.boards[0];
    if (!b0) {
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#182a20" stroke="#cfa651" stroke-width="0.9"/>
              <text x="${x + w / 2}" y="${y + h / 2 + 3}" text-anchor="middle" font-size="9" fill="#e5c372" font-weight="700">?</text>`;
    }
    if (b0.shape === "hex") {
      const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.46;
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
      }
      return `<polygon points="${pts.join(" ")}" fill="#223b2c" stroke="#cfa651" stroke-width="1"/>`;
    }
    if (b0.shape === "circular") {
      const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.44;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#223b2c" stroke="#cfa651" stroke-width="1"/>
              <circle cx="${cx}" cy="${cy}" r="${(r * 0.45).toFixed(1)}" fill="#0e1410" stroke="#cfa651" stroke-width="0.7"/>`;
    }
    if (b0.shape === "cross") {
      return `<path d="M${x + w * 0.3} ${y} h${w * 0.4} v${h * 0.3} h${w * 0.3} v${h * 0.4} h${-w * 0.3} v${h * 0.3} h${-w * 0.4} v${-h * 0.3} h${-w * 0.3} v${-h * 0.4} h${w * 0.3} z" fill="#223b2c" stroke="#cfa651" stroke-width="1"/>`;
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
    let out = `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="#243a2c" stroke="rgba(207,166,81,0.55)" stroke-width="0.8"/>`;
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
      const fill = isFairy ? "#e5c372" : (item.c === "w" ? "#f3ede0" : "#121512");
      const r = Math.max(1.0, Math.min(cw, ch) * 0.38);
      out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}"/>`;
    }
    return out;
  }

  function buildGraph(variants, resultsById) {
    const waypoints = new Map();
    const wpIdFor = (name, year) => "wp:" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    // Always include Modern Chess waypoint as the primary hub for variants without explicit lineage yet
    const modernWpId = wpIdFor("Modern Chess (Mad Queen)", 1475);
    waypoints.set(modernWpId, {
      id: modernWpId,
      isWaypoint: true,
      name: "Modern Chess",
      year: 1475,
      parents: ["shatranj"],
      note: "Late 15th-century European revolution giving the Queen and Bishop their modern long-range powers — parent of most modern variants.",
    });

    const nodes = new Map();
    const edges = [];

    // First pass: collect waypoints from variant lineages
    variants.forEach((v) => {
      if (v.lineage && Array.isArray(v.lineage.parents)) {
        v.lineage.parents.forEach((p) => {
          if (p && typeof p === "object" && p.name) {
            const wid = wpIdFor(p.name, p.year);
            if (!waypoints.has(wid)) {
              waypoints.set(wid, {
                id: wid,
                isWaypoint: true,
                name: p.name,
                year: p.year || 1200,
                parents: p.year && p.year < 900 ? ["chaturanga"] : ["shatranj"],
                note: `Historical bridge (${p.year || "c. medieval"}).`,
              });
            }
          }
        });
      }
    });

    // Add waypoint nodes
    waypoints.forEach((wp) => {
      nodes.set(wp.id, {
        id: wp.id,
        isWaypoint: true,
        name: wp.name,
        year: wp.year,
        family: "regional",
        parents: wp.parents,
        note: wp.note,
        x: 0,
        y: yearToY(wp.year),
      });
    });

    // Add variant nodes
    variants.forEach((v) => {
      let parentIds = [];
      let lineageNote = "";
      if (v.lineage && Array.isArray(v.lineage.parents)) {
        lineageNote = v.lineage.note || "";
        v.lineage.parents.forEach((p) => {
          if (typeof p === "string") parentIds.push(p);
          else if (p && typeof p === "object" && p.name) parentIds.push(wpIdFor(p.name, p.year));
        });
      } else {
        // Honest fallback for variants whose detailed lineage arrives in upcoming rounds
        if (v.family === "regional") {
          parentIds = [v.year && v.year < 1100 ? "chaturanga" : "shatranj"];
          lineageNote = "Regional chess tradition descended from early Asian/Persian chess.";
        } else {
          parentIds = [modernWpId];
          lineageNote = "Inspired by modern chess.";
        }
      }
      const res = resultsById.get(v.id);
      nodes.set(v.id, {
        id: v.id,
        isWaypoint: false,
        variant: v,
        name: v.name,
        year: v.year,
        family: v.family || "capture-goal",
        status: res ? res.status : "missing",
        res,
        parents: parentIds,
        note: lineageNote,
        x: 0,
        y: yearToY(v.year),
      });
    });

    // Deterministic clean layout: group by family columns + resolve collisions on (x, y)
    const WORLD_W = 2400;
    const CENTER_X = WORLD_W / 2;
    const COL_STEP = 250;

    // Anchor key roots cleanly
    const fixedX = {
      "chaturanga": CENTER_X,
      "shatranj": CENTER_X + 260,
      "xiangqi": CENTER_X - 540,
      "janggi": CENTER_X - 660,
      "shogi": CENTER_X - 300,
      "makruk": CENTER_X - 100,
      "sittuyin": CENTER_X - 420,
      [modernWpId]: CENTER_X + 160,
    };

    const nodeList = Array.from(nodes.values());
    nodeList.sort((a, b) => (a.y - b.y) || a.name.localeCompare(b.name));

    // Initial x placement
    nodeList.forEach((n, idx) => {
      if (fixedX[n.id] != null) {
        n.x = fixedX[n.id];
      } else if (n.isWaypoint) {
        n.x = CENTER_X + (n.name.toLowerCase().includes("shogi") || n.name.toLowerCase().includes("xiangqi") ? -380 : 180);
      } else {
        const col = FAMILY_COL[n.family] != null ? FAMILY_COL[n.family] : 0;
        // Spread slightly by deterministic hash so same-year same-family nodes don't stack identically
        const jitter = ((idx % 5) - 2) * 34;
        n.x = CENTER_X + col * COL_STEP + jitter;
      }
    });

    // Simple collision relaxation so no two cards overlap
    const MIN_DX = 152;
    const MIN_DY = 72;
    for (let iter = 0; iter < 10; iter++) {
      for (let i = 0; i < nodeList.length; i++) {
        for (let j = i + 1; j < nodeList.length; j++) {
          const a = nodeList[i], b = nodeList[j];
          const dy = b.y - a.y;
          if (Math.abs(dy) < MIN_DY) {
            const dx = b.x - a.x;
            if (Math.abs(dx) < MIN_DX) {
              const pushX = (MIN_DX - Math.abs(dx)) * 0.52;
              const dir = dx >= 0 ? 1 : -1;
              if (fixedX[a.id] == null) a.x -= dir * pushX * 0.5;
              if (fixedX[b.id] == null) b.x += dir * pushX * 0.5;
              // Slight vertical stagger if still tight
              if (Math.abs(b.x - a.x) < MIN_DX * 0.7 && fixedX[b.id] == null) {
                b.y += 16;
              }
            }
          }
        }
      }
    }

    // Compute bounds
    let minX = Infinity, maxX = -Infinity, minY = 0, maxY = 2760;
    nodeList.forEach((n) => {
      if (n.x - 100 < minX) minX = n.x - 100;
      if (n.x + 100 > maxX) maxX = n.x + 100;
      if (n.y + 90 > maxY) maxY = n.y + 90;
    });

    // Build edges
    nodeList.forEach((n) => {
      n.parents.forEach((pid) => {
        if (nodes.has(pid)) {
          edges.push({ from: pid, to: n.id });
        }
      });
    });

    return { nodes, nodeList, edges, modernWpId, bounds: { minX, maxX, minY, maxY, width: maxX - minX, height: maxY - minY } };
  }

  function getAncestry(nodeId, nodes) {
    const visitedNodes = new Set([nodeId]);
    const visitedEdges = new Set();
    const queue = [nodeId];
    while (queue.length) {
      const cur = queue.shift();
      const n = nodes.get(cur);
      if (!n) continue;
      (n.parents || []).forEach((pid) => {
        if (nodes.has(pid)) {
          visitedEdges.add(pid + "->" + cur);
          if (!visitedNodes.has(pid)) {
            visitedNodes.add(pid);
            queue.push(pid);
          }
        }
      });
    }
    return { visitedNodes, visitedEdges };
  }

  function renderTreeView(root, variants, results, opts) {
    const options = opts || {};
    const resultsById = new Map(results.map((r) => [r.id, r]));
    const graph = buildGraph(variants, resultsById);
    const playableCount = results.filter((r) => r.status === "ready" || r.status === "substitute").length;

    root.innerHTML = `
      <div class="tree-shell" data-cv="tree">
        <div class="tree-topbar">
          <div class="tree-head-row">
            <div>
              <span class="eyebrow">Lineage Map</span>
              <h1>Evolution of Chess</h1>
            </div>
            <button type="button" class="chip tree-glow-toggle" id="tree-odd-btn" aria-pressed="false">Odd / Large boards</button>
            <button type="button" class="chip tree-glow-toggle" id="tree-dim-toggle" aria-pressed="false">
              Playable glow (${playableCount})
            </button>
          </div>
          <div class="tree-controls">
            <input type="search" id="tree-search" class="search-box tree-search" placeholder="Find a variant to trace its roots…" autocomplete="off" aria-label="Search variants in the evolution tree">
            <div class="tree-zoom-group" role="group" aria-label="Tree zoom controls">
              <button type="button" class="tree-ctrl-btn" id="tree-zoom-in" aria-label="Zoom in">+</button>
              <button type="button" class="tree-ctrl-btn" id="tree-zoom-out" aria-label="Zoom out">&minus;</button>
              <button type="button" class="tree-ctrl-btn" id="tree-fit" aria-label="Fit entire tree">Fit</button>
              <button type="button" class="tree-ctrl-btn" id="tree-focus-modern" aria-label="Center on Modern Chess">1475</button>
            </div>
          </div>
          <div class="tree-era-jumps" role="group" aria-label="Jump to era">
            <button type="button" class="tree-era-btn" data-era-y="180">Ancient</button>
            <button type="button" class="tree-era-btn" data-era-y="560">Medieval</button>
            <button type="button" class="tree-era-btn" data-era-y="960">1500–1899</button>
            <button type="button" class="tree-era-btn" data-era-y="1560">20th C</button>
            <button type="button" class="tree-era-btn" data-era-y="2280">Internet</button>
          </div>
          <div class="tree-search-hits" id="tree-search-hits" hidden></div>
        </div>

        <div class="tree-stage" id="tree-stage" aria-label="Interactive zoomable chess evolution tree">
          <svg id="tree-svg" class="tree-svg" viewBox="0 0 390 540" preserveAspectRatio="xMidYMid meet">
            <defs>
              <filter id="cv-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur"/>
                <feMerge>
                  <feMergeNode in="blur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            <g id="tree-viewport"></g>
          </svg>
          <div class="tree-hint-pill" id="tree-hint">Drag to pan · Pinch or +/- to zoom · Tap any node</div>
        </div>

        <div class="tree-sheet" id="tree-sheet" hidden role="region" aria-live="polite" aria-label="Selected variant details"></div>
      </div>
    `;

    const svg = root.querySelector("#tree-svg");
    const viewport = root.querySelector("#tree-viewport");
    const stage = root.querySelector("#tree-stage");
    const sheet = root.querySelector("#tree-sheet");
    const oddBtn = root.querySelector("#tree-odd-btn");
    if (oddBtn) {
      oddBtn.addEventListener("click", () => {
        const on = oddBtn.getAttribute("aria-pressed") !== "true";
        oddBtn.setAttribute("aria-pressed", on ? "true" : "false");
        oddBtn.classList.toggle("is-active", on);
        svg.querySelectorAll(".tree-node[data-odd]").forEach((el) => {
          el.classList.toggle("is-dimmed", on && el.getAttribute("data-odd") !== "1");
        });
      });
    }
    const dimBtn = root.querySelector("#tree-dim-toggle");
    const searchInput = root.querySelector("#tree-search");
    const searchHits = root.querySelector("#tree-search-hits");

    let dimUnplayable = false;
    let activeAncestry = null; // { id, visitedNodes, visitedEdges }

    // Build SVG world content once (zero layout thrash during pan/zoom!)
    const { minX, maxX, maxY } = graph.bounds;
    const bandW = maxX - minX + 400;
    const bandX = minX - 200;

    let worldHTML = `<g class="tree-bands">`;
    ERA_BANDS.forEach((b) => {
      const h = (b.id === "internet" ? Math.max(b.maxY, maxY) : b.maxY) - b.minY;
      worldHTML += `
        <rect x="${bandX}" y="${b.minY}" width="${bandW}" height="${h}" fill="${b.fill}"/>
        <line x1="${bandX}" y1="${b.minY}" x2="${bandX + bandW}" y2="${b.minY}" stroke="rgba(207,166,81,0.2)" stroke-dasharray="6 6"/>
        <text x="${minX + 18}" y="${b.minY + 30}" class="tree-era-title">${esc(b.label)}</text>
        <text x="${minX + 18}" y="${b.minY + 48}" class="tree-era-sub">${esc(b.sub)}</text>
      `;
    });
    worldHTML += `</g><g class="tree-edges">`;

    graph.edges.forEach((e) => {
      const a = graph.nodes.get(e.from);
      const b = graph.nodes.get(e.to);
      if (!a || !b) return;
      const midY = (a.y + b.y) / 2;
      const d = `M${a.x.toFixed(1)},${a.y.toFixed(1)} C${a.x.toFixed(1)},${midY.toFixed(1)} ${b.x.toFixed(1)},${midY.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
      worldHTML += `<path class="tree-edge" data-edge="${esc(e.from + "->" + e.to)}" d="${d}"/>`;
    });
    worldHTML += `</g><g class="tree-nodes">`;

    graph.nodeList.forEach((n) => {
      if (n.isWaypoint) {
        worldHTML += `
          <g class="tree-node tree-node--wp" data-node="${esc(n.id)}" transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})" tabindex="0" role="button" aria-label="${esc(n.name)} (${n.year})">
            <rect x="-26" y="-26" width="52" height="52" fill="transparent"/><polygon points="0,-16 16,0 0,16 -16,0" fill="#2b1e15" stroke="#e5c372" stroke-width="2"/>
            <text y="-22" text-anchor="middle" class="tree-wp-name">${esc(n.name)}</text>
            <text y="30" text-anchor="middle" class="tree-wp-year">${esc(n.year)}</text>
          </g>
        `;
      } else {
        const playable = n.status === "ready" || n.status === "substitute";
        const fcol = FAMILY_COLOR[n.family] || "#cfa651";
        const shortName = n.name.length > 18 ? n.name.slice(0, 17) + "…" : n.name;
        const yrLabel = n.year != null ? String(n.year) : "modern";
        worldHTML += `
          <g class="tree-node ${playable ? "is-playable" : "is-unplayable"}" data-node="${esc(n.id)}" data-playable="${playable ? "1" : "0"}" data-odd="${(n.v && n.v.equipment && n.v.equipment.boards && n.v.equipment.boards[0] && (n.v.equipment.boards[0].shape !== "square" || n.v.equipment.boards[0].files !== 8 || n.v.equipment.boards[0].ranks !== 8)) ? "1" : "0"}" transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})" tabindex="0" role="button" aria-label="${esc(n.name)} (${yrLabel})">
            <rect x="-66" y="-28" width="132" height="56" rx="10" class="tree-card-bg" ${playable ? 'filter="url(#cv-glow)"' : ""}/>
            <rect x="-66" y="-28" width="4" height="56" rx="2" fill="${fcol}"/>
            <g class="tree-node-thumb">${miniBoardDots(n.variant, -56, -18, 36, 36)}</g>
            <text x="-13" y="-4" class="tree-node-name">${esc(shortName)}</text>
            <text x="-13" y="13" class="tree-node-year">${esc(yrLabel)}${n.status === "ready" ? " · Ready" : n.status === "substitute" ? " · Stand-in" : ""}</text>
          </g>
        `;
      }
    });
    worldHTML += `</g>`;
    viewport.innerHTML = worldHTML;

    // Camera state: open centered on Modern Chess (1475) / early-modern-to-20th hub!
    const stageW = Math.max(320, stage.clientWidth || 390);
    const stageH = Math.max(440, stage.clientHeight || 520);
    svg.setAttribute("viewBox", `0 0 ${stageW} ${stageH}`);

    const modernNode = graph.nodes.get(graph.modernWpId) || graph.nodeList[0];
    let cam = {
      scale: 0.88,
      tx: stageW / 2 - modernNode.x * 0.72,
      ty: stageH * 0.38 - modernNode.y * 0.72,
    };

    function applyCamera() {
      viewport.setAttribute("transform", `translate(${cam.tx.toFixed(2)},${cam.ty.toFixed(2)}) scale(${cam.scale.toFixed(3)})`);
      svg.classList.toggle("is-zoomed-out", cam.scale < 0.36);
    }

    function centerOnNode(node, targetScale) {
      const s = targetScale || Math.max(cam.scale, 0.95);
      cam.scale = Math.min(2.2, Math.max(0.18, s));
      cam.tx = stageW / 2 - node.x * cam.scale;
      cam.ty = stageH * 0.42 - node.y * cam.scale;
      applyCamera();
    }

    function fitAll() {
      const pad = 60;
      const sx = (stageW - pad) / Math.max(1, graph.bounds.width);
      const sy = (stageH - pad) / Math.max(1, graph.bounds.height);
      cam.scale = Math.max(0.14, Math.min(sx, sy));
      const cx = (graph.bounds.minX + graph.bounds.maxX) / 2;
      const cy = (graph.bounds.minY + graph.bounds.maxY) / 2;
      cam.tx = stageW / 2 - cx * cam.scale;
      cam.ty = stageH / 2 - cy * cam.scale;
      applyCamera();
    }

    function updateVisualState() {
      svg.classList.toggle("is-dim-unplayable", dimUnplayable);
      svg.classList.toggle("has-ancestry", !!activeAncestry);
      viewport.querySelectorAll(".tree-node").forEach((el) => {
        const id = el.getAttribute("data-node");
        const inAnc = activeAncestry && activeAncestry.visitedNodes.has(id);
        el.classList.toggle("is-ancestor", !!inAnc);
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
      activeAncestry = Object.assign({ id: nodeId }, getAncestry(nodeId, graph.nodes));
      updateVisualState();

      if (n.isWaypoint) {
        sheet.innerHTML = `
          <div class="tree-sheet-head">
            <div>
              <span class="eyebrow">Historical Waypoint · ${esc(n.year)}</span>
              <h2>${esc(n.name)}</h2>
            </div>
            <button type="button" class="tree-sheet-close" id="tree-sheet-close" aria-label="Close details">&times;</button>
          </div>
          <p class="tree-sheet-note">${esc(n.note)}</p>
        `;
      } else {
        const v = n.variant;
        const badgeClass = n.status === "ready" ? "tier-badge--ready" : n.status === "substitute" ? "tier-badge--substitute" : "tier-badge--missing";
        const badgeText = n.status === "ready" ? "Ready on your table" : n.status === "substitute" ? "Playable with stand-ins" : "Needs extra gear";
        const needsLine = n.res && n.res.needs && n.res.needs.length ? `<div class="vcard-needs">${esc(n.res.needs.join(" · "))}</div>` : "";
        sheet.innerHTML = `
          <div class="tree-sheet-head">
            <div class="tree-sheet-thumb">
              <svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true">${miniBoardDots(v, 2, 2, 44, 44)}</svg>
            </div>
            <div class="tree-sheet-title-col">
              <span class="tier-badge ${badgeClass}">${badgeText}</span>
              <h2>${esc(v.name)} ${v.year ? `<span class="tree-sheet-yr">(${esc(v.year)})</span>` : ""}</h2>
            </div>
            <button type="button" class="tree-sheet-close" id="tree-sheet-close" aria-label="Close details">&times;</button>
          </div>
          <p class="tree-sheet-tag">${esc(v.tagline)}</p>
          <p class="tree-sheet-note"><strong>Lineage:</strong> ${esc(n.note)}</p>
          ${needsLine}
          <div class="tree-sheet-actions">
            <a href="#/v/${esc(v.id)}" class="btn btn-primary btn-block">Setup &amp; full rules &rarr;</a>
          </div>
        `;
      }
      sheet.hidden = false;
      const closeBtn = sheet.querySelector("#tree-sheet-close");
      if (closeBtn) {
        closeBtn.addEventListener("click", () => {
          sheet.hidden = true;
          activeAncestry = null;
          updateVisualState();
        });
      }
    }

    // Pan & pinch-zoom pointer handling
    const pointers = new Map();
    let dragStart = null;
    let moved = false;
    let pinchStartDist = 0;
    let pinchStartScale = 1;

    stage.addEventListener("pointerdown", (ev) => {
      if (ev.target.closest(".tree-sheet")) return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 1) {
        dragStart = { x: ev.clientX, y: ev.clientY, tx: cam.tx, ty: cam.ty };
        moved = false;
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        pinchStartScale = cam.scale;
      }
    });

    stage.addEventListener("pointermove", (ev) => {
      if (!pointers.has(ev.pointerId)) return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 1 && dragStart) {
        const dx = ev.clientX - dragStart.x;
        const dy = ev.clientY - dragStart.y;
        if (Math.hypot(dx, dy) > 6) moved = true;
        cam.tx = dragStart.tx + dx;
        cam.ty = dragStart.ty + dy;
        applyCamera();
      } else if (pointers.size === 2) {
        moved = true;
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const nextScale = Math.min(2.2, Math.max(0.14, pinchStartScale * (dist / pinchStartDist)));
        const rect = stage.getBoundingClientRect();
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
        const wx = (midX - cam.tx) / cam.scale;
        const wy = (midY - cam.ty) / cam.scale;
        cam.scale = nextScale;
        cam.tx = midX - wx * cam.scale;
        cam.ty = midY - wy * cam.scale;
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
      const mx = ev.clientX - rect.left;
      const my = ev.clientY - rect.top;
      const wx = (mx - cam.tx) / cam.scale;
      const wy = (my - cam.ty) / cam.scale;
      cam.scale = Math.min(2.2, Math.max(0.14, cam.scale * factor));
      cam.tx = mx - wx * cam.scale;
      cam.ty = my - wy * cam.scale;
      applyCamera();
    }, { passive: false });

    // Node click / tap
    viewport.addEventListener("click", (ev) => {
      if (moved) return;
      const nodeEl = ev.target.closest("[data-node]");
      if (!nodeEl) return;
      const id = nodeEl.getAttribute("data-node");
      const n = graph.nodes.get(id);
      if (n) {
        centerOnNode(n, Math.max(cam.scale, 0.9));
        openSheet(id);
      }
    });

    // Zoom buttons
    function zoomBy(factor) {
      const mx = stageW / 2, my = stageH / 2;
      const wx = (mx - cam.tx) / cam.scale;
      const wy = (my - cam.ty) / cam.scale;
      cam.scale = Math.min(2.2, Math.max(0.14, cam.scale * factor));
      cam.tx = mx - wx * cam.scale;
      cam.ty = my - wy * cam.scale;
      applyCamera();
    }
    root.querySelector("#tree-zoom-in").addEventListener("click", () => zoomBy(1.28));
    root.querySelector("#tree-zoom-out").addEventListener("click", () => zoomBy(0.78));
    root.querySelector("#tree-fit").addEventListener("click", fitAll);
    root.querySelector("#tree-focus-modern").addEventListener("click", () => centerOnNode(modernNode, 0.88));
    root.querySelectorAll("[data-era-y]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetY = parseFloat(btn.getAttribute("data-era-y")) || 960;
        const cx = (graph.bounds.minX + graph.bounds.maxX) / 2;
        cam.scale = 0.56;
        cam.tx = stageW / 2 - cx * cam.scale;
        cam.ty = stageH * 0.35 - targetY * cam.scale;
        applyCamera();
      });
    });
    viewport.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      const nodeEl = ev.target.closest("[data-node]");
      if (!nodeEl) return;
      ev.preventDefault();
      const id = nodeEl.getAttribute("data-node");
      const n = graph.nodes.get(id);
      if (n) { centerOnNode(n, Math.max(cam.scale, 0.9)); openSheet(id); }
    });

    // Playable glow / dim toggle
    dimBtn.addEventListener("click", () => {
      dimUnplayable = !dimUnplayable;
      dimBtn.setAttribute("aria-pressed", dimUnplayable ? "true" : "false");
      dimBtn.textContent = dimUnplayable ? `Showing playable (${playableCount})` : `Playable glow (${playableCount})`;
      updateVisualState();
    });

    // Search -> jump + ancestry highlight
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        searchHits.hidden = true;
        searchHits.innerHTML = "";
        return;
      }
      const matches = graph.nodeList
        .filter((n) => !n.isWaypoint && (n.name.toLowerCase().includes(q) || (n.variant.aka || []).some((a) => a.toLowerCase().includes(q))))
        .slice(0, 6);
      if (!matches.length) {
        searchHits.hidden = false;
        searchHits.innerHTML = `<span class="tree-hit-empty">No matching variant</span>`;
        return;
      }
      searchHits.hidden = false;
      searchHits.innerHTML = matches
        .map((n) => `<button type="button" class="tree-hit-btn" data-jump="${esc(n.id)}">${esc(n.name)} <span>${n.year || "modern"}</span></button>`)
        .join("");
      searchHits.querySelectorAll("[data-jump]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-jump");
          const n = graph.nodes.get(id);
          if (n) {
            centerOnNode(n, 1.05);
            openSheet(id);
            searchHits.hidden = true;
          }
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
