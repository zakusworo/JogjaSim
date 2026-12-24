import { MAP } from '../../../city.js';
import { mapSlab } from '../../../data/yogya-maps.js';
import { ternak } from './fauna.js';
import { kampusKit } from './kampus-kit.js';
import { lahanKit } from './lahan.js';
import { bangunImogiri, bangunKalasan, bangunMerapi, bangunMonjali, bangunNglanggeran, bangunSermo } from './pegunungan.js';
import { bangunPesisir } from './pesisir.js';
import { candiKit } from './candi.js';
import { bangunPrambanan } from './peta-prambanan.js';
import { yogyaKit } from './yogya-kit.js';

const coast = key => (ctx, L, C) => bangunPesisir(ctx, L, C, key);
const BUILD = {
  prambanan: bangunPrambanan, merapi: bangunMerapi, imogiri: bangunImogiri, nglanggeran: bangunNglanggeran, sermo: bangunSermo, monjali: bangunMonjali,
  kalasan: (ctx, L, C) => bangunKalasan(ctx, L, C, candiKit(ctx, C, L.y)),
  ...Object.fromEntries(['parangtritis', 'baron', 'wediombo', 'ngobaran', 'glagah'].map(k => [k, coast(k)])),
};

/** Stage-1 landmark tasks for the separate maps of the province; same contract as stage1-yogya.js. */
export function getCentralLandmarkTasks(ctx) {
  const K = yogyaKit(ctx), C = Object.assign(kampusKit(ctx, K), { wallBox: K.wallBox });
  return [[`diy-${MAP}`, () => { const L = lahanKit(ctx, K); BUILD[MAP]?.(ctx, L, C, K); ternak(ctx, L, mapSlab(MAP)); globalThis.__diy = L.counts; }]];
}
