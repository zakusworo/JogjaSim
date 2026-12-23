import { KG_FRAME, KG_GATES, KG_GRAVES, KG_POOL, KG_SCREENS, KG_TREES, KG_WALLS } from './kotagede-data.js';
import { inLiteCore, LITE } from '../../../city.js';
import { registerParcelExclusion } from '../../arch/parcel-ledger.js';
import { put3DText } from '../text-3d.js';

/**
 * Kotagede: the Mataram great mosque, the walled royal cemetery with its tiered brick gates, the market
 * and the ANIEM power house. Forms are read from the photographs and the court plan of about 1890 listed in
 * docs/research/yogya-landmarks.md
 */
export const YOGYA_KOTAGEDE = {
  w594073322: { n: 'Masjid Gedhe Mataram Kotagede', h: 12.5, t: 'mosque', hall: { roof: 'tajug', tiers: 3, clere: 'teak', tone: 'tile', plinth: 0.9, trim: 'teak' } },
  w594073321: { n: 'Serambi Masjid Gedhe Mataram Kotagede', h: 7.6, t: 'mosque', build: 'serambi', hall: { roof: 'limasan', open: true, tone: 'tile', plinth: 0.9, grid: 4.4, trim: 'teak' } },
  w610679526: { n: 'Bangsal Pengapit Lor', h: 5.6, t: 'palace', hall: { roof: 'limasan', open: true, tone: 'tile', plinth: 0.45, grid: 3, trim: 'teak' } },
  w610679764: { n: 'Bangsal Pengapit Kidul', h: 5.6, t: 'palace', hall: { roof: 'limasan', open: true, tone: 'tile', plinth: 0.45, grid: 3, trim: 'teak' } },
  w610679766: { n: 'Bangsal Duduk', h: 5, t: 'palace', hall: { roof: 'limasan', open: true, tone: 'tile', plinth: 0.45, grid: 3, trim: 'teak' } },
  w610679528: { n: 'Pendopo Halaman Masjid Gedhe Mataram', h: 5.6, t: 'palace', hall: { roof: 'limasan', open: true, tone: 'tile', plinth: 0.45, grid: 3, trim: 'teak' } },
  w610679545: { n: 'Cungkup Makam Raja-Raja Mataram', h: 8.5, t: 'cemetery', hall: { roof: 'limasan', tone: 'genteng', plinth: 0.6, trim: 'teak' } },
  w216214439: { n: 'Pasar Legi Kotagede', h: 7.2, t: 'marketplace', build: 'market' },
  w1532158662: { n: 'Babon ANIEM Kotagede', h: 7, t: 'heritage', build: 'powerhouse' },
};

const WALL_H = 2.8;

/** Porch terrace: pierced white balustrade, moat on three sides and the green gabled entrance of 1856/1926. */
function serambi(ctx, kit, b, p) {
  const { box, tris, quad } = ctx, { M, put, keep, frame } = kit, { fid } = b, [cx, cz] = KG_FRAME.c;
  kit.hall(b, { ...p.hall, h: p.h });
  const fr = frame(cx, cz, Math.atan2(KG_FRAME.u[1], KG_FRAME.u[0])), U = 7.6, V = 15.2, R = 2.3, W = 3, G = 2.1;
  const rail = (u0, v0, u1, v1) => { // solid base, pierced middle, coping, corner piers
    const L = Math.hypot(u1 - u0, v1 - v0), [ax, az] = fr.P(u0, v0), [bx, bz] = fr.P(u1, v1), f = frame(ax, az, Math.atan2(bz - az, bx - ax));
    put(M.white, box(f, L / 2, 0, -0.15, L, 0.65, 0.36), fid);
    put(M.white, box(f, L / 2, 0, 1.0, L, 0.2, 0.46), fid);
    const n = Math.max(2, Math.round(L / 0.62));
    for (let i = 0; i <= n; i++) keep(M.white, box(f, L * i / n, 0, 0.5, 0.34, 0.5, 0.24), fid);
    for (const e of [0, L]) keep(M.white, box(f, e, 0, -0.15, 0.6, 1.5, 0.6), fid);
  };
  const water = (u, v, du, dv) => {
    put(M.stone, box(fr, u, v, -0.15, du + 0.4, 0.25, dv + 0.4), fid);
    put(M.moat, box(fr, u, v, 0.1, du, 0.06, dv), fid);
  };
  const E = U + R, S = V + R;
  for (const s of [-1, 1]) {
    rail(E, s * G, E, s * S); rail(-U + 0.6, s * S, -1.6, s * S); rail(1.2, s * S, E, s * S);
    water(E + W / 2 + 0.3, s * (G + (S + W - G) / 2 + 0.3), W, S + W - G);
    water((1.2 + E) / 2 + 0.2, s * (S + W / 2 + 0.3), E - 1.2, W);
    rail(E + W + 0.8, s * G, E + W + 0.8, s * (S + W + 0.8));
    put(M.teak, box(fr, -0.2, s * (S + W / 2 + 0.2), -0.1, 1.9, 0.3, W + 1), fid); // plank bridge
  }
  for (let v = -V - 1; v <= V + 1; v += 2) keep(ctx.lampLM, box(fr, U + 1.05, v, 3.5, 0.22, 0.24, 0.22), fid); // bulbs along the eaves
  for (let u = -U + 1; u <= U + 1; u += 2) for (const s of [-1, 1]) keep(ctx.lampLM, box(fr, u, s * (V + 1.05), 3.5, 0.22, 0.24, 0.22), fid);
  // Entrance canopy over the crossing: square piers, dark green gable with gilt calligraphy panels
  const u1 = E + W + 1, eave = 3.9, top = 6.4, w = 3.1;
  put(M.zinc, box(fr, (U + u1) / 2, 0, -0.15, u1 - U + 0.8, 0.45, 2 * G - 0.4), fid);
  for (const s of [-1, 1]) for (const u of [u1, E]) {
    put(M.white, box(fr, u, s * G, -0.15, 0.8, eave - 0.1, 0.8), fid);
    put(M.white, box(fr, u, s * G, eave - 0.4, 1.0, 0.3, 1.0), fid);
  }
  const over = u1 + 0.9;
  for (const s of [-1, 1]) {
    put(M.tile, tris(quad(fr.P3(U - 2, s * (w + 0.4), eave - 0.35), fr.P3(over, s * (w + 0.4), eave - 0.35), fr.P3(over, 0, top), fr.P3(U - 2, 0, top)), true), fid);
    put(M.green, tris(quad(fr.P3(over + 0.04, s * (w + 0.5), eave - 0.75), fr.P3(over + 0.04, s * (w + 0.5), eave - 0.3), fr.P3(over + 0.04, 0, top + 0.12), fr.P3(over + 0.04, 0, top - 0.35)), true), fid);
  }
  put(M.green, tris([fr.P3(u1 + 0.42, -w + 0.2, eave - 0.1), fr.P3(u1 + 0.42, w - 0.2, eave - 0.1), fr.P3(u1 + 0.42, 0, top - 0.3)], true), fid);
  put(M.green, box(fr, u1 + 0.3, 0, eave - 0.65, 0.3, 0.6, 2 * G), fid);
  for (const s of [-1, 1]) put(M.gold, tris([fr.P3(u1 + 0.46, s * 0.5, eave + 0.2), fr.P3(u1 + 0.46, s * 2.2, eave + 0.2), fr.P3(u1 + 0.46, s * 0.5, eave + 1.1)], true), fid);
  put(M.gold, box(fr, u1 + 0.44, 0, eave + 0.3, 0.08, 0.7, 0.7), fid);
  put(M.green, box(fr, over, 0, top - 0.1, 0.3, 0.6, 0.4), fid);
}

/** Market halls: parallel tiled roofs over the stepped footprint, plastered walls with shop openings. */
function market(ctx, kit, b) {
  const { FT, LK, LMK, box, edges, ext, hip, tris } = ctx, { M, put, frame } = kit, { fid, ring } = b, E = 4.1, fr = frame(0, 0, 0);
  put(M.brick, ext([LK.offR(ring, 0.12)], -0.15, 0.7), fid);
  put(M.cream, ext([ring], 0.7, E), fid);
  put(M.white, ext([LK.offR(ring, 0.3)], E - 0.3, E), fid);
  for (const e of edges(ring, 3)) {
    const n = Math.max(1, Math.round(e.l / 4)), s = e.l / n;
    for (let i = 0; i < n; i++) {
      put(M.dark, box(e.fr, (i + 0.5) * s, -0.02, 0.1, Math.min(2.8, s - 1), 2.7, 0.14), fid);
      put(M.teak, box(e.fr, (i + 0.5) * s, -0.5, 2.95, s - 0.5, 0.1, 1.1), fid);
    }
    for (let i = 0; i <= n; i++) put(M.white, box(e.fr, i * s, -0.12, -0.15, 0.45, E, 0.4), fid);
  }
  // Split at every step of the outline, then into halls of at most 9 m
  const zs = [...new Set(ring.map(q => Math.round(q[1])))].sort((a, c) => a - c).filter((z, i, l) => !i || z - l[i - 1] > 2.5);
  const xsAt = z => ring.flatMap((a, i) => { const c = ring[(i + 1) % ring.length]; return (a[1] > z) !== (c[1] > z) ? [a[0] + (c[0] - a[0]) * (z - a[1]) / (c[1] - a[1])] : []; });
  for (let i = 0; i + 1 < zs.length; i++) {
    const n = Math.ceil((zs[i + 1] - zs[i]) / 9), d = (zs[i + 1] - zs[i]) / n;
    for (let k = 0; k < n; k++) {
      const z0 = zs[i] + k * d, xs = xsAt(z0 + d / 2);
      if (xs.length < 2) continue;
      LMK.putC(ctx.stallLM, hip(fr, Math.min(...xs) - 0.7, Math.max(...xs) + 0.7, z0 - 0.15, z0 + d + 0.15, E, E + Math.min(2.9, d * 0.36)), fid, i % 2 ? 0xa4573a : 0x96492f);
    }
  }
  // Main entrance in the middle of the north front, on Jalan Mondorakan
  const zN = Math.min(...ring.map(q => q[1])), xs = xsAt(zN + 3), x = (Math.min(...xs) + Math.max(...xs)) / 2, f = frame(x, zN + 0.6, -Math.PI / 2);
  for (const s of [-1, 1]) put(M.white, box(f, 1.4, s * 3.4, -0.15, 0.9, 5, 0.9), fid);
  put(M.white, box(f, 1.0, 0, 4.4, 2.6, 1.3, 7.8), fid);
  put(M.dark, box(f, 0.7, 0, 0, 0.2, 3.9, 5.6), fid);
  put(M.white, tris([f.P3(2.3, -4.1, 5.7), f.P3(2.3, 4.1, 5.7), f.P3(2.3, 0, 7.6)], true), fid);
  for (const s of [-1, 1]) LMK.putC(ctx.stallLM, tris(ctx.quad(f.P3(-3, s * 4.5, 5.55), f.P3(2.7, s * 4.5, 5.55), f.P3(2.7, 0, 7.8), f.P3(-3, 0, 7.8)), true), fid, 0x96492f);
  const [tx, tz] = f.P(2.34, 0);
  put3DText(LMK, M.green, 'PASAR LEGI KOTAGEDE', tx, 4.85, tz, f.u[0], f.u[1], 0.46, 0.08, fid, 0.09, 0.03);
  FT[fid].top = 8.4;
}

/** Small ANIEM transformer house: plastered cube, louvred doors, tiled pyramid roof. */
function powerhouse(ctx, kit, b) {
  const { FT, LK, edges, ext, box } = ctx, { M, put, slope, wallBox } = kit, { fid, ring } = b, o = wallBox(ring), cu = (o.u0 + o.u1) / 2, cv = (o.v0 + o.v1) / 2;
  put(M.stone, ext([LK.offR(ring, 0.12)], -0.15, 0.6), fid);
  put(M.white, ext([ring], 0.6, 5), fid);
  put(M.white, ext([LK.offR(ring, 0.35)], 4.75, 5), fid);
  for (const e of edges(ring, 3)) {
    put(M.green, box(e.fr, e.l / 2, -0.04, 0.6, 1.7, 2.6, 0.14), fid);
    for (let i = 0; i < 4; i++) put(M.dark, box(e.fr, e.l / 2, -0.04, 3.7 + i * 0.2, 1.7, 0.1, 0.14), fid);
  }
  put(M.tile, slope(o, cu, cv, o.L / 2 + 0.7, o.W / 2 + 0.7, 5, 0.1, 0.1, 7), fid);
  FT[fid].top = 8;
}

/** Paduraksa: a walled doorway below five shrinking brick tiers with upturned corners. */
function gate(ctx, { M, put, keep, frame }, { p, dir, n }, i) {
  const { FT, addFeat, box, cyl } = ctx, [x, z] = p, a = Math.atan2(KG_FRAME.u[1], KG_FRAME.u[0]), fr = frame(x, z, dir === 'u' ? a : a + Math.PI / 2);
  const fid = addFeat('b', { id: `yogya_kg_gate${i}`, n, t: 'city_gate', h: 6.4, hs: 1, r: [] }, p, 7.5), D = 0.8, DOOR = 3.2;
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) put(k % 2 ? M.brick : M.weathered, box(fr, 0, s * (D + 0.75 - k * 0.03), -0.15 + k * 0.28, 2.6 - k * 0.2, 0.3, 1.5 - k * 0.06), fid); // battered foot
    put(M.weathered, box(fr, 0, s * (D + 0.6), 1.5, 1.5, DOOR - 1.3, 1.2), fid);
    put(M.stone, box(fr, 0, s * (D + 0.6), 2.4, 1.58, 0.34, 0.34), fid);
    put(M.weathered, box(fr, 0, s * (D + 1.75), -0.15, 0.8, 3.3, 1.3), fid); // shoulder joining the wall
    put(M.teak, box(fr, 0.75, s * (D - 0.05), 0.35, 1.0, DOOR - 0.45, 0.09), fid); // open door leaf
  }
  for (let k = 0; k < 3; k++) put(M.stone, box(fr, 0, 0, -0.15, 2.8 - k * 0.7, 0.27 + k * 0.14, 2 * D), fid);
  for (let k = 0; k < 4; k++) put(M.teak, box(fr, 0, 0, DOOR - 0.6 + k * 0.17, 1.9 - k * 0.3, 0.1, 2 * D), fid);
  put(M.weathered, box(fr, 0, 0, DOOR, 1.7, 0.3, 4.0), fid);
  let y = DOOR + 0.25;
  for (let k = 0; k < 5; k++) {
    const w = 4.5 - k * 0.78, d = 2.2 - k * 0.3;
    for (let q = 0; q < 3; q++) put(M.weathered, box(fr, 0, 0, y + q * 0.13, d - 0.5 + q * 0.17, 0.11, w - 0.6 + q * 0.2), fid);
    put(M.stone, box(fr, 0, 0, y + 0.38, d, 0.14, w), fid);
    for (const s of [-1, 1]) for (const e of [-1, 1]) { const [px, pz] = fr.P(e * (d / 2 - 0.14), s * (w / 2 - 0.14)); keep(M.weathered, cyl(px, pz, y + 0.5, 0.34, 0.15, 0.03, 4), fid); }
    y += 0.52;
  }
  for (const s of [-1, 1]) keep(ctx.lampLM, box(fr, 1.0, s * 1.75, 2.5, 0.3, 0.4, 0.3), fid);
  put(M.stone, box(fr, 0, 0, y, 0.4, 0.4, 1.0), fid);
  put(M.weathered, box(fr, 0, 0, y + 0.35, 0.3, 0.3, 0.5), fid);
  FT[fid].top = 7.5;
}

/** Brick walls with a plaster coping and tiered finials, screen walls, bathing pool, graves and trees. */
export function buildKotagedeCourts(ctx, kit) {
  if (LITE && !inLiteCore(KG_FRAME.c)) return;
  const { LK, addFeat, box, cyl, ext, orient } = ctx, { M, put, keep, frame } = kit;
  const finial = (x, z, y, ry, fid) => {
    const f = frame(x, z, ry);
    for (const [w, h, dy] of [[0.95, 0.16, 0], [0.7, 0.2, 0.16], [0.86, 0.1, 0.36], [0.5, 0.22, 0.46], [0.62, 0.09, 0.68], [0.3, 0.2, 0.77]]) keep(M.weathered, box(f, 0, 0, y + dy, w, h, w), fid);
    keep(M.stone, cyl(x, z, y + 0.97, 0.3, 0.12, 0.03, 6), fid);
  };
  const run = ([ax, az, bx, bz], h, fid, posts) => {
    const L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bz - az, bx - ax), f = frame(ax, az, ry);
    put(M.brick, box(f, L / 2, 0, -0.15, L + 0.3, h + 0.15, 0.6), fid);
    put(M.weathered, box(f, L / 2, 0, -0.15, L + 0.4, 0.55, 0.78), fid);
    put(M.weathered, box(f, L / 2, 0, h, L + 0.44, 0.2, 0.84), fid);
    const n = Math.max(1, Math.round(L / posts));
    for (let i = 0; i <= n; i++) { const [x, z] = f.P(L * i / n, 0); finial(x, z, h + 0.2, ry, fid); }
    for (let s = 1.5; s < L - 1; s += 3) for (const e of [-1, 1]) put(M.weathered, box(f, s, e * 0.31, h * 0.55, 0.34, 0.34, 0.06), fid); // inset plaster tiles
  };
  const at = KG_WALLS[0], walls = addFeat('b', { id: 'w216214440', n: 'Tembok Kompleks Makam Raja-Raja Mataram Kotagede', t: 'wall', h: WALL_H, hs: 1, r: [] }, [at[0], at[1]], 4);
  for (const w of KG_WALLS) run(w, WALL_H, walls, 9);
  for (const w of KG_SCREENS) run(w, 2.3, walls, 3.2);
  KG_GATES.forEach((g, i) => gate(ctx, kit, g, i));
  const pool = orient([KG_POOL])[0], sendang = addFeat('b', { id: 'yogya_kg_sendang', n: 'Sendang Seliran', t: 'attraction', h: 1, hs: 1, r: [] }, KG_POOL[0], 2);
  put(M.brick, LK.hollowParapet(pool, -0.15, 0.75, 0.5, 0.6), sendang);
  put(M.moat, ext([pool], 0.05, 0.2), sendang);
  // Stone paving of the mosque court and the two pavilion courts, as in the 2018 and 2025 photographs
  const a = Math.atan2(KG_FRAME.u[1], KG_FRAME.u[0]), F = frame(...KG_FRAME.c, a);
  for (const uv of [[[-8.9, -35.7], [29.2, -35.7], [29.2, 28.6], [-8.9, 27.6]], [[-22.3, 27.6], [2.7, 28.7], [2.7, 58.5], [-22.3, 57]], [[3.3, 28.7], [23.4, 29.6], [26, 59.8], [3.3, 58.5]]]) {
    put(M.pave, ext(orient([uv.map(q => F.P(...q))]), -0.15, 0.06), walls);
    const us = uv.map(q => q[0]), vs = uv.map(q => q[1]), u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    registerParcelExclusion(ctx, ...F.P((u0 + u1) / 2, (v0 + v1) / 2), (u1 - u0) / 2, (v1 - v0) / 2, a, 'kotagede');
  }
  for (const [x, z] of KG_GRAVES) {
    const f = frame(x, z, a);
    keep(M.stone, box(f, 0, 0, -0.1, 0.85, 0.38, 1.9), walls);
    for (const s of [-1, 1]) keep(M.weathered, box(f, 0, s * 0.8, 0.28, 0.3, 0.5, 0.12), walls);
  }
  ctx.state.EXTRA_TREES ||= [];
  for (const [x, z, species] of KG_TREES) ctx.state.EXTRA_TREES.push([x, z, species, 0.62, 0.62, 2, 0.1]);
}

const BUILD = { serambi, market, powerhouse };
export const buildKotagede = (ctx, kit, b, p) => p.build ? BUILD[p.build](ctx, kit, b, p) : kit.hall(b, { ...p.hall, h: p.h });
