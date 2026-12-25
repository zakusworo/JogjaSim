# Jogjarama: rules for contributors and coding agents

Jogjarama shows Yogyakarta in 3D in the browser: the city and twelve smaller maps of the province, with traffic, a transport monitor, weather, day and night, sound and disasters. Maps are baked in Node to compressed tiles; the page only draws them. It began as a fork of JakSim; what is left of that is listed in `docs/jaksim.md`.

## Read before you edit

| Touching | Read first |
|---|---|
| anything in `ringan/` | `docs/ringan.md` |
| pages, panels, colours, words | `ringan/DESIGN.md` |
| landmarks in the city, `src/world/landmarks/yogya/` | `docs/research/yogya-landmarks.md` |
| the twelve other maps | `docs/research/diy-landmarks.md` |
| directions of streets, bus lines | `docs/research/yogya-one-way.md` |
| sounds | `docs/research/yogya-sound.md`, `ringan/public/audio/CREDITS.md` |
| a file listed in `docs/jaksim.md` | `docs/jaksim.md` |

## Where things are

| Path | Content |
|---|---|
| `ringan/src/` | The page: renderer, traffic, timetable, disasters, robot battle, interface |
| `ringan/bake/` | Node scripts that turn map data into tiles, routes and sounds |
| `ringan/blender/` | Blender scripts for the attackers and the robot |
| `ringan/uji/halaman.mjs` | Page test in Chrome |
| `src/world/landmarks/yogya/` | Builders of the landmarks, run while baking |
| `src/data/yogya-maps.js` | Registry of the 13 maps and their 66 places |
| `scripts/yogya/` | From OpenStreetMap to `public/data/`; the launcher `play.mjs` |
| `tests/` | Node tests |

## Commands

- `npm run play` opens the page in its own window; `npm run dev` serves it with reload.
- `npm run bake` bakes the maps whose sources changed; `npm run build` also builds the page into `dist-ringan/`.
- `npm test` runs the Node tests, `npm run check` builds first.
- `npm run test:page` clicks through the page in Chrome. It needs `npm run preview` running. Add a group name to run one part: `npm run test:page -- bencana`.

## Rules

- **Coordinates:** 1 unit is 1 metre, +X east, +Y up, +Z south. In the city Tugu stands at x 5451, z 3.5.
- **Map data is evidence.** Never edit `public/data/` by hand or alter OpenStreetMap data to improve a picture. Outlines come from OpenStreetMap ids.
- **Landmarks follow references.** Look at photographs first and note them in the dossier. Mark each fact `VERIFIED`, `OBSERVED`, `INFERRED` or `UNKNOWN`. Do not copy photographs, models or tunes into the project without a licence that allows it.
- **Simulated things are called simulated** on the page and in the documents. No invented measurements.
- **Same input, same tiles.** No `Math.random()` in `src/world/`, `scripts/`, `ringan/bake/` or `ringan/blender/`; use a seeded generator.
- **Never lower the drawn resolution to gain frames.** Draw less, or draw it more cheaply. Do not allocate or rebuild meshes in the frame loop.
- **Words** live in `ringan/src/bahasa.js`, in English and Indonesian, and both must exist.
- **Many lines are long.** A `//` comment inside one cuts off the rest of the line; use `/* */` there.
- **JakSim files** keep their licence. If you change or replace one, update `docs/jaksim.md`.
- Keep this file under 16 KB and documents out of the root folder.

## Before you call it done

1. `npm run check`, then the page test groups your change touches.
2. Look at the result on the page, at a phone width too if the interface changed. Tests have passed while the camera stood underground.
3. Measure frame times with nothing else running if you added something to draw.
4. Delete temporary captures from the repository. Curated pictures are in `docs/screenshots/`.
5. Say what was checked, what was not, and what failed.
