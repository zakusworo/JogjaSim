import { Lintasan } from './angkutan.js';

/**
 * Flights at Yogyakarta International Airport as a pure function of the clock: landing, taxiing, parking, push-back and
 * take-off. The flights are simulated; how many land in a day is not published where we looked. Without drawing.
 */
export const SELANG = 540, SINGGAH = 6; // seconds between two landings, and how many of these an aircraft stays
const HARI = 86400, N = HARI / SELANG, TAKSI = 9, DORONG = 1.5, TURUN = 71, PELAN = 12, AKHIR = 45;
const acak = n => { let x = Math.imul(n ^ 0x5bd1e995, 0x2c1b3c6d); x ^= x >>> 12; x = Math.imul(x, 0x297a2d39); x ^= x >>> 15; return (x >>> 0) / 4294967296; };
/** Seconds to cover l metres at speed v with a soft stop at the end, and the place after t seconds. */
const lama = (l, v) => (l + AKHIR) / v, di = (t, l, v) => { const a = (l - AKHIR) / v; if (t <= a) return Math.max(0, t) * v; const e = Math.min(t - a, 2 * AKHIR / v); return l - AKHIR + v * e - v * v * e * e / (4 * AKHIR); };
const kelajuan = (t, l, v) => { const e = t - (l - AKHIR) / v; return t <= 0 ? 0 : e <= 0 ? v : Math.max(0, v - v * v * e / (2 * AKHIR)); };
const halus = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Lapangan {
  constructor(b) {
    const [ax, az, bx, bz] = b.landasan; this.L = Math.hypot(bx - ax, bz - az); this.u = [(bx - ax) / this.L, (bz - az) / this.L]; this.A = [ax, az]; this.B = [bx, bz]; this.nama = b.nama;
    this.stand = b.stand.map(s => ({ p: s.p, ry: s.ry, ...Object.fromEntries(['a', 'b'].map(k => { const q = s[k], m = new Lintasan(q.masuk), d = new Lintasan(q.dorong), r = new Lintasan(q.keluar); return [k, { turun: q.turun, naik: q.naik, masuk: m, dorong: d, keluar: r, tRem: 2 * (q.turun - 400) / (TURUN + PELAN), tMasuk: lama(m.L, TAKSI), tDorong: lama(d.L, DORONG), tKeluar: lama(r.L, TAKSI) }]; })) }));
  }
  /** Runway direction in use: 'a' lands to the east (11), 'b' to the west (29). It follows a simulated wind and holds for hours. */
  arah(t) { return acak(Math.floor((t % HARI + HARI) % HARI / 14400) + 77) < 0.55 ? 'a' : 'b'; }
  penerbangan(k) { const i = (k % N + N) % N, jam = i * SELANG / 3600, malam = jam < 5.4 || jam > 21.5; return { k, i, malam, ada: acak(i * 7 + 3) < 0.86, corak: Math.floor(acak(i * 13 + 1) * 5), stand: i % this.stand.length, datang: k * SELANG }; }
  /** Point on the runway: s metres after the threshold in use, h metres up. */
  landasan(r, s, o) { const [x, z] = r === 'a' ? this.A : this.B, g = r === 'a' ? 1 : -1; o.x = x + this.u[0] * s * g; o.z = z + this.u[1] * s * g; o.ry = Math.atan2(-this.u[1] * g, this.u[0] * g); return o; }
  /** Where one flight is at time t, or null. */
  satu(f, t) {
    if (!this.stand.length || !f.ada) return null; const S = this.stand[f.stand], o = { id: f.i, corak: f.corak, stand: f.stand + 1, y: 0, naik: 0, miring: 0, roda: true, laju: 0 }, T0 = f.datang, T1 = (f.k + SINGGAH) * SELANG + 250, diam = () => { o.x = S.p[0]; o.z = S.p[1]; o.ry = S.ry; o.fase = 'parkir'; return o; }, malam = f.malam || this.penerbangan(f.k + SINGGAH).malam;
    if (malam) return t > T0 + 420 && t < T1 - 420 ? diam() : null; // no movements at night: those on the apron stay parked
    const a = this.arah(T0), M = S[a], dt = t - T0; if (dt < -130) return null;
    if (dt < 0) { const d = -dt * 72; this.landasan(a, 400 - d, o); o.y = d * 0.0524 * halus(0, 260, d) + 0.02 * d * (1 - halus(0, 260, d)); o.naik = 0.045 + 0.05 * (1 - halus(80, 420, d)); o.laju = 72; o.fase = 'mendekat'; return o; }
    if (dt < M.tRem) { const v = TURUN + (PELAN - TURUN) * dt / M.tRem; this.landasan(a, 400 + (TURUN + v) / 2 * dt, o); o.naik = 0.095 * (1 - halus(0, 5, dt)); o.laju = v; o.fase = 'mendarat'; return o; }
    const m = dt - M.tRem; if (m < M.tMasuk) { M.masuk.at(di(m, M.masuk.L, TAKSI), o, 0, 7); o.laju = kelajuan(m, M.masuk.L, TAKSI); o.fase = 'taksi'; if (m > M.tMasuk - 3) o.ry = S.ry; return o; }
    const b = this.arah(T1), K = S[b], mulai = T1 - 45 - K.tKeluar - 40 - K.tDorong; if (t < mulai) return diam();
    const p = t - mulai; if (p < K.tDorong) { K.dorong.at(di(p, K.dorong.L, DORONG), o, 0, 6); o.ry += Math.PI; o.laju = kelajuan(p, K.dorong.L, DORONG); o.fase = 'dorong'; return o; }
    const q = p - K.tDorong - 40; if (q < K.tKeluar) { K.keluar.at(di(Math.max(0, q), K.keluar.L, TAKSI), o, 0, 7); o.laju = kelajuan(q, K.keluar.L, TAKSI); o.fase = q > 0 ? 'taksi' : 'dorong'; return o; }
    const r = t - T1; if (r > 150) return null; if (r < 0) { this.landasan(b, K.naik, o); o.fase = 'siap'; return o; } const e = Math.max(0, r - 39), v = r < 39 ? 2 * r : 78 + e * 0.25; this.landasan(b, K.naik + (r < 39 ? r * r : 1521 + (78 + v) / 2 * e), o); o.y = 11.5 * (e - 4 * (1 - Math.exp(-e / 4))); o.naik = 0.2 * halus(35, 42, r); o.roda = o.y < 70; o.laju = v; o.fase = e > 0 ? 'naik' : 'lepas'; return o;
  }
  /** Every aircraft of the airport at second t of the day. */
  semua(t) { const o = [], k = Math.floor(t / SELANG); for (let i = k - SINGGAH - 1; i <= k + 1; i++) { const p = this.satu(this.penerbangan(i), t); if (p) o.push(p); } return o; }
  /** Next landings and take-offs for the board: [seconds of the day, 'datang' | 'berangkat', stand, flight]. */
  papan(t, n = 8) { const o = [], k = Math.floor(t / SELANG); for (let i = k - SINGGAH - 1; i < k + 14; i++) { const f = this.penerbangan(i); if (!f.ada || f.malam || this.penerbangan(i + SINGGAH).malam) continue; const T1 = (i + SINGGAH) * SELANG + 250; if (f.datang > t - 60) o.push([f.datang, 'datang', f.stand + 1, f.i]); if (T1 > t - 60) o.push([T1, 'berangkat', f.stand + 1, f.i]); } return o.sort((a, b) => a[0] - b[0]).slice(0, n); }
}
