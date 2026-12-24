/**
 * City icons with a builder of their own: churches, Masjid Syuhada, Museum Perjuangan, the 1 March monument
 * and the rectorate of UNY. Shapes are read from the photographs in docs/research/yogya-landmarks.md; footprints are OSM.
 */
const WHITE = 0xefece4, STONE = 0x6a6c6c, SILVER = 0xc3c8cc;

const cross = (B, F, u, v, y, h, tone = WHITE) => { B.box(tone, F, u, v, y, 0.3, h, 0.36); B.box(tone, F, u, v, y + h * 0.6, 0.3, 0.36, h * 0.6); };
/** Frame on a wall that looks along `F.u` turned by `turn`, `r` metres from F's origin. */
const wallOf = (k, F, u, v, turn = 0) => k.frame(...F.P(u, v), F.a + turn + Math.PI / 2);

/** Church: gabled or hipped wings on the footprint, tall windows, towers and an optional gable front. */
function church(k, b, p) {
  const { batch, frame, wallBox, front, wings, edges, offR } = k, B = batch(b.fid), o = wallBox(b.ring), E = p.eave, wall = p.wall ?? WHITE;
  B.prism(p.stone ?? STONE, [offR(b.ring, 0.12)], -0.15, 0.9); B.prism(wall, [b.ring], 0.9, E);
  for (const e of edges(b.ring, 4)) { const m = Math.max(1, Math.round(e.l / 4.2)), s = e.l / m; for (let i = 0; i < m; i++) { B.arch(0xd8d2c2, e.fr, (i + 0.5) * s, -0.05, 1.7, 1.7, E * 0.42, p.tip); B.arch('blue', e.fr, (i + 0.5) * s, -0.13, 1.8, 1.3, E * 0.42, p.tip); } }
  let top = E;
  for (const [u0, u1, v0, v1] of wings(o, [b.ring]) || [[o.u0, o.u1, o.v0, o.v1]]) {
    const long = u1 - u0 >= v1 - v0, hw = Math.min(u1 - u0, v1 - v0) / 2, L = Math.max(u1 - u0, v1 - v0) / 2, f = frame(...o.P((u0 + u1) / 2, (v0 + v1) / 2), o.a + (long ? 0 : Math.PI / 2)), y = E + hw * (p.pitch ?? 0.8);
    if (p.hip) B.hip(p.roofTone, f, -L - 0.8, L + 0.8, -hw - 0.8, hw + 0.8, E, y); else B.gable(p.roofTone, wall, f, -L, L, hw, E, y);
    top = Math.max(top, y);
  }
  for (const t of p.towers || []) {
    const F = frame(t.at[0], t.at[1], o.a), w = t.w, h = t.h; B.box(wall, F, 0, 0, -0.15, w, h + 0.15, w);
    for (let q = 0; q < 4; q++) { const g = wallOf(k, F, Math.cos(q * Math.PI / 2) * w / 2, Math.sin(q * Math.PI / 2) * w / 2, q * Math.PI / 2); for (let i = 0; i < 3; i++) B.pane(0x35383a, g, 0, -0.1, h - 1.2 - i * 0.95, w * 0.68, 0.5); if (t.slot) for (let i = 0; i < 9; i++) B.pane(0x35383a, g, 0, -0.1, 3 + i * (h - 8) / 9, 0.3, 0.7); }
    const c = t.cap ?? w * 0.6; B.hip(p.roofTone, F, -w / 2 - (t.over ?? 0.8), w / 2 + (t.over ?? 0.8), -w / 2 - (t.over ?? 0.8), w / 2 + (t.over ?? 0.8), h, h + c); cross(B, F, 0, 0, h + c - 0.2, 1.9); top = Math.max(top, h + c + 2);
  }
  const F = front(b.ring, p.face || [0, 1]); if (p.front) p.front(k, B, F, p, b);
  B.done(); k.FT[b.fid].top = top + 1;
}

/** Kidul Loji: rubble stone gable with a tall arched window, white shoulders and an arched canopy. */
function lojiFront(k, B, F) {
  const STN = 0x8b8b78, g = wallOf(k, F, 0.6, 0), out = [F.u[0], 0, F.u[1]], at = (u, v, y) => F.P3(u, v, y), poly = [[-8, 0], [-7.4, 6], [-5.4, 11], [-4.6, 19], [0, 23], [4.6, 19], [5.4, 11], [7.4, 6], [8, 0]];
  for (let i = 0; i < poly.length - 1; i++) {
    const [v0, y0] = poly[i], [v1, y1] = poly[i + 1], n = [F.v[0] * (y0 - y1), v1 - v0, F.v[1] * (y0 - y1)];
    B.tri(STN, at(0.6, 0, 0), at(0.6, v0, y0), at(0.6, v1, y1), out); B.quad(WHITE, at(1.1, v0, y0), at(1.1, v1, y1), at(-5, v1, y1), at(-5, v0, y0), n);
    if (y0 > 5 || y1 > 5) B.quad(WHITE, at(0.75, v0 * 1.06, y0 + 0.25), at(0.75, v1 * 1.06, y1 + 0.25), at(0.75, v1 * 0.94, y1 - 0.35), at(0.75, v0 * 0.94, y0 - 0.35), out);
  }
  B.arch(WHITE, g, 0, -0.08, 9.2, 4.4, 5.6); B.arch('blue', g, 0, -0.16, 9.5, 3.8, 5.3); for (const v of [-1, 0, 1]) B.box(0x2c3033, g, v, -0.18, 9.5, 0.1, 6.8, 0.06); for (const y of [11, 12.6, 14.2]) B.box(0x2c3033, g, 0, -0.18, y, 3.8, 0.1, 0.06);
  cross(B, F, 0.3, 0, 22.8, 2.6);
  B.box(WHITE, F, 4, 0, 5.2, 7.6, 0.4, 10); B.gable(0xe6e2d8, WHITE, F, -0.5, 7.2, 4.6, 5.5, 8.4, 0.5);
  for (const s of [-1, 1]) for (const u of [3, 6.8]) B.box(0xb08a6a, F, u, s * 3.8, -0.1, 0.9, 5.3, 0.9);
  B.arch(0x8c2f28, g, 0, -0.1, 0.9, 3, 2.2); for (const s of [-1, 1]) B.pane(0x8c2f28, g, s * 9.6, -0.1, 0.9, 1.8, 3);
}

/** Bintaran: a white barrel vault over the nave with rose windows, between low flat aisles. */
function bintaran(k, b) {
  const { batch, wallBox, front, frame, offR, edges } = k, B = batch(b.fid), F = front(b.ring, [0, -1]), R = 7, Y = 7.2, D = 35, N = 16, out = [F.u[0], 0, F.u[1]];
  B.prism(0x9c9a92, [offR(b.ring, 0.1)], -0.15, 0.6); B.prism(WHITE, [b.ring], 0.6, 5.2); B.prism(WHITE, [offR(b.ring, 0.35)], 5.0, 5.5, { under: true });
  for (const e of edges(b.ring, 8)) for (let i = 0, m = Math.round(e.l / 5); i < m; i++) { const [x, z] = e.fr.P((i + 0.5) * e.l / m, -0.1); rose(k, B, frame(x, z, e.fr.a), 3.4, 0.8); }
  B.box(WHITE, F, -D / 2 - 0.5, 0, 5, D, Y - 5, 2 * R);
  const at = (i, r, u) => { const t = Math.PI * i / N; return F.P3(u, -Math.cos(t) * r, Y + Math.sin(t) * r * 0.92); };
  for (let i = 0; i < N; i++) {
    const t = Math.PI * (i + 0.5) / N, n = [-Math.cos(t) * F.v[0], Math.sin(t), -Math.cos(t) * F.v[1]];
    B.quad(0xa8593e, at(i, R + 0.1, 0), at(i + 1, R + 0.1, 0), at(i + 1, R + 0.1, -D), at(i, R + 0.1, -D), n);
    B.quad(WHITE, at(i, R + 0.6, 0.5), at(i + 1, R + 0.6, 0.5), at(i + 1, R + 0.6, -1), at(i, R + 0.6, -1), n); B.quad(WHITE, at(i, R + 0.6, 0.5), at(i + 1, R + 0.6, 0.5), at(i + 1, R - 0.3, 0.5), at(i, R - 0.3, 0.5), out);
    for (const u of [0, -D]) B.tri(WHITE, F.P3(u, 0, Y), at(i, R, u), at(i + 1, R, u), u ? out.map(q => -q) : out);
    if (i % 2 && i > 1 && i < N - 1) { const c = t => F.P(0, -Math.cos(t) * (R - 0.8)), [x, z] = c(t); B.box(0x4a4a46, frame(x, z, F.a), 0.1, 0, Y + Math.sin(t) * (R - 0.8) * 0.92, 0.1, 0.3, 0.8); }
  }
  for (const v of [-3.4, 0, 3.4]) { const [x, z] = F.P(0.1, v); rose(k, B, frame(x, z, F.a + Math.PI / 2), 6.6, 1.05); cross(B, F, 0.15, v, 8.2, 0.9, 0x9a5a40); }
  B.box(WHITE, F, 1.4, 0, 3.6, 3, 0.4, 7); for (const s of [-1, 1]) B.box(WHITE, F, 2.6, s * 3, -0.1, 0.5, 3.8, 0.5); B.pane(0x5b3a28, wallOf(k, F, 0.1, 0), 0, -0.1, 0.6, 2.6, 2.7);
  for (const s of [-1, 1]) B.box(0xa86a48, frame(...F.P(-0.6, 0), F.a), 0, s * 0.7, Y + R * 0.92 + 0.5, 0.6, 2, 0.6); B.box(0xa86a48, F, -0.6, 0, Y + R * 0.92 + 2.4, 0.7, 0.6, 2.2); B.lathe(0x6b5a3a, ...F.P(-0.6, 0), Y + R * 0.92 + 1.2, [[0, 0.5], [0.8, 0.3], [1, 0.05]], 8);
  B.done(); k.FT[b.fid].top = 18; wallBox(b.ring);
}
/** Round pierced window on a wall frame, centre height y, radius r. */
function rose(k, B, g, y, r) {
  const P = (i, q, v) => { const t = i / 12 * Math.PI * 2; return g.P3(Math.cos(t) * q, v, y + Math.sin(t) * q); }, out = [-g.v[0], 0, -g.v[1]];
  for (let i = 0; i < 12; i++) { B.tri('warm', g.P3(0, -0.05, y), P(i, r, -0.05), P(i + 1, r, -0.05), out); if (i % 2) B.tri(WHITE, g.P3(0, -0.1, y), P(i + 0.2, r, -0.1), P(i + 0.8, r, -0.1), out); }
}

/** Masjid Syuhada: arcaded base, verandah roof, stepped white crown and a ribbed silver onion dome. */
function syuhada(k, b) {
  const { batch, wallBox, frame, edges, offR } = k, B = batch(b.fid), o = wallBox(b.ring), [x, z] = o.P((o.u0 + o.u1) / 2, (o.v0 + o.v1) / 2), F = frame(x, z, o.a), GOLD = 0xb98f2e;
  B.prism(0x33373a, [offR(b.ring, 0.1)], -0.15, 0.8); B.prism(WHITE, [b.ring], 0.8, 5); B.prism(WHITE, [offR(b.ring, 0.5)], 4.8, 5.2, { under: true });
  for (const e of edges(b.ring, 4)) k.face(B, e, 'arches', 0.9, 3.6, 1, { wall: WHITE, trim: GOLD, bay: 4.2, tip: 0.9 });
  const sides = [0, 1, 2, 3].map(q => q * Math.PI / 2);
  B.box(WHITE, F, 0, 0, 5, 22, 6.4, 22);
  for (const a of sides) { const g = wallOf(k, F, Math.cos(a) * 11, Math.sin(a) * 11, a); for (const u of [-7.6, -3.8, 0, 3.8, 7.6]) { B.arch(GOLD, g, u, -0.06, 5.4, 2, 2, 0.9); B.arch('warm', g, u, -0.14, 5.4, 1.5, 2, 0.9); } const h = wallOf(k, F, Math.cos(a) * 16.4, Math.sin(a) * 16.4, a); B.box(GOLD, h, 0, 0, 5.2, 32, 0.12, 0.12); B.box(GOLD, h, 0, 0, 6.1, 32, 0.12, 0.12); for (let i = -4; i <= 4; i++) B.box(GOLD, h, i * 4, 0, 5.2, 0.18, 3.7, 0.18); }
  B.frustum(0x4d7a62, F, 0, 0, 17.6, 17.6, 8.7, 11, 11, 10); B.box(WHITE, F, 0, 0, 11.2, 23, 0.5, 23);
  B.box(WHITE, F, 0, 0, 11.6, 15.5, 3, 15.5); B.box(WHITE, F, 0, 0, 14.4, 16.4, 0.4, 16.4);
  for (const a of sides) { const g = wallOf(k, F, Math.cos(a) * 7.75, Math.sin(a) * 7.75, a); for (let i = -3; i <= 3; i++) B.arch('warm', g, i * 2, -0.08, 12.1, 1, 1.1, 0.8); }
  B.drum(WHITE, x, z, 14.8, 2.8, 5.6, 5.4, 16); B.drum(WHITE, x, z, 17.5, 0.4, 6, 6, 16);
  const dome = (X, Z, y, s, seg) => B.lathe(SILVER, X, Z, y, [[0, 4.7], [0.9, 5.3], [2.4, 5.6], [4, 5.1], [5.6, 3.8], [6.9, 2.1], [7.9, 0.8], [9, 0.25], [11, 0.05]].map(q => q.map(t => t * s)), seg);
  dome(x, z, 17.9, 1, 28); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; B.box(0xa9afb4, frame(x, z, a), 5.45, 0, 19, 0.35, 2.6, 0.16); }
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const [X, Z] = F.P(s * 9.6, t * 9.6); B.drum(WHITE, X, Z, 11.6, 4.4, 0.9, 0.8, 10); B.drum(WHITE, X, Z, 15.9, 0.3, 1.3, 1.3, 10); dome(X, Z, 16.2, 0.24, 12); }
  B.done(); k.FT[b.fid].top = 30;
}

/** Museum Perjuangan: a round black and white drum under a wide disc roof with a stupa spire. */
function perjuangan(k, b) {
  const { batch, frame } = k, B = batch(b.fid), x = b.cx, z = b.cz, BLK = 0x20272f, W = 0xf1efe8, A = -Math.PI / 2;
  B.drum(0x8f8c84, x, z, -0.15, 0.75, 19.2, 19.2, 36); B.drum(BLK, x, z, 0.6, 4.4, 13.5, 13.5, 30); B.drum(W, x, z, 4.6, 0.9, 18.4, 18.4, 36); B.drum(BLK, x, z, 5.5, 4.6, 16.8, 16.8, 36);
  for (let i = 0; i < 36; i++) { const f = frame(x, z, (i + 0.5) / 36 * Math.PI * 2), g = k.frame(...f.P(16.95, 0), f.a + Math.PI / 2); B.pane(W, g, 0, -0.04, 7.2, 1.9, 1.9); B.pane(BLK, g, 0, -0.1, 7.45, 1.4, 1.4); }
  for (let i = 0; i < 18; i++) { const f = frame(x, z, (i + 0.5) / 18 * Math.PI * 2); B.box(W, f, 16.4, 0, 0.6, 1, 4.1, 0.55); B.box(W, f, 17.2, 0, 5.5, 0.25, 4.6, 0.3); }
  B.drum(W, x, z, 10, 0.9, 20.2, 20.6, 40); B.drum(0xa86550, x, z, 10.9, 2.2, 18.6, 5, 36);
  B.lathe(W, x, z, 12.6, [[0, 4.6], [0.7, 4.6], [0.71, 3.7], [1.6, 3.7], [1.61, 2.7], [2.4, 3], [4, 2.8], [5.2, 1.9], [5.6, 1.1], [6.4, 1.1], [6.41, 0.7], [12.4, 0.05]], 16);
  const F = frame(x, z, A); for (let i = 0; i < 5; i++) B.box(0xa9a69c, F, 17.6 + i * 0.5, 0, -0.15, 5, 0.75 - i * 0.14, 11);
  B.box(W, F, 17, 0, 4.4, 5, 0.6, 9); B.pane('warm', wallOf(k, F, 13.6, 0), 0, -0.1, 0.7, 5, 3.4);
  for (const s of [-1, 1]) B.box(BLK, F, 18, s * 7, -0.1, 4, 1.7, 2.4);
  B.done(); k.FT[b.fid].top = 26;
}

/** Monumen Serangan Umum 1 Maret: five bronze figures on a stepped base before a relief wall. */
function seranganUmum(k, b) {
  const { batch, frame, offR } = k, B = batch(b.fid), BR = 0x6e5436, F = frame(5257, 2007, Math.atan2(0.45, -0.9));
  B.prism(0x77787a, [b.ring], -0.15, 0.5); B.prism(0x5c5e60, [offR(b.ring, -1.4)], 0.5, 1.1); B.box(0x4a4c4e, F, 0, 0, 1, 5, 2.4, 9); B.box(0x5f6163, F, 0, 0, 3.4, 4.4, 0.4, 8.4); B.box(0x3f4143, F, -6.5, 0, 0.5, 0.8, 3, 16); B.pane(0x8a6a3e, wallOf(k, F, -6.08, 0), 0, -0.05, 1, 15, 2);
  [[-1, -2.8, 3.4], [0.9, -1.4, 3.7], [0.4, 0.2, 4.4], [0.9, 1.7, 3.7], [-1, 3, 3.4]].forEach(([u, v, h], i) => { // legs, coat, arms, head
    const f = frame(...F.P(u, v), F.a + (i - 2) * 0.12), y = 3.8; for (const s of [-1, 1]) B.box(BR, f, s * 0.22, s * 0.24, y, 0.42, h * 0.46, 0.38);
    B.box(BR, f, 0, 0, y + h * 0.42, 0.62, h * 0.4, 1); const [X, Z] = f.P(0, 0); B.lathe(BR, X, Z, y + h * 0.83, [[0, 0.2], [0.2, 0.32], [0.45, 0.3], [0.62, 0.08]], 8);
    B.box(BR, f, 0.45, 0.6, y + h * 0.6, 1, 0.26, 0.26); if (i === 2) B.box(BR, f, 0.1, -0.62, y + h * 0.75, 0.28, h * 0.5, 0.28); else B.box(BR, f, 0, -0.62, y + h * 0.4, 0.28, h * 0.4, 0.26); if (i === 1 || i === 3) B.box(0x4a3a28, f, 0.6, 0.2, y + h * 0.3, 0.12, h * 0.6, 0.12);
  });
  B.done(); k.FT[b.fid].top = 10;
}

/** UNY rectorate: cream galleries round a court, a gabled front with the seal, a steep hall roof and the clock tower. */
function rektoratUNY(k, b) {
  const T = 0xa34c2e, C = 0xece4cc, p = { floors: 3, fh: 4, wall: C, trim: 0xf4eedc, roofTone: T, facade: 'gallery', pitch: 0.6, over: 1.6, plinth: 0.6, face: [0, 1] };
  k.modern(b, p); const { batch, frame, sign } = k, B = batch(b.fid), F = frame(7719, -787, Math.PI / 2), f = frame(...F.P(7.1, 0), F.a + Math.PI / 2);
  for (const v of [-11, -5.5, 5.5, 11]) B.box(C, F, 6, v, -0.1, 1.2, 12.6, 1.4); for (const y of [4.4, 8.4, 12.2]) B.box(0xf4eedc, F, 2.5, 0, y, 9, 0.9, 25);
  B.pane('warm', f, 0, 6, 0.8, 9, 3.4); B.pane('warm', f, 0, 1.6, 5.6, 20, 2.4); B.box(0xf4eedc, F, 7, 0, 5.4, 0.3, 1, 24);
  B.gable(T, C, F, -9, 7, 13.4, 13.1, 20, 1.2); B.drum(0x4f6b5c, ...F.P(7.1, 0), 15.4, 0, 0.01, 0.01, 4);
  for (let i = 0; i < 16; i++) { const a = q => { const t = q / 16 * Math.PI * 2; return F.P3(7.12, Math.cos(t) * 1.3, 16 + Math.sin(t) * 1.3); }; B.tri(0x4f6b5c, F.P3(7.12, 0, 16), a(i), a(i + 1), [0, 0, 1]); }
  B.frustum(T, F, -21, 0, 13, 17, 15, 7, 9, 18.5); B.frustum(T, F, -21, 0, 7.4, 9.4, 18.5, 0.5, 5, 26);
  const M = frame(7704, -755, 0), R = 0x8f2b26; B.drum(R, 7704, -755, -0.1, 1.5, 10, 10, 28); B.drum(0x9d968a, 7704, -755, 1.4, 0.1, 9.4, 9.4, 28); B.drum(R, 7704, -755, 1.5, 0.9, 5, 5.8, 24); // clock tower on a red plinth
  for (const s of [-1, 1]) for (const t of [-1, 1]) B.box(0xf4f4f0, M, s * 1.5, t * 1.5, 1.5, 0.7, 23, 0.7); B.box('blue', M, 0, 0, 2.4, 2, 21, 2); for (const y of [2.4, 12, 22]) B.box(0xf4f4f0, M, 0, 0, y, 4, 1, 4); B.box(0xf4f4f0, M, 0, 0, 24.4, 4.4, 0.6, 4.4);
  B.done(); sign(b, frame(...F.P(7.2, 0), F.a), 'REKTORAT', 9.6, 0.85, { off: 0 }); k.FT[b.fid].top = 27;
}

/** Gate of Pura Pakualaman: a broad gabled gatehouse with white walls. Not in OSM; it spans the mapped path into the court. */
export function gerbangPakualaman(k) {
  const { frame, batch } = k, B = batch(-1), F = frame(6458, 1999, Math.PI / 2), E = 5, G = 0x3f6a55;
  for (const s of [-1, 1]) { B.box(WHITE, F, 0, s * 6.4, -0.1, 7, E + 0.1, 7); B.box(WHITE, F, 3.6, s * 3.2, -0.1, 0.8, E + 0.6, 1); for (const y of [0.4, 2]) B.box(G, F, 0, s * 9.95, y, 7.05, 0.12, 0.1); const f = frame(...F.P(4.6, s * 7.4), F.a); B.box(G, f, 0, 0, -0.1, 1.5, 2.3, 1.5); B.frustum(0x7d4637, f, 0, 0, 1.2, 1.2, 2.2, 0.1, 0.1, 3); }
  B.box(0xd9cfae, F, 0, 0, E - 0.7, 7, 0.8, 7.4); B.gable(0x8a4a38, 0xe9e2cc, F, -4.4, 4.4, 10, E + 0.1, 11, 1); B.box(G, F, 4.45, 0, E + 1, 0.12, 1, 6); B.box(0xc79a3a, F, 4.5, 0, 7.2, 0.12, 1.4, 2);
  B.done();
}

export const IKON_BUILD = { church, lojiFront, bintaran, syuhada, perjuangan, seranganUmum, rektoratUNY };
