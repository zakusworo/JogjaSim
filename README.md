# JogjaSim

![Tugu Pal Putih in JogjaSim, with traffic circling the monument](docs/screenshots/yogya/tugu.jpg)

A 3D simulation of Yogyakarta that runs in the browser. It shows the city from UGM to the southern city wall and Kotagede at 1:1 scale, with traffic, trains, pedestrians, weather, day and night, and disasters. Twelve smaller maps cover landmarks in the rest of the province, from Gunung Merapi to the south coast.

JogjaSim is a fork of [JakSim](https://github.com/alexandephilia/JakSim) by 0xNihilist (MIT). The engine, simulation, shaders and building kits are theirs. This fork replaces the city: new map data, landmarks, labels, buses and place names. The original README is in [docs/upstream/JAKSIM-README.md](docs/upstream/JAKSIM-README.md).

## Two engines

JogjaSim now opens in a light engine written for this fork. It draws the whole city at full resolution on a laptop with integrated graphics. Since 25 December 2026 it also has the disasters, weather, kinds of day, sound, inspector and drawing styles of the JakSim engine. The JakSim engine is still included; it has interiors and people with daily trips.

![The city around Tugu with the Now page and the day chart](docs/screenshots/ringan/dashboard.jpg)

The page is a dashboard around the map. Now shows the hour, street traffic, buses by line, the next trains and the longest queues. The chart under the map is the whole day: each bar is five minutes of the timetable, dark when it has passed; drag along it to set the clock. Places lists the landmarks in their real order on the line from Merapi through Tugu and the Kraton to the south sea.

The city looks like a miniature on a table: one place is sharp, and everything before and behind it is blurred. The sharp place follows the pointer. K or the lens button turns this off.

The transport monitor:

- **Bus and train:** every Trans Jogja bus on the map, with its next stop, time to arrival, speed and delay. Click one to follow it, or ride along behind it.
- **Stops:** the next arrivals at any stop or station.
- **Junctions:** a camera over each of the 70 junctions with traffic lights, with the countdown and the queue of every approach.

| | |
|---|---|
| ![Following a line 1A bus with its next stops](docs/screenshots/ringan/follow-bus.jpg)<br>Following a bus | ![A camera view over the junction at Titik Nol](docs/screenshots/ringan/junction-camera.jpg)<br>Junction camera |

![Lit streets and windows around Tugu at night](docs/screenshots/ringan/night.jpg)

These positions are not GPS. Bus lines, stops, service hours and most intervals come from OpenStreetMap, and the page computes where each bus should be. Street traffic, delays and traffic light timing are simulated, and train times are estimates, not the KAI timetable. Buses and street traffic follow the one-way streets of OpenStreetMap, including rules that hold only at certain hours: Malioboro has no cars or motorcycles from 17:00 to 22:00. The path of a bus between two stops is computed, so it can differ from the real one. Sources and open points are in [docs/research/yogya-one-way.md](docs/research/yogya-one-way.md).

With the sound on, each place has its own: waves in three kinds along the coast, wind in the pines of Mangunan, gamelan in the Kraton before noon, silversmiths and the bedug at Kotagede, siamangs at the zoo. Quiet places are quiet. Most of these sounds are synthesised; [docs/research/yogya-sound.md](docs/research/yogya-sound.md) says what each one is based on.

Measured one after the other on the same laptop (AMD Vega 8 graphics, 25 December 2026, other programs running). This was before the dashboard, when the map still filled the window:

| | Light engine | JakSim engine, light mode |
|---|---|---|
| Area | whole city | heritage core |
| Everything loaded | 4.6 s | 48 s |
| Frame rate at the opening view | 60 fps | 2.5 fps |
| Drawn resolution in a 1280 x 800 window | 1280 x 800 | 1088 x 680 |
| Memory of Chrome | 920 MB | 1,615 MB |
| JavaScript memory | 147 MB | 562 MB |

With the dashboard and the miniature lens, in a 1280 x 800 window where the map is 1166 x 616, the same laptop draws 60 fps at Tugu by day and in night rain, 55 fps in a low view over the whole city, 45 fps just after a large meteor and 35 fps in a nuclear explosion. Without the lens the last three are 60, 49 and 39 fps. [docs/ringan.md](docs/ringan.md) explains how it works.

## Landmarks

Buildings with a shape of their own, read from photographs that are listed in [docs/research/yogya-landmarks.md](docs/research/yogya-landmarks.md). These six are from the light engine:

| | |
|---|---|
| ![Pools, tower and walls of Taman Sari](docs/screenshots/ringan/taman-sari.jpg)<br>Umbul Pasiraman, Taman Sari | ![The round two-storey ring of Sumur Gumuling](docs/screenshots/ringan/sumur-gumuling.jpg)<br>Sumur Gumuling, Taman Sari |
| ![A white corner bastion with guard turrets](docs/screenshots/ringan/pojok-beteng.jpg)<br>Pojok Beteng Wetan | ![A Chinese temple with dragons on its roof](docs/screenshots/ringan/klenteng.jpg)<br>Klenteng Fuk Ling Miau, Gondomanan |
| ![White bank front with two domed towers](docs/screenshots/ringan/bank-indonesia.jpg)<br>Former Javasche Bank | ![The oval stadium with two curved roofs](docs/screenshots/ringan/mandala-krida.jpg)<br>Stadion Mandala Krida |

More of the city, also from the light engine:

| | |
|---|---|
| ![East front of Stasiun Tugu between its platform roofs](docs/screenshots/yogya/stasiun-tugu.jpg)<br>Stasiun Yogyakarta (Tugu) | ![The railway bridge over the river at Kewek](docs/screenshots/yogya/kewek.jpg)<br>Railway bridge at Kewek, over Kali Code |
| ![Kridosono with its painted wall, stand and pool](docs/screenshots/yogya/kridosono.jpg)<br>Stadion Kridosono | ![The Titik Nol crossing](docs/screenshots/yogya/titik-nol.jpg)<br>Titik Nol, with BNI 1946 and the post office |
| ![The presidential palace and its garden](docs/screenshots/yogya/gedung-agung.jpg)<br>Gedung Agung | ![Fort Vredeburg inside its walls](docs/screenshots/yogya/vredeburg.jpg)<br>Fort Vredeburg |
| ![The three red roofs of Masjid Gedhe Kauman](docs/screenshots/yogya/masjid-gedhe-kauman.jpg)<br>Masjid Gedhe Kauman | ![The Kraton front hall beside the sand square](docs/screenshots/yogya/pagelaran.jpg)<br>Bangsal Pagelaran and Alun-Alun Utara |
| ![The Kotagede mosque behind brick walls and tiered gates](docs/screenshots/yogya/kotagede.jpg)<br>Masjid Gedhe Mataram, Kotagede | ![UGM's Balairung around its court](docs/screenshots/yogya/balairung-ugm.jpg)<br>Balairung, UGM |
| ![Dark and red roofs around the sand courts of the Kraton](docs/screenshots/yogya/kraton.jpg)<br>The Kraton courts | ![The broad stepped roof of Grha Sabha Pramana](docs/screenshots/yogya/grha-sabha-pramana.jpg)<br>Grha Sabha Pramana, UGM |
| ![The UNY rectorate behind its clock tower](docs/screenshots/yogya/uny-rektorat.jpg)<br>Rectorate, UNY | ![Masjid Syuhada with its green roof and white dome](docs/screenshots/yogya/masjid-syuhada.jpg)<br>Masjid Syuhada, Kotabaru |

The city around Malioboro and Kali Code, with the railway behind:

![Rooftops around Malioboro and Kali Code](docs/screenshots/yogya/malioboro-code.jpg)

All pictures on this page were taken in the light engine on 25 December 2026. In most of them the controls are hidden and the hour is set to the morning. Footprints are real; most heights and many details are estimates.

## The rest of the province

In the light engine, open the Places tab; in the JakSim engine, click the pin button between the Tugu button and the compass. It lists 66 places by regency. A place on the loaded map is reached at once. A place on another map loads that map, so only one map uses memory at a time.

![The Places menu open over Pantai Baron](docs/screenshots/yogya/places-menu.jpg)

| | |
|---|---|
| ![The ash cone of Merapi above forest](docs/screenshots/yogya/merapi.jpg)<br>Gunung Merapi, Sleman | ![The main temples of Prambanan](docs/screenshots/yogya/prambanan.jpg)<br>Candi Prambanan, Sleman |
| ![The white cone of Monjali in its pond](docs/screenshots/yogya/monjali.jpg)<br>Monumen Jogja Kembali, Sleman | ![Terraced temple of Kalasan in its yard](docs/screenshots/yogya/kalasan.jpg)<br>Candi Kalasan, Sleman |
| ![Surf and dark sand at Parangtritis](docs/screenshots/yogya/parangtritis.jpg)<br>Pantai Parangtritis, Bantul | ![Walled courts of the royal tombs on their hill](docs/screenshots/yogya/imogiri.jpg)<br>Imogiri, Bantul |
| ![Boats and an islet at Drini](docs/screenshots/yogya/drini.jpg)<br>Pantai Drini, Gunungkidul | ![The rock island of Timang](docs/screenshots/yogya/timang.jpg)<br>Pantai Timang, Gunungkidul |
| ![Domes of brown rock on a green ridge](docs/screenshots/yogya/nglanggeran.jpg)<br>Nglanggeran, Gunungkidul | ![Moles with tetrapods at Glagah](docs/screenshots/yogya/glagah.jpg)<br>Pantai Glagah, Kulon Progo |
| ![Animals and visitors in Gembira Loka](docs/screenshots/yogya/gembira-loka.jpg)<br>Gembira Loka zoo, in the city | ![Horse carriages on Jalan Malioboro](docs/screenshots/yogya/andong.jpg)<br>Andong on Malioboro |
| ![Rows of small temples around Candi Sewu](docs/screenshots/yogya/sewu.jpg)<br>Candi Sewu, Sleman | ![The twin monasteries of Plaosan](docs/screenshots/yogya/plaosan.jpg)<br>Candi Plaosan, Sleman |
| ![Candi Sambisari between grass terraces](docs/screenshots/yogya/sambisari.jpg)<br>Candi Sambisari, Sleman | ![Umbrellas on the dark sand of Parangkusumo](docs/screenshots/yogya/parangkusumo.jpg)<br>Pantai Parangkusumo, Bantul |
| ![The bay of Baron between green hills](docs/screenshots/yogya/baron.jpg)<br>Pantai Baron, Gunungkidul | ![Kukup with its two islets](docs/screenshots/yogya/kukup.jpg)<br>Pantai Kukup, Gunungkidul |
| ![The beach road at Indrayanti](docs/screenshots/yogya/indrayanti.jpg)<br>Pantai Indrayanti, Gunungkidul | ![The rock pillar at Siung](docs/screenshots/yogya/siung.jpg)<br>Pantai Siung, Gunungkidul |
| ![The temple above the beach at Ngobaran](docs/screenshots/yogya/ngobaran.jpg)<br>Pantai Ngobaran, Gunungkidul | ![The round reservoir on the Nglanggeran ridge](docs/screenshots/yogya/embung.jpg)<br>Embung Nglanggeran, Gunungkidul |
| ![The wavy white roof of the airport terminal](docs/screenshots/yogya/bandara-yia.jpg)<br>Yogyakarta International Airport, Kulon Progo |  |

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

Keys: W A S D move, Q E turn, R F zoom, T G tilt, Space pauses, L returns to live time, 1 to 7 open the pages, / searches, K turns the miniature lens on or off, M opens transport, P opens the places, I inspects, O changes the projection, C the drawing style, N turns on sound, U hides the interface, H shows help.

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

Nineteen disasters can be started, most of them at a place you click: four earthquakes, among them the one of 27 May 2006, an eruption of Merapi, two storms, three meteors, two nuclear explosions and seven invented attacks. Both engines have them. All damage is simulated, and one button repairs the city.

In the light engine the attackers and the meteor are modelled in Blender for this fork, and a storm is a volume of dust. The camera moves back when an attack starts and stays with the attacker until you move the map. The scripts are in `ringan/blender/`.

| | |
|---|---|
| ![A horned monster with glowing cracks in its skin above the roofs](docs/screenshots/ringan/kaiju.jpg)<br>Kaiju, 70 m | ![A larger monster breathing fire over the city](docs/screenshots/ringan/kaiju-titan.jpg)<br>Kaiju Titan, 140 m |
| ![A three-legged machine standing over streets](docs/screenshots/ringan/tripod.jpg)<br>Tripod | ![A huge round ship with a light under it](docs/screenshots/ringan/mothership.jpg)<br>Mothership |
| ![Three saucers over the roofs, one firing a beam](docs/screenshots/ringan/scouts.jpg)<br>The three scouts | ![A tornado raising dust between buildings](docs/screenshots/ringan/tornado.jpg)<br>Tornado |

![A burning rock falling towards the city](docs/screenshots/ringan/meteor.jpg)

### The giant robot

In the light engine you can send Jagabaya, a giant robot in the manner of tokusatsu series, against the kaiju, the tripods, the saucers or the mothership. The kaiju comes from the sea, falls from the sky or breaks out of the ground, and you can choose which. Five machines join in the sky in time with the music, the fight damages the city, and the battle has its own theme in the style of those series. Choose who wins or leave it open: there are 17 endings, and new ones come first. If an attacker is already in the city, "Send the robot" starts the fight where it stands.

![The robot fires a beam at the kaiju over the roofs around Tugu](docs/screenshots/ringan/robot-beam.jpg)

| | |
|---|---|
| ![The kaiju rises from the waves south of the city](docs/screenshots/ringan/kaiju-sea.jpg)<br>From the sea | ![The kaiju falls towards the roofs as a ball of fire](docs/screenshots/ringan/kaiju-sky.jpg)<br>From the sky |
| ![Head, arms and legs fly towards the body of the robot](docs/screenshots/ringan/robot-joining.jpg)<br>Five machines join | ![Beam against fire in the evening light](docs/screenshots/ringan/robot-night.jpg)<br>Against the Kaiju Titan at dusk |

The robot, its keris and its music are original work for JogjaSim. The instruments in the music come from the FluidR3 sound font by Frank Wen.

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
