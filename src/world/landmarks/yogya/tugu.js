import { TUGU_AT, TUGU_ID } from './yogya-plan.js';

/**
 * Tugu Pal Putih (OSM n5380216213 / w557935922), about 15 m since the 1889 rebuild.
 * Proportions are measured on photographs scaled to that height: stepped plinth to 3.7 m,
 * inscribed body to 6 m, gilded cornice, tapered shaft to 11.7 m, crown and a gold spiral.
 * Evidence: docs/research/yogya-landmarks.md
 */
export function buildTugu(ctx, { M, put, slope, frame }) {
  const { FT, addFeat, box, cyl, spireM } = ctx, [x, z] = TUGU_AT, fr = frame(x, z, 0);
  const fid = addFeat('b', { id: TUGU_ID, n: 'Tugu Pal Putih Yogyakarta', t: 'monument', h: 15, hs: 3, r: [] }, TUGU_AT, 16);
  const sq = (mat, y, w, h) => put(mat, box(fr, 0, 0, y, w, h, w), fid);
  const taper = (mat, y0, w0, y1, w1) => put(mat, slope(fr, 0, 0, w0 / 2, w0 / 2, y0, w1 / 2, w1 / 2, y1), fid);
  sq(M.white, -0.15, 5.2, 0.8); taper(M.white, 0.65, 5.2, 0.8, 4.6);
  sq(M.white, 0.65, 4.4, 0.85); sq(M.white, 1.5, 3.6, 0.65); sq(M.white, 2.15, 3.0, 0.6);
  taper(M.white, 2.75, 2.9, 3.6, 2.3); sq(M.white, 3.55, 2.45, 0.16);
  sq(M.white, 3.7, 1.96, 2.4);
  sq(M.gold, 6.08, 2.12, 0.1); sq(M.white, 6.18, 2.3, 0.2); sq(M.gold, 6.38, 2.36, 0.08); sq(M.white, 6.46, 2.2, 0.36);
  for (let k = 0; k < 4; k++) {
    const f = frame(x, z, k * Math.PI / 2);
    put(M.gold, box(f, 0.98, 0, 4.05, 0.1, 1.5, 1.2), fid); // gilded frame and inscription tablet
    put(M.stone, box(f, 1.0, 0, 4.25, 0.12, 1.1, 0.78), fid);
    for (let i = -3; i <= 3; i++) put(M.gold, box(f, 1.12, i * 0.29, 5.82, 0.07, 0.26, 0.16), fid); // fringe below the cornice
    put(M.gold, box(f, 1.06, 0, 6.82, 0.08, 0.4, 0.42), fid);
    for (const [y, w] of [[7.6, 0.1], [8.6, 0.34], [9.4, 0.1], [10.4, 0.24]]) // gilt line up each face of the shaft
      put(M.gold, box(f, 0.92 - (y - 6.8) * 0.086, 0, y, 0.09, w > 0.2 ? w : 0.8, w > 0.2 ? w : 0.05), fid);
  }
  taper(M.white, 6.8, 1.9, 11.7, 1.04);
  put(M.gold, cyl(x, z, 11.4, 0.5, 0.56, 0.62, 8), fid);
  put(M.white, cyl(x, z, 11.85, 0.35, 0.6, 0.84, 8), fid);
  put(M.white, cyl(x, z, 12.2, 0.32, 0.84, 0.84, 8), fid);
  put(M.gold, cyl(x, z, 12.5, 0.12, 0.88, 0.8, 8), fid);
  put(M.white, cyl(x, z, 12.6, 0.4, 0.62, 0.3, 8), fid);
  for (let i = 0; i < 12; i++) { // spiral spire: stacked collars shrinking to the tip
    const r = 0.24 * (1 - i / 13);
    put(M.gold, cyl(x, z, 12.95 + i * 0.17, 0.14, r, r * 0.8, 10), fid);
    put(M.gold, cyl(x, z, 13.08 + i * 0.17, 0.06, r * 0.72, r * 0.72, 8), fid);
  }
  // Low chain fence on the island's kerb
  for (let k = 0; k < 4; k++) {
    const f = frame(x, z, k * Math.PI / 2);
    for (let i = 0; i < 4; i++) { const [px, pz] = f.P(4.1, -4.1 + i * 2.05); put(spireM, cyl(px, pz, 0, 0.95, 0.05, 0.05, 6), fid); }
    put(spireM, box(f, 4.1, 0, 0.7, 0.04, 0.05, 8.2), fid);
  }
  FT[fid].top = 16; FT[fid].hTxt = '± 15 m';
}
