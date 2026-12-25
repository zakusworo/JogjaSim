import { Rombongan } from './mesin.js';
import { orang, pesepeda, RUPA } from './sosok.js';

/** Riders: [look, onthel]. */
const GOWES = [[0, false], [1, true], [5, false], [7, true]], DEKAT = 34, JAUH = 330;
/** Everybody on foot or on a bicycle, drawn in two levels of detail. Each frame: mulai(), orang() or gowes() for each, usai(). */
export class Kerumunan {
  constructor(mesin) { const dua = (f, a, b) => [new Rombongan(mesin, f(true).geo(), a), new Rombongan(mesin, f(false).geo(), b)]; this.O = RUPA.map(r => dua(h => orang(r, h), 24, 110)); this.G = GOWES.map(([r, onthel]) => dua(h => pesepeda(RUPA[r], onthel, h), 16, 50)); this.semua = [...this.O, ...this.G].flat(); }
  mulai(kam, tampak) { this.p = kam.c.position; this.k = kam.k || 1; this.tampak = tampak; for (const r of this.semua) r.n = 0; }
  taruh(dua, x, y, z, ry, fase, gaya, warna, sel, sk) {
    const d = Math.hypot(x - this.p.x, y - this.p.y, z - this.p.z) / this.k; if (d > JAUH || d > 40 && !this.tampak(x, z)) return false; let r = dua[d < DEKAT ? 0 : 1]; if (r.n >= r.max) r = dua[1]; if (r.n >= r.max) return false; const i = r.n++; r.tulis(i, x, y, z, ry, sk); r.langkah(i, fase, gaya, warna, sel); return true;
  }
  orang(rupa, x, y, z, ry, fase, gaya, warna, sel, sk = 1) { return this.taruh(this.O[rupa % this.O.length], x, y, z, ry, fase, gaya, warna, sel, sk); }
  gowes(id, x, y, z, ry, fase, warna) { return this.taruh(this.G[id % this.G.length], x, y, z, ry, fase, 3, warna, id * 67 % 255, 1); }
  usai() { for (const r of this.semua) r.kirim(); }
}
