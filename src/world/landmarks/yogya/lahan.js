import * as THREE from 'three';
import { TUMBUHAN } from './tetumbuhan.js';

/**
 * Landscape of the separate maps. The engine's ground is level, so hills are one relief mesh above it, made from the
 * `land` record (scripts/yogya/peta.py): heights over the valley floor, lowered to zero around roads and houses.
 * Houses and lanes that stand on the hills are drawn here, on the relief.
 */
export function lahanKit(ctx, kit) {
  const { scene, mulberry } = ctx, { land, sea } = ctx.DIY || {}, { SX0, SZ0, SW, SD, Qd } = ctx;
  const FOREST = new THREE.Color(0x3c5628), rnd = mulberry(90210), shapes = new Map(), counts = {};
  const noise = (x, z) => { // smooth value noise, -1..1
    const i = Math.floor(x), j = Math.floor(z), h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(z - j);
    return ((h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v) * 2 - 1;
  };

  if (land) for (const b of ctx.DIY.beach || []) { // the sand lies level: hills stop at its edge
    const r = ctx.pts2(b.r), X = r.map(q => q[0]), Z = r.map(q => q[1]), sx = SW / (land.w - 1), sz = SD / (land.h - 1), flat = (i, j) => { if (i >= 0 && j >= 0 && i < land.w && j < land.h) land.d[j * land.w + i] = 0; };
    for (const q of r) flat(Math.round((q[0] - SX0) / sx), Math.round((q[1] - SZ0) / sz));
    for (let j = Math.floor((Math.min(...Z) - SZ0) / sz); j <= (Math.max(...Z) - SZ0) / sz; j++) for (let i = Math.floor((Math.min(...X) - SX0) / sx); i <= (Math.max(...X) - SX0) / sx; i++) if (ctx.inRing(SX0 + i * sx, SZ0 + j * sz, r)) flat(i, j);
  }

  /** Height of the hills at a point; 0 on the level ground. */
  const y = (x, z) => {
    if (!land) return 0;
    const u = Math.min(land.w - 1.001, Math.max(0, (x - SX0) / SW * (land.w - 1))), v = Math.min(land.h - 1.001, Math.max(0, (z - SZ0) / SD * (land.h - 1)));
    const i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, d = land.d, k = j * land.w + i;
    return ((d[k] * (1 - p) + d[k + 1] * p) * (1 - q) + (d[k + land.w] * (1 - p) + d[k + land.w + 1] * p) * q) / 10;
  };

  /** Levels the hills to height `h` over an ellipse; drops mapped houses that a landmark draws itself. Call before relief(). */
  const ratakan = (x, z, rx, rz, h) => { const sx = SW / (land.w - 1), sz = SD / (land.h - 1); for (let j = 0; j < land.h; j++) for (let i = 0; i < land.w; i++) if (((SX0 + i * sx - x) / rx) ** 2 + ((SZ0 + j * sz - z) / rz) ** 2 < 1) land.d[j * land.w + i] = h * 10; };
  const kosongkan = test => { const keep = []; for (let i = 0; i < land.b.length; i += 6) if (!test(land.b[i], land.b[i + 1])) keep.push(...land.b.slice(i, i + 6)); land.b = keep; };

  /** Instances of one shared shape, split into cells so views only draw what they see. rows: [x, y, z, turn, scale, colour] */
  const sebar = (name, shape, rows, { shadow = true, cell = 900 } = {}) => {
    if (!rows.length) return [];
    let geo = shapes.get(name); if (!geo) shapes.set(name, geo = shape());
    const cells = new Map();
    for (const r of rows) { const k = `${Math.floor(r[0] / cell)},${Math.floor(r[2] / cell)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(r); }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color(), out = [];
    for (const list of cells.values()) {
      const m = new THREE.InstancedMesh(geo, kit.tint, list.length);
      list.forEach((r, i) => { m.setMatrixAt(i, M.compose(P.set(r[0], r[1], r[2]), Q.setFromAxisAngle(UP, r[3] || 0), S.setScalar(r[4] || 1))); m.setColorAt(i, C.set(r[5] ?? 0xffffff)); });
      m.castShadow = shadow; m.receiveShadow = true; m.name = `diy:${name}`; m.computeBoundingSphere(); m.userData.noCold = true; scene.add(m); out.push(m);
    }
    counts[name] = (counts[name] || 0) + rows.length;
    return out;
  };
  /**
   * Moving instances. `pose(i, t, out)` fills out = { x, y, z, ry, s } for second t; it runs only while the shape is in
   * view, straight from the renderer, and allocates nothing.
   */
  const gerak = (name, shape, n, pose, { colour, shadow = true, at, radius = 1500, share } = {}) => {
    if (n < 1) return null;
    let geo = shapes.get(name); if (!geo) shapes.set(name, geo = shape());
    const m = new THREE.InstancedMesh(geo, kit.tint, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), o = { x: 0, y: 0, z: 0, ry: 0, s: 1 }, clock = ctx.U.uTime; let last = -1;
    const step = () => { const t = clock.value; if (t === last) return; last = t; const c = share ? Math.max(1, Math.round(n * share(ctx.ENV?.hour ?? 10))) : n; m.count = c; for (let i = 0; i < c; i++) { o.s = 1; pose(i, t, o); m.setMatrixAt(i, M.compose(P.set(o.x, o.y, o.z), Q.setFromAxisAngle(UP, o.ry), S.setScalar(o.s))); } m.instanceMatrix.needsUpdate = true; };
    if (colour) for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color(colour(i)));
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); step(); m.computeBoundingSphere(); m.boundingSphere.radius += radius * 0.1; if (at) m.boundingSphere.set(new THREE.Vector3(at[0], 0, at[1]), radius);
    m.onBeforeRender = step; m.castShadow = shadow; m.receiveShadow = true; m.name = `diy:${name}`; m.userData.noCold = m.userData.dyn = true; scene.add(m); counts[name] = (counts[name] || 0) + n; return m;
  };
  const tanam = (name, rows, o) => sebar(name, TUMBUHAN[name], rows, o);

  /** The relief itself. `shade(height, slope, noise, x, z)` returns a colour. */
  const relief = (shade, { split = 2, rough = 2.2, bare = false, ash = Infinity } = {}) => {
    const hutanDi = (x, h, z) => (ash < Infinity ? Math.max(0, Math.min(1, (ash + 190 * noise(x / 210 + 5, z / 210) + 90 * noise(x / 60, z / 60 + 8) - h) / 260)) : 1); // share of forest, 0 on the bare cone
    if (!land) return null;
    const n = split, W = (land.w - 1) * n + 1, H = (land.h - 1) * n + 1, sx = SW / (W - 1), sz = SD / (H - 1), id = new Int32Array(W * H).fill(-1), Y = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = SX0 + i * sx, z = SZ0 + j * sz, h = y(x, z);
      Y[j * W + i] = h <= 0.05 ? -2.4 : h - 0.3 + rough * Math.min(1, h / 22) * (noise(x / 31, z / 31) + 0.5 * noise(x / 12, z / 12));
    }
    const idx = [], pos = [], col = [], c = new THREE.Color();
    const vert = k => {
      if (id[k] >= 0) return id[k];
      const i = k % W, j = (k - i) / W, x = SX0 + i * sx, z = SZ0 + j * sz, at = (a, b) => Y[Math.min(H - 1, Math.max(0, j + b)) * W + Math.min(W - 1, Math.max(0, i + a))];
      const s = Math.hypot((at(1, 0) - at(-1, 0)) / (2 * sx), (at(0, 1) - at(0, -1)) / (2 * sz));
      c.set(shade(Y[k], s, noise(x / 47 + 9, z / 47), x, z)); const lush = noise(x / 85 + 3, z / 85) + 0.4 * noise(x / 23, z / 23); const hutan = hutanDi(x, Y[k], z); if (!bare && s < 0.9 && lush > 0 && hutan > 0) c.lerp(FOREST, Math.min(0.75, lush * 2.2) * hutan); const g = 1 + 0.12 * noise(x / 9, z / 9) + 0.16 * (noise(x * 7.3, z * 5.1) - 0.1);
      pos.push(x, Y[k], z); col.push(c.r * g, c.g * g, c.b * g); return (id[k] = pos.length / 3 - 1);
    };
    for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) {
      const a = j * W + i, b = a + 1, d = a + W, e = d + 1;
      if (Math.max(Y[a], Y[b], Y[d], Y[e]) < 0) continue;
      if (Math.abs(Y[a] - Y[e]) < Math.abs(Y[b] - Y[d])) idx.push(vert(a), vert(d), vert(e), vert(a), vert(e), vert(b)); else idx.push(vert(a), vert(d), vert(b), vert(b), vert(d), vert(e));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    if (!bare) { const uv = new Float32Array(pos.length / 3 * 2); for (let i = 0, k = 0; i < pos.length; i += 3) { uv[k++] = pos[i] / 104; uv[k++] = pos[i + 2] / 104; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    g.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1)); g.computeVertexNormals(); g.computeBoundingSphere();
    const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.name = 'diy:relief'; m.castShadow = m.receiveShadow = true; m.userData.noCold = true; scene.add(m); };
    // Above the tree line the ground is bare: the brightness of the forest cover fades out over the same band as its trees
    if (ash < Infinity) { const c = g.attributes.color.array, base = kit.tajuk().color; for (let i = 0; i < pos.length; i += 3) { const f = hutanDi(pos[i], pos[i + 1], pos[i + 2]); c[i] *= 1 + (base.r - 1) * f; c[i + 1] *= 1 + (base.g - 1) * f; c[i + 2] *= 1 + (base.b - 1) * f; } }
    add(g, bare || ash < Infinity ? kit.tint : kit.tajuk());
    counts.relief = idx.length / 3;
  };

  /** Houses and lanes on the hills. */
  const permukiman = C => {
    if (!land) return;
    const B = C.batch(-1), WALL = [0xe6d9bd, 0xd9cdb0, 0xcdd2b0, 0xe3c79a, 0xd4b79a], ROOF = [0x8a4a30, 0x7a4029, 0x9a5638, 0x6d5a50];
    for (let i = 0; i < land.b.length; i += 6) {
      const [x, z, t, L, W, h] = land.b.slice(i, i + 6), fr = ctx.LK.frame(x, z, t), k = Math.floor(rnd() * 20), base = Math.min(y(x - L / 3, z), y(x + L / 3, z), y(x, z - W / 3), y(x, z + W / 3)), eave = base + Math.max(2.9, h * 0.55);
      B.box(WALL[k % 5], fr, 0, 0, base - 1.5, L - 0.8, eave - base + 1.5, W - 0.8); B.gable(ROOF[k % 4], WALL[k % 5], fr, -L / 2, L / 2, W / 2, eave, eave + Math.min(3.4, W * 0.32), 0.4);
    }
    B.done();
    const pos = [], idx = [];
    for (const r of land.r) {
      const w = Math.max(1, r.w / 2), pts = [];
      for (let i = 0; i + 3 < r.p.length; i += 2) { const [ax, az, bx, bz] = r.p.slice(i, i + 4), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 7)); for (let k = i ? 1 : 0; k <= n; k++) pts.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
      const first = pos.length / 3;
      pts.forEach((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w, nz = (b[0] - a[0]) / l * w, h = Math.max(y(p[0], p[1]), y(p[0] + nx, p[1] + nz), y(p[0] - nx, p[1] - nz)) + 1.3;
        pos.push(p[0] + nx, h, p[1] + nz, p[0] - nx, h, p[1] - nz);
        if (i) { const k = first + i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
      });
    }
    if (!idx.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length).fill(0.13), 3));
    g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.array[1] < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); g.computeVertexNormals(); }
    const m = new THREE.Mesh(g, kit.tint); m.name = 'diy:lanes'; m.receiveShadow = true; m.userData.noCold = true; scene.add(m);
  };

  /** Trees over the hills. `pick(height, slope, random)` returns a plant name or null. `rapat`: plantations [x, z, radius, spacing, plant]. */
  const hutan = (pick, want, rapat = []) => {
    if (!land) return;
    const rows = {}, blocked = new Set();
    const mark = (x, z, r) => { for (let i = -r; i <= r; i += 5) for (let j = -r; j <= r; j += 5) blocked.add(`${Math.round((x + i) / 8)},${Math.round((z + j) / 8)}`); };
    for (let i = 0; i < land.b.length; i += 6) mark(land.b[i], land.b[i + 1], land.b[i + 3] / 2 + 3);
    for (const r of land.r) for (let i = 0; i + 3 < r.p.length; i += 2) { const n = Math.ceil(Math.hypot(r.p[i + 2] - r.p[i], r.p[i + 3] - r.p[i + 1]) / 7) || 1; for (let k = 0; k <= n; k++) mark(r.p[i] + (r.p[i + 2] - r.p[i]) * k / n, r.p[i + 1] + (r.p[i + 3] - r.p[i + 1]) * k / n, r.w > 4 ? 8 : 5); }
    for (const [x, z, r] of ctx.DIY.clear || []) mark(x, z, r);
    const total = Math.round(want);
    for (let n = 0, tries = 0; n < total && tries < total * 40; tries++) {
      const x = SX0 + rnd() * SW, z = SZ0 + rnd() * SD, h = y(x, z), grove = noise(x / 85 + 3, z / 85) + 0.4 * noise(x / 23, z / 23); if (h < 5 || (grove < 0.12 && rnd() < 0.86) || blocked.has(`${Math.round(x / 8)},${Math.round(z / 8)}`)) continue;
      const s = Math.hypot(y(x + 9, z) - y(x - 9, z), y(x, z + 9) - y(x, z - 9)) / 18, kind = pick(h, s, rnd(), x, z); if (!kind) continue;
      const g = 0.8 + rnd() * 0.4; (rows[kind] ||= []).push([x, h - 0.6, z, rnd() * 6.28, 1.05 + rnd() * 0.85, new THREE.Color(g, g * (0.95 + rnd() * 0.12), g * 0.92).getHex()]); n++;
    }
    for (const [cx, cz, r, st, kind] of rapat) for (let a = -r; a <= r; a += st) for (let b = -r; b <= r; b += st) {
      const x = cx + a + (rnd() - 0.5) * st * 0.7, z = cz + b + (rnd() - 0.5) * st * 0.7, d = Math.hypot(x - cx, z - cz) / r; if (d > 1 - 0.25 * rnd() || blocked.has(`${Math.round(x / 8)},${Math.round(z / 8)}`)) continue;
      const g = 0.82 + rnd() * 0.36; (rows[kind] ||= []).push([x, y(x, z) - 0.6, z, rnd() * 6.28, 0.95 + rnd() * 0.45, new THREE.Color(g, g, g * 0.94).getHex()]);
    }
    for (const k in rows) tanam(k, rows[k], { shadow: true });
  };

  /** Coast line in metres, west to east, resampled to `step`. Each point: [x, z, seaward normal x, z]. */
  const pantai = step => {
    if (!sea) return [];
    const p = []; for (let i = 0; i < sea.c.length; i += 2) p.push([sea.c[i] * Qd, sea.c[i + 1] * Qd]);
    const out = []; let left = 0;
    for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], l = Math.hypot(bx - ax, bz - az); while (left < l) { const t = left / l; out.push([ax + (bx - ax) * t, az + (bz - az) * t]); left += step; } left -= l; }
    return out.filter(q => q[0] > SX0 - 40 && q[0] < SX0 + SW + 40).map((q, i, a) => { const u = a[Math.max(0, i - 3)], v = a[Math.min(a.length - 1, i + 3)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [q[0], q[1], -(v[1] - u[1]) / l, (v[0] - u[0]) / l]; });
  };

  /** Sand of one beach or dune field. `shade(distance to the sea, noise)`; `tall(x, z, distance to the edge)` raises dunes. */
  const pasir = (ring, shade, tall) => {
    const coast = pantai(20), X = ring.map(q => q[0]), Z = ring.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), st = Math.min(tall ? 7 : 11, Math.max(4, Math.sqrt((x1 - x0) * (z1 - z0)) / 90));
    const pos = [], col = [], idx = [], id = new Map(), c = new THREE.Color(), w = Math.ceil((x1 - x0) / st) + 1, near = coast.filter(q => q[0] > x0 - 150 && q[0] < x1 + 150 && q[1] > z0 - 150 && q[1] < z1 + 150);
    const toSea = (x, z) => { let m = 1e9; for (const q of near) m = Math.min(m, (q[0] - x) ** 2 + (q[1] - z) ** 2); return Math.sqrt(m); };
    const toEdge = (x, z) => { let m = 1e9; for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); m = Math.min(m, Math.hypot(a[0] + ux * t - x, a[1] + uz * t - z)); } return m; };
    const push = (x, z, lift) => { const g = 1 + 0.07 * noise(x / 4, z / 4) + 0.05 * noise(x * 3.1, z * 2.7); pos.push(x, 0.1 + lift, z); c.set(shade(toSea(x, z), noise(x / 26, z / 26))); col.push(c.r * g, c.g * g, c.b * g); return pos.length / 3 - 1; };
    const vert = (i, j) => { const k = j * w + i; if (id.has(k)) return id.get(k); const x = x0 + i * st, z = z0 + j * st, v = ctx.inRing(x, z, ring) ? push(x, z, 0.06 + (tall ? tall(x, z, toEdge(x, z)) : 0)) : -1; id.set(k, v); return v; };
    for (const f of THREE.ShapeUtils.triangulateShape(ring.map(q => new THREE.Vector2(q[0], q[1])), [])) { const v = f.map(i => push(ring[i][0], ring[i][1], 0)), [a, b, d] = f.map(i => ring[i]); if ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0) v.reverse(); idx.push(...v); }
    for (let j = 0; z0 + j * st < z1; j++) for (let i = 0; i < w - 1; i++) { const a = vert(i, j), b = vert(i + 1, j), d = vert(i, j + 1), e = vert(i + 1, j + 1); if (a < 0 || b < 0 || d < 0 || e < 0) continue; idx.push(a, d, b, b, d, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, kit.tint); m.name = 'diy:sand'; m.receiveShadow = true; m.castShadow = !!tall; m.userData.noCold = true; scene.add(m); counts.sand = (counts.sand || 0) + idx.length / 3; return m;
  };

  /** Way along the hill lanes from the lane nearest `a`: the longest shortest path within `max` metres. */
  const rute = (a, max) => {
    const K = p => `${Math.round(p[0] / 4)},${Math.round(p[1] / 4)}`, G = new Map(), link = (p, q) => { const k = K(p); if (!G.has(k)) G.set(k, { p, to: [], d: 1e9, from: null }); G.get(k).to.push([K(q), Math.hypot(p[0] - q[0], p[1] - q[1])]); };
    for (const r of land?.r || []) if (r.w >= 3) for (let i = 0; i + 3 < r.p.length; i += 2) { const p = [r.p[i], r.p[i + 1]], q = [r.p[i + 2], r.p[i + 3]]; link(p, q); link(q, p); }
    let s = null, m = 1e9; for (const v of G.values()) { const d = Math.hypot(v.p[0] - a[0], v.p[1] - a[1]); if (d < m) { m = d; s = v; } } if (!s) return [];
    s.d = 0; const open = new Set([s]); let far = s;
    while (open.size) { let u = null; for (const v of open) if (!u || v.d < u.d) u = v; open.delete(u); u.done = true; if (u.d > far.d) far = u; for (const [k, l] of u.to) { const v = G.get(k); if (!v.done && u.d + l < v.d && u.d + l < max) { v.d = u.d + l; v.from = u; open.add(v); } } }
    const out = []; for (let v = far; v; v = v.from) out.push(v.p); return out;
  };

  /** Closed route through points [x, z], resampled every `st` metres. `at(s, out)` puts out on it, s metres along, facing ahead. */
  const jalur = (p, st = 3) => {
    const X = [], Z = []; let left = 0;
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (left < l) { X.push(a[0] + (b[0] - a[0]) * left / l); Z.push(a[1] + (b[1] - a[1]) * left / l); left += st; } left -= l; }
    const n = X.length; return { len: n * st, at(s, o) { const u = (s / st % n + n) % n, i = Math.floor(u), j = (i + 1) % n, f = u - i, k = (j + 1) % n; o.x = X[i] + (X[j] - X[i]) * f; o.z = Z[i] + (Z[j] - Z[i]) * f; o.ry = Math.atan2(-(Z[k] - Z[i]), X[k] - X[i]); return o; } };
  };

  /** Breaking waves: a grid over the shallows that carries the distance to the shore. The water itself is the engine's. */
  const ombak = (reach = 150) => {
    const c = pantai(7); if (!c.length) return;
    const st = 11, R = Math.ceil((reach + st) / st), near = new Map();
    for (const q of c) {
      const ci = Math.round(q[0] / st), cj = Math.round(q[1] / st);
      for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) {
        const dx = i * st - q[0], dz = j * st - q[1], d2 = dx * dx + dz * dz, k = (i + 4096) * 8192 + j + 4096, o = near.get(k); if (o && o[0] <= d2) continue;
        const across = dx * q[2] + dz * q[3], along = Math.abs(dz * q[2] - dx * q[3]); near.set(k, [d2, along < 5 ? across : Math.sign(across) * Math.sqrt(d2)]);
      }
    }
    const pos = [], dist = [], idx = [], id = new Map(), vert = (i, j) => { const k = (i + 4096) * 8192 + j + 4096; let v = id.get(k); if (v === undefined) { const d = near.get(k)?.[1]; v = d === undefined ? -1 : pos.push(i * st, 0.3, j * st) / 3 - 1; if (v >= 0) dist.push(d); id.set(k, v); } return v; };
    for (const [k, e] of near) { if (e[1] < -st * 2) continue; const i = Math.floor(k / 8192) - 4096, j = k % 8192 - 4096, a = vert(i, j), b = vert(i + 1, j), d = vert(i, j + 1), f = vert(i + 1, j + 1); if (a < 0 || b < 0 || d < 0 || f < 0 || Math.max(dist[a], dist[b], dist[d], dist[f]) < -8) continue; idx.push(a, d, b, b, d, f); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aShore', new THREE.Float32BufferAttribute(dist, 1)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4,
      uniforms: { uTime: ctx.U.uTime, uNight: ctx.U.uNight, uReach: { value: reach } },
      vertexShader: 'attribute float aShore; varying vec3 vP; void main(){ vP = vec3(position.xz, aShore); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 vP; uniform float uTime, uNight, uReach;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        float busa(vec2 p){ mat2 r = mat2(.8, -.6, .6, .8); return .5 * n(p) + .3 * n(r * p * 2.3 + 5.) + .2 * n(p.yx * 5.1 + 9.); }
        void main(){
          vec2 p = vP.xy; float d = vP.z, wob = n(p * .016 + uTime * .02) * 20. + n(p * .07 + 3.) * 5., a = 0.;
          for (int i = 0; i < 4; i++) { // four crests rolling in, each leaving a torn sheet of foam behind
            float k = fract(uTime * .035 + float(i) * .25), c = mix(uReach, -4., k) + wob * (.3 + k) - 8., w = d - c, grow = smoothstep(0., .45, k) * (1. - smoothstep(.93, 1., k));
            float torn = smoothstep(.46, .68, busa(p * .16 + float(i) * 7.));
            float pecah = smoothstep(.3, .55, n(p * .035 + float(i) * 11.)); // a crest breaks in stretches
            a = max(a, grow * (smoothstep(-2.2, 0., w) * (1. - smoothstep(0., 1.2 + (2. + 3.5 * k) * pecah, w)) * (.35 + .65 * pecah) + .6 * torn * smoothstep(0., 2., w) * (1. - smoothstep(4., 26., w))));
          }
          a = max(a, .8 * smoothstep(.42, .62, busa(p * .3 + uTime * .06)) * (1. - smoothstep(0., 9., abs(d - 1. - 3. * sin(uTime * .35 + p.x * .02)))));
          a *= smoothstep(-8., -3., d) * (1. - smoothstep(uReach * .8, uReach, d));
          gl_FragColor = vec4(mix(vec3(.93, .97, .98), vec3(.10, .13, .17), uNight), a * .9);
        }`,
    }));
    m.name = 'diy:surf'; m.renderOrder = 6; m.userData.noCold = true; scene.add(m); counts.surf = idx.length / 3;
  };

  /** One outcrop of undercut limestone with scrub on top, `h` metres high over outline `p`. `cap` widens the flat top. */
  const karang = (C, p, h, cap = 0) => {
    const r = [], bush = [], B = C.batch(-1);
    p.forEach((q, i) => { const e = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(e[0] - q[0], e[1] - q[1]) / 6)); for (let k = 0; k < n; k++) r.push([q[0] + (e[0] - q[0]) * k / n, q[1] + (e[1] - q[1]) * k / n]); });
    const cx = r.reduce((t, q) => t + q[0], 0) / r.length, cz = r.reduce((t, q) => t + q[1], 0) / r.length, size = Math.sqrt(Math.abs(ctx.areaR?.(r) ?? 400));
    const ring = (k, yy, rough) => r.map((q, i) => { const w = k * (1 + rough * noise(q[0] / 7 + k * 5, q[1] / 7)); return [cx + (q[0] - cx) * w, yy + (yy > 1 ? noise(q[0] / 11, q[1] / 11 + yy) * h * 0.1 * (1 - cap) : 0), cz + (q[1] - cz) * w]; });
    const L = [ring(1, -0.9, 0.04), ring(0.9, h * 0.16, 0.1), ring(0.99, h * 0.42, 0.12), ring(1.03, h * 0.66, 0.1), ring(0.96, h * (0.82 + 0.4 * cap), 0.08), ring(0.7, h * (0.95 + 0.12 * cap), 0.1), ring(0.36, h * (1.02 - 0.05 * cap), 0.1)], T = [0x5f5344, 0x8d7c62, 0xa08f70, 0x8b7f5e, 0x56733a, 0x4d6c34];
    for (let k = 1; k < L.length; k++) for (let i = 0; i < r.length; i++) { const j = (i + 1) % r.length, a = L[k - 1][i], dark = noise(a[0] / 5, a[2] / 5 + k) > 0.1; B.quad(k < 5 ? (dark ? T[k - 1] : [0x6c5f4c, 0x9c8b6d, 0xb09f7f, 0x6f7f48][k - 1]) : dark ? T[k - 1] : 0x628040, a, L[k - 1][j], L[k][j], L[k][i], [a[0] - cx, k > 4 ? 9 : 0.1, a[2] - cz]); }
    for (let i = 0; i < r.length; i++) B.tri(0x58753a, L[6][i], L[6][(i + 1) % r.length], [cx, h * (1.04 - 0.07 * cap), cz], [0, 1, 0]);
    B.done();
    for (let i = 0; i < Math.min(420, size * size / 14) * (1 - cap); i++) { const a = r[Math.floor(rnd() * r.length)], t = cap ? 0.72 + rnd() * 0.2 : Math.sqrt(rnd()) * 0.86; bush.push([cx + (a[0] - cx) * t, h * (1.02 - 0.2 * t * t * (1 - cap)) - 0.3, cz + (a[1] - cz) * t, rnd() * 6, 0.9 + rnd() * 1.1]); }
    tanam('semak', bush);
  };
  /** The islets in the coastline data. */
  const pulau = (C, high = () => 14) => {
    for (const flat of sea?.i || []) { const p = []; for (let i = 0; i < flat.length - 2; i += 2) p.push([flat[i] * Qd, flat[i + 1] * Qd]); const X = p.map(q => q[0]), Z = p.map(q => q[1]); karang(C, p, high(Math.sqrt(Math.abs(ctx.areaR?.(p) ?? 400)), (Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Z) + Math.max(...Z)) / 2)); }
  };

  if (land) ctx.relief = { y, top: land.d.reduce((a, b) => Math.max(a, b), 0) / 10 };
  return { y, noise, rnd, ratakan, kosongkan, sebar, gerak, pasir, rute, jalur, tanam, relief, permukiman, hutan, pantai, ombak, karang, pulau, counts };
}
