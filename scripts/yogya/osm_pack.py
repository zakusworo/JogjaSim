"""Shared by compile-osm.py (main map) and peta.py (the separate maps): the original owner's OSM classifier,
set to a Yogyakarta origin, and the pack writer."""
import gzip
import importlib.util
import json
import os
from datetime import datetime, timezone

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
AREA = json.load(open(os.path.join(ROOT, "scripts/yogya/area.json")))


def classifier(origin, slab):
    """scripts/expand_jaksel_osm.py with `origin` (lon, lat) at world (falseEasting, 0) and the given slab."""
    spec = importlib.util.spec_from_file_location("osm", os.path.join(ROOT, "scripts/expand_jaksel_osm.py"))
    osm = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(osm)
    osm.KX, osm.KZ, osm.QD = AREA["kx"], AREA["kz"], AREA["q"]
    osm.LON0, osm.LAT0 = origin[0] - AREA["falseEasting"] / AREA["kx"], origin[1]
    osm.SX0, osm.SZ0, osm.SX1, osm.SZ1_NEW = map(float, slab)
    osm.SZ1_OLD = osm.SZ0 - 1000.0  # no older northern half: keep everything in the slab
    return osm


def lowrise(got):
    """The owner's height guesses for untagged plots fit Jakarta. Yogyakarta is low-rise,
    so untagged large plots become one or two storeys with a pitched roof. INFERRED."""
    low = {16.0: 9.0, 11.5: 7.0, 8.0: 6.2}
    for b in got["b"].values():
        if b["hs"] == 0 and b.get("t", "yes") in ("yes", "house", "residential", "guest_house", "restaurant") and b["h"] in low:
            b["h"] = low[b["h"]]
            if b["st"] == 3:
                b["st"], b["rf"] = 1, 1


def write(path, osm, slab, stamp, got, extra=(), city="yogya"):
    out = [{
        "k": "meta", "o": [osm.LON0, osm.LAT0, osm.KX, osm.KZ], "q": osm.QD, "slab": slab,
        "ts": stamp, "mpl": 3.5, "city": city,
        "src": "OpenStreetMap contributors, ODbL. Overpass API extract (Yogyakarta).",
        "compiledAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }]
    for kind in ("b", "p", "r", "l", "w", "a"):
        out.extend(got[kind].values())
    out.append({"k": "roof", "d": []})
    for kind in ("trees", "sig", "sigMeta", "stopSigns", "giveWay", "turnRest", "xw", "stop", "flag", "bar", "lu", "art"):
        out.append({"k": kind, "d": got[kind]})
    out.append({"k": "fount", "n": got["fount_n"], "p": got["fount_p"]})
    out.extend(extra)
    with gzip.GzipFile(path + ".tmp", "wb", compresslevel=6, mtime=0) as f:
        f.write(json.dumps(out, separators=(",", ":"), ensure_ascii=False).encode())
    os.replace(path + ".tmp", path)
    return out
