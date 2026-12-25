# The engine

The engine of Jogjarama is in the folder `ringan/` (Indonesian for "light"). It does the heavy work before the page is opened. The page is served on port 8099 and built into `dist-ringan/`. The landmark builders and the registry of maps are in `src/`. Until 26 December 2026 the JakSim engine was here as well; [jaksim.md](jaksim.md) lists the files of it that are still used.

## Why it is faster

The JakSim engine read map data in the browser, built every mesh there, compiled about 110 shader programs and drew several passes per frame. The idea to bake the city into tiles beforehand came from studying [Dijawa](https://dijawa.github.io/), another project based on JakSim. Its repository has no licence, so nothing was copied from it: no code, models or map files. The tile format, shaders, simulation and interface here were written for Jogjarama.

| Step | What is done |
|---|---|
| Bake | Node builds all meshes once and writes compressed tiles of 500 m. The landmark builders in `src/world/landmarks/yogya` run here. |
| Loading | The browser undoes the gzip compression and hands the bytes to the graphics card. No mesh is decoded or built. |
| Vertices | 16 bytes each. Round parts carry a packed normal of three bytes; for flat ones the shader derives it. |
| Shaders | About ten small programs. Windows, roof tiles, shop signs and lane lines are drawn by the shader, not by pictures. Uneven surfaces read their noise from one small table of 256 x 256 values. |
| Drawing | One pass at the resolution of the screen with four-sample smoothing. The miniature lens is an optional step after it. |
| Shadows | One map that is redrawn only when the view, the sun or the tiles change. |
| Far tiles | Beyond 1.5 km a simpler shader is used, because a window is then smaller than a pixel. The meshes stay the same. |

## What it can show

| Group | Content |
|---|---|
| Transport | Timetable monitor, follow and ride along, boards of stops, junction cameras, flights at the airport |
| Street | Motorcycles with one to three people, bicycles, becak and horse carts; people who walk, jog, stand and cross |
| Day | Clock on a ribbon of departures, a whole day in two and a half minutes, eight kinds of day (working day, Friday, Sunday, Saturday night, car-free Malioboro, Ramadan, Lebaran, match day), Javanese five-day week |
| Weather | Clear, cloudy, rain and thunderstorm, or automatic by season and hour; wind lines, cloud shadows, moon and stars |
| Disasters | Four earthquakes, Merapi, two whirlwinds, three meteors, two nuclear explosions, and seven invented attacks |
| View | Miniature lens, perspective or parallel projection, natural or inked drawing, names, an inspector for buildings, vehicles and walkers, day and night colours, sound, English and Indonesian |

Damage is kept in one texture over the map, one cell for about 2.8 m. A cell holds collapse, burning, fallen plants, power cut and a six-bit code of the building, so a house never takes over the damage of its neighbour. The shader reads it and sinks, tilts, burns or removes the building; no mesh is built again. Streets in a crater are cut, vehicles turn around, and people run. The movement of the attackers is in `src/disaster/` and is driven through a small adapter; the tripods have their own.

The earthquake of 27 May 2006 uses the position (7.955° S, 110.430° E), depth (10 km) and magnitude (6.3) published by the [USGS](https://earthquake.usgs.gov/product/poster/20060526/us/1461770047809/poster.pdf). Shaking and damage are computed from distance and are not a record of what happened.

## Attackers and storms

The monsters, tripods, saucers, the mothership and the meteor rock are modelled in Blender by the scripts in `ringan/blender/`. A script shapes a fine version, reduces it to a mesh the browser can draw, and bakes colour, relief, wear and glow into textures. `ringan/src/model.js` loads a file only when its disaster starts and hangs it on the moving parts of the simulation, so behaviour and damage stay the same. If a file is missing, the plain shape is shown.

| File in `ringan/public/model/` | Script | Used by |
|---|---|---|
| `kaiju.glb`, `titan.glb` | `kaiju.py`, then `gerak_kaiju.py` | The two monsters: sculpture, then 39 joints and 21 motions |
| `tripod.glb` | `mesin.py tripod` | All three tripod attacks |
| `induk.glb`, `piring.glb` | `mesin.py induk`, `mesin.py piring` | Mothership and scouts; the file holds one slice, repeated around the axis |
| `meteor.glb` | `mesin.py meteor` | All three meteors |
| `robot.glb` | `robot.py` | Jagabaya, the giant robot: 34 joints, 30 motions, the keris, and the engines of the five machines |

A whirlwind or tornado has no mesh to look at. Its funnel is a volume of dust that the shader walks through, with sunlight falling off inside it.

Blender 4.5 makes the files again. Only this is needed after a change to a script:

```bash
node ringan/blender/tulang-kaiju.mjs tulang.json
blender -b --python ringan/blender/kaiju.py -- tulang.json patung-kaiju.glb v0.0026 u2048
blender -b --python ringan/blender/kaiju.py -- tulang.json patung-titan.glb titan v0.0026 u2048
blender -b --python ringan/blender/gerak_kaiju.py -- patung-kaiju.glb ringan/public/model/kaiju.glb
blender -b --python ringan/blender/gerak_kaiju.py -- patung-titan.glb ringan/public/model/titan.glb
blender -b --python ringan/blender/mesin.py -- tripod ringan/public/model/tripod.glb u2048
blender -b --python ringan/blender/robot.py -- robot ringan/public/model/robot.glb u2048 gerak
```

`u2048` is the texture size (1024 for `piring` and `meteor`). Add `foto=FOLDER` for preview pictures. `robot.py` can keep the baked robot with `simpan=FILE.blend` and read it back with `dari=FILE.blend`, so a new motion does not need a new bake.

## The robot battle

Jagabaya is a giant robot in the manner of tokusatsu series. Its shape, name and music were made for Jogjarama and copy no existing robot or tune. It fights one of six attackers, chosen on the Disasters page or already walking through the city. It is built as tall as the opponent asks for, from 62 m against the saucers to 386 m against the 450 m tripod.

`ringan/src/laga.js` is the director. A battle is one generator that yields once a frame: the attacker arrives, five machines join in the sky, four or five exchanges follow, the robot draws its keris, and one of 17 endings closes the story. Seven endings let the robot win, seven let the enemy win and three are a draw. `ringan/src/akhir.js` lists them with the opponents that can play them. Endings not seen yet come first, and the same one never comes twice in a row. The browser remembers which ones were seen, and those can be played again.

The camera is directed too. Dragging the map or following a vehicle takes it back; the camera button returns it. A shot is framed in the room below the board, stands on the sunny side of a face and stays above the roofs. With reduced motion set in the system there are no cuts.

### Movement

`ringan/blender/gerak.py` is the motion kit for both rigs. A motion is a list of poses on a clock. The kit joins them with curves that keep their speed, lets hips lead and hands follow, and puts the feet where the pose wants them. `ringan/src/raga.js` plays the result. A new motion takes over the speed of the last one, so nothing jumps. A foot that carries weight stays where it is on the ground, and the body takes a step when it has turned too far. Blows push the spine, landings bend the knees, the head follows the opponent, and each joint of the tail turns a little later than the one before it.

### Arrival and joining

A kaiju comes from the sea, from the sky or out of the ground (`ringan/src/kedatangan.js`). Yogyakarta has no coast on this map, so the sea is a stage of its own, 5.2 km south of the edge (`ringan/src/laut.js`), and the beast then walks in over the southern border. The Disasters page has the choice, also for a kaiju without the robot, whose story is in `ringan/src/kaiju.js`. Tripods fall from the sky and ships descend.

In `ringan/src/gabung.js` five machines fly in formation and climb. The legs, the arms and the head lock on one after the other, the finished robot strikes a pose, and it lands in front of the enemy. The same motion runs backwards when the robot comes apart.

### Music

`ringan/bake/tema.py` writes the score at 160 beats a minute in C minor and plays it with the instruments of the FluidR3 sound font: brass, galloping bass, guitars, runs of strings, choir, with bonang and gong around them. The joining lasts 12 seconds, and each lock falls on a stroke of the music. The theme follows without a gap and goes round after 72 seconds. `ringan/bake/musik.mjs` makes the blows, beams and voices. Both write into `ringan/public/audio/laga/`. They have a switch of their own on the board, so they play while the city sound is off. The mix was checked by measurement, not by ear.

### Addresses and new endings

A battle can be opened by address: `?bencana=robot&lawan=titan&hasil=kalah`, or `&akhir=kepala` for one ending. `&datang=laut`, `langit` or `tanah` sets the arrival, also with `?bencana=kaiju`. Blows, falls and explosions damage the city like any other attack.

To add an ending: a line in `AKHIR`, a method `a_name` in `Laga`, and the words `a-name` in both languages. `tests/ringan.test.mjs` checks that all three are there, and `node ringan/uji/halaman.mjs akhir` plays every ending to its last frame.

## Miniature lens

The lens (`ringan/src/lensa.js`, key K, on at first) makes the city look like a model on a table. One upright plane is sharp and everything before and behind it melts away. The plane follows the pointer, a followed vehicle or the last place clicked. Where the picture is sharp the full-resolution pixels are kept; only the blurred part is computed at half size. The lens fades out close to the ground and high above the region, and it is off in junction cameras.

## Sound

Every place in the Places list has its own mix in `ringan/src/tempat-suara.js`: waves of three kinds on the coasts, wind on hills, pines at Mangunan, gamelan in the Kraton from 10:00 to 12:00, doves at the palaces, silversmiths and the bedug at Kotagede, frogs around the temples at night. Only eight places are crowded. Street noise comes from the vehicles within about 300 m, less behind walls. The nearest place drowns its neighbours. The switch in the View page says what is heard, loudest first.

Loops are fetched when first heard and dropped after 30 s of silence, because one decoded loop takes about 10 MB. Sources, guesses and what was left out are in [research/yogya-sound.md](research/yogya-sound.md). The mix was checked by measurement, not by ear.

## Files

| Path | Purpose |
|---|---|
| `ringan/bake/semua.mjs` | Bakes every map that is missing or older than its sources (`npm run bake`) |
| `ringan/bake/panggang.mjs` | Bakes one map: ground, streets, railway, buildings, trees, road graph, routes |
| `ringan/bake/tengara.mjs` | Runs the landmark builders in Node and collects their triangles |
| `ringan/bake/bentuk-kota.mjs`, `jala.mjs` | Shapes of ordinary buildings and streets; mesh writer and file format |
| `ringan/bake/pohon.mjs`, `perabot.mjs`, `kendaraan.mjs` | Trees; street furniture (signals, arrows, one-way signs, power lines, parked vehicles); the cars and trucks of JakSim in the format of this engine |
| `ringan/bake/bandara.mjs` | Ground of the airport from its mapped lines, and the ways of the aircraft |
| `ringan/bake/normal.mjs` | Smooth normals for the round parts of landmarks |
| `ringan/bake/rute.mjs`, `rute-bus.mjs` | Turn Overpass answers into `ringan/data/rute-osm.json`; the second one builds the bus trips |
| `ringan/bake/searah.mjs` | Reads the raw map tiles and writes `ringan/data/searah.json`, the direction rules by hour and vehicle |
| `ringan/src/mesin.js`, `bahan.js` | Renderer and shaders |
| `ringan/src/angkutan.js` | Timetable of buses and trains, as functions of the clock |
| `ringan/src/lalin.js` | Street traffic, traffic lights and level crossings |
| `ringan/src/armada.js`, `kendaraan.js` | Places and draws vehicles, trains and walkers |
| `ringan/src/pejalan.js`, `lapangan.js` | People beside the streets; flights as a function of the clock. Both without drawing, so Node can test them |
| `ringan/src/halus.js` | Builder for small smooth models |
| `ringan/src/sosok.js`, `wahana.js`, `pesawat.js` | Models made with it: people, bicycles and motorcycles; bus, trains, becak and horse cart; aircraft and helicopter |
| `ringan/src/kerumunan.js` | Draws people, bicycles and motorcycles in two levels of detail |
| `ringan/src/pantau.js` | Transport monitor, follow card and junction cameras |
| `ringan/src/antarmuka.js`, `gaya.css`, `unsur.js` | Pages, panel and view buttons; styles; small building blocks. Read `ringan/DESIGN.md` first |
| `ringan/src/pita.js`, `rel.js`, `ringkasan.js` | Header and day chart; the axis in Places; the Now page |
| `ringan/src/lensa.js`, `model.js` | Miniature lens; models of the attackers |
| `ringan/blender/` | Blender scripts for the models |
| `ringan/src/label.js`, `peta-kecil.js`, `periksa.js` | Names on the map, overview map, inspector |
| `ringan/src/jadwal.js` | Kinds of day, Javanese calendar, simulated weather and wind |
| `ringan/src/bencana.js`, `rusak.js`, `zarah.js`, `tripod.js`, `gunung.js` | Disasters, damage store, smoke and fire, tripods, Merapi and Merbabu |
| `ringan/src/laga.js`, `akhir.js`, `petarung.js` | Robot battle: director; opponents and endings; what each fighter can do |
| `ringan/src/raga.js` | Plays the motions of a rigged body: transitions, planted feet, springs, head and tail |
| `ringan/src/efek.js`, `kedatangan.js`, `laut.js`, `gabung.js`, `kaiju.js` | Stage for giants with camera and effects; arrivals; the sea; the joining; a kaiju without the robot |
| `ringan/src/papan-laga.js`, `suara-laga.js` | Board over the map during a battle; its music and blows |
| `ringan/src/udara.js`, `burung.js`, `hujan.js` | Aircraft and helicopter, wind and lightning; birds; rain |
| `ringan/src/suara.js`, `tempat-suara.js` | Sound mixer; what is heard at each place, by hour and day |
| `ringan/bake/bunyi.mjs`, `musik.mjs` | Shared synthesis tools; blows, beams and voices of the robot battle |
| `ringan/bake/tema.py` | Score of the battle; needs Python, libfluidsynth and `FluidR3_GM.sf2` |
| `ringan/bake/suara.mjs` | Renders the synthesised loops into `ringan/public/audio/jogja/` (needs ffmpeg; run it only after a change) |
| `ringan/src/bahasa.js` | All words, in English and Indonesian |

The files in `ringan/public/peta/` are generated and not in the repository (136 MB for all 13 maps).

## What is real and what is not

- **From OpenStreetMap:** streets, their direction, buildings, 116 routes (24 bus, 92 train; read on 25 December 2026), stops, service hours, most bus intervals, positions of traffic lights and stations.
- **Inferred:** the path of a bus between two stops, as described below, and the order of pieces where a train route has gaps. Lines without an interval get one of 20 minutes, or 12 on the UGM campus. An unnamed stop takes the name of the nearest stop or street; stops outside the map have no name and are shown as "beyond this map".
- **Invented:** train times, traffic light timing, the number of vehicles and people, delays, flights with their stands and liveries, and the running speed between stops. So are parked vehicles, power lines, awnings, shop signs, equipment on roofs, and the colours and window patterns of ordinary buildings. A bus is late only when simulated traffic, a red light or a closed crossing holds it.

- **Simulated:** weather, wind, crowds, flights, street closures, disasters and all damage counts. Nothing of it is a forecast or a warning.

The page says this in its help page and under the lists.

## Traffic

About 100 to 600 vehicles exist at a time, in a circle around the view and around an open junction camera. Each one looks along the streets it is going to take, keeps its distance, and stops at red lights and closed crossings. At crossings without lights the smaller street gives way; nobody waits longer than about 1.5 seconds, which prevents gridlock. Mapped traffic lights within 48 m of each other form one junction, and every approach gets its own green.

In runs of 24 simulated minutes at four places the mean speed was 19 to 24 km/h, no vehicle passed a red light, and none waited more than a minute. Vehicles still overlap now and then: on average up to one pair in every two snapshots of 420 vehicles.

Bicycles are most common early in the morning and before sunset. They keep to the edge, faster vehicles pass them, and they may use streets that are closed to motor vehicles.

## People

`ringan/src/pejalan.js` keeps people on the pavement within about 330 m of the view. While baking, both sides of every street get one bit for each 4 m that tells whether a building, water or part of a landmark is in the way, so people step around it. People go alone or in pairs, stop, turn at corners, and wait for a gap in the traffic before they cross. How many there are and how many of them jog depends on the hour. The curves are guesses, not counts.

One model per kind of person carries a joint number at each vertex, and the shader bends hips, knees, shoulders and elbows. Nothing is computed per joint in JavaScript. Beyond 34 m a simpler figure takes over.

## Flights

On the Glagah map aircraft land at Yogyakarta International Airport, taxi, park, are pushed back and take off. `ringan/src/lapangan.js` is a pure function of the clock, like the timetable of buses: any moment can be asked for without playing the time before it. By day there is a landing slot every nine minutes, most of them used, and an aircraft stays for six slots. At night the aircraft on the apron stay parked. A test walks through a whole day and fails if an aircraft jumps or if two come too close.

Runway, taxiways, apron, stands and jet bridges lie where OpenStreetMap has them. Their paint, the order of the stands, the vehicles beside the aircraft and all flights are not from a source. The camera may follow an aircraft beyond the edge of the map; the ground reaches to the horizon there, but it has no streets or houses.

## One-way streets

Every vehicle follows the direction in OpenStreetMap. Besides plain one-way streets the engine knows three kinds of rule, kept in `ringan/data/searah.json`: one-way for cars only, one-way at certain hours, and closed to motor vehicles at certain hours. `Lalin.aturJam` applies them when the clock moves. Malioboro and Margo Mulyo are therefore empty of cars and motorcycles from 17:00 to 22:00, while Trans Jogja, becak and andong still pass and people use the street.

A bus line is rebuilt from its mapped streets and stops. The builder looks for the shortest round trip that passes every stop on the left side and never runs against a street. Streets that are not part of the line cost three times their length, a U-turn costs as much as 900 m, and a stop that needs a detour of more than 1.7 km off the line is left out. A line may run against a street only if its own mapped route does so and there is no other way; that happens on UGM line 1, for 318 m. A test drives every line over the baked city map and fails if a bus goes against a street.

Streets, sources and open points are listed in [research/yogya-one-way.md](research/yogya-one-way.md). To read the map again:

```bash
node ringan/bake/rute.mjs answer1.json answer2.json   # Overpass answers; later ones replace earlier ones
node ringan/bake/searah.mjs                            # reads the raw map tiles of the compiler
```

## Buildings, trees and vehicles

- **Fronts:** offices use one of five patterns (curtain wall, ribbon windows, pilasters and others) and shops one of four, chosen by the building's number. Awnings, blade signs, air conditioners, stair houses and tanks are real triangles and are drawn up to 1 km away.
- **Trees:** the common kinds have crowns of uneven clumps. Cards on the clumps carry leaves that the shader cuts out. From 110 m on they leave one by one, and far away a tree is a simple ball with smooth shading, on a stem if its crown starts high.
- **Round parts:** columns, domes, bells and statues of the landmarks get smooth normals while baking. How far an edge may turn before it stays sharp depends on the width of the face, so walls and roofs keep their edges.
- **Vehicles:** close to the camera detailed models are drawn, beyond that simple ones. Cars and trucks come from JakSim (`kendaraan.bin.gz`, made by `npm run bake`). Motorcycles, bicycles, becak, horse carts, buses and trains were built for this engine. A vehicle keeps its model and paint.
- **Signals:** poles stand at the stop line on the left, and the lit lamp is the one the traffic obeys.
- **Light:** the sun has its true place for the date and hour. In December it stands south of the city at noon, so a view from the south-east in the morning shows few shadows; turn the map or change the hour to see the relief.

## Limits

- No interiors. People on the pavement have no homes, jobs or trips.
- Jets fly at the Glagah map only. Adisutjipto lies outside the city map, so there a turboprop passes over but does not land.
- The pine forest of Mangunan is the heaviest view for the graphics card, because every trunk and crown is drawn.
- The damage shader works per building, so walls do not break into pieces.
- Large clouds of dust cost time. On the laptop used here (AMD Vega 8, window 1280 x 800, map 1166 x 616) the picture drops to 45 fps after a large meteor and 35 fps in a nuclear explosion; the lens costs about 4 fps of that. Other views measured, by day and night, hold 55 to 60 fps.
- Merapi and Merbabu are fitted curves at the true place and height, not survey data. On the Merapi map the real terrain is used.
- Trans Jogja lines leave the maps; a bus is drawn only while it is on the loaded map.
- `npm run bake` needs about 1.5 GB of memory for the city.

## Checks

```bash
node --test tests/ringan.test.mjs   # timetable, traffic, file format, words, baked maps
node ringan/uji/halaman.mjs         # clicks every control in Chrome; needs a served build
node ringan/uji/halaman.mjs URL bencana   # one part only: ringkas, angkutan, tempat, bencana, jenis, tampilan, lensa, suara, laga, akhir, tenang, udara, orang, telepon, ukuran
```
