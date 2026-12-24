import { IS_KOTA, IS_YOGYA } from '../../../city.js';

/**
 * Yogyakarta railway: heights, services and platforms on top of the OSM tracks.
 * OSM says which spans are bridges but not how high they are. The two street bridges (Jalan Tentara Rakyat Mataram
 * and Kewek) carry the line over a road, so it climbs to them on walled ramps. Heights are INFERRED: road clearance
 * plus a girder. Evidence: docs/research/yogya-landmarks.md
 */
export const RAIL_RAMPS = [
  { n: 'Jembatan Kereta Api Tentara Rakyat Mataram', from: 4190, x0: 4384, x1: 4412, to: 4600, h: 5.6 },
  { n: 'Jembatan Kewek (Kleringan)', from: 5410, x0: 5590, x1: 5678, to: 5850, h: 5.6 },
];

/** Height of the rail bed above the ground at world x; all tracks in a ramp's range rise together. */
export function yogyaRailY(x) {
  if (IS_YOGYA && !IS_KOTA) return 0; // the ramps belong to the city map
  for (const r of RAIL_RAMPS) if (x > r.from && x < r.to) {
    const t = x < r.x0 ? (x - r.from) / (r.x0 - r.from) : x > r.x1 ? (r.to - x) / (r.to - r.x1) : 1;
    return r.h * t * t * (3 - 2 * t);
  }
  return 0;
}

/**
 * Right-hand running, as on the ground: the southern track is eastbound. The Commuter Line shuttles between Tugu
 * and the eastern edge of the map, because the wires end at Tugu; long-distance trains run through.
 * `avoid` lists crossovers and the opposite track, so the two directions never share a line needlessly.
 */
export const YOGYA_CORRIDORS = [
  { name: 'Jogja-KA-Timur', a: [3500, 588], b: [9250, 563], nTrains: 1, kaiOnly: true, avoidIds: new Set(['w289505380', 'w1280445639']) },
  { name: 'Jogja-KA-Barat', a: [9250, 559.5], b: [3500, 584], nTrains: 1, kaiOnly: true, avoidIds: new Set(['w1280445639', 'w110609153', 'w462496088', 'w1312640300', 'w828555682', 'w110609216']) },
  { name: 'Jogja-KRL-Timur', a: [4925.5, 724], b: [9250, 563], nTrains: 0, inner: true, avoidIds: new Set(['w289505380', 'w1280445639']) },
  { name: 'Jogja-KRL-Barat', a: [9250, 559.5], b: [4925.5, 724], nTrains: 1, inner: true, avoidIds: new Set(['w110609216']) },
];
export const ELECTRIFIED_FROM_X = 4860;
/** Track east of the platforms where an arriving Commuter Line train crosses the eastbound line. */
export const TUGU_THROAT = [5141, 5625];

export const YOGYA_RAIL_SERVICES = Object.freeze({
  'Jogja-KA-Timur': { line: 'KA Jarak Jauh', operator: 'PT KAI (Persero)', origin: 'Kutoarjo / Purwokerto', destination: 'Solo Balapan / Surabaya', regionLink: 'Jawa Tengah ↔ DIY ↔ Jawa Timur', kind: 'intercity' },
  'Jogja-KA-Barat': { line: 'KA Jarak Jauh', operator: 'PT KAI (Persero)', origin: 'Surabaya / Solo Balapan', destination: 'Purwokerto / Jakarta', regionLink: 'Jawa Timur ↔ DIY ↔ Jawa Tengah', kind: 'intercity' },
  'Jogja-KRL-Timur': { line: 'Commuter Line Yogyakarta', operator: 'KAI Commuter', origin: 'Yogyakarta', destination: 'Palur', regionLink: 'DIY ↔ Klaten ↔ Surakarta', kind: 'commuter_regional' },
  'Jogja-KRL-Barat': { line: 'Commuter Line Yogyakarta', operator: 'KAI Commuter', origin: 'Palur', destination: 'Yogyakarta', regionLink: 'Surakarta ↔ Klaten ↔ DIY', kind: 'commuter_regional' },
});

export const YOGYA_STATIONS = [['Stasiun Yogyakarta', [5046, 721]], ['Stasiun Lempuyangan', [6352, 797]]];

/** Platform centre lines [x0, z0, x1, z1], from the OSM platform areas. */
export const PLATFORMS = {
  utara: [[4942, 669.2, 5178, 686.8], [4885, 672, 5188, 694.7], [4992, 686.5, 5127, 697.5]],
  selatan: [[4925, 709.7, 5156, 726.5], [4925, 715.2, 5147, 732.7], [4926.5, 721.5, 5147, 738.7], [4926, 727.5, 5146, 745]],
  lempuyangan: [[6199, 798, 6420, 780], [6200, 803, 6448, 783], [6231, 811, 6484, 791.5], [6231, 817, 6484, 797], [6231, 824, 6487, 804]],
};
