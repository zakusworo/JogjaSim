/**
 * People on foot beside the streets near the view: they walk, jog, stand and cross at the corners. Simulated.
 * No drawing here, so Node can test it.
 */
const PETAK = 4, BOBOT = [0, 0.2, 1, 1.2, 1.2, 0.9, 0.7, 0.9], O = {}, O2 = {};
export const BAJU = [0xc8453a, 0xe9e4d8, 0x2f7f78, 0x3d6fb0, 0xd99fae, 0x5b6f5a, 0x37404f, 0xe6b53c, 0xf2f0ea, 0x7d3b52, 0x8fa9bf, 0x23262b, 0xa9683a, 0x6c8f4a];
/** Share of the busiest hour, by hour, for people on foot. */
const RAMAI = [0.05, 0.03, 0.02, 0.03, 0.14, 0.55, 0.8, 0.75, 0.6, 0.55, 0.55, 0.6, 0.62, 0.5, 0.5, 0.65, 0.9, 1, 1, 0.95, 0.8, 0.5, 0.25, 0.1];
const antara = (jam, L) => { const a = Math.floor(jam) % 24, f = jam - Math.floor(jam); return L[a] * (1 - f) + L[(a + 1) % 24] * f; };
export const ramaiOrang = jam => antara(jam, RAMAI);
/** Share of joggers: most at dawn and before sunset. */
export const bagianLari = jam => (jam > 4.7 && jam < 7.7 ? 0.38 : jam > 15.8 && jam < 18.2 ? 0.2 : 0.03);
const cacah = e => Math.ceil(e.L / PETAK) + 1;

/** One bit for every 4 m of both sides of every street: 1 where nothing stands on the pavement. Written while baking. */
export function trotoar(L, bebas) {
  let n = 0; for (const e of L.E) n += cacah(e) * 2; const o = new Uint8Array(Math.ceil(n / 8)), q = {}; let k = 0;
  for (const e of L.E) for (const h of [-1, 1]) for (let i = 0; i < cacah(e); i++, k++) { const s = Math.min(e.L, i * PETAK); if (!e.H && [0.5, 1.4].every(m => { L.titik(e, 0, s, h * (e.w / 2 + m), q); return bebas(q.x, q.z); })) o[k >> 3] |= 1 << (k & 7); }
  return o;
}

export class Pejalan {
  constructor(lalin, bits, { seed = 11, tanpa = null, kepadatan = 1 } = {}) {
    let s = seed; this.rnd = () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    this.L = lalin; this.bits = bits; this.at = new Uint32Array(lalin.E.length); let n = 0; for (const e of lalin.E) { this.at[e.id] = n; n += cacah(e) * 2; } this.tanpa = tanpa; this.kepadatan = kepadatan; this.A = []; this.id = 0; this.sebaran = new Map();
  }
  bebas(e, d, s, h) { if (!this.bits) return true; const u = Math.round((d ? e.L - s : s) / PETAK), k = this.at[e.id] + ((d ? -h : h) > 0 ? cacah(e) : 0) + Math.max(0, Math.min(cacah(e) - 1, u)); return !!(this.bits[k >> 3] >> (k & 7) & 1); }
  /** Metres from the middle of the street: on the pavement of a larger street, at the side of a lane, and round what stands in the way. */
  sisi(e, d, s, h, j) { return h * (e.k > 5 || e.w < 4.6 ? Math.max(0.2, e.w / 2 - 0.45 - j * 0.45) : this.bebas(e, d, s, h) ? e.w / 2 + 0.55 + j * 0.95 : e.w / 2 - 0.45); }
  /** Streets that leave a joint on foot; one-way signs do not count. */
  cabang(n) { let o = this.sebaran.get(n); if (!o) { o = []; for (const [e, d] of [...this.L.keluar[n], ...this.L.masukKe(n).map(([e, d]) => [e, 1 - d])]) if (!e.H && !o.some(q => q[0] === e && q[1] === d)) o.push([e, d]); this.sebaran.set(n, o); } return o; }
  /** The corner lies before the joint: half the width of the widest street that meets there. */
  sudut(e, d, ujung) { const n = (d ? !ujung : ujung) ? e.b : e.a; let w = 0; for (const [f] of this.cabang(n)) if (f !== e) w = Math.max(w, f.w); return Math.min(e.L * 0.45, w ? w / 2 + 0.9 : 0); }
  boleh(e) { return !e.H && !e.putus && e.L > 6 && !(this.tanpa && this.tanpa.test(this.L.nama[e.n] || '')); }
  lahir(cx, cz, R, jam, tampak, hujan) {
    const a = this.rnd() * 6.283, r = Math.sqrt(this.rnd()) * R, l = this.L.sel.get(`${Math.floor((cx + Math.cos(a) * r) / 250)},${Math.floor((cz + Math.sin(a) * r) / 250)}`); if (!l) return; const e = l[Math.floor(this.rnd() * l.length)]; if (!this.boleh(e) || this.rnd() * 1.2 > BOBOT[e.k] * Math.min(1, e.L / 60)) return;
    const d = this.rnd() < 0.5 ? 0 : 1, s = this.rnd() * e.L, h = this.rnd() < 0.5 ? -1 : 1, j = this.rnd(), o = this.L.titik(e, d, s, this.sisi(e, d, s, h, j), {}); if (Math.hypot(o.x - cx, o.z - cz) > R || tampak?.(o.x, o.z)) return;
    const q = this.rnd(), lari = !hujan && q < bagianLari(jam), diam = !lari && q > 0.93, v = lari ? 2.3 + this.rnd() * 1.1 : diam ? 0 : 0.95 + this.rnd() * 0.5, umur = 60 + this.rnd() * 200, buat = (rupa, j, s, ry) => { const p = { i: `k${++this.id}`, e, d, s, h, j, v, gaya: lari ? 2 : diam ? 0 : 1, fase: this.rnd() * 6.28, rupa, warna: BAJU[Math.floor(this.rnd() * BAJU.length)], sel: Math.floor(this.rnd() * 255), sk: 0.92 + this.rnd() * 0.14, umur, x: o.x, y: 0, z: o.z, ux: o.ux, uz: o.uz, ry: ry ?? Math.atan2(-o.uz, o.ux), laju: 0, seberang: false, tunggu: 0 }; const t = this.L.titik(e, d, s, this.sisi(e, d, s, h, j), O); p.x = t.x; p.z = t.z; this.A.push(p); return p; };
    const rupa = lari ? [0, 5, 3, 5][Math.floor(this.rnd() * 4)] : Math.floor(this.rnd() * 6 + (this.rnd() < 0.12 ? 2 : 0)), satu = buat(rupa, j, s, diam ? this.rnd() * 6.28 : undefined); if (!lari && this.rnd() < 0.34) { const dua = buat(Math.floor(this.rnd() * 6), (j + 0.62) % 1.2, s + (diam ? 0.7 : 0.15)); if (diam) { dua.ry = Math.atan2(-(satu.z - dua.z), satu.x - dua.x); satu.ry = dua.ry + Math.PI; } }
  }
  /** Moves everybody by dt seconds. pusat: circle [x, z, radius]; kendaraan: vehicles nearby as { x, z, ux, uz, v, len }. */
  langkah(dt, jam, pusat, want, tampak, { kendaraan = [], hujan = false, panik = 0 } = {}) {
    for (let i = 0; i < 20 && this.A.length < want; i++) this.lahir(...pusat, jam, this.A.length > want * 0.5 ? tampak : null, hujan);
    const G = new Map(), key = (x, z) => Math.floor(x / 14) * 65536 + Math.floor(z / 14); for (const b of kendaraan) if (b.v > 0.6) { const k = key(b.x, b.z); (G.get(k) || G.set(k, []).get(k)).push(b); }
    const mati = new Set(); for (const p of this.A) {
      p.umur -= dt; const far = Math.hypot(p.x - pusat[0], p.z - pusat[1]) / pusat[2]; if (far > 1.3 || p.umur < 0 && !tampak?.(p.x, p.z) || p.e.putus || this.A.length - mati.size > want + 25 && far > 0.7) { mati.add(p); continue; } if (!p.v) continue;
      let { e, d } = p; const v = p.v * (hujan && p.gaya === 1 ? 1.35 : 1) * (panik > 0 ? Math.max(1, 3 / p.v) : 1), T = this.L.titik(e, d, p.s, this.sisi(e, d, p.s, p.h, p.j), O), dx0 = T.x - p.x, dz0 = T.z - p.z, jauh = Math.hypot(dx0, dz0); p.seberang = p.nyeberang > 0 && jauh > 1.6;
      if (jauh < 1.1) { p.s += v * dt; p.nyeberang = 0; const habis = e.L - this.sudut(e, d, 1); if (p.s >= habis) { const n = d ? e.a : e.b, c = this.cabang(n).filter(([f, g]) => (f !== e || g === d) && this.boleh(f)); if (!c.length) { p.d = d = 1 - d; p.s = this.sudut(e, d, 0); p.h = -p.h; } else { const a = this.L.titik(e, d, e.L, 0, O2), ux = a.ux, uz = a.uz; let sum = 0; const w = c.map(([f, g]) => { const q = this.L.titik(f, g, 0, 0, O2), cos = ux * q.ux + uz * q.uz, sin = ux * q.uz - uz * q.ux, m = BOBOT[f.k] * (cos > 0.7 ? 2.2 : sin * p.h > 0.5 ? 1.6 : 0.5) + 0.05; sum += m; return m; }); let r = this.rnd() * sum, i = 0; while (i < c.length - 1 && (r -= w[i]) > 0) i++; [p.e, p.d] = [e, d] = c[i]; p.s = this.sudut(e, d, 0); p.nyeberang = 1; } } this.L.titik(e, d, p.s, this.sisi(e, d, p.s, p.h, p.j), T); }
      let ax = T.x - p.x, az = T.z - p.z; const l = Math.hypot(ax, az); if (l < 0.01) continue; ax /= l; az /= l; let maju = Math.min(v * dt, l + v * dt * 0.1); p.laju = v;
      if (p.nyeberang && l > 1.6 && p.tunggu < 9) for (let i = -1; i <= 1 && maju; i++) for (let k = -1; k <= 1 && maju; k++) for (const b of G.get(key(p.x + i * 14, p.z + k * 14)) || []) { const bx = p.x + ax * 1.6 - b.x, bz = p.z + az * 1.6 - b.z, f = bx * b.ux + bz * b.uz, g = Math.abs(bx * b.uz - bz * b.ux); if (f > -1 && f < b.len / 2 + 2 + b.v * 1.6 && g < 2) { maju = 0; break; } }
      if (!maju) { p.tunggu += dt; p.laju = 0; continue; } p.tunggu = Math.max(0, p.tunggu - dt * 0.4); p.x += ax * maju; p.z += az * maju; const k = 1 - Math.exp(-dt * 7); p.ux += (ax - p.ux) * k; p.uz += (az - p.uz) * k; p.ry = Math.atan2(-p.uz, p.ux); p.fase = (p.fase + maju / sepasang(p.gaya, v) * 6.28318) % 6.28318;
    }
    if (mati.size) this.A = this.A.filter(p => !mati.has(p));
  }
  /** Those in the middle of a street, in the form that the traffic brakes for. */
  diJalan() { return this.A.filter(p => p.seberang && p.laju).map(p => ({ x: p.x, z: p.z, y: 0, ux: p.ux, uz: p.uz, len: 0.6, v: p.laju })); }
  kosongkan() { this.A = []; }
}
/** Metres covered by two steps at speed v. */
export const sepasang = (gaya, v) => (gaya === 2 ? 0.5 + 0.55 * v : 0.72 + 0.5 * v);
