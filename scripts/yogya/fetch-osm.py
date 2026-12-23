#!/usr/bin/env python3
"""Download raw OpenStreetMap tiles for the Yogyakarta slab from Overpass.

Same method and tag selection as scripts/expand_jaksel_osm.py. Finished tiles are
cached in .cache/yogya/osm, so an interrupted run resumes. Two workers at most:
the public Overpass servers allow two slots per client.
"""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
AREA = json.load(open(os.path.join(ROOT, "scripts/yogya/area.json")))
CACHE = os.path.join(ROOT, ".cache/yogya/osm")
COLS, ROWS, MARGIN = 3, 4, 80.0
# Download extent, wider than the built slab so the map can grow without a new download.
EXTENT = [3000, -2550, 9400, 6000]
ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://lz4.overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]


def query_template():
    """Reuse the original owner's query text so both cities select the same tags."""
    src = open(os.path.join(ROOT, "scripts/expand_jaksel_osm.py"), encoding="utf-8").read()
    body = re.search(r'return f"""(\[out:json\].*?)"""', src, re.S).group(1)
    # Named places are needed too: shops, food, hotels, worship, offices, museums.
    extra = ('  node["name"]["shop"]{bb};\n  node["name"]["amenity"]{bb};\n'
             '  node["name"]["tourism"]{bb};\n  node["name"]["historic"]{bb};\n'
             '  node["name"]["office"]{bb};\n  way["historic"]{bb};\n  relation["historic"]{bb};\n')
    return body.replace(");\nout body;", extra + ");\nout body;")


def fetch(job):
    row, col, box = job
    path = os.path.join(CACHE, f"tile_{row}_{col}.json")
    if os.path.exists(path):
        return f"tile {row},{col} cached"
    query = TEMPLATE.replace("{bb}", "(%.6f,%.6f,%.6f,%.6f)" % box)
    error = None
    for attempt in range(9):
        url = ENDPOINTS[attempt % len(ENDPOINTS)]
        try:
            req = urllib.request.Request(
                url, urllib.parse.urlencode({"data": query}).encode(),
                {"User-Agent": "city-diorama-osm-fetch/1.0", "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=120) as resp:
                data = json.loads(resp.read())
            # Overpass reports a timeout or memory stop as HTTP 200 with a remark.
            if data.get("remark") or len(data.get("elements", [])) < 10:
                raise RuntimeError(data.get("remark") or "too few elements")
            with open(path + ".tmp", "w", encoding="utf-8") as out:
                json.dump(data, out)
            os.replace(path + ".tmp", path)
            return f"tile {row},{col} ok: {len(data['elements'])} elements"
        except Exception as exc:  # network and server faults are retried on the next mirror
            error = exc
            print(f"tile {row},{col} attempt {attempt + 1}: {exc}", flush=True)
            time.sleep(4 + 4 * attempt)
    raise RuntimeError(f"tile {row},{col} failed: {error}")


TEMPLATE = query_template()

if __name__ == "__main__":
    os.makedirs(CACHE, exist_ok=True)
    lon0, lat0 = AREA["tugu"]
    lon0 -= AREA["falseEasting"] / AREA["kx"]
    x0, z0, x1, z1 = EXTENT
    x0, z0, x1, z1 = x0 - MARGIN, z0 - MARGIN, x1 + MARGIN, z1 + MARGIN
    jobs = []
    for r in range(ROWS):
        for c in range(COLS):
            xa, xb = x0 + (x1 - x0) * c / COLS, x0 + (x1 - x0) * (c + 1) / COLS
            za, zb = z0 + (z1 - z0) * r / ROWS, z0 + (z1 - z0) * (r + 1) / ROWS
            jobs.append((r, c, (lat0 - zb / AREA["kz"], lon0 + xa / AREA["kx"],
                                lat0 - za / AREA["kz"], lon0 + xb / AREA["kx"])))
    with ThreadPoolExecutor(2) as pool:
        for line in pool.map(fetch, jobs):
            print(line, flush=True)
    sys.exit(0)
