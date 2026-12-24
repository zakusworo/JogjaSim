import * as THREE from 'three';
import { mapXZ } from '../../../data/yogya-maps.js';
import { BENDA, ORANG } from './benda.js';
import { Bentuk } from './bentuk.js';

const KAYU = 0x8a6a47, BETON = 0xa9a69c, BATU = [0x3f3d3b, 0x4a4744, 0x353332], GREEN = (h, s, n) => (s > 0.95 ? (n > 0 ? 0x8f8266 : 0x766d53) : n > 0.25 ? 0x64833f : n > -0.3 ? 0x4f7135 : 0x42642f);

/** Shared pieces of the hill maps. */
function alat(ctx, L, C) {
  const { rnd } = L, people = ORANG.map(() => []), { LK } = ctx;
  const stand = (x, z, r = 0, y) => { x += (rnd() - 0.5) * r; z += (rnd() - 0.5) * r; people[Math.floor(rnd() * ORANG.length)].push([x, y ?? L.y(x, z) + 0.1, z, rnd() * 6.28, 0.94 + rnd() * 0.1, [0xffffff, 0xe6e6e6, 0xffe9d6][Math.floor(rnd() * 3)]]); };
  /** Wooden lookout deck on posts with a rail; `u` points at the view. */
  const dek = (B, x, z, a, w = 5, d = 4, up = 1.2) => { const f = LK.frame(x, z, a), y = L.y(x, z) + up; B.box(KAYU, f, 0, 0, y - 0.2, w, 0.2, d); for (const s of [-1, 1]) for (const t of [-1, 1]) B.box(0x6d5236, f, s * w * 0.45, t * d * 0.45, y - 6, 0.22, 7, 0.22); for (const [u, v, l, m] of [[0, -d / 2, w, 0.08], [0, d / 2, w, 0.08], [w / 2, 0, 0.08, d]]) for (const h of [0.5, 1]) B.box(0xa98a5e, f, u, v, y + h, l, 0.07, m); return y; };
  /** Open Javanese pavilion. */
  const joglo = (B, x, z, a, w, d, y, roof = 0x7a4029) => { const f = LK.frame(x, z, a); B.box(BETON, f, 0, 0, y - 1, w, 1.35, d); for (const u of [-1, 0, 1]) for (const v of [-1, 1]) B.box(KAYU, f, u * w * 0.42, v * d * 0.42, y + 0.35, 0.22, 2.6, 0.22); B.frustum(roof, f, 0, 0, w * 0.6, d * 0.6, y + 2.8, w * 0.27, d * 0.24, y + 4.3); B.hip(roof, f, -w * 0.27, w * 0.27, -d * 0.24, d * 0.24, y + 4.3, y + 6.6); };
  /** Free-standing letters. */
  const tulisan = (B, x, z, a, text, size, col = 'red') => { const f = LK.frame(x, z, a), y = L.y(x, z); B.box(BETON, f, 0, 0, y - 1, text.length * size * 0.8, 1.5, 0.8); C.sign({ fid: -1 }, f, text, y + 0.5, size, { col }); };
  return { stand, dek, joglo, tulisan, done: () => people.forEach((r, i) => L.sebar(`orang${i}`, ORANG[i], r, { cell: 500 })) };
}
const forest = (L, want, extra, rapat) => L.hutan((h, s, r, x, z) => { const own = extra?.(h, s, r, x, z); return own !== undefined ? own : (s > 1.05 ? (r < 0.3 ? 'semak' : null) : r < 0.78 ? 'pohon' : r < 0.92 ? 'semak' : 'kelapa'); }, want, rapat);

export function bangunMerapi(ctx, L, C) {
  const A = alat(ctx, L, C), B = C.batch(-1), { LK } = ctx, { rnd } = L;
  // Bunker Kaliadem: a concrete shelter sunk into the ash, green rails, red letters
  const [x, z] = [6487, 1374], y = L.y(x, z), f = LK.frame(x, z, 0.2), K = C.batch(ctx.addFeat('b', { id: 'n4923981289', n: 'Bunker Kaliadem', t: 'attraction', h: 4, hs: 1, r: [] }, [x, z], 6));
  K.box(0x8d8b84, f, 0, 0, y - 2, 13, 4.2, 9); K.box(0x9c9a92, f, 0, 0, y + 2.2, 14, 0.5, 10); K.box(0x23211f, f, -6.52, 0, y, 0.12, 2, 1.8); for (const s of [-1, 1]) { K.box(0x9c9a92, f, -9.5, s * 1.6, y - 1.5, 6, 2.4 + 0, 0.4); for (let i = 0; i < 6; i++) K.box(0x3e8a55, f, -12 + i, s * 1.6, y + 0.9, 0.07, 1, 0.07); K.box(0x3e8a55, f, -9.5, s * 1.6, y + 1.85, 6, 0.07, 0.07); }
  for (let i = 0; i < 14; i++) for (const [u, v] of [[-7 + i * 1.07, -5], [-7 + i * 1.07, 5]]) K.box(0x3e8a55, f, u, v, y + 2.7, 0.07, 1, 0.07); for (const s of [-1, 1]) K.box(0x3e8a55, f, 0, s * 5, y + 3.65, 14, 0.07, 0.07); K.done();
  A.tulisan(B, x - 14, z + 14, 0.1, 'BUNKER KALIADEM', 1.5); for (let i = 0; i < 26; i++) A.stand(x - 6, z + 6, 34); for (let i = 0; i < 5; i++) A.joglo(B, x + 22 + i * 8, z + 22 + (i % 2) * 4, 0.2, 5, 4, L.y(x + 22 + i * 8, z + 22 + (i % 2) * 4), 0x4b6f8f);
  const jeeps = [0xf0c22e, 0x3f8a54, 0xc23a2e, 0x2f7ac0, 0xeeeae0, 0x6b7a45], park = Array.from({ length: 9 }, (_, i) => { const px = x - 30 - i * 3.2, pz = z + 26 + i * 0.7; return [px, L.y(px, pz) + 0.1, pz, 1.4, 1, jeeps[i % 6]]; }); L.sebar('jip', BENDA.jip, park);
  // Lava tour: jeeps go down the ash lanes and return
  const way = L.rute([x, z], 2600); if (way.length > 4) { const r = L.jalur([...way, ...[...way].reverse()]); L.gerak('jipLava', BENDA.jip, 8, (i, t, o) => { r.at(t * 6 + i * r.len / 8, o); const c = Math.cos(o.ry), s = Math.sin(o.ry); o.x += s * 1.3; o.z += c * 1.3; o.y = L.y(o.x, o.z) + 1.45 + Math.abs(Math.sin(t * 9 + i)) * 0.06; }, { colour: i => jeeps[i % 6], at: [x, z + 900], radius: 1900, share: h => (h > 5 && h < 18 ? 1 : 0.01) }); }
  // Petilasan Mbah Marijan, Museum Sisa Hartaku with what the 2010 eruption left, Stonehenge Merapi
  A.joglo(B, 6069, 1384, 0.3, 13, 11, L.y(6069, 1384)); { const [mx, mz] = [6620, 3315], m = LK.frame(mx, mz, 0.3), my = L.y(mx, mz); B.box(0x8c8478, m, 0, 0, my - 1, 14, 4, 0.4); for (const s of [-1, 1]) B.box(0x9a9184, m, s * 7, 3, my - 1, 0.4, 3.4, 6.4); B.box(0x7d7568, m, 3, 6, my - 1, 7, 2.6, 0.4); L.sebar('sapiRangka', () => new Bentuk().rod(0xd9d2c0, [-0.9, 0.9, 0], [0.8, 1, 0], 0.07).rod(0xd9d2c0, [0.8, 1, 0], [1.3, 1.2, 0], 0.09).ball(0xd9d2c0, 1.45, 1.15, 0, 0.2, 0.13, 0.12).rod(0xd9d2c0, [-0.8, 0.9, 0.2], [-0.8, 0, 0.2], 0.05).rod(0xd9d2c0, [-0.8, 0.9, -0.2], [-0.8, 0, -0.2], 0.05).rod(0xd9d2c0, [0.7, 0.9, 0.2], [0.7, 0, 0.2], 0.05).rod(0xd9d2c0, [0.7, 0.9, -0.2], [0.7, 0, -0.2], 0.05).build(), [[mx - 2, my + 0.1, mz + 3, 0.5, 1]]); }
  { const [sx, sz] = [6431, 3517], S = C.batch(ctx.addFeat('b', { id: 'n6512333485', n: 'Stonehenge Merapi', t: 'attraction', h: 5, hs: 1, r: [] }, [sx, sz], 8)), sy = L.y(sx, sz); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, g = LK.frame(sx + Math.cos(a) * 12, sz + Math.sin(a) * 12, a); S.box(BATU[i % 3], g, 0, 0, sy - 1, 1, 4.9 + (i % 3) * 0.12, 1.9); if (i % 5 !== 4) { const b = a + Math.PI / 16, k = LK.frame(sx + Math.cos(b) * 12, sz + Math.sin(b) * 12, b); S.box(BATU[(i + 1) % 3], k, 0, 0, sy + 4, 1.1, 0.8, 4.6); } } for (let i = 0; i < 3; i++) { const a = 0.6 + i * 2.1, g = LK.frame(sx + Math.cos(a) * 5.5, sz + Math.sin(a) * 5.5, a); for (const s of [-1, 1]) S.box(BATU[i], g, 0, s * 1.5, sy - 1, 1.1, 6.4, 1.4); S.box(BATU[2], g, 0, 0, sy + 5.4, 1.2, 0.9, 4.6); } S.done(); for (let i = 0; i < 14; i++) A.stand(sx, sz, 30); }
  // Ullen Sentalu: grey volcanic-stone halls under the trees, and its tall letters
  { const [ux, uz] = [3784, 3002], U = C.batch(ctx.addFeat('b', { id: 'w361661917', n: 'Museum Ullen Sentalu', t: 'museum', h: 9, hs: 2, r: [] }, [ux, uz], 11)), uy = L.y(ux, uz); for (const [a, b, w, d, h, t] of [[-20, -12, 22, 11, 6, 0.3], [8, 6, 16, 13, 8, 0.3], [24, -20, 12, 20, 5, 0.3], [-14, 22, 18, 9, 5, 0.6]]) { const g = LK.frame(ux + a, uz + b, t); U.box(0x6f6b64, g, 0, 0, uy - 1, w, h + 1, d); U.gable(0x6e6056, 0x8b867c, g, -w / 2, w / 2, d / 2, uy + h, uy + h + d * 0.62, 0.5); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) U.box(0x22272a, g, (i - 1.5) * w * 0.22, s * (d / 2 + 0.05), uy + 1, 1.1, h * 0.55, 0.12); } U.drum(0x6f6b64, ux + 17, uz + 12, uy - 1, 11, 2.6, 2.6, 10); U.lathe(0x4a3f38, ux + 17, uz + 12, uy + 10, [[0, 3.1], [5.5, 0.05]], 10); U.done(); }
  { const rows = { pohon: [], pinus: [], semak: [] }; for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, d = 16 + Math.sqrt(rnd()) * 92, gx = 3790 + Math.cos(a) * d, gz = 2992 + Math.sin(a) * d * 0.8; if (Math.hypot(gx - 3790, gz - 3064) < 15 || ctx.inBld?.(gx, gz) || ctx.roadNear?.(gx, gz, 4) || [[-20, -12], [8, 6], [24, -20], [-14, 22]].some(([p, q]) => Math.hypot(gx - 3784 - p, gz - 3002 - q) < 13)) continue; const k = rnd(); rows[k < 0.5 ? 'pohon' : k < 0.68 ? 'pinus' : 'semak'].push([gx, L.y(gx, gz) - 0.2, gz, rnd() * 6, 0.85 + rnd() * 0.7]); } for (const k in rows) L.tanam(k, rows[k]); }
  { const [tx, tz] = [3790, 3064]; C.sign({ fid: -1 }, LK.frame(tx, tz, 0), 'ULLEN SENTALU', L.y(tx, tz) + 0.4, 1.6, { col: 'white' }); }
  // Elang Jawa figure at Tlogo Putri, bamboo decks of Klangon, Plunyon bridge arches
  { const [ex, ez] = [4604, 2604], ey = L.y(ex, ez); L.sebar('elang', () => new Bentuk().cyl(0x77716a, 0, 0, 0, 3, 1.6, 1.1, 7).ball(0x6a4326, 0, 4.6, 0, 0.9, 1.5, 0.9, 1).ball(0x5a3820, 0.5, 6.3, 0, 0.55, 0.5, 0.45).rod(0xd9a530, [0.9, 6.3, 0], [1.4, 6, 0], 0.2, 0.03).rod(0x4a2f1b, [0.2, 6.6, 0], [-0.5, 7.4, 0], 0.12, 0.02).quad(0x7a5030, [0, 5.6, 0.5], [-0.8, 7.4, 4.4], [-1.6, 5.2, 4.6], [-0.6, 3.6, 0.6]).quad(0x7a5030, [-0.6, 3.6, 0.6], [-1.6, 5.2, 4.6], [-0.8, 7.4, 4.4], [0, 5.6, 0.5]).quad(0x7a5030, [0, 5.6, -0.5], [-0.8, 7.4, -4.4], [-1.6, 5.2, -4.6], [-0.6, 3.6, -0.6]).quad(0x7a5030, [-0.6, 3.6, -0.6], [-1.6, 5.2, -4.6], [-0.8, 7.4, -4.4], [0, 5.6, -0.5]).build(), [[ex, ey, ez, 1.2, 1]]); }
  for (const [dx, dz, a] of [[7215, 724, -1.2], [7306, 748, -1.4], [7255, 690, -1.5]]) { A.dek(B, dx, dz, a, 7, 5, 2); for (let i = 0; i < 4; i++) A.stand(dx, dz, 4, L.y(dx, dz) + 2.05); }
  { const a = [5154, 3372], b = [5150, 3420], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = LK.frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])), top = Math.max(L.y(...a), L.y(...b)) + 1.5; B.box(0x9d978a, g, 0, 0, top - 0.6, l, 0.8, 2); for (let i = 0; i <= 5; i++) B.box(0x8c867a, g, (i / 5 - 0.5) * l, 0, top - 14, 1.4, 14, 1.8); for (const s of [-1, 1]) B.box(0x9d978a, g, 0, s * 1, top, l, 1, 0.16); }
  B.done(); A.done();

  // The cone: forest below, scrub, then bare ash and lava with gullies radiating from the summit
  const [px, pz] = [6299, -3231];
  L.relief((h, s, n, gx, gz) => {
    const a = Math.atan2(gz - pz, gx - px), g = Math.sin(a * 23 + n * 3) + 0.6 * Math.sin(a * 57 + 1), e = h + n * 90 + g * 45;
    return e > 1450 ? (g > 0.4 ? 0x8b8782 : n > 0 ? 0x6f6b68 : 0x5c5957) : e > 1020 ? (g > 0.5 ? 0x77716a : 0x6a6a55) : e > 780 ? (n > 0 ? 0x6b7646 : 0x596a3c) : GREEN(h, s * 0.8, n);
  }, { rough: 4, ash: 1080 });
  L.permukiman(C); forest(L, 14000, (h, s, r) => (h > 1000 ? null : h > 720 ? (r < 0.5 ? 'semak' : null) : s > 1.05 ? (r < 0.3 ? 'semak' : null) : r < 0.62 ? 'pohon' : r < 0.86 ? 'pinus' : 'semak'));
  const lava = []; for (let i = 0; i < 260; i++) { const a = 1.2 + rnd() * 1.1, d = 300 + rnd() * 3800, gx = px + Math.cos(a) * d + (rnd() - 0.5) * 200, gz = pz + Math.sin(a) * d; const h = L.y(gx, gz); if (h > 60) lava.push([gx, h - 0.4, gz, rnd() * 6, 1 + rnd() * 3 * (h > 900 ? 1.5 : 0.6)]); } L.sebar('batuLava', BENDA.batuLava, lava, { shadow: false });
  asap(ctx, px, L.y(px, pz) - 6, pz);
}

/** Solfatara plume over the crater: soft discs that drift downwind and fade. */
function asap(ctx, x, y, z) {
  const N = 26, g = new THREE.InstancedBufferGeometry(), id = new Float32Array(N); for (let i = 0; i < N; i++) id[i] = i / N;
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aId', new THREE.InstancedBufferAttribute(id, 1)); g.instanceCount = N; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(120, 160, 0), 420);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: ctx.U.uTime, uNight: ctx.U.uNight },
    vertexShader: 'attribute float aId; uniform float uTime; varying vec2 vP; varying float vK, vI; void main(){ vP = position.xy; vI = aId; float k = fract(aId + uTime * .012); vK = k; vec3 c = vec3(330. * k * k + 40. * k + 14. * sin(aId * 91.), 210. * sqrt(k), 60. * k * sin(aId * 47.)); vec4 v = modelViewMatrix * vec4(c, 1.); v.xy += position.xy * (16. + 95. * k); gl_Position = projectionMatrix * v; }',
    fragmentShader: 'varying vec2 vP; varying float vK, vI; uniform float uNight; void main(){ float r = length(vP * (1. + .12 * sin(atan(vP.y, vP.x) * 5. + vI * 40.))); float a = (1. - smoothstep(.25, 1., r)) * smoothstep(0., .08, vK) * (1. - vK) * .5; gl_FragColor = vec4(mix(vec3(.93, .93, .92), vec3(.13, .13, .15), uNight), a); }' }));
  m.position.set(x, y, z); m.name = 'diy:plume'; m.renderOrder = 7; m.userData.noCold = true; ctx.scene.add(m);
}

export function bangunImogiri(ctx, L, C) {
  { const c = Math.cos(0.36), s = Math.sin(0.36); L.kosongkan((x, z) => { const u = (x - 3172) * c + (z + 160) * s, v = -(x - 3172) * s + (z + 160) * c; return Math.abs(u) < 136 && v > -78 && v < 50; }); }
  const A = alat(ctx, L, C), { LK } = ctx, { rnd } = L, [cx, cz] = [3172, -160], y = L.y(cx, cz), f = LK.frame(cx, cz, 0.36), BATA = [0x9b5a43, 0x8a4e3a], M = C.batch(ctx.addFeat('b', { id: 'w332418485', n: 'Makam Raja-Raja Imogiri', t: 'cemetery', h: 6, hs: 1, r: [] }, [cx, cz], 9));
  // Eight walled burial groups in a row, each in terraces to the north; the Kasultanagungan is the tallest
  const seg = (u, v, l, along) => { const h = 3.1; M.box(BATA[0], f, u, v, y - 1.5, along ? l : 0.7, h + 1.5, along ? 0.7 : l); M.box(0xd8d0bd, f, u, v, y + h, along ? l : 0.95, 0.25, along ? 0.95 : l); };
  const gapura = (u, v) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) M.box(BATA[i % 2], f, u + s * (1.9 + i * 0.1), v, y - 0.2 + i * 1.3, 1.9 - i * 0.4, 1.35, 1.5 - i * 0.2); M.box(0x2a211b, f, u, v, y, 1.9, 2.7, 0.3); M.box(BATA[1], f, u, v, y + 2.9, 4.2, 0.6, 1.6); };
  const rows = [['E', 2.4], ['D', 2.4], ['C', 2.5], ['A', 4], ['B', 3], ['F', 2.4], ['G', 2.4], ['H', 2.4]]; let u = -124;
  rows.forEach(([k, deep], i) => {
    const w = 31, d = deep * 24, m = u + w / 2, lift = k === 'A' ? 0 : 0; seg(u, 38 - d / 2, d, false); if (i === 7) seg(u + w, 38 - d / 2, d, false); seg(m, 38 - d, w, true);
    for (let t = 0; t < Math.floor(deep); t++) { const v = 38 - t * 24; for (const s of [-1, 1]) seg(m + s * (w / 4 + 1.2), v, w / 2 - 2.4, true); gapura(m, v); if (t === 0) for (const s of [-1, 1]) A.joglo(M, ...f.P(m + s * 8, v - 11), 0.36, 9, 8, y + lift, 0x5a4438); }
    const [jx, jz] = f.P(m, 38 - d + 11); M.box(0xd9d2c0, f, m, 38 - d + 11, y - 1, 17, 1.7, 13); A.joglo(M, jx, jz, 0.36, k === 'A' ? 16 : 13, 11, y + 0.7, k === 'A' ? 0x3e302a : 0x5a4438); u += w;
  }); M.done();
  // The long stair up from Pajimatan, walled on both sides
  const S = C.batch(-1), P = [[2900, 63], [2989, 57], [3070, 59], [3086, 16], [3109, -35], [3133, -92]]; let i0 = 0;
  for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 1.6), t = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < n; k++) { const v = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * v, z = a[1] + (b[1] - a[1]) * v, g = LK.frame(x, z, t), yy = L.y(x, z) + 1.3; S.box(i0++ % 2 ? 0x8d877b : 0x9c968a, g, 0, 0, yy - 2, l / n + 0.08, 2, 6.4); for (const s of [-1, 1]) S.box(0xcfc8b6, g, 0, s * 3.4, yy - 2, l / n + 0.08, 2.9, 0.5); if (k % 9 === 4) A.stand(x, z, 4, yy); } }
  // Mangunan: decks above the Oya valley, pines with platforms at Pinus Sari and Becici, the hobbit houses
  for (const [x, z, a] of [[6365, 2155, 1.2], [6347, 2170, 1.5], [6384, 2143, 0.9], [6662, 2889, 1.4], [7095, 449, 3], [7649, 689, 0.2], [7740, -2294, 3.1], [7736, -2262, 3], [7426, -2387, 3.1], [7554, -793, 2.9], [7943, -34, 0.3]]) { A.dek(S, x, z, a, 7, 5, 1.6); for (let i = 0; i < 6; i++) A.stand(x, z, 5, L.y(x, z) + 1.65); }
  for (let i = 0; i < 9; i++) { const x = 7040 + (i % 3) * 15, z = 928 + Math.floor(i / 3) * 16, yy = L.y(x, z), g = LK.frame(x, z, 1.57 + (rnd() - 0.5)); S.box(0xc9b48c, g, 0, 0, yy - 1, 5, 3, 5); S.geom(i % 2 ? 0x5d7b3a : 0x6b8a42, new THREE.SphereGeometry(3.7, 10, 5, 0, 6.2832, 0, 1.45).scale(1, 0.72, 1).translate(x, yy + 1.4, z)); const [dx, dz] = g.P(-2.55, 0); S.geom([0xc2452f, 0x3b7fb0, 0xe0a934][i % 3], new THREE.CylinderGeometry(1.05, 1.05, 0.16, 12).rotateZ(Math.PI / 2).rotateY(-Math.atan2(g.u[1], g.u[0])).translate(dx, yy + 1.1, dz)); }
  S.done(); A.done(); for (const q of [[cx, cz, 170], [2985, 58, 60], [3095, -20, 50], [7055, 945, 30], [6365, 2155, 14]]) (ctx.DIY.clear ||= []).push(q);
  L.relief(GREEN); L.permukiman(C);
  forest(L, 13000, (h, s, r, x, z) => (x > 6500 && z < 1300 && z > -2900 && h > 90 ? (r < 0.93 ? 'pinus' : 'semak') : undefined), [[7391, 95, 175, 9, 'pinus'], [7600, 640, 120, 10, 'pinus'], [7739, -2295, 130, 9.5, 'pinus'], [7095, 449, 90, 10, 'pinus']]);
  const kam = []; for (let i = 0; i < 26; i++) { const [x, z] = f.P(-120 + i * 9.6, 25 - (i % 3) * 22); kam.push([x, y, z, i, 1]); } L.tanam('kamboja', kam);
}

export function bangunNglanggeran(ctx, L, C) {
  const A = alat(ctx, L, C), { LK } = ctx, { rnd } = L, B = C.batch(-1), [x, z] = [5988, 465], y = L.y(x, z); L.ratakan(x, z, 34, 46, y - 2.5);
  // Embung Nglanggeran: green water inside a dark liner on the hilltop, a paved walk with silver rails and lamps
  const E = C.batch(ctx.addFeat('b', { id: 'w501633491', n: 'Embung Nglanggeran', t: 'attraction', h: 3, hs: 1, r: [] }, [x, z], 5)), ring = k => Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 6.2832; return [x + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.8 * 26 * k, z + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8 * 38 * k]; });
  E.prism(0xb3aa9a, [ring(1.18), ring(0.98).reverse()], y - 3, y + 1.6); E.prism(0x2e3432, [ring(1), ring(0.9).reverse()], y - 1, y + 1.55); E.prism(0x3f7a68, [ring(0.96)], y - 1, y + 0.7);
  const rail = ring(1.02); rail.forEach((p, i) => { const q = rail[(i + 1) % 36], l = Math.hypot(q[0] - p[0], q[1] - p[1]), g = LK.frame((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(q[1] - p[1], q[0] - p[0])); for (const h of [0.5, 1]) E.box(0xd3d6d8, g, 0, 0, y + 1.6 + h, l, 0.09, 0.09); E.box(0xd3d6d8, LK.frame(p[0], p[1], 0), 0, 0, y + 1.6, 0.12, 1.1, 0.12); if (i % 4 === 0) { E.box(0xb5652f, LK.frame(p[0], p[1], 0), 1.4, 0, y + 1.6, 0.4, 0.7, 0.4); A.stand(x + (p[0] - x) * 1.07, z + (p[1] - z) * 1.05, 1, y + 1.62); } }); E.done();
  // The ancient volcano: fluted brown domes standing out of the forest along the ridge
  const dome = [], tone = [0x6f6254, 0x82725f, 0x5d5247, 0x93826c]; const shape = v => () => {
    const G = new Bentuk(), n = 26, prof = [[-0.35, 1.08], [0.05, 1.04], [0.3, 1.02], [0.52, 0.97], [0.7, 0.88], [0.84, 0.72], [0.94, 0.48], [1, 0.22], [1.015, 0]];
    const P = (i, k) => { i %= n; const a = i / n * 6.2832, [h, r] = prof[k], w = r * (1 + 0.15 * Math.sin(a * 2 + v * 2) + 0.08 * Math.sin(a * 5 + v + h) + (0.055 - 0.03 * h) * Math.sin(a * 13 + v)); return [Math.cos(a) * w + 0.12 * h * v, h * (1 + (k > 3 && k < 8 ? 0.05 * Math.sin(a * 3 + v) : 0)), Math.sin(a) * w * (0.72 + 0.12 * v)]; };
    for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) G.quad(k > 5 ? [0x66753f, 0x5a6a38, 0x7d8052][(i + k) % 3] : k === 5 && (i + v) % 3 ? 0x75754e : tone[(i * 3 + (i >> 2) + v) % 4], P(i, k), P(i, k + 1), P(i + 1, k + 1), P(i + 1, k));
    return G.build();
  };
  const spots = [[], [], []]; for (let i = 0, tries = 0; i < 95 && tries < 9000; tries++) { const u = 4600 + rnd() * 1900, v = -900 + rnd() * 1000, h = L.y(u, v), s = Math.hypot(L.y(u + 14, v) - L.y(u - 14, v), L.y(u, v + 14) - L.y(u, v - 14)) / 28; if (h < 95 || s < 0.55 || dome.some(q => Math.hypot(q[0] - u, q[1] - v) < 24)) continue; const k = 13 + rnd() * rnd() * 46; dome.push([u, v]); spots[i++ % 3].push([u, h - k * 0.45, v, rnd() * 6, k]); }
  spots.forEach((r, v) => L.sebar(`kubah${v}`, shape(v), r)); for (const [u, v] of dome) (ctx.DIY.clear ||= []).push([u, v, 14]);
  for (const [u, v, a] of [[5497, -212, 1.2], [5627, -302, 0.4]]) { A.dek(B, u, v, a, 6, 5, 2); for (let i = 0; i < 5; i++) A.stand(u, v, 4, L.y(u, v) + 2.05); } B.done(); A.done(); (ctx.DIY.clear ||= []).push([x, z, 48]);
  L.relief((h, s, n) => (s > 0.75 ? (n > 0.15 ? 0x857460 : 0x6e6050) : GREEN(h, s, n))); L.permukiman(C); forest(L, 11000);
}

export function bangunSermo(ctx, L, C) {
  const A = alat(ctx, L, C), { LK } = ctx, B = C.batch(-1);
  // Sermo dam: rockfill embankment with a road on its crest
  const D = [[5771, 947], [5846, 890], [5929, 789]]; for (let i = 1; i < 3; i++) { const a = D[i - 1], b = D[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = LK.frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])), y = Math.max(L.y(...a), L.y(...b), 9); B.frustum(0x8f8a7e, g, 0, 0, l / 2 + 4, 26, -1, l / 2 + 4, 5, y); B.box(0x55565a, g, 0, 0, y, l + 6, 0.2, 7); for (const s of [-1, 1]) B.box(0xe9e6dc, g, 0, s * 4.4, y, l + 6, 1, 0.3); }
  // Kalibiru: the photo deck in the crown of a pine, over the lake
  for (const [x, z, a, up] of [[6489, -913, 2.4, 6], [6470, -896, 2.3, 4], [6351, -1172, 2.5, 3], [5834, -1835, 1.8, 3], [5935, 670, 2.8, 2]]) { const y = A.dek(B, x, z, a, 3.4, 3.4, up); A.stand(x, z, 1.4, y); A.stand(x - 6, z + 6, 6); L.tanam('pinus', [[x + 1.4, L.y(x, z), z + 1.4, 0, 0.8]]); const g = LK.frame(x, z, a); B.box(0xcfc7a8, g, -6, 0, y - 0.6, 9, 0.12, 0.9); }
  A.joglo(B, 6505, -935, 0.4, 12, 9, L.y(6505, -935)); B.done(); A.done();
  const lake = [[4783, 700], [4500, 300], [5100, 900], [5500, 800], [4900, 200]]; L.gerak('jukungDanau', BENDA.jukungHijau, 5, (i, t, o) => { o.x = lake[i][0] + Math.sin(t * 0.03 + i) * 30; o.z = lake[i][1] + Math.cos(t * 0.026 + i) * 22; o.y = 0.25; o.ry = Math.atan2(Math.sin(t * 0.026 + i) * 0.57, Math.cos(t * 0.03 + i) * 0.9); }, { at: [4900, 600], radius: 900 });
  L.relief(GREEN); L.permukiman(C); forest(L, 13000, (h, s, r) => (h > 110 && r < 0.45 ? 'pinus' : undefined));
}

export function bangunMonjali(ctx, L, C) {
  const [x, z] = [5451, -64], { LK } = ctx, A = alat(ctx, L, C), B = C.batch(ctx.addFeat('b', { id: 'w120381029', n: 'Monumen Jogja Kembali', t: 'monument', h: 31.8, hs: 3, r: [] }, [x, z], 34)), f = LK.frame(x, z, 0.18), W = [0xb9bdc0, 0xaab0b4];
  // Cone 31.8 m tall on a round base with a ring gallery; bridges over the pools lead to the four doors
  B.drum(0xcfc9bb, x, z, -0.15, 1.6, 33, 33, 48); B.drum(0xe4dfd2, x, z, 1.45, 3.4, 29, 29, 48); B.drum('grey', x, z, 2, 2.2, 29.1, 29.1, 48, false); B.drum(0xd8d2c4, x, z, 4.85, 0.7, 31, 31, 48);
  for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832; B.box(0xe4dfd2, LK.frame(x + Math.cos(a) * 30.2, z + Math.sin(a) * 30.2, a), 0, 0, 1.4, 0.5, 3.5, 0.7); }
  const R = h => 25 * Math.pow(1 - h / 26.2, 0.86) + 0.1; for (let k = 0; k < 13; k++) { const h0 = k * 1.95, h1 = h0 + 1.95; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, b = (i + 1) / 40 * 6.2832, m = (a + b) / 2, P = (t, h) => [x + Math.cos(t) * R(h), 5.5 + h, z + Math.sin(t) * R(h)], dark = i % 10 === 9 || i % 10 === 0; B.quad(dark ? 0x3b4247 : W[(i + k) % 2], P(a, h0), P(b, h0), P(b, h1), P(a, h1), [Math.cos(m), 0.8, Math.sin(m)]); } }
  B.lathe(0xdadcdd, x, z, 30.4, [[0, 1.5], [0.7, 0.9], [1.4, 0.06]], 12);
  for (let i = 0; i < 4; i++) { const g = LK.frame(x, z, 0.18 + i * Math.PI / 2); B.box(0xc4bdae, g, 38, 0, -0.1, 18, 1.4, 6); for (const s of [-1, 1]) B.box(0xe4dfd2, g, 38, s * 3.1, 1.2, 18, 0.9, 0.3); B.box(0xe4dfd2, g, 30.5, 0, 1.4, 4, 4.6, 8); B.box(0x2b2f31, g, 32.55, 0, 1.4, 0.1, 3, 3.4); for (let k = 0; k < 4; k++) B.box(0xb7b0a1, g, 47.4 + k * 0.5, 0, -0.1, 0.5, 1.2 - k * 0.3, 6); for (let k = 0; k < 4; k++) A.stand(...g.P(50 + k * 4, 0), 10); }
  // Wall of names south of the monument
  B.box(0x55585a, f, 0, 74, -0.1, 40, 3.2, 0.7); B.box(0xd9ab3a, f, 0, 73.6, 2.5, 30, 0.25, 0.1); B.done(); A.done();
}

export function bangunKalasan(ctx, L, C, T) {
  T.semua(ctx.DIY.situs || []); const { LK } = ctx, A = alat(ctx, L, C), at = (lon, lat) => mapXZ('kalasan', lon, lat);
  { const [x, z] = [7051, -342], B = C.batch(ctx.addFeat('b', { id: 'n4832034854', n: 'Candi Sari', t: 'temple', h: 18, hs: 2, r: [] }, [x, z], 20)); T.wihara(B, LK.frame(x, z, 0), 10, 17.3, { h: 18, pintu: [[1, 0]] }); B.done(); }
  // Sambisari stands 6.5 m below the fields. The engine's ground is level, so the pit's terraces are raised around it.
  const [x, z] = at(110.44694, -7.76236), B = C.batch(ctx.addFeat('b', { id: 'n2075197723', n: 'Candi Sambisari', t: 'temple', h: 8, hs: 1, r: [] }, [x, z], 10)), f = LK.frame(x, z, 0), G = [0x5f8a3c, 0x6b9444];
  for (let k = 0; k < 4; k++) { const r = 30 + k * 3.4, h = 1.05 * (k + 1); for (const s of [-1, 1]) { B.box(G[k % 2], f, 0, s * (r + 1.7), -0.1, 2 * r + 6.8, h, 3.4); B.box(G[k % 2], f, s * (r + 1.7), 0, -0.1, 3.4, h, 2 * r); } }
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 0; k < 8; k++) B.box(0x8d877b, f, a * (30 + k * 1.7), b * (30 + k * 1.7), -0.05, a ? 1.7 : 3.4, 0.54 * (k + 1) + 0.05, a ? 3.4 : 1.7);
  for (const s of [-1, 1]) { B.box(T.STONE[1], f, 0, s * 24, -0.1, 49, 1.7, 1); B.box(T.STONE[1], f, s * 24, 0, -0.1, 1, 1.7, 47); }
  T.menara(B, LK.frame(x + 4, z, 0), 13.6, 13.6, { h: 7.5, tiers: 2, pintu: [[-1, 0]] }); for (const v of [-9, 0, 9]) { B.box(T.STONE[1], f, -11, v, -0.1, 5, 1.6, 5); B.box(T.STONE[2], f, -11, v, 1.5, 4.2, 0.4, 4.2); } B.done();
  for (let i = 0; i < 22; i++) { const q = [[x, z], [6841, 297], [7051, -342]][i % 3]; A.stand(q[0] - 14, q[1] + 6, 24); } A.done();
  L.tanam('kamboja', [[x - 20, 0, z - 20, 1, 1], [x + 21, 0, z + 20, 2, 1], [6822, 0, 280, 1, 1.1], [7040, 0, -322, 2, 1]]);
}
