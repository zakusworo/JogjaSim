#!/usr/bin/env node
/**
 * Opens JogjaSim in its own Chrome window, in light mode.
 *   npm run play                 light mode: heritage core, small fleet, slightly lower resolution
 *   npm run play -- --sharp      light mode at full resolution, about a quarter fewer frames
 *   npm run play -- --kotagede   light mode for Kotagede instead of the heritage core
 *   npm run play -- --stasiun    light mode for Tugu, both railway stations and Kridosono
 *   npm run play -- --ugm        light mode for the UGM, UNY and Sanata Dharma campuses
 *   npm run play -- --zoo        light mode for Gembira Loka zoo
 *   npm run play -- --merapi     a separate map; the names are the keys of src/data/yogya-maps.js (--prambanan, --baron, ...)
 *   npm run play -- --full       whole map, full quality
 *   npm run play -- --build      rebuild first (use after changing the code)
 *
 * The window needs its own Chrome process because of the shader cache flags. JogjaSim compiles about 100 large
 * shader programs; Chrome keeps 6 MB of them by default, too few, so every visit would compile them again.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { YOGYA_MAPS } from '../../src/data/yogya-maps.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), take = n => { const i = args.indexOf(n); if (i >= 0) args.splice(i, 1); return i >= 0; };
const full = take('--full'), build = take('--build'), sharp = take('--sharp'), kotagede = take('--kotagede'), stasiun = take('--stasiun'), ugm = take('--ugm'), zoo = take('--zoo'), map = Object.keys(YOGYA_MAPS).filter(k => k !== 'kota' && take(`--${k}`))[0], port = 8098, base = `http://127.0.0.1:${port}/`;
const vite = path.join(root, 'node_modules/vite/bin/vite.js');
const up = () => fetch(base).then(async r => r.ok && /JogjaSim/.test(await r.text()), () => false);

const WIN = process.platform === 'win32';
const installed = WIN
  ? [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean).map(d => path.join(d, 'Google/Chrome/Application/chrome.exe'))
  : ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
const chrome = installed.find(c => fs.existsSync(c))
  || (WIN ? null : ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].find(c => spawnSync('which', [c]).status === 0));
if (!chrome) { console.error('Google Chrome or Chromium was not found.'); process.exit(1); }
if (build || !fs.existsSync(path.join(root, 'dist/index.html'))) {
  const r = spawnSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit', shell: WIN });
  if (r.status) process.exit(r.status);
}
let server = null;
if (!await up()) {
  server = spawn(process.execPath, [vite, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore' });
  for (let i = 0; i < 60 && !await up(); i++) await new Promise(r => setTimeout(r, 250));
  if (!await up()) { server.kill(); console.error(`Could not start the server on port ${port}.`); process.exit(1); }
}
const query = [map && `map=${map}`, !full && `lite=${map ? 1 : kotagede ? 'kotagede' : stasiun ? 'stasiun' : ugm ? 'ugm' : zoo ? 'gembiraloka' : 1}`, !full && sharp && 'dpr=1'].filter(Boolean).join('&');
const url = query ? `${base}?${query}` : base;
console.log(`Opening ${url}\nClose the window to stop.`);
const win = spawn(chrome, [
  `--user-data-dir=${path.join(root, '.cache/yogya/chrome-play')}`, '--no-first-run', '--no-default-browser-check',
  '--gpu-program-cache-size-kb=262144', '--gpu-disk-cache-size-kb=524288', ...args, `--app=${url}`,
], { stdio: 'ignore' });
const stop = () => { win.kill(); server?.kill(); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
win.on('exit', () => { server?.kill(); process.exit(0); });
