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
    { id: "king", name: "King", family: "Chess", art: "art/pieces/king.webp" },
    { id: "queen", name: "Queen", family: "Chess", art: "art/pieces/queen.webp" },
    { id: "rook", name: "Rook", family: "Chess", art: "art/pieces/rook.webp" },
    { id: "bishop", name: "Bishop", family: "Chess", art: "art/pieces/bishop.webp" },
    { id: "knight", name: "Knight", family: "Chess", art: "art/pieces/knight.webp" },
    { id: "pawn", name: "Pawn", family: "Chess", art: "art/pieces/pawn.webp" },
    { id: "chancellor", name: "Chancellor", note: "rook + knight", family: "Chess", art: "art/pieces/chancellor.webp" },
    { id: "archbishop", name: "Archbishop", note: "bishop + knight", family: "Chess", art: "art/pieces/archbishop.webp" },
    { id: "xq-general", name: "General", family: "Xiangqi", glyph: "帥", art: "art/pieces/xiangqi-general.webp" },
    { id: "xq-advisor", name: "Advisor", family: "Xiangqi", glyph: "仕", art: "art/pieces/xiangqi-advisor.webp" },
    { id: "xq-elephant", name: "Elephant", family: "Xiangqi", glyph: "相", art: "art/pieces/elephant.webp" },
    { id: "xq-horse", name: "Horse", family: "Xiangqi", glyph: "傌", art: "art/pieces/horse.webp" },
    { id: "xq-chariot", name: "Chariot", family: "Xiangqi", glyph: "俥", art: "art/pieces/chariot.webp" },
    { id: "xq-cannon", name: "Cannon", family: "Xiangqi", glyph: "炮", art: "art/pieces/cannon.webp" },
    { id: "xq-soldier", name: "Soldier", family: "Xiangqi", glyph: "兵", art: "art/pieces/xiangqi-soldier.webp" },
    { id: "sh-king", name: "King", family: "Shogi", glyph: "玉将", art: "art/pieces/shogi-king-2.webp" },
    { id: "sh-rook", name: "Rook", family: "Shogi", glyph: "飛車", art: "art/pieces/shogi-rook.webp" },
    { id: "sh-bishop", name: "Bishop", family: "Shogi", glyph: "角行", art: "art/pieces/shogi-bishop.webp" },
    { id: "sh-gold", name: "Gold General", family: "Shogi", glyph: "金将", art: "art/pieces/gold-general.webp" },
    { id: "sh-silver", name: "Silver General", family: "Shogi", glyph: "銀将", art: "art/pieces/silver-general.webp" },
    { id: "sh-knight", name: "Knight", family: "Shogi", glyph: "桂馬", art: "art/pieces/shogi-knight.webp" },
    { id: "sh-lance", name: "Lance", family: "Shogi", glyph: "香車", art: "art/pieces/lance.webp" },
    { id: "sh-pawn", name: "Pawn", family: "Shogi", glyph: "歩兵", art: "art/pieces/shogi-pawn.webp" },
    { id: "sh-dragon", name: "Dragon", note: "promoted rook", family: "Shogi", glyph: "龍王", promoted: true, art: "art/pieces/shogi-dragon.webp" },
    { id: "sh-horse", name: "Horse", note: "promoted bishop", family: "Shogi", glyph: "龍馬", promoted: true, art: "art/pieces/shogi-horse.webp" },
    { id: "sh-tokin", name: "Tokin", note: "promoted pawn", family: "Shogi", glyph: "と", promoted: true, art: "art/pieces/shogi-tokin.webp" },
    { id: "sh-drunk", name: "Drunk Elephant", family: "Shogi", glyph: "酔象", art: "art/pieces/shogi-drunk-elephant.webp" },
    { id: "amazon", name: "Amazon", note: "queen + knight", family: "Chess", art: "art/pieces/amazon.webp" },
    { id: "centaur", name: "Centaur", family: "Chess", art: "art/pieces/centaur.webp" },
    { id: "marquis", name: "Marquis", family: "Chess", art: "art/pieces/marquis.webp" },
    { id: "lancer", name: "Lancer", family: "Chess", art: "art/pieces/lancer.webp" },
    { id: "horse-archer", name: "Horse Archer", family: "Chess", art: "art/pieces/horse-archer.webp" },
  ];
  const KIND_BY_ID = new Map(KINDS.map((k) => [k.id, k]));

  // Shogi tile sizes (width, height), largest for the king as in real sets.
  const SHOGI_SIZE = {
    "sh-king": [0.66, 0.76], "sh-rook": [0.63, 0.72], "sh-bishop": [0.63, 0.72], "sh-dragon": [0.63, 0.72], "sh-horse": [0.63, 0.72],
    "sh-gold": [0.6, 0.69], "sh-silver": [0.6, 0.69], "sh-drunk": [0.6, 0.69], "sh-knight": [0.57, 0.66], "sh-lance": [0.55, 0.65], "sh-pawn": [0.53, 0.62], "sh-tokin": [0.53, 0.62],
  };

  // What the other face of each shogi piece says.
  const SHOGI_BACK = { "sh-drunk": "太子", "sh-rook": "龍王", "sh-bishop": "龍馬", "sh-silver": "成銀", "sh-knight": "成桂", "sh-lance": "成香", "sh-pawn": "と",
    "sh-dragon": "飛車", "sh-horse": "角行", "sh-tokin": "歩兵" };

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
      ivory: new THREE.MeshPhysicalMaterial({ color: 0xe8d3ab, roughness: 0.46, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new THREE.Color(0xfff0d0), sheenRoughness: 0.6, bumpMap: grain, bumpScale: 0.12 }),
      ebony: new THREE.MeshPhysicalMaterial({ color: 0x2b211b, roughness: 0.32, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.18, bumpMap: grain, bumpScale: 0.1 }),
      ivoryGroove: new THREE.MeshStandardMaterial({ color: 0x8c7650, roughness: 0.8 }),
      ebonyGroove: new THREE.MeshStandardMaterial({ color: 0x0c0907, roughness: 0.8 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xe0b458, roughness: 0.3, metalness: 0.85, envMapIntensity: 1.6 }),
      lacquer: new THREE.MeshPhysicalMaterial({ color: 0x9a2418, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }),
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
    return memo(THREE, "bishop", () => carveSlit(lathe(THREE, foot(0.32).concat([
      [[0.245, 0.118], [0.21, 0.16], [0.16, 0.26], [0.125, 0.4], [0.11, 0.5]],
      collar(0.11, 0.5, 0.075),
      [[0.11, 0.595], [0.095, 0.605]],
      [[0.095, 0.605], [0.125, 0.64], [0.16, 0.7], [0.172, 0.76], [0.16, 0.82], [0.125, 0.875], [0.08, 0.915], [0.045, 0.94], [0.03, 0.952]],
      [[0.03, 0.952], [0.0, 0.952]],
    ]), 96), 0.8, 0.62, 0.022, 0.05, 0.64, 0.93));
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
  // "Inflate" a side silhouette into a rounded, carved-looking solid: a grid inside the outline, with
  // thickness halfT(x, y) that rounds off to zero at the outline (radius R). Edges below y = 0 stay open
  // (they are buried in the collar). Returns an indexed BufferGeometry facing +X.
  function inflate(THREE, poly, halfT, R, step) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    poly.forEach(([x, y]) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
    const n = poly.length;
    function inside(x, y) {
      let c = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    }
    function nearest(x, y) {
      let best = Infinity, bx = x, by = y;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [x1, y1] = poly[j], [x2, y2] = poly[i];
        if (y1 < minY + 1e-6 && y2 < minY + 1e-6) continue; // open bottom
        const dx = x2 - x1, dy = y2 - y1;
        const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
        const px = x1 + t * dx, py = y1 + t * dy;
        const d = Math.hypot(x - px, y - py);
        if (d < best) { best = d; bx = px; by = py; }
      }
      return [best, bx, by];
    }
    const nx = Math.ceil((maxX - minX) / step) + 3, ny = Math.ceil((maxY - minY) / step) + 2;
    const ox = minX - step, oy = minY;
    const vx = [], vy = [], vz = [], inn = [];
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        let x = ox + i * step, y = Math.min(maxY + step, oy + j * step);
        const isIn = inside(x, y) || (j === 0 && inside(x, y + 1e-4));
        const [d, bx, by] = nearest(x, y);
        let z = 0;
        if (isIn) {
          const u = Math.min(1, d / R);
          z = halfT(x, y) * Math.sqrt(1 - (1 - u) * (1 - u));
        } else { x = bx; y = by; }
        vx.push(x); vy.push(y); vz.push(z); inn.push(isIn);
      }
    }
    const pos = [], idx = [];
    const N = vx.length;
    for (let k = 0; k < N; k++) pos.push(vx[k], vy[k], vz[k]);
    for (let k = 0; k < N; k++) pos.push(vx[k], vy[k], -vz[k]);
    const id = (i, j) => j * nx + i;
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1);
        if (!(inn[a] || inn[b] || inn[c] || inn[d])) continue;
        idx.push(a, b, c, a, c, d);
        idx.push(N + a, N + c, N + b, N + a, N + d, N + c);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  const gauss = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) * (x - cx)) / (2 * sx * sx) + ((y - cy) * (y - cy)) / (2 * (sy || sx) * (sy || sx))));
  function headOutline(THREE) {
    const s = new THREE.Shape();
    s.moveTo(-0.175, -0.05);
    s.lineTo(-0.18, 0);
    s.splineThru([
      new THREE.Vector2(-0.195, 0.1), new THREE.Vector2(-0.185, 0.22), new THREE.Vector2(-0.15, 0.34),
      new THREE.Vector2(-0.09, 0.44), new THREE.Vector2(-0.035, 0.5),
    ]);
    s.splineThru([
      new THREE.Vector2(0.0, 0.508), new THREE.Vector2(0.06, 0.48), new THREE.Vector2(0.13, 0.425),
      new THREE.Vector2(0.2, 0.35), new THREE.Vector2(0.25, 0.29), new THREE.Vector2(0.266, 0.24),
    ]);
    s.splineThru([new THREE.Vector2(0.255, 0.198), new THREE.Vector2(0.22, 0.178), new THREE.Vector2(0.175, 0.18)]);
    s.splineThru([
      new THREE.Vector2(0.13, 0.19), new THREE.Vector2(0.08, 0.175), new THREE.Vector2(0.062, 0.14),
      new THREE.Vector2(0.085, 0.07), new THREE.Vector2(0.11, 0.0),
    ]);
    s.lineTo(0.11, -0.05);
    s.lineTo(-0.175, -0.05);
    const pts = s.getPoints(14).map((p) => [p.x, p.y]);
    return pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-4);
  }
  function geoHorseHead(THREE) {
    return memo(THREE, "horsehead", () => {
      const halfT = (x, y) => {
        let t = 0.112;
        if (x > 0.06) t -= Math.min(1, (x - 0.06) / 0.2) * 0.042; // the muzzle narrows
        if (y > 0.38) t -= Math.min(1, (y - 0.38) / 0.13) * 0.035; // and the poll
        if (y < 0.12) t += (0.12 - Math.max(-0.05, y)) * 0.22; // broad chest
        t += 0.018 * gauss(x, y, 0.0, 0.3, 0.06, 0.07); // cheek
        t -= 0.016 * gauss(x, y, 0.085, 0.39, 0.02); // eye socket
        t -= 0.01 * gauss(x, y, 0.235, 0.24, 0.016); // nostril
        t -= 0.012 * gauss(x, y, 0.12, 0.225, 0.05, 0.008); // jaw line
        return t;
      };
      return inflate(THREE, headOutline(THREE), halfT, 0.075, 0.0065);
    });
  }
  function geoMane(THREE) {
    return memo(THREE, "mane", () => {
      // a ridge along the back of the neck, with a carved, scalloped edge
      const poly = [];
      const n = 64;
      const back = (t) => {
        const y = -0.03 + t * 0.53;
        const x = -0.2 + Math.pow(t, 2.2) * 0.17 + Math.sin(t * Math.PI) * 0.005;
        return [x, y];
      };
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const [x, y] = back(t);
        const sc = 0.016 * Math.abs(Math.sin(t * Math.PI * 7));
        poly.push([x - 0.022 - sc, y]);
      }
      for (let i = n; i >= 0; i--) {
        const t = i / n;
        const [x, y] = back(t);
        poly.push([x + 0.07, y - 0.02]);
      }
      return inflate(THREE, poly, (x, y) => 0.045 - Math.max(0, y - 0.38) * 0.12, 0.03, 0.005);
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
      const eye = mesh(THREE, geoBall(THREE, 0.02), mats.eye, 0.085, 0.39, sd * 0.084);
      eye.scale.set(1.1, 0.85, 0.6);
      h.add(eye);
      const nos = mesh(THREE, geoBall(THREE, 0.012), mats.groove, 0.236, 0.24, sd * 0.052);
      h.add(nos);
    });
    // mouth line
        if (opts.bridle) {
      const band = memo(THREE, "bridle", () => new THREE.TorusGeometry(0.07, 0.011, 8, 28));
      const b1 = mesh(THREE, band, mats.brass, 0.19, 0.265, 0);
      b1.rotation.y = Math.PI / 2; b1.rotation.x = 0.0; b1.rotation.z = 0; b1.scale.set(1, 1.2, 1);
      b1.rotation.set(0, Math.PI / 2, -0.75);
      h.add(b1);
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
    return memo(THREE, "mitre", () => carveSlit(lathe(THREE, [[[0, 0], [0.085, 0]], [[0.085, 0], [0.11, 0.05], [0.125, 0.11], [0.115, 0.17], [0.085, 0.23], [0.045, 0.275], [0.015, 0.29], [0, 0.292]]], 80), 0.15, 0.62, 0.017, 0.035, 0.04, 0.27));
  }
  // Carve the bishop's slit into a turned mitre: vertices near a tilted plane on the front are pushed inwards.
  function carveSlit(geo, yc, tilt, width, depth, yMin, yMax) {
    geo.rotateY(Math.PI); // lathe seam to the back
    const p = geo.attributes.position;
    const nx = -Math.sin(tilt), ny = Math.cos(tilt);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (y < yMin || y > yMax) continue;
      const r = Math.hypot(x, z);
      if (r < 1e-4) continue;
      const d = x * nx + (y - yc) * ny;
      if (Math.abs(d) > width) continue;
      // only on the front-right quarter, fading out towards its ends
      const a = Math.atan2(x, z); // 0 = front
      const span = Math.max(0, 1 - Math.abs(a - 0.35) / 1.25);
      if (span <= 0) continue;
      const fall = Math.cos((d / width) * Math.PI * 0.5);
      const k = Math.max(0, 1 - (depth * fall * Math.min(1, span * 2)) / r);
      p.setX(i, x * k);
      p.setZ(i, z * k);
    }
    geo.computeVertexNormals();
    return geo;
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
  function xqDisc(THREE, mats) {
    const g = new THREE.Group();
    g.add(mesh(THREE, geoXqDisc(THREE), mats.body));
    const ring = mesh(THREE, memo(THREE, "xqring", () => new THREE.TorusGeometry(0.361, 0.009, 8, 72)), mats.brass, 0, 0.052, 0);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    return g;
  }
  // A turned pedestal with shoulders, neck and head: the base of the xiangqi figures that are people.
  function bust(THREE, g, mats, wide) {
    g.add(mesh(THREE, memo(THREE, "bustped", () => lathe(THREE, [
      [[0, 0.17], [0.17, 0.17]],
      [[0.17, 0.17], [0.15, 0.2], [0.115, 0.25], [0.1, 0.28]],
      collar(0.1, 0.28, 0.05),
      [[0.1, 0.375], [0, 0.375]],
    ])), mats.body));
    g.add(mesh(THREE, memo(THREE, "torso:" + wide, () => {
      const t = lathe(THREE, [
        [[0, 0.36], [0.11, 0.36]],
        [[0.11, 0.36], [0.135, 0.4], [0.155, 0.46], [0.16, 0.5], [0.145, 0.535], [0.1, 0.556], [0.05, 0.566], [0, 0.568]],
      ], 48);
      t.scale(wide, 1, 0.7);
      return t;
    }), mats.body));
    g.add(mesh(THREE, memo(THREE, "neck", () => new THREE.CylinderGeometry(0.042, 0.05, 0.07, 16)), mats.body, 0, 0.58, 0));
    const head = mesh(THREE, geoBall(THREE, 0.088), mats.body, 0, 0.66, 0.008);
    head.scale.set(0.9, 1.08, 0.96);
    g.add(head);
    // eyes and nose so the head reads as a face
    [-1, 1].forEach((sd) => g.add(mesh(THREE, geoBall(THREE, 0.011), mats.eye, sd * 0.03, 0.675, 0.085)));
    g.add(mesh(THREE, memo(THREE, "nose", () => new THREE.ConeGeometry(0.012, 0.035, 8)), mats.body, 0, 0.655, 0.09));
  }
  // A group for the figure on top of a xiangqi disc, a little larger than life so busts read at board size.
  function figure(THREE, g0) {
    const fig = new THREE.Group();
    fig.scale.setScalar(1.15);
    fig.position.y = -0.17 * 0.15;
    g0.add(fig);
    return fig;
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

  // A crown sitting on a horse's head: a band with points (and pearls).
  function coronet(T, m, y, r, n, pearls) {
    const c = new T.Group();
    const band = mesh(T, memo(T, "coronetBand:" + r, () => new T.CylinderGeometry(r, r * 0.92, 0.04, 28, 1, true)), m.brass, 0, 0, 0);
    band.material = m.brass;
    c.add(band);
    const pt = memo(T, "coronetPt", () => new T.ConeGeometry(0.016, 0.05, 8));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      c.add(mesh(T, pt, m.brass, Math.cos(a) * r, 0.04, Math.sin(a) * r));
      if (pearls) c.add(mesh(T, geoBall(T, 0.013), m.brass, Math.cos(a) * r, 0.07, Math.sin(a) * r));
    }
    c.position.set(0, y, -0.05);
    c.rotation.x = -0.12;
    return c;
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
      // a tall, slim tower (as in the render) with the horse rising out of the battlements
      g.add(mesh(T, memo(T, "tower", () => lathe(T, foot(0.32).concat([
        [[0.245, 0.118], [0.22, 0.15], [0.2, 0.22], [0.19, 0.4], [0.188, 0.56]],
        [[0.188, 0.56], [0.225, 0.575], [0.235, 0.59], [0.222, 0.605], [0.2, 0.615]],
        [[0.2, 0.615], [0.215, 0.66], [0.225, 0.7], [0.228, 0.73]],
        [[0.228, 0.73], [0.228, 0.76]],
        [[0.228, 0.76], [0.17, 0.76]],
        [[0.17, 0.76], [0.17, 0.72], [0, 0.72]],
      ]))), m.body));
      addMerlons(T, g, m, 0.752, 0.228, 0.17, 6, 0.06);
      const ring = mesh(T, memo(T, "towerband", () => new T.TorusGeometry(0.236, 0.01, 8, 64)), m.brass, 0, 0.59, 0);
      ring.rotation.x = Math.PI / 2;
      g.add(ring);
      const h = horseHead(T, m);
      h.position.y = 0.79;
      h.scale.setScalar(0.86);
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
      mi.add(mesh(T, geoBall(T, 0.032), m.brass, 0, 0.31, 0));
      const band = mesh(T, memo(T, "mitreband", () => new T.TorusGeometry(0.088, 0.012, 8, 40)), m.brass, 0, 0.012, 0);
      band.rotation.x = Math.PI / 2;
      mi.add(band);
      mi.position.set(0, 0.875, 0.0);
      mi.rotation.x = -0.1;
      g.add(mi);
    },

    // Amazon (Maharajah): the knight's horse wearing a queen's coronet.
    amazon(T, g, m) {
      BUILDERS.knight(T, g, m);
      g.add(coronet(T, m, 0.85, 0.07, 7, true));
    },
    // Centaur: a crowned horse on a plain stem.
    centaur(T, g, m) {
      BUILDERS.knight(T, g, m);
      g.add(coronet(T, m, 0.85, 0.065, 5, false));
    },
    // Marquis: a horse with a small crown on a fluted column.
    marquis(T, g, m) {
      g.add(mesh(T, memo(T, "column", () => {
        const geo = lathe(T, foot(0.3).concat([
          [[0.225, 0.118], [0.2, 0.14], [0.15, 0.17], [0.14, 0.2]],
          [[0.14, 0.2], [0.135, 0.3], [0.13, 0.42]],
          [[0.13, 0.42], [0.165, 0.43], [0.17, 0.45], [0.16, 0.46], [0, 0.46]],
        ]), 96);
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const y = p.getY(i);
          if (y < 0.205 || y > 0.415) continue;
          const x = p.getX(i), z = p.getZ(i);
          const k = 1 - 0.07 * Math.pow(Math.abs(Math.cos(Math.atan2(z, x) * 8)), 3);
          p.setX(i, x * k); p.setZ(i, z * k);
        }
        geo.computeVertexNormals();
        return geo;
      }), m.body));
      const h = horseHead(T, m);
      h.position.y = 0.44;
      h.scale.setScalar(0.95);
      g.add(h);
      g.add(coronet(T, m, 0.93, 0.06, 5, false));
    },
    // Lancer: a horse with a lance and pennant at its side.
    lancer(T, g, m) {
      BUILDERS.knight(T, g, m);
      g.add(mesh(T, memo(T, "lanceShaft", () => new T.CylinderGeometry(0.012, 0.014, 1.0, 10)), m.body, -0.17, 0.62, -0.02));
      g.add(mesh(T, memo(T, "lanceTip", () => { const c = new T.ConeGeometry(0.03, 0.11, 4); c.scale(1, 1, 0.4); return c; }), m.brass, -0.17, 1.17, -0.02));
      const pen = mesh(T, memo(T, "pennant", () => {
        const sh = new T.Shape();
        sh.moveTo(0, 0); sh.lineTo(0.17, -0.02); sh.lineTo(0.11, -0.05); sh.lineTo(0.17, -0.08); sh.lineTo(0, -0.1); sh.lineTo(0, 0);
        return extrudeCentered(T, sh, 0.008, 0.003, 2);
      }), m.lacquer, -0.17, 1.1, -0.02);
      pen.rotation.y = -0.5;
      g.add(pen);
    },
    // Horse archer: a horse with a quiver of arrows and a bow at the shoulder.
    "horse-archer"(T, g, m) {
      BUILDERS.knight(T, g, m);
      const q = new T.Group();
      q.add(mesh(T, memo(T, "quiver", () => new T.CylinderGeometry(0.04, 0.034, 0.26, 16)), m.body, 0, 0, 0));
      q.add(mesh(T, memo(T, "quiverBand", () => new T.TorusGeometry(0.041, 0.008, 8, 24)), m.brass, 0, 0.08, 0).rotateX(Math.PI / 2));
      [-0.016, 0, 0.016].forEach((dx, i) => {
        q.add(mesh(T, memo(T, "arrow", () => new T.CylinderGeometry(0.005, 0.005, 0.12, 6)), m.body, dx, 0.17, (i - 1) * 0.01));
        q.add(mesh(T, memo(T, "fletch", () => { const c = new T.ConeGeometry(0.014, 0.04, 3); return c; }), m.lacquer, dx, 0.235, (i - 1) * 0.01));
      });
      q.position.set(0.17, 0.5, -0.06);
      q.rotation.z = -0.35;
      g.add(q);
      const bow = mesh(T, memo(T, "bow", () => new T.TorusGeometry(0.2, 0.012, 8, 40, Math.PI * 0.75)), m.brass, -0.15, 0.55, 0.02);
      bow.rotation.set(0, Math.PI / 2, Math.PI / 2 + Math.PI * 0.125);
      g.add(bow);
    },

    // General: an armoured commander's bust, brass pauldrons and chest mirror, a helmet with spike and red tassel.
    "xq-general"(T, g0, m) {
      g0.add(xqDisc(T, m));
      const g = figure(T, g0);
      bust(T, g, m, 1.2);
      const pGeo = memo(T, "pauldron", () => { const q = new T.SphereGeometry(0.07, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2); q.scale(1.1, 0.75, 1.05); return q; });
      [-1, 1].forEach((sd) => {
        const pd = mesh(T, pGeo, m.brass, sd * 0.155, 0.515, 0);
        pd.rotation.z = -sd * 0.5;
        g.add(pd);
      });
      const mirror = mesh(T, memo(T, "mirror", () => { const c = new T.CylinderGeometry(0.05, 0.05, 0.012, 32); c.rotateX(Math.PI / 2); return c; }), m.brass, 0, 0.46, 0.112);
      mirror.rotation.x = -0.25;
      g.add(mirror);
      g.add(mesh(T, memo(T, "helm", () => lathe(T, [
        [[0, 0.675], [0.104, 0.675]],
        [[0.104, 0.675], [0.115, 0.685], [0.098, 0.695], [0.096, 0.72], [0.085, 0.76], [0.05, 0.788], [0, 0.795]],
      ], 48)), m.brass));
      g.add(mesh(T, memo(T, "helmspike", () => new T.ConeGeometry(0.016, 0.13, 12)), m.brass, 0, 0.87, 0));
      g.add(mesh(T, memo(T, "tasselball", () => { const q = new T.SphereGeometry(0.04, 20, 14); q.scale(1, 0.8, 1); return q; }), m.lacquer, 0, 0.81, 0));
      const flapGeo = memo(T, "flap", () => roundBox(T, 0.024, 0.08, 0.06, 0.008));
      [-1, 1].forEach((sd) => g.add(mesh(T, flapGeo, m.brass, sd * 0.088, 0.64, -0.015)));
    },
    // Advisor: a scholar-official's bust with a long beard, a dark winged hat and a folding fan.
    "xq-advisor"(T, g0, m) {
      g0.add(xqDisc(T, m));
      const g = figure(T, g0);
      bust(T, g, m, 1.0);
      const lapel = memo(T, "lapel", () => roundBox(T, 0.018, 0.13, 0.016, 0.005));
      [-1, 1].forEach((sd) => {
        const l = mesh(T, lapel, m.brass, sd * 0.03, 0.5, 0.1);
        l.rotation.z = sd * 0.45;
        l.rotation.x = -0.3;
        g.add(l);
      });
      const beard = mesh(T, memo(T, "beard", () => { const c = new T.ConeGeometry(0.045, 0.16, 16); c.scale(1, 1, 0.55); return c; }), m.body, 0, 0.56, 0.075);
      beard.rotation.x = Math.PI + 0.3;
      g.add(beard);
      g.add(mesh(T, memo(T, "futou", () => lathe(T, [
        [[0, 0.69], [0.088, 0.69]],
        [[0.088, 0.69], [0.09, 0.72], [0.084, 0.745], [0.065, 0.755], [0, 0.757]],
      ], 40)), m.eye));
      g.add(mesh(T, memo(T, "futoubump", () => { const q = new T.SphereGeometry(0.05, 20, 14); q.scale(1, 1.05, 0.85); return q; }), m.eye, 0, 0.77, -0.025));
      const wingGeo = memo(T, "futouwing", () => {
        const sh = new T.Shape();
        sh.moveTo(0, -0.006); sh.lineTo(0.2, -0.016);
        sh.quadraticCurveTo(0.225, 0, 0.2, 0.016);
        sh.lineTo(0, 0.006); sh.lineTo(0, -0.006);
        return extrudeCentered(T, sh, 0.006, 0.002, 2);
      });
      [-1, 1].forEach((sd) => {
        const w = mesh(T, wingGeo, m.eye, sd * 0.03, 0.735, -0.055);
        w.rotation.y = sd < 0 ? Math.PI : 0;
        w.rotation.z = sd * 0.06;
        g.add(w);
      });
      const fan = mesh(T, memo(T, "fan", () => { const c = new T.CylinderGeometry(0.1, 0.1, 0.006, 24, 1, false, -Math.PI / 2, Math.PI); c.rotateX(-Math.PI / 2); return c; }), m.brass, 0.07, 0.4, 0.13);
      fan.rotation.z = -0.35;
      g.add(fan);
    },
    "xq-elephant"(T, g, m, side) {
      g.add(xqDisc(T, m, "相", side));
      const body = mesh(T, geoBall(T, 0.2), m.body, 0, 0.44, -0.03);
      body.scale.set(0.95, 0.86, 1.15);
      g.add(body);
      const legGeo = memo(T, "eleg", () => new T.CylinderGeometry(0.068, 0.078, 0.2, 18));
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => g.add(mesh(T, legGeo, m.body, sx * 0.1, 0.265, sz * 0.13 - 0.03)));
      const head = mesh(T, geoBall(T, 0.135), m.body, 0, 0.57, 0.18);
      head.scale.set(0.95, 1, 0.9);
      g.add(head);
      const earGeo = memo(T, "eear", () => { const e = new T.SphereGeometry(0.14, 20, 14); e.scale(0.18, 1, 0.85); return e; });
      [-1, 1].forEach((sd) => {
        const e = mesh(T, earGeo, m.body, sd * 0.13, 0.57, 0.13);
        e.rotation.y = sd * -0.5;
        g.add(e);
      });
      g.add(mesh(T, tube(T, "trunk", [[0, 0.55, 0.27], [0, 0.46, 0.31], [0, 0.34, 0.31], [0, 0.25, 0.34], [0, 0.24, 0.38]], 0.052, 0.024), m.body));
      [-1, 1].forEach((sd) => g.add(mesh(T, tube(T, "tusk" + sd, [[sd * 0.05, 0.49, 0.26], [sd * 0.065, 0.42, 0.31], [sd * 0.06, 0.41, 0.37]], 0.019, 0.006), m.brass)));
      [-1, 1].forEach((sd) => g.add(mesh(T, geoBall(T, 0.016), m.eye, sd * 0.08, 0.61, 0.27)));
      // saddle cloth
      const cloth = mesh(T, memo(T, "saddle", () => { const c = new T.CylinderGeometry(0.205, 0.205, 0.18, 32, 1, true, -1.0, 2.0); return c; }), m.brass, 0, 0.44, -0.05);
      cloth.rotation.set(Math.PI / 2, 0, Math.PI / 2);
      cloth.scale.set(0.99, 1, 0.9);
      g.add(cloth);
      g.add(mesh(T, tube(T, "etail", [[0, 0.47, -0.25], [0, 0.4, -0.28], [0, 0.32, -0.27]], 0.014, 0.008), m.body));
    },
    "xq-horse"(T, g, m, side) {
      g.add(xqDisc(T, m, "傌", side));
      g.add(mesh(T, memo(T, "xqneck", () => lathe(T, [[[0, 0.17], [0.2, 0.17]], [[0.2, 0.17], [0.185, 0.2], [0.175, 0.22]], collar(0.175, 0.22, 0.05), [[0.175, 0.315], [0.15, 0.325], [0, 0.325]]])), m.body));
      const h = horseHead(T, m, { bridle: true });
      h.position.y = 0.31;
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
  function shogiTile(THREE, kind, side, opts) {
    opts = opts || {};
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
    // the other face carries the promoted (or unpromoted) name, as on real pieces
    const backGlyph = SHOGI_BACK[kind];
    if (backGlyph) {
      const bcol = k && k.promoted ? (side === "b" ? "#d2a752" : "#1d1713") : "#a8261d";
      const btex = glyphTexture(THREE, backGlyph, bcol, "sh");
      const bmat = memo(THREE, `shmat:${backGlyph}:${bcol}`, () => new THREE.MeshStandardMaterial({ map: btex, transparent: true, roughness: 0.45, metalness: bcol === "#d2a752" ? 0.6 : 0, polygonOffset: true, polygonOffsetFactor: -2 }));
      const btwo = backGlyph.length > 1;
      const bdh = btwo ? dw * 2 : dw;
      const bfit = Math.min(1, (h * 0.78) / bdh);
      const bd = new THREE.Mesh(memo(THREE, `shdecal:${w}:${h}:${btwo}`, () => new THREE.PlaneGeometry(dw * bfit, bdh * bfit)), bmat);
      bd.position.set(0, cy, -t0 / 2 - 0.0205);
      bd.rotation.y = Math.PI;
      g.add(bd);
    }
    const outer = new THREE.Group();
    outer.add(g);
    if (opts.flat) {
      // on a board: lying flat, point towards the opponent; a promoted piece is turned over, as in real play
      g.rotation.set(-Math.PI / 2, opts.promoted ? Math.PI : 0, 0);
      g.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(g);
      const c = box.getCenter(new THREE.Vector3());
      g.position.set(-c.x, -box.min.y, -c.z);
    } else {
      // stand it up, leaning back a little, as the renders show them
      g.rotation.x = -0.2;
      g.position.z = -0.02;
    }
    return outer;
  }

  // ---------- sculpted fairy figures ----------
  // Carved figures made offline by tools/sculpt3d.py (signed-distance sculpting, meshed and quantised) and
  // stored in models/<id>.bin. Each stands on a turned pedestal built here. ped: which pedestal.
  const SCULPTS = [];
  function sculpt(id, name, ped, extra) {
    SCULPTS.push(Object.assign({ id, name, ped, art: "art/pieces/" + id + ".webp" }, extra || {}));
  }
  sculpt("camel", "Camel", "low");
  sculpt("duck", "Duck", "low");
  sculpt("fox", "Fox", "low");
  sculpt("lion", "Lion", "low");
  sculpt("jaguar", "Jaguar", "low");
  sculpt("wolf", "Wolf", "stem");
  sculpt("giraffe", "Giraffe", "stem");
  sculpt("wildebeest", "Wildebeest", "stem");
  sculpt("unicorn", "Unicorn", "low");
  sculpt("long-leaper", "Long-Leaper", "low");
  sculpt("chameleon", "Chameleon", "stem");
  sculpt("grasshopper", "Grasshopper", "stem");
  sculpt("dragon-bishop", "Dragon Bishop", "stem");
  sculpt("falcon", "Falcon", "stem");
  sculpt("imperial-eagle", "Eagle", "stem");
  sculpt("anqa", "Anqa", "stem");
  sculpt("crane", "Crane", "stem");
  sculpt("pheasant", "Pheasant", "stem");
  sculpt("quetzal", "Quetzal", "stem");
  sculpt("quail-left", "Left Quail", "stem");
  sculpt("quail-right", "Right Quail", "stem");
  sculpt("blue-whale", "Blue Whale", "low");
  sculpt("grey-whale", "Grey Whale", "low");
  sculpt("humpback", "Humpback", "low");
  sculpt("killer-whale", "Killer Whale", "low");
  sculpt("narwhal", "Narwhal", "low");
  sculpt("ferz", "Ferz", "stem");
  sculpt("wazir", "Vizier", "stem");
  sculpt("duke", "Duke", "stem");
  sculpt("duchess", "Duchess", "stem");
  sculpt("cardinal", "Cardinal", "stem");
  sculpt("mann", "Sage", "stem");
  sculpt("khatun", "Khatun", "stem");
  sculpt("kheshig", "Kheshig", "stem");
  sculpt("steppe-scout", "Scout", "stem");
  sculpt("shogun-captain", "Captain (Shogun)", "stem");
  sculpt("shogun-general", "General (Shogun)", "stem");
  sculpt("spartan-general", "General (Spartan)", "stem");
  sculpt("soldier", "Hoplite", "stem");
  sculpt("warlord", "Warlord", "stem");
  sculpt("captain", "Captain", "stem");
  sculpt("lieutenant", "Lieutenant", "stem");
  sculpt("sergeant", "Sergeant", "stem");
  sculpt("bodyguard", "Bodyguard", "stem");
  sculpt("janggi-general", "General (Janggi)", "stem");
  sculpt("janggi-guard", "Guard (Janggi)", "stem");
  sculpt("janggi-soldier", "Soldier (Janggi)", "stem");
  sculpt("hunter", "Hunter", "stem");
  sculpt("withdrawer", "Withdrawer", "stem");
  sculpt("wizard", "Wizard", "stem");
  sculpt("jester", "Jester", "stem");
  sculpt("shaman", "Shaman", "stem");
  sculpt("chak-pawn", "Chak Pawn", "stem");
  sculpt("anti-king", "Anti-King", "low");
  sculpt("offering", "Offering", "low");
  sculpt("immobilizer", "Immobilizer", "low");
  sculpt("coordinator", "Coordinator", "low");
  sculpt("mortar", "Mortar", "low");
  sculpt("siege-tower", "Siege Tower", "low");
  sculpt("dabbaba", "Dabbaba", "low");
  sculpt("yurt", "Yurt", "low");
  sculpt("champion", "Champion", "stem");
  const SCULPT_BY_ID = new Map(SCULPTS.map((s) => [s.id, s]));
  SCULPTS.forEach((s) => KINDS.push({ id: s.id, name: s.name, family: "Fairy", art: s.art, sculpt: true }));
  KINDS.forEach((k) => KIND_BY_ID.set(k.id, k));

  // Turned pedestals; top: the height the figure stands at.
  const PEDS = {
    // a short turned base with a waist, as under the renders' animals
    low: { top: 0.165, profile: () => [
      [[0, 0], [0.27, 0]],
      [[0.27, 0], [0.275, 0.025], [0.262, 0.05], [0.235, 0.062]],
      [[0.235, 0.062], [0.215, 0.078], [0.2, 0.1], [0.196, 0.12], [0.205, 0.138]],
      [[0.205, 0.138], [0.218, 0.146], [0.22, 0.156], [0.212, 0.165]],
      [[0.212, 0.165], [0, 0.165]],
    ] },
    // a turned stem with a collar, under busts and standing figures
    stem: { top: 0.3, profile: () => [
      [[0, 0], [0.26, 0]],
      [[0.26, 0], [0.265, 0.025], [0.252, 0.048], [0.225, 0.058]],
      [[0.225, 0.058], [0.19, 0.08], [0.145, 0.13], [0.118, 0.18], [0.11, 0.2]],
      collar(0.11, 0.2, 0.045),
      [[0.11, 0.295], [0.13, 0.297], [0.148, 0.3]],
      [[0.148, 0.3], [0, 0.3]],
    ] },
  };
  function geoPed(THREE, name) {
    return memo(THREE, "ped:" + name, () => lathe(THREE, PEDS[name].profile()));
  }

  const sculptStore = new Map(); // id -> { promise, parts: [{ mat, geo }] | null }
  function parseSculpt(THREE, buf) {
    const dv = new DataView(buf);
    if (String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3)) !== "CVM1") throw new Error("not a model");
    const n = dv.getUint16(4, true);
    const pad = (x) => x + ((4 - (x % 4)) % 4);
    let off = 8;
    const parts = [];
    for (let i = 0; i < n; i++) {
      const mat = dv.getUint8(off);
      const vc = dv.getUint32(off + 4, true), ic = dv.getUint32(off + 8, true);
      const mn = [0, 1, 2].map((k) => dv.getFloat32(off + 12 + k * 4, true));
      const sz = [0, 1, 2].map((k) => dv.getFloat32(off + 24 + k * 4, true));
      off += 36;
      const q = new Uint16Array(buf.slice(off, off + vc * 6)); off += pad(vc * 6);
      const nq = new Int8Array(buf.slice(off, off + vc * 3)); off += pad(vc * 3);
      const ao = new Uint8Array(buf.slice(off, off + vc)); off += pad(vc);
      const wide = vc >= 65536;
      const idx = wide ? new Uint32Array(buf.slice(off, off + ic * 4)) : new Uint16Array(buf.slice(off, off + ic * 2));
      off += pad(ic * (wide ? 4 : 2));
      const pos = new Float32Array(vc * 3), nrm = new Float32Array(vc * 3), col = new Float32Array(vc * 3);
      for (let j = 0; j < vc * 3; j++) {
        const k = j % 3;
        pos[j] = mn[k] + (q[j] / 65535) * sz[k];
        nrm[j] = nq[j] / 127;
        col[j] = Math.pow(ao[(j - k) / 3] / 255, 1.6); // baked occlusion darkens the carving's hollows
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      geo.setIndex(new THREE.BufferAttribute(idx, 1));
      geo.computeBoundingSphere();
      parts.push({ mat, geo });
    }
    return parts;
  }
  function loadSculpt(THREE, id) {
    let st = sculptStore.get(id);
    if (!st) {
      st = { parts: null, promise: null };
      st.promise = fetch("models/" + id + ".bin")
        .then((r) => { if (!r.ok) throw new Error("model " + id + " " + r.status); return r.arrayBuffer(); })
        .then((buf) => { st.parts = parseSculpt(THREE, buf); return st.parts; })
        .catch((e) => { sculptStore.delete(id); throw e; });
      sculptStore.set(id, st);
    }
    return st.promise;
  }
  // Resolve once the given kinds (ids; others are ignored) have their figures loaded, so build() is complete.
  function preload(THREE, kinds) {
    return Promise.all(Array.from(new Set(kinds || [])).filter((k) => SCULPT_BY_ID.has(k)).map((k) => loadSculpt(THREE, k)));
  }
  // The same materials, reading the baked occlusion from the vertex colours.
  const aoMats = new WeakMap();
  function aoMaterial(THREE, m) {
    let c = aoMats.get(m);
    if (!c) { c = m.clone(); c.vertexColors = true; aoMats.set(m, c); }
    return c;
  }
  // Every figure a variant's board can show, loaded (so the board's pieces are complete when built).
  function preloadVariant(THREE, variant) {
    const eq = (variant && variant.equipment) || {};
    const pick = forVariant(variant);
    return preload(THREE, (eq.fairy || []).map((fp) => pick(fp.code)));
  }
  function sculptPiece(THREE, g, mats, s) {
    g.add(mesh(THREE, geoPed(THREE, s.ped), mats.body));
    const holder = new THREE.Group();
    holder.position.y = PEDS[s.ped].top;
    holder.scale.setScalar(s.scale || 1.35);
    g.add(holder);
    const byMat = [mats.body, mats.brass, mats.eye, mats.lacquer].map((m) => aoMaterial(THREE, m));
    const fill = (parts) => parts.forEach((p) => holder.add(mesh(THREE, p.geo, byMat[p.mat] || mats.body)));
    const st = sculptStore.get(s.id);
    if (st && st.parts) fill(st.parts);
    else loadSculpt(THREE, s.id).then(fill).catch(() => {});
  }

  // The model for a piece picture (art/pieces/<name>.webp): the fairy piece atlas shows the model of the
  // figurine on its card. Sculpted figures share the picture's name.
  const ART_KIND = {
    king: "king", queen: "queen", rook: "rook", bishop: "bishop", knight: "knight", pawn: "pawn",
    archbishop: "archbishop", chancellor: "chancellor", amazon: "amazon", centaur: "centaur", marquis: "marquis", lancer: "lancer",
    "horse-archer": "horse-archer", "picket-scout": "horse-archer", zebra: "knight",
    elephant: "xq-elephant", cannon: "xq-cannon", chariot: "xq-chariot", horse: "xq-horse",
    "xiangqi-general": "xq-general", "xiangqi-advisor": "xq-advisor", advisor: "xq-advisor", "xiangqi-soldier": "xq-soldier",
    "janggi-general": "janggi-general", "gold-general": "sh-gold", "silver-general": "sh-silver",
    "shogi-gold": "sh-gold", "shogi-silver": "sh-silver", "shogi-dual": "sh-silver", "shogi-lance": "sh-lance", lance: "sh-lance",
    "shogi-bishop": "sh-bishop", "shogi-knight": "sh-knight", "shogi-rook": "sh-rook", "shogi-king": "sh-king", "shogi-king-2": "sh-king",
    "shogi-pawn": "sh-pawn", "shogi-dragon": "sh-dragon", "shogi-horse": "sh-horse", "shogi-tokin": "sh-tokin", "shogi-drunk-elephant": "sh-drunk",
    whale: "blue-whale", picket: "dabbaba",
  };
  function kindForArt(art) {
    const m = /([^/]+)\.webp$/.exec(String(art || ""));
    if (!m) return null;
    const name = m[1];
    if (SCULPT_BY_ID.has(name)) return name;
    return ART_KIND[name] || null;
  }

  // ---------- a studio stage for showing one piece (lineup, fairy piece atlas) ----------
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
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 9000; i++) {
      x.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.06)";
      x.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 6);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  // Green felt, a warm key light with a soft shadow, a cool rim: the look of the figurine renders.
  function stage(THREE, renderer) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;
    const scene = new THREE.Scene();
    scene.background = backdropTexture(THREE);
    scene.environment = studio(THREE, renderer).env;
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
    scene.add(contactShadow(THREE, 0.5));
    const holder = new THREE.Group();
    scene.add(holder);
    const camera = new THREE.PerspectiveCamera(26, 4 / 5, 0.1, 50);
    return { scene, camera, holder };
  }
  // Point the camera so the whole piece fits, seen a little from above.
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

  // ---------- public ----------
  // opts.flat: shogi tiles lie on the board; opts.promoted: turn the tile over
  function build(THREE, kind, side, opts) {
    side = side === "b" ? "b" : "w";
    const g = new THREE.Group();
    g.name = "piece:" + kind;
    if (String(kind).startsWith("sh-")) {
      g.add(shogiTile(THREE, kind, side, opts));
    } else if (SCULPT_BY_ID.has(kind)) {
      sculptPiece(THREE, g, sideMats(THREE, side), SCULPT_BY_ID.get(kind));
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

  // For a variant, a function from a board letter (and promoted flag) to a model id, or null when
  // there is no model for that piece yet (the caller then keeps its own stand-in).
  function forVariant(variant) {
    const eq = (variant && variant.equipment) || {};
    const id = String((variant && variant.id) || "");
    const names = {};
    const arts = {};
    (eq.fairy || []).forEach((fp) => {
      names[String(fp.code || "").toUpperCase()] = String(fp.name || "").toLowerCase();
      if (fp.art) arts[String(fp.code || "").toUpperCase()] = fp.art;
    });
    const all = Object.values(names).join("|");
    const xq = /chariot/.test(all) && /cannon/.test(all);
    const shogi = /gold general/.test(all) && /silver general/.test(all) && /shogi/.test(id);
    const XQ = { G: "xq-general", V: "xq-advisor", E: "xq-elephant", H: "xq-horse", X: "xq-chariot", O: "xq-cannon", S: "xq-soldier" };
    const SH = { K: "sh-king", R: "sh-rook", B: "sh-bishop", G: "sh-gold", S: "sh-silver", N: "sh-knight", L: "sh-lance", P: "sh-pawn" };
    const STD = { K: "king", Q: "queen", R: "rook", B: "bishop", N: "knight", P: "pawn" };
    const otherShogi = !shogi && /shogi/.test(id);
    return function (code) {
      const k = String(code || "").replace("+", "").toUpperCase();
      if (xq) return XQ[k] || null;
      if (shogi) return SH[k] || null;
      if (otherShogi) return null; // animal and dual-name shogi sets keep their own stand-ins for now
      const n = names[k];
      if (n) {
        const fromArt = arts[k] ? kindForArt(arts[k]) : null;
        if (fromArt && !String(fromArt).startsWith("sh-")) return fromArt;
        if (/chancellor|marshal|empress|centaur/.test(n)) return "chancellor";
        if (/archbishop|cardinal|janus|equerry|princess|hawk|paladin/.test(n)) return "archbishop";
        if (/cannon/.test(n)) return "xq-cannon";
        if (/chariot/.test(n)) return "xq-chariot";
        if (/elephant|alfil/.test(n)) return "xq-elephant";
        if (/^horse/.test(n)) return "xq-horse";
        if (/^soldier/.test(n)) return "xq-soldier";
        return null;
      }
      return STD[k] || null;
    };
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

  global.CVPieces3D = { KINDS, build, kindFor, kindForArt, forVariant, preloadVariant, studio, contactShadow, loadThree, materials, preload, stage, frame };
})(window);
