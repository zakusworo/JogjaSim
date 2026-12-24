import { LITE_KOTAGEDE } from '../../../city.js';
import { put3DText } from '../text-3d.js';
import { PLATFORMS, RAIL_RAMPS, yogyaRailY } from './rail-plan.js';

/**
 * Stasiun Yogyakarta (Tugu), Stasiun Lempuyangan and the two railway bridges over city streets.
 * Forms are read from the photographs listed in docs/research/yogya-landmarks.md
 */
export const YOGYA_STASIUN = {
  w292847500: { n: 'Stasiun Yogyakarta (Stasiun Tugu)', h: 9.6, t: 'train_station', build: 'hall' },
  w683479758: { n: 'Stasiun Yogyakarta · Gedung Selatan', h: 7.4, t: 'train_station', build: 'south' },
  w292844931: { n: 'Peron Utara Stasiun Yogyakarta', h: 8.6, t: 'train_station', build: 'canopy', at: 'utara' },
  w1312640273: { n: 'Peron Selatan Stasiun Yogyakarta', h: 8.6, t: 'train_station', build: 'canopy', at: 'selatan' },
  w578712069: { n: 'Stasiun Lempuyangan', h: 8.4, t: 'train_station', build: 'lempuyangan' },
  w842382220: { n: 'Peron Stasiun Lempuyangan', h: 8.6, t: 'train_station', build: 'canopy', at: 'lempuyangan', gable: true },
};

const roof = 0x4d5557, green = 0x24473a, rust = 0x86452f;
/** Where the line v = const crosses a ring given in a frame's own (u, v). */
const span = (uv, v) => {
  const us = uv.flatMap((a, i) => { const c = uv[(i + 1) % uv.length]; return (a[1] > v) !== (c[1] > v) ? [a[0] + (c[0] - a[0]) * (v - a[1]) / (c[1] - a[1])] : []; });
  return us.length > 1 ? [Math.min(...us), Math.max(...us)] : null;
};

/** Main hall between the tracks: green gabled roof with a ridge vent behind the white art deco east front of 1928. */
function hall(ctx, { M, put, keep, frame, wallBox }, b, p) {
  const { FT, LK, LMK, box, cyl, edges, ext, tris, quad } = ctx, { fid, ring } = b, o = wallBox(ring), E = 5.4, T = p.h;
  put(M.stone, ext([LK.offR(ring, 0.1)], -0.15, 0.5), fid);
  put(M.white, ext([ring], 0.5, E), fid);
  for (const e of edges(ring, 4)) {
    const n = Math.max(1, Math.floor(e.l / 4)), s = e.l / n;
    for (let i = 0; i < n; i++) { put(M.dark, box(e.fr, (i + 0.5) * s, -0.02, 1.2, 1.7, 2.7, 0.12), fid); put(M.cream, box(e.fr, (i + 0.5) * s, -0.08, 3.9, 2.1, 0.18, 0.2), fid); }
  }
  const u0 = o.u0 - 0.6, u1 = o.u1 - 1.2, v0 = o.v0 - 0.8, v1 = o.v1 + 0.8, m = (v0 + v1) / 2;
  const slab = (a, c, ya, yc) => quad(o.P3(u0, a, ya), o.P3(u1, a, ya), o.P3(u1, c, yc), o.P3(u0, c, yc));
  LMK.putC(ctx.stallLM, tris([...slab(v0, m, E, T), ...slab(v1, m, E, T)], true), fid, green);
  for (const u of [u0 + 0.4, u1 - 0.4]) put(M.white, tris([o.P3(u, v0 + 0.5, E), o.P3(u, v1 - 0.5, E), o.P3(u, m, T - 0.25)], true), fid);
  put(M.white, box(o, (u0 + u1) / 2, m, T - 0.9, (u1 - u0) * 0.8, 1.1, 2.6), fid); // ridge vent
  LMK.putC(ctx.stallLM, box(o, (u0 + u1) / 2, m, T + 0.2, (u1 - u0) * 0.82, 0.18, 3.6), fid, green);

  // East front, 15.5 m wide; proportions measured on the 2025 photograph
  const f = frame(5111.6, 708.2, 0.064), wall = (u, v, y, du, h, dv, mat = M.white) => put(mat, box(f, u, v, y, du, h, dv), fid);
  wall(-0.6, 0, -0.15, 1.6, 7.45, 15.5);
  wall(-0.5, 0, 7.1, 1.9, 0.22, 15.8);
  wall(-0.3, 0, -0.15, 2.1, 8.5, 6.8);
  for (const s of [-1, 1]) {
    wall(-0.1, s * 3.4, -0.15, 2.4, 7.85, 1.15); // pylons beside the centre bay
    for (let i = 0; i < 9; i++) keep(M.cream, box(f, 0.24, s * (4.3 + i * 0.4), 6.45, 0.1, 0.5, 0.2), fid); // fluted frieze
    for (const k of [-1, 0, 1]) {
      const v = s * 5.75 + k * 0.72;
      wall(0.22, v, 3.1, 0.1, 2.25, 0.56, M.cream); // pierced panels
      for (let q = 0; q < 6; q++) keep(M.stone, box(f, 0.29, v, 3.28 + q * 0.36, 0.06, 0.18, 0.3), fid);
      wall(0.22, v, 0.85, 0.12, 1.5, 0.56, M.dark);
    }
    keep(M.stone, box(f, 0.8, s * 2.05, 3.1, 0.08, 2.25, 0.34), fid);
  }
  put(M.white, tris([f.P3(0.75, -3.1, 8.35), f.P3(0.75, 3.1, 8.35), f.P3(0.75, 0, 8.95)], true), fid);
  for (let i = -2; i <= 2; i++) { wall(0.8, i * 0.66, 3.1, 0.12, 2.35, 0.5, M.dark); keep(M.gold, box(f, 0.86, i * 0.66 + 0.33, 3.1, 0.06, 2.35, 0.07), fid); }
  wall(1.5, 0, 2.55, 1.9, 0.3, 4.9); // porch slab
  wall(0.8, 0, 0, 0.14, 2.45, 3.3, M.dark);
  wall(0.86, 0, 0.1, 0.1, 2.2, 2.7, ctx.lampLM);
  const [tx, tz] = f.P(0.82, 0);
  put3DText({ put: keep }, M.gold, 'YOGYAKARTA', tx, 6.05, tz, f.u[0], f.u[1], 0.52, 0.1, fid, 0.09, 0.03);
  // Forecourt: grey paving, planted bed and flagpole
  wall(13.5, 0, -0.15, 25.5, 0.21, 15.5, M.pave);
  wall(17, 0, -0.1, 12, 0.35, 3.4, M.stone); LMK.putC(ctx.stallLM, box(f, 17, 0, 0.2, 11.6, 0.1, 3), fid, 0x5d8a3c);
  const [px, pz] = f.P(13.5, 0);
  keep(M.white, cyl(px, pz, 0, 11, 0.09, 0.06, 8), fid);
  keep(M.red, box(f, 13.5, 0.85, 9.95, 0.05, 0.5, 1.5), fid); keep(M.white, box(f, 13.5, 0.85, 9.45, 0.05, 0.5, 1.5), fid);
  FT[fid].top = T + 1.4;
}

/** Curved (Tugu) or gabled (Lempuyangan) sheet roofs on branching white columns that stand on the platforms only. */
function canopy(ctx, { M, put, keep, frame, wallBox }, b, p) {
  const { FT, LMK, box, cyl, inRing, tris, quad } = ctx, { fid, ring } = b, o = wallBox(ring), E = 6.4;
  const uv = ring.map(q => [(q[0] - o.cx) * o.u[0] + (q[1] - o.cz) * o.u[1], (q[0] - o.cx) * o.v[0] + (q[1] - o.cz) * o.v[1]]);
  const fr = o, lo = Math.min(...uv.map(q => q[1])), hi = Math.max(...uv.map(q => q[1]));
  const n = Math.max(1, Math.round((hi - lo) / 10)), W = (hi - lo) / n, N = p.gable ? 2 : 6, rise = p.gable ? 1.9 : 1.7;
  for (let k = 0; k < n; k++) {
    const m = lo + (k + 0.5) * W, at = [m - W * 0.3, m, m + W * 0.3].map(v => span(uv, v)).filter(Boolean);
    if (!at.length) continue;
    const u0 = Math.min(...at.map(q => q[0])), u1 = Math.max(...at.map(q => q[1])), skin = [], end = [];
    const pt = i => { const t = i / N * 2 - 1; return [m + t * W / 2, E + rise * (1 - t * t)]; };
    for (let i = 0; i < N; i++) {
      const [v0, y0] = pt(i), [v1, y1] = pt(i + 1);
      skin.push(...quad(fr.P3(u0, v0, y0), fr.P3(u1, v0, y0), fr.P3(u1, v1, y1), fr.P3(u0, v1, y1)));
      for (const u of [u0 + 0.2, u1 - 0.2]) end.push(fr.P3(u, m, E), fr.P3(u, v0, y0 - 0.12), fr.P3(u, v1, y1 - 0.12));
    }
    LMK.putC(ctx.stallLM, tris(skin, true), fid, roof);
    LMK.putC(ctx.stallLM, tris(end, true), fid, green);
    LMK.putC(ctx.stallLM, box(fr, (u0 + u1) / 2, m, E + rise, u1 - u0, 0.5, 1.5), fid, 0x6d7577); // ridge light
    for (const s of [-1, 1]) put(M.green, box(fr, (u0 + u1) / 2, m + s * (W / 2 - 0.1), E - 0.4, u1 - u0, 0.42, 0.2), fid);
  }
  for (const [ax, az, bx, bz] of PLATFORMS[p.at]) {
    const L = Math.hypot(bx - ax, bz - az), f = frame(ax, az, Math.atan2(bz - az, bx - ax));
    for (let s = 6; s < L; s += 14) {
      const [x, z] = f.P(s, 0);
      if (!inRing(x, z, ring)) continue;
      put(M.white, cyl(x, z, 0, 4.4, 0.2, 0.16, 8), fid);
      for (const e of [-1, 1]) for (const g of [-1, 1]) keep(M.white, tris(quad(f.P3(s, 0, 4.1), f.P3(s, 0, 4.45), f.P3(s + e * 2.9, g * 1.3, E + 0.25), f.P3(s + e * 2.9, g * 1.3, E - 0.05)), true), fid);
    }
  }
  FT[fid].top = E + rise + 1;
}

/** White single-storey range with a shallow tiled roof; returns its eave height. */
function range(ctx, { M, put, wallBox }, b, E, tone, rise) {
  const { LK, LMK, box, edges, ext } = ctx, { fid, ring } = b, o = wallBox(ring);
  put(M.stone, ext([LK.offR(ring, 0.1)], -0.15, 0.6), fid);
  put(M.white, ext([ring], 0.6, E), fid);
  for (const e of edges(ring, 5)) {
    const n = Math.max(1, Math.floor(e.l / 4.4)), s = e.l / n;
    for (let i = 0; i < n; i++) { put(M.dark, box(e.fr, (i + 0.5) * s, -0.02, 1.0, 1.9, 2.4, 0.12), fid); put(M.green, box(e.fr, (i + 0.5) * s, -0.4, 3.6, 2.5, 0.12, 0.9), fid); }
  }
  LMK.putC(ctx.stallLM, LK.polyLimasan(LK.offR(ring, 0.8), E, rise, 0.3, o.W * 0.45, 4), fid, tone);
}

/** South building with the grey drop-off canopy on its service lane. */
function south(ctx, kit, b, p) {
  const { FT, box } = ctx, { M, put, keep, frame } = kit, { fid } = b, f = frame(4982, 757.6, Math.PI / 2 + 0.075);
  range(ctx, kit, b, 4.6, rust, p.h - 4.6);
  for (const s of [-1, 0, 1]) for (const u of [1.2, 8.4]) put(M.white, box(f, u, s * 9.5, -0.1, 0.9, 5.2, 0.9), fid);
  put(M.stone, box(f, 4.8, 0, 5.0, 10.4, 1.0, 23), fid);
  put(M.white, box(f, 10.05, 0, 4.95, 0.12, 1.1, 23.1), fid);
  const [x, z] = f.P(9.8, 0);
  put3DText({ put: keep }, M.white, 'STASIUN YOGYAKARTA', x, 6.15, z, f.u[0], f.u[1], 1.15, 0.16, fid, 0.12, 0.03);
  FT[fid].top = p.h + 1;
}

/** Long platform building; the gabled front with a half-round window faces Jalan Lempuyangan. */
function lempuyangan(ctx, kit, b, p) {
  const { FT, box, tris } = ctx, { M, put, keep, frame } = kit, { fid } = b, f = frame(6336, 828, Math.PI / 2 + 0.08), W = 15;
  range(ctx, kit, b, 4.7, 0x5c5f60, 2.6);
  put(M.white, box(f, -1.6, 0, -0.15, 3.6, 6.75, W), fid);
  put(M.white, tris([f.P3(0.22, -W / 2, 6.6), f.P3(0.22, W / 2, 6.6), f.P3(0.22, 0, p.h)], true), fid);
  for (const s of [-1, 1]) {
    put(M.cream, tris(ctx.quad(f.P3(-3.4, s * (W / 2 + 0.2), 6.5), f.P3(0.5, s * (W / 2 + 0.2), 6.5), f.P3(0.5, 0, p.h + 0.1), f.P3(-3.4, 0, p.h + 0.1)), true), fid);
    put(M.dark, box(f, 0.22, s * 5.4, 2.9, 0.12, 2.6, 1.3), fid);
    put(M.dark, box(f, 0.22, s * 5.4, 0.8, 0.12, 1.3, 1.7), fid);
  }
  const fan = [];
  for (let i = 0; i < 8; i++) { const a = Math.PI * i / 8, c = Math.PI * (i + 1) / 8; fan.push(f.P3(0.27, 0, 3.75), f.P3(0.27, Math.cos(a) * 1.9, 3.75 + Math.sin(a) * 1.9), f.P3(0.27, Math.cos(c) * 1.9, 3.75 + Math.sin(c) * 1.9)); }
  put(M.dark, tris(fan, true), fid);
  for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; keep(M.white, tris(ctx.quad(f.P3(0.32, 0, 3.7), f.P3(0.32, 0.08, 3.8), f.P3(0.32, Math.cos(a) * 1.9 + 0.05, 3.75 + Math.sin(a) * 1.9), f.P3(0.32, Math.cos(a) * 1.9 - 0.05, 3.75 + Math.sin(a) * 1.9)), true), fid); }
  put(M.white, box(f, 1.0, 0, 3.3, 1.8, 0.28, 6), fid);
  put(M.dark, box(f, 0.24, 0, 0, 0.12, 2.8, 3.6), fid);
  const [x, z] = f.P(1.75, 0);
  put3DText({ put: keep }, M.orange, 'STASIUN LEMPUYANGAN', x, 3.62, z, f.u[0], f.u[1], 0.5, 0.08, fid, 0.09, 0.03);
  FT[fid].top = p.h + 1;
}

/** Walled ramps and plate girders that carry both main tracks over Jalan Tentara Rakyat Mataram and at Kewek. */
export function buildRailBridges(ctx, { M, put, frame }) {
  const { addFeat, box, tris, quad } = ctx, HALF = 2.6;
  if (LITE_KOTAGEDE) return;
  RAIL_RAMPS.forEach((r, i) => {
    const tracks = ctx.RAILPL.filter(t => t.pl.p.some(q => q[0] > r.from && q[0] < r.to));
    /** Outermost track centres at world x. */
    const at = x => {
      const zs = tracks.flatMap(t => t.pl.p.slice(1).flatMap((q, k) => { const a = t.pl.p[k]; return (a[0] - x) * (q[0] - x) <= 0 && a[0] !== q[0] ? [a[1] + (q[1] - a[1]) * (x - a[0]) / (q[0] - a[0])] : []; }));
      return zs.length ? [Math.min(...zs), Math.max(...zs)] : null;
    };
    const mid = (r.x0 + r.x1) / 2, c = at(mid);
    if (!c) return;
    const fid = addFeat('b', { id: `yogya_rail_bridge${i}`, n: r.n, t: 'bridge', h: r.h, hs: 1, r: [] }, [mid, (c[0] + c[1]) / 2], r.h + 2);
    const wall = [], top = [];
    for (const [a, z] of [[r.from, r.x0], [r.x1, r.to]]) {
      const n = Math.ceil((z - a) / 6), row = [];
      for (let k = 0; k <= n; k++) { const x = a + (z - a) * k / n, q = at(x); if (q) row.push([x, q[0] - HALF, q[1] + HALF, yogyaRailY(x) + 0.12]); }
      for (let k = 1; k < row.length; k++) {
        const [x0, n0, s0, y0] = row[k - 1], [x1, n1, s1, y1] = row[k];
        wall.push(...quad([x0, -0.15, n0], [x1, -0.15, n1], [x1, y1, n1], [x0, y0, n0]), ...quad([x0, -0.15, s0], [x1, -0.15, s1], [x1, y1, s1], [x0, y0, s0]));
        top.push(...quad([x0, y0, n0], [x1, y1, n1], [x1, y1, s1], [x0, y0, s0]));
      }
      const e = Math.abs(z - r.x0) < 1 ? row.at(-1) : row[0]; // abutment beside the span
      if (e) wall.push(...quad([e[0], -0.15, e[1]], [e[0], -0.15, e[2]], [e[0], e[3], e[2]], [e[0], e[3], e[1]]));
    }
    put(M.weathered, tris(wall, true), fid); put(M.pave, tris(top, true), fid);
    // One girder pair per main track, on piers beside the road and the river
    const A = at(r.x0), B = at(r.x1), L = r.x1 - r.x0;
    for (const k of [0, 1]) {
      const f = frame(r.x0, A[k], Math.atan2(B[k] - A[k], L));
      put(M.stone, box(f, L / 2, 0, r.h - 0.25, L + 0.6, 0.35, 4.2), fid);
      for (const s of [-1, 1]) put(M.dark, box(f, L / 2, s * 2.1, r.h - 0.95, L + 0.6, 1.5, 0.3), fid);
      if (L > 40) for (const u of [32, 62]) put(M.weathered, box(f, u, 0, -0.15, 1.5, r.h - 0.75, 4.4), fid);
    }
  });
}

const BUILD = { hall, canopy, south, lempuyangan };
export const buildStasiun = (ctx, kit, b, p) => BUILD[p.build](ctx, kit, b, p);
