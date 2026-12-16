"""The fairy figures. Each function returns {material: distance field} (body, brass, dark, lacquer) and may
set "_box" to the meshing bounds. Names become model ids (underscores turn into hyphens).
Read the matching render in site/art/pieces/ before changing a figure: the models follow them."""
import math

import numpy as np

from sdf import (  # noqa: F401
    box, capsule, chain, cylinder, displace, ellipsoid, extrude, intersect, mirror_x, revolve, round_cone,
    shell, smooth, sphere, subtract, torus, transform, union,
)
from sdf import Node, basis, place, spindle  # noqa: E402,F401
from sculpt_kit import beard, bust_body, eye_pair, fbm, feathers, fur, head, head_eyes, model, noise, plinth, ripples, scales  # noqa: F401

PI = math.pi


# ================================================================ animals
@model
def camel():
    legs = []
    for x, z, s in ((0.045, 0.11, 1), (-0.045, 0.11, 1), (0.045, -0.11, -1), (-0.045, -0.11, -1)):
        legs.append(chain([(x, 0.012, z + 0.01 * s), (x, 0.1, z), (x * 1.05, 0.13, z - 0.004 * s), (x * 1.1, 0.24, z * 0.95)],
                          [0.017, 0.016, 0.021, 0.034], 0.01))
    hooves = mirror_x(union(ellipsoid((0.045, 0.012, 0.12), (0.022, 0.014, 0.028)), ellipsoid((0.045, 0.012, -0.1), (0.022, 0.014, 0.028))))
    body = ellipsoid((0, 0.27, 0), (0.074, 0.072, 0.15))
    humps = union(ellipsoid((0, 0.335, 0.065), (0.05, 0.06, 0.05)), ellipsoid((0, 0.335, -0.065), (0.05, 0.06, 0.05)))
    neck = chain([(0, 0.27, 0.12), (0, 0.255, 0.19), (0, 0.29, 0.245), (0, 0.37, 0.26), (0, 0.42, 0.262)],
                 [0.045, 0.034, 0.027, 0.025, 0.024], 0.02)
    hd = smooth(0.02, ellipsoid((0, 0.44, 0.275), (0.026, 0.029, 0.04)),
                round_cone((0, 0.44, 0.29), (0, 0.425, 0.33), 0.022, 0.017),
                mirror_x(round_cone((0.017, 0.46, 0.26), (0.028, 0.485, 0.25), 0.008, 0.004)))
    tail = chain([(0, 0.29, -0.145), (0, 0.24, -0.16), (0, 0.2, -0.158)], [0.012, 0.01, 0.006])
    b = smooth(0.03, body, humps, neck, *legs)
    b = smooth(0.012, b, hd, tail, hooves, plinth(0.15))
    b = displace(b, fur(140), 0.0012)
    # a saddle cloth between the humps, and its fringe
    cloth = intersect(shell(ellipsoid((0, 0.27, 0), (0.082, 0.08, 0.158)), 0.004), box((0, 0.24, 0), (0.2, 0.1, 0.035), 0.01))
    trim = intersect(shell(ellipsoid((0, 0.27, 0), (0.086, 0.084, 0.162)), 0.003), box((0, 0.185, 0), (0.2, 0.012, 0.038), 0.004))
    eyes = eye_pair(0.022, 0.452, 0.29, 0.006)
    tassels = union(*[sphere((sx * 0.082, 0.17, z), 0.008) for sx in (-1, 1) for z in (-0.03, 0.0, 0.03)])
    return {"body": smooth(0.004, b, displace(cloth, lambda P: np.sin(P[:, 2] * 300), 0.001)), "brass": union(trim, tassels), "dark": eyes,
            "_box": ((-0.22, -0.02, -0.22), (0.22, 0.52, 0.36))}


@model
def duck():
    body = ellipsoid((0, 0.11, -0.01), (0.105, 0.085, 0.15))
    tail = round_cone((0, 0.12, -0.11), (0, 0.175, -0.195), 0.05, 0.01)
    chest = ellipsoid((0, 0.13, 0.08), (0.075, 0.075, 0.07))
    neck = round_cone((0, 0.15, 0.08), (0, 0.255, 0.1), 0.05, 0.04)
    hd = ellipsoid((0, 0.285, 0.105), (0.05, 0.052, 0.06))
    bill = smooth(0.01, ellipsoid((0, 0.265, 0.165), (0.03, 0.012, 0.045)), ellipsoid((0, 0.275, 0.145), (0.026, 0.016, 0.03)))
    wing = transform(displace(ellipsoid((0, 0, 0), (0.03, 0.065, 0.12)), feathers(80), 0.002), (0.088, 0.135, -0.03), (0.15, 0, 0.12))
    b = smooth(0.035, body, tail, chest, neck)
    b = smooth(0.02, b, hd, mirror_x(wing), plinth(0.13))
    b = smooth(0.006, b, bill)
    return {"body": b, "dark": eye_pair(0.038, 0.297, 0.14, 0.008), "_box": ((-0.16, -0.02, -0.24), (0.16, 0.36, 0.24))}


def whale_body(length=0.42, girth=0.075, head=1.0, jaw=False):
    """A whale lying along +Z, centred on the origin: tapering body, tail stock and flukes."""
    L = length
    b = chain([(0, 0, L * 0.5), (0, 0.004, L * 0.36), (0, 0.002, L * 0.1), (0, -0.004, -L * 0.18), (0, 0.0, -L * 0.38), (0, 0.01, -L * 0.5)],
              [girth * 0.55 * head, girth * 0.95, girth, girth * 0.75, girth * 0.32, girth * 0.16], 0.03)
    flukes = extrude([(0, 0.02), (0.1, -0.035), (0.13, -0.07), (0.08, -0.055), (0.0, -0.03), (-0.08, -0.055), (-0.13, -0.07), (-0.1, -0.035)],
                     0.014, 0.006, c=(0, 0.012, -L * 0.5), rot=(PI / 2, 0, 0))
    return smooth(0.02, b, flukes)


def whale_mount(top):
    """A wave rising from the plinth to hold a whale up."""
    w = smooth(0.04, plinth(0.13, 0.03),
               round_cone((0, 0.02, 0), (0, top, 0.0), 0.07, 0.035),
               ellipsoid((0.02, 0.06, 0.03), (0.07, 0.04, 0.06)), ellipsoid((-0.03, 0.04, -0.03), (0.06, 0.035, 0.05)))
    return displace(w, ripples(1, 90), 0.003)


@model
def killer_whale():
    L = 0.44
    w = whale_body(L, 0.07, 1.1)
    dorsal = extrude([(0, 0), (0.06, 0), (0.02, 0.16), (-0.005, 0.155)], 0.016, 0.006, c=(0, 0.05, 0.02), rot=(0, -PI / 2, 0))
    flipper = transform(ellipsoid((0, 0, 0), (0.06, 0.008, 0.035)), (0.075, -0.035, L * 0.2), (0, 0.3, -0.5))
    w = smooth(0.015, w, dorsal, mirror_x(flipper))
    w = transform(w, (0, 0.36, 0.02), (-0.75, 0, 0))  # leaping, nose up
    body = smooth(0.03, w, whale_mount(0.26))
    eyes = mirror_x(transform(sphere((0.05, 0.012, 0.16), 0.008), (0, 0.36, 0.02), (-0.75, 0, 0)))
    return {"body": body, "dark": eyes, "_box": ((-0.2, -0.02, -0.3), (0.2, 0.68, 0.32))}


@model
def ferz():
    b = bust_body(1.05, 1.0, 0.32, robe=fbm(50, 2, (2, 0.3, 1)))
    h = head((0, 0.445, 0.015), 0.082)
    wrap = lambda P: np.sin((P[:, 1] * 2.2 + np.arctan2(P[:, 0], P[:, 2]) * 0.035) * 95)
    turban = displace(ellipsoid((0, 0.52, 0.0), (0.1, 0.07, 0.1)), wrap, 0.0035)
    bd = beard((0, 0.445, 0.015), 0.058, 0.08, r=0.082)
    body = smooth(0.02, b, h)
    body = smooth(0.008, body, turban, bd)
    crown = union(revolve([(0, 0.56), (0.05, 0.56), (0.056, 0.6), (0.04, 0.585), (0.0, 0.59)]),
                  *[sphere((0.05 * math.cos(a), 0.605, 0.05 * math.sin(a)), 0.009) for a in np.linspace(0, 2 * PI, 8, endpoint=False)])
    jewel = sphere((0, 0.53, 0.1), 0.014)
    plume = round_cone((0, 0.545, 0.095), (0.0, 0.63, 0.07), 0.009, 0.003)
    clasp = sphere((0, 0.3, 0.095), 0.013)
    return {"body": body, "brass": union(crown, jewel, plume, clasp), "dark": eye_pair(0.028, 0.458, 0.077, 0.008),
            "_box": ((-0.2, -0.02, -0.15), (0.2, 0.66, 0.16))}


@model
def fox():
    haunch = ellipsoid((0, 0.085, -0.04), (0.075, 0.08, 0.085))
    chest = transform(ellipsoid((0, 0, 0), (0.05, 0.11, 0.055)), (0, 0.19, 0.03), (0.25, 0, 0))
    legs = mirror_x(capsule((0.028, 0.17, 0.06), (0.028, 0.012, 0.085), 0.015))
    paws = mirror_x(ellipsoid((0.028, 0.01, 0.095), (0.017, 0.012, 0.024)))
    hd = ellipsoid((0, 0.325, 0.05), (0.048, 0.044, 0.048))
    cheeks = mirror_x(ellipsoid((0.03, 0.31, 0.05), (0.025, 0.025, 0.03)))
    snout = round_cone((0, 0.318, 0.08), (0, 0.302, 0.145), 0.028, 0.009)
    ears = mirror_x(round_cone((0.026, 0.355, 0.035), (0.038, 0.43, 0.025), 0.022, 0.003))
    ears = subtract(ears, mirror_x(round_cone((0.026, 0.36, 0.05), (0.037, 0.42, 0.034), 0.011, 0.002)))
    tail = chain([(0.05, 0.06, -0.1), (0.1, 0.035, -0.02), (0.085, 0.03, 0.08), (0.03, 0.025, 0.13)], [0.035, 0.045, 0.034, 0.014], 0.02)
    b = smooth(0.035, haunch, chest)
    b = smooth(0.015, b, legs, paws, hd, cheeks, snout, tail, plinth(0.14))
    b = smooth(0.006, b, ears)
    b = displace(b, fur(160), 0.0016)
    return {"body": b, "dark": union(eye_pair(0.021, 0.335, 0.088, 0.007), sphere((0, 0.306, 0.148), 0.008)),
            "_box": ((-0.18, -0.02, -0.2), (0.18, 0.46, 0.2))}


@model
def wolf():
    neck = smooth(0.05, ellipsoid((0, 0.11, -0.01), (0.1, 0.13, 0.09)), revolve([(0, -0.02), (0.11, -0.02), (0.11, 0.01), (0.09, 0.05), (0, 0.05)]))
    tufts = [transform(ellipsoid((0, 0, 0), (0.035, 0.06, 0.025)), (0.1 * math.sin(a), 0.2, 0.08 * math.cos(a) + 0.01), (0.5 * math.cos(a), a, -0.5 * math.sin(a)))
             for a in np.linspace(-1.9, 1.9, 7)]
    ruff = displace(smooth(0.03, neck, *tufts), fur(80), 0.004)
    ruff = subtract(ruff, box((0, -0.5, 0), (1, 0.48, 1)))
    hd = ellipsoid((0, 0.31, 0.03), (0.075, 0.068, 0.075))
    brow = mirror_x(ellipsoid((0.032, 0.335, 0.07), (0.032, 0.02, 0.035)))
    cheeks = mirror_x(ellipsoid((0.058, 0.285, 0.035), (0.035, 0.04, 0.04)))
    snout = smooth(0.015, round_cone((0, 0.3, 0.08), (0, 0.283, 0.185), 0.042, 0.024))
    jaw = round_cone((0, 0.262, 0.07), (0, 0.245, 0.16), 0.03, 0.016)
    ears = mirror_x(round_cone((0.048, 0.355, 0.0), (0.066, 0.445, -0.015), 0.03, 0.004))
    ears = subtract(ears, mirror_x(round_cone((0.05, 0.365, 0.02), (0.065, 0.43, 0.006), 0.015, 0.002)))
    gape = transform(box((0, 0, 0), (0.026, 0.012, 0.06), 0.006), (0, 0.268, 0.15), (-0.18, 0, 0))
    b = smooth(0.03, ruff, hd, cheeks)
    b = smooth(0.012, b, brow, snout, jaw, ears)
    b = subtract(b, gape, 0.004)
    fangs = mirror_x(union(round_cone((0.016, 0.278, 0.17), (0.016, 0.262, 0.172), 0.005, 0.0015),
                           round_cone((0.014, 0.252, 0.155), (0.014, 0.266, 0.157), 0.0045, 0.0015)))
    b = union(displace(b, fur(150), 0.0016), fangs)
    return {"body": b, "dark": union(eye_pair(0.034, 0.326, 0.097, 0.008), sphere((0, 0.293, 0.205), 0.013)),
            "_box": ((-0.18, -0.02, -0.16), (0.18, 0.48, 0.24))}


# ================================================================ people (busts on a stem)
TOP = 0.32                      # shoulder line of bust_body
HC = (0, TOP + 0.13, 0.015)     # head centre
HR = 0.085                      # head radius


def U(*nodes):
    nodes = [n for n in nodes if n is not None]
    return union(*nodes) if nodes else None


def garment(pattern=None, amp=0.0015, region="all", t=0.006, grow=0.0):
    """Clothing or armour over the bust: a shell following chest and shoulders, cut like the bust.
    region: all, back (a cape), shoulders (a short cape)."""
    w = 0.125
    g = 0.006 + grow + t * 0.5
    form = smooth(0.026, ellipsoid((0, TOP - 0.075, 0.0), (w + g, 0.1 + g, 0.066 + g)),
                  ellipsoid((0, TOP - 0.17, 0.0), (w * 0.74 + g, 0.09 + g, 0.06 + g)),
                  mirror_x(capsule((0.03, TOP - 0.022, -0.008), (w * 0.98, TOP - 0.068, -0.012), 0.038 + g)),
                  mirror_x(ellipsoid((w * 0.92, TOP - 0.07, -0.004), (0.036 + g, 0.045 + g, 0.04 + g))),
                  mirror_x(ellipsoid((w * 0.36, TOP - 0.07, 0.03), (w * 0.4 + g, 0.042 + g, 0.04 + g))))
    s_ = form  # solid, so no gap shows between cloth and body at the hems
    s_ = intersect(s_, Node(lambda P: P[:, 1] - (TOP + 0.03), (0, TOP, 0), 1e3))  # open at the neck
    if region == "back":
        s_ = intersect(s_, Node(lambda P: P[:, 2] - 0.02, (0, TOP, 0), 1e3))
    elif region == "shoulders":
        s_ = intersect(s_, Node(lambda P: (TOP - 0.085) - P[:, 1], (0, TOP, 0), 1e3))
    cut = Node(lambda P: (0.075 + 0.6 * P[:, 0] ** 2 + 0.3 * P[:, 2] ** 2) - P[:, 1], (0, 0.1, 0), 1e3)
    s_ = intersect(s_, cut, 0.006)
    if pattern is not None:
        s_ = displace(s_, pattern, amp)
    return s_


def folds(P):
    """Soft vertical folds of cloth."""
    return np.sin(P[:, 0] * 55 + noise(P * 25) * 2.5)


def person(body=(), brass=(), dark=(), lacquer=(), wide=1.0, female=False, beard_=False, robe=None, hair=None, box_=None, k=0.008):
    b = bust_body(wide, 1.0, TOP, robe=robe)
    h = head(HC, HR, female=female)
    whole = smooth(0.02, b, h)
    extra = list(body)
    if beard_:
        extra.append(beard(HC, 0.06, beard_ if isinstance(beard_, float) else 0.07, r=HR))
    if hair is not None:
        extra.append(hair)
    if extra:
        whole = smooth(k, whole, *extra)
    return {"body": whole, "brass": U(*brass), "dark": U(*dark), "lacquer": U(*lacquer),
            "_box": box_ or ((-0.22, -0.02, -0.18), (0.22, 0.74, 0.2)),
            "_opts": {"step": 0.003, "faces": {"body": 40000}}}


def crown(y, r=0.07, points=8, h=0.045):
    band = revolve([(r - 0.008, y), (r + 0.004, y), (r + 0.006, y + 0.022), (r - 0.006, y + 0.022)])
    pts = [round_cone((r * math.cos(a), y + 0.02, r * math.sin(a)), (r * 1.05 * math.cos(a), y + h, r * 1.05 * math.sin(a)), 0.009, 0.004)
           for a in np.linspace(0, 2 * PI, points, endpoint=False)]
    balls = [sphere((r * 1.05 * math.cos(a), y + h + 0.004, r * 1.05 * math.sin(a)), 0.007) for a in np.linspace(0, 2 * PI, points, endpoint=False)]
    return union(band, *pts, *balls)


def helmet_dome(scale=1.12, brim=0.0, cut_face=True, spike=0.0):
    x, y, z = HC
    dome = ellipsoid((x, y + 0.012, z - 0.004), (HR * 0.9 * scale, HR * 1.04 * scale, HR * 1.0 * scale))
    dome = subtract(dome, box((x, y - 0.5 - HR * 0.15, z), (0.5, 0.5, 0.5)))  # open below the brow
    if cut_face:
        dome = subtract(dome, box((x, y - HR * 0.3, z + HR * 0.9), (HR * 0.6, HR * 0.55, HR * 0.5)), 0.01)
    parts = [dome]
    if brim:
        parts.append(cylinder((x, y - HR * 0.15, z), HR * scale + brim, 0.006, rr=0.004))
    if spike:
        parts.append(round_cone((x, y + HR * 1.05 * scale, z - 0.004), (x, y + HR * 1.05 * scale + spike, z - 0.004), 0.016, 0.003))
    return union(*parts)


def spear(x=-0.15, z=0.05, y0=0.0, y1=0.78, tip=0.07, halberd=False):
    y0 = max(y0, 0.1)  # held, its foot clear of the pedestal
    shaft = capsule((x, y0, z), (x, y1, z), 0.0085)
    head_ = extrude([(0, 0), (0.018, 0.02), (0, tip), (-0.018, 0.02)], 0.008, 0.003, c=(x, y1 - 0.005, z), rot=(0, PI / 2, 0))
    parts = [head_]
    if halberd:
        parts.append(extrude([(0, 0.0), (0.06, -0.01), (0.075, 0.03), (0.06, 0.06), (0, 0.045)], 0.007, 0.003, c=(x, y1 - 0.06, z), rot=(0, -PI / 2, 0)))
    return shaft, union(*parts)


def shield(c=(0.07, 0.2, 0.11), r=0.075, tilt=(-0.15, 0.35, 0)):
    disc = revolve([(0, -0.006), (r, -0.006), (r + 0.004, 0.0), (r * 0.7, 0.012), (0.0, 0.016)], c=(0, 0, 0))
    disc = transform(disc, c, (PI / 2 + tilt[0], tilt[1], tilt[2]))
    boss = transform(sphere((0, 0.018, 0), r * 0.22), c, (PI / 2 + tilt[0], tilt[1], tilt[2]))
    rim = transform(torus((0, 0, 0), r, 0.006), c, (PI / 2 + tilt[0], tilt[1], tilt[2]))
    return disc, union(boss, rim)


def hand(c, r=0.022):
    return ellipsoid(c, (r, r * 1.1, r))


@model
def duke():
    x, y, z = HC
    hair = displace(smooth(0.02, ellipsoid((x, y + 0.01, z - 0.012), (HR * 0.95, HR * 1.0, HR * 0.98)),
                           mirror_x(ellipsoid((x + HR * 0.75, y - 0.04, z - 0.01), (0.03, 0.05, 0.05)))), fbm(120, 2), 0.004)
    hair = subtract(hair, box((x, y - 0.03, z + 0.09), (0.06, 0.07, 0.05)), 0.02)
    collar_ = displace(torus((0, TOP - 0.005, 0.0), 0.075, 0.024), fur(110), 0.003)
    return person(body=[collar_], brass=[crown(y + 0.055, 0.068), sphere((0, TOP - 0.06, 0.1), 0.014)], beard_=True, hair=hair)


@model
def duchess():
    x, y, z = HC
    hair = displace(smooth(0.02, ellipsoid((x, y + 0.012, z - 0.012), (HR * 0.95, HR * 1.02, HR * 1.0)),
                           sphere((x, y + 0.05, z - 0.07), 0.05), mirror_x(ellipsoid((x + 0.06, y - 0.03, z - 0.02), (0.03, 0.06, 0.05)))), fbm(130, 2, (1, 0.4, 1)), 0.004)
    hair = subtract(hair, box((x, y - 0.03, z + 0.1), (0.055, 0.075, 0.06)), 0.02)
    neck = capsule((0, TOP, 0.0), (0, TOP + 0.06, 0.008), 0.036)
    gown = garment(folds, 0.0012, "all")
    tiara = union(revolve([(HR * 0.83, y + 0.04), (HR * 0.9, y + 0.04), (HR * 0.86, y + 0.062), (HR * 0.8, y + 0.062)], c=(0, 0, z - 0.008)),
                  sphere((0, y + 0.078, z + 0.055), 0.012))
    necklace = intersect(torus((0, TOP + 0.005, 0.01), 0.05, 0.006, rot=(0.35, 0, 0)), box((0, TOP, 0.06), (0.1, 0.1, 0.06)))
    return person(body=[neck, gown], brass=[tiara, necklace, sphere((0, TOP - 0.02, 0.07), 0.012)], female=True, hair=hair, wide=0.92)


@model
def cardinal():
    x, y, z = HC
    cap = intersect(box((x, y + 0.07, z - 0.005), (0.07, 0.04, 0.07), 0.012), ellipsoid((x, y + 0.04, z), (0.1, 0.09, 0.1)))
    ridges = union(*[box((x + dx, y + 0.115, z), (0.004, 0.022, 0.05), 0.003) for dx in (-0.03, 0.0, 0.03)])
    tuft = sphere((x, y + 0.135, z), 0.016)
    cape = garment(folds, 0.001, "shoulders", t=0.007)
    buttons = union(*[sphere((0, TOP - 0.03 - i * 0.04, 0.088 - i * 0.004), 0.007) for i in range(4)])
    cross = union(box((0, TOP - 0.1, 0.095), (0.007, 0.03, 0.005), 0.002), box((0, TOP - 0.09, 0.095), (0.02, 0.006, 0.005), 0.002))
    chain_ = intersect(torus((0, TOP - 0.03, 0.03), 0.07, 0.004, rot=(0.6, 0, 0)), box((0, 0.3, 0.07), (0.1, 0.1, 0.05)))
    return person(body=[cap, ridges, tuft, cape, buttons], brass=[cross, chain_])


@model
def wazir():
    x, y, z = HC
    wrap = lambda P: np.sin((P[:, 1] * 2.4 + np.arctan2(P[:, 0], P[:, 2]) * 0.03) * 90)
    turban = displace(smooth(0.02, ellipsoid((x, y + 0.075, z - 0.01), (0.092, 0.075, 0.095)), ellipsoid((x, y + 0.13, z - 0.015), (0.06, 0.05, 0.06))), wrap, 0.003)
    scroll = capsule((-0.09, TOP - 0.04, 0.1), (0.07, TOP - 0.07, 0.105), 0.02)
    hands = U(hand((-0.06, TOP - 0.06, 0.11)), hand((0.05, TOP - 0.085, 0.115)))
    return person(body=[turban, scroll, hands], brass=[sphere((x, y + 0.095, z + 0.095), 0.012), torus((-0.09, TOP - 0.04, 0.1), 0.02, 0.004, rot=(0, 0, PI / 2 - 0.1))], beard_=True)


@model
def mann():
    x, y, z = HC
    capp = displace(smooth(0.015, ellipsoid((x, y + 0.04, z - 0.01), (0.088, 0.07, 0.09)), cylinder((x, y + 0.012, z - 0.006), 0.088, 0.012, rr=0.008)), fbm(80, 2), 0.003)
    staff = capsule((0.14, 0.1, 0.06), (0.14, 0.66, 0.07), 0.011)
    knob = sphere((0.14, 0.67, 0.07), 0.02)
    return person(body=[capp, staff, knob, hand((0.13, TOP - 0.02, 0.08))], beard_=0.14)


@model
def khatun():
    x, y, z = HC
    boqta = smooth(0.012, cylinder((x, y + 0.16, z - 0.02), 0.03, 0.12, rr=0.008), cylinder((x, y + 0.29, z - 0.02), 0.05, 0.022, rr=0.012),
                   ellipsoid((x, y + 0.04, z - 0.01), (0.085, 0.065, 0.088)))
    veil = displace(intersect(shell(ellipsoid((x, y - 0.02, z - 0.02), (0.1, 0.12, 0.1)), 0.005), box((x, y - 0.03, z - 0.06), (0.12, 0.09, 0.06))), fbm(70, 2, (1, 0.3, 1)), 0.003)
    hair = ellipsoid((x, y + 0.01, z - 0.01), (HR * 0.93, HR * 0.98, HR * 0.97))
    hair = subtract(hair, box((x, y - 0.03, z + 0.1), (0.055, 0.075, 0.06)), 0.02)
    return person(body=[boqta, veil, hair], brass=[revolve([(0.031, y + 0.1), (0.036, y + 0.1), (0.036, y + 0.11), (0.031, y + 0.11)], c=(x, 0, z - 0.02)),
                                                 sphere((x, y + 0.325, z - 0.02), 0.014)], female=True, wide=0.95)


@model
def kheshig():
    x, y, z = HC
    helm = helmet_dome(1.13, spike=0.07)
    flaps = mirror_x(box((x + 0.075, y - 0.05, z - 0.01), (0.012, 0.045, 0.04), 0.008))
    rim = displace(torus((x, y - HR * 0.1, z), HR * 0.98, 0.016), fur(140), 0.003)
    scales_ = garment(scales(160), 0.002, "all")
    sh, sh_b = shield((0.085, 0.19, 0.105), 0.07)
    return person(body=[rim, flaps, scales_, sh, helm], brass=[sh_b], lacquer=[sphere((x, y + 0.165, z - 0.004), 0.015)], beard_=False)


@model
def steppe_scout():
    x, y, z = HC
    hat = displace(smooth(0.02, ellipsoid((x, y + 0.04, z - 0.01), (0.1, 0.085, 0.1)), torus((x, y - 0.0, z - 0.005), 0.09, 0.022)), fur(120), 0.004)
    hat = subtract(hat, box((x, y - 0.03, z + 0.1), (0.055, 0.06, 0.05)), 0.02)
    # a hawk on the left shoulder
    bird = smooth(0.012, ellipsoid((-0.12, TOP + 0.07, 0.0), (0.03, 0.05, 0.035)), sphere((-0.12, TOP + 0.13, 0.012), 0.024),
                  round_cone((-0.12, TOP + 0.125, 0.034), (-0.12, TOP + 0.11, 0.05), 0.01, 0.003),
                  round_cone((-0.12, TOP + 0.04, -0.02), (-0.12, TOP - 0.01, -0.05), 0.02, 0.008))
    bird = displace(bird, feathers(140), 0.0015)
    coat = garment(folds, 0.0015, "all")
    return person(body=[hat, bird, coat], dark=[sphere((-0.1, TOP + 0.135, 0.03), 0.005)], beard_=True)


def kabuto(horns=True):
    x, y, z = HC
    bowl = ellipsoid((x, y + 0.03, z - 0.01), (0.095, 0.082, 0.1))
    bowl = subtract(bowl, box((x, y - 0.5 + 0.0, z), (0.5, 0.5, 0.5)))
    ribs = displace(bowl, lambda P: np.sin(np.arctan2(P[:, 0], P[:, 2] - z) * 16), 0.002)
    neckguard = intersect(shell(ellipsoid((x, y - 0.01, z - 0.02), (0.13, 0.1, 0.12)), 0.006), box((x, y - 0.045, z - 0.05), (0.15, 0.035, 0.09)))
    fuki = mirror_x(transform(box((0, 0, 0), (0.025, 0.02, 0.006), 0.004), (x + 0.1, y + 0.0, z + 0.05), (0, 0.6, -0.3)))
    brass = []
    if horns:
        brass.append(mirror_x(extrude([(0, 0), (0.02, 0.0), (0.06, 0.09), (0.05, 0.1), (0.008, 0.03)], 0.006, 0.002, c=(x + 0.008, y + 0.05, z + 0.085), rot=(0, 0, 0))))
        brass.append(sphere((x, y + 0.055, z + 0.088), 0.012))
    return [ribs, neckguard, fuki], brass


@model
def shogun_captain():
    body, brass = kabuto(True)
    sode = mirror_x(transform(displace(box((0, 0, 0), (0.05, 0.055, 0.008), 0.004), lambda P: np.sin(P[:, 1] * 160), 0.002), (0.14, TOP - 0.03, 0.0), (0, 0, 0.35)))
    cords = U(*[box((0, TOP - 0.07 - i * 0.025, 0.085), (0.11 - i * 0.008, 0.003, 0.004), 0.002) for i in range(4)])
    return person(body=body + [sode], brass=brass, lacquer=[cords], beard_=False)


@model
def shogun_general():
    body, brass = kabuto(True)
    mask = intersect(ellipsoid((HC[0], HC[1] - 0.04, HC[2] + 0.04), (0.06, 0.045, 0.06)), box((0, HC[1] - 0.06, HC[2] + 0.08), (0.08, 0.035, 0.04)))
    sode = mirror_x(transform(box((0, 0, 0), (0.05, 0.06, 0.008), 0.004), (0.145, TOP - 0.03, 0.0), (0, 0, 0.35)))
    fan = transform(extrude([(0, 0)] + [(0.07 * math.cos(a), 0.07 * math.sin(a)) for a in np.linspace(0.4, PI - 0.4, 9)], 0.006, 0.002), (0.09, TOP - 0.08, 0.11), (0, 0, -0.3))
    return person(body=body + [sode], brass=brass + [fan], dark=[mask], beard_=False)


def corinthian(crest_transverse=False):
    x, y, z = HC
    helm = helmet_dome(1.14, cut_face=False)
    cheek = mirror_x(box((x + 0.05, y - 0.055, z + 0.05), (0.022, 0.04, 0.03), 0.012))
    helm = smooth(0.01, helm, cheek)
    helm = subtract(helm, union(box((x, y - 0.0, z + 0.1), (0.055, 0.016, 0.04), 0.008), box((x, y - 0.06, z + 0.1), (0.016, 0.05, 0.04), 0.006)), 0.006)
    if crest_transverse:
        crest = extrude([(-0.12, 0.0), (-0.1, 0.05), (0.0, 0.07), (0.1, 0.05), (0.12, 0.0)], 0.022, 0.008, c=(x, y + 0.085, z - 0.01))
    else:
        crest = extrude([(-0.11, -0.03), (-0.09, 0.04), (0.0, 0.075), (0.08, 0.04), (0.09, 0.0)], 0.022, 0.008, c=(x, y + 0.085, z - 0.01), rot=(0, PI / 2, 0))
    crest = displace(crest, lambda P: np.sin(P[:, 1] * 300), 0.0015)
    return helm, crest


@model
def spartan_general():
    helm, crest = corinthian(True)
    cape = garment(folds, 0.002, "back", grow=0.006)
    cuirass = garment(lambda P: np.sin(P[:, 1] * 120) * 0.3, 0.002, "all")
    return person(body=[cape, cuirass, helm], brass=[crest])


@model
def soldier():
    helm, crest = corinthian(False)
    sh, sh_b = shield((0.085, 0.2, 0.11), 0.09)
    sp, sp_t = spear(-0.14, 0.05, 0.0, 0.76)
    return person(body=[sh, sp, helm, hand((-0.135, TOP - 0.02, 0.06))], brass=[crest, sh_b, sp_t])


@model
def warlord():
    helm, crest = corinthian(False)
    sh, sh_b = shield((0.09, 0.2, 0.1), 0.085)
    blade = extrude([(-0.012, 0), (0.012, 0), (0.008, 0.22), (0, 0.25), (-0.008, 0.22)], 0.006, 0.002, c=(-0.15, TOP + 0.08, 0.04), rot=(0, 0, 0.25))
    guard = box((-0.135, TOP + 0.075, 0.04), (0.03, 0.006, 0.008), 0.003, rot=(0, 0, 0.25))
    arm = chain([(-0.13, TOP - 0.01, 0.0), (-0.16, TOP + 0.04, 0.03), (-0.14, TOP + 0.07, 0.04)], [0.03, 0.025, 0.022])
    cape = garment(folds, 0.002, "back", grow=0.006)
    return person(body=[sh, arm, cape, helm], brass=[crest, sh_b, blade, guard])


@model
def captain():
    x, y, z = HC
    helm = helmet_dome(1.13, brim=0.012)
    crest = extrude([(-0.08, -0.01), (-0.06, 0.04), (0.0, 0.06), (0.06, 0.04), (0.08, 0.0)], 0.018, 0.007, c=(x, y + 0.09, z - 0.01), rot=(0, PI / 2, 0))
    sh, sh_b = shield((0.09, 0.2, 0.1), 0.085)
    sp, sp_t = spear(-0.14, 0.05, 0.0, 0.8)
    return person(body=[sh, sp, helm, hand((-0.135, TOP - 0.02, 0.06))], brass=[crest, sh_b, sp_t])


@model
def lieutenant():
    helm = helmet_dome(1.12, brim=0.01)
    sh, sh_b = shield((0.09, 0.19, 0.1), 0.07)
    blade = extrude([(-0.01, 0), (0.01, 0), (0.007, 0.16), (0, 0.18), (-0.007, 0.16)], 0.006, 0.002, c=(-0.12, TOP - 0.13, 0.11), rot=(0, 0, -0.7))
    arm = hand((-0.11, TOP - 0.12, 0.11))
    return person(body=[sh, arm, helm], brass=[sh_b, blade])


@model
def sergeant():
    x, y, z = HC
    morion = smooth(0.01, helmet_dome(1.12), revolve([(0, 0), (0.14, 0), (0.15, 0.012), (0.0, 0.008)], c=(x, y - 0.005, z), rot=(0, 0, 0)))
    comb = extrude([(-0.07, 0), (-0.04, 0.05), (0.04, 0.05), (0.07, 0)], 0.01, 0.004, c=(x, y + 0.075, z), rot=(0, PI / 2, 0))
    sp, sp_t = spear(-0.14, 0.05, 0.0, 0.8, halberd=True)
    return person(body=[sp, morion, comb, hand((-0.135, TOP - 0.02, 0.06))], brass=[sp_t], beard_=True)


@model
def bodyguard():
    helm = helmet_dome(1.13, spike=0.05)
    lamellar = garment(lambda P: np.sign(np.sin(P[:, 1] * 140)) * np.abs(np.sin(P[:, 0] * 160)), 0.0018, "all")
    sp, sp_t = spear(-0.14, 0.05, 0.0, 0.78)
    return person(body=[lamellar, sp, helm, hand((-0.135, TOP - 0.02, 0.06))], brass=[sp_t], lacquer=[sphere((HC[0], HC[1] + 0.145, HC[2]), 0.016)])


@model
def janggi_general():
    helm = helmet_dome(1.14, brim=0.01, spike=0.06)
    lamellar = garment(scales(150), 0.002, "all")
    flag = extrude([(0, 0), (0.09, -0.01), (0.08, 0.06), (0.0, 0.07)], 0.006, 0.002, c=(-0.15, 0.62, 0.05), rot=(0, PI / 2 + 0.3, 0))
    pole = capsule((-0.15, 0.1, 0.05), (-0.15, 0.72, 0.05), 0.009)
    return person(body=[lamellar, pole, helm], brass=[], lacquer=[flag, sphere((HC[0], HC[1] + 0.155, HC[2]), 0.016)], beard_=True)


@model
def janggi_guard():
    x, y, z = HC
    gat = union(cylinder((x, y + 0.1, z), 0.05, 0.045, rr=0.01), cylinder((x, y + 0.045, z), 0.15, 0.005, rr=0.004))
    robe = garment(folds, 0.0015, "all")
    sash = intersect(shell(ellipsoid((0, TOP - 0.1, 0.0), (0.145, 0.15, 0.092)), 0.004), box((0, TOP - 0.12, 0.05), (0.2, 0.012, 0.1)))
    return {**person(body=[robe], brass=[sash], dark=[gat], beard_=True), "_box": ((-0.22, -0.02, -0.18), (0.22, 0.74, 0.2))}


@model
def janggi_soldier():
    x, y, z = HC
    hat = revolve([(0, y + 0.13), (0.02, y + 0.125), (0.11, y + 0.03), (0.115, y + 0.02), (0.0, y + 0.03)], c=(x, 0, z))
    sp, sp_t = spear(-0.14, 0.05, 0.0, 0.78)
    return person(body=[hat, sp, hand((-0.135, TOP - 0.02, 0.06))], brass=[sp_t], lacquer=[sphere((x, y + 0.135, z), 0.012)])


@model
def hunter():
    x, y, z = HC
    hood = smooth(0.02, ellipsoid((x, y + 0.01, z - 0.015), (0.1, 0.1, 0.105)), round_cone((x, y + 0.06, z - 0.05), (x, y + 0.02, z - 0.11), 0.05, 0.01))
    hood = subtract(hood, ellipsoid((x, y - 0.02, z + 0.08), (0.06, 0.08, 0.06)), 0.015)
    hood = displace(hood, fbm(70, 2, (1, 0.4, 1)), 0.003)
    bow = intersect(torus((-0.1, TOP + 0.05, 0.05), 0.2, 0.007, rot=(PI / 2, 0, PI / 2)), box((-0.1, TOP + 0.05, 0.12), (0.05, 0.24, 0.07)))
    string = capsule((-0.1, TOP - 0.13, 0.11), (-0.1, TOP + 0.23, 0.11), 0.0025)
    quiver = capsule((0.08, TOP - 0.05, -0.09), (0.12, TOP + 0.12, -0.1), 0.025)
    arrows = U(*[capsule((0.12 + d, TOP + 0.1, -0.1), (0.13 + d, TOP + 0.17, -0.1), 0.006) for d in (-0.012, 0.0, 0.012)])
    return person(body=[hood, quiver, arrows], brass=[bow, string])


@model
def withdrawer():
    x, y, z = HC
    hood = smooth(0.02, ellipsoid((x, y + 0.015, z - 0.01), (0.105, 0.11, 0.11)), round_cone((x, y + 0.08, z - 0.02), (x, y + 0.12, z - 0.07), 0.04, 0.01))
    hood = subtract(hood, ellipsoid((x, y - 0.02, z + 0.085), (0.06, 0.085, 0.06)), 0.015)
    cloak = garment(folds, 0.003, "all", grow=0.008)
    arm = chain([(0.12, TOP - 0.02, 0.02), (0.14, TOP + 0.06, 0.08), (0.12, TOP + 0.13, 0.1)], [0.035, 0.028, 0.024])
    palm = ellipsoid((0.115, TOP + 0.16, 0.105), (0.022, 0.03, 0.01))
    return person(body=[hood, cloak, arm, palm])


@model
def wizard():
    x, y, z = HC
    hat = smooth(0.01, cylinder((x, y + 0.04, z), 0.12, 0.006, rr=0.005),
                 round_cone((x, y + 0.05, z), (x - 0.02, y + 0.27, z - 0.04), 0.085, 0.006))
    hat = displace(hat, fbm(60, 2), 0.002)
    staff = capsule((-0.14, 0.1, 0.06), (-0.14, 0.7, 0.06), 0.011)
    return person(body=[hat, staff, hand((-0.13, TOP - 0.01, 0.07))], brass=[sphere((-0.14, 0.72, 0.06), 0.026)], beard_=0.17,
                  box_=((-0.22, -0.02, -0.18), (0.22, 0.8, 0.2)))


@model
def jester():
    x, y, z = HC
    capb = ellipsoid((x, y + 0.03, z - 0.01), (0.092, 0.075, 0.095))
    horns = [chain([(x + sx * 0.04, y + 0.07, z - 0.005), (x + sx * 0.11, y + 0.13, z), (x + sx * 0.15, y + 0.09, z + 0.01)], [0.035, 0.02, 0.01], 0.015) for sx in (-1, 1)]
    mid = chain([(x, y + 0.08, z - 0.02), (x, y + 0.16, z - 0.05), (x, y + 0.14, z - 0.1)], [0.03, 0.018, 0.009], 0.015)
    cap = smooth(0.015, capb, *horns, mid)
    collar_ = U(*[transform(ellipsoid((0, 0, 0), (0.035, 0.012, 0.03)), (0.11 * math.sin(a), TOP + 0.0, 0.085 * math.cos(a)), (0, a, 0)) for a in np.linspace(-2.2, 2.2, 8)])
    bells = U(sphere((x + 0.155, y + 0.08, z + 0.01), 0.014), sphere((x - 0.155, y + 0.08, z + 0.01), 0.014), sphere((x, y + 0.13, z - 0.11), 0.014))
    return person(body=[cap, collar_], brass=[bells])


@model
def shaman():
    x, y, z = HC
    band = cylinder((x, y + 0.035, z - 0.005), 0.086, 0.016, rr=0.008)
    feathers_ = [transform(displace(ellipsoid((0, 0.06, 0), (0.016, 0.065, 0.006)), lambda P: np.abs(np.sin(P[:, 1] * 200)), 0.0015),
                           (x + 0.085 * math.sin(a), y + 0.06, z - 0.005 + 0.085 * math.cos(a)), (-0.35 * math.cos(a), a, 0.35 * math.sin(a)))
                 for a in np.linspace(-1.6, 1.6, 9)]
    staff = capsule((0.14, 0.1, 0.06), (0.14, 0.62, 0.06), 0.01)
    beads = U(*[sphere((0.09 * math.sin(a), TOP - 0.01, 0.07 * math.cos(a) + 0.01), 0.01) for a in np.linspace(-1.2, 1.2, 9)])
    return person(body=[*feathers_, staff, hand((0.13, TOP - 0.01, 0.07))], brass=[band, beads, sphere((0.14, 0.64, 0.06), 0.028)])


@model
def chak_pawn():
    x, y, z = HC
    tiers = [box((x, y + 0.06 + i * 0.03, z - 0.01), (0.11 - i * 0.017, 0.014, 0.085 - i * 0.01), 0.006) for i in range(5)]
    ear = mirror_x(cylinder((x + 0.088, y - 0.01, z), 0.024, 0.006, rot=(0, 0, PI / 2), rr=0.004))
    sh, sh_b = shield((-0.085, 0.2, 0.1), 0.075, tilt=(-0.15, -0.35, 0))
    return person(body=[*tiers, sh], brass=[ear, sh_b], wide=1.05)


# ================================================================ birds (on a stem)
def perch():
    return displace(smooth(0.03, plinth(0.1, 0.03), ellipsoid((0, 0.03, 0), (0.07, 0.035, 0.06))), fbm(40, 2), 0.003)


def soft_feathers(P):
    # shallow overlapping scallops for wing and back plumage
    row = np.floor(P[:, 1] * 90)
    return np.abs(np.sin(P[:, 2] * 110 + row * 1.9)) * 0.5 + (P[:, 1] * 90 - row) * 0.5


def bird(chest=(0, 0.24, 0.02), rump=(0, 0.1, -0.04), r=(0.056, 0.036), head_c=(0, 0.315, 0.035), head_r=0.036, beak="hook",
         tail_to=(0, 0.02, -0.13), tail_w=0.032, wings=True, legs=True, crest=None, neck=None, perch_=True):
    body = smooth(0.03, round_cone(chest, rump, r[0], r[1]), ellipsoid((chest[0], chest[1] - 0.02, chest[2] + 0.012), (r[0] * 0.95, r[0] * 1.2, r[0] * 0.95)))
    hd = ellipsoid(head_c, (head_r * 0.92, head_r, head_r * 1.08))
    neck_pts = [chest] + (neck or []) + [head_c]
    nk = chain(neck_pts, [r[0] * 0.75] + [head_r * 0.8] * len(neck or []) + [head_r * 0.85], 0.02)
    parts = [body, nk, hd]
    tail = spindle(rump, tail_to, tail_w, 0.007)
    parts.append(displace(tail, lambda P: np.abs(np.sin(P[:, 0] * 280)), 0.0012))
    if wings:
        sh = (r[0] * 0.75, chest[1] + 0.005, chest[2] - 0.01)
        tip = (r[1] * 0.4, rump[1] - 0.02, rump[2] - 0.07)
        w = displace(spindle(sh, tip, 0.006, 0.035, ref=(1, 0, 0)), soft_feathers, 0.0016)
        # the wing lies against the body: thin across x, broad front to back
        w = displace(place(ellipsoid((0, 0, 0), (0.012, math.dist(sh, tip) / 2, r[0] * 0.75)), np.add(sh, tip) / 2, basis(np.subtract(tip, sh), (1, 0, 0))), soft_feathers, 0.0016)
        parts.append(mirror_x(w))
    if legs:
        for sx in (-1, 1):
            parts.append(capsule((sx * 0.018, rump[1], rump[2] + 0.03), (sx * 0.02, 0.035, rump[2] + 0.04), 0.008))
            parts.append(ellipsoid((sx * 0.02, 0.034, rump[2] + 0.055), (0.013, 0.008, 0.024)))
    if crest is not None:
        parts.append(crest)
    b = smooth(0.016, *parts)
    hx, hy, hz = head_c
    if beak == "hook":
        bk = smooth(0.004, round_cone((hx, hy - head_r * 0.1, hz + head_r * 0.75), (hx, hy - head_r * 0.35, hz + head_r * 1.35), head_r * 0.36, head_r * 0.13),
                    round_cone((hx, hy - head_r * 0.35, hz + head_r * 1.35), (hx, hy - head_r * 0.8, hz + head_r * 1.32), head_r * 0.13, head_r * 0.04))
        brow = mirror_x(ellipsoid((hx + head_r * 0.45, hy + head_r * 0.35, hz + head_r * 0.6), (head_r * 0.35, head_r * 0.14, head_r * 0.3)))
        b = smooth(0.006, b, brow)
    elif beak == "long":
        bk = round_cone((hx, hy, hz + head_r * 0.7), (hx, hy - 0.012, hz + head_r * 3.4), head_r * 0.28, head_r * 0.05)
    else:
        bk = round_cone((hx, hy - head_r * 0.1, hz + head_r * 0.75), (hx, hy - head_r * 0.3, hz + head_r * 1.4), head_r * 0.3, head_r * 0.07)
    b = smooth(0.005, b, bk)
    if perch_:
        b = smooth(0.025, b, perch())
    eyes = mirror_x(sphere((hx + head_r * 0.6, hy + head_r * 0.18, hz + head_r * 0.62), head_r * 0.15))
    return b, eyes


def spread_wing(root, span=0.2, rise=0.95, sweep=0.35, n=9):
    """A raised wing on the right, facing forward: an arm along the leading edge, coverts, and a fan of
    broad overlapping flight feathers."""
    rx, ry, rz = root
    elbow = (rx + span * 0.45 * math.cos(rise * 0.6), ry + span * 0.45 * math.sin(rise * 0.6) + 0.02, rz - 0.02)
    wrist = (rx + span * 0.8 * math.cos(rise), ry + span * 0.8 * math.sin(rise) + 0.04, rz - 0.05)
    parts = [chain([root, elbow, wrist], [0.028, 0.02, 0.014], 0.012)]

    def feather(a, b, w, t=0.006):
        d = np.subtract(b, a)
        return spindle(a, b, w, t, ref=(-d[1], d[0], 0))

    feathers_ = []
    for i in range(n):
        t = i / (n - 1)
        base = (rx + (wrist[0] - rx) * (1 - t * 0.9), ry + (wrist[1] - ry) * (1 - t * 0.9), rz - 0.04 - t * 0.02)
        ang = rise + 0.2 - t * (rise + 0.75)
        L = span * (0.6 - 0.25 * t)
        tip = (base[0] + L * math.cos(ang), base[1] + L * math.sin(ang), base[2] - sweep * L * 0.3)
        feathers_.append(feather(base, tip, 0.03))
    fan = displace(smooth(0.006, *feathers_), lambda P: np.abs(np.sin(np.arctan2(P[:, 1] - ry, P[:, 0] - rx) * 60)), 0.0015)
    cov = displace(feather(root, ((elbow[0] + wrist[0]) / 2, (elbow[1] + wrist[1]) / 2 - 0.035, rz - 0.035), 0.05, 0.011), soft_feathers, 0.0015)
    return smooth(0.012, smooth(0.01, parts[0], cov), fan)


@model
def falcon():
    b, e = bird(chest=(0, 0.25, 0.015), rump=(0, 0.11, -0.035), r=(0.055, 0.035), head_c=(0, 0.325, 0.03), head_r=0.038, beak="hook", tail_to=(0, 0.02, -0.11))
    return {"body": b, "dark": e, "_box": ((-0.16, -0.02, -0.18), (0.16, 0.42, 0.16))}


@model
def imperial_eagle():
    b, e = bird(chest=(0, 0.25, 0.02), rump=(0, 0.11, -0.03), r=(0.06, 0.038), head_c=(0, 0.33, 0.04), head_r=0.04, beak="hook", tail_to=(0, 0.02, -0.12), wings=False)
    w = spread_wing((0.04, 0.26, -0.02), 0.23, 0.55)
    b = smooth(0.012, b, mirror_x(w))
    return {"body": b, "dark": e, "_box": ((-0.26, -0.02, -0.2), (0.26, 0.5, 0.16))}


@model
def anqa():
    crest = displace(spindle((0, 0.36, 0.05), (0, 0.42, -0.02), 0.025, 0.006, ref=(0, 0, 1)), lambda P: np.abs(np.sin(P[:, 2] * 260)), 0.002)
    b, e = bird(chest=(0, 0.22, 0.04), rump=(0, 0.09, -0.05), r=(0.06, 0.045), head_c=(0, 0.34, 0.07), head_r=0.036, beak="hook", tail_to=(0, 0.04, -0.2),
                tail_w=0.04, wings=False, neck=[(0, 0.28, 0.05)], crest=crest)
    w = spread_wing((0.04, 0.23, -0.02), 0.22, 0.85, sweep=0.8)
    b = smooth(0.012, b, mirror_x(w))
    return {"body": b, "dark": e, "_box": ((-0.26, -0.02, -0.26), (0.26, 0.52, 0.16))}


@model
def crane():
    b, e = bird(chest=(0, 0.27, 0.02), rump=(0, 0.25, -0.08), r=(0.048, 0.04), head_c=(0, 0.54, 0.045), head_r=0.022, beak="long",
                tail_to=(0, 0.2, -0.15), tail_w=0.035, neck=[(0, 0.33, 0.04), (0, 0.42, 0.0), (0, 0.5, 0.02)], legs=False)
    legs = mirror_x(union(capsule((0.018, 0.25, -0.03), (0.02, 0.04, -0.01), 0.008), ellipsoid((0.02, 0.035, 0.01), (0.012, 0.007, 0.028))))
    return {"body": smooth(0.012, b, legs), "dark": e, "_box": ((-0.14, -0.02, -0.2), (0.14, 0.6, 0.18))}


@model
def pheasant():
    crest = chain([(0, 0.335, 0.06), (0, 0.36, 0.035), (0, 0.355, 0.005)], [0.009, 0.007, 0.003])
    b, e = bird(chest=(0, 0.23, 0.05), rump=(0, 0.17, -0.04), r=(0.048, 0.035), head_c=(0, 0.31, 0.07), head_r=0.03, beak="short", tail_to=(0, -0.05, -0.27),
                tail_w=0.022, crest=crest)
    return {"body": b, "dark": e, "_box": ((-0.14, -0.06, -0.32), (0.14, 0.4, 0.16))}


@model
def quetzal():
    crest = displace(ellipsoid((0, 0.35, 0.03), (0.012, 0.035, 0.04)), lambda P: np.sin(P[:, 2] * 300), 0.002)
    b, e = bird(chest=(0, 0.24, 0.02), rump=(0, 0.13, -0.04), r=(0.05, 0.034), head_c=(0, 0.315, 0.035), head_r=0.034, beak="short", tail_to=(0, 0.06, -0.1),
                tail_w=0.02, crest=crest)
    plumes = U(*[chain([(dx, 0.12, -0.06), (dx * 2, 0.06, -0.11), (dx * 2.6, 0.0, -0.1), (dx * 2.6, -0.02, -0.06)], [0.012, 0.01, 0.008, 0.005]) for dx in (-0.015, 0.015)])
    return {"body": smooth(0.01, b, plumes), "dark": e, "_box": ((-0.14, -0.05, -0.2), (0.14, 0.42, 0.16))}


def quail(facing):
    plume = chain([(0, 0.32, 0.04), (0, 0.365, 0.045), (0, 0.375, 0.075), (0, 0.355, 0.09)], [0.008, 0.007, 0.007, 0.011])
    b, e = bird(chest=(0, 0.2, 0.03), rump=(0, 0.15, -0.05), r=(0.075, 0.06), head_c=(0, 0.29, 0.05), head_r=0.038, beak="short", tail_to=(0, 0.13, -0.13),
                tail_w=0.025, crest=plume, legs=True)
    return {"body": transform(b, (0, 0, 0), (0, facing, 0)), "dark": transform(e, (0, 0, 0), (0, facing, 0)), "_box": ((-0.16, -0.02, -0.17), (0.16, 0.42, 0.17))}


@model
def quail_left():
    return quail(-0.5)


@model
def quail_right():
    return quail(0.5)


# ================================================================ whales
@model
def blue_whale():
    w = whale_body(0.5, 0.06, 0.9)
    w = displace(w, lambda P: np.where(P[:, 1] < -0.01, np.sin(P[:, 0] * 400), 0), 0.0015)
    flip = mirror_x(transform(ellipsoid((0, 0, 0), (0.05, 0.007, 0.022)), (0.06, -0.025, 0.1), (0, 0.4, -0.4)))
    dorsal = extrude([(0, 0), (0.03, 0), (0.0, 0.025)], 0.01, 0.004, c=(0, 0.045, -0.12), rot=(0, -PI / 2, 0))
    w = transform(smooth(0.012, w, flip, dorsal), (0, 0.27, 0), (0.12, 0, 0))
    return {"body": smooth(0.03, w, whale_mount(0.2)), "dark": mirror_x(sphere((0.045, 0.255, 0.18), 0.006)), "_box": ((-0.18, -0.02, -0.32), (0.18, 0.4, 0.32))}


@model
def grey_whale():
    w = whale_body(0.46, 0.07, 1.0)
    w = displace(w, fbm(55, 2), 0.0018)
    flip = mirror_x(transform(ellipsoid((0, 0, 0), (0.05, 0.008, 0.025)), (0.065, -0.03, 0.09), (0, 0.4, -0.4)))
    w = transform(smooth(0.012, w, flip), (0, 0.24, 0), (0.05, 0, 0))
    return {"body": smooth(0.03, w, whale_mount(0.17)), "dark": mirror_x(sphere((0.052, 0.225, 0.17), 0.006)), "_box": ((-0.2, -0.02, -0.3), (0.2, 0.38, 0.3))}


@model
def humpback():
    L = 0.42
    w = whale_body(L, 0.072, 1.0)
    w = displace(w, lambda P: np.where(P[:, 1] < -0.02, np.sin(P[:, 0] * 380), 0), 0.002)
    flip = mirror_x(transform(ellipsoid((0, 0, 0), (0.13, 0.008, 0.028)), (0.12, -0.02, L * 0.18), (0, 0.5, 0.5)))
    w = transform(smooth(0.012, w, flip), (0, 0.38, 0.0), (-1.05, 0, 0))
    return {"body": smooth(0.03, w, whale_mount(0.25)), "dark": mirror_x(transform(sphere((0.05, 0.0, 0.16), 0.007), (0, 0.38, 0.0), (-1.05, 0, 0))),
            "_box": ((-0.24, -0.02, -0.3), (0.24, 0.74, 0.3))}


@model
def narwhal():
    w = whale_body(0.4, 0.065, 1.0)
    tusk = displace(round_cone((0, 0.01, 0.2), (0, 0.04, 0.46), 0.012, 0.003), lambda P: np.sin(np.arctan2(P[:, 0], P[:, 1] - 0.02) * 2 + P[:, 2] * 260), 0.0015)
    flip = mirror_x(transform(ellipsoid((0, 0, 0), (0.045, 0.007, 0.02)), (0.06, -0.025, 0.09), (0, 0.4, -0.4)))
    w = transform(smooth(0.012, w, flip, tusk), (0, 0.25, -0.06), (0.1, 0, 0))
    return {"body": smooth(0.03, w, whale_mount(0.18)), "dark": mirror_x(sphere((0.048, 0.245, 0.09), 0.006)), "_box": ((-0.18, -0.02, -0.34), (0.18, 0.4, 0.44))}


# ================================================================ more animals
@model
def lion():
    haunch = ellipsoid((0, 0.09, -0.05), (0.085, 0.085, 0.095))
    chest = transform(ellipsoid((0, 0, 0), (0.065, 0.115, 0.07)), (0, 0.19, 0.03), (0.2, 0, 0))
    legs = mirror_x(capsule((0.035, 0.17, 0.07), (0.035, 0.014, 0.09), 0.022))
    paws = mirror_x(ellipsoid((0.035, 0.014, 0.105), (0.024, 0.016, 0.03)))
    yc = 0.3
    petals = lambda P: np.sin(np.arctan2(P[:, 1] - yc, P[:, 0]) * 7 + noise(P * 30) * 3) * 0.5 + noise(P * 70) * 0.5
    mane = displace(ellipsoid((0, yc, 0.03), (0.115, 0.12, 0.08)), petals, 0.009)
    mane = smooth(0.03, mane, displace(ellipsoid((0, 0.22, 0.04), (0.07, 0.09, 0.06)), petals, 0.006))
    face = smooth(0.015, ellipsoid((0, yc, 0.1), (0.06, 0.064, 0.05)),
                  ellipsoid((0, yc - 0.034, 0.138), (0.042, 0.032, 0.034)),
                  round_cone((0, yc + 0.014, 0.12), (0, yc - 0.014, 0.16), 0.018, 0.023),
                  mirror_x(ellipsoid((0.023, yc + 0.025, 0.128), (0.023, 0.01, 0.016))))
    chin = ellipsoid((0, yc - 0.064, 0.125), (0.025, 0.016, 0.022))
    ears = mirror_x(sphere((0.058, yc + 0.058, 0.08), 0.018))
    tail = chain([(0.06, 0.04, -0.12), (0.11, 0.025, -0.02), (0.1, 0.02, 0.08), (0.07, 0.03, 0.11)], [0.012, 0.011, 0.01, 0.018], 0.01)
    b = smooth(0.035, haunch, chest)
    b = smooth(0.015, b, legs, paws, tail, plinth(0.15))
    b = displace(b, fur(170), 0.0012)
    b = smooth(0.02, b, mane)
    b = smooth(0.008, b, face, chin, ears)
    return {"body": b, "dark": union(eye_pair(0.025, yc + 0.014, 0.142, 0.008), sphere((0, yc - 0.014, 0.166), 0.011)), "_box": ((-0.18, -0.02, -0.2), (0.18, 0.46, 0.22))}


@model
def jaguar():
    haunch = ellipsoid((0, 0.085, -0.05), (0.08, 0.08, 0.09))
    chest = transform(ellipsoid((0, 0, 0), (0.06, 0.11, 0.065)), (0, 0.18, 0.03), (0.2, 0, 0))
    legs = mirror_x(capsule((0.034, 0.16, 0.07), (0.034, 0.014, 0.09), 0.021))
    paws = mirror_x(ellipsoid((0.034, 0.014, 0.105), (0.024, 0.016, 0.03)))
    hd = ellipsoid((0, 0.3, 0.06), (0.066, 0.05, 0.056))
    muzzle = smooth(0.012, ellipsoid((0, 0.283, 0.105), (0.042, 0.028, 0.03)), mirror_x(ellipsoid((0.022, 0.282, 0.118), (0.022, 0.018, 0.018))))
    jaw = transform(ellipsoid((0, 0, 0), (0.03, 0.013, 0.035)), (0, 0.238, 0.1), (0.35, 0, 0))
    gape = transform(box((0, 0, 0), (0.026, 0.016, 0.045), 0.008), (0, 0.258, 0.13), (0.1, 0, 0))
    ears = mirror_x(transform(ellipsoid((0, 0, 0), (0.022, 0.018, 0.008)), (0.058, 0.332, 0.04), (0, 0, -0.6)))
    tail = chain([(0.06, 0.04, -0.12), (0.12, 0.03, -0.02), (0.1, 0.025, 0.08)], [0.014, 0.012, 0.01], 0.01)
    rosettes = lambda P: np.clip(np.abs(noise(P * 70)) * 3 - 0.4, -1, 1)
    b = smooth(0.035, haunch, chest)
    b = smooth(0.015, b, legs, paws, tail, hd, muzzle, jaw, ears, plinth(0.15))
    b = subtract(b, gape, 0.004)
    b = displace(b, rosettes, -0.0011)
    fangs = mirror_x(union(round_cone((0.018, 0.272, 0.13), (0.018, 0.255, 0.134), 0.005, 0.0015), round_cone((0.016, 0.236, 0.122), (0.016, 0.25, 0.126), 0.0045, 0.0015)))
    b = union(b, fangs)
    return {"body": b, "dark": union(eye_pair(0.025, 0.315, 0.108, 0.007), sphere((0, 0.293, 0.146), 0.009)), "_box": ((-0.18, -0.02, -0.2), (0.18, 0.42, 0.2))}


@model
def giraffe():
    base = smooth(0.04, ellipsoid((0, 0.04, -0.01), (0.1, 0.08, 0.09)), revolve([(0, -0.02), (0.11, -0.02), (0.11, 0.01), (0.09, 0.04), (0, 0.04)]))
    base = subtract(base, box((0, -0.5, 0), (1, 0.48, 1)))
    neck = chain([(0, 0.06, -0.01), (0, 0.25, 0.0), (0, 0.42, 0.02), (0, 0.56, 0.03)], [0.05, 0.032, 0.026, 0.024], 0.03)
    hd = smooth(0.015, ellipsoid((0, 0.585, 0.05), (0.033, 0.034, 0.05)), round_cone((0, 0.58, 0.075), (0, 0.56, 0.125), 0.027, 0.021))
    ossi = mirror_x(capsule((0.016, 0.6, 0.035), (0.02, 0.64, 0.03), 0.006))
    knobs = mirror_x(sphere((0.02, 0.645, 0.03), 0.01))
    ears = mirror_x(transform(ellipsoid((0, 0, 0), (0.022, 0.009, 0.012)), (0.035, 0.605, 0.03), (0, 0, -0.4)))
    mane = displace(chain([(0, 0.1, -0.06), (0, 0.3, -0.035), (0, 0.5, -0.0)], [0.012, 0.01, 0.008]), lambda P: np.abs(np.sin(P[:, 1] * 300)), 0.003)
    b = smooth(0.02, base, neck, mane)
    b = smooth(0.01, b, hd, ossi, knobs, ears)
    patches = lambda P: np.clip(np.abs(noise(P * 45)) * 4 - 0.3, 0, 1)
    b = displace(b, patches, -0.0012)
    return {"body": b, "dark": eye_pair(0.026, 0.595, 0.07, 0.007), "_box": ((-0.16, -0.02, -0.14), (0.16, 0.68, 0.16))}


@model
def wildebeest():
    base = smooth(0.04, ellipsoid((0, 0.1, -0.01), (0.1, 0.12, 0.09)), revolve([(0, -0.02), (0.11, -0.02), (0.11, 0.01), (0.09, 0.05), (0, 0.05)]))
    base = subtract(base, box((0, -0.5, 0), (1, 0.48, 1)))
    hd = smooth(0.03, ellipsoid((0, 0.27, 0.03), (0.065, 0.06, 0.06)), round_cone((0, 0.26, 0.06), (0, 0.2, 0.15), 0.05, 0.04))
    nose = ellipsoid((0, 0.19, 0.16), (0.042, 0.03, 0.025))
    horns = mirror_x(chain([(0.04, 0.3, 0.02), (0.1, 0.3, 0.01), (0.135, 0.34, 0.03), (0.12, 0.39, 0.05)], [0.022, 0.016, 0.011, 0.004], 0.01))
    boss = ellipsoid((0, 0.315, 0.02), (0.06, 0.02, 0.035))
    ears = mirror_x(transform(ellipsoid((0, 0, 0), (0.03, 0.01, 0.015)), (0.075, 0.27, -0.0), (0, 0, -0.5)))
    beard_ = displace(round_cone((0, 0.18, 0.06), (0, 0.1, 0.07), 0.03, 0.012), lambda P: np.sin(P[:, 0] * 400), 0.002)
    mane = displace(chain([(0, 0.32, -0.03), (0, 0.2, -0.08), (0, 0.08, -0.09)], [0.02, 0.02, 0.015]), lambda P: np.abs(np.sin(P[:, 1] * 300)), 0.003)
    b = smooth(0.03, base, hd, mane)
    b = smooth(0.01, b, nose, boss, ears, beard_)
    b = displace(b, fur(140), 0.0015)
    b = smooth(0.008, b, horns)
    nostrils = mirror_x(sphere((0.018, 0.19, 0.182), 0.007))
    return {"body": b, "dark": union(eye_pair(0.05, 0.27, 0.075, 0.008), nostrils), "_box": ((-0.2, -0.02, -0.16), (0.2, 0.44, 0.22))}


@model
def chameleon():
    stump = displace(smooth(0.02, round_cone((0, 0.0, 0.0), (0.0, 0.1, 0.0), 0.045, 0.025), plinth(0.1, 0.03)), fbm(60, 2, (1, 0.3, 1)), 0.003)
    branch = displace(chain([(0, 0.11, -0.1), (0, 0.12, 0.0), (0, 0.115, 0.1)], [0.016, 0.019, 0.014]), fbm(60, 2, (0.3, 1, 1)), 0.002)
    body = smooth(0.02, ellipsoid((0, 0.19, -0.005), (0.036, 0.05, 0.085)), ellipsoid((0, 0.215, 0.03), (0.03, 0.04, 0.05)))
    ridge = displace(chain([(0, 0.24, -0.07), (0, 0.255, 0.0), (0, 0.25, 0.06)], [0.006, 0.008, 0.006]), lambda P: np.abs(np.sin(P[:, 2] * 220)), 0.004)
    hd = smooth(0.012, ellipsoid((0, 0.215, 0.1), (0.028, 0.03, 0.04)), round_cone((0, 0.235, 0.085), (0, 0.27, 0.06), 0.022, 0.006),
                round_cone((0, 0.205, 0.11), (0, 0.2, 0.14), 0.02, 0.008))
    eyesb = mirror_x(sphere((0.024, 0.222, 0.108), 0.014))
    legs = [chain([(sx * 0.028, 0.18, zz), (sx * 0.05, 0.15, zz + 0.012), (sx * 0.022, 0.128, zz + 0.01)], [0.011, 0.009, 0.008], 0.005)
            for sx in (-1, 1) for zz in (0.055, -0.045)]
    pts, rad = [], []
    for i in range(16):
        t = i / 15
        a = t * 1.7 * 2 * PI
        rr = 0.06 * (1 - t * 0.75)
        pts.append((0, 0.12 + rr * math.cos(a), -0.15 - rr * math.sin(a) + 0.06 * (1 - t) ** 3))
        rad.append(0.018 * (1 - t * 0.7))
    pts = [(0, 0.17, -0.08)] + pts
    rad = [0.024] + rad
    tail = chain(pts, rad, 0.006)
    b = smooth(0.012, body, ridge, hd, eyesb, *legs, tail)
    b = displace(b, scales(240), 0.0011)
    b = smooth(0.01, b, branch, stump)
    return {"body": b, "dark": mirror_x(sphere((0.036, 0.224, 0.11), 0.005)), "_box": ((-0.16, -0.02, -0.24), (0.16, 0.32, 0.18))}


@model
def grasshopper():
    stalk = displace(smooth(0.02, round_cone((0, 0.0, 0), (0.0, 0.12, 0.0), 0.045, 0.02), plinth(0.1, 0.03)), fbm(60, 2, (1, 0.3, 1)), 0.003)
    abdomen = transform(ellipsoid((0, 0, 0), (0.028, 0.032, 0.1)), (0, 0.18, -0.06), (-0.5, 0, 0))
    thorax = transform(ellipsoid((0, 0, 0), (0.03, 0.035, 0.045)), (0, 0.24, 0.04), (-0.5, 0, 0))
    hd = ellipsoid((0, 0.29, 0.085), (0.025, 0.033, 0.025))
    hind = [chain([(sx * 0.03, 0.22, 0.0), (sx * 0.045, 0.3, -0.06), (sx * 0.04, 0.17, -0.11), (sx * 0.035, 0.12, -0.08)], [0.016, 0.01, 0.006, 0.004], 0.004) for sx in (-1, 1)]
    fore = [chain([(sx * 0.02, 0.23, 0.05), (sx * 0.04, 0.17, 0.08), (sx * 0.03, 0.12, 0.06)], [0.007, 0.005, 0.004]) for sx in (-1, 1)]
    ant = [chain([(sx * 0.01, 0.32, 0.1), (sx * 0.03, 0.39, 0.08), (sx * 0.05, 0.43, 0.02)], [0.004, 0.003, 0.002]) for sx in (-1, 1)]
    wing = mirror_x(transform(ellipsoid((0, 0, 0), (0.008, 0.02, 0.1)), (0.02, 0.23, -0.04), (-0.5, 0.1, 0)))
    b = smooth(0.012, abdomen, thorax, hd, wing)
    b = displace(b, lambda P: np.sin(P[:, 2] * 260 + P[:, 1] * 120), 0.0015)
    b = smooth(0.006, b, *hind, *fore, *ant)
    b = smooth(0.012, b, stalk)
    return {"body": b, "dark": mirror_x(sphere((0.022, 0.3, 0.095), 0.009)), "_box": ((-0.14, -0.02, -0.18), (0.14, 0.46, 0.16))}


@model
def long_leaper():
    tuft = displace(smooth(0.02, round_cone((0, 0.0, -0.05), (0.0, 0.1, -0.07), 0.05, 0.022), plinth(0.11, 0.03)), lambda P: np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 9)), 0.006)
    body = transform(ellipsoid((0, 0, 0), (0.045, 0.05, 0.12)), (0, 0.22, 0.02), (-0.45, 0, 0))
    hd = smooth(0.012, ellipsoid((0, 0.32, 0.14), (0.032, 0.03, 0.045)), ellipsoid((0, 0.305, 0.175), (0.02, 0.018, 0.02)))
    ears = mirror_x(transform(ellipsoid((0, 0, 0), (0.012, 0.007, 0.06)), (0.016, 0.35, 0.08), (0.5, 0.15, 0)))
    hind = mirror_x(chain([(0.03, 0.17, -0.06), (0.04, 0.12, -0.09), (0.035, 0.11, -0.16)], [0.03, 0.014, 0.01], 0.01))
    fore = mirror_x(chain([(0.02, 0.27, 0.1), (0.025, 0.26, 0.17), (0.02, 0.25, 0.2)], [0.012, 0.008, 0.007]))
    tail = sphere((0, 0.17, -0.09), 0.018)
    b = smooth(0.02, body, hd, hind, fore, tail)
    b = smooth(0.006, b, ears)
    b = displace(b, fur(180), 0.0012)
    b = smooth(0.02, b, tuft)
    return {"body": b, "dark": eye_pair(0.026, 0.33, 0.16, 0.006), "_box": ((-0.14, -0.02, -0.2), (0.14, 0.42, 0.24))}


@model
def unicorn():
    # rearing on its hind legs
    body = transform(ellipsoid((0, 0, 0), (0.055, 0.06, 0.12)), (0, 0.2, -0.01), (-0.75, 0, 0))
    neck = chain([(0, 0.26, 0.05), (0, 0.33, 0.08), (0, 0.38, 0.08)], [0.045, 0.035, 0.03], 0.02)
    hd = smooth(0.015, ellipsoid((0, 0.4, 0.1), (0.028, 0.03, 0.04)), round_cone((0, 0.395, 0.12), (0, 0.37, 0.16), 0.026, 0.019))
    horn = displace(round_cone((0, 0.43, 0.11), (0, 0.51, 0.16), 0.009, 0.002), lambda P: np.sin(P[:, 1] * 400 + P[:, 2] * 200), 0.0012)
    ears = mirror_x(round_cone((0.014, 0.43, 0.085), (0.02, 0.46, 0.08), 0.008, 0.003))
    mane = displace(chain([(0, 0.42, 0.075), (0, 0.36, 0.04), (0, 0.29, 0.01)], [0.012, 0.016, 0.012]), lambda P: np.abs(np.sin(P[:, 1] * 260)), 0.004)
    hind = mirror_x(chain([(0.035, 0.12, -0.06), (0.04, 0.07, -0.02), (0.035, 0.012, -0.05)], [0.03, 0.016, 0.012], 0.01))
    fore = [chain([(sx * 0.03, 0.26, 0.04), (sx * 0.035, 0.22, 0.12), (sx * 0.03, 0.27 + 0.02 * sx, 0.15)], [0.016, 0.012, 0.01], 0.008) for sx in (-1, 1)]
    tail = displace(chain([(0, 0.15, -0.1), (0, 0.08, -0.14), (0, 0.03, -0.12)], [0.014, 0.016, 0.01], 0.01), lambda P: np.abs(np.sin(P[:, 0] * 300)), 0.003)
    support = round_cone((0, 0.0, -0.06), (0, 0.12, -0.08), 0.04, 0.02)
    b = smooth(0.025, body, neck, hind, *fore, tail, support, plinth(0.12))
    b = smooth(0.012, b, hd, ears, mane)
    return {"body": b, "brass": horn, "dark": eye_pair(0.024, 0.41, 0.12, 0.006), "_box": ((-0.15, -0.02, -0.2), (0.15, 0.55, 0.22))}


# ================================================================ objects
@model
def anti_king():
    cup = revolve([(0, 0), (0.06, 0), (0.055, 0.02), (0.03, 0.06), (0.03, 0.12), (0.06, 0.15), (0.09, 0.22), (0.095, 0.3), (0.08, 0.3),
                   (0.075, 0.23), (0.0, 0.2)])
    cup = displace(cup, lambda P: np.where(P[:, 1] > 0.17, np.sin(np.arctan2(P[:, 0], P[:, 2]) * 12) * np.sin(P[:, 1] * 120), 0), 0.003)
    rim = revolve([(0.08, 0.29), (0.1, 0.29), (0.1, 0.33), (0.085, 0.33)])
    points = union(*[round_cone((0.092 * math.cos(a), 0.33, 0.092 * math.sin(a)), (0.092 * math.cos(a), 0.365, 0.092 * math.sin(a)), 0.012, 0.004)
                     for a in np.linspace(0, 2 * PI, 8, endpoint=False)])
    knot = torus((0, 0.13, 0), 0.034, 0.01)
    return {"body": smooth(0.01, cup, knot, plinth(0.08, 0.03)), "brass": union(rim, points), "_box": ((-0.14, -0.02, -0.14), (0.14, 0.4, 0.14))}


@model
def offering():
    stem_ = revolve([(0, 0), (0.08, 0), (0.07, 0.02), (0.025, 0.06), (0.02, 0.14), (0.04, 0.16), (0.12, 0.2), (0.135, 0.3), (0.12, 0.3), (0.11, 0.22), (0.0, 0.2)])
    carve = lambda P: np.where((P[:, 1] > 0.19) & (P[:, 1] < 0.29), np.sign(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 16)) * np.sin(P[:, 1] * 180), 0)
    bowl = displace(stem_, carve, 0.003)
    knot = ellipsoid((0, 0.1, 0), (0.035, 0.025, 0.035))
    rim = torus((0, 0.3, 0), 0.128, 0.008)
    return {"body": smooth(0.01, bowl, knot, plinth(0.1, 0.03)), "brass": rim, "_box": ((-0.17, -0.02, -0.17), (0.17, 0.34, 0.17))}


def taper(n, rate=0.75, y0=0.0):
    """Narrow a field towards the top (an obelisk): x and z shrink with height."""
    def fn(P):
        k = 1.0 - np.clip(P[:, 1] - y0, 0, 0.6) * rate
        q = P.copy()
        q[:, 0] /= k
        q[:, 2] /= k
        return n(q) * k
    return Node(fn, n.center, n.radius)


@model
def immobilizer():
    shaft = taper(box((0, 0.27, 0), (0.05, 0.27, 0.05), 0.006), 0.9)
    below = Node(lambda P: P[:, 1] - 0.5, (0, 0.3, 0), 1e3)
    cap = Node(lambda P: np.maximum.reduce([(np.abs(P[:, 0]) + (P[:, 1] - 0.6) * 0.45) * 0.91, (np.abs(P[:, 2]) + (P[:, 1] - 0.6) * 0.45) * 0.91, 0.49 - P[:, 1]]),
               (0, 0.55, 0), 0.1)
    obel = union(intersect(shaft, below), cap)
    band = intersect(shell(taper(box((0, 0.27, 0), (0.051, 0.24, 0.051), 0.006), 0.9), 0.004),
                     Node(lambda P: (np.abs(np.sin(P[:, 1] * 30 + np.arctan2(P[:, 0], P[:, 2]))) - 0.96) * 0.02, (0, 0.27, 0), 1e3))
    return {"body": smooth(0.01, obel, plinth(0.08, 0.03)), "brass": band, "_box": ((-0.12, -0.02, -0.12), (0.12, 0.66, 0.12))}


@model
def coordinator():
    bal = revolve([(0, 0), (0.07, 0), (0.06, 0.02), (0.03, 0.05), (0.045, 0.1), (0.05, 0.15), (0.03, 0.2), (0.02, 0.24), (0.0, 0.24)])
    bal = displace(bal, lambda P: np.where(P[:, 1] < 0.2, np.sin(np.arctan2(P[:, 0], P[:, 2]) * 10), 0), 0.003)
    c = (0, 0.33, 0)
    rings = union(torus(c, 0.085, 0.006), torus(c, 0.085, 0.006, rot=(PI / 2, 0, 0)), torus(c, 0.085, 0.006, rot=(PI / 2, 0, PI / 2)),
                  torus(c, 0.085, 0.005, rot=(0.41, 0, 0.3)), capsule((0, 0.23, 0), (0, 0.43, 0), 0.006))
    orb = sphere(c, 0.025)
    return {"body": smooth(0.01, bal, plinth(0.08, 0.03), orb), "brass": rings, "_box": ((-0.12, -0.02, -0.12), (0.12, 0.46, 0.12))}


@model
def mortar():
    cradle = box((0, 0.06, 0), (0.08, 0.05, 0.1), 0.012)
    cheeks = mirror_x(extrude([(-0.09, 0), (0.09, 0), (0.07, 0.07), (0.0, 0.12), (-0.07, 0.08)], 0.02, 0.006, c=(0.075, 0.05, 0), rot=(0, PI / 2, 0)))
    barrel = revolve([(0, -0.08), (0.07, -0.08), (0.075, -0.05), (0.065, 0.06), (0.08, 0.07), (0.08, 0.1), (0.05, 0.1), (0.05, -0.04), (0.0, -0.04)])
    barrel = transform(barrel, (0, 0.17, 0.01), (0.55, 0, 0))
    bands = union(transform(torus((0, 0.0, 0), 0.072, 0.008), (0, 0.17, 0.01), (0.55, 0, 0)), transform(torus((0, 0.06, 0), 0.068, 0.007), (0, 0.17, 0.01), (0.55, 0, 0)))
    trun = capsule((-0.09, 0.16, 0.0), (0.09, 0.16, 0.0), 0.016)
    wood = displace(smooth(0.006, cradle, cheeks, plinth(0.13, 0.03)), lambda P: np.sin(P[:, 1] * 300 + np.sin(P[:, 2] * 40)), 0.0012)
    return {"body": union(wood, barrel), "brass": union(bands, trun), "_box": ((-0.17, -0.02, -0.17), (0.17, 0.34, 0.2))}


@model
def siege_tower():
    tower = box((0, 0.26, 0), (0.075, 0.24, 0.075), 0.006)
    planks = lambda P: np.sin(P[:, 1] * 220) * 0.5 + np.sign(np.sin((P[:, 0] + P[:, 2]) * 70)) * 0.5
    tower = displace(tower, planks, 0.0015)
    top = box((0, 0.52, 0), (0.09, 0.025, 0.09), 0.006)
    merl = union(*[box((dx, 0.56, dz), (0.018, 0.02, 0.018), 0.004) for dx in (-0.07, 0, 0.07) for dz in (-0.07, 0, 0.07) if dx or dz])
    door = box((0, 0.36, 0.076), (0.035, 0.05, 0.006), 0.004)
    braces = union(*[box((0, y, 0.077), (0.07, 0.006, 0.004), 0.002, rot=(0, 0, s * 0.8)) for y in (0.12, 0.24) for s in (-1, 1)])
    wheels = union(*[cylinder((sx * 0.085, 0.045, sz * 0.05), 0.04, 0.012, rot=(0, 0, PI / 2), rr=0.006) for sx in (-1, 1) for sz in (-1, 1)])
    base_ = box((0, 0.05, 0), (0.08, 0.025, 0.09), 0.006)
    return {"body": smooth(0.004, tower, top, merl, braces, base_, plinth(0.13, 0.03)), "brass": wheels, "dark": door, "_box": ((-0.15, -0.02, -0.15), (0.15, 0.6, 0.15))}


@model
def dabbaba():
    tower = box((0, 0.17, 0), (0.1, 0.17, 0.1), 0.008)
    bricks = lambda P: np.sign(np.sin(P[:, 1] * 160)) * np.sign(np.sin((P[:, 0] + P[:, 2]) * 80 + np.floor(P[:, 1] * 50) * 1.6))
    tower = displace(tower, bricks, 0.0012)
    top = box((0, 0.355, 0), (0.115, 0.02, 0.115), 0.006)
    merl = union(*[box((dx, 0.395, dz), (0.025, 0.025, 0.025), 0.004) for dx in (-0.09, 0, 0.09) for dz in (-0.09, 0, 0.09) if dx or dz])
    gate = box((0, 0.07, 0.1), (0.035, 0.06, 0.008), 0.01)
    window = box((0, 0.24, 0.1), (0.012, 0.03, 0.008), 0.004)
    return {"body": smooth(0.004, tower, top, merl, plinth(0.15, 0.03)), "dark": union(gate, window), "_box": ((-0.17, -0.02, -0.17), (0.17, 0.44, 0.17))}


@model
def yurt():
    wall = cylinder((0, 0.1, 0), 0.13, 0.07, rr=0.01)
    lattice = lambda P: np.minimum(np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 14 + P[:, 1] * 90)), np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 14 - P[:, 1] * 90))) - 0.2
    wall = displace(wall, lambda P: np.where(P[:, 1] < 0.16, lattice(P), 0), -0.003)
    roof = revolve([(0, 0.27), (0.03, 0.27), (0.14, 0.17), (0.145, 0.16), (0.0, 0.16)])
    roof = displace(roof, lambda P: np.sin(np.arctan2(P[:, 0], P[:, 2]) * 24), 0.0015)
    door = box((0, 0.08, 0.128), (0.03, 0.05, 0.008), 0.006)
    ring = torus((0, 0.3, 0), 0.022, 0.005, rot=(PI / 2, 0, 0))
    crownr = torus((0, 0.272, 0), 0.03, 0.006)
    return {"body": smooth(0.006, wall, roof, plinth(0.11, 0.03)), "brass": union(ring, crownr), "dark": door, "_box": ((-0.17, -0.02, -0.17), (0.17, 0.34, 0.17))}


@model
def champion():
    sh = extrude([(-0.09, 0.25), (0.09, 0.25), (0.09, 0.1), (0.06, 0.03), (0.0, -0.02), (-0.06, 0.03), (-0.09, 0.1)], 0.04, 0.012, c=(0, 0.06, 0))
    rim = subtract(extrude([(-0.095, 0.255), (0.095, 0.255), (0.095, 0.1), (0.064, 0.027), (0.0, -0.026), (-0.064, 0.027), (-0.095, 0.1)], 0.046, 0.01, c=(0, 0.06, 0)),
                   extrude([(-0.08, 0.24), (0.08, 0.24), (0.08, 0.105), (0.055, 0.04), (0.0, -0.005), (-0.055, 0.04), (-0.08, 0.105)], 0.1, 0.0, c=(0, 0.06, 0)))
    lionr = smooth(0.01, ellipsoid((0, 0.2, 0.022), (0.03, 0.04, 0.012)), ellipsoid((0.0, 0.255, 0.024), (0.02, 0.02, 0.01)),
                   capsule((0.02, 0.2, 0.024), (0.04, 0.24, 0.024), 0.008), capsule((-0.02, 0.17, 0.024), (-0.03, 0.13, 0.024), 0.008))
    helm = smooth(0.01, ellipsoid((0, 0.37, 0), (0.06, 0.06, 0.065)), box((0, 0.33, 0.04), (0.05, 0.03, 0.03), 0.01))
    slit = box((0, 0.375, 0.06), (0.04, 0.005, 0.02), 0.003)
    plume = displace(chain([(0, 0.42, 0), (0, 0.47, -0.03), (0, 0.45, -0.08)], [0.02, 0.016, 0.008], 0.01), lambda P: np.sin(P[:, 1] * 300), 0.002)
    post = round_cone((0, 0.0, -0.03), (0, 0.06, -0.03), 0.05, 0.03)
    body = smooth(0.008, sh, lionr, post, plinth(0.1, 0.03))
    body = smooth(0.008, body, transform(union(helm, plume), (0, -0.0, 0), (0, 0, 0)))
    body = subtract(body, slit, 0.003)
    return {"body": body, "brass": rim, "_box": ((-0.14, -0.04, -0.14), (0.14, 0.5, 0.14))}


@model
def dragon_bishop():
    base = revolve([(0, -0.02), (0.1, -0.02), (0.1, 0.0), (0.07, 0.04), (0.055, 0.12), (0.075, 0.18), (0.07, 0.22), (0.0, 0.22)])
    neck = chain([(0, 0.2, -0.02), (0, 0.27, 0.0), (0, 0.32, 0.03)], [0.06, 0.05, 0.045], 0.02)
    hd = smooth(0.015, ellipsoid((0, 0.34, 0.04), (0.05, 0.045, 0.055)), round_cone((0, 0.335, 0.07), (0, 0.32, 0.15), 0.035, 0.022))
    jaw = round_cone((0, 0.3, 0.06), (0, 0.29, 0.14), 0.025, 0.016)
    horns = mirror_x(chain([(0.03, 0.37, 0.02), (0.05, 0.41, -0.02), (0.05, 0.43, -0.07)], [0.012, 0.008, 0.003]))
    frills = mirror_x(transform(extrude([(0, 0), (0.06, 0.02), (0.05, -0.02), (0.07, -0.05), (0.0, -0.04)], 0.008, 0.003), (0.04, 0.32, 0.0), (0, -0.6, 0)))
    spines = union(*[round_cone((0, y, -0.04 - 0.02 * i), (0, y + 0.03, -0.06 - 0.02 * i), 0.01, 0.003) for i, y in enumerate((0.36, 0.31, 0.26))])
    gape = transform(box((0, 0, 0), (0.02, 0.008, 0.05), 0.004), (0, 0.312, 0.13), (-0.15, 0, 0))
    b = smooth(0.02, base, neck)
    b = smooth(0.012, b, hd, jaw, frills, spines)
    b = subtract(b, gape, 0.003)
    b = displace(b, lambda P: np.where(P[:, 1] > 0.22, scales(220)(P), 0), 0.0015)
    b = smooth(0.006, b, horns)
    return {"body": b, "dark": eye_pair(0.035, 0.355, 0.08, 0.008), "_box": ((-0.15, -0.04, -0.15), (0.15, 0.48, 0.2))}
