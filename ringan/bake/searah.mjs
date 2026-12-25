/**
 * Direction rules that the shared map compiler does not read, taken from the raw OpenStreetMap tiles to ringan/data/searah.json.
 *   node ringan/bake/searah.mjs
 * Each entry, keyed by way id: a direction along the way (1 or -1), m cars only, on or off the hours in which the way is or is
 * not one-way, tutup the hours without motor vehicles. Times are in hours; [21, 18] runs past midnight.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url), MOBIL = /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service)/;
export const jamTag = s => [...(s || '').matchAll(/(\d\d)[:.](\d\d)-(\d\d)[:.](\d\d)/g)].map(m => [+m[1] + m[2] / 60, +m[3] + m[4] / 60]);
/** Rule of one way, or null when the plain oneway tag already says it all. */
export function aturan(t) {
  const o = {}, arah = v => (v === '-1' ? -1 : 1), dasar = /^(yes|1|true|-1)$/.test(t.oneway || ''), mobil = t['oneway:motorcar'], syarat = t['oneway:conditional'], tutup = t['motor_vehicle:conditional'];
  if (mobil && /^(yes|-1)/.test(mobil) && !dasar) { o.a = arah(mobil); o.m = 1; if (/@/.test(mobil)) o.on = jamTag(mobil); }
  else if (dasar && t['oneway:motorcycle'] === 'no') { o.a = arah(t.oneway); o.m = 1; }
  if (syarat) { o.a ??= arah(t.oneway); o[/^yes/.test(syarat) ? 'on' : 'off'] = jamTag(syarat); }
  if (!t.oneway && /roundabout|circular/.test(t.junction || '')) o.a = 1;
  if (/^no\s*@/.test(tutup || '')) o.tutup = jamTag(tutup);
  return Object.keys(o).length ? o : null;
}
if (process.argv[1]?.endsWith('searah.mjs')) {
  const out = {}, hitung = {}; let ada = false;
  for (const kota of readdirSync(new URL('.cache/', root)).filter(d => existsSync(new URL(`.cache/${d}/osm/`, root)))) for (const f of readdirSync(new URL(`.cache/${kota}/osm/`, root)).filter(f => /^tile_.*json$/.test(f))) for (const e of JSON.parse(readFileSync(new URL(`.cache/${kota}/osm/${f}`, root), 'utf8')).elements) {
    if (e.type !== 'way' || !MOBIL.test(e.tags?.highway || '')) continue; ada = true; const r = aturan(e.tags); if (!r || out[e.id]) continue; if (e.tags.name) r.n = e.tags.name; out[e.id] = r; for (const k of Object.keys(r)) hitung[k] = (hitung[k] || 0) + 1;
  }
  if (!ada) throw new Error('no raw OpenStreetMap tiles in .cache; run the fetch step of scripts/yogya first');
  writeFileSync(new URL('ringan/data/searah.json', root), JSON.stringify({ sumber: 'OpenStreetMap contributors, ODbL', jalan: out })); console.log(Object.keys(out).length, 'ways', hitung);
}
