/* The 3D board: a companion view beside the 2D game. It turns slowly and mirrors the position it is given;
   one WebGL renderer is shared by every view on the page, and phones get a lighter profile. */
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

  // Phones and tablets (iOS Safari above all) run out of memory long before desktops do: smaller shadow maps,
  // no multisampling, a capped pixel ratio and about 30 frames a second while the board turns.
  const LOW_POWER = (function () {
    try {
      const ua = navigator.userAgent || "";
      const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      const coarse = !!(global.matchMedia && global.matchMedia("(pointer: coarse)").matches);
      return ios || coarse;
    } catch (_) { return false; }
  })();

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
    let mats = sharedMaterials(THREE);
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
    renderer.shadowMap.type = LOW_POWER ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    key.shadow.mapSize.set(LOW_POWER ? 1024 : 2048, LOW_POWER ? 1024 : 2048);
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
  function addPointsSurface(THREE, renderer, scene, variant, files, ranks, own) {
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
    if (own) own.push(tex, top, side, slab.geometry);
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

  // The stand-in materials, made once per page (every new material is another shader and more memory on a phone).
  let standInMats = null;
  function sharedMaterials(THREE) {
    if (!standInMats || standInMats._T !== THREE) standInMats = Object.assign(makeMaterials(THREE), { _T: THREE });
    return standInMats;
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


  /* ------------------------------------------------------------------ one renderer for the page
     iOS Safari keeps only a few WebGL contexts and little memory per tab, so every 3D view borrows the same
     renderer, gives it back when it goes, and frees what it made. */
  let shared = null;     // { renderer, lost, software }
  let activeMount = null;
  function getRenderer(THREE) {
    if (shared && !shared.lost) return shared.renderer;
    const renderer = new THREE.WebGLRenderer({ antialias: !LOW_POWER, alpha: true, powerPreference: LOW_POWER ? "low-power" : "default" });
    // A software renderer (no GPU: some virtual machines and test runners) can take a second per frame and
    // stall the page, so there the board holds still and draws only when something changes.
    let software = false;
    try {
      const gl = renderer.getContext();
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const name = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
      software = /swiftshader|llvmpipe|softpipe|software/i.test(name);
    } catch (_) { /* assume a GPU */ }
    const rec = { renderer, lost: false, software };
    renderer.domElement.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      rec.lost = true;
      if (shared === rec) shared = null;
      if (activeMount && activeMount.renderer === renderer) activeMount.onLost();
    }, false);
    shared = rec;
    return renderer;
  }

  /* A crash breaker. If the tab died while a 3D view was on screen (a phone out of memory reloads the page),
     the next visit in this tab doesn't start 3D by itself; the view waits for a tap instead. */
  const LIVE_KEY = "cv3d-live", OFF_KEY = "cv3d-off";
  function store() { try { return global.sessionStorage || null; } catch (_) { return null; } }
  (function checkLastVisit() {
    const s = store();
    if (!s) return;
    try {
      if (s.getItem(LIVE_KEY)) { s.setItem(OFF_KEY, "1"); s.removeItem(LIVE_KEY); }
    } catch (_) { /* private mode */ }
  })();
  function markLive(on) {
    const s = store();
    if (!s) return;
    try { if (on) s.setItem(LIVE_KEY, "1"); else s.removeItem(LIVE_KEY); } catch (_) { /* private mode */ }
  }
  function autoStartAllowed() {
    const s = store();
    try { return !(s && s.getItem(OFF_KEY)); } catch (_) { return true; }
  }
  if (typeof global.addEventListener === "function") {
    global.addEventListener("pagehide", () => markLive(false));
    document.addEventListener("visibilitychange", () => markLive(!document.hidden && !!activeMount));
  }

  const LOCK_KEY = "cv3d-locked";
  function lockPref() { try { return global.localStorage.getItem(LOCK_KEY) === "1"; } catch (_) { return false; } }
  function saveLockPref(on) { try { global.localStorage.setItem(LOCK_KEY, on ? "1" : "0"); } catch (_) { /* private mode */ } }

  const LOCK_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;
  const SPIN_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>`;

  /* ------------------------------------------------------------------ the companion view
     mountCompanion(container, variant, opts) draws the board in 3D. It turns slowly on its own, or holds still
     behind the side at the bottom of the 2D board when locked. It never takes moves: it mirrors what sync() gives it.
       opts.placement   [{sq, p, c, promoted}] to show first; sync() also takes vanished: ["e2", ...] (holes)
       opts.flipped     true when the 2D board has Black at the bottom
       opts.auto        false: wait for a tap before starting (used after a crash)
     returns { sync({placement, lastMove, checkSq, flipped, moveCount}), destroy() } */
  function mountCompanion(container, variant, opts) {
    opts = opts || {};
    const eq = variant.equipment || {};
    const b0 = (eq.boards && eq.boards[0]) || { files: 8, ranks: 8 };
    const files = Math.min(12, Math.max(4, b0.files || 8));
    const ranks = Math.min(12, Math.max(4, b0.ranks || 8));

    let state = { placement: opts.placement || (variant.setup && variant.setup.placement) || [], lastMove: null, checkSq: null, flipped: !!opts.flipped, moveCount: 0 };
    let locked = lockPref();
    let destroyed = false;
    let mount = null; // the live scene, once it exists

    container.innerHTML = `
      <div class="c3d">
        <div class="c3d-canvas"><div class="b3d-loading">Loading 3D&hellip;</div></div>
        <button type="button" class="c3d-lock" aria-pressed="${locked}" aria-label="Lock the 3D view"></button>
      </div>`;
    const host = container.querySelector(".c3d-canvas");
    const lockBtn = container.querySelector(".c3d-lock");
    function paintLock() {
      lockBtn.setAttribute("aria-pressed", String(locked));
      lockBtn.innerHTML = locked ? `${LOCK_ICON}<span>Locked</span>` : `${SPIN_ICON}<span>Turning</span>`;
      lockBtn.setAttribute("aria-label", locked ? "Let the 3D view turn" : "Lock the 3D view");
    }
    paintLock();
    lockBtn.addEventListener("click", () => {
      locked = !locked;
      saveLockPref(locked);
      paintLock();
      if (mount) mount.setLocked(locked);
    });

    const handle = {
      sync(info) {
        if (!info) return;
        state = Object.assign({}, state, info);
        if (mount) mount.sync(state);
      },
      destroy() {
        destroyed = true;
        if (mount) mount.destroy();
        mount = null;
      }
    };

    function sorry(text) {
      host.innerHTML = `<p class="c3d-note">${text}</p>`;
      lockBtn.hidden = true;
    }
    function waitForTap(text) {
      host.innerHTML = `<button type="button" class="c3d-start">${text}</button>`;
      host.querySelector(".c3d-start").addEventListener("click", () => {
        host.innerHTML = `<div class="b3d-loading">Loading 3D&hellip;</div>`;
        start();
      });
    }

    function start() {
      loadThreeAndPieces().then((THREE) => {
        // the carved fairy figures load from their own files: fetch this variant's before building
        const P = global.CVPieces3D;
        return P && P.preloadVariant ? P.preloadVariant(THREE, variant).catch(() => {}).then(() => THREE) : THREE;
      }).then((THREE) => {
        if (destroyed || !document.body.contains(host)) return;
        try {
          mount = buildScene(THREE);
        } catch (e) {
          mount = null;
          sorry("This device can't draw the 3D board. The game itself is all on the board above.");
          if (opts.onFallback) opts.onFallback();
        }
      }).catch(() => {
        if (destroyed) return;
        sorry("The 3D board needs a connection the first time.");
        if (opts.onFallback) opts.onFallback();
      });
    }

    function buildScene(THREE) {
      if (activeMount) activeMount.destroy();
      const renderer = getRenderer(THREE);
      const still = !!(shared && shared.software);
      if (still) lockBtn.hidden = true;
      const own = [];      // what this view made and must free
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      let w = 0, h = 0;
      let lost = false;

      host.innerHTML = "";
      host.appendChild(renderer.domElement);
      renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.shadowMap.autoUpdate = false; // the light and the pieces only change on a move; the camera turning needs no new shadows
      const dom = renderer.domElement;
      dom.style.touchAction = "pan-y"; // a vertical swipe still scrolls the page
      dom.style.display = "block";

      const hemi = new THREE.HemisphereLight(0xf8f0e0, 0x182b20, 1.0);
      const key = new THREE.DirectionalLight(0xfff4df, 1.5);
      key.position.set(6, 13, 8);
      const rim = new THREE.DirectionalLight(0xa4d1b8, 0.6);
      rim.position.set(-7, 7, -6);
      scene.add(hemi, key, rim);

      // walnut frame, brass inlay and corner studs
      const frameGeo = new THREE.BoxGeometry(files + 0.78, 0.36, ranks + 0.78);
      const frameMat = new THREE.MeshPhysicalMaterial({ color: 0x3b2516, roughness: 0.42, clearcoat: 0.42 });
      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.y = -0.19;
      const trimGeo = new THREE.BoxGeometry(files + 0.16, 0.05, ranks + 0.16);
      const trimMat = new THREE.MeshStandardMaterial({ color: 0xd8b35e, roughness: 0.28, metalness: 0.82 });
      const trim = new THREE.Mesh(trimGeo, trimMat);
      trim.position.y = -0.01;
      scene.add(frame, trim);
      const studGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.06, 12);
      const hx = files / 2 + 0.24, hz = ranks / 2 + 0.24;
      [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]].forEach(([sx, sz]) => {
        const stud = new THREE.Mesh(studGeo, trimMat);
        stud.position.set(sx, 0, sz);
        scene.add(stud);
      });
      own.push(frameGeo, frameMat, trimGeo, trimMat, studGeo);

      function sqToWorld(f, r) { return { x: f - files / 2 + 0.5, z: ranks / 2 - r - 0.5 }; }
      const pointsBoard = isPointsBoard(variant);
      const sqMesh = new Map();   // "f,r" -> square mesh, so a vanished square can become a hole
      const voidMat = new THREE.MeshBasicMaterial({ color: 0x050605 });
      own.push(voidMat);
      if (pointsBoard) addPointsSurface(THREE, renderer, scene, variant, files, ranks, own);
      else {
        const lightSqMat = new THREE.MeshStandardMaterial({ color: SQ_LIGHT, roughness: 0.92, envMapIntensity: 0.4 });
        const darkSqMat = new THREE.MeshStandardMaterial({ color: SQ_DARK, roughness: 0.94, envMapIntensity: 0.4 });
        const sqGeo = new THREE.BoxGeometry(1, 0.04, 1);
        own.push(lightSqMat, darkSqMat, sqGeo);
        for (let r = 0; r < ranks; r++) for (let f = 0; f < files; f++) {
          const sq = new THREE.Mesh(sqGeo, (f + r) % 2 === 1 ? lightSqMat : darkSqMat);
          const p = sqToWorld(f, r);
          sq.position.set(p.x, 0.01, p.z);
          sq.userData.mat = sq.material;
          sqMesh.set(f + "," + r, sq);
          scene.add(sq);
        }
      }
      dressScene(THREE, renderer, scene, key, files, ranks, hemi);

      const piecesGroup = new THREE.Group();
      const overlaysGroup = new THREE.Group();
      scene.add(overlaysGroup, piecesGroup);
      const ovMatLast = new THREE.MeshBasicMaterial({ color: pointsBoard ? 0x9a6a20 : 0xd8b35e, transparent: true, opacity: pointsBoard ? 0.4 : 0.36, depthWrite: false });
      const ovMatCheck = new THREE.MeshBasicMaterial({ color: 0xe0584c, transparent: true, opacity: 0.55, depthWrite: false });
      const ovGeo = pointsBoard ? new THREE.CircleGeometry(0.47, 32) : new THREE.PlaneGeometry(0.96, 0.96);
      own.push(ovMatLast, ovMatCheck, ovGeo);

      // Pieces: one model per kind and side, cloned onto the squares (clones share geometry and materials).
      const makePiece = makePieceFactory(THREE, variant);
      const keepGeo = new Set(Object.values(getSharedGeos(THREE)));
      const keepMat = new Set(Object.values(sharedMaterials(THREE)));
      const templates = new Map();
      function pieceFor(it, ck) {
        const k = it.p + "|" + ck + "|" + (it.promoted ? 1 : 0);
        let t = templates.get(k);
        if (!t) {
          t = makePiece(it, ck);
          // stand-ins build their own geometry; the kitbashed models share theirs across the page
          if (!t.name || t.name.indexOf("piece:") !== 0) {
            t.traverse((o) => {
              if (o.isMesh) {
                if (o.geometry && !keepGeo.has(o.geometry)) own.push(o.geometry);
                if (o.material && !keepMat.has(o.material) && !(global.CVPieces3D && Object.values(global.CVPieces3D.materials(THREE)).includes(o.material))) own.push(o.material);
              }
            });
          }
          templates.set(k, t);
        }
        return t.clone();
      }

      /* ---------- camera: one distance that fits the board at every angle while it turns,
         and a tight fit behind the bottom side when locked */
      const maxSpan = Math.max(files, ranks);
      const fitPts = [];
      const ex = files / 2 + 0.39, ez = ranks / 2 + 0.39, px = files / 2 - 0.15, pz = ranks / 2 - 0.15;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        fitPts.push(new THREE.Vector3(sx * ex, -0.37, sz * ez), new THREE.Vector3(sx * ex, 0, sz * ez), new THREE.Vector3(sx * px, 1.35, sz * pz));
      });
      const tmp = new THREE.Vector3();
      let theta = 0, phi = PLAY_PHI, radius = maxSpan * 1.5, offY = 0;
      function placeCamera(th, ph, rad, oy) {
        camera.position.set(rad * Math.sin(ph) * Math.sin(th), rad * Math.cos(ph), rad * Math.sin(ph) * Math.cos(th));
        camera.lookAt(0, 0.2, 0);
        if (w && h) camera.setViewOffset(w, h, 0, -oy * h / 2, w, h); else camera.clearViewOffset();
        camera.updateMatrixWorld();
      }
      function box(th, ph, rad) {
        placeCamera(th, ph, rad, 0);
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9, ok = true;
        fitPts.forEach((v) => {
          tmp.copy(v).project(camera);
          if (tmp.z >= 1) ok = false;
          x0 = Math.min(x0, tmp.x); x1 = Math.max(x1, tmp.x);
          y0 = Math.min(y0, tmp.y); y1 = Math.max(y1, tmp.y);
        });
        return { ok, x0, x1, y0, y1 };
      }
      // the closest distance where the board fits at every angle in `angles`, and the vertical offset that centres it
      // The lock button sits over the top edge, so the board is framed in the part of the canvas below it.
      const TOP_PAD = 46;
      function fit(angles, margin) {
        const pad = h ? (2 * TOP_PAD) / h : 0;     // in clip-space units
        const roomY = margin - pad;
        let lo = maxSpan * 0.6, hi = maxSpan * 5;
        for (let i = 0; i < 20; i++) {
          const mid = (lo + hi) / 2;
          const good = angles.every((th) => { const b = box(th, PLAY_PHI, mid); return b.ok && b.x1 - b.x0 <= margin && b.y1 - b.y0 <= roomY; });
          if (good) hi = mid; else lo = mid;
        }
        let cy = 0;
        angles.forEach((th) => { const b = box(th, PLAY_PHI, hi); cy += (b.y0 + b.y1) / 2; });
        return { rad: hi, oy: cy / angles.length + pad / 2 };
      }
      let spinFit = null, lockFit = null;
      function refit() {
        const ang = [];
        for (let i = 0; i < 12; i++) ang.push(i * Math.PI / 6);
        spinFit = fit(ang, 1.94);
        lockFit = fit([state.flipped ? Math.PI : 0], 1.96);
      }
      function lockTheta() { return state.flipped ? Math.PI : 0; }

      function resize() {
        const cw = Math.max(240, Math.round(host.clientWidth || 340));
        const ch = Math.round(Math.min(LOW_POWER ? 480 : 620, Math.max(260, cw * (cw > 560 ? 0.8 : 1.0))));
        if (cw === w && ch === h) return;
        w = cw; h = ch;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        refit();
        const f = locked ? lockFit : spinFit;
        radius = f.rad; offY = f.oy;
        needDraw = true;
        kick();
      }

      /* ---------- the picture */
      let needDraw = true;
      let hop = null;          // { mesh, from, to, t0 }
      let camTween = null;     // { t0, th0, th1, r0, r1, o0, o1 }
      let lastKey = "", lastMoveKey = "";
      function addOverlay(mat, f, r, y) {
        const m = new THREE.Mesh(ovGeo, mat);
        const p = sqToWorld(f, r);
        m.rotation.x = -Math.PI / 2;
        m.position.set(p.x, y, p.z);
        overlaysGroup.add(m);
      }
      function applyState(s) {
        const key = JSON.stringify([s.placement, s.vanished, s.lastMove, s.checkSq]);
        const flipChanged = !!s.flipped !== !!applyState.flipped;
        applyState.flipped = !!s.flipped;
        if (flipChanged) {
          refit();
          if (locked) tweenCamera(lockTheta(), lockFit);
        }
        if (key === lastKey) return;
        lastKey = key;
        while (overlaysGroup.children.length) overlaysGroup.remove(overlaysGroup.children[0]);
        while (piecesGroup.children.length) piecesGroup.remove(piecesGroup.children[0]);
        // vanished squares sink into a dark hole
        const gone = new Set(s.vanished || []);
        sqMesh.forEach((sq, k) => {
          const [f, r] = k.split(",").map(Number);
          const hole = gone.has(String.fromCharCode(97 + f) + (r + 1));
          sq.material = hole ? voidMat : sq.userData.mat;
        });
        const lm = s.lastMove;
        const isGone = (p) => gone.has(String.fromCharCode(97 + p.f) + (p.r + 1));
        if (lm && lm.from && !isGone(lm.from)) addOverlay(ovMatLast, lm.from.f, lm.from.r, 0.032);
        if (lm && lm.to && !isGone(lm.to)) addOverlay(ovMatLast, lm.to.f, lm.to.r, 0.032);
        if (s.checkSq) addOverlay(ovMatCheck, s.checkSq.f, s.checkSq.r, 0.035);
        const moveKey = lm && lm.from && lm.to ? `${lm.from.f},${lm.from.r}>${lm.to.f},${lm.to.r}#${s.moveCount || 0}` : "";
        hop = null;
        (s.placement || []).forEach((it) => {
          const m = /^([a-z])(\d+)$/.exec(it.sq || "");
          if (!m) return;
          const f = m[1].charCodeAt(0) - 97, r = parseInt(m[2], 10) - 1;
          if (f < 0 || f >= files || r < 0 || r >= ranks) return;
          const ck = it.p === "D" || it.c === "n" ? "n" : (it.c === "b" ? "b" : "w");
          const pm = pieceFor(it, ck);
          if (ck === "b") pm.rotation.y = Math.PI;
          const p = sqToWorld(f, r);
          pm.position.set(p.x, 0.03, p.z);
          piecesGroup.add(pm);
          if (moveKey && moveKey !== lastMoveKey && lm.to.f === f && lm.to.r === r) {
            hop = { mesh: pm, from: sqToWorld(lm.from.f, lm.from.r), to: p, t0: performance.now() };
            pm.position.set(hop.from.x, 0.03, hop.from.z);
          }
        });
        lastMoveKey = moveKey;
        renderer.shadowMap.needsUpdate = true;
        needDraw = true;
        kick();
      }
      function tweenCamera(th1, f) {
        // the shortest way round
        let d = (th1 - theta) % (2 * Math.PI);
        if (d > Math.PI) d -= 2 * Math.PI;
        if (d < -Math.PI) d += 2 * Math.PI;
        camTween = { t0: performance.now(), th0: theta, th1: theta + d, r0: radius, r1: f.rad, o0: offY, o1: f.oy };
        kick();
      }

      /* ---------- the loop: runs only while something moves and the view is on screen */
      const SPIN = 0.16;     // radians a second: one turn in about 40 s
      let raf = 0, lastFrame = 0, visible = true, dragging = false, resumeAt = 0;
      function moving() { return (!locked && !still) || camTween || hop; }
      function kick() {
        if (raf || destroyed || lost) return;
        if (!visible || document.hidden) return;
        if (!needDraw && !moving()) return;
        lastFrame = 0;
        raf = requestAnimationFrame(frameFn);
      }
      function frameFn(now) {
        raf = 0;
        if (destroyed || lost) return;
        if (!document.body.contains(host)) { api.destroy(); return; }
        if (!visible || document.hidden) return;
        if (LOW_POWER && lastFrame && now - lastFrame < 30 && !hop && !camTween) { raf = requestAnimationFrame(frameFn); return; }
        const dt = lastFrame ? Math.min(0.1, (now - lastFrame) / 1000) : 0;
        lastFrame = now;
        if (!locked && !still && !dragging && !camTween && now > resumeAt) theta += dt * SPIN;
        if (camTween) {
          const t = Math.min(1, (now - camTween.t0) / 650);
          const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          theta = camTween.th0 + (camTween.th1 - camTween.th0) * e;
          radius = camTween.r0 + (camTween.r1 - camTween.r0) * e;
          offY = camTween.o0 + (camTween.o1 - camTween.o0) * e;
          if (t >= 1) camTween = null;
        }
        if (hop) {
          const t = Math.min(1, (now - hop.t0) / 420);
          const e = 1 - Math.pow(1 - t, 3);
          hop.mesh.position.x = hop.from.x + (hop.to.x - hop.from.x) * e;
          hop.mesh.position.z = hop.from.z + (hop.to.z - hop.from.z) * e;
          hop.mesh.position.y = 0.03 + Math.sin(t * Math.PI) * 0.4;
          renderer.shadowMap.needsUpdate = true;
          if (t >= 1) { hop.mesh.position.y = 0.03; hop = null; }
        }
        draw();
        if (moving()) raf = requestAnimationFrame(frameFn);
      }
      function draw() {
        if (!w || !h || lost) return;
        placeCamera(theta, phi, radius, offY);
        renderer.render(scene, camera);
        needDraw = false;
      }

      /* ---------- touch: a sideways drag turns the board while it is free; locked, it stays put */
      const pts = new Map();
      let lastX = 0, lastY = 0, moved = 0;
      function onDown(e) {
        pts.set(e.pointerId, true);
        lastX = e.clientX; lastY = e.clientY; moved = 0;
      }
      function onMove(e) {
        if (!pts.has(e.pointerId) || pts.size !== 1 || locked) return;
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        moved += Math.abs(dx) + Math.abs(dy);
        if (!dragging && moved > 8 && Math.abs(dx) > Math.abs(dy)) { dragging = true; camTween = null; }
        if (dragging) {
          theta -= dx * 0.011;
          if (e.pointerType === "mouse") phi = Math.max(0.3, Math.min(1.25, phi - dy * 0.008));
          needDraw = true;
          kick();
        }
        lastX = e.clientX; lastY = e.clientY;
      }
      function onUp(e) {
        pts.delete(e.pointerId);
        if (dragging && !pts.size) { dragging = false; resumeAt = performance.now() + 1600; }
      }
      dom.addEventListener("pointerdown", onDown);
      dom.addEventListener("pointermove", onMove);
      dom.addEventListener("pointerup", onUp);
      dom.addEventListener("pointercancel", onUp);
      dom.addEventListener("pointerleave", onUp);

      const io = typeof IntersectionObserver === "function"
        ? new IntersectionObserver((en) => { visible = en.some((x) => x.isIntersecting); if (visible) { needDraw = true; kick(); } })
        : null;
      if (io) io.observe(host);
      const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => resize()) : null;
      if (ro) ro.observe(host);
      const onVis = () => { if (!document.hidden) { needDraw = true; kick(); } };
      // leaving the page: stop drawing at once so the browser isn't kept busy while it unloads
      const onHide = () => { if (raf) cancelAnimationFrame(raf); raf = 0; visible = false; };
      global.addEventListener("pagehide", onHide);
      global.addEventListener("beforeunload", onHide);
      const onShow = () => { visible = true; needDraw = true; kick(); };
      global.addEventListener("pageshow", onShow);
      document.addEventListener("visibilitychange", onVis);
      const onHash = () => setTimeout(() => { if (!document.body.contains(host)) api.destroy(); }, 0);
      global.addEventListener("hashchange", onHash);

      const api = {
        renderer,
        sync(s) { applyState(s); },
        setLocked(on) {
          refit();
          if (on) tweenCamera(lockTheta(), lockFit);
          else { phi = PLAY_PHI; camTween = { t0: performance.now(), th0: theta, th1: theta, r0: radius, r1: spinFit.rad, o0: offY, o1: spinFit.oy }; }
          kick();
        },
        onLost() {
          lost = true;
          if (raf) cancelAnimationFrame(raf);
          raf = 0;
          markLive(false);
          waitForTap("The 3D view stopped to save memory. Tap to show it again.");
          mount = null;
          cleanup(false);
        },
        destroy() { cleanup(true); }
      };
      let cleaned = false;
      function cleanup(detach) {
        if (cleaned) return;
        cleaned = true;
        destroyed = destroyed || detach;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        if (io) io.disconnect();
        if (ro) ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        global.removeEventListener("hashchange", onHash);
        global.removeEventListener("pagehide", onHide);
        global.removeEventListener("beforeunload", onHide);
        global.removeEventListener("pageshow", onShow);
        dom.removeEventListener("pointerdown", onDown);
        dom.removeEventListener("pointermove", onMove);
        dom.removeEventListener("pointerup", onUp);
        dom.removeEventListener("pointercancel", onUp);
        dom.removeEventListener("pointerleave", onUp);
        own.forEach((x) => { try { x.dispose(); } catch (_) { /* already gone */ } });
        templates.clear();
        scene.clear();
        if (!lost) {
          renderer.renderLists.dispose();
          if (detach && dom.parentNode === host) dom.remove();
          if (detach) renderer.setSize(1, 1); // give the drawing buffer's memory back
        }
        if (activeMount === api) { activeMount = null; markLive(false); }
      }

      activeMount = api;
      markLive(true);
      resize();
      radius = (locked ? lockFit : spinFit).rad;
      offY = (locked ? lockFit : spinFit).oy;
      theta = locked ? lockTheta() : 0.5;
      applyState.flipped = !!state.flipped;
      applyState(state);
      return api;
    }

    if (opts.auto === false || !autoStartAllowed()) waitForTap("Show the 3D board");
    else start();
    return handle;
  }

  global.CVBoard3D = { mountCompanion, buildSculptedPiece, makeMaterials, loadThree, autoStartAllowed, LOW_POWER };
})(typeof window !== "undefined" ? window : globalThis);
