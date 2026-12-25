/** Light engine (folder ringan/): timetable, street traffic, file format, words and the baked maps. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import zlib from 'node:zlib';
import { AKHIR, cocok, HASIL, LAWAN, pilihAkhir } from '../ringan/src/akhir.js';
import { berikutnya, berjalan, jamTeks, kedatangan, Lintasan, posisi, susunLayanan } from '../ringan/src/angkutan.js';
import { Lalin, ramai } from '../ringan/src/lalin.js';
import { Lapangan, SELANG } from '../ringan/src/lapangan.js';
import { bagianLari, Pejalan, ramaiOrang, trotoar } from '../ringan/src/pejalan.js';
import { bentukBurung } from '../ringan/src/burung.js';
import { baling, helikopter, jet } from '../ringan/src/pesawat.js';
import { MOTOR, orang, pesepeda, RUPA } from '../ringan/src/sosok.js';
import { WAHANA } from '../ringan/src/wahana.js';
import { buka } from '../ringan/src/muat.js';
import { berkasSuara } from '../ringan/src/suara.js';
import { TEMPAT_SUARA, deruJalan, isiTempat, racik, waktuSalat } from '../ringan/src/tempat-suara.js';
import { kontras } from '../ringan/src/unsur.js';
import { NAMA_LAGA } from '../ringan/bake/musik.mjs';
import { KEDATANGAN, pilihTiba, TIBA } from '../ringan/src/kedatangan.js';
import { KUNCI, MENDARAT, PANJANG, POSE } from '../ringan/src/gabung.js';
import { JENIS, pack } from '../ringan/bake/jala.mjs';
import { ruteBus } from '../ringan/bake/rute-bus.mjs';
import { aturan } from '../ringan/bake/searah.mjs';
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

test('a bus line follows one-way streets even when the map lists its streets and stops out of order', () => {
  // A one-way block, driven clockwise from above, with a two-way arm to the terminal in the west
  const m = [110.37, -7.79], N = { 1: [0, 0], 2: [600, 0], 3: [600, 500], 4: [0, 500], 5: [-700, 0] }, el = Object.entries(N).map(([id, [x, z]]) => ({ type: 'node', id: +id, lon: m[0] + x / 110290, lat: m[1] - z / 110594 }));
  const jalan = (id, nodes, oneway) => el.push({ type: 'way', id, nodes, tags: { highway: 'primary', name: `J${id}`, ...(oneway ? { oneway } : {}) } }); jalan(11, [1, 2], 'yes'); jalan(12, [3, 2], '-1'); jalan(13, [3, 4], 'yes'); jalan(14, [4, 1], 'yes'); jalan(15, [1, 5]);
  const H = [['Timur', 607, 250], ['Terminal', -690, -7], ['Selatan', 300, 507], ['Utara', 300, -7]].map(([name, x, z], i) => { el.push({ type: 'node', id: 100 + i, lon: m[0] + x / 110290, lat: m[1] - z / 110594, tags: { name } }); return { type: 'node', ref: 100 + i, role: 'platform' }; });
  el.push({ type: 'relation', id: 9, tags: { type: 'route', route: 'bus', ref: '9', from: 'Terminal' }, members: [...[14, 12, 15, 11, 13].map(ref => ({ type: 'way', ref, role: '' })), ...H] });
  const [r] = ruteBus({ elements: el }), P = r.titik.map(([a, b]) => [(a - m[0]) * 110290, -(b - m[1]) * 110594]); assert.equal(r.periksa.putus, 0); assert.equal(r.periksa.lawan, 0); assert.deepEqual(P.at(0).map(Math.round), P.at(-1).map(Math.round), 'the trip closes');
  for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]]; if (a[0] < -1 || b[0] < -1) continue; const dx = b[0] - a[0], dz = b[1] - a[1], tengah = [(a[0] + b[0]) / 2 - 300, (a[1] + b[1]) / 2 - 250]; assert.ok(tengah[0] * dz - tengah[1] * dx > 0, 'never against the block'); }
  const urut = r.henti.map(h => h[1]), i = urut.indexOf('Utara'); assert.deepEqual([...urut.slice(i), ...urut.slice(0, i)], ['Utara', 'Timur', 'Selatan', 'Terminal']); assert.throws(() => ruteBus({ elements: el.map(e => (e.type === 'way' ? { ...e, tags: undefined } : e)) }), /directions are unknown/);
});

test('direction rules of a street are read from its map tags', () => {
  assert.equal(aturan({ highway: 'residential', oneway: 'yes' }), null, 'a plain one-way street needs no extra rule'); assert.deepEqual(aturan({ 'oneway:motorcar': 'yes' }), { a: 1, m: 1 }); assert.deepEqual(aturan({ oneway: 'yes', 'oneway:conditional': 'no @ (18.00-21.00)' }), { a: 1, off: [[18, 21]] });
  assert.deepEqual(aturan({ 'oneway:motorcar': 'yes @ (06:00-07:30,14:00-16:00)' }), { a: 1, m: 1, on: [[6, 7.5], [14, 16]] }); assert.deepEqual(aturan({ oneway: 'yes', 'motor_vehicle:conditional': 'no @ (17:00-22:00)' }), { tutup: [[17, 22]] }); assert.deepEqual(aturan({ junction: 'roundabout' }), { a: 1 });
});

test('traffic keeps the hour of a one-way rule and of a street without motor vehicles', () => {
  const lurus = at => new Lalin({ simpul: [0, 0, 0, 2000, 0, 0], ruas: [[0, 1, 6, 50, 1, 0, 1, [], 0, at]], jalan: ['', 'Jalan Malioboro'] }), uji = (L, jam) => { L.aturJam(jam); const e = L.E[0]; return ['mobil', 'motor', 'becak'].map(j => [0, 1].map(d => +L.boleh(e, j, d)).join('')).join(' '); };
  const M = lurus({ a: 1, m: 1 }); assert.equal(uji(M, 9), '10 11 11', 'cars one way, motorcycles both'); const D = lurus({ a: 1, on: [[21, 18]] }); assert.equal(uji(D, 23), '10 10 11'); assert.equal(uji(D, 3), '10 10 11'); assert.equal(uji(D, 19), '11 11 11');
  const T = lurus({ tutup: [[17, 22]] }); assert.equal(uji(T, 16.9), '11 11 11'); assert.equal(uji(T, 17), '00 00 11'); assert.ok(T.malamBebas); assert.equal(uji(T, 22), '11 11 11'); assert.ok(!T.malamBebas);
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

test('the Javanese calendar gives known days', async () => {
  const { pasaran, jenisHari } = await import('../ringan/src/jadwal.js'), h = (y, m, d) => { const q = pasaran(Date.UTC(y, m - 1, d, 5)); return `${q.hari} ${q.pasaran}`; };
  assert.equal(h(1945, 8, 17), 'Jumat Legi'); assert.equal(h(2026, 12, 25), 'Jumat Legi'); assert.equal(h(2026, 5, 12), 'Selasa Wage'); assert.equal(jenisHari(Date.UTC(2026, 4, 12, 5)), 'bebas'); assert.equal(jenisHari(Date.UTC(2026, 11, 26, 5)), 'malming');
});

test('every kind of day covers 24 hours with a known text, and only car-free days close streets', async () => {
  const { anginSimulasi, cuacaSimulasi, faseHari, HARI_JENIS } = await import('../ringan/src/jadwal.js'), { KATA } = await import('../ringan/src/bahasa.js');
  for (const [k, J] of Object.entries(HARI_JENIS)) { assert.ok(KATA.en[k], k); for (let j = 0; j < 24; j += 0.1) { const f = faseHari(k, j); assert.ok(J.fase.some(([a, b]) => (a <= b ? j >= a && j < b : j >= a || j < b)), `${k} ${j}`); assert.ok(KATA.en[f.kunci] && f.ramai > 0 && f.orang > 0, f.kunci); assert.equal(!!f.tutup, k === 'bebas' && j >= 6 && j < 21); } }
  let basah = 0, kering = 0; for (let d = 0; d < 60; d++) for (let j = 0; j < 24; j += 3) { const a = cuacaSimulasi(Date.UTC(2026, 0, 1 + d), j), b = cuacaSimulasi(Date.UTC(2026, 6, 1 + d), j); assert.equal(a, cuacaSimulasi(Date.UTC(2026, 0, 1 + d), j)); basah += /hujan|badai/.test(a); kering += /hujan|badai/.test(b); for (const v of anginSimulasi(Date.UTC(2026, 0, 1 + d), j, a)) assert.ok(Math.abs(v) < 20); } assert.ok(basah > kering * 3, `${basah} wet, ${kering} dry`);
});

test('the ribbon counts every departure once', async () => {
  const { benangHari } = await import('../ringan/src/pita.js'), L = susunLayanan([bus(), bus({ nama: 'Uji 2', ref: '2', jeda: 2 })]), B = benangHari(L); assert.equal(B.length, 288); assert.equal(B.reduce((a, b) => a + b.n, 0), L.reduce((a, l) => a + l.pergi.length, 0)); assert.equal(B[Math.floor(10 * 12)].kode, '2', 'the line with most departures colours the thread'); assert.equal(B[36].n, 0, 'nothing at 03.00');
});

test('rail labels keep their order and never overlap', async () => {
  const { susunLabel, URUTAN } = await import('../ringan/src/rel.js'); for (const y of [[10, 12, 14, 300, 302], [0, 0, 0], [398, 399, 400], [200]]) { const p = susunLabel(y, 400, 40); for (let i = 0; i < p.length; i++) { assert.ok(p[i] >= 20 - 1e-9 && p[i] <= 380 + 1e-9); if (i) assert.ok(p[i] - p[i - 1] >= 40 - 1e-9); } }
  assert.equal(URUTAN.length, Object.keys(YOGYA_MAPS).length); for (let i = 1; i < URUTAN.length; i++) assert.ok(URUTAN[i - 1].lat >= URUTAN[i].lat);
});

test('damage stays with its building, is counted once and is repaired', async () => {
  const { Rusak, TINGKAT } = await import('../ringan/src/rusak.js'), v = new DataView(new ArrayBuffer(24)); [[250, 250, 100, 50, 0, 12, 0 | 5 << 2], [400, 250, 50, 50, 0, 30, 2 | 9 << 2]].forEach((r, i) => { for (let k = 0; k < 4; k++) v.setUint16(i * 12 + k * 2, r[k], true); v.setInt16(i * 12 + 8, r[4], true); v.setUint8(i * 12 + 10, r[5]); v.setUint8(i * 12 + 11, r[6]); });
  const lama = globalThis.fetch, berkas = zlib.gzipSync(Buffer.from(pack({ n: 2 }, [new Uint8Array(v.buffer)]))); globalThis.fetch = async () => new Response(berkas); let R; try { R = new Rusak({ M: { dir: 'http://uji/', r: { initTexture() {} } }, peta: { slab: [0, 0, 200, 200] }, K: { tinggi: () => 0 } }); await R.muat(); } finally { globalThis.fetch = lama; }
  assert.deepEqual([R.x[0], R.z[0], R.L[0], R.W[0], R.h[0], R.jenis[1], R.sandi[0], R.sandi[1]], [50, 50, 20, 10, 6, 2, 5, 9]); assert.deepEqual(R.cari(50, 50, 10), [0]); assert.equal(R.kena(0, 9), 4); assert.equal(R.kena(0, 9), 0, 'gone only once'); assert.equal(TINGKAT(R.v[1]), 0); assert.equal(R.hitung[4], 1);
  const sel = (x, z) => { const i = Math.floor(x / R.s), j = Math.floor(z / R.s), d = R.petak.get((j >> 7) * R.pw + (i >> 7)); return d ? [...d.slice(((j & 127) * 128 + (i & 127)) * 4, ((j & 127) * 128 + (i & 127)) * 4 + 4)] : [0, 0, 0, 0]; }; assert.deepEqual(sel(50, 50), [255, 0, 0, 5]); assert.equal(sel(80, 50)[0], 0); assert.equal(R.sinar({ x: 50, y: 50, z: 50 }, { x: 0, y: -1, z: 0 }), 0);
  R.pulih(); assert.equal(R.v[0], 0); assert.equal(R.hitung[4], 0); assert.equal(R.petak.size, 0);
});

test('every disaster has its words in both languages', async () => {
  const { DAFTAR } = await import('../ringan/src/bencana.js'), { KATA } = await import('../ringan/src/bahasa.js'); assert.equal(new Set(DAFTAR.map(d => d.id)).size, DAFTAR.length); for (const d of DAFTAR) for (const b of ['en', 'id']) for (const k of [d.id, `${d.id}I`]) assert.ok(KATA[b][k], `${b} ${k}`);
});

const PETA = new URL('../ringan/public/peta/', import.meta.url), baca = (m, f) => zlib.gunzipSync(fs.readFileSync(new URL(`${m}/${f}`, PETA)));
for (const m of Object.keys(YOGYA_MAPS)) test(`baked map ${m}`, { skip: !fs.existsSync(new URL(`${m}/peta.json.gz`, PETA)) && 'not baked; run npm run bake' }, () => {
  const P = JSON.parse(baca(m, 'peta.json.gz')), [X0, Z0, X1, Z1] = P.slab, N = P.simpul.length / 3, dalam = (x, z, e = 400) => x > X0 - e && x < X1 + e && z > Z0 - e && z < Z1 + e; assert.equal(P.map, m); assert.equal(P.tempat.length, YOGYA_MAPS[m].places.length); for (const a of P.tempat) assert.ok(dalam(a[1], a[2], 0), a[0]);
  for (let i = 0; i < N; i++) assert.ok(dalam(P.simpul[i * 3] / 2, P.simpul[i * 3 + 1] / 2), `joint ${i}`); for (const r of P.ruas) assert.ok(r[0] < N && r[1] < N && r[2] >= 0 && r[2] < 8 && r[3] > 0, JSON.stringify(r).slice(0, 80)); for (const r of P.rute) { assert.match(r.warna || '#000000', /^#[0-9a-f]{6}$/i); let s = -1; for (const h of r.h) { assert.ok(h[1] >= s, r.nama); s = h[1]; } }
  if (P.land) assert.equal(P.land.d.length, P.land.w * P.land.h); assert.ok(P.petak.length); let tri = 0; for (const [i, j, top] of P.petak) { const u = baca(m, `t_${i}_${j}.bin.gz`), f = buka(Uint8Array.from(u).buffer); assert.ok(Number.isFinite(top)); for (const cs of Object.values(f.l)) for (const c of cs) { const [ab, at, len] = f.buf(c.b), [, ia, il] = f.buf(c.b + 1); assert.equal(len, c.n * 16); const ix = new Uint16Array(ab, ia, il / 2); assert.equal(ix.length, c.i); let mx = 0; for (const v of ix) if (v > mx) mx = v; assert.ok(mx < c.n); assert.equal(at % 4, 0); tri += c.i / 3; } } assert.ok(tri > 1000, `${tri} triangles`);
});

test('no placed shape reaches the largest size its byte can hold', () => { // the rock domes of Nglanggeran once shrank to 6 m
  for (const m of Object.keys(YOGYA_MAPS)) { if (!fs.existsSync(new URL(`${m}/peta.json.gz`, PETA))) continue; for (const [i, j] of JSON.parse(baca(m, 'peta.json.gz')).petak) { const f = buka(Uint8Array.from(baca(m, `t_${i}_${j}.bin.gz`)).buffer); for (const [id, n, b] of f.t) { const [ab, at] = f.buf(b), u = new Uint8Array(ab, at, n * 12); for (let k = 0; k < n; k++) assert.ok(u[k * 12 + 7] < 255, `${m} ${i},${j} shape ${id}`); } } }
});

/** Header and binary part of a .glb file. */
const glb = id => { const b = fs.readFileSync(new URL(`../ringan/public/model/${id}.glb`, import.meta.url)), n = b.readUInt32LE(12); return { j: JSON.parse(b.subarray(20, 20 + n)), d: b.subarray(28 + n), besar: b.length }; };
const larik = ({ j, d }, i) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], T = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType], n = a.count * { SCALAR: 1, VEC3: 3 }[a.type], o = (v.byteOffset || 0) + (a.byteOffset || 0); return new T(d.buffer.slice(d.byteOffset + o, d.byteOffset + o + n * T.BYTES_PER_ELEMENT)); };

test('every attacker has a model with the parts and pictures the engine asks for', () => {
  const bagian = { kaiju: ['rahang', 'ekor11', 'telapakKi', 'jariKa', 'ujungKi'], titan: ['rahang', 'ekor11', 'telapakKi', 'jariKa', 'ujungKi'], tripod: ['badan', 'paha', 'betis', 'lutut', 'telapak'], induk: ['Induk'], piring: ['Piring'], meteor: ['Meteor'] };
  for (const [id, nama] of Object.entries(bagian)) {
    const m = glb(id), ada = m.j.nodes.map(n => n.name); for (const n of nama) assert.ok(ada.includes(n), `${id} has no part ${n}`); assert.ok(m.besar < 6e6, `${id} is ${m.besar} bytes`); assert.equal(m.j.images.length, 4, `${id}: colour, relief, surface and glow`);
  }
  assert.equal(glb('induk').j.nodes[0].extras.iris, 16); assert.equal(glb('piring').j.nodes[0].extras.iris, 8);
});

/** Share of the separate pieces of a mesh whose faces look inward. Pieces are joined by position, since seams split the points. */
const terbalik = (m, p) => balik(larik(m, p.attributes.POSITION), larik(m, p.indices)), balik = (P, I) => {
  const titik = new Map(), id = [], induk = []; for (let i = 0; i < P.length / 3; i++) { const k = [0, 1, 2].map(q => Math.round(P[i * 3 + q] * 2e4)).join(); if (!titik.has(k)) { titik.set(k, induk.length); induk.push(induk.length); } id.push(titik.get(k)); }
  const akar = i => { while (induk[i] !== i) i = induk[i] = induk[induk[i]]; return i; }; for (let i = 0; i < I.length; i += 3) for (const q of [1, 2]) induk[akar(id[I[i + q]])] = akar(id[I[i]]);
  const keping = new Map(); for (let i = 0; i < I.length; i += 3) { const k = akar(id[I[i]]); if (!keping.has(k)) keping.set(k, []); keping.get(k).push(i); }
  let salah = 0; for (const f of keping.values()) {
    if (f.length < 4) continue; // fewer cannot enclose anything
    const c = [0, 0, 0]; for (const i of f) for (let q = 0; q < 9; q++) c[q % 3] += P[I[i + (q / 3 | 0)] * 3 + q % 3] / (f.length * 3); let v = 0;
    for (const i of f) { const [a, b, d] = [0, 1, 2].map(q => [0, 1, 2].map(k => P[I[i + q] * 3 + k] - c[k])); v += a[0] * (b[1] * d[2] - b[2] * d[1]) + a[1] * (b[2] * d[0] - b[0] * d[2]) + a[2] * (b[0] * d[1] - b[1] * d[0]); } if (v < 0 && [0, 1, 2].every(q => { let a = 1e9, b = -1e9; for (const i of f) for (let k = 0; k < 3; k++) { const w = P[I[i + k] * 3 + q]; a = Math.min(a, w); b = Math.max(b, w); } return b - a > 1e-3; })) salah++; // a flat plate has no inside
  }
  return [salah, keping.size];
};

test('no piece of an attacker is turned inside out', () => { // such pieces are baked black
  for (const id of ['kaiju', 'titan', 'tripod', 'meteor', 'robot']) { const m = glb(id); for (const { name, primitives: [p] } of m.j.meshes) { const [salah, semua] = terbalik(m, p); assert.ok(salah <= semua * 0.02, `${id} ${name}: ${salah} of ${semua} pieces`); } }
});

test('the text on a line code is readable on every line colour', () => {
  const L = h => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, n = parseInt(h.slice(1), 16); return 0.2126 * f(n >> 16) + 0.7152 * f(n >> 8 & 255) + 0.0722 * f(n & 255); };
  const { rute } = JSON.parse(fs.readFileSync(new URL('../ringan/data/rute-osm.json', import.meta.url))), warna = new Set(rute.map(r => r.warna).filter(c => /^#[0-9a-f]{6}$/i.test(c || '')));
  assert.ok(warna.size > 8); for (const c of warna) { const a = L(c), b = L(kontras(c)); assert.ok((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5, c); }
});

test('no bus line on the baked city map drives against a one-way street', { skip: !fs.existsSync(new URL('kota/peta.json.gz', PETA)) }, () => {
  const k = JSON.parse(baca('kota', 'peta.json.gz')), N = k.simpul, q = 0.5, petak = new Map(), kunci = (x, z) => Math.floor(x / 40) * 65536 + Math.floor(z / 40), lawan = {};
  for (const [a, b, , , , o, n, p] of k.ruas) { const P = [N[a * 3], N[a * 3 + 1], ...p, N[b * 3], N[b * 3 + 1]].map(v => v * q); for (let i = 2; i < P.length; i += 2) { const s = [P[i - 2], P[i - 1], P[i], P[i + 1], o, k.jalan[n]], L = Math.hypot(s[2] - s[0], s[3] - s[1]) || 1; for (let t = 0; t <= L; t += 20) { const c = kunci(s[0] + (s[2] - s[0]) * t / L, s[1] + (s[3] - s[1]) * t / L); (petak.get(c) || petak.set(c, new Set()).get(c)).add(s); } } }
  for (const r of k.rute.filter(r => r.jenis === 'bus')) for (let i = 2; i < r.p.length; i += 2) {
    const [ax, az, bx, bz] = r.p.slice(i - 2, i + 2), L = Math.hypot(bx - ax, bz - az); if (L < 1) continue; const ux = (bx - ax) / L, uz = (bz - az) / L;
    for (let t = 4; t < L; t += 8) { const x = ax + ux * t, z = az + uz * t; let m = null; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const s of petak.get(kunci(x + a * 40, z + b * 40)) || []) { const dx = s[2] - s[0], dz = s[3] - s[1], l = Math.hypot(dx, dz) || 1, f = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / l / l)), d = Math.hypot(s[0] + dx * f - x, s[1] + dz * f - z), c = (dx * ux + dz * uz) / l; if (d < 6 && Math.abs(c) > 0.8 && (!m || d < m.d - 0.3 || (Math.abs(d - m.d) <= 0.3 && c > m.c))) m = { d, c, s }; } if (m && m.s[4] && m.c < 0) { const w = `${r.ref} on ${m.s[5] || 'an unnamed street'}`; lawan[w] = (lawan[w] || 0) + 8; } }
  }
  assert.deepEqual(Object.entries(lawan).filter(([, m]) => m > 40), []); assert.ok(k.rute.filter(r => r.jenis === 'bus').every(r => r.putar), 'every line is a round trip');
});

const semuaTempat = () => Object.entries(TEMPAT_SUARA).flatMap(([m, T]) => Object.entries(T).map(([n, P]) => ({ m, n, P })));

test('every place on every map has a sound of its own, and every sound has a file and a name', () => {
  for (const [m, { places }] of Object.entries(YOGYA_MAPS)) for (const [n] of places) assert.ok(TEMPAT_SUARA[m]?.[n], `${m}: ${n} has no sound`);
  const tanda = new Map(), kata = fs.readFileSync(new URL('../ringan/src/bahasa.js', import.meta.url), 'utf8'), suara = new Set(['jalan', 'ramai', 'hujan', 'badai', 'kereta', 'heli', 'andong', 'ayam', 'jangkrik']);
  for (const { m, n, P } of semuaTempat()) { const k = JSON.stringify(P.s); assert.ok(!tanda.has(k), `${m}: ${n} sounds the same as ${tanda.get(k)}`); tanda.set(k, n); assert.ok(P.r > (P.penuh ?? 0) && P.redam >= 0 && P.redam <= 1, n); for (const s of Object.keys(P.s)) suara.add(s); }
  for (const s of suara) { assert.equal(kata.split(`'s-${s}':`).length, 3, `${s} needs a name in both languages`); if (s !== 'jangkrik') for (const f of berkasSuara(s)) assert.ok(fs.existsSync(new URL(`../ringan/public/audio/${f}`, import.meta.url)), f); }
  assert.ok(fs.existsSync(new URL('../ringan/public/audio/jogja/bedug.mp3', import.meta.url)));
});

test('only busy places are crowded, and quiet ones stay quiet at any hour', () => {
  const orang = P => Math.max(...Array.from({ length: 48 }, (_, i) => [0, 1, 2, 3, 4, 5, 6].map(h => { const s = isiTempat(P, i / 2 + 0.1, h); return (s.gumam?.[0] || 0) + (s.pasar?.[0] || 0) + (s.angklung?.[0] || 0); })).flat()), ramai = semuaTempat().filter(q => orang(q.P) > 0.25).map(q => q.n).sort();
  assert.deepEqual(ramai, ['Alun Alun Kidul', 'Malioboro', 'Pantai Baron', 'Pantai Depok', 'Pantai Indrayanti', 'Pasar Beringharjo', 'Teras Malioboro 1', 'Teras Malioboro 2']);
  for (const n of ['Puro Pakualaman', 'Masjid Gedhe Kauman', 'Gedung Agung (Istana Kepresidenan Yogyakarta)', 'Candi Sewu', 'Candi Ijo', 'Makam Raja-Raja Imogiri', 'Pantai Nguyahan', 'Gumuk Pasir']) assert.equal(orang(semuaTempat().find(q => q.n === n).P), 0, n);
});

test('street noise comes from vehicles nearby, and a calm bay does not hear its rough neighbour', () => {
  const jauh = Array.from({ length: 900 }, (_, i) => ({ x: 2000 + i, z: 0, v: 8 })), dekat = Array.from({ length: 14 }, (_, i) => ({ x: i * 6 - 40, z: 12, v: 8 }));
  assert.equal(deruJalan(jauh, 0, 0), 0); assert.ok(deruJalan(dekat, 0, 0) > 0.7); assert.ok(deruJalan(dekat, 0, 0, 200) < 0.2);
  const L = [{ x: 0, z: 0, r: 300, penuh: 110, redam: 0.8, s: { tenang: 0.3 } }, { x: 200, z: 0, r: 760, penuh: 300, redam: 0.8, s: { ganas: 0.6 } }], a = racik(L, 0, 0, 9, 1), b = racik(L, 260, 0, 9, 1); assert.ok(a.s.ganas[0] < 0.1 && a.s.tenang[0] > 0.29); assert.ok(b.s.ganas[0] > 0.5);
});

test('gamelan, market and bedug keep their hours', () => {
  const K = TEMPAT_SUARA.kota, P = TEMPAT_SUARA.prambanan['Candi Prambanan']; assert.ok(isiTempat(K.Kraton, 11, 1)['gamelan-keraton']); assert.ok(!isiTempat(K.Kraton, 13, 1)['gamelan-keraton']);
  assert.ok(isiTempat(P, 20, 2)['gamelan-ramayana']); assert.ok(!isiTempat(P, 20, 5)['gamelan-ramayana']); assert.ok(!isiTempat(P, 12, 2)['gamelan-ramayana']); assert.ok(isiTempat(TEMPAT_SUARA.kalasan['Candi Sambisari'], 2, 1).sawah); assert.ok(!isiTempat(TEMPAT_SUARA.kalasan['Candi Sambisari'], 12, 1).sawah);
  // Published table for Kota Yogyakarta, 25 December 2026: 03:58 11:42 15:08 17:59 19:15
  waktuSalat(Date.UTC(2026, 11, 25, 5)).forEach((t, i) => assert.ok(Math.abs(t - [3 + 58 / 60, 11.7, 15 + 8 / 60, 17 + 59 / 60, 19.25][i]) < 0.06, `${i}: ${t}`)); assert.deepEqual(Object.entries(K).filter(q => q[1].bedug).map(q => q[0]), ['Kotagede']);
});

const sumber = f => fs.readFileSync(new URL(`../ringan/src/${f}.js`, import.meta.url), 'utf8');

test('every opponent of the robot can win, lose and draw in several ways', () => {
  assert.ok(Object.keys(AKHIR).length >= 15); for (const l of Object.keys(LAWAN)) for (const h of HASIL.slice(1)) { const L = Object.keys(AKHIR).filter(k => AKHIR[k].h === h && cocok(k, l)); assert.ok(L.length >= 3, `${l} ${h}: ${L}`); }
  for (const { h, l = [] } of Object.values(AKHIR)) { assert.ok(HASIL.includes(h)); for (const j of l) assert.ok(Object.values(LAWAN).some(q => q.jenis === j), j); }
});

test('an ending fits the opponent and the chosen result, and new endings come first', () => {
  for (const l of Object.keys(LAWAN)) for (const h of HASIL) { const sudah = [], n = Object.keys(AKHIR).filter(k => (h === 'acak' || AKHIR[k].h === h) && cocok(k, l)).length; let r = 1; const acak = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 60; i++) { const k = pilihAkhir(l, h, sudah, acak); assert.ok(cocok(k, l), `${l} ${k}`); if (h !== 'acak') { assert.equal(AKHIR[k].h, h); if (i < n) assert.ok(!sudah.includes(k), `${k} came again before all ${n} were seen`); } assert.notEqual(k, sudah.at(-1)); sudah.splice(0, sudah.length, ...sudah.filter(q => q !== k), k); } if (h === 'acak') assert.equal(new Set(sudah).size, n); }
});

test('the battle has its words, its scenes and its sounds', async () => {
  const { KATA } = await import('../ringan/src/bahasa.js'), laga = sumber('laga'); for (const b of ['en', 'id']) for (const k of [...Object.keys(AKHIR).map(k => `a-${k}`), ...HASIL.map(k => `p-${k}`), ...HASIL.slice(1).map(k => `h-${k}`), ...[...TIBA, 'datang', 'gabung', 'laga', 'keris', 'puncak'].map(k => `l-${k}`), ...KEDATANGAN.map(k => `d-${k}`)]) assert.ok(KATA[b][k], `${b} ${k}`); for (const k of Object.keys(AKHIR)) assert.ok(laga.includes(`*a_${k}(`), k);
  const ada = fs.readdirSync(new URL('../ringan/public/audio/laga/', import.meta.url)).map(f => f.replace('.mp3', '')).sort(); const musik = [...fs.readFileSync(new URL('../ringan/bake/tema.py', import.meta.url), 'utf8').match(/^KERAS = \{(.+)\}/m)[1].matchAll(/'(\w+)'/g)].map(m => m[1]); assert.equal(musik.length, 6); assert.deepEqual(ada, [...NAMA_LAGA, ...musik].sort()); for (const m of laga.matchAll(/bunyi\.(?:efek|dengung)\('(\w+)'/g)) assert.ok(ada.includes(m[1]), m[1]);
});

test('a kaiju comes from the sea, the sky or the ground, and not the same way twice in a row', () => {
  let r = 7; const acak = () => (r = r * 16807 % 2147483647) / 2147483647, n = {}; let lalu = null; for (let i = 0; i < 300; i++) { const k = pilihTiba('acak', lalu, acak); assert.ok(TIBA.includes(k)); assert.notEqual(k, lalu); n[k] = (n[k] || 0) + 1; lalu = k; } for (const k of TIBA) { assert.ok(n[k] > 60, `${k}: ${n[k]}`); assert.equal(pilihTiba(k, k), k); } assert.ok(TIBA.includes(pilihTiba('../x', null, () => 0.999999)));
});

test('the joining scene, its motion and its music share one clock', () => {
  const tema = fs.readFileSync(new URL('../ringan/bake/tema.py', import.meta.url), 'utf8'), pukulan = [...tema.match(/KUNCI = \((\(.+\))\)/)[1].matchAll(/\(([\d.]+),/g)].map(m => +m[1]); assert.deepEqual(KUNCI.map(k => k[0]), pukulan); assert.ok(tema.includes(`POSE = ${POSE}`)); assert.ok(tema.includes(`k(${MENDARAT})`)); assert.ok(sumber('suara-laga').includes(`GABUNG = ${PANJANG}`));
  for (const [t] of [...KUNCI, [POSE], [MENDARAT], [PANJANG]]) assert.ok(Number.isInteger(t / 0.375), `${t} s is not on a beat of 160 a minute`);
});

test('the kaiju has every motion the scenes ask for, and its loops close', () => {
  const kode = ['laga', 'kedatangan', 'kaiju', 'efek', 'petarung'].map(sumber).join(''), minta = new Set([...kode.matchAll(/\bm\.main\('(\w+)'/g)].map(m => m[1])); assert.ok(minta.size > 9, [...minta].join());
  for (const id of ['kaiju', 'titan']) { const m = glb(id), G = new Map(m.j.animations.map(a => [a.name, a])); for (const k of [...minta, 'siaga', 'jalan', 'goyah', 'jatuh', 'bangun', 'gali', 'cakarKi', 'ekor', 'seruduk']) assert.ok(G.has(k), `${id} ${k}`);
    for (const k of ['siaga', 'jalan', 'goyah', 'meringkuk', 'lontar', 'gali']) for (const { sampler, target } of G.get(k).channels) { if (target.path !== 'rotation') continue; const a = m.j.accessors[G.get(k).samplers[sampler].output], v = m.j.bufferViews[a.bufferView], o = m.d.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0), f = i => m.d.buffer.slice(o + i * 16, o + i * 16 + 16), [p, q] = [new Float32Array(f(0)), new Float32Array(f(a.count - 1))], dot = Math.abs(p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3]); assert.ok(dot > 0.9995, `${id} ${k} ${m.j.nodes[target.node].name} jumps at its end`); } }
});

test('the robot has every motion and joint the battle asks for', () => {
  const m = glb('robot'), gerak = m.j.animations.map(a => a.name), ada = m.j.nodes.map(n => n.name), kode = sumber('laga') + sumber('petarung') + sumber('gabung'); assert.ok(m.besar < 6e6, `${m.besar} bytes`); let n = 0; for (const q of kode.matchAll(/\bR\.main\(([^,)]+)/g)) for (const [, k] of q[1].matchAll(/'(\w+)'/g)) { n++; assert.ok(gerak.includes(k), k); } assert.ok(n > 30, `${n} motions found`); for (const k of ['Jagabaya', 'Keris', 'keris', 'kepala', 'bahuKa', 'bahuKi', 'pahaKa', 'pahaKi', 'tanganKa', 'tanganKi']) assert.ok(ada.includes(k), k);
});

const bandara = () => new Lapangan(JSON.parse(baca('glagah', 'peta.json.gz')).bandara), adaGlagah = fs.existsSync(new URL('glagah/peta.json.gz', PETA));
test('aircraft move without jumps, keep apart and stay parked at night', { skip: !adaGlagah && 'not baked; run npm run bake' }, () => {
  const B = bandara(); assert.ok(B.stand.length >= 8); let pre = new Map(), dekat = 1e9, loncat = 0; const fase = new Set(), dt = 2;
  for (let t = 0; t < 86400; t += dt) {
    const S = B.semua(t), kini = new Map(S.map(p => [p.id, p])); assert.equal(kini.size, S.length, 'one place for each flight');
    for (const p of S) { assert.ok([p.x, p.y, p.z, p.ry, p.laju].every(Number.isFinite), `${p.id} at ${t}`); assert.ok(p.y >= 0 && p.laju >= 0 && p.laju < 130); fase.add(p.fase); const q = pre.get(p.id); if (q && Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) > (Math.max(p.laju, q.laju) + 14) * dt * 1.1 + 3) loncat++; }
    for (let i = 0; i < S.length; i++) for (let j = 0; j < i; j++) dekat = Math.min(dekat, Math.hypot(S[i].x - S[j].x, S[i].y - S[j].y, S[i].z - S[j].z)); if (t > 1.5 * 3600 && t < 4 * 3600) assert.ok(S.every(p => p.fase === 'parkir'), `moving at ${t}`); pre = kini;
  }
  assert.equal(loncat, 0); assert.ok(dekat > 34, `closest ${dekat.toFixed(1)} m`); for (const f of ['mendekat', 'mendarat', 'taksi', 'parkir', 'dorong', 'lepas', 'naik']) assert.ok(fase.has(f), f);
});
test('the flight board agrees with the aircraft on the runway', { skip: !adaGlagah && 'not baked; run npm run bake' }, () => {
  const B = bandara(); for (const t of [6.2, 9, 12.5, 17, 20].map(h => h * 3600)) { const D = B.papan(t, 6); assert.ok(D.length === 6 && D.every((q, i) => !i || q[0] >= D[i - 1][0])); for (const [w, arah, stand, id] of D) { const p = B.semua(w + 2).find(q => q.id === id); assert.ok(p, `flight ${id}`); assert.equal(p.stand, stand); assert.ok((arah === 'datang' ? ['mendarat'] : ['siap', 'lepas']).includes(p.fase), `${arah}: ${p.fase}`); } } assert.ok(SELANG >= 120);
});
test('people keep to the side of the street, wait for cars and run at the cool hours', () => {
  const L = new Lalin(kisi()), O = new Pejalan(L, trotoar(L, () => true), { seed: 5 }), mobil = [{ x: 0, z: 0, ux: 1, uz: 0, v: 9, len: 4.4 }]; let tengah = 0, n = 0, lari = 0, maks = 0;
  for (let i = 0; i < 2400; i++) {
    const pre = new Map(O.A.map(p => [p.i, [p.x, p.z]])); O.langkah(0.1, 6, [375, 375, 420], 160, null, {}); if (i < 300) continue;
    for (const p of O.A) { assert.ok([p.x, p.z, p.ry, p.fase].every(Number.isFinite)); const q = pre.get(p.i); if (q) maks = Math.max(maks, Math.hypot(p.x - q[0], p.z - q[1]) / 0.1); if (p.gaya === 2) lari++; n++; const r = L.dekatRuas(p.x, p.z, 12); if (!p.seberang && !p.nyeberang && p.e.w >= 4.6 && r) { const o = L.titik(p.e, p.d, p.s, 0, {}); if (Math.hypot(p.x - o.x, p.z - o.z) < p.e.w / 2 - 1.2) tengah++; } }
  }
  assert.ok(O.A.length > 120, `${O.A.length} people`); assert.ok(tengah / n < 0.01, `in the roadway: ${tengah} of ${n}`); assert.ok(maks < 4.2, `fastest ${maks.toFixed(1)} m/s`); assert.ok(lari / n > 0.1, `runners ${(lari / n).toFixed(2)}`); assert.ok(bagianLari(12) < bagianLari(6) && ramaiOrang(3) < ramaiOrang(17));
  const p = O.A.find(q => q.v > 0.9 && q.gaya === 1); Object.assign(p, { nyeberang: 1, tunggu: 0, umur: 99 }); const T = L.titik(p.e, p.d, p.s, O.sisi(p.e, p.d, p.s, p.h, p.j), {}); p.x = T.x - T.uz * 5; p.z = T.z + T.ux * 5; O.A = [p]; const ax = T.x - p.x, az = T.z - p.z, l = Math.hypot(ax, az); Object.assign(mobil[0], { x: p.x + ax / l * 1.6 - T.ux * 6, z: p.z + az / l * 1.6 - T.uz * 6, ux: T.ux, uz: T.uz });
  const [x, z] = [p.x, p.z]; O.langkah(0.1, 6, [375, 375, 420], 1, null, { kendaraan: mobil }); assert.equal(Math.hypot(p.x - x, p.z - z), 0, 'waits for the car'); O.langkah(0.1, 6, [375, 375, 420], 1, null, {}); assert.ok(Math.hypot(p.x - x, p.z - z) > 0.05, 'goes on when it has passed');
});
test('bicycles share the street, may enter car-free streets and seldom touch other vehicles', () => {
  const L = new Lalin(kisi()), e = L.E[0]; L.aturTutup(null); e.tutup = true; assert.ok(L.boleh(e, 'sepeda') && !L.boleh(e, 'mobil')); e.tutup = false; let sepeda = 0, n = 0, tindih = 0;
  for (let i = 0; i < 4000; i++) { L.langkah(0.12, i * 0.12, [[375, 375, 480]], 140, null); if (i < 800 || i % 10) continue; for (const b of L.A) { n++; if (b.j === 'sepeda') { sepeda++; assert.ok(b.v < 9, `${b.v} m/s`); } if (L.A.some(q => q !== b && Math.hypot(q.x - b.x, q.z - b.z) < 6 && Math.abs((q.x - b.x) * Math.cos(b.ry) - (q.z - b.z) * Math.sin(b.ry)) < (b.len + q.len) / 2 - 0.3 && Math.abs((q.x - b.x) * Math.sin(b.ry) + (q.z - b.z) * Math.cos(b.ry)) < (b.lb + q.lb) / 2 - 0.15 && Math.cos(q.ry - b.ry) > 0.9)) tindih++; } }
  assert.ok(sepeda > 100, `bicycles ${sepeda} of ${n}`); assert.ok(tindih / n < 0.04, `overlapping ${(tindih / n * 100).toFixed(2)} %`);
});
test('people, motorcycles, vehicles and aircraft are closed shapes that face outward', () => {
  const model = { ...Object.fromEntries(RUPA.map((r, i) => [`person ${i}`, [orang(r), 1600]])), bicycle: [pesepeda(RUPA[0], false), 3000], ...Object.fromEntries(Object.entries(MOTOR).map(([k, f]) => [`motorcycle ${k}`, [f(9), 5000]])), ...Object.fromEntries(Object.entries(WAHANA).map(([k, [f]]) => [k, [f(), 5000]])), ...Object.fromEntries(Object.entries({ jet, turboprop: baling, helicopter: helikopter }).flatMap(([k, f]) => { const m = f(); return [[k, [m.B, 6000]], [`wheels of the ${k}`, [m.G, 2000, 100]]]; })) };
  for (const [k, [h, batas, paling = 600]] of Object.entries(model)) {
    const { P: p, I } = h.larik(), P = new Float64Array(p.length / 4 * 3); for (let i = 0; i < p.length / 4; i++) for (let a = 0; a < 3; a++) { P[i * 3 + a] = h.P[i][a]; assert.ok(Number.isFinite(h.P[i][a]) && Math.abs(h.P[i][a] / h.s) < 32767, `${k}: point ${i}`); }
    assert.ok(I.length / 3 <= batas && I.length > paling, `${k}: ${I.length / 3} triangles`); const [salah, semua] = balik(P, I); assert.ok(salah <= semua * 0.04, `${k}: ${salah} of ${semua} pieces are inside out`);
  }
  const b = bentukBurung(), sisi = b.map(q => q[0]); assert.ok(b.length % 3 === 0 && b.length < 600 && b.flat().every(Number.isFinite)); assert.ok(Math.abs(Math.max(...sisi) - 0.325) < 1e-9 && Math.abs(Math.min(...sisi) + 0.325) < 1e-9, 'span of a pigeon');
});
