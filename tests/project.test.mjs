import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), ada = f => fs.existsSync(path.join(ROOT, f));
const MATI = new Set(['node_modules', '__pycache__', 'peta']), files = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => MATI.has(e.name) ? [] : e.isDirectory() ? files(`${d}/${e.name}`) : [`${d}/${e.name}`]);
const KODE = ['src', 'ringan', 'scripts', 'tests'].flatMap(files), DOK = ['README.md', 'AGENTS.md', 'CLAUDE.md', 'ringan/DESIGN.md', 'ringan/public/audio/CREDITS.md', ...files('docs').filter(f => f.endsWith('.md'))], js = KODE.filter(f => /\.m?js$/.test(f));
/** Files of JakSim, as docs/jaksim.md lists them. */
const JAKSIM = [...read('docs/jaksim.md').matchAll(/^- `([^`]+)`/gm)].map(m => m[1]);

test('AGENTS.md stays under 16 KB, and everything it names exists', () => {
  const s = read('AGENTS.md'), skrip = JSON.parse(read('package.json')).scripts; assert.ok(Buffer.byteLength(s) <= 16384);
  for (const [, f] of s.matchAll(/`((?:docs|ringan|src|scripts|tests|public)\/[\w./-]+)`/g)) assert.ok(ada(f), f);
  for (const f of ['README.md', 'AGENTS.md', 'docs/ringan.md']) for (const [, n] of read(f).matchAll(/npm run ([\w:]+)/g)) assert.ok(skrip[n], `${f}: npm run ${n}`);
  assert.match(read('CLAUDE.md'), /@AGENTS\.md/);
});

test('documents stay out of the root, their links work, and every picture is used', () => {
  assert.deepEqual(fs.readdirSync(ROOT).filter(f => f.endsWith('.md')).sort(), ['AGENTS.md', 'CLAUDE.md', 'README.md']); const dipakai = new Set();
  for (const f of DOK) for (const [, t] of read(f).matchAll(/\]\(([^)\s#]+)[^)]*\)/g)) { if (/^[a-z]+:/.test(t)) continue; const p = path.join(path.dirname(f), decodeURI(t)); assert.ok(ada(p), `${f} links to ${t}`); dipakai.add(p); }
  for (const f of files('docs/screenshots')) assert.ok(dipakai.has(f), `${f} is not shown anywhere`);
});

test('every import leads to a file, and no file of src/ is left over', () => {
  const tuju = new Set();
  for (const f of js) for (const [, t] of read(f).matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) { const p = path.join(path.dirname(f), t.split('?')[0]); assert.ok(ada(p), `${f} imports ${t}`); tuju.add(p); }
  const semua = js.map(read).join('\n'); for (const f of files('src')) assert.ok(tuju.has(f) || semua.includes(f.replace('src/', '')) || semua.includes(f), `nothing uses ${f}`);
});

test('the map compiler finds the files it opens', () => { for (const f of files('scripts').filter(f => f.endsWith('.py'))) for (const [, t] of read(f).matchAll(/ROOT, "((?:scripts|src)\/[^"]+)"/g)) assert.ok(ada(t), `${f} opens ${t}`); });

test('the same input always bakes the same tiles', () => { for (const f of js.filter(f => /^(src\/world|scripts|ringan\/bake|ringan\/blender)\//.test(f))) assert.doesNotMatch(read(f), /Math\.random\(/, f); });

test('files from JakSim are listed and keep their notice', t => {
  const s = read('LICENSE'); assert.match(s, /Copyright \(c\) 2026 0xNihilist/); assert.match(s, /MIT License/); assert.match(read('README.md'), /github\.com\/alexandephilia\/JakSim/);
  assert.equal(new Set(JAKSIM).size, JAKSIM.length); for (const f of JAKSIM) assert.ok(ada(f), f); assert.ok(read('README.md').includes(`${JAKSIM.length} code files`) && read('docs/jaksim.md').includes(`${JAKSIM.length} code files`));
  const asal = read('docs/jaksim.md').match(/tree\/([0-9a-f]{40})/)[1]; let L; try { L = execFileSync('git', ['ls-tree', '-r', '--name-only', asal], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n'); } catch { return t.skip('needs the full git history'); }
  const lama = new Set(L); assert.deepEqual(files('src').concat(files('scripts')).filter(f => lama.has(f)).sort(), [...JAKSIM].sort());
});
