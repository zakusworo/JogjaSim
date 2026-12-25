# Goals: the whole of Daerah Istimewa Yogyakarta, one place at a time

This list was written while Jogjarama still ran on the JakSim engine, which was removed on 26 December 2026. "Light mode" means a mode of that engine.

From Gunung Merapi to the south coast, in separate small maps that load quickly, with one menu to move between them.

Rules, on top of those in `iconic-buildings.md`:

- Positions and outlines come from OpenStreetMap, heights from open elevation data. The look comes from photographs, listed in `docs/research/diy-landmarks.md` as `OBSERVED`; anything guessed is `INFERRED`.
- A new map must open in light mode about as fast as Kotagede does, and must not slow down the maps that exist.
- Variety comes from instancing: one shared mesh per kind, with colour, size and pose per instance.

| Stage | Content | State |
|---|---|---|
| 1 | Map registry, one data pipeline for every map, Places menu, launcher flags, `prebuild` step | done |
| 2 | Land kit: hills from elevation data, sea with surf, sand, coast vegetation, fields | done, inspected on every map |
| 3 | Sleman: Prambanan, Sewu, Plaosan, Sojiwan, Ratu Boko, Tebing Breksi, Ijo; Sambisari, Kalasan, Sari; Merapi, Kaliurang, Kaliadem; Monjali | done, inspected in light mode |
| 4 | Bantul: Parangtritis, Gumuk Pasir, Depok; Imogiri, Mangunan, Becici | done, inspected in light mode |
| 5 | Gunungkidul: Baron to Indrayanti, Timang to Wediombo, Ngobaran, Nglanggeran | done, inspected in light mode |
| 6 | Kulon Progo: Glagah, the airport, Waduk Sermo, Kalibiru | done, inspected in light mode |
| 7 | City: Gembira Loka zoo with its animals | done, inspected in light mode |
| 8 | Variety: roofs, wall paint, joglo peaks, car and scooter colours, becak, andong, batik and lurik, walkers on the Tugu to Kraton axis, livestock | done, inspected in light mode |
| 9 | Checks, load times, pictures, dossier, README | done; numbers are in the README |

## Ideas left

1. Real plans for the zoo enclosures, once a map of the zoo can be compared.
2. Aircraft and an apron at the airport.
3. Reliefs on the temples, as a texture made for this project.
4. The smaller beaches between the listed ones have sand and surf but no landmarks of their own.
