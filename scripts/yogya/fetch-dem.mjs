import fs from 'node:fs';

/**
 * Copernicus DEM (via the Open-Meteo elevation API) for the Yogyakarta slab.
 * Same method and output format as scripts/fetch-jakarta-dem.mjs. `monasASL` is the
 * format's name for the city datum; here it is the elevation at Tugu Yogyakarta.
 */
const A = JSON.parse(fs.readFileSync(new URL('./area.json', import.meta.url)));
const [X0, Z0, X1, Z1] = A.slab, GW = 27, GH = 36, BATCH = 100;
const lon = x => A.tugu[0] + (x - A.falseEasting) / A.kx, lat = z => A.tugu[1] - z / A.kz;
const pts = [];
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++)
  pts.push([lon(X0 + (X1 - X0) * i / (GW - 1)), lat(Z0 + (Z1 - Z0) * j / (GH - 1))]);

const raw = [];
for (let o = 0; o < pts.length; o += BATCH) {
  const part = pts.slice(o, o + BATCH);
  const url = 'https://api.open-meteo.com/v1/elevation?latitude=' + part.map(p => p[1].toFixed(5)) +
    '&longitude=' + part.map(p => p[0].toFixed(5));
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url);
    const e = res.ok ? (await res.json()).elevation : null;
    if (e?.length === part.length && e.every(Number.isFinite)) { raw.push(...e); break; }
    if (attempt === 5) throw new Error(`elevation batch ${o}: HTTP ${res.status}`);
    // The free API counts coordinates per minute: on 429 wait for the next window.
    await new Promise(r => setTimeout(r, res.status === 429 ? 61000 : 2000 * (attempt + 1)));
  }
  await new Promise(r => setTimeout(r, 400));
}

const at = (g, i, j) => g[Math.max(0, Math.min(GH - 1, j)) * GW + Math.max(0, Math.min(GW - 1, i))];
const kernel = (g, f) => g.map((_, k) => {
  const v = [];
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) v.push(at(g, k % GW + a, Math.floor(k / GW) + b));
  return f(v);
});
const W = [1, 2, 1, 2, 4, 2, 1, 2, 1];
const smooth = v => v.reduce((s, x, n) => s + x * W[n], 0) / 16;
// Opening removes roofs from the surface model; the blend keeps the real slope.
const opened = kernel(kernel(raw, v => Math.min(...v)), v => Math.max(...v));
const clean = kernel(kernel(opened.map((v, k) => v * 0.72 + raw[k] * 0.28), smooth), smooth);
const u = (A.falseEasting - X0) / (X1 - X0) * (GW - 1), w = -Z0 / (Z1 - Z0) * (GH - 1);
const out = {
  source: 'Copernicus DEM GLO-90 via Open-Meteo Elevation API (bare-earth filtered)',
  fetchedAt: new Date().toISOString(), slab: A.slab, w: GW, h: GH,
  minASL: +Math.min(...clean).toFixed(2), maxASL: +Math.max(...clean).toFixed(2),
  monasASL: +at(clean, Math.round(u), Math.round(w)).toFixed(2),
  elevDm: clean.map(v => Math.round(v * 10)),
};
fs.writeFileSync('public/data/yogya-dem.json', JSON.stringify(out));
console.log(`yogya-dem: ${GW}x${GH}, ${out.minASL}..${out.maxASL} m, Tugu ${out.monasASL} m`);
