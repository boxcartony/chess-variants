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

  // Board look, tuned for 390 px phones: sage and forest-green felt so ivory reads on the light squares
  // and ebony on the dark ones; pieces a little larger than a square's turned base.
  const SQ_LIGHT = 0x93a07a, SQ_DARK = 0x2f5b45, PIECE_SCALE = 1.12, PLAY_PHI = 0.7;

  // The kitbashed piece models (js/pieces3d.js). Optional: without them the stand-ins below are used.
  let piecesPromise = null;
  function loadPieces() {
    if (global.CVPieces3D) return Promise.resolve(global.CVPieces3D);
    if (piecesPromise) return piecesPromise;
    piecesPromise = new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = "js/pieces3d.js";
      s.onload = () => resolve(global.CVPieces3D || null);
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
    });
    return piecesPromise;
  }
  function loadThreeAndPieces() {
    return loadThree().then((THREE) => loadPieces().then(() => THREE));
  }
  // One piece for the board: the kitbashed model when there is one, otherwise the sculpted stand-in.
  function makePieceFactory(THREE, variant) {
    const P = global.CVPieces3D;
    const eq = (variant && variant.equipment) || {};
    const fairyNames = Object.fromEntries((eq.fairy || []).map((fp) => [String(fp.code).toUpperCase(), fp.name || ""]));
    let mats = makeMaterials(THREE);
    let modelFor = () => null;
    if (P) {
      const pm = P.materials(THREE);
      mats = Object.assign({}, mats, { matW: pm.ivory, matB: pm.ebony, matBrass: pm.brass });
      modelFor = P.forVariant(variant);
    }
    return function (it, ck) {
      const kind = ck === "n" ? null : modelFor(it.p);
      let g;
      if (kind) {
        g = P.build(THREE, kind, ck, { flat: true, promoted: !!it.promoted });
      } else {
        g = buildSculptedPiece(THREE, it.p, ck, mats, fairyNames[String(it.p).toUpperCase()]);
        g.traverse((o) => { if (o.isMesh && o.material !== mats.matShadow) o.castShadow = true; });
      }
      g.scale.setScalar(PIECE_SCALE);
      return g;
    };
  }
  // Studio reflections and soft shadows on a board scene (when the models are loaded).
  function dressScene(THREE, renderer, scene, key, files, ranks, hemi) {
    const P = global.CVPieces3D;
    if (!P) return;
    scene.environment = P.studio(THREE, renderer).env;
    if (hemi) hemi.intensity *= 0.55;
    renderer.toneMappingExposure = 1.02; // keep shading on the ivory
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    key.castShadow = true;
    const span = Math.max(files, ranks) / 2 + 1.5;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -span; key.shadow.camera.right = span;
    key.shadow.camera.top = span; key.shadow.camera.bottom = -span;
    key.shadow.camera.near = 1; key.shadow.camera.far = 40;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.02;
    key.shadow.camera.updateProjectionMatrix();
    scene.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  }

  // Xiangqi and janggi: one wooden surface with the lines drawn on it, instead of squares. Each point keeps an
  // invisible unit tile (hidden meshes still take raycasts) so taps land on the nearest point.
  function isPointsBoard(variant) {
    const b0 = variant && variant.equipment && variant.equipment.boards && variant.equipment.boards[0];
    return !!(b0 && b0.shape === "points" && global.CVBoard && global.CVBoard.pointsLayout && typeof document !== "undefined");
  }
  function addPointsSurface(THREE, renderer, scene, variant, files, ranks) {
    const L = global.CVBoard.pointsLayout(files, ranks, variant.id);
    const ppu = 128;
    const cv = document.createElement("canvas");
    cv.width = files * ppu; cv.height = ranks * ppu;
    const ctx = cv.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, cv.width, cv.height);
    grad.addColorStop(0, "#e9cf98"); grad.addColorStop(0.55, "#dcbd84"); grad.addColorStop(1, "#cfac70");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cv.width, cv.height);
    // a faint grain so the wood doesn't read as plastic
    ctx.globalAlpha = 0.07;
    ctx.strokeStyle = "#7a5228";
    for (let i = 0; i < 70; i++) {
      const y0 = (i / 70) * cv.height;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(cv.width * 0.3, y0 + 14 * Math.sin(i), cv.width * 0.7, y0 - 12 * Math.cos(i * 1.7), cv.width, y0 + 6 * Math.sin(i * 0.6));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    global.CVBoard.drawPointsCanvas(ctx, L, ppu, { ink: "#3e2812" });
    const tex = new THREE.CanvasTexture(cv);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1);
    const top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, envMapIntensity: 0.35 });
    const side = new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.8 });
    // BoxGeometry faces: +x, -x, +y (top), -y, +z, -z
    const slab = new THREE.Mesh(new THREE.BoxGeometry(files, 0.04, ranks), [side, side, top, side, side, side]);
    slab.position.y = 0.01;
    scene.add(slab);
    const hitGeo = new THREE.BoxGeometry(1, 0.04, 1);
    const hitMat = new THREE.MeshBasicMaterial();
    const hits = [];
    for (let r = 0; r < ranks; r++) {
      for (let f = 0; f < files; f++) {
        const m = new THREE.Mesh(hitGeo, hitMat);
        m.visible = false;
        m.position.set(f - files / 2 + 0.5, 0.01, ranks / 2 - r - 0.5);
        m.userData = { sqF: f, sqR: r };
        scene.add(m);
        hits.push(m);
      }
    }
    return hits;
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

  function buildSculptedPiece(THREE, code, colorKey, mats, pieceName) {
    const geos = getSharedGeos(THREE);
    const m = mats || makeMaterials(THREE);
    const mat = colorKey === "b" ? m.matB : colorKey === "n" ? m.matBrass : m.matW;
    const accent = m.matBrass;
    const g = new THREE.Group();

    const sh = new THREE.Mesh(geos.shadowDisc, m.matShadow);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.012;
    g.add(sh);

    const k = String(code || "P").toUpperCase();
    const nm = String(pieceName || "").toLowerCase();

    // Distinct octagonal brass-rimmed plinth for fairy pieces so they stand out instantly in 3D
    const isStd6 = !nm && (k === "P" || k === "R" || k === "N" || k === "B" || k === "Q" || k === "K");
    if (!isStd6) {
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.065, 8), accent);
      plinth.position.y = 0.032;
      g.add(plinth);
    }

    // Helper: add brass collar ring
    function addRing(y, r) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r || 0.16, 0.025, 8, 18), accent);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      g.add(ring);
    }

    // 1. Named / bespoke fairy sculptures first (resolves overloaded single-letter codes!)
    if (nm.includes("duck") || (k === "D" && !nm.includes("dabbaba") && !nm.includes("war engine"))) {
      g.add(new THREE.Mesh(geos.pedestal, accent));
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), accent);
      body.scale.set(1.0, 0.78, 1.25); body.position.set(0, 0.42, 0.02); g.add(body);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 8), accent);
      tail.position.set(0, 0.50, -0.22); tail.rotation.x = -0.9; g.add(tail);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), accent);
      head.position.set(0, 0.62, 0.14); g.add(head);
      const bill = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.15), m.matW);
      bill.position.set(0, 0.60, 0.28); g.add(bill);
      return g;
    }
    if (nm.includes("cannon") || k === "O") {
      g.add(new THREE.Mesh(geos.pedestal, mat));
      const wheelGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 14);
      const wL = new THREE.Mesh(wheelGeo, mat); wL.rotation.z = Math.PI / 2; wL.position.set(-0.17, 0.34, 0); g.add(wL);
      const wR = new THREE.Mesh(wheelGeo, mat); wR.rotation.z = Math.PI / 2; wR.position.set(0.17, 0.34, 0); g.add(wR);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.115, 0.52, 14), accent);
      barrel.rotation.x = Math.PI / 2.55; barrel.position.set(0, 0.52, 0.05); g.add(barrel);
      const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 8, 14), mat);
      muzzle.position.set(0, 0.62, 0.27); muzzle.rotation.x = Math.PI / 2.55; g.add(muzzle);
      return g;
    }
    if (nm.includes("archbishop") || nm.includes("cardinal") || nm.includes("janus") || nm.includes("equerry")) {
      g.add(new THREE.Mesh(geos.bishop, mat));
      addRing(0.56, 0.15);
      const nh = makeKnightHeadGroup(THREE, mat, accent, 0.50);
      nh.scale.set(0.76, 0.76, 0.76); g.add(nh);
      return g;
    }
    if (nm.includes("chancellor") || nm.includes("marshal")) {
      g.add(new THREE.Mesh(geos.rook, mat));
      addRing(0.62, 0.20);
      const nh = makeKnightHeadGroup(THREE, mat, accent, 0.52);
      nh.scale.set(0.78, 0.78, 0.78); g.add(nh);
      return g;
    }
    if (nm.includes("amazon") || nm.includes("maharajah") || nm.includes("prime minister")) {
      g.add(new THREE.Mesh(geos.queen, mat));
      addRing(0.74, 0.19);
      const nh = makeKnightHeadGroup(THREE, mat, accent, 0.62);
      nh.scale.set(0.78, 0.78, 0.78); g.add(nh);
      return g;
    }
    if (nm.includes("elephant") || nm.includes("alfil") || k === "E") {
      g.add(new THREE.Mesh(geos.pedestal, mat));
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), mat);
      body.scale.set(1.05, 0.92, 1.15); body.position.set(0, 0.48, 0); g.add(body);
      const earGeo = new THREE.BoxGeometry(0.05, 0.20, 0.16);
      const eL = new THREE.Mesh(earGeo, mat); eL.position.set(-0.22, 0.54, 0.04); eL.rotation.y = 0.35; g.add(eL);
      const eR = new THREE.Mesh(earGeo, mat); eR.position.set(0.22, 0.54, 0.04); eR.rotation.y = -0.35; g.add(eR);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.075, 0.32, 10), accent);
      trunk.position.set(0, 0.44, 0.24); trunk.rotation.x = 0.55; g.add(trunk);
      const tuskGeo = new THREE.ConeGeometry(0.025, 0.16, 6);
      const tL = new THREE.Mesh(tuskGeo, m.matW); tL.position.set(-0.08, 0.42, 0.23); tL.rotation.x = 1.1; g.add(tL);
      const tR = new THREE.Mesh(tuskGeo, m.matW); tR.position.set(0.08, 0.42, 0.23); tR.rotation.x = 1.1; g.add(tR);
      return g;
    }
    if (nm.includes("camel")) {
      g.add(new THREE.Mesh(geos.pedestal, mat));
      const hump = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), accent);
      hump.scale.set(0.8, 1.15, 1.1); hump.position.set(0, 0.48, -0.05); g.add(hump);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.11, 0.44, 10), mat);
      neck.position.set(0, 0.62, 0.12); neck.rotation.x = 0.35; g.add(neck);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.22), mat);
      head.position.set(0, 0.84, 0.22); g.add(head);
      return g;
    }
    if (nm.includes("giraffe")) {
      g.add(new THREE.Mesh(geos.pedestal, mat));
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.10, 0.68, 10), mat);
      neck.position.set(0, 0.64, 0.04); neck.rotation.x = 0.14; g.add(neck);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.22), accent);
      head.position.set(0, 0.98, 0.12); g.add(head);
      const hornGeo = new THREE.CylinderGeometry(0.015, 0.02, 0.10, 6);
      const hL = new THREE.Mesh(hornGeo, accent); hL.position.set(-0.04, 1.07, 0.07); g.add(hL);
      const hR = new THREE.Mesh(hornGeo, accent); hR.position.set(0.04, 1.07, 0.07); g.add(hR);
      return g;
    }
    if (nm.includes("wildebeest") || nm.includes("warlord")) {
      g.add(new THREE.Mesh(geos.pedestal, mat));
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), mat);
      chest.position.set(0, 0.46, 0); g.add(chest);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.22), mat);
      head.position.set(0, 0.64, 0.10); g.add(head);
      const hornGeo = new THREE.TorusGeometry(0.12, 0.025, 6, 12, Math.PI);
      const horns = new THREE.Mesh(hornGeo, accent);
      horns.position.set(0, 0.76, 0.10); horns.rotation.z = Math.PI; g.add(horns);
      return g;
    }
    if (nm.includes("wizard")) {
      g.add(new THREE.Mesh(geos.bishop, mat));
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.04, 16), accent);
      brim.position.y = 0.68; g.add(brim);
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.46, 14), mat);
      hat.position.set(0, 0.92, -0.02); hat.rotation.x = -0.15; g.add(hat);
      return g;
    }
    if (nm.includes("falcon") || nm.includes("hawk") || nm.includes("crane") || nm.includes("pheasant") || nm.includes("quail")) {
      g.add(new THREE.Mesh(geos.pedestal, mat));
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.46, 10), mat);
      body.position.set(0, 0.54, 0); body.rotation.x = 0.22; g.add(body);
      const wingGeo = new THREE.BoxGeometry(0.06, 0.32, 0.20);
      const wL = new THREE.Mesh(wingGeo, accent); wL.position.set(-0.17, 0.58, -0.04); wL.rotation.z = 0.35; g.add(wL);
      const wR = new THREE.Mesh(wingGeo, accent); wR.position.set(0.17, 0.58, -0.04); wR.rotation.z = -0.35; g.add(wR);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), accent);
      beak.position.set(0, 0.74, 0.14); beak.rotation.x = Math.PI / 2; g.add(beak);
      return g;
    }
    if (nm.includes("whale") || nm.includes("narwhal") || nm.includes("humpback") || nm.includes("porpoise")) {
      g.add(new THREE.Mesh(geos.pedestal, mat));
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), mat);
      body.scale.set(0.85, 0.75, 1.35); body.position.set(0, 0.46, 0); g.add(body);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), accent);
      fin.position.set(0, 0.64, -0.05); fin.rotation.x = -0.4; g.add(fin);
      if (nm.includes("narwhal")) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.38, 8), accent);
        horn.position.set(0, 0.54, 0.34); horn.rotation.x = Math.PI / 2.2; g.add(horn);
      }
      return g;
    }
    if (nm.includes("gold") || nm.includes("silver") || nm.includes("tokin") || (nm.includes("lance") && !nm.includes("long")) || k === "G" || k === "S") {
      const tile = new THREE.Mesh(geos.shogiTile, mat);
      tile.position.y = 0.14; tile.rotation.x = -0.18; g.add(tile);
      const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.035, 0.20), accent);
      inlay.position.set(0, 0.24, 0); inlay.rotation.y = Math.PI / 4; g.add(inlay);
      return g;
    }
    if (nm.includes("hunter") || nm.includes("hoplite") || nm.includes("picket") || nm.includes("lieutenant") || nm.includes("captain")) {
      g.add(new THREE.Mesh(geos.pedestal, mat));
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.56, 12), mat);
      shaft.position.y = 0.56; g.add(shaft);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 6), accent);
      tip.position.y = 0.94; g.add(tip);
      addRing(0.56, 0.14);
      return g;
    }
    if (nm.includes("champion") || nm.includes("dabbaba") || nm.includes("war engine") || nm.includes("chariot")) {
      g.add(new THREE.Mesh(geos.rook, mat));
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.32), accent);
      cap.position.y = 0.80; cap.rotation.y = Math.PI / 4; g.add(cap);
      return g;
    }
    if (nm.includes("jester") || nm.includes("fool") || nm.includes("schleich") || k === "J") {
      g.add(new THREE.Mesh(geos.pawn, mat));
      const hL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.26, 8), accent);
      hL.position.set(-0.11, 0.72, 0); hL.rotation.z = 0.45; g.add(hL);
      const hR = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.26, 8), accent);
      hR.position.set(0.11, 0.72, 0); hR.rotation.z = -0.45; g.add(hR);
      return g;
    }
    if (nm.includes("immobilizer") || nm.includes("chameleon") || nm.includes("coordinator") || nm.includes("withdrawer") || nm.includes("long-leaper")) {
      g.add(new THREE.Mesh(geos.pedestal, mat));
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), accent);
      crystal.scale.set(0.95, 1.35, 0.95); crystal.position.y = 0.62; g.add(crystal);
      addRing(0.36, 0.19);
      return g;
    }
    if (nm.includes("ferz") || nm.includes("advisor") || nm.includes("vizier") || nm.includes("guard") || nm.includes("bodyguard") || k === "F" || k === "V") {
      g.add(new THREE.Mesh(geos.bishop, mat));
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accent);
      gem.position.y = 0.90; g.add(gem);
      addRing(0.68, 0.16);
      return g;
    }
    if (nm.includes("anti-king")) {
      g.add(new THREE.Mesh(geos.king, mat));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 8, 16), accent);
      ring.rotation.x = Math.PI / 2; ring.position.y = 1.06; g.add(ring);
      return g;
    }
    if (nm.includes("mann") || nm.includes("sage")) {
      g.add(new THREE.Mesh(geos.king, mat));
      addRing(0.98, 0.18);
      return g;
    }

    // 2. Standard 6 sculpted Staunton pieces + fallback
    if (k === "P") {
      g.add(new THREE.Mesh(geos.pawn, mat));
      const hd = new THREE.Mesh(geos.pawnHead, mat); hd.position.y = 0.62; g.add(hd);
      addRing(0.46, 0.11);
    } else if (k === "R") {
      g.add(new THREE.Mesh(geos.rook, mat));
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI * 2) / 6;
        const mer = new THREE.Mesh(geos.merlon, mat);
        mer.position.set(Math.cos(ang) * 0.175, 0.77, Math.sin(ang) * 0.175);
        mer.rotation.y = -ang;
        g.add(mer);
      }
      addRing(0.64, 0.21);
    } else if (k === "B") {
      g.add(new THREE.Mesh(geos.bishop, mat));
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.08), accent);
      slit.position.set(0, 0.76, 0.08); slit.rotation.z = 0.55; g.add(slit);
      const fin = new THREE.Mesh(geos.finial, accent); fin.position.y = 0.94; g.add(fin);
      addRing(0.56, 0.14);
    } else if (k === "N") {
      g.add(new THREE.Mesh(geos.pedestal, mat));
      g.add(makeKnightHeadGroup(THREE, mat, accent, 0.34));
      addRing(0.32, 0.18);
    } else if (k === "Q") {
      g.add(new THREE.Mesh(geos.queen, mat));
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI * 2) / 6;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 6), accent);
        tip.position.set(Math.cos(ang) * 0.155, 1.00, Math.sin(ang) * 0.155);
        g.add(tip);
      }
      const fin = new THREE.Mesh(geos.finial, accent); fin.position.y = 1.06; g.add(fin);
      addRing(0.76, 0.16);
    } else if (k === "K") {
      g.add(new THREE.Mesh(geos.king, mat));
      const cv = new THREE.Mesh(geos.crossV, accent); cv.position.y = 1.15; g.add(cv);
      const ch = new THREE.Mesh(geos.crossH, accent); ch.position.y = 1.18; g.add(ch);
      addRing(0.84, 0.18);
    } else if (k === "A") {
      g.add(new THREE.Mesh(geos.bishop, mat));
      const nh = makeKnightHeadGroup(THREE, mat, accent, 0.50);
      nh.scale.set(0.76, 0.76, 0.76); g.add(nh);
    } else if (k === "C") {
      g.add(new THREE.Mesh(geos.rook, mat));
      const nh = makeKnightHeadGroup(THREE, mat, accent, 0.52);
      nh.scale.set(0.78, 0.78, 0.78); g.add(nh);
    } else if (k === "M") {
      g.add(new THREE.Mesh(geos.queen, mat));
      const nh = makeKnightHeadGroup(THREE, mat, accent, 0.62);
      nh.scale.set(0.78, 0.78, 0.78); g.add(nh);
    } else {
      g.add(new THREE.Mesh(geos.pawn, mat));
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), accent);
      gem.position.y = 0.68; g.add(gem);
    }
    return g;
  }

  function mount3DBoard(container, variant, placementOverride, onFallback) {
    container.innerHTML = `<div class="b3d-loading">Loading 3D…</div>`;
    loadThreeAndPieces().then((THREE) => {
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
      const hemi = new THREE.HemisphereLight(0xf6efe2, 0x16261d, 0.95);
      scene.add(hemi);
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
      const lightSqMat = new THREE.MeshStandardMaterial({ color: SQ_LIGHT, roughness: 0.92, envMapIntensity: 0.4 });
      const darkSqMat = new THREE.MeshStandardMaterial({ color: SQ_DARK, roughness: 0.94, envMapIntensity: 0.4 });
      const sqGeo = new THREE.BoxGeometry(1, 0.04, 1);

      if (isPointsBoard(variant)) addPointsSurface(THREE, renderer, scene, variant, files, ranks);
      else for (let r = 0; r < ranks; r++) {
        for (let f = 0; f < files; f++) {
          const isLight = (f + r) % 2 === 1;
          const sq = new THREE.Mesh(sqGeo, isLight ? lightSqMat : darkSqMat);
          sq.position.set(f - files / 2 + 0.5, 0.01, ranks / 2 - r - 0.5);
          scene.add(sq);
        }
      }

      dressScene(THREE, renderer, scene, key, files, ranks, hemi);
      const makePiece = makePieceFactory(THREE, variant);
      pl.forEach((it) => {
        const m = /^([a-z])(\d+)$/.exec(it.sq || "");
        if (!m) return;
        const f = m[1].charCodeAt(0) - 97;
        const r = parseInt(m[2], 10) - 1;
        if (f < 0 || f >= files || r < 0 || r >= ranks) return;
        const ck = it.p === "D" ? "n" : (it.c === "b" ? "b" : "w");
        const pm = makePiece(it, ck);
        if (ck === "b") pm.rotation.y = Math.PI;
        pm.position.set(f - files / 2 + 0.5, 0.03, ranks / 2 - r - 0.5);
        scene.add(pm);
      });

      const maxSpan = Math.max(files, ranks);
      // far enough that every file fits a narrow phone canvas
      const baseRadius = Math.max(maxSpan * 1.46, (files + 0.8) * 1.72 * (h / w));
      let theta = 0.0, phi = 0.82, radius = baseRadius;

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

      container.querySelector("#b3d-reset").addEventListener("click", () => { theta = 0; phi = 0.82; radius = baseRadius; renderOnce(); });
      container.querySelector("#b3d-black").addEventListener("click", () => { theta = Math.PI; phi = 0.82; radius = baseRadius; renderOnce(); });
      container.querySelector("#b3d-top").addEventListener("click", () => { theta = 0; phi = 0.22; radius = baseRadius * 0.97; renderOnce(); });
      container.querySelector("#b3d-flat").addEventListener("click", () => { if (onFallback) onFallback(); });
    }).catch(() => {
      if (onFallback) onFallback();
    });
  }

  
  function mount3DPlayBoard(container, variant, callbacks) {
    const eq = variant.equipment || {};
    const b0 = (eq.boards && eq.boards[0]) || { files: 8, ranks: 8 };
    const files = Math.min(12, Math.max(4, b0.files || 8));
    const ranks = Math.min(12, Math.max(4, b0.ranks || 8));
    const onSquareTap = callbacks && callbacks.onSquareTap;
    const onFallback = callbacks && callbacks.onFallback;

    container.innerHTML = `
      <div class="b3d-stage" id="b3d-play-canvas-wrap" style="height:360px;">
        <div class="b3d-loading">Loading 3D board&hellip;</div>
      </div>
      <div class="b3d-bar" style="margin-top:8px;">
        <button type="button" class="chip" id="b3dp-white">White</button>
        <button type="button" class="chip" id="b3dp-black">Black</button>
        <button type="button" class="chip" id="b3dp-top">Top</button>
      </div>
    `;

    let destroyed = false;
    let pendingState = null;
    let syncFn = null;

    const handle = {
      sync(info) {
        pendingState = info;
        if (syncFn) syncFn(info);
      },
      destroy() {
        destroyed = true;
      }
    };

    loadThreeAndPieces().then((THREE) => {
      if (destroyed) return;
      const wrap = container.querySelector("#b3d-play-canvas-wrap");
      if (!wrap || !document.body.contains(wrap)) return;
      wrap.innerHTML = "";
      const w = Math.max(280, wrap.clientWidth || 350);
      const h = Math.round(Math.min(360, w * 0.82));
      wrap.style.height = h + "px";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch (_) {
        if (onFallback) onFallback();
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      wrap.appendChild(renderer.domElement);

      // Club lighting rig
      const hemi = new THREE.HemisphereLight(0xf8f0e0, 0x182b20, 1.0);
      scene.add(hemi);
      const key = new THREE.DirectionalLight(0xfff4df, 1.5);
      key.position.set(6, 13, 8);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xa4d1b8, 0.6);
      rim.position.set(-7, 7, -6);
      scene.add(rim);

      // Walnut board frame + brass inlay
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(files + 0.78, 0.36, ranks + 0.78),
        new THREE.MeshPhysicalMaterial({ color: 0x3b2516, roughness: 0.42, clearcoat: 0.42 })
      );
      frame.position.y = -0.19;
      scene.add(frame);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(files + 0.16, 0.05, ranks + 0.16),
        new THREE.MeshStandardMaterial({ color: 0xd8b35e, roughness: 0.28, metalness: 0.82 })
      );
      trim.position.y = -0.01;
      scene.add(trim);
      const studGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.06, 12);
      const studMat = new THREE.MeshStandardMaterial({ color: 0xe5c372, roughness: 0.24, metalness: 0.88 });
      const hx = files / 2 + 0.24, hz = ranks / 2 + 0.24;
      [[-hx,-hz],[hx,-hz],[-hx,hz],[hx,hz]].forEach(([sx, sz]) => {
        const stud = new THREE.Mesh(studGeo, studMat);
        stud.position.set(sx, 0.0, sz);
        scene.add(stud);
      });

      const lightSqMat = new THREE.MeshStandardMaterial({ color: SQ_LIGHT, roughness: 0.92, envMapIntensity: 0.4 });
      const darkSqMat = new THREE.MeshStandardMaterial({ color: SQ_DARK, roughness: 0.94, envMapIntensity: 0.4 });
      const sqGeo = new THREE.BoxGeometry(1, 0.04, 1);
      const sqMeshes = [];

      function sqToWorld(f, r) {
        return { x: f - files / 2 + 0.5, z: ranks / 2 - r - 0.5 };
      }

      const pointsBoard = isPointsBoard(variant);
      if (pointsBoard) sqMeshes.push(...addPointsSurface(THREE, renderer, scene, variant, files, ranks));
      else for (let r = 0; r < ranks; r++) {
        for (let f = 0; f < files; f++) {
          const isLight = (f + r) % 2 === 1;
          const sq = new THREE.Mesh(sqGeo, isLight ? lightSqMat : darkSqMat);
          const pos = sqToWorld(f, r);
          sq.position.set(pos.x, 0.01, pos.z);
          sq.userData = { sqF: f, sqR: r };
          scene.add(sq);
          sqMeshes.push(sq);
        }
      }

      dressScene(THREE, renderer, scene, key, files, ranks, hemi);
      const piecesGroup = new THREE.Group();
      const overlaysGroup = new THREE.Group();
      scene.add(overlaysGroup);
      scene.add(piecesGroup);

      const makePiece = makePieceFactory(THREE, variant);
      const ovMatSel = new THREE.MeshBasicMaterial({ color: 0xf2d58a, transparent: true, opacity: 0.45, depthWrite: false });
      const ovMatLast = new THREE.MeshBasicMaterial({ color: 0xd8b35e, transparent: true, opacity: 0.34, depthWrite: false });
      const ovMatCheck = new THREE.MeshBasicMaterial({ color: 0xe0584c, transparent: true, opacity: 0.55, depthWrite: false });
      // on the light wood of a points board the gold markers vanish, so those use dark ink and a lacquer red
      const ovMatDot = new THREE.MeshBasicMaterial({ color: pointsBoard ? 0x4a2e14 : 0xf2d58a, transparent: true, opacity: pointsBoard ? 0.7 : 0.85, depthWrite: false });
      const ovMatCap = new THREE.MeshBasicMaterial({ color: pointsBoard ? 0x9a3420 : 0xf2d58a, transparent: true, opacity: 0.92, depthWrite: false });
      const ovPlaneGeo = pointsBoard ? new THREE.CircleGeometry(0.47, 32) : new THREE.PlaneGeometry(0.96, 0.96);
      const ovDotGeo = new THREE.CircleGeometry(0.18, 18);
      const ovRingGeo = new THREE.RingGeometry(0.35, 0.44, 24);

      const maxSpan = Math.max(files, ranks);
      // Fit the camera distance so the whole board (frame and edge pieces) stays inside a narrow phone canvas.
      const fitPts = [];
      const ex = files / 2 + 0.39, ez = ranks / 2 + 0.39, px = files / 2 - 0.15, pz = ranks / 2 - 0.15;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        fitPts.push(new THREE.Vector3(sx * ex, -0.37, sz * ez), new THREE.Vector3(sx * ex, 0.0, sz * ez), new THREE.Vector3(sx * px, 1.35, sz * pz));
      });
      const fitTmp = new THREE.Vector3();
      function placeCamera(rad) {
        camera.position.set(
          rad * Math.sin(phi) * Math.sin(theta),
          rad * Math.cos(phi),
          rad * Math.sin(phi) * Math.cos(theta)
        );
        camera.lookAt(0, 0.2, 0);
        camera.updateMatrixWorld();
      }
      function fitBox(rad) {
        placeCamera(rad);
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9, ok = true;
        fitPts.forEach((v) => {
          fitTmp.copy(v).project(camera);
          if (fitTmp.z >= 1) ok = false;
          x0 = Math.min(x0, fitTmp.x); x1 = Math.max(x1, fitTmp.x);
          y0 = Math.min(y0, fitTmp.y); y1 = Math.max(y1, fitTmp.y);
        });
        return { ok, x0, x1, y0, y1 };
      }
      // Find the closest distance where the board fits, then centre it in the canvas with a view offset.
      function fitRadius() {
        camera.clearViewOffset();
        let lo = maxSpan * 0.6, hi = maxSpan * 4;
        for (let i = 0; i < 18; i++) {
          const mid = (lo + hi) / 2;
          const b = fitBox(mid);
          if (b.ok && b.x1 - b.x0 <= 1.97 && b.y1 - b.y0 <= 1.97) hi = mid; else lo = mid;
        }
        const b = fitBox(hi);
        camera.setViewOffset(w, h, ((b.x0 + b.x1) / 2) * w / 2, -((b.y0 + b.y1) / 2) * h / 2, w, h);
        return hi;
      }
      let theta = 0.0, phi = PLAY_PHI, radius = fitRadius();
      let lastAnimKey = "";
      let animRaf = null;
      let lastFlipped = null;

      function renderOnce() {
        if (destroyed || !document.body.contains(renderer.domElement)) return;
        placeCamera(radius);
        renderer.render(scene, camera);
      }

      function clearGroup(g) {
        while (g.children.length) g.remove(g.children[0]);
      }

      function addOverlay(geo, mat, f, r, y) {
        const m = new THREE.Mesh(geo, mat);
        const p = sqToWorld(f, r);
        m.rotation.x = -Math.PI / 2;
        m.position.set(p.x, y, p.z);
        overlaysGroup.add(m);
      }

      syncFn = function (info) {
        if (destroyed || !info) return;
        if (animRaf) { cancelAnimationFrame(animRaf); animRaf = null; }

        if (lastFlipped !== info.flipped) {
          lastFlipped = info.flipped;
          theta = info.flipped ? Math.PI : 0;
          radius = fitRadius();
        }

        clearGroup(overlaysGroup);
        if (info.lastMove) {
          if (info.lastMove.from) addOverlay(ovPlaneGeo, ovMatLast, info.lastMove.from.f, info.lastMove.from.r, 0.032);
          if (info.lastMove.to) addOverlay(ovPlaneGeo, ovMatLast, info.lastMove.to.f, info.lastMove.to.r, 0.032);
        }
        if (info.selectedSq) {
          addOverlay(ovPlaneGeo, ovMatSel, info.selectedSq.f, info.selectedSq.r, 0.034);
        }
        if (info.checkSq) {
          addOverlay(ovPlaneGeo, ovMatCheck, info.checkSq.f, info.checkSq.r, 0.035);
        }
        if (Array.isArray(info.legalTargets)) {
          info.legalTargets.forEach((t) => {
            addOverlay(t.capture ? ovRingGeo : ovDotGeo, t.capture ? ovMatCap : ovMatDot, t.f, t.r, 0.038);
          });
        }

        clearGroup(piecesGroup);
        let animatedMesh = null;
        let animFrom = null;
        let animTo = null;
        const lm = info.lastMove;
        const lmKey = lm && lm.from && lm.to ? `${lm.from.f},${lm.from.r}->${lm.to.f},${lm.to.r}#${info.moveCount || 0}` : "";

        (info.placement || []).forEach((it) => {
          const m = /^([a-z])(\d+)$/.exec(it.sq || "");
          if (!m) return;
          const f = m[1].charCodeAt(0) - 97;
          const r = parseInt(m[2], 10) - 1;
          if (f < 0 || f >= files || r < 0 || r >= ranks) return;
          const ck = it.p === "D" ? "n" : (it.c === "b" ? "b" : "w");
          const pm = makePiece(it, ck);
          if (ck === "b") pm.rotation.y = Math.PI;
          const pos = sqToWorld(f, r);
          const isSel = info.selectedSq && info.selectedSq.f === f && info.selectedSq.r === r;
          pm.position.set(pos.x, isSel ? 0.16 : 0.03, pos.z);
          pm.userData = { sqF: f, sqR: r };
          piecesGroup.add(pm);

          if (lmKey && lmKey !== lastAnimKey && lm.to.f === f && lm.to.r === r) {
            animatedMesh = pm;
            animFrom = sqToWorld(lm.from.f, lm.from.r);
            animTo = pos;
          }
        });

        if (lmKey) lastAnimKey = lmKey;

        if (animatedMesh && animFrom && animTo) {
          const start = performance.now();
          const dur = 230;
          function tick(now) {
            if (destroyed) return;
            const t = Math.min(1, (now - start) / dur);
            const ease = 1 - Math.pow(1 - t, 3);
            animatedMesh.position.x = animFrom.x + (animTo.x - animFrom.x) * ease;
            animatedMesh.position.z = animFrom.z + (animTo.z - animFrom.z) * ease;
            animatedMesh.position.y = 0.03 + Math.sin(t * Math.PI) * 0.34;
            renderOnce();
            if (t < 1) animRaf = requestAnimationFrame(tick);
            else { animatedMesh.position.y = 0.03; animRaf = null; renderOnce(); }
          }
          animRaf = requestAnimationFrame(tick);
        } else {
          renderOnce();
        }
      };

      // Raycast tap-to-move + smooth orbit/pinch
      const raycaster = new THREE.Raycaster();
      const pointerNDC = new THREE.Vector2();
      const dom = renderer.domElement;
      dom.style.touchAction = "none";
      const pts = new Map();
      let downX = 0, downY = 0, lastX = 0, lastY = 0, movedDist = 0, pinchD = 0;

      dom.addEventListener("pointerdown", (e) => {
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        downX = lastX = e.clientX;
        downY = lastY = e.clientY;
        movedDist = 0;
        if (pts.size === 2) {
          const a = Array.from(pts.values());
          pinchD = Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y) || 1;
        }
      });

      dom.addEventListener("pointermove", (e) => {
        if (!pts.has(e.pointerId)) return;
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        movedDist += Math.hypot(e.clientX - lastX, e.clientY - lastY);
        if (pts.size === 1) {
          if (movedDist > 6) {
            theta -= (e.clientX - lastX) * 0.011;
            phi = Math.max(0.22, Math.min(1.38, phi - (e.clientY - lastY) * 0.009));
            renderOnce();
          }
          lastX = e.clientX; lastY = e.clientY;
        } else if (pts.size === 2) {
          const a = Array.from(pts.values());
          const d = Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y) || 1;
          radius = Math.max(maxSpan * 0.6, Math.min(maxSpan * 3, radius * (pinchD / d)));
          pinchD = d;
          renderOnce();
        }
      });

      function onUp(e) {
        const wasTap = pts.size === 1 && movedDist < 12;
        pts.delete(e.pointerId);
        if (pts.size < 2) pinchD = 0;
        if (wasTap && typeof onSquareTap === "function") {
          const rect = dom.getBoundingClientRect();
          pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointerNDC, camera);
          const hits = raycaster.intersectObjects([...piecesGroup.children, ...sqMeshes], true);
          for (const h of hits) {
            let obj = h.object;
            while (obj && obj.userData && obj.userData.sqF == null) obj = obj.parent;
            if (obj && obj.userData && obj.userData.sqF != null) {
              onSquareTap(obj.userData.sqF, obj.userData.sqR);
              break;
            }
          }
        }
      }
      dom.addEventListener("pointerup", onUp);
      dom.addEventListener("pointercancel", (e) => { pts.delete(e.pointerId); });

      const bW = container.querySelector("#b3dp-white");
      const bB = container.querySelector("#b3dp-black");
      const bT = container.querySelector("#b3dp-top");
      if (bW) bW.addEventListener("click", () => { theta = 0; phi = PLAY_PHI; radius = fitRadius(); renderOnce(); });
      if (bB) bB.addEventListener("click", () => { theta = Math.PI; phi = PLAY_PHI; radius = fitRadius(); renderOnce(); });
      if (bT) bT.addEventListener("click", () => { phi = 0.22; radius = fitRadius(); renderOnce(); });

      if (pendingState) syncFn(pendingState);
      else renderOnce();
    }).catch(() => {
      if (onFallback) onFallback();
    });

    return handle;
  }

  global.CVBoard3D = { mount3DBoard, mount3DPlayBoard, buildSculptedPiece, makeMaterials, loadThree };
})(typeof window !== "undefined" ? window : globalThis);
