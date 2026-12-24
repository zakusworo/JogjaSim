# Goals: the whole of Daerah Istimewa Yogyakarta, one place at a time

From Gunung Merapi to the south coast, in separate small maps that load quickly, with one menu to move between them.

Rules, on top of those in `iconic-buildings.md`:

- Positions and outlines come from OpenStreetMap, heights from open elevation data. The look comes from photographs, listed in `docs/research/diy-landmarks.md` as `OBSERVED`; anything guessed is `INFERRED`.
- A new map must open in light mode about as fast as Kotagede does, and must not slow down the maps that exist.
- Variety comes from instancing: one shared mesh per kind, with colour, size and pose per instance.

| Stage | Content | State |
|---|---|---|
| 1 | Map registry, one data pipeline for every map, Places menu | registry and pipeline work, all 12 packs built; menu, launcher flags and `prebuild` step (`scripts/yogya/compile-maps.mjs`) open |
| 2 | Land kit: hills and cliffs from elevation data, sea with surf, sand, coast vegetation | written in `lahan.js` and `tetumbuhan.js`; hills rendered; sea, surf, islets and most plants not rendered yet |
| 3 | Sleman: Prambanan, Sewu, Plaosan, Ratu Boko, Tebing Breksi; Merapi, Kaliurang, Kaliadem | Prambanan map opens with `?map=prambanan`: Prambanan and Sewu inspected and good; the hills (Ratu Boko, Breksi, Ijo) are too dark and bare up close; Merapi open |
| 4 | Bantul: Parangtritis, Gumuk Pasir, Depok; Imogiri, Mangunan | open |
| 5 | Gunungkidul: Baron to Indrayanti, Timang, Wediombo, Nglanggeran | open |
| 6 | Kulon Progo: Glagah, the airport, Waduk Sermo, Kalibiru | open |
| 7 | City: Gembira Loka zoo with its animals, Monjali | open |
| 8 | More variety: houses, cars, motorcycles, people, trees, animals | open |
| 9 | Checks, load times, pictures, dossier, README | open |

## Next

1. Hills: the shadows on houses, trees and the Ratu Boko gates are nearly black; check normals and the shadow range above the level ground. The gates stand at an angle to the view that has not been compared with the photographs.
2. The packs of the other eleven maps were made before the last changes to `peta.py`: run `python3 scripts/yogya/peta.py`, then `node scripts/yogya/compile-maps.mjs`.
3. Give each map a module like `peta-prambanan.js` and add it to `BUILD` in `stage1-diy.js`. Without one a map shows only streets, houses and ground.
4. Places menu beside the home button: `window.__jaksimJump` within a map, a reload with `?map=` between maps. The home button still aims at Tugu on every map.
5. Photographs looked at so far are Wikimedia Commons files; they still need entries in `docs/research/diy-landmarks.md`.
