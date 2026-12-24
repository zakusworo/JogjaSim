#!/usr/bin/env python3
"""Turn the cached Yogyakarta OSM tiles into public/data/yogya.json.gz.

Tag classification, clipping and quantisation come from the original owner's
scripts/expand_jaksel_osm.py. Only the origin, the slab and the merge step differ:
there is no older curated dataset to merge with, so every record is fresh OSM.
"""
import collections
import glob
import json
import os

from osm_pack import AREA, ROOT, classifier, lowrise, write

OUT = os.path.join(ROOT, "public/data/yogya.json.gz")
osm = classifier(AREA["tugu"], AREA["slab"])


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
    lowrise(got)
    for rail in got["l"].values():
        if rail["n"] == "Jalur Kereta Api KRL":
            rail["n"] = "Jalur Kereta Api Yogyakarta"
    out = write(OUT, osm, AREA["slab"], stamp, got)
    print(collections.Counter(r["k"] for r in out))
    print("trees", len(got["trees"]) // 4, "signals", len(got["sig"]) // 2, "stops", len(got["stop"]))
    print(f"{os.path.getsize(OUT) / 1e6:.2f} MB, OSM {stamp}")


main()
