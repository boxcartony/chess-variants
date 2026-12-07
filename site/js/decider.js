/**
 * Chess Variants Decider Engine (window.CV)
 * Pure decision logic implementing the Section 5 contract.
 */
(function (global) {
  "use strict";

  let _variants = [];

  function normalizeInventory(raw) {
    const inv = raw && typeof raw === "object" ? raw : {};
    const boards = Array.isArray(inv.boards)
      ? inv.boards
          .filter((b) => b && typeof b === "object")
          .map((b) => ({
            shape: String(b.shape || "square").toLowerCase(),
            files: Number(b.files) || 0,
            ranks: Number(b.ranks) || 0,
            count: Math.max(0, Number(b.count) || 0)
          }))
          .filter((b) => b.count > 0)
      : [];

    const spareRaw = inv.spare && typeof inv.spare === "object" ? inv.spare : {};
    const spare = {
      K: Math.max(0, Number(spareRaw.K) || 0),
      Q: Math.max(0, Number(spareRaw.Q) || 0),
      R: Math.max(0, Number(spareRaw.R) || 0),
      B: Math.max(0, Number(spareRaw.B) || 0),
      N: Math.max(0, Number(spareRaw.N) || 0),
      P: Math.max(0, Number(spareRaw.P) || 0)
    };

    return {
      boards,
      sets: Math.max(0, Number(inv.sets) || 0),
      spare,
      tokens: Math.max(0, Number(inv.tokens) || 0),
      dice: Math.max(0, Number(inv.dice) || 0),
      clock: Boolean(inv.clock),
      players: Math.max(1, Number(inv.players) || 2),
      prefs: inv.prefs && typeof inv.prefs === "object" ? inv.prefs : {}
    };
  }

  function sumSpare(spare) {
    return spare.K + spare.Q + spare.R + spare.B + spare.N + spare.P;
  }

  function countBoardMatches(invBoards, req) {
    let total = 0;
    for (const b of invBoards) {
      if (b.shape === req.shape && b.files === req.files && b.ranks === req.ranks) {
        total += b.count;
      }
    }
    return total;
  }

  function findLargerSquareBoard(invBoards, req) {
    if (req.shape !== "square") return null;
    const candidates = invBoards
      .filter(
        (b) =>
          b.shape === "square" &&
          b.count >= req.count &&
          ((b.files >= req.files && b.ranks >= req.ranks) ||
            (b.files >= req.ranks && b.ranks >= req.files))
      )
      .sort((a, b) => a.files * a.ranks - b.files * b.ranks);
    return candidates[0] || null;
  }

  function evaluateVariant(variant, inv) {
    const eq = variant.equipment || {};
    const needs = [];
    const reasons = [];
    let status = "ready"; // "ready" | "substitute" | "missing"

    function downgrade(next) {
      if (next === "missing") status = "missing";
      else if (next === "substitute" && status === "ready") status = "substitute";
    }

    // 1. Players check
    const minP = eq.players ? eq.players.min : 2;
    const maxP = eq.players ? eq.players.max : 2;
    if (inv.players < minP || inv.players > maxP) {
      downgrade("missing");
      const rangeStr = minP === maxP ? `${minP} players` : `${minP}–${maxP} players`;
      needs.push(`Needs ${rangeStr} (table has ${inv.players})`);
    } else if (minP === maxP && minP > 2) {
      reasons.push(`Built specifically for ${minP} players at the table`);
    }

    // 2. Boards check
    const reqBoards = Array.isArray(eq.boards) ? eq.boards : [];
    const altBoards = Array.isArray(eq.alt_boards) ? eq.alt_boards : [];
    if (reqBoards.length === 0) {
      reasons.push("Needs no board at all—playable anywhere");
    } else {
      let exactAll = true;
      for (const req of reqBoards) {
        if (countBoardMatches(inv.boards, req) < (req.count || 1)) {
          exactAll = false;
          break;
        }
      }

      if (exactAll) {
        const b0 = reqBoards[0];
        if (b0.shape === "square" && b0.files === 8 && b0.ranks === 8 && b0.count === 1) {
          reasons.push("Plays straight on your standard 8×8 board");
        } else {
          reasons.push(
            `Exact match for your ${b0.count > 1 ? b0.count + "× " : ""}${b0.files}×${b0.ranks} board`
          );
        }
      } else {
        // Check listed alt_boards (counts as "ready" per contract!)
        let matchedAlt = null;
        for (const alt of altBoards) {
          if (countBoardMatches(inv.boards, alt) >= (alt.count || 1)) {
            matchedAlt = alt;
            break;
          }
        }

        if (matchedAlt) {
          reasons.push(
            `Works on your ${matchedAlt.files}×${matchedAlt.ranks} board (${matchedAlt.how})`
          );
        } else {
          // Check unlisted larger square board as substitute
          let allSub = true;
          const subNotes = [];
          for (const req of reqBoards) {
            if (countBoardMatches(inv.boards, req) >= (req.count || 1)) continue;
            const larger = findLargerSquareBoard(inv.boards, req);
            if (larger) {
              subNotes.push(
                `Mask your ${larger.files}×${larger.ranks} board to ${req.files}×${req.ranks}`
              );
            } else {
              allSub = false;
              const qty = (req.count || 1) > 1 ? `${req.count}× ` : "";
              const shapeLabel = req.shape === "square" ? "" : ` ${req.shape}`;
              needs.push(`Missing ${qty}${req.files}×${req.ranks}${shapeLabel} board`);
            }
          }
          if (allSub && subNotes.length > 0) {
            downgrade("substitute");
            subNotes.forEach((n) => needs.push(n));
          } else if (!allSub) {
            downgrade("missing");
          }
        }
      }
    }

    // 3. Standard sets, tokens & fairy pieces check
    const reqSets = Number(eq.standard_sets) || 0;
    const reqTokens = eq.tokens ? Number(eq.tokens.count) || 0 : 0;
    const fairyList = Array.isArray(eq.fairy) ? eq.fairy : [];
    const totalSpare = sumSpare(inv.spare);

    // Count unused pieces from owned standard sets (e.g. Maharajah leaves 15 White pieces in the box)
    let usedStdPieces = 0;
    if (eq.pieces && typeof eq.pieces === "object") {
      for (const side of Object.values(eq.pieces)) {
        if (side && typeof side === "object") {
          for (const cnt of Object.values(side)) usedStdPieces += Number(cnt) || 0;
        }
      }
    }
    const extraSets = Math.max(0, inv.sets - reqSets);
    const unusedInOwnedSets = inv.sets >= reqSets ? Math.max(0, inv.sets * 32 - usedStdPieces) : 0;
    const sparePool = totalSpare + unusedInOwnedSets;

    if (reqSets > 0 && inv.sets < reqSets) {
      downgrade("missing");
      const diff = reqSets - inv.sets;
      needs.push(`Missing ${diff} standard chess ${diff === 1 ? "set" : "sets"}`);
    }

    if (reqTokens > 0) {
      if (inv.tokens >= reqTokens) {
        if (eq.tokens.what) {
          reasons.push(`Your tokens cover the ${reqTokens === 1 ? "marker" : reqTokens + " markers"} needed`);
        }
      } else if (inv.tokens + sparePool >= reqTokens) {
        downgrade("substitute");
        const shortBy = reqTokens - inv.tokens;
        if (extraSets > 0) {
          needs.push(
            `Use ${shortBy} pieces from your extra chess set for: ${eq.tokens.what || "required markers"}`
          );
        } else {
          needs.push(
            `Use ${shortBy} spare pieces + ${inv.tokens} tokens for: ${eq.tokens.what || "required markers"}`
          );
        }
      } else {
        downgrade("missing");
        const shortBy = reqTokens - (inv.tokens + sparePool);
        needs.push(
          `Needs ${shortBy} more ${shortBy === 1 ? "token or spare piece" : "tokens or spare pieces"} (${eq.tokens.what || "markers"})`
        );
      }
    } else if (fairyList.length > 0) {
      // Fairy pieces when not already accounted for in tokens.count
      const totalFairy = fairyList.reduce((acc, f) => acc + (f.per_side > 0 ? f.per_side * 2 : 1), 0);
      if (sparePool + inv.tokens >= totalFairy) {
        downgrade("substitute");
        fairyList.forEach((f) => {
          const sub = f.substitutes && f.substitutes[0] ? f.substitutes[0] : "a marked spare piece";
          needs.push(`Stand-in for ${f.name}: use ${sub}`);
        });
      } else {
        downgrade("missing");
        needs.push(`Needs ${totalFairy} stand-in pieces or tokens for fairy pieces`);
      }
    }

    // 4. Dice check
    const reqDice = Number(eq.dice) || 0;
    if (reqDice > 0 && inv.dice < reqDice) {
      downgrade("missing");
      needs.push(`Missing ${reqDice - inv.dice} ${reqDice - inv.dice === 1 ? "die" : "dice"}`);
    } else if (reqDice > 0) {
      reasons.push(`Puts your ${reqDice === 1 ? "die" : "dice"} into play`);
    }

    // 5. Clock check
    if (eq.clock && !inv.clock) {
      downgrade("missing");
      needs.push("Requires a chess clock");
    }

    // 6. Scoring & tailored reasons
    let score = status === "ready" ? 78 : status === "substitute" ? 56 : 20;

    // Bonus for zero-extra-gear simplicity when user only has basic gear
    if (status === "ready" && reqTokens === 0 && fairyList.length === 0 && reqSets <= 1) {
      score += 6;
    }
    // Bonus when user explicitly has special gear (tokens, 2 sets, 10x10, 4 players) and the variant uses it!
    if (status !== "missing") {
      if (inv.tokens > 0 && reqTokens > 0) score += 8;
      if (inv.players > 2 && minP <= inv.players && maxP >= inv.players) score += 12;
      if (inv.sets >= 2 && (reqSets >= 2 || variant.id === "crazyhouse")) score += 8;
      if (inv.boards.some((b) => b.files === 10 && b.ranks === 10) && reqBoards.some((b) => b.files === 10)) {
        score += 10;
      }
    }

    // Preference alignment (Mood, Time, Experience)
    const prefs = inv.prefs || {};
    const tags = Array.isArray(variant.best_for) ? variant.best_for : [];
    const mins = variant.minutes || { min: 15, max: 45 };
    const diff = variant.difficulty || { learn: 2, depth: 3 };

    if (prefs.mood && prefs.mood !== "any") {
      const moodMap = {
        chaos: ["chaos", "laughs", "party", "crowd-pleaser"],
        strategy: ["deep-strategy", "club-players", "large-board"],
        quick: ["quick-games", "small-board"],
        casual: ["casual", "beginners", "kids", "crowd-pleaser"],
        asymmetric: ["asymmetric"]
      };
      const targets = moodMap[prefs.mood] || [prefs.mood];
      if (targets.some((t) => tags.includes(t)) || variant.family === prefs.mood) {
        score += 10;
        reasons.push(`Matches your "${prefs.mood}" mood`);
      } else {
        score -= 6;
      }
    }

    if (prefs.maxMinutes && Number(prefs.maxMinutes) > 0) {
      const cap = Number(prefs.maxMinutes);
      if (mins.min <= cap && mins.max <= cap + 10) {
        score += 7;
        reasons.push(`Fits your ${cap}-minute window (${mins.min}–${mins.max} min)`);
      } else if (mins.min > cap) {
        score -= 10;
      }
    }

    if (prefs.experience && prefs.experience !== "any") {
      if (prefs.experience === "beginner" && diff.learn <= 1) {
        score += 7;
        reasons.push("Fast to learn (under a minute)");
      } else if (prefs.experience === "beginner" && diff.learn >= 3) {
        score -= 8;
      } else if (prefs.experience === "club" && diff.depth >= 4) {
        score += 6;
        reasons.push("High strategic depth for experienced players");
      }
    }

    // Ensure at least 2 concrete reasons from variant data
    if (Array.isArray(variant.reasons_to_play)) {
      for (const r of variant.reasons_to_play) {
        if (reasons.length >= 3) break;
        if (!reasons.includes(r)) reasons.push(r);
      }
    }

    score = Math.max(0, Math.min(100, Math.round(score)));

    return {
      id: variant.id,
      status,
      score,
      needs,
      reasons: reasons.slice(0, 3)
    };
  }

  function decide(inventory) {
    const inv = normalizeInventory(inventory);
    const tierRank = { ready: 0, substitute: 1, missing: 2 };
    const results = _variants.map((v) => evaluateVariant(v, inv));
    results.sort((a, b) => {
      if (tierRank[a.status] !== tierRank[b.status]) {
        return tierRank[a.status] - tierRank[b.status];
      }
      if (b.score !== a.score) return b.score - a.score;
      return a.id.localeCompare(b.id);
    });
    return results;
  }

  function setVariants(list) {
    _variants = Array.isArray(list) ? list : [];
  }

  function getVariants() {
    return _variants;
  }

  const CV = {
    decide,
    setVariants,
    getVariants,
    normalizeInventory
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = CV;
  }
  if (global) {
    global.CV = CV;
  }
})(typeof window !== "undefined" ? window : globalThis);
