/* Moonshot #4: Play Mode (#/play/<id>) — 2D & 3D, Hotseat & Human-Level Bot, ffish-es6 lazy loader */
(function (global) {
  "use strict";

  const FFISH_CDN = "https://cdn.jsdelivr.net/npm/ffish-es6@0.7.10/ffish.js";
  const PIECE_VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, A: 750, C: 820, K: 20000, F: 200, E: 220, G: 360, S: 310, L: 280, M: 300 };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function sqName(f, r) { return String.fromCharCode(97 + f) + (r + 1); }
  function parseSq(sq) {
    const m = /^([a-z])(\d+)$/.exec(sq || "");
    return m ? { f: m[1].charCodeAt(0) - 97, r: parseInt(m[2], 10) - 1 } : null;
  }

  function isGridPlayable(v) {
    const b0 = v && v.equipment && v.equipment.boards && v.equipment.boards[0];
    return !!(b0 && (b0.shape === "square" || b0.shape === "points") && b0.files >= 3 && b0.ranks >= 3 && b0.files <= 12 && b0.ranks <= 12);
  }

  function inferRuleProfile(v) {
    const id = v.id;
    const playCfg = v.play || {};
    const mode = playCfg.mode || (isGridPlayable(v) && v.equipment.players.max <= 2 ? "enforced" : "free");
    return {
      mode: isGridPlayable(v) ? mode : "free",
      engineVariant: playCfg.engine_variant || null,
      config: playCfg.config || null,
      atomic: id === "atomic",
      koth: id === "king-of-the-hill",
      threeCheck: id === "three-check",
      antichess: id === "antichess",
      racingKings: id === "racing-kings",
      extinction: id === "extinction-chess",
      knightmate: id === "knightmate",
      berolina: id === "berolina-chess",
      duck: id === "duck-chess",
      monster: id === "monster-chess",
      marseillais: id === "marseillais-chess",
      progressive: id === "progressive-chess",
      andernach: id === "andernach-chess",
      circe: id === "circe-chess",
      coregal: id === "co-regal-chess",
      gridChess: id === "grid-chess",
      magnetic: id === "magnetic-chess",
      cheshire: id === "cheshire-cat-chess",
      noCheck: id === "duck-chess" || id === "antichess" || id === "extinction-chess" || id === "fog-of-war-paper" || id === "dark-chess",
      drops: id === "crazyhouse" || id === "shogi" || id === "mini-shogi" || id === "hostage-chess",
      noDoublePawn: id === "los-alamos" || id === "los-alamos-chess" || id === "gardner-minichess" || id === "microchess" || id === "shatranj" || id === "makruk" || id === "sittuyin" || id === "silverman-4x5" || id === "hexapawn",
      noCastling: id === "los-alamos" || id === "los-alamos-chess" || id === "gardner-minichess" || id === "microchess" || id === "antichess" || id === "racing-kings" || id === "shatranj" || id === "makruk" || id === "sittuyin" || id === "legan-chess" || id === "no-castling-chess" || id === "silverman-4x5" || id === "hexapawn" || id === "charge-of-the-light-brigade" || id === "transcendental-chess" || id === "pre-chess" || id === "monster-chess",
      blackStarts: id === "dunsanys-chess",
    };
  }

  function createGameState(v) {
    const b0 = (v.equipment && v.equipment.boards && v.equipment.boards[0]) || { files: 8, ranks: 8, shape: "square" };
    const files = Math.min(12, Math.max(3, b0.files || 8));
    const ranks = Math.min(12, Math.max(3, b0.ranks || 8));
    const rules = inferRuleProfile(v);
    const grid = Array.from({ length: ranks }, () => Array(files).fill(null));
    const pl = (v.setup && v.setup.placement) || [];
    for (const item of pl) {
      const pos = parseSq(item.sq);
      if (pos && pos.f >= 0 && pos.f < files && pos.r >= 0 && pos.r < ranks) {
        grid[pos.r][pos.f] = { p: item.p, c: item.c, moved: false };
      }
    }
    return {
      variant: v,
      files,
      ranks,
      rules,
      grid,
      turn: rules.blackStarts ? "b" : "w",
      duckPhase: false,
      duckPrev: null,
      vanished: {},
      movesLeft: rules.monster ? 2 : 1,
      turnSeq: 1,
      checksGiven: { w: 0, b: 0 },
      pockets: { w: [], b: [] },
      epSq: null,
      lastMove: null,
      history: [],
      result: null, // { winner: "w"|"b"|"draw", reason: "..." }
    };
  }

  function cloneState(st) {
    return {
      variant: st.variant,
      files: st.files,
      ranks: st.ranks,
      rules: st.rules,
      grid: st.grid.map((row) => row.map((cell) => (cell ? { p: cell.p, c: cell.c, moved: cell.moved } : null))),
      turn: st.turn,
      duckPhase: st.duckPhase,
      duckPrev: st.duckPrev ? { f: st.duckPrev.f, r: st.duckPrev.r } : null,
      vanished: Object.assign({}, st.vanished || {}),
      movesLeft: st.movesLeft || 1,
      turnSeq: st.turnSeq || 1,
      checksGiven: { w: st.checksGiven.w, b: st.checksGiven.b },
      pockets: { w: st.pockets.w.slice(), b: st.pockets.b.slice() },
      epSq: st.epSq ? { f: st.epSq.f, r: st.epSq.r } : null,
      lastMove: st.lastMove ? Object.assign({}, st.lastMove) : null,
      history: st.history.slice(),
      result: st.result ? Object.assign({}, st.result) : null,
    };
  }

  function inBounds(st, f, r) { return f >= 0 && f < st.files && r >= 0 && r < st.ranks; }

  function findRoyal(st, color) {
    const targetP = st.rules.knightmate ? "N" : "K";
    for (let r = 0; r < st.ranks; r++) {
      for (let f = 0; f < st.files; f++) {
        const cell = st.grid[r][f];
        if (cell && cell.c === color && cell.p === targetP) return { f, r };
      }
    }
    return null;
  }

  function pseudoMovesForSquare(st, f, r, forAttack) {
    const cell = st.grid[r][f];
    if (!cell) return [];
    const { p, c } = cell;
    const opp = c === "w" ? "b" : "w";
    const moves = [];
    const addSlide = (dirs, maxStep) => {
      for (const [df, dr] of dirs) {
        for (let step = 1; step <= (maxStep || 12); step++) {
          const nf = f + df * step, nr = r + dr * step;
          if (!inBounds(st, nf, nr)) break;
          const t = st.grid[nr][nf];
          if (!t) {
            moves.push({ from: { f, r }, to: { f: nf, r: nr }, capture: false });
          } else {
            if (t.c === opp) moves.push({ from: { f, r }, to: { f: nf, r: nr }, capture: true });
            break;
          }
        }
      }
    };
    const addLeaps = (offsets) => {
      for (const [df, dr] of offsets) {
        const nf = f + df, nr = r + dr;
        if (!inBounds(st, nf, nr)) continue;
        const t = st.grid[nr][nf];
        if (!t || t.c === opp) moves.push({ from: { f, r }, to: { f: nf, r: nr }, capture: !!t });
      }
    };
    const ORTH = [[1,0],[-1,0],[0,1],[0,-1]];
    const DIAG = [[1,1],[1,-1],[-1,1],[-1,-1]];
    const KNIGHT = [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];

    if (p === "P") {
      const dir = c === "w" ? 1 : -1;
      const startRank = c === "w" ? 1 : st.ranks - 2;
      const promoRank = c === "w" ? st.ranks - 1 : 0;
      if (st.rules.berolina) {
        // Berolina: step diagonally forward, capture straight forward
        if (!forAttack) {
          for (const df of [-1, 1]) {
            const nf = f + df, nr = r + dir;
            if (inBounds(st, nf, nr) && !st.grid[nr][nf]) {
              moves.push({ from: { f, r }, to: { f: nf, r: nr }, capture: false, promo: nr === promoRank });
              if (!st.rules.noDoublePawn && r === startRank) {
                const nf2 = f + df * 2, nr2 = r + dir * 2;
                if (inBounds(st, nf2, nr2) && !st.grid[nr2][nf2]) {
                  moves.push({ from: { f, r }, to: { f: nf2, r: nr2 }, capture: false, doubleStep: true });
                }
              }
            }
          }
        }
        const cf = f, cr = r + dir;
        if (inBounds(st, cf, cr)) {
          const t = st.grid[cr][cf];
          if (forAttack || (t && t.c === opp)) moves.push({ from: { f, r }, to: { f: cf, r: cr }, capture: true, promo: cr === promoRank });
        }
      } else {
        if (!forAttack) {
          const nr = r + dir;
          if (inBounds(st, f, nr) && !st.grid[nr][f]) {
            moves.push({ from: { f, r }, to: { f, r: nr }, capture: false, promo: nr === promoRank });
            if (!st.rules.noDoublePawn && r === startRank) {
              const nr2 = r + dir * 2;
              if (inBounds(st, f, nr2) && !st.grid[nr2][f]) {
                moves.push({ from: { f, r }, to: { f, r: nr2 }, capture: false, doubleStep: true });
              }
            }
          }
        }
        for (const df of [-1, 1]) {
          const nf = f + df, nr = r + dir;
          if (!inBounds(st, nf, nr)) continue;
          const t = st.grid[nr][nf];
          if (forAttack || (t && t.c === opp)) {
            moves.push({ from: { f, r }, to: { f: nf, r: nr }, capture: true, promo: nr === promoRank });
          } else if (st.epSq && st.epSq.f === nf && st.epSq.r === nr) {
            moves.push({ from: { f, r }, to: { f: nf, r: nr }, capture: true, ep: true });
          }
        }
      }
    } else if (p === "N") {
      addLeaps(KNIGHT);
    } else if (p === "B") {
      addSlide(DIAG, 12);
    } else if (p === "R") {
      addSlide(ORTH, 12);
    } else if (p === "Q") {
      addSlide(ORTH.concat(DIAG), 12);
    } else if (p === "A") {
      addSlide(DIAG, 12); addLeaps(KNIGHT);
    } else if (p === "C") {
      addSlide(ORTH, 12); addLeaps(KNIGHT);
    } else if (p === "F") {
      addSlide(DIAG, 1);
    } else if (p === "E") {
      addLeaps([[2,2],[2,-2],[-2,2],[-2,-2]]);
    } else if (p === "G") {
      const dir = c === "w" ? 1 : -1;
      addLeaps(ORTH.concat([[1, dir], [-1, dir]]));
    } else if (p === "S") {
      const dir = c === "w" ? 1 : -1;
      addLeaps(DIAG.concat([[0, dir]]));
    } else if (p === "L") {
      const dir = c === "w" ? 1 : -1;
      addSlide([[0, dir]], 12);
    } else if (p === "K" || p === "M") {
      addSlide(ORTH.concat(DIAG), 1);
      // Simple castling for standard 8x8 when unmoved
      if (p === "K" && !forAttack && !cell.moved && !st.rules.noCastling && st.files === 8 && (r === 0 || r === st.ranks - 1) && f === 4) {
        // Kingside
        const rk = st.grid[r][7];
        if (rk && rk.p === "R" && rk.c === c && !rk.moved && !st.grid[r][5] && !st.grid[r][6]) {
          moves.push({ from: { f, r }, to: { f: 6, r }, capture: false, castle: "K" });
        }
        // Queenside
        const rq = st.grid[r][0];
        if (rq && rq.p === "R" && rq.c === c && !rq.moved && !st.grid[r][1] && !st.grid[r][2] && !st.grid[r][3]) {
          moves.push({ from: { f, r }, to: { f: 2, r }, capture: false, castle: "Q" });
        }
      }
    } else {
      // Unknown fairy piece fallback: 1-step any direction
      addSlide(ORTH.concat(DIAG), 1);
    }
    return moves;
  }

  function isSquareAttacked(st, tf, tr, byColor) {
    for (let r = 0; r < st.ranks; r++) {
      for (let f = 0; f < st.files; f++) {
        const cell = st.grid[r][f];
        if (!cell || cell.c !== byColor) continue;
        const ms = pseudoMovesForSquare(st, f, r, true);
        for (let i = 0; i < ms.length; i++) {
          if (ms[i].to.f === tf && ms[i].to.r === tr) return true;
        }
      }
    }
    return false;
  }

  function isInCheck(st, color) {
    if (st.rules.antichess || st.rules.extinction || st.rules.noCheck) return false;
    const opp = color === "w" ? "b" : "w";
    const royal = findRoyal(st, color);
    if (royal) {
      if (st.rules.atomic) {
        const oppK = findRoyal(st, opp);
        if (oppK && Math.abs(oppK.f - royal.f) <= 1 && Math.abs(oppK.r - royal.r) <= 1) return false;
      }
      if (isSquareAttacked(st, royal.f, royal.r, opp)) return true;
    }
    if (st.rules.coregal) {
      for (let r = 0; r < st.ranks; r++) {
        for (let f = 0; f < st.files; f++) {
          const cell = st.grid[r][f];
          if (cell && cell.c === color && cell.p === "Q" && isSquareAttacked(st, f, r, opp)) return true;
        }
      }
    }
    return false;
  }

  function applyMoveRaw(st, mv) {
    const next = cloneState(st);
    const c = next.turn;
    const opp = c === "w" ? "b" : "w";
    next.epSq = null;

    if (mv.duckPlace) {
      for (let rr = 0; rr < next.ranks; rr++) {
        for (let ff = 0; ff < next.files; ff++) {
          if (next.grid[rr][ff] && next.grid[rr][ff].p === "D") {
            next.duckPrev = { f: ff, r: rr };
            next.grid[rr][ff] = null;
          }
        }
      }
      next.grid[mv.to.r][mv.to.f] = { p: "D", c: "n", moved: true };
      next.duckPhase = false;
      next.lastMove = { from: null, to: mv.to, notation: `Duck@${sqName(mv.to.f, mv.to.r)}` };
      next.history.push(next.lastMove.notation);
      next.turn = opp;
      return next;
    }
    if (mv.drop) {
      const pIdx = next.pockets[c].indexOf(mv.drop);
      if (pIdx >= 0) next.pockets[c].splice(pIdx, 1);
      next.grid[mv.to.r][mv.to.f] = { p: mv.drop, c, moved: true };
      next.lastMove = { from: null, to: mv.to, notation: `${mv.drop}@${sqName(mv.to.f, mv.to.r)}` };
    } else {
      const piece = next.grid[mv.from.r][mv.from.f];
      const captured = next.grid[mv.to.r][mv.to.f];
      next.grid[mv.from.r][mv.from.f] = null;

      if (mv.ep) {
        const capR = c === "w" ? mv.to.r - 1 : mv.to.r + 1;
        next.grid[capR][mv.to.f] = null;
      }

      if (mv.castle === "K") {
        const rk = next.grid[mv.from.r][7];
        next.grid[mv.from.r][7] = null;
        next.grid[mv.from.r][5] = { p: "R", c, moved: true };
      } else if (mv.castle === "Q") {
        const rq = next.grid[mv.from.r][0];
        next.grid[mv.from.r][0] = null;
        next.grid[mv.from.r][3] = { p: "R", c, moved: true };
      }

      const finalP = mv.promo ? (mv.promoPiece || "Q") : piece.p;
      if (next.rules.atomic && (captured || mv.ep)) {
        // Atomic explosion: remove target, capturer, and all non-pawns in 3x3!
        next.grid[mv.to.r][mv.to.f] = null;
        for (let dr = -1; dr <= 1; dr++) {
          for (let df = -1; df <= 1; df++) {
            const ef = mv.to.f + df, er = mv.to.r + dr;
            if (!inBounds(next, ef, er)) continue;
            const ec = next.grid[er][ef];
            if (ec && ec.p !== "P") next.grid[er][ef] = null;
          }
        }
      } else {
        const destColor = (next.rules.andernach && (captured || mv.ep) && finalP !== "K") ? opp : c;
        next.grid[mv.to.r][mv.to.f] = { p: finalP, c: destColor, moved: true };
        if (next.rules.drops && captured && captured.p !== "K") {
          next.pockets[c].push(captured.p);
        }
        if (next.rules.circe && captured && captured.p !== "K") {
          const homeR = captured.c === "w" ? 0 : next.ranks - 1;
          let rf = -1, rr = homeR;
          const isDarkSq = (mv.to.f + mv.to.r) % 2 === 0;
          if (captured.p === "P") { rf = mv.to.f; rr = captured.c === "w" ? 1 : next.ranks - 2; }
          else if (captured.p === "Q") { rf = 3; }
          else if (captured.p === "R") { rf = (isDarkSq === ((0 + homeR) % 2 === 0)) ? 0 : 7; }
          else if (captured.p === "N") { rf = (isDarkSq === ((1 + homeR) % 2 === 0)) ? 1 : 6; }
          else if (captured.p === "B") { rf = (isDarkSq === ((2 + homeR) % 2 === 0)) ? 2 : 5; }
          if (rf >= 0 && rf < next.files && !next.grid[rr][rf]) {
            next.grid[rr][rf] = { p: captured.p, c: captured.c, moved: false };
          }
        }
      }

      if (next.rules.cheshire && mv.from) {
        next.vanished[mv.from.f + "," + mv.from.r] = true;
      }
      if (next.rules.magnetic && piece.p !== "K") {
        const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
        for (const [df, dr] of dirs) {
          let cf = mv.to.f + df, cr = mv.to.r + dr;
          while (inBounds(next, cf, cr)) {
            const pc = next.grid[cr][cf];
            if (pc) {
              if (pc.p === "K") break;
              if (pc.c !== c) {
                // Opposite colour: pull adjacent to moved piece
                const tf = mv.to.f + df, tr = mv.to.r + dr;
                if ((tf !== cf || tr !== cr) && !next.grid[tr][tf]) {
                  next.grid[tr][tf] = pc;
                  next.grid[cr][cf] = null;
                }
              } else {
                // Same colour: push to edge of board in direction [df, dr]
                let pf = cf, pr = cr;
                while (inBounds(next, pf + df, pr + dr) && !next.grid[pr + dr][pf + df]) { pf += df; pr += dr; }
                if (pf !== cf || pr !== cr) {
                  next.grid[pr][pf] = pc;
                  next.grid[cr][cf] = null;
                }
              }
              break;
            }
            cf += df; cr += dr;
          }
        }
      }
      if (mv.doubleStep) {
        next.epSq = { f: mv.from.f, r: (mv.from.r + mv.to.r) / 2 };
      }
      const note = `${piece.p === "P" ? "" : piece.p}${sqName(mv.from.f, mv.from.r)}${captured || mv.ep ? "x" : "-"}${sqName(mv.to.f, mv.to.r)}${mv.promo ? "=" + finalP : ""}`;
      next.lastMove = { from: mv.from, to: mv.to, notation: note };
    }

    next.history.push(next.lastMove.notation);
    if (next.rules.duck) {
      if (!findRoyal(next, opp)) {
        next.duckPhase = false;
        next.turn = opp;
      } else {
        next.duckPhase = true;
        next.turn = c;
      }
      return next;
    }
    if (next.rules.monster || next.rules.marseillais || next.rules.progressive) {
      const gaveCheck = isInCheck(next, opp);
      const rem = (next.movesLeft || 1) - 1;
      if (rem > 0 && !((next.rules.marseillais || next.rules.progressive) && gaveCheck) && findRoyal(next, opp)) {
        next.movesLeft = rem;
        next.turn = c;
        return next;
      }
      next.turn = opp;
      if (next.rules.monster) next.movesLeft = opp === "w" ? 2 : 1;
      else if (next.rules.marseillais) next.movesLeft = 2;
      else if (next.rules.progressive) { next.turnSeq = (next.turnSeq || 1) + 1; next.movesLeft = next.turnSeq; }
      return next;
    }
    next.turn = opp;
    return next;
  }

  function getAllLegalMoves(st) {
    if (st.result) return [];
    const c = st.turn;
    const opp = c === "w" ? "b" : "w";

    if (st.rules.duck && st.duckPhase) {
      const duckMoves = [];
      let curDuck = null;
      for (let r = 0; r < st.ranks; r++) for (let f = 0; f < st.files; f++) {
        if (st.grid[r][f] && st.grid[r][f].p === "D") curDuck = { f, r };
      }
      for (let r = 0; r < st.ranks; r++) {
        for (let f = 0; f < st.files; f++) {
          if (st.grid[r][f]) continue;
          if (curDuck && curDuck.f === f && curDuck.r === r) continue;
          duckMoves.push({ duckPlace: true, to: { f, r }, capture: false });
        }
      }
      return duckMoves;
    }
    if (st.rules.mode === "free") {
      // Free play: any piece belonging to current turn (or either side) can move to any empty/occupied square
      const freeMoves = [];
      for (let r = 0; r < st.ranks; r++) {
        for (let f = 0; f < st.files; f++) {
          const cell = st.grid[r][f];
          if (!cell || cell.c !== c) continue;
          for (let tr = 0; tr < st.ranks; tr++) {
            for (let tf = 0; tf < st.files; tf++) {
              if (tf === f && tr === r) continue;
              const tgt = st.grid[tr][tf];
              if (tgt && tgt.c === c) continue;
              freeMoves.push({ from: { f, r }, to: { f: tf, r: tr }, capture: !!tgt });
            }
          }
        }
      }
      return freeMoves;
    }

    let raw = [];
    for (let r = 0; r < st.ranks; r++) {
      for (let f = 0; f < st.files; f++) {
        const cell = st.grid[r][f];
        if (!cell || cell.c !== c) continue;
        const ms = pseudoMovesForSquare(st, f, r, false);
        for (const m of ms) {
          if (st.grid[m.to.r][m.to.f] && st.grid[m.to.r][m.to.f].p === "D") continue;
          if (st.rules.gridChess && Math.floor(f / 2) === Math.floor(m.to.f / 2) && Math.floor(r / 2) === Math.floor(m.to.r / 2)) continue;
          if (st.rules.cheshire && st.vanished && st.vanished[m.to.f + "," + m.to.r]) continue;
          if (st.rules.atomic && cell.p === "K" && m.capture) continue; // King cannot capture in Atomic
          if (m.castle) {
            if (isInCheck(st, c)) continue;
            const passF = m.castle === "K" ? 5 : 3;
            if (isSquareAttacked(st, passF, r, opp)) continue;
          }
          raw.push(m);
        }
      }
    }

    // Pocket drops
    if (st.rules.drops && st.pockets[c].length) {
      const uniq = Array.from(new Set(st.pockets[c]));
      for (const dp of uniq) {
        for (let r = 0; r < st.ranks; r++) {
          if (dp === "P" && (r === 0 || r === st.ranks - 1)) continue;
          for (let f = 0; f < st.files; f++) {
            if (!st.grid[r][f]) raw.push({ drop: dp, to: { f, r }, capture: false });
          }
        }
      }
    }

    // Filter legality
    let legal = raw.filter((m) => {
      const after = applyMoveRaw(st, m);
      if (st.rules.atomic) {
        if (!findRoyal(after, c)) return false; // cannot explode own king
        if (!findRoyal(after, opp)) return true; // exploding enemy king wins immediately!
      }
      if (st.rules.racingKings) {
        if (isInCheck(after, c) || isInCheck(after, opp)) return false;
        return true;
      }
      if (st.rules.monster && c === "w" && (st.movesLeft || 1) > 1) return true;
      return !isInCheck(after, c);
    });

    // Antichess forced capture
    if (st.rules.antichess) {
      const caps = legal.filter((m) => m.capture);
      if (caps.length) legal = caps;
    }
    return legal;
  }

  function applyMove(st, mv) {
    const c = st.turn;
    const opp = c === "w" ? "b" : "w";
    const next = applyMoveRaw(st, mv);

    // Check variant victory conditions
    if (next.rules.mode !== "free") {
      if (next.rules.duck || next.rules.noCheck) {
        if (!findRoyal(next, opp)) {
          next.result = { winner: c, reason: "King captured!" };
          return next;
        }
      }
      if (next.duckPhase || next.turn === c) {
        return next;
      }
      if (next.rules.atomic && !findRoyal(next, opp)) {
        next.result = { winner: c, reason: "Atomic blast!" };
        return next;
      }
      if (next.rules.koth) {
        const k = findRoyal(next, c);
        if (k && (k.f === 3 || k.f === 4) && (k.r === 3 || k.r === 4)) {
          next.result = { winner: c, reason: "King of the Hill!" };
          return next;
        }
      }
      if (next.rules.threeCheck && isInCheck(next, opp)) {
        next.checksGiven[c] += 1;
        if (next.checksGiven[c] >= 3) {
          next.result = { winner: c, reason: "3 checks!" };
          return next;
        }
      }
      if (next.rules.racingKings) {
        const wk = findRoyal(next, "w");
        const bk = findRoyal(next, "b");
        const top = next.ranks - 1;
        if (c === "b" && wk && wk.r === top && bk && bk.r === top) {
          next.result = { winner: "draw", reason: "Photo finish draw" };
          return next;
        }
        if (c === "b" && wk && wk.r === top) {
          next.result = { winner: "w", reason: "White reached rank 8!" };
          return next;
        }
        if (c === "b" && bk && bk.r === top) {
          next.result = { winner: "b", reason: "Black reached rank 8!" };
          return next;
        }
      }
      if (next.rules.extinction) {
        const countTypes = (col) => {
          const s = new Set();
          for (let r = 0; r < next.ranks; r++) for (let f = 0; f < next.files; f++) {
            const cell = next.grid[r][f];
            if (cell && cell.c === col) s.add(cell.p);
          }
          return s.size;
        };
        if (countTypes(opp) < 6) { next.result = { winner: c, reason: "Extinction!" }; return next; }
        if (countTypes(c) < 6) { next.result = { winner: opp, reason: "Extinction!" }; return next; }
      }
      if (next.rules.antichess) {
        let myCount = 0;
        for (let r = 0; r < next.ranks; r++) for (let f = 0; f < next.files; f++) {
          if (next.grid[r][f] && next.grid[r][f].c === c) myCount++;
        }
        if (myCount === 0) { next.result = { winner: c, reason: "All pieces lost — Win!" }; return next; }
      }
      // Standard checkmate / stalemate
      const oppMoves = getAllLegalMoves(next);
      if (oppMoves.length === 0) {
        if (next.rules.antichess) {
          next.result = { winner: opp, reason: "Stalemated — Win!" };
        } else if (isInCheck(next, opp)) {
          next.result = { winner: c, reason: "Checkmate" };
        } else {
          next.result = { winner: "draw", reason: "Stalemate" };
        }
      }
    }
    return next;
  }

  /* ============================================================
     HUMAN-LEVEL BOT (Alpha-Beta Minimax, 3 skill levels)
     ============================================================ */
  function evalState(st, perspective) {
    if (st.result) {
      if (st.result.winner === "draw") return 0;
      return st.result.winner === perspective ? 99999 : -99999;
    }
    let score = 0;
    const midF = (st.files - 1) / 2, midR = (st.ranks - 1) / 2;
    for (let r = 0; r < st.ranks; r++) {
      for (let f = 0; f < st.files; f++) {
        const cell = st.grid[r][f];
        if (!cell) continue;
        let val = PIECE_VAL[cell.p] || 300;
        if (st.rules.antichess) val = -val;
        // Center & advancement bonus
        const centerDist = Math.abs(f - midF) + Math.abs(r - midR);
        let posBonus = Math.max(0, 24 - centerDist * 5);
        if (st.rules.koth && cell.p === "K") posBonus += Math.max(0, 120 - centerDist * 30);
        if (st.rules.racingKings && cell.p === "K") posBonus += r * 60;
        const sign = cell.c === perspective ? 1 : -1;
        score += sign * (val + posBonus);
      }
    }
    if (st.rules.threeCheck) {
      const opp = perspective === "w" ? "b" : "w";
      score += (st.checksGiven[perspective] - st.checksGiven[opp]) * 450;
    }
    return score;
  }

  function pickBotMove(st, level) {
    const moves = getAllLegalMoves(st);
    if (!moves.length) return null;
    if (st.rules.mode === "free") {
      return moves[Math.floor(Math.random() * moves.length)];
    }
    const me = st.turn;
    // Order captures & checks first
    moves.sort((a, b) => (b.capture ? 1 : 0) - (a.capture ? 1 : 0));

    if (level === "easy") {
      // Casual human-like: 1-ply with noise so beginners can beat it
      let scored = moves.map((m) => ({ m, s: evalState(applyMove(st, m), me) + (Math.random() - 0.5) * 260 }));
      scored.sort((a, b) => b.s - a.s);
      return scored[0].m;
    }

    const depth = level === "strong" ? 3 : 2;
    function ab(node, d, alpha, beta, maximizing) {
      if (d === 0 || node.result) return evalState(node, me);
      const ms = getAllLegalMoves(node);
      if (!ms.length) return evalState(node, me);
      ms.sort((a, b) => (b.capture ? 1 : 0) - (a.capture ? 1 : 0));
      const limit = d >= 3 ? Math.min(ms.length, 26) : ms.length;
      if (maximizing) {
        let best = -1e9;
        for (let i = 0; i < limit; i++) {
          const val = ab(applyMove(node, ms[i]), d - 1, alpha, beta, false);
          if (val > best) best = val;
          if (best > alpha) alpha = best;
          if (beta <= alpha) break;
        }
        return best;
      } else {
        let best = 1e9;
        for (let i = 0; i < limit; i++) {
          const val = ab(applyMove(node, ms[i]), d - 1, alpha, beta, true);
          if (val < best) best = val;
          if (best < beta) beta = best;
          if (beta <= alpha) break;
        }
        return best;
      }
    }

    let bestMove = moves[0], bestScore = -1e9;
    const maxRoot = Math.min(moves.length, 32);
    for (let i = 0; i < maxRoot; i++) {
      const m = moves[i];
      const sc = ab(applyMove(st, m), depth - 1, -1e9, 1e9, false) + (Math.random() - 0.5) * (level === "club" ? 28 : 6);
      if (sc > bestScore) { bestScore = sc; bestMove = m; }
    }
    return bestMove;
  }

  /* Optional lazy loader for ffish-es6 (ONLY called after game starts, never on page load) */
  let ffishPromise = null;
  function tryLoadFFish() {
    if (ffishPromise) return ffishPromise;
    ffishPromise = import(FFISH_CDN)
      .then((mod) => (mod && typeof mod.default === "function" ? mod.default() : null))
      .catch(() => null);
    return ffishPromise;
  }

  /* ============================================================
     PLAY VIEW UI (#/play and #/play/<id>)
     ============================================================ */
  function renderPlayPicker(root, allVariants) {
    document.title = "Play — Chess Variants";
    const sorted = allVariants.slice().sort((a, b) => {
      const ae = a.play && a.play.mode === "enforced" ? 0 : 1;
      const be = b.play && b.play.mode === "enforced" ? 0 : 1;
      return ae - be || a.name.localeCompare(b.name);
    });
    root.innerHTML = `
      <section class="play-shell" data-cv="play">
        <div class="detail-calm-bar">
          <a href="#/" class="icon-btn" aria-label="Home">&larr;</a>
          <div class="detail-calm-title"><h1>Play</h1></div>
        </div>
        <input type="search" id="play-pick-search" class="search-box" placeholder="Pick a variant…" aria-label="Search variants to play">
        <div class="variant-list" id="play-pick-list">
          ${sorted.slice(0, 40).map((v) => `
            <a href="#/play/${esc(v.id)}" class="variant-card" data-play-name="${esc(v.name.toLowerCase())}">
              <div class="vcard-calm-head">
                <span class="ready-dot ${v.play && v.play.mode === "enforced" ? "ready-dot--ready" : "ready-dot--substitute"}" aria-hidden="true"></span>
                <span class="vcard-title">${esc(v.name)}</span>
              </div>
            </a>
          `).join("")}
        </div>
      </section>
    `;
    const inp = root.querySelector("#play-pick-search");
    if (inp) {
      inp.addEventListener("input", () => {
        const q = inp.value.trim().toLowerCase();
        root.querySelectorAll("[data-play-name]").forEach((el) => {
          el.classList.toggle("is-hidden", !!(q && !el.getAttribute("data-play-name").includes(q)));
        });
      });
    }
  }

  function renderPlayView(root, variant, allVariants, opts) {
    opts = opts || {};
    if (!variant) { renderPlayPicker(root, allVariants || []); return; }
    document.title = `Play ${variant.name} — Chess Variants`;

    let state = createGameState(variant);
    let undoStack = [];
    let selectedSq = null;
    let selectedDrop = null;
    let legalFromSel = [];
    let view3D = false;
    let flipped = false;
    let opponent = "bot"; // "bot" | "hotseat"
    let playerSide = "w";
    let botLevel = "club"; // "easy" | "club" | "strong"
    let autoFlip = false;
    let botTimer = null;
    let engineStarted = false;

    root.innerHTML = `
      <section class="play-shell" data-cv="play">
        <div class="detail-calm-bar">
          <a href="#/v/${esc(variant.id)}" class="icon-btn" aria-label="Back to rules">&larr;</a>
          <div class="detail-calm-title"><h1>${esc(variant.name)}</h1></div>
          <div class="cv-seg" role="group" aria-label="Board dimension">
            <button type="button" class="cv-seg-btn is-active" id="play-2d-btn" aria-pressed="true">2D</button>
            <button type="button" class="cv-seg-btn" id="play-3d-btn" data-cv="view-3d" aria-pressed="false">3D</button>
          </div>
          <button type="button" class="icon-btn" id="play-moves-btn" aria-label="Move list" title="Moves">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>
          </button>
          <button type="button" class="icon-btn" id="play-settings-btn" aria-label="Game settings" title="Settings">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>
          </button>
        </div>

        <div class="play-status-bar">
          <span class="play-turn-pill" id="play-turn-pill"></span>
          <span id="play-mode-note" style="color:var(--brass-hi);font-size:0.8rem;"></span>
        </div>

        <div id="play-result-slot"></div>
        <div id="play-hand-top"></div>

        <div class="play-board-wrap">
          <div id="play-2d-stage"></div>
          <div id="play-3d-stage" class="play-3d-stage" hidden></div>
        </div>

        <div id="play-hand-bottom"></div>

        <div class="play-actions">
          <button type="button" class="play-act-btn" id="play-undo">Undo</button>
          <button type="button" class="play-act-btn" id="play-flip">Flip</button>
          <button type="button" class="play-act-btn" id="play-new">New</button>
          <button type="button" class="play-act-btn" id="play-resign">Resign</button>
        </div>
      </section>
    `;

    const turnPill = root.querySelector("#play-turn-pill");
    const modeNote = root.querySelector("#play-mode-note");
    const resultSlot = root.querySelector("#play-result-slot");
    const stage2D = root.querySelector("#play-2d-stage");
    const stage3D = root.querySelector("#play-3d-stage");
    const handTop = root.querySelector("#play-hand-top");
    const handBottom = root.querySelector("#play-hand-bottom");
    const btn2D = root.querySelector("#play-2d-btn");
    const btn3D = root.querySelector("#play-3d-btn");

    function currentPlacementList() {
      const out = [];
      for (let r = 0; r < state.ranks; r++) {
        for (let f = 0; f < state.files; f++) {
          const cell = state.grid[r][f];
          if (cell) out.push({ sq: sqName(f, r), p: cell.p, c: cell.c });
        }
      }
      return out;
    }

    let board3DHandle = null;
    function get3DSyncPayload() {
      const inChk = state.rules.mode === "enforced" && !state.rules.noCheck && isInCheck(state, state.turn);
      const chkKing = inChk ? findRoyal(state, state.turn) : null;
      return {
        placement: currentPlacementList(),
        selectedSq,
        legalTargets: legalFromSel.map((m) => ({ f: m.to.f, r: m.to.r, capture: Boolean(m.capture) })),
        lastMove: state.lastMove,
        checkSq: chkKing,
        flipped,
        moveCount: state.history.length
      };
    }
    function paint3D() {
      if (!view3D) return;
      if (board3DHandle) {
        board3DHandle.sync(get3DSyncPayload());
        return;
      }
      if (typeof opts.ensureBoard3D === "function") {
        opts.ensureBoard3D().then(() => {
          if (!view3D || !document.body.contains(stage3D)) return;
          if (global.CVBoard3D && global.CVBoard3D.mount3DPlayBoard) {
            board3DHandle = global.CVBoard3D.mount3DPlayBoard(stage3D, variant, {
              onSquareTap: (f, r) => handleSquareTap(f, r),
              onFallback: () => { stage3D.innerHTML = `<p style="padding:18px;text-align:center;">3D unavailable on this device.</p>`; }
            });
            board3DHandle.sync(get3DSyncPayload());
          } else if (global.CVBoard3D) {
            global.CVBoard3D.mount3DBoard(stage3D, variant, currentPlacementList());
          }
        }).catch(() => {
          stage3D.innerHTML = `<p style="padding:18px;text-align:center;">3D unavailable offline.</p>`;
        });
      }
    }

    function paintHand(el, color) {
      if (!state.rules.drops || !state.pockets[color].length) { el.innerHTML = ""; return; }
      const counts = {};
      state.pockets[color].forEach((p) => { counts[p] = (counts[p] || 0) + 1; });
      el.innerHTML = `<div class="play-hand">${Object.entries(counts).map(([p, n]) => `
        <button type="button" class="play-hand-btn ${selectedDrop === p && state.turn === color ? "is-sel" : ""}" data-drop="${esc(p)}" data-drop-c="${color}" aria-label="Drop ${esc(p)}">
          ${global.CVBoard ? global.CVBoard.renderPieceSVG(p, color, 26) : esc(p)} <span>&times;${n}</span>
        </button>`).join("")}</div>`;
      el.querySelectorAll("[data-drop]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (state.turn !== color || state.result) return;
          const dp = btn.getAttribute("data-drop");
          selectedSq = null;
          selectedDrop = selectedDrop === dp ? null : dp;
          legalFromSel = selectedDrop ? getAllLegalMoves(state).filter((m) => m.drop === selectedDrop) : [];
          paint();
        });
      });
    }

    function commitMove(mv) {
      if (!engineStarted && state.rules.mode === "enforced") {
        engineStarted = true;
        tryLoadFFish();
      }
      undoStack.push(cloneState(state));
      state = applyMove(state, mv);
      selectedSq = null;
      selectedDrop = null;
      legalFromSel = [];
      if (opponent === "hotseat" && autoFlip && !state.result) flipped = state.turn === "b";
      paint();
      maybeTriggerBot();
    }

    function maybeTriggerBot() {
      if (botTimer) { clearTimeout(botTimer); botTimer = null; }
      if (opponent === "bot" && !state.result && state.turn !== playerSide) {
        botTimer = setTimeout(() => {
          if (!document.body.contains(root) || state.result) return;
          const mv = pickBotMove(state, botLevel);
          if (mv) commitMove(mv);
        }, 260);
      }
    }

    function openPromotionPicker(mvBase) {
      const choices = ["Q", "R", "B", "N"];
      if (typeof opts.openSheet === "function") {
        opts.openSheet("Promote", `<div class="play-actions">${choices.map((p) => `<button type="button" class="play-act-btn" data-promo="${p}" aria-label="Promote to ${p}">${global.CVBoard ? global.CVBoard.renderPieceSVG(p, state.turn, 36) : p}</button>`).join("")}</div>`, (body, close) => {
          body.querySelectorAll("[data-promo]").forEach((b) => {
            b.addEventListener("click", () => {
              const m = Object.assign({}, mvBase, { promoPiece: b.getAttribute("data-promo") });
              close();
              commitMove(m);
            });
          });
        });
      } else {
        commitMove(Object.assign({}, mvBase, { promoPiece: "Q" }));
      }
    }

    function handleSquareTap(f, r) {
      if (state.result) return;
      if (opponent === "bot" && state.turn !== playerSide) return;
      if (state.rules.duck && state.duckPhase) {
        const dm = getAllLegalMoves(state).find((m) => m.duckPlace && m.to.f === f && m.to.r === r);
        if (dm) commitMove(dm);
        return;
      }

      // Check if tapping a legal target square
      const hit = legalFromSel.find((m) => m.to.f === f && m.to.r === r);
      if (hit) {
        if (hit.promo) openPromotionPicker(hit);
        else commitMove(hit);
        return;
      }

      // Otherwise select own piece
      const cell = state.grid[r][f];
      if (cell && cell.c === state.turn) {
        selectedDrop = null;
        selectedSq = { f, r };
        legalFromSel = getAllLegalMoves(state).filter((m) => m.from && m.from.f === f && m.from.r === r);
        paint();
      } else {
        selectedSq = null;
        selectedDrop = null;
        legalFromSel = [];
        paint();
      }
    }

    function paint() {
      const inChk = isInCheck(state, state.turn);
      const turnLabel = state.turn === "w" ? "White" : "Black";
      const mvCount = state.history ? Math.floor(state.history.length / 2) + 1 : 1;
      const mvTag = state.history && state.history.length > 0 ? ` · #${mvCount}` : "";
      const phaseTag = state.duckPhase ? " · Place Duck" : ((state.movesLeft || 1) > 1 ? ` · ${state.movesLeft} moves` : "");
      turnPill.innerHTML = `<span class="play-turn-dot ${state.turn === "w" ? "is-w" : "is-b"}"></span><span>${state.result ? esc(state.result.reason) : (inChk ? turnLabel + " · Check" : turnLabel + phaseTag + mvTag)}</span>`;
      modeNote.textContent = state.rules.mode === "free" ? "Free play" : (opponent === "bot" ? `vs Bot (${botLevel})` : "Hotseat");

      if (state.result) {
        const winTxt = state.result.winner === "draw" ? "Draw" : (state.result.winner === "w" ? "White wins" : "Black wins");
        resultSlot.innerHTML = `<div class="play-result-banner"><div><strong>${winTxt}</strong><div style="font-size:0.84rem;color:var(--ink-soft);">${esc(state.result.reason)}</div></div><div style="display:flex;gap:6px;flex-wrap:wrap;"><button type="button" class="btn btn-secondary" id="play-swap-rematch" style="min-height:44px;padding:6px 12px;">Swap</button><button type="button" class="btn btn-primary" id="play-rematch" style="min-height:44px;padding:6px 14px;">Rematch</button></div></div>`;
        const rm = resultSlot.querySelector("#play-rematch");
        if (rm) rm.addEventListener("click", resetGame);
        const srm = resultSlot.querySelector("#play-swap-rematch");
        if (srm) srm.addEventListener("click", () => { playerSide = playerSide === "w" ? "b" : "w"; resetGame(); });
      } else {
        resultSlot.innerHTML = "";
      }

      paintHand(handTop, flipped ? "w" : "b");
      paintHand(handBottom, flipped ? "b" : "w");

      // Render 2D grid (or calm empty notice for no-board variants like Blindfold)
      if (!variant.equipment || !variant.equipment.boards || variant.equipment.boards.length === 0) {
        stage2D.innerHTML = `<div class="cv-board-empty"><div class="cv-board-empty-title">No board needed</div><p class="cv-board-empty-sub">Call moves aloud from memory.</p></div>`;
        return;
      }
      const royalCheck = inChk ? findRoyal(state, state.turn) : null;
      const targetMap = new Map(legalFromSel.map((m) => [`${m.to.f},${m.to.r}`, m]));
      let html = `<div class="play-grid" style="grid-template-columns:repeat(${state.files},minmax(0,1fr));grid-template-rows:repeat(${state.ranks},minmax(0,1fr));aspect-ratio:${state.files}/${state.ranks};">`;
      for (let ri = 0; ri < state.ranks; ri++) {
        const r = flipped ? ri : (state.ranks - 1 - ri);
        for (let fi = 0; fi < state.files; fi++) {
          const f = flipped ? (state.files - 1 - fi) : fi;
          const isLight = (f + r) % 2 === 1;
          const cell = state.grid[r][f];
          const isSel = selectedSq && selectedSq.f === f && selectedSq.r === r;
          const isLast = state.lastMove && ((state.lastMove.from && state.lastMove.from.f === f && state.lastMove.from.r === r) || (state.lastMove.to && state.lastMove.to.f === f && state.lastMove.to.r === r));
          const isChkSq = royalCheck && royalCheck.f === f && royalCheck.r === r;
          const tgt = targetMap.get(`${f},${r}`);
          const cls = [
            "play-sq",
            isLight ? "is-light" : "is-dark",
            isLast ? "is-last" : "",
            isSel ? "is-sel" : "",
            isChkSq ? "is-check" : "",
            (state.rules.cheshire && state.vanished && state.vanished[f + "," + r]) ? "is-vanished" : "",
            (state.rules.gridChess && f % 2 === 1 && f < state.files - 1) ? "is-grid-r" : "",
            (state.rules.gridChess && r % 2 === 0 && r > 0) ? "is-grid-b" : "",
            tgt ? (tgt.capture ? "is-capture" : "is-target") : ""
          ].filter(Boolean).join(" ");
          const pieceSVG = cell && global.CVBoard ? `<span class="play-piece-wrap">${global.CVBoard.renderPieceSVG(cell.p, cell.c, 36)}</span>` : (cell ? esc(cell.p) : "");
          const rkAttr = fi === 0 ? ` data-rk="${r + 1}"` : "";
          const flAttr = ri === state.ranks - 1 ? ` data-fl="${String.fromCharCode(97 + f)}"` : "";
          html += `<button type="button" class="${cls}" data-sq-f="${f}" data-sq-r="${r}"${rkAttr}${flAttr} aria-label="${sqName(f, r)}${cell ? " " + cell.p : ""}">${pieceSVG}</button>`;
        }
      }
      html += `</div>`;
      stage2D.innerHTML = html;
      stage2D.querySelectorAll("[data-sq-f]").forEach((btn) => {
        btn.addEventListener("click", () => handleSquareTap(Number(btn.getAttribute("data-sq-f")), Number(btn.getAttribute("data-sq-r"))));
      });

      if (view3D) paint3D();
    }

    function resetGame() {
      if (botTimer) { clearTimeout(botTimer); botTimer = null; }
      state = createGameState(variant);
      undoStack = [];
      selectedSq = null; selectedDrop = null; legalFromSel = [];
      flipped = opponent === "bot" && playerSide === "b";
      paint();
      maybeTriggerBot();
    }

    btn2D.addEventListener("click", () => {
      view3D = false; stage2D.hidden = false; stage3D.hidden = true;
      btn2D.classList.add("is-active"); btn2D.setAttribute("aria-pressed", "true");
      btn3D.classList.remove("is-active"); btn3D.setAttribute("aria-pressed", "false");
    });
    btn3D.addEventListener("click", () => {
      view3D = true; stage2D.hidden = true; stage3D.hidden = false;
      btn3D.classList.add("is-active"); btn3D.setAttribute("aria-pressed", "true");
      btn2D.classList.remove("is-active"); btn2D.setAttribute("aria-pressed", "false");
      paint3D();
    });

    root.querySelector("#play-undo").addEventListener("click", () => {
      if (!undoStack.length) return;
      if (botTimer) { clearTimeout(botTimer); botTimer = null; }
      state = undoStack.pop();
      if (opponent === "bot" && state.turn !== playerSide && undoStack.length) state = undoStack.pop();
      selectedSq = null; selectedDrop = null; legalFromSel = [];
      paint();
    });
    root.querySelector("#play-flip").addEventListener("click", () => { flipped = !flipped; paint(); });
    root.querySelector("#play-new").addEventListener("click", resetGame);
    root.querySelector("#play-resign").addEventListener("click", () => {
      if (state.result) return;
      state.result = { winner: state.turn === "w" ? "b" : "w", reason: "Resigned" };
      paint();
    });

    root.querySelector("#play-moves-btn").addEventListener("click", () => {
      if (typeof opts.openSheet !== "function") return;
      const rows = [];
      for (let i = 0; i < state.history.length; i += 2) {
        rows.push(`<div>${Math.floor(i / 2) + 1}. ${esc(state.history[i])}</div><div>${esc(state.history[i + 1] || "")}</div>`);
      }
      const pgn = state.history.map((m, i) => (i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ${m}` : m)).join(" ");
      opts.openSheet(state.history.length ? `Moves (${state.history.length})` : "Moves", rows.length ? `<div class="play-moves-list">${rows.join("")}</div><button type="button" class="btn btn-secondary btn-block" id="play-copy-pgn" style="margin-top:12px;">Copy moves</button>` : `<p>No moves yet.</p>`, (body) => {
        const cp = body.querySelector("#play-copy-pgn");
        if (cp) cp.addEventListener("click", () => {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pgn).catch(() => {});
          cp.textContent = "Copied";
        });
      });
    });

    root.querySelector("#play-settings-btn").addEventListener("click", () => {
      if (typeof opts.openSheet !== "function") return;
      const html = `
        <span class="filter-label" style="margin-top:0;">Mode</span>
        <div class="chip-row" style="margin:4px 0 10px;">
          <button type="button" class="chip ${opponent==="bot"?"is-active":""}" data-ps-opp="bot">vs Bot</button>
          <button type="button" class="chip ${opponent==="hotseat"?"is-active":""}" data-ps-opp="hotseat">Hotseat</button>
        </div>
        <span class="filter-label">Play as</span>
        <div class="chip-row" style="margin:4px 0 10px;">
          <button type="button" class="chip ${playerSide==="w"?"is-active":""}" data-ps-side="w">White</button>
          <button type="button" class="chip ${playerSide==="b"?"is-active":""}" data-ps-side="b">Black</button>
          <button type="button" class="chip" id="ps-swap-sides">Swap sides</button>
        </div>
        <span class="filter-label">Bot strength</span>
        <div class="chip-row" style="margin:4px 0 10px;">
          <button type="button" class="chip ${botLevel==="easy"?"is-active":""}" data-ps-lvl="easy">Easy</button>
          <button type="button" class="chip ${botLevel==="club"?"is-active":""}" data-ps-lvl="club">Club</button>
          <button type="button" class="chip ${botLevel==="strong"?"is-active":""}" data-ps-lvl="strong">Strong</button>
        </div>
        <div class="chip-row" style="margin:4px 0 12px;">
          <button type="button" class="chip ${autoFlip?"is-active":""}" id="ps-autoflip" aria-pressed="${autoFlip}">Auto-flip hotseat</button>
          ${variant.demo && variant.demo.steps && variant.demo.steps.length ? `<a href="#/v/${esc(variant.id)}" class="chip">Watch demo</a>` : ""}
        </div>
        ${(variant.rules && variant.rules.changes && variant.rules.changes.length) ? `
        <details class="calm-details" style="margin-bottom:10px;">
          <summary>60s rules</summary>
          <div class="calm-details-body">
            <ul class="rule-list" style="margin:0;">
              ${variant.rules.changes.slice(0, 3).map((c) => `<li>${esc(c)}</li>`).join("")}
            </ul>
            ${variant.rules.win && variant.rules.win.length ? `<p style="margin:8px 0 0;font-size:0.86rem;color:var(--brass-hi);"><strong>Win:</strong> ${esc(variant.rules.win[0])}</p>` : ""}
          </div>
        </details>` : ""}
        ${(variant.equipment && variant.equipment.fairy && variant.equipment.fairy.length) ? `
        <details class="calm-details" style="margin-bottom:10px;">
          <summary>Table stand-ins &amp; piece key (${variant.equipment.fairy.length})</summary>
          <div class="calm-details-body">
            <ul class="rule-list" style="margin:0;">
              ${variant.equipment.fairy.map((fp) => `<li><strong>${esc(fp.name)}:</strong> ${esc((fp.substitutes || []).join(", ") || "Use a marked spare piece")}</li>`).join("")}
            </ul>
          </div>
        </details>` : ""}
        <p style="font-size:0.82rem;color:var(--ink-muted);margin:8px 0 0;">Variant engine powered by Fairy-Stockfish (GPLv3) with local fallback.</p>
      `;
      opts.openSheet("Game settings", html, (body) => {
        body.querySelectorAll("[data-ps-opp]").forEach((b) => b.addEventListener("click", () => {
          opponent = b.getAttribute("data-ps-opp");
          body.querySelectorAll("[data-ps-opp]").forEach((x) => x.classList.toggle("is-active", x === b));
          resetGame();
        }));
        body.querySelectorAll("[data-ps-side]").forEach((b) => b.addEventListener("click", () => {
          playerSide = b.getAttribute("data-ps-side");
          body.querySelectorAll("[data-ps-side]").forEach((x) => x.classList.toggle("is-active", x === b));
          resetGame();
        }));
        body.querySelectorAll("[data-ps-lvl]").forEach((b) => b.addEventListener("click", () => {
          botLevel = b.getAttribute("data-ps-lvl");
          body.querySelectorAll("[data-ps-lvl]").forEach((x) => x.classList.toggle("is-active", x === b));
          paint();
        }));
        const swapBtn = body.querySelector("#ps-swap-sides");
        if (swapBtn) swapBtn.addEventListener("click", () => {
          playerSide = playerSide === "w" ? "b" : "w";
          flipped = !flipped;
          body.querySelectorAll("[data-ps-side]").forEach((x) => x.classList.toggle("is-active", x.getAttribute("data-ps-side") === playerSide));
          paint();
          if (opponent === "bot") maybeTriggerBot();
        });
        const af = body.querySelector("#ps-autoflip");
        if (af) af.addEventListener("click", () => { autoFlip = !autoFlip; af.classList.toggle("is-active", autoFlip); af.setAttribute("aria-pressed", String(autoFlip)); });
      });
    });

    paint();
    maybeTriggerBot();
  }

  global.CVPlay = { renderPlayView, createGameState, getAllLegalMoves, applyMove, pickBotMove };
})(typeof window !== "undefined" ? window : globalThis);
