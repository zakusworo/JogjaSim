/**
 * Central Javanese temples, parametric. Proportions are read from photographs; heights that are published are given
 * per temple in CANDI, the rest are INFERRED from the footprint. Evidence: docs/research/diy-landmarks.md
 */
export const STONE = [0x736d63, 0x625d54, 0x807a6e, 0x575249], DARK = 0x191715;

/** h: height in metres. gaya: 'ratna' (Hindu, pinnacles) or 'stupa' (Buddhist). pintu: sides with a stair, as [x, z] directions. */
export const CANDI = {
  w1265472629: { n: 'Candi Kalasan', h: 24, tiers: 2, gaya: 'stupa', sayap: true, pintu: [[1, 0], [-1, 0], [0, 1], [0, -1]] },
  w555238515: { n: 'Candi Siwa', h: 47, tiers: 6, sayap: true, pintu: [[1, 0], [-1, 0], [0, 1], [0, -1]] },
  w488891940: { n: 'Candi Brahma', h: 33, tiers: 5, pintu: [[1, 0]] }, w488891938: { n: 'Candi Wisnu', h: 33, tiers: 5, pintu: [[1, 0]] },
  w488891936: { n: 'Candi Nandi', h: 25, tiers: 4, pintu: [[-1, 0]] }, w488891937: { n: 'Candi Angsa', h: 22, tiers: 4, pintu: [[-1, 0]] }, w488891942: { n: 'Candi Garuda', h: 22, tiers: 4, pintu: [[-1, 0]] },
  w1264861037: { n: 'Candi Apit Selatan', h: 16, tiers: 3 }, w1264861038: { n: 'Candi Apit Utara', h: 16, tiers: 3 },
  w1264754553: { n: 'Candi Sewu', h: 30, tiers: 4, gaya: 'stupa', sayap: true, pintu: [[1, 0], [-1, 0], [0, 1], [0, -1]] },
  w1571652554: { n: 'Candi Plaosan Lor, candi induk selatan', h: 21, wihara: true, pintu: [[-1, 0]] }, w1571652555: { n: 'Candi Plaosan Lor, candi induk utara', h: 21, wihara: true, pintu: [[-1, 0]] },
  w1264787809: { n: 'Candi Lumbung', h: 11, tiers: 1, gaya: 'stupa', pintu: [[1, 0]] }, w1264755950: { n: 'Candi Bubrah', h: 14, tiers: 2, gaya: 'stupa', pintu: [[1, 0]] },
  w1265479343: { n: 'Candi Sojiwan', h: 27, tiers: 3, gaya: 'stupa', pintu: [[-1, 0]] },
  w1265216536: { n: 'Candi Barong', h: 9, tiers: 3 }, w1265216537: { n: 'Candi Barong', h: 9, tiers: 3 },
  w1265217958: { n: 'Candi Ijo', h: 14, tiers: 3, pintu: [[-1, 0]] },
  w1265217955: { n: 'Candi Perwara Ijo', h: 6.5, tiers: 2 }, w1265217956: { n: 'Candi Perwara Ijo', h: 6.5, tiers: 2 }, w1265217957: { n: 'Candi Perwara Ijo', h: 6.5, tiers: 2 },
};

export function candiKit(ctx, C, y) {
  const { LK, addFeat, hj } = ctx;
  /** Pinnacle: ratna (bud on a stem) or a bell stupa. */
  const puncak = (B, key, x, z, y0, h, r, stupa, seg = 6) => stupa
    ? B.lathe(key, x, z, y0, [[0, r * 1.15], [h * 0.1, r * 1.15], [h * 0.14, r * 0.95], [h * 0.42, r * 0.82], [h * 0.52, r * 0.4], [h * 0.56, r * 0.42], [h * 0.62, r * 0.2], [h, r * 0.1]], seg)
    : B.lathe(key, x, z, y0, [[0, r], [h * 0.16, r], [h * 0.22, r * 0.6], [h * 0.45, r * 0.85], [h * 0.68, r * 0.42], [h, 0.02]], seg);
  /** Square ring with stepped corners; hw, hd are half sizes. */
  const denah = (fr, hw, hd, notch = 0.12) => {
    const a = Math.min(hw, hd) * notch, P = [];
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const c = [[s * hw, t * (hd - a)], [s * (hw - a), t * (hd - a)], [s * (hw - a), t * hd]]; P.push(...(s * t > 0 ? c : c.reverse())); }
    return P.map(([u, v]) => fr.P(u, v));
  };
  const side = (fr, [dx, dz]) => { const u = dx * fr.u[0] + dz * fr.u[1], v = dx * fr.v[0] + dz * fr.v[1]; return Math.abs(u) > Math.abs(v) ? [Math.sign(u), 0] : [0, Math.sign(v)]; };

  /** Pinnacles around the edge of a terrace. */
  const pagar = (B, fr, hw, hd, y0, n, h, r, stupa) => {
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const t = -1 + 2 * i / (n - 1); puncak(B, STONE[i % 2], ...fr.P(t * hw, s * hd), y0, h, r, stupa, 5); if (i && i < n - 1) puncak(B, STONE[i % 2], ...fr.P(s * hw, t * hd), y0, h, r, stupa, 5); }
  };
  const tangga = (B, fr, [a, b], from, to, w, y0, y1) => { // stair block with solid cheeks
    const N = 5; for (let i = 0; i < N; i++) { const p = to + (from - to) * (i + 1) / N, m = (p + to) / 2, l = Math.abs(p - to), top = y1 - (y1 - y0) * i / N; B.box(STONE[1], fr, a * m, b * m, y0, a ? l : w, top - y0, a ? w : l); }
    for (const s of [-1, 1]) { const m = (from + to) / 2, l = from - to; B.box(STONE[2], fr, a ? a * m : s * (w / 2 + 0.3), a ? s * (w / 2 + 0.3) : b * m, y0, a ? l : 0.6, (y1 - y0) * 0.75, a ? 0.6 : l); }
  };

  /** Tower temple. */
  const menara = (B, fr, s, d, { h: H, tiers = 3, gaya = 'ratna', sayap, pintu = [], y0 = 0 }) => {
    const st = gaya === 'stupa', big = H > 18, hw = s / 2, hd = d / 2, Y = k => y0 + k * H, prism = (key, k, a, b, notch) => B.prism(key, [denah(fr, hw * k, hd * k, notch)], a, b);
    const f = big ? 0.075 : 0.13, b0 = f + 0.05, b1 = b0 + (big ? 0.27 : 0.32);
    prism(STONE[1], 1, y0 - 0.6, Y(f * 0.55), 0.18); prism(STONE[0], 0.95, Y(f * 0.55), Y(f), 0.18);
    if (big) { for (const k of [-1, 1]) for (const [a, b, c, e] of [[0, k * hd * 0.93, hw * 1.86, 0.5], [k * hw * 0.93, 0, 0.5, hd * 1.86]]) B.box(STONE[2], fr, a, b, Y(f), c, H * 0.028, e); pagar(B, fr, hw * 0.93, hd * 0.93, Y(f) + H * 0.028, s > 24 ? 9 : 7, H * 0.055, s * 0.021, st); }
    const w = big ? 0.6 : 0.74;
    prism(STONE[1], w * 1.12, Y(f), Y(b0 - 0.015)); prism(STONE[2], w * 1.06, Y(b0 - 0.015), Y(b0));
    prism(STONE[0], w, Y(b0), Y(b1)); prism(STONE[2], w * 1.05, Y((b0 + b1) / 2) - H * 0.006, Y((b0 + b1) / 2) + H * 0.006);
    prism(STONE[1], w * 1.1, Y(b1), Y(b1 + 0.02)); prism(STONE[2], w * 1.18, Y(b1 + 0.02), Y(b1 + 0.035));
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // niches between pilasters on every face
      const q = a ? hw * w : hd * w, wide = a ? hd * w : hw * w, face = (key, off, u, y1, ww, hh) => B.box(key, fr, a * (q + off) || u, b * (q + off) || u, y1, a ? 0.16 : ww, hh, a ? ww : 0.16);
      for (const u of big ? [-0.52, 0, 0.52] : [0]) { face(STONE[3], 0.05, u * wide, Y(b0 + (b1 - b0) * 0.14), wide * 0.26, (b1 - b0) * H * 0.7); face(DARK, 0.12, u * wide, Y(b0 + (b1 - b0) * 0.2), wide * 0.14, (b1 - b0) * H * 0.42); }
    }
    for (const dir of pintu) {
      const e = side(fr, dir), q = e[0] ? hw : hd, pw = s * (sayap ? 0.34 : 0.26), out = q * (sayap ? 0.86 : 0.76), inn = q * w * 0.9, m = (out + inn) / 2, L = out - inn, ph = (b1 - b0) * H * (sayap ? 0.86 : 0.7), at = (key, u, yy, l, hh, ww) => B.box(key, fr, e[0] * u, e[1] * u, yy, e[0] ? l : ww, hh, e[0] ? ww : l);
      at(STONE[0], m, Y(b0 - 0.05), L, ph + 0.05 * H, pw); at(STONE[2], m, Y(b0) + ph, L + 0.8, H * 0.018, pw + 0.9); at(DARK, out + 0.04, Y(b0), 0.12, ph * 0.66, pw * 0.36); at(STONE[2], out + 0.12, Y(b0) + ph * 0.68, 0.3, ph * 0.16, pw * 0.62);
      at(STONE[1], m, Y(b0 + 0.018) + ph, L * 0.8, H * 0.04, pw * 0.76); at(STONE[2], m, Y(b0 + 0.058) + ph, L * 0.6, H * 0.03, pw * 0.5);
      puncak(B, STONE[0], ...fr.P(e[0] * m, e[1] * m), Y(b0 + 0.085) + ph, H * 0.09, s * 0.05, st);
      for (const t of [-1, 1]) puncak(B, STONE[2], ...fr.P(e[0] * (out - 0.5) + e[1] * t * pw * 0.45, e[1] * (out - 0.5) + e[0] * t * pw * 0.45), Y(b0 + 0.018) + ph, H * 0.05, s * 0.025, st, 5);
      tangga(B, fr, e, q * 1.16, q * 0.72, pw * 0.5, y0 - 0.3, Y(b0 - 0.02));
    }
    // Stacked roof: every storey repeats the body, smaller, with a ring of pinnacles on its ledge
    let k = w * 1.02, yy = b1 + 0.035; const top = st ? 0.74 : 0.86, total = Array.from({ length: tiers }, (_, i) => 1 - i * 0.12).reduce((a, b) => a + b, 0);
    for (let i = 0; i < tiers; i++) {
      const th = (top - yy0(b1)) * (1 - i * 0.12) / total, nk = k * (big ? 0.76 : 0.7);
      pagar(B, fr, hw * k, hd * k, Y(yy), big ? (i < 2 ? 5 : 3) : 3, th * H * (st ? 0.95 : 0.85), s * (big ? 0.03 : 0.045) * (1 - i * 0.1), st);
      prism(STONE[i % 2], nk, Y(yy), Y(yy + th * 0.72)); prism(STONE[2], nk * 1.09, Y(yy + th * 0.72), Y(yy + th * 0.86)); prism(STONE[1], nk * 1.02, Y(yy + th * 0.86), Y(yy + th));
      yy += th; k = nk;
    }
    puncak(B, STONE[2], ...fr.P(0, 0), Y(yy), (1 - yy) * H, hw * k * (st ? 1.05 : 0.95), st, 8);
  };
  const yy0 = b1 => b1 + 0.035;

  /** Two-storey monastery temple (Plaosan, Sari): broad body, windows in rows, three rows of stupas on the roof. */
  const wihara = (B, fr, L, W, { h: H, pintu = [], y0 = 0, tinggi = 0.62 }) => { // L along u is the shallow side
    const Y = k => y0 + k * H, hu = L / 2, hv = W / 2, prism = (key, k, a, b, n = 0.1) => B.prism(key, [denah(fr, hu - (1 - k) * hu, hv - (1 - k) * hu, n)], a, b), t = tinggi;
    prism(STONE[1], 1, y0 - 0.6, Y(t * 0.12)); prism(STONE[2], 0.95, Y(t * 0.12), Y(t * 0.16));
    prism(STONE[0], 0.8, Y(t * 0.16), Y(t * 0.55)); prism(STONE[2], 0.86, Y(t * 0.55), Y(t * 0.6)); prism(STONE[0], 0.79, Y(t * 0.6), Y(t * 0.92)); prism(STONE[1], 0.86, Y(t * 0.92), Y(t * 0.96)); prism(STONE[2], 0.92, Y(t * 0.96), Y(t));
    const wall = (a, b, u, yy, ww, hh, key) => { const q = a ? hu * 0.8 : hv - 0.2 * hu; B.box(key, fr, a ? a * (q + 0.05) : u, a ? u : b * (q + 0.05), yy, a ? 0.14 : ww, hh, a ? ww : 0.14); };
    for (const [a, b, half, n] of [[1, 0, hv, 3], [-1, 0, hv, 3], [0, 1, hu, 2], [0, -1, hu, 2]]) for (let i = 0; i < n; i++) for (const [lo, hh] of [[0.24, 0.13], [0.67, 0.12]]) {
      const u = (i - (n - 1) / 2) * half * (n === 3 ? 0.56 : 0.7); wall(a, b, u, Y(t * lo - 0.02), half * 0.17, t * H * (hh + 0.07), STONE[2]); wall(a * 1.02, b * 1.02, u, Y(t * lo), half * 0.09, t * H * hh, DARK);
      for (const s of [-1, 1]) wall(a, b, u + s * half * 0.2, Y(t * 0.18), 0.35, t * H * 0.7, STONE[1]);
    }
    for (const dir of pintu) { const e = side(fr, dir), q = e[0] ? hu : hv, at = (key, u, yy, l, hh, ww) => B.box(key, fr, e[0] * u, e[1] * u, yy, e[0] ? l : ww, hh, e[0] ? ww : l); at(STONE[0], q * 0.86, Y(0.02), q * 0.24, t * H * 0.42, 4.2); at(STONE[2], q * 0.86, Y(t * 0.44), q * 0.28, 0.5, 5); at(DARK, q * 0.985, Y(t * 0.15), 0.12, t * H * 0.24, 1.5); tangga(B, fr, e, q * 1.18, q * 0.95, 1.9, y0 - 0.3, Y(t * 0.15)); puncak(B, STONE[1], ...fr.P(e[0] * q * 0.86, e[1] * q * 0.86), Y(t * 0.47), H * 0.09, 0.9, true); }
    pagar(B, fr, hu * 0.84, hv - hu * 0.16, Y(t), 5, H * 0.07, 0.42, true);
    for (const [s, k] of [[0, 1], [-1, 0.86], [1, 0.86]]) { const v = s * hv * 0.52, q = [k, 0.7 * k, 0.45 * k], half = Math.min(hu * 0.62, hv * 0.24); let yy = Y(t); q.forEach((r, i) => { const th = (1 - t) * H * 0.2; B.box(STONE[i % 2], fr, 0, v, yy, half * 2 * r, th, half * 2 * r); B.box(STONE[2], fr, 0, v, yy + th * 0.8, half * 2.12 * r, th * 0.2, half * 2.12 * r); for (const a of [-1, 1]) for (const b of [-1, 1]) puncak(B, STONE[1], ...fr.P(a * half * r * 0.94, v + b * half * r * 0.94), yy + th, th * 0.8, half * 0.13, true, 5); yy += th; }); puncak(B, STONE[2], ...fr.P(0, v), yy, (1 - t) * H * (s ? 0.3 : 0.4), half * 0.42, true, 8); }
  };

  /** Collapsed shrine: base courses with loose blocks on and around it. */
  const runtuh = (B, fr, L, W, seed, y0 = 0) => {
    const r = k => { const s = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
    B.box(STONE[1], fr, 0, 0, y0 - 0.4, L * 0.92, 1.1, W * 0.92); if (r(1) > 0.4) B.box(STONE[0], fr, 0, 0, y0 + 0.6, L * 0.7, 0.8 + r(2), W * 0.7);
    for (let i = 0; i < 9; i++) { const a = r(i + 3) * 6.28, d = 0.25 + r(i + 20) * 0.45, q = 0.5 + r(i + 40) * 0.6; B.box(STONE[i % 4], LK.frame(...fr.P(Math.cos(a) * d * L, Math.sin(a) * d * W), r(i + 60) * 3), 0, 0, y0 + (d < 0.4 ? 0.6 + r(i + 80) * 1.2 : -0.1), q * 1.5, q, q); }
  };
  const stupa = (B, fr, s, h, y0 = 0) => { B.box(STONE[1], fr, 0, 0, y0 - 0.4, s * 0.92, h * 0.2 + 0.4, s * 0.92); B.box(STONE[2], fr, 0, 0, y0 + h * 0.2, s * 0.8, h * 0.05, s * 0.8); const [x, z] = fr.P(0, 0); B.lathe(STONE[0], x, z, y0 + h * 0.25, [[0, s * 0.38], [h * 0.05, s * 0.36], [h * 0.09, s * 0.31], [h * 0.36, s * 0.3], [h * 0.42, s * 0.2], [h * 0.44, s * 0.1], [h * 0.47, s * 0.1], [h * 0.75, s * 0.05]], 10); };

  /** Builds every record of the map's `situs` list. */
  const semua = (list, { skip = new Set() } = {}) => {
    let small = C.batch(-1), n = 0;
    for (const q of list) {
      if (skip.has(q.id)) continue;
      const ring = ctx.pts2(q.r), fr = C.wallBox(ring), L = fr.L, W = fr.W, cu = (fr.u0 + fr.u1) / 2, cv = (fr.v0 + fr.v1) / 2, [x, z] = fr.P(cu, cv), at = LK.frame(x, z, Math.atan2(fr.u[1], fr.u[0])), y0 = y(x, z), spec = CANDI[q.id];
      if (spec) {
        const fid = addFeat('b', { id: q.id, n: spec.n, t: 'temple', h: spec.h, hs: 2, r: [] }, [x, z], spec.h + 3), B = C.batch(fid);
        if (spec.wihara) { const east = Math.abs(fr.u[0]) > 0.7, f = east ? at : LK.frame(x, z, Math.atan2(fr.v[1], fr.v[0])); wihara(B, f, east ? L : W, east ? W : L, { ...spec, y0 }); } else menara(B, at, L, W, { ...spec, y0 });
        B.done(); continue;
      }
      const r = hj ? hj(x, z) : 0.5, s = Math.min(L, W);
      if (q.s.includes('Plaosan') ? r < 0.3 : false) stupa(small, at, s, s * 1.55, y0);
      else if (s > 3 && s < 10 && Math.max(L, W) < s * 1.6 && r < (q.s.includes('Sewu') ? 0.32 : q.s.includes('Plaosan') ? 0.55 : 0.12)) menara(small, at, L, W, { h: s * 1.7, tiers: 2, gaya: q.s ? 'stupa' : 'ratna', y0 });
      else if (s <= 3) { menara(small, at, L, W, { h: 4.2, tiers: 1, y0 }); } else runtuh(small, at, L, W, x * 3 + z, y0);
      if (++n % 60 === 0) { small.done(); small = C.batch(-1); }
    }
    small.done();
  };
  return { menara, wihara, runtuh, stupa, puncak, semua, denah, STONE, DARK };
}
