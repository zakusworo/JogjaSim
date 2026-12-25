import * as THREE from 'three';
import { put3DText } from '../text-3d.js';

/**
 * Institutional buildings: campuses, hotels, churches. Each building is collected into one coloured mesh plus its
 * glass, so several hundred of them stay cheap. In edge frames, negative v points out of the building.
 */
export function kampusKit(ctx, kit) {
  const { LK, LMK, FT, edges } = ctx, { wallBox, frame, keep } = kit;
  const GLASS = { warm: ctx.winIstana, blue: ctx.winKat, grey: ctx.winIsq, lapuk: kit.M.lapuk, jambon: kit.M.jambon }; // glass and old plaster
  const colour = new Map();
  const rgb = hex => {
    if (!colour.has(hex)) { const c = new THREE.Color(hex); colour.set(hex, [c.r, c.g, c.b].map(q => Math.min(255, Math.round(q * 255)))); }
    return colour.get(hex);
  };

  // Sloping faces are roofs: matte, and warm tones a little deeper, because the sun and sky bleach them towards pink.
  const roofTint = kit.tint, deep = new Map();
  const roofRgb = hex => {
    if (!deep.has(hex)) { const [r, g, b] = rgb(hex); deep.set(hex, r > b * 1.5 ? [r, Math.round(g * 0.86), Math.round(b * 0.55)] : [r, g, b]); }
    return deep.get(hex);
  };

  /** Collects faces by colour (a number) or material name (see GLASS); `done` sends them to the landmark mesh. */
  const batch = fid => {
    const solid = { p: [], n: [], c: [] }, slope = { p: [], n: [], c: [] }, glass = {};
    const tri = (key, a, b, c, out) => {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const L = Math.hypot(...n);
      if (L < 1e-7) return;
      const flip = n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0, s = (flip ? -1 : 1) / L; n = n.map(q => q * s);
      const bin = typeof key !== 'number' ? (glass[key] ||= { p: [], n: [] }) : n[1] > 0.2 && n[1] < 0.985 ? slope : solid;
      bin.p.push(...a, ...(flip ? c : b), ...(flip ? b : c)); bin.n.push(...n, ...n, ...n);
      if (bin.c) { const q = bin === slope ? roofRgb(key) : rgb(key); bin.c.push(...q, ...q, ...q); }
    };
    const quad = (key, a, b, c, d, out) => { tri(key, a, b, c, out); tri(key, a, c, d, out); };
    /** Upright rectangle facing out of an edge. */
    const pane = (key, fr, u, v, y, w, h) =>
      quad(key, fr.P3(u - w / 2, v, y), fr.P3(u + w / 2, v, y), fr.P3(u + w / 2, v, y + h), fr.P3(u - w / 2, v, y + h), [-fr.v[0], 0, -fr.v[1]]);
    const box = (key, fr, u, v, y, du, h, dv) => {
      const P = (a, b, t) => fr.P3(u + a * du / 2, v + b * dv / 2, y + t * h), U = [fr.u[0], 0, fr.u[1]], V = [fr.v[0], 0, fr.v[1]], neg = q => q.map(t => -t);
      quad(key, P(-1, -1, 0), P(1, -1, 0), P(1, -1, 1), P(-1, -1, 1), neg(V)); quad(key, P(-1, 1, 0), P(1, 1, 0), P(1, 1, 1), P(-1, 1, 1), V);
      quad(key, P(1, -1, 0), P(1, 1, 0), P(1, 1, 1), P(1, -1, 1), U); quad(key, P(-1, -1, 0), P(-1, 1, 0), P(-1, 1, 1), P(-1, -1, 1), neg(U));
      quad(key, P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), [0, 1, 0]); quad(key, P(-1, -1, 0), P(1, -1, 0), P(1, 1, 0), P(-1, 1, 0), [0, -1, 0]);
    };
    /** Any toolkit geometry with outward winding. */
    const geom = (key, g) => {
      const q = g.index ? g.toNonIndexed() : g, a = q.attributes.position.array, m = q.attributes.normal?.array;
      for (let i = 0; i < a.length; i += 9) {
        const at = k => [a[i + k], a[i + k + 1], a[i + k + 2]], ux = a[i + 3] - a[i], uy = a[i + 4] - a[i + 1], uz = a[i + 5] - a[i + 2], vx = a[i + 6] - a[i], vy = a[i + 7] - a[i + 1], vz = a[i + 8] - a[i + 2];
        tri(key, at(0), at(3), at(6), m ? [m[i] + m[i + 3] + m[i + 6], m[i + 1] + m[i + 4] + m[i + 7], m[i + 2] + m[i + 5] + m[i + 8]] : [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]);
      }
    };
    /** Upright prism on rings (outer ring first, then courts). */
    const prism = (key, rings, y0, y1, { cap = true, under = false } = {}) => {
      for (const rg of rings) for (const e of edges(rg, 0.02)) pane(key, e.fr, e.l / 2, 0, y0, e.l, y1 - y0);
      if (!cap && !under) return;
      const V = rg => rg.map(q => new THREE.Vector2(q[0], -q[1])), all = rings.flat();
      for (const f of THREE.ShapeUtils.triangulateShape(V(rings[0]), rings.slice(1).map(V))) {
        const at = y => f.map(i => [all[i][0], y, all[i][1]]);
        if (cap) tri(key, ...at(y1), [0, 1, 0]);
        if (under) tri(key, ...at(y0), [0, -1, 0]);
      }
    };
    /** Upright round part from radius r0 to r1. */
    const drum = (key, x, z, y, h, r0, r1 = r0, seg = 20, cap = true) => {
      for (let i = 0; i < seg; i++) {
        const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2, p = (t, r, q) => [x + Math.cos(t) * r, q, z + Math.sin(t) * r], m = (a + b) / 2;
        quad(key, p(a, r0, y), p(b, r0, y), p(b, r1, y + h), p(a, r1, y + h), [Math.cos(m) * h, r0 - r1, Math.sin(m) * h]);
        if (cap && r1 > 0.02) tri(key, [x, y + h, z], p(a, r1, y + h), p(b, r1, y + h), [0, 1, 0]);
        if (cap) tri(key, [x, y, z], p(a, r0, y), p(b, r0, y), [0, -1, 0]);
      }
    };
    /** Rings of [height, radius] from bottom to top: domes, spires, finials. */
    const lathe = (key, x, z, y, prof, seg = 20) => { for (let i = 1; i < prof.length; i++) drum(key, x, z, y + prof[i - 1][0], Math.max(1e-3, prof[i][0] - prof[i - 1][0]), prof[i - 1][1], prof[i][1], seg, false); };
    const hip = (key, fr, u0, u1, v0, v1, ye, yr) => {
      const long = u1 - u0 >= v1 - v0, hw = Math.min(u1 - u0, v1 - v0) / 2, um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
      const A = fr.P3(u0, v0, ye), B = fr.P3(u1, v0, ye), C = fr.P3(u1, v1, ye), D = fr.P3(u0, v1, ye), up = [0, 1, 0];
      const R = long ? [fr.P3(u0 + hw, vm, yr), fr.P3(u1 - hw, vm, yr)] : [fr.P3(um, v0 + hw, yr), fr.P3(um, v1 - hw, yr)];
      if (long) { quad(key, A, B, R[1], R[0], up); quad(key, C, D, R[0], R[1], up); tri(key, D, A, R[0], up); tri(key, B, C, R[1], up); }
      else { quad(key, B, C, R[1], R[0], up); quad(key, D, A, R[0], R[1], up); tri(key, A, B, R[0], up); tri(key, C, D, R[1], up); }
      quad(key, A, B, C, D, [0, -1, 0]);
    };
    /** Gable roof with its ridge along u; `wall` colours the end triangles. */
    const gable = (key, wall, fr, u0, u1, hw, ye, yr, ov = 0.7) => {
      const k = (yr - ye) / hw, y = ye - ov * k, up = [0, 1, 0];
      for (const s of [-1, 1]) for (const [t, d] of [[0, up], [0.28, [0, -1, 0]]])
        quad(key, fr.P3(u0 - ov, s * (hw + ov), y - t), fr.P3(u1 + ov, s * (hw + ov), y - t), fr.P3(u1 + ov, 0, yr - t), fr.P3(u0 - ov, 0, yr - t), d);
      for (const [u, s] of [[u0, -1], [u1, 1]]) {
        tri(wall, fr.P3(u, -hw, ye), fr.P3(u, hw, ye), fr.P3(u, 0, yr - 0.3), [s * fr.u[0], 0, s * fr.u[1]]);
        for (const q of [-1, 1]) quad(key, fr.P3(u + s * ov, q * (hw + ov), y - 0.28), fr.P3(u + s * ov, q * (hw + ov), y), fr.P3(u + s * ov, 0, yr), fr.P3(u + s * ov, 0, yr - 0.28), [s * fr.u[0], 0, s * fr.u[1]]);
      }
    };
    /** Four sloping sides between two rectangles centred on (cu, cv): roof tiers. */
    const frustum = (key, fr, cu, cv, U0, V0, y0, U1, V1, y1, under = true) => {
      const p = (su, sv, t) => fr.P3(cu + su * (t ? U1 : U0), cv + sv * (t ? V1 : V0), t ? y1 : y0), k = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      k.forEach((a, i) => { const c = k[(i + 1) % 4], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; quad(key, p(...a, 0), p(...c, 0), p(...c, 1), p(...a, 1), [fr.u[0] * m[0] + fr.v[0] * m[1], 0.4, fr.u[1] * m[0] + fr.v[1] * m[1]]); });
      if (under) quad(key, ...k.map(a => p(...a, 0)), [0, -1, 0]);
      quad(key, ...k.map(a => p(...a, 1)), [0, 1, 0]);
    };
    /** Opening with a round or pointed head, `h` to the springing. */
    const arch = (key, fr, u, v, y, w, h, tip = 0.5) => {
      pane(key, fr, u, v, y, w, h); const N = 8, out = [-fr.v[0], 0, -fr.v[1]], r = w / 2;
      const at = i => { const t = Math.PI * i / N, c = Math.cos(t), q = Math.sin(t); return fr.P3(u - c * r, v, y + h + (tip > 0.5 ? Math.pow(q, 0.8) * r * (1 - (tip - 0.5) * 0.6) + Math.max(0, 1 - Math.abs(c) * 1.6) * r * (tip - 0.5) * 1.2 : q * r)); };
      for (let i = 0; i < N; i++) tri(key, fr.P3(u, v, y + h), at(i), at(i + 1), out);
    };
    const done = () => {
      const make = q => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3)); return g; };
      for (const [q, mat] of [[solid, ctx.stallLM], [slope, roofTint]]) if (q.p.length) { const g = make(q); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(q.c), 3, true)); keep(mat, g, fid); }
      for (const [k, q] of Object.entries(glass)) keep(GLASS[k], make(q), fid);
    };
    return { tri, quad, pane, box, geom, prism, drum, lathe, hip, gable, frustum, arch, done };
  };

  const ringsOf = b => (b.r?.r?.length > 1 ? ctx.orient(b.r.r.map(ctx.pts2)) : [b.ring]);

  /** Middle of the wall that looks along [dx, dz]; u of the returned frame points out of the building. */
  const front = (ring, [dx, dz]) => {
    let best = null, top = -Infinity;
    for (const e of edges(ring, 1.5)) {
      const k = (e.n[0] * dx + e.n[1] * dz) * 40 + e.l * 0.5 + ((e.a[0] + e.b[0]) * dx + (e.a[1] + e.b[1]) * dz) * 0.25;
      if (k > top) { top = k; best = e; }
    }
    return Object.assign(frame((best.a[0] + best.b[0]) / 2, (best.a[1] + best.b[1]) / 2, Math.atan2(best.n[1], best.n[0])), { l: best.l, n: best.n });
  };

  /** Splits a building with straight wings into overlapping rectangles, so every wing gets its own ridge. */
  const wings = (o, rings) => {
    const snap = q => { const s = [...q].sort((a, b) => a - b), out = [s[0]]; for (const t of s) if (t - out.at(-1) > 1.6) out.push(t); if (s.at(-1) - out.at(-1) > 0.2) out[out.length - 1] = s.at(-1); return out; };
    const loc = rings.map(rg => rg.map(q => [(q[0] - o.cx) * o.u[0] + (q[1] - o.cz) * o.u[1], (q[0] - o.cx) * o.v[0] + (q[1] - o.cz) * o.v[1]]));
    const us = snap(loc.flat().map(q => q[0])), vs = snap(loc.flat().map(q => q[1])), nu = us.length - 1, nv = vs.length - 1;
    if (nu < 1 || nv < 1 || nu > 22 || nv > 22) return null;
    const inside = Array.from({ length: nu }, (_, i) => Array.from({ length: nv }, (_, j) => { const q = [(us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2]; return loc.every((rg, k) => ctx.inRing(q[0], q[1], rg) === (k === 0)); }));
    const open = inside.map(r => r.slice()), size = (i, j) => (us[i + 1] - us[i]) * (vs[j + 1] - vs[j]), out = [];
    const total = inside.reduce((t, r, i) => t + r.reduce((s, q, j) => s + (q ? size(i, j) : 0), 0), 0); let left = total;
    for (let n = 0; n < 9 && left > total * 0.04; n++) {
      let best = null, score = 0;
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        let jEnd = nv;
        for (let k = i; k < nu && jEnd > j; k++) {
          let t = j; while (t < jEnd && inside[k][t]) t++;
          jEnd = t; if (jEnd === j) break;
          for (let m = j + 1; m <= jEnd; m++) {
            let gain = 0; for (let a = i; a <= k; a++) for (let c = j; c < m; c++) if (open[a][c]) gain += size(a, c);
            const w = Math.min(us[k + 1] - us[i], vs[m] - vs[j]); if (gain > 6 && w >= 3 && gain + 0.02 * w > score) { score = gain + 0.02 * w; best = [i, k, j, m]; }
          }
        }
      }
      if (!best) break;
      const [i, k, j, m] = best; for (let a = i; a <= k; a++) for (let c = j; c < m; c++) open[a][c] = false;
      left -= score; out.push([us[i], us[k + 1], vs[j], vs[m]]);
    }
    const poly = Math.abs(loc[0].reduce((s, q, i) => { const r = loc[0][(i + 1) % loc[0].length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2 - loc.slice(1).reduce((t, rg) => t + Math.abs(rg.reduce((s, q, i) => { const r = rg[(i + 1) % rg.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2, 0);
    return left < total * 0.12 && Math.abs(total - poly) < poly * 0.1 ? out : null;
  };

  /** Roof over the rings from the eave up. Returns the top height. */
  const roof = (B, o, rings, y, p) => {
    const ov = p.over ?? 1.1, tone = p.roofTone, trim = p.trim ?? p.wall, ring = rings[0];
    if (p.roof === 'flat') {
      const lip = p.lip ?? 1;
      B.prism(trim, rings.map((r, k) => LK.offR(r, k ? -0.25 : 0.25)), y - 0.3, y + 0.12, { under: true });
      for (const rg of rings) for (const e of edges(rg, 0.5)) B.box(p.wall, e.fr, e.l / 2, 0.15, y, e.l, lip, 0.3);
      B.prism(p.deck ?? 0x8b8d8a, rings.map((r, k) => LK.offR(r, k ? 0.1 : -0.1)), y + 0.1, y + 0.2);
      const s = Math.min(o.L, o.W);
      if (s > 9 && rings.length === 1 && !p.bare) { const f = LK.safeRoofBox(ring, { margin: 2.2 }); if (f) B.box(p.wall, frame(f.cx, f.cz, f.ang), 0, 0, y, Math.min(9, f.pw * 0.4), 2.8, Math.min(6, f.pd * 0.6)); }
      return y + 2.8;
    }
    B.prism(trim, rings.map((r, k) => LK.offR(r, k ? -ov : ov)), y - 0.32, y, { under: true });
    const W = p.poly ? null : wings(o, rings), pitch = p.pitch ?? 0.52; let top = y;
    if (W) for (const [u0, u1, v0, v1] of W) { const h = Math.min(p.rise ?? 9, (Math.min(u1 - u0, v1 - v0) / 2 + ov) * pitch); B.hip(tone, o, u0 - ov, u1 + ov, v0 - ov, v1 + ov, y, y + h); top = Math.max(top, y + h); }
    else { const h = p.rise ?? Math.min(6, Math.min(o.L, o.W) * 0.24); B.geom(tone, LK.polyLimasan(LK.offR(ring, ov), y, h, 0.1, Math.min(o.L, o.W) * 0.4, 3)); top = y + h; }
    return top;
  };

  /** One wall of `n` floors. Kinds: punched, ribbon, fins, louver, curtain, columns, end (mostly blank). */
  const face = (B, e, kind, y0, fh, n, p) => {
    const { l, fr } = e, wall = p.wall, trim = p.trim ?? wall, G = p.glass || 'warm', H = n * fh, bay = p.bay || 3.6, m = Math.max(1, Math.round(l / bay)), s = l / m;
    if (kind === 'end') { if (p.accent) B.pane(p.accent, fr, l / 2, -0.06, y0 + 0.4, l * 0.5, H - 1); for (let k = 0; k < n; k++) B.pane(G, fr, l / 2, -0.14, y0 + k * fh + 1, Math.min(1.6, l * 0.2), fh - 1.8); return; }
    if (kind === 'curtain') {
      B.pane(G, fr, l / 2, -0.1, y0 + 0.2, l - 0.5, H - 0.5);
      for (let k = 1; k < n; k++) B.box(trim, fr, l / 2, -0.12, y0 + k * fh - 0.18, l - 0.4, 0.3, 0.2);
      for (let i = 0; i <= m; i++) B.box(trim, fr, i * s, -0.1, y0, 0.16, H, 0.26); return;
    }
    if (kind === 'columns') { // tall glass behind a row of columns, plain top floor
      const t = Math.max(1, n - 1) * fh;
      B.pane(G, fr, l / 2, -0.1, y0 + 0.3, l - 0.6, t - 0.6);
      for (let i = 0; i <= m; i++) B.box(trim, fr, i * s, -0.55, y0, 0.7, t, 0.7);
      B.box(trim, fr, l / 2, -0.45, y0 + t - 0.3, l + 0.6, 0.6, 1);
      if (n > 1) for (let i = 0; i < m; i++) B.pane(G, fr, (i + 0.5) * s, -0.1, y0 + t + 1, Math.min(1.8, s * 0.45), fh - 1.9); return;
    }
    if (kind === 'arches') { // open or glazed arcade
      for (let i = 0; i < m; i++) { const w = s * 0.62, h = Math.max(1, H * 0.78 - w / 2), at = (i + 0.5) * s; B.arch(trim, fr, at, -0.05, y0, w + 0.5, h, p.tip); B.arch(p.fill ?? G, fr, at, -0.13, y0, w, h, p.tip); } return;
    }
    for (let k = 0; k < n; k++) {
      const y = y0 + k * fh;
      if (kind === 'punched') for (let i = 0; i < m; i++) {
        const w = Math.min(2.2, s * 0.56), h = fh * 0.46, at = (i + 0.5) * s;
        B.pane(trim, fr, at, -0.05, y + fh * 0.24, w + 0.36, h + 0.36); B.pane(G, fr, at, -0.13, y + fh * 0.24 + 0.18, w, h);
        if (p.shade) B.box(trim, fr, at, -0.45, y + fh * 0.24 + h + 0.36, w + 0.7, 0.14, 0.9);
      } else {
        B.pane(G, fr, l / 2, -0.08, y + fh * 0.3, l - 0.7, fh * 0.5);
        B.box(trim, fr, l / 2, -0.3, y + fh * 0.8, l, 0.22, 0.7);
        if (kind === 'louver') for (let q = 0; q < 3; q++) B.box(trim, fr, l / 2, -0.55, y + fh * (0.34 + q * 0.15), l - 0.3, 0.12, 0.22);
      }
    }
    if (kind === 'ribbon' || kind === 'louver') for (let i = 0; i <= m; i++) B.box(wall, fr, i * s, -0.16, y0, 0.42, H, kind === 'louver' ? 0.9 : 0.36);
    if (kind === 'fins') { const q = Math.max(2, Math.round(l / 1.5)); for (let i = 0; i <= q; i++) B.box(trim, fr, i * l / q, -0.42, y0 + 0.2, 0.16, H - 0.2, 0.7); }
  };

  /** Two free-standing column rows with galleries on every floor, the common Indonesian school and campus block. */
  const gallery = (B, rings, y0, fh, n, p) => {
    const D = p.depth ?? 1.6, trim = p.trim ?? p.wall, back = rings.map((r, k) => LK.offR(r, k ? D : -D)), top = y0 + n * fh;
    B.prism(p.wall, back, y0, top, { cap: false });
    for (let k = 0; k <= n; k++) B.prism(trim, rings, y0 + k * fh - 0.32, y0 + k * fh, { under: true });
    for (const rg of back) for (const e of edges(rg, 3)) { const m = Math.max(1, Math.round(e.l / 3.6)), s = e.l / m; for (let k = 0; k < n; k++) for (let i = 0; i < m; i++) B.pane(p.glass || 'warm', e.fr, (i + 0.5) * s, -0.1, y0 + k * fh + 0.9, s * 0.62, fh - 1.7); }
    for (const rg of rings) for (const e of edges(rg, 2)) {
      const m = Math.max(1, Math.round(e.l / (p.bay || 4))), s = e.l / m;
      for (let i = 0; i <= m; i++) B.box(p.post ?? trim, e.fr, i * s, 0.2, y0, 0.44, n * fh, 0.44);
      for (let k = p.railFrom ?? 1; k < n; k++) B.box(p.rail ?? p.wall, e.fr, e.l / 2, 0.08, y0 + k * fh, e.l, 0.95, 0.14);
    }
  };

  /** Porch: `w` along the wall, `d` out of it. kind: slab, gable, hip or joglo roof on columns. */
  const porch = (B, fr, q, p) => {
    const { w, d, h, kind = 'slab', cols = 4 } = q, trim = p.trim ?? p.wall, y = q.y ?? 0.45, tone = p.roofTone, post = q.post ?? trim;
    B.box(0x8d8a82, fr, d / 2, 0, -0.15, d + 1.2, y + 0.15, w + 1.2);
    for (let i = 0; i < cols; i++) B.box(post, fr, d - 0.8, (i / (cols - 1) - 0.5) * (w - 1.2), y, q.thick ?? 0.7, h - y, q.thick ?? 0.7);
    B.box(trim, fr, d / 2, 0, h, d + 0.4, q.beam ?? 0.8, w + 0.4);
    const top = h + (q.beam ?? 0.8);
    if (kind === 'gable') { B.gable(tone, q.fill ?? p.wall, fr, -(q.back ?? 3), d, w / 2, top, top + (q.rise ?? w * 0.3), 0.8); if (q.emblem) B.drum(q.emblem, ...fr.P(d + 0.08, 0), top + (q.rise ?? w * 0.3) * 0.36, 0, 0.01, 0.01, 4); }
    if (kind === 'hip') B.hip(tone, fr, -(q.back ?? 3), d + 1, -w / 2 - 1, w / 2 + 1, top, top + (q.rise ?? w * 0.24));
    return top;
  };

  const sign = (b, fr, text, y, size, { col = 'white', off = 0.12 } = {}) => {
    const [x, z] = fr.P(off, 0); put3DText({ put: keep }, kit.M[col], text, x, y, z, fr.u[0], fr.u[1], size, 0.1, b.fid, 0.09, 0.03);
  };

  /** Configurable block; see kampus-plan.js for the options. */
  const modern = (b, p) => {
    const B = batch(b.fid), rings = ringsOf(b), ring = b.ring, o = wallBox(ring), PL = p.plinth ?? 0.45, fh = p.fh ?? 3.7, base = p.base ?? 0, n = p.floors - base, y0 = PL + base * (p.baseH ?? fh), top = y0 + n * fh;
    B.prism(p.stone ?? 0x6a6c6c, rings.map((r, k) => LK.offR(r, k ? -0.2 : 0.2)), -0.15, PL);
    const all = rings.flatMap(rg => edges(rg, p.minEdge ?? 2.4)), longest = Math.max(...all.map(e => e.l));
    if (base) {
      B.prism(p.stone ?? 0x6a6c6c, rings, PL, y0, { cap: false });
      for (const e of all) { const m = Math.max(1, Math.round(e.l / 4)), s = e.l / m; for (let i = 0; i < m; i++) B.pane(p.glass || 'warm', e.fr, (i + 0.5) * s, -0.1, PL + 0.5, s * 0.55, (y0 - PL) * 0.66); }
      B.prism(p.trim ?? p.wall, rings.map((r, k) => LK.offR(r, k ? -0.3 : 0.3)), y0 - 0.35, y0, { under: true });
    }
    if (p.facade === 'gallery') gallery(B, rings, y0, fh, n, p);
    else {
      B.prism(p.wall, rings, y0, top, { cap: false });
      for (const e of all) {
        const dot = p.look ? e.n[0] * p.look[0] + e.n[1] * p.look[1] : 0;
        face(B, e, p.look && dot > 0.72 ? p.frontKind : p.ends && e.l < longest * 0.55 ? 'end' : p.facade || 'punched', y0, fh, n, p);
      }
      if (p.bands) for (const y of p.bands) B.prism(p.accent ?? p.trim, rings.map((r, k) => LK.offR(r, k ? -0.35 : 0.35)), y0 + y * fh - 0.3, y0 + y * fh + 0.3, { under: true });
    }
    let peak = roof(B, o, rings, top, p);
    for (const t of p.towers || []) { // stair or bell tower: at = position along [u, v] of the wall box, 0..1
      const fr = frame(...o.P(o.u0 + t.at[0] * o.L, o.v0 + t.at[1] * o.W), o.a), h = t.h, w = t.w, d = t.d ?? w;
      B.box(t.tone ?? p.wall, fr, 0, 0, -0.15, w, h + 0.15, d);
      if (t.glass) for (const s of [0, 1]) { const f = frame(...fr.P(0, s ? d / 2 : -d / 2), o.a + (s ? Math.PI : 0)); B.pane(p.glass || 'warm', f, 0, -0.1, 2, w * t.glass, h - 4); for (let y = 3; y < h - 2; y += 1.7) B.box(p.trim ?? p.wall, f, 0, -0.2, y, w * t.glass + 0.4, 0.24, 0.4); }
      B.box(p.trim ?? p.wall, fr, 0, 0, h, w + 2, 0.4, d + 2);
      if (t.cap === 'hip') B.hip(p.roofTone, fr, -w / 2 - 1.2, w / 2 + 1.2, -d / 2 - 1.2, d / 2 + 1.2, h + 0.4, h + 0.4 + (t.rise ?? w * 0.45));
      peak = Math.max(peak, h + 3);
    }
    if (p.porch || p.sign) {
      const fr = front(ring, p.face || [0, 1]); let y = p.signY ?? y0 + 0.6;
      if (p.porch) y = porch(B, fr, p.porch, p);
      if (p.sign) sign(b, fr, p.sign, p.signY ?? y - 0.75, p.signSize ?? 0.6, { off: p.signOff ?? (p.porch ? p.porch.d + 0.3 : 0.3), col: p.signCol || 'dark' });
    }
    if (p.more) p.more(B, b, { o, rings, y0, top, peak, front: d => front(ring, d) });
    B.done(); FT[b.fid].top = peak + 1; return peak;
  };

  return { batch, modern, roof, face, gallery, porch, sign, front, ringsOf, wings, wallBox, frame, edges, LK, FT, offR: LK.offR };
}
