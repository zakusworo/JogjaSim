import { mapXZ } from '../../../data/yogya-maps.js';
import { candiKit } from './candi.js';

/** Convex outline of a ring. */
const selubung = ring => {
  const p = [...ring].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = q => { const h = []; for (const c of q) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (c[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (c[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(c); } h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
};

/** Prambanan plain and the Boko hills: temple compounds, Ratu Boko's gates, the Breksi quarry. */
export function bangunPrambanan(ctx, L, C) {
  const T = candiKit(ctx, C, L.y), { STONE, DARK } = T, { LK } = ctx, situs = ctx.DIY.situs || [];
  T.semua(situs, { skip: new Set(['w1264965331', 'w1264965332', 'w1264965337', 'w1264965338', 'w1264965334', 'w1264971847', 'w1264971848', 'w1264976871', 'w1264965336', 'w1264965335', 'w1264965333']) });

  // Prambanan courts: the raised central court, then the lower field of small shrines
  const wall = (cx, cz, hw, hd, y0, h, t, gap = 7) => {
    const B = C.batch(-1), fr = LK.frame(cx, cz, 0);
    for (const s of [-1, 1]) for (const k of [-1, 1]) { const l = hw - gap / 2; B.box(STONE[1], fr, k * (gap / 2 + l / 2), s * hd, y0 - 0.4, l, h + 0.4, t); const m = hd - gap / 2; B.box(STONE[1], fr, s * hw, k * (gap / 2 + m / 2), y0 - 0.4, t, h + 0.4, m); B.box(STONE[2], fr, k * (gap / 2 + 0.8), s * hd, y0, 1.6, h * 1.5, t * 1.6); B.box(STONE[2], fr, s * hw, k * (gap / 2 + 0.8), y0, t * 1.6, h * 1.5, 1.6); }
    B.done();
  };
  wall(4660.5, -994, 55.5, 54.5, 0, 2.2, 1.4); wall(4674, -993, 92, 90.5, 0, 2.2, 1.2, 12); // on the two mapped walls
  wall(4829.5, -1891, 21, 21, 0, 0.9, 0.8, 5);

  // Ratu Boko: two rows of gates facing west, three openings then five, on a stepped retaining wall
  const [bx, bz] = [4432, 1016], y0 = L.y(bx, bz), roof = (B, fr, v, w, d, y, h) => { [1.25, 1, 0.74, 0.5].forEach((k, i) => B.box(STONE[i % 3], fr, 0, v, y + h * 0.17 * i, d * k, h * 0.17, w * k)); T.puncak(B, STONE[2], ...fr.P(0, v), y + h * 0.66, h * 0.34, w * 0.16, false); };
  const fidG = ctx.addFeat('b', { id: 'w1264965332', n: 'Gapura Kraton Ratu Boko', t: 'temple', h: 9, hs: 1, r: [] }, [bx, bz], 12);
  for (const [x, outer] of [[4419, false], [4444, true]]) {
    const B = C.batch(fidG), fr = LK.frame(x, 1016, 0), base = y0 + (outer ? 1.4 : 0);
    B.box(STONE[1], fr, 0, 0, y0 - 2, 9, base - y0 + 3, 25); for (let i = 0; i < 4; i++) B.box(STONE[2], fr, -4.5 - 0.5 * (4 - i) / 2, 0, y0 - 1, 0.5 * (4 - i), 1 + (base - y0 + 1) * (i + 1) / 4, 6);
    const door = (v, w, h, top) => { for (const s of [-1, 1]) B.box(STONE[0], fr, 0, v + s * (w / 2 + 0.55), base + 1, 2.6, h, 1.1); B.box(STONE[2], fr, 0, v, base + 1 + h, 3.1, 0.7, w + 3); if (top) roof(B, fr, v, w + 2, 3, base + 1.7 + h, 3.6); };
    door(0, 3.2, 5.2, false); for (const s of [-1, 1]) { door(s * 5.3, 1.7, 3.9, true); if (outer) door(s * 9.7, 1.3, 2.7, true); }
    B.done();
  }
  // Court of the palace: pendopo and pringgitan plinths inside a wall, the cremation terrace, the pools
  const G = C.batch(ctx.addFeat('b', { id: 'w1264965338', n: 'Pendopo Kraton Ratu Boko', t: 'temple', h: 3, hs: 1, r: [] }, [4608, 1207], 5));
  for (const id of ['w1264965338', 'w1264965337', 'w1264965334', 'w1264971848', 'w1264971847', 'w1264976871', 'w1264965336', 'w1264965335', 'w1264965333']) {
    const q = situs.find(s => s.id === id); if (!q) continue;
    const ring = ctx.pts2(q.r), f = C.wallBox(ring), cu = (f.u0 + f.u1) / 2, cv = (f.v0 + f.v1) / 2, [x, z] = f.P(cu, cv), y = L.y(x, z);
    if (id === 'w1264965338') { G.box(STONE[1], f, cu, cv, y - 1, f.L * 0.62, 2.5, f.W * 0.38); G.box(STONE[1], f, cu, cv + f.W * 0.32, y - 1, f.L * 0.62, 2.5, f.W * 0.14); for (const s of [-1, 1]) { G.box(STONE[0], f, cu + s * f.L * 0.45, cv, y - 1, 1.4, 4, f.W * 0.92); G.box(STONE[0], f, cu, cv + s * f.W * 0.46, y - 1, f.L * 0.9, 4, 1.4); } for (let i = 0; i < 24; i++) G.box(STONE[2], f, cu + ((i % 6) - 2.5) * f.L * 0.095, cv + (Math.floor(i / 6) - 1.5) * f.W * 0.08, y + 1.5, 0.7, 0.35, 0.7); }
    else if (id === 'w1264965334') { G.box(STONE[1], f, cu, cv, y - 1, f.L * 0.95, 2.5, f.W * 0.95); G.box(STONE[0], f, cu, cv, y + 1.5, f.L * 0.62, 2.4, f.W * 0.62); G.box(DARK, f, cu, cv, y + 3.9, f.L * 0.2, 0.06, f.W * 0.2); }
    else { G.box(STONE[1], f, cu, cv, y - 1, f.L * 0.9, 1.9, f.W * 0.9); G.box(STONE[2], f, cu, cv, y + 0.9, f.L * 0.7, 0.5, f.W * 0.7); }
  }
  G.done();

  // Tebing Breksi: sheer quarry faces of pale tuff, stained dark by rain, with scrub on top
  const TUFF = [0xd8c69c, 0xcab588, 0xe3d4ae, 0xbfa97c], STAIN = [0x8a7550, 0x6b5a40], scrub = [];
  for (const k of ctx.DIY.rocks || []) {
    let ring = ctx.pts2(k.r); const n = ring.length, cx = ring.reduce((t, q) => t + q[0], 0) / n, cz = ring.reduce((t, q) => t + q[1], 0) / n; if (cx < 5900 || cx > 6340 || cz < 2120 || cz > 2560) continue;
    const area = Math.abs(ctx.areaR(ring)), h = area > 900 ? 18 : area > 400 ? 12 : area > 150 ? 6 : 2.2, B = C.batch(-1), y = L.y(cx, cz);
    if (area > 400) ring = selubung(ring); // the data traces only the face, the hill stands behind it
    B.prism(0x9a8f62, [ring], y - 3, y + h * 0.98);
    for (const e of ctx.edges(ring, 0.05)) { // upright cuts of uneven width and height
      const m = Math.max(1, Math.round(e.l / 2.6)), w = e.l / m;
      for (let i = 0; i < m; i++) { const u = (i + 0.5) * w, [x, z] = e.fr.P(u, 0), r = ctx.hj(x, z), s = ctx.hj(z, x), top = h * (0.97 + 0.05 * r); B.pane(TUFF[Math.floor(r * 4)], e.fr, u, -0.06 - r * 0.1, y - 3, w + 0.05, top + 3); if (h > 5 && s > 0.45) B.pane(STAIN[s > 0.75 ? 1 : 0], e.fr, u + (r - 0.5) * w * 0.5, -0.2, y + top * (1 - s * 0.75), w * (0.2 + 0.4 * r), top * s * 0.75); if (h > 5 && r > 0.8) scrub.push([x - e.n[0] * 1.6, y + h - 0.3, z - e.n[1] * 1.6, r * 9, 0.7 + s]); }
    }
    B.done();
  }
  L.tanam('semak', scrub);
  const B = C.batch(ctx.addFeat('b', { id: 'w620546188', n: 'Tebing Breksi', t: 'attraction', h: 25, hs: 1, r: [] }, [6121, 2338], 28)), [tx, tz] = [6136, 2362], ty = L.y(tx, tz);
  for (let i = 0; i < 6; i++) { const r0 = 9 + i * 1.7; for (let a = 0; a < 20; a++) { const t0 = Math.PI * (0.85 + a / 20 * 1.3), f = LK.frame(tx + Math.cos(t0) * r0, tz + Math.sin(t0) * r0, t0); B.box(TUFF[(i + a) % 2], f, 0, 0, ty - 0.5, 1.7, 0.9 + i * 0.5, r0 * 0.215); } }
  B.drum(TUFF[2], tx, tz, ty - 0.3, 0.7, 7.5, 7.5, 24); B.done();
  for (const [lon, lat] of [[110.4911, -7.7521], [110.4929, -7.7446], [110.5044, -7.7411]]) { const [x, z] = mapXZ('prambanan', lon, lat); (ctx.DIY.clear ||= []).push([x, z, 120]); }
  (ctx.DIY.clear ||= []).push([4435, 1000, 60], [4600, 1200, 60], [6121, 2338, 150], [6900, 2510, 45]);

  L.relief((h, s, n) => (s > 0.95 ? (n > 0 ? 0x9b8d6c : 0x847a5c) : n > 0.25 ? 0x6f8a44 : n > -0.3 ? 0x5a7839 : 0x4b6a33));
  L.permukiman(C);
  L.hutan((h, s, r) => (s > 1.1 ? (r < 0.3 ? 'semak' : null) : r < 0.72 ? 'pohon' : r < 0.86 ? 'semak' : 'kelapa'), 9000);
  const kam = []; for (const [x, z] of [[4420, 985], [4452, 1052], [4470, 1010], [4560, 1140], [4390, 905], [6905, 2495], [6930, 2550], [4600, -930], [4745, -1070], [4748, -915], [6095, -2160], [6100, -2300]]) kam.push([x, L.y(x, z), z, x, 1.2]);
  L.tanam('kamboja', kam);
}
