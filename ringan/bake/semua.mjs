/**
 * Bakes every map of the light engine that is missing or older than its sources.
 *   npm run bake                 all maps that need it
 *   npm run bake -- kota merapi  only these
 *   npm run bake -- --paksa      all maps, even fresh ones
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const root = new URL('../../', import.meta.url), di = p => fileURLToPath(new URL(p, root)), { YOGYA_MAPS } = await import(new URL('src/data/yogya-maps.js', root).href);
const args = process.argv.slice(2), paksa = args.includes('--paksa'), names = args.filter(a => !a.startsWith('--')), salah = names.filter(n => !YOGYA_MAPS[n]); if (salah.length) { console.error(`Unknown map: ${salah.join(', ')}. Known: ${Object.keys(YOGYA_MAPS).join(', ')}`); process.exit(1); }
const files = d => fs.readdirSync(di(d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? files(`${d}/${e.name}`) : [`${d}/${e.name}`])), umur = p => { try { return fs.statSync(di(p)).mtimeMs; } catch { return 0; } };
const kode = Math.max(...['ringan/bake', 'ringan/data', 'src/world/landmarks/yogya'].flatMap(files).concat('src/data/yogya-maps.js', ...['lalin', 'pejalan', 'sosok', 'halus', 'wahana'].map(n => `ringan/src/${n}.js`)).map(umur));
const kerja = (names.length ? names : Object.keys(YOGYA_MAPS)).filter(m => { const jadi = umur(`ringan/public/peta/${m}/peta.json.gz`), data = fs.readdirSync(di('public/data')).filter(f => (m === 'kota' ? /^yogya[.-](?!dem)/.test(f) && !Object.keys(YOGYA_MAPS).some(k => f.startsWith(`yogya-${k}`)) : f.startsWith(`yogya-${m}`))).map(f => umur(`public/data/${f}`)); return paksa || !jadi || jadi < Math.max(kode, ...data); });
if (paksa || umur('ringan/public/peta/kendaraan.bin.gz') < Math.max(umur('ringan/bake/kendaraan.mjs'), umur('src/sim/traffic-models.js'), umur('src/sim/car-bodies.js'))) await new Promise(ok => spawn(process.execPath, [di('ringan/bake/kendaraan.mjs')], { cwd: di('.'), stdio: 'inherit' }).on('close', ok));
if (!kerja.length) { console.log('All maps are up to date.'); process.exit(0); }
// Each bake uses up to about 1.5 GB for the city and one processor core
const slot = Math.max(1, Math.min(4, os.availableParallelism() - 2, Math.floor(os.freemem() / 1.5e9) || 1)); console.log(`Baking ${kerja.length} map${kerja.length > 1 ? 's' : ''}, ${slot} at a time`); let gagal = 0;
await Promise.all(Array.from({ length: slot }, async () => { for (let m; (m = kerja.shift());) await new Promise(ok => { let out = ''; const p = spawn(process.execPath, [di('ringan/bake/panggang.mjs'), m], { cwd: di('.') }); p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; }); p.on('close', c => { if (c) { gagal++; console.error(`${m} failed:\n${out}`); } else console.log(out.trim().split('\n').pop()); ok(); }); }); }));
process.exit(gagal ? 1 : 0);
