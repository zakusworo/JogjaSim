# Goals: recognisable buildings, then more disasters

A person who knows Yogyakarta should recognise its notable buildings without reading a label. Ordinary houses stay procedural.

Rules for every item:

- The footprint comes from OSM and is never changed.
- The look comes from a photograph or a written source, listed in `docs/research/yogya-landmarks.md`. Without one, the building only gets its campus style, and the dossier says `INFERRED`.
- Look at it in the running app next to the photograph before ticking it.
- `tests/yogya-world.test.mjs` checks that every listed id exists and is built.

## Stages

| Stage | Content | State |
|---|---|---|
| 1 | Shared kit for institutional buildings (`kampus-kit.js`), light mode for UGM (`npm run play -- --ugm`) | done |
| 2 | UGM: Balairung, Grha Sabha Pramana, library, campus mosque, faculties | done; seen from the air in light mode. Gate, Gedung Soegondo and the vocational tower wait for a confirmed place |
| 3 | Kraton: inner courts, gates, walls, halls | done; positions of Trajumas and Gedhong Jene unconfirmed |
| 4 | Other campuses: UNY, UIN Sunan Kalijaga, Sanata Dharma, UKDW, Ahmad Dahlan and others inside the map (the main Atma Jaya campus is outside it) | done for UNY and Sanata Dharma icons; UIN, UKDW, Ahmad Dahlan and the others have a campus style only |
| 5 | City: churches, Masjid Syuhada, Pakualaman, museums, heritage hotels, Beringharjo, Kepatihan | done; four churches have a generic look |
| 6 | Checks on the full map, pictures, dossier, README | open: a look at the full map on a faster computer |
| 7 | More disasters: UFO attack, giant monster (own design, in the spirit of Godzilla) and others, through the shared hazard fields | done: tornado, UFO, kaiju (`src/disaster/roamers.js`) |
