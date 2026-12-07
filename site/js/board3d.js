/* Moonshot #5: Studio-Grade 3D Board & Sculpted Lathe Piece Models (PBR Ivory/Ebony, Felt + Walnut Frame, Render-on-Demand) */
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
      s.onload = () => (global.THREE ? resolve(global.THREE) : reject(new Error("THREE missing")));
      s.onerror = () => { threePromise = null; reject(new Error("Three.js CDN blocked")); };
      document.head.appendChild(s);
    });
    return threePromise;
  }

  function makeLathe(THREE, pts, segs) {
    const vecs = pts.map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(vecs, segs || 20);
  }

  let geoCache = null;
  function getSharedGeos(THREE) {
    if (geoCache && geoCache._T === THREE) return geoCache;
    const baseProfile = [
      [0.0, 0.0], [0.36, 0.0], [0.36, 0.05], [0.32, 0.09], [0.33, 0.13],
      [0.25, 0.19], [0.21, 0.25]
    ];
    const pawnProfile = baseProfile.concat([[0.15, 0.42], [0.18, 0.48], [0.12, 0.52], [0.0, 0.52]]);
    const rookProfile = baseProfile.concat([[0.19, 0.48], [0.24, 0.55], [0.24, 0.68], [0.18, 0.68], [0.18, 0.60], [0.0, 0.60]]);
    const bishopProfile = baseProfile.concat([[0.15, 0.50], [0.20, 0.56], [0.13, 0.60], [0.20, 0.72], [0.15, 0.86], [0.05, 0.94], [0.0, 0.95]]);
    const queenProfile = baseProfile.concat([[0.16, 0.58], [0.22, 0.65], [0.15, 0.70], [0.25, 0.88], [0.19, 0.94], [0.0, 0.94]]);
    const kingProfile = baseProfile.concat([[0.17, 0.66], [0.23, 0.73], [0.16, 0.78], [0.26, 0.96], [0.20, 1.04], [0.0, 1.04]]);
    const pedProfile = baseProfile.concat([[0.22, 0.30], [0.18, 0.34], [0.0, 0.34]]);

    geoCache = {
      _T: THREE,
      pawn: makeLathe(THREE, pawnProfile, 18),
      rook: makeLathe(THREE, rookProfile, 18),
      bishop: makeLathe(THREE, bishopProfile, 18),
      queen: makeLathe(THREE, queenProfile, 20),
      king: makeLathe(THREE, kingProfile, 20),
      pedestal: makeLathe(THREE, pedProfile, 18),
      pawnHead: new THREE.SphereGeometry(0.165, 16, 12),
      finial: new THREE.SphereGeometry(0.06, 12, 10),
      merlon: new THREE.BoxGeometry(0.10, 0.11, 0.08),
      crossV: new THREE.BoxGeometry(0.065, 0.22, 0.065),
      crossH: new THREE.BoxGeometry(0.19, 0.06, 0.065),
      shadowDisc: new THREE.CircleGeometry(0.39, 18),
      shogiTile: new THREE.CylinderGeometry(0.32, 0.35, 0.16, 5),
    };
    return geoCache;
  }

  function makeKnightHeadGroup(THREE, mat, accentMat, yOffset) {
    const h = new THREE.Group();
    h.position.y = yOffset;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.34, 12), mat);
    neck.position.set(0, 0.14, -0.02);
    neck.rotation.x = 0.22;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.18, 0.30), mat);
    head.position.set(0, 0.32, 0.08);
    head.rotation.x = 0.32;
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.14), mat);
    snout.position.set(0, 0.26, 0.22);
    snout.rotation.x = 0.48;
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.30, 0.10), accentMat || mat);
    mane.position.set(0, 0.22, -0.12);
    mane.rotation.x = 0.18;
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), mat);
    earL.position.set(-0.055, 0.44, -0.01);
    const earR = earL.clone();
    earR.position.x = 0.055;
    h.add(neck, head, snout, mane, earL, earR);
    return h;
  }

  function makeMaterials(THREE) {
    return {
      matW: new THREE.MeshPhysicalMaterial({ color: 0xf4ebd9, roughness: 0.34, metalness: 0.02, clearcoat: 0.25, clearcoatRoughness: 0.35 }),
      matB: new THREE.MeshPhysicalMaterial({ color: 0x1b201c, roughness: 0.22, metalness: 0.08, clearcoat: 0.58, clearcoatRoughness: 0.18 }),
      matBrass: new THREE.MeshStandardMaterial({ color: 0xd8b058, roughness: 0.28, metalness: 0.82 }),
      matShadow: new THREE.MeshBasicMaterial({ color: 0x050806, transparent: true, opacity: 0.34, depthWrite: false }),
    };
  }

  function buildSculptedPiece(THREE, code, colorKey, mats) {
    const m = mats || makeMaterials(THREE);
    const geos = getSharedGeos(THREE);
    const mat = colorKey === "b" ? m.matB : (colorKey === "n" ? m.matBrass : m.matW);
    const g = new THREE.Group();

    // Soft contact shadow disc
    const sh = new THREE.Mesh(geos.shadowDisc, m.matShadow);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.005;
    g.add(sh);

    const up = String(code || "P").toUpperCase();
    if (up === "P") {
      g.add(new THREE.Mesh(geos.pawn, mat));
      const hd = new THREE.Mesh(geos.pawnHead, mat);
      hd.position.y = 0.64;
      g.add(hd);
    } else if (up === "R") {
      g.add(new THREE.Mesh(geos.rook, mat));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const mer = new THREE.Mesh(geos.merlon, mat);
        mer.position.set(Math.cos(a) * 0.19, 0.72, Math.sin(a) * 0.19);
        mer.rotation.y = -a;
        g.add(mer);
      }
    } else if (up === "B") {
      g.add(new THREE.Mesh(geos.bishop, mat));
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.08), m.matBrass);
      slit.position.set(0, 0.79, 0.09);
      slit.rotation.z = 0.45;
      const fin = new THREE.Mesh(geos.finial, m.matBrass);
      fin.position.y = 0.99;
      g.add(slit, fin);
    } else if (up === "N") {
      g.add(new THREE.Mesh(geos.pedestal, mat));
      g.add(makeKnightHeadGroup(THREE, mat, colorKey === "b" ? m.matBrass : mat, 0.30));
    } else if (up === "Q") {
      g.add(new THREE.Mesh(geos.queen, mat));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), m.matBrass);
        tip.position.set(Math.cos(a) * 0.19, 0.98, Math.sin(a) * 0.19);
        g.add(tip);
      }
      const fin = new THREE.Mesh(geos.finial, m.matBrass);
      fin.position.y = 1.02;
      g.add(fin);
    } else if (up === "K") {
      g.add(new THREE.Mesh(geos.king, mat));
      const cv = new THREE.Mesh(geos.crossV, m.matBrass); cv.position.y = 1.15;
      const ch = new THREE.Mesh(geos.crossH, m.matBrass); ch.position.y = 1.18;
      g.add(cv, ch);
    } else if (up === "A" || up === "H") {
      // Archbishop / Hawk: Bishop lathe body + Knight head + brass collar
      g.add(new THREE.Mesh(geos.bishop, mat));
      const kn = makeKnightHeadGroup(THREE, mat, m.matBrass, 0.56);
      kn.scale.setScalar(0.76);
      g.add(kn);
    } else if (up === "C") {
      // Chancellor: Rook crenellated body + Knight head
      g.add(new THREE.Mesh(geos.rook, mat));
      const kn = makeKnightHeadGroup(THREE, mat, m.matBrass, 0.56);
      kn.scale.setScalar(0.78);
      g.add(kn);
    } else if (up === "M") {
      // Amazon / Maharajah: Queen body + Knight head + brass crown
      g.add(new THREE.Mesh(geos.queen, mat));
      const kn = makeKnightHeadGroup(THREE, mat, m.matBrass, 0.66);
      kn.scale.setScalar(0.74);
      g.add(kn);
    } else if (up === "E") {
      // Elephant: pedestal + stout body + curved trunk
      g.add(new THREE.Mesh(geos.pedestal, mat));
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), mat);
      body.position.y = 0.50;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.28, 8), m.matBrass);
      trunk.position.set(0, 0.52, 0.20);
      trunk.rotation.x = 0.7;
      g.add(body, trunk);
    } else if (up === "CN" || up === "O" || up === "U") {
      // Cannon: pedestal + tapered brass barrel
      g.add(new THREE.Mesh(geos.pedestal, mat));
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.44, 14), m.matBrass);
      barrel.position.set(0, 0.48, 0.04);
      barrel.rotation.x = Math.PI / 2 - 0.18;
      g.add(barrel);
    } else if (up === "G" || up === "S") {
      // Shogi pentagonal tile
      const tile = new THREE.Mesh(geos.shogiTile, mat);
      tile.position.y = 0.10;
      const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.18), m.matBrass);
      inlay.position.y = 0.19;
      inlay.rotation.y = Math.PI / 4;
      g.add(tile, inlay);
    } else if (up === "D") {
      // Duck
      g.add(new THREE.Mesh(geos.pedestal, m.matBrass));
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 10), m.matBrass);
      body.scale.set(0.95, 0.78, 1.25); body.position.y = 0.44;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), m.matBrass);
      head.position.set(0, 0.62, 0.12);
      const bill = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.14), m.matW);
      bill.position.set(0, 0.60, 0.24);
      g.add(body, head, bill);
    } else {
      // General sculpted fairy piece: pedestal + brass spire gem
      g.add(new THREE.Mesh(geos.pawn, mat));
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), m.matBrass);
      gem.position.y = 0.68;
      g.add(gem);
    }
    return g;
  }

  function mount3DBoard(container, variant, placementOverride, onFallback) {
    container.innerHTML = `<div class="b3d-loading">Loading 3D…</div>`;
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
            <button type="button" class="chip" id="b3d-black">Black</button>
            <button type="button" class="chip" id="b3d-top">Top</button>
            <button type="button" class="chip" id="b3d-flat">2D</button>
          </div>
        </div>
      `;
      const host = container.querySelector("#b3d-canvas");
      const w = Math.max(260, host.clientWidth || 340);
      const h = 320;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch (e) {
        if (onFallback) onFallback();
        return;
      }
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      host.appendChild(renderer.domElement);

      // 3-point studio lighting
      scene.add(new THREE.HemisphereLight(0xf6efe2, 0x16261d, 0.95));
      const key = new THREE.DirectionalLight(0xfff4df, 1.45);
      key.position.set(7, 14, 9);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0x9ec8b2, 0.55);
      rim.position.set(-8, 6, -8);
      scene.add(rim);

      // Walnut board frame + inlaid brass trim
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(files + 0.72, 0.34, ranks + 0.72),
        new THREE.MeshPhysicalMaterial({ color: 0x382417, roughness: 0.45, clearcoat: 0.35 })
      );
      frame.position.y = -0.18;
      scene.add(frame);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(files + 0.14, 0.05, ranks + 0.14),
        new THREE.MeshStandardMaterial({ color: 0xd4aa54, roughness: 0.3, metalness: 0.78 })
      );
      trim.position.y = -0.01;
      scene.add(trim);

      // Felt board squares
      const lightSqMat = new THREE.MeshStandardMaterial({ color: 0xe3dac6, roughness: 0.82 });
      const darkSqMat = new THREE.MeshStandardMaterial({ color: 0x1d3b2b, roughness: 0.88 });
      const sqGeo = new THREE.BoxGeometry(1, 0.04, 1);

      for (let r = 0; r < ranks; r++) {
        for (let f = 0; f < files; f++) {
          const isLight = (f + r) % 2 === 1;
          const sq = new THREE.Mesh(sqGeo, isLight ? lightSqMat : darkSqMat);
          sq.position.set(f - files / 2 + 0.5, 0.01, ranks / 2 - r - 0.5);
          scene.add(sq);
        }
      }

      const mats = makeMaterials(THREE);
      pl.forEach((it) => {
        const m = /^([a-z])(\d+)$/.exec(it.sq || "");
        if (!m) return;
        const f = m[1].charCodeAt(0) - 97;
        const r = parseInt(m[2], 10) - 1;
        if (f < 0 || f >= files || r < 0 || r >= ranks) return;
        const ck = it.p === "D" ? "n" : (it.c === "b" ? "b" : "w");
        const pm = buildSculptedPiece(THREE, it.p, ck, mats);
        if (ck === "b") pm.rotation.y = Math.PI;
        pm.position.set(f - files / 2 + 0.5, 0.03, ranks / 2 - r - 0.5);
        scene.add(pm);
      });

      const maxSpan = Math.max(files, ranks);
      let theta = 0.0, phi = 0.82, radius = maxSpan * 1.46;

      // Render on demand (zero idle battery drain!)
      function renderOnce() {
        if (!document.body.contains(renderer.domElement)) return;
        camera.position.set(
          radius * Math.sin(phi) * Math.sin(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.cos(theta)
        );
        camera.lookAt(0, 0.22, 0);
        renderer.render(scene, camera);
      }
      renderOnce();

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
          renderOnce();
        } else if (pts.size === 2) {
          const a = Array.from(pts.values());
          const d = Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y) || 1;
          radius = Math.max(maxSpan * 0.72, Math.min(maxSpan * 2.5, radius * (pinchD / d)));
          pinchD = d;
          renderOnce();
        }
      });
      const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinchD = 0; };
      dom.addEventListener("pointerup", up);
      dom.addEventListener("pointercancel", up);

      container.querySelector("#b3d-reset").addEventListener("click", () => { theta = 0; phi = 0.82; radius = maxSpan * 1.46; renderOnce(); });
      container.querySelector("#b3d-black").addEventListener("click", () => { theta = Math.PI; phi = 0.82; radius = maxSpan * 1.46; renderOnce(); });
      container.querySelector("#b3d-top").addEventListener("click", () => { theta = 0; phi = 0.22; radius = maxSpan * 1.42; renderOnce(); });
      container.querySelector("#b3d-flat").addEventListener("click", () => { if (onFallback) onFallback(); });
    }).catch(() => {
      if (onFallback) onFallback();
    });
  }

  global.CVBoard3D = { mount3DBoard, buildSculptedPiece, makeMaterials, loadThree };
})(typeof window !== "undefined" ? window : globalThis);
