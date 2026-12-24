#!/usr/bin/env node
/**
 * Boots JogjaSim in Chrome, reports errors, load time, memory and any geometry outside the
 * Yogyakarta slab (left over from Jakarta), then saves landmark views to .dev/yogya/.
 *   node scripts/yogya/shoot.mjs --url http://127.0.0.1:8098 --scenes tugu,kraton
 */
import fs from 'node:fs';
import { chromium } from 'playwright';

const arg = (n, f) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? f : process.argv[i + 1]; };
const [X0, Z0, X1, Z1] = JSON.parse(fs.readFileSync(new URL('./area.json', import.meta.url))).slab;
// x, z, zoom, yaw, unused, hour
const SCENES = {
  ringin: [5156, 2334, 9, 0.785, 0, 9],
  overview: [5450, 1300, 0.45, 0.785, 0, 9], tugu: [5451, 3, 14, 0.785, 0, 9], stasiun: [5060, 730, 5, 0.785, 0, 9], stasiun2: [5030, 740, 9, 2.356, 0, 9], kridosono: [6248, 535, 5.5, 0.785, 0, 9], lempuyangan: [6350, 812, 6, 0.785, 0, 9], tugufront: [5118, 709, 20, 1.571, 0, 9], kewek: [5635, 785, 9, 0.785, 0, 9], trm: [4397, 634, 9, 0.785, 0, 9], krtribun: [6200, 525, 12, 1.571, 0, 9],
  malioboro: [5330, 1300, 5, 0.785, 0, 10], titiknol: [5230, 1990, 4.5, 0.785, 0, 9], vredeburg: [5370, 1910, 5, 0.785, 0, 9],
  gedungagung: [5100, 1930, 7, 2.356, 0, 9], masjid: [4935, 2333, 8, 2.356, 0, 9], pagelaran: [5140, 2500, 6, 0.785, 0, 9],
  kgmasjid: [8885, 5143, 7, 0.785, 0, 9], kgmakam: [8850, 5160, 7, 2.356, 0, 9], kggate: [8917, 5152, 18, 0.785, 0, 9], kgpasar: [9065, 5015, 7, 0.785, 0, 9], kotagede: [8950, 5090, 2.6, 0.785, 0, 9],
  kraton: [5110, 2750, 4, 0.785, 0, 9], tamansari: [4650, 2920, 5, 0.785, 0, 9], ugm: [6715, -1640, 6, 0.785, 0, 9], night: [5330, 1300, 4, 0.785, 0, 20],
};
const out = '.dev/yogya'; fs.mkdirSync(out, { recursive: true });
// The profile is kept, so the second run finds its compiled shaders like a returning visitor.
const browser = await chromium.launchPersistentContext('.cache/yogya/chrome', { channel: 'chrome', headless: true, viewport: { width: 1280, height: 800 }, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=' + arg('angle', 'gl-egl'), '--enable-precise-memory-info'] });
const page = await browser.newPage();
// Remember which module added each object, so stray geometry can be traced to its source.
await page.addInitScript(() => {
  const bus = window.__THREE_DEVTOOLS__ = new EventTarget();
  bus.addEventListener('observe', e => {
    const p = e.detail?.isScene && Object.getPrototypeOf(Object.getPrototypeOf(e.detail));
    if (!p?.add || p.add.traced) return;
    const add = p.add;
    p.add = function (...o) {
      const at = (new Error().stack.match(/src\/[\w/.-]+\.js[^:]*:\d+/g) || []).slice(0, 2).join(' < ').replace(/\?[^:]*/g, '');
      for (const c of o) if (c && !c.__at) Object.defineProperty(c, '__at', { value: at });
      return add.apply(this, o);
    };
    p.add.traced = true;
  });
});
const errors = new Map();
const note = s => { s = String(s).slice(0, 300); errors.set(s, (errors.get(s) || 0) + 1); };
page.on('pageerror', e => note(e.stack?.split('\n').slice(0, 5).join(' < ') || e.message));
page.on('console', m => { if (m.type() === 'error' || /fail|error/i.test(m.text())) note(m.text()); });
page.on('requestfailed', r => note('request failed ' + r.url()));
page.on('response', r => { if (r.status() >= 400) note(r.status() + ' ' + r.url()); });
const t0 = Date.now();
await page.goto(`${arg('url', 'http://127.0.0.1:8098')}/?e2e=1&${arg('query', '')}`, { waitUntil: 'commit' });
const ok = await page.waitForFunction(() => window.__bootProfile?.hydratedMs, null, { timeout: +arg('timeout', 240) * 1000, polling: 500 }).then(() => true, () => false);
const report = () => { console.log('ERRORS', errors.size); for (const [k, n] of [...errors].slice(0, 25)) console.log(n + 'x', k); errors.clear(); };
console.log(ok ? `ready in ${((Date.now() - t0) / 1000).toFixed(1)} s` : 'NOT READY');
report();
const info = await page.evaluate(([x0, z0, x1, z1]) => {
  const d = window.__dio; if (!d) return { dio: false };
  const gl = d.renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'), stray = [], b = new d.THREE.Box3();
  d.scene.updateMatrixWorld(true);
  d.scene.traverse(o => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    if (o.isInstancedMesh) {
      let n = 0; const a = o.instanceMatrix.array || [];
      for (let i = 0; i < o.count; i++) if (a[i * 16 + 15] && a[i * 16 + 13] > -50 && (a[i * 16 + 12] < x0 - 300 || a[i * 16 + 12] > x1 + 300) && Math.abs(a[i * 16 + 12]) > 1) n++;
      if (n) stray.push(`instanced ${n}/${o.count} ${o.__at}`);
      return;
    }
    const s = o.geometry.boundingSphere; if (!s) return;
    const c = s.center.clone().applyMatrix4(o.matrixWorld);
    if ((c.x < x0 - 300 || c.x > x1 + 300 || c.z < z0 - 300 || c.z > z1 + 300) && (c.x || c.z) && s.radius > 0 && s.radius < 3000) stray.push(`mesh ${c.x | 0},${c.z | 0} r${s.radius | 0} ${o.visible ? '' : 'hidden '}${o.__at}`);
  });
  return { gpu: e && gl.getParameter(e.UNMASKED_RENDERER_WEBGL), heapMB: performance.memory?.usedJSHeapSize / 1048576 | 0, tris: d.renderer.info.render.triangles, geoms: d.renderer.info.memory.geometries, boot: window.__bootProfile, stray };
}, [X0, Z0, X1, Z1]).catch(e => ({ evalError: String(e) }));
const { stray = [], boot = {}, ...head } = info, by = {};
console.log(JSON.stringify(head), `first view ${boot?.totalMs} ms, complete ${boot?.hydratedMs} ms`);
console.log('SLOW STEPS', (boot?.steps || []).sort((p, q) => q[1] - p[1]).slice(0, 14).map(p => p.join(' ')).join(', '));
for (const x of stray) { const k = x.replace(/^(mesh|instanced) \S+ (r\d+ )?/, ''); (by[k] ||= []).push(x.split(' ').slice(1, 3).join(' ')); }
console.log('STRAY', stray.length); for (const [k, v] of Object.entries(by)) console.log(' ', v.length + 'x', k, '|', v.slice(0, 3).join('; '));
// The loader fades only after the first complete frame.
if (ok) await page.waitForFunction(() => { const l = document.getElementById('loader'); return !l || getComputedStyle(l).display === 'none' || +getComputedStyle(l).opacity === 0; }, null, { timeout: 90000, polling: 500 }).then(() => console.log(`visible in ${((Date.now() - t0) / 1000).toFixed(1)} s`), () => console.log('loader still showing'));
if (ok) for (const n of arg('scenes', 'overview,tugu,titiknol,kraton').split(',')) {
  await page.evaluate(j => window.__jaksimJump(...j), SCENES[n]);
  await page.waitForTimeout(+arg('settle', 5000));
  await page.screenshot({ path: `${out}/${n}.png` });
}
if (ok) console.log('VEHICLES', JSON.stringify(await page.evaluate(() => window.__tollTrafficAudit?.().byType).catch(e => String(e))));
if (!ok) await page.screenshot({ path: `${out}/notready.png` });
report();
await browser.close();
