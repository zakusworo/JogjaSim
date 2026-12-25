import * as THREE from 'three';
import { JENIS } from './jala.mjs';

/** Procedural city shapes for the light engine: houses, shops, streets, water. All rings are [[x, z], ...] in metres. */
export const luas = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
export const dalam = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
export const acak = n => { let x = Math.imul(n ^ 0x5bd1e995, 0x2c1b3c6d); x ^= x >>> 12; x = Math.imul(x, 0x297a2d39); x ^= x >>> 15; return (x >>> 0) / 4294967296; };
export const rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
const goyang = (c, k) => c.map(q => Math.max(0, Math.min(255, Math.round(q * k))));

const bersih = r => { const o = []; for (const p of r) { const q = o.at(-1); if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.12) o.push(p); } while (o.length > 3 && Math.hypot(o[0][0] - o.at(-1)[0], o[0][1] - o.at(-1)[1]) <= 0.12) o.pop(); return o; };
/** Outer rings run so that (-dz, dx) of each edge points out of the building; holes the other way. */
export const arah = rings => rings.map((r, i) => { const q = bersih(r); return q.length > 2 && (luas(q) > 0) === (i === 0) ? q.reverse() : q; }).filter((r, i) => r.length > 2 || i === 0);

export function segitiga(rings) {
  const V = r => r.map(q => new THREE.Vector2(q[0], q[1])), all = rings.flat();
  return THREE.ShapeUtils.triangulateShape(V(rings[0]), rings.slice(1).map(V)).map(([a, b, c]) => { const [p, q, r] = [all[a], all[b], all[c]]; return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0 ? [a, c, b] : [a, b, c]; });
}

/** Smallest box around a ring: centre, unit axis of the long side, half sizes. */
export function kotak(r) {
  let best = null;
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.6) continue;
    const ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const [x, z] of r) { const a = x * ux + z * uz, b = -x * uz + z * ux; if (a < a0) a0 = a; if (a > a1) a1 = a; if (b < b0) b0 = b; if (b > b1) b1 = b; }
    const s = (a1 - a0) * (b1 - b0); if (!best || s < best.s - 0.01) best = { s, ux, uz, a0, a1, b0, b1 };
  }
  if (!best) return null;
  const { ux, uz, a0, a1, b0, b1, s } = best, a = (a0 + a1) / 2, b = (b0 + b1) / 2, o = { x: a * ux - b * uz, z: a * uz + b * ux, ux, uz, L: (a1 - a0) / 2, W: (b1 - b0) / 2, s };
  return o.W > o.L ? { ...o, ux: -uz, uz: ux, L: o.W, W: o.L } : o;
}

/** Ring moved inwards by d metres. */
const susut = (r, d) => r.map((p, i) => {
  const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], l1 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, l2 = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1;
  const n1 = [(p[1] - a[1]) / l1, -(p[0] - a[0]) / l1], n2 = [(b[1] - p[1]) / l2, -(b[0] - p[0]) / l2], k = Math.max(0.45, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
  return [p[0] + (n1[0] + n2[0]) / k * d, p[1] + (n1[1] + n2[1]) / k * d];
});

// Rendered walls after some rainy seasons: cream, grey-white, mint, ochre, a few brick and blue ones
const DINDING = [0xd9cfb8, 0xcfc1a3, 0xdcd8cc, 0xbfc7bf, 0xcdb48f, 0xb7c4c1, 0xd6c49e, 0xc4b6a8, 0xaebb9f, 0xd4cab4, 0xbf9f74, 0xcac8c1, 0xa5b3bd, 0xb98a6c, 0xe2dccb, 0xc9b9a0].map(rgb);
const KANTOR = [0xc3beb2, 0xa8aaa8, 0xcdc6b6, 0x8f979c, 0xb8a68c, 0xd3cfc4, 0x9d9184, 0xaeb5b8].map(rgb);
const KANOPI = [0x7b2b26, 0x2c5b46, 0x2d4a72, 0x8f9698, 0x6d6f70, 0xa06a2c, 0xb9b4a6, 0x4c5356].map(rgb), PAPAN = [0x9d1f1c, 0x1c4d8e, 0xc18a1d, 0x1f6b3c, 0xd8d3c6, 0x2b2b2e, 0xb4551f].map(rgb);
const GENTENG = [0x7d4a38, 0x86543f, 0x6f3f30, 0x93634c, 0x5f3d33, 0x7a5344, 0x54403a, 0x9b735f, 0x6b4a3e, 0x4e3c35, 0x8a4636, 0x5c5550, 0x74625a, 0x81513d].map(rgb);
const SENG = [0x7c8387, 0x92989a, 0x4f6b72, 0x6b4338, 0x5c7560, 0x858d90, 0x6e6259].map(rgb), DAK = [0x8f8b82, 0x7f7c75, 0x9c978b, 0x6f6e6a, 0x86806f, 0x77756f].map(rgb);
const USAHA = /shop|retail|commercial|mall|department|convenience|supermarket|restaurant|cafe|food|bank|office|marketplace|pharmacy|laundry|copyshop|guest_house/, BESAR = /university|college|hospital|government|hotel|office|apartments|dormitory|school|library|research|laborator/;

/** One footprint. `ramai`: it faces a main street; `jalan(x, z)`: that spot lies beside one. Returns the box used for picking. */
export function bangunan(J, D, rec, rings, seed, ramai, jalan = () => false) {
  rings = arah(rings); const r = rings[0]; if (r.length < 3) return null;
  const A = Math.abs(luas(r)), o = kotak(r); if (!o || A < 5) return null;
  const s = seed & 255, k1 = acak(seed), k2 = acak(seed + 77), k3 = acak(seed + 991), k4 = acak(seed + 4021), t = rec.t || '', toko = USAHA.test(t) || (ramai && k3 < 0.75), besar = BESAR.test(t);
  let h = rec.h; if (rec.hs === 0 || !rec.lv) h = A < 260 && !besar ? (k2 < 0.7 ? 3.3 + k1 * 0.7 : 6.2 + k1 * 0.8) : h; if (toko && h < 6 && k4 < 0.55) h = 6.8 + k1; h = Math.max(2.6, h);
  const kind = h > 13 || (besar && h > 9) ? JENIS.kantor : toko ? JENIS.ruko : JENIS.rumah;
  const W0 = kind === JENIS.kantor ? KANTOR : DINDING, wall = goyang(W0[Math.floor(k1 * W0.length)], 0.86 + k2 * 0.18), rect = A / Math.max(1, o.s) > 0.78 && rings.length === 1;
  const low = h < 13.5 && o.W < 15 && rec.rf !== 0 && !(kind === JENIS.ruko && k4 > 0.62), top = h * 2;
  J.room(rings.reduce((n, q) => n + q.length * 8 + 12, 40));
  const walls = (ring, y0, y1, c, kd, ao0 = 130, H = top) => { let u = 0, a = J.vert(ring[0][0], y0, ring[0][1], c, kd, { u, ao: ao0, h: H, seed: s }), b = J.vert(ring[0][0], y1, ring[0][1], c, kd, { u, h: H, seed: s }); for (let i = 1; i <= ring.length; i++) { const p = ring[i - 1], q = ring[i % ring.length]; u += Math.hypot(q[0] - p[0], q[1] - p[1]); const d = J.vert(q[0], y0, q[1], c, kd, { u, ao: ao0, h: H, seed: s }), e = J.vert(q[0], y1, q[1], c, kd, { u, h: H, seed: s }); J.quad(a, d, e, b); a = d; b = e; } };
  const cap = (rs, y, c, kd) => { const base = rs.flat().map(p => J.vert(p[0], y, p[1], c, kd, { seed: s })); for (const f of segitiga(rs)) J.tri(base[f[0]], base[f[1]], base[f[2]]); };
  for (const q of rings) walls(q, -0.1, h, wall, kind);
  const P = (a, b, y, c, kd) => J.vert(o.x + o.ux * a - o.uz * b, y, o.z + o.uz * a + o.ux * b, c, kd, { seed: s });
  if (low && rect) {
    const metal = k3 > 0.9 || (A > 420 && k3 > 0.55), kd = metal ? JENIS.seng : JENIS.genteng, c = goyang(metal ? SENG[Math.floor(k2 * SENG.length)] : GENTENG[Math.floor(k2 * GENTENG.length)], 0.88 + k1 * 0.24), e = 0.55, L = o.L + e, W = o.W + e, rise = Math.min(metal ? 2.2 : 4.4, W * (metal ? 0.28 : 0.52)), y = h - 0.12;
    if (metal || k4 > 0.66) { // gable
      const [a, b, d, f, m, n] = [P(-L, -W, y, c, kd), P(L, -W, y, c, kd), P(L, W, y, c, kd), P(-L, W, y, c, kd), P(-L, 0, y + rise, c, kd), P(L, 0, y + rise, c, kd)];
      J.idx.push(a, m, n, a, n, b, d, n, m, d, m, f);
      for (const sd of [-1, 1]) { const q = [P(sd * o.L, -o.W, h, wall, JENIS.polos), P(sd * o.L, o.W, h, wall, JENIS.polos), P(sd * o.L, 0, y + rise - 0.1, wall, JENIS.polos)]; if (sd > 0) J.idx.push(q[0], q[2], q[1]); else J.idx.push(q[0], q[1], q[2]); }
    } else {
      const R = Math.max(0.05, L - W), [a, b, d, f, m, n] = [P(-L, -W, y, c, kd), P(L, -W, y, c, kd), P(L, W, y, c, kd), P(-L, W, y, c, kd), P(-R, 0, y + rise, c, kd), P(R, 0, y + rise, c, kd)];
      J.idx.push(a, m, n, a, n, b, d, n, m, d, m, f, b, n, d, f, m, a);
    }
  } else if (low && rings.length === 1 && A > 30) { // roof that follows an irregular outline
    const c = goyang(GENTENG[Math.floor(k2 * GENTENG.length)], 0.88 + k1 * 0.24), out = susut(r, -0.45), d = Math.min(3.4, o.W * 0.42), inn = susut(r, d), ok = Math.abs(luas(inn)) < A && luas(inn) * luas(r) > 0 && inn.every(p => dalam(p[0], p[1], r)), y = h - 0.1;
    if (!ok) cap(rings, h, goyang(DAK[Math.floor(k2 * DAK.length)], 0.95), JENIS.dak);
    else { const e = out.map(p => J.vert(p[0], y, p[1], c, JENIS.genteng, { seed: s })), m = inn.map(p => J.vert(p[0], y + d * 0.56, p[1], c, JENIS.genteng, { seed: s })); for (let i = 0; i < r.length; i++) { const j = (i + 1) % r.length; J.quad(e[i], e[j], m[j], m[i]); } for (const f of segitiga([inn])) J.tri(m[f[0]], m[f[1]], m[f[2]]); }
  } else { // slab roof behind a parapet
    const c = goyang(DAK[Math.floor(k2 * DAK.length)], 0.92 + k1 * 0.12), ph = h > 5.5 ? 0.9 : 0.35, inn = susut(r, 0.3), y = h - ph; let a = null;
    if (Math.abs(luas(inn)) < A * 1.02 && r.length < 60) { a = r.map((p, i) => [J.vert(p[0], h, p[1], wall, JENIS.polos, { seed: s }), J.vert(inn[i][0], h, inn[i][1], wall, JENIS.polos, { seed: s }), J.vert(inn[i][0], y, inn[i][1], wall, JENIS.polos, { ao: 170, seed: s })]); for (let i = 0; i < r.length; i++) { const p = a[i], q = a[(i + 1) % r.length]; J.quad(p[0], q[0], q[1], p[1]); J.quad(p[1], q[1], q[2], p[2]); } }
    cap(a ? [inn, ...rings.slice(1)] : rings, a ? y : h, c, JENIS.dak);
    if (A > 60) { D.room(60); const n = Math.min(7, 1 + Math.floor(A / 160)); for (let i = 0; i < n; i++) { const a1 = (acak(seed + i * 13) - 0.5) * o.L * 1.3, b1 = (acak(seed + i * 29) - 0.5) * o.W * 1.3, x = o.x + o.ux * a1 - o.uz * b1, z = o.z + o.uz * a1 + o.ux * b1; if (dalam(x, z, inn)) balok(D, x, y, z, 0.5 + acak(seed + i) * 0.9, 0.7 + acak(seed + i * 3) * 0.7, 0.45 + acak(seed + i * 5) * 0.5, o.ux, o.uz, i % 3 ? [205, 207, 204] : [120, 124, 126]); } }
  }
  // Street fronts: awnings over the shop doors, blade signs, and air conditioners under the windows
  if (kind !== JENIS.rumah || k3 < 0.3) for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 2.6 || l > 90) continue; const ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, nx = -uz, nz = ux, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, depan = jalan(mx + nx * 2, mz + nz * 2), kk = seed + i * 97;
    if (depan && kind === JENIS.ruko && h > 3) for (let u = 0.2, n = 0; u < l - 2 && n < 14; n++) { const w = Math.min(l - u - 0.1, 3 + acak(kk + n * 7) * 2.4), a = u, b = u + w - 0.12; u += w; if (acak(kk + n * 13) < 0.3) continue; D.room(40); const y = 2.95 + acak(kk + n) * 0.25, d = 1.1 + acak(kk + n * 3) * 0.6, c = KANOPI[Math.floor(acak(kk + n * 17) * KANOPI.length)], V = (t, o, yy) => D.vert(p[0] + ux * t + nx * o, yy, p[1] + uz * t + nz * o, c, JENIS.polos), v = [V(a, 0, y), V(b, 0, y), V(b, d, y - 0.34), V(a, d, y - 0.34), V(b, d, y - 0.5), V(a, d, y - 0.5)]; D.quad(v[0], v[1], v[2], v[3]); D.quad(v[3], v[2], v[4], v[5]);
      if (h > 6 && acak(kk + n * 23) < 0.3) { const t = a + 0.3, c2 = PAPAN[Math.floor(acak(kk + n * 29) * PAPAN.length)]; balok(D, p[0] + ux * t + nx * 0.62, 3.7, p[1] + uz * t + nz * 0.62, 0.07, 1 + acak(kk + n * 31) * 1.1, 0.5, ux, uz, c2); } }
    if (h > 5.5 && l > 4 && !(kind === JENIS.kantor && s % 5 % 2 === 1)) for (let n = 0; n < Math.min(4, 1 + Math.floor(l * h / 240)); n++) { if (acak(kk + n * 41) < (depan ? 0.7 : 0.5)) continue; const lt = Math.max(1, Math.round(h / 3.4)), t = 0.9 + acak(kk + n * 43) * (l - 1.8), y = (1 + Math.floor(acak(kk + n * 47) * (lt - 1))) * h / lt + 0.3; if (y > h - 1.2) continue; balok(D, p[0] + ux * t + nx * 0.2, y, p[1] + uz * t + nz * 0.2, 0.4, 0.55, 0.17, ux, uz, [196, 198, 195]); balok(D, p[0] + ux * t + nx * 0.385, y + 0.07, p[1] + uz * t + nz * 0.385, 0.2, 0.4, 0.012, ux, uz, [74, 78, 80]); }
  }
  // Flat roofs carry a stair house, water tanks and, on bigger buildings, a plant room
  if (!low && A > 55 && h > 5.5) {
    const di = (a, b, w) => { const x = o.x + o.ux * a - o.uz * b, z = o.z + o.uz * a + o.ux * b; return [[w, w], [w, -w], [-w, w], [-w, -w]].every(([s1, s2]) => dalam(x + o.ux * s1 - o.uz * s2, z + o.uz * s1 + o.ux * s2, r)) ? [x, z] : null; }, y = h - 0.9, sb = goyang(wall, 0.94); let q = di((k3 < 0.5 ? -1 : 1) * o.L * 0.62, (k4 < 0.5 ? -1 : 1) * o.W * 0.45, 1.5);
    if (q && k2 < 0.8) { balok(D, q[0], y, q[1], 1.5, 3.3, 1.35, o.ux, o.uz, sb, JENIS.polos); balok(D, q[0], y + 3.3, q[1], 1.75, 0.14, 1.6, o.ux, o.uz, [168, 164, 154]); }
    if (A > 500 && (q = di(o.L * 0.1, 0, 3))) { balok(D, q[0], y, q[1], Math.min(6, o.L * 0.3), 2.6, Math.min(3, o.W * 0.4), o.ux, o.uz, sb); for (let i = 0; i < 4; i++) if ((q = di(-o.L * 0.5 + i * 2.6, o.W * 0.5, 1))) { balok(D, q[0], y, q[1], 0.95, 1.15, 0.8, o.ux, o.uz, [188, 190, 187]); balok(D, q[0], y + 1.15, q[1], 0.5, 0.06, 0.5, o.ux, o.uz, [60, 64, 66]); } }
    for (let i = 0; i < 1 + (A > 200) + (A > 700); i++) if ((q = di((acak(seed + i * 59) - 0.5) * o.L * 1.5, (acak(seed + i * 61) - 0.5) * o.W * 1.4, 0.8))) { D.room(120); balok(D, q[0], y, q[1], 0.75, 1.3, 0.75, o.ux, o.uz, [140, 136, 128]); tabung(D, q[0], y + 1.3, q[1], 0.62, 1.35, [[198, 106, 44], [58, 98, 150], [176, 180, 180]][Math.floor(acak(seed + i * 67) * 3)]); }
  }
  // Water tank on a stand, the orange or blue "toren" behind many Indonesian houses
  if (A > 45 && A < 420 && k4 < 0.09) { D.room(90); const x = o.x + o.ux * (o.L + 0.9), z = o.z + o.uz * (o.L + 0.9), y = h + 0.6; balok(D, x, 0, z, 0.2, y, 0.2, o.ux, o.uz, [122, 116, 108]); balok(D, x, y - 0.12, z, 0.7, 0.12, 0.7, o.ux, o.uz, [122, 116, 108]); tabung(D, x, y, z, 0.6, 1.3, k2 < 0.7 ? [198, 106, 44] : [58, 98, 150]); }
  return { x: o.x, z: o.z, ux: o.ux, uz: o.uz, L: o.L, W: o.W, h: low ? h + Math.min(4, o.W * 0.5) : h };
}

/** Upright box centred on x, z; a and b are half sizes along and across (ux, uz). */
export function balok(J, x, y, z, a, h, b, ux, uz, c, kind = JENIS.polos, seed = 0) {
  J.room(8); const P = (s, t, k) => J.vert(x + ux * a * s - uz * b * t, y + h * k, z + uz * a * s + ux * b * t, c, kind, { ao: k ? 255 : 170, h: (y + h) * 2, seed, u: 1 + s + t }), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], lo = q.map(p => P(...p, 0)), hi = q.map(p => P(...p, 1));
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; J.quad(lo[j], lo[i], hi[i], hi[j]); } J.quad(hi[0], hi[3], hi[2], hi[1]);
}
export function tabung(J, x, y, z, r, h, c, n = 8, kind = JENIS.polos) {
  J.room(n * 2 + 1); const lo = [], hi = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, p = [x + Math.cos(a) * r, z + Math.sin(a) * r]; lo.push(J.vert(p[0], y, p[1], c, kind, { ao: 190 })); hi.push(J.vert(p[0], y + h, p[1], c, kind)); } const m = J.vert(x, y + h * 1.12, z, c, kind);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; J.quad(lo[j], lo[i], hi[i], hi[j]); J.idx.push(hi[j], hi[i], m); }
}

/** Flat area at height y. */
export function bidang(J, rings, y, c, kind, seed = 0) {
  rings = arah(rings); if (rings[0].length < 3) return; const all = rings.flat(); if (all.length > 60000) return; J.room(all.length);
  const v = all.map(p => J.vert(p[0], y, p[1], c, kind, { seed })); for (const f of segitiga(rings)) J.tri(v[f[0]], v[f[1]], v[f[2]]);
}

/** Ribbon along points; y is a height or a function of the distance and the point. */
export function pita(J, p, w, y, c, kind, { h = w * 10, seed = 0, caps = false, u0 = 0, ao = 255 } = {}) {
  p = p.filter((q, i) => !i || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > 0.05); if (p.length < 2) return; J.room(p.length * 2 + 14);
  const Y = typeof y === 'function' ? y : () => y; let u = u0, a = null, b = null;
  p.forEach((q, i) => {
    const s = p[Math.max(0, i - 1)], e = p[Math.min(p.length - 1, i + 1)]; let l1 = Math.hypot(q[0] - s[0], q[1] - s[1]) || 1, l2 = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, d1 = i ? [(q[0] - s[0]) / l1, (q[1] - s[1]) / l1] : [(e[0] - q[0]) / l2, (e[1] - q[1]) / l2], d2 = i < p.length - 1 ? [(e[0] - q[0]) / l2, (e[1] - q[1]) / l2] : d1, k = Math.max(0.6, 1 + d1[0] * d2[0] + d1[1] * d2[1]);
    const nx = -(d1[1] + d2[1]) / k * w / 2, nz = (d1[0] + d2[0]) / k * w / 2; if (i) u += l1; const yy = Y(u - u0, q);
    const m = J.vert(q[0] - nx, yy, q[1] - nz, c, kind, { u, h, seed, v: 0, ao }), n = J.vert(q[0] + nx, yy, q[1] + nz, c, kind, { u, h, seed, v: 255, ao }); if (i) J.quad(a, b, n, m); a = m; b = n;
  });
  if (caps) for (const [q, t] of [[p[0], p[1]], [p.at(-1), p.at(-2)]]) { const a0 = Math.atan2(q[1] - t[1], q[0] - t[0]), yy = Y(q === p[0] ? 0 : u - u0, q), m = J.vert(q[0], yy, q[1], c, kind, { h: 0, v: 128, seed, ao }), f = []; for (let i = 0; i <= 5; i++) { const g = a0 + (i / 5 - 0.5) * Math.PI; f.push(J.vert(q[0] + Math.cos(g) * w / 2, yy, q[1] + Math.sin(g) * w / 2, c, kind, { h: 0, v: 128, seed, ao })); } for (let i = 0; i < 5; i++) J.idx.push(m, f[i + 1], f[i]); }
}
