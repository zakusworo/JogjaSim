import * as THREE from 'three';
import { Bentuk } from './bentuk.js';

/** Things and visitors of the separate maps, one small shared mesh each; variety comes from variants and instance colours. */
const jukung = (hull, rim, deck) => () => { // outrigger fishing boat, bow along +x
  const B = new Bentuk(), S = [[-4.2, 0.25, 0.75], [-3, 0.5, 0.35], [0, 0.62, 0.2], [3, 0.45, 0.45], [4.6, 0.06, 1.15]], at = (i, s, k) => { const [x, w, y] = S[i]; return k ? [x, y + 0.75, s * w] : [x, y - 0.1, s * w * 0.35]; };
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const q = [at(i, s, 0), at(i + 1, s, 0), at(i + 1, s, 1), at(i, s, 1)]; if (s < 0) q.reverse(); B.quad(hull, ...q); B.quad(deck, q[3], q[2], q[1], q[0]);
    B.rod(rim, at(i, s, 1), at(i + 1, s, 1), 0.09, 0.09, 4);
  }
  for (let i = 0; i < 4; i++) B.quad(deck, [S[i][0], S[i][2] + 0.35, -S[i][1] * 0.7], [S[i][0], S[i][2] + 0.35, S[i][1] * 0.7], [S[i + 1][0], S[i + 1][2] + 0.35, S[i + 1][1] * 0.7], [S[i + 1][0], S[i + 1][2] + 0.35, -S[i + 1][1] * 0.7]);
  for (const x of [-1.8, 1.8]) B.rod(0x5c4733, [x, 1.15, -2.9], [x, 1.15, 2.9], 0.06, 0.06, 4);
  for (const s of [-1, 1]) B.rod(rim, [-3.4, 0.35, s * 2.9], [3.2, 0.5, s * 2.9], 0.13, 0.1, 5);
  B.rod(0x4a3a2a, [-3.2, 0.8, 0.2], [-3.4, 3.4, 0.2], 0.035, 0.03, 4).quad(0xc92f2a, [-3.4, 3.4, 0.2], [-4.2, 3.3, 0.35], [-4.2, 2.8, 0.35], [-3.38, 2.9, 0.2]).quad(0xc92f2a, [-3.38, 2.9, 0.2], [-4.2, 2.8, 0.35], [-4.2, 3.3, 0.35], [-3.4, 3.4, 0.2]);
  return B.build();
};

/** Standing visitor. `atas`: shirt, `bawah`: trousers or skirt, `kepala`: hair, hat or headscarf. */
const orang = (atas, bawah, kepala, { hijab, anak, tas, tangan } = {}) => () => {
  const B = new Bentuk(), KULIT = 0xa8764f, k = anak ? 0.66 : 1, f = (y, h, w, d, c, x = 0, z = 0) => B.add(c, new THREE.CylinderGeometry(w * 0.42, w * 0.5, h, 6, 1), [x * k, (y + h / 2) * k, z * k], [0, 0, 0], [k, k, d / w * k]);
  if (hijab) f(0, 0.92, 0.5, 0.42, bawah); else for (const s of [-1, 1]) f(0, 0.82, 0.19, 0.2, bawah, 0, s * 0.1);
  f(0.8, 0.62, 0.44, 0.27, atas, 0, 0); f(1.4, 0.1, 0.13, 0.13, hijab ? kepala : KULIT);
  B.ball(KULIT, 0.03 * k, 1.6 * k, 0, 0.105 * k, 0.135 * k, 0.1 * k); if (hijab) { B.ball(kepala, -0.02 * k, 1.61 * k, 0, 0.125 * k, 0.155 * k, 0.13 * k); f(1.2, 0.28, 0.42, 0.34, kepala); } else B.ball(kepala, -0.03 * k, 1.68 * k, 0, 0.115 * k, 0.09 * k, 0.115 * k);
  for (const s of [-1, 1]) { const up = tangan && s > 0; B.rod(atas, [0, 1.36 * k, s * 0.2 * k], [up ? 0.22 * k : 0, (up ? 1.45 : 1.05) * k, s * 0.29 * k], 0.055 * k, 0.045 * k, 4); B.rod(KULIT, [up ? 0.22 * k : 0, (up ? 1.45 : 1.05) * k, s * 0.29 * k], [up ? 0.34 * k : 0.06 * k, (up ? 1.7 : 0.82) * k, s * 0.27 * k], 0.04 * k, 0.035 * k, 4); }
  if (tas) B.box(tas, -0.24, 0.95, 0, 0.18, 0.42, 0.3);
  return B.build();
};

/** Four-legged animal facing +x. Sizes in metres; `belang` adds stripes, `tutul` spots. */
const kaki4 = ({ warna, perut, L = 1.6, H = 1.2, W = 0.5, badan = 0.55, leher = [0.5, 0.5], kepala = 0.3, moncong = 0.3, kaki = 0.12, ekor = 0.5, belang, tutul, tanduk, gading, telinga = 0.12, surai, punuk, hidung }) => () => {
  const B = new Bentuk(), y = H - badan / 2, hx = L / 2 + leher[0], hy = y + leher[1], p = perut ?? warna;
  B.ball(warna, 0, y, 0, L * 0.56, badan * 0.52, W * 0.5, 1); B.ball(warna, L * 0.33, y + badan * 0.06, 0, L * 0.24, badan * 0.52, W * 0.5); B.ball(warna, -L * 0.33, y + badan * 0.04, 0, L * 0.24, badan * 0.54, W * 0.52);
  B.rod(warna, [L * 0.36, y + badan * 0.1, 0], [hx, hy, 0], badan * 0.3, kepala * 0.42, 6); B.ball(warna, hx + kepala * 0.1, hy, 0, kepala * 0.6, kepala * 0.52, kepala * 0.46); B.rod(p, [hx + kepala * 0.3, hy - kepala * 0.08, 0], [hx + kepala * 0.3 + moncong, hy - kepala * 0.3, 0], kepala * 0.34, kepala * 0.24, 5);
  for (const s of [-1, 1]) {
    for (const [x, d] of [[L * 0.36, 0.03], [-L * 0.36, -0.03]]) B.rod(p, [x, y - badan * 0.2, s * W * 0.3], [x + d * L, -0.05, s * W * 0.3], kaki * 1.25, kaki, 5);
    B.ball(warna, hx - kepala * 0.1, hy + kepala * 0.45, s * kepala * 0.42, telinga * 0.5, telinga, telinga * 0.8); B.ball(0x15120f, hx + kepala * 0.45, hy + kepala * 0.12, s * kepala * 0.34, 0.03 + kepala * 0.05);
    if (tanduk) B.rod(tanduk, [hx, hy + kepala * 0.4, s * kepala * 0.25], [hx - 0.1, hy + kepala * 0.4 + 0.45, s * (kepala * 0.3 + 0.18)], 0.035, 0.012, 4);
    if (gading) B.rod(0xefe8d6, [hx + kepala * 0.4, hy - kepala * 0.35, s * kepala * 0.25], [hx + kepala * 1.05, hy - kepala * 0.6, s * kepala * 0.3], 0.06, 0.02, 4);
  }
  if (hidung) { let a = [hx + kepala * 0.55, hy - kepala * 0.1, 0]; for (const [dx, dy, r] of [[0.28, -0.55, 0.15], [0.02, -0.6, 0.11], [-0.12, -0.35, 0.08]]) { const b = [a[0] + dx, a[1] + dy, 0]; B.rod(warna, a, b, r * 1.25, r, 6); a = b; } }
  if (surai) for (let i = 0; i < 5; i++) { const t = i / 4; B.box(surai, L * 0.34 + (hx - L * 0.34) * t, y + badan * 0.32 + (hy + kepala * 0.3 - y - badan * 0.32) * t - 0.08, 0, 0.2, 0.26, 0.07); }
  if (punuk) B.ball(warna, 0, y + badan * 0.55, 0, L * 0.2, badan * 0.4, W * 0.3);
  if (belang) for (let i = 0; i < 6; i++) B.add(belang, new THREE.TorusGeometry(1, 0.05, 3, 9), [(i - 2.5) * L * 0.15, y, 0], [0, Math.PI / 2, 0], [W * 0.5, badan * 0.52, 0.9]);
  if (tutul) for (let i = 0; i < 12; i++) B.ball(tutul, ((i * 0.37) % 1 - 0.5) * L * 0.8, y + badan * 0.25 * Math.cos(i), (i % 2 ? 1 : -1) * W * 0.44, 0.04, 0.04, 0.03);
  B.rod(p, [-L * 0.54, y + badan * 0.2, 0], [-L * 0.62, y - ekor * 0.7, 0], 0.045, 0.02, 4);
  return B.build();
};
const kera = (warna, wajah, k = 1) => () => new Bentuk().ball(warna, 0, 0.55 * k, 0, 0.32 * k, 0.45 * k, 0.36 * k, 1).ball(warna, 0.08 * k, 1.12 * k, 0, 0.21 * k, 0.24 * k, 0.21 * k).ball(wajah, 0.22 * k, 1.08 * k, 0, 0.11 * k, 0.15 * k, 0.13 * k)
  .rod(warna, [0, 0.85 * k, 0.28 * k], [0.4 * k, 0.1, 0.42 * k], 0.1 * k, 0.07 * k).rod(warna, [0, 0.85 * k, -0.28 * k], [0.3 * k, 1.5 * k, -0.5 * k], 0.1 * k, 0.07 * k).rod(warna, [0, 0.3 * k, 0.2 * k], [0.45 * k, 0.05, 0.25 * k], 0.12 * k, 0.08 * k).rod(warna, [0, 0.3 * k, -0.2 * k], [0.45 * k, 0.05, -0.25 * k], 0.12 * k, 0.08 * k).build();
const burung = (badan, sayap, paruh, { leher = 0.3, kaki = 0.3, k = 1 } = {}) => () => new Bentuk().ball(badan, 0, (kaki + 0.2) * k, 0, 0.32 * k, 0.2 * k, 0.18 * k).ball(sayap, -0.08 * k, (kaki + 0.24) * k, 0, 0.3 * k, 0.15 * k, 0.2 * k)
  .rod(badan, [0.24 * k, (kaki + 0.24) * k, 0], [0.34 * k, (kaki + 0.3 + leher) * k, 0], 0.07 * k, 0.05 * k).ball(badan, 0.36 * k, (kaki + 0.34 + leher) * k, 0, 0.09 * k).rod(paruh, [0.42 * k, (kaki + 0.33 + leher) * k, 0], [0.64 * k, (kaki + 0.26 + leher) * k, 0], 0.04 * k, 0.01, 4)
  .rod(paruh, [0, kaki * k, 0.06 * k], [0, -0.02, 0.06 * k], 0.02 * k, 0.02 * k, 3).rod(paruh, [0, kaki * k, -0.06 * k], [0, -0.02, -0.06 * k], 0.02 * k, 0.02 * k, 3).build();
const reptil = (warna, L) => () => { const B = new Bentuk().ball(warna, 0, 0.22, 0, L * 0.24, 0.16, 0.24, 1).rod(warna, [L * 0.2, 0.22, 0], [L * 0.48, 0.18, 0], 0.15, 0.05).rod(warna, [-L * 0.2, 0.2, 0], [-L * 0.52, 0.08, 0.15], 0.15, 0.02); for (const x of [-1, 1]) for (const s of [-1, 1]) B.rod(warna, [x * L * 0.14, 0.18, s * 0.18], [x * L * 0.14 + 0.08, 0, s * 0.42], 0.06, 0.04, 4); return B.build(); };

const kuda = c => kaki4({ warna: c, L: 1.9, H: 1.55, W: 0.52, badan: 0.62, leher: [0.35, 0.72], kepala: 0.32, moncong: 0.32, kaki: 0.08, ekor: 1, surai: 0x2a211c });
const roda = (B, x, z, r, c = 0x2b2622) => B.add(c, new THREE.TorusGeometry(r, 0.05, 4, 12), [x, r, z]).box(c, x, r - 0.03, z, r * 1.9, 0.06, 0.04).box(c, x, 0.05, z, 0.06, r * 1.9, 0.04);

export const BENDA = {
  jukungBiru: jukung(0x1f74c9, 0xf2f2ec, 0x57a5dd), jukungPutih: jukung(0xf0efe8, 0x1d62b0, 0x3b8fd0), jukungHijau: jukung(0x2c8a5a, 0xf3d24a, 0x4fae7c),
  payung: () => { const B = new Bentuk().cyl(0xd8d8d4, 0, -0.3, 0, 2.6, 0.035, 0.035, 4); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, b = (i + 1) / 8 * 6.2832, c = i % 2 ? 0xffffff : 0xe9e4dc, p = t => [Math.cos(t) * 1.35, 1.95, Math.sin(t) * 1.35]; B.tri(c, p(b), p(a), [0, 2.5, 0]).tri(c, p(a), p(b), [0, 2.4, 0]); } return B.build(); },
  tikar: () => new Bentuk().box(0xffffff, 0, 0.16, 0, 2, 0.03, 1.4).box(0x9b7a50, 0.1, 0.19, 0, 0.7, 0.28, 0.5).build(),
  /** Thatched beach hut on posts. */
  gubuk: () => { const B = new Bentuk().box(0x9c7a52, 0, 0.35, 0, 3.4, 0.12, 2.8); for (const x of [-1.6, 1.6]) for (const z of [-1.3, 1.3]) B.cyl(0x7a5d3e, x, -0.4, z, 2.9, 0.07, 0.07, 4); return B.add(0xa98d5d, new THREE.ConeGeometry(2.9, 1.7, 4, 1), [0, 3.2, 0], [0, Math.PI / 4, 0], [1.05, 1, 0.9]).build(); },
  /** Food stall: tarpaulin roof, counter, benches. */
  warung: () => { const B = new Bentuk().box(0xffffff, 0, 2.5, 0, 5.4, 0.12, 4.4).box(0xb7aa92, 0, 0, -1.9, 5, 2.4, 0.1).box(0x8a6a45, 0, 0, 0.8, 4.4, 0.85, 0.6).box(0xd9b25a, 0.6, 0.85, 0.8, 1.6, 0.35, 0.4).box(0x6f5538, 0, 0, 1.9, 4, 0.42, 0.3); for (const x of [-2.5, 2.5]) for (const z of [-2, 2]) B.cyl(0x6f5538, x, 0, z, 2.5, 0.06, 0.06, 4); return B.build(); },
  menaraSAR: () => { const B = new Bentuk(); for (const x of [-1.2, 1.2]) for (const z of [-1.2, 1.2]) B.rod(0xd9d4c8, [x * 1.3, -0.5, z * 1.3], [x, 5.4, z], 0.1, 0.09, 4); for (const y of [1.8, 3.6]) for (const s of [-1, 1]) B.rod(0xc8c2b4, [-1.4, y, s * 1.3], [1.4, y + 1.2, s * 1.3], 0.05, 0.05, 3); return B.box(0xece7da, 0, 5, 0, 3.2, 1.3, 3.2).box(0xb3231f, 0, 5.4, 1.62, 1.6, 0.45, 0.06).add(0xa08455, new THREE.ConeGeometry(2.9, 1.5, 4), [0, 7.9, 0], [0, Math.PI / 4, 0]).build(); },
  /** Four-wheeled andong of the city: dark body with brass lines, folding black hood, two facing benches; the horse stands in front along +x. */
  andong: () => {
    const B = new Bentuk(); for (const z of [-0.78, 0.78]) { roda(B, -2.1, z, 0.6, 0x7a1f1c); roda(B, -0.35, z, 0.45, 0x7a1f1c); }
    B.box(0x1f4a35, -1.35, 0.72, 0, 2.3, 0.5, 1.3).box(0xd9b13b, -1.35, 1.2, 0, 2.36, 0.07, 1.36).box(0x7c2a24, -2.1, 1.22, 0, 0.5, 0.4, 1.1).box(0x7c2a24, -1.1, 1.22, 0, 0.45, 0.32, 1.1).box(0x2a2320, -0.25, 1.35, 0, 0.45, 0.14, 1.05);
    for (let i = 0; i < 5; i++) { const a = 3.3 - i * 0.42, b = a - 0.42; B.quad(0x1c1b1d, [-1.75 + Math.cos(a) * 0.95, 1.55 + Math.sin(a) * 1.05, -0.72], [-1.75 + Math.cos(b) * 0.95, 1.55 + Math.sin(b) * 1.05, -0.72], [-1.75 + Math.cos(b) * 0.95, 1.55 + Math.sin(b) * 1.05, 0.72], [-1.75 + Math.cos(a) * 0.95, 1.55 + Math.sin(a) * 1.05, 0.72]); B.quad(0x3a2a22, [-1.75 + Math.cos(a) * 0.93, 1.54 + Math.sin(a) * 1.03, 0.72], [-1.75 + Math.cos(b) * 0.93, 1.54 + Math.sin(b) * 1.03, 0.72], [-1.75 + Math.cos(b) * 0.93, 1.54 + Math.sin(b) * 1.03, -0.72], [-1.75 + Math.cos(a) * 0.93, 1.54 + Math.sin(a) * 1.03, -0.72]); }
    for (const z of [-0.72, 0.72]) B.cyl(0xe0bf55, -0.2, 1.3, z, 0.4, 0.07, 0.05, 5); for (const z of [-0.4, 0.4]) B.rod(0x6b4a2c, [-0.2, 0.9, z], [2.5, 1.05, z], 0.04, 0.04, 4);
    const h = kuda(0x6d4226)(), p = h.attributes.position.array, c = h.attributes.color.array; for (let i = 0; i < p.length; i++) B.p.push(p[i] + (i % 3 === 0 ? 1.9 : 0)); for (const v of c) B.c.push(v); h.dispose(); return B.build();
  },
  /** Two-wheeled horse cart of Parangtritis with a fringed canopy; the horse walks in front along +x. */
  bendi: () => { const B = new Bentuk(); roda(B, -1.5, 0.75, 0.62); roda(B, -1.5, -0.75, 0.62); B.box(0x2d6da8, -1.5, 0.75, 0, 1.5, 0.45, 1.2).box(0xd9b13b, -1.5, 1.2, 0, 1.55, 0.08, 1.25).box(0x7c2a24, -1.8, 1.25, 0, 0.5, 0.4, 1.05); for (const x of [-2.2, -0.8]) for (const z of [-0.55, 0.55]) B.cyl(0xe2d9c0, x, 1.2, z, 1.25, 0.03, 0.03, 4); B.box(0x23588c, -1.5, 2.42, 0, 1.8, 0.12, 1.45).box(0xe8c24a, -1.5, 2.3, 0, 1.84, 0.12, 1.5); for (const z of [-0.4, 0.4]) B.rod(0x6b4a2c, [-0.8, 0.95, z], [2.1, 1.05, z], 0.04, 0.04, 4); B.box(0x3a4a8a, -1, 1.3, 0.1, 0.35, 0.65, 0.45).ball(0x8a5f40, -0.98, 2.1, 0.1, 0.12); const h = kuda(0x7a4b2c)(), p = h.attributes.position.array, c = h.attributes.color.array; for (let i = 0; i < p.length; i++) B.p.push(p[i] + (i % 3 === 0 ? 1.5 : 0)); for (const v of c) B.c.push(v); h.dispose(); return B.build(); },
  jip: () => { const B = new Bentuk().box(0xffffff, 0, 0.55, 0, 3.3, 0.55, 1.5).box(0xffffff, 0.95, 1.1, 0, 1.2, 0.16, 1.4).box(0x2a2c2e, -0.6, 1.1, 0, 1.6, 0.14, 1.3).box(0x9fb4bd, 0.35, 1.15, 0, 0.06, 0.6, 1.35); for (const x of [0.3, -1.5]) for (const z of [-0.7, 0.7]) B.cyl(0x202224, x, 1.1, z, 0.95, 0.04, 0.04, 4); for (const x of [0.3, -1.5]) B.box(0x202224, x, 2, 0, 0.07, 0.07, 1.45); for (const x of [1.1, -1.1]) for (const z of [-0.8, 0.8]) B.add(0x17181a, new THREE.CylinderGeometry(0.42, 0.42, 0.28, 10), [x, 0.42, z], [Math.PI / 2, 0, 0]); return B.box(0xe8e4d0, 1.67, 0.75, 0, 0.05, 0.2, 1.1).build(); },
  parasut: () => { const B = new Bentuk(), at = (i, v) => { const t = (i / 10 - 0.5) * 2.1; return [v, 7 + Math.cos(t) * 1.6, Math.sin(t) * 5]; }; for (let i = 0; i < 10; i++) { const c = i % 3 === 1 ? 0xf4f4f0 : 0xffb93c; B.quad(c, at(i, -1.1), at(i + 1, -1.1), at(i + 1, 1.1), at(i, 1.1)).quad(c, at(i, 1.1), at(i + 1, 1.1), at(i + 1, -1.1), at(i, -1.1)); if (i % 3 === 0) B.rod(0x505458, at(i, 0), [0, 1.2, 0], 0.015, 0.015, 3); } return B.box(0x394a66, 0, 0.3, 0, 0.5, 1, 0.45).ball(0x23262a, 0, 1.5, 0, 0.17).build(); },
  tetrapod: () => { const B = new Bentuk(), c = 0xb9b7ae; for (const [x, y, z] of [[0, 1.6, 0], [1.4, -0.5, 0], [-0.7, -0.5, 1.2], [-0.7, -0.5, -1.2]]) B.rod(c, [0, 0.4, 0], [x, 0.4 + y, z], 0.6, 0.4, 7); return B.build(); },
  batu: () => new Bentuk().ball(0x8f8068, 0, 0.3, 0, 1.4, 0.9, 1.1).ball(0x7b6d57, 0.8, 0.1, 0.5, 0.8, 0.55, 0.7).build(),
  batuLava: () => new Bentuk().ball(0x55524f, 0, 0.4, 0, 1.5, 1.1, 1.2).ball(0x474543, 0.9, 0.1, 0.6, 0.8, 0.6, 0.7).build(),
};
export const ORANG = [
  orang(0xc8453a, 0x2b3a55, 0x1c1715), orang(0xf0ede4, 0x5a4a3a, 0x1c1715, { tangan: true }), orang(0x2f7f78, 0x23262e, 0xd8c7a0, { tas: 0x8a3b2c }), orang(0x3d6fb0, 0x8a7a60, 0x1c1715),
  orang(0xd99fae, 0x6d4d6d, 0xe8c9d0, { hijab: true }), orang(0x4b5f4a, 0x33402f, 0x86a08a, { hijab: true }), orang(0x37404f, 0x1f2530, 0x2b2f3b, { hijab: true, tangan: true }), orang(0xe6b53c, 0x2f5c8f, 0x1c1715, { anak: true }), orang(0xe06a8f, 0xf0e6d8, 0x2a1d18, { anak: true, tangan: true }),
];
export const HEWAN = {
  kudaCokelat: kuda(0x7a4b2c), kudaPutih: kuda(0xd9d4c8), kudaHitam: kuda(0x2f2a27),
  sapi: kaki4({ warna: 0xb07a48, perut: 0xd8b890, L: 1.9, H: 1.35, W: 0.62, badan: 0.72, leher: [0.35, 0.25], kepala: 0.36, moncong: 0.26, kaki: 0.09, tanduk: 0x3a332c }),
  kambing: kaki4({ warna: 0xe6dfd0, perut: 0x8a6a48, L: 0.95, H: 0.75, W: 0.34, badan: 0.4, leher: [0.16, 0.24], kepala: 0.2, moncong: 0.16, kaki: 0.05, ekor: 0.15, tanduk: 0x4a4036 }),
  gajah: kaki4({ warna: 0x7d7a78, L: 3.1, H: 2.5, W: 1.5, badan: 1.5, leher: [0.3, 0.3], kepala: 0.95, moncong: 0.1, kaki: 0.27, ekor: 1, gading: true, telinga: 0.5, hidung: true }),
  harimau: kaki4({ warna: 0xd07a2c, perut: 0xefe2cb, L: 1.7, H: 0.92, W: 0.44, badan: 0.46, leher: [0.2, 0.12], kepala: 0.32, moncong: 0.12, kaki: 0.09, ekor: 0.8, belang: 0x231a14 }),
  singa: kaki4({ warna: 0xc99a5a, L: 1.8, H: 1.05, W: 0.48, badan: 0.5, leher: [0.2, 0.2], kepala: 0.38, moncong: 0.14, kaki: 0.1, ekor: 0.9, surai: 0x7a4a24 }),
  rusa: kaki4({ warna: 0xb57a45, perut: 0xe6d2b2, L: 1.2, H: 1.0, W: 0.34, badan: 0.42, leher: [0.2, 0.5], kepala: 0.2, moncong: 0.18, kaki: 0.045, ekor: 0.15, tutul: 0xf2ead8, tanduk: 0x6a5238 }),
  zebra: kaki4({ warna: 0xeeeae0, L: 1.7, H: 1.35, W: 0.5, badan: 0.6, leher: [0.35, 0.55], kepala: 0.3, moncong: 0.26, kaki: 0.07, belang: 0x1d1b1a, surai: 0x1d1b1a }),
  unta: kaki4({ warna: 0xbf9560, L: 2.2, H: 1.95, W: 0.62, badan: 0.75, leher: [0.7, 0.75], kepala: 0.34, moncong: 0.3, kaki: 0.09, punuk: true }),
  kudaNil: kaki4({ warna: 0x7d6a6c, perut: 0xa9868a, L: 2.7, H: 1.4, W: 1.3, badan: 1.1, leher: [0.2, 0], kepala: 0.75, moncong: 0.5, kaki: 0.2, ekor: 0.3 }),
  beruang: kaki4({ warna: 0x231f1e, perut: 0x2b2524, L: 1.2, H: 0.85, W: 0.52, badan: 0.55, leher: [0.15, 0.08], kepala: 0.34, moncong: 0.14, kaki: 0.11, ekor: 0.08 }),
  orangutan: kera(0xa34f1f, 0x4a3227, 1.05), siamang: kera(0x1f1c1b, 0x3a302b, 0.8), monyet: kera(0x8a7a66, 0xc9a48a, 0.5),
  komodo: reptil(0x5d5846, 2.6), buaya: reptil(0x47503a, 3.4), kuraKura: () => new Bentuk().ball(0x5a5136, 0, 0.32, 0, 0.55, 0.34, 0.45, 1).ball(0x7a7355, 0.6, 0.25, 0, 0.16).build(),
  pelikan: burung(0xf1eee6, 0xdcd6c8, 0xe0a040, { leher: 0.45, kaki: 0.25, k: 1.5 }), kasuari: burung(0x1d1b1c, 0x141314, 0x3b6fa8, { leher: 0.7, kaki: 0.75, k: 1.5 }), kuntul: burung(0xf6f5f0, 0xeceae2, 0xd9a530, { leher: 0.4, kaki: 0.4 }), merak: burung(0x1f5e8c, 0x2f7a4c, 0x8a8a7a, { leher: 0.45, kaki: 0.35, k: 1.2 }),
  bebek: burung(0xe9dfcb, 0xc9b28c, 0xd98a3a, { leher: 0.16, kaki: 0.1, k: 0.62 }),
  penguin: () => new Bentuk().ball(0x1c2026, 0, 0.34, 0, 0.17, 0.34, 0.18, 1).ball(0xf3f1ea, 0.05, 0.32, 0, 0.15, 0.29, 0.15, 1).ball(0x1c2026, 0.02, 0.72, 0, 0.12, 0.12, 0.11).rod(0xd98a3a, [0.12, 0.71, 0], [0.24, 0.68, 0], 0.03, 0.01, 4).build(),
};
