import * as THREE from 'three';
import { acak } from './bentuk-kota.mjs';

/** Trees with leafy crowns for the light engine: irregular lobes with smooth normals; the shader breaks their outline into leaves. */
class Tajuk {
  constructor() { this.p = []; this.c = []; this.n = []; this.k = []; this.u = []; this.i = 0; }
  v(p, n, c, k, u = 0) { this.u.push(u); this.p.push(...p); const l = Math.hypot(...n) || 1; this.n.push(n[0] / l, n[1] / l, n[2] / l); this.c.push(...c); this.k.push(k); }
  /** One clump of leaves: an uneven ball, dark below and light on top. `helai` below 1 gives fewer, larger sprays, for trees that stand in whole forests. */
  lobus(x, y, z, rx, ry, rz, warna, bibit, detail = 1, kasar = 0.2, helai = 1) {
    const g = new THREE.IcosahedronGeometry(1, detail).attributes.position.array, W = [warna >> 16 & 255, warna >> 8 & 255, warna & 255];
    for (let i = 0; i < g.length; i += 3) { const a = g[i], b = g[i + 1], d = g[i + 2], h = acak(Math.round(a * 50) * 7919 + Math.round(b * 50) * 104729 + Math.round(d * 50) * 1299709 + bibit), r = 1 - kasar * 0.6 + h * kasar * 1.2, gelap = 0.52 + 0.5 * Math.min(1, Math.max(0, b * 0.5 + 0.55)) + (h - 0.5) * 0.16; this.v([x + a * rx * r, y + b * ry * r, z + d * rz * r], [a / rx, b / ry + 0.12, d / rz], W.map(q => Math.min(255, q * gelap)), 14); }
    // Sprays of leaves stand out from the clump and give it a leafy edge; the shader cuts the leaves from each card
    const m = Math.round((12 + 17 * Math.min(2.6, rx * ry)) * helai); for (let i = 0; i < m; i++) { const q = bibit * 131 + i * 17, b = 1 - 2 * (i + 0.5) / m, t = i * 2.39996 + acak(q), c = Math.sqrt(1 - b * b), N = [c * Math.cos(t), b, c * Math.sin(t)], O = [x + N[0] * rx * 0.96, y + N[1] * ry * 0.96, z + N[2] * rz * 0.96], w = (0.5 + acak(q + 3) * 0.32) * Math.min(1.15, 0.45 + rx * 0.3) / Math.sqrt(helai), a = acak(q + 5) * 6.283, A = [Math.cos(a), acak(q + 7) - 0.5, Math.sin(a)], k = N[0] * A[0] + N[1] * A[1] + N[2] * A[2], U = A.map((v, e) => v - N[e] * k * 0.55), lu = Math.hypot(...U), e1 = U.map(v => v / lu), e2 = [N[1] * e1[2] - N[2] * e1[1] + (acak(q + 9) - 0.5), N[2] * e1[0] - N[0] * e1[2] + 0.35, N[0] * e1[1] - N[1] * e1[0] + (acak(q + 11) - 0.5)], P = (s1, s2) => O.map((v, e) => v + e1[e] * w * s1 + e2[e] * w * s2), g = 0.66 + 0.5 * Math.max(0, b * 0.5 + 0.5) + (acak(q + 13) - 0.5) * 0.24, C = W.map((v, e) => Math.min(255, v * g * (e === 2 ? 0.86 : 1.06))); for (const [s1, s2, u] of [[-1, -1, 1], [1, -1, 2], [1, 1, 3], [-1, -1, 1], [1, 1, 3], [-1, 1, 4]]) this.v(P(s1, s2), N, C, 22, u); }
    return this;
  }
  /** Tapered stem between two points. */
  batang(a, b, r0, r1, warna, n = 6) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), u = Math.abs(d[1]) > l * 0.9 ? [1, 0, 0] : [0, 1, 0], s = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], m = Math.hypot(...s), e = s.map(q => q / m), f = [(d[1] * e[2] - d[2] * e[1]) / l, (d[2] * e[0] - d[0] * e[2]) / l, (d[0] * e[1] - d[1] * e[0]) / l], W = [warna >> 16 & 255, warna >> 8 & 255, warna & 255];
    const P = (i, t) => { const w = i / n * 6.28318, N = [0, 1, 2].map(k => e[k] * Math.cos(w) + f[k] * Math.sin(w)), r = t ? r1 : r0, o = t ? b : a; return [[o[0] + N[0] * r, o[1] + N[1] * r, o[2] + N[2] * r], N]; };
    for (let i = 0; i < n; i++) for (const [j, t] of [[i, 0], [i + 1, 1], [i + 1, 0], [i, 0], [i, 1], [i + 1, 1]]) { const [p, N] = P(j, t); this.v(p, N, W, 0); } return this;
  }
  /** Long drooping leaf, as on a banana plant. */
  daun(a, sudut, panjang, lebar, warna, naik) {
    const W = [warna >> 16 & 255, warna >> 8 & 255, warna & 255], u = [Math.cos(sudut), Math.sin(sudut)], N = 4, P = i => { const t = i / N, x = panjang * t * (1 - t * 0.15), y = naik * t * 2.2 - naik * t * t * 2.9, w = lebar * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)) * 0.5; return { m: [a[0] + u[0] * x, a[1] + y, a[2] + u[1] * x], w }; };
    for (let i = 0; i < N; i++) { const p = P(i), q = P(i + 1), k = 0.85 + i * 0.07, c = W.map(v => v * k); for (const s of [-1, 1]) { const e = (r, t) => [r.m[0] - u[1] * r.w * t, r.m[1] - Math.abs(t) * r.w * 0.35, r.m[2] + u[0] * r.w * t]; for (const [r, t] of [[p, 0], [q, 0], [q, s], [p, 0], [q, s], [p, s]]) this.v(e(r, t), [-u[1] * t * 0.4, 1, u[0] * t * 0.4], c, 0); } } return this;
  }
  build() { return { attributes: { position: { array: Float32Array.from(this.p) }, color: { array: Float32Array.from(this.c), itemSize: 3 }, normal: { array: Float32Array.from(this.n) }, jenis: { array: Uint8Array.from(this.k) }, sudut: { array: Uint8Array.from(this.u) } }, index: null }; }
}

const KULIT = 0x6b5a48;
export const POHON = {
  /** Broad shade tree of streets and parks (angsana, trembesi). */
  pohon: () => new Tajuk().batang([0, -0.6, 0], [0.1, 3.4, 0], 0.3, 0.2, KULIT, 7).batang([0.1, 3.2, 0], [1.7, 5.4, 0.7], 0.16, 0.08, KULIT, 5).batang([0.1, 3.2, 0], [-1.6, 5.3, -0.6], 0.16, 0.08, KULIT, 5).lobus(0.1, 6.6, 0, 2.5, 1.9, 2.4, 0x547a34, 3).lobus(2, 5.7, 0.9, 1.9, 1.4, 1.8, 0x486c2e, 11).lobus(-1.9, 5.6, -0.7, 2, 1.45, 1.9, 0x4c7030, 23).lobus(0.5, 5.5, -2, 1.7, 1.3, 1.6, 0x426429, 37).lobus(-0.7, 5.9, 1.9, 1.75, 1.3, 1.7, 0x587f37, 41).build(),
  /** Dense, low dome: mango, rambutan and star fruit in yards. */
  mangga: () => new Tajuk().batang([0, -0.5, 0], [0, 2.2, 0], 0.24, 0.17, 0x5d4c3c, 6).lobus(0, 4.2, 0, 2.2, 1.9, 2.1, 0x3f6328, 5).lobus(1.1, 3.4, 0.8, 1.6, 1.3, 1.5, 0x37592a, 17).lobus(-1.1, 3.5, -0.6, 1.6, 1.35, 1.6, 0x456b2c, 29).lobus(0.2, 5.4, -0.2, 1.3, 1, 1.2, 0x5b7d38, 31).build(),
  /** Tamarind: a high, airy crown of small clumps, the old street tree of the Malioboro axis. */
  asem: () => new Tajuk().batang([0, -0.6, 0], [0.2, 3.8, 0.1], 0.34, 0.22, 0x584a3d, 7).batang([0.2, 3.6, 0.1], [1.9, 6, -0.8], 0.15, 0.07, 0x584a3d, 5).batang([0.2, 3.6, 0.1], [-1.5, 6.2, 1], 0.15, 0.07, 0x584a3d, 5).lobus(0.2, 7.4, 0, 1.9, 1.2, 1.8, 0x64853f, 7).lobus(2.1, 6.4, -0.9, 1.6, 1, 1.5, 0x5a7c38, 13).lobus(-1.8, 6.5, 1.1, 1.6, 1.05, 1.6, 0x5f813b, 19).lobus(0.8, 6.1, 1.9, 1.4, 0.9, 1.4, 0x527333, 43).lobus(-1, 6.3, -1.8, 1.5, 0.95, 1.4, 0x567836, 47).build(),
  /** Columnar glodokan tiang, planted where a crown has no room. */
  glodokan: () => new Tajuk().batang([0, -0.5, 0], [0, 1.4, 0], 0.15, 0.13, 0x6a5b4b, 5).lobus(0, 2.7, 0, 0.95, 1.9, 0.95, 0x3d6229, 9).lobus(0.05, 5.2, 0, 0.8, 2, 0.8, 0x456d2d, 21).lobus(0, 7.5, 0.05, 0.5, 1.6, 0.5, 0x51793a, 33).build(),
  /** Tiered ketapang kencana. */
  ketapang: () => new Tajuk().batang([0, -0.5, 0], [0, 7.4, 0], 0.16, 0.05, 0x776a5c, 5).lobus(0, 3.4, 0, 2.3, 0.5, 2.2, 0x4d7432, 15).lobus(0.2, 4.8, 0.1, 1.9, 0.46, 1.8, 0x557d36, 25).lobus(-0.1, 6.1, 0, 1.4, 0.42, 1.4, 0x5d863b, 35).lobus(0, 7.3, 0, 0.8, 0.45, 0.8, 0x689142, 45).build(),
  /** Pine of Mangunan and Becici (Pinus merkusii): a tall bare trunk, and an open crown of loose clumps on the upper third. */
  pinus: () => { const T = new Tajuk().batang([0, -1, 0], [0.12, 11, 0.05], 0.23, 0.15, 0x68503f, 5).batang([0.12, 11, 0.05], [0.05, 18.6, 0], 0.15, 0.04, 0x7d5a45, 4); [[11.2, 1.7, 0.2, 1.05], [12.3, 1.75, 2.6, 1.1], [13.3, 1.5, 4.6, 1.15], [14.4, 1.35, 0.9, 1.1], [15.5, 1.1, 3.3, 1.05], [16.6, 0.75, 5.4, 0.95], [18, 0.1, 1.7, 0.9]].forEach(([y, r, a, s], i) => { const x = Math.cos(a) * r, z = Math.sin(a) * r; if (r > 0.5) T.batang([0.1, y - 0.7, 0.03], [x * 0.9, y, z * 0.9], 0.05, 0.025, 0x7a5540, 3); T.lobus(x, y, z, s * 1.12, s * 0.62, s * 1.05, [0x47663a, 0x4f7040, 0x425f36][i % 3], 61 + i * 7, 0, 0.3, 0.42); }); return T.build(); },
  /** Cemara udang (Casuarina equisetifolia) of the coast: a slim, feathery cone that thins towards the top. */
  cemara: () => { const T = new Tajuk().batang([0, -0.5, 0], [0.1, 7.6, 0], 0.17, 0.03, 0x64523f, 6); [[2.2, 0.85, 0.4, 1.15], [2.7, 0.8, 2.6, 1.15], [3.4, 0.7, 4.7, 1.1], [4.3, 0.6, 1.3, 1], [5.1, 0.5, 3.6, 0.9], [6, 0.3, 5.6, 0.75], [7, 0.1, 2, 0.6]].forEach(([y, r, a, s], i) => T.lobus(Math.cos(a) * r, y, Math.sin(a) * r, s, s * 0.95, s, [0x61795a, 0x6d8560, 0x586f50][i % 3], 131 + i * 5, 0, 0.3, 0.6)); return T.build(); },
  /** Beringin of the royal squares: thick trunk, hanging roots, and a wide low dome of many clumps. */
  beringin: () => { const T = new Tajuk().batang([0, -0.5, 0], [0, 4.8, 0], 1.15, 0.8, 0x6b5b49, 9); for (let i = 0; i < 11; i++) { const t = i / 11 * 6.28318, r = 1.4 + (i % 3) * 0.55; T.batang([Math.cos(t) * r, -0.2, Math.sin(t) * r], [Math.cos(t) * r * 0.8, 5.2, Math.sin(t) * r * 0.8], 0.09, 0.07, 0x776753, 4); } for (let i = 0; i < 19; i++) { const b = i < 11 ? 0 : i < 17 ? 1 : 2, m = [11, 6, 2][b], t = (i - [0, 11, 17][b]) / m * 6.28318 + b * 0.5, r = [5.1, 2.9, 0.9][b] + acak(i * 7 + 3) * 0.7; T.lobus(Math.cos(t) * r, [6.3, 8.6, 10][b] + acak(i * 5) * 0.8, Math.sin(t) * r, [2.3, 2.4, 2.1][b], [1.75, 1.6, 1.3][b], [2.3, 2.4, 2.1][b], [0x3f5f2d, 0x4b6f33, 0x44652f, 0x4f7436][i % 4], 201 + i * 11); } return T.build(); },
  /** Low shrub of gardens and verges. */
  semak: () => new Tajuk().lobus(0, 0.45, 0, 1, 0.65, 0.95, 0x4c6c30, 51).lobus(0.85, 0.35, 0.5, 0.7, 0.5, 0.7, 0x5c7d39, 53).lobus(-0.6, 0.35, -0.5, 0.7, 0.48, 0.65, 0x41602b, 57).build(),
  /** Banana clump of the kampung yards. */
  pisang: () => { const T = new Tajuk(); for (const [x, z, h, b] of [[0, 0, 2.5, 0], [0.8, 0.5, 1.7, 2.1]]) { T.batang([x, -0.3, z], [x, h, z], 0.15, 0.09, 0x8b9a5b, 6); for (let i = 0; i < 7; i++) T.daun([x, h - 0.05, z], b + i * 0.93, 1.9 + (i % 3) * 0.3, 0.62, i % 2 ? 0x6b9a3c : 0x5a8733, 0.75 + (i % 4) * 0.22); } return T.build(); },
};
/** Species for a spot: narrow ones where a wall is near. `ruang`: metres to the nearest wall or road edge that the crown may use. */
export function jenisPohon(k, ruang, jalan) { const q = acak(k * 31 + 7); if (ruang < 2.2) return q < 0.55 ? 'glodokan' : q < 0.8 ? 'ketapang' : 'mangga'; if (jalan) return q < 0.42 ? 'pohon' : q < 0.6 ? 'asem' : q < 0.82 ? 'ketapang' : 'glodokan'; return q < 0.4 ? 'pohon' : q < 0.82 ? 'mangga' : q < 0.92 ? 'asem' : 'ketapang'; }
