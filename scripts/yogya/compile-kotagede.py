#!/usr/bin/env python3
"""Walls, gates, bathing pool, graves and trees of the Kotagede mosque and royal cemetery.

The outline is the OSM cemetery area w216214440. OSM does not map the inner walls, so the courts, gate
openings and screen walls follow the court plan of about 1890 (docs/research/yogya-landmarks.md), fitted to
the OSM outline and footprints. A wall is left out where a mapped path or a building stands on it.
Writes src/world/landmarks/yogya/kotagede-data.js.
"""
import glob
import gzip
import json
import math
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
A = json.load(open(os.path.join(ROOT, "scripts/yogya/area.json")))
OUT = os.path.join(ROOT, "src/world/landmarks/yogya/kotagede-data.js")
q, (lon0, lat0) = A["q"], A["tugu"]
world = json.load(gzip.open(os.path.join(ROOT, "public/data/yogya.json.gz")))
pairs = lambda flat: [(flat[i] * q, flat[i + 1] * q) for i in range(0, len(flat), 2)]
near = lambda p: 8740 < p[0] < 9000 and 5060 < p[1] < 5260
rings = {r["id"]: pairs(r["r"][0]) for r in world if r["k"] == "b" and near(pairs(r["r"][0])[0])}
paths = [(a, b, r["w"]) for r in world if r["k"] == "r" for p in [pairs(r["p"])] for a, b in zip(p, p[1:]) if near(a) or near(b)]


def outline():
    nodes, way = {}, None
    for path in sorted(glob.glob(os.path.join(ROOT, ".cache/yogya/osm/tile_*.json"))):
        for e in json.load(open(path))["elements"]:
            if e["type"] == "node":
                nodes[e["id"]] = e
            elif e["type"] == "way" and e["id"] == 216214440:
                way = e
    return [((nodes[n]["lon"] - lon0) * A["kx"] + A["falseEasting"], -(nodes[n]["lat"] - lat0) * A["kz"]) for n in way["nodes"]]


# Local frame on the mosque porch: u points east to the front court, v south to the pavilion courts.
porch = rings["w594073321"]
porch = porch[:-1] if porch[0] == porch[-1] else porch
C = (sum(p[0] for p in porch) / len(porch), sum(p[1] for p in porch) / len(porch))
a, b = max(((porch[i], porch[(i + 1) % len(porch)]) for i in range(len(porch))), key=lambda s: math.dist(*s))
V = ((b[0] - a[0]) / math.dist(a, b), (b[1] - a[1]) / math.dist(a, b))
V = V if V[1] > 0 else (-V[0], -V[1])
U = (V[1], -V[0])
P = lambda u, v: (C[0] + U[0] * u + V[0] * v, C[1] + U[1] * u + V[1] * v)
r1 = lambda *n: [round(x, 1) for x in n]


def seg_dist(p, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz or 1)))
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz)


def inside(p, ring):
    hit = False
    for (ax, az), (bx, bz) in zip(ring, ring[1:] + ring[:1]):
        if (az > p[1]) != (bz > p[1]) and p[0] < (bx - ax) * (p[1] - az) / (bz - az) + ax:
            hit = not hit
    return hit


def clear(p, gap, road_gap):
    """Free of buildings by `gap` metres and of path edges by `road_gap`."""
    if any(seg_dist(p, a, b) < w / 2 + road_gap for a, b, w in paths):
        return False
    return not any(inside(p, r) or min(seg_dist(p, a, b) for a, b in zip(r, r[1:] + r[:1])) < gap for r in rings.values())


# at u, v; direction of passage; name
GATES = [((29.5, 1.5), "u", "Gapura Paduraksa Halaman Masjid"), ((13.3, 28.9), "v", "Gapura Halaman Bangsal Duduk"),
         ((3.0, 38.0), "u", "Gapura Halaman Bangsal Pengapit"), ((-22.6, 38.0), "u", "Gapura Pasarean Makam Raja-Raja Mataram")]
OPENINGS = [(5.7, -36.0), (-19.0, 57.4)]  # plain gaps on the plan: north side, and south towards the bathing place
LINES = [[(-26, 26.9), (-26, -36), (29.5, -36), (29.5, 29.4)], [(3, 28.3), (3, 58.7)],
         [(-22.6, 27.4), (-22.6, 57.2)], [(-54.6, 44), (-22.6, 44)]]
SCREENS = [[(25, -3.2), (25, 6.2)], [(9.8, 33), (16.8, 33)], [(-1.4, 36.2), (-1.4, 39.8)]]
gates = [P(*g[0]) for g in GATES]


def wall(pts, screen=False):
    solid, start, STEP = [], None, 0.25
    for a, b in zip(pts, pts[1:]):
        n = max(1, round(math.dist(a, b) / STEP))
        at = lambda i: (a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
        for i in range(n + 1):
            p = at(i)
            ok = clear(p, 0.35, 0.3 if screen else 0.8) and (screen or (all(math.dist(p, g) > 2.3 for g in gates)
                 and all(math.dist(p, P(*o)) > 1.6 for o in OPENINGS)))
            if ok and start is None:
                start = p
            if start is not None and (not ok or i == n):
                end = p if ok else at(i - 1)
                if math.dist(start, end) > (0.8 if screen else 2.6):
                    solid.append(r1(*start, *end))
                start = None
    return solid


ring = outline()
walls = [s for line in [ring] + [[P(*p) for p in l] for l in LINES] for s in wall(line)]
screens = [s for l in SCREENS for s in wall([P(*p) for p in l], True)]
# Rows of graves inside the walled cemetery; the spacing is a guess, the plan shows several hundred.
graves = []
for i in range(2, 17):
    for j in range(13):
        p = P(-87.5 + i * 3.2, -2.2 + j * 3.4)
        if inside(p, ring) and P(-24, 0)[0] > p[0] and clear(p, 1.3, 0.9) and min(seg_dist(p, a, b) for a, b in zip(ring, ring[1:])) > 1.8:
            graves.append(r1(*p))
trees = [r1(*P(u, v)) + [k] for u, v, k in
         [(19, -25, "mahoni"), (21, -9, "mahoni"), (20.5, 12, "mahoni"), (18, 22, "mahoni"), (37, 14.5, "beringin"), (-14, 38, "mahoni"), (22, 53, "mahoni"), (-28, 60, "mahoni")]
         if clear(P(u, v), 1.4, 0.8)]
data = {"KG_FRAME": {"c": r1(*C), "u": [round(U[0], 4), round(U[1], 4)]}, "KG_WALLS": walls, "KG_SCREENS": screens,
        "KG_GATES": [{"p": r1(*P(*at)), "dir": d, "n": n} for at, d, n in GATES],
        "KG_POOL": [r1(*P(u, v)) for u, v in ((-48, 54.5), (-42.5, 54.5), (-42.5, 61), (-48, 61))],
        "KG_GRAVES": graves, "KG_TREES": trees}
with open(OUT, "w") as fh:
    fh.write("/* Generated by scripts/yogya/compile-kotagede.py from OpenStreetMap (ODbL) and the court plan of about 1890. Do not edit. */\n")
    for name, rows in data.items():
        fh.write(f"export const {name} = {json.dumps(rows, separators=(',', ':'), ensure_ascii=False)};\n")
print({k: len(v) for k, v in data.items()}, "trees", trees)
