import { IS_KOTA, IS_YOGYA, LITE_CORE, MAP } from '../city.js';
import { mapXZ, YOGYA_MAPS } from './yogya-maps.js';

/**
 * Where the simulated citizens of Yogyakarta walk. The pedestrian engine is the one Jakarta uses for Gambir; this file
 * only gives it another region, with its exits, meeting places and stations. The city has the Malioboro axis from Tugu
 * to the Kraton. A separate map has the level ground around its opening place, and none where that place is on a hill.
 */
const LEVEL = ['monjali', 'kalasan', 'prambanan', 'glagah', 'parangtritis'];
const at = (lon, lat) => mapXZ(MAP, lon, lat);

/** Walled courts that visitors may enter: the inner edge [x0, z0, x1, z1] and the gates in the mapped wall [x, z, radius], in world metres. */
const COURTS = { prambanan: [{ box: [4606, -1047, 4715, -940], gates: [[4716, -995, 3.6], [4661.5, -939, 3.6], [4605, -994, 3.6], [4662, -1048.5, 3.6]] }] };

function build() {
  const axis = IS_KOTA && LITE_CORE[0] < 5000 && LITE_CORE[3] > 2800;
  const [cx, cz] = axis ? [5325, 1390] : IS_KOTA ? [(LITE_CORE[0] + LITE_CORE[2]) / 2, (LITE_CORE[1] + LITE_CORE[3]) / 2] : at(...YOGYA_MAPS[MAP].places[0].slice(1, 3));
  const hw = axis ? 375 : 600, hd = axis ? 1510 : 600, name = axis ? 'Tugu, Malioboro, Kraton' : YOGYA_MAPS[MAP].name;
  const region = Object.freeze({ id: 'yogya_core', name, minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd, active: true });
  const inside = p => p.x > region.minX && p.x < region.maxX && p.z > region.minZ && p.z < region.maxZ;
  const exits = [['utara', 'Utara', 0, -1], ['selatan', 'Selatan', 0, 1], ['barat', 'Barat', -1, 0], ['timur', 'Timur', 1, 0]]
    .map(([id, n, dx, dz]) => ({ id: `border_yogya_${id}`, name: `Arah ${n}`, fromRegion: 'yogya_core', targetRegion: `yogya_${id}`, mode: 'walk', x: cx + dx * (hw - 28), z: cz + dz * (hd - 28), dirX: dx, dirZ: dz }));
  const spots = (axis ? [
    ['Tugu Pal Putih', 'plaza', 110.36707, -7.78291, 34], ['Jalan Margo Utomo', 'dining', 110.36668, -7.7862, 30], ['Stasiun Yogyakarta', 'station', 110.3643, -7.7898, 34],
    ['Malioboro Utara', 'retail', 110.36632, -7.79155, 40], ['Malioboro Mall', 'retail', 110.36602, -7.79303, 40], ['Malioboro Tengah', 'retail', 110.36577, -7.7947, 42], ['Malioboro Selatan', 'retail', 110.36552, -7.79655, 42],
    ['Pasar Beringharjo', 'retail', 110.36535, -7.79868, 38], ['Benteng Vredeburg', 'civic', 110.36522, -7.80005, 34], ['Titik Nol Kilometer', 'plaza', 110.36507, -7.80096, 40],
    ['Alun-Alun Utara', 'park', 110.36437, -7.80385, 44], ['Masjid Gedhe Kauman', 'mosque', 110.36285, -7.80395, 26], ['Keben Kraton', 'civic', 110.3634, -7.8056, 30],
  ].map(([n, kind, lon, lat, r]) => { const [x, z] = at(lon, lat); return { name: n, kind, x, z, r }; })
    : YOGYA_MAPS[MAP].places.map(([n, lon, lat]) => { const [x, z] = at(lon, lat); return { name: n, kind: 'park', x, z, r: 60 }; })
      .concat([['utara', 0, -210], ['selatan', 0, 210], ['barat', -210, 0], ['timur', 210, 0]].map(([n, dx, dz]) => ({ name: `Halaman ${n}`, kind: 'park', x: cx + dx, z: cz + dz, r: 110 })))
  ).filter(inside).map((s, i) => Object.freeze({ id: `yogya_${i}`, ...s }));
  if (!spots.length) spots.push(Object.freeze({ id: 'yogya_0', name, kind: 'plaza', x: cx, z: cz, r: 200 }));
  const [sx, sz] = at(110.3643, -7.7898);
  const stations = axis ? [{ id: 'tugu_kai', name: 'Stasiun Yogyakarta (Tugu)', x: sx, z: sz, platX: sx - 60, platZ: sz, yPlat: 1.0, svc: 'kai' }] : [];
  return { area: IS_KOTA ? 'Yogyakarta' : name, walkers: IS_KOTA || LEVEL.includes(MAP), crowd: IS_KOTA ? 1 : 0.4, regions: [region], exits, spots, stations, courts: COURTS[MAP] ?? [] };
}

export const YOGYA_WALK = IS_YOGYA ? build() : null;
/** What people call the city bus. */
export const BUS_NAME = IS_YOGYA ? 'Trans Jogja' : 'TransJakarta';
/** Name of the walking region in the citizens' own words. */
export const WALK_AREA = YOGYA_WALK?.area ?? 'Gambir';
