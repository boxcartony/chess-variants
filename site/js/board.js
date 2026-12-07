/**
 * Custom SVG Chess Piece Set, Board Diagram Renderer & Chess960 Generator
 * Zero Unicode chess glyphs — all pieces are bespoke Staunton-inspired club SVGs.
 */
(function (global) {
  "use strict";

  const COLORS = {
    w: { fill: "#f6f0e2", stroke: "#181b16", detail: "#2b2f28", accent: "#c9a24a" },
    b: { fill: "#1e231e", stroke: "#dfd4be", detail: "#c9a24a", accent: "#e5c372" },
    n: { fill: "#e0ad42", stroke: "#181b16", detail: "#181b16", accent: "#fff3d1" }
  };

  function piecePaths(code, colorKey) {
    const c = COLORS[colorKey] || COLORS.w;
    const sw = colorKey === "b" ? "1.7" : "1.8";
    const base = `fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
    const det = `fill="none" stroke="${c.detail}" stroke-width="1.4" stroke-linecap="round"`;

    switch (code) {
      case "P":
        return `
          <circle cx="22.5" cy="14" r="5.2" ${base}/>
          <path d="M16.5 23.5 C17.5 19.5 27.5 19.5 28.5 23.5 C26 25 25.5 29.5 30.5 34.5 L31.5 38 L13.5 38 L14.5 34.5 C19.5 29.5 19 25 16.5 23.5 Z" ${base}/>
          <line x1="15" y1="34.5" x2="30" y2="34.5" ${det}/>`;
      case "R":
        return `
          <path d="M12 10 L12 16 L16 16 L16 12 L20 12 L20 16 L25 16 L25 12 L29 12 L29 16 L33 16 L33 10 L35 10 L35 19 L31 22 L31 32 L34 35 L34 39 L11 39 L11 35 L14 32 L14 22 L10 19 L10 10 Z" ${base}/>
          <line x1="14" y1="22" x2="31" y2="22" ${det}/>
          <line x1="14" y1="32" x2="31" y2="32" ${det}/>`;
      case "N":
        return `
          <path d="M14 38 L33 38 L32 34 C32 25 31 15 24 11 L21 7 L19 11 C15 13 11.5 18 11 22.5 L15 24.5 L19 22 C19.5 25.5 16 29.5 14 34 Z" ${base}/>
          <circle cx="17.5" cy="16.5" r="1.4" fill="${c.detail}"/>
          <path d="M24 14 C27 18 28 24 28 32" ${det}/>`;
      case "B":
        return `
          <circle cx="22.5" cy="8.5" r="2.6" ${base}/>
          <path d="M22.5 11.5 C16.5 15 14.5 21 16.5 28 L28.5 28 C30.5 21 28.5 15 22.5 11.5 Z" ${base}/>
          <path d="M15 28 L30 28 L32 34 L34 38 L11 38 L13 34 Z" ${base}/>
          <line x1="22.5" y1="16" x2="22.5" y2="23" ${det}/>
          <line x1="19" y1="19.5" x2="26" y2="19.5" ${det}/>`;
      case "Q":
        return `
          <circle cx="9.5" cy="13" r="2.2" ${base}/>
          <circle cx="16" cy="9.5" r="2.2" ${base}/>
          <circle cx="22.5" cy="8" r="2.4" ${base}/>
          <circle cx="29" cy="9.5" r="2.2" ${base}/>
          <circle cx="35.5" cy="13" r="2.2" ${base}/>
          <path d="M10.5 15.5 L15.5 26 L16.5 12 L22.5 25 L22.5 10.5 L28.5 25 L29.5 12 L34.5 15.5 L31.5 32 L33.5 38 L11.5 38 L13.5 32 Z" ${base}/>
          <line x1="13.5" y1="32" x2="31.5" y2="32" ${det}/>`;
      case "K":
        return `
          <line x1="22.5" y1="5.5" x2="22.5" y2="13" stroke="${c.stroke}" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="18.5" y1="8.8" x2="26.5" y2="8.8" stroke="${c.stroke}" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M22.5 14 C16 14 10.5 18 11.5 25 C12.2 29 14.5 31 15 33 L30 33 C30.5 31 32.8 29 33.5 25 C34.5 18 29 14 22.5 14 Z" ${base}/>
          <path d="M14 33 L31 33 L33 38.5 L12 38.5 Z" ${base}/>
          <path d="M22.5 15 L22.5 32" ${det}/>`;
      case "A":
      case "H": // Archbishop / Hawk (Bishop + Knight)
        return `
          <circle cx="22.5" cy="7.5" r="2.4" ${base}/>
          <path d="M13 38 L32 38 L31 33 C31 24 30 14 22.5 10.5 C16.5 13 13 18 12.5 22.5 L17 24 L19.5 21.5 C19.5 25.5 16 29 14 33 Z" ${base}/>
          <path d="M22.5 14 L25.5 19 L22.5 24 L19.5 19 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/>`;
      case "C":
      case "E": // Chancellor / Elephant (Rook + Knight)
        return `
          <path d="M13 9 L13 14 L18 14 L18 9 L27 9 L27 14 L32 14 L32 9 L34 9 L34 18 L30 21 C30.5 25 31 29 32 34 L33 38 L12 38 L13 34 C15.5 29 18 26 17.5 22 L13 23 L11 19 L13 16 Z" ${base}/>
          <circle cx="22.5" cy="24.5" r="2.4" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/>`;
      case "M": // Maharajah / Amazon (Queen + Knight)
        return `
          <circle cx="11" cy="11" r="2.2" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>
          <circle cx="22.5" cy="7" r="2.6" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>
          <circle cx="34" cy="11" r="2.2" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>
          <path d="M12 14 L17 23 L22.5 10 L28 23 L33 14 L31 32 L33.5 38 L11.5 38 L14 32 Z" ${base}/>
          <polygon points="22.5,19 25.5,24.5 22.5,30 19.5,24.5" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/>`;
      case "D": // Neutral Duck
        return `
          <path d="M11 27 C11 21 15 20 19 20 C18 16 19.5 11.5 24.5 11.5 C28.5 11.5 30.5 14 30.5 17 L35 18.5 L31 20.5 C31 24 33.5 26 33.5 30 C33.5 35 28.5 37.5 22 37.5 C15 37.5 11 33 11 27 Z" fill="#e5b23c" stroke="#181b16" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="26" cy="15.5" r="1.4" fill="#181b16"/>
          <path d="M16 28 C19 26.5 24 27 26.5 29.5" fill="none" stroke="#181b16" stroke-width="1.4" stroke-linecap="round"/>`;
      default: {
        const label = String(code || "?").slice(0, 2).toUpperCase();
        return `
          <circle cx="22.5" cy="22.5" r="15.5" ${base}/>
          <circle cx="22.5" cy="22.5" r="12.2" fill="none" stroke="${c.accent}" stroke-width="1.2"/>
          <text x="22.5" y="27.5" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="14" font-weight="700" fill="${c.detail}">${label}</text>`;
      }
    }
  }

  function renderPieceSVG(code, colorKey, size) {
    const px = size || 32;
    return `<svg class="cv-piece-svg" viewBox="0 0 45 45" width="${px}" height="${px}" aria-hidden="true">${piecePaths(code, colorKey)}</svg>`;
  }

  function parseSquare(sq) {
    const m = /^([a-z])(\d+)$/i.exec(String(sq || "").trim());
    if (!m) return null;
    return {
      file: m[1].toLowerCase().charCodeAt(0) - 97,
      rank: parseInt(m[2], 10)
    };
  }

  /**
   * Reinhard Scharnagl Chess960 SP-ID generator (0..959; #518 = RNBQKBNR).
   */
  function chess960FromNumber(num) {
    const n = ((Math.floor(Number(num) || 0) % 960) + 960) % 960;
    const rank = new Array(8).fill(null);

    // 1. Light-square bishop (b, d, f, h -> indices 1, 3, 5, 7)
    const b1 = n % 4;
    rank[b1 * 2 + 1] = "B";
    let rem = Math.floor(n / 4);

    // 2. Dark-square bishop (a, c, e, g -> indices 0, 2, 4, 6)
    const b2 = rem % 4;
    rank[b2 * 2] = "B";
    rem = Math.floor(rem / 4);

    // 3. Queen on one of 6 remaining empty squares
    const qIdx = rem % 6;
    rem = Math.floor(rem / 6);
    let empty = [];
    for (let i = 0; i < 8; i++) if (!rank[i]) empty.push(i);
    rank[empty[qIdx]] = "Q";

    // 4. Two Knights among 5 remaining empty squares (10 combinations)
    const knightTable = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [1, 2], [1, 3], [1, 4],
      [2, 3], [2, 4],
      [3, 4]
    ];
    empty = [];
    for (let i = 0; i < 8; i++) if (!rank[i]) empty.push(i);
    const [k1, k2] = knightTable[rem % 10];
    rank[empty[k1]] = "N";
    rank[empty[k2]] = "N";

    // 5. Remaining 3 empty squares: Rook, King, Rook in order
    empty = [];
    for (let i = 0; i < 8; i++) if (!rank[i]) empty.push(i);
    rank[empty[0]] = "R";
    rank[empty[1]] = "K";
    rank[empty[2]] = "R";

    const files = "abcdefgh";
    const placement = [];
    for (let i = 0; i < 8; i++) {
      const f = files[i];
      placement.push({ sq: `${f}1`, p: rank[i], c: "w" });
      placement.push({ sq: `${f}2`, p: "P", c: "w" });
      placement.push({ sq: `${f}7`, p: "P", c: "b" });
      placement.push({ sq: `${f}8`, p: rank[i], c: "b" });
    }

    const backStr = rank.join("");
    return {
      spNumber: n,
      backRank: rank,
      placement,
      fen: `${backStr.toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${backStr} w KQkq - 0 1`
    };
  }

  function renderBoardSVG(variant, options) {
    const opts = options || {};
    const eq = variant.equipment || {};
    const boards = Array.isArray(eq.boards) ? eq.boards : [];
    const flipped = Boolean(opts.flipped);

    if (boards.length === 0) {
      return `
        <div class="cv-board-empty" role="img" aria-label="No physical board required">
          <div class="cv-board-empty-icon">
            ${renderPieceSVG("K", "w", 40)}
            ${renderPieceSVG("N", "b", 40)}
          </div>
          <p class="cv-board-empty-title">No board required</p>
          <p class="cv-board-empty-sub">Played aloud using standard algebraic coordinates (e.g. <code>1. e4 e5 2. Nf3</code>).</p>
        </div>`;
    }

    const b0 = boards[0];
    const files = b0.files || 8;
    const ranks = b0.ranks || 8;
    const placement = opts.placement || (variant.setup && variant.setup.placement) || [];
    const highlights = new Set(opts.highlights || (variant.id === "king-of-the-hill" ? ["d4", "d5", "e4", "e5"] : []));

    if (b0.shape === "points") {
      return renderPointsBoard(files, ranks, placement, flipped);
    }
    if (b0.shape === "cross") {
      return renderCrossBoard();
    }
    if (b0.shape === "hex") {
      return renderHexBoard();
    }

    const sqSize = 44;
    const pad = 22;
    const boardW = files * sqSize;
    const boardH = ranks * sqSize;
    const totalW = boardW + pad * 2;
    const totalH = boardH + pad * 2;

    let squaresHtml = "";
    for (let row = 0; row < ranks; row++) {
      const r = flipped ? row + 1 : ranks - row;
      for (let col = 0; col < files; col++) {
        const f = flipped ? files - 1 - col : col;
        const x = pad + col * sqSize;
        const y = pad + row * sqSize;
        const isLight = (f + r) % 2 === 1;
        const sqName = String.fromCharCode(97 + f) + r;
        const isHi = highlights.has(sqName);
        const fill = isHi
          ? isLight
            ? "#d7b971"
            : "#8f6f2b"
          : isLight
          ? "#dfd6c3"
          : "#2b4637";
        squaresHtml += `<rect x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" fill="${fill}" data-sq="${sqName}"/>`;
      }
    }

    let coordsHtml = "";
    for (let col = 0; col < files; col++) {
      const f = flipped ? files - 1 - col : col;
      const ch = String.fromCharCode(97 + f);
      const x = pad + col * sqSize + sqSize / 2;
      coordsHtml += `<text x="${x}" y="${pad + boardH + 15}" text-anchor="middle" class="cv-coord">${ch}</text>`;
    }
    for (let row = 0; row < ranks; row++) {
      const r = flipped ? row + 1 : ranks - row;
      const y = pad + row * sqSize + sqSize / 2 + 4;
      coordsHtml += `<text x="${pad - 11}" y="${y}" text-anchor="middle" class="cv-coord">${r}</text>`;
    }

    let piecesHtml = "";
    for (const item of placement) {
      const pos = parseSquare(item.sq);
      if (!pos || pos.file < 0 || pos.file >= files || pos.rank < 1 || pos.rank > ranks) continue;
      const col = flipped ? files - 1 - pos.file : pos.file;
      const row = flipped ? pos.rank - 1 : ranks - pos.rank;
      const x = pad + col * sqSize;
      const y = pad + row * sqSize;
      const colorKey = item.p === "D" ? "n" : item.c === "b" ? "b" : "w";
      piecesHtml += `<g class="cv-piece-tap" transform="translate(${x}, ${y}) scale(${(sqSize / 45).toFixed(4)})" data-piece="${item.p}" data-color="${colorKey}">${piecePaths(item.p, colorKey)}</g>`;
    }

    const label = `${variant.name} starting position on a ${files} by ${ranks} board${flipped ? " (flipped for Black)" : ""}`;
    return `
      <svg class="cv-board-svg" viewBox="0 0 ${totalW} ${totalH}" role="img" aria-label="${label}">
        <rect x="0" y="0" width="${totalW}" height="${totalH}" rx="10" fill="#181410" stroke="#c9a24a" stroke-opacity="0.35" stroke-width="1.5"/>
        <rect x="${pad - 2}" y="${pad - 2}" width="${boardW + 4}" height="${boardH + 4}" fill="none" stroke="#c9a24a" stroke-opacity="0.5" stroke-width="1.2"/>
        ${squaresHtml}
        ${coordsHtml}
        ${piecesHtml}
      </svg>`;
  }



  function renderHexBoard() {
    const R = 17;
    const cx0 = 210, cy0 = 210;
    const shades = ["#dfd6c3", "#6d8c74", "#2b4637"];
    let polys = "";
    for (let q = -5; q <= 5; q++) {
      for (let r = -5; r <= 5; r++) {
        const s = -q - r;
        if (Math.abs(s) > 5) continue;
        // Flat-top axial hex coordinates
        const cx = cx0 + R * 1.5 * q;
        const cy = cy0 + R * Math.sqrt(3) * (r + q / 2);
        const pts = [];
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 180) * (60 * i);
          pts.push(`${(cx + R * Math.cos(ang)).toFixed(1)},${(cy + R * Math.sin(ang)).toFixed(1)}`);
        }
        const shade = shades[((q - r) % 3 + 3) % 3];
        polys += `<polygon points="${pts.join(" ")}" fill="${shade}" stroke="#181410" stroke-width="0.9"/>`;
      }
    }
    return `
      <svg class="cv-board-svg" viewBox="0 0 420 420" role="img" aria-label="Gliński 91-cell three-color hexagonal chessboard">
        <rect x="0" y="0" width="420" height="420" rx="10" fill="#181410" stroke="#c9a24a" stroke-opacity="0.35" stroke-width="1.5"/>
        ${polys}
        <text x="210" y="408" text-anchor="middle" class="cv-coord">91 hexes · 3 shades · 3 Bishops per side</text>
      </svg>`;
  }

  function renderCrossBoard() {
    const n = 14, sq = 28, pad = 16;
    const total = n * sq + pad * 2;
    let rects = "";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const inCorner = (r < 3 && c < 3) || (r < 3 && c >= 11) || (r >= 11 && c < 3) || (r >= 11 && c >= 11);
        if (inCorner) continue;
        const isLight = (r + c) % 2 === 0;
        let fill = isLight ? "#dfd6c3" : "#2b4637";
        // Subtle army territory tint on starting wings
        if (r >= 12) fill = isLight ? "#e6c9c4" : "#6e2c26"; // Red bottom
        else if (r <= 1) fill = isLight ? "#eae1be" : "#806b22"; // Yellow top
        else if (c <= 1) fill = isLight ? "#c6d6e6" : "#24476e"; // Blue left
        else if (c >= 12) fill = isLight ? "#c8e0cc" : "#225734"; // Green right
        rects += `<rect x="${pad + c * sq}" y="${pad + r * sq}" width="${sq}" height="${sq}" fill="${fill}" stroke="#181410" stroke-opacity="0.2" stroke-width="0.6"/>`;
      }
    }
    const labels = `
      <text x="${total / 2}" y="${total - 4}" text-anchor="middle" class="cv-coord" fill="#f2a69e">RED (1st)</text>
      <text x="${total / 2}" y="12" text-anchor="middle" class="cv-coord" fill="#f0d981">YELLOW (3rd)</text>
      <text x="10" y="${total / 2}" text-anchor="middle" class="cv-coord" fill="#8ec2f0" transform="rotate(-90 10 ${total / 2})">BLUE (2nd)</text>
      <text x="${total - 10}" y="${total / 2}" text-anchor="middle" class="cv-coord" fill="#8fe0a8" transform="rotate(90 ${total - 10} ${total / 2})">GREEN (4th)</text>
    `;
    return `
      <svg class="cv-board-svg" viewBox="0 0 ${total} ${total}" role="img" aria-label="160-square Four-Player Chess cross board">
        <rect x="0" y="0" width="${total}" height="${total}" rx="10" fill="#181410" stroke="#c9a24a" stroke-opacity="0.35" stroke-width="1.5"/>
        ${rects}
        ${labels}
      </svg>`;
  }

  function renderPointsBoard(files, ranks, placement, flipped) {
    const step = 42;
    const pad = 28;
    const w = (files - 1) * step + pad * 2;
    const h = (ranks - 1) * step + pad * 2;
    let lines = "";
    for (let r = 0; r < ranks; r++) {
      const y = pad + r * step;
      lines += `<line x1="${pad}" y1="${y}" x2="${w - pad}" y2="${y}" stroke="#7e6642" stroke-width="1.2"/>`;
    }
    for (let f = 0; f < files; f++) {
      const x = pad + f * step;
      if (files === 9 && ranks === 10 && f > 0 && f < files - 1) {
        lines += `<line x1="${x}" y1="${pad}" x2="${x}" y2="${pad + 4 * step}" stroke="#7e6642" stroke-width="1.2"/>`;
        lines += `<line x1="${x}" y1="${pad + 5 * step}" x2="${x}" y2="${h - pad}" stroke="#7e6642" stroke-width="1.2"/>`;
      } else {
        lines += `<line x1="${x}" y1="${pad}" x2="${x}" y2="${h - pad}" stroke="#7e6642" stroke-width="1.2"/>`;
      }
    }
    if (files === 9 && ranks === 10) {
      const x1 = pad + 3 * step, x2 = pad + 5 * step;
      lines += `<line x1="${x1}" y1="${pad}" x2="${x2}" y2="${pad + 2 * step}" stroke="#7e6642" stroke-width="1.2"/>`;
      lines += `<line x1="${x2}" y1="${pad}" x2="${x1}" y2="${pad + 2 * step}" stroke="#7e6642" stroke-width="1.2"/>`;
      lines += `<line x1="${x1}" y1="${pad + 7 * step}" x2="${x2}" y2="${pad + 9 * step}" stroke="#7e6642" stroke-width="1.2"/>`;
      lines += `<line x1="${x2}" y1="${pad + 7 * step}" x2="${x1}" y2="${pad + 9 * step}" stroke="#7e6642" stroke-width="1.2"/>`;
    }
    let pieces = "";
    for (const item of placement) {
      const pos = parseSquare(item.sq);
      if (!pos) continue;
      const col = flipped ? files - 1 - pos.file : pos.file;
      const row = flipped ? pos.rank - 1 : ranks - pos.rank;
      const cx = pad + col * step;
      const cy = pad + row * step;
      const colorKey = item.c === "b" ? "b" : "w";
      pieces += `<g class="cv-piece-tap" transform="translate(${cx - 17}, ${cy - 17}) scale(0.75)" data-piece="${item.p}" data-color="${colorKey}">${piecePaths(item.p, colorKey)}</g>`;
    }
    return `
      <svg class="cv-board-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${files} by ${ranks} points board">
        <rect x="0" y="0" width="${w}" height="${h}" rx="10" fill="#dfd2b4" stroke="#c9a24a" stroke-width="1.5"/>
        ${lines}
        ${pieces}
      </svg>`;
  }

  global.CVBoard = {
    renderBoardSVG,
    renderPieceSVG,
    chess960FromNumber
  };
})(typeof window !== "undefined" ? window : globalThis);
