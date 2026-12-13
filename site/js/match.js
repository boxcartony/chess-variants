/* Questionnaire and matches: a few questions about the table and the mood, then ranked variants with a match
   percentage and a plain reason for the top pick. Loaded on demand by app.js for #/decide and #/matches. */
(function (global) {
  "use strict";

  const SAVE_KEY = "cv_quiz_v1";
  const TOP_KEY = "cv_quiz_top_v1";
  const VIBES_PER_QUIZ = 3;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function clamp01(x) { return Math.max(0, Math.min(1, x)); }

  /* ------------------------------------------------------------ icons (only on the "what do you have" steps) */
  const ICON = {
    screen: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    board: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17"/>',
    bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4.5V8M9.5 12.5v1M14.5 12.5v1M9.5 16.2h5"/><circle cx="12" cy="4" r="1"/>',
    two: '<circle cx="8.5" cy="8" r="3"/><circle cx="16" cy="9" r="2.5"/><path d="M3 19.5c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5M14.5 14.4c2.6-.4 5.4 1 6 5.1"/>',
    group: '<circle cx="7" cy="8" r="2.4"/><circle cx="17" cy="8" r="2.4"/><circle cx="12" cy="6" r="2.4"/><path d="M2.5 18.5c.4-2.8 2.2-4.3 4.5-4.3M21.5 18.5c-.4-2.8-2.2-4.3-4.5-4.3M7.5 19.5c.5-3.2 2.3-5 4.5-5s4 1.8 4.5 5"/>',
    set: '<path d="M7 20h11l-.7-3c0-5-.7-9.5-5-11.5L11 3.5l-1.2 2.3C7.5 7.2 5.8 9.8 5.5 12.5l2.7 1.2 2.4-1.7c.3 2.4-1.9 4.6-3.6 8z"/>',
    set2: '<path d="M4.5 20h8l-.5-2.3c0-3.8-.5-7-3.7-8.6L7.5 7.3l-.9 1.8C4.9 10.1 3.7 12 3.5 14l2 .9 1.8-1.3c.2 1.8-1.4 3.5-2.8 6.4z"/><path d="M12.5 20h8l-.5-2.3c0-3.8-.5-7-3.7-8.6l-.8-1.8-.9 1.8c-1.7 1-2.9 2.9-3.1 4.9l2 .9 1.8-1.3c.2 1.8-1.4 3.5-2.8 6.4z"/>',
    coins: '<ellipse cx="12" cy="7" rx="7" ry="2.8"/><path d="M5 7v5c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8V7M5 12v5c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8v-5"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3.2"/><circle cx="8.8" cy="8.8" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="15.2" cy="15.2" r="1.2" fill="currentColor"/>',
    shogi: '<path d="M12 3.2l5.8 3 1.6 14.6H4.6L6.2 6.2z"/>',
    xiangqi: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="5.8"/>',
  };
  function icon(name) {
    const p = ICON[name];
    return p ? `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>` : "";
  }

  /* ------------------------------------------------------------ what we know about each variant (0..1) */
  function features(v) {
    const eq = v.equipment || {};
    const t = v.traits || {};
    const d = v.difficulty || {};
    const m = v.minutes || { min: 20, max: 40 };
    const fam = v.family || "";
    const best = (v.best_for || []).map((x) => String(x).toLowerCase());
    const b0 = (eq.boards && eq.boards[0]) || null;
    const area = b0 ? (b0.files || 8) * (b0.ranks || 8) : 64;
    const is88 = !!(b0 && b0.shape === "square" && b0.files === 8 && b0.ranks === 8);
    const fairy = !!((eq.fairy && eq.fairy.length) || fam === "fairy-piece");
    const avg = ((m.min || 0) + (m.max || 0)) / 2;
    let familiar = 1;
    if (fairy) familiar -= 0.35;
    if (!is88) familiar -= 0.3;
    if (["regional", "board-topology", "hidden-information", "multi-player"].includes(fam)) familiar -= 0.25;
    if (["capture-goal", "drop", "multi-move", "asymmetric", "luck-and-dice", "blocker"].includes(fam)) familiar -= 0.15;
    const year = typeof v.year === "number" ? v.year : null;
    return {
      chaos: clamp01(((t.chaos || 3) - 1) / 4),
      luck: clamp01(((t.luck || 1) - 1) / 4),
      interact: clamp01(((t.interaction || 3) - 1) / 4),
      easy: clamp01((5 - (d.learn || 3)) / 4),
      depth: clamp01(((d.depth || 3) - 1) / 4),
      short: clamp01(1 - (avg - 8) / 50),
      familiar: clamp01(familiar),
      fairy: fairy ? 1 : 0,
      bigboard: area <= 36 ? 0 : area <= 64 ? 0.5 : 1,
      old: year == null ? 0.4 : year < 1800 ? 1 : year < 1950 ? 0.5 : 0,
      drops: fam === "drop" || best.includes("drop") ? 1 : 0,
      hidden: fam === "hidden-information" || best.includes("bluffing") || best.includes("hidden-information") ? 1 : 0,
      twomoves: fam === "multi-move" ? 1 : 0,
      goal: fam === "capture-goal" ? 1 : 0,
      asym: fam === "asymmetric" || best.includes("asymmetric") ? 1 : 0,
      topo: fam === "board-topology" || (b0 && b0.shape !== "square" && b0.shape !== "points") ? 1 : 0,
      regional: fam === "regional" ? 1 : 0,
      kids: best.includes("kids") || best.includes("beginners") || best.includes("family") ? 1 : 0,
    };
  }

  /* ------------------------------------------------------------ the vibe pool: each answer sets [target, weight] per trait */
  const VIBES = [
    { id: "mood", q: "What's the mood tonight?", opts: [
      { l: "Chaos and laughs", s: { chaos: [1, 2], luck: [0.7, 0.5] } },
      { l: "Calm and thoughtful", s: { chaos: [0, 1.5], depth: [1, 1] } },
      { l: "A bit of both", s: { chaos: [0.5, 1] } } ] },
    { id: "time", q: "How long have you got?", opts: [
      { l: "Ten minutes", s: { short: [1, 2.5] } },
      { l: "Half an hour", s: { short: [0.55, 1.5] } },
      { l: "All evening", s: { short: [0, 2] } } ] },
    { id: "novelty", q: "How far from normal chess?", opts: [
      { l: "Keep it close", s: { familiar: [1, 2.5] } },
      { l: "A few twists", s: { familiar: [0.6, 1.5] } },
      { l: "Throw out the rulebook", s: { familiar: [0, 2.5] } } ] },
    { id: "fairy", q: "Pieces with brand-new moves?", opts: [
      { l: "Yes, the stranger the better", s: { fairy: [1, 2.5] } },
      { l: "Only pieces I know", s: { fairy: [0, 2.5] } },
      { l: "Either is fine", s: {} } ] },
    { id: "luck", q: "Should luck play a part?", opts: [
      { l: "Yes, anyone can win", s: { luck: [1, 2] } },
      { l: "A little", s: { luck: [0.4, 1] } },
      { l: "No, the better player wins", s: { luck: [0, 2] } } ] },
    { id: "bluff", q: "How do you feel about bluffing?", opts: [
      { l: "Love it", s: { hidden: [1, 2.5] } },
      { l: "I want to see everything", s: { hidden: [0, 1.5] } },
      { l: "No strong feeling", s: {} } ] },
    { id: "size", q: "What size of battlefield?", opts: [
      { l: "Small and sharp", s: { bigboard: [0, 2] } },
      { l: "Classic 8×8", s: { bigboard: [0.5, 1.5] } },
      { l: "Big and sprawling", s: { bigboard: [1, 2] } } ] },
    { id: "age", q: "Old or new?", opts: [
      { l: "Centuries-old classics", s: { old: [1, 2] } },
      { l: "Modern inventions", s: { old: [0, 1.5] } },
      { l: "Don't mind", s: {} } ] },
    { id: "drops", q: "Should captured pieces come back?", opts: [
      { l: "Yes, nothing stays dead", s: { drops: [1, 2.5] } },
      { l: "No, gone is gone", s: { drops: [0, 1.5] } },
      { l: "Surprise me", s: {} } ] },
    { id: "goal", q: "Checkmate, or another way to win?", opts: [
      { l: "Another way to win", s: { goal: [1, 2.5] } },
      { l: "Good old checkmate", s: { goal: [0, 1.5] } },
      { l: "Either", s: {} } ] },
    { id: "think", q: "How hard do you want to think?", opts: [
      { l: "Hard. Make it deep", s: { depth: [1, 2] } },
      { l: "Somewhere in the middle", s: { depth: [0.5, 1] } },
      { l: "Lightly. Keep it breezy", s: { depth: [0, 1.5], easy: [1, 1] } } ] },
    { id: "learn", q: "How much rule-reading before move one?", opts: [
      { l: "None, let's go", s: { easy: [1, 2.5] } },
      { l: "A page is fine", s: { easy: [0.5, 1.5] } },
      { l: "Give me a rulebook", s: { easy: [0, 1.5], depth: [1, 1] } } ] },
    { id: "blood", q: "How bloody should it get?", opts: [
      { l: "Pieces flying off the board", s: { interact: [1, 2], chaos: [0.8, 0.5] } },
      { l: "Balanced", s: { interact: [0.5, 1] } },
      { l: "A slow squeeze", s: { interact: [0, 1.5] } } ] },
    { id: "armies", q: "Same armies, or different?", opts: [
      { l: "Different armies, different plans", s: { asym: [1, 2.5] } },
      { l: "Mirror match, fair and square", s: { asym: [0, 1.5] } },
      { l: "Either", s: {} } ] },
    { id: "who", q: "Who's at the table?", opts: [
      { l: "Chess players", s: { depth: [1, 1.5] } },
      { l: "Total beginners", s: { easy: [1, 2], kids: [1, 1] } },
      { l: "Kids", s: { kids: [1, 2], easy: [1, 1.5], short: [0.8, 1] } } ] },
    { id: "snack", q: "Pick a snack.", opts: [
      { l: "Popcorn", h: "quick handfuls", s: { short: [1, 1.5], easy: [0.8, 1] } },
      { l: "Hot wings", h: "a bit of danger", s: { chaos: [1, 1.5], interact: [1, 1] } },
      { l: "Slow-cooked stew", h: "takes its time", s: { short: [0, 1.5], depth: [1, 1] } },
      { l: "Mystery box", h: "who knows", s: { hidden: [1, 1], familiar: [0, 1] } } ] },
    { id: "movie", q: "Pick a movie.", opts: [
      { l: "A heist", h: "sneaky plans", s: { hidden: [1, 1.5] } },
      { l: "A disaster movie", h: "everything explodes", s: { chaos: [1, 2] } },
      { l: "A period drama", h: "old customs", s: { old: [1, 2] } },
      { l: "A puzzle thriller", h: "outthink them", s: { depth: [1, 2], luck: [0, 1] } } ] },
    { id: "weather", q: "Pick a weather.", opts: [
      { l: "Thunderstorm", s: { chaos: [1, 1.5], luck: [0.8, 1] } },
      { l: "Clear sky", s: { hidden: [0, 1], chaos: [0, 1] } },
      { l: "Thick fog", s: { hidden: [1, 2] } },
      { l: "Snow day", s: { short: [0, 1.5] } } ] },
    { id: "music", q: "What's playing?", opts: [
      { l: "Punk", h: "fast and loud", s: { short: [1, 1], chaos: [1, 1.5] } },
      { l: "Jazz", h: "improvise", s: { familiar: [0, 1.5], fairy: [1, 1] } },
      { l: "Classical", h: "timeless", s: { familiar: [1, 1.5], old: [0.7, 1] } },
      { l: "Lo-fi", h: "easygoing", s: { easy: [1, 1.5], depth: [0.2, 1] } } ] },
    { id: "power", q: "Pick a superpower.", opts: [
      { l: "Invisibility", s: { hidden: [1, 2] } },
      { l: "Shapeshifting", s: { fairy: [1, 2] } },
      { l: "Teleporting", s: { drops: [1, 1.5], topo: [1, 1] } },
      { l: "Super speed", s: { twomoves: [1, 2], short: [0.8, 0.5] } } ] },
    { id: "double", q: "More than one move per turn?", opts: [
      { l: "Yes, double the trouble", s: { twomoves: [1, 2.5] } },
      { l: "One at a time", s: { twomoves: [0, 1.5] } },
      { l: "Don't mind", s: {} } ] },
    { id: "strange", q: "Should the board itself be strange?", opts: [
      { l: "Yes: wrap it, bend it", s: { topo: [1, 2.5], familiar: [0, 1] } },
      { l: "Keep the board normal", s: { topo: [0, 1.5] } },
      { l: "Don't mind", s: {} } ] },
    { id: "trip", q: "Pick a trip.", opts: [
      { l: "An old palace", s: { old: [1, 1.5], regional: [1, 1] } },
      { l: "A casino", s: { luck: [1, 2] } },
      { l: "A space station", s: { fairy: [1, 1.5], old: [0, 1] } },
      { l: "A cozy cabin", s: { easy: [1, 1], chaos: [0, 1] } } ] },
    { id: "stakes", q: "How competitive is tonight?", opts: [
      { l: "Bragging rights on the line", s: { luck: [0, 1.5], depth: [1, 1] } },
      { l: "Friendly but focused", s: { depth: [0.6, 1] } },
      { l: "Just for laughs", s: { chaos: [1, 1.5], luck: [0.7, 1] } } ] },
    { id: "animal", q: "Pick an animal.", opts: [
      { l: "Fox", h: "cunning", s: { hidden: [1, 1.5] } },
      { l: "Octopus", h: "many arms", s: { twomoves: [1, 1.5], fairy: [0.7, 0.5] } },
      { l: "Bull", h: "charges in", s: { interact: [1, 1.5], chaos: [0.8, 1] } },
      { l: "Owl", h: "patient", s: { depth: [1, 1.5], chaos: [0, 1] } } ] },
    { id: "culture", q: "A game from another chess tradition?", opts: [
      { l: "Yes, teach me one", s: { regional: [1, 2.5] } },
      { l: "Stick with Western chess", s: { regional: [0, 1.5] } },
      { l: "Either", s: {} } ] },
    { id: "comeback", q: "Should the underdog get a comeback?", opts: [
      { l: "Always", s: { luck: [0.7, 1], drops: [0.8, 1], chaos: [0.7, 1] } },
      { l: "Sometimes", s: {} },
      { l: "No, earn it", s: { luck: [0, 1.5] } } ] },
    { id: "pastime", q: "Which do you enjoy most?", opts: [
      { l: "Solving a puzzle", s: { depth: [1, 1.5], luck: [0, 1] } },
      { l: "Rolling dice", s: { luck: [1, 2] } },
      { l: "Reading a poker face", s: { hidden: [1, 2] } },
      { l: "Building something new", s: { fairy: [1, 1], familiar: [0, 1] } } ] },
    { id: "surprise", q: "How surprised do you want to be?", opts: [
      { l: "Every move", s: { chaos: [1, 1.5], familiar: [0, 1] } },
      { l: "Now and then", s: { chaos: [0.5, 1] } },
      { l: "No surprises", s: { chaos: [0, 1.5], luck: [0, 1] } } ] },
    { id: "ending", q: "How should it end?", opts: [
      { l: "A quick knockout", s: { short: [1, 1.5], interact: [1, 1] } },
      { l: "A long, tense endgame", s: { short: [0, 1.5], depth: [1, 1] } },
      { l: "Somehow unexpectedly", s: { goal: [1, 1.5] } } ] },
    { id: "command", q: "Which would you rather command?", opts: [
      { l: "A cannon that leaps to fire", s: { fairy: [1, 1.5], regional: [0.7, 0.5] } },
      { l: "A duck that blocks everyone", s: { fairy: [1, 1], chaos: [1, 1] } },
      { l: "A plain old queen", s: { familiar: [1, 2], fairy: [0, 1] } },
      { l: "An army they can't see", s: { hidden: [1, 2] } } ] },
    { id: "noise", q: "How loud will the table get?", opts: [
      { l: "Shouting and groaning", s: { chaos: [1, 1.5], interact: [1, 1] } },
      { l: "Some trash talk", s: { chaos: [0.5, 1] } },
      { l: "Library quiet", s: { chaos: [0, 1.5], depth: [0.8, 1] } } ] },
  ];
  const VIBE_BY_ID = new Map(VIBES.map((q) => [q.id, q]));
  function mainTrait(q) {
    const s = q.opts[0].s;
    return Object.keys(s).sort((a, b) => s[b][1] - s[a][1])[0];
  }

  /* ------------------------------------------------------------ gear */
  const GEAR = [
    { k: "set", l: "A chess set and board", i: "set" },
    { k: "set2", l: "A second set", i: "set2" },
    { k: "coins", l: "Coins or counters", i: "coins" },
    { k: "dice", l: "Dice", i: "dice" },
    { k: "shogi", l: "A shogi set", i: "shogi" },
    { k: "xiangqi", l: "A xiangqi or janggi set", i: "xiangqi" },
  ];
  function inventoryFromGear(gear, players) {
    const g = new Set(gear || []);
    const boards = [];
    let sets = 0, tokens = 0;
    if (g.has("set")) { sets = 1; boards.push({ shape: "square", files: 8, ranks: 8, count: g.has("set2") ? 2 : 1 }); }
    if (g.has("set2")) { sets += 1; if (!g.has("set")) boards.push({ shape: "square", files: 8, ranks: 8, count: 1 }); }
    if (g.has("coins")) tokens += 30;
    if (g.has("shogi")) { boards.push({ shape: "square", files: 9, ranks: 9, count: 1 }); tokens += 40; }
    if (g.has("xiangqi")) { boards.push({ shape: "points", files: 9, ranks: 10, count: 1 }); tokens += 32; }
    return {
      boards, sets, spare: { K: 0, Q: 0, R: 0, B: 0, N: 0, P: 0 }, tokens,
      dice: g.has("dice") ? 2 : 0, clock: false, players: players === "group" ? 4 : 2,
    };
  }

  /* ------------------------------------------------------------ saved answers */
  function loadSaved() {
    try {
      const s = JSON.parse(global.localStorage.getItem(SAVE_KEY) || "null");
      return s && typeof s === "object" && s.how ? s : null;
    } catch (_) { return null; }
  }
  function save(state) {
    try { global.localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {}
  }
  function loadTop() {
    try {
      const t = JSON.parse(global.localStorage.getItem(TOP_KEY) || "null");
      return t && t.id && typeof t.pct === "number" ? t : null;
    } catch (_) { return null; }
  }

  function drawVibes(previous) {
    const prev = new Set(previous || []);
    const pool = VIBES.slice().sort(() => Math.random() - 0.5);
    pool.sort((a, b) => (prev.has(a.id) ? 1 : 0) - (prev.has(b.id) ? 1 : 0));
    const out = [], traits = new Set();
    for (const q of pool) {
      const t = mainTrait(q);
      if (traits.has(t)) continue;
      traits.add(t);
      out.push(q.id);
      if (out.length >= VIBES_PER_QUIZ) break;
    }
    return out;
  }

  /* ------------------------------------------------------------ scoring */
  function targetsFor(state) {
    // a light default so that ties go to games that are quick to learn and still deep; too light to be quoted as a reason
    const tg = { easy: { t: 0.75, w: 0.3 }, depth: { t: 0.75, w: 0.3 } };
    (state.asked || []).forEach((qid) => {
      const q = VIBE_BY_ID.get(qid);
      const a = state.answers ? state.answers[qid] : null;
      if (!q || a == null || !q.opts[a]) return;
      Object.entries(q.opts[a].s).forEach(([k, tw]) => {
        const cur = tg[k];
        if (!cur) tg[k] = { t: tw[0], w: tw[1] };
        else { const w = cur.w + tw[1]; tg[k] = { t: (cur.t * cur.w + tw[0] * tw[1]) / w, w }; }
      });
    });
    return tg;
  }

  function rank(state, ctx) {
    const list = ctx.getVariants();
    const tg = targetsFor(state);
    const inv = state.how === "board" ? inventoryFromGear(state.gear, state.players) : null;
    const statusById = inv ? new Map(ctx.decide(inv).map((r) => [r.id, r.status])) : null;
    const hideShogi = ctx.getHideShogi();
    const rows = [];
    list.forEach((v) => {
      if (hideShogi && ctx.isShogi(v)) return;
      const eq = v.equipment || {};
      const pl = eq.players || { min: 2, max: 2 };
      const enforced = !!(v.play && v.play.mode === "enforced");
      if (state.players === "group" && pl.max < 3) return;
      if (state.players !== "group" && pl.min > 2) return;
      let status = null;
      if (inv) {
        status = statusById.get(v.id) || "missing";
        if (status === "missing") return;
      }
      const f = features(v);
      let num = 0, den = 0;
      const parts = [];
      Object.entries(tg).forEach(([k, { t, w }]) => {
        const close = 1 - Math.abs(t - f[k]);
        num += w * close; den += w;
        parts.push({ k, t, w, close });
      });
      // how you'll play counts too: on screen, rules we enforce (and a bot); on a table, the gear you have
      let fit, fitW;
      if (state.how === "screen") {
        fit = enforced ? 1 : (state.players === "bot" ? 0.2 : 0.65);
        fitW = state.players === "bot" ? 3 : 1.5;
      } else {
        fit = status === "ready" ? 1 : 0.8;
        fitW = 1.5;
      }
      num += fitW * fit; den += fitW;
      const score = den ? num / den : 0;
      rows.push({ v, f, parts, score, status, enforced, pct: Math.min(99, Math.round(score * 100)) });
    });
    rows.sort((a, b) => b.score - a.score || (b.enforced - a.enforced) ||
      ((b.v.art && b.v.art.cover ? 1 : 0) - (a.v.art && a.v.art.cover ? 1 : 0)) || a.v.name.localeCompare(b.v.name));
    return rows;
  }

  /* ------------------------------------------------------------ explanations */
  function fairyNames(v) {
    const names = ((v.equipment && v.equipment.fairy) || []).map((x) => x.name).filter(Boolean);
    return Array.from(new Set(names)).slice(0, 2);
  }
  function boardTxt(v) {
    const b = v.equipment && v.equipment.boards && v.equipment.boards[0];
    return b ? `${b.files}×${b.ranks}` : "";
  }
  function phrase(row, k, wantHigh) {
    const v = row.v, f = row.f, m = v.minutes || {};
    const mins = m.min != null ? `${m.min}–${m.max} minutes` : "";
    switch (k) {
      case "chaos": return wantHigh ? "It's one of the wilder games here" : "It stays calm and orderly";
      case "luck": return wantHigh ? "Luck plays a real part, so anyone can win" : "There's no luck in it: the better player wins";
      case "interact": return wantHigh ? "Pieces clash early and often" : "It's a slow, positional game";
      case "easy": return wantHigh ? "You can learn it in a couple of minutes" : "There's plenty to learn, in a good way";
      case "depth": return wantHigh ? "It rewards deep thinking" : "Nobody needs to think ten moves ahead";
      case "short": return wantHigh ? `A game takes ${mins}` : `At ${mins} it fills the evening`;
      case "familiar": return wantHigh ? "It still feels like chess" : "It feels nothing like ordinary chess";
      case "fairy": {
        const n = fairyNames(v);
        return wantHigh ? (n.length ? `New pieces to try: ${n.join(" and ")}` : "It brings pieces you've never played") : "It uses only the pieces you know";
      }
      case "bigboard": return f.bigboard === 1 ? `It's played on a big ${boardTxt(v)} board` : f.bigboard === 0 ? `A small ${boardTxt(v)} board keeps it tight` : "It's played on the familiar 8×8 board";
      case "old": return wantHigh ? (v.year ? `People have played it since ${v.year < 0 ? Math.abs(v.year) + " BC" : v.year}` : "It's a long-standing tradition") : (v.year ? `It's a modern invention (${v.year})` : "It's a modern invention");
      case "drops": return wantHigh ? "Captured pieces come back into play" : "Captured pieces stay off the board";
      case "hidden": return wantHigh ? "You can't see everything your opponent has" : "Everything is out on the board";
      case "twomoves": return wantHigh ? "You get more than one move per turn" : "One move per turn, like normal";
      case "goal": return wantHigh ? "You win a different way than checkmate" : "You still win by checkmate";
      case "asym": return wantHigh ? "The two armies are different" : "Both sides start the same";
      case "topo": return wantHigh ? "The board itself has a twist" : "The board is a normal board";
      case "regional": return wantHigh ? "It's a chess tradition from another part of the world" : "It's in the Western chess family";
      case "kids": return wantHigh ? "It works well for kids and beginners" : "";
      default: return "";
    }
  }
  function fitPhrase(row, state) {
    if (state.how === "screen") {
      if (row.enforced) return state.players === "bot" ? "The rules are built in here, so you can play the bot right now" : "The rules are built in here, so you can play on this screen right now";
      return "You can play it here; the rules aren't checked automatically yet";
    }
    if (row.status === "ready") return "You already have everything it needs";
    if (row.status === "substitute") return "You can play it with a few stand-ins from your table";
    return "";
  }
  function reasons(row, state, max) {
    const out = [];
    row.parts.filter((p) => p.close >= 0.75 && p.w >= 1)
      .sort((a, b) => b.w * b.close - a.w * a.close)
      .forEach((p) => {
        const s = phrase(row, p.k, p.t >= 0.5);
        if (s && !out.includes(s)) out.push(s);
      });
    const fp = fitPhrase(row, state);
    const list = out.slice(0, Math.max(1, max - 1));
    if (fp) list.push(fp);
    return list.slice(0, max);
  }
  function edgeOver(a, b, state, said) {
    if (!b) return "";
    let best = null;
    a.parts.forEach((p) => {
      const q = b.parts.find((x) => x.k === p.k);
      const gain = p.w * (p.close - (q ? q.close : 0));
      const fresh = !(said || []).includes(phrase(a, p.k, p.t >= 0.5));
      const rankGain = gain + (fresh ? 0.01 : 0);
      if (gain > 0.05 && (!best || rankGain > best.rankGain)) best = { p, gain, rankGain };
    });
    if (best) {
      const s = phrase(a, best.p.k, best.p.t >= 0.5);
      if (s) return `It edges out ${b.v.name}: ${s.charAt(0).toLowerCase() + s.slice(1)}.`;
    }
    if (a.enforced && !b.enforced && state.how === "screen") return `It edges out ${b.v.name} because its rules are built in here.`;
    if (state.how === "board" && a.status === "ready" && b.status !== "ready") return `It edges out ${b.v.name} because you need no stand-ins.`;
    return `${b.v.name} is just as close a match; try both.`;
  }
  const noHook = new Set();   // top matches whose file did not load: the hook falls back to the tagline
  function hook(v) {
    const raw = String(v.sets_apart || "").trim();
    if (!raw) return String(v.tagline || "");
    const m = /^(.{40,170}?[.!?])(\s|$)/.exec(raw);
    let s = m ? m[1] : raw;
    if (s.length > 170) s = s.slice(0, 160).replace(/[\s,;:—-]+\S*$/, "") + "…";
    return s;
  }

  /* ------------------------------------------------------------ quiz UI */
  function stepsFor(state) {
    const steps = [{ kind: "how" }];
    if (state.how === "board") steps.push({ kind: "gear" });
    steps.push({ kind: "players" });
    (state.asked || []).forEach((qid) => steps.push({ kind: "vibe", qid }));
    return steps;
  }

  function renderQuiz(root, ctx) {
    document.title = "Find your variant — Chess Variants";
    const prev = loadSaved();
    const state = {
      how: null, gear: ["set"], players: null, answers: {},
      asked: drawVibes(prev && prev.asked),
    };
    const how = ctx.params && ctx.params.get("how");
    let i = 0;
    if (how === "screen" || how === "board") { state.how = how; i = 1; }

    function finish() {
      state.at = Date.now();
      save(state);
      if (state.how === "board" && typeof ctx.setInventory === "function") ctx.setInventory(inventoryFromGear(state.gear, state.players));
      global.location.hash = "#/matches";
    }

    function optBtn(attrs, label, hint, ic, pressed) {
      return `<button type="button" class="quiz-opt${ic ? " has-icon" : ""}" ${attrs}${pressed != null ? ` aria-pressed="${pressed ? "true" : "false"}"` : ""}>
        ${ic ? `<span class="quiz-opt-icon">${icon(ic)}</span>` : ""}
        <span class="quiz-opt-text"><strong>${esc(label)}</strong>${hint ? `<span>${esc(hint)}</span>` : ""}</span>
      </button>`;
    }

    function paint() {
      const steps = stepsFor(state);
      const step = steps[i];
      const n = steps.length;
      let title = "", body = "", foot = "";
      if (step.kind === "how") {
        title = "How are you playing?";
        body = optBtn('data-how="screen"', "On this screen", "bot or friend", "screen") +
               optBtn('data-how="board"', "On a real board", "", "board");
      } else if (step.kind === "gear") {
        title = "What's on your table?";
        body = `<div class="quiz-grid">${GEAR.map((g) => optBtn(`data-gear="${g.k}"`, g.l, "", g.i, state.gear.includes(g.k))).join("")}</div>`;
        foot = `<button type="button" class="btn btn-primary btn-block" id="quiz-next"${state.gear.length ? "" : " disabled"}>Next</button>`;
      } else if (step.kind === "players") {
        title = "Who's playing?";
        body = state.how === "screen"
          ? optBtn('data-players="bot"', "Me against the bot", "", "bot") + optBtn('data-players="two"', "Two of us, one screen", "", "two")
          : optBtn('data-players="two"', "Two players", "", "two") + optBtn('data-players="group"', "Three or four", "", "group");
      } else {
        const q = VIBE_BY_ID.get(step.qid);
        title = q.q;
        body = q.opts.map((o, k) => optBtn(`data-vibe="${k}"`, o.l, o.h || "", "", null)).join("");
      }
      root.innerHTML = `
        <section class="quiz-shell" data-cv="decider" aria-label="Find your variant">
          <div class="quiz-top">
            <button type="button" class="icon-btn" id="quiz-back" aria-label="${i === 0 ? "Back to home" : "Previous question"}">&larr;</button>
            <div class="quiz-progress" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${i + 1}" aria-label="Question ${i + 1} of ${n}">
              ${steps.map((_, k) => `<span class="${k <= i ? "is-on" : ""}"></span>`).join("")}
            </div>
            <span class="quiz-count">${i + 1}/${n}</span>
          </div>
          <h1 class="quiz-q">${esc(title)}</h1>
          <div class="quiz-opts">${body}</div>
          ${foot}
        </section>`;
      const next = () => { if (i < stepsFor(state).length - 1) { i++; paint(); global.scrollTo(0, 0); } else finish(); };
      root.querySelector("#quiz-back").addEventListener("click", () => {
        if (i === 0) { global.location.hash = "#/"; return; }
        i--; paint();
      });
      root.querySelectorAll("[data-how]").forEach((b) => b.addEventListener("click", () => { state.how = b.getAttribute("data-how"); state.players = null; next(); }));
      root.querySelectorAll("[data-players]").forEach((b) => b.addEventListener("click", () => { state.players = b.getAttribute("data-players"); next(); }));
      root.querySelectorAll("[data-vibe]").forEach((b) => b.addEventListener("click", () => {
        state.answers[step.qid] = Number(b.getAttribute("data-vibe"));
        next();
      }));
      root.querySelectorAll("[data-gear]").forEach((b) => b.addEventListener("click", () => {
        const k = b.getAttribute("data-gear");
        state.gear = state.gear.includes(k) ? state.gear.filter((x) => x !== k) : state.gear.concat(k);
        b.setAttribute("aria-pressed", state.gear.includes(k) ? "true" : "false");
        const nb = root.querySelector("#quiz-next");
        if (nb) nb.disabled = !state.gear.length;
      }));
      const nb = root.querySelector("#quiz-next");
      if (nb) nb.addEventListener("click", () => { if (state.gear.length) next(); });
    }
    paint();
  }

  /* ------------------------------------------------------------ matches UI */
  function renderMatches(root, ctx) {
    const state = loadSaved();
    if (!state) { global.location.replace("#/decide"); return; }
    document.title = "Your matches — Chess Variants";
    const rows = rank(state, ctx);
    const hideShogi = ctx.getHideShogi();
    const shogiChip = `<button type="button" class="chip${hideShogi ? " is-active" : ""}" id="match-shogi" aria-pressed="${hideShogi ? "true" : "false"}">Hide shogi games</button>`;
    if (!rows.length) {
      try { global.localStorage.removeItem(TOP_KEY); } catch (_) {}
      root.innerHTML = `
        <section class="club-card empty-state" data-cv="matches">
          <h1>Nothing fits that table</h1>
          <p>Try playing here on the screen instead: every game works without gear.</p>
          <a href="#/decide?how=screen" class="btn btn-primary btn-block">Play on this screen</a>
          <div class="match-foot">${shogiChip}</div>
        </section>`;
      bindShogi();
      return;
    }
    // the hook line comes from the top match's full record (its own small file)
    const topId = rows[0].v.id;
    if (typeof ctx.ensureVariant === "function" && !("sets_apart" in rows[0].v) && !noHook.has(topId)) {
      root.innerHTML = `<section class="club-card"><p>Loading full rules…</p></section>`;
      const again = () => { if ((global.location.hash || "").indexOf("#/matches") === 0) renderMatches(root, ctx); };
      ctx.ensureVariant(topId).then(again).catch(() => { noHook.add(topId); again(); });
      return;
    }
    const top = rows[0];
    const runner = rows[1];
    try { global.localStorage.setItem(TOP_KEY, JSON.stringify({ id: top.v.id, name: top.v.name, pct: top.pct, thumb: top.v.art && top.v.art.thumb || "" })); } catch (_) {}
    const why = reasons(top, state, 3);
    const v = top.v;
    const cover = v.art && v.art.cover;
    const rest = rows.slice(1, 7).filter((r) => r.pct >= 60);
    const used = new Set(why);
    root.innerHTML = `
      <section class="match-shell" data-cv="matches">
        <article class="match-hero">
          <div class="match-hero-media">
            ${cover ? `<img src="${esc(cover)}" alt="${esc(v.name)} box art" width="600" height="800" class="match-hero-img">` : `<div class="match-hero-board">${ctx.renderThumb ? ctx.renderThumb(v) : ""}</div>`}
            <span class="match-badge"><strong>${top.pct}%</strong> match</span>
          </div>
          <div class="match-hero-body">
            <span class="eyebrow">Your best match</span>
            <h1>${esc(v.name)}</h1>
            <p class="match-hook">${esc(hook(v))}</p>
            <h2 class="match-why-h">Why it's your pick</h2>
            <ul class="match-why">${why.map((r) => `<li>${esc(r)}.</li>`).join("")}</ul>
            ${runner ? `<p class="match-edge">${esc(edgeOver(top, runner, state, why))}</p>` : ""}
            <div class="match-actions">
              <a href="#/play/${esc(v.id)}" class="btn btn-primary">Play</a>
              <a href="#/v/${esc(v.id)}" class="btn btn-secondary">Rules</a>
            </div>
          </div>
        </article>
        ${rest.length ? `
        <h2 class="match-list-h">Also good for you</h2>
        <ol class="match-list">
          ${rest.map((r) => {
            // a reason this game hasn't already been sold on, else what the game is
            let rs = reasons(r, state, 4).find((x) => !used.has(x));
            if (rs) used.add(rs);
            else rs = r.v.tagline;
            return `<li><a href="#/v/${esc(r.v.id)}" class="match-row">
              <span class="match-row-pct">${r.pct}%</span>
              <span class="match-row-body"><strong>${esc(r.v.name)}</strong><span>${esc(rs)}</span></span>
              <span class="match-row-bar" aria-hidden="true"><i style="width:${r.pct}%"></i></span>
            </a></li>`;
          }).join("")}
        </ol>` : ""}
        <div class="match-foot">
          <a href="#/decide" class="btn btn-secondary">Ask me again</a>
          ${shogiChip}
        </div>
      </section>`;
    bindShogi();

    function bindShogi() {
      const b = root.querySelector("#match-shogi");
      if (b) b.addEventListener("click", () => { ctx.setHideShogi(!ctx.getHideShogi()); renderMatches(root, ctx); });
    }
  }

  global.CVMatch = { renderQuiz, renderMatches, loadSaved, loadTop, rank, features, VIBES, _drawVibes: drawVibes };
})(typeof window !== "undefined" ? window : globalThis);
