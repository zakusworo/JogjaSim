# What comes from JakSim

Jogjarama began in December 2026 as a fork of [JakSim](https://github.com/alexandephilia/JakSim) by 0xNihilist, an MIT-licensed simulation of Jakarta. It has had its own engine since 25 December 2026. The JakSim engine and the Jakarta data were removed on 26 December 2026; the last version that has them is commit `d04226c`.

26 code files are still theirs, from JakSim commit [`e3985e71`](https://github.com/alexandephilia/JakSim/tree/e3985e71266cfe8767d741f878751410de3b1711). They stay under the copyright of 0xNihilist and the MIT licence in [LICENSE](../LICENSE). Keep that notice as long as any of them, or code adapted from them, is here.

Used by the page, for earthquakes, the feet of the attackers and small helpers:

- `src/core/math.js`
- `src/disaster/alien-foot-contact.js`
- `src/disaster/quake-fragility.js`
- `src/disaster/quake-motion.js`
- `src/disaster/quake-source.js`
- `src/disaster/random.js`

Used when the vehicle models are baked:

- `src/sim/car-bodies.js`
- `src/sim/traffic-models.js`
- `src/sim/traffic-models-extra.js` (one change: it adds the becak of `src/sim/becak-models.js`)

Used by the landmark builders in `src/world/landmarks/yogya/` when a map is baked. `toolkit.js` and `text-3d.js` are called directly, the others are loaded by them:

- `src/core/world-streamer.js`
- `src/disaster/damage-gpu.js`
- `src/sim/local-crowd-nav.js`
- `src/world/arch/face-dedup.js`
- `src/world/arch/geo-audit.js`
- `src/world/arch/material-roles.js`
- `src/world/arch/parcel-ledger.js`
- `src/world/arch/tectonic-kernel.js`
- `src/world/arch/world-sim-registry.js`
- `src/world/index-static-triangles.js`
- `src/world/landmarks/immanuel-gambir.js`
- `src/world/landmarks/tectonic-grammar.js`
- `src/world/landmarks/text-3d.js`
- `src/world/landmarks/toolkit.js`
- `src/world/spatial-split.js`
- `src/world/tile-stream-manager.js`

Used by `scripts/yogya/` to turn OpenStreetMap data into a map:

- `scripts/expand_jaksel_osm.py`

Seventeen sound recordings also came through JakSim. They have licences of their own, listed in [ringan/public/audio/CREDITS.md](../ringan/public/audio/CREDITS.md).

When you replace one of these files, take it off this list; `tests/project.test.mjs` compares the list with the files.
