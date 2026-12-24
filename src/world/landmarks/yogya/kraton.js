/**
 * Kraton Ngayogyakarta: halls, verandah houses, gatehouses and the raised terrace of Siti Hinggil.
 * Footprints are OSM. Names not in OSM come from the written order of the courts (docs/research/yogya-landmarks.md).
 */
const RED = 0xb4472f, WHITE = 0xf0ede4, GREEN = 0x1f4d3a, CLAY = 0x743c26, SHINGLE = 0x4a4948;
const pav = (h, extra = {}) => ({ h, roof: 'joglo', open: true, plinth: 0.7, grid: 4.4, trim: 'green', tone: 'sirap', hips: RED, ...extra });
const house = (extra = {}) => ({ build: 'house', h: 8, floors: 1, fh: 4.1, plinth: 0.7, wall: WHITE, trim: 0xe3dcc8, post: GREEN, rail: GREEN, railFrom: 9, facade: 'gallery', depth: 1.7, bay: 3.6, roofTone: CLAY, pitch: 0.72, rise: 6, over: 1.3, ...extra });

/** Rows for yogya-kit's `hall`; the first five replace plainer rows of YOGYA_HALLS. */
export const KRATON_HALLS = {
  w337344682: pav(9.5, { n: 'Bangsal Siti Hinggil', plinth: 1.6 }),
  w337344683: { n: 'Tratag Siti Hinggil', h: 10.5, roof: 'limasan', open: true, plinth: 1.5, grid: 4.8, trim: 'green', tone: 'sirap', hips: RED, terrace: [0, -1] },
  w337344702: pav(11, { n: 'Bangsal Srimanganti', plinth: 0.8 }),
  w337344710: pav(12.5, { n: 'Bangsal Kencana', plinth: 0.9, trim: 'gold', grid: 4.8 }),
  w337344709: { n: 'Dalem Prabayeksa', h: 12.5, roof: 'limasan', plinth: 1, trim: 'gold', tone: 'sirap', hips: RED },
  w337344684: pav(9.5, { plinth: 1.6 }),
  w337344692: pav(11.5, { n: 'Bangsal Ponconiti', plinth: 0.8 }),
  w337344703: pav(10, { trim: 'red' }),
  w337344704: { h: 9, roof: 'limasan', plinth: 0.7, trim: 'green', tone: 'genteng', hips: RED },
  w337344712: pav(8.5),
  w338498647: pav(11, { n: 'Bangsal Kemagangan', trim: 'red' }),
  w338498055: pav(9.5, { n: 'Museum Sri Sultan Hamengkubuwono IX', t: 'museum', glass: true, plinth: 1 }),
  w337341516: { h: 7.4, roof: 'limasan', open: true, plinth: 0.4, grid: 4.4, trim: 'green', tone: 'sirap', hips: RED },
  w337341517: { h: 7.4, roof: 'limasan', open: true, plinth: 0.4, grid: 4.4, trim: 'green', tone: 'sirap', hips: RED },
  w337341758: pav(5.6, { plinth: 0.5, grid: 3 }), w337341759: pav(5.6, { plinth: 0.5, grid: 3 }),
  w337341760: pav(5.4, { plinth: 0.4, grid: 3 }), w337341762: pav(5.4, { plinth: 0.4, grid: 3 }),
};

export const KRATON_HOUSES = {
  ...Object.fromEntries(['w337341766', 'w337344681', 'w337344685', 'w337344686', 'w337344687', 'w337344688', 'w337344705', 'w337344706', 'w610350319', 'w610350321', 'w1147827338', 'w1147827339',
    'w610350316', 'w610354222', 'w338498649', 'w338498059', 'w338498056', 'w338498058', 'w1147827341', 'w1147827337', 'w610353103', 'w314228738'].map(id => [id, house()])),
  w337344708: house({ roofTone: SHINGLE }),
  w337344713: house({ n: 'Bangsal Manis', roofTone: SHINGLE, open: true, h: 9, fh: 4.4 }),
  w122965970: house({ n: 'Museum Kereta Karaton (Wahanarata)', t: 'museum', roofTone: SHINGLE, wall: 0xf2f0ea }),
  w337344691: { build: 'regol', h: 8 }, w337344697: { n: 'Regol Srimanganti', build: 'regol', h: 8.5 }, w338500488: { build: 'regol', h: 7.5 }, w338500489: { build: 'regol', h: 7.5 },
  w1249482374: { n: 'Bangsal Mandalasana', build: 'mandalasana', h: 6.5 },
};

/** Gatehouse: white piers and wall, dark roof with red ridges and green doors, open north to south. */
function regolAt(B, F, U, V, h) {
  const e = h * 0.56;
  for (const s of [-1, 1]) { B.box(WHITE, F, 0, s * (V - V * 0.24), -0.1, 1.1, e, V * 0.48); B.box(WHITE, F, 0, s * (V + 0.4), -0.1, 1.5, e + 0.5, 1.2); B.box(WHITE, F, 0, s * (V + 0.4), e + 0.4, 1.8, 0.3, 1.5); for (const u of [-U + 0.4, U - 0.4]) B.box(GREEN, F, u, s * (V * 0.52), 0.2, 0.3, e - 0.2, 0.3); B.box(GREEN, F, s * 0.2, s * V * 0.36, 0.1, 0.16, e * 0.8, V * 0.3); }
  B.box(WHITE, F, 0, 0, e - 0.7, 1, 0.9, V * 1.1); B.box(0xc79a3a, F, 0.62, 0, e - 0.4, 0.1, 0.5, 1.2);
  B.frustum(SHINGLE, F, 0, 0, U + 1, V + 0.9, e, 0.15, V * 0.55, h); B.box(RED, F, 0, 0, h - 0.1, 0.35, 0.35, V * 1.15 + 0.4); B.box(0xb4472f, F, 0, 0, e - 0.16, 2 * U + 2.1, 0.18, 2 * V + 1.9);
}

function mandalasana(k, b) {
  const B = k.batch(b.fid), x = b.cx, z = b.cz, R = 3.5;
  B.drum(0xd8d2c4, x, z, -0.1, 0.9, R + 0.4, R + 0.4, 8); B.drum(0xb98f4a, x, z, 4, 0.5, R + 0.2, R + 0.2, 8);
  for (let i = 0; i < 8; i++) { const F = k.frame(x, z, i * Math.PI / 4 + Math.PI / 8); B.box(GREEN, F, R - 0.1, 0, 0.8, 0.22, 3.4, 0.22); B.box(0x9fc0b0, F, R - 0.25, 1.3, 3.1, 0.08, 0.9, 2.4); B.box(GREEN, F, R - 0.2, 1.3, 1.6, 0.08, 0.1, 2.6); }
  B.lathe(SHINGLE, x, z, 4.5, [[0, R + 1.2], [0.9, R - 0.6], [2, 0.3]], 8); B.lathe(0xc79a3a, x, z, 6.4, [[0, 0.3], [0.4, 0.35], [1.2, 0.04]], 8); B.done(); k.FT[b.fid].top = 8;
}

export function buildKraton(k, b, p) {
  if (p.build === 'house') { k.modern(b, p); return; }
  if (p.build === 'mandalasana') { mandalasana(k, b); return; }
  const o = k.wallBox(b.ring), ns = Math.abs(o.u[1]) > Math.abs(o.u[0]), F = k.frame(...o.P((o.u0 + o.u1) / 2, (o.v0 + o.v1) / 2), o.a + (ns ? 0 : Math.PI / 2)), B = k.batch(b.fid);
  regolAt(B, F, (ns ? o.L : o.W) / 2, (ns ? o.W : o.L) / 2, p.h); B.done(); k.FT[b.fid].top = p.h + 1;
}

/** Regol Donopratopo with its two silver guardians. Not in OSM: placed between the Srimanganti and Kedhaton courts. */
export function donopratopo(k) {
  const B = k.batch(-1), F = k.frame(5130.5, 2704.5, Math.PI / 2 + 0.14), V = 4.2; regolAt(B, F, 3, V, 8.6);
  for (const s of [-1, 1]) B.box(WHITE, F, 0, s * 6.6, -0.1, 0.5, 3.6, 3);
  for (const s of [-1, 1]) { const f = k.frame(...F.P(-4.6, s * 3.2), F.a), C = 0xb9bdc0, [x, z] = f.P(0, 0); B.box(0x6a6c6c, f, 0, 0, -0.1, 1.5, 0.9, 1.5); B.lathe(C, x, z, 0.8, [[0, 0.62], [0.5, 0.7], [1.1, 0.5], [1.5, 0.56], [1.75, 0.2], [1.8, 0.33], [2.2, 0.36], [2.55, 0.1]], 10); B.box(C, f, -0.55, 0, 1, 0.5, 0.35, 1.1); B.box(C, f, -0.6, s * 0.55, 0.8, 0.18, 1.3, 0.18); }
  B.done();
}

/** White retaining wall, openwork parapet and the wide north stair of Siti Hinggil. */
export function terrace(k, b, dir) {
  const B = k.batch(b.fid), rg = k.offR(b.ring, 1.4), top = 1.5, F = k.front(rg, dir), gap = 5;
  for (const e of k.edges(rg, 1)) {
    const own = Math.abs(e.n[0] - F.n[0]) + Math.abs(e.n[1] - F.n[1]) < 0.2 && Math.abs((F.cx - e.a[0]) * e.n[0] + (F.cz - e.a[1]) * e.n[1]) < 0.5;
    B.box(WHITE, e.fr, e.l / 2, 0.2, -0.15, e.l, top + 0.15, 0.4);
    const n = Math.max(1, Math.round(e.l / 1.1)), s = e.l / n;
    for (let i = 0; i <= n; i++) if (!own || Math.abs(i * s - e.l / 2) > gap) B.box(WHITE, e.fr, i * s, 0.2, top, i % 4 ? 0.45 : 0.75, i % 4 ? 1 : 1.5, i % 4 ? 0.3 : 0.6);
    for (const [a, c] of own ? [[0, e.l / 2 - gap], [e.l / 2 + gap, e.l]] : [[0, e.l]]) B.box(WHITE, e.fr, (a + c) / 2, 0.2, top + 0.9, c - a, 0.22, 0.45);
  }
  for (let i = 0; i < 8; i++) B.box(0x9c7a58, F, 0.3 + i * 0.42, 0, -0.1, 0.46, top + 0.1 - i * 0.18, 9);
  for (const s of [-1, 1]) { B.box(WHITE, F, 2, s * 5.2, -0.1, 5, 3.4, 1); B.box(WHITE, F, 2, s * 5.2, 3.2, 5.4, 0.3, 1.4); for (const [u, v] of [[4.3, 5.2]]) { B.box(0x2c3033, F, u, s * v, 3.5, 0.14, 1.2, 0.14); B.box(0x2c3033, F, u, s * v, 4.6, 0.5, 0.7, 0.5); } }
  const E = 6.4; for (const s of [-1, 1]) for (const u of [-1, 3]) B.box(GREEN, F, u, s * 3.6, 1.2, 0.35, E - 1.2, 0.35); // lantern-roofed porch over the stair
  B.box(0xe9e2cc, F, 1, 0, E - 0.4, 5.4, 0.5, 8.6); B.frustum(SHINGLE, F, 1, 0, 3.6, 5.2, E, 1.4, 2.2, 8.2); B.box(GREEN, F, 1, 0, 8.1, 2.4, 1.2, 3.8); B.box(0xcfe0c8, F, 1, 0, 8.35, 2.5, 0.6, 3); B.gable(SHINGLE, GREEN, F, -0.3, 2.3, 2, 9.2, 10.8, 0.5); B.done();
}
