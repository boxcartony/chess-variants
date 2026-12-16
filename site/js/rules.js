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
        promotedAs: p.promoted_as || {},
      });
    }
    if (p.mode === "enforced" && p.engine === "custom" && CUSTOM_KINDS.includes(p.custom) && isGrid2(v)) {
      // a few kinds add one rule to a Fairy-Stockfish definition (engine_variant + config) instead of orthodox chess
      const ev = FFISH_BASED_KINDS.includes(p.custom) ? (p.engine_variant || null) : null;
      return Object.assign(base, { mode: "enforced", custom: p.custom, ev, config: ev ? (p.config || null) : null, chess960: false, letters: p.letters || {} });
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
      // a promoted form with its own name (play.letters {"DV": "+k"}) keeps the promoted mark
      if (t[0] === "+" && inv[t.toLowerCase()]) return "+" + inv[t.toLowerCase()];
      const base = t.replace("+", "");
      const code = map.get(base) || inv[base] || base.toUpperCase();
      // a promoted piece that is simply another piece of the game (Shinobi+: a promoted Lance is a Rook) draws as that piece
      if (t[0] === "+" && (prof.promotedAs || {})[code]) return prof.promotedAs[code];
      return t[0] === "+" ? "+" + code : code;
    };
  }

  const WIN_REASON = {
    kingofthehill: "King reached the centre", "3check": "Third check", "5check": "Fifth check",
    racingkings: "King reached the last rank", atomic: "King exploded", extinction: "A piece type was wiped out",
    shatranj: "Bare king", courier: "Bare king", chaturanga: "Bare king", makruk: "Counting rule",
    horde: "Every white piece captured", antichess: "No pieces left", giveaway: "No pieces left",
    xiangqi: "Perpetual check or chase", janggi: "Game over", duck: "King captured",
    cvshatranj: "Bare king", cvchaturanga: "Bare king",
    karouk: "First check", jesonmor: "Knight held the centre", shoshogi: "King and Prince captured",
    checkshogi: "First check",
  };
  // wins by reaching a goal: the King (Chak: the Divine King, a promoted King) on the far rank or a goal square
  const FLAG_WIN = {
    cvorda: { tokens: ["k"], reason: "Campmate" }, cvkhans: { tokens: ["k"], reason: "Campmate" },
    cvsynochess: { tokens: ["k"], reason: "Campmate" },
    cvchak: { tokens: ["+k", "d"], sq: { w: "e8", b: "e2" }, reason: "Altar mate" },
  };
  // Shatranj-family bare-king rule: when each side is left with a lone king (a counter-bare), the game is drawn
  const BARE_KING = new Set(["shatranj", "cvshatranj", "chaturanga", "cvchaturanga"]);
  // where a player with no legal move (not in check) wins, call it what the rules call it
  const NO_MOVES_REASON = { cvchaturanga: "Stalemate", cvkhans: "Stalemate", cvsynochess: "Stalemate", cvchak: "Stalemate" };
  function onlyKings(fen) { return fen.split(" ")[0].replace(/\[.*?\]/g, "").replace(/[^a-zA-Z]/g, "").toLowerCase() === "kk"; }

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
      if (BARE_KING.has(this.prof.ev) && onlyKings(b.fen())) return { winner: "draw", reason: "Both kings bare" };
      if (!b.isGameOver(true)) return null;
      const r = b.result(true);
      const winner = r === "1-0" ? "w" : r === "0-1" ? "b" : "draw";
      let reason;
      const ev = this.prof.ev, fenNow = b.fen();
      // check-count wins (3check, 5check, Kar Ouk): the FEN holds the checks each side still needs, "w+b"
      const cnt = fenNow.split(" ").find((t) => /^\d+\+\d+$/.test(t));
      if (winner !== "draw" && cnt && WIN_REASON[ev] && Number(cnt.split("+")[winner === "w" ? 0 : 1]) === 0) return { winner, reason: WIN_REASON[ev] };
      if (winner !== "draw" && ev === "losers") {
        const mine = fenNow.split(" ")[0].replace(/\[.*?\]/g, "").replace(winner === "w" ? /[^A-Z]/g : /[^a-z]/g, "");
        return { winner, reason: mine.length <= 1 ? "Lost every piece" : this.inCheck() ? "Was checkmated" : "Was stalemated" };
      }
      if (winner !== "draw" && (ev === "threekings" || ev === "codrus" || ev === "atomar")) {
        const board = fenNow.split(" ")[0].replace(/\[.*?\]/g, "");
        const kings = (side) => (board.match(side === "w" ? /K/g : /k/g) || []).length;
        const loser = winner === "w" ? "b" : "w";
        if (ev === "codrus") return { winner, reason: kings(winner) === 0 ? "Own King captured" : "No moves left" };
        if (ev === "threekings" ? kings(loser) < 3 : kings(loser) === 0) return { winner, reason: "King captured" };
      }
      if (winner !== "draw" && ev === "jesonmor") {
        const loserHas = /[a-z]/i.test(fenNow.split(" ")[0].replace(winner === "w" ? /[A-Z]/g : /[a-z]/g, "").replace(/[^a-zA-Z]/g, ""));
        return { winner, reason: loserHas ? WIN_REASON.jesonmor : "Every Knight captured" };
      }
      if (winner !== "draw" && FLAG_WIN[ev]) {
        // campmate-style wins: the winner's King (Chak: the Divine King) stands on its goal square
        const fw = FLAG_WIN[ev], ranks = this.prof.ranks;
        for (const [k, cell] of parseFen(fenNow, ranks).cells) {
          const [f, r] = k.split(",").map(Number);
          const at = fw.sq ? fw.sq[winner] === String.fromCharCode(97 + f) + (r + 1) : r === (winner === "w" ? ranks - 1 : 0);
          if (cell.c === winner && fw.tokens.includes(cell.t) && at) reason = fw.reason;
        }
        if (reason) return { winner, reason };
      }
      if (!this.legal().length) reason = this.inCheck() ? "Checkmate" : (winner === "draw" ? "Stalemate" : (NO_MOVES_REASON[this.prof.ev] || "No moves left"));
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
    // The site code of the piece a move starts with, or of what it becomes with a '+' promotion (for the picker)
    movingCode(uci, promote) {
      const m = /^([a-z]\d{1,2})[a-z]\d{1,2}/.exec(uci || "");
      const fr = m && sqToFR(m[1]);
      const cell = fr && parseFen(this.fen(), this.prof.ranks).cells.get(fr.f + "," + fr.r);
      if (!cell) return null;
      const t = cell.t.replace("+", "");
      return this.namer(promote ? "+" + t : cell.t);
    }
    delete() { try { this.board.delete(); } catch (e) { /* ignore */ } }
  }

  /* Castling Fairy-Stockfish cannot express. Fairy-Stockfish plays every other move from the variant's
     definition (castling = false there); this adds the castling move, under the usual conditions: King and Rook
     unmoved, every square between them empty, the King not in check and crossing or landing on no attacked square.
     swapcastle (Diana): King and Rook change places, written as the King's move onto the Rook (d1f1).
     flexcastle (Wildebeest): the King slides 1 to 4 squares toward the Rook, which lands next to it on the other
     side; written as the King's move to its square (f1h1), or onto the Rook for the one-square slide, which an
     ordinary King step would otherwise share. */
  function rowsOf(fen) {
    return fen.split(" ")[0].replace(/\[.*?\]/g, "").split("/").map((row) => {
      const out = [];
      for (let j = 0; j < row.length; j++) {
        const ch = row[j];
        if (/\d/.test(ch)) { let k = j; while (k < row.length && /\d/.test(row[k])) k++; for (let i = 0; i < +row.slice(j, k); i++) out.push(""); j = k - 1; }
        else out.push(ch);
      }
      return out;
    });
  }
  function rowsFen(rows, rest) {
    const board = rows.map((row) => {
      let s = "", n = 0;
      for (const c of row) { if (!c) { n++; continue; } if (n) { s += n; n = 0; } s += c; }
      return s + (n ? n : "");
    }).join("/");
    return [board].concat(rest).join(" ");
  }
  class ExtraCastleGame extends Game {
    constructor(ff, v, prof) {
      super(ff, v, prof);
      this.after = [];          // fen after each swap, by move index (null for ordinary moves)
      const rows = rowsOf(this.startFen), R = rows.length;
      this.homes = { w: null, b: null };
      rows.forEach((row, i) => row.forEach((pc, f) => {
        if (pc !== "K" && pc !== "k") return;
        const side = pc === "K" ? "w" : "b", rook = side === "w" ? "R" : "r";
        const rooks = row.map((x, j) => (x === rook ? frToSq(j, R - 1 - i) : null)).filter(Boolean);
        this.homes[side] = { king: frToSq(f, R - 1 - i), rooks };
      }));
    }
    rights(side) {
      const h = this.homes[side];
      if (!h) return [];
      const touched = new Set();
      for (const m of this.moves) { const mv = parseMove(m); if (mv.from) touched.add(mv.from); if (mv.to) touched.add(mv.to); }
      if (touched.has(h.king)) return [];
      return h.rooks.filter((r) => !touched.has(r));
    }
    checkAt(fen) { const b = new this.ff.Board(this.prof.ev, fen); try { return b.isCheck(); } finally { b.delete(); } }
    swaps() {
      if (this._swaps) return this._swaps;
      const out = new Map();
      const me = this.turn(), h = this.homes[me];
      const fen = this.board.fen(), parts = fen.split(" ");
      if (h && !this.board.isCheck()) {
        const rows = rowsOf(fen), R = rows.length;
        const cell = (sq, g) => { const p = sqToFR(sq); return (g || rows)[R - 1 - p.r][p.f]; };
        const set = (g, sq, c) => { const p = sqToFR(sq); g[R - 1 - p.r][p.f] = c; };
        const K = me === "w" ? "K" : "k";
        for (const rsq of this.rights(me)) {
          const k = sqToFR(h.king), r = sqToFR(rsq), dir = r.f > k.f ? 1 : -1;
          let ok = cell(h.king) === K && cell(rsq) === (me === "w" ? "R" : "r");
          for (let f = k.f + dir; ok && f !== r.f; f += dir) if (cell(frToSq(f, k.r))) ok = false;
          // the King may not cross an attacked square (a flexible slide stops short of the first one)
          let reach = Math.abs(r.f - k.f) - 1;
          for (let f = k.f + dir, n = 1; ok && f !== r.f; f += dir, n++) {
            const g = rows.map((row) => row.slice());
            set(g, h.king, ""); set(g, frToSq(f, k.r), K);
            if (this.checkAt(rowsFen(g, parts.slice(1)))) { reach = n - 1; if (this.prof.custom !== "flexcastle") ok = false; break; }
          }
          if (!ok) continue;
          const them = me === "w" ? "b" : "w", full = +parts[5] || 1, rook = cell(rsq);
          const land = (kTo, rTo, uci) => {
            const g = rows.map((row) => row.slice());
            set(g, h.king, ""); set(g, rsq, ""); set(g, rTo, rook); set(g, kTo, K);
            if (this.checkAt(rowsFen(g, [me].concat(parts.slice(2))))) return;      // nor land in check
            out.set(uci, rowsFen(g, [them, parts[2] || "-", "-", String((+parts[4] || 0) + 1), String(me === "b" ? full + 1 : full)]));
          };
          if (this.prof.custom === "flexcastle") {
            for (let st = 1; st <= Math.min(4, reach); st++) {
              const kTo = frToSq(k.f + st * dir, k.r), rTo = frToSq(k.f + (st - 1) * dir, k.r);
              land(kTo, rTo, h.king + (st === 1 ? rsq : kTo));
            }
          } else land(rsq, h.king, h.king + rsq);
        }
      }
      this._swaps = out;
      return out;
    }
    legal() {
      if (!this._legal) this._legal = Array.from(new Set(this.board.legalMoves().split(" ").filter(Boolean).concat(Array.from(this.swaps().keys()))));
      return this._legal;
    }
    push(m) {
      const sw = this.swaps();
      if (sw.has(m)) {
        const mv = parseMove(m);
        this.board.setFen(sw.get(m));
        this.moves.push(m); this.sans.push(mv.to.charCodeAt(0) > mv.from.charCodeAt(0) ? "O-O" : "O-O-O");
        this.after[this.moves.length - 1] = sw.get(m);
      } else {
        super.push(m);
        this.after[this.moves.length - 1] = null;
      }
      this._legal = null; this._swaps = null;
    }
    pop() {
      if (!this.moves.length) return;
      if (!this.after.some(Boolean)) { super.pop(); this.after.length = this.moves.length; this._swaps = null; return; }
      // after a swap the engine's own move history starts there: replay from the start
      const moves = this.moves.slice(0, -1), after = this.after.slice(0, moves.length);
      this.board.setFen(this.startFen);
      moves.forEach((m, i) => { if (after[i]) this.board.setFen(after[i]); else this.board.push(m); });
      this.moves = moves; this.sans.pop(); this.after = after;
      this._legal = null; this._swaps = null;
    }
    enginePosition() {
      // the engine does not know this castling: give it the position after the last swap and the moves since
      let i = -1;
      this.after.forEach((f, j) => { if (f) i = j; });
      const rest = this.moves.slice(i + 1);
      return "fen " + (i < 0 ? this.startFen : this.after[i]) + (rest.length ? " moves " + rest.join(" ") : "");
    }
    result() {
      if (!this.board.legalMoves().trim() && this.swaps().size) return null;      // castling is still a move
      return super.result();
    }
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
  const CUSTOM_KINDS = ["checkless", "kamikaze", "rifle", "doublemove", "marseillais", "monster", "grid", "patrol", "benedict", "andernach", "circe", "relay", "madrasi", "swapcastle", "flexcastle", "monochrome", "progressive", "cheshire"];
  const FFISH_BASED_KINDS = ["swapcastle", "flexcastle"];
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

  function kingSq(g, k) {
    for (let i = 0; i < g.rows.length; i++) for (let f = 0; f < g.rows[i].length; f++) if (g.rows[i][f] === k) return frToSq(f, g.rows.length - 1 - i);
    return null;
  }

  // squares the piece on sq attacks, by orthodox chess movement (pawns: their two forward diagonals)
  const DIRS = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]] };
  const NJ = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  function attacksFrom(g, sq) {
    const pc = at(g, sq);
    if (!pc) return [];
    const t = pc.toLowerCase(), white = pc === pc.toUpperCase();
    const { f, r } = sqToFR(sq), out = [];
    const on = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
    const slide = (dirs) => { for (const [dx, dy] of dirs) { let x = f + dx, y = r + dy; while (on(x, y)) { out.push(frToSq(x, y)); if (g.rows[7 - y][x]) break; x += dx; y += dy; } } };
    if (t === "p") { const dy = white ? 1 : -1; for (const dx of [-1, 1]) if (on(f + dx, r + dy)) out.push(frToSq(f + dx, r + dy)); }
    else if (t === "n") { for (const [dx, dy] of NJ) if (on(f + dx, r + dy)) out.push(frToSq(f + dx, r + dy)); }
    else if (t === "k") { for (const [dx, dy] of DIRS.r.concat(DIRS.b)) if (on(f + dx, r + dy)) out.push(frToSq(f + dx, r + dy)); }
    else { if (t === "r" || t === "q") slide(DIRS.r); if (t === "b" || t === "q") slide(DIRS.b); }
    return out;
  }
  function colourOf(pc) { return pc ? (pc === pc.toUpperCase() ? "w" : "b") : null; }
  function attackersOf(g, sq, by) {
    // squares of side by's pieces that attack sq
    const out = [];
    for (let i = 0; i < 8; i++) for (let f = 0; f < 8; f++) {
      const pc = g.rows[i][f];
      if (!pc || colourOf(pc) !== by) continue;
      const from = frToSq(f, 7 - i);
      if (from !== sq && attacksFrom(g, from).includes(sq)) out.push(from);
    }
    return out;
  }
  const typeOf = (pc) => pc.replace("+", "").toLowerCase();
  // Madrasi: a piece (not a king) attacked by an enemy piece of its own type cannot move, capture or check
  function paralysed(g, sq) {
    const pc = at(g, sq);
    if (!pc || typeOf(pc) === "k") return false;
    const enemy = colourOf(pc) === "w" ? "b" : "w";
    return attackersOf(g, sq, enemy).some((a) => typeOf(at(g, a)) === typeOf(pc));
  }
  // Knight relay: a queen, rook, bishop or pawn defended by a friendly knight may also move like a knight
  function relayJumps(g, sq) {
    const pc = at(g, sq);
    if (!pc || !"qrbp".includes(typeOf(pc))) return [];
    const side = colourOf(pc);
    if (!attackersOf(g, sq, side).some((a) => typeOf(at(g, a)) === "n")) return [];
    const { f, r } = sqToFR(sq), out = [];
    for (const [dx, dy] of NJ) {
      const x = f + dx, y = r + dy;
      if (x < 0 || x > 7 || y < 0 || y > 7) continue;
      if (typeOf(pc) === "p" && (y === 0 || y === 7)) continue;      // a pawn never relays onto the first or last rank
      out.push(frToSq(x, y));
    }
    return out;
  }
  const cellOf = (sq) => { const p = sqToFR(sq); return (p.f >> 1) + "," + (p.r >> 1); };
  function circeHome(pc, sq) {
    // where a captured piece is reborn in Circe chess
    const t = pc.toLowerCase(), w = pc === pc.toUpperCase(), { f, r } = sqToFR(sq);
    const dark = (f + r) % 2 === 0, rank = w ? "1" : "8";
    if (t === "p") return sq[0] + (w ? "2" : "7");
    if (t === "q") return "d" + rank;
    if (t === "k") return null;
    const pair = { r: ["a", "h"], n: ["g", "b"], b: ["c", "f"] }[t];
    if (!pair) return null;
    // the file pair's squares on the home rank: pick the one with the capture square's colour
    for (const file of pair) { const s2 = file + rank, q = sqToFR(s2); if (((q.f + q.r) % 2 === 0) === dark) return s2; }
    return null;
  }

  // Monochromatic chess: every piece stays on the colour it started on. A Knight, which always changes colour,
  // makes two knight leaps instead (the first landing on an empty square), and so always lands on its own colour.
  const dark = (sq) => { const p = sqToFR(sq); return (p.f + p.r) % 2 === 0; };
  const sameColour = (a, b) => dark(a) === dark(b);
  function doubleLeaps(g, sq) {
    const { f, r } = sqToFR(sq), out = new Set();
    const on = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
    for (const [ax, ay] of NJ) {
      const mx = f + ax, my = r + ay;
      if (!on(mx, my) || g.rows[7 - my][mx]) continue;
      for (const [bx, by] of NJ) {
        const x = mx + bx, y = my + by;
        if (on(x, y) && !(x === f && y === r)) out.add(frToSq(x, y));
      }
    }
    return Array.from(out);
  }
  function monoAttacks(g, from, sq) {
    const pc = at(g, from);
    if (!pc || !sameColour(from, sq)) return false;
    if (typeOf(pc) === "n") return doubleLeaps(g, from).includes(sq);
    return attacksFrom(g, from).includes(sq);
  }

  class CustomGame {
    constructor(ff, v, prof) {
      this.ff = ff; this.v = v; this.prof = prof; this.kind = prof.custom;
      try { ff.loadVariantConfig(PSEUDO_INI); } catch (e) { /* loaded already */ }
      const nf = v.setup && v.setup.notation;
      const b = this.kind === "monster" && nf && nf.type === "fen" ? new ff.Board("chess", nf.value) : new ff.Board("chess");
      this.startFen = withSide(b.fen(), "w"); b.delete();
      if (this.kind === "cheshire") { const p0 = this.startFen.split(" "); p0[2] = "-"; this.startFen = p0.join(" "); }   // no castling
      this.fenNow = this.startFen;
      // turn state for the multi-move kinds (Marseillais, Monster)
      this.kingHome = { w: true, b: true };
      this.side = "w"; this.half = 0; this.doubles = []; this.epAvail = []; this.firstWasEp = false;
      this.series = 1; this.quiet = 0; this.dirty = false;     // Progressive chess: length of this turn, turns without a capture or pawn move
      this.moves = []; this.sans = []; this.stack = [];
      this.ply = 0;           // sub-moves made (double-move chess counts every half of a turn)
      this.over = null;       // result fixed by a capture of the king
      this._legal = null;
      this.pools = {};
      this.namer = (t) => t.replace("+", "").toUpperCase();
    }
    std(fen) { return this.acquire("chess", fen); }
    acquire(name, fen) {
      // creating an ffish board costs milliseconds, re-using one with setFen costs microseconds
      const pool = this.pools[name] || (this.pools[name] = []);
      const b = pool.pop() || new this.ff.Board(name);
      b.setFen(fen);
      b._pool = name;
      return b;
    }
    release(b) { if (b) this.pools[b._pool].push(b); }
    attacked(fen, side) { const b = this.std(withSide(fen, side)); try { return b.isCheck(); } finally { this.release(b); } }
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
        } finally { this.release(b); }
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
        } finally { this.release(b); }
        return out;
      }
      if (this.kind === "rifle") {
        const b = this.std(fen);
        const ps = this.acquire(PSEUDO, withSide(fen, me));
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
        } finally { this.release(b); this.release(ps); }
        return out;
      }
      if (this.kind === "relay") {
        const fen0 = withSide(fen, me), g0 = fenGrid(fen0);          // no en passant in knight relay chess
        for (const [u, f0] of this.pseudoAfter(fen0, me)) {
          const mv = parseMove(u);
          const mover = at(g0, mv.from), target = at(g0, mv.to);
          if (target && (typeOf(mover) === "n" || typeOf(target) === "n")) continue;   // knights neither capture nor are captured
          if (this.isCastle(g0, u) && this.castleSquares(u).some((q) => this.kingAttacked(g0, me, q))) continue;
          const g = fenGrid(f0); g.parts[3] = "-";
          if (!this.kingAttacked(g, me)) out.set(u, gridFen(g));
        }
        for (let i = 0; i < 8; i++) for (let f = 0; f < 8; f++) {
          const pc = g0.rows[i][f];
          if (!pc || colourOf(pc) !== me) continue;
          const from = frToSq(f, 7 - i);
          for (const to of relayJumps(g0, from)) {
            const target = at(g0, to);
            if (target && (colourOf(target) === me || typeOf(target) === "n" || typeOf(target) === "k")) continue;
            const u = from + to;
            if (out.has(u)) continue;
            const g = fenGrid(fen0);
            put(g, from, ""); put(g, to, pc);
            g.parts[1] = them; g.parts[3] = "-";
            g.parts[4] = target || typeOf(pc) === "p" ? "0" : String(+g.parts[4] + 1);
            if (me === "b") g.parts[5] = String(+g.parts[5] + 1);
            fixCastling(g);
            if (!this.kingAttacked(g, me)) out.set(u, gridFen(g));
          }
        }
        return out;
      }
      if (this.kind === "madrasi") {
        const g0 = fenGrid(fen);
        for (const [u, f0] of this.pseudoAfter(fen, me)) {
          const mv = parseMove(u);
          if (paralysed(g0, mv.from)) continue;                                           // a frozen piece cannot move
          if (this.isCastle(g0, u)) {
            const rookSq = (mv.to[0] === "g" ? "h" : "a") + mv.from[1];
            if (paralysed(g0, rookSq) || this.castleSquares(u).some((q) => this.kingAttacked(g0, me, q))) continue;
          }
          if (!this.kingAttacked(fenGrid(f0), me)) out.set(u, f0);
        }
        return out;
      }
      if (this.kind === "grid" || this.kind === "patrol" || this.kind === "circe") {
        const g0 = fenGrid(fen);
        for (const [u, f0] of this.pseudoAfter(fen, me)) {
          const mv = parseMove(u);
          if (this.kind === "grid" && cellOf(mv.from) === cellOf(mv.to)) continue;            // every move crosses a grid line
          const target = at(g0, mv.to), mover = at(g0, mv.from);
          const ep = !target && mover.toLowerCase() === "p" && mv.from[0] !== mv.to[0];
          const capture = !!target || ep;
          if (this.kind === "patrol" && capture && !attackersOf(g0, mv.from, me).length) continue;   // only a guarded piece may capture
          if (this.isCastle(g0, u)) {
            const sqs = this.castleSquares(u);
            if (sqs.some((q) => this.kingAttacked(g0, me, q))) continue;                     // not out of, through or into check
          }
          let f = f0;
          if (this.kind === "circe" && capture) {
            const g = fenGrid(f0);
            const lost = ep ? (me === "w" ? "p" : "P") : target;
            const at2 = ep ? mv.to[0] + mv.from[1] : mv.to;
            const home = circeHome(lost, at2);
            if (home && !at(g, home)) {
              put(g, home, lost);
              const kSide = colourOf(lost), kHome = kSide === "w" ? "e1" : "e8";
              if (lost.toLowerCase() === "r" && this.kingHome[kSide] && at(g, kHome) === (kSide === "w" ? "K" : "k")) {
                const flag = home[0] === "a" ? "Q" : "K";
                const fl = kSide === "w" ? flag : flag.toLowerCase();
                const c = g.parts[2] === "-" ? "" : g.parts[2];
                if (!c.includes(fl)) g.parts[2] = "KQkq".split("").filter((x) => (c + fl).includes(x)).join("");
              }
            }
            f = gridFen(g);
          }
          if (!this.kingAttacked(fenGrid(f), me)) out.set(u, f);
        }
        return out;
      }
      if (this.kind === "monochrome") {
        const g0 = fenGrid(fen);
        for (const [u, f0] of this.pseudoAfter(fen, me)) {
          const mv = parseMove(u);
          if (!mv.from || !sameColour(mv.from, mv.to)) continue;                 // a piece never changes colour
          if (this.isCastle(g0, u)) {
            if (mv.to[0] === "c") continue;                                       // queenside, the Rook would change colour
            if (this.castleSquares(u).some((q) => this.kingAttacked(g0, me, q))) continue;
          }
          if (!this.kingAttacked(fenGrid(f0), me)) out.set(u, f0);
        }
        const N = me === "w" ? "N" : "n";
        for (let i = 0; i < 8; i++) for (let fl = 0; fl < 8; fl++) {
          if (g0.rows[i][fl] !== N) continue;
          const from = frToSq(fl, 7 - i);
          for (const to of doubleLeaps(g0, from)) {
            const target = at(g0, to);
            if (target && colourOf(target) === me) continue;
            const g = fenGrid(fen);
            put(g, from, ""); put(g, to, N);
            g.parts[1] = me === "w" ? "b" : "w"; g.parts[3] = "-";
            g.parts[4] = target ? "0" : String((+g.parts[4] || 0) + 1);
            if (me === "b") g.parts[5] = String((+g.parts[5] || 1) + 1);
            fixCastling(g);
            if (!this.kingAttacked(g, me)) out.set(from + to, gridFen(g));
          }
        }
        return out;
      }
      if (this.kind === "benedict") {
        const g0 = fenGrid(fen);
        for (const [u, f0] of this.pseudoAfter(fen, me)) {
          const mv = parseMove(u);
          const mover = at(g0, mv.from);
          if (at(g0, mv.to) || (mover.toLowerCase() === "p" && mv.from[0] !== mv.to[0])) continue;   // no captures at all
          const g = fenGrid(f0);
          // castling: only the king counts as having moved
          for (const q of attacksFrom(g, mv.to)) {
            const pc = at(g, q);
            if (pc && colourOf(pc) === them) put(g, q, me === "w" ? pc.toUpperCase() : pc.toLowerCase());
          }
          g.parts[3] = "-";
          fixCastling(g);
          out.set(u, gridFen(g));
        }
        return out;
      }
      if (this.kind === "andernach") {
        const b = this.std(fen);
        try {
          const g0 = fenGrid(fen);
          for (const m of b.legalMoves().split(" ").filter(Boolean)) {
            const mv = parseMove(m);
            const mover = at(g0, mv.from);
            const capture = b.isCapture(m);
            b.push(m);
            let f = b.fen();
            b.pop();
            if (capture && mover.toLowerCase() !== "k") {
              const g = fenGrid(f);
              const pc = at(g, mv.to);                              // after promotion, if any
              put(g, mv.to, me === "w" ? pc.toLowerCase() : pc.toUpperCase());
              g.parts[3] = "-";
              fixCastling(g);
              f = gridFen(g);
              if (this.attacked(f, me)) continue;                   // the turned piece may not check its old king
            }
            out.set(m, f);
          }
        } finally { this.release(b); }
        return out;
      }
      if (this.kind === "cheshire") {
        // Cheshire Cat: every square a piece leaves vanishes; nothing may land there, but pieces and checks pass over it.
        // An unmoved King may move like a Queen, once.
        const gone = this.vanished();
        const b = this.std(fen);
        try {
          for (const m of b.legalMoves().split(" ").filter(Boolean)) {
            if (gone.has(parseMove(m).to)) continue;
            b.push(m); out.set(m, b.fen()); b.pop();
          }
        } finally { this.release(b); }
        if (this.kingHome[me]) {
          const g0 = fenGrid(fen), K = me === "w" ? "K" : "k", from = kingSq(g0, K);
          if (from) {
            const { f, r } = sqToFR(from);
            for (const [dx, dy] of DIRS.r.concat(DIRS.b)) {
              for (let x = f + dx, y = r + dy; x >= 0 && x < 8 && y >= 0 && y < 8; x += dx, y += dy) {
                const to = frToSq(x, y), target = at(g0, to);
                if (target && colourOf(target) === me) break;
                if (!gone.has(to) && !out.has(from + to)) {
                  const g = fenGrid(fen);
                  put(g, from, ""); put(g, to, K);
                  g.parts[1] = them; g.parts[2] = "-"; g.parts[3] = "-";
                  g.parts[4] = target ? "0" : String((+g.parts[4] || 0) + 1);
                  if (me === "b") g.parts[5] = String((+g.parts[5] || 1) + 1);
                  const f2 = gridFen(g);
                  if (!this.attacked(f2, me)) out.set(from + to, f2);
                }
                if (target) break;
              }
            }
          }
        }
        return out;
      }
      if (this.kind === "progressive") {
        // Italian rules: turn n is n moves; a check may be given only by the last move of the turn
        const last = this.half === this.series - 1;
        const b = this.std(withSide(fen, me));
        try {
          for (const m of b.legalMoves().split(" ").filter(Boolean)) { b.push(m); out.set(m, b.fen()); b.pop(); }
        } finally { this.release(b); }
        if (this.half === 0) for (const [u, f] of this.epMoves(fen, me)) if (!this.attacked(f, me)) out.set(u, f);   // en passant: first move only
        if (!last) for (const [u, f] of Array.from(out)) if (this.attacked(f, them)) out.delete(u);
        return out;
      }
      if (this.kind === "marseillais") {
        const b = this.std(withSide(fen, me));
        try {
          for (const m of b.legalMoves().split(" ").filter(Boolean)) { b.push(m); out.set(m, b.fen()); b.pop(); }
        } finally { this.release(b); }
        // en passant: only with the first move of a turn, or with the second when the first was also en passant
        if (this.half === 0 || this.firstWasEp) for (const [u, f] of this.epMoves(fen, me)) if (!this.attacked(f, me)) out.set(u, f);
        return out;
      }
      if (this.kind === "monster") {
        const cand = this.pseudoMoves(fen, me);
        if (me === "w" && this.half === 0) {
          for (const [u, f] of this.epMoves(fen, me)) cand.set(u, f);
          // White may stand in check after its first move if some second move leaves the king safe (or takes Black's king)
          for (const [u, f] of cand) {
            const bk = kingSq(fenGrid(f), "k");
            if (!bk) { out.set(u, f); continue; }
            for (const f2 of this.pseudoMoves(f, "w").values()) {
              if (!kingSq(fenGrid(f2), "k") || !this.attacked(f2, "w")) { out.set(u, f); break; }
            }
          }
        } else if (me === "w") {
          for (const [u, f] of cand) if (!kingSq(fenGrid(f), "k") || !this.attacked(f, "w")) out.set(u, f);
        } else {
          for (const [u, f] of this.epMoves(fen, me)) cand.set(u, f);
          const g0 = fenGrid(fen), k0 = kingSq(g0, "k");
          for (const [u, f] of cand) {
            const mv = parseMove(u);
            if (mv.from === k0 && Math.abs(mv.from.charCodeAt(0) - mv.to.charCodeAt(0)) === 2) {
              // castling: not out of, or through, a square White could reach with its two moves
              const via = String.fromCharCode((mv.from.charCodeAt(0) + mv.to.charCodeAt(0)) / 2) + mv.from[1];
              if (this.whiteCanCapture(fen, k0) || this.whiteCanCapture(this.kingTo(fen, k0, via), via)) continue;
            }
            const k = kingSq(fenGrid(f), "k");
            if (k && !this.whiteCanCapture(f, k)) out.set(u, f);
          }
        }
        return out;
      }
      if (this.kind === "doublemove") {
        const b = this.acquire(PSEUDO, withSide(fen, me));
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
        } finally { this.release(b); }
        return out;
      }
      return out;
    }
    pseudoMoves(fen, side) {
      // every move by side's pieces with no regard to check: Map(uci -> fen after)
      const out = new Map();
      const b = this.acquire(PSEUDO, withSide(fen, side));
      try {
        for (const m of b.legalMoves().split(" ").filter(Boolean)) { b.push(m); out.set(m, withSide(b.fen(), side)); b.pop(); }
      } finally { this.release(b); }
      return out;
    }
    pseudoAfter(fen, me) {
      // pseudo-legal moves for an alternating game: Map(uci -> fen after, other side to move)
      const out = new Map();
      const b = this.acquire(PSEUDO, withSide(fen, me, true));
      try { for (const m of b.legalMoves().split(" ").filter(Boolean)) { b.push(m); out.set(m, b.fen()); b.pop(); } } finally { this.release(b); }
      return out;
    }
    isCastle(g, uci) { const mv = parseMove(uci); const pc = mv.from && at(g, mv.from); return !!pc && pc.toLowerCase() === "k" && Math.abs(mv.from.charCodeAt(0) - mv.to.charCodeAt(0)) === 2; }
    castleSquares(uci) { const mv = parseMove(uci); const via = String.fromCharCode((mv.from.charCodeAt(0) + mv.to.charCodeAt(0)) / 2) + mv.from[1]; return [mv.from, via, mv.to]; }
    // is side's king attacked, by this variant's idea of an attack?
    kingAttacked(g, side, ksq) {
      const them = side === "w" ? "b" : "w";
      ksq = ksq || kingSq(g, side === "w" ? "K" : "k");
      if (!ksq) return false;
      if (this.kind === "monochrome") {
        for (let i = 0; i < 8; i++) for (let f = 0; f < 8; f++) {
          const pc = g.rows[i][f];
          if (pc && colourOf(pc) === them && monoAttacks(g, frToSq(f, 7 - i), ksq)) return true;
        }
        return false;
      }
      let att = attackersOf(g, ksq, them);
      if (this.kind === "grid") att = att.filter((a) => cellOf(a) !== cellOf(ksq));
      if (this.kind === "patrol") att = att.filter((a) => attackersOf(g, a, them).length > 0);
      if (this.kind === "madrasi") att = att.filter((a) => !paralysed(g, a));
      if (this.kind === "relay") {
        att = att.filter((a) => typeOf(at(g, a)) !== "n");                 // knights never give check
        for (let i = 0; i < 8 && !att.length; i++) for (let f = 0; f < 8; f++) {
          const pc = g.rows[i][f];
          if (pc && colourOf(pc) === them && relayJumps(g, frToSq(f, 7 - i)).includes(ksq)) { att.push(frToSq(f, 7 - i)); break; }
        }
      }
      return att.length > 0;
    }
    whiteCanCapture(fen, sq) {
      // Monster chess check: could White take the piece on sq with one or two moves?
      const first = this.pseudoMoves(fen, "w");
      for (const u of first.keys()) if (parseMove(u).to === sq) return true;
      for (const f of first.values()) {
        if (at(fenGrid(f), sq) !== at(fenGrid(fen), sq)) continue;
        const b = this.acquire(PSEUDO, withSide(f, "w"));
        try { for (const u of b.legalMoves().split(" ")) if (u && parseMove(u).to === sq) return true; } finally { this.release(b); }
      }
      return false;
    }
    kingTo(fen, from, to) { const g = fenGrid(fen); const k = at(g, from); put(g, from, ""); put(g, to, k); return gridFen(g); }
    epMoves(fen, me) {
      // en passant against pawns the opponent pushed two squares during its last turn and has not moved since
      const out = new Map();
      const g = fenGrid(fen), mine = me === "w" ? "P" : "p", dir = me === "w" ? 1 : -1;
      for (const e of this.epAvail) {
        if (at(g, e.sq) !== e.pc || at(g, e.t)) continue;
        const p = sqToFR(e.sq);
        for (const df of [-1, 1]) {
          const f = p.f + df;
          if (f < 0 || f > 7) continue;
          const from = frToSq(f, p.r);
          if (at(g, from) !== mine) continue;
          const g2 = fenGrid(fen);
          put(g2, from, ""); put(g2, e.sq, ""); put(g2, e.t, mine);
          g2.parts[3] = "-"; g2.parts[4] = "0";
          const tr = sqToFR(e.t);
          if (tr.r - p.r !== dir) continue;
          out.set(from + e.t, gridFen(g2));
        }
      }
      return out;
    }
    afterMulti(m, before, me) {
      const them = me === "w" ? "b" : "w";
      const mv = parseMove(m), g0 = fenGrid(before);
      const piece = mv.from ? at(g0, mv.from) : "";
      const isEp = !!piece && piece.toLowerCase() === "p" && mv.from[0] !== mv.to[0] && !at(g0, mv.to);
      if (piece && piece.toLowerCase() === "p" && Math.abs(sqToFR(mv.to).r - sqToFR(mv.from).r) === 2) {
        this.doubles = this.doubles.concat([{ sq: mv.to, pc: piece, t: mv.from[0] + ((sqToFR(mv.from).r + sqToFR(mv.to).r) / 2 + 1) }]);
      }
      const bare = (f) => { const p = f.split(" "); p[3] = "-"; return p.join(" "); };
      this.fenNow = bare(this.fenNow);
      const switchSide = () => {
        this.epAvail = this.doubles; this.doubles = []; this.firstWasEp = false;
        this.side = them; this.half = 0; this.fenNow = withSide(this.fenNow, them);
      };
      this._legal = null;
      if (this.kind === "progressive") {
        if (piece.toLowerCase() === "p" || at(g0, mv.to) || isEp) this.dirty = true;
        this.half++;
        if (this.half >= this.series) {
          this.quiet = this.dirty ? 0 : this.quiet + 1; this.dirty = false;
          this.series++;
          switchSide();
        } else this.fenNow = withSide(this.fenNow, me);
        return;
      }
      if (this.kind === "monster") {
        if (!kingSq(fenGrid(this.fenNow), "k")) { this.over = { winner: "w", reason: "King captured" }; this.fenNow = withSide(this.fenNow, them); return; }
        if (me === "w" && this.half === 0) { this.half = 1; this.fenNow = withSide(this.fenNow, "w"); this.epAvail = []; return; }
        switchSide();
        return;
      }
      // Marseillais: White's first turn is one move; a check with the first move ends the turn
      const twoMoves = !(me === "w" && this.ply === 1);
      if (this.half === 0 && twoMoves && !this.attacked(this.fenNow, them)) {
        this.half = 1; this.firstWasEp = isEp; this.fenNow = withSide(this.fenNow, me);
        if (!this.gen().size) switchSide();             // no second move to make: the turn simply ends
        this._legal = null;
        return;
      }
      switchSide();
    }
    legalMap() { if (!this._legal) this._legal = this.gen(); return this._legal; }
    legal() { return Array.from(this.legalMap().keys()); }
    isLegal(m) { return this.legalMap().has(m); }
    push(m) {
      const map = this.legalMap();
      if (!map.has(m)) throw new Error("illegal move " + m + " after " + (this.moves.join(" ") || "the start"));
      this.stack.push({ fen: this.fenNow, ply: this.ply, over: this.over, side: this.side, half: this.half, doubles: this.doubles, epAvail: this.epAvail, firstWasEp: this.firstWasEp, kingHome: this.kingHome, series: this.series, quiet: this.quiet, dirty: this.dirty });
      const before = this.fenNow, me = this.turn();
      this.fenNow = map.get(m);
      this.ply++;
      if (this.multi()) this.afterMulti(m, before, me);
      { const pc = parseMove(m).from && at(fenGrid(before), parseMove(m).from); if (pc && pc.toLowerCase() === "k") this.kingHome = Object.assign({}, this.kingHome, { [me]: false }); }
      this.moves.push(m);
      const mv = parseMove(m);
      this.sans.push(mv.from && mv.to ? mv.from + (fenGrid(before) && at(fenGrid(before), mv.to) ? "x" : "-") + mv.to : m);
      if ((this.kind === "doublemove" || this.kind === "benedict") && !/k/i.test(this.fenNow.split(" ")[0].replace(me === "w" ? /[A-Z]/g : /[a-z]/g, ""))) {
        this.over = { winner: me, reason: this.kind === "benedict" ? "King turned" : "King captured" };
      }
      this._legal = null;
    }
    pop() {
      const s = this.stack.pop(); if (!s) return;
      this.fenNow = s.fen; this.ply = s.ply; this.over = s.over;
      this.side = s.side; this.half = s.half; this.doubles = s.doubles; this.epAvail = s.epAvail; this.firstWasEp = s.firstWasEp; this.kingHome = s.kingHome;
      this.series = s.series; this.quiet = s.quiet; this.dirty = s.dirty;
      this.moves.pop(); this.sans.pop(); this._legal = null;
    }
    fen() { return this.fenNow; }
    multi() { return this.kind === "marseillais" || this.kind === "monster" || this.kind === "progressive"; }
    // Where a turn has several moves, which one is next: { step, of } (the play board shows "move 2 of 3")
    turnStep() { return this.kind === "progressive" ? { step: this.half + 1, of: this.series } : null; }
    turn() {
      if (this.multi()) return this.side;
      return this.kind === "doublemove" ? this.sideOf(this.ply) : (this.fenNow.split(" ")[1] === "b" ? "b" : "w");
    }
    inCheck() {
      if (this.kind === "doublemove" || this.kind === "benedict") return false;
      if (["grid", "patrol", "circe", "relay", "madrasi", "monochrome"].includes(this.kind)) return this.kingAttacked(fenGrid(this.fenNow), this.turn());
      if (this.kind === "monster" && this.side === "b") {
        const k = kingSq(fenGrid(this.fenNow), "k");
        return !!k && this.whiteCanCapture(this.fenNow, k);
      }
      return this.attacked(this.fenNow, this.turn());
    }
    checkSquares() {
      if (!this.inCheck()) return [];
      const g = fenGrid(this.fenNow), k = this.turn() === "w" ? "K" : "k";
      for (let i = 0; i < 8; i++) for (let f = 0; f < 8; f++) if (g.rows[i][f] === k) return [frToSq(f, 7 - i)];
      return [];
    }
    result() {
      if (this.over) return this.over;
      if (this.legal().length) {
        if (this.multi()) {
          // two moves a turn changes which endings can still be won: only bare kings are a dead draw (Marseillais)
          if (this.kind === "marseillais" && this.fenNow.split(" ")[0].replace(/[^a-zA-Z]/g, "").length === 2) return { winner: "draw", reason: "Not enough material" };
          if (this.kind === "progressive") {
            if (this.fenNow.split(" ")[0].replace(/[^a-zA-Z]/g, "").length === 2) return { winner: "draw", reason: "Not enough material" };
            if (this.quiet >= 10) return { winner: "draw", reason: "Ten turns without a capture or pawn move" };
          }
          return null;
        }
        const b = this.std(this.kind === "doublemove" ? withSide(this.fenNow, this.turn()) : this.fenNow);
        try {
          if (this.kind !== "benedict" && b.isInsufficientMaterial()) return { winner: "draw", reason: "Not enough material" };
          if (b.halfmoveClock() >= 100) return { winner: "draw", reason: "Fifty-move rule" };
        } catch (e) { /* positions after kamikaze captures can be unusual; keep playing */ } finally { this.release(b); }
        return null;
      }
      if (this.inCheck()) return { winner: this.turn() === "w" ? "b" : "w", reason: "Checkmate" };
      return { winner: "draw", reason: "Stalemate" };
    }
    vanished() { const s = new Set(); if (this.kind === "cheshire") for (const m of this.moves) { const f = parseMove(m).from; if (f) s.add(f); } return s; }
    position() {
      const p = parseFen(this.fenNow, 8);
      const grid = Array.from({ length: 8 }, () => Array(8).fill(null));
      for (const [k, cell] of p.cells) { const [f, r] = k.split(",").map(Number); grid[r][f] = { p: cell.t.toUpperCase(), c: cell.c }; }
      const out = { grid, hand: { w: [], b: [] }, handRaw: { w: [], b: [] } };
      if (this.kind === "cheshire") out.vanished = Array.from(this.vanished());     // the play board draws these as holes
      return out;
    }
    delete() { for (const k of Object.keys(this.pools)) for (const b of this.pools[k]) { try { b.delete(); } catch (e) { /* ignore */ } } this.pools = {}; }
  }

  async function newGame(v, opts) {
    opts = opts || {};
    const prof = profile(v);
    if (prof.mode !== "enforced") return new FreeGame(v, prof, opts.placement);
    const ff = await load();
    if (FFISH_BASED_KINDS.includes(prof.custom)) return new ExtraCastleGame(ff, v, prof);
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
      eng.send("position " + (game.enginePosition ? game.enginePosition() : "fen " + game.startFen + (game.moves.length ? " moves " + game.moves.join(" ") : "")));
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
    // material, plus a small pull toward the centre so quiet positions still get a sensible plan
    const centre = (fen) => {
      const p = parseFen(fen, 8);
      let s = 0;
      for (const [k, cell] of p.cells) {
        const t = cell.t.replace("+", "").toLowerCase();
        if (t === "k") continue;
        const [f, r] = k.split(",").map(Number);
        const c = 3.5 - Math.max(Math.abs(f - 3.5), Math.abs(r - 3.5));
        const adv = t === "p" ? (cell.c === "w" ? r - 1 : 6 - r) * 0.03 : 0;
        s += (cell.c === me ? 1 : -1) * (c * 0.04 + adv);
      }
      return s;
    };
    const score = () => {
      const r = game.result();
      if (r) return r.winner === "draw" ? 0 : (r.winner === me ? 1000 : -1000);
      const f = game.fen();
      return material(f, 8, me) + centre(f);
    };
    const first = root.map((m) => { game.push(m); const s = score(); game.pop(); return { m, s, d: s }; });
    first.sort((x, y) => y.s - x.s);
    const deep = L.depth >= 4 ? first.length : (L.depth >= 2 ? 8 : 0);
    for (const it of first.slice(0, deep)) {
      if (Date.now() > deadline) break;
      game.push(it.m);
      if (!game.result() && game.turn() !== me) {
        // the opponent answers with its best reply (one ply, by the same score)
        let worst = Infinity;
        for (const r of game.legal()) {
          game.push(r);
          const v = score();
          game.pop();
          if (v < worst) worst = v;
          if (Date.now() > deadline) break;
        }
        if (worst !== Infinity) it.d = worst;
      }
      game.pop();
    }
    const pool = first.map((x) => ({ m: x.m, v: x.d + (Math.random() - 0.5) * 2 * Math.max(L.noise, 0.02) }));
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
