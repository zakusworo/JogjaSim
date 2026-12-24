import { YOGYA_COLONIAL, YOGYA_GATES, YOGYA_HALLS } from './yogya-plan.js';
import { buildKota, YOGYA_KOTA } from './kota.js';
import { buildKotagede, buildKotagedeCourts, YOGYA_KOTAGEDE } from './kotagede.js';
import { buildKridosono, buildKridosonoPart, YOGYA_KRIDOSONO } from './kridosono.js';
import { buildRailBridges, buildStasiun, YOGYA_STASIUN } from './stasiun.js';
import { yogyaKit } from './yogya-kit.js';
import { buildTugu } from './tugu.js';
import { buildHeritageWalls, buildPlengkung, buildRinginKurung, buildTamanSari } from './heritage.js';

/** Stage-1 landmark tasks for Yogyakarta; same contract as stage1-central.js. */
export function getCentralLandmarkTasks(ctx) {
  let kit = null;
  const K = () => (kit ||= yogyaKit(ctx));
  return [
    ['tugu', () => buildTugu(ctx, K())],
    ['yogyaHalls', () => { for (const [id, p] of Object.entries(YOGYA_HALLS)) ctx.addDet(id, b => K().hall(b, p)); }],
    ['yogyaColonial', () => { for (const [id, p] of Object.entries(YOGYA_COLONIAL)) ctx.addDet(id, b => K().colonial(b, p)); }],
    ['yogyaKota', () => { for (const [id, p] of Object.entries(YOGYA_KOTA)) ctx.addDet(id, b => buildKota(ctx, K(), b, p)); }],
    ['kotagede', () => { for (const [id, p] of Object.entries(YOGYA_KOTAGEDE)) ctx.addDet(id, b => buildKotagede(ctx, K(), b, p)); }],
    ['kotagedeCourts', () => buildKotagedeCourts(ctx, K())],
    ['yogyaStasiun', () => { for (const [id, p] of Object.entries(YOGYA_STASIUN)) ctx.addDet(id, b => buildStasiun(ctx, K(), b, p)); }],
    ['yogyaRailBridges', () => buildRailBridges(ctx, K())],
    ['kridosonoParts', () => { for (const [id, p] of Object.entries(YOGYA_KRIDOSONO)) ctx.addDet(id, b => buildKridosonoPart(ctx, K(), b, p)); }],
    ['kridosono', () => buildKridosono(ctx, K())],
    ['yogyaWalls', () => buildHeritageWalls(ctx, K())],
    ['yogyaGates', () => { for (const [id, p] of Object.entries(YOGYA_GATES)) ctx.addDet(id, b => buildPlengkung(ctx, K(), b, p)); }],
    ['ringinKurung', () => buildRinginKurung(ctx, K())],
    ['tamanSari', () => buildTamanSari(ctx, K())],
  ];
}
