# JogjaSim

A 3D simulation of central Yogyakarta that runs in the browser. It shows the city between UGM and the southern city wall at 1:1 scale, with traffic, trains, pedestrians, weather, day and night, and disasters.

JogjaSim is a fork of [JakSim](https://github.com/alexandephilia/JakSim) by 0xNihilist (MIT). The engine, simulation, shaders and building kits are theirs. This fork replaces the city: new map data, landmarks, labels, buses and place names. The original README is in [docs/upstream/JAKSIM-README.md](docs/upstream/JAKSIM-README.md).

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:8098/
npm run build      # static site in dist/
```

On a laptop with integrated graphics, use the light mode in its own Chrome window:

```bash
npm run play               # light mode
npm run play -- --sharp    # light mode at full resolution
npm run play -- --full     # whole map, full quality
npm run play -- --build    # rebuild first, after changing the code
```

Light mode (`?lite=1`) loads only the heritage core, from Tugu to the southern city wall: about 29,000 buildings, a small fleet and simpler effects. UGM, Kotabaru and Pakualaman are left out. Measured on a Ryzen 5 2500U with Vega 8 graphics:

| | Full, in a normal tab | Light, `npm run play` |
|---|---|---|
| Load, repeat visit | 143 s | about 30 s |
| Frame rate at the opening view | about 2 fps | about 7 fps |
| JavaScript memory | 1,320 MB | about 460 MB |

The first light visit takes about 75 s, because Chrome has to compile the shaders once. The launcher gives Chrome a larger shader cache; with the default 6 MB cache it compiles them again on every visit.

The first run compiles the map, which takes a few minutes. Add `?city=jakarta` to the address to open the original Jakarta world. That world is much heavier: on a laptop with integrated graphics it drew its first view after 2.6 minutes and had not finished loading after 8. Yogyakarta takes 2 to 3 minutes on the same laptop.

## What is on the map

| | |
|---|---|
| Area | 4.9 x 7.2 km of the city core |
| Buildings | 126,449 footprints from OpenStreetMap |
| Roads | 10,841 segments |
| Named places | 1,764 from OpenStreetMap, about 10,000 from Overture Maps |
| Terrain | Copernicus DEM, 80 to 149 m |

Hand-built landmarks: Tugu Pal Putih, the Kraton halls and its city wall, Plengkung Nirbaya and Tarunasura, Masjid Gedhe Kauman, Gedung Agung, Fort Vredeburg, the Taman Sari pools and Pulo Kenanga, BNI 1946, the central post office, De Javasche Bank, and UGM's Balairung. Every other building uses its real footprint with a generated facade.

Most landmark heights are estimates from photographs. [docs/research/yogya-landmarks.md](docs/research/yogya-landmarks.md) says which facts are sourced, seen or guessed. Prambanan, Merapi, Kotagede and Parangtritis are outside the map.

## Rebuild the data

```bash
python3 scripts/yogya/fetch-osm.py          # OpenStreetMap, through Overpass
python3 scripts/yogya/compile-osm.py        # public/data/yogya.json.gz
node scripts/yogya/fetch-dem.mjs            # terrain
python3 scripts/yogya/compile-pois.py       # named places
python3 scripts/yogya/compile-heritage.py   # walls and pools
python3 scripts/yogya/fetch-places.py       # Overture Maps, needs duckdb
npm run compile:yogya
```

`scripts/yogya/area.json` sets the map bounds. `node scripts/yogya/shoot.mjs` opens the city in Chrome, lists errors and saves landmark views.

## Credits

- JakSim by 0xNihilist, MIT licence
- Map data © OpenStreetMap contributors, ODbL
- Overture Maps Foundation
- Copernicus DEM, ESA
