/* Moonshot #9: 3D Board View (lazy-loaded Three.js, real board proportions, 1-finger orbit, pinch zoom, fallback) */
(function (global) {
  "use strict";

  const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";
  let threePromise = null;

  function loadThree() {
    if (global.THREE) return Promise.resolve(global.THREE);
    if (threePromise) return threePromise;
    threePromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = THREE_CDN;
      s.onload = () => global.THREE ? resolve(global.THREE) : reject(new Error("THREE missing"));
      s.onerror = () => { threePromise = null; reject(new Error("Three.js CDN blocked")); };
      document.head.appendChild(s);
    });
    return threePromise;
  }

  function makePiece(THREE, code, colorKey, matW, matB, matBrass) {
    const g = new THREE.Group();
    const mat = colorKey === "b" ? matB : (colorKey === "n" ? matBrass : matW);
    const isFairy = !/^[KQRBNP]$/.test(code);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.16, 14), mat);
    base.position.y = 0.08;
    g.add(base);

    const hMap = { P: 0.42, N: 0.62, B: 0.68, R: 0.56, Q: 0.82, K: 0.92 };
    const h = hMap[code] || 0.72;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, h, 14), mat);
    stem.position.y = 0.16 + h / 2;
    g.add(stem);

    if (code === "K") {
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.08), matBrass);
      crossV.position.y = 0.16 + h + 0.12;
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.08), matBrass);
      crossH.position.y = 0.16 + h + 0.15;
      g.add(crossV, crossH);
    } else if (code === "Q") {
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), matBrass);
      crown.position.y = 0.16 + h + 0.08;
      g.add(crown);
    } else if (code === "R") {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.16, 10), mat);
      cap.position.y = 0.16 + h + 0.06;
      g.add(cap);
    } else if (code === "N") {
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.34), mat);
      head.position.set(0, 0.16 + h + 0.05, 0.06);
      head.rotation.x = 0.25;
      g.add(head);
    } else if (code === "B") {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 12), mat);
      tip.position.y = 0.16 + h + 0.14;
      g.add(tip);
    } else if (isFairy) {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), matBrass);
      gem.position.y = 0.16 + h + 0.12;
      g.add(gem);
    } else {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat);
      orb.position.y = 0.16 + h + 0.08;
      g.add(orb);
    }
    return g;
  }

  function mount3DBoard(container, variant, placementOverride, onFallback) {
    container.innerHTML = `<div class="b3d-loading">Loading 3D board…</div>`;
    loadThree().then((THREE) => {
      const b0 = variant.equipment && variant.equipment.boards && variant.equipment.boards[0];
      const files = (b0 && b0.files) || 8;
      const ranks = (b0 && b0.ranks) || 8;
      const pl = placementOverride || (variant.setup && variant.setup.placement) || [];

      container.innerHTML = `
        <div class="b3d-wrap">
          <div class="b3d-canvas" id="b3d-canvas"></div>
          <div class="b3d-bar">
            <button type="button" class="chip" id="b3d-reset">Reset</button>
            <button type="button" class="chip" id="b3d-black">Black side</button>
            <button type="button" class="chip" id="b3d-top">Top</button>
            <button type="button" class="chip" id="b3d-flat">2D board</button>
          </div>
        </div>
      `;
      const host = container.querySelector("#b3d-canvas");
      const w = Math.max(260, host.clientWidth || 340);
      const h = 320;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch (e) {
        if (onFallback) onFallback();
        return;
      }
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      host.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xdce8df, 0.9));
      const key = new THREE.DirectionalLight(0xfff4df, 1.35);
      key.position.set(6, 12, 8);
      scene.add(key);

      // Board base frame
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(files + 0.6, 0.32, ranks + 0.6),
        new THREE.MeshStandardMaterial({ color: 0x362417, roughness: 0.6 })
      );
      frame.position.y = -0.17;
      scene.add(frame);

      const lightSqMat = new THREE.MeshStandardMaterial({ color: 0xdfd6c3, roughness: 0.7 });
      const darkSqMat = new THREE.MeshStandardMaterial({ color: 0x264232, roughness: 0.7 });
      const sqGeo = new THREE.BoxGeometry(1, 0.04, 1);

      for (let r = 0; r < ranks; r++) {
        for (let f = 0; f < files; f++) {
          const isLight = (f + r) % 2 === 1;
          const sq = new THREE.Mesh(sqGeo, isLight ? lightSqMat : darkSqMat);
          sq.position.set(f - files / 2 + 0.5, 0, ranks / 2 - r - 0.5);
          scene.add(sq);
        }
      }

      const matW = new THREE.MeshStandardMaterial({ color: 0xf2e7d2, roughness: 0.42 });
      const matB = new THREE.MeshStandardMaterial({ color: 0x1e221e, roughness: 0.45 });
      const matBrass = new THREE.MeshStandardMaterial({ color: 0xd4aa54, roughness: 0.3, metalness: 0.7 });

      pl.forEach((it) => {
        const m = /^([a-z])(\d+)$/.exec(it.sq || "");
        if (!m) return;
        const f = m[1].charCodeAt(0) - 97;
        const r = parseInt(m[2], 10) - 1;
        if (f < 0 || f >= files || r < 0 || r >= ranks) return;
        const ck = it.p === "D" ? "n" : (it.c === "b" ? "b" : "w");
        const pm = makePiece(THREE, it.p, ck, matW, matB, matBrass);
        pm.position.set(f - files / 2 + 0.5, 0.02, ranks / 2 - r - 0.5);
        scene.add(pm);
      });

      const maxSpan = Math.max(files, ranks);
      let theta = 0.0, phi = 0.85, radius = maxSpan * 1.48;

      function updateCam() {
        camera.position.set(
          radius * Math.sin(phi) * Math.sin(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.cos(theta)
        );
        camera.lookAt(0, 0.2, 0);
      }
      updateCam();

      // 1-finger orbit + pinch zoom
      const dom = renderer.domElement;
      dom.style.touchAction = "none";
      const pts = new Map();
      let lastX = 0, lastY = 0, pinchD = 0;

      dom.addEventListener("pointerdown", (e) => {
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        lastX = e.clientX; lastY = e.clientY;
        if (pts.size === 2) {
          const a = Array.from(pts.values());
          pinchD = Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y) || 1;
        }
      });
      dom.addEventListener("pointermove", (e) => {
        if (!pts.has(e.pointerId)) return;
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pts.size === 1) {
          theta -= (e.clientX - lastX) * 0.012;
          phi = Math.max(0.22, Math.min(1.42, phi - (e.clientY - lastY) * 0.01));
          lastX = e.clientX; lastY = e.clientY;
          updateCam();
        } else if (pts.size === 2) {
          const a = Array.from(pts.values());
          const d = Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y) || 1;
          radius = Math.max(maxSpan * 0.75, Math.min(maxSpan * 2.5, radius * (pinchD / d)));
          pinchD = d;
          updateCam();
        }
      });
      const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinchD = 0; };
      dom.addEventListener("pointerup", up);
      dom.addEventListener("pointercancel", up);

      container.querySelector("#b3d-reset").addEventListener("click", () => { theta = 0; phi = 0.85; radius = maxSpan * 1.48; updateCam(); });
      container.querySelector("#b3d-black").addEventListener("click", () => { theta = Math.PI; phi = 0.85; radius = maxSpan * 1.48; updateCam(); });
      container.querySelector("#b3d-top").addEventListener("click", () => { theta = 0; phi = 0.22; radius = maxSpan * 1.45; updateCam(); });
      container.querySelector("#b3d-flat").addEventListener("click", () => { if (onFallback) onFallback(); });

      let rafId = 0;
      function loop() {
        if (!document.body.contains(dom)) { cancelAnimationFrame(rafId); renderer.dispose(); return; }
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(loop);
      }
      loop();
    }).catch(() => {
      if (onFallback) onFallback();
    });
  }

  global.CVBoard3D = { mount3DBoard };
})(typeof window !== "undefined" ? window : globalThis);
