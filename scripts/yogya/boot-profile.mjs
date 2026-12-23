#!/usr/bin/env node
/** CPU profile of the boot: loader stage every 10 s, then the hottest functions.  node scripts/yogya/boot-profile.mjs [seconds] [query] */
import { chromium } from 'playwright';

const secs = +(process.argv[2] || 60), query = process.argv[3] || '';
const browser = await chromium.launchPersistentContext('.cache/yogya/chrome', { channel: 'chrome', headless: true, viewport: { width: 1280, height: 800 }, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=gl-egl'] });
const page = await browser.newPage();
const t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
page.on('pageerror', e => console.log(at(), 'PAGEERROR', (e.stack || e.message).split('\n').slice(0, 4).join(' < ')));
page.on('console', m => { if (/error|fail/i.test(m.type() + m.text())) console.log(at(), m.text().slice(0, 250)); });
const cdp = await page.context().newCDPSession(page);
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 5000 }); await cdp.send('Profiler.start');
page.goto(`${process.env.JOGJASIM_URL || 'http://127.0.0.1:8098'}/?e2e=1&${query}`, { waitUntil: 'commit' }).catch(e => console.log(String(e)));
let ready = false;
while (!ready && Date.now() - t0 < secs * 1000) {
  await new Promise(r => setTimeout(r, 5000));
  const s = await Promise.race([page.evaluate(() => ({ boot: window.__bootProfile && { t: window.__bootProfile.totalMs, h: window.__bootProfile.hydratedMs, top: window.__bootProfile.top?.map(x => x[0] + ' ' + Math.round(x[1])).join(', ') }, text: document.body?.innerText.replace(/\s+/g, ' ').slice(0, 90) })), new Promise(r => setTimeout(() => r('main thread busy'), 3000))]);
  console.log(at(), JSON.stringify(s)); ready = !!s.boot?.h;
}
const { profile } = await cdp.send('Profiler.stop');
await browser.close();
const nodes = new Map(profile.nodes.map(n => [n.id, n])), parent = new Map(), self = new Map();
for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
profile.samples.forEach((id, i) => self.set(id, (self.get(id) || 0) + profile.timeDeltas[i] / 1000));
const own = {}, incl = {};
for (const [id, ms] of self) {
  const seen = new Set();
  for (let k = id, first = true; k !== undefined; k = parent.get(k), first = false) {
    const f = nodes.get(k).callFrame, name = `${f.functionName || '(anon)'} ${f.url.replace(/^.*?:\d+\//, '').replace(/\?.*/, '')}:${f.lineNumber + 1}`;
    if (first) own[name] = (own[name] || 0) + ms;
    if (!seen.has(name)) { seen.add(name); incl[name] = (incl[name] || 0) + ms; }
  }
}
for (const [t, o, n] of [['SELF', own, 14], ['INCLUSIVE', incl, 45]]) { console.log(t); for (const [k, v] of Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n)) console.log(`${(v / 1000).toFixed(1).padStart(6)}s ${k}`); }
