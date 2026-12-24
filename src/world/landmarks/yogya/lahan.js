import * as THREE from 'three';
import { LITE } from '../../../city.js';
import { TUMBUHAN } from './tetumbuhan.js';

/**
 * Landscape of the separate maps. The engine's ground is level, so hills are one relief mesh above it, made from the
 * `land` record (scripts/yogya/peta.py): heights over the valley floor, lowered to zero around roads and houses.
 * Houses and lanes that stand on the hills are drawn here, on the relief.
 */
export function lahanKit(ctx, kit) {
  const { scene, mulberry } = ctx, { land, sea } = ctx.DIY || {}, { SX0, SZ0, SW, SD, Qd } = ctx;
  const rnd = mulberry(90210), shapes = new Map(), counts = {};
  const noise = (x, z) => { // smooth value noise, -1..1
    const i = Math.floor(x), j = Math.floor(z), h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(z - j);
    return ((h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v) * 2 - 1;
  };

  /** Height of the hills at a point; 0 on the level ground. */
  const y = (x, z) => {
    if (!land) return 0;
    const u = Math.min(land.w - 1.001, Math.max(0, (x - SX0) / SW * (land.w - 1))), v = Math.min(land.h - 1.001, Math.max(0, (z - SZ0) / SD * (land.h - 1)));
    const i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, d = land.d, k = j * land.w + i;
    return ((d[k] * (1 - p) + d[k + 1] * p) * (1 - q) + (d[k + land.w] * (1 - p) + d[k + land.w + 1] * p) * q) / 10;
  };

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
  const tanam = (name, rows, o) => sebar(name, TUMBUHAN[name], rows, o);

  /** The relief itself. `shade(height, slope, noise, x, z)` returns a colour. */
  const relief = (shade, { split = 2, rough = 2.2 } = {}) => {
    if (!land) return null;
    const n = split, W = (land.w - 1) * n + 1, H = (land.h - 1) * n + 1, sx = SW / (W - 1), sz = SD / (H - 1), id = new Int32Array(W * H).fill(-1), Y = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = SX0 + i * sx, z = SZ0 + j * sz, h = y(x, z);
      Y[j * W + i] = h <= 0.05 ? -0.8 : h - 0.3 + rough * Math.min(1, h / 22) * (noise(x / 31, z / 31) + 0.5 * noise(x / 12, z / 12));
    }
    const idx = [], pos = [], col = [], c = new THREE.Color();
    const vert = k => {
      if (id[k] >= 0) return id[k];
      const i = k % W, j = (k - i) / W, x = SX0 + i * sx, z = SZ0 + j * sz, at = (a, b) => Y[Math.min(H - 1, Math.max(0, j + b)) * W + Math.min(W - 1, Math.max(0, i + a))];
      const s = Math.hypot((at(1, 0) - at(-1, 0)) / (2 * sx), (at(0, 1) - at(0, -1)) / (2 * sz));
      c.set(shade(Y[k], s, noise(x / 47 + 9, z / 47), x, z)); const g = 1 + 0.13 * noise(x / 9, z / 9);
      pos.push(x, Y[k], z); col.push(c.r * g, c.g * g, c.b * g); return (id[k] = pos.length / 3 - 1);
    };
    for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) {
      const a = j * W + i, b = a + 1, d = a + W, e = d + 1;
      if (Math.max(Y[a], Y[b], Y[d], Y[e]) < 0) continue;
      if (Math.abs(Y[a] - Y[e]) < Math.abs(Y[b] - Y[d])) idx.push(vert(a), vert(d), vert(e), vert(a), vert(e), vert(b)); else idx.push(vert(a), vert(d), vert(b), vert(b), vert(d), vert(e));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1)); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, kit.tint); m.name = 'diy:relief'; m.castShadow = m.receiveShadow = true; m.userData.noCold = true; scene.add(m);
    counts.relief = idx.length / 3; return m;
  };

  /** Houses and lanes on the hills. */
  const permukiman = C => {
    if (!land) return;
    const B = C.batch(-1), WALL = [0xe9e2d2, 0xd8d4c6, 0xcfd9c9, 0xe3cfa8, 0xc9d3d9], ROOF = [0x8a4a30, 0x7a4029, 0x9a5638, 0x6d5a50];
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

  /** Trees over the hills. `pick(height, slope, random)` returns a plant name or null. */
  const hutan = (pick, want) => {
    if (!land) return;
    const rows = {}, blocked = new Set();
    const mark = (x, z, r) => { for (let i = -r; i <= r; i += 5) for (let j = -r; j <= r; j += 5) blocked.add(`${Math.round((x + i) / 8)},${Math.round((z + j) / 8)}`); };
    for (let i = 0; i < land.b.length; i += 6) mark(land.b[i], land.b[i + 1], land.b[i + 3] / 2 + 3);
    for (const r of land.r) for (let i = 0; i + 3 < r.p.length; i += 2) { const n = Math.ceil(Math.hypot(r.p[i + 2] - r.p[i], r.p[i + 3] - r.p[i + 1]) / 7) || 1; for (let k = 0; k <= n; k++) mark(r.p[i] + (r.p[i + 2] - r.p[i]) * k / n, r.p[i + 1] + (r.p[i + 3] - r.p[i + 1]) * k / n, r.w > 4 ? 8 : 5); }
    for (const [x, z, r] of ctx.DIY.clear || []) mark(x, z, r);
    const total = Math.round(want * (LITE ? 0.45 : 1));
    for (let n = 0, tries = 0; n < total && tries < total * 12; tries++) {
      const x = SX0 + rnd() * SW, z = SZ0 + rnd() * SD, h = y(x, z); if (h < 5 || blocked.has(`${Math.round(x / 8)},${Math.round(z / 8)}`)) continue;
      const s = Math.hypot(y(x + 9, z) - y(x - 9, z), y(x, z + 9) - y(x, z - 9)) / 18, kind = pick(h, s, rnd(), x, z); if (!kind) continue;
      const g = 0.8 + rnd() * 0.4; (rows[kind] ||= []).push([x, h - 0.6, z, rnd() * 6.28, 0.7 + rnd() * 0.65, new THREE.Color(g, g * (0.95 + rnd() * 0.12), g * 0.92).getHex()]); n++;
    }
    for (const k in rows) tanam(k, rows[k], { shadow: !LITE });
  };

  /** Coast line in metres, west to east, resampled to `step`. Each point: [x, z, seaward normal x, z]. */
  const pantai = step => {
    if (!sea) return [];
    const p = []; for (let i = 0; i < sea.c.length; i += 2) p.push([sea.c[i] * Qd, sea.c[i + 1] * Qd]);
    const out = []; let left = 0;
    for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], l = Math.hypot(bx - ax, bz - az); while (left < l) { const t = left / l; out.push([ax + (bx - ax) * t, az + (bz - az) * t]); left += step; } left -= l; }
    return out.filter(q => q[0] > SX0 - 40 && q[0] < SX0 + SW + 40).map((q, i, a) => { const u = a[Math.max(0, i - 3)], v = a[Math.min(a.length - 1, i + 3)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [q[0], q[1], -(v[1] - u[1]) / l, (v[0] - u[0]) / l]; });
  };

  /** Breaking waves: one ribbon along the coast. The water itself is the engine's. */
  const ombak = (reach = 150) => {
    const c = pantai(14); if (!c.length) return;
    const V = [-9, 0, 14, 40, 80, reach], pos = [], uv = [], idx = [];
    c.forEach(([x, z, nx, nz], i) => { for (const v of V) { pos.push(x + nx * v, v < 0 ? 0.24 : 0.36, z + nz * v); uv.push(i * 14, v); } if (i) for (let k = 0; k < V.length - 1; k++) { const a = i * V.length + k, b = a - V.length; idx.push(b, a, b + 1, b + 1, a, a + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4,
      uniforms: { uTime: ctx.U.uTime, uNight: ctx.U.uNight, uReach: { value: reach } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime, uNight, uReach;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){
          float s = vUv.x, d = vUv.y, wob = n(vec2(s * .018, uTime * .05)) * 16. + n(vec2(s * .09, 3.)) * 4., a = 0.;
          for (int i = 0; i < 4; i++) { // four crests rolling in, each leaving a torn sheet of foam behind
            float k = fract(uTime * .035 + float(i) * .25), c = mix(uReach, -4., k) + wob * (.3 + k), w = d - c, grow = smoothstep(0., .45, k) * (1. - smoothstep(.93, 1., k));
            float torn = smoothstep(.35, .75, n(vec2(s * .22, d * .3 + float(i) * 7.)) + .3 * n(vec2(s * .8, d * .9)));
            a = max(a, grow * (smoothstep(-2.2, 0., w) * (1. - smoothstep(0., 3.5 + 5. * k, w)) + .62 * torn * smoothstep(0., 2., w) * (1. - smoothstep(4., 34., w))));
          }
          a = max(a, .75 * smoothstep(.42, .8, n(vec2(s * .3, d * .5 - uTime * .25))) * (1. - smoothstep(0., 12., abs(d - 1. - 3. * sin(uTime * .35 + s * .02)))));
          a *= smoothstep(-9., -3., d) * (1. - smoothstep(uReach * .8, uReach, d));
          gl_FragColor = vec4(mix(vec3(.93, .97, .98), vec3(.10, .13, .17), uNight), a * .9);
        }`,
    }));
    m.name = 'diy:surf'; m.renderOrder = 6; m.userData.noCold = true; scene.add(m);
  };

  /** Rock islets from the coastline data: undercut limestone with scrub on top. */
  const pulau = (C, high = () => 14) => {
    const bush = [];
    for (const flat of sea?.i || []) {
      const r = []; for (let i = 0; i < flat.length - 2; i += 2) r.push([flat[i] * Qd, flat[i + 1] * Qd]);
      const cx = r.reduce((t, q) => t + q[0], 0) / r.length, cz = r.reduce((t, q) => t + q[1], 0) / r.length, size = Math.sqrt(Math.abs(ctx.areaR?.(r) ?? 400)), h = high(size, cx, cz), B = C.batch(-1);
      const ring = (k, yy) => r.map((q, i) => { const w = k * (1 + 0.1 * noise(i * 1.7, k * 9)); return [cx + (q[0] - cx) * w, yy + (yy > 1 ? noise(q[0] / 9, q[1] / 9 + yy) * h * 0.07 : 0), cz + (q[1] - cz) * w]; });
      const L = [ring(1, -0.6), ring(0.9, h * 0.18), ring(1.0, h * 0.5), ring(1.03, h * 0.74), ring(0.8, h * 0.93)], T = [0x6d5f4c, 0x8d7c62, 0x9b8a6c, 0x5f7a3c];
      for (let k = 1; k < L.length; k++) for (let i = 0; i < r.length; i++) { const j = (i + 1) % r.length, a = L[k - 1][i]; B.quad(T[k - 1], a, L[k - 1][j], L[k][j], L[k][i], [a[0] - cx, k > 2 ? 9 : 0.1, a[2] - cz]); }
      for (let i = 0; i < r.length; i++) B.tri(0x58753a, L[4][i], L[4][(i + 1) % r.length], [cx, h, cz], [0, 1, 0]);
      B.done();
      for (let i = 0; i < size * size / 45; i++) { const a = r[Math.floor(rnd() * r.length)], t = Math.sqrt(rnd()) * 0.72; bush.push([cx + (a[0] - cx) * t, h * (0.97 - 0.05 * t), cz + (a[1] - cz) * t, rnd() * 6, 0.7 + rnd() * 0.9]); }
    }
    tanam('semak', bush);
  };

  return { y, noise, rnd, sebar, tanam, relief, permukiman, hutan, pantai, ombak, pulau, counts };
}
