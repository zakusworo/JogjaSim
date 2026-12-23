#!/usr/bin/env python3
"""Shops, food places, hotels and offices in the Yogyakarta slab, from the cached OSM tiles.

Same row format as the `poi` record of the Jakarta canonical pack; read by
scripts/world-compiler/site-retail.mjs to place real tenants. Writes sites/yogya/osm-pois.json.gz.
"""
import glob
import gzip
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
A = json.load(open(os.path.join(ROOT, "scripts/yogya/area.json")))
(lon0, lat0), q = A["tugu"], A["q"]
x0, z0, x1, z1 = A["slab"]
rows, ts = {}, None
for path in sorted(glob.glob(os.path.join(ROOT, ".cache/yogya/osm/*.json"))):
    tile = json.load(open(path))
    ts = ts or (tile.get("osm3s") or {}).get("timestamp_osm_base")
    for e in tile["elements"]:
        t = e.get("tags") or {}
        cat = next((t[k] for k in ("amenity", "shop", "tourism", "office", "healthcare", "leisure", "craft") if t.get(k)), None)
        if e["type"] != "node" or not cat or not (t.get("name") or t.get("brand")):
            continue
        x, z = (e["lon"] - lon0) * A["kx"] + A["falseEasting"], -(e["lat"] - lat0) * A["kz"]
        if not (x0 <= x <= x1 and z0 <= z <= z1):
            continue
        row = {"id": f"n{e['id']}", "qx": round(x / q), "qz": round(z / q)}
        if t.get("name"):
            row["n"] = t["name"]
        if t.get("brand"):
            row["br"] = t["brand"]
        rows[row["id"]] = {**row, "cat": cat}
out = {"source": "OpenStreetMap contributors, ODbL", "q": q, "ts": ts, "d": [rows[k] for k in sorted(rows)]}
with open(os.path.join(ROOT, "sites/yogya/osm-pois.json.gz"), "wb") as fh:
    fh.write(gzip.compress(json.dumps(out, ensure_ascii=False, separators=(",", ":")).encode(), mtime=0))
print(len(rows), "named places")
