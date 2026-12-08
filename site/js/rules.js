/* Rules core for play mode: Fairy-Stockfish's rules library (ffish) decides every legal move, check,
   game end and FEN for enforced variants; the board, the bot, the move list and window.CV.play.probe
   all ask this one engine. Variants it cannot express are free play, said plainly.
   The bot is Fairy-Stockfish itself when the page is cross-origin isolated, otherwise a small search
   over ffish's own legal moves. Both engines are GPL-3.0; their licence files sit next to them in engine/. */
(function (global) {
  "use strict";

  const ENGINE_DIR = "engine/";

  function engineBase() {
    const base = (typeof document !== "undefined" && document.baseURI) || global.location.href;
    return new URL(ENGINE_DIR, base).href;
  }

  /* ---------------------------------------------------------------- variant profile */
  function board0(v) {
    const b = v && v.equipment && v.equipment.boards && v.equipment.boards[0];
    return b && typeof b === "object" ? b : null;
  }
  function isGrid2(v) {
    const b = board0(v);
    const pl = (v && v.equipment && v.equipment.players) || {};
    return !!(b && (b.shape === "square" || b.shape === "points") && (pl.max == null || pl.max <= 2));
  }
  function profile(v) {
    const p = (v && v.play) || {};
    const b = board0(v) || {};
    const base = { files: b.files || 8, ranks: b.ranks || 8 };
    if (p.mode === "enforced" && p.engine === "fairy-stockfish" && p.engine_variant && isGrid2(v)) {
      return Object.assign(base, {
        mode: "enforced",
        ev: p.engine_variant,
        config: p.config || null,
        chess960: !!p.chess960,
        setupPhase: !!p.setup_phase,
        letters: p.letters || {},
      });
    }
    if (p.mode === "enforced" && p.engine === "custom" && CUSTOM_KINDS.includes(p.custom) && isGrid2(v)) {
      return Object.assign(base, { mode: "enforced", custom: p.custom, ev: null, config: null, chess960: false, letters: {} });
    }
    return Object.assign(base, { mode: "free", note: p.note || "" });
  }

  /* ---------------------------------------------------------------- ffish loader */
  let ffPromise = null;
  const loadedConfigs = new Set();
  function load() {
    if (ffPromise) return ffPromise;
    const base = engineBase() + "ffish/";
    ffPromise = import(base + "ffish.js")
      .then((mod) => mod.default({ locateFile: (f) => base + f }))
      .then((ff) => {
        try { ff.loadVariantConfig("[cvsitenoop:chess]\n"); } catch (e) { /* ignore */ }
        return ff;
      })
      .catch((e) => { ffPromise = null; throw e; });
    return ffPromise;
  }
  function ensureVariant(ff, prof) {
    if (prof.config && !loadedConfigs.has(prof.ev)) {
      ff.loadVariantConfig(prof.config);
      loadedConfigs.add(prof.ev);
    }
    if (!ff.variants().split(" ").includes(prof.ev)) throw new Error("rules engine has no variant " + prof.ev);
  }

  /* ---------------------------------------------------------------- FEN helpers */
  function placementFen(v, prof) {
    // Board part + side + castling for a chess960 start taken from setup.placement.
    const ranks = prof.ranks, files = prof.files;
    const grid = Array.from({ length: ranks }, () => Array(files).fill(null));
    for (const it of (v.setup && v.setup.placement) || []) {
      const m = /^([a-z])(\d{1,2})$/.exec(it.sq || "");
      if (!m) continue;
      const f = m[1].charCodeAt(0) - 97, r = +m[2] - 1;
      if (f < files && r < ranks) {
        let ch = String((prof.letters || {})[it.p] || it.p || "?").slice(0, 1);
        grid[r][f] = it.c === "w" ? ch.toUpperCase() : ch.toLowerCase();
      }
    }
    return grid.slice().reverse().map((row) => {
      let s = "", n = 0;
      for (const c of row) { if (!c) { n++; continue; } if (n) { s += n; n = 0; } s += c; }
      return s + (n ? n : "");
    }).join("/");
  }

  function parseFen(fen, ranks) {
    // -> { cells: Map("f,r" -> {t: "p" | "+p", c}), hand: {w: [..], b: [..]}, turn }
    const parts = String(fen).split(" ");
    let boardStr = parts[0];
    const hand = { w: [], b: [] };
    const hm = /\[(.*?)\]/.exec(boardStr);
    if (hm) {
      for (const ch of hm[1]) if (/[A-Za-z]/.test(ch)) (ch === ch.toUpperCase() ? hand.w : hand.b).push(ch.toUpperCase());
      boardStr = boardStr.replace(/\[.*?\]/, "");
    }
    const cells = new Map();
    const rows = boardStr.split("/").slice(0, ranks);
    rows.forEach((row, i) => {
      const r = ranks - 1 - i;
      let f = 0, promo = false;
      for (let j = 0; j < row.length; j++) {
        const ch = row[j];
        if (/\d/.test(ch)) {
          let k = j; while (k < row.length && /\d/.test(row[k])) k++;
          f += +row.slice(j, k); j = k - 1; promo = false; continue;
        }
        if (ch === "+") { promo = true; continue; }
        if (ch === "~") continue;
        if (ch === "*") { cells.set(f + "," + r, { t: "*", c: "n" }); f++; continue; }
        if (/[A-Za-z]/.test(ch)) {
          cells.set(f + "," + r, { t: (promo ? "+" : "") + ch.toLowerCase(), c: ch === ch.toUpperCase() ? "w" : "b" });
          f++; promo = false;
        }
      }
    });
    return { cells, hand, turn: parts[1] === "b" ? "b" : "w" };
  }

  function sqToFR(sq) {
    const m = /^([a-z])(\d{1,2})$/.exec(sq || "");
    return m ? { f: m[1].charCodeAt(0) - 97, r: +m[2] - 1 } : null;
  }
  function frToSq(f, r) { return String.fromCharCode(97 + f) + (r + 1); }

  /* UCI-style move text -> parts. "e2e4", "e7e8q", "g3g4+", "b1c3h" (gating), "e2e4,e4d5" (duck), "P@e4" */
  function parseMove(m) {
    const d = /^([A-Z+]+)@([a-z]\d{1,2})$/.exec(m);
    if (d) return { uci: m, drop: d[1].replace("+", ""), from: null, to: d[2], suffix: "" };
    const x = /^([a-z]\d{1,2})([a-z]\d{1,2})(.*)$/.exec(m);
    if (!x) return { uci: m, from: null, to: null, suffix: m };
    const out = { uci: m, from: x[1], to: x[2], suffix: x[3] || "" };
    const duck = /^,([a-z]\d{1,2})([a-z]\d{1,2})$/.exec(out.suffix);
    if (duck) { out.duckTo = duck[2]; }
    return out;
  }

  /* Map Fairy-Stockfish letters back to the site's piece codes (the start position is the dictionary). */
  function makePieceNamer(v, prof, startFen) {
    const map = new Map();
    const inv = {};
    for (const [site, fsl] of Object.entries(prof.letters || {})) inv[String(fsl).toLowerCase()] = site;
    try {
      const st = parseFen(startFen, prof.ranks);
      for (const it of (v.setup && v.setup.placement) || []) {
        const fr = sqToFR(it.sq); if (!fr) continue;
        const cell = st.cells.get(fr.f + "," + fr.r);
        if (cell && cell.c === it.c && !map.has(cell.t)) map.set(cell.t, it.p);
      }
    } catch (e) { /* the default map is fine */ }
    return function (t) {
      if (t === "*") return "D";
      if (map.has(t)) return map.get(t);
      const base = t.replace("+", "");
      const code = map.get(base) || inv[base] || base.toUpperCase();
      return t[0] === "+" ? "+" + code : code;
    };
  }

  const WIN_REASON = {
    kingofthehill: "King reached the centre", "3check": "Third check", "5check": "Fifth check",
    racingkings: "King reached the last rank", atomic: "King exploded", extinction: "A piece type was wiped out",
    shatranj: "Bare king", courier: "Bare king", chaturanga: "Bare king", makruk: "Counting rule",
    horde: "Every white piece captured", antichess: "No pieces left", giveaway: "No pieces left",
    xiangqi: "Perpetual check or chase", janggi: "Game over", duck: "King captured",
  };

  /* ---------------------------------------------------------------- the game */
  class Game {
    constructor(ff, v, prof, fen) {
      ensureVariant(ff, prof);
      this.ff = ff; this.v = v; this.prof = prof;
      this.startFen = fen || ff.startingFen(prof.ev);
      this.board = new ff.Board(prof.ev, this.startFen, prof.chess960);
      this.startFen = this.board.fen();
      this.namer = makePieceNamer(v, prof, this.startFen);
      this.moves = [];
      this.sans = [];
      this._legal = null;
    }
    legal() {
      if (!this._legal) this._legal = Array.from(new Set(this.board.legalMoves().split(" ").filter(Boolean)));
      return this._legal;
    }
    isLegal(m) { return this.legal().includes(m); }
    push(m) {
      if (!this.isLegal(m)) throw new Error("illegal move " + m + " after " + (this.moves.join(" ") || "the start"));
      let san = m;
      try { san = this.board.sanMove(m) || m; } catch (e) { /* keep uci */ }
      this.board.push(m);
      this.moves.push(m); this.sans.push(san);
      this._legal = null;
    }
    pop() {
      if (!this.moves.length) return;
      this.board.pop(); this.moves.pop(); this.sans.pop(); this._legal = null;
    }
    fen() { return this.board.fen(); }
    turn() { return this.board.turn() ? "w" : "b"; }
    inCheck() { try { return this.board.isCheck(); } catch (e) { return false; } }
    checkSquares() {
      try { return String(this.board.checkedPieces() || "").split(" ").filter(Boolean); } catch (e) { return []; }
    }
    result() {
      const b = this.board;
      if (!b.isGameOver(true)) return null;
      const r = b.result(true);
      const winner = r === "1-0" ? "w" : r === "0-1" ? "b" : "draw";
      let reason;
      if (!this.legal().length) reason = this.inCheck() ? "Checkmate" : (winner === "draw" ? "Stalemate" : "No moves left");
      else if (winner === "draw") {
        reason = b.isInsufficientMaterial() ? "Not enough material" : (b.halfmoveClock() >= 100 ? "Fifty-move rule" : "Draw by repetition");
      } else reason = WIN_REASON[this.prof.ev] || "Game over";
      return { winner, reason };
    }
    position() {
      const p = parseFen(this.fen(), this.prof.ranks);
      const grid = Array.from({ length: this.prof.ranks }, () => Array(this.prof.files).fill(null));
      for (const [k, cell] of p.cells) {
        const [f, r] = k.split(",").map(Number);
        if (r < this.prof.ranks && f < this.prof.files) {
          const code = this.namer(cell.t);
          grid[r][f] = { p: code.replace("+", ""), c: cell.c, promoted: code[0] === "+", neutral: cell.c === "n" };
        }
      }
      return { grid, hand: { w: p.hand.w.map((t) => this.namer(t.toLowerCase())), b: p.hand.b.map((t) => this.namer(t.toLowerCase())) }, handRaw: p.hand };
    }
    delete() { try { this.board.delete(); } catch (e) { /* ignore */ } }
  }

  /* Free play: any piece of the side to move may go anywhere not held by its own side. No result. */
  class FreeGame {
    constructor(v, prof, placement) {
      this.v = v; this.prof = prof;
      this.grid = Array.from({ length: prof.ranks }, () => Array(prof.files).fill(null));
      for (const it of placement || (v.setup && v.setup.placement) || []) {
        const fr = sqToFR(it.sq);
        if (fr && fr.f < prof.files && fr.r < prof.ranks) this.grid[fr.r][fr.f] = { p: it.p, c: it.c };
      }
      this.side = "w"; this.moves = []; this.sans = []; this.stack = [];
    }
    legal() {
      const out = [];
      const colours = new Set(); for (const row of this.grid) for (const c of row) if (c) colours.add(c.c);
      const mine = colours.has(this.side) ? this.side : null;
      for (let r = 0; r < this.prof.ranks; r++) for (let f = 0; f < this.prof.files; f++) {
        const c = this.grid[r][f];
        if (!c || (mine && c.c !== mine)) continue;
        for (let r2 = 0; r2 < this.prof.ranks; r2++) for (let f2 = 0; f2 < this.prof.files; f2++) {
          const t = this.grid[r2][f2];
          if ((f2 === f && r2 === r) || (t && t.c === c.c)) continue;
          out.push(frToSq(f, r) + frToSq(f2, r2));
        }
      }
      return out;
    }
    isLegal(m) { return this.legal().includes(m); }
    push(m) {
      const mv = parseMove(m); const a = sqToFR(mv.from), b = sqToFR(mv.to);
      if (!a || !b || !this.grid[a.r][a.f]) throw new Error("illegal move " + m);
      this.stack.push({ grid: this.grid.map((row) => row.slice()), side: this.side });
      this.grid[b.r][b.f] = this.grid[a.r][a.f]; this.grid[a.r][a.f] = null;
      this.side = this.side === "w" ? "b" : "w";
      this.moves.push(m); this.sans.push(mv.from + "-" + mv.to);
    }
    pop() {
      const s = this.stack.pop(); if (!s) return;
      this.grid = s.grid; this.side = s.side; this.moves.pop(); this.sans.pop();
    }
    fen() { return null; }
    turn() { return this.side; }
    inCheck() { return false; }
    checkSquares() { return []; }
    result() { return null; }
    position() { return { grid: this.grid.map((row) => row.map((c) => (c ? { p: c.p, c: c.c } : null))), hand: { w: [], b: [] } }; }
    delete() {}
  }

  /* ---------------------------------------------------------------- custom rules on top of ffish
     For rules Fairy-Stockfish cannot express. Each kind builds on ffish's own move generator and attack
     test, and every kind ships play.tests in the data that prove what it allows and what it refuses. */
  const CUSTOM_KINDS = ["checkless", "kamikaze", "rifle", "doublemove"];
  const PSEUDO = "cvsitepseudo";
  const PSEUDO_INI = "[cvsitepseudo:chess]\nking = -\ncommoner = k\ncastlingKingPiece = k\nextinctionValue = loss\nextinctionPieceTypes = k\n";

  function fenGrid(fen) {
    const parts = fen.split(" ");
    const rows = parts[0].split("/").map((row) => {
      const out = [];
      for (const ch of row) { if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) out.push(""); else out.push(ch); }
      return out;
    });
    return { rows, parts };
  }
  function gridFen(g) {
    const board = g.rows.map((row) => {
      let s = "", n = 0;
      for (const c of row) { if (!c) { n++; continue; } if (n) { s += n; n = 0; } s += c; }
      return s + (n ? n : "");
    }).join("/");
    return [board].concat(g.parts.slice(1)).join(" ");
  }
  function at(g, sq) { const p = sqToFR(sq); return g.rows[7 - p.r][p.f]; }
  function put(g, sq, c) { const p = sqToFR(sq); g.rows[7 - p.r][p.f] = c; }
  function fixCastling(g) {
    // drop castling rights whose king or rook has left its home square
    let c = g.parts[2] || "-";
    const need = { K: ["e1", "K", "h1", "R"], Q: ["e1", "K", "a1", "R"], k: ["e8", "k", "h8", "r"], q: ["e8", "k", "a8", "r"] };
    c = c.split("").filter((f) => !need[f] || (at(g, need[f][0]) === need[f][1] && at(g, need[f][2]) === need[f][3])).join("");
    g.parts[2] = c || "-";
  }
  function withSide(fen, side, keepEp) {
    const p = fen.split(" ");
    p[1] = side;
    if (!keepEp) p[3] = "-";
    return p.join(" ");
  }

  class CustomGame {
    constructor(ff, v, prof) {
      this.ff = ff; this.v = v; this.prof = prof; this.kind = prof.custom;
      try { ff.loadVariantConfig(PSEUDO_INI); } catch (e) { /* loaded already */ }
      const b = new ff.Board("chess");
      this.startFen = b.fen(); b.delete();
      this.fenNow = this.startFen;
      this.moves = []; this.sans = []; this.stack = [];
      this.ply = 0;           // sub-moves made (double-move chess counts every half of a turn)
      this.over = null;       // result fixed by a capture of the king
      this._legal = null;
      this.namer = (t) => t.replace("+", "").toUpperCase();
    }
    std(fen) { return new this.ff.Board("chess", fen); }
    attacked(fen, side) { const b = this.std(withSide(fen, side)); try { return b.isCheck(); } finally { b.delete(); } }
    sideOf(ply) { if (this.kind !== "doublemove") return ply % 2 ? "b" : "w"; return ply === 0 ? "w" : (Math.floor((ply - 1) / 2) % 2 ? "w" : "b"); }
    gen() {
      // -> Map(uci -> fen after the move)
      const out = new Map();
      const fen = this.fenNow, me = this.turn(), them = me === "w" ? "b" : "w";
      if (this.over) return out;
      if (this.kind === "checkless") {
        const b = this.std(fen);
        try {
          for (const m of b.legalMoves().split(" ").filter(Boolean)) {
            b.push(m);
            let ok = true;
            if (b.isCheck()) {
              // a check is only allowed when it mates: the defender has no reply that escapes without a non-mating check
              const replies = b.legalMoves().split(" ").filter(Boolean);
              ok = true;
              for (const r of replies) {
                b.push(r);
                const checks = b.isCheck();
                const mates = checks && !b.legalMoves().trim();
                b.pop();
                if (!checks || mates) { ok = false; break; }
              }
            }
            if (ok) out.set(m, b.fen());
            b.pop();
          }
        } finally { b.delete(); }
        return out;
      }
      if (this.kind === "kamikaze") {
        const b = this.std(fen);
        try {
          for (const m of b.legalMoves().split(" ").filter(Boolean)) {
            const mv = parseMove(m);
            const g0 = fenGrid(fen);
            const piece = at(g0, mv.from);
            if (!b.isCapture(m)) { b.push(m); out.set(m, b.fen()); b.pop(); continue; }
            if (piece.toLowerCase() === "k") continue;                       // kings never capture
            const uci = mv.from + mv.to;                                    // a capturing pawn vanishes before it could promote
            if (out.has(uci)) continue;
            b.push(m);
            const g = fenGrid(b.fen());
            b.pop();
            put(g, mv.to, "");
            fixCastling(g);
            const after = gridFen(g);
            if (!this.attacked(after, me)) out.set(uci, after);
          }
        } finally { b.delete(); }
        return out;
      }
      if (this.kind === "rifle") {
        const b = this.std(fen);
        const ps = new this.ff.Board(PSEUDO, withSide(fen, me));
        try {
          for (const m of b.legalMoves().split(" ").filter(Boolean)) {
            if (b.isCapture(m)) continue;                                   // captures are shots, below
            b.push(m); out.set(m, b.fen()); b.pop();
          }
          for (const m of ps.legalMoves().split(" ").filter(Boolean)) {
            const mv = parseMove(m);
            if (!mv.from || !ps.isCapture(m)) continue;
            const g = fenGrid(fen);
            const target = at(g, mv.to);
            if (!target) continue;                                          // en passant: not part of rifle chess here
            const uci = mv.from + mv.to;
            if (out.has(uci)) continue;
            put(g, mv.to, "");
            g.parts[1] = them; g.parts[3] = "-"; g.parts[4] = "0";
            if (me === "b") g.parts[5] = String(+g.parts[5] + 1);
            fixCastling(g);
            const after = gridFen(g);
            if (!this.attacked(after, me)) out.set(uci, after);
          }
        } finally { b.delete(); ps.delete(); }
        return out;
      }
      if (this.kind === "doublemove") {
        const b = new this.ff.Board(PSEUDO, withSide(fen, me));
        try {
          const nextSame = this.sideOf(this.ply + 1) === me;
          for (const m of b.legalMoves().split(" ").filter(Boolean)) {
            if (/^[a-z]\d+[a-z]\d+$/.test(m)) {
              const mv = parseMove(m);
              const g0 = fenGrid(fen);
              const piece = at(g0, mv.from), target = at(g0, mv.to);
              if (piece && piece.toLowerCase() === "p" && !target && mv.from[0] !== mv.to[0]) continue;   // no en passant
            }
            b.push(m);
            out.set(m, withSide(b.fen(), nextSame ? me : them));
            b.pop();
          }
        } finally { b.delete(); }
        return out;
      }
      return out;
    }
    legalMap() { if (!this._legal) this._legal = this.gen(); return this._legal; }
    legal() { return Array.from(this.legalMap().keys()); }
    isLegal(m) { return this.legalMap().has(m); }
    push(m) {
      const map = this.legalMap();
      if (!map.has(m)) throw new Error("illegal move " + m + " after " + (this.moves.join(" ") || "the start"));
      this.stack.push({ fen: this.fenNow, ply: this.ply, over: this.over });
      const before = this.fenNow, me = this.turn();
      this.fenNow = map.get(m);
      this.ply++;
      this.moves.push(m);
      const mv = parseMove(m);
      this.sans.push(mv.from && mv.to ? mv.from + (fenGrid(before) && at(fenGrid(before), mv.to) ? "x" : "-") + mv.to : m);
      if (this.kind === "doublemove" && !/k/i.test(this.fenNow.split(" ")[0].replace(me === "w" ? /[A-Z]/g : /[a-z]/g, ""))) {
        this.over = { winner: me, reason: "King captured" };
      }
      this._legal = null;
    }
    pop() {
      const s = this.stack.pop(); if (!s) return;
      this.fenNow = s.fen; this.ply = s.ply; this.over = s.over;
      this.moves.pop(); this.sans.pop(); this._legal = null;
    }
    fen() { return this.fenNow; }
    turn() { return this.kind === "doublemove" ? this.sideOf(this.ply) : (this.fenNow.split(" ")[1] === "b" ? "b" : "w"); }
    inCheck() { return this.kind === "doublemove" ? false : this.attacked(this.fenNow, this.turn()); }
    checkSquares() {
      if (!this.inCheck()) return [];
      const g = fenGrid(this.fenNow), k = this.turn() === "w" ? "K" : "k";
      for (let i = 0; i < 8; i++) for (let f = 0; f < 8; f++) if (g.rows[i][f] === k) return [frToSq(f, 7 - i)];
      return [];
    }
    result() {
      if (this.over) return this.over;
      if (this.legal().length) {
        const b = this.std(this.kind === "doublemove" ? withSide(this.fenNow, this.turn()) : this.fenNow);
        try {
          if (b.isInsufficientMaterial()) return { winner: "draw", reason: "Not enough material" };
          if (b.halfmoveClock() >= 100) return { winner: "draw", reason: "Fifty-move rule" };
        } catch (e) { /* positions after kamikaze captures can be unusual; keep playing */ } finally { b.delete(); }
        return null;
      }
      if (this.inCheck()) return { winner: this.turn() === "w" ? "b" : "w", reason: "Checkmate" };
      return { winner: "draw", reason: "Stalemate" };
    }
    position() {
      const p = parseFen(this.fenNow, 8);
      const grid = Array.from({ length: 8 }, () => Array(8).fill(null));
      for (const [k, cell] of p.cells) { const [f, r] = k.split(",").map(Number); grid[r][f] = { p: cell.t.toUpperCase(), c: cell.c }; }
      return { grid, hand: { w: [], b: [] }, handRaw: { w: [], b: [] } };
    }
    delete() {}
  }

  async function newGame(v, opts) {
    opts = opts || {};
    const prof = profile(v);
    if (prof.mode !== "enforced") return new FreeGame(v, prof, opts.placement);
    const ff = await load();
    if (prof.custom) return new CustomGame(ff, v, prof);
    let fen = opts.fen || null;
    if (!fen && (prof.chess960 || opts.placement)) {
      // a shuffle start (or a fresh deal): the board comes from the placement, castling as the variant allows
      const src = opts.placement ? Object.assign({}, v, { setup: { placement: opts.placement } }) : v;
      fen = `${placementFen(src, prof)} w ${prof.chess960 ? "KQkq" : "-"} - 0 1`;
    }
    return new Game(ff, v, prof, fen);
  }

  /* ---------------------------------------------------------------- bots */
  const LEVELS = {
    beginner: { skill: 0, ms: 80, depth: 1, noise: 3.0 },
    easy: { skill: 0, ms: 80, depth: 1, noise: 3.0 },
    casual: { skill: 5, ms: 200, depth: 1, noise: 0.6 },
    club: { skill: 12, ms: 500, depth: 2, noise: 0.15 },
    strong: { skill: 20, ms: 1200, depth: 4, noise: 0 },
  };

  // Fairy-Stockfish engine (needs SharedArrayBuffer, so only when the page is cross-origin isolated)
  let sfPromise = null, sfBusy = Promise.resolve();
  const sfConfigs = new Map();
  function canRunEngine() {
    return !!(global.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined" && typeof WebAssembly === "object");
  }
  function loadEngine() {
    if (sfPromise) return sfPromise;
    if (!canRunEngine()) return Promise.resolve(null);
    const base = engineBase() + "fairy-stockfish/";
    sfPromise = new Promise((resolve, reject) => {
      if (global.Stockfish) return resolve();
      const s = document.createElement("script");
      s.src = base + "stockfish.js";
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("engine script failed"));
      document.head.appendChild(s);
    }).then(() => global.Stockfish({ locateFile: (f) => base + f, mainScriptUrlOrBlob: base + "stockfish.js" }))
      .then((sf) => {
        const listeners = new Set();
        sf.addMessageListener((line) => { for (const fn of Array.from(listeners)) fn(String(line)); });
        const until = (pred, ms) => new Promise((res, rej) => {
          const fn = (line) => { if (pred(line)) { listeners.delete(fn); clearTimeout(t); res(line); } };
          const t = setTimeout(() => { listeners.delete(fn); rej(new Error("engine timeout")); }, ms);
          listeners.add(fn);
        });
        const eng = { sf, until, send: (c) => sf.postMessage(c) };
        eng.send("uci");
        return until((l) => l === "uciok", 8000).then(() => eng);
      })
      .catch(() => null);
    return sfPromise;
  }
  async function engineMove(game, level) {
    const eng = await loadEngine();
    if (!eng) return null;
    const L = LEVELS[level] || LEVELS.club;
    const run = async () => {
      const prof = game.prof;
      if (prof.config && sfConfigs.get(prof.ev) !== prof.config) {
        sfConfigs.set(prof.ev, prof.config);
        eng.sf.FS.writeFile("/variants.ini", Array.from(sfConfigs.values()).join("\n\n"));
        eng.send("setoption name VariantPath value /variants.ini");
      }
      eng.send("setoption name UCI_Variant value " + prof.ev);
      eng.send("setoption name UCI_Chess960 value " + (prof.chess960 ? "true" : "false"));
      eng.send("setoption name Skill Level value " + L.skill);
      eng.send("isready");
      await eng.until((l) => l === "readyok", 5000);
      eng.send("position fen " + game.startFen + (game.moves.length ? " moves " + game.moves.join(" ") : ""));
      eng.send("go movetime " + L.ms);
      const line = await eng.until((l) => l.startsWith("bestmove"), L.ms + 6000);
      return line.split(/\s+/)[1] || null;
    };
    const p = sfBusy.then(run, run);
    sfBusy = p.catch(() => null);
    try {
      const mv = await p;
      return mv && game.isLegal(mv) ? mv : null;
    } catch (e) { return null; }
  }

  // Fallback: a small alpha-beta search over ffish's legal moves, material only, with a time budget.
  const VAL = { p: 1, n: 3, b: 3.2, r: 5, q: 9, k: 0, a: 7, c: 8, m: 9.5, e: 3, h: 7, f: 1.5, s: 2, g: 3, l: 2.5, w: 4, z: 3 };
  function material(fen, ranks, me) {
    const p = parseFen(fen, ranks);
    let s = 0;
    for (const cell of p.cells.values()) {
      if (cell.c === "n") continue;
      const base = cell.t.replace("+", "");
      const val = (VAL[base] != null ? VAL[base] : 3) + (cell.t[0] === "+" ? 1.5 : 0);
      s += cell.c === me ? val : -val;
    }
    for (const c of ["w", "b"]) for (const t of p.hand[c]) {
      const val = (VAL[t.toLowerCase()] != null ? VAL[t.toLowerCase()] : 3) * 0.9;
      s += c === me ? val : -val;
    }
    return s;
  }
  function searchMove(game, level) {
    const L = LEVELS[level] || LEVELS.club;
    const b = game.board, ranks = game.prof.ranks;
    const root = game.legal().slice();
    if (!root.length) return null;
    if (root.length === 1) return root[0];
    const deadline = Date.now() + Math.max(60, L.ms);
    const WIN = 1000;
    let nodes = 0, outOfTime = false;
    const side = () => (b.turn() ? "w" : "b");
    function terminal(ply) {
      if (!b.isGameOver(false)) return null;
      const r = b.result(false);
      const me = side();
      if (r === "1/2-1/2") return 0;
      const w = r === "1-0" ? "w" : "b";
      return w === me ? WIN - ply : -WIN + ply;
    }
    function order(moves) {
      const caps = [], rest = [];
      for (const m of moves) (b.isCapture(m) ? caps : rest).push(m);
      return caps.concat(rest);
    }
    function negamax(depth, alpha, beta, ply) {
      if ((++nodes & 63) === 0 && Date.now() > deadline) outOfTime = true;
      const t = terminal(ply);
      if (t !== null) return t;
      if (depth <= 0 || outOfTime) return material(b.fen(), ranks, side());
      const moves = order(b.legalMoves().split(" ").filter(Boolean));
      let best = -Infinity;
      for (const m of moves) {
        b.push(m);
        const sc = -negamax(depth - 1, -beta, -alpha, ply + 1);
        b.pop();
        if (sc > best) best = sc;
        if (sc > alpha) alpha = sc;
        if (alpha >= beta || outOfTime) break;
      }
      return best === -Infinity ? 0 : best;
    }
    let scored = root.map((m) => ({ m, s: 0 }));
    for (let depth = 1; depth <= L.depth; depth++) {
      const next = [];
      let alpha = -Infinity;
      for (const it of order(scored.map((x) => x.m))) {
        b.push(it);
        const sc = -negamax(depth - 1, -Infinity, -alpha, 1);
        b.pop();
        next.push({ m: it, s: sc });
        if (sc > alpha) alpha = sc;
        if (outOfTime) break;
      }
      if (outOfTime && depth > 1) break;
      const done = new Set(next.map((x) => x.m));
      scored = next.concat(scored.filter((x) => !done.has(x.m)).map((x) => ({ m: x.m, s: -Infinity }))).sort((a, c) => c.s - a.s);
      if (outOfTime) break;
    }
    if (L.noise > 0) {
      const top = scored.filter((x) => x.s > -Infinity);
      const pool = top.map((x) => ({ m: x.m, s: x.s + (Math.random() - 0.5) * 2 * L.noise }));
      pool.sort((a, c) => c.s - a.s);
      return (pool[0] || scored[0]).m;
    }
    return scored[0].m;
  }

  // A shallow search for the custom kinds: same push/pop/legal/result the board uses.
  // Every move is scored one ply deep, then the most promising are checked against every reply.
  function customSearch(game, level) {
    const L = LEVELS[level] || LEVELS.club;
    const root = game.legal();
    if (!root.length) return null;
    const deadline = Date.now() + Math.max(60, L.ms);
    const me = game.turn();
    const score = () => {
      const r = game.result();
      if (r) return r.winner === "draw" ? 0 : (r.winner === me ? 1000 : -1000);
      return material(game.fen(), 8, me);
    };
    const first = root.map((m) => { game.push(m); const s = score(); game.pop(); return { m, s, d: s }; });
    first.sort((x, y) => y.s - x.s);
    const deep = L.depth >= 4 ? 12 : (L.depth >= 2 ? 6 : 0);
    for (const it of first.slice(0, deep)) {
      if (Date.now() > deadline) break;
      game.push(it.m);
      if (!game.result()) {
        let worst = Infinity;
        for (const r of game.legal()) {
          game.push(r);
          // double-move chess: the same side may move again; one more ply keeps its threats in view
          const v = score();
          game.pop();
          if (v < worst) worst = v;
          if (Date.now() > deadline) break;
        }
        if (worst !== Infinity && game.turn() !== me) it.d = worst;
      }
      game.pop();
    }
    const pool = first.map((x) => ({ m: x.m, v: x.d + (Math.random() - 0.5) * 2 * L.noise }));
    pool.sort((x, y) => y.v - x.v);
    return pool[0].m;
  }

  async function botMove(game, level) {
    if (game instanceof CustomGame) { await new Promise((r) => setTimeout(r, 0)); return customSearch(game, level); }
    if (!(game instanceof Game)) {
      const ms = game.legal(); return ms.length ? ms[Math.floor(Math.random() * ms.length)] : null;
    }
    const mv = await engineMove(game, level);
    if (mv) return mv;
    await new Promise((r) => setTimeout(r, 0));
    return searchMove(game, level);
  }

  global.CVRules = {
    profile, load, newGame, botMove, parseMove, parseFen, sqToFR, frToSq, canRunEngine, loadEngine, isGrid2,
    engineName: () => (canRunEngine() ? "Fairy-Stockfish" : "Fairy-Stockfish rules with a quick search"),
  };
})(typeof window !== "undefined" ? window : globalThis);
