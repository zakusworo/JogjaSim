#!/usr/bin/env python3
"""Overture Maps names, brands and heights for the Yogyakarta buildings.

Runs the original owner's scripts/fetch-overture-enrichment.py with the Yogyakarta
origin and file paths. Needs duckdb: .cache/venv/bin/python scripts/yogya/fetch-places.py
"""
import importlib.util
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
AREA = json.load(open(os.path.join(ROOT, "scripts/yogya/area.json")))
os.chdir(ROOT)
spec = importlib.util.spec_from_file_location("ov", "scripts/fetch-overture-enrichment.py")
ov = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ov)
ov.KX, ov.KZ, ov.QD = AREA["kx"], AREA["kz"], AREA["q"]
ov.LON0, ov.LAT0 = AREA["tugu"][0] - AREA["falseEasting"] / AREA["kx"], AREA["tugu"][1]
ov.DATA_PATH = "public/data/yogya.json.gz"
ov.OUT_PATH = "public/data/yogya-overture-enrichment.json.gz"
ov.INVENTORY_PATH = "sites/yogya/overture-places.json.gz"
ov.main()
