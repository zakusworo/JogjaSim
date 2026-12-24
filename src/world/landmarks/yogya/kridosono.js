import { inLiteCore, IS_KOTA, LITE } from '../../../city.js';

/**
 * Stadion Kridosono, 1938. The oval wall and pitch follow OSM; wall height, stand, painted panels, pool and sports hall
 * follow an aerial photograph of 2010 and the 600-seat stand with changing rooms below described in 1937.
 * Evidence: docs/research/yogya-landmarks.md
 */
export const YOGYA_KRIDOSONO = {
  w120437522: { n: 'GOR Kridosono', h: 11.5, t: 'sports_centre', build: 'gor' },
  w481306411: { n: 'Tribun Utama Stadion Kridosono', h: 7, t: 'grandstand', build: 'stand' },
};
/** Pool and stand [x0, x1, z0, z1]: no scattered trees or shrubs here. */
export const KRIDO_CLEAR = [6159, 6194, 497, 538];
export const inKridoClear = (x, z) => IS_KOTA && x > KRIDO_CLEAR[0] && x < KRIDO_CLEAR[1] && z > KRIDO_CLEAR[2] && z < KRIDO_CLEAR[3];
/** OSM w286234164 (stadium) and w1073644988 (pitch), world metres. */
export const KRIDO_RING = [[6174, 555.5], [6187, 496], [6188.5, 491], [6191, 480], [6194.5, 473.5], [6198.5, 468], [6203, 463], [6208, 460], [6214.5, 456.5], [6219, 455], [6223, 454.5], [6228, 454], [6232.5, 454], [6236.5, 455], [6242.5, 456.5], [6293, 469], [6300, 472], [6306.5, 475.5], [6311.5, 480], [6315.5, 485.5], [6318.5, 491], [6321, 497], [6322.5, 502.5], [6322.5, 510], [6305, 589.5], [6302, 598], [6298.5, 603.5], [6294.5, 608.5], [6288.5, 613], [6281.5, 616.5], [6275, 619.5], [6268.5, 621], [6260, 622.5], [6251, 622], [6199, 609.5], [6192, 606.5], [6185.5, 602.5], [6180, 596.5], [6176.5, 591.5], [6174, 586], [6173, 580], [6172, 571.5], [6173, 563]];
export const KRIDO_PITCH = [[6201.5, 584], [6268.5, 600], [6293.5, 497.5], [6226, 481.5]];
const PAINT = [0x2f6fae, 0xe8e4d8, 0xd9772b, 0x3a8a5c, 0xe8e4d8, 0xb5382f, 0xe3b23a, 0x274a78];

/** Sports hall: pale green walls and a broad brown sheet roof. */
function gor(ctx, { M, put, wallBox }, b, p) {
  const { FT, LK, LMK, box, edges, ext, hip } = ctx, { fid, ring } = b, o = wallBox(ring), E = 6.8;
  put(M.stone, ext([LK.offR(ring, 0.1)], -0.15, 0.6), fid);
  LMK.putC(ctx.stallLM, ext([ring], 0.6, E), fid, 0xb9cbb8);
  for (const e of edges(ring, 5)) {
    const n = Math.max(1, Math.floor(e.l / 5)), s = e.l / n;
    for (let i = 0; i < n; i++) put(M.dark, box(e.fr, (i + 0.5) * s, -0.02, 4.4, s * 0.7, 1.2, 0.12), fid);
    for (let i = 0; i <= n; i++) put(M.white, box(e.fr, i * s, -0.1, -0.15, 0.5, E, 0.3), fid);
  }
  put(M.dark, box(o, o.u1 + 0.05, (o.v0 + o.v1) / 2, 0, 0.2, 3.2, 5), fid);
  LMK.putC(ctx.stallLM, hip(o, o.u0 - 0.9, o.u1 + 0.9, o.v0 - 0.9, o.v1 + 0.9, E, p.h), fid, 0x6f4634);
  FT[fid].top = p.h + 1;
}

/** Stand on the west touchline: changing rooms below, stepped seats, one long rust-red roof. */
function stand(ctx, { M, put, frame }, b, p) {
  const { FT, LMK, box, cyl, tris, quad } = ctx, { fid } = b;
  const a = Math.atan2(498 - 537, 6194 - 6185.5), c = [6186.5, 517], fr = frame(c[0], c[1], a), L = 40, D = 7.4; // v < 0 is the field side after the flip below
  const S = (fr.P(0, 1)[0] > c[0]) ? 1 : -1; // towards the pitch, which lies east
  put(M.white, box(fr, 0, -S * 1.2, -0.15, L, 2.2, D - 2.4), fid);
  for (let i = 0; i < 5; i++) put(M.pave, box(fr, 0, S * (D / 2 - 0.45 - i * 1.1), -0.15, L, 0.75 + i * 0.5, 1.12), fid);
  put(M.white, box(fr, 0, -S * (D / 2 - 0.12), -0.15, L, p.h - 1.1, 0.24), fid);
  for (let i = 0; i <= 8; i++) {
    const [x, z] = fr.P(-L / 2 + 0.3 + i * (L - 0.6) / 8, S * (D / 2 - 1));
    put(M.white, cyl(x, z, 0.4, p.h - 1.0, 0.13, 0.11, 8), fid);
    if (i < 8) put(M.dark, box(fr, -L / 2 + (i + 0.5) * L / 8, -S * (D / 2 + 0.02), 0.2, 1.6, 1.9, 0.1), fid);
  }
  const hi = p.h, lo = p.h - 1.4, U = L / 2 + 0.8;
  LMK.putC(ctx.stallLM, tris([...quad(fr.P3(-U, S * (D / 2 + 1), hi), fr.P3(U, S * (D / 2 + 1), hi), fr.P3(U, -S * (D / 2 + 0.6), lo), fr.P3(-U, -S * (D / 2 + 0.6), lo))], true), fid, 0x8a4430);
  LMK.putC(ctx.stallLM, box(fr, 0, S * (D / 2 + 1), hi - 0.45, 2 * U, 0.45, 0.12), fid, 0x8a4430);
  FT[fid].top = p.h + 1;
}

/** Painted wall, goals, light mast and the pool behind the stand. */
export function buildKridosono(ctx, { M, put, keep, frame }) {
  if (LITE && !inLiteCore(KRIDO_RING.flat())) return;
  const { LK, LMK, addFeat, box, cyl, ext, orient } = ctx, H = 2.9;
  const fid = addFeat('b', { id: 'yogya_kridosono', n: 'Stadion Kridosono', t: 'stadium', h: H, hs: 1, r: [] }, [6248, 540], 5);
  const ring = LK.offR(orient([KRIDO_RING])[0], -2.6);
  let panel = 0;
  ring.forEach((a, i) => {
    const c = ring[(i + 1) % ring.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]), f = frame(a[0], a[1], Math.atan2(c[1] - a[1], c[0] - a[0]));
    if (L < 0.4) return;
    const west = (a[0] + c[0]) / 2 < 6195 && (a[1] + c[1]) / 2 > 494 && (a[1] + c[1]) / 2 < 540; // the stand closes this side
    if (west) return;
    put(M.white, box(f, L / 2, 0, -0.15, L + 0.25, H + 0.15, 0.3), fid);
    put(M.stone, box(f, L / 2, 0, H, L + 0.3, 0.12, 0.44), fid);
    const out = Math.hypot(...f.P(L / 2, 1).map((q, k) => q - [6248, 540][k])) > Math.hypot(...f.P(L / 2, -1).map((q, k) => q - [6248, 540][k])) ? 1 : -1;
    const n = Math.max(1, Math.round(L / 4.5));
    for (let k = 0; k < n; k++, panel++) LMK.putC(ctx.stallLM, box(f, (k + 0.5) * L / n, out * 0.19, 0.25, L / n - 0.15, 2.2, 0.08), fid, PAINT[(panel * 5 + (panel >> 2)) % PAINT.length]);
  });
  const [sw, se, ne, nw] = KRIDO_PITCH, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], S = mid(sw, se), N = mid(nw, ne);
  for (const [g, o] of [[S, N], [N, S]]) {
    const f = frame(g[0], g[1], Math.atan2(o[1] - g[1], o[0] - g[0]));
    for (const s of [-3.66, 3.66]) keep(M.white, box(f, 0, s, 0, 0.12, 2.44, 0.12), fid);
    keep(M.white, box(f, 0, 0, 2.4, 0.12, 0.12, 7.4), fid);
    const [x, z] = f.P(3, 0); LMK.putC(ctx.stallLM, cyl(x, z, 0.02, 0.1, 4.2, 4.2, 9), fid, 0x7d8a4c); // worn goal mouth
  }
  put(M.white, box(frame(6302, 548, 0.24), 0, 0, -0.1, 0.8, 9, 2.2), fid); // light and score mast by the east wall
  // Pool between the stand and the houses on Jalan Andung
  const p = frame(6169.5, 517, Math.atan2(39, -8.5)), pool = addFeat('b', { id: 'yogya_kridosono_pool', n: 'Kolam Renang Kridosono', t: 'swimming_pool', h: 1, hs: 1, r: [] }, [6169.5, 517], 2);
  put(M.pave, box(p, 0, 0, -0.15, 33, 0.24, 13), pool);
  LMK.putC(ctx.stallLM, box(p, 0, 0, 0.05, 28, 0.1, 9), pool, 0x3f93b5);
  ctx.state.EXTRA_TREES ||= [];
  for (const [x, z] of [[6309, 497], [6310, 510], [6306, 524], [6293, 590], [6284, 607], [6272, 612], [6300, 577], [6256, 614], [6305, 487], [6240, 611]]) ctx.state.EXTRA_TREES.push([x, z, 'mahoni', 0.7, 0.7, 2, 0.1]);
}

const BUILD = { gor, stand };
export const buildKridosonoPart = (ctx, kit, b, p) => BUILD[p.build](ctx, kit, b, p);
