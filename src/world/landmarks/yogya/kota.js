/**
 * Titik Nol banks and post office, the Masjid Gedhe gate and the Pulo Kenanga ruin.
 * Forms are read from the photographs listed in docs/research/yogya-landmarks.md
 */
export const YOGYA_KOTA = {
  r6264058: { n: 'Gedung BNI 1946', h: 23, t: 'bank', build: 'office', eave: 14.5, floors: 3, ribs: 3.5, roofTone: 0x5e2a24, rise: 4.6,
    towers: [{ at: [5164, 2056.4], w: 8, d: 8, top: 18.6, roof: 4.4 }], corner: true },
  w283720477: { n: 'Kantor Pos Besar Yogyakarta', h: 17, t: 'post_office', build: 'office', eave: 10.6, floors: 2, bay: 4.2, arch: true, band: 'orange', roofTone: 0x2c2c30, rise: 6.2 },
  w283720504: { n: 'De Javasche Bank (Museum Bank Indonesia Yogyakarta)', h: 23, t: 'museum', build: 'office', eave: 12.4, floors: 2, bay: 3.6, arch: true, roofTone: 0x6e5a50, rise: 8.4,
    domes: [[5267.8, 2078.4], [5287.2, 2081.2]] },
  r2617237: { n: 'Balairung · Kantor Pusat Universitas Gadjah Mada', h: 18, t: 'university', build: 'balairung', eave: 13.2, front: [[6641, -1626.5], [6764.5, -1590]], roofTone: 0x6e2f28 },
  w611384681: { n: 'Gapura Masjid Gedhe Kauman', h: 8.2, t: 'city_gate', build: 'gapura' },
  w610990852: { n: 'Pulo Kenanga (Taman Sari)', h: 10.5, t: 'ruins', build: 'ruin' },
};

/** Plastered masonry block: pilasters, framed windows on every floor, cornice and a hipped roof. */
function office(ctx, { M, put, frame, wallBox }, b, p) {
  const { LK, LMK, FT, box, cyl, edges, ext } = ctx, { fid, ring } = b, o = wallBox(ring), PL = 0.8, fh = (p.eave - PL) / p.floors;
  put(M.stone, ext([LK.offR(ring, 0.1)], -0.15, PL), fid);
  put(M.white, ext(b.rings?.length > 1 ? b.rings : [ring], PL, p.eave), fid);
  put(M.white, ext([LK.offR(ring, 0.42)], p.eave - 0.5, p.eave), fid);
  if (p.band) put(M[p.band], ext([LK.offR(ring, 0.46)], p.eave - 0.12, p.eave + 0.1), fid);
  for (const e of edges(ring, 2.2)) {
    const bay = p.ribs || p.bay, n = Math.max(1, Math.round(e.l / bay)), s = e.l / n;
    if (p.ribs) for (let i = 0; i <= n; i++) { // fluted ribs that stop above the second floor with a stepped cap
      put(M.white, box(e.fr, i * s, -0.3, 0.3, 0.5, p.eave * 0.8, 0.6), fid);
      put(M.white, box(e.fr, i * s, -0.36, p.eave * 0.8 + 0.3, 0.34, 0.5, 0.4), fid);
      put(M.stone, box(e.fr, i * s, -0.42, -0.15, 0.7, 1.4, 0.7), fid);
    }
    for (let k = 0; k < p.floors; k++) for (let i = 0; i < n; i++) {
      const y = PL + k * fh + 0.95, w = Math.min(1.9, s * 0.5), h = fh - 1.75, up = p.arch && k === p.floors - 1;
      const at = (i + 0.5) * s;
      put(M.dark, box(e.fr, at, -0.02, y, w, h, 0.12), fid);
      put(M.white, box(e.fr, at, -0.1, y, 0.07, h, 0.1), fid);
      put(M.white, box(e.fr, at, -0.1, y + h * 0.6, w, 0.07, 0.1), fid);
      put(M.white, box(e.fr, at, -0.16, y - 0.18, w + 0.4, 0.16, 0.3), fid);
      if (up) for (let a = 0; a < 5; a++) { // stepped semicircle over the first-floor windows
        const t0 = a / 5, r = w / 2;
        put(M.dark, box(e.fr, at, -0.02, y + h + t0 * r, 2 * r * Math.sqrt(1 - t0 * t0), r / 5 + 0.01, 0.12), fid);
      }
    }
    if (p.band && e.l > 5) put(M[p.band], box(e.fr, e.l / 2, -0.12, PL + fh - 0.25, e.l, 0.22, 0.24), fid);
  }
  LMK.putC(ctx.stallLM, LK.polyLimasan(LK.offR(ring, 0.6), p.eave, p.rise, 0.3, Math.min(o.L, o.W) * 0.4, 4), fid, p.roofTone);
  const fr0 = frame(0, 0, Math.atan2(o.u[1], o.u[0]));
  for (const t of p.towers || []) {
    const fr = frame(t.at[0], t.at[1], Math.atan2(o.u[1], o.u[0]));
    put(M.white, box(fr, 0, 0, -0.15, t.w, t.top + 0.15, t.d), fid);
    put(M.white, box(fr, 0, 0, t.top - 0.5, t.w + 1, 0.5, t.d + 1), fid);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put(M.white, box(fr, s * (t.w / 2 - 0.5 - i * 0.55), -t.d / 2 - 0.14, 2, 0.26, t.top - 3.4, 0.3), fid);
    put(M.dark, box(fr, 0, -t.d / 2 - 0.02, 5.6, 1.7, t.top - 8.8, 0.12), fid);
    put(M.dark, box(fr, 0, -t.d / 2 - 0.02, 0.4, 2.6, 3.3, 0.14), fid);
    LMK.putC(ctx.stallLM, ctx.hip(fr, -t.w / 2 - 0.7, t.w / 2 + 0.7, -t.d / 2 - 0.7, t.d / 2 + 0.7, t.top, t.top + t.roof), fid, p.roofTone);
  }
  for (const [x, z] of p.domes || []) {
    const fr = frame(x, z, fr0.ry || Math.atan2(o.u[1], o.u[0])), y = p.eave + 0.4;
    put(M.white, box(fr, 0, 0, -0.15, 6.2, y + 0.15, 6.2), fid);
    put(M.white, box(fr, 0, 0, y, 5, 3.6, 5), fid);
    for (let k = 0; k < 4; k++) { const f = frame(x, z, (fr0.ry || 0) + k * Math.PI / 2); for (const v of [-1.1, 0, 1.1]) put(M.dark, box(f, 2.5, v, y + 0.9, 0.12, 1.9, 0.7), fid); }
    put(M.white, box(fr, 0, 0, y + 3.6, 5.6, 0.4, 5.6), fid);
    for (let i = 0; i < 7; i++) { // dome in rings
      const a = i / 7 * Math.PI / 2, c = (i + 1) / 7 * Math.PI / 2, R = 2.5;
      put(M.stone, cyl(x, z, y + 4 + Math.sin(a) * R * 1.05, (Math.sin(c) - Math.sin(a)) * R * 1.05, Math.cos(a) * R, Math.max(0.05, Math.cos(c) * R), 14), fid);
    }
    put(M.dark, cyl(x, z, y + 6.5, 1.5, 0.12, 0.03, 6), fid);
  }
  FT[fid].top = p.h + 1;
}

/** Semicircular gate roof on white piers, opening east to the Alun-Alun. */
function gapura(ctx, { M, put, frame }, b, p) {
  const { FT, box, cyl, tris, quad } = ctx, { fid } = b, fr = frame(b.cx, b.cz, Math.atan2(0.08, 1)), U = 5, W = 9, eave = 4.3, R = W / 2 + 0.3;
  for (const s of [-1, 1]) for (const u of [-U + 0.6, U - 0.6]) {
    put(M.white, box(fr, u, s * (W / 2), -0.15, 1.3, 3.5, 1.5), fid);
    put(M.white, box(fr, u, s * (W / 2), 3.35, 1.6, 0.3, 1.8), fid);
    put(M.green, box(fr, u, s * (W / 2 - 0.9), 0, 0.3, eave, 0.3), fid);
    const [x, z] = fr.P(u, s * (W / 2)); put(M.white, cyl(x, z, 3.65, 0.8, 0.42, 0.1, 8), fid);
  }
  put(M.green, box(fr, 0, 0, eave - 0.1, 2 * U, 0.35, W + 0.8), fid);
  const arc = (r, i, n = 14) => { const a = Math.PI * i / n; return [-Math.cos(a) * r, eave + 0.25 + Math.sin(a) * r * 0.78]; };
  const skin = [], face = [], N = 14;
  for (let i = 0; i < N; i++) {
    const [v0, y0] = arc(R + 0.15, i), [v1, y1] = arc(R + 0.15, i + 1);
    skin.push(...quad(fr.P3(-U, v0, y0), fr.P3(U + 0.3, v0, y0), fr.P3(U + 0.3, v1, y1), fr.P3(-U, v1, y1)));
    for (const u of [U + 0.05, -U + 0.05]) face.push(fr.P3(u, 0, eave + 0.25), fr.P3(u, ...arc(R, i)), fr.P3(u, ...arc(R, i + 1)));
    const [v, y] = arc(R + 0.3, i + 0.5); put(M.green, box(fr, U + 0.25, v, y - 0.12, 0.25, 0.3, 0.5), fid);
  }
  put(M.zinc, tris(skin), fid); put(M.cream, tris(face, true), fid);
  put(M.dark, box(fr, U + 0.12, 0, eave + 1.2, 0.12, 1.3, 1.3), fid); // clock between gilded wings
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put(M.gold, box(fr, U + 0.14, s * (0.95 + i * 0.32), eave + 0.95 + i * 0.14, 0.12, 1.3 - i * 0.12, 0.26), fid);
  put(M.gold, box(fr, U + 0.14, 0, eave + 2.6, 0.12, 0.5, 1.0), fid);
  FT[fid].top = p.h + 1;
}

/** Roofless two-storey pavilion: thick plastered walls with empty window openings. */
function ruin(ctx, { M, put }, b, p) {
  const { FT, box, edges } = ctx, { fid, ring } = b, T = 0.9, y1 = 1.2, h1 = 2.6, y2 = 6, h2 = 2.4;
  for (const e of edges(ring, 2)) {
    const n = Math.max(1, Math.round(e.l / 4.6)), s = e.l / n, w = 1.5, pier = s - w;
    for (let i = 0; i <= n; i++) {
      const end = i === 0 || i === n, W = end ? pier / 2 : pier, at = i === 0 ? pier / 4 : i === n ? e.l - pier / 4 : i * s;
      put(M.ruin, box(e.fr, at, T / 2, -0.15, W, p.h + 0.15 - (i % 3 === 1 ? 0.9 : 0), T), fid);
      if (i < n) for (const [y, h] of [[-0.15, y1 + 0.15], [y1 + h1, y2 - y1 - h1], [y2 + h2, p.h - y2 - h2 - (i % 2 ? 0.7 : 0.2)]]) put(M.ruin, box(e.fr, (i + 0.5) * s, T / 2, y, w, h, T), fid);
    }
  }
  FT[fid].top = p.h + 1;
}

/** Three-storey wings around a court, columned galleries, and a tall portico on an arcaded base. */
function balairung(ctx, { M, put, frame }, b, p) {
  const { LK, LMK, FT, box, cyl, edges, ext, tris, quad } = ctx, { fid, ring } = b, PL = 0.9, G = 4.3, E = p.eave;
  const rings = b.r?.r?.length > 1 ? ctx.orient(b.r.r.map(ctx.pts2)) : [ring]; // outer wall, then the court
  put(M.stone, ext(rings, -0.15, PL), fid);
  put(M.stone, ext(rings, PL, G), fid);
  put(M.cream, ext(rings, G, E), fid);
  for (const e of edges(ring, 6)) {
    const n = Math.max(1, Math.round(e.l / 4.2)), s = e.l / n;
    for (const y of [G, (G + E) / 2, E - 0.4]) put(M.white, box(e.fr, e.l / 2, -0.55, y, e.l, 0.35, 1.3), fid); // gallery slabs
    for (let i = 0; i <= n; i++) put(M.white, box(e.fr, i * s, -0.95, PL, 0.42, E - PL, 0.42), fid);
    for (let i = 0; i < n; i++) {
      put(M.dark, box(e.fr, (i + 0.5) * s, -0.02, PL + 0.8, 1.7, 1.9, 0.12), fid);
      for (const y of [G + 0.9, (G + E) / 2 + 0.9]) put(M.dark, box(e.fr, (i + 0.5) * s, -0.02, y, 1.9, 2.4, 0.12), fid);
      for (const y of [G + 0.35, (G + E) / 2 + 0.35]) put(M.cream, box(e.fr, (i + 0.5) * s, -1.05, y, s - 0.5, 0.8, 0.1), fid);
    }
  }
  // West wing: the ground floor opens behind round stone columns.
  const [pa, pc] = p.front, nx = pc[1] - pa[1], nz = pa[0] - pc[0], nl = Math.hypot(nx, nz), west = [(pa[0] - pc[0]) / nl, (pa[1] - pc[1]) / nl];
  for (const e of edges(ring, 18)) if (e.n[0] * west[0] + e.n[1] * west[1] > 0.8) for (let i = 0, n = Math.round(e.l / 4.2); i <= n; i++) { const [x, z] = e.fr.P(i * e.l / n, -1.5); put(M.stone, cyl(x, z, -0.1, G + 0.1, 0.55, 0.5, 12), fid); }
  // Court side: rows of small windows, and a tall latticed window behind the hall.
  const court = rings.slice(1).flatMap(rg => edges(rg, 6)), mid = [(pa[0] + pc[0]) / 2, (pa[1] + pc[1]) / 2], hall = court.map(e => ({ e, d: Math.hypot((e.a[0] + e.b[0]) / 2 - mid[0], (e.a[1] + e.b[1]) / 2 - mid[1]) + (e.l < 14 ? 1e3 : 0) })).sort((q, r) => q.d - r.d)[0]?.e;
  for (const e of court) {
    const n = Math.max(1, Math.round(e.l / 3.8)), s = e.l / n; put(M.white, box(e.fr, e.l / 2, -0.12, G, e.l, 0.3, 0.3), fid); put(M.white, box(e.fr, e.l / 2, -0.25, E - 0.4, e.l, 0.35, 0.6), fid);
    for (let i = 0; i < n; i++) for (const y of [PL + 0.9, G + 1, (G + E) / 2 + 1]) if (e !== hall || Math.abs((i + 0.5) * s - e.l / 2) > 8) { put(M.dark, box(e.fr, (i + 0.5) * s, -0.02, y, 1.7, 1.9, 0.12), fid); put(M.white, box(e.fr, (i + 0.5) * s, -0.14, y - 0.16, 2, 0.14, 0.26), fid); }
  }
  if (hall) {
    const u = hall.l / 2, w = Math.min(12, hall.l - 3), y = G + 0.6, h = E - G - 1.6; LMK.put(ctx.winIstana, box(hall.fr, u, -0.03, y, w, h, 0.1), fid, { keepMacro: true });
    for (let i = 0; i <= 8; i++) put(M.white, box(hall.fr, u + (i / 8 - 0.5) * w, -0.16, y, 0.2, h, 0.28), fid); for (let i = 0; i <= 5; i++) put(M.white, box(hall.fr, u, -0.16, y + i * h / 5 - 0.1, w + 0.2, 0.2, 0.28), fid);
    const [sx, sz] = hall.fr.P(u, 4); put(M.stone, cyl(sx, sz, p.h - 0.6, 2.6, 0.5, 0.36, 8), fid); put(M.gold, cyl(sx, sz, p.h + 2, 3.6, 0.22, 0.03, 8), fid);
  }
  // Hipped roof over the wings only, so the court stays open.
  const seg = (q, a, c) => { const L2 = (c[0] - a[0]) ** 2 + (c[1] - a[1]) ** 2 || 1, t = Math.max(0, Math.min(1, ((q[0] - a[0]) * (c[0] - a[0]) + (q[1] - a[1]) * (c[1] - a[1])) / L2)); return Math.hypot(q[0] - a[0] - t * (c[0] - a[0]), q[1] - a[1] - t * (c[1] - a[1])); };
  const far = q => Math.min(...ring.map((a, i) => seg(q, a, ring[(i + 1) % ring.length])));
  const D = rings.length > 1 ? Math.min(22, Math.max(8, Math.min(...rings.slice(1).flat().map(far)))) : 16;
  // Slopes rise from both walls to a flat ridge band, so uneven wings stay covered.
  const S = rings.length > 1 ? D * 0.42 : D * 0.5, skin = [], ridge = [];
  for (const [rg, out] of rings.map((q, k) => [q, k ? -1 : 1])) {
    const low = LK.offR(rg, 1.2 * out), high = LK.offR(rg, -S * out);
    for (let i = 0; i < low.length; i++) {
      const k = (i + 1) % low.length, at = (q, y) => [q[0], y, q[1]];
      skin.push(...quad(at(low[i], E), at(low[k], E), at(high[k], p.h), at(high[i], p.h)));
    }
    ridge.push(high);
  }
  LMK.putC(ctx.stallLM, ext(ridge, p.h - 0.2, p.h + 0.02), fid, p.roofTone);
  LMK.putC(ctx.stallLM, tris(skin), fid, p.roofTone);
  // Portico at the middle of the lawn front
  const [a, c] = p.front, W = 27, U = 7, fr = frame((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, Math.atan2(c[0] - a[0], -(c[1] - a[1])));
  put(M.stone, box(fr, U / 2, 0, -0.15, U, PL + 0.15, W), fid);
  for (let k = 1; k <= 5; k++) put(M.stone, box(fr, U + k * 0.36, 0, -0.15, 0.38, PL + 0.15 - k * 0.16, W * 0.5), fid);
  for (let i = 0; i < 8; i++) { // arcade piers, then the tall columns above them
    const v = (i / 7 - 0.5) * (W - 1.4), [x, z] = fr.P(U - 0.7, v);
    put(M.stone, box(fr, U - 0.7, v, PL, 1.2, G - PL, 1.1), fid);
    if (i < 7) for (let q = 0; q < 4; q++) for (const s of [-1, 1]) put(M.stone, box(fr, U - 0.7, v + (W - 1.4) / 14 + s * (1.35 - q * q * 0.13), G - 1.1 + q * 0.27, 1, 0.29, 0.3 + q * 0.28), fid);
    put(M.white, cyl(x, z, G + 0.4, E - G + 0.5, 0.42, 0.36, 12), fid);
  }
  put(M.white, box(fr, U / 2, 0, G, U + 0.4, 0.45, W + 0.4), fid);
  put(M.white, box(fr, U / 2, 0, E + 0.7, U + 1.4, 0.8, W + 1.6), fid);
  LMK.putC(ctx.stallLM, ctx.hip(fr, -D / 2, U + 1.2, -W / 2 - 1.2, W / 2 + 1.2, E + 1.5, p.h + 0.8), fid, p.roofTone);
  FT[fid].top = p.h + 2;
}

const BUILD = { office, gapura, ruin, balairung };
export const buildKota = (ctx, kit, b, p) => BUILD[p.build](ctx, kit, b, p);
