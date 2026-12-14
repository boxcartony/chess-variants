"""A small signed-distance sculpting kit (numpy), used by tools/sculpt3d.py to make the 3D fairy figures.

Every node is a callable taking points P of shape (N, 3) float32 and returning distances (N,). Shapes are
blended with smooth unions, so the result reads as one carved solid rather than a pile of primitives.
Convention: y up, the figure faces +Z, one unit = one board square.
"""
import math

import numpy as np

F = np.float32


def v3(x):
    return np.asarray(x, dtype=F).reshape(3)


def length(a):
    return np.sqrt(np.einsum("ij,ij->i", a, a))


def rot_matrix(rx=0.0, ry=0.0, rz=0.0):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return (Rz @ Ry @ Rx).astype(F)  # x first, then y, then z


class Node:
    """A distance field with a conservative bounding sphere (centre, radius) for culling."""

    def __init__(self, fn, center, radius):
        self.fn = fn
        self.center = v3(center)
        self.radius = float(radius)

    def __call__(self, P):
        # far from the bound, the distance to the bounding sphere is a safe under-estimate
        d0 = length(P - self.center) - self.radius
        near = d0 < 0.06
        out = d0.copy()
        if near.any():
            out[near] = self.fn(P[near])
        return out

    # sugar
    def __or__(self, other):
        return union(self, other)

    def at(self, pos=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
        return transform(self, pos, rot, scale)

    def mirror_x(self):
        return mirror_x(self)


# ---------------------------------------------------------------- primitives
def sphere(c, r):
    c = v3(c)
    return Node(lambda P: length(P - c) - r, c, r)


def ellipsoid(c, r):
    c, r = v3(c), v3(r)

    def fn(P):
        q = (P - c) / r
        k0 = length(q)
        k1 = length(q / r)
        return k0 * (k0 - 1.0) / np.maximum(k1, 1e-6)

    return Node(fn, c, float(r.max()))


def round_cone(a, b, r1, r2):
    """A cone between points a and b with rounded ends of radii r1 and r2 (a capsule when r1 == r2)."""
    a, b = v3(a), v3(b)
    ba = b - a
    l2 = float(ba @ ba)
    rr = r1 - r2
    a2 = l2 - rr * rr
    il2 = 1.0 / l2

    def fn(P):
        pa = P - a
        y = pa @ ba
        z = y - l2
        xv = pa * l2 - np.outer(y, ba)
        x2 = np.einsum("ij,ij->i", xv, xv)
        y2 = y * y * l2
        z2 = z * z * l2
        k = np.sign(rr) * rr * rr * x2
        out = (np.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1
        m1 = np.sign(z) * a2 * z2 > k
        m2 = np.sign(y) * a2 * y2 < k
        out = np.where(m1, np.sqrt(x2 + z2) * il2 - r2, out)
        out = np.where(m2, np.sqrt(x2 + y2) * il2 - r1, out)
        return out.astype(F)

    c = (a + b) / 2
    return Node(fn, c, math.sqrt(l2) / 2 + max(r1, r2))


def capsule(a, b, r):
    return round_cone(a, b, r, r)


def chain(points, radii, k=0.0):
    """A tube through points with a radius per point (tails, necks, legs, trunks)."""
    parts = [round_cone(points[i], points[i + 1], radii[i], radii[i + 1]) for i in range(len(points) - 1)]
    return smooth(k, *parts) if k > 0 else union(*parts)


def box(c, half, r=0.0, rot=(0, 0, 0)):
    half = v3(half) - r

    def fn(P):
        q = np.abs(P) - half
        out = length(np.maximum(q, 0)) + np.minimum(q.max(axis=1), 0) - r
        return out

    node = Node(fn, (0, 0, 0), float(length(np.array([half + r]))[0]))
    return transform(node, c, rot)


def torus(c, R, r, rot=(0, 0, 0)):
    """A ring in the XZ plane (axis Y) of major radius R and tube radius r."""

    def fn(P):
        q = np.sqrt(P[:, 0] ** 2 + P[:, 2] ** 2) - R
        return np.sqrt(q * q + P[:, 1] ** 2) - r

    return transform(Node(fn, (0, 0, 0), R + r), c, rot)


def cylinder(c, r, h, rot=(0, 0, 0), rr=0.0):
    """A cylinder along Y with half-height h and edge rounding rr."""

    def fn(P):
        dx = np.sqrt(P[:, 0] ** 2 + P[:, 2] ** 2) - (r - rr)
        dy = np.abs(P[:, 1]) - (h - rr)
        return np.minimum(np.maximum(dx, dy), 0) + np.sqrt(np.maximum(dx, 0) ** 2 + np.maximum(dy, 0) ** 2) - rr

    return transform(Node(fn, (0, 0, 0), math.hypot(r, h)), c, rot)


def _poly_sdf2(px, py, poly):
    """Signed distance from 2D points to a closed polygon [(x, y), ...] (negative inside)."""
    v = np.asarray(poly, dtype=F)
    n = len(v)
    d = (px - v[0, 0]) ** 2 + (py - v[0, 1]) ** 2
    s = np.ones_like(px)
    j = n - 1
    for i in range(n):
        ex, ey = v[j, 0] - v[i, 0], v[j, 1] - v[i, 1]
        wx, wy = px - v[i, 0], py - v[i, 1]
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12), 0, 1)
        bx, by = wx - ex * t, wy - ey * t
        d = np.minimum(d, bx * bx + by * by)
        c1 = py >= v[i, 1]
        c2 = py < v[j, 1]
        c3 = ex * wy > ey * wx
        flip = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3)
        s = np.where(flip, -s, s)
        j = i
    return s * np.sqrt(d)


def revolve(profile, c=(0, 0, 0), rot=(0, 0, 0)):
    """A turned solid from a closed (r, y) profile about the Y axis."""
    prof = [(float(r), float(y)) for r, y in profile]
    full = prof + [(-r, y) for r, y in reversed(prof)]
    rmax = max(abs(r) for r, _ in prof)
    ys = [y for _, y in prof]

    def fn(P):
        rr = np.sqrt(P[:, 0] ** 2 + P[:, 2] ** 2)
        return _poly_sdf2(rr, P[:, 1], full)

    cy = (min(ys) + max(ys)) / 2
    node = Node(fn, (0, cy, 0), math.hypot(rmax, (max(ys) - min(ys)) / 2))
    return transform(node, c, rot)


def extrude(poly, depth, round_=0.0, c=(0, 0, 0), rot=(0, 0, 0)):
    """A flat slab from a 2D polygon in the XY plane, depth along Z (centred), edges rounded."""
    xs = [p[0] for p in poly]
    ys = [p[1] for p in poly]
    h = depth / 2 - round_

    def fn(P):
        d2 = _poly_sdf2(P[:, 0], P[:, 1], poly) + round_
        dz = np.abs(P[:, 2]) - h
        return np.minimum(np.maximum(d2, dz), 0) + np.sqrt(np.maximum(d2, 0) ** 2 + np.maximum(dz, 0) ** 2) - round_

    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    r = math.hypot((max(xs) - min(xs)) / 2, (max(ys) - min(ys)) / 2) + depth
    return transform(Node(fn, (cx, cy, 0), r), c, rot)


def plane_y(y0):
    return Node(lambda P: P[:, 1] - y0, (0, y0, 0), 1e3)


# ---------------------------------------------------------------- combinators
def union(*nodes):
    nodes = [n for n in nodes if n is not None]
    if len(nodes) == 1:
        return nodes[0]

    def fn(P):
        out = nodes[0](P)
        for n in nodes[1:]:
            out = np.minimum(out, n(P))
        return out

    return Node(fn, *_bound(nodes))


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smooth(k, *nodes):
    nodes = [n for n in nodes if n is not None]
    if len(nodes) == 1:
        return nodes[0]

    def fn(P):
        out = nodes[0](P)
        for n in nodes[1:]:
            out = smin(out, n(P), k)
        return out

    c, r = _bound(nodes)
    return Node(fn, c, r + k)


def subtract(a, b, k=0.0):
    """a with b carved out (smoothly when k > 0)."""

    def fn(P):
        da, db = a(P), b(P)
        if k <= 0:
            return np.maximum(da, -db)
        return -smin(-da, db, k)

    return Node(fn, a.center, a.radius)


def intersect(a, b, k=0.0):
    def fn(P):
        da, db = a(P), b(P)
        if k <= 0:
            return np.maximum(da, db)
        return -smin(-da, -db, k)

    return Node(fn, a.center, a.radius)


def shell(a, t):
    return Node(lambda P: np.abs(a(P)) - t, a.center, a.radius + t)


def displace(a, f, amp):
    """Add a small surface pattern f(P) (roughly in [-1, 1]) times amp: fur, feathers, folds."""
    return Node(lambda P: a(P) + amp * f(P), a.center, a.radius + abs(amp))


def transform(node, pos=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    pos = v3(pos)
    R = rot_matrix(*rot)
    Rt = R.T.copy()
    s = float(scale)

    def fn(P):
        q = ((P - pos) @ R) / s  # inverse rotation: R^T applied to rows is P @ R
        return node(q.astype(F)) * s

    c = (R @ node.center) * s + pos
    return Node(fn, c, node.radius * s)


def mirror_x(node):
    """Mirror across x = 0 (the figure's own left and right), keeping both halves."""

    def fn(P):
        q = P.copy()
        q[:, 0] = np.abs(q[:, 0])
        return node(q)

    c = node.center.copy()
    return Node(fn, (0, c[1], c[2]), node.radius + abs(float(c[0])))


def _bound(nodes):
    lo = np.min([n.center - n.radius for n in nodes], axis=0)
    hi = np.max([n.center + n.radius for n in nodes], axis=0)
    c = (lo + hi) / 2
    r = max(float(length((n.center - c)[None])[0]) + n.radius for n in nodes)
    return c, r


# ---------------------------------------------------------------- meshing
def mesh(node, lo, hi, step):
    """Marching cubes over the box [lo, hi]; returns (verts, faces, normals) with normals from the field."""
    from skimage.measure import marching_cubes

    lo, hi = v3(lo), v3(hi)
    n = np.ceil((hi - lo) / step).astype(int) + 1
    xs = lo[0] + np.arange(n[0], dtype=F) * step
    ys = lo[1] + np.arange(n[1], dtype=F) * step
    zs = lo[2] + np.arange(n[2], dtype=F) * step
    vol = np.empty((n[0], n[1], n[2]), dtype=F)
    # slab by slab along X keeps memory small
    Y, Z = np.meshgrid(ys, zs, indexing="ij")
    yz = np.stack([Y.ravel(), Z.ravel()], axis=1)
    for i, x in enumerate(xs):
        P = np.empty((yz.shape[0], 3), dtype=F)
        P[:, 0] = x
        P[:, 1:] = yz
        vol[i] = node(P).reshape(n[1], n[2])
    # close the figure where it meets the box floor (the pedestal hides it)
    if vol.min() >= 0:
        return None
    verts, faces, _, _ = marching_cubes(vol, 0.0, spacing=(step, step, step))
    verts = (verts + lo).astype(F)
    return verts, faces.astype(np.int64)


def field_normals(node, verts, eps=0.0015):
    e = np.eye(3, dtype=F) * eps
    g = np.stack([node(verts + e[i]) - node(verts - e[i]) for i in range(3)], axis=1)
    g /= np.maximum(length(g), 1e-9)[:, None]
    return g.astype(F)


def basis(direction, ref=(1, 0, 0)):
    """A rotation whose local +Y runs along direction, with local +X as close to ref as possible."""
    y = v3(direction)
    y = y / np.linalg.norm(y)
    r = v3(ref)
    x = r - (r @ y) * y
    if np.linalg.norm(x) < 1e-6:
        x = np.cross(y, v3((0, 0, 1)))
    x = x / np.linalg.norm(x)
    z = np.cross(x, y)
    return np.stack([x, y, z], axis=1).astype(F)


def place(node, pos, R):
    """Put a node at pos with rotation matrix R (columns = local axes in world space)."""
    pos = v3(pos)
    R = np.asarray(R, dtype=F)

    def fn(P):
        return node(((P - pos) @ R).astype(F))

    return Node(fn, R @ node.center + pos, node.radius)


def spindle(a, b, w, t, ref=(1, 0, 0)):
    """An ellipsoid stretched from a to b: half-width w along ref, half-thickness t across (wings, tails, feathers, ears)."""
    a, b = v3(a), v3(b)
    d = b - a
    L = float(np.linalg.norm(d))
    return place(ellipsoid((0, 0, 0), (w, L / 2, t)), (a + b) / 2, basis(d, ref))
