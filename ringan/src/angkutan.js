/**
 * Timetable of buses and trains: pure functions of the clock, without drawing, so Node can test them.
 * Lines, stops, service hours and most bus intervals are OpenStreetMap data. Positions are computed, not received:
 * there is no GPS feed. Train times are invented and shown as such.
 */
const jamMenit = s => { const m = /(\d\d):(\d\d)-(\d\d):(\d\d)/.exec(s || ''); return m ? [+m[1] * 60 + +m[2], +m[3] * 60 + +m[4]] : [330, 1230]; };
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };

/** Line with arc length: at(s, out, offset) gives the point, the heading and a shift to the right of travel. */
export class Lintasan {
  constructor(flat) { const n = this.n = flat.length / 2; this.p = Float64Array.from(flat); this.S = new Float64Array(n); for (let i = 1; i < n; i++) this.S[i] = this.S[i - 1] + Math.hypot(flat[i * 2] - flat[i * 2 - 2], flat[i * 2 + 1] - flat[i * 2 - 1]); this.L = this.S[n - 1]; }
  ruas(s) { let a = 0, b = this.n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (this.S[m] <= s) a = m; else b = m; } return a; }
  titik(s, o) { s = Math.max(0, Math.min(this.L, s)); const i = this.ruas(s), p = this.p, l = this.S[i + 1] - this.S[i] || 1, f = (s - this.S[i]) / l; o[0] = p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * f; o[1] = p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * f; return o; }
  /** Pose of a vehicle whose ends are `half` metres ahead and behind; it cuts corners as a long vehicle does. */
  at(s, o, geser = 0, half = 3) { this.titik(s - half, A); this.titik(s + half, B); const dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz) || 1; o.x = (A[0] + B[0]) / 2 - dz / l * geser; o.z = (A[1] + B[1]) / 2 + dx / l * geser; o.ry = Math.atan2(-dz, dx); o.ux = dx / l; o.uz = dz / l; return o; }
}
const A = [0, 0], B = [0, 0];

const JENIS_KA = r => /Lin Yogyakarta/.test(r.nama) ? 'krl' : /Bandara/.test(r.nama) ? 'bandara' : /Prameks/.test(r.nama) ? 'prameks' : 'jarakjauh';
/** Trains a day for each service. Invented numbers, close to how often such trains pass. */
const KALI = { krl: [300, 1330, 58], bandara: [260, 1290, 62], prameks: [330, 1140, 190] };

/** Turns the baked routes into services with a time for every stop. */
export function susunLayanan(rute) {
  const out = [];
  for (const r of rute) {
    const jalur = new Lintasan(r.p), bus = r.jenis === 'bus', jenis = bus ? 'bus' : JENIS_KA(r), v = bus ? 7.6 : jenis === 'krl' ? 17 : 21, stops = r.h.map(([n, s]) => ({ n, s, t: 0 })), T = [], henti = bus ? 18 : jenis === 'krl' ? 45 : 150; let t = 0, s = 0;
    for (const h of stops) { t += (h.s - s) / v + (bus ? 5 : 26); h.t = t; T.push([t, h.s]); t += henti; T.push([t, h.s]); s = h.s; } t += (jalur.L - s) / v; T.push([t, jalur.L]); if (T[0][0] > 0) T.unshift([0, 0]);
    const lay = { r, jalur, jenis, bus, stops, T, durasi: t, henti, warna: r.warna || (bus ? '#2f8f6b' : '#d9702b'), pergi: [] };
    if (bus) { const [a, b] = jamMenit(r.jam), j = r.jeda || (/Gadjah Mada/.test(r.nama) ? 12 : 20); lay.jeda = j; lay.jam = [a, b]; const f = hash(r.nama) * j; for (let m = a + f; m <= b; m += j) lay.pergi.push(m * 60); }
    else if (KALI[jenis]) { const [a, b, j] = KALI[jenis]; lay.jam = [a, b]; for (let m = a + hash(r.nama) * j; m <= b; m += j * (0.9 + 0.2 * hash(r.nama + m))) lay.pergi.push(m * 60); }
    else { lay.jam = [0, 1440]; lay.pergi.push(Math.floor(hash(r.nama) * 1440) * 60); }
    out.push(lay);
  }
  // Trains on the same track keep apart: move a departure until its time at Yogyakarta is free
  const pakai = []; for (const l of out) if (!l.bus) { const arah = Math.sign(l.jalur.p.at(-2) - l.jalur.p[0]) || 1, ref = (l.stops.find(h => /Yogyakarta|Lempuyangan/.test(h.n)) || { t: l.durasi / 2 }).t; l.arah = arah; l.pergi = l.pergi.map(p => { for (let k = 0; k < 60 && pakai.some(q => q[0] === arah && Math.abs(q[1] - p - ref) < 300); k++) p += 60; pakai.push([arah, p + ref]); return p; }); }
  return out;
}
/** Distance along the line t seconds after departure, with gentle starts and stops. */
export function posisi(lay, t) {
  const T = lay.T; if (t <= 0) return 0; if (t >= lay.durasi) return lay.jalur.L; let a = 0, b = T.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (T[m][0] <= t) a = m; else b = m; }
  const [t0, s0] = T[a], [t1, s1] = T[b]; if (s1 === s0 || t1 === t0) return s0; const d = t1 - t0, u = t - t0, r = Math.min(lay.bus ? 7 : 24, d / 2.2), vm = (s1 - s0) / (d - r), x = u < r ? vm * u * u / (2 * r) : u > d - r ? (s1 - s0) - vm * (d - u) * (d - u) / (2 * r) : vm * (u - r / 2); return s0 + x;
}
/** Runs on the road at `detik` seconds after midnight: [{ lay, k, t, id }]. */
export function berjalan(layanan, detik) { const o = []; for (const lay of layanan) lay.pergi.forEach((p, k) => { for (const d of [0, 86400]) { const t = detik - p + d; if (t >= 0 && t < lay.durasi) o.push({ lay, k, t, id: `${lay.r.nama}#${k}` }); } }); return o; }
/** Next stop of a run and the seconds left to it. */
export function berikutnya(lay, t) { for (const h of lay.stops) if (h.t + lay.henti > t) return { h, sisa: Math.max(0, h.t - t), di: t >= h.t }; return null; }
/** Coming departures at a stop name or near a point: [{ lay, h, sisa }], soonest first. */
export function kedatangan(layanan, cocok, detik, max = 8) { const o = []; for (const lay of layanan) lay.stops.forEach((h, i) => { if (!cocok(h, lay, i)) return; let n = 0; for (const d of [-86400, 0, 86400]) for (const p of lay.pergi) { const s = p + d + h.t - detik; if (s > -lay.henti && s < 7200 && n < 3) { o.push({ lay, h, sisa: Math.max(0, s) }); n++; } } }); return o.sort((a, b) => a.sisa - b.sisa).slice(0, max); }
export const jamTeks = d => { d = ((d % 86400) + 86400) % 86400; return `${String(Math.floor(d / 3600)).padStart(2, '0')}.${String(Math.floor(d / 60) % 60).padStart(2, '0')}`; };
