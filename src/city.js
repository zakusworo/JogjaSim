import { mapSlab, YOGYA_MAPS } from './data/yogya-maps.js';

/**
 * Which city this page shows. JogjaSim is Yogyakarta; the original Jakarta world stays
 * available at `?city=jakarta` so upstream work can still be merged and compared.
 * Without a browser (tests, compilers) the answer is Jakarta, as upstream expects.
 */
const params = typeof window !== 'undefined' && window.location ? new URLSearchParams(window.location.search) : null;
export const CITY = params && params.get('city') !== 'jakarta' && !params.has('fusion') && !params.has('world') ? 'yogya' : 'jakarta';
export const IS_YOGYA = CITY === 'yogya';

/** The loaded map of src/data/yogya-maps.js, `?map=<key>`. The city itself is `kota`; code that places things by city coordinates asks IS_KOTA. */
export const MAP = IS_YOGYA && Object.hasOwn(YOGYA_MAPS, params.get('map') ?? '') ? params.get('map') : 'kota';
export const IS_KOTA = IS_YOGYA && MAP === 'kota';

/**
 * Light mode, `?lite=1`: for laptops with integrated graphics. It loads one part of the map, the heritage core
 * (Tugu to the southern city wall), Kotagede with `?lite=kotagede`, or Tugu, both stations and Kridosono with
 * `?lite=stasiun`. It uses the engine's lightest phone profile at a higher resolution and runs a small fleet.
 * `?lite=gembiraloka` loads the zoo. `?lite=ugm` loads the UGM, UNY and Sanata Dharma campuses. The separate maps are small, so there it loads the whole map. Map bounds stay the same, because the baked ground textures are laid out over them.
 */
export const LITE_AREAS = { 1: [4300, -500, 6100, 3500], kotagede: [8050, 4300, 9250, 5600], stasiun: [4500, -150, 6900, 1050], ugm: [5850, -2200, 8100, -600], gembiraloka: [8000, 1700, 9250, 3300] }; // x0, z0, x1, z1 in metres
export const LITE = IS_YOGYA && Object.hasOwn(LITE_AREAS, params.get('lite') ?? '');
export const LITE_CORE = IS_YOGYA && !IS_KOTA ? mapSlab(MAP) : LITE_AREAS[LITE ? params.get('lite') : 1];
export const LITE_KOTAGEDE = LITE && IS_KOTA && params.get('lite') === 'kotagede';
export const LITE_FLEET = 0.3;

/** Whether a flat [x, z, x, z, ...] ring in `q` metre steps touches a light-mode area, by default the loaded one. */
export function inLiteCore(flat, q = 1, core = LITE_CORE) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < flat.length; i += 2) {
    const x = flat[i] * q, z = flat[i + 1] * q;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z;
  }
  return x1 > core[0] && x0 < core[2] && z1 > core[1] && z0 < core[3];
}

/** Tugu Pal Putih in world metres: the centre of the map and of the start view. */
export const TUGU_AT = [5451, 3.5];

/** Suffix of the compiled world pack: `world-yogya.json.gz`, `parcels-yogya.bin.gz`, ... */
export function worldVariant(opts = {}) {
  if (opts.variant === 'canonical') return 'canonical';
  if (!params) return '';
  if (params.get('fusion') === 'canonical' || params.get('world') === 'canonical') return 'canonical';
  return IS_YOGYA ? (IS_KOTA ? 'yogya' : `yogya-${MAP}`) : '';
}

/** The slab lies wholly east of Jakarta's (see scripts/yogya/area.json), so x alone tells the city. */
export const isYogyaX = x => x >= 2990;

/** Fleet targets relative to Jakarta (INFERRED): motorbikes lead, few buses and container trucks, becak in place of bajaj. */
export const YOGYA_FLEET_MIX = { bus: 0.15, coach: 0.25, container: 0.15, bajaj: 0.7, moto: 1.2 };
