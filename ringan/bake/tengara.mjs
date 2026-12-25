/**
 * Runs the existing landmark builders of src/world/landmarks/yogya in Node and collects what they make as plain
 * triangles and instance lists. The builders stay the single source of the landmarks for both engines.
 * One process per map: city.js reads the map from the address.
 */
import * as THREE from 'three';
import { JENIS } from './jala.mjs';
import { dalam, luas } from './bentuk-kota.mjs';

const src = new URL('../../src/', import.meta.url).href;

/** Cells of `size` metres that answer "which items may touch this point". */
export class Kisi {
  constructor(size = 40) { this.size = size; this.m = new Map(); }
  key(x, z) { return (Math.floor(x / this.size) + 8192) * 16384 + Math.floor(z / this.size) + 8192; }
  add(v, x0, z0, x1, z1) { for (let i = Math.floor(x0 / this.size); i <= Math.floor(x1 / this.size); i++) for (let j = Math.floor(z0 / this.size); j <= Math.floor(z1 / this.size); j++) { const k = (i + 8192) * 16384 + j + 8192; const l = this.m.get(k); if (l) l.push(v); else this.m.set(k, [v]); } }
  at(x, z) { return this.m.get(this.key(x, z)) || KOSONG; }
}
const KOSONG = [];

/** Page globals that the old engine reads while its modules load. */
export function pasangHalaman(map) {
  globalThis.window = { location: { search: map === 'kota' ? '?' : `?map=${map}`, href: 'http://localhost/' }, addEventListener() {} }; globalThis.location = window.location;
  globalThis.document = { createElement: () => ({ getContext: () => null, style: {} }), getElementById: () => null, documentElement: { classList: { add() {} } } };
}

/** Distance test against road centre lines. */
export function dekat(roads) {
  const g = new Kisi(40);
  for (const { p, w } of roads) for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], e = w / 2 + 12; g.add([a[0], a[1], b[0], b[1], w / 2], Math.min(a[0], b[0]) - e, Math.min(a[1], b[1]) - e, Math.max(a[0], b[0]) + e, Math.max(a[1], b[1]) + e); }
  return (x, z, m = 0) => { for (const [ax, az, bx, bz, h] of g.at(x, z)) { const ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); if (Math.hypot(ax + ux * t - x, az + uz * t - z) < h + Math.min(12, Math.max(0, m))) return true; } return false; };
}

/** Returns { solids: [{ p, c, kind }], groups: [{ name, geo, rows }], movers: [{ name, geo, n, poses, … }], ids } for one map. */
export async function kumpulkan(map, data) {
  pasangHalaman(map);
  const { initMath } = await import(src + 'core/math.js'), { initLandmarkToolkit } = await import(src + 'world/landmarks/toolkit.js'), { YOGYA_CURATION } = await import(src + 'world/landmarks/yogya/yogya-plan.js');
  const { YOGYA_MAPS } = await import(src + 'data/yogya-maps.js');
  const meta = data[0], Qd = meta.q, [SX0, SZ0, SX1, SZ1] = meta.slab, solids = [], groups = [], movers = [], scene = { add: (...m) => m.forEach(terima) };
  const pts2 = f => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i] * Qd, f[i + 1] * Qd]); return o; };
  const patch = (m, k) => { m.name ||= k; m.userData.patchKey = k; return m; }, U = { uTime: { value: 0 }, uNight: { value: 0 } };
  const ctx = { REC: { b: [] }, Qd, LATTICE: [], BID: new Map(), PICK: [], loaderSet() {}, tick0: async () => {}, patch, hoverable() {}, rep: s => s, setMeta() {}, scene, GPU: {}, U, state: { EXTRA_TREES: [] }, CUSTOM_STERILE_RECTS: [], ENV: { hour: 10 }, pts2, SX0, SZ0, SX1, SZ1, SW: SX1 - SX0, SD: SZ1 - SZ0, DIY: {} };
  ctx.marble = new THREE.MeshStandardMaterial({ color: 0xf0ede4 }); ctx.goldM = new THREE.MeshStandardMaterial({ color: 0xc79a3a });
  await initMath(ctx); await initLandmarkToolkit(ctx);
  ctx.archSolidPBR = ctx.archGlassPBR = patch; // both only add shader detail to a material
  for (const k of ['box', 'cyl', 'dedupe', 'edges', 'ext', 'gable', 'hip', 'obbOf', 'quad', 'rect', 'tris']) ctx[k] = ctx.LK[k];
  ctx.w1Pool = new THREE.MeshStandardMaterial({ color: 0x2f6b5c });

  // Footprints, roads and water in the shapes the builders ask for
  const byId = new Map(), rumah = new Kisi(40), air = new Kisi(80);
  for (const r of data) {
    if (r.k === 'b') { const rings = ctx.orient(r.r.map(pts2)), ring = rings[0]; if (ring.length < 3) continue; const [cx, cz] = ctx.centroid(ring); if (r.id) byId.set(r.id, { r, ring, rings, cx, cz }); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of ring) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } rumah.add(ring, a - 1, b - 1, c + 1, d + 1); }
    else if (r.k === 'a' && r.t === 'wa') { const ring = pts2(r.r[0]?.length ? r.r[0] : r.r); air.add(ring, Math.min(...ring.map(q => q[0])), Math.min(...ring.map(q => q[1])), Math.max(...ring.map(q => q[0])), Math.max(...ring.map(q => q[1]))); }
    else if (/^(land|sea|situs|rocks|beach)$/.test(r.k)) ctx.DIY[r.k] = r.d && r.k !== 'land' ? r.d : r;
  }
  ctx.ROADS = data.filter(r => r.k === 'r').map(r => ({ r, pl: { p: pts2(r.p) } })); ctx.RAILPL = data.filter(r => r.k === 'l').map(r => ({ r, pl: { p: pts2(r.p) } }));
  const roadNear = dekat(ctx.ROADS.map(q => ({ p: q.pl.p, w: q.r.w || 4 }))), curated = new Set([...(map === 'kota' ? Object.keys(YOGYA_CURATION) : []), ...(YOGYA_MAPS[map].own || [])]);
  Object.assign(ctx, { roadNear, inBld: (x, z) => rumah.at(x, z).some(r => dalam(x, z, r)), isInOpenWater: (x, z) => air.at(x, z).some(r => dalam(x, z, r)) });
  const used = new Set(); ctx.getB = id => byId.get(id); ctx.addDet = (id, fn) => { const b = byId.get(id); if (!b) return; b.fid ??= ctx.addFeat('b', { ...b.r, ...(map === 'kota' ? YOGYA_CURATION[id] : {}) }, [b.cx, b.cz], b.r.h); used.add(id); fn(b); };

  /** Look of a material: its colour and the shader branch. */
  const lookup = new Map(), look = m => {
    if (lookup.has(m)) return lookup.get(m);
    const key = `${m.name || ''} ${m.userData?.patchKey || ''}`, glass = m === ctx.winIstana || m === ctx.winKat || m === ctx.winIsq || /glass|win(istana|kat|isq)/i.test(key), lamp = m === ctx.lampLM || (m.emissiveIntensity > 0.2 && m.emissive?.getHex() > 0x202020);
    const v = { c: (m.color || new THREE.Color(0xcccccc)).clone(), vc: !!m.vertexColors, kind: glass ? JENIS.kaca : lamp ? JENIS.lampu : m === ctx.w1Pool ? JENIS.air : /yg(Lapuk|Jambon|Weathered|Ruin)/.test(key) ? JENIS.lapuk : JENIS.polos }; lookup.set(m, v); return v;
  };
  const tmp = new THREE.Color(), soup = (g, mat, hex, matrix, name) => {
    if (matrix) g = g.clone().applyMatrix4(matrix); const a = g.attributes.position.array, L = look(mat), col = g.attributes.color, idx = g.index?.array, n = idx ? idx.length : a.length / 3, p = new Float32Array(n * 3), c = new Uint8Array(n * 3), k = col ? (col.array instanceof Uint8Array || col.array instanceof Uint8ClampedArray ? 1 / 255 : col.array instanceof Uint16Array ? 1 / 65535 : 1) : 1, base = hex == null ? L.c : new THREE.Color(hex), s = col?.itemSize || 3; let flat = null; if (!col || !(L.vc || hex != null || col)) { tmp.copy(base).convertLinearToSRGB(); flat = [tmp.r, tmp.g, tmp.b].map(q => Math.round(Math.min(1, Math.max(0, q)) * 255)); }
    for (let i = 0; i < n; i++) { const v = idx ? idx[i] : i; p[i * 3] = a[v * 3]; p[i * 3 + 1] = a[v * 3 + 1]; p[i * 3 + 2] = a[v * 3 + 2]; if (!Number.isFinite(p[i * 3] + p[i * 3 + 1] + p[i * 3 + 2])) return void (buruk.push(name || mat.name)); if (flat) c.set(flat, i * 3); else { tmp.setRGB(col.array[v * s] * k * base.r, col.array[v * s + 1] * k * base.g, col.array[v * s + 2] * k * base.b).convertLinearToSRGB(); c[i * 3] = Math.min(255, tmp.r * 255 + 0.5); c[i * 3 + 1] = Math.min(255, tmp.g * 255 + 0.5); c[i * 3 + 2] = Math.min(255, tmp.b * 255 + 0.5); } }
    solids.push(name === 'diy:sand' ? haluskanPasir({ p, c, kind: L.kind, name }) : { p, c, kind: L.kind, name });
  }, buruk = [], transparan = [];
  function terima(m) {
    if (m.isInstancedMesh) { (m.userData.dyn ? movers : groups).push(m); return; }
    if (m.isMesh) { if (m.material?.isShaderMaterial) { transparan.push(m.name); if (m.name === 'diy:surf') ctx.surf = m.geometry; return; } m.updateMatrix(); soup(m.geometry, m.material, null, m.matrix, m.name); }
    for (const c of m.children || []) terima(c);
  }
  ctx.LMK.put = (mat, g, fid) => { if (g) soup(g, mat, null, null, 'lmk'); }; ctx.LMK.putC = (mat, g, fid, hex) => { if (g) soup(g, mat, hex, null, 'lmk'); };

  const mod = await import(src + (map === 'kota' ? 'world/landmarks/yogya/stage1-yogya.js' : 'world/landmarks/yogya/stage1-diy.js')), failed = [], laju = [];
  for (const [name, fn] of mod.getCentralLandmarkTasks(ctx)) { const n0 = solids.length, t0 = performance.now(); try { await fn(); } catch (e) { failed.push([name, String(e.stack || e).split('\n').slice(0, 3).join(' | ')]); } laju.push([name, solids.slice(n0).reduce((t, s) => t + s.p.length / 9, 0), Math.round(performance.now() - t0)]); }

  // Moving shapes: positions for LAMA seconds; the page plays them in a loop
  const uTime = U.uTime, M = new THREE.Matrix4(), moving = movers.map(m => {
    const n = m.count, len = LAMA * LANGKAH, poses = new Float32Array(n * len * 5), pos = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    for (let k = 0; k < len; k++) { uTime.value = 1 + k / LANGKAH; m.onBeforeRender?.(); for (let i = 0; i < n; i++) { m.getMatrixAt(i, M); M.decompose(pos, q, s); const at = (k * n + i) * 5; poses[at] = pos.x; poses[at + 1] = pos.y; poses[at + 2] = pos.z; poses[at + 3] = 2 * Math.atan2(q.y, q.w); poses[at + 4] = s.x; } }
    return { name: m.name, geo: m.geometry, n, len, poses, colours: m.instanceColor ? Array.from(m.instanceColor.array) : null };
  });
  const still = groups.map(m => { const rows = [], pos = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); M.decompose(pos, q, s); const c = m.instanceColor ? [m.instanceColor.array[i * 3], m.instanceColor.array[i * 3 + 1], m.instanceColor.array[i * 3 + 2]] : [1, 1, 1]; rows.push([pos.x, pos.y, pos.z, 2 * Math.atan2(q.y, q.w), s.x, ...c]); } return { name: m.name.replace('diy:', ''), geo: m.geometry, rows }; });
  return { solids, still, moving, used, curated, failed, buruk, transparan, laju, ctx, byId, roadNear, extraTrees: ctx.state.EXTRA_TREES, surf: ctx.surf, relief: ctx.relief, FT: ctx.FT };
}
export const LAMA = 90, LANGKAH = 2;

/**
 * The beach mesh is a fine grid inside, over a few long triangles out to the rim. Those long triangles stretch the
 * dark wet sand of one shore point far inland, so they are cut small here and take the colour of the nearest grid point.
 */
export function haluskanPasir(s) {
  const C = 12, G = new Map(), key = (x, z) => `${Math.floor(x / C)},${Math.floor(z / C)}`, { p, c } = s, P = [], W = []; let ada = false;
  const dasar = i => p[i + 1] < 0.13 && p[i + 4] < 0.13 && p[i + 7] < 0.13; for (let i = 0; i < p.length; i += 9) if (!dasar(i)) for (let k = i; k < i + 9; k += 3) { const q = key(p[k], p[k + 2]); (G.get(q) || G.set(q, []).get(q)).push(k); ada = true; }
  if (!ada) return s; const warna = (x, z, asal) => { let m = 1e9, b = -1; for (let r = 0; r < 4 && b < 0; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (const k of G.get(key(x + i * C, z + j * C)) || []) { const d = (p[k] - x) ** 2 + (p[k + 2] - z) ** 2; if (d < m) { m = d; b = k; } } return b < 0 ? asal : [c[b], c[b + 1], c[b + 2]]; };
  const pecah = (a, b, d, asal, n) => { const L = [[a, b], [b, d], [d, a]].map(([u, v]) => Math.hypot(u[0] - v[0], u[2] - v[2])), m = L.indexOf(Math.max(...L)); if (L[m] <= C || n > 22) { for (const v of [a, b, d]) { P.push(...v); W.push(...warna(v[0], v[2], asal)); } return; } const [u, v, w] = [[a, b, d], [b, d, a], [d, a, b]][m], h = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2]; pecah(u, h, w, asal, n + 1); pecah(h, v, w, asal, n + 1); };
  for (let i = 0; i < p.length; i += 9) if (dasar(i)) pecah([p[i], p[i + 1], p[i + 2]], [p[i + 3], p[i + 4], p[i + 5]], [p[i + 6], p[i + 7], p[i + 8]], [c[i], c[i + 1], c[i + 2]], 0); else for (let k = i; k < i + 9; k++) { P.push(p[k]); W.push(c[k]); }
  return { ...s, p: P, c: W };
}
