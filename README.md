# JogjaSim

![Tugu Pal Putih in JogjaSim, with traffic circling the monument](docs/screenshots/yogya/tugu.jpg)

A 3D simulation of Yogyakarta that runs in the browser. It shows the city from UGM to the southern city wall and Kotagede at 1:1 scale, with traffic, trains, pedestrians, weather, day and night, and disasters. Twelve smaller maps cover landmarks in the rest of the province, from Gunung Merapi to the south coast.

JogjaSim is a fork of [JakSim](https://github.com/alexandephilia/JakSim) by 0xNihilist (MIT). The engine, simulation, shaders and building kits are theirs. This fork replaces the city: new map data, landmarks, labels, buses and place names. The original README is in [docs/upstream/JAKSIM-README.md](docs/upstream/JAKSIM-README.md).

## Two engines

JogjaSim now opens in a light engine written for this fork. It draws the whole city at full resolution on a laptop with integrated graphics. Since 25 December 2026 it also has the disasters, weather, kinds of day, sound, inspector and drawing styles of the JakSim engine. The JakSim engine is still included; it has finer materials and lighting, and people with daily trips.

![The city around Tugu with the list of running buses](docs/screenshots/ringan/monitor.jpg)

The left edge of the page is the line from Merapi through Tugu and the Kraton to the south sea: places stand in their real order, and the red mark is the camera. The top edge shows the day as a lurik cloth. Each thread is five minutes of the timetable in the colour of the busiest line; drag along it to set the clock.

The transport monitor:

- **Bus and train:** every Trans Jogja bus on the map, with its next stop, time to arrival, speed and delay. Click one to follow it, or ride along behind it.
- **Stops:** the next arrivals at any stop or station.
- **Junctions:** a camera over each of the 70 junctions with traffic lights, with the countdown and the queue of every approach.

| | |
|---|---|
| ![Following a line 11 bus with its next stops](docs/screenshots/ringan/follow-bus.jpg)<br>Following a bus | ![A camera view over a junction near Titik Nol](docs/screenshots/ringan/junction-camera.jpg)<br>Junction camera |

![Malioboro and its street lamps at night](docs/screenshots/ringan/night.jpg)

![A crater at Tugu with fires around it and the count of damaged buildings](docs/screenshots/ringan/disaster.jpg)

Nineteen disasters can be started, most of them at a place you click, among them the earthquake of 27 May 2006, an eruption of Merapi, meteors, a tornado and invented attacks. All damage is simulated, and one button repairs the city.

These positions are not GPS. Bus lines, stops, service hours and most intervals come from OpenStreetMap, and the page computes where each bus should be. Street traffic, delays and traffic light timing are simulated, and train times are estimates, not the KAI timetable. Where OpenStreetMap has gaps in a bus line, the order of its pieces is inferred, so some lines are longer than in reality.

Measured one after the other on the same laptop (AMD Vega 8 graphics, 25 December 2026, other programs running):

| | Light engine | JakSim engine, light mode |
|---|---|---|
| Area | whole city | heritage core |
| Everything loaded | 4.6 s | 48 s |
| Frame rate at the opening view | 60 fps | 2.5 fps |
| Drawn resolution in a 1280 x 800 window | 1280 x 800 | 1088 x 680 |
| Memory of Chrome | 920 MB | 1,615 MB |
| JavaScript memory | 147 MB | 562 MB |

With the whole city in view the light engine draws about 40 fps, and about 26 to 30 fps while a large explosion fills the picture. [docs/ringan.md](docs/ringan.md) explains how it works.

## Landmarks

Buildings with a shape of their own, read from photographs that are listed in [docs/research/yogya-landmarks.md](docs/research/yogya-landmarks.md). These six are from the light engine:

| | |
|---|---|
| ![Pools, tower and walls of Taman Sari](docs/screenshots/ringan/taman-sari.jpg)<br>Umbul Pasiraman, Taman Sari | ![The round two-storey ring of Sumur Gumuling](docs/screenshots/ringan/sumur-gumuling.jpg)<br>Sumur Gumuling, Taman Sari |
| ![A white corner bastion with guard turrets](docs/screenshots/ringan/pojok-beteng.jpg)<br>Pojok Beteng Wetan | ![A Chinese temple with dragons on its roof](docs/screenshots/ringan/klenteng.jpg)<br>Klenteng Fuk Ling Miau, Gondomanan |
| ![White bank front with two domed towers](docs/screenshots/ringan/bank-indonesia.jpg)<br>Former Javasche Bank | ![The oval stadium with two curved roofs](docs/screenshots/ringan/mandala-krida.jpg)<br>Stadion Mandala Krida |

The rest are from the JakSim engine:

| | |
|---|---|
| ![East front of Stasiun Tugu between its platform roofs](docs/screenshots/yogya/stasiun-tugu.jpg)<br>Stasiun Yogyakarta (Tugu) | ![A train crossing the bridge at Kewek](docs/screenshots/yogya/kewek.jpg)<br>Railway bridge at Kewek, over Kali Code |
| ![Kridosono with its painted wall, stand and pool](docs/screenshots/yogya/kridosono.jpg)<br>Stadion Kridosono | ![The Titik Nol crossing](docs/screenshots/yogya/titik-nol.jpg)<br>Titik Nol, with BNI 1946 and the post office |
| ![The presidential palace and its garden](docs/screenshots/yogya/gedung-agung.jpg)<br>Gedung Agung | ![Fort Vredeburg inside its walls](docs/screenshots/yogya/vredeburg.jpg)<br>Fort Vredeburg |
| ![The three red roofs of Masjid Gedhe Kauman](docs/screenshots/yogya/masjid-gedhe-kauman.jpg)<br>Masjid Gedhe Kauman | ![The Kraton front hall beside the sand square](docs/screenshots/yogya/pagelaran.jpg)<br>Bangsal Pagelaran and Alun-Alun Utara |
| ![The Kotagede mosque behind brick walls and tiered gates](docs/screenshots/yogya/kotagede.jpg)<br>Masjid Gedhe Mataram, Kotagede | ![UGM's Balairung around its court](docs/screenshots/yogya/balairung-ugm.jpg)<br>Balairung, UGM |
| ![Dark and red roofs around the sand courts of the Kraton](docs/screenshots/yogya/kraton.jpg)<br>The Kraton courts | ![The broad stepped roof of Grha Sabha Pramana](docs/screenshots/yogya/grha-sabha-pramana.jpg)<br>Grha Sabha Pramana, UGM |
| ![The UNY rectorate behind its clock tower](docs/screenshots/yogya/uny-rektorat.jpg)<br>Rectorate, UNY | ![Masjid Syuhada with its green roof and white dome](docs/screenshots/yogya/masjid-syuhada.jpg)<br>Masjid Syuhada, Kotabaru |

The city around Malioboro and Kali Code, with the railway behind:

![Rooftops around Malioboro and Kali Code](docs/screenshots/yogya/malioboro-code.jpg)

The pictures are from the full map (`npm run play -- --full`), except the last two rows of the table, which are from light mode. The controls are hidden. Footprints are real; most heights and many details are estimates.

## The rest of the province

In the light engine, open the Places tab; in the JakSim engine, click the pin button between the Tugu button and the compass. It lists 66 places by regency. A place on the loaded map is reached at once. A place on another map loads that map, so only one map uses memory at a time.

![The Places menu open over Pantai Baron](docs/screenshots/yogya/places-menu.jpg)

| | |
|---|---|
| ![The ash cone of Merapi above forest](docs/screenshots/yogya/merapi.jpg)<br>Gunung Merapi, Sleman | ![The main temples of Prambanan](docs/screenshots/yogya/prambanan.jpg)<br>Candi Prambanan, Sleman |
| ![The white cone of Monjali in its pond](docs/screenshots/yogya/monjali.jpg)<br>Monumen Jogja Kembali, Sleman | ![Terraced temple of Kalasan in its yard](docs/screenshots/yogya/kalasan.jpg)<br>Candi Kalasan, Sleman |
| ![Surf and dark sand at Parangtritis](docs/screenshots/yogya/parangtritis.jpg)<br>Pantai Parangtritis, Bantul | ![The long stair to the royal tombs](docs/screenshots/yogya/imogiri.jpg)<br>Imogiri, Bantul |
| ![Boats and an islet at Drini](docs/screenshots/yogya/drini.jpg)<br>Pantai Drini, Gunungkidul | ![The rock island of Timang](docs/screenshots/yogya/timang.jpg)<br>Pantai Timang, Gunungkidul |
| ![Rock domes above the forest](docs/screenshots/yogya/nglanggeran.jpg)<br>Nglanggeran, Gunungkidul | ![Moles with tetrapods at Glagah](docs/screenshots/yogya/glagah.jpg)<br>Pantai Glagah, Kulon Progo |
| ![Animals and visitors in Gembira Loka](docs/screenshots/yogya/gembira-loka.jpg)<br>Gembira Loka zoo, in the city | ![A horse carriage waiting beside Jalan Malioboro](docs/screenshots/yogya/andong.jpg)<br>Andong on Malioboro |
| ![Rows of small temples around Candi Sewu](docs/screenshots/yogya/sewu.jpg)<br>Candi Sewu, Sleman | ![The twin monasteries of Plaosan](docs/screenshots/yogya/plaosan.jpg)<br>Candi Plaosan, Sleman |
| ![Candi Sambisari between grass terraces](docs/screenshots/yogya/sambisari.jpg)<br>Candi Sambisari, Sleman | ![Umbrellas on the dark sand of Parangkusumo](docs/screenshots/yogya/parangkusumo.jpg)<br>Pantai Parangkusumo, Bantul |
| ![The river mouth and fishing boats at Baron](docs/screenshots/yogya/baron.jpg)<br>Pantai Baron, Gunungkidul | ![Kukup with its two islets](docs/screenshots/yogya/kukup.jpg)<br>Pantai Kukup, Gunungkidul |
| ![The beach road at Indrayanti](docs/screenshots/yogya/indrayanti.jpg)<br>Pantai Indrayanti, Gunungkidul | ![The rock pillar at Siung](docs/screenshots/yogya/siung.jpg)<br>Pantai Siung, Gunungkidul |
| ![The temple above the beach at Ngobaran](docs/screenshots/yogya/ngobaran.jpg)<br>Pantai Ngobaran, Gunungkidul | ![The round reservoir on the Nglanggeran ridge](docs/screenshots/yogya/embung.jpg)<br>Embung Nglanggeran, Gunungkidul |
| ![The wavy white roof of the airport terminal](docs/screenshots/yogya/bandara-yia.jpg)<br>Yogyakarta International Airport, Kulon Progo |  |

These pictures are from light mode.

| Map | `?map=` | Places |
|---|---|---|
| Monjali | `monjali` | Monumen Jogja Kembali |
| Sambisari, Kalasan | `kalasan` | Three temples |
| Prambanan | `prambanan` | Prambanan, Sewu, Plaosan, Sojiwan, Ratu Boko, Tebing Breksi, Ijo |
| Merapi | `merapi` | Merapi, Bunker Kaliadem, Kaliurang, Tlogo Putri, two museums |
| Parangtritis | `parangtritis` | Parangtritis, Parangkusumo, Depok, Gumuk Pasir, the paragliding hill |
| Imogiri | `imogiri` | Royal tombs, Mangunan, Puncak Becici |
| Baron to Indrayanti | `baron` | Thirteen beaches and the Baron lighthouse |
| Timang to Wediombo | `wediombo` | Timang, Jogan, Siung, Wediombo |
| Ngobaran | `ngobaran` | Ngobaran, Ngrenehan, Nguyahan |
| Nglanggeran | `nglanggeran` | The old volcano and its reservoir |
| Glagah | `glagah` | The beach and Yogyakarta International Airport |
| Waduk Sermo | `sermo` | The reservoir and Kalibiru |

Coasts, roads, buildings and temple outlines come from OpenStreetMap, and hills from open elevation data. Photographs were used only to see what a place looks like. Animals, boats, stalls and plants stand at invented positions. [docs/research/diy-landmarks.md](docs/research/diy-landmarks.md) says what was seen in photographs and what was guessed.

## Run it

```bash
npm install
npm run play               # light engine in its own Chrome window
npm run play -- --merapi   # another map; use any name from the ?map= column
npm run play -- --kotagede # start in Kotagede; also --stasiun, --ugm and --zoo
npm run play -- --build    # bake and build first, after changing the code
```

The first run bakes the 13 maps, which takes about a minute. `npm run dev:ringan` starts a development server at http://127.0.0.1:8099/, and `npm run build:ringan` writes a static site to `dist-ringan/`.

Keys: W A S D move, Q E turn, R F zoom, T G tilt, Space pauses, L returns to live time, 1 to 6 open the tabs, M opens transport, P opens the places, I inspects, O changes the projection, C the drawing style, N turns on sound, U hides the interface, H shows help.

### The JakSim engine

```bash
npm run dev                          # http://127.0.0.1:8098/
npm run build                        # static site in dist/
npm run play -- --lama               # light mode
npm run play -- --lama --sharp       # light mode at full resolution
npm run play -- --lama --kotagede    # light mode for Kotagede instead of the heritage core
npm run play -- --lama --stasiun     # light mode for Tugu, both railway stations and Kridosono
npm run play -- --lama --ugm         # light mode for the UGM, UNY and Sanata Dharma campuses
npm run play -- --lama --zoo         # light mode for Gembira Loka zoo
npm run play -- --lama --merapi      # light mode for a separate map
npm run play -- --full               # whole map, full quality
npm run play -- --lama --build       # rebuild first, after changing the code
```

Light mode (`?lite=1`) loads only the heritage core, from Tugu to the southern city wall: about 29,000 buildings, a small fleet and simpler effects. `?lite=kotagede` loads Kotagede instead, about 7,500 buildings. `?lite=stasiun` loads the strip from Tugu to Stasiun Lempuyangan, with the trains and Kridosono. `?lite=ugm` loads the northern campuses. Pakualaman is only on the full map. The Tugu button beside the compass brings the view back to Tugu; in Kotagede it returns to the opening view. Measured in the launcher on a Ryzen 5 2500U with Vega 8 graphics, repeat visits:

| | Full | Light | Light, Kotagede |
|---|---|---|---|
| Load | about 190 s (one run) | about 32 s | about 26 s |
| Frame rate at the opening view | about 2 fps | about 7 fps | 6 to 7 fps |
| JavaScript memory | about 1,900 MB | about 500 MB | about 310 MB |

The separate maps are lighter. Measured on the same laptop, repeat visits, with little else running. With the processor busy, loading took up to 94 s:

| | Light | Full |
|---|---|---|
| Load | 16 to 39 s | Baron 35 s, Prambanan 71 s |
| Frame rate at the opening view | 5 to 28 fps | Baron 10 fps, Prambanan 5 fps |
| JavaScript memory | 180 to 690 MB | Baron 410 MB, Prambanan 720 MB |

The first light visit takes 70 to 100 s, because Chrome has to compile the shaders once. The launcher gives Chrome a larger shader cache; with the default 6 MB cache it compiles them again on every visit.

The first run compiles the map, which takes a few minutes. Add `?city=jakarta` to the address to open the original Jakarta world. That world is much heavier: on a laptop with integrated graphics it drew its first view after 2.6 minutes and had not finished loading after 8. Yogyakarta takes about 3 minutes on the same laptop.

## What is on the map

| | |
|---|---|
| Area | 5.75 x 7.8 km: the city core and Kotagede |
| Buildings | 157,908 footprints from OpenStreetMap |
| Roads | 13,755 segments |
| Named places | 1,898 from OpenStreetMap, about 10,000 from Overture Maps |
| Terrain | Copernicus DEM, 76 to 149 m |

Hand-built landmarks: Tugu Pal Putih, the Kraton halls and its city wall, Plengkung Nirbaya and Tarunasura, Masjid Gedhe Kauman, Gedung Agung, Fort Vredeburg, the Taman Sari pools and Pulo Kenanga, BNI 1946, the central post office, De Javasche Bank, and UGM's Balairung. Along the railway: Stasiun Yogyakarta (Tugu), Stasiun Lempuyangan, the bridges at Kewek and Jalan Tentara Rakyat Mataram, and Stadion Kridosono. In Kotagede: Masjid Gedhe Mataram with its moat, the walled royal cemetery and its four tiered gates, the Sendang Seliran pool, Pasar Legi and the ANIEM power house. Every other building uses its real footprint with a generated facade.

On the campuses of UGM, UNY, UIN Sunan Kalijaga, Sanata Dharma and others, about 600 buildings have their own shape. Those with a known photograph follow it: Grha Sabha Pramana, the campus mosque, the Pertamina Tower, the UGM library, the UNY rectorate. The rest get the walls, roof colour and facade type of their campus, which is a guess. In the city: the Kidul Loji, Bintaran, Kotabaru and Gondokusuman churches, Masjid Syuhada, Museum Perjuangan, Pasar Beringharjo, Grand Inna, Melia, Phoenix and Pura Pakualaman.

Three trains run on the mapped tracks: a long-distance train each way, and a Commuter Line set that shuttles between Tugu and the east. They stop at both stations. There is no real timetable behind them.

Most landmark heights are estimates from photographs. [docs/research/yogya-landmarks.md](docs/research/yogya-landmarks.md) says which facts are sourced, seen or guessed.

## Disasters

Disasters run in the JakSim engine only (`npm run play -- --lama`). Open the Disasters menu, choose one, then click a place on the map. JakSim's meteors, nuclear blasts, earthquakes and alien tripods are still there. This fork adds three that move through the city:

| | Choices | What it does |
|---|---|---|
| Tornado | Whirlwind, Tornado | Wanders along a path, tears roofs and trees, carries debris |
| UFO | Scouts, Mothership | Scouts fire bolts at roofs; the mothership hovers over a block and burns it |
| Kaiju | 70 m, 140 m | An original giant monster that walks through buildings and breathes fire |

| | |
|---|---|
| ![A 70 m monster breathing fire down a street](docs/screenshots/yogya/kaiju-fire.jpg)<br>Kaiju, 70 m | ![A 140 m horned monster among the roofs](docs/screenshots/yogya/kaiju.jpg)<br>Kaiju, 140 m |
| ![A huge saucer lowering a beam onto the city](docs/screenshots/yogya/ufo-mothership.jpg)<br>Mothership | ![Two small saucers over a street](docs/screenshots/yogya/ufo-scouts.jpg)<br>Scouts |
| ![A dark funnel among the buildings](docs/screenshots/yogya/tornado.jpg)<br>Tornado | |

These pictures were taken in light mode near Malioboro.

## Rebuild the data

```bash
python3 scripts/yogya/fetch-osm.py          # OpenStreetMap, through Overpass
python3 scripts/yogya/compile-osm.py        # public/data/yogya.json.gz
node scripts/yogya/fetch-dem.mjs            # terrain
python3 scripts/yogya/compile-pois.py       # named places
python3 scripts/yogya/compile-heritage.py   # walls and pools
python3 scripts/yogya/compile-kotagede.py   # Kotagede courts, gates and graves
python3 scripts/yogya/fetch-places.py       # Overture Maps, needs duckdb
node scripts/yogya/compile-kampus.mjs       # campus building list
npm run compile:yogya
python3 scripts/yogya/peta.py               # the separate maps: OpenStreetMap and terrain
npm run compile:maps
```

`scripts/yogya/area.json` sets the map bounds. `node scripts/yogya/shoot.mjs` opens the city in Chrome, lists errors and saves landmark views.

## Credits

- JakSim by 0xNihilist, MIT licence
- Map data © OpenStreetMap contributors, ODbL
- Overture Maps Foundation
- Copernicus DEM, ESA
- Terrain Tiles on AWS (Mapzen), for the hills of the separate maps
- Reference photographs from Wikimedia Commons, listed in `docs/research/`; none is included here
