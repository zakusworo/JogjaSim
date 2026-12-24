import { MAP } from '../../../city.js';
import { kampusKit } from './kampus-kit.js';
import { lahanKit } from './lahan.js';
import { bangunPrambanan } from './peta-prambanan.js';
import { yogyaKit } from './yogya-kit.js';

const BUILD = { prambanan: bangunPrambanan };

/** Stage-1 landmark tasks for the separate maps of the province; same contract as stage1-yogya.js. */
export function getCentralLandmarkTasks(ctx) {
  const K = yogyaKit(ctx), C = Object.assign(kampusKit(ctx, K), { wallBox: K.wallBox });
  return [[`diy-${MAP}`, () => { const L = lahanKit(ctx, K); BUILD[MAP]?.(ctx, L, C, K); globalThis.__diy = L.counts; }]];
}
