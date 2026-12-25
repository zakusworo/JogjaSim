import { atapPecinan, cakram, kerucut, lempeng, muka, setangkup } from './ikon-sumbu.js';

/**
 * More icons read from photographs (docs/research/yogya-landmarks.md): the Chinese temple of Gondomanan, the gate of
 * Fort Vredeburg, the former Javasche Bank, Hotel Toegoe, the siren tower of Beringharjo and the corner bastions of
 * the Kraton wall. Frames follow ikon-sumbu.js: negative v points out of the building.
 */
const WHITE = 0xf3f0e8, CREAM = 0xe4dcc8, DARK = 0x1c1a17, GOLD = 0xd9a62e, RED = 0xb3261f, PINK = 0xd99a86, STONE = 0x77736b;
const selesai = (k, b, top) => { k.FT[b.fid].top = top; };
const tegak = (B, key, x, z, y, r, h, n = 10) => B.drum(key, x, z, y, h, r, r, n);

/** Klenteng Fuk Ling Miau: tiled roof with a sagging ridge in three parts, two dragons, painted posts, yellow steps. */
function klenteng(k, b, { dir }) {
  const { batch } = k, B = batch(b.fid), F = muka(k, b.ring, dir), W = F.l / 2 + 1.1, D = 9, TILE = 0xb2583f, POST = [0x9c2a22, 0x2f8a6a, 0x9c2a22, 0x9c2a22, 0x2f8a6a, 0x9c2a22];
  B.box(0x8f8a80, F, 0, D / 2 - 0.6, -0.15, 2 * W, 0.85, D + 1.2); for (let i = 0; i < 4; i++) B.box(0xe2b51f, F, 0, -1.4 - i * 0.36, -0.15, 6.2, 0.75 - i * 0.18, 0.4);
  B.box(0x5b1c17, F, 0, D * 0.62, 0.7, 2 * W - 0.6, 4, D * 0.7); B.box(DARK, F, 0, D * 0.26, 0.7, 2.4, 2.9, 0.2); for (const s of [-1, 1]) B.box(0x3a1512, F, s * 3.1, D * 0.26, 1.2, 2, 2.2, 0.2);
  for (let i = 0; i < 6; i++) { const u = -W + 0.5 + i * (2 * W - 1) / 5, [x, z] = F.P(u, -0.6); tegak(B, POST[i], x, z, 0.7, 0.2, 3.6); B.box(GOLD, F, u, -0.6, 3.95, 0.62, 0.34, 0.62); if (i % 5 && i < 5) for (const q of [1.2, 2, 2.8]) B.drum(GOLD, x, z, q, 0.16, 0.25, 0.25, 8); }
  B.box(RED, F, 0, -0.6, 4.25, 2 * W, 0.5, 0.35); B.box(0x2a6f9a, F, 0, -0.8, 4.35, 2 * W - 1, 0.2, 0.1); B.box(GOLD, F, 0, -0.82, 4.62, 2 * W - 0.4, 0.1, 0.1);
  for (let i = 0; i < 6; i++) { const [x, z] = F.P(-W + 1.4 + i * (2 * W - 2.8) / 5, -0.95); B.lathe(0xd8342a, x, z, 3.35, [[0, 0.12], [0.12, 0.3], [0.32, 0.36], [0.52, 0.3], [0.64, 0.12]], 8); }
  const ridge = u => 7.1 + 0.95 * Math.abs(u / W) ** 2.4, eave = u => 4.75 + 0.3 * Math.abs(u / W) ** 3, N = 14, m = D * 0.42; // both the eaves and the ridge rise towards the ends
  for (let i = 0; i < N; i++) { const a = -W - 0.5 + i * (2 * W + 1) / N, c = a + (2 * W + 1) / N; for (const [v, q] of [[-1.7, -1], [D + 0.4, 1]]) { const h = (v + m) / 2, y = u => (ridge(u) + eave(u)) / 2 - 0.22; B.quad(TILE, F.P3(a, v, eave(a)), F.P3(c, v, eave(c)), F.P3(c, h, y(c)), F.P3(a, h, y(a)), [F.v[0] * q, 1.4, F.v[1] * q]); B.quad(TILE, F.P3(a, h, y(a)), F.P3(c, h, y(c)), F.P3(c, m, ridge(c)), F.P3(a, m, ridge(a)), [F.v[0] * q, 1.1, F.v[1] * q]); } }
  for (const [u0, u1, up] of [[-W - 0.5, -W * 0.42, 1], [-W * 0.42, W * 0.42, 0], [W * 0.42, W + 0.5, 1]]) for (let i = 0; i < 6; i++) { // ridge walls in three curved parts, blue below and yellow on top
    const L = (u1 - u0) / 6, u = u0 + (i + 0.5) * L, e = 0.9 * Math.abs((i + 0.5) / 3 - 1) ** 2, y = ridge(u) + (up ? 0 : 0.25); B.box(0x3b83b8, F, u, m, y - 0.1, L * 1.05, 0.55 + e, 0.34); B.box(GOLD, F, u, m, y + 0.4 + e, L * 1.05, 0.12, 0.42); }
  for (const s of [-1, 1]) { // side walls with a horn, and the dragons facing the pearl in the middle
    B.quad(0xa93a2c, F.P3(s * W, -0.9, 0.5), F.P3(s * W, D, 0.5), F.P3(s * W, D, 4.8), F.P3(s * W, -0.9, 4.8), [F.u[0] * s, 0, F.u[1] * s]); B.tri(0xa93a2c, F.P3(s * W, -1.4, 4.7), F.P3(s * W, D, 4.7), F.P3(s * W, m, ridge(W)), [F.u[0] * s, 0, F.u[1] * s]);
    for (let i = 0; i < 3; i++) B.box(GOLD, F, s * (W + 0.45 + i * 0.22), m, ridge(W) + 0.9 + i * 0.42, 0.3, 0.55, 0.25);
    for (let i = 0; i < 9; i++) { const t = i / 8; B.box(i % 2 ? 0x2f8a5a : 0xd8792c, F, s * (2.9 - t * 1.7), m, ridge(0) + 0.95 + 0.35 * Math.sin(t * 7) + t * 0.9, 0.36, 0.42, 0.34); } B.box(0xd8342a, F, s * 1.05, m, ridge(0) + 2.05, 0.5, 0.36, 0.36);
    B.box(0xa93a2c, F, s * (W + 2.2), 0.8, -0.15, 4, 3, 0.5); atapPecinan(B, k.frame(...F.P(s * (W + 2.2), 0.8), F.a), 0, 2, 0.7, 2.9, 0.75, TILE); B.box(0x7e1c18, F, s * (W + 2.2), 0.5, 0, 1.5, 2.2, 0.2); // side gates
    const [x, z] = F.P(s * 3.7, -2.9); B.box(0x3f4a44, F, s * 3.7, -2.9, -0.1, 1, 0.75, 1.3); B.lathe(RED, x, z, 0.65, [[0, 0.42], [0.5, 0.4], [0.75, 0.3], [1.1, 0.38], [1.45, 0.12]], 8);
  }
  B.lathe(0xe0522a, ...F.P(0, m), ridge(0) + 0.8, [[0, 0.1], [0.25, 0.32], [0.55, 0.34], [0.8, 0.14], [1.2, 0.02]], 8);
  B.done(); selesai(k, b, 10);
}

/** West gate of Fort Vredeburg: a white portico with paired columns, the name on its frieze, and a hipped tile roof behind. */
function gerbangVredeburg(k, b) {
  const { batch, wallBox, sign } = k, B = batch(b.fid), T = 0x5b4a42, depan = [[5325, 1918], [5313, 1918], [5313, 1908], [5325, 1908]], F = muka(k, depan, [-1, 0]), mid = 0; B.prism(WHITE, [b.ring], -0.15, 6.1); B.prism(CREAM, [k.offR(b.ring, 0.3)], 5.9, 6.3, { under: true });
  for (const [r, h] of [[[[5316, 1866], [5328, 1866], [5327, 1909], [5316, 1909]], 3.9], [depan, 4.6]]) { const o = wallBox(r); B.hip(T, o, o.u0 - 0.7, o.u1 + 0.7, o.v0 - 0.7, o.v1 + 0.7, 6.3, 6.3 + h); } // the gate house is the short wing at the north end; the long wing lies behind the rampart
  const U = 5.1; B.box(WHITE, F, mid, -1.7, -0.15, 2 * U + 0.4, 0.5, 3.6); lempeng(B, WHITE, F, [[-U, 0], [U, 0], [U, 5.4], [-U, 5.4]], -0.7, 0.15, [{ u: 0, y: 0.1, w: 3.3, h: 2.5 }], { closed: true });
  for (const s of [-1, 1]) for (const e of [2.7, 4.2]) { const [x, z] = F.P(s * e, -2.7); B.box(WHITE, F, s * e, -2.7, 0.3, 1.1, 0.3, 1.1); B.drum(WHITE, x, z, 0.6, 3.5, 0.47, 0.4, 14); B.drum(WHITE, x, z, 4.05, 0.2, 0.42, 0.56, 14); B.box(WHITE, F, s * e, -2.7, 4.25, 1.15, 0.25, 1.15); }
  for (const s of [-1, 1]) B.box(WHITE, F, s * (U + 0.3), -0.8, -0.15, 1, 5, 1); for (let i = 0; i < 7; i++) { const t = Math.PI * (i + 0.5) / 7; B.box(CREAM, F, Math.cos(t) * 1.95, -0.76, 2.5 + Math.sin(t) * 1.95, 0.5, 0.42, 0.18); }
  B.box(WHITE, F, 0, -1.7, 4.5, 2 * U + 0.7, 1.35, 3.1); B.box(CREAM, F, 0, -1.8, 5.8, 2 * U + 1.3, 0.24, 3.6);
  for (const v of [-3.4, -0.2]) B.tri(WHITE, F.P3(-U - 0.4, v, 6.02), F.P3(U + 0.4, v, 6.02), F.P3(0, v, 7.55), [-F.v[0], 0, -F.v[1]]); for (const s of [-1, 1]) { B.quad(CREAM, F.P3(s * (U + 0.65), -3.7, 6), F.P3(s * (U + 0.65), 0, 6), F.P3(0, 0, 7.75), F.P3(0, -3.7, 7.75), [F.u[0] * s, 2, F.u[1] * s]); B.quad(CREAM, F.P3(s * (U + 0.65), -3.7, 5.85), F.P3(0, -3.7, 7.6), F.P3(0, -3.7, 7.8), F.P3(s * (U + 0.65), -3.7, 6.05), [-F.v[0], 0, -F.v[1]]); }
  for (const e of k.edges(b.ring, 5)) for (let i = 0, m = Math.floor(e.l / 4.5); i < m; i++) { const u = (i + 0.5) * e.l / m, [x, z] = e.fr.P(u, 0), d = (x - F.P(0, 0)[0]) * F.u[0] + (z - F.P(0, 0)[1]) * F.u[1]; if (Math.abs(d) < U + 1.5 && Math.abs(e.fr.v[0] - F.v[0]) < 0.4) continue; B.box(CREAM, e.fr, u, -0.05, 1.3, 1.7, 2.7, 0.14); B.box(0x4f5a4c, e.fr, u, -0.1, 1.45, 1.35, 2.4, 0.14); }
  B.box(0x8a8a86, F, 0, -2.6, 7.5, 0.08, 3.4, 0.08); B.done(); sign(b, F.luar, 'VREDEBURG', 5.12, 0.62, { off: 3.36 }); selesai(k, b, 12);
}

/** Former Javasche Bank, now Bank Indonesia: white Dutch neo-renaissance front, two corner towers with copper-brown domes. */
function javasche(k, b) {
  const { batch, offR, edges, wallBox, sign } = k, B = batch(b.fid), F = muka(k, b.ring, [0.13, -0.99]), o = wallBox(b.ring), T = 0x6b4437, E = 12.6; B.prism(WHITE, [b.ring], -0.15, E); B.prism(0xcfcabd, [offR(b.ring, 0.12)], -0.15, 1.3);
  for (const [y, w] of [[4.9, 0.22], [9, 0.26], [E - 0.4, 0.55]]) B.prism(WHITE, [offR(b.ring, w)], y, y + 0.4, { under: true });
  for (const e of edges(b.ring, 2.4)) { const m = Math.max(1, Math.round(e.l / 3.1)), s = e.l / m; for (let i = 0; i < m; i++) for (const [y, h] of [[1.7, 2.5], [5.8, 2.5], [9.7, 1.9]]) for (const q of [-0.62, 0.62]) { B.box(WHITE, e.fr, (i + 0.5) * s + q, -0.1, y - 0.15, 1.05, h + 0.3, 0.16); B.box(0x3d434a, e.fr, (i + 0.5) * s + q, -0.16, y, 0.72, h, 0.12); B.box(WHITE, e.fr, (i + 0.5) * s + q, -0.2, y + h * 0.62, 0.72, 0.08, 0.1); } for (let i = 0; i <= m; i++) B.box(WHITE, e.fr, i * s, -0.16, 1.2, 0.5, E - 1.6, 0.34); }
  B.hip(T, o, o.u0 + 0.6, o.u1 - 0.6, o.v0 + 0.6, o.v1 - 0.6, E, E + 6.6); for (const q of [-1.6, 1.6]) kerucut(B, 0x2d2b2a, ...o.P((o.u0 + o.u1) / 2 + q, (o.v0 + o.v1) / 2), E + 6.2, 0.28, 2.1);
  for (const [x, z] of [[5267.8, 2078.4], [5287.2, 2081.2]]) { // towers: pairs of slit windows, then a ribbed dome with a finial
    const G = k.frame(x, z, F.a); B.box(WHITE, G, 0, 0, -0.15, 5.9, E + 0.6, 5.9); B.box(WHITE, G, 0, 0, E + 0.3, 6.6, 0.45, 6.6); B.box(WHITE, G, 0, 0, E + 0.7, 4.9, 4.6, 4.9); B.box(WHITE, G, 0, 0, E + 5.2, 5.8, 0.4, 5.8);
    for (let q = 0; q < 4; q++) { const H = k.frame(...k.frame(x, z, F.a + q * Math.PI / 2).P(0, -2.47), F.a + q * Math.PI / 2); for (const u of [-1.2, 0, 1.2]) B.box(0x3d434a, H, u, -0.06, E + 1.7, 0.6, 2.5, 0.12); }
    B.lathe(T, x, z, E + 5.6, [[0, 2.55], [0.5, 2.7], [1.3, 2.45], [2.1, 1.75], [2.6, 0.9], [2.8, 0.25]], 16); kerucut(B, 0x2d2b2a, x, z, E + 8.2, 0.26, 1.7);
  }
  { const c = F.l / 2 > 7 ? 0 : 0, W = 4.6; B.box(WHITE, F, c, -0.35, 0, 2 * W, E + 0.4, 1); lempeng(B, WHITE, F, setangkup([[W + 0.5, E + 0.2], [W + 0.5, E + 0.8], [0, E + 3.6]]), -1, 0.4); B.box(WHITE, F, c, -1.15, E + 0.2, 2 * W + 1.3, 0.4, 0.8); cakram(B, 0x3d434a, F, c, -1.05, E + 1.9, 0.62, 12); // middle bay with its pediment
    for (const y of [1.7, 5.8, 9.7]) for (const u of [-2.4, 0, 2.4]) { B.box(0x3d434a, F, u, -0.9, y, 1.25, y > 9 ? 1.7 : 2.6, 0.12); B.box(WHITE, F, u, -0.97, y, 0.1, y > 9 ? 1.7 : 2.6, 0.1); } B.box(WHITE, F, c, -1.5, 5.1, 6.6, 0.35, 1.9); B.box(WHITE, F, c, -2.35, 5.4, 6.6, 0.85, 0.2);
    for (const u of [-3.9, 3.9]) for (const y of [5.4, 9.2]) B.drum(WHITE, ...F.P(u, -1), y, y > 9 ? 2.6 : 3.4, 0.24, 0.2, 10); B.done(); sign(b, F.luar, 'BANK INDONESIA', E - 0.75, 0.62, { off: 0.98 }); }
  selesai(k, b, E + 11);
}

/** Hotel Toegoe: ochre stepped gable between two blue-banded turrets. The hotel is closed; OSM maps it as a ruin. */
function toegoe(k, b, { dir }) {
  const { batch, offR, edges } = k, B = batch(b.fid), F = muka(k, b.ring, dir), Y = 0xe2b45f, BL = 0x7f97b4, W = F.l / 2; B.prism(Y, [b.ring], -0.15, 6.4); B.prism(0x8b8375, [offR(b.ring, -0.4)], 6.3, 6.5);
  for (const e of edges(b.ring, 4)) { for (const y of [1.2, 2.4, 3.6, 4.8]) B.box(BL, e.fr, e.l / 2, -0.03, y, e.l, 0.22, 0.12); B.box(BL, e.fr, e.l / 2, 0.1, 6.3, e.l, 0.9, 0.35); const m = Math.max(1, Math.round(e.l / 4)); for (let i = 0; i < m; i++) { B.arch(0xd8cba6, e.fr, (i + 0.5) * e.l / m, -0.1, 0.4, 2.3, 2.3); B.arch(0x2f2a24, e.fr, (i + 0.5) * e.l / m, -0.16, 0.4, 1.9, 2.3); } }
  const S = [[W * 0.62, 0]]; for (let i = 0; i < 5; i++) { const u = W * (0.62 - i * 0.115), y = 7.6 + i * 1.05; S.push([u, y], [u - 0.35, y], [u - 0.35, y - 0.35]); } S.push([0.9, 12.9], [0, 12.9]);
  lempeng(B, Y, F, setangkup(S.filter((q, i) => i % 3 !== 0 || !i)), -0.55, 0.4, [{ u: 0, y: 6.9, w: 4.6, h: 0.5 }], { closed: true }); B.box(BL, F, 0, -0.6, 6.4, W * 1.24, 0.25, 0.3); B.box(0xc9b079, F, 0, -1.2, 5.9, 5.4, 0.9, 1.3);
  for (const [s, r, h] of [[-1, 1.5, 9.4], [1, 1.95, 11.8]]) { // turrets: arched lights, a balcony ring and a flared cap
    const [x, z] = F.P(s * (W - r * 0.6), r * 0.5), n = 8; B.drum(Y, x, z, -0.15, h + 0.15, r, r, n); for (const y of [2, 4, h - 3.4]) B.drum(BL, x, z, y, 0.9, r + 0.04, r + 0.04, n, false); B.drum(BL, x, z, h - 0.1, 0.3, r + 0.5, r + 0.5, n);
    for (let i = 0; i < n; i++) { const f = k.frame(x, z, (i + 0.5) / n * 6.2832), G = k.frame(...f.P(r * 0.925, 0), f.a + Math.PI / 2); B.arch(0x4a2f24, G, 0, -0.08, h - 5.6, 0.75, 2.2); B.box(0xd8cba6, G, 0, -0.5, h + 0.2, 0.9, 0.7, 0.12); }
    B.drum(Y, x, z, h + 0.2, 2.1, r * 0.72, r * 0.72, n); for (let i = 0; i < n; i++) { const f = k.frame(x, z, (i + 0.5) / n * 6.2832); B.box(0x2f2a24, f, r * 0.68, 0, h + 0.9, 0.1, 1.1, 0.6); } B.drum(0x8a6a45, x, z, h + 2.2, 0.35, r + 0.55, r * 0.8, n); B.drum(0x7d6a52, x, z, h + 2.5, 1.1, r * 0.85, 0.1, n); B.box(0x3a3a38, k.frame(x, z, 0), 0, 0, h + 3.5, 0.08, 2, 0.08);
  }
  B.done(); selesai(k, b, 17);
}

/** Gaok: the air-raid and curfew siren of Beringharjo on a lattice mast over a salmon concrete base, with the stalls around it. */
function gaok(k, b) {
  const { batch, wallBox } = k, B = batch(b.fid), o = wallBox(b.ring), long = o.L >= o.W, F0 = k.frame(o.cx, o.cz, o.a + (long ? 0 : Math.PI / 2)), N = F0.P(1, 0)[1] < F0.P(-1, 0)[1] ? 1 : -1, F = k.frame(o.cx, o.cz, F0.a + (N > 0 ? 0 : Math.PI)), L = Math.max(o.L, o.W) / 2, W = Math.min(o.L, o.W) / 2, c = L - 5;
  B.box(PINK, F, c, 0, -0.15, 9.6, 3.4, 2 * W); B.box(0xe8b7a5, F, c, 0, 3.2, 10.6, 0.35, 2 * W + 1); B.box(PINK, F, c - 4.5, 0, 3.5, 5, 1.2, 2 * W - 2); B.box(PINK, F, c, 0, 3.5, 5.2, 2.6, 5.2); B.box(0xe8b7a5, F, c, 0, 6, 6.6, 0.35, 6.6); B.box(PINK, F, c, 0, 6.3, 3.4, 1, 3.4);
  for (let q = 0; q < 4; q++) { const G = k.frame(...k.frame(...F.P(c, 0), F.a + q * Math.PI / 2).P(0, -2.62), F.a + q * Math.PI / 2); for (let i = -3; i <= 3; i++) { B.box(0xf0cfc2, G, i * 0.66, -0.05, 3.9, 0.36, 1.9, 0.12); } }
  const H0 = 7.3, H1 = 26, S = 9, R = t => 1.35 * (1 - t) + 0.42 * t, bar = (p, q, w = 0.055) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], n = Math.abs(d[1]) > 0.5 * Math.hypot(...d) ? [1, 0, 0] : [0, 1, 0], c2 = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], l = Math.hypot(...c2) || 1, e = c2.map(v => v / l * w); for (const [f, g] of [[e, [n[0], n[1], n[2]]], [[0, 0, 0].map((v, i) => n[i] * w), c2.map(v => v / l)]]) B.quad(0x5c6f86, p.map((v, i) => v - f[i]), p.map((v, i) => v + f[i]), q.map((v, i) => v + f[i]), q.map((v, i) => v - f[i]), g); };
  const at = (i, t) => F.P3(c + [-1, 1, 1, -1][i % 4] * R(t), [-1, -1, 1, 1][i % 4] * R(t), H0 + (H1 - H0) * t); for (let j = 0; j < S; j++) for (let i = 0; i < 4; i++) { const a = j / S, d = (j + 1) / S; bar(at(i, a), at(i, d), 0.09); bar(at(i, d), at(i + 1, d)); bar(at(i, a), at(i + 1, d)); bar(at(i + 1, a), at(i, d)); }
  B.box(0x4a5058, F, c, 0, H1, 1.3, 0.12, 1.3); { const [x, z] = F.P(c, 0); B.drum(0x3a3f45, x, z, H1 + 0.1, 0.5, 0.42, 0.42, 10); B.drum(0x3a3f45, x, z, H1 + 0.6, 0.25, 0.75, 0.3, 10); }
  for (let i = 0; i < 7; i++) { const u = c - 9 - i * (2 * L - 12) / 7; B.box(i % 3 === 2 ? 0x2c5f9e : 0xe0703f, F, u, 0, 2.55 + (i % 2) * 0.12, (2 * L - 12) / 7 - 0.1, 0.1, 2 * W + 1.4); for (const s of [-1, 1]) { B.box(0x6a6a66, F, u, s * (W + 0.5), -0.1, 0.07, 2.7, 0.07); B.box([0x3d6f9f, 0xb8b2a4, 0x7a4b3a][i % 3], F, u, s * W * 0.5, 0, 2.6, 1, 1.4); } }
  B.done(); selesai(k, b, 28);
}

/** Corner bastion (pojok beteng): battered white walls on the mapped five-sided plan, a walkway, and guard turrets on the outer corners. */
function pojokBeteng(k, b, { luar }) {
  const { batch, offR, edges } = k, B = batch(b.fid), H = 4.6, inn = offR(b.ring, -0.5), P = 0xf0ece1; b.ring.forEach((p, i) => { const j = (i + 1) % b.ring.length, a = inn[i], c = inn[j], q = b.ring[j], dx = q[0] - p[0], dz = q[1] - p[1], m = [(p[0] + q[0]) / 2 - b.cx, (p[1] + q[1]) / 2 - b.cz], s = Math.sign(dz * m[0] - dx * m[1]) || 1; if (!a || !c) return; B.quad(P, [p[0], -0.15, p[1]], [q[0], -0.15, q[1]], [c[0], H, c[1]], [a[0], H, a[1]], [dz * s, 0.1, -dx * s]); });
  B.prism(0xa39c8d, [offR(b.ring, -1)], H - 1.2, H - 1); for (const e of edges(inn, 2.5)) { B.box(P, e.fr, e.l / 2, 0.3, H - 1.1, e.l, 1.3, 0.6); const n = Math.max(1, Math.round(e.l / 2.1)); for (let i = 0; i < n; i++) B.box(P, e.fr, (i + 0.5) * e.l / n, 0.3, H + 0.15, 1.25, 0.6, 0.6); B.box(CREAM, e.fr, e.l / 2, -0.02, H - 0.3, e.l, 0.16, 0.2); }
  const far = b.ring.map(p => [p, (p[0] - b.cx) * luar[0] + (p[1] - b.cz) * luar[1]]).sort((p, q) => q[1] - p[1]), T = []; for (const [p] of far) if (T.length < 3 && T.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 9)) T.push(p);
  for (const p of T) { const d = Math.hypot(p[0] - b.cx, p[1] - b.cz), x = p[0] - (p[0] - b.cx) / d * 0.9, z = p[1] - (p[1] - b.cz) / d * 0.9; B.drum(P, x, z, H - 1.4, 3.9, 1.15, 1.05, 8); B.drum(CREAM, x, z, H + 2.35, 0.25, 1.35, 1.35, 8); B.lathe(P, x, z, H + 2.6, [[0, 1.2], [0.5, 1.05], [1, 0.6], [1.35, 0.16]], 8); kerucut(B, P, x, z, H + 3.8, 0.2, 0.7); for (let i = 0; i < 8; i++) { const f = k.frame(x, z, (i + 0.5) / 8 * 6.2832); B.box(DARK, f, 1.0, 0, H + 1.1, 0.12, 0.9, 0.24); } }
  B.done(); selesai(k, b, 10);
}

/** Stone balls that line the pavements of Malioboro, one every 3.4 m on both sides. */
export function bolaMalioboro(k) {
  const B = k.batch(-1), L = [[5351, 803], [5330, 969], [5302, 1203], [5281, 1365], [5265, 1491], [5238, 1711]], G = 0xbcb6aa; let sisa = 0;
  for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let s = sisa; s < d; s += 3.4) for (const g of [-5.3, 5.3]) B.lathe(G, a[0] + u[0] * s - u[1] * g, a[1] + u[1] * s + u[0] * g, 0, [[0, 0.2], [0.08, 0.2], [0.12, 0.28], [0.23, 0.35], [0.37, 0.365], [0.51, 0.3], [0.61, 0.18], [0.66, 0.03]], 10); }
  B.done();
}

export const LAIN_BUILD = { klenteng, gerbangVredeburg, javasche, toegoe, gaok, pojokBeteng };
