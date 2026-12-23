# Research Dossier: Yogyakarta Heritage Axis

- **Module**: `src/world/landmarks/yogya/` (mounted by `stage1-yogya.js`)
- **Fidelity Tier**: A for the rows below marked "own builder"; every other building is C (real footprint, procedural facade)
- **World frame**: `scripts/yogya/area.json`. 1 unit = 1 m, +X east, +Z south, Tugu Pal Putih at (5451, 3.5)
- **Status of this file**: geometry written from the sources below. See the README for what has been inspected on screen.

Status tags follow `_TEMPLATE.md`: `VERIFIED`, `OBSERVED`, `INFERRED`, `UNKNOWN`.

## Source Ledger

| # | Source | View | Date | Reference | Status | Used for |
|---|---|---|---|---|---|---|
| 1 | OpenStreetMap | plan | 2026-12-23 | Overpass extract, ODbL | `VERIFIED` | All footprints, wall lines, pools, roads |
| 2 | Wikimedia Commons | street | undated in caption | `File:Yogyakarta Indonesia Tugu-Yogyakarta-02.jpg` (CC BY-SA 3.0) | `OBSERVED` | Tugu proportions |
| 3 | Wikimedia Commons | street | undated in caption | `File:Kraton Yogyakarta Pagelaran.jpg` (CC BY-SA 3.0) | `OBSERVED` | Pagelaran roof, frieze, porch, columns |
| 4 | Wikimedia Commons | street | undated in caption | `File:Alun-alun dan Siti Hinggil Kidul.jpg` (CC0) | `OBSERVED` | Sasana Hinggil roof form |
| 5 | Wikimedia Commons | street | 2025 | `File:Gedung Agung Istana Yogyakarta (2025) - IMG 03.jpg` (CC BY 4.0) | `OBSERVED` | Three hipped roofs, parapet, colonnade |
| 6 | KITLV via Commons | street | c. 1896 | `File:KITLV 4160 - Kassian Céphas - Gate, seen from the side ...` (public domain) | `OBSERVED` | Vredeburg wall batter and roof pitch |
| 7 | Wikipedia, detik.com, visitingjogja.jogjaprov.go.id | text | - | [Tugu Yogyakarta](https://en.wikipedia.org/wiki/Tugu_Yogyakarta) | `VERIFIED` | About 15 m since the 1889 rebuild; one [2014 paper](https://journal.isi.ac.id/index.php/JOUSA/article/download/794/152) gives 12 m |
| 8 | Wikimedia Commons | street | not dated in caption | `File:GrandMosqueYogya.JPG` (CC BY 3.0) | `OBSERVED` | Masjid Gedhe: red sheet roofs in three tiers, semicircular gate, pierced white wall |
| 9 | Wikimedia Commons | street | 2025 | `File:Bank BNI 1946 Yogyakarta (2025) 02.jpg` (CC BY 4.0) | `OBSERVED` | BNI: ribs, three floors, chamfered corner, stair tower, maroon roofs |
| 10 | Wikimedia Commons | street | 2021 | `File:The Post Office building of Yogyakarta (2021).jpg` (CC BY-SA 4.0) | `OBSERVED` | Post office arches, orange band, dark roof; domed towers of De Javasche Bank |
| 11 | Wikimedia Commons | street | not dated in caption | `File:0126 Java -Yogyakarta - waterpaleis Taman Sari.jpg` (CC BY-SA 4.0) | `OBSERVED` | Taman Sari plaster colour and pool rim |
| 12 | Wikimedia Commons | street | not dated in caption | `File:Armada 10 Trans Jogja.jpg` (CC BY-SA 4.0) | `OBSERVED` | Bus colours and layout of the livery |
| 13 | Kompas TV | text | March 2026 | [Rute Trans Jogja terbaru 2026](https://www.kompas.tv/info-publik/654812/rute-trans-jogja-terbaru-2026-lengkap-semua-jalur) | `VERIFIED` for 1A, 2A, 3A | Route names on the buses; routes 8, 10 and 11 come from older lists and may have changed |
| 14 | Wikimedia Commons | street | not dated in caption | `File:Balairung Universitas Gadjah Mada.jpg` (CC BY 4.0) | `OBSERVED` | Balairung front |

Photographs were used for proportions only. None is copied into the repository or used as a texture.

## What Was Built

| Landmark | OSM | Plan | Height | Elevation detail | Open questions |
|---|---|---|---|---|---|
| Tugu Pal Putih | n5380216213, w557935922 | centre `VERIFIED`; widths measured on source 2 | 15 m `VERIFIED` (sources disagree) | `OBSERVED` | Text of the four tablets is not modelled |
| Bangsal Pagelaran | w337341514 | `VERIFIED` | 11.5 m `INFERRED` | North porch, white pediment, red sheet roof `OBSERVED` | Column count and spacing `INFERRED` |
| Siti Hinggil, Tratag | w337344682, w337344683 | `VERIFIED` | `INFERRED` | Open hall `INFERRED` | Elevations `UNKNOWN` |
| Bangsal Srimanganti | w337344702 (mapped as the dance venue) | `VERIFIED` | `INFERRED` | `INFERRED` | The name is `INFERRED` from its use |
| Other Kraton halls | w337344707 to w610350310 | `VERIFIED` | `INFERRED` | `INFERRED` | Names left out on purpose until sourced |
| Sasana Hinggil Dwi Abad | w338498648 | `VERIFIED` | 14 m `INFERRED` from source 4 | Steep joglo roof, white walls `OBSERVED` | Footprint match `INFERRED` from position |
| Masjid Gedhe Kauman | w611384911, w1086011409 | `VERIFIED` | 20 m `INFERRED` | Three red roofs behind an open porch `OBSERVED` | Height |
| Gate of Masjid Gedhe | w611384681 | `VERIFIED` | 8.2 m `INFERRED` | Semicircular gable, wings and clock `OBSERVED` | Lettering |
| Gedung Agung | w285163525 | `VERIFIED` | 11 m `INFERRED` | `OBSERVED` | Rear and sides `UNKNOWN` |
| Gedung Senisono | w285163521 | `VERIFIED` | `INFERRED` | `UNKNOWN`, generic Indies elevation | All |
| Fort Vredeburg halls | w372482034 to w372482042, w721796996 | `VERIFIED` | `INFERRED` | Hipped tile roofs `OBSERVED` | Gate elevation `INFERRED` |
| Fort Vredeburg walls | w541539351, w1266561614, w1266561616 | `VERIFIED` | 5.2 m `INFERRED` | Plain plaster `OBSERVED` | Moat is shown only where OSM maps water |
| Kraton city wall | 5 `barrier=city_wall` ways | `VERIFIED` | 3.6 m `INFERRED` | `INFERRED` | Lost stretches stay open, as mapped |
| Plengkung Nirbaya, Tarunasura | w121643301, w529349093 | `VERIFIED` | `INFERRED` | Arched passage `INFERRED` | Ornament `UNKNOWN` |
| Umbul Binangun, Taman Sari | 3 `Pemandian` water ways | `VERIFIED` | - | `INFERRED` | Gapura Agung, the pool tower and Sumur Gumuling are not built yet |
| BNI 1946 | r6264058 | `VERIFIED` | 23 m `INFERRED` | `OBSERVED` | Tower position read from the plan's step; rear `UNKNOWN` |
| Post office | w283720477 | `VERIFIED` | 17 m `INFERRED` | `OBSERVED` | Rear `UNKNOWN` |
| De Javasche Bank | w283720504 | `VERIFIED` | 23 m `INFERRED` | Domed towers `OBSERVED` | Street front partly hidden in the photograph |
| Balairung UGM | r2617237 | `VERIFIED` | 18 m `INFERRED` | Portico, arcade, galleries, roof `OBSERVED` | Court elevations `UNKNOWN` |
| Pulo Kenanga | w610990852 | `VERIFIED` | 10.5 m `INFERRED` | `INFERRED` | No photograph used yet |
| Alun-Alun Utara | w120382997 | `VERIFIED`, tagged `surface=sand` | - | Sand ground, colour `INFERRED` | Alun-Alun Kidul is tagged as a park and stays grass |
| Ringin kurung (4 banyans) | n6895676227, n6895665972, n11911385559, n5318155228 | `VERIFIED` | - | Square walls `INFERRED` | Wall height |

City-wide rules that are guesses, not evidence:

- Buildings without a height or level tag use low-rise defaults (6.2, 7 or 9 m by plot size) in `scripts/yogya/compile-osm.py`.
- Clay tile leads on generated roofs, in `src/world/buildings/osm-buildings.js`.
- Buses, coaches and container trucks are fewer than in Jakarta, motorbikes are more, and there are no bajaj (`src/city.js`).

Walls are opened automatically where a mapped road crosses them (`scripts/yogya/compile-heritage.py`).

## Outside The Current Map

Prambanan, Merapi, Borobudur, Imogiri, Parangtritis and Kotagede lie outside the 4.9 x 7.2 km slab.
The map covers the city core only, not the whole of Daerah Istimewa Yogyakarta.
