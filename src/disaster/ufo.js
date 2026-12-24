import * as THREE from 'three';
import { beam, glow, merge, mesh, part, solid } from './roamer-mesh.js';

const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

/** One saucer. Scouts strafe roofs with short bolts; the mothership parks over a block and fires a main beam. */
export function createUfo(u, target, T) {
  const { spec, rand } = u, { R, alt } = spec, big = R > 60, HUE = big ? 0x62d8ff : 0x7dff9a, IN = big ? 9 : 4, OUT = 6, a0 = rand() * 6.283, off = spec.count > 1 ? 70 + rand() * 60 : 0;
  const start = T.clamp(target.x + Math.sin(a0) * off, target.z + Math.cos(a0) * off, 60), S = { root: null, x: start.x, z: start.z, y: 0, done: false, hazard, step, render };
  let goal = { x: S.x, z: S.z }, vx = 0, vz = 0, base = T.ground(S.x, S.z), shot = null, nextShot = IN + (big ? 3 : 1 + rand() * 1.5), charge = 0, wander = IN + 4, spin = rand() * 6;

  const root = S.root = new THREE.Group(), hull = new THREE.Group(), g = u.scope, seg = big ? 72 : 40, L = pts => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * R, y * R)), seg);
  const P = [part(L([[0.02, -0.13], [0.3, -0.13], [0.34, -0.09], [0.92, -0.02], [1, 0.02], [0.97, 0.055], [0.6, 0.13], [0.38, 0.19]]), 0x8b949b), part(L([[0.4, 0.17], [0.34, 0.25], [0.2, 0.33], [0.02, 0.35]]), big ? 0x59636b : 0x33505c)];
  const ribs = big ? 48 : 16; // Raised panels and trenches keep the hull readable at city scale.
  for (let i = 0; i < ribs; i++) { const a = i / ribs * 6.283, s = Math.sin(a), c = Math.cos(a), w = 2.6 / ribs * R; P.push(part(new THREE.BoxGeometry(w * 0.6, 0.016 * R, 0.3 * R), i % 3 ? 0x737c84 : 0x4d565e, [s * 0.76 * R, 0.1 * R, c * 0.76 * R], [0.2, a, 0], [1, 1, 1]), part(new THREE.BoxGeometry(w * 0.5, 0.02 * R, 0.42 * R), i % 2 ? 0x5b646b : 0x3f474d, [s * 0.62 * R, -0.07 * R, c * 0.62 * R], [-0.12, a, 0])); }
  if (big) for (let i = 0; i < 26; i++) { const a = rand() * 6.283, d = (0.45 + rand() * 0.42) * R, h = (0.02 + rand() * 0.04) * R; P.push(part(new THREE.BoxGeometry(0.05 * R, h, 0.07 * R), 0x646d74, [Math.sin(a) * d, 0.17 * R - (d / R - 0.4) * 0.17 * R, Math.cos(a) * d], [0, a, 0])); }
  hull.add(mesh(merge(g, P), solid(g, { roughness: 0.34, metalness: 0.72 })));
  const lamps = [], n = big ? 64 : 18; for (let i = 0; i < n; i++) { const a = i / n * 6.283; lamps.push(part(new THREE.SphereGeometry(big ? 0.011 * R : 0.034 * R, 6, 5), 0xffffff, [Math.sin(a) * 0.995 * R, 0.02 * R, Math.cos(a) * 0.995 * R])); }
  const rim = glow(g, HUE, 2.6), port = glow(g, HUE, 1.6), eye = mesh(g.trackGeometry(new THREE.CylinderGeometry(0.29 * R, 0.24 * R, 0.03 * R, 40)), port, false); eye.position.y = -0.14 * R;
  const ring = mesh(g.trackGeometry(new THREE.TorusGeometry(0.62 * R, 0.012 * R, 6, 72).rotateX(Math.PI / 2)), rim, false); ring.position.y = -0.085 * R;
  hull.add(mesh(merge(g, lamps), rim, false), eye, ring); root.add(hull);
  const ray = beam(g, HUE, big ? 20 : 1.5), spot = mesh(g.trackGeometry(new THREE.SphereGeometry(1, 20, 14)), glow(g, HUE, 1.4, { opacity: 0.55 }), false); spot.visible = false;
  // Search light: a faint open cone from the port to the street.
  const cone = mesh(g.trackGeometry(new THREE.CylinderGeometry(0.24, 1, 1, 36, 1, true).translate(0, -0.5, 0)), glow(g, HUE, 0.5, { opacity: 0.09, side: THREE.DoubleSide }), false); hull.add(cone); root.add(ray, spot);

  const muzzle = () => ({ x: S.x, y: S.y - 0.16 * R, z: S.z });
  function aim() {
    if (big) return { x: S.x, z: S.z, y: T.ground(S.x, S.z) };
    let best = null, top = -1; for (const b of T.sim.query(S.x + vx * 0.6, S.z + vz * 0.6, 120)) { if (T.sim.ledger.entities.get(b.id)?.state >= 3) continue; const s = Math.min(40, T.height(b)) + 25 * rand(); if (s > top) { top = s; best = b; } }
    return best ? { x: best.x, z: best.z, y: best.y0 + T.height(best), b: best } : { x: S.x + 30 * (rand() - 0.5), z: S.z + 30 * (rand() - 0.5), y: T.ground(S.x, S.z) };
  }
  function land(p) {
    if (big) { T.strike(p.x, p.z, { crater: spec.crater, depth: 10, reach: 300, strength: 1.05 }); T.tremor(p.x, p.z, 0.02, 4, 3, 2600); return; }
    if (p.b) T.hit(p.b, 1.25, { hot: true, reach: 16, y: p.y, again: 3 });
    for (const b of T.sim.query(p.x, p.z, 16)) if (b !== p.b) T.hit(b, 0.55, { hot: true, reach: 14, x: p.x, z: p.z, again: 6 });
    T.sweepStreet(p.x, p.z, 20, 0.7); T.fire(p.x, p.z, 3 + 3 * rand(), 50 + 50 * rand()); T.sim.effects?.emitSparks?.(p.x, p.y + 1, p.z, 10, 14, u.events); T.dust(p.x, p.z, 9, 5, 0.8); T.tremor(p.x, p.z, 0.004, 9, 0.5, 500);
    T.sim.terrain?.scorch?.({ x: p.x, z: p.z, R: 7, seed: u.events + 1 }); T.sim.acoustics?.collision?.({ x: p.x, y: p.y, z: p.z, id: u.events, seed: u.seed ^ u.events, material: 'concrete', power: 0.95, sx: 14, sz: 14, time: T.sim.time });
  }

  function step(dt, age) {
    const inK = ease(age / IN), outK = ease((age - spec.lifetime) / OUT); if (age > spec.lifetime + OUT) { S.done = true; return; }
    base += (T.ground(S.x, S.z) - base) * Math.min(1, dt); S.y = base + alt + (1 - inK) * (big ? 900 : 420) + outK * 1400 + Math.sin(age * 1.3 + u.seed) * R * 0.03; spin += dt * (big ? 0.05 : 0.9);
    if (age > wander && !shot && !(charge > 0) && age < spec.lifetime) { goal = T.goal(S.x, S.z, Math.atan2(vx, vz), big ? 260 : 90, big ? 520 : 260); wander = age + (big ? 20 : 3 + 3 * rand()); }
    const dx = goal.x - S.x, dz = goal.z - S.z, d = Math.hypot(dx, dz), v = shot || charge > 0 ? 0 : Math.min(spec.speed, d * 0.7), k = Math.min(1, dt * (big ? 0.6 : 1.7));
    vx += ((d > 1 ? dx / d : 0) * v - vx) * k; vz += ((d > 1 ? dz / d : 0) * v - vz) * k; S.x += vx * dt; S.z += vz * dt;
    if (!shot && age > nextShot && age < spec.lifetime - 5 && (!big || d < 30)) { charge += dt / (big ? 4.5 : 0.35); if (charge === dt / (big ? 4.5 : 0.35) && big) T.sim.acoustics?.alienCharge?.(u.id, S.x, S.y, S.z, 4.5, 6); if (charge >= 1) { charge = 0; shot = { t: 0, p: aim(), hit: false, dur: big ? 3.4 : 0.42 }; if (!big) T.sim.acoustics?.alienLightning?.(shot.p.x, shot.p.y, shot.p.z, 0.45); } }
    if (shot) { shot.t += dt; if (!shot.hit && shot.t > (big ? 0.25 : 0.08)) { shot.hit = true; land(shot.p); } if (shot.t > shot.dur) { shot = null; nextShot = age + spec.shotEvery * (0.7 + 0.6 * rand()); wander = 0; } }
  }
  function render(age) {
    root.position.set(0, 0, 0); hull.position.set(S.x, S.y, S.z); hull.rotation.set(vz * 0.006, spin, -vx * 0.006, 'YXZ');
    const pulse = 0.75 + 0.25 * Math.sin(age * (big ? 2 : 9)); rim.opacity = pulse; port.opacity = Math.min(1, 0.45 + charge * 0.8); eye.scale.setScalar(1 + charge * 0.12);
    const h = Math.max(1, S.y - base - 0.14 * R); cone.position.y = -0.14 * R; cone.scale.set((big ? 0.5 : 1.5) * R, h, (big ? 0.5 : 1.5) * R); cone.visible = age > IN * 0.8 && age < spec.lifetime;
    if (shot) { const k = Math.min(1, shot.t * 12) * Math.min(1, (shot.dur - shot.t) * (big ? 1.2 : 6)); ray.userData.aim(muzzle(), shot.p, k); spot.visible = true; spot.position.set(shot.p.x, shot.p.y, shot.p.z); spot.scale.setScalar((big ? 46 : 5) * (0.6 + 0.4 * k)); T.flash(shot.p.x, shot.p.y + (big ? 40 : 6), shot.p.z, big ? 900 : 130, k * (big ? 1.4 : 0.7), big ? [0.4, 0.85, 1] : [0.45, 1, 0.6]); } else ray.visible = spot.visible = false;
  }
  function hazard(x, z, out) {
    const d = Math.hypot(x - S.x, z - S.z), r = big ? 420 : 170; if (d < r) out.severity = Math.max(out.severity, 0.35 + 0.5 * (1 - d / r));
    if (big && d < 260) out.outage = Math.max(out.outage, 1); if (shot) { const q = Math.hypot(x - shot.p.x, z - shot.p.z); if (q < (big ? 60 : 12)) { out.blocked = true; out.thermalFlux = Math.max(out.thermalFlux, 0.7); } }
  }
  return S;
}
