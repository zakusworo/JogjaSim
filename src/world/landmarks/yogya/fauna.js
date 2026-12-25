import { BENDA, HEWAN, ORANG } from './benda.js';
import { lahanKit } from './lahan.js';

/**
 * Pose of animal `i` that ambles from spot to spot and stops to feed. `q` = [x, z, radius, phase, size, pace].
 * `ground(x, z)` gives the height it stands on.
 */
export function jalanSantai(q, i, t, o, ground) {
  const [x, z, r, p, s, k] = q, T = 26 + k * 14, u = (t + p) / T, n = Math.floor(u), f = Math.min(1, (u - n) * 2.4), g = f * f * (3 - 2 * f);
  const ax = acak(n, i, 1), az = acak(n, i, 2), bx = acak(n + 1, i, 1), bz = acak(n + 1, i, 2);
  o.x = x + (ax + (bx - ax) * g) * r * 0.8; o.z = z + (az + (bz - az) * g) * r * 0.8;
  o.y = ground(o.x, o.z) + (f < 1 ? Math.abs(Math.sin(t * 4 + i)) * 0.03 : 0); o.ry = Math.atan2(-(bz - az), bx - ax); o.s = s;
}
/** Test whether a point lies on or beside a mapped road, from cells of 4 m marked once along every road. */
export function dekatJalan(ctx) {
  const cells = new Set();
  for (const { r, pl } of ctx.ROADS || []) { const p = pl?.p || [], w = (r?.w || 4) / 2 + 2.5; for (let i = 0; i + 1 < p.length; i++) { const dx = p[i + 1][0] - p[i][0], dz = p[i + 1][1] - p[i][1], n = Math.ceil(Math.hypot(dx, dz) / 3) || 1; for (let k = 0; k <= n; k++) for (let a = -w; a <= w; a += 2.5) for (let b = -w; b <= w; b += 2.5) cells.add(Math.round((p[i][0] + dx * k / n + a) / 4) * 65536 + Math.round((p[i][1] + dz * k / n + b) / 4)); } }
  return (x, z) => cells.has(Math.round(x / 4) * 65536 + Math.round(z / 4));
}
const acak = (k, i, c) => { const v = Math.sin(k * 12.9898 + i * 78.233 + c * 37.719) * 43758.5453; return (v - Math.floor(v)) * 1.7 - 0.85; };

/** Grazing animals of the villages (SIMULATED positions): each herd stands on open ground clear of roads, water and houses. */
const KAWANAN = [['sapi', 4, 11, 0.95, [0xffffff, 0xe8d2b8, 0xf6efe2, 0x8a7568]], ['kambing', 7, 9, 1, [0xffffff, 0xb89a78, 0x6d5a4a, 0xf4ead8]], ['kuntul', 9, 16, 1, [0xffffff]], ['bebek', 14, 7, 1, [0xffffff, 0xd9c09a, 0xb08a5c]]];
export function ternak(ctx, L, area, want = 26) {
  const [x0, z0, x1, z1] = area, { rnd } = L, jalan = dekatJalan(ctx), herds = KAWANAN.map(() => []);
  const open = (x, z, r) => { for (let i = 0; i < 9; i++) { const a = i * 0.785, k = i ? r : 0, px = x + Math.cos(a) * k, pz = z + Math.sin(a) * k; if (ctx.inBld?.(px, pz) || jalan(px, pz) || ctx.isInOpenWater?.(px, pz, 2) || (ctx.DIY?.clear || []).some(c => Math.hypot(c[0] - px, c[1] - pz) < c[2]) || (ctx.DIY?.beach || []).some(b => ctx.inRing(px, pz, ctx.pts2(b.r)))) return false; } return Math.abs(L.y(x + r, z) - L.y(x - r, z)) + Math.abs(L.y(x, z + r) - L.y(x, z - r)) < r * 0.5; };
  for (let n = 0, tries = 0; n < want && tries < want * 30; tries++) {
    const k = n % KAWANAN.length, [, size, r, s] = KAWANAN[k], x = x0 + 60 + rnd() * (x1 - x0 - 120), z = z0 + 60 + rnd() * (z1 - z0 - 120);
    if (L.y(x, z) > 160 || !open(x, z, r)) continue;
    for (let i = 0; i < size; i++) herds[k].push([x, z, r, rnd() * 100, s * (0.8 + rnd() * 0.35), rnd()]); n++;
  }
  // One mesh a herd, so a herd out of view costs neither drawing nor poses
  herds.forEach((all, k) => { const [h, size, r, , colours] = KAWANAN[k]; for (let a = 0; a < all.length; a += size) { const list = all.slice(a, a + size); L.gerak(`ternak-${h}`, HEWAN[h], size, (i, t, o) => jalanSantai(list[i], i + a, t, o, L.y), { at: [list[0][0], list[0][1]], radius: r + 40 + L.y(list[0][0], list[0][1]), colour: i => colours[(i * 7 + a) % colours.length] }); } });
}

/** Centre line of Jalan Malioboro and Margo Mulyo, OSM w357658484 and w141322063, world metres. */
const MALIOBORO = [[5351, 803], [5330, 969], [5302, 1203], [5281, 1365], [5265, 1491], [5238, 1711], [5222, 1836], [5204, 1977]];

/** Horse carriages that wait for passengers along Malioboro, on the pavement edge, each with its coachman (SIMULATED positions). */
export function buildAndong(ctx, K) {
  const L = lahanKit(ctx, K), carts = [], men = [];
  for (let k = 0; k + 1 < MALIOBORO.length; k++) {
    const [ax, az] = MALIOBORO[k], [bx, bz] = MALIOBORO[k + 1], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
    for (let d = 20; d < l - 8; d += 46) {
      const s = carts.length % 2 ? 1 : -1, x = ax + ux * d - uz * s * 6.9, z = az + uz * d + ux * s * 6.9; // facing south with the one-way traffic, behind the stone balls
      if ([-3, 0, 3].some(e => ctx.inBld?.(x + ux * e, z + uz * e)) || ctx.inBld?.(x - uz * s * 1.6, z + ux * s * 1.6)) continue;
      const ry = Math.atan2(-uz, ux); carts.push([x, 0.16, z, ry, 0.94, [0xffffff, 0xf0e2c8, 0xe6efe6][carts.length % 3]]); men.push([x - uz * s * 1.6, 0.2, z + ux * s * 1.6, ry + 1.4, 1]);
    }
  }
  L.sebar('andong', BENDA.andong, carts); L.sebar('kusir', ORANG[8] ?? ORANG[0], men); globalThis.__andong = carts.length;
}
