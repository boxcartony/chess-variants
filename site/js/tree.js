/* Evolution Tree v3 — tidy one-parent layout that fits a phone, thumbnail nodes, animated filter re-layout */
(function (global) {
  "use strict";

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

  // Tidy layout. Each variant hangs from ONE main parent (its most recent named ancestor), so the
  // drawn tree has no crossing lines; other parents are drawn only when a node is selected.
  // Every node owns a CELL_W x CELL_H cell, so tiles and captions never overlap. A parent's spine
  // runs down its left side and one rail per row reaches its children; leaf children with three
  // or more siblings share a calm panel instead of one line each.
  const FIT_PAD = 18;
  const CELL_W = 92, CELL_H = 116, TILE_CY = 46, TILE_HALF = 36, CAP_CHARS = 13;
  const SPINE_DX = -26, INDENT = 22, GAP_X = 10, GAP_R = 10, ROW_GAP = 8, RAIL_DY = 3, PANEL_PAD = 12, PANEL_TOP = 8, PANEL_GUTTER = 9;

  function roundedPath(pts, r) {
    const rad = r == null ? 9 : r;
    const p = pts.filter((pt, i) => i === 0 || pt[0] !== pts[i - 1][0] || pt[1] !== pts[i - 1][1]);
    if (!p.length) return "";
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    for (let i = 1; i < p.length; i++) {
      const cur = p[i];
      if (i < p.length - 1) {
        const prev = p[i - 1], next = p[i + 1];
        const l1 = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
        const l2 = Math.hypot(next[0] - cur[0], next[1] - cur[1]);
        const k = Math.min(rad, l1 / 2, l2 / 2);
        if (k > 0.5) {
          const ax = cur[0] + ((prev[0] - cur[0]) / l1) * k, ay = cur[1] + ((prev[1] - cur[1]) / l1) * k;
          const bx = cur[0] + ((next[0] - cur[0]) / l2) * k, by = cur[1] + ((next[1] - cur[1]) / l2) * k;
          d += ` L${ax.toFixed(1)},${ay.toFixed(1)} Q${cur[0].toFixed(1)},${cur[1].toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`;
          continue;
        }
      }
      d += ` L${cur[0].toFixed(1)},${cur[1].toFixed(1)}`;
    }
    return d;
  }

  // A name in at most two short lines, so a caption never reaches the next cell.
  function captionLines(name) {
    const words = String(name).split(/\s+/).filter(Boolean);
    const lines = [""];
    words.forEach((w) => {
      const cur = lines[lines.length - 1];
      if (!cur) lines[lines.length - 1] = w;
      else if ((cur + " " + w).length <= CAP_CHARS) lines[lines.length - 1] = cur + " " + w;
      else lines.push(w);
    });
    const out = lines.slice(0, 2).map((l) => (l.length > CAP_CHARS ? l.slice(0, CAP_CHARS - 1) + "…" : l));
    if (lines.length > 2) out[1] = (out[1].length > CAP_CHARS - 1 ? out[1].slice(0, CAP_CHARS - 2) : out[1]) + "…";
    return out;
  }

  function captionSVG(name, top) {
    const lines = captionLines(name);
    const w = Math.min(CELL_W - 4, Math.max(44, Math.max.apply(null, lines.map((l) => l.length)) * 6 + 12));
    const h = lines.length * 12 + 6;
    return `<g class="tree-node-caption" transform="translate(0,${top})">
              <rect x="${(-w / 2).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${h}" rx="6" class="tree-caption-bg"/>
              ${lines.map((l, i) => `<text y="${12 + i * 12}" text-anchor="middle" class="tree-caption-txt" data-label="${esc(l)}"></text>`).join("")}
            </g>`;
  }

    function buildGraph(variants, resultsById, stageW, stageH) {
    const waypoints = new Map();
    const wpIdFor = (name) => "wp:" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const modernWpId = wpIdFor("Modern Chess (Mad Queen)");
    waypoints.set(modernWpId, {
      id: modernWpId, isWaypoint: true, name: "Modern Chess", year: 1475,
      parents: ["shatranj"], note: "15th-century European revolution giving the Queen and Bishop their modern range."
    });

    const nodes = new Map();

    variants.forEach((v) => {
      if (v.lineage && Array.isArray(v.lineage.parents)) {
        v.lineage.parents.forEach((p) => {
          if (p && typeof p === "object" && p.name) {
            const wid = wpIdFor(p.name);
            if (!waypoints.has(wid)) {
              const eastern = /shogi|xiangqi|janggi|makruk/i.test(p.name);
              waypoints.set(wid, {
                id: wid, isWaypoint: true, name: p.name, year: p.year || 1200,
                parents: eastern || (p.year && p.year < 900) ? ["chaturanga"] : ["shatranj"],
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
        family: "regional", parents: wp.parents, note: wp.note, x: 0, y: 0, origX: 0, origY: 0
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
        res, parents: parentIds, note: lineageNote, x: 0, y: 0, origX: 0, origY: 0
      });
    });

    // Main parent: the most recent ancestor that is on the tree (undated variants count as 1990).
    const yearOf = (id) => { const n = nodes.get(id); return n.year != null ? n.year : 1990; };
    nodes.forEach((n) => {
      const ps = n.parents.filter((p) => p !== n.id && nodes.has(p));
      n.primary = ps.length ? ps.reduce((best, p) => (yearOf(p) > yearOf(best) ? p : best)) : null;
    });
    nodes.forEach((n) => {           // break any loop in the data by making the node a root
      const seen = new Set([n.id]);
      let cur = n.primary;
      while (cur) {
        if (seen.has(cur)) { n.primary = null; break; }
        seen.add(cur);
        cur = nodes.get(cur).primary;
      }
    });
    const byYear = (a, b) => (yearOf(a) - yearOf(b)) || nodes.get(a).name.localeCompare(nodes.get(b).name);
    const kidsOf = new Map();
    nodes.forEach((n) => { if (n.primary) { if (!kidsOf.has(n.primary)) kidsOf.set(n.primary, []); kidsOf.get(n.primary).push(n.id); } });
    kidsOf.forEach((list) => list.sort(byYear));
    const kids = (id) => kidsOf.get(id) || [];

    // Two passes: measure() plans every subtree for a width cap (memoised), emit() draws the plan.
    // A parent sits either above its children ("below") or beside them ("right"), whichever
    // leaves less empty space, so short chains and small families don't waste a whole row.
    const isLeaf = (id) => !kids(id).length;
    const memo = new Map();

    function panelDims(n, width) {
      const maxCols = Math.max(1, Math.floor((width - 2 * PANEL_PAD) / CELL_W));
      const rows = Math.ceil(n / maxCols);
      const cols = Math.ceil(n / rows);
      return { cols, w: cols * CELL_W + 2 * PANEL_PAD, h: PANEL_TOP + rows * CELL_H + 2 * PANEL_PAD };
    }

    function planChildren(id, avail) {
      const ch = kids(id);
      const leaves = ch.filter(isLeaf);
      const parts = [];
      if (leaves.length >= 3) parts.push(Object.assign({ panel: leaves }, panelDims(leaves.length, avail)));
      ch.forEach((k) => {
        if (!isLeaf(k) || leaves.length < 3) { const m = measure(k, avail); parts.push({ id: k, w: m.w, h: m.h }); }
      });
      const first = parts[0] && parts[0].panel ? parts.shift() : null;
      parts.sort((a, b) => b.h - a.h);
      if (first) parts.unshift(first);
      const rows = [];
      let row = null;
      parts.forEach((p) => {
        if (!row || row.w + GAP_X + p.w > avail) { row = { parts: [], w: -GAP_X, h: 0 }; rows.push(row); }
        p.dx = row.w + GAP_X;
        row.parts.push(p); row.w += GAP_X + p.w; row.h = Math.max(row.h, p.h);
      });
      let y = 0, w = 0;
      rows.forEach((r) => { r.top = y; y += r.h + ROW_GAP; w = Math.max(w, r.w); });
      return { rows, w, h: y - ROW_GAP };
    }

    function measure(id, cap) {
      const key = id + "|" + cap;
      if (memo.has(key)) return memo.get(key);
      let res;
      if (isLeaf(id)) res = { w: CELL_W, h: CELL_H, mode: "leaf" };
      else {
        const opts = [];
        const availB = Math.max(CELL_W, cap - INDENT);
        const b = planChildren(id, availB);
        opts.push({ mode: "below", cap: availB, kids: b, ox: INDENT, oy: CELL_H, w: Math.max(CELL_W, INDENT + b.w), h: CELL_H + b.h });
        const availR = cap - CELL_W - GAP_R;
        if (availR >= CELL_W) {
          const r = planChildren(id, availR);
          opts.push({ mode: "right", cap: availR, kids: r, ox: CELL_W + GAP_R, oy: 0, w: CELL_W + GAP_R + r.w, h: Math.max(CELL_H, r.h) });
        }
        opts.sort((p, q) => (p.w * p.h) - (q.w * q.h));
        res = opts[0];
      }
      memo.set(key, res);
      return res;
    }

    function emit(id, cap, ox, oy, out) {
      const m = measure(id, cap);
      const cx = ox + CELL_W / 2, cy = oy + TILE_CY;
      out.nodes.push({ id, x: cx, y: cy });
      if (m.mode === "leaf") return;
      const right = m.mode === "right";
      const sx = right ? ox + CELL_W + GAP_R / 2 : cx + SPINE_DX;
      const start = right ? [[cx + TILE_HALF, cy], [sx, cy]] : [[sx, cy + TILE_HALF]];
      m.kids.rows.forEach((r) => {
        const rail = oy + m.oy + r.top + RAIL_DY;
        r.parts.forEach((p) => {
          const px = ox + m.ox + p.dx, py = oy + m.oy + r.top;
          if (p.panel) {
            const gx = px + PANEL_GUTTER;
            const head = start.concat([[sx, rail], [gx, rail]]);
            out.panels.push({ x: px, y: py + PANEL_TOP, w: p.w, h: p.h - PANEL_TOP });
            out.links.push(head.concat([[gx, py + PANEL_TOP]]));
            p.panel.forEach((leaf, i) => {
              const rr = Math.floor(i / p.cols), cc = i % p.cols;
              const cellTop = py + PANEL_TOP + PANEL_PAD + rr * CELL_H;
              const x = px + PANEL_PAD + cc * CELL_W + CELL_W / 2, y = cellTop + TILE_CY;
              const lane = cellTop + (TILE_CY - TILE_HALF) / 2;
              out.nodes.push({ id: leaf, x, y });
              out.edges.push({ from: id, to: leaf, quiet: true, pts: head.concat([[gx, py + PANEL_TOP], [gx, lane], [x, lane], [x, y - TILE_HALF]]) });
            });
          } else {
            const ax = px + CELL_W / 2;
            out.edges.push({ from: id, to: p.id, quiet: false, pts: start.concat([[sx, rail], [ax, rail], [ax, py + TILE_CY - TILE_HALF]]) });
            emit(p.id, m.cap, px, py, out);
          }
        });
      });
    }

    function forestLayout(cap) {
      const roots = Array.from(nodes.values()).filter((n) => !n.primary).map((n) => n.id).sort(byYear);
      const out = { w: 0, h: 0, nodes: [], edges: [], links: [], panels: [] };
      let x = 0;
      roots.forEach((r) => {
        const m = measure(r, cap);
        emit(r, cap, x, 0, out);
        out.h = Math.max(out.h, m.h);
        x += m.w + GAP_X * 3;
      });
      out.w = Math.max(CELL_W, x - GAP_X * 3);
      return out;
    }

    // Pick the width that lets the whole tree fill the phone's stage at the largest scale.
    const sw = Math.max(280, (stageW || 390) - 36), sh = Math.max(360, (stageH || 540) - 36);
    let best = null;
    for (let half = 6; half <= 36; half++) {
      const cap = half * CELL_W / 2;
      const roots = Array.from(nodes.values()).filter((n) => !n.primary);
      let w = 0, h = 0;
      roots.forEach((r) => { const m = measure(r.id, cap); w += m.w + GAP_X * 3; h = Math.max(h, m.h); });
      w -= GAP_X * 3;
      const s = Math.min(sw / (w + 2 * FIT_PAD), sh / (h + 2 * FIT_PAD));
      if (!best || s > best.s + 1e-6) best = { s, cap };
    }
    const lay = forestLayout(best.cap);
    lay.nodes.forEach((p) => { const n = nodes.get(p.id); n.x = n.origX = p.x; n.y = n.origY = p.y; });

    const edges = [];
    const onTree = new Set();
    lay.edges.forEach((e) => {
      onTree.add(e.from + "->" + e.to);
      const child = nodes.get(e.to);
      edges.push({ from: e.from, to: e.to, d: roundedPath(e.pts), kind: e.quiet ? "quiet" : "tree", color: FAMILY_COLOR[child.family] || "#cfa651" });
    });
    nodes.forEach((n) => {
      n.parents.forEach((pid) => {
        if (nodes.has(pid) && pid !== n.id && !onTree.has(pid + "->" + n.id)) {
          const a = nodes.get(pid);
          edges.push({ from: pid, to: n.id, d: routeEdgePath(a.x, a.y, n.x, n.y), kind: "extra", color: FAMILY_COLOR[n.family] || "#cfa651" });
        }
      });
    });

    const nodeList = Array.from(nodes.values());
    return { nodes, nodeList, edges, modernWpId, links: lay.links.map((l) => roundedPath(l)), panels: lay.panels,
      bounds: { minX: 0, maxX: lay.w, minY: 0, maxY: lay.h } };
  }

  function renderTreeView(root, variants, results, opts) {
    const options = opts || {};
    const resultsById = new Map(results.map((r) => [r.id, r]));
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
              <clipPath id="cv-thumb-clip"><rect x="-31" y="-30" width="62" height="62" rx="7"/></clipPath>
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

    const stageRect = stage.getBoundingClientRect ? stage.getBoundingClientRect() : { width: 390, height: 540 };
    const stageW = Math.max(320, stageRect.width || 390);
    const stageH = Math.max(420, stageRect.height || 540);
    svg.setAttribute("viewBox", `0 0 ${stageW} ${stageH}`);
    const graph = buildGraph(variants, resultsById, stageW, stageH);
    const edgeHome = new Map(graph.edges.map((e) => [e.from + "->" + e.to, e]));

    // Build SVG world content: calm panels behind leaf groups, then lines, then nodes.
    let worldHTML = `<g class="tree-panels" id="tree-panels">`;
    graph.panels.forEach((p) => {
      worldHTML += `<rect class="tree-panel" x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" width="${p.w.toFixed(1)}" height="${p.h.toFixed(1)}" rx="14"/>`;
    });
    graph.links.forEach((d) => { worldHTML += `<path class="tree-link" d="${d}"/>`; });
    worldHTML += `</g><g class="tree-edges" id="tree-edges">`;
    graph.edges.forEach((e) => {
      if (!graph.nodes.has(e.from) || !graph.nodes.has(e.to)) return;
      worldHTML += `<path class="tree-edge tree-edge--${e.kind}" data-from="${esc(e.from)}" data-to="${esc(e.to)}" data-edge="${esc(e.from + "->" + e.to)}" d="${e.d}"/>`;
    });
    worldHTML += `</g><g class="tree-nodes" id="tree-nodes">`;

    graph.nodeList.forEach((n) => {
      if (n.isWaypoint) {
        worldHTML += `
          <g class="tree-node tree-node--wp" data-node="${esc(n.id)}" style="transform:translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px)" tabindex="0" role="button" aria-label="${esc(n.name)} (${n.year})">
            <rect x="-36" y="-36" width="72" height="72" fill="transparent"/>
            <polygon points="0,-22 22,0 0,22 -22,0" fill="#2b1e15" stroke="#e5c372" stroke-width="2.4"/>
            ${captionSVG(n.name, 40)}
          </g>
        `;
      } else {
        const playable = n.status === "ready" || n.status === "substitute";
        const fcol = FAMILY_COLOR[n.family] || "#cfa651";
        worldHTML += `
          <g class="tree-node ${playable ? "is-playable" : "is-unplayable"}" data-node="${esc(n.id)}" style="transform:translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px)" tabindex="0" role="button" aria-label="${esc(n.name)}">
            <rect x="-36" y="-36" width="72" height="72" rx="11" class="tree-tile-bg" ${playable ? 'filter="url(#cv-glow)"' : ""}/>
            <rect x="-36" y="-36" width="72" height="4" rx="2" fill="${fcol}"/>
            <g class="tree-node-thumb">${nodeThumb(n.variant, -31, -30, 62, 62, "cv-thumb-clip")}</g>
            ${captionSVG(n.name, 40)}
          </g>
        `;
      }
    });
    worldHTML += `</g>`;
    viewport.innerHTML = worldHTML;

    const cam = { scale: 0.70, tx: 0, ty: 0 };

    let lastZoomedOut = null;
    function syncTreeLabels(force) {
      const zoomedOut = cam.scale < 0.78;
      if (!force && zoomedOut === lastZoomedOut) return;
      lastZoomedOut = zoomedOut;
      svg.classList.toggle("is-zoomed-out", zoomedOut);
      viewport.querySelectorAll(".tree-node").forEach((g) => {
        const show = !zoomedOut || g.classList.contains("is-selected") || g.classList.contains("is-ancestor");
        g.querySelectorAll(".tree-caption-txt").forEach((txt) => {
          txt.textContent = show ? (txt.getAttribute("data-label") || "") : "";
        });
      });
    }
    function applyCamera() {
      viewport.setAttribute("transform", `translate(${cam.tx.toFixed(1)},${cam.ty.toFixed(1)}) scale(${cam.scale.toFixed(3)})`);
      syncTreeLabels(false);
    }

    function fitBounds(bMinX, bMaxX, bMinY, bMaxY) {
      const w = Math.max(180, bMaxX - bMinX);
      const h = Math.max(180, bMaxY - bMinY);
      const s = Math.min(1.15, Math.max(0.1, Math.min((stageW - 36) / w, (stageH - 36) / h)));
      cam.scale = s;
      cam.tx = stageW / 2 - ((bMinX + bMaxX) / 2) * s;
      cam.ty = stageH / 2 - ((bMinY + bMaxY) / 2) * s;
      applyCamera();
    }

    function fitAll() {
      const vis = graph.nodeList.filter((n) => !n.filteredOut);
      if (!isAnyFilterActive() || !vis.length) {
        const b = graph.bounds;
        fitBounds(b.minX - FIT_PAD, b.maxX + FIT_PAD, b.minY - FIT_PAD, b.maxY + FIT_PAD);
        return;
      }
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
      cam.ty = stageH * 0.34 - n.y * cam.scale;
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
      svg.classList.toggle("is-filtered", active);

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

      // Filtered: plain curves between visible parent and child. Cleared: back to the tidy tree.
      viewport.querySelectorAll(".tree-edge").forEach((el) => {
        const key = el.getAttribute("data-edge");
        const home = edgeHome.get(key);
        const a = graph.nodes.get(el.getAttribute("data-from"));
        const b = graph.nodes.get(el.getAttribute("data-to"));
        if (!active) {
          el.classList.remove("is-hidden-edge");
          if (home) el.setAttribute("d", home.d);
          return;
        }
        const show = a && b && !a.filteredOut && !b.filteredOut && home && home.kind !== "extra";
        el.classList.toggle("is-hidden-edge", !show);
        if (show) el.setAttribute("d", routeEdgePath(a.x, a.y, b.x, b.y));
      });

      fitAll();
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
      const edgeLayer = viewport.querySelector("#tree-edges");
      viewport.querySelectorAll(".tree-edge").forEach((el) => {
        const key = el.getAttribute("data-edge");
        const on = !!(activeAncestry && activeAncestry.visitedEdges.has(key));
        el.classList.toggle("is-ancestor", on);
        if (on && edgeLayer) edgeLayer.appendChild(el);
      });
      syncTreeLabels(true);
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
        const nextScale = Math.min(2.2, Math.max(0.1, pinchStartScale * (dist / pinchStartDist)));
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
      cam.scale = Math.min(2.2, Math.max(0.1, cam.scale * factor));
      cam.tx = mx - wx * cam.scale; cam.ty = my - wy * cam.scale;
      applyCamera();
    }, { passive: false });

    // Zoomed out, the pictures are small: a tap anywhere near one picks it.
    function nearestNode(clientX, clientY) {
      const rect = stage.getBoundingClientRect();
      const wx = (clientX - rect.left - cam.tx) / cam.scale, wy = (clientY - rect.top - cam.ty) / cam.scale;
      let best = null, bestD = Infinity;
      graph.nodeList.forEach((n) => {
        if (n.filteredOut) return;
        const d = Math.hypot(n.x - wx, n.y - wy);
        if (d < bestD) { bestD = d; best = n; }
      });
      return best && bestD * cam.scale <= 28 ? best : null;
    }

    // Listen on the stage: with pointer capture a mouse click is delivered to the stage, not the node.
    stage.addEventListener("click", (ev) => {
      if (moved) return;
      const under = document.elementFromPoint ? document.elementFromPoint(ev.clientX, ev.clientY) : null;
      const nodeEl = (ev.target.closest && ev.target.closest("[data-node]")) || (under && under.closest ? under.closest("[data-node]") : null);
      let n = nodeEl ? graph.nodes.get(nodeEl.getAttribute("data-node")) : null;
      if (!n || n.filteredOut) n = nearestNode(ev.clientX, ev.clientY);
      if (n) { centerOnNode(n, Math.max(cam.scale, 0.9)); openSheet(n.id); }
    });

    function zoomBy(factor) {
      const mx = stageW / 2, my = stageH / 2;
      const wx = (mx - cam.tx) / cam.scale, wy = (my - cam.ty) / cam.scale;
      cam.scale = Math.min(2.2, Math.max(0.1, cam.scale * factor));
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

    fitAll();
    if (options.focusId && graph.nodes.has(options.focusId)) {
      centerOnNode(graph.nodes.get(options.focusId), 1.05);
      openSheet(options.focusId);
    }
  }

  global.CVTree = { renderTreeView };
})(typeof window !== "undefined" ? window : globalThis);
