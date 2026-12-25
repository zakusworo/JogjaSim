# The light engine

The folder `ringan/` (Indonesian for "light") holds a second engine for JogjaSim. It shows the same maps and the same hand-built landmarks as the JakSim engine, but does the heavy work before the page is opened. It has its own page, server port (8099) and build folder (`dist-ringan/`). Nothing in `src/` depends on it.

## Why it is faster

The JakSim engine reads map data in the browser, builds every mesh there, compiles about 110 shader programs and draws several passes per frame. The idea to bake the city into tiles beforehand came from studying [Dijawa](https://dijawa.github.io/), another project based on JakSim. Its repository has no licence, so nothing was copied from it: no code, models or map files. The tile format, shaders, simulation and interface here were written for JogjaSim.

| Step | What is done |
|---|---|
| Bake | Node builds all meshes once and writes compressed tiles of 500 m. The landmark builders in `src/world/landmarks/yogya` run unchanged, so both engines share them. |
| Loading | The browser undoes the gzip compression and hands the bytes to the graphics card. No mesh is decoded or built. |
| Vertices | 16 bytes each, without normals; the shader derives flat normals. |
| Shaders | About ten small programs. Windows, roof tiles, shop signs and lane lines are drawn by the shader, not by textures. |
| Drawing | One pass at the resolution of the screen with four-sample smoothing. The miniature lens is an optional step after it. |
| Shadows | One map that is redrawn only when the view, the sun or the tiles change. |
| Far tiles | Beyond 1.7 km a simpler shader is used, because a window is then smaller than a pixel. The meshes stay the same. |

## What it can show

| Group | Content |
|---|---|
| Transport | Timetable monitor, follow and ride along, boards of stops, junction cameras |
| Day | Clock on a ribbon of departures, a whole day in two and a half minutes, eight kinds of day (working day, Friday, Sunday, Saturday night, car-free Malioboro, Ramadan, Lebaran, match day), Javanese five-day week |
| Weather | Clear, cloudy, rain and thunderstorm, or automatic by season and hour; wind lines, cloud shadows, moon and stars |
| Disasters | Four earthquakes, Merapi, two whirlwinds, three meteors, two nuclear explosions, and seven invented attacks |
| View | Miniature lens, perspective or parallel projection, natural or inked drawing, names, an inspector for buildings, vehicles and walkers, day and night colours, sound, English and Indonesian |

Damage is kept in one texture over the map, one cell for about 2.8 m. A cell holds collapse, burning, fallen plants, power cut and a six-bit code of the building, so a house never takes over the damage of its neighbour. The shader reads it and sinks, tilts, burns or removes the building; no mesh is built again. Streets in a crater are cut, vehicles turn around, and people run. The walking and flying attackers move like the ones of the JakSim engine (`src/disaster/`), driven through a small adapter; the tripods were written for this engine.

The earthquake of 27 May 2006 uses the position (7.955° S, 110.430° E), depth (10 km) and magnitude (6.3) published by the [USGS](https://earthquake.usgs.gov/product/poster/20060526/us/1461770047809/poster.pdf). Shaking and damage are computed from distance and are not a record of what happened.

## Attackers and storms

The monsters, tripods, saucers, the mothership and the meteor rock are modelled in Blender by the scripts in `ringan/blender/`. A script shapes a fine version, reduces it to a mesh the browser can draw, and bakes colour, relief, wear and glow into textures. `ringan/src/model.js` loads a file only when its disaster starts and hangs it on the moving parts of the simulation, so behaviour and damage stay the same. If a file is missing, the plain shape is shown.

| File in `ringan/public/model/` | Script | Used by |
|---|---|---|
| `kaiju.glb`, `titan.glb` | `kaiju.py` | The two monsters, skinned on 24 joints that `tulang-kaiju.mjs` reads from the simulation |
| `tripod.glb` | `mesin.py tripod` | All three tripod attacks |
| `induk.glb`, `piring.glb` | `mesin.py induk`, `mesin.py piring` | Mothership and scouts; the file holds one slice, repeated around the axis |
| `meteor.glb` | `mesin.py meteor` | All three meteors |

A whirlwind or tornado has no mesh to look at. Its funnel is a volume of dust that the shader walks through, with sunlight falling off inside it.

Blender 4.5 makes the files again. Only this is needed after a change to a script:

```bash
node ringan/blender/tulang-kaiju.mjs tulang.json
blender -b --python ringan/blender/kaiju.py -- tulang.json ringan/public/model/kaiju.glb v0.0026 u2048
blender -b --python ringan/blender/kaiju.py -- tulang.json ringan/public/model/titan.glb titan v0.0026 u2048
blender -b --python ringan/blender/mesin.py -- tripod ringan/public/model/tripod.glb u2048
```

`u2048` is the texture size (1024 for `piring` and `meteor`). Add `foto=FOLDER` for preview pictures.

## Miniature lens

The lens (`ringan/src/lensa.js`, key K, on at first) makes the city look like a model on a table. One upright plane is sharp and everything before and behind it melts away. The plane follows the pointer, a followed vehicle or the last place clicked. Where the picture is sharp the full-resolution pixels are kept; only the blurred part is computed at half size. The lens fades out close to the ground and high above the region, and it is off in junction cameras.

## Files

| Path | Purpose |
|---|---|
| `ringan/bake/semua.mjs` | Bakes every map that is missing or older than its sources (`npm run bake`) |
| `ringan/bake/panggang.mjs` | Bakes one map: ground, streets, railway, buildings, trees, road graph, routes |
| `ringan/bake/tengara.mjs` | Runs the landmark builders in Node and collects their triangles |
| `ringan/bake/bentuk-kota.mjs`, `jala.mjs` | Shapes of ordinary buildings and streets; mesh writer and file format |
| `ringan/bake/rute.mjs` | Turns an Overpass answer into `ringan/data/rute-osm.json` |
| `ringan/src/mesin.js`, `bahan.js` | Renderer and shaders |
| `ringan/src/angkutan.js` | Timetable of buses and trains, as functions of the clock |
| `ringan/src/lalin.js` | Street traffic, traffic lights and level crossings |
| `ringan/src/armada.js`, `kendaraan.js` | Places and draws vehicles, trains and walkers |
| `ringan/src/pantau.js` | Transport monitor, follow card and junction cameras |
| `ringan/src/antarmuka.js`, `gaya.css`, `unsur.js` | Pages, panel and view buttons; styles; small building blocks. Read `ringan/DESIGN.md` first |
| `ringan/src/pita.js`, `rel.js`, `ringkasan.js` | Header and day chart; the axis in Places; the Now page |
| `ringan/src/lensa.js`, `model.js`, `kulit.js` | Miniature lens; models of the attackers; joints of the monsters |
| `ringan/blender/` | Blender scripts for the models |
| `ringan/src/label.js`, `peta-kecil.js`, `periksa.js` | Names on the map, overview map, inspector |
| `ringan/src/jadwal.js` | Kinds of day, Javanese calendar, simulated weather and wind |
| `ringan/src/bencana.js`, `rusak.js`, `zarah.js`, `tripod.js`, `gunung.js` | Disasters, damage store, smoke and fire, tripods, Merapi and Merbabu |
| `ringan/src/udara.js`, `hujan.js`, `suara.js` | Aircraft, birds, wind and lightning; rain; sound |
| `ringan/src/bahasa.js` | All words, in English and Indonesian |

The files in `ringan/public/peta/` are generated and not in the repository (104 MB for all 13 maps).

## What is real and what is not

- **From OpenStreetMap:** streets, buildings, 115 routes (23 bus, 92 train; read on 25 December 2026), stops, service hours, most bus intervals, positions of traffic lights and stations.
- **Inferred:** the order of route pieces where a route has gaps. Some bus lines come out longer than in reality. Lines without an interval get one of 20 minutes, or 12 on the UGM campus. An unnamed stop takes the name of the nearest stop or street; stops outside the map have no name and are shown as "beyond this map".
- **Invented:** train times, traffic light timing, the number of vehicles, delays, walkers and the running speed between stops. A bus is late only when simulated traffic, a red light or a closed crossing holds it.

- **Simulated:** weather, wind, crowds, street closures, disasters and all damage counts. Nothing of it is a forecast or a warning.

The page says this in its help page and under the lists.

## Traffic

About 100 to 600 vehicles exist at a time, in a circle around the view and around an open junction camera. Each one looks along the streets it is going to take, keeps its distance, and stops at red lights and closed crossings. At crossings without lights the smaller street gives way; nobody waits longer than about 1.5 seconds, which prevents gridlock. Mapped traffic lights within 48 m of each other form one junction, and every approach gets its own green.

In runs of 24 simulated minutes at four places the mean speed was 19 to 24 km/h, no vehicle passed a red light, and none waited more than a minute. Vehicles still overlap now and then: on average up to one pair in every two snapshots of 420 vehicles.

## Limits

- No interiors. People are walkers on the pavement; they have no homes, jobs or trips, as in the JakSim engine.
- The damage shader works per building, so walls do not break into pieces.
- Large clouds of dust cost time. On the laptop used here (AMD Vega 8, window 1280 x 800, map 1166 x 616) the picture drops to 48 fps after a large meteor and 38 fps in a nuclear explosion; the lens costs about 4 fps of that. Other views measured, by day and night, hold 56 to 60 fps.
- Merapi and Merbabu are fitted curves at the true place and height, not survey data. On the Merapi map the real terrain is used.
- Trans Jogja lines leave the maps; a bus is drawn only while it is on the loaded map.
- `npm run bake` needs about 1.5 GB of memory for the city.

## Checks

```bash
node --test tests/ringan.test.mjs   # timetable, traffic, file format, words, baked maps
node ringan/uji/halaman.mjs         # clicks every control in Chrome; needs a served build
node ringan/uji/halaman.mjs URL bencana   # one part only: ringkas, angkutan, tempat, bencana, tampilan, lensa, telepon, ukuran
```
