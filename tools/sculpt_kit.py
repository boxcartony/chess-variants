"""The sculpting kit behind tools/sculpt3d.py: model registry, surface patterns, shared anatomy, export.

Needs numpy, scikit-image and fast-simplification (pip install scikit-image fast-simplification).
Each figure is a signed-distance sculpture (tools/sdf.py) meshed by marching cubes, reduced, and stored
quantised. It stands on y = 0 (the top of the turned pedestal that site/js/pieces3d.js adds), faces +Z,
and one unit is one board square.

File format (little-endian), read by loadSculpt() in site/js/pieces3d.js:
  "CVM1", u16 part count, u16 0
  per part: u8 material (0 body, 1 brass, 2 dark, 3 lacquer), u8 0, u16 0, u32 vertex count, u32 index count,
            f32 min[3], f32 size[3], u16 positions[3n] (+ pad to 4), i8 normals[3n] (+ pad to 4),
            u8 occlusion[n] (255 = open, darker in crevices) (+ pad to 4), u16 or u32 indices (u16 when fewer than 65536 vertices) (+ pad to 4)
"""
import math
import os
import struct
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdf import (  # noqa: E402
    Node, box, capsule, chain, cylinder, displace, ellipsoid, extrude, field_normals, intersect, mesh, mirror_x,
    revolve, round_cone, smooth, sphere, subtract, torus, transform, union,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "site", "models")
MATS = {"body": 0, "brass": 1, "dark": 2, "lacquer": 3}
STEP = 0.0042          # marching-cubes cell, in board squares
FACES = {"body": 26000, "brass": 5000, "dark": 1200, "lacquer": 3000}  # face budget per part

MODELS = {}


def model(fn):
    MODELS[fn.__name__.replace("_", "-")] = fn
    return fn


# ---------------------------------------------------------------- surface patterns
_PERM = np.random.RandomState(7).permutation(256)
_PERM = np.concatenate([_PERM, _PERM]).astype(np.int64)
_VAL = np.random.RandomState(11).uniform(-1, 1, 256).astype(np.float32)


def noise(P):
    """Smooth 3D value noise in about [-1, 1]."""
    i = np.floor(P).astype(np.int64)
    f = (P - i).astype(np.float32)
    u = f * f * (3 - 2 * f)
    i &= 255
    out = np.zeros(len(P), dtype=np.float32)
    for dx in (0, 1):
        wx = u[:, 0] if dx else 1 - u[:, 0]
        for dy in (0, 1):
            wy = u[:, 1] if dy else 1 - u[:, 1]
            for dz in (0, 1):
                wz = u[:, 2] if dz else 1 - u[:, 2]
                h = _PERM[_PERM[_PERM[(i[:, 0] + dx) & 255] + ((i[:, 1] + dy) & 255)] + ((i[:, 2] + dz) & 255)]
                out += wx * wy * wz * _VAL[h & 255]
    return out


def fbm(freq=60.0, octaves=3, stretch=(1, 1, 1)):
    st = np.asarray(stretch, dtype=np.float32)

    def f(P):
        q = P * st * freq
        out, amp, tot = 0, 1.0, 0
        for _ in range(octaves):
            out = out + noise(q) * amp
            tot += amp
            q = q * 2.03 + 17.1
            amp *= 0.5
        return out / tot
    return f


def fur(scale=90.0):
    """Carved fur: fine streaks running mostly downwards."""
    return fbm(scale * 0.9, 3, (1.0, 0.3, 1.0))


def ripples(axis=1, scale=120.0):
    def f(P):
        return np.sin(P[:, axis] * scale)
    return f


def scales(s=110.0):
    def f(P):
        return np.abs(np.sin(P[:, 0] * s) * np.sin(P[:, 1] * s) * np.sin(P[:, 2] * s)) * 2 - 1
    return f


def feathers(s=70.0):
    # overlapping scallops: rows along y, offset every other row
    def f(P):
        row = np.floor(P[:, 1] * s)
        ph = P[:, 2] * s * 1.3 + row * 1.7 + P[:, 0] * s * 1.3
        return np.abs(np.sin(ph)) * 0.6 + (P[:, 1] * s - row) * 0.8 - 0.7
    return f


# ---------------------------------------------------------------- shared anatomy
def plinth(r=0.15, h=0.035, y=0.0):
    """A low rounded disc the figure stands on, sunk a little into the pedestal top."""
    return cylinder((0, y + h / 2 - 0.02, 0), r, h / 2 + 0.02, rr=0.012)


def eye_pair(x, y, z, r=0.011):
    return mirror_x(sphere((x, y, z), r))


def bust_body(wide=1.0, deep=1.0, top=0.36, robe=None):
    """A classical bust: chest, rounded shoulders and neck, truncated in a curve above a small turned socle.
    The head sits at about (0, top + 0.125, 0.015)."""
    w = 0.125 * wide
    chest = ellipsoid((0, top - 0.1, 0.0), (w, 0.13, 0.075 * deep))
    shoulders = mirror_x(capsule((0.03, top - 0.025, -0.005), (w * 0.95, top - 0.06, -0.01), 0.048))
    pecs = mirror_x(ellipsoid((w * 0.38, top - 0.075, 0.035 * deep), (w * 0.42, 0.05, 0.045 * deep)))
    neck = capsule((0, top - 0.03, 0.0), (0, top + 0.06, 0.01), 0.037)
    torso = smooth(0.03, chest, shoulders, pecs, neck)
    if robe:
        torso = displace(torso, robe, 0.0016)
    # the truncation: a shallow curve rising to the sides
    cut = Node(lambda P: (0.075 + 0.6 * P[:, 0] ** 2 + 0.3 * P[:, 2] ** 2) - P[:, 1], (0, 0.1, 0), 1e3)
    torso = intersect(torso, cut, 0.008)
    socle = revolve([(0, -0.02), (0.085, -0.02), (0.085, 0.0), (0.072, 0.01), (0.05, 0.03), (0.045, 0.06), (0.06, 0.075), (0.06, 0.088), (0.0, 0.088)])
    return smooth(0.012, torso, socle)


def head(c=(0, 0.47, 0.01), r=0.075, nose=True, ears=True, female=False):
    """A carved head facing +Z: cranium, jaw, brow, cheeks, nose, ears, eye sockets and a mouth line."""
    x, y, z = c
    parts = [ellipsoid(c, (r * 0.84, r * 1.0, r * 0.94)),
             ellipsoid((x, y - r * 0.45, z + r * 0.22), (r * (0.58 if female else 0.66), r * 0.52, r * 0.66)),
             mirror_x(ellipsoid((x + r * 0.38, y - r * 0.18, z + r * 0.55), (r * 0.3, r * 0.26, r * 0.32)))]
    if not female:
        parts.append(ellipsoid((x, y + r * 0.2, z + r * 0.76), (r * 0.62, r * 0.13, r * 0.16)))
    if ears:
        parts.append(mirror_x(ellipsoid((x + r * 0.84, y - r * 0.08, z - r * 0.02), (r * 0.12, r * 0.26, r * 0.18))))
    h = smooth(r * 0.3, *parts)
    if nose:
        h = smooth(r * 0.12, h, round_cone((x, y + r * 0.08, z + r * 0.86), (x, y - r * 0.2, z + r * 1.02), r * 0.09, r * 0.15))
    h = subtract(h, mirror_x(ellipsoid((x + r * 0.33, y + r * 0.03, z + r * 1.0), (r * 0.17, r * 0.1, r * 0.1))), r * 0.08)
    h = smooth(r * 0.05, h, mirror_x(ellipsoid((x + r * 0.33, y + r * 0.02, z + r * 0.86), (r * 0.11, r * 0.07, r * 0.07))))
    h = subtract(h, box((x, y - r * 0.44, z + r * 0.96), (r * 0.26, r * 0.02, r * 0.1)), r * 0.03)
    return h


def head_eyes(c=(0, 0.47, 0.01), r=0.075):
    x, y, z = c
    return mirror_x(sphere((x + r * 0.34, y + r * 0.02, z + r * 0.86), r * 0.1))


def beard(c, w=0.06, h=0.09, d=0.05, r=0.08):
    """A full beard hanging from the jaw of a head of radius r centred at c (passed as the head centre)."""
    x, y, z = c
    b = smooth(0.015, ellipsoid((x, y - r * 0.58, z + r * 0.42), (r * 0.66, r * 0.55, r * 0.58)),
               round_cone((x, y - r * 0.75, z + r * 0.62), (x, y - r * 0.75 - h * 0.7, z + r * 0.72), w * 0.62, w * 0.22))
    b = subtract(b, ellipsoid((x, y - r * 0.2, z + r * 0.9), (r * 0.42, r * 0.38, r * 0.4)), 0.01)  # keep the mouth and cheeks clear
    b = displace(b, lambda P: np.sin(P[:, 0] * 320 + noise(P * 60) * 2), 0.0016)
    mous = mirror_x(round_cone((x + r * 0.06, y - r * 0.3, z + r * 0.98), (x + r * 0.5, y - r * 0.46, z + r * 0.82), r * 0.11, r * 0.05))
    return smooth(0.006, b, mous)


# ---------------------------------------------------------------- export
def simplify(verts, faces, target):
    if len(faces) <= target:
        return verts, faces
    import fast_simplification
    v, f = fast_simplification.simplify(verts, faces, target_reduction=1 - target / len(faces), agg=6)
    return v.astype(np.float32), f.astype(np.int64)


def pad4(b):
    return b + b"\0" * (-len(b) % 4)


def occlusion(field, v, n, step=0.012, k=5):
    """Ambient occlusion from the distance field: how much the surface is hemmed in along its normal."""
    occ = np.zeros(len(v), dtype=np.float32)
    w = 1.0
    for i in range(1, k + 1):
        d = step * i
        occ += w * np.maximum(0, d - field(v + n * d)) / d
        w *= 0.6
    return np.clip(1 - occ * 0.55, 0.25, 1)


def export(name, parts, lo, hi):
    blobs = []
    stats = []
    whole = union(*[nd for nd in parts.values() if nd is not None])
    for mat, node in parts.items():
        if node is None:
            continue
        m = mesh(node, lo, hi, STEP if mat == "body" else STEP * 0.8)
        if m is None:
            continue
        v, f = m
        v, f = simplify(v, f, FACES[mat])
        n = field_normals(node, v)
        # flip faces to agree with the field normals (marching cubes winding depends on the axis order)
        tri = v[f]
        fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
        if (np.einsum("ij,ij->i", fn, n[f].mean(axis=1)) < 0).mean() > 0.5:
            f = f[:, ::-1]
        mn = v.min(axis=0)
        size = np.maximum(v.max(axis=0) - mn, 1e-6)
        q = np.round((v - mn) / size * 65535).astype("<u2")
        nq = np.clip(np.round(n * 127), -127, 127).astype("i1")
        ao = np.round(occlusion(whole, v, n) * 255).astype("u1")
        idx = f.astype("<u2" if len(v) < 65536 else "<u4")
        blob = struct.pack("<BBHII", MATS[mat], 0, 0, len(v), f.size) + struct.pack("<6f", *mn, *size)
        blob += pad4(q.tobytes()) + pad4(nq.tobytes()) + pad4(ao.tobytes()) + pad4(idx.tobytes())
        blobs.append(blob)
        stats.append(f"{mat} {len(f)}")
    data = b"CVM1" + struct.pack("<HH", len(blobs), 0) + b"".join(blobs)
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name + ".bin"), "wb") as fh:
        fh.write(data)
    return len(data), stats


def run(names):
    for name in names:
        t = time.time()
        spec = MODELS[name]()
        lo, hi = spec.pop("_box", ((-0.34, -0.02, -0.34), (0.34, 0.72, 0.34)))
        size, stats = export(name, spec, lo, hi)
        print(f"{name:18s} {size / 1024:6.1f} KB  {', '.join(stats)}  {time.time() - t:4.1f}s", flush=True)
