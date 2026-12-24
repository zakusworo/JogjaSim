import * as THREE from 'three';
import { dispatchFootContact, surfaceMaterial } from './alien-foot-contact.js';
import { beam, glow, merge, mesh, part, solid } from './roamer-mesh.js';

const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const HIDE = 0x3f3a36, HIDE2 = 0x544a40, BELLY = 0x8a7a62, ROCK = 0x26262a, HORN = 0xb9ac90, EMBER = 0xff6a1c;

/**
 * A horned, stone-backed giant that walks on two legs, breathes fire and knocks over what it cannot step across.
 * All sizes below are fractions of its height H; +z is forward.
 */
export function createKaiju(u, target, T) {
  const { spec, rand } = u, { H } = spec, g = u.scope, RISE = 6, SINK = 7, hip = 0.4, half = 0.105, thigh = 0.215, shin = 0.2, start = T.clamp(target.x, target.z, 80);
  const S = { root: null, x: start.x, z: start.z, yaw: rand() * 6.283, done: false, hazard, step, render };
  let goal = null, speed = 0, phase = 0, breath = null, nextBreath = RISE + 5, look = 0, bodyTick = 0, base = T.ground(S.x, S.z), roar = -9, risen = false, sank = false;
  const LEAVE = spec.lifetime, stride = 0.36 * H, feet = [-1, 1].map(s => ({ s, x: 0, z: 0, y: base, fx: 0, fz: 0, air: false, k: 0 }));

  const root = S.root = new THREE.Group(), hide = solid(g), ember = glow(g, EMBER, 1.6), node = (p, x, y, z) => { const o = new THREE.Group(); o.position.set(x * H, y * H, z * H); p.add(o); return o; };
  // A bumpy ellipsoid; the bumps come from a fixed wave so both sides match.
  const lump = (hex, r, at, rot, d = 1) => { const q = new THREE.IcosahedronGeometry(1, 2 + (d > 1)), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + 0.055 * Math.sin(9 * x * x + 7 * y) * Math.cos(8 * z - 3 * y); a.setXYZ(i, x * k, y * k, z * k); } return part(q, hex, at.map(v => v * H), rot, r.map(v => v * H)); };
  const cone = (hex, r, h, at, rot, sides = 5) => part(new THREE.ConeGeometry(r * H, h * H, sides).translate(0, h * H / 2, 0), hex, at.map(v => v * H), rot);
  const limb = (hex, r0, r1, l) => part(new THREE.CylinderGeometry(r0 * H, r1 * H, l * H, 9, 3).translate(0, -l * H / 2, 0), hex);
  const put = (n, parts, mat = hide) => { const m = mesh(merge(g, parts), mat, mat === hide); n.add(m); return m; };
  // Broken basalt slabs down the back, with embers in the gaps.
  const slabs = (n, list) => { const P = [], G = []; for (const [y, z, h, lean] of list) for (const s of [-1, 1]) { P.push(part(new THREE.BoxGeometry(0.022 * H, h * H, h * 0.62 * H).translate(0, h * H / 2, 0), ROCK, [s * 0.028 * H, y * H, z * H], [lean, 0, -s * 0.24]), cone(ROCK, h * 0.2, h * 0.75, [s * 0.05, y, z + 0.012], [lean, 0, -s * 0.7], 4)); G.push(part(new THREE.BoxGeometry(0.012 * H, h * 0.5 * H, h * 0.36 * H), 0xffffff, [s * 0.012 * H, (y + h * 0.12) * H, z * H], [lean, 0, 0])); } put(n, P); put(n, G, ember); };

  const body = new THREE.Group(); root.add(body); const pelvis = node(body, 0, 0, 0);
  put(pelvis, [lump(HIDE, [0.125, 0.12, 0.145], [0, 0.03, -0.01]), lump(BELLY, [0.092, 0.1, 0.1], [0, 0.03, 0.06])]);
  const chest = node(pelvis, 0, 0.09, 0.01); chest.rotation.x = 0.26;
  put(chest, [lump(HIDE, [0.13, 0.17, 0.125], [0, 0.11, -0.01], [0, 0, 0], 2), lump(BELLY, [0.098, 0.155, 0.095], [0, 0.1, 0.045]), lump(HIDE2, [0.06, 0.055, 0.06], [-0.12, 0.2, 0.02]), lump(HIDE2, [0.06, 0.055, 0.06], [0.12, 0.2, 0.02])]);
  slabs(chest, [[-0.02, -0.11, 0.07, -1.2], [0.07, -0.13, 0.1, -1.1], [0.16, -0.12, 0.115, -0.95], [0.24, -0.08, 0.085, -0.7]]);
  const neck = node(chest, 0, 0.23, 0.03); put(neck, [lump(HIDE, [0.075, 0.105, 0.08], [0, 0.05, 0.01]), lump(BELLY, [0.05, 0.09, 0.05], [0, 0.04, 0.045])]); slabs(neck, [[0.06, -0.055, 0.055, -0.7]]);
  const head = node(neck, 0, 0.125, 0.03), J = node(head, 0, -0.012, 0.01);
  put(head, [lump(HIDE, [0.056, 0.048, 0.066], [0, 0.02, 0.01]), lump(HIDE, [0.04, 0.03, 0.062], [0, 0.012, 0.075]), lump(HIDE2, [0.02, 0.014, 0.03], [-0.032, 0.046, 0.038]), lump(HIDE2, [0.02, 0.014, 0.03], [0.032, 0.046, 0.038]),
    ...[-1, 1].flatMap(s => [cone(HORN, 0.017, 0.085, [s * 0.04, 0.045, -0.015], [-0.9, 0, -s * 0.55], 6), cone(HORN, 0.011, 0.07, [s * 0.075, 0.095, -0.078], [0.1, 0, s * 0.1], 6), cone(HORN, 0.009, 0.035, [s * 0.052, 0.005, -0.01], [0, 0, -s * 1.7], 5), ...[0, 1, 2, 3].map(i => cone(HORN, 0.0045, 0.017, [s * (0.031 - i * 0.004), -0.004, 0.055 + i * 0.022], [Math.PI, 0, 0], 4))]), cone(HORN, 0.01, 0.034, [0, 0.036, 0.112], [0.5, 0, 0], 5)]);
  put(J, [lump(HIDE2, [0.037, 0.017, 0.066], [0, -0.012, 0.058]), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => cone(HORN, 0.004, 0.015, [s * (0.026 - i * 0.004), -0.004, 0.062 + i * 0.022], [0, 0, 0], 4)))]);
  put(head, [-1, 1].map(s => part(new THREE.SphereGeometry(0.0085 * H, 8, 6), 0xffffff, [s * 0.044 * H, 0.03 * H, 0.05 * H])), glow(g, 0xffc24a, 2.4)); const throat = glow(g, EMBER, 2.4, { opacity: 0 }); put(J, [part(new THREE.SphereGeometry(0.026 * H, 10, 8), 0xffffff, [0, 0.006 * H, 0.05 * H], [0, 0, 0], [1, 0.6, 1.7])], throat);
  const arms = [-1, 1].map(s => { const a = node(chest, s * 0.135, 0.19, 0.04), f = node(a, 0, -0.105, 0); put(a, [limb(HIDE, 0.036, 0.027, 0.11)]); put(f, [limb(HIDE2, 0.027, 0.019, 0.095), lump(HIDE, [0.024, 0.026, 0.022], [0, -0.105, 0.004]), ...[-1, 0, 1].map(i => cone(HORN, 0.007, 0.04, [i * 0.013, -0.118, 0.012], [2.6, 0, i * 0.2], 5))]); return { a, f, s }; });
  const legs = [-1, 1].map(s => { const a = new THREE.Group(), b = new THREE.Group(), f = new THREE.Group(); root.add(a, b, f); put(a, [part(new THREE.CylinderGeometry(0.076 * H, 0.05 * H, thigh * H, 10, 3), HIDE), lump(HIDE, [0.082, 0.088, 0.092], [0, 0.085, 0.004])]); put(b, [part(new THREE.CylinderGeometry(0.05 * H, 0.036 * H, shin * H, 9, 3), HIDE2), lump(HIDE, [0.052, 0.045, 0.054], [0, 0.1, 0.006])]);
    put(f, [lump(HIDE2, [0.056, 0.03, 0.082], [0, 0.026, 0.03]), ...[-1, 0, 1].flatMap(i => [lump(HIDE, [0.021, 0.019, 0.042], [i * 0.034, 0.018, 0.094]), cone(HORN, 0.013, 0.045, [i * 0.036, 0.018, 0.122], [1.75, 0, 0], 5)])]); return { a, b, f, s }; });
  const tail = []; { let n = pelvis; const c = 9; for (let i = 0; i < c; i++) { n = node(n, 0, i ? 0 : 0.01, i ? -0.082 : -0.1); const r = 0.092 * (1 - i / c) ** 0.85 + 0.008; put(n, [lump(i % 2 ? HIDE : HIDE2, [r, r * 0.92, 0.062], [0, 0, -0.036])]); if (i < 7) slabs(n, [[r * 0.7, -0.036, 0.07 * (1 - i / 9), -0.5]]); tail.push(n); } }
  const ray = beam(g, EMBER, 0.024 * H), splash = mesh(g.trackGeometry(new THREE.SphereGeometry(1, 18, 12)), glow(g, EMBER, 1.8, { opacity: 0.6 }), false); splash.visible = false; root.add(ray, splash);
  const mouth = new THREE.Vector3(), tip = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), F = new THREE.Vector3(), R = new THREE.Vector3(), M = new THREE.Matrix4(), K = new THREE.Vector3(), U = new THREE.Vector3(), W = new THREE.Vector3();

  const plant = (f, lead) => { const s = Math.sin(S.yaw), c = Math.cos(S.yaw), o = f.s * half * H; return [S.x + s * lead - c * o, S.z + c * lead + s * o]; }; // feet sit either side of the body
  for (const f of feet) [f.x, f.z] = plant(f, 0);
  function stomp(f) {
    const y = T.ground(f.x, f.z);
    dispatchFootContact(T.ctx, T.sim, { unitId: `kaiju${u.id}`, seed: u.seed, leg: f.s < 0 ? 0 : 1, time: T.sim.time, simTime: T.sim.time, x: f.x, y, z: f.z, bodyX: S.x, bodyZ: S.z, nx: 0, ny: 1, nz: 0, yaw: S.yaw, padR: spec.padR, lobes: 3, vy: -9, load: 1, loadK: Math.min(1, 0.45 + H / 320), massScale: H / 140, material: surfaceMaterial(T.ctx, T.sim, f.x, f.z, null), duration: 0.5, scaleK: H / 38, H, kind: spec.kind, crushH: H * 0.3, crushed: [] });
  }
  /** Walls the body or the tail runs into. Whatever is low enough stays between the legs until a foot lands on it. */
  function shove() {
    for (const b of T.sim.query(S.x + Math.sin(S.yaw) * 0.08 * H, S.z + Math.cos(S.yaw) * 0.08 * H, 0.15 * H)) if (T.height(b) > H * 0.24) T.hit(b, 1.15, { reach: 0.2 * H, again: 1.2, x: S.x, z: S.z, y: b.y0 + H * 0.3 });
    tail[8].getWorldPosition(tip); for (const b of T.sim.query(tip.x, tip.z, 0.05 * H)) if (b.y0 + T.height(b) > tip.y - 0.04 * H) T.hit(b, 0.85, { reach: 0.1 * H, again: 3, x: tip.x, z: tip.z, y: tip.y });
  }
  function burn(dt, age) {
    const b = breath; b.t += dt; const k = b.t - 1.7; // jaws open and the back lights up before the flame
    if (k < 0) return; if (k > b.dur) { breath = null; nextBreath = age + spec.breathEvery * (0.8 + 0.4 * rand()); return; }
    if (!b.lit) { b.lit = true; T.sim.acoustics?.kaijuBreath?.(mouth.x, mouth.y, mouth.z, H); }
    const a = b.yaw + (k / b.dur - 0.5) * b.arc, d = b.d * (0.8 + 0.3 * k / b.dur), to = { x: mouth.x + Math.sin(a) * d, z: mouth.z + Math.cos(a) * d }; to.y = T.ground(to.x, to.z) - 3; look = turnTo(S.yaw, a);
    b.hit = T.sim.sweep?.({ x: mouth.x, y: mouth.y, z: mouth.z }, to, 1) || { ...to, y: to.y + 3 }; b.tick += dt; if (b.tick < 0.12) return; b.tick = 0; const { x, y, z } = b.hit, r = 0.13 * H;
    for (const q of T.sim.query(x, z, r)) T.hit(q, 1.05, { hot: true, reach: r, x, z, y, again: 1.4 });
    T.sweepStreet(x, z, r * 1.2, 0.55); T.sim.effects?.emitSparks?.(x, y + 1, z, 8, 16, u.events); if (++b.n % 3 === 0) { T.fire(x, z, 3 + 0.03 * H * rand(), 60 + 60 * rand()); T.sim.terrain?.scorch?.({ x, z, R: 0.09 * H, seed: u.events + 1 }); } if (b.n % 6 === 0) { T.dust(x, z, 0.1 * H, 7, 0.7); T.tremor(x, z, 0.004, 8, 0.5, 800); }
  }

  function step(dt, age) {
    base += (T.ground(S.x, S.z) - base) * Math.min(1, dt * 1.5);
    if (age > LEAVE + SINK) { S.done = true; return; }
    if (!risen) { if (roar < 0) { roar = 0; T.sim.terrain?.fracture?.({ id: `kaiju:${u.id}`, x: S.x, z: S.z, R: 0.16 * H, seed: u.seed, count: 7, len: 0.6 * H, openDur: 2 }); for (const b of T.sim.query(S.x, S.z, 0.2 * H)) T.hit(b, 1.3, { reach: 0.2 * H, x: S.x, z: S.z }); T.sweepStreet(S.x, S.z, 0.36 * H, 0.9); T.tremor(S.x, S.z, 0.012, 7, 4, 1600); T.sim.acoustics?.alienEmergeStage?.('fracture', S.x, base, S.z, H / 38); }
      if ((bodyTick += dt) > 0.7) { bodyTick = 0; T.dust(S.x + (rand() - 0.5) * 0.3 * H, S.z + (rand() - 0.5) * 0.3 * H, 0.13 * H, 10, 1); } if (age > RISE) { risen = true; roar = age; T.sim.acoustics?.kaijuRoar?.(S.x, base + H, S.z, H); T.tremor(S.x, S.z, 0.006, 11, 2, 1500); } return; }
    if (age > LEAVE) { speed = 0; breath = null; if (!sank) { sank = true; T.sim.acoustics?.kaijuRoar?.(S.x, base + H, S.z, H); } if ((bodyTick += dt) > 0.7) { bodyTick = 0; T.dust(S.x, S.z, 0.15 * H, 10, 1); } return; }
    if (!goal || Math.hypot(goal.x - S.x, goal.z - S.z) < 0.3 * H) goal = T.goal(S.x, S.z, S.yaw, 2.2 * H, 5 * H);
    const stand = age < roar + 3 || !!breath, want = Math.atan2(goal.x - S.x, goal.z - S.z), da = turnTo(S.yaw, want); speed += ((stand ? 0 : spec.speed * (0.35 + 0.65 * Math.max(0, Math.cos(da)))) - speed) * Math.min(1, dt * 1.2);
    if (!breath) { const w = Math.max(-0.22, Math.min(0.22, da)) * Math.min(1, speed / spec.speed + 0.15); S.yaw += w * dt; look += (Math.max(-0.7, Math.min(0.7, da)) - look) * Math.min(1, dt); }
    S.x += Math.sin(S.yaw) * speed * dt; S.z += Math.cos(S.yaw) * speed * dt;
    // One foot in the air at a time; it lands half a stride ahead of the hips.
    const was = Math.floor(phase); if (speed > 0.6) phase += speed * dt / (stride * 0.5); const n = Math.floor(phase), f = feet[n & 1], k = phase - n;
    if (n !== was) { const p = feet[was & 1]; if (p.air) { p.air = false; p.k = 0; [p.x, p.z] = [p.tx, p.tz]; stomp(p); } }
    if (speed > 0.6 && !f.air) { f.air = true; f.fx = f.x; f.fz = f.z; } if (f.air) { [f.tx, f.tz] = plant(f, stride * 0.3 + (1 - k) * stride * 0.5); f.k = k; }
    if ((bodyTick += dt) > 0.3) { bodyTick = 0; shove(); }
    if (breath) burn(dt, age); else if (age > nextBreath && speed > 1) { const a = S.yaw + (rand() - 0.5) * 0.7; breath = { t: 0, dur: 4, yaw: a, arc: (rand() < 0.5 ? -1 : 1) * (0.7 + 0.4 * rand()), d: H * (1.9 + 0.8 * rand()), tick: 0, n: 0, hit: null, lit: false }; T.sim.acoustics?.alienCharge?.(u.id, S.x, base + H, S.z, 1.7, H / 38); }
  }

  const bone = (m, p, r) => { U.subVectors(p, r).normalize(); R.crossVectors(U, F).normalize(); W.crossVectors(R, U); M.makeBasis(R, U, W); m.quaternion.setFromRotationMatrix(M); m.position.addVectors(p, r).multiplyScalar(0.5); };
  /** Two-bone leg from hip to foot; the knee bends forward. */
  function pose(l, hx, hy, hz, f, fy) {
    A.set(hx, hy, hz); C.set(f.px, fy + 0.055 * H, f.pz); const a = thigh * H, b = shin * H; B.subVectors(C, A); let d = Math.min(B.length(), (a + b) * 0.998); B.normalize(); C.copy(A).addScaledVector(B, d);
    const q = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - q * q)); F.set(Math.sin(S.yaw), 0, Math.cos(S.yaw)); F.addScaledVector(B, -F.dot(B)).normalize(); const kx = A.x + B.x * q + F.x * h, ky = A.y + B.y * q + F.y * h, kz = A.z + B.z * q + F.z * h;
    K.set(kx, ky, kz); bone(l.a, A, K); bone(l.b, K, C);
    l.f.position.set(C.x, C.y - 0.055 * H, C.z); l.f.rotation.set(f.air ? 0.5 * Math.sin(Math.PI * f.k) : 0, S.yaw, 0, 'YXZ');
  }
  function render(age) {
    const sunk = risen ? ease((age - LEAVE) / SINK) : 1 - ease(age / RISE), drop = -sunk * H * 1.12, k = phase - Math.floor(phase), side = feet[Math.floor(phase) & 1].s, go = Math.min(1, speed / spec.speed), bob = -0.012 * H * Math.cos(k * 6.283) * go;
    const y = base + drop, hy = y + (hip + 0.005 * Math.sin(age * 1.1)) * H + bob - 0.012 * H; body.position.set(S.x, hy, S.z); body.rotation.set(0, S.yaw + side * 0.05 * go * Math.sin(k * Math.PI), side * 0.045 * go * Math.sin(k * Math.PI), 'YXZ');
    const c = Math.cos(S.yaw), s = Math.sin(S.yaw); for (const [i, f] of feet.entries()) { const e = f.air ? ease(f.k) : 0; f.px = f.air ? f.fx + (f.tx - f.fx) * e : f.x; f.pz = f.air ? f.fz + (f.tz - f.fz) * e : f.z; const lift = f.air ? 0.075 * H * Math.sin(Math.PI * f.k) : 0; pose(legs[i], S.x - c * f.s * half * H, hy, S.z + s * f.s * half * H, f, T.ground(f.px, f.pz) + drop + lift); }
    const cry = age > roar && risen ? Math.sin(Math.PI * Math.min(1, (age - roar) / 3)) : 0, load = breath ? ease(breath.t / 1.5) : 0, fire = breath?.lit ? 1 : 0;
    chest.rotation.set(0.26 - 0.2 * cry - 0.12 * load * (1 - fire) + 0.02 * Math.sin(age * 1.4), look * 0.35, 0); neck.rotation.set(0.12 - 0.35 * cry + 0.18 * fire, look * 0.3, 0); head.rotation.set(-0.2 - 0.3 * cry + 0.28 * fire, look * 0.35, 0); J.rotation.x = 0.06 + 0.5 * Math.max(cry, load * 0.5, fire * 0.95);
    for (const a of arms) { a.a.rotation.set(-0.5 + 0.22 * a.s * Math.sin(phase * Math.PI) * go - 0.5 * cry, 0, a.s * (0.24 + 0.3 * cry)); a.f.rotation.x = -0.75 + 0.1 * Math.sin(age * 1.7 + a.s); }
    tail.forEach((n, i) => { n.rotation.set(i < 2 ? -0.17 : i < 5 ? -0.02 : 0.1, 0.1 * Math.sin(age * 0.9 - i * 0.55) * (0.6 + go) - 0.05 * look, 0); });
    ember.opacity = Math.min(1, 0.3 + 0.12 * Math.sin(age * 2.2) + 0.9 * load); throat.opacity = Math.max(load, 0.5 * cry);
    root.updateMatrixWorld(true); J.localToWorld(mouth.set(0, 0.004 * H, 0.12 * H));
    if (breath?.hit) { const t = breath.t - 1.7, q = Math.min(1, t * 5) * Math.min(1, (breath.dur - t) * 5) * (0.92 + 0.08 * Math.sin(age * 60)); ray.userData.aim(mouth, breath.hit, q); splash.visible = true; splash.position.set(breath.hit.x, breath.hit.y, breath.hit.z); splash.scale.setScalar(0.065 * H * q); T.flash(breath.hit.x, breath.hit.y + 0.1 * H, breath.hit.z, 3.6 * H, q, [1, 0.5, 0.2]); } else ray.visible = splash.visible = false;
  }
  function hazard(x, z, out) {
    const d = Math.hypot(x - S.x, z - S.z), r = 4.5 * H; if (d < r) out.severity = Math.max(out.severity, 0.3 + 0.6 * (1 - d / r)); if (d < 0.12 * H) out.blocked = true;
    if (d < H) { out.groundPga = Math.max(out.groundPga, 0.3 * (1 - d / H)); out.mmi = Math.max(out.mmi, 4 + 2 * (1 - d / H)); } if (breath?.hit) { const q = Math.hypot(x - breath.hit.x, z - breath.hit.z); if (q < 0.25 * H) { out.thermalFlux = Math.max(out.thermalFlux, 0.9); out.blocked = true; } }
  }
  return S;
}
