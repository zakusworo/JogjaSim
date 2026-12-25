import * as THREE from 'three';
import { BENDA } from '../../src/world/landmarks/yogya/benda.js';
import { berjalan, Lintasan, posisi } from './angkutan.js';
import { bahanTapak, uKuat, U } from './bahan.js';
import { BENTUK, dariLama, geoLampu, geoTapak } from './kendaraan.js';
import { ramai } from './lalin.js';
import { Kerumunan } from './kerumunan.js';
import { Kawanan } from './mesin.js';
import { ambil, buka } from './muat.js';
import { BAJU, Pejalan, ramaiOrang, sepasang } from './pejalan.js';
import { MOTOR } from './sosok.js';
import { WAHANA } from './wahana.js';

/** Make-up of a train: [shape, turned round] from head to tail, one entry per car of 20.6 m. */
const RANGKAI = { krl: [['krlUjung', 0], ['krl', 0], ['krl', 0], ['krlUjung', 1]], bandara: [['bandaraUjung', 0], ['bandara', 0], ['bandara', 0], ['bandaraUjung', 1]], prameks: [['prameksUjung', 0], ['prameks', 0], ['prameks', 0], ['prameks', 0], ['prameksUjung', 1]], jarakjauh: [['lok', 0], ...Array(8).fill(['kereta', 0])] };
const GERBONG = 20.6, MALIOBORO = [5351, 803, 5330, 969, 5302, 1203, 5281, 1365, 5265, 1491, 5238, 1711, 5222, 1836, 5204, 1977], o = {};

/** Detailed models drawn close to the camera, by kind of vehicle; a vehicle keeps the same one. */
const RINCI = { mobil: ['mobil', 'suv', 'hatch', 'mewah'], sedan: ['sedan'], pikap: ['pikap'], truk: ['truk'] }, MOTORAN = ['bebek', 'matik', 'bonceng', 'bebek', 'matik', 'sport', 'keluarga', 'bebek', 'vespa', 'matik', 'bonceng', 'bronjong'], JALAN_MAL = /^Jalan (Malioboro|Margo Mulyo|Margomulyo|Ahmad Yani|Jenderal Ahmad Yani)$/, KAYUH = 2 * Math.PI / 5.13, ACAK = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); }, LAMPU = { merah: 0xff2a1c, kuning: 0xffb020, hijau: 0x2dff7a };

/** Puts streets, buses, trains and people on the map, all from one clock. */
export class Armada {
  constructor(mesin, lalin, layanan, peta) {
    this.M = mesin; this.L = lalin; this.lay = layanan; this.peta = peta; this.bus = []; this.ka = []; this.tunda = new Map(); this.faktor = 1; this.faktorOrang = 1; this.bangkai = []; this.putus = null; this.panik = 0; this.S = {}; this.letakOrang = new Map(); const [X0, Z0, X1, Z1] = peta.slab; this.slab = [X0, Z0, X1, Z1];
    const max = { motor: 520, ojol: 120, mobil: 260, sedan: 140, pikap: 90, truk: 50, becak: 60, andong: 24, bus: 160, krl: 24, krlUjung: 16, kereta: 90, lok: 14, bandara: 12, bandaraUjung: 12, prameks: 18, prameksUjung: 12 };
    for (const [k, n] of Object.entries(max)) this.S[k] = new Kawanan(mesin, k === 'andong' ? dariLama(BENDA.andong()) : BENTUK[k](), 0.01, n);
    const flat = (x0, x1, w, sorot, n) => { const k = new Kawanan(mesin, geoTapak(x0, x1, w), 0.01, n); k.mesh.material = bahanTapak(sorot); k.mesh.renderOrder = sorot ? 41 : 40; return k; }; this.tapak = flat(-0.5, 0.5, 1, false, 1500); this.sorot = flat(0, 1, 1, true, 900);
    if (peta.map === 'kota') { lalin.wisata = [5300, 1500, 1500]; this.jalanKaki = new Lintasan(MALIOBORO); }
    this.motor = Object.fromEntries(Object.entries(MOTOR).map(([k, f]) => [k, [new Kawanan(mesin, f(7).geo(), 0.001, 22), new Kawanan(mesin, f(4).geo(), 0.001, 70)]])); this.wahana = Object.fromEntries(Object.entries(WAHANA).map(([k, [f, n]]) => [k, new Kawanan(mesin, f().geo(), 0.001, n)])); this.rombongan = new Kerumunan(mesin); this.kaki = new Pejalan(lalin, peta.trotoar ? Uint8Array.from(atob(peta.trotoar), c => c.charCodeAt(0)) : null, { tanpa: peta.map === 'kota' ? JALAN_MAL : null });
    this.kepala = new Kawanan(mesin, geoLampu(), 0.01, 520); this.tiang = lalin.simpang.flatMap(S => S.masuk.map(a => ({ a, ...lalin.tiang(a) })));
    // Where the lines of buses meet signals and level crossings
    const G = new Map(), taruh = (x, z, q) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = (Math.floor(x / 60) + i) * 65536 + Math.floor(z / 60) + j; (G.get(k) || G.set(k, []).get(k)).push(q); } }; for (const S of lalin.simpang) for (const a of S.masuk) taruh(a.x, a.z, { a, x: a.x, z: a.z }); for (const g of lalin.lintas) taruh(g.x, g.z, { g, x: g.x, z: g.z }); const q = [0, 0], h = {};
    for (const l of layanan) {
      l.tanda = []; l.silang = []; const P = l.jalur, best = new Map(); for (let s = 0; s < P.L; s += 12) { P.titik(s, q); const c = G.get(Math.floor(q[0] / 60) * 65536 + Math.floor(q[1] / 60)); if (!c) continue; for (const t of c) { const d = Math.hypot(q[0] - t.x, q[1] - t.z); if (l.bus ? d > 14 : !t.g || d > 45) continue; if (t.a) { P.at(s, h, 0, 5); if (h.ux * Math.cos(t.a.arah) + h.uz * Math.sin(t.a.arah) < 0.8) continue; } const b = best.get(t), e = b?.at(-1); if (e && s - e.akhir < 60) { e.akhir = s; if (d < e.d) { e.d = d; e.s = s; } } else (b || best.set(t, []).get(t)).push({ d, s, akhir: s }); } }
      for (const [t, list] of best) for (const e of list) if (!l.bus) l.silang.push([t.g, e.s]); else if (t.g) l.tanda.push({ s: e.s - 14, g: t.g }); else { P.titik(e.s, q); P.at(e.s, h, 0, 5); l.tanda.push({ s: e.s + (t.x - q[0]) * h.ux + (t.z - q[1]) * h.uz, a: t.a }); } l.tanda.sort((a, b) => a.s - b.s);
    }
  }
  /** Loads the detailed vehicles; until then the simple ones are drawn everywhere. */
  async muatRinci(url) {
    const f = buka(await ambil(url)), R = {}; for (const [n, d] of Object.entries(f.daftar)) { if (/^parkir/.test(n)) continue; const [ab, p] = f.buf(d.b), [, l] = f.buf(d.b + 1), [, i] = f.buf(d.b + 2), g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(new Uint8Array(ab, l, d.n * 8), 8); g.setAttribute('aPos', new THREE.BufferAttribute(new Int16Array(ab, p, d.n * 4), 4)); g.setAttribute('aCol', new THREE.InterleavedBufferAttribute(ib, 4, 0, true)); g.setAttribute('aLook', new THREE.InterleavedBufferAttribute(ib, 4, 4, false)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(ab, i, d.i), 1)); R[n] = new Kawanan(this.M, g, f.satuan, n === 'motor' ? 90 : 48); } this.rinci = R;
  }
  relY(x) { for (const r of this.peta.relTanjak || []) if (x > r.from && x < r.to) { const t = x < r.x0 ? (x - r.from) / (r.x0 - r.from) : x > r.x1 ? (r.to - x) / (r.to - r.x1) : 1; return r.h * t * t * (3 - 2 * t); } return 0; }
  didalam(x, z, m = 0) { const [a, b, c, d] = this.slab; return x > a - m && z > b - m && x < c + m && z < d + m; }
  /** detik: seconds of the day; dt: simulated seconds since the last call; cepat: clock speed. */
  maju(detik, dt, cepat, kam, tampak, sorotan = null, hujan = false) {
    const n = kam.now, dekat = n.d < 3200, bus = [], ka = []; for (const g of this.L.lintas) g.tutup = false;
    for (const r of berjalan(this.lay, detik)) {
      const { lay } = r; if (!lay.bus) { const s = posisi(lay, r.t); r.s = s; r.v = (posisi(lay, r.t + 1) - s); lay.jalur.at(s, o, 0, 6); r.x = o.x; r.z = o.z; r.ry = o.ry; r.y = this.relY(o.x); r.kereta = RANGKAI[lay.jenis]; r.panjang = r.kereta.length * GERBONG; for (const [g, q] of lay.silang) if (s + 330 > q && s - r.panjang - 12 < q && r.v > 0.2 || s > q - 8 && s - r.panjang < q) g.tutup = true; r.dalam = this.didalam(r.x, r.z, 60) || this.didalam(...lay.jalur.titik(Math.max(0, s - r.panjang), []), 60); ka.push(r); continue; }
      let d = this.tunda.get(r.id) || 0; r.tunda = d; const t = Math.max(0, r.t - d), s = posisi(lay, t); lay.jalur.at(s, o, -2.2, 3); r.t = t; r.s = s; r.x = o.x; r.y = 0; r.z = o.z; r.ry = o.ry; r.ux = o.ux; r.uz = o.uz; r.v = posisi(lay, t + 1) - s; r.len = 8.3; r.dalam = this.didalam(r.x, r.z) && !this.putus?.(r.x, r.z);
      if (r.dalam && cepat <= 10 && dt > 0) { // red lights, closed crossings and queues hold a bus back; it recovers slowly
        let tahan = false; for (const q of lay.tanda) { const g = q.s - s - 4.2; if (g < -3) continue; if (g > 7) break; if (q.a ? this.L.lampu(q.a, detik).w === 'merah' : q.g.tutup) tahan = true; } if (!tahan && dekat && r.v > 0.3 && !(this.sabar?.get(r.id) > 14)) for (const b of this.L.A) { const dx = b.x - r.x, dz = b.z - r.z; if (Math.abs(dx) > 16 || Math.abs(dz) > 16) continue; const f = dx * o.ux + dz * o.uz; if (f > 0 && f < 6.6 + b.len / 2 && Math.abs(dx * o.uz - dz * o.ux) < 1.6 && b.ux * o.ux + b.uz * o.uz > 0.5 && b.v < 3) { tahan = true; (this.sabar ||= new Map()).set(r.id, (this.sabar.get(r.id) || 0) + dt); break; } } else if (this.sabar?.has(r.id) && r.v > 0.3) this.sabar.set(r.id, Math.max(0, this.sabar.get(r.id) - dt * 0.3));
        if (tahan && d < 600) { d += dt; r.v = 0; } else d = Math.max(0, d - dt * 0.22); this.tunda.set(r.id, d);
      }
      bus.push(r);
    }
    this.bus = bus; this.ka = ka; const S = this.S, C = []; if (dekat) C.push([n.x, n.z, Math.min(1300, Math.max(260, n.d * 1.25))]); if (sorotan) C.push([sorotan.x, sorotan.z, 230]); this.pusat = C; const near = bus.filter(b => b.dalam && C.some(c => Math.hypot(b.x - c[0], b.z - c[1]) < c[2] * 1.4)); if (C.length && dt > 0) { const want = Math.round((dekat ? Math.min(620, 90 + C[0][2] * 0.62) : 0) * Math.min(1.15, ramai(detik / 3600) * this.faktor)) + (sorotan ? Math.round(150 * ramai(detik / 3600)) : 0), step = Math.min(dt, cepat > 10 ? 0.4 : 1.2), m = Math.max(1, Math.ceil(step / 0.12)); const kaki = this.kaki.diJalan(), halang = kaki.length ? [...near, ...kaki] : near; for (let i = 0; i < m; i++) this.L.langkah(step / m, detik, C, want, tampak, halang); } else if (!C.length && this.L.A.length) this.L.kosongkan();
    const c = {}; for (const k in S) c[k] = 0; let nt = 0, ns = 0; const malam = U.uNight.value > 0.25, T = this.tapak, H = this.sorot, sun = U.uSun.value, kx = -sun.x / Math.max(0.25, sun.y), kz = -sun.z / Math.max(0.25, sun.y); uKuat.value = sun.y > 0 && !malam ? 0.42 : 0.3; const LEBAR = { motor: 0.8, ojol: 0.8, becak: 1.1, andong: 1.6, sepeda: 0.6 };
    const bayang = (x, y, z, ry, len, w, h) => { if (nt >= T.max || n.d > 1500) return; T.tulis(nt, x + kx * h * 0.3, y + 0.03, z + kz * h * 0.3, ry, 1); T.ukur(nt++, len + 0.5, w + 0.5); }, lampu = (x, y, z, ry, len, w) => { if (!malam || ns >= H.max || n.d > 1500) return; H.tulis(ns, x + Math.cos(ry) * len / 2, y + 0.05, z - Math.sin(ry) * len / 2, ry, 1); H.ukur(ns++, 11, w); };
    const R = this.rinci, cr = {}; if (R) for (const k in R) cr[k] = 0; const mata = kam.c.position, kk = kam.k || 1, W = this.rombongan; W.mulai(kam, tampak); for (const k in this.motor) for (const q of this.motor[k]) q.n = 0; for (const k in this.wahana) this.wahana[k].n = 0; const dekatnya = (k, x, y, z, max) => { const q = this.wahana[k]; return q && q.n < q.max && Math.hypot(x - mata.x, y - mata.y, z - mata.z) / kk < max ? q : null; }; this.orangKaki(detik, dt, n, near, hujan, tampak, bayang); this.orangJalan(detik, n, bayang);
    if (C.length) for (const b of this.L.A) { let k = S[b.j], w = c, j = b.j; const jauh = Math.hypot(b.x - mata.x, b.y - mata.y, b.z - mata.z) / kk; if (j === 'sepeda') { if (W.gowes(b.id, b.x, b.y, b.z, b.ry, (b.kayuh = ((b.kayuh || 0) + b.v * dt * KAYUH) % 62.8318), b.warna)) bayang(b.x, b.y, b.z, b.ry, 1.3, 0.1, 1); continue; }
      if (LEBAR[j] === 0.8 && jauh < 190) { const [q0, q1] = this.motor[j === 'ojol' ? 'ojol' : MOTORAN[b.id % MOTORAN.length]], q = jauh < 48 && q0.n < q0.max ? q0 : q1; if (q.n < q.max) { const i = q.n++; q.tulis(i, b.x, b.y, b.z, b.ry, 1 + b.id % 16 * 0.001); q.warna(i, j === 'ojol' ? CAT_OJOL[b.id % 4] : b.warna); q.miring(i, b.miring); bayang(b.x, b.y, b.z, b.ry, 1.7, 0.3, 1.2); lampu(b.x, b.y, b.z, b.ry, 1.9, 2.6); continue; } }
      { const q = dekatnya(j, b.x, b.y, b.z, 130); if (q) { q.tulis(q.n, b.x, b.y, b.z, b.ry); q.warna(q.n++, b.warna); bayang(b.x, b.y, b.z, b.ry, b.len, LEBAR[j], 1.4); continue; } }
      if (R && RINCI[j] && jauh < 200) { const l = RINCI[j], q = l[b.id % l.length]; if (cr[q] < R[q].max) { k = R[q]; w = cr; j = q; } } const i = w[j]; if (i >= k.max) continue; k.tulis(i, b.x, b.y, b.z, b.ry); k.warna(i, b.j === 'ojol' ? 0x1f8f45 : b.warna); k.miring(i, 0); w[j]++; bayang(b.x, b.y, b.z, b.ry, b.len, LEBAR[b.j] || 1.8, 1.4); if (!/becak|andong/.test(b.j)) lampu(b.x, b.y, b.z, b.ry, b.len, LEBAR[b.j] ? 2.6 : 4.4); }
    const besar = n.d > 2400 ? Math.min(3, n.d / 2400) : 1; for (const b of bus) { if (!b.dalam || c.bus >= S.bus.max) continue; const hex = b.lay.hex ??= parseInt(b.lay.warna.slice(1), 16), q = dekatnya('bus', b.x, 0, b.z, 220); if (q) { q.tulis(q.n, b.x, 0, b.z, b.ry); q.warna(q.n++, hex); } else { S.bus.tulis(c.bus, b.x, 0, b.z, b.ry, besar); S.bus.warna(c.bus++, hex); } bayang(b.x, 0, b.z, b.ry, 8.3, 2.4, 2.8); lampu(b.x, 0, b.z, b.ry, 8.3, 5); }
    for (const r of ka) { if (!r.dalam) continue; r.kereta.forEach(([k, balik], i) => { const s = r.s - 10.3 - i * GERBONG; if (s < 0 || c[k] >= S[k].max) return; r.lay.jalur.at(s, o, 0, 6.8); if (!this.didalam(o.x, o.z)) return; const q = dekatnya(k, o.x, this.relY(o.x), o.z, 260); (q || S[k]).tulis(q ? q.n++ : c[k]++, o.x, this.relY(o.x) + 0.12, o.z, o.ry + (balik ? Math.PI : 0)); bayang(o.x, this.relY(o.x), o.z, o.ry, 19.6, 3, 3.6); if (!i) lampu(o.x, this.relY(o.x), o.z, o.ry, 20, 5); }); }
    for (const q of this.bangkai) { const k = S[q.j], i = c[q.j]; if (!k || i >= k.max) continue; k.tulis(i, q.x, q.y - 0.18, q.z, q.ry); k.warna(i, 0x1d1915); c[q.j]++; } // burnt-out vehicles stay where they were
    for (const k in S) { S[k].n = c[k]; S[k].kirim(true); } if (R) for (const k in R) { R[k].n = cr[k]; R[k].kirim(true); } this.nyalaLampu(detik, n); T.n = nt; T.kirim(true); H.n = ns; H.kirim(true); for (const k in this.motor) for (const q of this.motor[k]) q.kirim(true); for (const k in this.wahana) this.wahana[k].kirim(true); W.usai();
  }
  /** The lit lamp of every signal head near the view. */
  nyalaLampu(detik, n) { const K = this.kepala; let i = 0; if (n.d < 900) for (const q of this.tiang) { if (Math.hypot(q.x - n.x, q.z - n.z) > n.d * 1.6 + 60) continue; const w = this.L.lampu(q.a, detik).w, dy = w === 'merah' ? 0.33 : w === 'kuning' ? 0 : -0.33, ry = Math.atan2(-q.uz, q.ux); for (const [x, y, z] of q.kepala) { if (i >= K.max) break; K.tulis(i, x - q.ux * 0.15, y + dy, z - q.uz * 0.15, ry); K.warna(i++, LAMPU[w]); } } K.n = i; K.kirim(true); }
  /** Where the drawn walkers are now, for the inspector. */
  pejalan() { return [...this.letakOrang.values(), ...this.kaki.A]; }
  /** People beside the streets around the view: walkers, joggers and those who stand and talk. */
  orangKaki(detik, dt, n, near, hujan, tampak, bayang) {
    const K = this.kaki; if (n.d > 700) { if (K.A.length) K.kosongkan(); return; } const jam = detik / 3600, R = Math.min(300, Math.max(90, n.d * 0.95)), padat = this.peta.map === 'kota' ? 1 : 0.55, want = Math.round(Math.min(190, 40 + R * 0.6) * padat * Math.min(1.3, ramaiOrang(jam) * this.faktorOrang) * (hujan ? 0.35 : 1) * (1 - this.panik));
    const step = Math.min(dt, 1.2), m = Math.max(1, Math.ceil(step / 0.15)); if (dt > 0) for (let i = 0; i < m; i++) K.langkah(step / m, jam, [n.x, n.z, R], want, tampak, { kendaraan: [...this.L.A, ...near], hujan, panik: this.panik });
    for (const p of K.A) { const y = p.y || 0; if (this.rombongan.orang(p.rupa, p.x, y, p.z, p.ry, p.fase, p.laju ? p.gaya : 0, p.warna, p.sel, p.sk) && n.d < 260) bayang(p.x, y, p.z, p.ry, 0.1, 0.05, 0.6); }
  }
  /** Walkers on the pavements of Malioboro; how many follows the hour. */
  orangJalan(t, n, bayang) {
    if (!this.jalanKaki) return; const on = n.d < 900 && Math.abs(n.x - 5280) < 700 && n.z > 500 && n.z < 2300, jam = t / 3600, isi = Math.min(1, (jam < 5 ? 0.05 : jam < 8 ? 0.3 : jam < 16 ? 0.65 : jam < 22 ? 1 : 0.35) * this.faktorOrang * (1 - this.panik)), lari = this.panik > 0 ? 2.6 : 1, jalan = this.L.adaTutup || this.L.malamBebas, J = this.jalanKaki, P = this.letakOrang, banyak = on ? Math.round(414 * isi) : 0;
    if (P.size !== banyak) P.clear(); for (let q = 0; q < banyak; q++) {
      const r = ACAK(q), r2 = ACAK(q * 3.7 + 5), arah = r2 < 0.5 ? 1 : -1, v = (0.8 + r * 0.6) * lari, l = r * J.L + t * v, u = l % J.L, s = arah > 0 ? u : J.L - u, sisi = q % 2 ? 1 : -1, w = P.get(q) || P.set(q, { i: q, gaya: 1, y: 0 }).get(q); J.at(s, o, sisi * (jalan ? 0.6 + r2 * 7.6 : 5.4 + r2 * 3.4), 1); w.x = o.x; w.z = o.z; w.v = v; w.ux = o.ux * arah; w.uz = o.uz * arah; const g = lari > 1 ? 2 : 1, ry = o.ry + (arah > 0 ? 0 : Math.PI);
      if (this.rombongan.orang(Math.floor(ACAK(q + 0.5) * 8), o.x, 0.02, o.z, ry, l / sepasang(g, v) * 6.28318 % 6.28318, g, BAJU[q % BAJU.length], q * 37 % 255, 0.93 + r2 * 0.12) && n.d < 260) bayang(o.x, 0, o.z, ry, 0.1, 0.05, 0.6);
    }
  }
}
const CAT_OJOL = [0x2c2f33, 0x7e1f22, 0x274a7a, 0xc9ccd0];
