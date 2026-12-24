import * as THREE from 'three';
import { mesh, part, merge, solid } from './roamer-mesh.js';

const VERT = `varying vec2 vUv; varying vec3 vN; varying vec3 vV; uniform float uTime, uLean; void main(){ vUv = uv; vec3 p = position; float h = uv.y;
  p.x += sin(uTime * .7 + h * 4.) * uLean * h * (1.2 - h); p.z += cos(uTime * .53 + h * 3.3) * uLean * h * (1.2 - h);
  vec4 m = modelViewMatrix * vec4(p, 1.); vN = normalize(normalMatrix * normal); vV = normalize(m.xyz); gl_Position = projectionMatrix * m; }`;
const FRAG = `varying vec2 vUv; varying vec3 vN; varying vec3 vV; uniform float uTime, uFade, uSpin; uniform vec3 uLow, uHigh;
  float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float w = 12.; return mix(mix(h2(vec2(mod(i.x, w), i.y)), h2(vec2(mod(i.x + 1., w), i.y)), f.x), mix(h2(vec2(mod(i.x, w), i.y + 1.)), h2(vec2(mod(i.x + 1., w), i.y + 1.)), f.x), f.y); }
  void main(){ vec2 q = vec2(vUv.x * 12. - uTime * uSpin + vUv.y * 5., vUv.y * 9. - uTime * .35); float n = n2(q) * .6 + n2(vec2(q.x, q.y * 3.1 + 7.)) * .4;
  float edge = abs(dot(normalize(vN), normalize(vV))); float a = (.42 + .58 * smoothstep(.2, .66, n)) * smoothstep(.02, .42, edge) * (1. - .22 * vUv.y) * uFade * smoothstep(1., .86, vUv.y);
  gl_FragColor = vec4(mix(uLow, uHigh, smoothstep(0., .45, vUv.y)) * (.55 + .6 * n), a * .94); }`;

/** Travelling column of wind. Roofs, trees, stalls and vehicles near the core go; the wider ring loses tiles and glass. */
export function createTornado(u, target, T) {
  const { spec, rand } = u, { core, top, reach, power } = spec, IN = 4, OUT = 6, S = { root: null, x: target.x, z: target.z, done: false, hazard, step, render }, g = u.scope;
  let yaw = rand() * 6.283, goal = null, tick = 0, dust = 0, k = 0, turn = 0;
  const root = S.root = new THREE.Group(), day = { uTime: { value: 0 }, uFade: { value: 0 }, uLean: { value: core * 0.8 } }, shells = [];
  for (let i = 0; i < 3; i++) {
    const pts = []; for (let j = 0; j <= 26; j++) { const h = j / 26; pts.push(new THREE.Vector2((core * (0.34 + 0.3 * i) * (1 + 1.1 * Math.exp(-h * 16))) + core * (2.1 + 0.5 * i) * h ** 1.7, h * top)); }
    const m = g.trackMaterial(new THREE.ShaderMaterial({ uniforms: { ...day, uSpin: { value: 9 - i * 2.6 }, uLow: { value: new THREE.Color(0x54473a) }, uHigh: { value: new THREE.Color(0x646a73) } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    const o = mesh(g.trackGeometry(new THREE.LatheGeometry(pts, 40)), m, false); o.renderOrder = 30 + i; root.add(o); shells.push(o);
  }
  // Things the wind carries: tiles, boards, leaves and sheets of zinc.
  const N = Math.round(90 + core * 3), item = merge(g, [part(new THREE.BoxGeometry(1, 0.12, 0.7), 0xffffff)]), bits = new THREE.InstancedMesh(item, solid(g), N), orbit = [], col = new THREE.Color(), tone = [0x9a4c36, 0x6f5a41, 0x4d6b3a, 0x9aa1a5, 0xb8a888];
  for (let i = 0; i < N; i++) { orbit.push({ a: rand() * 6.283, h: rand() ** 1.6, r: 0.8 + rand() * 1.1, w: 1.6 + rand() * 2.2, s: 0.7 + rand() * (0.9 + core / 30), t: rand() * 9 }); bits.setColorAt(i, col.set(tone[i % tone.length])); }
  bits.frustumCulled = false; bits.castShadow = true; root.add(bits); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), C = new THREE.Vector3();

  function step(dt, age) {
    if (age > spec.lifetime + OUT) { S.done = true; return; } k = Math.min(1, age / IN) * Math.min(1, Math.max(0, (spec.lifetime + OUT - age) / OUT));
    if (!goal || Math.hypot(goal.x - S.x, goal.z - S.z) < core * 2) goal = T.goal(S.x, S.z, yaw, 220, 600);
    let da = Math.atan2(goal.x - S.x, goal.z - S.z) - yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); turn += dt; yaw += da * dt * 0.35 + Math.sin(turn * 0.8) * dt * 0.35;
    const p = T.clamp(S.x + Math.sin(yaw) * spec.speed * k * dt, S.z + Math.cos(yaw) * spec.speed * k * dt, 60); S.x = p.x; S.z = p.z;
    if (k < 0.5 || (tick += dt) < 0.25) return; tick = 0;
    for (const b of T.sim.query(S.x, S.z, reach)) { const d = Math.max(0, Math.hypot(b.x - S.x, b.z - S.z) - 0.35 * Math.hypot(b.x1 - b.x0, b.z1 - b.z0)), f = d < core ? 1 : Math.max(0, 1 - (d - core) / (reach - core)); if (f > 0.12) T.hit(b, power * (0.3 + 0.7 * f), { reach: core, x: S.x, z: S.z, again: f > 0.9 ? 1.5 : 4 }); }
    T.sweepStreet(S.x, S.z, core * 1.8, 0.8 * power + 0.2); if ((dust += 0.25) > 0.9) { dust = 0; T.dust(S.x, S.z, core * 0.8, 9, 0.55 + 0.4 * power); }
  }
  function render(age) {
    const y = T.ground(S.x, S.z); root.position.set(S.x, y - 1, S.z); day.uTime.value = age; day.uFade.value = k; const w = 0.25 + 0.75 * k; for (const s of shells) s.scale.set(w, 1, w); bits.visible = k > 0.1;
    const lean = day.uLean.value; for (let i = 0; i < N; i++) { const o = orbit[i], h = (o.h + age * 0.02 * o.w) % 0.8, r = (core * (0.75 + 0.9 * Math.exp(-h * 14)) + core * 2.1 * h ** 1.7) * o.r * w, a = o.a - age * o.w * 1.7; V.set(Math.sin(a) * r + Math.sin(age * 0.7 + h * 4) * lean * h * (1.2 - h), 1.5 + h * top, Math.cos(a) * r + Math.cos(age * 0.53 + h * 3.3) * lean * h * (1.2 - h)); E.set(o.t + age * 3.1, a, age * 2.3 + o.t); M.compose(V, Q.setFromEuler(E), C.setScalar(o.s * k)); bits.setMatrixAt(i, M); } bits.instanceMatrix.needsUpdate = true;
  }
  function hazard(x, z, out) {
    const dx = x - S.x, dz = z - S.z, d = Math.max(1, Math.hypot(dx, dz)), far = reach * 3.2; if (d > far || k < 0.05) return; const f = d < core ? 1 : (1 - (d - core) / (far - core)) ** 2, v = 70 * power * f * k;
    out.windX += (-dx * 0.45 + dz) / d * v; out.windZ += (-dz * 0.45 - dx) / d * v; out.severity = Math.max(out.severity, 0.25 + 0.7 * f * k); if (d < reach) out.outage = Math.max(out.outage, 1); if (d < core * 1.3) out.blocked = true;
  }
  return S;
}
