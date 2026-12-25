#!/usr/bin/env node
/**
 * Opens JogjaSim in its own Chrome window.
 *   npm run play                 light engine: the whole city at full resolution, with the transport monitor
 *   npm run play -- --merapi     another map; the names are the keys of src/data/yogya-maps.js (--prambanan, --baron, ...)
 *   npm run play -- --kotagede   start in Kotagede; also --stasiun, --ugm and --zoo
 *   npm run play -- --build      bake and build again first (use after changing the code)
 *
 * The JakSim engine is still here, with its disasters, sound and finer effects. It is much heavier:
 *   npm run play -- --lama             light mode of the JakSim engine: heritage core, small fleet
 *   npm run play -- --lama --sharp     the same at full resolution
 *   npm run play -- --lama --kotagede  another part of the city; also --stasiun, --ugm, --zoo or a map name
 *   npm run play -- --full             JakSim engine, whole map, full quality
 *
 * The window needs its own Chrome process because of the shader cache flags. The JakSim engine compiles about 100
 * large shader programs; Chrome keeps 6 MB of them by default, too few, so every visit would compile them again.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { YOGYA_MAPS } from '../../src/data/yogya-maps.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), take = n => { const i = args.indexOf(n); if (i >= 0) args.splice(i, 1); return i >= 0; };
const full = take('--full'), build = take('--build'), sharp = take('--sharp'), kotagede = take('--kotagede'), stasiun = take('--stasiun'), ugm = take('--ugm'), zoo = take('--zoo'), map = Object.keys(YOGYA_MAPS).filter(k => k !== 'kota' && take(`--${k}`))[0], lama = take('--lama') || full || sharp, port = lama ? 8098 : 8099, base = `http://127.0.0.1:${port}/`;
const vite = path.join(root, 'node_modules/vite/bin/vite.js');
const up = () => fetch(base).then(async r => r.ok && /JogjaSim/.test(await r.text()), () => false);

const WIN = process.platform === 'win32';
const installed = WIN
  ? [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean).map(d => path.join(d, 'Google/Chrome/Application/chrome.exe'))
  : ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
const chrome = installed.find(c => fs.existsSync(c))
  || (WIN ? null : ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].find(c => spawnSync('which', [c]).status === 0));
if (!chrome) { console.error('Google Chrome or Chromium was not found.'); process.exit(1); }
if (build || !fs.existsSync(path.join(root, lama ? 'dist/index.html' : 'dist-ringan/index.html'))) {
  const r = spawnSync('npm', ['run', lama ? 'build' : 'build:ringan'], { cwd: root, stdio: 'inherit', shell: WIN });
  if (r.status) process.exit(r.status);
}
let server = null;
if (!await up()) {
  server = spawn(process.execPath, lama ? [vite, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'] : [vite, 'preview', '-c', 'ringan/vite.config.js', 'ringan'], { cwd: root, stdio: 'ignore' });
  for (let i = 0; i < 60 && !await up(); i++) await new Promise(r => setTimeout(r, 250));
  if (!await up()) { server.kill(); console.error(`Could not start the server on port ${port}.`); process.exit(1); }
}
const awal = kotagede ? 'Kotagede' : stasiun ? 'Stasiun Tugu' : ugm ? 'Balairung UGM' : zoo ? 'Gembira Loka' : null, at = awal ? YOGYA_MAPS.kota.places.findIndex(p => p[0] === awal) : -1;
const query = !lama ? [map && `map=${map}`, !map && at >= 0 && `at=${at}`].filter(Boolean).join('&') : [map && `map=${map}`, !full && `lite=${map ? 1 : kotagede ? 'kotagede' : stasiun ? 'stasiun' : ugm ? 'ugm' : zoo ? 'gembiraloka' : 1}`, !full && sharp && 'dpr=1'].filter(Boolean).join('&');
const url = query ? `${base}?${query}` : base;
console.log(`Opening ${url}\nClose the window to stop.`);
const win = spawn(chrome, [
  `--user-data-dir=${path.join(root, '.cache/yogya/chrome-play')}`, '--no-first-run', '--no-default-browser-check',
  '--gpu-program-cache-size-kb=262144', '--gpu-disk-cache-size-kb=524288', ...args, `--app=${url}`,
], { stdio: 'ignore' });
const stop = () => { win.kill(); server?.kill(); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
win.on('exit', () => { server?.kill(); process.exit(0); });
