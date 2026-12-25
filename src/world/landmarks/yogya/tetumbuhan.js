import { Bentuk } from './bentuk.js';

/** Plants that set these landscapes apart, one shared low-poly mesh each. Shapes follow photographs of the places. */
const leaf = (B, hex, base, dir, len, w, sag) => { // drooping blade in two halves, seen from both sides
  const [x, y, z] = base, [c, s] = dir, at = (t, k) => [x + c * len * t - s * w * k, y + sag * t * t * len + (1 - t) * t * len * 0.9, z + s * len * t + c * w * k];
  for (const [t0, t1, k0, k1] of [[0.04, 0.5, 0.35, 1], [0.5, 1, 1, 0.08]]) { const q = [at(t0, -k0), at(t0, k0), at(t1, k1), at(t1, -k1)]; B.quad(hex, ...q); B.quad(hex, q[3], q[2], q[1], q[0]); }
};

export const TUMBUHAN = {
  /** Broad-crowned hill forest tree. */
  pohon: () => new Bentuk().cyl(0x5a4634, 0, -1, 0, 5, 0.3, 0.2, 5).ball(0x47682f, 0, 6.4, 0, 3.3, 2.5, 3.1).ball(0x5a7c38, 1.6, 7.6, 0.8, 2.1, 1.7, 2.1).ball(0x3d5b2b, -1.5, 5.4, -1, 2.2, 1.7, 2.2).build(),
  /** Beringin (weeping fig) of the royal squares: thick trunk with hanging roots under a wide, low dome. */
  beringin: () => {
    const B = new Bentuk().cyl(0x6b5b49, 0, -0.5, 0, 4.6, 1.15, 0.8, 8);
    for (let i = 0; i < 9; i++) { const t = i / 9 * Math.PI * 2, r = 1.5 + (i % 3) * 0.5; B.rod(0x776753, [Math.cos(t) * r, -0.2, Math.sin(t) * r], [Math.cos(t) * r * 0.8, 5, Math.sin(t) * r * 0.8], 0.1); }
    for (const [c, x, y, z, r, h] of [[0x3c5a2c, 0, 7.4, 0, 6.6, 3.7], [0x4b6f33, 3.6, 7, 1.8, 4.2, 2.8], [0x44652f, -3.4, 6.8, 2.4, 4.3, 2.8], [0x4f7436, -2.2, 7.4, -3.4, 4.1, 2.9], [0x3f5f2d, 3, 6.7, -3, 4.1, 2.7], [0x587e3b, 0.4, 9.6, 0.3, 4.2, 2.3]]) B.ball(c, x, y, z, r, h, r);
    return B.build();
  },
  /** Coconut palm: leaning trunk, drooping fronds, nuts. */
  kelapa: () => {
    const B = new Bentuk(); let a = [0, -0.4, 0];
    for (let i = 1; i <= 4; i++) { const b = [0.13 * i * i, 2.5 * i, 0.04 * i * i]; B.rod(i % 2 ? 0x8a7a66 : 0x7b6c5a, a, b, 0.24 - i * 0.02, 0.22 - i * 0.02); a = b; }
    for (let i = 0; i < 11; i++) { const t = i / 11 * Math.PI * 2 + (i % 2) * 0.2; leaf(B, i % 3 ? 0x5f8536 : 0x7a9a40, a, [Math.cos(t), Math.sin(t)], 3.9 + (i % 3) * 0.4, 0.42, i % 2 ? -0.75 : -0.3); }
    for (const [x, z] of [[0.25, 0.1], [-0.2, 0.22], [0, -0.28]]) B.ball(0xb98a3c, a[0] + x, a[1] - 0.3, a[2] + z, 0.2);
    return B.build();
  },
  /** Pandan laut: stilt roots and stiff rosettes, the tree beside the horse carts at Parangtritis. */
  pandan: () => {
    const B = new Bentuk();
    for (let i = 0; i < 4; i++) { const t = i * 1.57; B.rod(0x8b7d68, [Math.cos(t) * 0.7, -0.2, Math.sin(t) * 0.7], [0, 1.3, 0], 0.07); }
    B.rod(0x85765f, [0, 1.2, 0], [0, 2.5, 0], 0.16);
    for (const [x, y, z, r] of [[0, 3, 0, 1.5], [1.2, 2.5, 0.5, 1.2], [-1, 2.6, -0.7, 1.2]]) {
      B.rod(0x85765f, [0, 2.2, 0], [x, y - 0.1, z], 0.1);
      for (let i = 0; i < 9; i++) { const t = i / 9 * Math.PI * 2 + x; leaf(B, i % 2 ? 0x4f7a3a : 0x6d9147, [x, y, z], [Math.cos(t), Math.sin(t)], r, 0.12, i % 3 ? -0.5 : 0.25); }
    }
    return B.build();
  },
  /** Cemara udang (Casuarina), planted along the Bantul coast. */
  cemara: () => new Bentuk().cyl(0x5c4a3b, 0, -0.5, 0, 6.5, 0.2, 0.08, 5).ball(0x5b7350, 0, 3.2, 0, 1.9, 1.3, 1.8).ball(0x6b8259, 0.3, 4.8, 0.2, 1.5, 1.2, 1.5).ball(0x5b7350, -0.1, 6.3, 0, 1, 1.2, 1).ball(0x738b5f, 0, 7.6, 0, 0.5, 0.9, 0.5).build(),
  /** Tall bare-trunked pine of Mangunan and Becici. */
  pinus: () => {
    const B = new Bentuk().cyl(0x6d4a35, 0, -1, 0, 19, 0.24, 0.09, 5);
    for (const [y, r, h, c] of [[10.5, 2.1, 2.6, 0x3e5f38], [12.7, 1.9, 2.6, 0x4a6c40], [14.8, 1.5, 2.5, 0x3e5f38], [16.6, 1, 2.6, 0x55784a]]) B.cyl(c, 0, y, 0, h, r, 0.12, 6);
    return B.build();
  },
  /** Low scrub of karst caps and dunes. */
  semak: () => new Bentuk().ball(0x5c7a38, 0, 0.5, 0, 1.4, 0.85, 1.2).ball(0x6f8c42, 0.9, 0.4, 0.6, 0.9, 0.6, 0.9).ball(0x4b6830, -0.7, 0.4, -0.6, 0.9, 0.6, 0.8).build(),
  /** Dry grass tuft of the dunes. */
  rumput: () => { const B = new Bentuk(); for (let i = 0; i < 7; i++) { const t = i * 0.9; leaf(B, i % 2 ? 0x9a9a55 : 0x7f8d48, [0, 0, 0], [Math.cos(t), Math.sin(t)], 0.9, 0.08, 0.2); } return B.build(); },
  /** Frangipani beside temples and graves: grey forked trunk, open crown with white flowers. */
  kamboja: () => {
    const B = new Bentuk().rod(0x8d8375, [0, -0.3, 0], [0.1, 1.4, 0], 0.22, 0.17);
    for (const [x, y, z] of [[1.3, 3, 0.4], [-1.1, 3.1, 0.7], [0.1, 3.4, -1.2]]) { B.rod(0x978c7d, [0.1, 1.3, 0], [x, y, z], 0.13, 0.08); B.ball(0x5e8240, x, y + 0.35, z, 1.15, 0.55, 1.1); B.ball(0xf4efdc, x + 0.3, y + 0.85, z, 0.28, 0.16, 0.28); B.ball(0xf4efdc, x - 0.5, y + 0.75, z + 0.4, 0.22, 0.14, 0.22); }
    return B.build();
  },
  /** Rice in the field, as one low tuft row. */
  padi: () => new Bentuk().box(0x8fae45, 0, 0, 0, 3.4, 0.5, 0.5).box(0x7fa23c, 0, 0, 1.1, 3.4, 0.45, 0.5).build(),
};
