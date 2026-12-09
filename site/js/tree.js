/* Family lines: the variant tree as readable lineages.
   #/tree               one card per family line (a game and everything that grew out of it)
   #/tree?line=<id>     that line drawn as an indented tree, oldest at the top
   #/tree?focus=<id>    the line that holds <id>, scrolled to it and highlighted
   Only links between variants in the catalogue are used: a line is a real "came from" chain. */
(function (global) {
  "use strict";

  // The big lines, chosen by hand: each one is a game other games are built on. A line does
  // not walk through another big line's root; that root shows as a link to its own line.
  const MAJOR_ROOTS = ["chaturanga", "shogi", "capablanca-chess", "los-alamos", "marseillais-chess", "kriegspiel", "alice-chess", "chaturaji"];
  const UNDATED = 1990;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  const yearOf = (v) => (v && typeof v.year === "number" ? v.year : UNDATED);
  const thumbOf = (v) => (v && v.art && v.art.thumb) || "";

  function buildGraph(variants) {
    const byId = new Map(variants.map((v) => [v.id, v]));
    const parents = new Map(), kids = new Map();
    variants.forEach((v) => {
      const ps = ((v.lineage && v.lineage.parents) || []).filter((p) => typeof p === "string" && p !== v.id && byId.has(p));
      parents.set(v.id, ps);
      ps.forEach((p) => { if (!kids.has(p)) kids.set(p, []); kids.get(p).push(v.id); });
    });
    kids.forEach((list) => list.sort((a, b) => yearOf(byId.get(a)) - yearOf(byId.get(b)) || a.localeCompare(b)));
    return { byId, parents, kids };
  }

  // Every line: its root, the games in it, and for each game the one parent it hangs from here.
  function buildLines(g) {
    const majors = MAJOR_ROOTS.filter((id) => g.byId.has(id));
    const majorSet = new Set(majors);
    const covered = new Set();
    const lines = [];

    function grow(root) {
      const members = new Set([root]), stops = new Set();
      const queue = [root];
      while (queue.length) {
        const id = queue.shift();
        (g.kids.get(id) || []).forEach((c) => {
          if (members.has(c)) return;
          members.add(c);
          if (majorSet.has(c)) stops.add(c); else queue.push(c);
        });
      }
      // Hang each game from its most recent parent inside this line (a stop is never a parent here).
      const hangFrom = new Map();
      members.forEach((id) => {
        if (id === root) return;
        const ps = (g.parents.get(id) || []).filter((p) => members.has(p) && !stops.has(p) && p !== id);
        ps.sort((a, b) => yearOf(g.byId.get(b)) - yearOf(g.byId.get(a)));
        hangFrom.set(id, ps[0] || root);
      });
      // Guard against a loop in the data: anything that cannot reach the root hangs from it.
      members.forEach((id) => {
        const seen = new Set([id]);
        let cur = hangFrom.get(id);
        while (cur && cur !== root) {
          if (seen.has(cur)) { hangFrom.set(id, root); break; }
          seen.add(cur); cur = hangFrom.get(cur);
        }
      });
      const children = new Map();
      hangFrom.forEach((p, id) => { if (!children.has(p)) children.set(p, []); children.get(p).push(id); });
      children.forEach((list) => list.sort((a, b) => yearOf(g.byId.get(a)) - yearOf(g.byId.get(b)) || a.localeCompare(b)));
      members.forEach((id) => { if (!stops.has(id)) covered.add(id); });
      return { root, members, stops, children, size: members.size - 1 };
    }

    majors.forEach((r) => lines.push(grow(r)));
    // Smaller families: any game with no parent in the catalogue that others grew from.
    const rest = [...g.byId.keys()]
      .filter((id) => !covered.has(id) && !(g.parents.get(id) || []).length && (g.kids.get(id) || []).length)
      .sort((a, b) => yearOf(g.byId.get(a)) - yearOf(g.byId.get(b)));
    rest.forEach((r) => { if (!covered.has(r)) lines.push(grow(r)); });
    lines.sort((a, b) => b.size - a.size || yearOf(g.byId.get(a.root)) - yearOf(g.byId.get(b.root)));
    return lines;
  }

  function lineFor(lines, id) {
    return lines.find((l) => l.root === id) || lines.find((l) => l.members.has(id) && !l.stops.has(id)) || null;
  }

  // Descendants in display order, for the strip of pictures on a card.
  function ordered(line) {
    const out = [];
    (function walk(id) { (line.children.get(id) || []).forEach((c) => { out.push(c); walk(c); }); })(line.root);
    line.stops.forEach((s) => { if (!out.includes(s)) out.push(s); });
    return out;
  }

  function cardHTML(g, line) {
    const v = g.byId.get(line.root);
    const ids = ordered(line).sort((a, b) => yearOf(g.byId.get(a)) - yearOf(g.byId.get(b)));
    const show = ids.length > 6 ? ids.slice(0, 5) : ids;
    const strip = show.map((id) => `<img src="${esc(thumbOf(g.byId.get(id)))}" alt="" loading="lazy" width="40" height="40">`).join("")
      + (ids.length > show.length ? `<span class="fl-more" aria-hidden="true">+${ids.length - show.length}</span>` : "");
    return `<a class="fl-card" href="#/tree?line=${esc(line.root)}" aria-label="${esc(v.name)}: ${line.size} ${line.size === 1 ? "game" : "games"} grew from it">
      <span class="fl-top"><img src="${esc(thumbOf(v))}" alt="" width="64" height="64"><span class="fl-name">${esc(v.name)}</span></span>
      <span class="fl-strip" aria-hidden="true">${strip}</span>
    </a>`;
  }

  function renderList(root, g, lines) {
    root.innerHTML = `<section class="fl" data-cv="tree">
      <h1 class="fl-h1">Family lines</h1>
      <div class="fl-list">${lines.map((l) => cardHTML(g, l)).join("")}</div>
    </section>`;
  }

  function rowHTML(g, line, id, depth, focusId) {
    const v = g.byId.get(id);
    const isStop = line.stops.has(id);
    const href = isStop ? `#/tree?line=${esc(id)}` : `#/v/${esc(id)}`;
    const yr = typeof v.year === "number" ? `<span class="fl-yr">${v.year}</span>` : "";
    const kidsHere = line.children.get(id) || [];
    const more = isStop ? `<span class="fl-go">${(g.kids.get(id) || []).length} more in its own line →</span>` : "";
    const row = `<a class="fl-row${id === focusId ? " is-focus" : ""}" href="${href}" data-fl="${esc(id)}">
        <img src="${esc(thumbOf(v))}" alt="" loading="lazy" width="${depth ? 48 : 72}" height="${depth ? 48 : 72}">
        <span class="fl-txt"><span class="fl-n">${esc(v.name)}${yr}</span><span class="fl-w">${esc(v.tagline || "")}</span>${more}</span>
      </a>`;
    const sub = kidsHere.length ? `<ul>${kidsHere.map((c) => rowHTML(g, line, c, depth + 1, focusId)).join("")}</ul>` : "";
    return `<li${depth ? "" : ' class="fl-root"'}>${row}${sub}</li>`;
  }

  function renderLine(root, g, lines, line, focusId) {
    const v = g.byId.get(line.root);
    const from = (g.parents.get(line.root) || []).map((p) => {
      const pv = g.byId.get(p);
      const pl = lineFor(lines, p);
      const href = pl ? `#/tree?line=${esc(pl.root)}&focus=${esc(p)}` : `#/v/${esc(p)}`;
      return `<a class="fl-from" href="${href}"><img src="${esc(thumbOf(pv))}" alt="" width="34" height="34">${esc(pv.name)}</a>`;
    }).join("");
    const note = v.lineage && v.lineage.note ? `<p class="fl-note">${esc(v.lineage.note)}</p>` : "";
    root.innerHTML = `<section class="fl" data-cv="tree">
      <a class="back-link" href="#/tree">← Family lines</a>
      ${from ? `<div class="fl-froms"><span class="fl-lbl">Came from</span>${from}</div>` : ""}
      <ul class="fl-tree">${rowHTML(g, line, line.root, 0, focusId)}</ul>
      ${note}
    </section>`;
    if (focusId && focusId !== line.root) {
      const el = root.querySelector(`[data-fl="${CSS.escape(focusId)}"]`);
      if (el && el.scrollIntoView) requestAnimationFrame(() => el.scrollIntoView({ block: "center" }));
    }
  }

  let cache = null;
  function model(variants) {
    if (!cache || cache.variants !== variants) {
      const g = buildGraph(variants);
      cache = { variants, g, lines: buildLines(g) };
    }
    return cache;
  }

  function renderTreeView(root, variants, _results, options) {
    const opts = options || {};
    const { g, lines } = model(variants);
    let line = opts.lineId ? lines.find((l) => l.root === opts.lineId) : null;
    if (!line && opts.focusId) line = lineFor(lines, opts.focusId);
    if (line) {
      document.title = `${g.byId.get(line.root).name} family line — Chess Variants`;
      renderLine(root, g, lines, line, opts.focusId || null);
    } else {
      document.title = "Family lines — Chess Variants";
      renderList(root, g, lines);
    }
  }

  // For the variant page: does this game sit in a family line?
  function hasLine(variants, id) {
    const { lines } = model(variants);
    return !!lineFor(lines, id);
  }

  global.CVTree = { renderTreeView, hasLine, MAJOR_ROOTS };
})(typeof window !== "undefined" ? window : globalThis);
