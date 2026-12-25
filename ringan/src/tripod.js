import * as THREE from 'three';
import { beam, glow, merge, mesh, part, solid } from '../../src/disaster/roamer-mesh.js';
import { bagianTripod } from './model.js';

const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, UP = new THREE.Vector3(0, 1, 0);
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3();
/** H is the height in metres. A step takes `langkah` seconds; the beam fires every `tembak` seconds. */
export const TRIPOD = { colossus: { H: 200, langkah: 2.1, tembak: 9, umur: 130, n: 1 }, titan: { H: 450, langkah: 3.4, tembak: 12, umur: 150, n: 1 }, incursion: { H: 450, langkah: 3.4, tembak: 14, umur: 160, n: 3 } };

/** Three-legged machine: every leg is two bars that meet at a knee above the body, so it can stride over blocks. */
export function createTripod(u, target, T, M3) {
  const { spec, rand } = u, { H } = spec, g = u.scope, start = T.clamp(target.x, target.z, 120), S = { root: new THREE.Group(), x: start.x, z: start.z, done: false, hazard, step, render }, TURUN = 7, NAIK = 7;
  let yaw = rand() * 6.283, goal = null, kaki = 0, langkah = 0, shot = null, next = TURUN + 4, y0 = T.ground(S.x, S.z), tinggi = H * 3;
  const L = p => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r * H, y * H)), 26), P = [part(L([[0.005, 0.08], [0.05, 0.085], [0.1, 0.055], [0.135, 0.005], [0.12, -0.03], [0.06, -0.05], [0.005, -0.055]]), 0x8b9890), part(L([[0.137, 0.012], [0.146, 0.002], [0.137, -0.01]]), 0x343b39)];
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; P.push(part(new THREE.BoxGeometry(0.018 * H, 0.05 * H, 0.05 * H), i % 2 ? 0x66736c : 0x9aa69c, [Math.sin(a) * 0.1 * H, 0.045 * H, Math.cos(a) * 0.1 * H], [0.5, a, 0])); }
  const badan = new THREE.Group(); badan.add(mesh(merge(g, P), solid(g, { roughness: 0.45, metalness: 0.5 }))); const mata = mesh(g.trackGeometry(new THREE.SphereGeometry(0.017 * H, 12, 8)), glow(g, 0xff5a2a, 2.4), false); mata.position.set(0, 0.005 * H, 0.137 * H); badan.add(mata); badan.scale.setScalar(1.35); S.root.add(badan);
  const tulang = r => merge(g, [part(new THREE.CylinderGeometry(r * 0.55, r, 1, 8).translate(0, 0.5, 0), 0x7a877f), part(new THREE.CylinderGeometry(r * 1.25, r * 1.25, 0.06, 8).translate(0, 0.03, 0), 0x2f3634)]), baja = solid(g, { roughness: 0.5, metalness: 0.45 }), gAtas = tulang(0.024 * H), gBawah = tulang(0.019 * H), gKaki = merge(g, [part(new THREE.ConeGeometry(0.05 * H, 0.06 * H, 3).translate(0, 0.022 * H, 0), 0x3a423f)]);
  const legs = [0, 1, 2].map(i => { const a = i * 2.0944, o = { a, x: S.x + Math.sin(a) * 0.32 * H, z: S.z + Math.cos(a) * 0.32 * H, k: 1, fx: 0, fz: 0, tx: 0, tz: 0, atas: mesh(gAtas, baja), bawah: mesh(gBawah, baja), telapak: mesh(gKaki, baja) }; S.root.add(o.atas, o.bawah, o.telapak); return o; }), ray = beam(g, 0xff7a3c, 0.012 * H); S.root.add(ray);
  const baru = M3 && bagianTripod(M3, H); if (baru) { u.scope.trackMaterial(baru.m); badan.remove(badan.children[0]); const b = baru.baru('badan'); badan.add(b); for (const o of legs) { for (const k of ['atas', 'bawah', 'telapak']) S.root.remove(o[k]); Object.assign(o, { atas: baru.baru('paha'), bawah: baru.baru('betis'), telapak: baru.baru('telapak'), lutut: baru.baru('lutut') }); S.root.add(o.atas, o.bawah, o.telapak, o.lutut); } }
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), K = new THREE.Vector3(), M4 = new THREE.Matrix4();
  /** Knee between the two bars: its plate looks away from the middle of the bend. */
  const sendi = (o, a, b, c) => { X.subVectors(a, b).normalize(); Y.subVectors(c, b).normalize(); K.addVectors(X, Y).negate().normalize(); X.cross(Y).normalize(); if (X.lengthSq() < 0.5) return; Y.crossVectors(X, K); M4.makeBasis(X, K, Y); o.position.copy(b); o.quaternion.setFromRotationMatrix(M4); };
  const batang = (m, p, q) => { D.subVectors(q, p); const l = D.length() || 1; m.position.copy(p); m.quaternion.setFromUnitVectors(UP, D.divideScalar(l)); m.scale.set(baru ? H : 1, l, baru ? H : 1); };

  function injak(o) { const R = 0.045 * H; T.dust(o.x, o.z, R * 1.5, 7, 1); T.tremor(o.x, o.z, 0.006 + H / 60000, 7, 1.2, 900 + H * 3); for (const b of T.sim.query(o.x, o.z, R)) T.hit(b, 1.5, { reach: R }); T.sweepStreet(o.x, o.z, R * 1.5, 0.9); T.sim.acoustics?.alienFootContact?.({ x: o.x, z: o.z, H }); }
  function step(dt, age) {
    if (age > spec.umur + NAIK) { S.done = true; return; } y0 += (T.ground(S.x, S.z) - y0) * Math.min(1, dt); const pulang = ease((age - spec.umur) / NAIK); tinggi = H * 0.72 + (1 - ease(age / TURUN)) * H * 2.4 + pulang * H * 4; if (age < TURUN || pulang > 0) { if (age < TURUN && age + dt >= TURUN) for (const o of legs) injak(o); return; }
    if (!goal || Math.hypot(goal.x - S.x, goal.z - S.z) < 0.6 * H) goal = T.goal(S.x, S.z, yaw, 1.6 * H, 5 * H); const da = Math.atan2(Math.sin(Math.atan2(goal.x - S.x, goal.z - S.z) - yaw), Math.cos(Math.atan2(goal.x - S.x, goal.z - S.z) - yaw)); if (!shot) yaw += Math.max(-0.12, Math.min(0.12, da)) * dt;
    if (!shot) { langkah += dt / spec.langkah; const o = legs[kaki]; if (o.k >= 1) { const p = T.clamp(S.x + Math.sin(yaw) * 0.3 * H, S.z + Math.cos(yaw) * 0.3 * H, 60); o.k = 0; o.fx = o.x; o.fz = o.z; o.tx = p.x + Math.sin(yaw + o.a) * 0.32 * H; o.tz = p.z + Math.cos(yaw + o.a) * 0.32 * H; } o.k = Math.min(1, langkah); const e = ease(o.k); o.x = o.fx + (o.tx - o.fx) * e; o.z = o.fz + (o.tz - o.fz) * e; if (o.k >= 1) { langkah = 0; injak(o); kaki = (kaki + 1) % 3; } }
    const mx = (legs[0].x + legs[1].x + legs[2].x) / 3, mz = (legs[0].z + legs[1].z + legs[2].z) / 3, k = 1 - Math.exp(-dt * 1.4); S.x += (mx - S.x) * k; S.z += (mz - S.z) * k;
    if (!shot && age > next && age < spec.umur - 6) { const a = yaw + (rand() - 0.5) * 1.2, d = H * (0.9 + rand() * 1.5), p = T.clamp(S.x + Math.sin(a) * d, S.z + Math.cos(a) * d, 40); shot = { t: 0, dur: 3.2, x: p.x, z: p.z, dx: Math.cos(a) * 0.35 * H, dz: -Math.sin(a) * 0.35 * H, tik: 0 }; T.sim.acoustics?.alienCharge?.(u.id, S.x, tinggi, S.z, 1.2, 4); }
    if (shot) { shot.t += dt; const f = Math.max(0, shot.t - 0.9) / (shot.dur - 0.9) - 0.5; shot.px = shot.x + shot.dx * f * 2; shot.pz = shot.z + shot.dz * f * 2; if (shot.t > 0.9 && (shot.tik += dt) > 0.14) { shot.tik = 0; const r = 0.05 * H; for (const b of T.sim.query(shot.px, shot.pz, r)) T.hit(b, 1.15, { hot: true, reach: r, again: 1.2 }); T.sweepStreet(shot.px, shot.pz, r * 1.3, 0.7); T.sim.effects?.emitSparks?.(shot.px, T.ground(shot.px, shot.pz) + 2, shot.pz, 8, 18); if (rand() < 0.4) T.fire(shot.px, shot.pz, 3 + 0.012 * H, 60 + 50 * rand()); if (rand() < 0.35) T.dust(shot.px, shot.pz, r * 0.9, 9, 0.8); } if (shot.t > shot.dur) { shot = null; next = age + spec.tembak * (0.7 + 0.6 * rand()); } }
  }
  /** Draws the machine with its hull and its three feet at the given places; ringan/src/petarung.js moves it with this too. */
  S.rangkai = (x, by, z, arah, rx, rz, kaki, silau, w = arah) => {
    badan.position.set(x, by, z); badan.rotation.set(rx, w, rz, 'YXZ'); mata.scale.setScalar(silau);
    legs.forEach((o, i) => { A.set(Math.sin(arah + o.a) * 0.09 * H, -0.02 * H, Math.cos(arah + o.a) * 0.09 * H); if (Math.abs(rx) + Math.abs(rz) > 0.12) A.applyAxisAngle(D.set(Math.cos(w), 0, -Math.sin(w)), rx).applyAxisAngle(D.set(Math.sin(w), 0, Math.cos(w)), rz); A.add(badan.position); C.set(...kaki[i]); B.lerpVectors(A, C, 0.42); B.x += Math.sin(arah + o.a) * 0.13 * H; B.z += Math.cos(arah + o.a) * 0.13 * H; B.y = by + 0.12 * H; batang(o.atas, A, B); batang(o.bawah, C, B); o.telapak.position.copy(C); if (o.lutut) sendi(o.lutut, A, B, C); });
  }; S.badan = badan; S.ray = ray;
  function render(age) {
    const by = y0 + tinggi + Math.sin(age * 1.1 + u.seed) * 0.008 * H, terbang = Math.max(0, by - y0 - H * 0.72); S.rangkai(S.x, by, S.z, yaw, 0.05, Math.sin(age * 0.7) * 0.03, legs.map(o => [o.x, T.ground(o.x, o.z) + terbang + (o.k < 1 ? Math.sin(Math.PI * o.k) * 0.12 * H : 0), o.z]), shot ? 1.8 : 1, shot ? Math.atan2(shot.px - S.x, shot.pz - S.z) : yaw);
    if (shot && shot.t > 0.7) { const k = Math.min(1, (shot.t - 0.7) * 6) * Math.min(1, (shot.dur - shot.t) * 5); B.set(shot.px, T.ground(shot.px, shot.pz), shot.pz); A.set(S.x + Math.sin(badan.rotation.y) * 0.14 * H, by, S.z + Math.cos(badan.rotation.y) * 0.14 * H); ray.userData.aim(A, B, k); T.flash(B.x, B.y + 10, B.z, 200, k * 0.5, [1, 0.6, 0.35]); } else ray.visible = false;
  }
  function hazard() {}
  return S;
}
