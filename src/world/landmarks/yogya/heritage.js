import { HERITAGE_WALLS, TAMAN_SARI_POOLS } from './heritage-data.js';

/**
 * Walls and gates of Vredeburg, the Kraton and Taman Sari on their OSM outlines.
 * Height and thickness are not mapped except where a row has `h`: see docs/research/yogya-landmarks.md
 */
const WALL = {
  fort: { h: 5.2, t: 1.8, cap: 0.35 },
  beteng: { h: 3.6, t: 2.4, cap: 0.3 },
  wall: { h: 3.0, t: 0.5, cap: 0.18 },
};

export function buildHeritageWalls(ctx, { M, put, frame }) {
  const { addFeat, box } = ctx;
  const names = { fort: 'Tembok Benteng Vredeburg', beteng: 'Beteng Kraton Yogyakarta', wall: 'Tembok Kompleks Kraton' };
  for (const w of HERITAGE_WALLS) {
    const k = WALL[w.kind], h = w.h || k.h;
    if (!w.s.length) continue;
    const mid = w.s[w.s.length >> 1];
    const fid = addFeat('b', { id: w.id, n: names[w.kind], t: 'wall', h, hs: w.h ? 3 : 1, r: [] }, [mid[0], mid[1]], h + 1);
    for (const [ax, az, bx, bz] of w.s) {
      const L = Math.hypot(bx - ax, bz - az), fr = frame((ax + bx) / 2, (az + bz) / 2, Math.atan2(bz - az, bx - ax));
      put(M.white, box(fr, 0, 0, -0.15, L + k.t * 0.5, h + 0.15, k.t), fid);
      put(w.kind === 'wall' ? M.white : M.cream, box(fr, 0, 0, h, L + k.t * 0.5 + 0.2, k.cap, k.t + 0.3), fid);
      put(M.stone, box(fr, 0, 0, -0.15, L + k.t * 0.5 + 0.1, 0.6, k.t + 0.14), fid);
    }
  }
}

/** Umbul Binangun: the two sunken bathing pools with their low walls and pot fountains. */
export function buildTamanSari(ctx, { M, put, frame }) {
  const { LK, addFeat, centroid, cyl, box, ext, orient, w1Pool } = ctx;
  for (const p of TAMAN_SARI_POOLS) {
    const ring = orient([p.p])[0], c = centroid(ring);
    const fid = addFeat('b', { id: p.id, n: `Umbul Binangun Taman Sari · ${p.n}`, t: 'attraction', h: 1, hs: 1, r: [] }, c, 2);
    put(M.cream, LK.hollowParapet(ring, -0.15, 0.55, 0.9, 1.0), fid);
    put(w1Pool, ext([ring], 0.05, 0.22), fid);
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % ring.length]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const fr = frame(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
      for (let s = 2; s < L - 1; s += 4) { // planted pots along the rim
        const [x, z] = fr.P(s, -0.5);
        put(M.stone, cyl(x, z, 0.55, 0.55, 0.26, 0.36, 8), fid);
      }
    }
    put(M.stone, cyl(c[0], c[1], 0.1, 0.9, 0.5, 0.22, 10), fid);
    put(M.stone, box(frame(c[0], c[1], 0), 0, 0, 0.95, 0.9, 0.12, 0.9), fid);
  }
}

/** Plengkung: a thick white gatehouse with an arched passage along the street axis `dir`. */
export function buildPlengkung(ctx, { M, put, frame }, b, { dir, n, span = 6.2 }) {
  const { FT, ext, box, LK } = ctx, { fid, ring, o } = b;
  const fr = frame(b.cx, b.cz, Math.atan2(dir[1], dir[0])), H = 7.4, spring = 3.3;
  const ext2 = ring.map(q => [(q[0] - b.cx) * fr.u[0] + (q[1] - b.cz) * fr.u[1], (q[0] - b.cx) * fr.v[0] + (q[1] - b.cz) * fr.v[1]]);
  const U = Math.max(...ext2.map(q => Math.abs(q[0]))), V = Math.max(span / 2 + 2.2, ...ext2.map(q => Math.abs(q[1])));
  for (const s of [-1, 1]) {
    put(M.white, box(fr, 0, s * (span / 2 + (V - span / 2) / 2), -0.15, 2 * U, H + 0.15, V - span / 2), fid);
    for (const e of [-1, 1]) put(M.cream, box(fr, e * (U + 0.12), s * (span / 2 + (V - span / 2) / 2), -0.15, 0.3, H - 0.8, 1.1), fid);
  }
  const N = 9; // stepped arch ring: boxes follow the semicircle, solid masonry above
  for (let i = 0; i < N; i++) {
    const v = ((i + 0.5) / N - 0.5) * span, y = spring + Math.sqrt(Math.max(0, (span / 2) ** 2 - v * v)) * 0.9;
    put(M.white, box(fr, 0, v, y, 2 * U, H - y, span / N + 0.02), fid);
  }
  put(M.cream, box(fr, 0, 0, H, 2 * U + 0.7, 0.4, 2 * V + 0.7), fid);
  for (const e of [-1, 1]) {
    put(M.white, box(fr, e * (U - 0.25), 0, H + 0.4, 0.4, 0.9, 2 * V), fid);
    put(M.white, box(fr, e * (U - 0.25), 0, H + 1.3, 0.42, 1.0, V), fid);
    put(M.gold, box(fr, e * (U - 0.25), 0, H + 2.3, 0.5, 0.5, 1.1), fid);
  }
  FT[fid].top = H + 4;
}

/** Ringin kurung: the four walled banyans at the centre of both squares (OSM nodes tagged Ficus / Beringin). */
const RINGIN = [
  ['n6895676227', 5144.9, 2332.8, 'Alun-Alun Utara'], ['n6895665972', 5167.8, 2335.1, 'Alun-Alun Utara'],
  ['n11911385559', 5010.4, 3207.4, 'Alun-Alun Kidul'], ['n5318155228', 5034.9, 3208.2, 'Alun-Alun Kidul'],
];
export function buildRinginKurung(ctx, { M, put, frame }) {
  const { addFeat, box } = ctx, S = 4.2;
  ctx.state.EXTRA_TREES ||= [];
  for (const [id, x, z, where] of RINGIN) {
    const fid = addFeat('b', { id, n: `Ringin Kurung ${where}`, t: 'monument', h: 1.7, hs: 1, r: [] }, [x, z], 3);
    for (let k = 0; k < 4; k++) {
      const f = frame(x, z, k * Math.PI / 2 + 0.05);
      put(M.white, box(f, S, 0, -0.15, 0.32, 0.75, 2 * S), fid);
      put(M.white, box(f, S, 0, 1.35, 0.4, 0.2, 2 * S + 0.3), fid);
      for (let v = -S + 0.4; v < S; v += 0.6) put(M.white, box(f, S, v, 0.6, 0.2, 0.75, 0.3), fid); // pierced balustrade
      put(M.white, box(f, S, S, -0.15, 0.6, 1.95, 0.6), fid);
    }
    ctx.state.EXTRA_TREES.push([x, z, 'beringin', 1.15, 1.1, 2, 0.1]);
  }
}
