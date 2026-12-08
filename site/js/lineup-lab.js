/* #/lab/lineup: every 3D piece model in one labelled turntable grid (behind the curtain). */
(function (global) {
  "use strict";

  let piecesPromise = null;
  function ensurePieces() {
    if (global.CVPieces3D) return Promise.resolve(global.CVPieces3D);
    if (piecesPromise) return piecesPromise;
    piecesPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "js/pieces3d.js";
      s.onload = () => resolve(global.CVPieces3D);
      s.onerror = () => { piecesPromise = null; reject(new Error("pieces3d.js could not load")); };
      document.head.appendChild(s);
    });
    return piecesPromise;
  }

  const CSS = `
  .lu-wrap{padding-bottom:24px}
  .lu-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap}
  .lu-head h1{margin:0}
  .lu-sub{margin:6px 0 0;opacity:.75;font-size:.95rem}
  .lu-side{display:inline-flex;border:1px solid rgba(200,170,100,.45);border-radius:999px;overflow:hidden}
  .lu-side button{appearance:none;border:0;background:transparent;color:inherit;font:inherit;font-size:.9rem;padding:8px 14px;min-height:40px;cursor:pointer}
  .lu-side button[aria-pressed="true"]{background:rgba(200,160,80,.28)}
  .lu-fam{margin:22px 0 8px;font-size:1.05rem;letter-spacing:.02em}
  .lu-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  .lu-cell{margin:0;padding:0;border-radius:14px;overflow:hidden;background:#13301f;border:1px solid rgba(200,170,100,.18);cursor:pointer;position:relative}
  .lu-cell canvas{display:block;width:100%;aspect-ratio:4/5;height:auto}
  .lu-cell figcaption{padding:5px 4px 7px;font-size:.78rem;line-height:1.2;text-align:center;color:#f3ead6;background:#0c1f14}
  .lu-cell figcaption b{display:block;font-weight:600}
  .lu-cell figcaption span{display:block;opacity:.7;font-size:.68rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  @media (min-width:640px){.lu-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
  .lu-detail{position:fixed;inset:0;z-index:60;background:rgba(4,10,7,.94);display:flex;flex-direction:column;align-items:center;overflow:auto;padding:16px 12px 32px}
  .lu-detail-bar{width:100%;max-width:560px;display:flex;justify-content:space-between;align-items:center;color:#f3ead6;margin-bottom:10px}
  .lu-detail-bar h2{margin:0;font-size:1.2rem}
  .lu-detail-bar button{appearance:none;border:1px solid rgba(200,170,100,.5);background:transparent;color:inherit;border-radius:999px;min-height:40px;padding:0 16px;font:inherit;cursor:pointer}
  .lu-detail-pair{width:100%;max-width:560px;display:grid;gap:10px}
  .lu-detail-pair.has-art{grid-template-columns:1fr 1fr}
  .lu-detail-pair figure{margin:0;border-radius:14px;overflow:hidden;background:#13301f;position:relative}
  .lu-detail-pair canvas,.lu-detail-pair img{display:block;width:100%;aspect-ratio:1/1;height:auto;object-fit:cover;touch-action:none}
  .lu-detail-pair figcaption{position:absolute;left:8px;top:6px;font-size:.72rem;color:#f3ead6;opacity:.8}
  `;
  function injectCSS() {
    if (document.getElementById("lu-style")) return;
    const st = document.createElement("style");
    st.id = "lu-style";
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  // ---------- one studio scene, re-used for every cell ----------
  function backdropTexture(THREE) {
    const c = document.createElement("canvas");
    c.width = 4; c.height = 256;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#0f2a1b");
    g.addColorStop(0.55, "#1b4a31");
    g.addColorStop(1, "#16402a");
    x.fillStyle = g;
    x.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function feltTexture(THREE) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = "#1d5436";
    x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 9000; i++) {
      const v = Math.random();
      x.fillStyle = v > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.06)";
      x.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 6);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeStage(THREE, P, renderer) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;
    const scene = new THREE.Scene();
    scene.background = backdropTexture(THREE);
    scene.environment = P.studio(THREE, renderer).env;
    scene.fog = new THREE.Fog(0x163d28, 4.2, 9);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: feltTexture(THREE), roughness: 0.95, metalness: 0, envMapIntensity: 0.35 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const key = new THREE.DirectionalLight(0xfff1dc, 2.1);
    key.position.set(-1.6, 3.2, 2.0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -1; key.shadow.camera.right = 1; key.shadow.camera.top = 1.4; key.shadow.camera.bottom = -0.6;
    key.shadow.camera.near = 0.5; key.shadow.camera.far = 8;
    key.shadow.radius = 9;
    key.shadow.blurSamples = 16;
    key.shadow.bias = -0.0005;
    key.target.position.set(0, 0.4, 0);
    scene.add(key, key.target);
    const rim = new THREE.DirectionalLight(0xdfe9ff, 0.9);
    rim.position.set(1.5, 2.2, -2.4);
    scene.add(rim);
    scene.add(new THREE.HemisphereLight(0xfff6e8, 0x0d2416, 0.25));
    const contact = P.contactShadow(THREE, 0.5);
    scene.add(contact);
    const holder = new THREE.Group();
    scene.add(holder);
    const camera = new THREE.PerspectiveCamera(26, 4 / 5, 0.1, 50);
    return { scene, camera, holder };
  }

  function frame(THREE, camera, obj, aspect) {
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const h = Math.max(size.y, 0.75);
    const w = Math.max(size.x, size.z, 0.6);
    camera.aspect = aspect;
    const vfov = (camera.fov * Math.PI) / 180;
    const fitH = (h * 1.04) / (2 * Math.tan(vfov / 2));
    const fitW = (w * 1.12) / (2 * Math.tan(vfov / 2) * aspect);
    const d = Math.max(fitH, fitW) + w * 0.35;
    const cy = h * 0.47;
    const elev = 0.32; // radians above horizontal
    camera.position.set(0, cy + Math.sin(elev) * d, Math.cos(elev) * d);
    camera.lookAt(0, cy - h * 0.02, 0);
    camera.updateProjectionMatrix();
  }

  // ---------- page ----------
  let current = null;
  function stop() {
    if (!current) return;
    cancelAnimationFrame(current.raf);
    if (current.io) current.io.disconnect();
    if (current.detail) current.detail.close();
    try { current.renderer.dispose(); current.renderer.forceContextLoss(); } catch (_) {}
    current = null;
  }

  function render(root) {
    stop();
    injectCSS();
    document.title = "Piece lineup (lab) — Chess Variants";
    root.innerHTML = `<section class="club-card lu-wrap"><div class="lu-head"><div><h1>Piece lineup</h1><p class="lu-sub">Setting up the studio…</p></div></div></section>`;
    let THREEref, P;
    ensurePieces()
      .then((p) => { P = p; return p.loadThree(); })
      .then((THREE) => { THREEref = THREE; build(root, THREE, P); })
      .catch(() => {
        const sub = root.querySelector(".lu-sub");
        if (sub) sub.textContent = "3D could not start on this device.";
      });
    void THREEref;
  }

  function build(root, THREE, P) {
    const families = [];
    P.KINDS.forEach((k) => {
      let f = families.find((x) => x.name === k.family);
      if (!f) { f = { name: k.family, kinds: [] }; families.push(f); }
      f.kinds.push(k);
    });
    root.innerHTML = `<section class="club-card lu-wrap">
      <div class="lu-head"><div><h1>Piece lineup</h1><p class="lu-sub">${P.KINDS.length} models, turning. Tap one to turn it by hand.</p></div>
        <div class="lu-side" role="group" aria-label="Piece colour"><button type="button" data-side="w" aria-pressed="true">Ivory</button><button type="button" data-side="b" aria-pressed="false">Ebony</button></div></div>
      ${families.map((f) => `<h2 class="lu-fam">${esc(f.name)}</h2><div class="lu-grid">${f.kinds.map((k) => `
        <figure class="lu-cell" data-kind="${esc(k.id)}" tabindex="0" role="button" aria-label="${esc(k.family + " " + k.name)}"><canvas width="10" height="10"></canvas><figcaption><b>${esc(k.name)}</b><span>${esc([k.glyph, k.note].filter(Boolean).join(" · ")) || "&nbsp;"}</span></figcaption></figure>`).join("")}</div>`).join("")}
    </section>`;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    const stage = makeStage(THREE, P, renderer);
    const st = { renderer, raf: 0, side: "w", io: null, detail: null, visible: new Set(), models: new Map() };
    current = st;
    const cells = Array.from(root.querySelectorAll(".lu-cell"));
    const dpr = Math.min(2, global.devicePixelRatio || 1);
    const first = cells[0].querySelector("canvas");
    const cssW = Math.max(80, Math.round(cells[0].getBoundingClientRect().width));
    const pw = Math.round(cssW * dpr), ph = Math.round(cssW * 1.25 * dpr);
    renderer.setPixelRatio(1);
    renderer.setSize(pw, ph, false);
    cells.forEach((c) => { const cv = c.querySelector("canvas"); cv.width = pw; cv.height = ph; });

    function model(kind) {
      const key = kind + ":" + st.side;
      if (!st.models.has(key)) st.models.set(key, P.build(THREE, kind, st.side));
      return st.models.get(key);
    }
    const reduce = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function drawCell(cell, angle) {
      const obj = model(cell.getAttribute("data-kind"));
      stage.holder.clear();
      stage.holder.add(obj);
      obj.rotation.y = angle;
      frame(THREE, stage.camera, obj, pw / ph);
      renderer.render(stage.scene, stage.camera);
      const ctx = cell.querySelector("canvas").getContext("2d");
      ctx.drawImage(renderer.domElement, 0, 0, pw, ph);
    }
    const t0 = performance.now();
    const angleAt = (now, i) => (reduce ? 0.5 : 0.5 + ((now - t0) / 1000) * 0.45 + i * 0.0);
    // first pass: every cell once, so nothing is blank
    cells.forEach((c, i) => drawCell(c, angleAt(t0, i)));

    if ("IntersectionObserver" in global) {
      st.io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) st.visible.add(e.target); else st.visible.delete(e.target); });
      }, { rootMargin: "40px" });
      cells.forEach((c) => st.io.observe(c));
    } else {
      cells.forEach((c) => st.visible.add(c));
    }
    let last = 0;
    function tick(now) {
      if (current !== st) return;
      if (!document.body.contains(cells[0])) { stop(); return; }
      st.raf = requestAnimationFrame(tick);
      if (reduce || st.detail || document.hidden) return;
      if (now - last < 40) return; // ~25 fps is plenty for a slow turntable
      last = now;
      cells.forEach((c, i) => { if (st.visible.has(c)) drawCell(c, angleAt(now, i)); });
    }
    st.raf = requestAnimationFrame(tick);

    root.querySelectorAll(".lu-side button").forEach((b) => b.addEventListener("click", () => {
      st.side = b.getAttribute("data-side");
      root.querySelectorAll(".lu-side button").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      const now = performance.now();
      cells.forEach((c, i) => drawCell(c, angleAt(now, i)));
    }));
    cells.forEach((c) => {
      const open = () => openDetail(THREE, P, st, c.getAttribute("data-kind"));
      c.addEventListener("click", open);
      c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  }

  // ---------- close-up: drag to turn, next to the render where there is one ----------
  function openDetail(THREE, P, st, kindId) {
    if (st.detail) st.detail.close();
    const k = P.KINDS.find((x) => x.id === kindId);
    if (!k) return;
    const el = document.createElement("div");
    el.className = "lu-detail";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", k.name);
    el.innerHTML = `<div class="lu-detail-bar"><h2>${esc(k.family)} · ${esc(k.name)}</h2><button type="button">Close</button></div>
      <div class="lu-detail-pair${k.art ? " has-art" : ""}">
        ${k.art ? `<figure><img src="${esc(k.art)}" alt="${esc(k.name)} render"><figcaption>Render</figcaption></figure>` : ""}
        <figure><canvas></canvas><figcaption>3D model</figcaption></figure>
      </div>`;
    document.body.appendChild(el);
    const canvas = el.querySelector("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    const stage = makeStage(THREE, P, renderer);
    const obj = P.build(THREE, kindId, st.side);
    stage.holder.add(obj);
    const dpr = Math.min(2, global.devicePixelRatio || 1);
    const size = Math.round(canvas.getBoundingClientRect().width || 320);
    renderer.setPixelRatio(dpr);
    renderer.setSize(size, size, false);
    frame(THREE, stage.camera, obj, 1);
    let angle = 0.5, dragging = false, lastX = 0, raf = 0, spin = true;
    function draw() { obj.rotation.y = angle; renderer.render(stage.scene, stage.camera); }
    function loop() {
      if (!el.isConnected) return;
      raf = requestAnimationFrame(loop);
      if (spin && !dragging) { angle += 0.008; draw(); }
    }
    draw();
    raf = requestAnimationFrame(loop);
    canvas.addEventListener("pointerdown", (e) => { dragging = true; spin = false; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", (e) => { if (!dragging) return; angle += (e.clientX - lastX) * 0.012; lastX = e.clientX; draw(); });
    canvas.addEventListener("pointerup", () => { dragging = false; });
    const detail = {
      el, setAngle(a) { angle = a; spin = false; draw(); },
      close() {
        cancelAnimationFrame(raf);
        try { renderer.dispose(); renderer.forceContextLoss(); } catch (_) {}
        el.remove();
        if (st.detail === detail) st.detail = null;
      },
    };
    el.querySelector(".lu-detail-bar button").addEventListener("click", () => detail.close());
    st.detail = detail;
    return detail;
  }

  // Still frame of one model as a data URL (used for side-by-side comparisons with the renders).
  function snapshot(kind, side, angle, w, h) {
    const THREE = global.THREE, P = global.CVPieces3D;
    if (!THREE || !P) return null;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(w || 480, h || 480, false);
    const stage = makeStage(THREE, P, renderer);
    const obj = P.build(THREE, kind, side || "w");
    obj.rotation.y = angle == null ? 0.5 : angle;
    stage.holder.add(obj);
    frame(THREE, stage.camera, obj, (w || 480) / (h || 480));
    renderer.render(stage.scene, stage.camera);
    const url = renderer.domElement.toDataURL("image/png");
    renderer.dispose();
    renderer.forceContextLoss();
    return url;
  }

  global.CVLineup = {
    render,
    snapshot,
    open(kind) { return current ? openDetail(global.THREE, global.CVPieces3D, current, kind) : null; },
    stop,
  };
})(window);
