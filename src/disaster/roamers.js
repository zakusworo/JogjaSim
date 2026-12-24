import { createKaiju } from './kaiju.js';
import { rng } from './random.js';
import { createTornado } from './tornado.js';
import { createUfo } from './ufo.js';

const KIND = { ufo: createUfo, kaiju: createKaiju, tornado: createTornado }, MAX_UNITS = 4, HITS_PER_TICK = 5;

/**
 * Disasters that travel: saucers, giant monsters, tornadoes (sim.roamers).
 * A unit owns its motion and its picture. All damage goes through the shared responders, so any building,
 * tree, prop, vehicle or person reacts as it does to every other disaster.
 */
export function createRoamers(ctx, sim) {
  const scope = ctx.resources.createScope('disaster-roamers'), units = [];
  let next = 1;
  const ground = (x, z) => sim.terrain?.heightAt?.(x, z) ?? ctx.getGroundY(x, z);
  const height = b => (sim.ledger.entities.get(b.id)?.cutY ?? b.y1) - b.y0;

  function tools(u) {
    const queue = [], seen = new Map();
    return {
      sim, ctx, ground, height, scope: u.scope, rand: u.rand,
      clamp: (x, z, m = 120) => sim.clampInside(x, z, m),
      /** Loads one building once per `again` seconds with a given strength. */
      hit(b, strength, { again = 1e9, reach = 12, crater = 0, x = b.x, z = b.z, y = b.y0 + 2, hot = false } = {}) {
        if (sim.time - (seen.get(b.id) ?? -1e9) < again || sim.ledger.entities.get(b.id)?.state >= 4) return;
        seen.set(b.id, sim.time); queue.push({ b, strength, reach, crater, x, z, y, hot });
      },
      /** Trees, street furniture, vehicles and people around a point. */
      sweepStreet(x, z, reach, strength, extra = {}) {
        const e = { id: `roam:${u.id}:${++u.events}`, seed: (u.seed ^ Math.imul(u.events, 0x9e3779b1)) >>> 0, time: sim.time, x, y: ground(x, z), z, vx: 0, vy: -6, vz: 0, fid: -1, secondary: true, chainDepth: 1, water: false, crater: 0, depth: 0, reach, radius: reach * 0.4, speed: 160, strength, ...extra };
        sim.vegetation?.impact?.(e); sim.props?.impact?.(e); sim.mobility?.impact?.(e);
      },
      /** A full strike from above: crater, shock front, dust, sound and fire, as for a vertical meteor of that size. */
      strike(x, z, o) {
        const water = !!sim.terrain?.waterAt?.(x, z);
        sim.strike({ id: 100000 + u.id * 1000 + ++u.events, size: 'besar', seed: (u.seed ^ Math.imul(u.events, 0x45d9f3b)) >>> 0, time: sim.time, x, y: ground(x, z), z, vx: 0, vy: -180, vz: 0, fid: -1, secondary: false, water, radius: 8, speed: 120, strength: 1, ...o });
      },
      fire: (x, z, radius, life) => sim.effects?.igniteFuel?.(x, ground(x, z), z, radius, life, u.rand(), 'building'),
      dust(x, z, r, up = 6, k = 1) { sim.effects?.billow?.(x, ground(x, z), z, r, u.rand() - 0.5, u.rand() - 0.5, k); if (up > 8) sim.effects?.injectFluidBurst?.({ x, y: ground(x, z) + 2, z, vx: 0, vy: up, vz: 0, r, fine: 1.6 * k, coarse: k, soot: 0.3 * k, dur: 1.6, material: 'soil', H: 100, time: sim.time }); },
      tremor: (x, z, amp, hz = 5, dur = 1.2, reach = 900) => sim.optics?.addTremor?.({ x, y: ground(x, z), z, amp, hz, dur, reach, kind: 'footfall', delay: 0 }),
      flash: (x, y, z, reach, k, col) => { u.flash = { x, y, z, reach, k, col }; },
      /** Next place to go: a seeded choice among directions, better when taller buildings stand there. */
      goal(x, z, yaw, near, far) {
        let best = null, top = -1;
        for (let i = 0; i < 9; i++) {
          const a = yaw + (u.rand() - 0.5) * 3.4, d = near + (far - near) * u.rand(), p = sim.clampInside(x + Math.sin(a) * d, z + Math.cos(a) * d, 160);
          let s = 2 + 6 * u.rand() - (Math.hypot(p.x - x, p.z - z) < near * 0.6 ? 20 : 0); for (const b of sim.query(p.x, p.z, 45)) s += Math.min(12, height(b) * 0.35);
          if (s > top) { top = s; best = { x: p.x, z: p.z }; }
        }
        return best;
      },
      flush() {
        for (let i = 0; i < HITS_PER_TICK && queue.length; i++) {
          const { b, ...q } = queue.shift();
          sim.structures?.impact?.({ id: `roam:${u.id}:${++u.events}`, seed: (u.seed ^ Math.imul(u.events, 0x9e3779b1)) >>> 0, time: sim.time, targetId: b.id, x: q.x, y: q.y, z: q.z, vx: 0, vy: -8, vz: 0, fid: -1, secondary: true, chainDepth: 1, water: false, alien: !q.hot, crater: q.crater, depth: 0, reach: Math.max(q.reach, Math.hypot(b.x1 - b.x0, b.z1 - b.z0)), radius: q.reach, speed: 400, strength: q.strength });
        }
      },
      pending: () => queue.length,
    };
  }

  function add(spec, target, seed, delay) {
    const id = next++, u = { id, spec, seed: seed >>> 0, rand: rng(seed >>> 0), scope: ctx.resources.createScope(`disaster-roamer-${id}`), events: 0, born: sim.time + delay, flash: null, meta: { kind: spec.roam, x: target.x, z: target.z } };
    u.tools = tools(u); u.body = KIND[spec.roam](u, target, u.tools);
    if (u.body.root && ctx.scene) { u.body.root.name = `disaster-roamer-${spec.kind}`; u.body.root.traverse(o => { o.userData.dyn = true; }); ctx.scene.add(u.body.root); u.scope.trackCleanup(() => u.body.root.removeFromParent()); }
    u.off = sim.hazardField?.registerFieldSource?.(`roamer:${id}`, (x, _y, z, _t, out) => { u.body.hazard(x, z, out); return out; }, u.meta);
    units.push(u);
  }
  function drop(i) { const [u] = units.splice(i, 1); u.off?.(); u.scope.dispose(); }

  function trigger(spec, target, seed) {
    if (!Number.isFinite(target?.x + target?.z)) return false;
    sim.debris?.ensurePhysics?.();
    while (units.length + spec.count > MAX_UNITS) drop(0);
    for (let i = 0; i < spec.count; i++) add(spec, target, (seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0, i * 0.9);
    return true;
  }
  function step(dt) {
    for (let i = units.length - 1; i >= 0; i--) {
      const u = units[i], age = sim.time - u.born; if (age < 0) continue;
      u.body.step(dt, age); u.tools.flush(); u.meta.x = u.body.x; u.meta.z = u.body.z;
      if (u.body.done && !u.tools.pending()) drop(i);
    }
  }
  function render() {
    let f = null;
    for (const u of units) { u.body.render(Math.max(0, sim.time - u.born)); if (u.flash && (!f || u.flash.k > f.k)) f = u.flash; u.flash = null; }
    if (f) sim.optics?.setExternalFlash?.(0, f);
  }
  function reset() { while (units.length) drop(units.length - 1); next = 1; }
  return { trigger, step, render, reset, units, hasActive: () => units.length > 0, dispose() { reset(); scope.dispose(); }, stats: () => ({ units: units.length, events: units.reduce((n, u) => n + u.events, 0) }) };
}
