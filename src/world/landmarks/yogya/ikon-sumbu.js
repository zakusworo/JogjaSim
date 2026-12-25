import * as THREE from 'three';

/**
 * Icons of the old royal city and of the street that leads to it: Panggung Krapyak, the city gates, Taman Sari,
 * the Mandala Krida stadium, the Beringharjo front and the gates of Ketandan and Taman Pintar.
 * Every shape is read from a photograph listed in docs/research/yogya-landmarks.md. Footprints stay as OSM maps them.
 *
 * Frames follow the toolkit: on an edge frame, negative v points out of the building.
 */
const WHITE = 0xf1ede3, CREAM = 0xe2d6bd, DARK = 0x1c1a17, STONE = 0x77736b, GOLD = 0xc79a3a;

/** Outline of an opening in (u, y): `h` to the springing, then a round head; tip > 0 raises it to an ogee, null keeps it flat. */
const lubang = ({ u, y, w, h, tip = 0 }, n = 8) => {
  const r = w / 2, p = [[u - r, y], [u + r, y], [u + r, y + h]];
  if (tip === null) return [...p, [u - r, y + h]];
  for (let i = 1; i < n; i++) { const t = Math.PI * i / n; p.push([u + Math.cos(t) * r, y + h + Math.sin(t) * r + tip * Math.max(0, 1 - Math.abs(Math.cos(t)) * 1.8)]); }
  return [...p, [u - r, y + h]];
};

/**
 * Upright slab with a free outline and real openings, from depth v0 (front) to v1 (back) of frame F.
 * lean: metres that the front face steps back per metre of height. closed: a dark wall stands in each opening at v1.
 */
function lempeng(B, key, F, outline, v0, v1, holes = [], { lean = 0, closed = false, reveal = key, back = true, base = outline[0][1] } = {}) {
  const V = q => new THREE.Vector2(q[0], q[1]), H = holes.map(q => (Array.isArray(q) ? q : lubang(q))), all = [outline, ...H].flat(), out = [-F.v[0], 0, -F.v[1]], inn = out.map(q => -q);
  const f = ([u, y]) => F.P3(u, v0 + lean * (y - base), y), b = ([u, y]) => F.P3(u, v1, y);
  for (const t of THREE.ShapeUtils.triangulateShape(outline.map(V), H.map(h => h.map(V)))) { B.tri(key, ...t.map(i => f(all[i])), out); if (back) B.tri(key, ...t.map(i => b(all[i])), inn); }
  const rim = (p, tone, s) => p.forEach((q, i) => { const r = p[(i + 1) % p.length], du = r[0] - q[0], dy = r[1] - q[1]; B.quad(tone, f(q), f(r), b(r), b(q), [F.u[0] * dy * s, -du * s, F.u[1] * dy * s]); });
  if (back) rim(outline, key, 1);
  for (const h of H) { rim(h, reveal, -1); if (closed) for (const t of THREE.ShapeUtils.triangulateShape(h.map(V), [])) B.tri(DARK, ...t.map(i => b(h[i])), out); }
}
/** Mirrors the right half of an outline (from the foot up to the middle) into a closed one. */
const setangkup = right => [...right, ...right.filter(q => q[0] > 0.001).map(q => [-q[0], q[1]]).reverse()];
/** Frame on the middle of a wall that looks along [dx, dz], in edge orientation (negative v is outside). */
const muka = (k, ring, dir) => { const f = k.front(ring, dir); return Object.assign(k.frame(...f.P(0, 0), f.a + Math.PI / 2), { l: f.l, luar: f }); };
/** Flat many-sided plate on a wall: medallions and curls. */
const cakram = (B, key, F, u, v, y, r, n = 8) => { const out = [-F.v[0], 0, -F.v[1]], P = i => F.P3(u + Math.cos(i / n * 6.2832) * r, v, y + Math.sin(i / n * 6.2832) * r); for (let i = 0; i < n; i++) B.tri(key, F.P3(u, v - r * 0.35, y), P(i), P(i + 1), out); };
/** Rows of small raised flowers between (u0, y0) and (u1, y1); they catch the light like carved plaster. */
const ukiran = (B, key, F, u0, u1, y0, y1, v, s = 0.46) => {
  const nu = Math.max(1, Math.round((u1 - u0) / s)), ny = Math.max(1, Math.round((y1 - y0) / s)), du = (u1 - u0) / nu, dy = (y1 - y0) / ny, out = [-F.v[0], 0, -F.v[1]];
  for (let i = 0; i < nu; i++) for (let j = 0; j < ny; j++) { const u = u0 + (i + 0.5) * du, y = y0 + (j + 0.5) * dy, r = Math.min(du, dy) * 0.46, c = F.P3(u, v - r * 0.32, y), p = [0, 1, 2, 3].map(q => F.P3(u + Math.cos(q * Math.PI / 2 + (i + j) % 2 * 0.78) * r, v, y + Math.sin(q * Math.PI / 2 + (i + j) % 2 * 0.78) * r)); for (let q = 0; q < 4; q++) B.tri(key, c, p[q], p[(q + 1) % 4], out); }
};
const jambangan = (B, x, z, y, s = 1) => B.lathe(0xa7a294, x, z, y, [[0, 0.28], [0.12, 0.3], [0.2, 0.2], [0.55, 0.52], [0.95, 0.66], [1.05, 0.72], [1.12, 0.62]].map(q => q.map(t => t * s)), 10);
const kerucut = (B, key, x, z, y, r, h, n = 6) => B.lathe(key, x, z, y, [[0, r], [h * 0.35, r * 0.75], [h * 0.5, r * 0.95], [h, 0.02]], n);
const selesai = (k, b, top) => { k.FT[b.fid].top = top; };

/**
 * Panggung Krapyak: leaning plastered walls, one door and two windows on every side, a pierced parapet and no roof.
 * 17.6 x 14.8 x 7.35 m, door 2.35 x 1.75 m: heritage survey of Bantul Regency. The photo gives the same height from the door.
 */
function krapyak(k, b) {
  const { batch, offR, edges } = k, B = batch(b.fid), T = 6.35, H = 7.35, IN = 1.02, inner = offR(b.ring, -IN);
  for (const e of edges(b.ring, 4)) {
    const m = e.l / 2, s = e.l * 0.335, F = e.fr, door = { u: m, y: 0.1, w: 1.75, h: 1.48 }, win = [m - s, m + s].map(u => ({ u, y: 0.75, w: 1.35, h: 0.8 }));
    lempeng(B, 'lapuk', F, [[0, -0.15], [e.l, -0.15], [e.l - IN, T], [IN, T]], 0, 2, [door, ...win], { lean: IN / T, base: 0, closed: true, back: false });
    for (const q of [door, ...win]) { for (let i = -2; i <= 2; i++) B.box(0x3a3a38, F, q.u + i * q.w / 5.4, 0.62, q.y, 0.05, q.h + q.w * 0.42, 0.05); B.box(0x3a3a38, F, q.u, 0.62, q.y + q.h, q.w, 0.06, 0.05); }
    B.box(STONE, F, m, -0.35, -0.15, 2.6, 0.25, 0.9);
  }
  B.prism('lapuk', [offR(inner, 0.16)], T - 0.02, T + 0.16, { under: true }); B.prism(0x9d9484, [inner], T, T + 0.18); // ledge and the open terrace
  for (const e of edges(inner, 2)) { const n = Math.max(3, Math.round(e.l / 0.62)), s = e.l / n; for (let i = 0; i <= n; i++) B.box('lapuk', e.fr, i * s, 0.2, T + 0.16, i % 6 ? 0.24 : 0.5, 0.58, 0.36); B.box('lapuk', e.fr, e.l / 2, 0.2, T + 0.72, e.l + 0.3, H - T - 0.72, 0.5); }
  B.done(); selesai(k, b, H + 1);
}

/**
 * City gate (plengkung): a white tunnel vault between two fronts with a low pediment, paired pilasters and shoulders
 * that sweep down to the wall. `span` is the width of the street under it.
 */
function plengkung(k, b, { dir = [0, 1], span = 5.6 }) {
  const { batch, frame } = k, B = batch(b.fid), F = frame(b.cx, b.cz, Math.atan2(dir[1], dir[0]) - Math.PI / 2), at = q => [(q[0] - b.cx) * F.u[0] + (q[1] - b.cz) * F.u[1], (q[0] - b.cx) * F.v[0] + (q[1] - b.cz) * F.v[1]];
  const L = b.ring.map(at), U = Math.max(...L.map(q => Math.abs(q[0]))), D = Math.min(...[-1, 1].map(s => Math.max(...L.filter(q => Math.abs(q[0]) < U * 0.7).map(q => s * q[1])))), c = span / 2 + 2.1, arch = { u: 0, y: -0.1, w: span, h: 2.75 }, wide = U > c + 2;
  const naik = [[c + 0.2, -0.15], [c + 0.2, 6.5], [c * 0.62, 7.2], [0, 8.5]], sayap = wide ? [[U, -0.15], [U, 4.3], [c + 4.6, 4.4], [c + 3.2, 4.8], [c + 1.9, 5.7], [c + 1.1, 6.3], [c + 0.2, 6.5], [c * 0.62, 7.2], [0, 8.5]] : naik;
  for (const s of [-1, 1]) { // the two street fronts; each goes half the tunnel deep
    const G = frame(b.cx, b.cz, F.a + (s < 0 ? 0 : Math.PI));
    lempeng(B, WHITE, G, setangkup(sayap), -D, -D + 0.75, [arch]);
    lempeng(B, WHITE, G, setangkup([[c + 0.2, -0.15], [c + 0.2, 5.6]]), -D + 0.75, 0, [arch], { reveal: 0xd9d3c4 });
    for (const q of [-1, 1]) for (const e of [0.42, 1.5]) { B.box(WHITE, G, q * (span / 2 + e), -D - 0.1, -0.15, 0.62, 5.7, 0.34); B.box(WHITE, G, q * (span / 2 + e), -D - 0.14, 5.1, 0.8, 0.2, 0.44); B.box(STONE, G, q * (span / 2 + e), -D - 0.13, -0.15, 0.72, 0.6, 0.4); }
    B.box(WHITE, G, 0, -D - 0.12, 5.62, 2 * c + 0.9, 0.34, 0.5); B.box(CREAM, G, 0, -D - 0.2, 5.92, 2 * c + 1.2, 0.14, 0.62);
    for (let i = 0; i < 9; i++) { const t = Math.PI * (i + 0.5) / 9, r = span / 2 + 0.16; B.box(CREAM, G, Math.cos(t) * r, -D - 0.06, 2.62 + Math.sin(t) * r - 0.12, 0.34, 0.3, 0.2); }
    for (const [u, y] of [[0, 8.4], [c, 6.45], [-c, 6.45]]) kerucut(B, WHITE, ...G.P(u, -D + 0.35), y, 0.34, 1.15);
  }
  B.box(0xaaa59a, F, 0, 0, 5.55, 2 * c + 0.3, 0.12, 2 * D - 1.4); // walkway over the vault
  if (wide) for (const s of [-1, 1]) { B.box(0xaaa59a, F, s * (c + U) / 2, 0, -0.15, U - c, 3.6, 2 * D - 1.5); for (let i = 0; i < 9; i++) B.box(0x9c978b, F, s * (U - 0.4 - i * 0.36), 0, 3.4, 0.36, 0.24 * (i + 1) * 0.9, 2.4); }
  B.done(); selesai(k, b, 10);
}

/** Gapura Agung of Taman Sari: carved plaster in three registers under a stepped crown with curls, a wing at each side. */
function gapuraAgung(k, b) {
  const { batch } = k, B = batch(b.fid), P = 'lapuk'; B.prism(P, [b.ring], -0.15, 6.4); B.prism(0x9d9484, [k.offR(b.ring, -0.9)], 6.3, 6.45);
  for (const dir of [[-1, -0.17], [1, 0.17]]) {
    const F = muka(k, b.ring, dir), W = 7.1, crown = [[W, 0], [W, 6.7], [5.9, 6.9], [5.8, 7.6], [4.9, 7.9], [4.8, 8.6], [3.9, 8.9], [3.7, 9.7], [2.7, 10], [2.4, 10.8], [1.3, 11.2], [0.9, 11.7], [0, 12.2]];
    lempeng(B, P, F, setangkup([[W, 0], [W, 6.5]]), -0.6, -0.04, [{ u: 0, y: 0.35, w: 1.3, h: 2.1, tip: null }], { closed: true }); lempeng(B, P, F, setangkup([[W, 6.4], ...crown.slice(1)]), -0.6, 0.75);
    for (const [y, w, t] of [[3.05, W + 0.3, 0.3], [3.5, W + 0.12, 0.16], [5.05, W + 0.3, 0.26], [6.55, W + 0.4, 0.3], [8.62, 4.9, 0.2]]) B.box(P, F, 0, -0.68, y, 2 * w, t, 0.5);
    for (const s of [-1, 1]) {
      for (const u of [2.1, W - 0.35]) B.box(P, F, s * u, -0.7, 0, 0.7, 6.6, 0.44);
      ukiran(B, P, F, ...[s * 2.6, s * (W - 0.8)].sort((p, q) => p - q), 0.5, 3, -0.61); ukiran(B, P, F, ...[s * 1.0, s * 1.7].sort((p, q) => p - q), 0.5, 3, -0.61);
      for (const [u, y, r] of [[5.9, 7.2, 0.62], [4.9, 8.3, 0.6], [3.8, 9.35, 0.58], [2.5, 10.45, 0.55], [1.1, 11.4, 0.42]]) { cakram(B, P, F, s * u, -0.62, y, r); cakram(B, P, F, s * (u + 0.42), -0.61, y - 0.38, r * 0.6); }
      for (let i = 0; i < 5; i++) { const a = 0.35 + i * 0.26, p = q => F.P3(s * (W - 0.2 + Math.cos(a) * q[0] - Math.sin(a) * q[1]), -0.05, 6.6 + Math.sin(a) * q[0] + Math.cos(a) * q[1]); B.quad(P, p([0, 0]), p([2.1 - i * 0.12, -0.16]), p([2.3 - i * 0.12, 0.16]), p([0, 0.36]), [-F.v[0], 0, -F.v[1]]); } // wing of plaster feathers
      jambangan(B, ...F.P(s * 2.6, -1.8), 0, 1.15);
    }
    ukiran(B, P, F, -W + 0.8, W - 0.8, 3.75, 5, -0.61); ukiran(B, P, F, -W + 0.8, W - 0.8, 5.4, 6.5, -0.61); ukiran(B, P, F, -3.6, 3.6, 6.9, 8.5, -0.61); ukiran(B, P, F, -2.3, 2.3, 8.9, 9.9, -0.61);
    cakram(B, P, F, 0, -0.62, 10.7, 0.75); B.box(P, F, 0, -0.75, 2.5, 2, 0.35, 0.5); for (let i = 0; i < 3; i++) B.box(STONE, F, 0, -1.1 - i * 0.4, -0.15, 3.6 - i * 0.3, 0.45 - i * 0.12, 0.8);
    kerucut(B, P, ...F.P(0, 0.2), 12, 0.32, 1.2);
  }
  B.done(); selesai(k, b, 14);
}

/** Steep plastered roof with raised hips and horns at the corners, as on every pavilion of Taman Sari. */
function atapPlester(B, F, cu, cv, U, V, y, h, tone = 0xd9d0bf) {
  const long = U >= V, S = Math.min(U, V), a = long ? [U - S * 0.62, S * 0.38] : [S * 0.38, V - S * 0.62], r = long ? [U - S * 0.98, 0.06] : [0.06, V - S * 0.98];
  B.box(0xe4dccb, F, cu, cv, y - 0.22, 2 * U + 0.1, 0.24, 2 * V + 0.1); B.frustum(tone, F, cu, cv, U, V, y, ...a, y + h * 0.42, false); B.frustum(tone, F, cu, cv, ...a, y + h * 0.42, ...r, y + h, false);
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const [x, z] = F.P(cu + s * U, cv + t * V); kerucut(B, 0xe9e2d3, x, z, y - 0.05, 0.2, 0.85, 5); }
  for (const s of [-1, 1]) { const [x, z] = long ? F.P(cu + s * r[0], cv) : F.P(cu, cv + s * r[1]); kerucut(B, 0xe9e2d3, x, z, y + h - 0.15, 0.24, 0.9, 5); }
  return y + h;
}

/** Tower between the bathing pools: a narrow three-storey middle under a horned roof, low wings at both sides. */
function menaraUmbul(k, b) {
  const { batch, wallBox, frame } = k, B = batch(b.fid), P = 'jambon', TW = 'lapuk', o = wallBox(b.ring), F = frame(o.cx, o.cz, Math.abs(o.u[0]) > 0.7 ? o.a : o.a + Math.PI / 2), at = ([x, z]) => [(x - o.cx) * F.u[0] + (z - o.cz) * F.u[1], (x - o.cx) * F.v[0] + (z - o.cz) * F.v[1]], [tu, tv] = at([4560, 3014]), us = b.ring.map(q => at(q)[0]), W = 2.35;
  for (const [a, c] of [[Math.min(...us), tu - W], [tu + W, Math.max(...us)]]) { const m = (a + c) / 2, L = (c - a) / 2, G = frame(...F.P(m, tv), F.a); B.box(P, G, 0, 0, -0.15, 2 * L, 3.2, 5); for (const s of [-1, 1]) for (const u of [-L * 0.45, L * 0.45]) { B.box(CREAM, G, u, s * 2.5, 1.5, 0.95, 0.95, 0.14); B.box(DARK, G, u, s * 2.54, 1.62, 0.66, 0.7, 0.12); } atapPlester(B, G, 0, 0, L + 0.25, 2.8, 3.1, 1.7); }
  B.box(TW, F, tu, tv, -0.15, 2 * W, 9.75, 2 * W + 0.5);
  for (const s of [-1, 1]) {
    const G = frame(...F.P(tu, tv + s * (W + 0.25)), F.a + (s < 0 ? 0 : Math.PI)); B.arch(CREAM, G, 0, -0.05, 0.1, 2.1, 1.1, 0.9); B.arch(DARK, G, 0, -0.1, 0.1, 1.55, 1.1, 0.9);
    for (const y of [5, 7.5]) { B.box(CREAM, G, 0, -0.06, y - 0.12, 1.5, 1.35, 0.14); B.box(DARK, G, 0, -0.1, y + 0.05, 0.95, 1, 0.14); B.box(CREAM, G, 0, -0.3, y + 1.2, 1.9, 0.14, 0.7); }
    for (const y of [3.6, 4.3, 6.8, 9.2]) B.box(CREAM, G, 0, -0.1, y, 2 * W + 0.3, 0.2, 0.3);
  }
  for (const s of [-1, 1]) for (const y of [5, 7.5]) { B.box(CREAM, F, tu + s * W, tv, y - 0.12, 0.14, 1.35, 1.5); B.box(DARK, F, tu + s * (W + 0.04), tv, y + 0.05, 0.14, 1, 0.95); }
  const top = atapPlester(B, F, tu, tv, W + 0.6, W + 0.85, 9.7, 2.3); kerucut(B, 0xe9e2d3, ...F.P(tu, tv), top - 0.2, 0.28, 1.1); B.done(); selesai(k, b, top + 2);
}

/** Plastered pavilion or gatehouse of Taman Sari. `gate`: a passage with a stepped gable over each door. */
function gedhong(k, b, { gate = null, eave = 3.2, rise = 2.2 }) {
  const { batch, wallBox, frame } = k, B = batch(b.fid), P = 'jambon', o = wallBox(b.ring), cu = (o.u0 + o.u1) / 2, cv = (o.v0 + o.v1) / 2, F = frame(...o.P(cu, cv), o.a), U = o.L / 2, V = o.W / 2; B.box(P, F, 0, 0, -0.15, o.L, eave + 0.15, o.W); B.box(STONE, F, 0, 0, -0.15, o.L + 0.2, 0.5, o.W + 0.2);
  for (let q = 0; q < 4; q++) { const a = F.a + q * Math.PI / 2, d = q % 2 ? V : U, G = frame(F.P(0, 0)[0] + Math.cos(a) * d, F.P(0, 0)[1] + Math.sin(a) * d, a + Math.PI / 2), door = gate ? Math.abs(Math.cos(a) * gate[0] + Math.sin(a) * gate[1]) > 0.7 : q % 2 === 0, h = q % 2 ? U : V;
    if (door) { B.arch(CREAM, G, 0, -0.05, 0.1, 1.9, 1.7, 0.9); B.arch(DARK, G, 0, -0.1, 0.1, 1.35, 1.7, 0.9); if (gate) { lempeng(B, 'lapuk', G, setangkup([[h * 0.86, eave - 0.3], [h * 0.8, eave + 0.7], [h * 0.55, eave + 0.95], [h * 0.5, eave + 1.7], [h * 0.26, eave + 2], [0, eave + 2.9]]), -0.3, 0.2, [{ u: 0, y: eave + 0.35, w: 0.9, h: 0.5, tip: 0.3 }], { closed: true }); for (const s of [-1, 1]) cakram(B, 'lapuk', G, s * h * 0.62, -0.32, eave + 0.95, 0.42); kerucut(B, 0xe9e2d3, ...G.P(0, 0), eave + 2.8, 0.22, 0.9); } }
    else for (const u of [-h * 0.45, h * 0.45]) { B.box(CREAM, G, u, -0.02, 1.35, 1, 1.15, 0.14); B.box(DARK, G, u, -0.06, 1.48, 0.7, 0.88, 0.12); } }
  B.done(); const C = batch(b.fid), top = atapPlester(C, F, 0, 0, U + 0.35, V + 0.35, eave, rise); C.done(); selesai(k, b, top + 2);
}

/** Sumur Gumuling: a round ring of two storeys; in its open middle four stairs meet and a fifth climbs from there. */
function sumurGumuling(k, b) {
  const { batch, frame } = k, B = batch(b.fid), x = 4584.2, z = 2863.9, R = 10.6, r = 4.35, H = 6.6, P = 'lapuk', N = 32, C = (t, q, y) => [x + Math.cos(t) * q, y, z + Math.sin(t) * q];
  B.drum(P, x, z, -0.15, H + 0.15, R, R - 0.25, N, false); for (let i = 0; i < N; i++) { const a = i / N * 6.2832, c = (i + 1) / N * 6.2832; B.quad(P, C(a, r, 0), C(c, r, 0), C(c, r, H), C(a, r, H), [-Math.cos(a), 0, -Math.sin(a)]); B.quad(P, C(a, R - 0.25, H), C(c, R - 0.25, H), C(c, (R + r) / 2, H + 1.15), C(a, (R + r) / 2, H + 1.15), [0, 1, 0]); B.quad(P, C(a, (R + r) / 2, H + 1.15), C(c, (R + r) / 2, H + 1.15), C(c, r, H), C(a, r, H), [0, 1, 0]); }
  B.drum(0x8b8375, x, z, -0.1, 0.15, r, r, N);
  for (let i = 0; i < 12; i++) { const f = frame(x, z, (i + 0.5) / 12 * 6.2832), G = frame(...f.P(R - 0.08, 0), f.a + Math.PI / 2), I = frame(...f.P(r + 0.04, 0), f.a - Math.PI / 2); for (const [y, w, h] of [[0.9, 1, 0.9], [4, 1.25, 1]]) { B.arch(CREAM, G, 0, -0.1, y - 0.1, w + 0.4, h); B.arch(DARK, G, 0, -0.2, y, w, h); B.arch(DARK, I, 0, -0.06, y - 0.6, 1.3, h + 0.8); } }
  for (const y of [3.3, 6.35]) B.drum(CREAM, x, z, y, 0.24, R + 0.1, R + 0.1, N, false);
  B.box(P, frame(x, z, 0), 0, 0, 0, 2.3, 2.6, 2.3); // landing over the well
  for (let q = 0; q < 4; q++) { const f = frame(x, z, q * Math.PI / 2 + 0.78), n = 9; for (let i = 0; i < n; i++) B.box(i % 2 ? 0xc6bca8 : 0xb3a894, f, 1.15 + (i + 0.5) * 0.35, 0, 0, 0.36, 2.6 - i * 0.28, 1); for (const s of [-1, 1]) B.quad(P, f.P3(1.1, s * 0.62, 3.2), f.P3(4.3, s * 0.62, 0.5), f.P3(4.3, s * 0.62, 0), f.P3(1.1, s * 0.62, 0), [f.v[0] * s, 0, f.v[1] * s]); }
  { const f = frame(x, z, 0); for (let i = 0; i < 7; i++) B.box(0xc6bca8, f, 1.15 + (i + 0.5) * 0.45, 0, 2.2 + i * 0.22, 0.46, 0.5 + i * 0.03, 1); }
  B.done(); selesai(k, b, H + 3);
}

/** Cuts a ring with the line `axis` = s; returns the first and last crossing on the other axis. */
const potong = (ring, axis, s) => { const o = []; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; if ((p[axis] - s) * (q[axis] - s) < 0) o.push(p[1 - axis] + (q[1 - axis] - p[1 - axis]) * (s - p[axis]) / (q[axis] - p[axis])); }); return o.length > 1 ? [Math.min(...o), Math.max(...o)] : null; };
const LAPANGAN = [7350.3, 1443.2];
/**
 * One stand of Mandala Krida. Long sides: three floors of white fins under a silver shell that curls over the seats.
 * Short sides: low open stands with bright blue seats.
 */
function tribun(k, b, { sisi, atap }) {
  const { batch } = k, B = batch(b.fid), ax = sisi === 'x' ? 1 : 0, s = b.ring.map(q => q[ax]), lo = Math.min(...s), hi = Math.max(...s), n = atap ? 34 : 26, cen = LAPANGAN[1 - ax], cuts = [];
  for (let i = 0; i <= n; i++) { const t = lo + 0.4 + (hi - lo - 0.8) * i / n, c = potong(b.ring, ax, t); if (!c) continue; const near = Math.abs(c[0] - cen) < Math.abs(c[1] - cen) ? c : [c[1], c[0]]; cuts.push([t, ...near]); }
  const top = atap ? 12.4 : 7.2, foot = atap ? 1.7 : 1.4, rows = atap ? 12 : 9, P = ([t, a, c], f, y, e = 0) => { const q = a + (c - a) * f + Math.sign(c - a) * e; return ax ? [q, y, t] : [t, y, q]; }, W = 0xeceae4, seat = i => (atap ? (i < 4 ? 0x2f77bd : i < 7 ? 0xb8403c : i < 11 ? 0x2f77bd : 0xe6e8ea) : i % 9 < 7 ? 0x2b9fdb : 0xe6e8ea), up = [0, 1, 0];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const p = cuts[i], q = cuts[i + 1], out = ax ? [Math.sign(p[2] - p[1]), 0, 0] : [0, 0, Math.sign(p[2] - p[1])], inn = out.map(v => -v), Q = (key, f0, y0, f1, y1, dir, e0 = 0, e1 = 0) => B.quad(key, P(p, f0, y0, e0), P(q, f0, y0, e0), P(q, f1, y1, e1), P(p, f1, y1, e1), dir);
    Q(W, 0, 0, 0, foot, inn); for (let r = 0; r < rows; r++) { const f0 = r / rows * 0.94, f1 = (r + 1) / rows * 0.94, y0 = foot + (top - foot) * r / rows, y1 = foot + (top - foot) * (r + 1) / rows; Q((i + 1) % 6 ? seat(r) : 0xcfcdc6, f0, y0, f1, y0, up); Q(0xbdbbb4, f1, y0, f1, y1, inn); } Q(0xcfcdc6, 0.94, top, 1, top, up);
    if (!atap) { Q(W, 1, 0, 1, top + 1, out); Q(W, 1, top, 1, top + 1, inn, -0.3, -0.3); for (const y of [2.6, 5.2]) { Q(W, 1, y, 1, y, up, 0, 0.9); Q(W, 1, y, 1, y - 0.7, out, 0.9, 0.9); } if (i % 3 === 0) Q(DARK, 1, 0.1, 1, 2.3, out, 0.05, 0.05); continue; }
    Q(0xd9d7cf, 1, 0, 1, top, out); for (const y of [3.9, 7.1, 10.2]) { Q(W, 1, y, 1, y, up, 0, 1.5); Q(W, 1, y, 1, y - 1.05, out, 1.5, 1.7); Q(W, 1, y - 1.05, 1, y - 1.05, [0, -1, 0], 1.7, 0); } for (const y of [0.3, 4.6, 7.8]) if (i % 4) Q(i % 2 ? 'warm' : DARK, 1, y, 1, y + 1.5, out, 0.08, 0.08);
    const shell = [[1.6, 11.1], [3.1, 12.1], [3.9, 13.7], [3.6, 15.4], [2.2, 17], [-1, 18.3], [-6, 19.3], [-12.5, 19.7], [-18.5, 19.2]], tone = i % 2 ? 0xb4b9bd : 0xa7adb2; for (let j = 0; j + 1 < shell.length; j++) { const [e0, y0] = shell[j], [e1, y1] = shell[j + 1]; Q(tone, 1, y0, 1, y1, j < 4 ? out : up, e0, e1); Q(0x3f7f86, 1, y0 - 0.45, 1, y1 - 0.45, [0, -1, 0], e0 - 0.3, e1 - 0.1); } // silver outside, sea green under the trusses
    Q(0x8f969b, 1, 19.2, 1, 18.75, inn, -18.5, -18.5); if (i % 3 === 0) for (const e of [-4, -12]) { const a = P(p, 1, 18.4, e), c = P(p, 1, top, -1.2); B.quad(0xdfe3e4, a, [a[0] + 0.3, a[1], a[2] + 0.3], [c[0] + 0.3, c[1], c[2] + 0.3], c, inn); }
  }
  if (atap) for (const c of [cuts[1], cuts.at(-2)]) { const [x, , z] = P(c, 1, 0, 1.2), F = k.frame(x, z, 0); B.box(0x5f6163, F, 0, 0, -0.15, 5.4, 14, 5.4); for (let y = 1.4; y < 13; y += 3.1) B.box(W, F, 0, 0, y, 5.7, 0.3, 5.7); } // stair towers clad in grey stone
  for (const c of [cuts[0], cuts.at(-1)]) { const t = [P(c, 0, 0), P(c, 0, foot), P(c, 0.94, top), P(c, 1, top), P(c, 1, 0)], d = ax ? [0, 0, c === cuts[0] ? -1 : 1] : [c === cuts[0] ? -1 : 1, 0, 0]; for (let i = 1; i < 4; i++) B.tri(W, t[0], t[i], t[i + 1], d); }
  B.done(); selesai(k, b, atap ? 21 : 9);
}
/** Running track, field and its lines between the stands. */
export function lapanganMandalaKrida(k) {
  const B = k.batch(-1), [cx, cz] = LAPANGAN, S = 42.2, up = [0, 1, 0], ring = (r, n = 18) => { const p = []; for (const [s, a0] of [[1, 0], [-1, Math.PI]]) for (let i = 0; i <= n; i++) { const a = a0 + Math.PI * i / n; p.push([cx + Math.cos(a) * r, cz + s * S + Math.sin(a) * r]); } return p; };
  const pita = (key, r0, r1, y) => { const a = ring(r0), b = ring(r1); a.forEach((p, i) => { const j = (i + 1) % a.length; B.quad(key, [p[0], y, p[1]], [a[j][0], y, a[j][1]], [b[j][0], y, b[j][1]], [b[i][0], y, b[i][1]], up); }); };
  pita(0x9b4b3c, 36.4, 46.2, 0.05); for (let i = 1; i < 8; i++) pita(0xd9c4ba, 36.4 + i * 1.22 - 0.05, 36.4 + i * 1.22 + 0.05, 0.07);
  { const a = ring(36.4); for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length; B.tri(0x5f8b48, [cx, 0.04, cz], [a[i][0], 0.04, a[i][1]], [a[j][0], 0.04, a[j][1]], up); } }
  const F = k.frame(cx, cz, 0), L = 52.5, W = 34; for (let i = 0; i < 12; i++) { const z = -L + (i + 0.5) * 2 * L / 12; B.box(i % 2 ? 0x679450 : 0x588545, F, 0, z, -0.05, 2 * W, 0.12, 2 * L / 12); }
  const g = (u, v, du, dv) => B.box(0xe9ebe6, F, u, v, 0, du, 0.1, dv); for (const s of [-1, 1]) { g(s * W, 0, 0.16, 2 * L); g(0, s * L, 2 * W, 0.16); g(0, s * (L - 16.5), 40.3, 0.16); for (const q of [-1, 1]) g(q * 20.15, s * (L - 8.25), 0.16, 16.5); for (const q of [-1, 1]) B.box(0xf4f4f2, F, q * 3.66, s * L, 0, 0.12, 2.44, 0.12); B.box(0xf4f4f2, F, 0, s * L, 2.38, 7.4, 0.12, 0.12); } g(0, 0, 2 * W, 0.16);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; B.box(0xe9ebe6, k.frame(cx + Math.cos(a) * 9.15, cz + Math.sin(a) * 9.15, a), 0, 0, 0, 0.16, 0.1, 2.42); }
  B.done();
}

/** Pasar Beringharjo: two square towers with tall slatted windows and flat eaves, the market sign between them. */
function beringharjo(k, b) {
  const { batch, sign, frame } = k, B = batch(b.fid), F = muka(k, b.ring, [-1, 0]), D = 11; B.prism(WHITE, [b.ring], -0.15, 7.2); B.prism(0xd4cfc2, [k.offR(b.ring, 0.5)], 7.1, 7.4, { under: true });
  for (const s of [-1, 1]) {
    const u = s * 6.4; B.box(WHITE, F, u, D * 0.36, 7.2, 5.6, 4.1, D * 0.7); B.box(WHITE, F, u, 0.05, 0, 5.6, 7.3, 0.5); B.box(0xf7f4ec, F, u, D * 0.36, 11.2, 7, 0.32, D * 0.7 + 1.5); B.box(0x8e8a80, F, u, D * 0.36, 11.5, 5, 0.5, D * 0.55);
    for (const q of [-1.55, 0, 1.55]) { B.box(0x55534d, F, u + q, -0.22, 7.7, 0.95, 3, 0.12); for (let i = 0; i < 7; i++) B.box(0xe9e5da, F, u + q, -0.3, 7.8 + i * 0.42, 0.95, 0.14, 0.16); } for (const q of [-2.55, -0.78, 0.78, 2.55]) B.box(WHITE, F, u + q, -0.3, 5.6, 0.4, 5.5, 0.3);
    B.box(0xd8d3c6, F, u, -0.3, 5.3, 5.8, 0.3, 0.4); for (const q of [-1.4, 1.4]) B.box(0x4b4a45, F, u + q, -0.24, 1.2, 1.5, 2.4, 0.12);
  }
  B.box(WHITE, F, 0, 0.6, 7.2, 7.4, 1.6, 0.8); B.box(0x22231f, F, 0, -0.35, 7.5, 6.6, 1.9, 0.2); B.box(DARK, F, 0, -0.25, 0, 5, 3.4, 0.2); B.done(); sign(b, F.luar, 'PASAR BERINGHARJO', 8.35, 0.46, { off: 0.5 }); selesai(k, b, 13);
}
/** The low hall before the towers, with a wide gable over the way in. */
function beringharjoDepan(k, b) {
  const { batch, offR, edges, frame } = k, B = batch(b.fid); B.prism(WHITE, [b.ring], -0.15, 3.9); B.prism(0xf7f4ec, [offR(b.ring, 0.9)], 3.8, 4.15, { under: true }); B.prism(0x8e8a80, [offR(b.ring, -0.3)], 4.1, 4.3);
  for (const e of edges(b.ring, 3)) for (let i = 0, m = Math.max(1, Math.round(e.l / 3.4)); i < m; i++) B.pane(i % 3 ? 0x4b4a45 : 'warm', e.fr, (i + 0.5) * e.l / m, -0.08, 0.5, e.l / m * 0.62, 2.7);
  const F = frame(5448, 1731.2, Math.atan2(-0.12, -1)); for (const s of [-1, 1]) B.box(0xe6e2d6, F, 2.4, s * 4.6, -0.15, 1.5, 3.9, 1.7); B.gable(0xdad6ca, WHITE, F, -3, 3.4, 7.2, 3.8, 5.9, 0.6); B.box(DARK, F, 0.2, 0, 0, 0.4, 3.3, 5.4); B.done(); selesai(k, b, 7);
}

/** Two crossed fish-scale roof tiers of a Chinese gate with lifted corners. */
function atapPecinan(B, F, cu, U, V, y, h, tone) {
  const p = (s, t, a, c, q) => F.P3(cu + s * a, t * c, q), R = U * 0.86; for (const t of [-1, 1]) for (const s of [-1, 1]) { const N = 5; for (let i = 0; i < N; i++) { const a = i / N, c = (i + 1) / N, lift = q => 0.75 * q ** 3; B.quad(tone, p(s, t, U * a, V, y + lift(a)), p(s, t, U * c, V, y + lift(c)), p(s, t, R * c, 0, y + h), p(s, t, R * a, 0, y + h), [0, 1, F.v[1] * t]); } }
  for (const s of [-1, 1]) B.tri(tone, p(s, -1, U, V, y + 0.75), p(s, 1, U, V, y + 0.75), p(s, 1, R, 0, y + h), [F.u[0] * s, 0.3, F.u[1] * s]);
  B.box(0x2d7a5c, F, cu, 0, y + h - 0.05, 2 * R, 0.28, 0.34); for (const s of [-1, 1]) { B.box(GOLD, F, cu + s * R, 0, y + h, 0.3, 0.75, 0.3); B.box(0x2d7a5c, F, cu + s * (U + 0.25), 0, y + 0.9, 0.7, 0.18, 0.2); }
}
/** Gate of Kampoeng Ketandan, the old Chinese quarter: red posts, painted friezes and green tiled roofs. Not mapped in OSM; it spans the mouth of Jalan Ketandan Kulon. */
export function gapuraKetandan(k) {
  const { frame } = k, B = k.batch(-1), RED = 0x9f1f22, F = frame(5262.5, 1610, Math.PI / 2 - 0.02), H = 5.2;
  for (const s of [-1, 1]) { B.box(0x8f8a80, F, s * 3.4, 0, -0.1, 1.1, 1, 1.5); B.box(RED, F, s * 3.4, 0, 0.8, 0.62, H + 1.6, 0.7); for (const y of [2.2, 4]) B.box(GOLD, F, s * 3.4, 0, y, 0.68, 0.12, 0.76); }
  B.box(RED, F, 0, 0, H - 0.6, 7.2, 0.5, 0.6); for (const [y, c, h] of [[H - 0.1, 0x1f5f9a, 0.46], [H + 0.36, 0x2d7a5c, 0.4], [H + 0.76, RED, 0.3]]) B.box(c, F, 0, 0, y, 6.5, h, 0.5);
  for (const t of [-1, 1]) for (let i = 0; i < 12; i++) B.box([GOLD, 0xd84a3a, 0x58b38a][i % 3], F, -2.9 + i * 0.527, t * 0.27, H - 0.02, 0.3, 0.3, 0.06);
  B.box(0x6b2418, F, 0, 0, H + 1.05, 4.6, 1.5, 0.44); for (const t of [-1, 1]) { B.box(GOLD, F, 0, t * 0.24, H + 1.15, 4.3, 1.3, 0.04); B.box(0x5a1f16, F, 0, t * 0.27, H + 1.27, 4.05, 1.06, 0.04); B.box(GOLD, F, 0, t * 0.3, H + 1.62, 3.2, 0.32, 0.04); }
  atapPecinan(B, F, 0, 3.4, 1.7, H + 2.6, 1.35, 0x1f6b4e); for (const s of [-1, 1]) atapPecinan(B, F, s * 3.6, 1.45, 1.4, H + 1.5, 1, 0x1f6b4e); B.done();
}

/** Entrance of Taman Pintar on Jalan Panembahan Senopati: a trussed arch with blue letters and the twelve-ray star. */
export function gerbangTamanPintar(k) {
  const { frame, sign } = k, B = k.batch(-1), F = frame(5478, 2045.6, 0.04), TEAL = 0x2e8fa3; for (const s of [-1, 1]) { B.box(0x8b8c88, F, s * 6.4, 0, -0.1, 1.5, 4.6, 1.5); B.box(0x55575a, F, s * 6.4, 0, 4.4, 2.6, 0.3, 2.6); }
  const N = 12, y = i => 5 + Math.sin(Math.PI * (0.18 + 0.64 * i / N)) * 1.5 - 0.8, u = i => -6.4 + 12.8 * i / N; for (let i = 0; i < N; i++) for (const d of [0, 1.35]) { const a = [u(i), y(i) + d], c = [u(i + 1), y(i + 1) + d], out = [F.v[0], 0, F.v[1]]; for (const v of [-0.3, 0.3]) B.quad(0x3a3f42, F.P3(a[0], v, a[1]), F.P3(c[0], v, c[1]), F.P3(c[0], v, c[1] + 0.14), F.P3(a[0], v, a[1] + 0.14), out); if (!d) B.box(0x3a3f42, F, a[0], 0.3, a[1], 0.1, 1.4, 0.1); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, l = i % 2 ? 1.5 : 1.15, c = Math.cos(a), s = Math.sin(a), at = (r, w) => F.P3(-1.2 + c * r - s * w, 0.42, 8.3 + s * r + c * w); B.quad(TEAL, at(0.3, 0), at(l * 0.7, 0.13), at(l, 0), at(l * 0.7, -0.13), [F.v[0], 0, F.v[1]]); }
  B.box(0x4d9a4a, F, -9.6, 0, 1.2, 4.6, 5.2, 0.3); B.box(0xd9702c, F, -9.6, 0.2, 2.6, 2.2, 1.7, 0.12); B.box(0xb23a24, F, -9.6, 0.22, 4.1, 1, 1, 0.12); B.box(0xf0b93c, F, -9.6, 0.3, 3, 0.9, 0.9, 0.1);
  B.done(); sign({ fid: -1 }, frame(...F.P(0.2, 0.35), F.a + Math.PI / 2), 'TAMAN PINTAR', 5.95, 0.8, { off: 0.12, col: 'moat' });
}

/** High plastered walls along both sides of the bathing pools. Only the west wall is mapped; the photographs show the same wall in the east. */
export function dindingUmbul(k) {
  const B = k.batch(-1), H = 5.1; for (const p of [[[4584.6, 2964.5], [4577.4, 2998.6]], [[4575.6, 3006], [4572.2, 3029]]]) for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), F = k.frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])); B.box('jambon', F, 0, 0, -0.15, L, H, 0.75); B.box('lapuk', F, 0, 0, H - 0.2, L + 0.2, 0.3, 1); }
  B.done();
}

/** [x, z, radius] in metres: places that photographs show without trees. */
export const BERSIH = [[5451, 3, 30], [7350, 1443, 108], [4736, 4950, 17], [5257, 2007, 26]];
export const SUMBU_BUILD = { krapyak, plengkung, gapuraAgung, menaraUmbul, gedhong, sumurGumuling, tribun, beringharjo, beringharjoDepan };
/** Shared with the builders of other icon files. */
export { atapPecinan, cakram, kerucut, lempeng, lubang, muka, setangkup };
