import { acak, balok, bidang, rgb, tabung } from './bentuk-kota.mjs';
import { JENIS } from './jala.mjs';

/** Street furniture for the light engine. Positions follow the mapped streets; which side a pole stands on is filled in. */
const PUTIH = rgb(0xe9e7df), BESI = rgb(0x6d7472), GELAP = rgb(0x23282a);
const segi = (J, x, z, ux, uz, titik, c = PUTIH) => bidang(J, [titik.map(([a, b]) => [x + ux * a - uz * b, z + uz * a + ux * b])], 0, c, JENIS.polos);

/** Stop line, pole, mast and lamp heads of every approach to a signal. */
export function lampuLalin(L, marka, kecil) {
  let n = 0;
  for (const S of L.simpang) for (const a of S.masuk) {
    const { e, d } = a, o = L.titik(e, d, a.s, 0, {}); if (o.y > 0.5) continue; const w = e.w / 2;
    segi(marka(o.x, o.z), o.x, o.z, o.ux, o.uz, [[0.4, -w + 0.3], [0.8, -w + 0.3], [0.8, e.o ? w - 0.3 : -0.12], [0.4, e.o ? w - 0.3 : -0.12]]);
    const t = L.tiang(a), J = kecil(t.x, t.z), p = (x, y, z, r, h, b) => balok(J, x, y, z, r, h, b, t.ux, t.uz, BESI); p(t.x, 0, t.z, 0.08, 5.6, 0.08); p(t.x - t.uz * t.lengan / 2, 5.5, t.z + t.ux * t.lengan / 2, 0.05, 0.09, t.lengan / 2);
    for (const [x, y, z] of t.kepala) { balok(J, x, y - 0.5, z, 0.13, 1.02, 0.17, t.ux, t.uz, GELAP); balok(J, x + t.ux * 0.02, y - 0.62, z + t.uz * 0.02, 0.03, 1.26, 0.27, t.ux, t.uz, rgb(0x15181a)); } n++;
  }
  return n;
}

/** Arrows on one-way streets, and the blue and red signs where such a street starts and ends. */
export function satuArah(roads, simpul, K, marka, kecil, bebas) {
  let panah = 0, rambu = 0; const anak = [[-1.5, -0.09], [0.3, -0.09], [0.3, -0.36], [1.5, 0], [0.3, 0.36], [0.3, 0.09], [-1.5, 0.09]];
  for (const r of roads) {
    const A = r.at, satu = r.o || A?.a; if (!satu || r.up || r.tn || r.kecil || /service|link/.test(r.c)) continue;
    const S = [0]; for (let i = 1; i < r.p.length; i++) S.push(S[i - 1] + Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1])); const L = S.at(-1); if (L < 14) continue;
    const at = s => { let i = 1; while (i < S.length - 1 && S[i] < s) i++; const l = S[i] - S[i - 1] || 1, f = (s - S[i - 1]) / l, a = r.p[i - 1], b = r.p[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    if (!A?.on && !A?.off) { const n = r.w >= 5.4 ? Math.max(1, Math.min(4, Math.round(r.w / 3.2))) : 1, jarak = r.main ? 85 : 60; for (let s = Math.min(L / 2, 17); s < L - 6; s += jarak) { const [x, z, ux, uz] = at(s); for (let j = 0; j < n; j++) { const g = (j + 0.5) * r.w / n - r.w / 2; segi(marka(x, z), x - uz * g, z + ux * g, ux, uz, anak); panah++; } } }
    // Signs only at real joints with another street
    const ujung = (i, s) => { const q = simpul.get(K(r.q[i], r.q[i + 1])); return [...q.r].some(o => o !== r && !o.kecil && !/service/.test(o.c) && (o.n !== r.n || !r.n)) ? at(s) : null; };
    const pasang = (q, sisi, masuk) => { if (!q) return; const [x, z, ux, uz] = q, g = sisi * (r.w / 2 + 0.55), X = x - uz * g, Z = z + ux * g; if (!bebas(X, Z)) return; const J = kecil(X, Z), m = masuk ? -1 : 1, plat = (y, h, b, c, d) => balok(J, X + ux * m * d, y, Z + uz * m * d, 0.012, h, b, ux, uz, c); balok(J, X, 0, Z, 0.03, 2.75, 0.03, ux, uz, BESI); if (masuk) { plat(2.15, 0.6, 0.3, rgb(0x1d4f9c), 0.04); plat(2.25, 0.3, 0.05, PUTIH, 0.06); plat(2.5, 0.1, 0.13, PUTIH, 0.06); } else { plat(2.15, 0.6, 0.22, rgb(0xb3201c), 0.04); plat(2.24, 0.42, 0.3, rgb(0xb3201c), 0.045); plat(2.4, 0.1, 0.21, PUTIH, 0.065); } rambu++; };
    pasang(ujung(0, Math.min(3.5, L * 0.2)), -1, true); if (!A?.m) pasang(ujung(r.q.length - 2, L - Math.min(3.5, L * 0.2)), -1, false);
  }
  return [panah, rambu];
}

/** Power poles along the smaller streets, with sagging lines between them. */
export function listrik(roads, hash, tiang, kabel, bebas) {
  let n = 0;
  for (const r of roads) {
    if (!/^(tertiary|unclassified|residential|living_street|secondary)$/.test(r.c) || r.up || r.tn || r.w < 3.2) continue;
    const h = hash(r.n || r.id), sisi = h & 1 ? 1 : -1, g = sisi * (r.w / 2 + 0.45); let sisa = 6 + (h % 17), akhir = null;
    for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.01) continue; const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; for (; sisa < l; sisa += 36) {
      const x = a[0] + ux * sisa - uz * g, z = a[1] + uz * sisa + ux * g; if (!bebas(x, z)) { akhir = null; continue; }
      const J = tiang(x, z), H = 8.2; tabung(J, x, -0.1, z, 0.12, H, rgb(0x8d8a82), 5); balok(J, x, H - 0.75, z, 0.05, 0.09, 0.75, ux, uz, rgb(0x6e6a60)); n++;
      if (akhir && Math.hypot(akhir[0] - x, akhir[1] - z) < 46) { const C = kabel(x, z), l2 = Math.hypot(x - akhir[0], z - akhir[1]); C.room(40); for (const o of [-0.6, 0, 0.6]) { let p = null; for (let k = 0; k <= 4; k++) { const t = k / 4, X = akhir[0] + (x - akhir[0]) * t - uz * o, Z = akhir[1] + (z - akhir[1]) * t + ux * o, y = H - 0.62 - (o ? 0 : 0.5) - 4 * t * (1 - t) * l2 * 0.018, c = rgb(0x1c1e20), v = [C.vert(X, y, Z, c, JENIS.polos), C.vert(X, y + 0.035, Z, c, JENIS.polos)]; if (p) C.quad(p[0], v[0], v[1], p[1]); p = v; } } } akhir = [x, z];
    } sisa -= l; }
  }
  return n;
}

const CAT = [0xe9e9e6, 0xe9e9e6, 0xd9d9d6, 0xc9ccd0, 0x9ea4aa, 0x3a3d42, 0x2c2f33, 0x7e1f22, 0x274a7a, 0x8a7d66, 0x3f5b52], CATM = [0x24272b, 0x24272b, 0x8d1f22, 0x25406e, 0xd4d5d3, 0x5b6167, 0x2f5a4a];
/** Parked motorcycles in rows beside the shopping streets, cars in mapped car parks and beside wide local streets. `taruh(jenis, x, z, ry, warna)`. */
export function parkir({ roads, areas, taruh, bebas, dalam, tanpa }) {
  let k = 1, n = 0; const warna = (P, i) => P[Math.floor(acak(i * 37 + 5) * P.length)], mobil = i => ['parkirMobil', 'parkirSuv', 'parkirHatch'][Math.floor(acak(i * 53) * 3)];
  for (const r of roads) {
    if (r.up || r.tn || r.kecil || tanpa.test(r.n) || !(r.main || r.w >= 5)) continue; let sisa = 9 + acak(k * 3) * 20;
    for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.01) continue; const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; for (; sisa < l; sisa += 17 + acak(k * 5) * 22) for (const s of [-1, 1]) {
      k++; const q = acak(k * 11); if (q < (r.main ? 0.35 : 0.72)) continue; const T = (d, g) => [a[0] + ux * (sisa + d) - uz * s * (r.w / 2 + g), a[1] + uz * (sisa + d) + ux * s * (r.w / 2 + g)], ry = Math.atan2(-uz, ux);
      if (r.main || q > 0.9) { const m = 3 + Math.floor(acak(k * 17) * 6); for (let j = 0; j < m; j++) { const [x, z] = T(j * 0.78, 1.75); if (!bebas(x, z, 0.95)) break; taruh('parkirMotor', x, z, ry + (s > 0 ? -1 : 1) * 1.5708 + (acak(k * 19 + j) - 0.5) * 0.22 + 0.25, warna(CATM, k * 7 + j)); n++; } }
      else { const [x, z] = T(0, 1.35), [x2, z2] = T(2, 1.35), [x3, z3] = T(-2, 1.35); if (bebas(x, z, 0.9) && bebas(x2, z2, 0.9) && bebas(x3, z3, 0.9)) { taruh(mobil(k), x, z, ry + (s > 0 ? Math.PI : 0), warna(CAT, k)); n++; } }
    } sisa -= l; }
  }
  for (const { t, p } of areas) { // mapped car parks: rows across the long side
    if (t !== 'pa') continue; const o = kotakArea(p[0]); if (!o) continue; for (let v = -o.W + 2.8, baris = 0; v < o.W - 2.4; v += baris % 2 ? 5.2 : 8.2, baris++) for (let u = -o.L + 1.6; u < o.L - 1.4; u += 2.6) { k++; if (acak(k * 13) < 0.42) continue; const x = o.x + o.ux * u - o.uz * v, z = o.z + o.uz * u + o.ux * v; if (!p.every((r, i) => dalam(x, z, r) === (i === 0)) || !bebas(x, z, 0.4)) continue; taruh(mobil(k), x, z, Math.atan2(-o.uz, o.ux) + (acak(k * 7) < 0.5 ? 1.5708 : -1.5708), warna(CAT, k)); n++; }
  }
  return n;
}
const kotakArea = r => { let b = null; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1) continue; const ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, z] of r) { const a = x * ux + z * uz, c = -x * uz + z * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, c); b1 = Math.max(b1, c); } const s = (a1 - a0) * (b1 - b0); if (!b || s < b.s) b = { s, x: (a0 + a1) / 2 * ux - (b0 + b1) / 2 * uz, z: (a0 + a1) / 2 * uz + (b0 + b1) / 2 * ux, ux, uz, L: (a1 - a0) / 2, W: (b1 - b0) / 2 }; } return b; };
