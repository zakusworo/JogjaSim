/**
 * Universitas Gadjah Mada buildings that need a builder of their own.
 * Shapes are read from the photographs listed in docs/research/yogya-landmarks.md; footprints are OSM.
 */
const TILE = 0x7a3a30, FASCIA = 0xa8432f, SLATE = 0x5e6b78, IVORY = 0xe9e3d3, STONE = 0x595c5e;

/** Grha Sabha Pramana: broad low roof, steep central roof, porch and the grand stair to the field. */
function grha(k, b) {
  const { frame, batch, sign } = k, B = batch(b.fid), F = frame(6639, -1384.5, Math.atan2(0.96, -0.281)), P = 4.2, E = 9.6, cu = -31.5;
  B.prism(STONE, [k.offR(b.ring, 1.4)], -0.15, P);
  B.box(IVORY, F, cu, 0, P, 50, E - P, 84); B.box(IVORY, F, cu, 0, P, 38, E - P, 94);
  for (const s of [-1, 1]) {
    const f = frame(...F.P(s > 0 ? -6.5 : -56.5, 0), F.a + (s > 0 ? Math.PI / 2 : -Math.PI / 2));
    for (let i = -5; i <= 5; i++) if (s < 0 || Math.abs(i) > 1) { B.pane(0xcfc4a8, f, i * 7.4, -0.06, P + 1.6, 5.6, 2.6); B.pane('warm', f, i * 7.4, -0.14, P + 1.8, 5.2, 2.2); }
    const g = frame(...F.P(cu, s * 47), F.a + (s > 0 ? Math.PI : 0));
    for (let i = -2; i <= 2; i++) B.pane('warm', g, i * 7, -0.12, P + 1, 4.6, 3);
  }
  for (let i = -6; i <= 6; i++) for (const u of [-1.5, -61.5]) if (Math.abs(i) > (u > -9 ? 1 : 0) || u < -9) B.box(SLATE, F, u, i * 7.6, P, 0.9, E - P, 0.9);
  for (let i = -3; i <= 3; i++) for (const v of [-50, 50]) B.box(SLATE, F, cu + i * 8, v, P, 0.9, E - P, 0.9);
  B.box(FASCIA, F, cu, 0, E - 0.2, 69, 0.9, 109);
  B.frustum(TILE, F, cu, 0, 34.6, 54.6, E + 0.7, 17, 25, 16);
  B.box(FASCIA, F, cu, 0, 16, 34.5, 0.7, 50.5);
  B.frustum(TILE, F, cu, 0, 17.6, 25.6, 16.7, 1.6, 12.5, 31);
  B.box(FASCIA, F, cu, 0, 30.9, 3.4, 0.5, 25.4);
  for (const s of [-1, 1]) B.box(FASCIA, F, cu, s * 12.6, 31.2, 0.7, 1.5, 0.7);
  // Porch
  for (const s of [-1, 1]) for (const u of [2, 10, 17.5]) { B.box(SLATE, F, u, s * 12, P, 1.5, 9, 1.5); B.box(SLATE, F, u, s * 12, 12, 2.4, 1.2, 2.4); }
  B.box(IVORY, F, 8, 0, 11.4, 22, 1.8, 25); B.box(FASCIA, F, 6, 0, 13.2, 31, 0.8, 32);
  B.hip(TILE, F, -10, 22, -16.5, 16.5, 14, 19.5);
  B.pane('warm', frame(...F.P(-6.4, 0), F.a + Math.PI / 2), 0, -0.2, P + 0.2, 20, 5);
  // Stair: pale steps between red flights
  for (let i = 0; i < 14; i++) { const y = P * (1 - i / 14); B.box(0xbdb6a6, F, 21 + i * 0.95, 0, -0.15, 1, y + 0.15, 66); for (const v of [-24, 0, 24]) B.box(0x8c3b30, F, 21 + i * 0.95, v, -0.1, 1.06, y + 0.14, v ? 5 : 9); }
  B.box(0x2b2d30, F, 20.4, 0, P, 0.6, 1.7, 26);
  B.done(); sign(b, frame(...F.P(20.75, 0), F.a), 'GRHA SABHA PRAMANA', P + 0.55, 1.05, { off: 0 });
  k.FT[b.fid].top = 32;
}

/** Masjid Kampus: one wide tiled pyramid, a glazed lantern and a gold and slate cap. */
function masjidKampus(k, b) {
  const { wallBox, batch, front, frame } = k, B = batch(b.fid), o = wallBox(b.ring), cu = (o.u0 + o.u1) / 2, cv = (o.v0 + o.v1) / 2, U = o.L / 2, V = o.W / 2, tile = 0x96452c, S = Math.min(U, V);
  B.prism(STONE, [k.offR(b.ring, 0.6)], -0.15, 0.7); B.prism(IVORY, [k.offR(b.ring, -1.6)], 0.7, 5);
  for (const e of k.edges(k.offR(b.ring, -1.6), 5)) k.face(B, e, 'arches', 0.7, 4, 1, { wall: IVORY, trim: 0xb8a47c, bay: 4.4 });
  for (const [a, y, c, t] of [[2.4, 4.7, 0.9, 5.8], [1.5, 6.1, 0, 7.2], [0.6, 7.5, null, 17.6]]) { B.box(0xe8e2d2, o, cu, cv, y - 0.3, 2 * (U + a) - 0.3, 0.3, 2 * (V + a) - 0.3); B.frustum(tile, o, cu, cv, U + a, V + a, y, c === null ? U - S + 6 : U + c, c === null ? V - S + 6 : V + c, t); }
  const [x, z] = o.P(cu, cv);
  B.drum(IVORY, x, z, 17.4, 0.8, 7.6, 7.6, 8); B.drum('warm', x, z, 18.2, 2.6, 5.6, 5.6, 8); B.drum(IVORY, x, z, 20.8, 0.5, 8.6, 8.6, 8);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; B.box(IVORY, frame(x, z, a), 5.7, 0, 18.2, 0.9, 2.6, 0.9); }
  const N = 24; for (let i = 0; i < N; i++) { const p = (j, r, y) => [x + Math.cos(j / N * 2 * Math.PI) * r, y, z + Math.sin(j / N * 2 * Math.PI) * r]; B.tri(i % 3 === 1 ? 0x4a525c : 0xd6a838, p(i, 8.8, 21.3), p(i + 1, 8.8, 21.3), [x, 30.5, z], [0, 1, 0]); }
  B.lathe(0xd6a838, x, z, 30, [[0, 0.5], [0.8, 0.7], [1.6, 0.2], [3.4, 0.04]], 8);
  const F = front(b.ring, [0.9, 0.45]), g = frame(...F.P(4.4, 0), F.a + Math.PI / 2); // entrance towards the pool
  B.box(0xddd5c0, F, 1, 0, -0.15, 6.8, 8.6, 21); B.box(0xc9bb98, F, 1.2, 0, 8.45, 7.4, 0.7, 21.8);
  for (const s of [-1, 1]) B.pane(0x8f8a7c, g, s * 8, -0.06, 1, 4, 6); // rubble stone panels
  for (const u of [-3.8, 0, 3.8]) { B.arch(0xe9e3d3, g, u, -0.06, 0.4, 3.2, 3.9); B.arch(0x7c2f28, g, u, -0.14, 0.4, 2.6, 3.9); }
  for (let i = 0; i < 4; i++) B.box(0x9d948a, F, 5 + i * 0.5, 0, -0.15, 0.55, 0.6 - i * 0.14, 16);
  B.done(); k.FT[b.fid].top = 34;
}

/** The mosque's free-standing minaret; its height is the OSM value. */
function minaret(k, b) {
  const B = k.batch(b.fid), x = b.cx, z = b.cz, Y = 0xe3cf8f, N = 0x3b4a66;
  B.prism(IVORY, [k.offR(b.ring, -0.8)], -0.15, 5.4); for (const e of k.edges(k.offR(b.ring, -0.8), 2)) k.face(B, e, 'arches', 0, 5, 1, { wall: IVORY, trim: 0xb8a47c, bay: 4 });
  B.geom(0x96452c, k.LK.polyLimasan(k.offR(b.ring, 0.8), 5.4, 2.6, 0.1, 3.4, 2));
  B.lathe(Y, x, z, 7, [[0, 3], [13, 2.6]], 8); B.drum(N, x, z, 20, 1.6, 2.7, 4.2, 16); B.drum(0xf0ead8, x, z, 21.6, 0.9, 4.2, 4.2, 16);
  B.lathe(Y, x, z, 22.5, [[0, 2.3], [21, 2.1]], 16); for (let i = 0; i < 9; i++) B.drum(0xd0b768, x, z, 24 + i * 2.2, 0.3, 2.45, 2.45, 16);
  for (let i = 0; i < 3; i++) B.drum(i % 2 ? N : 0xf0ead8, x, z, 43.5 + i * 1.3, 0.9, 3 + i * 0.35, 3 + i * 0.35, 16);
  B.drum(Y, x, z, 47.4, 3, 2, 2, 16); B.lathe(0xd6a838, x, z, 50.4, [[0, 2.6], [6.5, 0.4], [b.r.h - 50.4, 0.05]], 16);
  B.done(); k.FT[b.fid].top = b.r.h;
}

/** Pertamina Tower (FEB): two joined cylinders, white bands and a dark stone spine over the drive-through. */
function pertamina(k, b) {
  const { batch, offR, frame, sign } = k, B = batch(b.fid), g = 7.6, fh = 3.3, n = 8, T = g + n * fh, W = 0xeef0ee;
  B.prism(0x4c4f52, [b.ring], -0.15, g); B.prism(W, [offR(b.ring, 0.5)], g - 0.5, g + 0.5, { under: true });
  B.prism('blue', [offR(b.ring, -0.55)], g, T, { cap: false });
  for (let i = 0; i < n; i++) { const y = g + i * fh; B.prism(W, [offR(b.ring, 0.1)], y + 0.1, y + 1.25, { under: true }); B.prism(W, [offR(b.ring, 0.75)], y + fh - 0.35, y + fh - 0.05, { under: true }); }
  for (const e of k.edges(b.ring, 0.5)) B.box(0xdfe3e4, e.fr, 0, 0.45, g, 0.18, T - g, 0.18);
  B.prism(W, [offR(b.ring, -1.2)], T, T + 3.2); B.prism('blue', [offR(b.ring, -1.05)], T + 1, T + 2.2, { cap: false }); B.prism(W, [offR(b.ring, 0.4)], T + 3.2, T + 3.8, { under: true });
  const F = frame(6817.6, -1296.4, Math.atan2(0.96, -0.28)), f = frame(...F.P(2.62, 0), F.a + Math.PI / 2);
  B.box(0x3c4044, F, 0, 0, 0, 5, T - 1.5, 5.4); for (let i = 1; i < n * 2; i++) B.box(W, F, 2.6, 0, g + i * fh / 2, 0.5, 0.35, 4.2);
  B.box(0x55585a, F, 1, 0, 0, 8, g - 1.2, 11); B.pane(0x17191b, frame(...F.P(5.02, 0), F.a + Math.PI / 2), 0, -0.05, 0, 6.6, 4); B.box(W, F, 5.2, 0, 4.4, 0.4, 1.3, 9);
  B.pane('blue', f, 0, -0.1, g, 3.6, 2.2);
  B.done(); sign(b, frame(...F.P(5.42, 0), F.a), 'PERTAMINA TOWER', 4.7, 0.62, { off: 0, col: 'dark' });
  k.FT[b.fid].top = T + 4.5;
}

/** Fakultas Ilmu Budaya: two long wings whose heads towards the field carry pyramid roofs. */
function fib(k, b) {
  const p = { floors: 5, fh: 3.6, wall: 0xece7dc, trim: 0xf5f3ec, roofTone: 0x7a3e2b, facade: 'ribbon', roof: 'flat', bare: true, base: 1, lip: 0.8 };
  k.modern(b, p); const B = k.batch(b.fid), top = 0.45 + 5 * 3.6;
  for (const [x, z] of [[6727.5, -1282.5], [6719, -1249.5]]) { // west end of each wing
    const F = k.frame(x, z, Math.atan2(0.281, 0.96)); B.box(p.wall, F, 0, 0, top - 0.5, 17, 4, 19.6); B.box(p.trim, F, 0, 0, top + 3.3, 19.6, 0.5, 22);
    for (const [a, r, w] of [[Math.PI, 8.55, 19.6], [Math.PI / 2, 9.85, 17], [-Math.PI / 2, 9.85, 17]]) { const g = k.frame(...F.P(a === Math.PI ? -r : 0, a === Math.PI ? 0 : Math.sign(a) * r), F.a + a + Math.PI / 2); B.pane(0xa85f48, g, 0, -0.42, 4.4, w * 0.34, top - 3); for (let i = 0; i < 5; i++) B.pane('warm', g, 0, -0.5, 5 + i * 3.5, w * 0.16, 2); }
    B.hip(p.roofTone, F, -9.8, 9.8, -11, 11, top + 3.8, top + 9.6);
  }
  B.done(); k.FT[b.fid].top = top + 10;
}

export const UGM_BUILD = { grha, masjidKampus, minaret, pertamina, fib };
