/**
 * Which city this page shows. YogSim is Yogyakarta; the original Jakarta world stays
 * available at `?city=jakarta` so upstream work can still be merged and compared.
 * Without a browser (tests, compilers) the answer is Jakarta, as upstream expects.
 */
const params = typeof window !== 'undefined' && window.location ? new URLSearchParams(window.location.search) : null;
export const CITY = params && params.get('city') !== 'jakarta' && !params.has('fusion') && !params.has('world') ? 'yogya' : 'jakarta';
export const IS_YOGYA = CITY === 'yogya';

/** Suffix of the compiled world pack: `world-yogya.json.gz`, `parcels-yogya.bin.gz`, ... */
export function worldVariant(opts = {}) {
  if (opts.variant === 'canonical') return 'canonical';
  if (!params) return '';
  if (params.get('fusion') === 'canonical' || params.get('world') === 'canonical') return 'canonical';
  return IS_YOGYA ? 'yogya' : '';
}

/** The slab lies wholly east of Jakarta's (see scripts/yogya/area.json), so x alone tells the city. */
export const isYogyaX = x => x >= 2990;

/** Fleet targets relative to Jakarta (INFERRED): motorbikes lead, few buses and container trucks, no bajaj. */
export const YOGYA_FLEET_MIX = { bus: 0.15, coach: 0.25, container: 0.15, bajaj: 0, moto: 1.2 };
