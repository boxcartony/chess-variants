/* 3D piece models: procedural kitbash from shared turned and carved parts.
   One unit = one board square. Every model stands on y = 0 and faces +Z.
   Public API (window.CVPieces3D):
     KINDS                      list of { id, name, family, glyph?, art? }
     build(THREE, kind, side)   -> THREE.Group (side "w" ivory, "b" ebony)
     kindFor(code, name, fam)   -> kind id for a board letter and piece name
     studio(THREE, renderer)    -> { env } a soft studio environment map (built once per renderer)
     loadThree()                -> Promise<THREE> (pinned three@0.160.0, shared with board3d.js) */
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
      s.onerror = () => { threePromise = null; reject(new Error("three.js could not load")); };
      document.head.appendChild(s);
    });
    return threePromise;
  }

  const KINDS = [
    { id: "king", name: "King", family: "Chess" },
    { id: "queen", name: "Queen", family: "Chess" },
    { id: "rook", name: "Rook", family: "Chess" },
    { id: "bishop", name: "Bishop", family: "Chess" },
    { id: "knight", name: "Knight", family: "Chess" },
    { id: "pawn", name: "Pawn", family: "Chess" },
    { id: "chancellor", name: "Chancellor", family: "Chess", art: "art/pieces/chancellor.webp" },
    { id: "archbishop", name: "Archbishop", family: "Chess", art: "art/pieces/archbishop.webp" },
    { id: "xq-general", name: "General", family: "Xiangqi", glyph: "帥" },
    { id: "xq-advisor", name: "Advisor", family: "Xiangqi", glyph: "仕" },
    { id: "xq-elephant", name: "Elephant", family: "Xiangqi", glyph: "相", art: "art/pieces/elephant.webp" },
    { id: "xq-horse", name: "Horse", family: "Xiangqi", glyph: "傌", art: "art/pieces/horse.webp" },
    { id: "xq-chariot", name: "Chariot", family: "Xiangqi", glyph: "俥", art: "art/pieces/chariot.webp" },
    { id: "xq-cannon", name: "Cannon", family: "Xiangqi", glyph: "炮", art: "art/pieces/cannon.webp" },
    { id: "xq-soldier", name: "Soldier", family: "Xiangqi", glyph: "兵", art: "art/pieces/soldier.webp" },
    { id: "sh-king", name: "King", family: "Shogi", glyph: "玉将" },
    { id: "sh-rook", name: "Rook", family: "Shogi", glyph: "飛車" },
    { id: "sh-bishop", name: "Bishop", family: "Shogi", glyph: "角行" },
    { id: "sh-gold", name: "Gold General", family: "Shogi", glyph: "金将", art: "art/pieces/gold-general.webp" },
    { id: "sh-silver", name: "Silver General", family: "Shogi", glyph: "銀将", art: "art/pieces/silver-general.webp" },
    { id: "sh-knight", name: "Knight", family: "Shogi", glyph: "桂馬" },
    { id: "sh-lance", name: "Lance", family: "Shogi", glyph: "香車", art: "art/pieces/lance.webp" },
    { id: "sh-pawn", name: "Pawn", family: "Shogi", glyph: "歩兵" },
    { id: "sh-dragon", name: "Dragon", note: "promoted rook", family: "Shogi", glyph: "龍王", promoted: true },
    { id: "sh-horse", name: "Horse", note: "promoted bishop", family: "Shogi", glyph: "龍馬", promoted: true },
    { id: "sh-tokin", name: "Tokin", note: "promoted pawn", family: "Shogi", glyph: "と", promoted: true },
  ];
  const KIND_BY_ID = new Map(KINDS.map((k) => [k.id, k]));

  // Shogi tile sizes (width, height), largest for the king as in real sets.
  const SHOGI_SIZE = {
    "sh-king": [0.66, 0.76], "sh-rook": [0.63, 0.72], "sh-bishop": [0.63, 0.72], "sh-dragon": [0.63, 0.72], "sh-horse": [0.63, 0.72],
    "sh-gold": [0.6, 0.69], "sh-silver": [0.6, 0.69], "sh-knight": [0.57, 0.66], "sh-lance": [0.55, 0.65], "sh-pawn": [0.53, 0.62], "sh-tokin": [0.53, 0.62],
  };

  // ---------- materials ----------
  const matCache = new WeakMap();
  function noiseTexture(THREE) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d");
    const img = x.createImageData(256, 256);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 256 * 256; i++) {
      const row = Math.floor(i / 256);
      const grain = Math.sin(row * 0.21 + Math.sin(i % 256 * 0.013) * 3) * 18;
      const v = 128 + grain + (rnd() - 0.5) * 40;
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }
  function materials(THREE) {
    let m = matCache.get(THREE);
    if (m) return m;
    const grain = noiseTexture(THREE);
    m = {
      ivory: new THREE.MeshPhysicalMaterial({ color: 0xefe3c6, roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new THREE.Color(0xfff4dc), sheenRoughness: 0.6, bumpMap: grain, bumpScale: 0.12 }),
      ebony: new THREE.MeshPhysicalMaterial({ color: 0x2b211b, roughness: 0.32, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.18, bumpMap: grain, bumpScale: 0.1 }),
      ivoryGroove: new THREE.MeshStandardMaterial({ color: 0x8c7650, roughness: 0.8 }),
      ebonyGroove: new THREE.MeshStandardMaterial({ color: 0x0c0907, roughness: 0.8 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xe0b458, roughness: 0.3, metalness: 0.85, envMapIntensity: 1.6 }),
      lacquer: new THREE.MeshPhysicalMaterial({ color: 0x5a1712, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }),
      eye: new THREE.MeshStandardMaterial({ color: 0x15100c, roughness: 0.25 }),
    };
    matCache.set(THREE, m);
    return m;
  }
  function sideMats(THREE, side) {
    const m = materials(THREE);
    const dark = side === "b";
    return { body: dark ? m.ebony : m.ivory, groove: dark ? m.ebonyGroove : m.ivoryGroove, brass: m.brass, lacquer: m.lacquer, eye: dark ? m.brass : m.eye };
  }

  // ---------- geometry helpers ----------
  const geoCache = new WeakMap();
  function cache(THREE) {
    let c = geoCache.get(THREE);
    if (!c) { c = new Map(); geoCache.set(THREE, c); }
    return c;
  }
  function memo(THREE, key, make) {
    const c = cache(THREE);
    if (!c.has(key)) c.set(key, make());
    return c.get(key);
  }
  // A turned profile. groups: arrays of [r, y]; each group is a smooth curve, joins between groups are crisp.
  function lathe(THREE, groups, segs) {
    const pts = [];
    groups.forEach((g) => {
      if (g.length < 3) { g.forEach(([r, y]) => pts.push(new THREE.Vector2(Math.max(0, r), y))); return; }
      const curve = new THREE.SplineCurve(g.map(([r, y]) => new THREE.Vector2(r, y)));
      const n = Math.max(6, g.length * 6);
      curve.getPoints(n).forEach((p) => pts.push(new THREE.Vector2(Math.max(0, p.x), p.y)));
    });
    const clean = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 1e-5);
    return new THREE.LatheGeometry(clean, segs || 64);
  }
  function mesh(THREE, geo, mat, x, y, z) {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x || 0, y || 0, z || 0);
    o.castShadow = true;
    o.receiveShadow = true;
    return o;
  }
  function roundedRectShape(THREE, w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function extrudeCentered(THREE, shape, depth, bevel, bevelSegs) {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.9, bevelSegments: bevelSegs || 3, curveSegments: 24 });
    g.translate(0, 0, -depth / 2);
    g.computeVertexNormals();
    return g;
  }
  function roundBox(THREE, w, h, d, r) {
    return extrudeCentered(THREE, roundedRectShape(THREE, w - 2 * r, h - 2 * r, Math.min(w, h) * 0.12), d - 2 * r, r, 3);
  }

  // ---------- shared turned parts ----------
  // Staunton foot: wide base, bead, cove, ending at (r, y) where the stem starts.
  function foot(R) {
    return [
      [[0, 0], [R, 0]],
      [[R, 0], [R + 0.008, 0.03], [R - 0.012, 0.058], [R - 0.05, 0.072]],
      [[R - 0.05, 0.072], [R - 0.045, 0.09], [R - 0.05, 0.108], [R - 0.075, 0.118]],
    ];
  }
  // collar: a crisp double ring at height y around stem radius r
  function collar(r, y, w) {
    w = w || 0.065;
    return [[r, y], [r + w, y + 0.012], [r + w + 0.008, y + 0.03], [r + w - 0.01, y + 0.045], [r + w * 0.55, y + 0.055], [r + w * 0.75, y + 0.07], [r + w * 0.4, y + 0.085], [r, y + 0.095]];
  }

  function geoPawn(THREE) {
    return memo(THREE, "pawn", () => lathe(THREE, foot(0.3).concat([
      [[0.225, 0.118], [0.2, 0.15], [0.15, 0.22], [0.115, 0.3], [0.1, 0.36]],
      [[0.1, 0.36], [0.16, 0.37], [0.175, 0.385], [0.16, 0.4], [0.11, 0.41], [0.08, 0.42]],
      [[0.08, 0.42], [0.11, 0.44], [0.135, 0.48], [0.14, 0.52], [0.128, 0.57], [0.095, 0.61], [0.05, 0.633], [0, 0.64]],
    ])));
  }
  function geoRook(THREE) {
    return memo(THREE, "rook", () => lathe(THREE, foot(0.33).concat([
      [[0.255, 0.118], [0.235, 0.15], [0.215, 0.22], [0.2, 0.34], [0.198, 0.45]],
      [[0.198, 0.45], [0.235, 0.465], [0.245, 0.48], [0.232, 0.495], [0.21, 0.505]],
      [[0.21, 0.505], [0.235, 0.56], [0.25, 0.62], [0.255, 0.66]],
      [[0.255, 0.66], [0.255, 0.7]],
      [[0.255, 0.7], [0.19, 0.7]],
      [[0.19, 0.7], [0.19, 0.66], [0, 0.66]],
    ])));
  }
  function geoMerlon(THREE, rOut, rIn, a0, a1, h) {
    return memo(THREE, `merlon:${rOut}:${rIn}:${a0}:${a1}:${h}`, () => {
      const s = new THREE.Shape();
      s.absarc(0, 0, rOut, a0, a1, false);
      s.absarc(0, 0, rIn, a1, a0, true);
      const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 12 });
      g.rotateX(-Math.PI / 2);
      g.computeVertexNormals();
      return g;
    });
  }
  function addMerlons(THREE, g, mats, y, rOut, rIn, n, h) {
    const gap = 0.32;
    const step = (Math.PI * 2) / n;
    for (let i = 0; i < n; i++) {
      const a0 = i * step + gap * 0.5 * step, a1 = (i + 1) * step - gap * 0.5 * step;
      g.add(mesh(THREE, geoMerlon(THREE, rOut, rIn, +a0.toFixed(4), +a1.toFixed(4), h), mats.body, 0, y, 0));
    }
  }
  function geoBishop(THREE) {
    return memo(THREE, "bishop", () => lathe(THREE, foot(0.32).concat([
      [[0.245, 0.118], [0.21, 0.16], [0.16, 0.26], [0.125, 0.4], [0.11, 0.5]],
      collar(0.11, 0.5, 0.075),
      [[0.11, 0.595], [0.095, 0.605]],
      [[0.095, 0.605], [0.125, 0.64], [0.16, 0.7], [0.172, 0.76], [0.16, 0.82], [0.125, 0.875], [0.08, 0.915], [0.045, 0.94], [0.03, 0.952]],
      [[0.03, 0.952], [0.0, 0.952]],
    ])));
  }
  function geoQueen(THREE) {
    return memo(THREE, "queen", () => lathe(THREE, foot(0.35).concat([
      [[0.275, 0.118], [0.23, 0.16], [0.17, 0.27], [0.125, 0.45], [0.11, 0.6], [0.112, 0.66]],
      collar(0.112, 0.66, 0.085),
      [[0.112, 0.755], [0.105, 0.77]],
      [[0.105, 0.77], [0.125, 0.82], [0.165, 0.9], [0.2, 0.96], [0.215, 0.99], [0.205, 1.0]],
      [[0.205, 1.0], [0.17, 0.995], [0.12, 1.0], [0.08, 1.02], [0.04, 1.03], [0, 1.032]],
    ])));
  }
  function geoKing(THREE) {
    return memo(THREE, "king", () => lathe(THREE, foot(0.36).concat([
      [[0.285, 0.118], [0.24, 0.16], [0.18, 0.28], [0.135, 0.48], [0.12, 0.66], [0.122, 0.72]],
      collar(0.122, 0.72, 0.09),
      [[0.122, 0.815], [0.112, 0.83]],
      [[0.112, 0.83], [0.135, 0.88], [0.18, 0.96], [0.205, 1.02], [0.2, 1.05]],
      [[0.2, 1.05], [0.17, 1.06], [0.13, 1.08], [0.085, 1.11], [0.045, 1.13], [0, 1.135]],
    ])));
  }
  function geoBall(THREE, r) {
    return memo(THREE, "ball:" + r, () => new THREE.SphereGeometry(r, 28, 18));
  }
  function geoCross(THREE) {
    return memo(THREE, "cross", () => {
      const s = new THREE.Shape();
      const a = 0.032, b = 0.085, top = 0.2, arm = 0.125;
      s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, arm - a); s.lineTo(b, arm - a); s.lineTo(b, arm + a);
      s.lineTo(a, arm + a); s.lineTo(a, top); s.lineTo(-a, top); s.lineTo(-a, arm + a); s.lineTo(-b, arm + a);
      s.lineTo(-b, arm - a); s.lineTo(-a, arm - a); s.lineTo(-a, 0);
      return extrudeCentered(THREE, s, 0.035, 0.012, 3);
    });
  }

  // ---------- the horse head (knight, chancellor, archbishop, xiangqi horse) ----------
  // Side silhouette, facing +X; then thickness tapers towards the muzzle and the poll so it reads as carved, not cut.
  function geoHorseHead(THREE) {
    return memo(THREE, "horsehead", () => {
      const s = new THREE.Shape();
      s.moveTo(-0.175, 0);
      s.splineThru([
        new THREE.Vector2(-0.195, 0.1), new THREE.Vector2(-0.185, 0.22), new THREE.Vector2(-0.15, 0.34),
        new THREE.Vector2(-0.09, 0.44), new THREE.Vector2(-0.035, 0.5),
      ]);
      s.splineThru([
        new THREE.Vector2(0.0, 0.505), new THREE.Vector2(0.06, 0.475), new THREE.Vector2(0.13, 0.42),
        new THREE.Vector2(0.2, 0.345), new THREE.Vector2(0.248, 0.285), new THREE.Vector2(0.262, 0.235),
      ]);
      s.splineThru([
        new THREE.Vector2(0.25, 0.195), new THREE.Vector2(0.215, 0.175), new THREE.Vector2(0.175, 0.178),
      ]);
      s.splineThru([
        new THREE.Vector2(0.13, 0.19), new THREE.Vector2(0.075, 0.175), new THREE.Vector2(0.06, 0.14),
        new THREE.Vector2(0.085, 0.07), new THREE.Vector2(0.11, 0.0),
      ]);
      s.lineTo(-0.175, 0);
      const depth = 0.15, bevel = 0.045;
      const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: 0.03, bevelSegments: 6, curveSegments: 40 });
      g.translate(0, 0, -depth / 2);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i);
        let f = 1;
        if (x > 0.08) f *= 1 - Math.min(1, (x - 0.08) / 0.2) * 0.32; // narrower muzzle
        if (y > 0.36) f *= 1 - Math.min(1, (y - 0.36) / 0.16) * 0.3; // narrower poll
        if (y < 0.1) f *= 1 + (0.1 - y) * 0.9; // broader chest
        p.setZ(i, p.getZ(i) * f);
      }
      g.computeVertexNormals();
      return g;
    });
  }
  function geoMane(THREE) {
    return memo(THREE, "mane", () => {
      const s = new THREE.Shape();
      const pts = [];
      const n = 7;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const y = 0.03 + t * 0.44;
        const x = -0.195 + Math.sin(t * Math.PI * 0.55) * 0.02 + t * t * 0.14;
        pts.push([x, y]);
      }
      s.moveTo(pts[0][0] + 0.06, pts[0][1]);
      pts.forEach(([x, y], i) => {
        s.lineTo(x - 0.03, y - 0.02);
        if (i < n) s.lineTo(x - 0.012, y + 0.03);
      });
      s.lineTo(pts[n][0] + 0.06, pts[n][1] - 0.04);
      s.lineTo(pts[0][0] + 0.06, pts[0][1]);
      return extrudeCentered(THREE, s, 0.05, 0.014, 2);
    });
  }
  function horseHead(THREE, mats, opts) {
    opts = opts || {};
    const h = new THREE.Group();
    h.add(mesh(THREE, geoHorseHead(THREE), mats.body));
    h.add(mesh(THREE, geoMane(THREE), mats.body));
    const ear = memo(THREE, "ear", () => { const g = new THREE.ConeGeometry(0.03, 0.1, 10); g.scale(1, 1, 0.6); return g; });
    [-1, 1].forEach((sd) => {
      const e = mesh(THREE, ear, mats.body, -0.045, 0.52, sd * 0.04);
      e.rotation.z = 0.35; e.rotation.x = sd * 0.15;
      h.add(e);
      const eye = mesh(THREE, geoBall(THREE, 0.022), mats.eye, 0.085, 0.385, sd * 0.088);
      eye.scale.set(1.2, 0.8, 0.5);
      h.add(eye);
      const nos = mesh(THREE, geoBall(THREE, 0.014), mats.groove, 0.245, 0.235, sd * 0.042);
      h.add(nos);
    });
    // mouth line
    const mouth = mesh(THREE, memo(THREE, "mouth", () => new THREE.BoxGeometry(0.07, 0.008, 0.1)), mats.groove, 0.225, 0.195, 0);
    mouth.rotation.z = -0.25;
    h.add(mouth);
    if (opts.bridle) {
      const band = memo(THREE, "bridle", () => new THREE.TorusGeometry(0.07, 0.011, 8, 28));
      const b1 = mesh(THREE, band, mats.brass, 0.19, 0.265, 0);
      b1.rotation.y = Math.PI / 2; b1.rotation.x = 0.0; b1.rotation.z = 0; b1.scale.set(1, 1.2, 1);
      b1.rotation.set(0, Math.PI / 2, -0.75);
      h.add(b1);
      const b2 = mesh(THREE, memo(THREE, "bridle2", () => new THREE.TorusGeometry(0.1, 0.011, 8, 28)), mats.brass, 0.02, 0.4, 0);
      b2.rotation.set(0, Math.PI / 2, -0.15);
      b2.scale.set(1, 1, 1.0);
      h.add(b2);
      const tassel = mesh(THREE, memo(THREE, "tassel", () => new THREE.ConeGeometry(0.035, 0.09, 12)), mats.lacquer, 0.06, 0.17, 0);
      tassel.rotation.z = Math.PI;
      h.add(tassel);
      h.add(mesh(THREE, geoBall(THREE, 0.022), mats.brass, 0.06, 0.225, 0));
    }
    h.rotation.y = -Math.PI / 2; // face +Z
    return h;
  }
  function geoKnightBase(THREE) {
    return memo(THREE, "knightbase", () => lathe(THREE, foot(0.33).concat([
      [[0.255, 0.118], [0.23, 0.15], [0.2, 0.2], [0.19, 0.24]],
      collar(0.19, 0.24, 0.05),
      [[0.19, 0.335], [0.16, 0.345], [0, 0.345]],
    ])));
  }
  function geoMitre(THREE) {
    return memo(THREE, "mitre", () => lathe(THREE, [[[0, 0], [0.09, 0]], [[0.09, 0], [0.11, 0.05], [0.112, 0.1], [0.09, 0.16], [0.05, 0.2], [0.02, 0.215], [0, 0.218]]], 40));
  }
  function mitreSlit(THREE, mats, y, r) {
    const sl = mesh(THREE, memo(THREE, "slit:" + r, () => new THREE.BoxGeometry(r * 2.2, 0.018, r * 1.1)), mats.groove, 0, y, r * 0.55);
    sl.rotation.z = 0.62;
    return sl;
  }

  // ---------- xiangqi shared parts ----------
  function geoXqDisc(THREE) {
    return memo(THREE, "xqdisc", () => lathe(THREE, [
      [[0, 0], [0.34, 0]],
      [[0.34, 0], [0.355, 0.012], [0.36, 0.03], [0.36, 0.075], [0.355, 0.093], [0.34, 0.105]],
      [[0.34, 0.105], [0.3, 0.11], [0.27, 0.116]],
      [[0.27, 0.116], [0.215, 0.13], [0.19, 0.16], [0.16, 0.175]],
      [[0.16, 0.175], [0, 0.175]],
    ]));
  }
  function glyphTexture(THREE, text, color, key) {
    return memo(THREE, "glyph:" + key + ":" + text + ":" + color, () => {
      const c = document.createElement("canvas");
      c.width = 256; c.height = text.length > 1 ? 512 : 256;
      const x = c.getContext("2d");
      x.fillStyle = color;
      x.textAlign = "center";
      x.textBaseline = "middle";
      const font = '"Hiragino Mincho ProN", "Yu Mincho", "YuMincho", "Noto Serif CJK JP", "Noto Serif JP", "Source Han Serif", "Songti SC", "STSong", "Noto Sans CJK JP", "WenQuanYi Zen Hei", serif';
      x.font = `700 ${text.length > 1 ? 200 : 210}px ${font}`;
      if (text.length > 1) {
        x.fillText(text[0], 128, 132);
        x.fillText(text[1], 128, 382);
      } else {
        x.fillText(text, 128, 136);
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    });
  }
  function xqDisc(THREE, mats, glyph, side) {
    const g = new THREE.Group();
    g.add(mesh(THREE, geoXqDisc(THREE), mats.body));
    const ring = mesh(THREE, memo(THREE, "xqring", () => new THREE.TorusGeometry(0.361, 0.009, 8, 72)), mats.brass, 0, 0.052, 0);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    if (glyph) {
      // the piece's character, inlaid on the front of the disc rim
      const col = side === "b" ? "#cfa24a" : "#7a1f17";
      const mat = memo(THREE, "xqglyphmat:" + glyph + side, () => new THREE.MeshStandardMaterial({ map: glyphTexture(THREE, glyph, col, "xq"), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
      const geo = memo(THREE, "xqglyphgeo", () => new THREE.CylinderGeometry(0.3612, 0.3612, 0.075, 24, 1, true, -0.22, 0.44));
      const d = new THREE.Mesh(geo, mat);
      d.position.y = 0.053;
      g.add(d);
    }
    return g;
  }
  function geoRobe(THREE, top, r) {
    return memo(THREE, `robe:${top}:${r}`, () => lathe(THREE, [
      [[0, 0.17], [0.2 * r, 0.17]],
      [[0.2 * r, 0.17], [0.19 * r, 0.24], [0.155 * r, 0.36], [0.12 * r, top - 0.12], [0.105 * r, top - 0.05], [0.115 * r, top]],
      [[0.115 * r, top], [0, top]],
    ]));
  }
  function wheel(THREE, mats, r) {
    const w = new THREE.Group();
    const rim = mesh(THREE, memo(THREE, "rim:" + r, () => new THREE.TorusGeometry(r, r * 0.12, 10, 40)), mats.body);
    w.add(rim);
    const hub = mesh(THREE, memo(THREE, "hub:" + r, () => new THREE.CylinderGeometry(r * 0.22, r * 0.22, r * 0.5, 16)), mats.brass);
    hub.rotation.x = Math.PI / 2;
    w.add(hub);
    const spokeGeo = memo(THREE, "spoke:" + r, () => new THREE.CylinderGeometry(r * 0.05, r * 0.05, r * 1.9, 6));
    for (let i = 0; i < 4; i++) {
      const sp = mesh(THREE, spokeGeo, mats.body);
      sp.rotation.z = (i * Math.PI) / 4;
      w.add(sp);
    }
    w.rotation.y = Math.PI / 2; // axle along X
    return w;
  }
  function tube(THREE, key, pts, r0, r1) {
    return memo(THREE, "tube:" + key, () => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
      const g = new THREE.TubeGeometry(curve, 40, 1, 12, false);
      // taper radius from r0 to r1 along the tube
      const p = g.attributes.position;
      const segs = 40, radial = 12;
      const frames = curve.computeFrenetFrames(segs, false);
      for (let i = 0; i <= segs; i++) {
        const c = curve.getPointAt(i / segs);
        const rr = r0 + (r1 - r0) * (i / segs);
        for (let j = 0; j <= radial; j++) {
          const k = i * (radial + 1) + j;
          const v = new THREE.Vector3(p.getX(k) - c.x, p.getY(k) - c.y, p.getZ(k) - c.z);
          v.multiplyScalar(rr);
          p.setXYZ(k, c.x + v.x, c.y + v.y, c.z + v.z);
        }
      }
      void frames;
      g.computeVertexNormals();
      return g;
    });
  }

  // ---------- builders ----------
  const BUILDERS = {
    pawn(T, g, m) {
      g.add(mesh(T, geoPawn(T), m.body));
    },
    rook(T, g, m) {
      g.add(mesh(T, geoRook(T), m.body));
      addMerlons(T, g, m, 0.692, 0.255, 0.19, 5, 0.085);
    },
    bishop(T, g, m) {
      g.add(mesh(T, geoBishop(T), m.body));
      g.add(mitreSlit(T, m, 0.79, 0.17));
      g.add(mesh(T, geoBall(T, 0.045), m.body, 0, 0.985, 0));
    },
    knight(T, g, m) {
      g.add(mesh(T, geoKnightBase(T), m.body));
      const h = horseHead(T, m);
      h.position.y = 0.33;
      h.scale.setScalar(1.1);
      g.add(h);
    },
    queen(T, g, m) {
      g.add(mesh(T, geoQueen(T), m.body));
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        g.add(mesh(T, geoBall(T, 0.027), m.brass, Math.cos(a) * 0.2, 1.012, Math.sin(a) * 0.2));
      }
      g.add(mesh(T, geoBall(T, 0.055), m.body, 0, 1.075, 0));
      g.add(mesh(T, geoBall(T, 0.022), m.brass, 0, 1.135, 0));
    },
    king(T, g, m) {
      g.add(mesh(T, geoKing(T), m.body));
      const ring = mesh(T, memo(T, "kingband", () => new T.TorusGeometry(0.2, 0.012, 8, 64)), m.brass, 0, 1.045, 0);
      ring.rotation.x = Math.PI / 2;
      g.add(ring);
      g.add(mesh(T, geoCross(T), m.brass, 0, 1.125, 0));
    },
    chancellor(T, g, m) {
      g.add(mesh(T, geoRook(T), m.body));
      addMerlons(T, g, m, 0.692, 0.255, 0.19, 5, 0.075);
      const h = horseHead(T, m);
      h.position.y = 0.6;
      h.scale.setScalar(0.92);
      g.add(h);
    },
    archbishop(T, g, m) {
      g.add(mesh(T, memo(T, "archbase", () => lathe(T, foot(0.32).concat([
        [[0.245, 0.118], [0.21, 0.16], [0.16, 0.26], [0.13, 0.36], [0.125, 0.4]],
        collar(0.125, 0.4, 0.06),
        [[0.125, 0.495], [0.1, 0.5], [0, 0.5]],
      ]))), m.body));
      const h = horseHead(T, m);
      h.position.y = 0.47;
      h.scale.setScalar(0.95);
      g.add(h);
      const mi = new T.Group();
      mi.add(mesh(T, geoMitre(T), m.body));
      mi.add(mitreSlit(T, m, 0.11, 0.1));
      mi.add(mesh(T, geoBall(T, 0.03), m.brass, 0, 0.23, 0));
      mi.position.set(0, 0.92, 0.01);
      mi.rotation.x = -0.12;
      g.add(mi);
    },

    "xq-general"(T, g, m, side) {
      g.add(xqDisc(T, m, "帥", side));
      g.add(mesh(T, geoRobe(T, 0.78, 1.1), m.body));
      g.add(mesh(T, memo(T, "xqcollar", () => lathe(T, [collar(0.12, 0.74, 0.07)])), m.body));
      // two-tier pagoda roof with upturned eaves and a brass spire
      g.add(mesh(T, memo(T, "pagoda", () => lathe(T, [
        [[0, 0.83], [0.1, 0.83]],
        [[0.1, 0.83], [0.2, 0.86], [0.255, 0.885], [0.262, 0.905]],
        [[0.262, 0.905], [0.22, 0.9], [0.17, 0.915], [0.12, 0.95], [0.1, 0.97]],
        [[0.1, 0.97], [0.15, 0.985], [0.185, 1.0], [0.19, 1.015]],
        [[0.19, 1.015], [0.15, 1.01], [0.1, 1.03], [0.06, 1.07], [0.035, 1.1]],
        [[0.035, 1.1], [0, 1.1]],
      ])), m.body));
      g.add(mesh(T, memo(T, "spire", () => new T.ConeGeometry(0.025, 0.13, 16)), m.brass, 0, 1.16, 0));
      g.add(mesh(T, geoBall(T, 0.032), m.brass, 0, 1.11, 0));
      const band = mesh(T, memo(T, "pagodaband", () => new T.TorusGeometry(0.262, 0.01, 8, 64)), m.brass, 0, 0.903, 0);
      band.rotation.x = Math.PI / 2;
      g.add(band);
    },
    "xq-advisor"(T, g, m, side) {
      g.add(xqDisc(T, m, "仕", side));
      g.add(mesh(T, geoRobe(T, 0.64, 0.95), m.body));
      g.add(mesh(T, memo(T, "xqcollar2", () => lathe(T, [collar(0.1, 0.6, 0.06)])), m.body));
      g.add(mesh(T, geoBall(T, 0.1), m.body, 0, 0.77, 0));
      // official's winged hat
      g.add(mesh(T, memo(T, "hat", () => lathe(T, [
        [[0, 0.8], [0.108, 0.8]],
        [[0.108, 0.8], [0.112, 0.84], [0.1, 0.9], [0.07, 0.93], [0, 0.94]],
      ], 40)), m.body));
      g.add(mesh(T, memo(T, "hatband", () => new T.CylinderGeometry(0.112, 0.112, 0.03, 40)), m.brass, 0, 0.815, 0));
      const wingGeo = memo(T, "hatwing", () => roundBox(T, 0.2, 0.045, 0.016, 0.006));
      [-1, 1].forEach((sd) => {
        const w = mesh(T, wingGeo, m.body, sd * 0.19, 0.875, -0.06);
        w.rotation.z = sd * 0.08;
        g.add(w);
      });
    },
    "xq-elephant"(T, g, m, side) {
      g.add(xqDisc(T, m, "相", side));
      const body = mesh(T, geoBall(T, 0.2), m.body, 0, 0.47, -0.03);
      body.scale.set(0.82, 0.78, 1.08);
      g.add(body);
      const legGeo = memo(T, "eleg", () => new T.CylinderGeometry(0.058, 0.066, 0.26, 16));
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => g.add(mesh(T, legGeo, m.body, sx * 0.09, 0.3, sz * 0.12 - 0.03)));
      const head = mesh(T, geoBall(T, 0.12), m.body, 0, 0.6, 0.17);
      head.scale.set(0.95, 1, 0.9);
      g.add(head);
      const earGeo = memo(T, "eear", () => { const e = new T.SphereGeometry(0.12, 20, 14); e.scale(0.18, 1, 0.85); return e; });
      [-1, 1].forEach((sd) => {
        const e = mesh(T, earGeo, m.body, sd * 0.12, 0.6, 0.12);
        e.rotation.y = sd * -0.5;
        g.add(e);
      });
      g.add(mesh(T, tube(T, "trunk", [[0, 0.58, 0.26], [0, 0.48, 0.3], [0, 0.36, 0.3], [0, 0.28, 0.33], [0, 0.26, 0.37]], 0.048, 0.022), m.body));
      [-1, 1].forEach((sd) => g.add(mesh(T, tube(T, "tusk" + sd, [[sd * 0.05, 0.52, 0.25], [sd * 0.06, 0.45, 0.3], [sd * 0.055, 0.43, 0.36]], 0.018, 0.006), m.brass)));
      [-1, 1].forEach((sd) => g.add(mesh(T, geoBall(T, 0.016), m.eye, sd * 0.075, 0.64, 0.25)));
      // saddle cloth
      const cloth = mesh(T, memo(T, "saddle", () => { const c = new T.CylinderGeometry(0.205, 0.205, 0.2, 32, 1, true, -1.1, 2.2); return c; }), m.brass, 0, 0.5, -0.05);
      cloth.rotation.set(Math.PI / 2, 0, Math.PI / 2);
      cloth.scale.set(0.86, 1, 0.84);
      g.add(cloth);
      g.add(mesh(T, tube(T, "etail", [[0, 0.5, -0.24], [0, 0.42, -0.27], [0, 0.34, -0.26]], 0.014, 0.008), m.body));
    },
    "xq-horse"(T, g, m, side) {
      g.add(xqDisc(T, m, "傌", side));
      g.add(mesh(T, memo(T, "xqneck", () => lathe(T, [[[0, 0.17], [0.17, 0.17]], [[0.17, 0.17], [0.16, 0.22], [0.15, 0.26], [0.155, 0.29]], [[0.155, 0.29], [0, 0.29]]])), m.body));
      const h = horseHead(T, m, { bridle: true });
      h.position.y = 0.27;
      h.scale.setScalar(1.08);
      g.add(h);
    },
    "xq-chariot"(T, g, m, side) {
      g.add(xqDisc(T, m, "俥", side));
      const box = mesh(T, memo(T, "cbody", () => roundBox(T, 0.3, 0.16, 0.34, 0.02)), m.body, 0, 0.36, 0);
      box.rotation.y = Math.PI / 2;
      g.add(box);
      const box2 = mesh(T, memo(T, "cbody2", () => roundBox(T, 0.26, 0.04, 0.3, 0.01)), m.brass, 0, 0.45, 0);
      box2.rotation.y = Math.PI / 2;
      g.add(box2);
      [-1, 1].forEach((sd) => {
        const w = wheel(T, m, 0.15);
        w.position.set(sd * 0.2, 0.33, -0.02);
        g.add(w);
      });
      // canopy on four posts
      const postGeo = memo(T, "post", () => new T.CylinderGeometry(0.012, 0.012, 0.2, 8));
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => g.add(mesh(T, postGeo, m.body, sx * 0.11, 0.55, sz * 0.13)));
      const roof = mesh(T, memo(T, "canopy", () => {
        const c = new T.CylinderGeometry(0.17, 0.17, 0.38, 32, 1, false, -Math.PI / 2, Math.PI);
        c.scale(1, 1, 0.6);
        c.rotateX(-Math.PI / 2);
        return c;
      }), m.body, 0, 0.645, 0);
      g.add(roof);
      g.add(mesh(T, geoBall(T, 0.03), m.brass, 0, 0.75, 0));
      // shafts forward
      const shaftGeo = memo(T, "shaft", () => new T.CylinderGeometry(0.014, 0.012, 0.26, 8));
      [-1, 1].forEach((sd) => {
        const s = mesh(T, shaftGeo, m.body, sd * 0.07, 0.3, 0.27);
        s.rotation.x = Math.PI / 2 + 0.25;
        g.add(s);
      });
    },
    "xq-cannon"(T, g, m, side) {
      g.add(xqDisc(T, m, "炮", side));
      const carr = mesh(T, memo(T, "carriage", () => {
        const s = new T.Shape();
        s.moveTo(-0.2, 0); s.lineTo(0.17, 0); s.lineTo(0.13, 0.1); s.lineTo(0.04, 0.12); s.lineTo(-0.12, 0.2); s.lineTo(-0.2, 0.15); s.lineTo(-0.2, 0);
        return extrudeCentered(T, s, 0.2, 0.015, 2);
      }), m.body, 0, 0.2, 0);
      carr.rotation.y = -Math.PI / 2;
      g.add(carr);
      [-1, 1].forEach((sd) => {
        const w = wheel(T, m, 0.13);
        w.position.set(sd * 0.15, 0.31, 0.04);
        g.add(w);
      });
      const barrel = mesh(T, memo(T, "barrel", () => lathe(T, [
        [[0, -0.27], [0.04, -0.27]],
        [[0.04, -0.27], [0.075, -0.25], [0.09, -0.2], [0.088, -0.12], [0.075, 0.05], [0.062, 0.2], [0.06, 0.24]],
        [[0.06, 0.24], [0.078, 0.25], [0.078, 0.28], [0.06, 0.29]],
        [[0.06, 0.29], [0.035, 0.29], [0.035, 0.24]],
        [[0.035, 0.24], [0, 0.24]],
      ], 40)), m.body);
      const rings = new T.Group();
      rings.add(barrel);
      const ringGeo = memo(T, "bring", () => new T.TorusGeometry(0.083, 0.012, 8, 40));
      [-0.18, -0.02].forEach((y, i) => {
        const r = mesh(T, ringGeo, m.brass, 0, y, 0);
        r.rotation.x = Math.PI / 2;
        r.scale.setScalar(i ? 0.95 : 1.06);
        rings.add(r);
      });
      rings.add(mesh(T, geoBall(T, 0.04), m.body, 0, -0.29, 0));
      rings.rotation.x = Math.PI / 2 - 0.22;
      rings.position.set(0, 0.42, 0.02);
      g.add(rings);
    },
    "xq-soldier"(T, g, m, side) {
      g.add(xqDisc(T, m, "兵", side));
      g.add(mesh(T, geoRobe(T, 0.56, 0.9), m.body));
      g.add(mesh(T, memo(T, "xqcollar3", () => lathe(T, [collar(0.09, 0.53, 0.05)])), m.body));
      g.add(mesh(T, geoBall(T, 0.085), m.body, 0, 0.68, 0));
      g.add(mesh(T, memo(T, "helmet", () => lathe(T, [[[0, 0.69], [0.1, 0.69]], [[0.1, 0.69], [0.098, 0.73], [0.08, 0.77], [0.04, 0.795], [0, 0.8]]], 40)), m.brass));
      g.add(mesh(T, memo(T, "hspike", () => new T.ConeGeometry(0.018, 0.08, 12)), m.brass, 0, 0.83, 0));
      // round shield on the front
      const shield = mesh(T, memo(T, "shield", () => lathe(T, [[[0, 0.03], [0.04, 0.028], [0.09, 0.018], [0.13, 0.0]], [[0.13, 0], [0.135, -0.012], [0, -0.012]]], 40)), m.body, 0.03, 0.42, 0.14);
      shield.rotation.x = Math.PI / 2 - 0.12;
      g.add(shield);
      g.add(mesh(T, geoBall(T, 0.03), m.brass, 0.03, 0.425, 0.175));
      // spear
      g.add(mesh(T, memo(T, "spear", () => new T.CylinderGeometry(0.011, 0.011, 0.86, 8)), m.body, -0.17, 0.58, 0.05));
      const tip = mesh(T, memo(T, "spearTip", () => { const c = new T.ConeGeometry(0.03, 0.12, 4); c.scale(1, 1, 0.35); return c; }), m.brass, -0.17, 1.07, 0.05);
      g.add(tip);
      const hand = mesh(T, geoBall(T, 0.032), m.body, -0.15, 0.55, 0.05);
      g.add(hand);
    },
  };

  // ---------- shogi ----------
  function shogiTile(THREE, kind, side) {
    const [w, h] = SHOGI_SIZE[kind] || [0.6, 0.69];
    const k = KIND_BY_ID.get(kind);
    const mats = sideMats(THREE, side);
    const t0 = 0.17, t1 = 0.1; // thickness at the base and at the tip
    const geo = memo(THREE, `shogi:${w}:${h}`, () => {
      const s = new THREE.Shape();
      s.moveTo(-w / 2, 0);
      s.lineTo(w / 2, 0);
      s.lineTo(w * 0.41, h * 0.74);
      s.lineTo(0, h);
      s.lineTo(-w * 0.41, h * 0.74);
      s.lineTo(-w / 2, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.018, bevelSegments: 3, curveSegments: 4 });
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i), z = p.getZ(i);
        const th = t0 + (t1 - t0) * Math.max(0, Math.min(1, y / h));
        // z in [-bevel, 1 + bevel] -> back face at 0, front face sloping
        const zz = z < 0.5 ? z : th + (z - 1);
        p.setZ(i, zz);
      }
      g.translate(0, 0, -t0 / 2);
      g.computeVertexNormals();
      return g;
    });
    const g = new THREE.Group();
    const tile = mesh(THREE, geo, mats.body);
    g.add(tile);
    // face decal following the sloped front face
    const col = k && k.promoted ? "#a8261d" : side === "b" ? "#d2a752" : "#1d1713";
    const glyph = (k && k.glyph) || "歩兵";
    const tex = glyphTexture(THREE, glyph, col, "sh");
    const dmat = memo(THREE, `shmat:${glyph}:${col}`, () => new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.45, metalness: col === "#d2a752" ? 0.6 : 0, polygonOffset: true, polygonOffsetFactor: -2 }));
    const two = glyph.length > 1;
    const dw = w * 0.62, dh = two ? dw * 2 : dw;
    const fit = Math.min(1, (h * 0.78) / dh);
    const dgeo = memo(THREE, `shdecal:${w}:${h}:${two}`, () => new THREE.PlaneGeometry(dw * fit, dh * fit));
    const decal = new THREE.Mesh(dgeo, dmat);
    const slope = Math.atan((t0 - t1) / h);
    const cy = h * 0.42;
    const thAt = t0 + (t1 - t0) * (cy / h);
    decal.position.set(0, cy, thAt - t0 / 2 + 0.0205);
    decal.rotation.x = -slope;
    g.add(decal);
    // stand it up, leaning back a little, as the renders show them
    g.rotation.x = -0.2;
    g.position.z = -0.02;
    const outer = new THREE.Group();
    outer.add(g);
    return outer;
  }

  // ---------- public ----------
  function build(THREE, kind, side) {
    side = side === "b" ? "b" : "w";
    const g = new THREE.Group();
    g.name = "piece:" + kind;
    if (String(kind).startsWith("sh-")) {
      g.add(shogiTile(THREE, kind, side));
    } else {
      const fn = BUILDERS[kind] || BUILDERS.pawn;
      fn(THREE, g, sideMats(THREE, side), side);
    }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.userData.kind = kind;
    return g;
  }

  // Map a board letter plus the piece's name to a model. Names win over letters.
  function kindFor(code, name, family) {
    const n = String(name || "").toLowerCase();
    const k = String(code || "").toUpperCase();
    const fam = String(family || "").toLowerCase();
    if (fam.includes("xiangqi") || fam.includes("janggi")) {
      if (/general|king/.test(n) || k === "K") return "xq-general";
      if (/advisor|guard|mandarin/.test(n) || k === "A") return "xq-advisor";
      if (/elephant|minister/.test(n) || k === "B" || k === "E") return "xq-elephant";
      if (/horse|knight/.test(n) || k === "N" || k === "H") return "xq-horse";
      if (/chariot|rook/.test(n) || k === "R") return "xq-chariot";
      if (/cannon/.test(n) || k === "C") return "xq-cannon";
      if (/soldier|pawn/.test(n) || k === "P") return "xq-soldier";
    }
    if (fam.includes("shogi")) {
      if (/dragon/.test(n)) return "sh-dragon";
      if (/horse/.test(n) && /promoted|dragon/.test(n)) return "sh-horse";
      if (/tokin/.test(n)) return "sh-tokin";
      if (/king|jewel/.test(n) || k === "K") return "sh-king";
      if (/rook/.test(n) || k === "R") return "sh-rook";
      if (/bishop/.test(n) || k === "B") return "sh-bishop";
      if (/gold/.test(n) || k === "G") return "sh-gold";
      if (/silver/.test(n) || k === "S") return "sh-silver";
      if (/knight/.test(n) || k === "N") return "sh-knight";
      if (/lance/.test(n) || k === "L") return "sh-lance";
      return "sh-pawn";
    }
    if (/chancellor|marshal/.test(n)) return "chancellor";
    if (/archbishop|cardinal|princess/.test(n)) return "archbishop";
    if (/cannon/.test(n)) return "xq-cannon";
    if (/elephant/.test(n)) return "xq-elephant";
    const byCode = { K: "king", Q: "queen", R: "rook", B: "bishop", N: "knight", P: "pawn", C: "chancellor", A: "archbishop" };
    return byCode[k] || "pawn";
  }

  // A soft photographic studio for reflections: a dim room with three light panels (key, fill, rim),
  // prefiltered once with PMREM. Built here so no addon file is needed.
  const studioCache = new WeakMap();
  function studio(THREE, renderer) {
    if (studioCache.has(renderer)) return studioCache.get(renderer);
    const scene = new THREE.Scene();
    const room = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({ color: 0x3a3a36, side: THREE.BackSide }));
    room.position.y = 2;
    scene.add(room);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ color: 0x163222 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.9;
    scene.add(floor);
    function panel(w, h, x, y, z, intensity, color) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color || 0xffffff).multiplyScalar(intensity), side: THREE.DoubleSide }));
      p.position.set(x, y, z);
      p.lookAt(0, 0.5, 0);
      scene.add(p);
    }
    panel(3.2, 2.2, -2.6, 3.4, 2.6, 7, 0xfff2df);   // key softbox, warm
    panel(2.6, 3.0, 4.2, 1.6, 1.2, 2.2, 0xe8f0ff);  // fill
    panel(4.0, 1.0, 0.5, 2.6, -4.2, 4.5);           // rim strip behind
    panel(6.0, 0.6, 0, 4.9, 0, 2.0);                // ceiling strip
    const pm = new THREE.PMREMGenerator(renderer);
    const rt = pm.fromScene(scene, 0.035);
    pm.dispose();
    scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    const out = { env: rt.texture };
    studioCache.set(renderer, out);
    return out;
  }

  // Soft round contact shadow (ambient occlusion under the foot).
  let contactTex = null;
  function contactShadow(THREE, radius) {
    if (!contactTex) {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const x = c.getContext("2d");
      const gr = x.createRadialGradient(64, 64, 8, 64, 64, 64);
      gr.addColorStop(0, "rgba(0,0,0,0.75)");
      gr.addColorStop(0.45, "rgba(0,0,0,0.42)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = gr;
      x.fillRect(0, 0, 128, 128);
      contactTex = new THREE.CanvasTexture(c);
    }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.002;
    m.renderOrder = -1;
    return m;
  }

  global.CVPieces3D = { KINDS, build, kindFor, studio, contactShadow, loadThree, materials };
})(window);
