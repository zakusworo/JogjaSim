import { YOGYA_COLONIAL, YOGYA_GATES, YOGYA_HALLS } from './yogya-plan.js';
import { buildKota, YOGYA_KOTA } from './kota.js';
import { buildKotagede, buildKotagedeCourts, YOGYA_KOTAGEDE } from './kotagede.js';
import { buildKridosono, buildKridosonoPart, YOGYA_KRIDOSONO } from './kridosono.js';
import { buildRailBridges, buildStasiun, YOGYA_STASIUN } from './stasiun.js';
import { yogyaKit } from './yogya-kit.js';
import { kampusKit } from './kampus-kit.js';
import { YOGYA_KAMPUS } from './kampus-plan.js';
import { buildKampus } from './kampus.js';
import { buildKraton, donopratopo, KRATON_HOUSES, terrace } from './kraton.js';
import { gerbangPakualaman } from './ikon-kota.js';
import { bolaMalioboro } from './ikon-lain.js';
import { dindingUmbul, gapuraKetandan, gerbangTamanPintar, lapanganMandalaKrida, SUMBU_BUILD } from './ikon-sumbu.js';
import { buildTugu } from './tugu.js';
import { buildAndong } from './fauna.js';
import { buildGembiraLoka } from './gembira-loka.js';
import { buildHeritageWalls, buildRinginKurung, buildTamanSari } from './heritage.js';

/** Stage-1 landmark tasks for Yogyakarta; same contract as stage1-central.js. */
export function getCentralLandmarkTasks(ctx) {
  let kit = null;
  let campus = null;
  const K = () => (kit ||= yogyaKit(ctx)), C = () => (campus ||= kampusKit(ctx, K()));
  return [
    ['tugu', () => buildTugu(ctx, K())],
    ['yogyaHalls', () => { for (const [id, p] of Object.entries(YOGYA_HALLS)) ctx.addDet(id, b => { K().hall(b, p); if (p.terrace) terrace(C(), b, p.terrace); }); }],
    ['kraton', () => { for (const [id, p] of Object.entries(KRATON_HOUSES)) ctx.addDet(id, b => buildKraton(C(), b, p)); }],
    ['donopratopo', () => donopratopo(C())],
    ['pakualaman', () => gerbangPakualaman(C())],
    ['yogyaKampus', () => { for (const [id, p] of Object.entries(YOGYA_KAMPUS)) ctx.addDet(id, b => buildKampus(C(), b, p)); }],
    ['yogyaColonial', () => { for (const [id, p] of Object.entries(YOGYA_COLONIAL)) ctx.addDet(id, b => K().colonial(b, p)); }],
    ['yogyaKota', () => { for (const [id, p] of Object.entries(YOGYA_KOTA)) ctx.addDet(id, b => buildKota(ctx, K(), b, p)); }],
    ['kotagede', () => { for (const [id, p] of Object.entries(YOGYA_KOTAGEDE)) ctx.addDet(id, b => buildKotagede(ctx, K(), b, p)); }],
    ['kotagedeCourts', () => buildKotagedeCourts(ctx, K())],
    ['yogyaStasiun', () => { for (const [id, p] of Object.entries(YOGYA_STASIUN)) ctx.addDet(id, b => buildStasiun(ctx, K(), b, p)); }],
    ['yogyaRailBridges', () => buildRailBridges(ctx, K())],
    ['kridosonoParts', () => { for (const [id, p] of Object.entries(YOGYA_KRIDOSONO)) ctx.addDet(id, b => buildKridosonoPart(ctx, K(), b, p)); }],
    ['kridosono', () => buildKridosono(ctx, K())],
    ['yogyaWalls', () => buildHeritageWalls(ctx, K())],
    ['yogyaGates', () => { for (const [id, p] of Object.entries(YOGYA_GATES)) ctx.addDet(id, b => SUMBU_BUILD.plengkung(C(), b, p)); }],
    ['yogyaSumbu', () => { for (const f of [dindingUmbul, gapuraKetandan, gerbangTamanPintar, lapanganMandalaKrida, bolaMalioboro]) f(C()); }],
    ['ringinKurung', () => buildRinginKurung(ctx, K())],
    ['tamanSari', () => buildTamanSari(ctx, K())],
    ['gembiraLoka', () => buildGembiraLoka(ctx, K(), C())],
    ['andong', () => buildAndong(ctx, K())],
  ];
}
