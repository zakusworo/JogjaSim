#!/usr/bin/env node
/**
 * Compares load time, frame rate and memory between page options, one after the other.
 *   node scripts/yogya/bench-load.mjs "" "tier=0" "mobile=1"      (JOGJASIM_URL, default http://127.0.0.1:8098)
 */
import { execSync } from 'node:child_process';
import { chromium } from 'playwright';

const profile = `${process.cwd()}/.cache/yogya/chrome-bench`;
const chromeMB = () => {
  const pids = execSync(`pgrep -f -- "--user-data-dir=${profile}" || true`).toString().trim().split('\n').filter(Boolean);
  let kb = 0;
  for (const p of pids) try { kb += +(execSync(`grep ^Pss: /proc/${p}/smaps_rollup 2>/dev/null || echo 0 0`).toString().match(/\d+/)?.[0] || 0); } catch { /* process ended */ }
  return Math.round(kb / 1024);
};
for (const query of process.argv.slice(2).length ? process.argv.slice(2) : ['']) {
  const browser = await chromium.launchPersistentContext(profile, { channel: 'chrome', headless: true, viewport: { width: 1280, height: 800 }, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=gl-egl', '--enable-precise-memory-info'] });
  const page = await browser.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message.slice(0, 200)));
  const t0 = Date.now(), since = () => +((Date.now() - t0) / 1000).toFixed(1);
  await page.goto(`${process.env.JOGJASIM_URL || 'http://127.0.0.1:8098'}/?${query}`, { waitUntil: 'commit' });
  const shown = await page.waitForFunction(() => window.__bootProfile?.presentedMs, null, { timeout: 400e3, polling: 500 }).then(since, () => null);
  await page.waitForTimeout(8000);
  const live = await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    let frames = 0, on = true;
    const count = () => { frames++; if (on) requestAnimationFrame(count); };
    requestAnimationFrame(count);
    const t = performance.now(); await wait(12000); on = false;
    const b = window.__bootProfile || {};
    return { fps: +(frames / (performance.now() - t) * 1000).toFixed(1), heapMB: performance.memory?.usedJSHeapSize / 1048576 | 0, fl: window.__flProf, steps: (b.steps || []).sort((p, q) => q[1] - p[1]).slice(0, 12).map(s => s.join(' ')).join(', ') };
  }).catch(e => ({ error: String(e) }));
  console.log(`[${query || 'default'}] visible ${shown} s, ${live.fps} fps, JS heap ${live.heapMB} MB, Chrome total ${chromeMB()} MB, errors ${errors.length} ${errors[0] || ''}`);
  console.log('   ', JSON.stringify({ ...live.fl, lateTypes: undefined }), live.error || '', '\n   ', live.steps);
  const shot = process.env.SHOTS; if (shot) await page.screenshot({ path: `${shot}/${(query || 'default').replace(/\W+/g, '_')}.png` });
  await browser.close();
}
