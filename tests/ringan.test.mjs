/** Light engine (folder ringan/): timetable, street traffic, file format, words and the baked maps. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import zlib from 'node:zlib';
import { berikutnya, berjalan, jamTeks, kedatangan, Lintasan, posisi, susunLayanan } from '../ringan/src/angkutan.js';
import { Lalin, ramai } from '../ringan/src/lalin.js';
import { buka } from '../ringan/src/muat.js';
import { JENIS, pack } from '../ringan/bake/jala.mjs';
import { haluskanPasir } from '../ringan/bake/tengara.mjs';
import { YOGYA_MAPS } from '../src/data/yogya-maps.js';

const bus = (o = {}) => ({ jenis: 'bus', ref: '1A', nama: 'Uji 1A', warna: '#e63946', dari: 'A', ke: 'C', jeda: 10, jam: 'Mo-Su 05:30-20:30', p: [0, 0, 1000, 0, 1000, 800, 2000, 800], h: [['A', 0], ['B', 900], ['C', 2700]], ...o });

test('a line gives points and headings by distance', () => {
  const l = new Lintasan([0, 0, 100, 0, 100, 100]), o = {}; assert.equal(l.L, 200); assert.deepEqual(l.titik(150, []), [100, 50]);
  l.at(50, o, -2, 3); assert.ok(Math.abs(o.x - 50) < 1e-9 && Math.abs(o.z + 2) < 1e-9, 'left of a vehicle going east is north'); assert.ok(Math.abs(o.ry) < 1e-9);
});

test('buses keep the interval, the service hours and the order of stops', () => {
  const [l] = susunLayanan([bus()]); assert.equal(l.jeda, 10); for (let i = 1; i < l.pergi.length; i++) assert.ok(Math.abs(l.pergi[i] - l.pergi[i - 1] - 600) < 1e-6);
  assert.ok(l.pergi[0] >= 330 * 60 && l.pergi.at(-1) <= 1230 * 60); assert.equal(berjalan([l], 3 * 3600).length, 0, 'no bus at 03.00'); assert.ok([0, 200, 400].some(d => berjalan([l], 12 * 3600 + d).length), 'a bus at noon');
  let p = 0, v = 0; for (let t = 0; t <= l.durasi; t++) { const s = posisi(l, t); assert.ok(s >= p - 1e-9, 'never backwards'); v = Math.max(v, s - p); p = s; } assert.ok(Math.abs(p - l.jalur.L) < 1); assert.ok(v < 14, `top speed ${v} m/s`);
  for (const h of l.stops) assert.ok(Math.abs(posisi(l, h.t + 1) - h.s) < 1e-6, `stands at ${h.n}`); assert.equal(berikutnya(l, l.stops[0].t + l.henti + 1).h.n, 'B'); assert.equal(berikutnya(l, l.stops[1].t + 2).di, true); assert.equal(berikutnya(l, l.durasi), null);
});

test('the board of a stop agrees with where the buses are', () => {
  const L = susunLayanan([bus(), bus({ nama: 'Uji 2', ref: '2', jeda: 7 })]), t = 9 * 3600, d = kedatangan(L, h => h.n === 'B', t); assert.ok(d.length >= 4); for (let i = 1; i < d.length; i++) assert.ok(d[i].sisa >= d[i - 1].sisa);
  const a = d.find(q => q.sisa > 30), at = berjalan([a.lay], t + a.sisa + 3).some(r => Math.abs(posisi(a.lay, r.t) - a.h.s) < 1); assert.ok(at, 'a bus stands at the stop at the announced time'); assert.equal(jamTeks(86400 + 3660), '01.01'); assert.equal(jamTeks(-60), '23.59');
});

test('trains on one track pass Yogyakarta at least five minutes apart', () => {
  const ka = n => ({ jenis: 'train', ref: '', nama: n, warna: '', dari: '', ke: 'X', jeda: null, jam: '', p: [0, 0, 20000, 0], h: [['Stasiun Yogyakarta', 9000]] }), L = susunLayanan(Array.from({ length: 30 }, (q, i) => ka(`Kereta Api ${i}`)));
  const at = L.flatMap(l => l.pergi.map(p => p + l.stops[0].t)).sort((a, b) => a - b); for (let i = 1; i < at.length; i++) assert.ok(at[i] - at[i - 1] >= 300 - 1e-6);
});

/** Square grid of two-way streets, 150 m apart, with signals at one crossing and a railway across it. */
function kisi(n = 6, D = 150) {
  const simpul = [], ruas = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) simpul.push(i * D * 2, j * D * 2, 0); const id = (i, j) => j * n + i;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if (i < n - 1) ruas.push([id(i, j), id(i + 1, j), j === 2 ? 2 : 4, 80, 2, 0, 0, [], 0]); if (j < n - 1) ruas.push([id(i, j), id(i, j + 1), 4, 70, 2, 0, 1, [], 0]); }
  return { simpul, ruas, jalan: ['Jalan Timur', 'Jalan Selatan'], sinyal: [2 * D - 8, 2 * D, 2 * D + 8, 2 * D, 2 * D, 2 * D - 8, 2 * D, 2 * D + 8], rel: [[-50, 3.5 * D, n * D, 3.5 * D]], relTanjak: null };
}

test('signals become one junction with a green for every approach in turn', () => {
  const L = new Lalin(kisi()); assert.equal(L.simpang.length, 1); const [S] = L.simpang; assert.equal(S.masuk.length, 4); assert.equal(S.fase, 4); assert.deepEqual(S.nama.split(' – ').sort(), ['Jl. Selatan', 'Jl. Timur']);
  const seen = new Set(); for (let t = 0; t < S.siklus; t++) { const g = S.masuk.filter(a => L.lampu(a, t).w === 'hijau'); assert.ok(g.length <= 1, 'never two greens'); g.forEach(a => seen.add(a)); for (const a of S.masuk) { const l = L.lampu(a, t); assert.ok(l.sisa > 0 && l.sisa <= S.siklus); } } assert.equal(seen.size, 4);
});

test('street traffic keeps flowing, stops at red and at closed crossings, and keeps left', () => {
  const L = new Lalin(kisi()); assert.equal(L.lintas.length, 6); let v = 0, n = 0, langgar = 0, masuk = 0, kiri = 0, lurus = 0; const G = L.lintas[2];
  for (let i = 0; i < 6000; i++) {
    G.tutup = i > 2500 && i < 2900; const pre = new Map(L.A.map(b => [b.id, [b.e, b.d, b.s]])); L.langkah(0.12, i * 0.12, [[375, 375, 480]], 140, null); if (i < 800) continue;
    for (const b of L.A) {
      assert.ok(Number.isFinite(b.x + b.z + b.ry) && b.v >= 0 && b.v < 25); v += b.v; n++; const q = pre.get(b.id); if (!q || q[0] !== b.e || q[1] !== b.d) continue; const f = q[2] + b.len / 2, g = b.s + b.len / 2, st = b.e.stop[b.d]; if (st && f < st.s - 0.3 && g >= st.s + 0.6 && L.lampu(st).w === 'merah') langgar++;
      if (G.tutup && i > 2560) { const c = G.e.get(b.e); if (c) { const s = b.d ? b.e.L - c[1] : c[0]; if (f < s - 3 && g >= s) masuk++; } } if (b.s > 20 && b.s < b.e.L - 20) { lurus++; const o = L.titik(b.e, b.d, b.s, 0, {}); if ((b.x - o.x) * -o.uz + (b.z - o.z) * o.ux < 0.05) kiri++; }
    }
  }
  assert.equal(langgar, 0, 'nobody passes a red light'); assert.equal(masuk, 0, 'nobody enters a closed crossing'); assert.ok(kiri / lurus > 0.99, `on the left: ${kiri}/${lurus}`); const kmh = v / n * 3.6; assert.ok(kmh > 12, `mean speed ${kmh.toFixed(1)} km/h`); assert.ok(L.A.length > 100); assert.ok(ramai(3) < ramai(7));
});

test('a packed file opens to the same bytes', () => {
  const a = Int16Array.from([1, -2, 300, 4]), b = Uint8Array.from([7, 8, 9]), f = pack({ n: 'uji' }, [a, b]), ab = Uint8Array.from(f).buffer, q = buka(ab); assert.equal(q.n, 'uji'); const [x, at, len] = q.buf(0); assert.equal(at % 4, 0); assert.deepEqual([...new Int16Array(x, at, len / 2)], [...a]); const [y, bt, bl] = q.buf(1); assert.deepEqual([...new Uint8Array(y, bt, bl)], [...b]); assert.throws(() => buka(new ArrayBuffer(16)));
});

test('beach triangles are cut small without changing the area', () => {
  const luas = p => { let t = 0; for (let i = 0; i < p.length; i += 9) t += Math.abs((p[i + 3] - p[i]) * (p[i + 8] - p[i + 2]) - (p[i + 5] - p[i + 2]) * (p[i + 6] - p[i])) / 2; return t; }, s = { kind: JENIS.pasir, name: 'diy:sand', p: [0, 0.1, 0, 200, 0.1, 0, 0, 0.1, 80, 20, 0.16, 20, 26, 0.16, 20, 20, 0.16, 26], c: [...Array(9).fill(0.1), ...Array(9).fill(0.5)] }, r = haluskanPasir(s);
  assert.ok(Math.abs(luas(r.p) - luas(s.p)) < 1e-6); for (let i = 0; i < r.p.length; i += 9) for (const [a, b] of [[0, 3], [3, 6], [6, 0]]) assert.ok(Math.hypot(r.p[i + a] - r.p[i + b], r.p[i + a + 2] - r.p[i + b + 2]) <= 12.001); assert.equal(r.p.length, r.c.length);
});

test('both languages have the same words', async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem() {} }; const { KATA } = await import('../ringan/src/bahasa.js'); assert.deepEqual(Object.keys(KATA.en).sort(), Object.keys(KATA.id).sort()); for (const b of Object.values(KATA)) for (const [k, v] of Object.entries(b)) assert.ok(v.trim(), k);
  const kode = fs.readdirSync(new URL('../ringan/src/', import.meta.url)).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(new URL(`../ringan/src/${f}`, import.meta.url), 'utf8')).join('\n'); for (const m of kode.matchAll(/\bT\('(\w+)'/g)) assert.ok(KATA.en[m[1]], `missing word: ${m[1]}`);
});

const PETA = new URL('../ringan/public/peta/', import.meta.url), baca = (m, f) => zlib.gunzipSync(fs.readFileSync(new URL(`${m}/${f}`, PETA)));
for (const m of Object.keys(YOGYA_MAPS)) test(`baked map ${m}`, { skip: !fs.existsSync(new URL(`${m}/peta.json.gz`, PETA)) && 'not baked; run npm run bake' }, () => {
  const P = JSON.parse(baca(m, 'peta.json.gz')), [X0, Z0, X1, Z1] = P.slab, N = P.simpul.length / 3, dalam = (x, z, e = 400) => x > X0 - e && x < X1 + e && z > Z0 - e && z < Z1 + e; assert.equal(P.map, m); assert.equal(P.tempat.length, YOGYA_MAPS[m].places.length); for (const a of P.tempat) assert.ok(dalam(a[1], a[2], 0), a[0]);
  for (let i = 0; i < N; i++) assert.ok(dalam(P.simpul[i * 3] / 2, P.simpul[i * 3 + 1] / 2), `joint ${i}`); for (const r of P.ruas) assert.ok(r[0] < N && r[1] < N && r[2] >= 0 && r[2] < 8 && r[3] > 0, JSON.stringify(r).slice(0, 80)); for (const r of P.rute) { assert.match(r.warna || '#000000', /^#[0-9a-f]{6}$/i); let s = -1; for (const h of r.h) { assert.ok(h[1] >= s, r.nama); s = h[1]; } }
  if (P.land) assert.equal(P.land.d.length, P.land.w * P.land.h); assert.ok(P.petak.length); let tri = 0; for (const [i, j, top] of P.petak) { const u = baca(m, `t_${i}_${j}.bin.gz`), f = buka(Uint8Array.from(u).buffer); assert.ok(Number.isFinite(top)); for (const cs of Object.values(f.l)) for (const c of cs) { const [ab, at, len] = f.buf(c.b), [, ia, il] = f.buf(c.b + 1); assert.equal(len, c.n * 16); const ix = new Uint16Array(ab, ia, il / 2); assert.equal(ix.length, c.i); let mx = 0; for (const v of ix) if (v > mx) mx = v; assert.ok(mx < c.n); assert.equal(at % 4, 0); tri += c.i / 3; } } assert.ok(tri > 1000, `${tri} triangles`);
});
