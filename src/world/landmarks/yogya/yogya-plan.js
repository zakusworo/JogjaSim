/**
 * Yogyakarta Tier A landmarks: identity and massing of footprints that exist in OSM.
 * `hall` rows are Javanese halls built by yogya-kit.js; the others have a builder of their own.
 * Heights are proportions read from photographs unless the note names a source.
 * Evidence and open questions: docs/research/yogya-landmarks.md
 */
import { YOGYA_KOTA } from './kota.js';
import { YOGYA_KOTAGEDE } from './kotagede.js';
import { YOGYA_KAMPUS } from './kampus-plan.js';
import { KRATON_HALLS, KRATON_HOUSES } from './kraton.js';
import { YOGYA_KRIDOSONO } from './kridosono.js';
import { YOGYA_STASIUN } from './stasiun.js';

const EST = 'Tinggi perkiraan dari proporsi foto.';
const own = (n, h, t, note, extra = {}) => ({ n, h, st: 6, t, own: true, hs: 2, heightSource: 'curated_bespoke_estimate', note, ...extra });

/** roof: 'limasan' | 'joglo' | 'tajug'; open: no walls (pendopo); tiers: stacked roofs of a tajug. */
export const YOGYA_HALLS = {
  // Kraton Ngayogyakarta, north to south
  w337341514: { n: 'Bangsal Pagelaran', h: 11.5, roof: 'limasan', open: true, plinth: 0.35, grid: 5.2, trim: 'dark', tone: 'zinc', porch: [0, -1] },
  w337344682: { n: 'Bangsal Siti Hinggil', h: 9.5, roof: 'joglo', open: true, plinth: 1.6, grid: 4.4, trim: 'green' },
  w337344683: { n: 'Tratag Siti Hinggil', h: 10.5, roof: 'limasan', open: true, plinth: 1.5, grid: 4.8, trim: 'cream' },
  w337344702: { n: 'Bangsal Srimanganti', h: 10.5, roof: 'joglo', open: true, plinth: 0.8, grid: 4.8, trim: 'green' },
  w337344707: { n: null, h: 8.5, roof: 'limasan', plinth: 0.6, trim: 'green' },
  w337344709: { n: null, h: 9.5, roof: 'limasan', plinth: 0.6, trim: 'green' },
  w337344710: { n: null, h: 11, roof: 'joglo', open: true, plinth: 0.9, grid: 4.8, trim: 'green' },
  w338498057: { n: null, h: 9.5, roof: 'limasan', plinth: 0.6, trim: 'green' },
  w338500490: { n: null, h: 9, roof: 'limasan', plinth: 0.6, trim: 'green' },
  w610350310: { n: null, h: 9, roof: 'limasan', plinth: 0.6, trim: 'green' },
  w338498648: { n: 'Sasana Hinggil Dwi Abad', h: 14, roof: 'joglo', plinth: 1.4, trim: 'cream' },
  // Masjid Gedhe Kauman: tajug lambang teplok (three roofs) behind an open limasan serambi
  w611384911: { n: 'Masjid Gedhe Kauman', h: 20, roof: 'tajug', tiers: 3, tone: 'zinc', plinth: 1.1, trim: 'cream', t: 'mosque' },
  w1086011409: { n: 'Serambi Masjid Gedhe Kauman', h: 9.5, roof: 'limasan', open: true, tone: 'zinc', plinth: 1.0, grid: 4.6, trim: 'gold', t: 'mosque' },
  // Kepatihan, the governor's compound on Malioboro, and the Sonobudoyo museum
  w283413603: { n: 'Bangsal Kepatihan', h: 11, roof: 'joglo', open: true, plinth: 0.7, grid: 4.6, trim: 'green', t: 'government' },
  w283412235: { n: 'Bangsal Kepatihan', h: 9.5, roof: 'limasan', plinth: 0.7, trim: 'green', t: 'government' },
  w283412237: { n: 'Kantor Gubernur DIY', h: 10, roof: 'limasan', plinth: 0.7, trim: 'cream', t: 'government' },
  w287421357: { n: 'Gedung Pameran Temporer Museum Sonobudoyo', h: 11, roof: 'limasan', plinth: 0.8, trim: 'teak', t: 'museum' },
  ...KRATON_HALLS,
};

export { TUGU_AT } from '../../../city.js';
export const TUGU_ID = 'yogya_tugu';
/** Colonial buildings with a columned or arched front; `face` is the street-side direction [x, z]. */
export const YOGYA_COLONIAL = {
  w285163525: { n: 'Gedung Agung (Istana Kepresidenan Yogyakarta)', h: 11, t: 'government', face: [1, 0], portico: 8, flat: true, roofs: 3, roofTone: 0xa0624a },
  w285163521: { n: 'Gedung Senisono', h: 9.5, t: 'government', face: [1, 0], roofTone: 0x8a4632 },
  w372482034: { n: 'Museum Benteng Vredeburg · Diorama 1', h: 8.5, t: 'museum', face: [0, -1], roofTone: 0x9a5038 },
  w372482039: { n: 'Museum Benteng Vredeburg · Diorama 4', h: 8.5, t: 'museum', face: [-1, 0], roofTone: 0x9a5038 },
  w372482041: { n: 'Museum Benteng Vredeburg · Diorama 3', h: 9, t: 'museum', face: [0, 1], roofTone: 0x9a5038 },
  w372482042: { n: 'Museum Benteng Vredeburg · Diorama 2', h: 9, t: 'museum', face: [0, 1], roofTone: 0x9a5038 },
  w721796996: { n: 'Benteng Vredeburg · Kantor Museum', h: 8.5, t: 'museum', face: [0, -1], roofTone: 0x9a5038 },
};

/** Gatehouses in the Kraton's city wall; `dir` is the direction of the street through the arch. */
export const YOGYA_GATES = {
  w121643301: { n: 'Plengkung Nirbaya (Plengkung Gading)', dir: [0, 1] },
  w529349093: { n: 'Plengkung Tarunasura (Plengkung Wijilan)', dir: [0, 1], span: 5.2 },
};

export const YOGYA_CURATION = Object.fromEntries([
  ...Object.entries(YOGYA_KAMPUS).map(([id, p]) => [id, own(p.n, p.h, p.t || 'university', `${p.n}. ${p.style ? 'Gaya bangunan perkiraan.' : EST}`)]),
  ...Object.entries(KRATON_HOUSES).map(([id, p]) => [id, own(p.n || 'Bangunan Kompleks Kraton Yogyakarta', p.h, p.t || 'palace', `${p.n || 'Fungsi bangunan belum dipastikan'}. ${EST}`)]),
  ...Object.entries({ ...YOGYA_KOTA, ...YOGYA_KOTAGEDE, ...YOGYA_STASIUN, ...YOGYA_KRIDOSONO }).map(([id, p]) => [id, own(p.n, p.h, p.t, `${p.n}. ${EST}`)]),
  ...Object.entries(YOGYA_HALLS).map(([id, p]) => [id, own(p.n || 'Bangunan Kompleks Kraton Yogyakarta', p.h, p.t || 'palace', `${p.n || 'Fungsi bangunan belum dipastikan'}. ${EST}`)]),
  ...Object.entries(YOGYA_GATES).map(([id, p]) => [id, own(p.n, 8, 'city_gate', `${p.n}. ${EST}`)]),
  ...Object.entries(YOGYA_COLONIAL).map(([id, p]) => [id, own(p.n, p.h, p.t, `${p.n}. ${EST}`)]),
]);

/** Buildings with a shape of their own; invented trees do not stand in front of them. */
export const IKON = [...Object.entries(YOGYA_KAMPUS).filter(([, p]) => !['modern', 'none'].includes(p.build)).map(q => q[0]), ...Object.keys(YOGYA_KOTA), ...Object.keys(YOGYA_COLONIAL), ...Object.keys(YOGYA_GATES), 'w337341514', 'w611384911', 'w1086011409'];
