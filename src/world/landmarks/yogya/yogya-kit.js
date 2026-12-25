import * as THREE from 'three';

/** Shared Yogyakarta palette and Javanese hall / Indies builders on top of the landmark toolkit. */
export function yogyaKit(ctx) {
  const { LK, LMK, FT, archSolidPBR, box, cyl, edges, ext, tris, quad, tileM, lampLM } = ctx;
  const { frame, offR, hip } = { ...LK, hip: ctx.hip };
  const solid = (key, color, roughness = 0.62, metalness = 0.02) =>
    archSolidPBR(new THREE.MeshStandardMaterial({ color, roughness, metalness }), key, { scale: 0.42, wetK: 0.2 });
  const M = {
    white: solid('ygWhite', 0xe9e4d6), cream: solid('ygCream', 0xe4d6b0), green: solid('ygGreen', 0x1f4d3a, 0.5),
    gold: solid('ygGold', 0xc79a3a, 0.34, 0.6), red: solid('ygRed', 0x7d2a22, 0.6), stone: solid('ygStone', 0x5a5c5e, 0.8),
    floor: solid('ygFloor', 0xb9b0a0, 0.5), dark: solid('ygDark', 0x2a2a28, 0.5), teak: solid('ygTeak', 0x6a4328, 0.66),
    genteng: solid('ygGenteng', 0x74371f, 0.92), sirap: solid('ygSirap', 0x4d4a48, 0.84),
    orange: solid('ygOrange', 0xc4581f, 0.6), ruin: solid('ygRuin', 0xb99a82, 0.86),
    brick: solid('ygBrick', 0x8f5138, 0.88), weathered: solid('ygWeathered', 0xa8937a, 0.88), tile: solid('ygTile', 0xb0521f, 0.84), pave: solid('ygPave', 0x77787a, 0.86), moat: solid('ygMoat', 0x3f5248, 0.12),
    lapuk: solid('ygLapuk', 0xd9ccb4, 0.92), jambon: solid('ygJambon', 0xdcbfa8, 0.92), // old lime plaster: bare and pink
    zinc: solid('ygZinc', 0x6c2418, 0.8, 0.04), // painted corrugated sheet on Pagelaran and the tratag
  };
  /** Matte roof cover coloured per vertex. */
  const tint = archSolidPBR(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.94, metalness: 0 }), 'ygTint', { scale: 0.42, wetK: 0.2 });
  const put = (mat, g, fid) => LMK.put(mat, g, fid);
  /** Small part that light mode must keep; the engine drops parts under about 2 m there. */
  const keep = (mat, g, fid) => LMK.put(mat, g, fid, { keepMacro: true });

  /** Bounding box along the longest walls. The toolkit's PCA box turns diagonal on square footprints. */
  const wallBox = ring => {
    const n = ring.length, cx = ring.reduce((t, q) => t + q[0], 0) / n, cz = ring.reduce((t, q) => t + q[1], 0) / n;
    const fr = frame(cx, cz, LK.dominantWallAngle(ring)), at = (q, w) => (q[0] - cx) * w[0] + (q[1] - cz) * w[1];
    const u = ring.map(q => at(q, fr.u)), v = ring.map(q => at(q, fr.v));
    const u0 = Math.min(...u), u1 = Math.max(...u), v0 = Math.min(...v), v1 = Math.max(...v);
    return Object.assign(fr, { u0, u1, v0, v1, L: u1 - u0, W: v1 - v0 });
  };

  /** Hip slab between two levels: eave rectangle (u,v half sizes) up to a smaller rectangle. */
  const slope = (fr, cu, cv, U0, V0, y0, U1, V1, y1) => {
    const p = (su, sv, U, V, y) => fr.P3(cu + su * U, cv + sv * V, y), pts = [];
    for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]])
      pts.push(...quad(p(...a, U0, V0, y0), p(...b, U0, V0, y0), p(...b, U1, V1, y1), p(...a, U1, V1, y1)));
    return tris(pts);
  };

  /** Square bar between two points, for roof ridges. */
  const bar = (a, b, w) => {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = new THREE.BoxGeometry(w, w, d.length());
    return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  };
  /** Coloured ridges over the four corners of a roof tier, and along its top when `ridge` is set. */
  const hipBars = (fr, cu, cv, U0, V0, y0, U1, V1, y1, fid, hex, ridge) => {
    const p = (s, t, U, V, y) => fr.P3(cu + s * U, cv + t * V, y + 0.06);
    for (const s of [-1, 1]) for (const t of [-1, 1]) LMK.putC(ctx.stallLM, bar(p(s, t, U0, V0, y0), p(s, t, U1, V1, y1), 0.3), fid, hex);
    if (ridge) LMK.putC(ctx.stallLM, box(fr, cu, cv, y1 - 0.1, 2 * U1 + 0.4, 0.4, 2 * V1 + 0.4), fid, hex);
  };

  /** Javanese roof on an oriented box. Returns the top height. */
  const javaRoof = (o, fid, { kind, yEave, yTop, over = 1.1, tiers = 3, trim = M.gold, mat = M.genteng, clere = M.white, hips }) => {
    const cu = (o.u0 + o.u1) / 2, cv = (o.v0 + o.v1) / 2, U = o.L / 2 + over, V = o.W / 2 + over, H = yTop - yEave;
    // Closed underside, so the eave never shows the sky through the roof.
    put(M.teak, box(o, cu, cv, yEave - 0.14, 2 * U - 0.3, 0.14, 2 * V - 0.3), fid);
    put(trim, box(o, cu, cv, yEave - 0.32, 2 * U - 0.1, 0.18, 2 * V - 0.1), fid);
    if (kind === 'tajug') {
      let y = yEave, u = U, v = V;
      for (let i = 0; i < tiers; i++) {
        const last = i === tiers - 1, k = last ? 0.02 : 0.68, h = H * (last ? 0.44 : 0.56 / (tiers - 1)) - (last ? 0 : 0.7);
        put(mat, slope(o, cu, cv, u, v, y, u * k, v * k, y + h), fid);
        y += h;
        if (!last) { // clerestory between the stacked roofs
          put(clere, box(o, cu, cv, y - 0.25, 2 * u * k - 0.5, 0.95, 2 * v * k - 0.5), fid);
          u = u * k + 0.5; v = v * k + 0.5; y += 0.7;
        }
      }
      const [x, z] = o.P(cu, cv);
      put(M.gold, cyl(x, z, y - 0.3, 1.5, 0.42, 0.06, 8), fid); // mustaka
      return y + 1.2;
    }
    const long = U >= V, S = Math.min(U, V);
    if (kind === 'joglo') { // shallow skirt, then the steep brunjung
      const kU = U - S * 0.56, kV = V - S * 0.56, ym = yEave + H * 0.36, r = S * 0.05;
      put(mat, slope(o, cu, cv, U, V, yEave, kU, kV, ym), fid);
      put(mat, slope(o, cu, cv, kU, kV, ym, long ? Math.max(r, kU - kV * 0.72) : r, long ? r : Math.max(r, kV - kU * 0.72), yTop), fid);
      if (hips) { hipBars(o, cu, cv, U, V, yEave, kU, kV, ym, fid, hips); hipBars(o, cu, cv, kU, kV, ym, long ? Math.max(r, kU - kV * 0.72) : r, long ? r : Math.max(r, kV - kU * 0.72), yTop, fid, hips, true); }
    } else {
      const m = 0.42, ym = yEave + H * 0.34, uM = U - S * m, vM = V - S * m;
      put(mat, slope(o, cu, cv, U, V, yEave, uM, vM, ym), fid);
      put(mat, slope(o, cu, cv, uM, vM, ym, long ? uM - vM * 0.9 : 0.12, long ? 0.12 : vM - uM * 0.9, yTop), fid);
      if (hips) { hipBars(o, cu, cv, U, V, yEave, uM, vM, ym, fid, hips); hipBars(o, cu, cv, uM, vM, ym, long ? uM - vM * 0.9 : 0.12, long ? 0.12 : vM - uM * 0.9, yTop, fid, hips, true); }
    }
    const ridge = long ? Math.max(0.6, 2 * (U - V)) : Math.max(0.6, 2 * (V - U));
    put(trim, box(o, cu, cv, yTop - 0.12, long ? ridge : 0.34, 0.34, long ? 0.34 : ridge), fid);
    return yTop + 0.3;
  };

  /** White pediment porch on paired fluted columns (Pagelaran, facing the north square). */
  const porch = (b, [dx, dz], P, eave) => {
    const { fid, ring } = b, reach = Math.max(...ring.map(q => (q[0] - b.cx) * dx + (q[1] - b.cz) * dz));
    const fr = frame(b.cx + dx * reach, b.cz + dz * reach, Math.atan2(dz, dx)), W = 13, D = 3.4;
    put(M.floor, box(fr, D / 2, 0, -0.15, D + 1, P + 0.15, W + 1.4), fid);
    for (const s of [-1, 1]) {
      for (const k of [0, 1]) { const [x, z] = fr.P(D, s * (W / 2 - k * 1.15)); ctx.ORN.col(x, z, P, eave - P - 0.2, 0.4, 'corinthian', fid, M.white, fr.ry); }
      put(M.white, box(fr, D / 2, s * (W / 2 - 0.55), eave - 0.25, D + 1, 1.7, 2.3), fid);
      put(M.green, box(fr, D / 2, s * (W / 2 - 0.55), eave + 1.45, D + 1.2, 0.16, 2.5), fid);
    }
    put(M.white, box(fr, D / 2, 0, eave - 0.1, D + 0.6, 1.3, W - 2.6), fid);
    put(M.green, box(fr, D / 2, 0, eave + 1.2, D + 0.9, 0.14, W - 2.4), fid);
    const w = W / 2 - 1.2, y = eave + 1.34, t = y + 3.1;
    for (const u of [D + 0.3, D - 0.3]) put(M.white, tris([fr.P3(u, -w, y), fr.P3(u, w, y), fr.P3(u, 0, t)], true), fid);
    put(M.green, tris([...quad(fr.P3(-1.5, -w - 0.3, y), fr.P3(D + 0.6, -w - 0.3, y), fr.P3(D + 0.6, 0, t + 0.15), fr.P3(-1.5, 0, t + 0.15)),
      ...quad(fr.P3(-1.5, w + 0.3, y), fr.P3(D + 0.6, w + 0.3, y), fr.P3(D + 0.6, 0, t + 0.15), fr.P3(-1.5, 0, t + 0.15))]), fid);
    put(M.gold, box(fr, D + 0.36, 0, y + 0.9, 0.12, 1.0, 0.9), fid);
  };

  /** Hall on an OSM footprint: plinth, columns or panelled walls, and a Javanese roof. */
  const hall = (b, p) => {
    const { fid, ring } = b, o = wallBox(ring), P = p.plinth ?? 0.6, top = p.h;
    const eave = P + Math.min(4.6, Math.max(3.1, (top - P) * (p.roof === 'tajug' ? 0.27 : 0.42)));
    const trim = M[p.trim] || M.green;
    put(M.stone, ext([offR(ring, 0.5)], -0.15, P * 0.55), fid);
    put(M.floor, ext([offR(ring, 0.15)], P * 0.5, P), fid);
    const cu = (o.u0 + o.u1) / 2, cv = (o.v0 + o.v1) / 2;
    if (p.open) {
      const g = p.grid || 4.6, nu = Math.max(2, Math.round((o.L - 1.2) / g)), nv = Math.max(2, Math.round((o.W - 1.2) / g));
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
        const [x, z] = o.P(o.u0 + 0.6 + (o.L - 1.2) * i / nu, o.v0 + 0.6 + (o.W - 1.2) * j / nv);
        if (!ctx.inRing(x, z, ring)) continue;
        put(M.stone, cyl(x, z, P, 0.42, 0.34, 0.26, 8), fid);
        put(trim, cyl(x, z, P + 0.4, eave - P - 0.7, 0.17, 0.15, 8), fid);
        put(M.gold, cyl(x, z, eave - 0.62, 0.3, 0.17, 0.3, 8), fid);
      }
      put(lampLM, box(o, cu, cv, eave - 0.9, 0.7, 0.55, 0.7), fid);
      if (p.glass) for (const e of edges(offR(ring, -0.3), 1.5)) { put(ctx.winIstana, box(e.fr, e.l / 2, 0, P, e.l, eave - P - 0.7, 0.08), fid); for (let i = 0, n = Math.max(1, Math.round(e.l / 3)); i <= n; i++) put(M.green, box(e.fr, i * e.l / n, 0, P, 0.14, eave - P - 0.5, 0.16), fid); }
    } else {
      put(M.white, ext([offR(ring, -0.35)], P, eave), fid);
      for (const e of edges(ring, 2.4)) {
        const n = Math.max(1, Math.round((e.l - 1) / 3.4)), s = e.l / n;
        for (let i = 0; i < n; i++) {
          put(M.green, box(e.fr, (i + 0.5) * s, 0.36, P + 0.25, 1.35, Math.min(2.6, eave - P - 0.8), 0.16), fid);
          put(M.gold, box(e.fr, (i + 0.5) * s, 0.36, P + Math.min(2.6, eave - P - 0.8) + 0.25, 1.6, 0.14, 0.24), fid);
        }
      }
    }
    FT[fid].top = javaRoof(o, fid, { kind: p.roof, tiers: p.tiers, yEave: eave, yTop: top, trim, clere: M[p.clere], mat: M[p.tone] || (p.roof === 'tajug' ? M.sirap : M.genteng), hips: p.hips }) + 1;
    if (p.porch) porch(b, p.porch, P, eave);
  };

  /** Indies / fort building: plastered walls, shuttered openings, cornice, hipped tile roof, optional portico. */
  const colonial = (b, p) => {
    const { fid, ring } = b, o = wallBox(ring), PL = 0.7, eave = p.h * 0.62;
    put(M.stone, ext([offR(ring, 0.12)], -0.15, PL), fid);
    put(M.white, ext([ring], PL, eave), fid);
    put(M.cream, ext([offR(ring, 0.28)], eave - 0.42, eave), fid);
    for (const e of edges(ring, 2.6)) {
      const n = Math.max(1, Math.floor((e.l - 0.8) / 3.4)), s = e.l / n, h = Math.min(3.2, eave - PL - 1.7);
      for (let i = 0; i < n; i++) {
        put(M.dark, box(e.fr, (i + 0.5) * s, 0.0, PL + 0.75, 1.3, h, 0.1), fid);
        for (const q of [-1, 1]) put(M.green, box(e.fr, (i + 0.5) * s + q * 0.95, -0.06, PL + 0.75, 0.56, h, 0.1), fid);
        put(M.cream, box(e.fr, (i + 0.5) * s, -0.1, PL + 0.75 + h, 1.7, 0.2, 0.26), fid);
      }
    }
    if (p.roofs) { // parallel hipped roofs behind a parapet, ridges running back from the street
      const f = p.face, fr = frame(b.cx, b.cz, Math.atan2(f[1], f[0]));
      const uv = ring.map(q => [(q[0] - b.cx) * fr.u[0] + (q[1] - b.cz) * fr.u[1], (q[0] - b.cx) * fr.v[0] + (q[1] - b.cz) * fr.v[1]]);
      const lo = k => Math.min(...uv.map(q => q[k])), hi = k => Math.max(...uv.map(q => q[k])), w = (hi(1) - lo(1)) * 0.62 / p.roofs, mid = (hi(1) + lo(1)) / 2;
      put(M.white, ctx.LK.hollowParapet(ring, eave, eave + 0.9, 0, 0.35), fid);
      put(M.floor, ext([ring], eave, eave + 0.1), fid);
      for (let i = 0; i < p.roofs; i++) {
        const v = mid + (i - (p.roofs - 1) / 2) * w;
        LMK.putC(ctx.stallLM, hip(fr, lo(0) + 5, hi(0) - 3, v - w / 2 + 0.15, v + w / 2 - 0.15, eave + 0.1, p.h), fid, p.roofTone);
      }
    } else LMK.putC(ctx.stallLM, ctx.LK.polyLimasan(offR(ring, 0.5), eave, p.h - eave, 0.35, Math.min(o.L, o.W) * 0.46, 4), fid, p.roofTone);
    if (p.portico) {
      const f = p.face, W = Math.min(22, (Math.abs(f[0]) > 0.5 ? extent(ring, 1) : extent(ring, 0)) * 0.42);
      const reach = Math.max(...ring.map(q => (q[0] - b.cx) * f[0] + (q[1] - b.cz) * f[1]));
      const fr = frame(b.cx + f[0] * reach, b.cz + f[1] * reach, Math.atan2(f[1], f[0])), D = 4.6;
      put(M.floor, box(fr, D / 2, 0, -0.15, D + 0.6, PL + 0.15, W + 0.8), fid);
      for (let k = 1; k <= 3; k++) put(M.stone, box(fr, D + 0.3 + k * 0.34, 0, -0.15, 0.36, PL + 0.15 - k * 0.17, W + 0.4), fid);
      for (let i = 0; i < p.portico; i++) {
        const [x, z] = fr.P(D - 0.6, (i / (p.portico - 1) - 0.5) * (W - 1.2));
        put(M.white, cyl(x, z, PL, 0.3, 0.52, 0.48, 14), fid);
        put(M.white, cyl(x, z, PL + 0.28, eave - PL - 0.9, 0.42, 0.35, 14), fid);
        put(M.white, cyl(x, z, eave - 0.66, 0.26, 0.38, 0.56, 14), fid);
      }
      put(M.white, box(fr, D / 2, 0, eave - 0.42, D + 0.4, 0.9, W + 0.5), fid);
      if (!p.flat) {
        put(M.white, tris([fr.P3(D + 0.2, -W / 2 - 0.25, eave + 0.46), fr.P3(D + 0.2, W / 2 + 0.25, eave + 0.46), fr.P3(D + 0.2, 0, eave + 2.5)], true), fid);
        LMK.putC(ctx.stallLM, tris([
          ...quad(fr.P3(-2, -W / 2 - 0.4, eave + 0.44), fr.P3(D + 0.35, -W / 2 - 0.4, eave + 0.44), fr.P3(D + 0.35, 0, eave + 2.6), fr.P3(-2, 0, eave + 2.6)),
          ...quad(fr.P3(-2, W / 2 + 0.4, eave + 0.44), fr.P3(D + 0.35, W / 2 + 0.4, eave + 0.44), fr.P3(D + 0.35, 0, eave + 2.6), fr.P3(-2, 0, eave + 2.6)),
        ]), fid, p.roofTone);
      }
    }
    FT[fid].top = p.h + 2;
  };
  const extent = (ring, k) => Math.max(...ring.map(q => q[k])) - Math.min(...ring.map(q => q[k]));
  /** Ground cover of the hills: tree crowns seen from above, one small repeating texture over the vertex colours. */
  const tajuk = () => {
    const N = 512, n = 26, d = new Uint8Array(N * N * 4), r = ctx.mulberry(4177), P = Array.from({ length: n * n }, (_, i) => [((i % n) + r()) / n, (Math.floor(i / n) + r()) / n, 0.55 + r() * 0.6, 0.78 + r() * 0.3]);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N, v = (j + 0.5) / N, a = Math.floor(u * n), b = Math.floor(v * n); let m = 9, lit = 0.5;
      for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) { const c = P[((b + q + n) % n) * n + (a + p + n) % n], dx = (u - c[0] + 1.5) % 1 - 0.5, dy = (v - c[1] + 1.5) % 1 - 0.5, e = Math.hypot(dx, dy) * n / c[2]; if (e < m) { m = e; lit = c[3] - (dx + dy) * n * 0.22; } }
      const g = Math.max(0.24, Math.min(1, lit * (1 - 0.72 * Math.min(1, m * m * 1.3)) * (0.8 + r() * 0.4) + 0.1)), k = (j * N + i) * 4; d[k] = (0.12 + 0.88 * g) * 226; d[k + 1] = (0.2 + 0.8 * g) * 255; d[k + 2] = g * 214; d[k + 3] = 255;
    }
    const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return archSolidPBR(new THREE.MeshStandardMaterial({ color: new THREE.Color(1.5, 1.5, 1.42), vertexColors: true, map: t, roughness: 0.96, metalness: 0 }), 'ygTajuk', { scale: 0.42, wetK: 0.2 });
  };
  return { M, tint, tajuk, put, keep, slope, wallBox, javaRoof, hall, colonial, frame };
}
