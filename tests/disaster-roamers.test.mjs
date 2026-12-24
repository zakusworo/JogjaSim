import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { initMath } from '../src/core/math.js';
import { createResourceRegistry } from '../src/core/resource-registry.js';
import { createTerrainEngine } from '../src/world/terrain-engine.js';
import { createSimulation, DISASTERS } from '../src/disaster/simulation.js';
import { createTerrain } from '../src/disaster/terrain.js';
import { createDebris } from '../src/disaster/debris.js';
import { createStructures } from '../src/disaster/structures.js';
import { createDamageView } from '../src/disaster/damage-view.js';
import { createRoamers } from '../src/disaster/roamers.js';
import { ROAMER_PROFILES } from '../src/disaster/roamer-profiles.js';
import { createHazardSample } from '../src/disaster/hazard-field.js';

const CELL = 26;
/** A grid of small and mid-rise blocks around the origin, on flat ground. */
async function city(t) {
  const resources = createResourceRegistry(), terrain = createTerrainEngine({ mode: 'flat' }), y0 = terrain.getBaseY(0, 0), bodies = new Map();
  for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) {
    const x = i * CELL, z = j * CELL, h = (i * 7 + j * 13) % 5 === 0 ? 34 : 9, id = `b${i}:${j}`, r = [[x - 8, z - 8], [x + 8, z - 8], [x + 8, z + 8], [x - 8, z + 8]];
    bodies.set(`${i}:${j}`, { id, fid: bodies.size, x, z, x0: x - 8, z0: z - 8, x1: x + 8, z1: z + 8, y0, y1: y0 + h, rings: [r], rec: { id, typ: 'office', lv: Math.round(h / 3.5) } });
  }
  const scene = new THREE.Scene(), ctx = {
    scene, resources, terrain, getGroundY: terrain.getGroundY, CFG: { mobileLite: false }, REDUCED: false, state: { _loopFaultCount: 0, cam: new THREE.PerspectiveCamera() }, CAM: { cur: { x: 0, y: 0, z: 0 } },
    analyticalPicker: { sync() {}, setSupportedHeight() {}, hasParts: () => false, buildingsInBox(x0, z0, x1, z1, _y, cb) { for (const b of near(x0, z0, x1, z1)) cb?.(b); } }, SX0: -900, SX1: 900, SZ0: -900, SZ1: 900, FT: [], inRing: () => false,
  };
  function near(x0, z0, x1, z1) { const out = []; for (let i = Math.floor((x0 - 8) / CELL); i <= Math.ceil((x1 + 8) / CELL); i++) for (let j = Math.floor((z0 - 8) / CELL); j <= Math.ceil((z1 + 8) / CELL); j++) { const b = bodies.get(`${i}:${j}`); if (b && b.x1 >= x0 && b.x0 <= x1 && b.z1 >= z0 && b.z0 <= z1) out.push(b); } return out; }
  initMath(ctx);
  const sim = createSimulation(ctx), street = [], fires = []; sim.query = (x, z, r) => near(x - r, z - r, x + r, z + r);
  sim.install('terrain', createTerrain(ctx, sim)); sim.install('debris', await createDebris(ctx, sim, { lazyPhysics: true })); sim.install('structures', createStructures(ctx, sim)); sim.install('damageView', createDamageView(ctx, sim));
  sim.install('props', { impact: e => street.push(e) }); sim.install('effects', { igniteFuel: (x, y, z) => fires.push([x, z]) }); sim.install('roamers', createRoamers(ctx, sim));
  t.after(() => { sim.dispose(); resources.disposeAll(); });
  const run = (seconds, each) => { for (let i = 0; i < seconds * 10; i++) { sim.advanceFrame(0.1); each?.(); } };
  const damaged = () => [...sim.ledger.entities.values()].filter(r => r.state >= 2).length;
  return { ctx, sim, scene, y0, street, fires, run, damaged, roots: () => scene.children.filter(o => o.name.startsWith('disaster-roamer-')) };
}

test('every moving disaster is registered, uses the shared launch path and refuses bad targets', async t => {
  for (const [key, p] of Object.entries(ROAMER_PROFILES)) { assert.equal(DISASTERS[key], p); assert.equal(p.kind, key); assert.ok(p.reach > 0 && p.lifetime > 0 && p.frame > p.reach); }
  const { sim, y0 } = await city(t);
  assert.equal(sim.launch('kaiju', { x: NaN, y: y0, z: 0 }), false); assert.equal(sim.launch('kaiju', { x: 5000, y: y0, z: 0 }), false); assert.equal(sim.roamers.hasActive(), false);
});

for (const [key, least, seconds] of [['scouts', 6, 60], ['mothership', 12, 50], ['kaiju', 10, 70], ['kaijuTitan', 25, 70], ['whirlwind', 8, 50], ['tornado', 25, 50]]) {
  test(`${key} moves through the city, damages it through the shared responders, then leaves`, async t => {
    const { sim, y0, run, damaged, roots, street } = await city(t), p = ROAMER_PROFILES[key];
    assert.equal(sim.launch(key, { x: 0, y: y0, z: 0 }, 77), true); const u = sim.roamers.units[0], from = [u.body.x, u.body.z]; let far = 0, bad = 0, sev = 0; const s = createHazardSample();
    assert.equal(roots().length, p.count); roots()[0].traverse(o => { assert.equal(o.userData.dyn, true); });
    run(seconds, () => { far = Math.max(far, Math.hypot(u.body.x - from[0], u.body.z - from[1])); for (const r of roots()) r.traverse(o => { if (!Number.isFinite(o.position.x + o.position.y + o.position.z + o.quaternion.x + o.quaternion.w + o.scale.y)) bad++; }); sim.hazardField.sampleHazard(u.body.x + 20, 0, u.body.z, s); sev = Math.max(sev, s.severity); });
    assert.equal(bad, 0, 'poses stay finite'); assert.ok(damaged() >= least, `${damaged()} buildings damaged`); assert.ok(far > 40, `moved ${far.toFixed(0)} m`); assert.ok(sev > 0.4, 'people nearby are warned'); assert.ok(key === 'mothership' || street.length > 0);
    run(p.lifetime + 14 - seconds); assert.equal(sim.roamers.hasActive(), false, 'the unit leaves'); assert.equal(roots().length, 0); assert.ok(damaged() >= least, 'the damage stays');
  });
}

test('the same seed gives the same walk and the same damage', async t => {
  const out = []; for (let i = 0; i < 2; i++) { const { sim, y0, run } = await city(t); sim.launch('kaiju', { x: 10, y: y0, z: 5 }, 4321); run(45); const u = sim.roamers.units[0]; out.push([u.body.x, u.body.z, [...sim.ledger.entities.keys()].join()]); }
  assert.deepEqual(out[0], out[1]);
});

test('fire breath sets fires, and a reset clears everything', async t => {
  const { sim, y0, run, fires, damaged, roots, scene } = await city(t); sim.launch('kaiju', { x: 0, y: y0, z: 0 }, 9); run(60);
  assert.ok(sim.ledger.launches.length === 1 && fires.length > 3, `${fires.length} fires`); const n = scene.children.length; sim.launch('scouts', { x: 0, y: y0, z: 0 }, 5); assert.equal(scene.children.length, n + 3);
  sim.reset(); assert.equal(damaged(), 0); assert.equal(roots().length, 0); assert.equal(sim.roamers.units.length, 0); assert.equal(sim.hazardField.hasSources(), false);
});
