#!/usr/bin/env python3
"""Build the separate maps of src/data/yogya-maps.js: `python3 scripts/yogya/peta.py [key ...]`.

For each map: OpenStreetMap through Overpass, heights from the open Terrain Tiles on AWS (Mapzen terrarium format),
then public/data/yogya-<key>.json.gz and its elevation grid. Downloads are cached in .cache/yogya/peta.
The engine's ground is level, so relief is written as hills above it (record `land`) that leave roads and houses clear.
"""
import collections
import json
import math
import os
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from PIL import Image, ImageChops, ImageDraw, ImageFilter

from osm_pack import AREA, ROOT, classifier, lowrise, write

CACHE = os.path.join(ROOT, ".cache/yogya/peta")
AGENT = {"User-Agent": "osm-city-model/1.0"}
ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://lz4.overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]
KX, KZ, CX = AREA["kx"], AREA["kz"], AREA["falseEasting"]
STEP = 24.0  # metres between relief samples
Z = 13  # terrain tile zoom, about 19 m a pixel here


def registry():
    js = "import('%s/src/data/yogya-maps.js').then(m=>console.log(JSON.stringify(m.YOGYA_MAPS)))" % ROOT
    return json.loads(subprocess.check_output(["node", "-e", js]))


def query(slab, at):
    src = open(os.path.join(ROOT, "scripts/expand_jaksel_osm.py"), encoding="utf-8").read()
    body = re.search(r'return f"""(\[out:json\].*?)"""', src, re.S).group(1)
    extra = "".join('  %s{bb};\n' % s for s in (
        'node["name"]["tourism"]', 'node["name"]["amenity"]', 'way["historic"]', 'relation["historic"]', 'way["tourism"]',
        'way["natural"~"^(coastline|beach|sand|cliff|bare_rock)$"]', 'node["natural"~"^(peak|volcano|cape|rock)$"]', 'way["man_made"]', 'node["man_made"]',
        'way["aeroway"]', 'way["landuse"~"^(farmland|orchard|reservoir)$"]', 'way["waterway"="dam"]'))
    pad, m = 80.0, slab
    box = (at[1] - (m[3] + pad) / KZ, at[0] + (m[0] - pad - CX) / KX, at[1] - (m[1] - pad) / KZ, at[0] + (m[2] + pad - CX) / KX)
    return body.replace(");\nout body;", extra + ");\nout body;").replace("{bb}", "(%.6f,%.6f,%.6f,%.6f)" % box)


def fetch_osm(key, slab, at):
    path = os.path.join(CACHE, key, "osm.json")
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        q = query(slab, at)
        for n in range(9):
            try:
                req = urllib.request.Request(ENDPOINTS[n % 3], urllib.parse.urlencode({"data": q}).encode(), AGENT)
                data = json.loads(urllib.request.urlopen(req, timeout=110).read())
                # Overpass reports a timeout or memory stop as HTTP 200 with a remark.
                if data.get("remark") or len(data["elements"]) < 10:
                    raise RuntimeError(data.get("remark") or "too few elements")
                break
            except Exception as exc:  # retried on the next mirror
                print(f"{key} osm attempt {n + 1}: {exc}", flush=True)
                time.sleep(3 + 3 * n)
        else:
            raise SystemExit(f"{key}: OpenStreetMap download failed")
        with open(path + ".tmp", "w", encoding="utf-8") as out:
            json.dump(data, out)
        os.replace(path + ".tmp", path)
    data, g = json.load(open(path, encoding="utf-8")), {"node": {}, "way": {}, "relation": {}}
    for el in data["elements"]:
        old = g[el["type"]].get(el["id"])
        if old is None or ("tags" in el and "tags" not in old):  # `out skel` repeats members without tags
            g[el["type"]][el["id"]] = el
    return g, data["osm3s"]["timestamp_osm_base"]


def tile(x, y):
    path = os.path.join(CACHE, "terrain", f"{Z}_{x}_{y}.png")
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png"
        with open(path + ".tmp", "wb") as out:
            out.write(urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=40).read())
        os.replace(path + ".tmp", path)
    return Image.open(path).convert("RGB").load()


def elevation(slab, at, w, h):
    """Metres above sea level on a w x h grid over the slab, row by row from the north-west corner."""
    n = 256 * 2 ** Z

    def px(x, z):
        lon, lat = at[0] + (x - CX) / KX, math.radians(at[1] - z / KZ)
        return (lon + 180) / 360 * n, (1 - math.log(math.tan(lat) + 1 / math.cos(lat)) / math.pi) / 2 * n
    (ax, ay), (bx, by) = px(slab[0], slab[1]), px(slab[2], slab[3])
    want = [(x, y) for x in range(int(ax) // 256, int(bx + 1) // 256 + 1) for y in range(int(ay) // 256, int(by + 1) // 256 + 1)]
    with ThreadPoolExecutor(6) as pool:
        tiles = dict(zip(want, pool.map(lambda t: tile(*t), want)))

    def at_px(i, j):
        r, g, b = tiles[i // 256, j // 256][i % 256, j % 256]
        return r * 256 + g + b / 256 - 32768
    out = []
    for j in range(h):
        for i in range(w):
            u, v = px(slab[0] + (slab[2] - slab[0]) * i / (w - 1), slab[1] + (slab[3] - slab[1]) * j / (h - 1))
            a, b = int(u), int(v)
            p, q = u - a, v - b
            out.append((at_px(a, b) * (1 - p) + at_px(a + 1, b) * p) * (1 - q) + (at_px(a, b + 1) * (1 - p) + at_px(a + 1, b + 1) * p) * q)
    return out


def sweep(g, w, h, r, pick):
    """Separable running minimum or maximum with radius r cells."""
    def line(v):
        dq, out, n = collections.deque(), [], len(v)
        for i in range(n + r):
            if i < n:
                while dq and pick(v[i], v[dq[-1]]) == v[i]:
                    dq.pop()
                dq.append(i)
            if dq and dq[0] < i - 2 * r:
                dq.popleft()
            if i >= r:
                out.append(v[dq[0]])
        return out
    rows = [line(g[j * w:(j + 1) * w]) for j in range(h)]
    cols = [line([rows[j][i] for j in range(h)]) for i in range(w)]
    return [cols[i][j] for j in range(h) for i in range(w)]


def blur(g, w, h):
    k, o = (1, 2, 1), []
    for _ in range(2):
        o = [sum(k[a + 1] * k[b + 1] * g[min(h - 1, max(0, j + b)) * w + min(w - 1, max(0, i + a))] for a in (-1, 0, 1) for b in (-1, 0, 1)) / 16 for j in range(h) for i in range(w)]
        g = o
    return g


def inside(p, ring):
    n, hit = len(ring), False
    for i in range(n):
        (x0, z0), (x1, z1) = ring[i - 1], ring[i]
        if (z0 > p[1]) != (z1 > p[1]) and p[0] < (x1 - x0) * (p[1] - z0) / (z1 - z0) + x0:
            hit = not hit
    return hit


def coast(ways, nodes, xz, slab):
    """Sea polygon, shore line and islet rings. OSM draws a coastline with the land on its left."""
    parts = [[xz(nodes[n]["lon"], nodes[n]["lat"]) for n in w["nodes"] if n in nodes] for w in ways.values() if w.get("tags", {}).get("natural") == "coastline"]
    islets = [p for p in parts if p[0] == p[-1]]
    chains = [p for p in parts if p[0] != p[-1]]
    joined = True
    while joined:
        joined = False
        for a in chains:
            b = next((c for c in chains if c is not a and c[0] == a[-1]), None)
            if b:
                a.extend(b[1:])
                chains.remove(b)
                joined = True
                break
    if not chains:
        raise SystemExit("no coastline on this map")
    line = max(chains, key=lambda c: abs(c[-1][0] - c[0][0]))
    if line[0][0] > line[-1][0]:
        line.reverse()
    x0, z0, x1, z1 = slab
    far = 900
    ring = [(min(x0 - far, line[0][0]), line[0][1])] + line + [(max(x1 + far, line[-1][0]), line[-1][1]), (max(x1 + far, line[-1][0]), z1 + far), (min(x0 - far, line[0][0]), z1 + far)]
    return ring, line, islets


def build(key, m):
    w, d = m["size"]
    slab, at = [CX - w / 2, -d / 2, CX + w / 2, d / 2], m["at"]
    slab = [int(v) for v in slab]
    g, stamp = fetch_osm(key, slab, at)
    osm = classifier(at, slab)
    nodes, ways = g["node"], g["way"]
    got = osm.compile_jaksel(nodes, ways, g["relation"])
    lowrise(got)
    q = osm.QD
    quant = lambda pts: [int(round(v / q)) for p in pts for v in p]
    ring_of = lambda way: [osm.to_xz(nodes[n]["lon"], nodes[n]["lat"]) for n in way["nodes"] if n in nodes]
    extra = []

    # Temples and other protected remains leave the ordinary buildings: src/world/landmarks/yogya/candi.js builds them.
    zones = [(e["tags"]["name"], ring_of(e)) for e in ways.values() if e.get("tags", {}).get("historic") == "archaeological_site" and e["tags"].get("name") and e["tags"]["name"] != "Prambanan Temple Compounds"]
    zones = [z for z in zones if len(z[1]) > 3]
    situs, bespoke = [], set(m.get("own", []))
    for i, b in list(got["b"].items()):
        r = b["r"][0]
        c = (sum(r[0::2]) / (len(r) / 2) * q, sum(r[1::2]) / (len(r) / 2) * q)
        site = next((n for n, z in zones if inside(c, z)), "")
        if i in bespoke or b.get("t") in ("temple", "ruins") or ("Sewu" in site or "Plaosan" in site):
            situs.append({"id": i, "n": b.get("n", ""), "s": site, "t": b.get("t", ""), "r": r})
            del got["b"][i]
    if situs:
        extra.append({"k": "situs", "d": situs})

    rocks = [{"r": quant(ring_of(e)[:-1]), "n": e["tags"].get("name", "")} for e in ways.values() if e.get("tags", {}).get("natural") == "bare_rock" and e["nodes"][0] == e["nodes"][-1] and len(e["nodes"]) < 420]
    if rocks:
        extra.append({"k": "rocks", "d": rocks})

    # Sand: beaches and dunes become open sand ("sq", the ground kind of the alun-alun).
    beaches = []

    def sandy(e):
        t = e.get("tags", {})
        return t.get("natural") in ("beach", "sand") or (t.get("name", "").startswith("Pantai") and e["nodes"][0] == e["nodes"][-1] and "building" not in t)
    sand = {i: {**e, "tags": {"name": e["tags"].get("name", ""), "leisure": "recreation_ground"}} for i, e in ways.items() if sandy(e)}
    for k, a in osm.compile_jaksel(nodes, sand, {})["a"].items():
        a["t"] = "sq"
        got["a"][k] = a
        beaches.append({"id": k, "n": a.get("n", ""), "r": a["r"][0]})
    if beaches:
        extra.append({"k": "beach", "d": beaches})
    sea = None
    if m.get("sea"):
        sea, line, islets = coast(ways, nodes, osm.to_xz, slab)
        islets = [r for r in islets if any(slab[0] < x < slab[2] and slab[1] < z < slab[3] for x, z in r)]
        extra.append({"k": "sea", "c": quant(line), "i": [quant(r) for r in islets]})
        clip = lambda r: osm.clean_quant_ring(osm.clip_polygon_box(r, *map(float, slab)))
        got["a"]["laut"] = {"k": "a", "t": "wa", "r": [clip(sea)] + [c for c in map(clip, islets) if c], "id": "laut", "n": "Samudra Hindia"}

    gw, gh = round(w / STEP) + 1, round(d / STEP) + 1
    asl = elevation(slab, at, gw, gh)
    land = m.get("land")
    high = lambda x, z: False
    if land:
        ss = 3  # mask pixels per sample
        P = lambda pts: [((x - slab[0]) / w * (gw - 1) * ss, (z - slab[1]) / d * (gh - 1) * ss) for x, z in pts]
        flat = lambda r: [(r[i] * q, r[i + 1] * q) for i in range(0, len(r), 2)]
        wet = Image.new("L", (gw * ss, gh * ss), 0)
        if sea:
            dr = ImageDraw.Draw(wet)
            dr.polygon(P(sea), fill=255)
            for r in islets:
                dr.polygon(P(r), fill=0)
        wet = wet.resize((gw, gh), Image.BILINEAR).load()
        g0 = asl if land.get("rock") else blur(asl, gw, gh)
        if "cap" in land:
            top = [max(0.0, v - land["cap"]) for v in g0]
        else:
            r = max(2, round(land["valley"] / STEP))
            if sea:  # the sea bed must not count as valley floor
                g0 = [v if wet[i % gw, i // gw] < 128 else 999.0 for i, v in enumerate(g0)]
            floor = sweep(sweep(g0, gw, gh, r, min), gw, gh, r, max)
            top = [max(0.0, a - b - land["min"]) if a < 999 else 0.0 for a, b in zip(g0, blur(floor, gw, gh))]
            if sea:  # the elevation model smears cliffs: carry the headland out to its edge
                edge = sweep(top, gw, gh, 2, max)
                near = sweep([1.0 if wet[i % gw, i // gw] > 100 else 0.0 for i in range(gw * gh)], gw, gh, 3, max)
                top = [e * 0.85 if n and e > t else t for t, e, n in zip(top, edge, near)]
        cell = lambda x, z: min(gh - 1, max(0, round((z - slab[1]) / d * (gh - 1)))) * gw + min(gw - 1, max(0, round((x - slab[0]) / w * (gw - 1))))
        for lon, lat, rad in land.get("pads", []):  # level ground for a landmark on a hill
            x, z = osm.to_xz(lon, lat)
            level = top[cell(x, z)]
            for i in range(gw * gh):
                k = math.hypot(slab[0] + i % gw * w / (gw - 1) - x, slab[1] + i // gw * d / (gh - 1) - z) / rad
                if k < 1.5:
                    t = min(1.0, max(0.0, (1.5 - k) / 0.5))
                    top[i] += (level - top[i]) * t * t * (3 - 2 * t)
        # Whatever stands high goes to the land kit, which puts it on the relief; the engine's level ground keeps the rest.
        high = lambda x, z: top[cell(x, z)] > 11
        houses, lanes = [], []
        for i, b in list(got["b"].items()):
            pts = flat(b["r"][0])
            cx, cz = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
            if not high(cx, cz):
                continue
            a, c = max(zip(pts, pts[1:] + pts[:1]), key=lambda e: math.dist(*e))
            t = math.atan2(c[1] - a[1], c[0] - a[0])
            u = [(p[0] - cx) * math.cos(t) + (p[1] - cz) * math.sin(t) for p in pts]
            v = [(p[1] - cz) * math.cos(t) - (p[0] - cx) * math.sin(t) for p in pts]
            houses += [round(cx, 1), round(cz, 1), round(t, 2), round(max(u) - min(u), 1), round(max(v) - min(v), 1), b["h"]]
            del got["b"][i]
        for i, r in list(got["r"].items()):
            pts = flat(r["p"])
            up = [high(*p) for p in pts]
            if not any(up):
                continue
            del got["r"][i]
            runs = []
            for p, h in zip(pts, up):
                if runs and runs[-1][0] == h:
                    runs[-1][1].append(p)
                else:
                    if runs:
                        runs[-1][1].append(p)
                    runs.append((h, [p]))
            for n, (h, run) in enumerate(runs):
                if len(run) < 2:
                    continue
                if h:
                    lanes.append({"w": r["w"], "c": r["c"], "p": [round(v, 1) for p in run for v in p]})
                else:
                    got["r"][f"{i}_h{n}"] = {**r, "id": f"{r['id']}_h{n}", "p": quant(run)}
        for kind in ("w", "a", "p"):
            for i, r in list(got[kind].items()):
                ring = r["p"] if kind == "w" else r["r"][0]
                pts = flat(ring)
                if i != "laut" and r.get("t") != "sq" and sum(high(*p) for p in pts) > len(pts) / 2:
                    del got[kind][i]
        clear = Image.new("L", (gw * ss, gh * ss), 0)
        dr = ImageDraw.Draw(clear)
        for b in got["b"].values():
            dr.polygon(P(flat(b["r"][0])), fill=255, outline=255)
        for r in got["r"].values():
            if r["c"] not in ("path", "footway", "steps"):
                dr.line(P(flat(r["p"])), fill=255, width=2)
        for a in got["a"].values():
            if a["t"] in ("sq", "pa", "pi", "pv") or (a["t"] == "wa" and a["id"] != "laut"):
                dr.polygon(P(flat(a["r"][0])), fill=255)
        soft = ImageChops.lighter(clear.filter(ImageFilter.GaussianBlur(ss * 0.7)).point(lambda v: min(255, v * 3)), clear).resize((gw, gh), Image.BILINEAR).load()
        out = []
        for i, v in enumerate(top):
            x, y = i % gw, i // gw
            k = max(1 - soft[x, y] / 255, min(1.0, max(0.0, (v - 11) / 14)))
            out.append(round(v * k * k * (3 - 2 * k) * 10) if wet[x, y] < 140 else 0)
        extra.insert(0, {"k": "land", "w": gw, "h": gh, "d": out, "b": houses, "r": lanes})
    # Keep mapped trees; thin the generated forest grid, and leave the hills to the land kit.
    t, keep = got["trees"], []
    rows = [t[i:i + 4] for i in range(0, len(t), 4)]
    if land:
        rows = [r for r in rows if not high(r[0] * q, r[1] * q)]
    skip = max(1, math.ceil(sum(r[3] == 2 for r in rows) / 5000))
    for i, r in enumerate(rows):
        if r[3] != 2 or i % skip == 0:
            keep.extend(r)
    got["trees"] = keep

    # Named places, in the row format of compile-pois.py, for real tenants on real buildings
    poi = []
    for i, e in sorted(nodes.items()):
        t = e.get("tags") or {}
        cat = next((t[k] for k in ("amenity", "shop", "tourism") if t.get(k)), None)
        x, z = osm.to_xz(e["lon"], e["lat"])
        if cat and t.get("name") and slab[0] <= x <= slab[2] and slab[1] <= z <= slab[3]:
            poi.append({"id": f"n{i}", "qx": round(x / q), "qz": round(z / q), "n": t["name"], "cat": cat, **({"br": t["brand"]} if t.get("brand") else {})})
    extra.append({"k": "poi", "d": poi})

    dst = os.path.join(ROOT, f"public/data/yogya-{key}.json.gz")
    out = write(dst, osm, slab, stamp, got, extra, city=key)
    # Coarse grid in the format of fetch-dem.mjs, for the ground compiler
    DW, DH = 32, 39
    e = [asl[round(j / (DH - 1) * (gh - 1)) * gw + round(i / (DW - 1) * (gw - 1))] for j in range(DH) for i in range(DW)]
    json.dump({"source": "Terrain Tiles on AWS (Mapzen, terrarium)", "slab": slab, "w": DW, "h": DH, "minASL": round(min(e), 2), "maxASL": round(max(e), 2),
               "monasASL": round(e[DH // 2 * DW + DW // 2], 2), "elevDm": [round(v * 10) for v in e]}, open(os.path.join(ROOT, f"public/data/yogya-{key}-dem.json"), "w"), separators=(",", ":"))
    n = collections.Counter(r["k"] for r in out)
    hill = next((max(r["d"]) / 10 for r in out if r["k"] == "land"), 0)
    print(f"{key}: {n['b']} buildings, {n['r']} roads, {n['a']} areas, {len(keep) // 4} trees, {min(asl):.0f}..{max(asl):.0f} m, hills up to {hill:.0f} m, {os.path.getsize(dst) / 1e3:.0f} kB", flush=True)


if __name__ == "__main__":
    maps = registry()
    for name in sys.argv[1:] or [k for k in maps if k != "kota"]:
        build(name, maps[name])
