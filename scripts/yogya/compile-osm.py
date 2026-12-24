#!/usr/bin/env python3
"""Turn the cached Yogyakarta OSM tiles into public/data/yogya.json.gz.

Tag classification, clipping and quantisation come from the original owner's
scripts/expand_jaksel_osm.py. Only the origin, the slab and the merge step differ:
there is no older curated dataset to merge with, so every record is fresh OSM.
"""
import collections
import glob
import gzip
import importlib.util
import json
import os
from datetime import datetime, timezone

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
AREA = json.load(open(os.path.join(ROOT, "scripts/yogya/area.json")))
OUT = os.path.join(ROOT, "public/data/yogya.json.gz")

spec = importlib.util.spec_from_file_location("osm", os.path.join(ROOT, "scripts/expand_jaksel_osm.py"))
osm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(osm)
osm.KX, osm.KZ, osm.QD = AREA["kx"], AREA["kz"], AREA["q"]
osm.LON0 = AREA["tugu"][0] - AREA["falseEasting"] / AREA["kx"]
osm.LAT0 = AREA["tugu"][1]
osm.SX0, osm.SZ0, osm.SX1, osm.SZ1_NEW = map(float, AREA["slab"])
osm.SZ1_OLD = osm.SZ0 - 1000.0  # no older northern half: keep everything in the slab


def load_tiles():
    graph = {"node": {}, "way": {}, "relation": {}}
    stamps = []
    for path in sorted(glob.glob(os.path.join(ROOT, ".cache/yogya/osm/tile_*.json"))):
        data = json.load(open(path, encoding="utf-8"))
        stamps.append(data["osm3s"]["timestamp_osm_base"])
        for el in data["elements"]:
            old = graph[el["type"]].get(el["id"])
            # `out skel` repeats members without tags: keep the tagged copy.
            if old is None or ("tags" in el and "tags" not in old):
                graph[el["type"]][el["id"]] = el
    if len(stamps) != 12:
        raise SystemExit(f"expected 12 tiles, found {len(stamps)}: run scripts/yogya/fetch-osm.py")
    return graph["node"], graph["way"], graph["relation"], min(stamps)


def main():
    nodes, ways, rels, stamp = load_tiles()
    got = osm.compile_jaksel(nodes, ways, rels)
    # The owner's classifier skips place=square. Classify sand squares on their own as open areas of type "sq";
    # the main pass above keeps their fence.
    squares = {}
    for wid, el in ways.items():
        tags = el.get("tags", {})
        if tags.get("place") == "square" and tags.get("surface") == "sand":
            squares[wid] = {**el, "tags": {"name": tags.get("name", ""), "leisure": "recreation_ground"}}
    # The courts of the Kraton are sand (photographs 2010 to 2024). OSM maps the palace outline without a surface tag.
    palace = ways[542298637]
    squares[542298637] = {**palace, "tags": {"name": palace["tags"].get("name:id", ""), "leisure": "recreation_ground"}}
    for key, area in osm.compile_jaksel(nodes, squares, {})["a"].items():
        area["t"] = "sq"
        got["a"][key] = area
    # The owner's height guesses for untagged plots fit Jakarta. Yogyakarta is low-rise,
    # so untagged large plots become one or two storeys with a pitched roof. INFERRED.
    low = {16.0: 9.0, 11.5: 7.0, 8.0: 6.2}
    for b in got["b"].values():
        if b["hs"] == 0 and b.get("t", "yes") in ("yes", "house", "residential", "guest_house", "restaurant") and b["h"] in low:
            b["h"] = low[b["h"]]
            if b["st"] == 3:
                b["st"], b["rf"] = 1, 1
    for rail in got["l"].values():
        if rail["n"] == "Jalur Kereta Api KRL":
            rail["n"] = "Jalur Kereta Api Yogyakarta"
    meta = {
        "k": "meta", "o": [osm.LON0, osm.LAT0, osm.KX, osm.KZ], "q": osm.QD, "slab": AREA["slab"],
        "ts": stamp, "mpl": 3.5, "city": "yogya",
        "src": "OpenStreetMap contributors, ODbL. Overpass API extract (Yogyakarta).",
        "compiledAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }
    out = [meta]
    for kind in ("b", "p", "r", "l", "w", "a"):
        out.extend(got[kind].values())
    out.append({"k": "roof", "d": []})
    for kind in ("trees", "sig", "sigMeta", "stopSigns", "giveWay", "turnRest", "xw", "stop", "flag", "bar", "lu", "art"):
        out.append({"k": kind, "d": got[kind]})
    out.append({"k": "fount", "n": got["fount_n"], "p": got["fount_p"]})
    with gzip.GzipFile(OUT + ".tmp", "wb", compresslevel=6, mtime=0) as f:
        f.write(json.dumps(out, separators=(",", ":"), ensure_ascii=False).encode())
    os.replace(OUT + ".tmp", OUT)
    print(collections.Counter(r["k"] for r in out))
    print("trees", len(got["trees"]) // 4, "signals", len(got["sig"]) // 2, "stops", len(got["stop"]))
    print(f"{os.path.getsize(OUT) / 1e6:.2f} MB, OSM {stamp}")


main()
