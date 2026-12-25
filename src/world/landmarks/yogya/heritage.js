import { HERITAGE_WALLS, TAMAN_SARI_POOLS } from './heritage-data.js';

/**
 * Walls and gates of Vredeburg, the Kraton and Taman Sari on their OSM outlines.
 * Height and thickness are not mapped except where a row has `h`: see docs/research/yogya-landmarks.md
 */
const WALL = {
  fort: { h: 5.2, t: 1.8, cap: 0.35 },
  beteng: { h: 3.6, t: 2.4, cap: 0.3 },
  wall: { h: 3.0, t: 0.5, cap: 0.18 },
  umbul: { h: 4.7, t: 0.7, cap: 0.25 }, // pink plaster around the bathing pools, read against the gate height in the photographs
};

/** Walls of Taman Sari among the rows of kind `wall`. */
const UMBUL = new Set(['w645684700', 'w645684701', 'w645684702', 'w645684703', 'w646004775']);

export function buildHeritageWalls(ctx, { M, put, frame }) {
  const { addFeat, box } = ctx;
  const names = { fort: 'Tembok Benteng Vredeburg', beteng: 'Beteng Kraton Yogyakarta', wall: 'Tembok Kompleks Kraton' };
  for (const w of HERITAGE_WALLS) {
    const k = WALL[UMBUL.has(w.id) ? 'umbul' : w.kind], h = w.h || k.h;
    if (!w.s.length) continue;
    const mid = w.s[w.s.length >> 1];
    const fid = addFeat('b', { id: w.id, n: names[w.kind], t: 'wall', h, hs: w.h ? 3 : 1, r: [] }, [mid[0], mid[1]], h + 1);
    for (const [ax, az, bx, bz] of w.s) {
      const L = Math.hypot(bx - ax, bz - az), fr = frame((ax + bx) / 2, (az + bz) / 2, Math.atan2(bz - az, bx - ax));
      put(k === WALL.umbul ? M.jambon : M.white, box(fr, 0, 0, -0.15, L + k.t * 0.5, h + 0.15, k.t), fid);
      put(k === WALL.umbul ? M.lapuk : w.kind === 'wall' ? M.white : M.cream, box(fr, 0, 0, h, L + k.t * 0.5 + 0.2, k.cap, k.t + 0.3), fid);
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
