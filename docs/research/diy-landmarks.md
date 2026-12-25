# Research Dossier: landmarks of Daerah Istimewa Yogyakarta outside the city

- **Modules**: `src/world/landmarks/yogya/` (`stage1-diy.js` chooses the builder of the loaded map), `lahan.js` for hills, sea, sand and plants
- **Maps**: `src/data/yogya-maps.js`, twelve separate maps opened with `?map=<key>`, each with its own origin at world (5450, 0)
- **Fidelity Tier**: A for the landmarks below, C for every other building (real footprint, procedural facade)

Status tags are explained in `yogya-landmarks.md`: `VERIFIED`, `OBSERVED`, `INFERRED`, `UNKNOWN`. `SIMULATED` marks invented positions of people, animals, boats, carts, stalls and plants.

## Source Ledger

| # | Source | Subject | Reference | Status | Used for |
|---|---|---|---|---|---|
| 1 | OpenStreetMap | all maps | Overpass extracts made by `scripts/yogya/peta.py`, ODbL | `VERIFIED` | Footprints, roads, coast, beaches, islets, temple sites, zoo boundary and five mapped enclosures |
| 2 | Wikimedia Commons | Prambanan | `File:Candi Prambanan - Kompleks Candi Prambanan 1.jpg` (CC BY 4.0), `File:A Good Morning in Prambanan Temple.jpg` (CC BY 2.0) | `OBSERVED` | Silhouette of the three main temples, tier count, pinnacles |
| 3 | Wikimedia Commons | Sewu, Plaosan | `File:Sewu temple 2022.jpg` (CC BY-SA 4.0), `File:Sewu temple view with Mount Merapi in the background.jpg` (CC BY 2.0), `File:Candi Plaosan dan Gunung Merapi.jpg` (CC BY-SA 4.0), `File:Candi 'Kembar' Plaosan.jpg` (CC BY-SA 4.0), `File:Candi Plaosan (1).jpg` (CC BY-SA 4.0) | `OBSERVED` | Main temple mass, rows of small temples, twin two-storey monasteries |
| 4 | Wikimedia Commons | Kalasan, Sari | `File:Kalasan Temple from the south-south-east, 23 November 2013.jpg` (CC BY-SA 3.0), `File:Candi Sari from the front, 23 November 2013.jpg` (CC BY-SA 3.0) | `OBSERVED` | Octagonal upper body; three-part roof and two rows of windows |
| 5 | Wikimedia Commons | Ratu Boko | `File:005 Gate (28938938431).jpg` (CC BY 2.0), `File:001 Overview of Mian Entrance (28728858970).jpg` (CC BY 2.0), `File:033 Roof of Palace (28938849181).jpg` (CC BY 2.0) | `OBSERVED` | Double gate, stairs, terrace edges |
| 6 | Wikimedia Commons | Tebing Breksi | `File:Tebing Breksi - Sleman, YO (24 January 2023) 03.jpg` (CC BY-SA 4.0), `File:Tebing Breksi, Kabupaten Sleman, Yogyakarta.jpg` (CC BY-SA 4.0), `File:Patung Naga di Tebing Breksi.jpg` (CC BY-SA 4.0) | `OBSERVED` | Sawn cliff faces, colour of the tuff, carved naga |
| 7 | Wikimedia Commons | Merapi and its bunker | `File:Langit Biru Gunung Merapi.jpg` (CC BY-SA 4.0), `File:Gunung Merapi dari Kejauhan.jpg` (CC BY 4.0), `File:Bunker Kaliadem.jpg` (CC BY-SA 4.0), `File:Merapi dari Bukit Klangon tahun 2024.jpg` (CC BY 4.0), `File:Build Mount Merapi Museum.jpg` (CC BY-SA 4.0) | `OBSERVED` | Bare ash cone, gullies, plume; bunker mouth in the slope |
| 8 | Wikimedia Commons | Ullen Sentalu | `File:Museum Ullen Sentalu Yogyakarta.jpg` (CC BY-SA 4.0), `File:Ullen Sentalu.jpg` (CC BY-SA 4.0) | `OBSERVED` | Dark stone walls and roofs among trees |
| 9 | Wikimedia Commons | Monjali | `File:Monumen Yogya Kembali.JPG` (CC BY-SA 4.0) | `OBSERVED` | White cone, ring building, pond and causeways |
| 10 | Wikimedia Commons | Parangtritis and the dunes | `File:View of the coast of Parangtritis Beach seen from Paralayang Peak.jpg` (CC BY-SA 4.0), `File:Andhong, a horse carriage on the coast of Parangtritis Beach (1).jpg` (CC BY-SA 4.0), `File:Suasana Pantai Parangtritis dengan beberapa Mobil Jip Off-Road.jpg` (CC BY-SA 3.0), `File:Gumuk Pasir Parangkusumo 1.jpg` (CC BY-SA 4.0) | `OBSERVED` | Black-grey sand, carriages, jeeps, bare dunes |
| 11 | Wikimedia Commons | Imogiri | `File:Map of Astana Pajimatan Himagiri cemetery.jpg` (CC BY-SA 4.0), `File:KITLV A208 - Onderste gedeelte van de trappen naar de vorstelijke graven te Imogiri, de begraafplaats van het Mataramse vorstenhuis, nabij Jogjakarta, KITLV 37531.tiff` (CC BY 4.0) | `OBSERVED` | Long straight stair between trees |
| 12 | Wikimedia Commons | Baron, Kukup, Drini, Indrayanti | `File:Pantai Baron 4 Juni 2023.jpg` (CC BY-SA 3.0), `File:Baron Beach Gunung Kidul.jpg` (CC BY-SA 3.0), `File:Pantai Kukup dari atas Pulau Jumpino 4 Juni 2023.jpg` (CC BY-SA 3.0), `File:Pantai Kukup-1.jpg` (CC BY-SA 4.0), `File:Kukup Beach.jpg` (CC BY-SA 4.0), `File:Pantai Drini, Gunungkidul.jpg` (CC BY-SA 4.0), `File:Perahu di Pantai Drini.jpg` (CC BY-SA 4.0), `File:Indrayanti Beach, Gunungkidul, Yogyakarta.jpg` (CC BY-SA 4.0), `File:Pantai Indrayanti (Pulang Sawal) Gunungkidul.jpg` (CC BY 4.0) | `OBSERVED` | River mouth, islet and bridge, outrigger boats, umbrellas |
| 13 | Wikimedia Commons | Timang, Siung, Wediombo | `File:Pemandangan Pantai Timang dan Pulau Panjang.jpg` (CC BY-SA 3.0), `File:Pantai Siung.jpg` (CC BY-SA 4.0), `File:WATU TOGOG PANTAI SIUNG.jpg` (CC BY-SA 4.0), `File:Wediombo Beach 1, 2022-01-05.jpg` (CC BY-SA 4.0), `File:Pantai Wediombo.jpg` (CC BY-SA 4.0) | `OBSERVED` | Rock island and gondola, rock pillar, long bay |
| 14 | Wikimedia Commons | Ngobaran | `File:Ngobaran Beach.jpg` (CC BY-SA 4.0), `File:Pantai Ngobaran (1).jpg` (CC BY-SA 4.0), `File:Pantai Ngobaran (4).jpg` (CC BY-SA 4.0), `File:Pantai Ngobaran (7).jpg` (CC BY-SA 4.0), `File:Pantai Ngobaran (8).jpg` (CC BY-SA 4.0) | `OBSERVED` | Temple on the cliff, nagas, white figures |
| 15 | Wikimedia Commons | Nglanggeran | `File:Puncak G Api Purba Nglanggeran (Pathuk Gunungkidul).jpg` (CC BY 4.0), `File:Desa-Nglanggeran.jpg` (CC BY-SA 4.0), `File:Embung Nglanggeran.jpg` (CC BY-SA 4.0), `File:Bukit purba dibalik embung nglanggeran.jpg` (CC BY-SA 4.0) | `OBSERVED` | Fluted rock domes, round reservoir on the ridge |
| 16 | Wikimedia Commons | Glagah and the airport | `File:Glagah Beach.jpg` (CC BY-SA 4.0), `File:Wave Breaker On Glagah Beach (246870295).jpeg` (CC BY 3.0), `File:Bandar Udara Internasional Yogyakarta (1).jpg` (CC BY-SA 4.0), `File:Flughafen Yogyakarta - Yogyakarta Airport (2025) - IMG 05.jpg` (CC BY 4.0) | `OBSERVED` | Tetrapods on the moles; wavy white terminal roof |
| 17 | Wikimedia Commons | Gembira Loka | `File:Gajah di Gembira Loka.jpg` (CC BY-SA 4.0), `File:Gembira Loka Zoo in Yogyakarta.jpg` (CC BY-SA 4.0) | `OBSERVED` | Elephant yard, lake |
| 18 | Terrain Tiles on AWS (Mapzen, terrarium format) | hills | read by `scripts/yogya/peta.py` | `VERIFIED` | Relief grid. It is coarser than a cliff, so cliffs are smoother than in reality and are added by hand |
| 19 | Wikipedia, [Yogyakarta International Airport](https://en.wikipedia.org/wiki/Yogyakarta_International_Airport); [Structurae](https://structurae.net/en/structures/yogyakarta-international-airport) | airport | read on 26 December 2026 | `VERIFIED` | Runway 3,250 x 45 m |
| 20 | [Koran Jakarta, 4 June 2026](https://koran-jakarta.com/2026-06-04/adisutjipto-masih-beroperasi-sultan-buka-peluang-optimalisasi-layanan-penerbangan) | airport | read on 26 December 2026 | `VERIFIED` | Jets use this airport, propeller aircraft still use Adisutjipto |
| 21 | [World Agroforestry](https://apps.worldagroforestry.org/treedb2/speciesprofile.php/docs/policydocument.pdf?Spid=18090), [conifers.org](https://conifers.org/pi/Pinus_merkusii.php), [Visiting Jogja](https://visitingjogja.jogjaprov.go.id/en/?p=14441) | pines of Mangunan | read on 26 December 2026 | `VERIFIED` species | Straight trunk without branches for 15 to 25 m, open crown, red-brown bark. The size of the trees at Mangunan is `UNKNOWN` |

The photographs were looked at for shape, proportion and colour. None is copied into the repository or used as a texture. No Google 3D model or Street View picture was used.

## What Was Built

| Landmark | Position | Look | Open questions |
|---|---|---|---|
| Prambanan, Sewu, Plaosan, Sojiwan, Ijo | `VERIFIED` OSM outlines of every mapped temple and ruin | main temples `OBSERVED`; Sojiwan and Ijo `INFERRED` | Reliefs and statues are not modelled |
| Kalasan, Sari | `VERIFIED` | `OBSERVED` | Kalasan is drawn whole; the real roof is partly lost |
| Sambisari | `VERIFIED` | `INFERRED` | The pit is 6.5 m deep. The ground of the engine is level, so terraces are raised around the temple instead |
| Ratu Boko, Tebing Breksi | `VERIFIED` | `OBSERVED` | The angle of the gates was not checked against a plan |
| Merapi | relief `VERIFIED` | ash above 1,080 m of map height and plume `OBSERVED` | The dome changes with every eruption; its present shape is `UNKNOWN` |
| Bunker Kaliadem, Ullen Sentalu | `VERIFIED` | `OBSERVED` | Museum rooms below ground are not modelled |
| Museum Sisa Hartaku, Stonehenge Merapi, Plunyon, Klangon | `VERIFIED` | `INFERRED` | Not compared with photographs |
| Monjali | `VERIFIED` | `OBSERVED` | Reliefs on the wall are not modelled |
| Gembira Loka | boundary, lake and five enclosures `VERIFIED`; the other enclosures `SIMULATED` | elephant yard `OBSERVED`, the rest `INFERRED` | Real enclosure plan `UNKNOWN` |
| Parangtritis, Parangkusumo, Depok, Gumuk Pasir | `VERIFIED` | beach and dunes `OBSERVED`; Cepuri `INFERRED` | Dunes move; their crests are invented |
| Imogiri tombs, Mangunan, Becici | `VERIFIED` | stair and plan of the courts `OBSERVED`; decks, pine rows and the height of the pines `INFERRED` | Inner courts are closed to photographs and are kept plain. The pines are *Pinus merkusii*: bare trunk, open crown |
| Baron, Kukup, Drini, Indrayanti, Pok Tunggal and the beaches between | `VERIFIED` coast and islets | `OBSERVED`; Baron lighthouse and Pok Tunggal `INFERRED` | Cliff heights are `INFERRED` |
| Timang, Siung, Wediombo, Jogan | `VERIFIED` | first three `OBSERVED`; Jogan `INFERRED` | The Jogan fall is steeper in reality |
| Ngobaran, Ngrenehan | `VERIFIED` | Ngobaran `OBSERVED`, Ngrenehan `INFERRED` | |
| Nglanggeran domes, reservoir | `VERIFIED` | `OBSERVED` | Only the larger domes stand; their heights come from the relief |
| Glagah, Yogyakarta International Airport | `VERIFIED` | terminal and beach `OBSERVED`; markings, stand order and vehicles on the apron `INFERRED` | Flights are `SIMULATED`, see below |
| Waduk Sermo, Kalibiru | `VERIFIED` | `INFERRED` | |

## Airport

| Thing | Status | Note |
|---|---|---|
| Runway, 21 taxiway lines, apron, 10 stands, 10 jet bridges | `VERIFIED` | OpenStreetMap, aerodrome way 544170813 and runway way 635429008. The mapped runway is 3,242 m long. The airport has more stands than are mapped |
| Width of the taxiways, paint, lights, order of the stands, vehicles on the apron | `INFERRED` | Usual practice for this size of airport, not a survey |
| Size of the jet and the turboprop | `INFERRED` | Published dimensions of common types; the liveries are invented |
| Flights | `SIMULATED` | The number of flights in a day was not found, so none is claimed |

## Street Life

| Thing | Status | Note |
|---|---|---|
| Becak | `INFERRED` | Share of the traffic is a guess |
| Motorcycles, bicycles, joggers | `SIMULATED` | Their number by hour is a guess; the motorcycles copy no make |
| Andong on Malioboro | `INFERRED` look, `SIMULATED` places | 25 stand along the mapped centre line of the street, behind the stone balls |
| Walkers | `SIMULATED` | The region is the axis from Tugu to the Kraton. Separate maps have walkers only where the opening place is on level ground, 40 % as many as the city. The four gates of the Prambanan court follow the mapped stairs |
| Batik and lurik shirts, scooter and car colours, house paint, roof tile ages, joglo peaks | `INFERRED` | Shares are choices for variety, not a count |
| Cattle, goats, ducks, egrets | `SIMULATED` | Herds on open ground clear of roads, water and houses |
