import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { CITY, inLiteCore, isYogyaX, LITE, LITE_AREAS, worldVariant } from '../src/city.js';
import { YOGYA_AREA_LABELS, YOGYA_MACRO_AREAS, YOGYA_TRAFFIC_HOTSPOTS } from '../src/data/yogya-places.js';
import { resolveJakartaDistrict } from '../src/world/buildings/regional-grammars/jakarta-districts.js';
import { HERITAGE_WALLS, TAMAN_SARI_POOLS } from '../src/world/landmarks/yogya/heritage-data.js';
import { KG_GATES, KG_GRAVES, KG_POOL, KG_SCREENS, KG_WALLS } from '../src/world/landmarks/yogya/kotagede-data.js';
import { YOGYA_KOTAGEDE } from '../src/world/landmarks/yogya/kotagede.js';
import { KRIDO_PITCH, KRIDO_RING } from '../src/world/landmarks/yogya/kridosono.js';
import { PLATFORMS, RAIL_RAMPS, YOGYA_CORRIDORS, YOGYA_RAIL_SERVICES, YOGYA_STATIONS, yogyaRailY } from '../src/world/landmarks/yogya/rail-plan.js';
import { TUGU_AT, YOGYA_CURATION } from '../src/world/landmarks/yogya/yogya-plan.js';

const read = f => JSON.parse(gunzipSync(fs.readFileSync(new URL('../' + f, import.meta.url))));
const area = JSON.parse(fs.readFileSync(new URL('../scripts/yogya/area.json', import.meta.url)));
const world = read('public/data/yogya.json.gz'), [X0, Z0, X1, Z1] = area.slab;
const inside = (x, z) => x >= X0 && x <= X1 && z >= Z0 && z <= Z1;
const toXZ = ([lon, lat]) => { const [a, b, kx, kz] = world[0].o; return [(lon - a) * kx, -(lat - b) * kz]; };

test('the Yogyakarta pack has the runtime schema and its origin puts Tugu where the plan does', () => {
  assert.equal(world[0].k, 'meta');
  assert.deepEqual(world[0].slab, area.slab);
  const [x, z] = toXZ(area.tugu);
  assert.ok(Math.hypot(x - TUGU_AT[0], z - TUGU_AT[1]) < 6, `Tugu at ${x},${z}`);
  for (const k of ['b', 'r', 'l', 'w', 'a']) assert.ok(world.some(r => r.k === k), `no ${k} records`);
});

test('the slab stays clear of every Jakarta coordinate', () => {
  const jakarta = read('public/data/jakpus.json.gz')[0].slab;
  assert.ok(X0 > jakarta[2] + 1000);
  assert.ok(isYogyaX(X0) && !isYogyaX(jakarta[2]));
});

test('curated landmarks are real OSM footprints and never Jakarta ids', () => {
  const ids = new Set(world.filter(r => r.k === 'b').map(r => r.id));
  const jakarta = new Set(read('public/data/jakpus.json.gz').filter(r => r.k === 'b').map(r => r.id));
  for (const id of Object.keys(YOGYA_CURATION)) {
    assert.ok(ids.has(id), `${id} is not in the Yogyakarta pack`);
    assert.ok(!jakarta.has(id), `${id} also exists in Jakarta`);
  }
});

test('walls and pools lie inside the slab and walls open for the streets crossing them', () => {
  for (const w of HERITAGE_WALLS) for (const [ax, az, bx, bz] of w.s) assert.ok(inside(ax, az) && inside(bx, bz), w.id);
  for (const p of TAMAN_SARI_POOLS) for (const q of p.p) assert.ok(inside(...q), p.id);
  const q = world[0].q, segs = HERITAGE_WALLS.filter(w => w.kind === 'beteng').flatMap(w => w.s);
  const side = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  for (const r of world) if (r.k === 'r' && r.w >= 3) for (let i = 0; i + 3 < r.p.length; i += 2) {
    const a = [r.p[i] * q, r.p[i + 1] * q], b = [r.p[i + 2] * q, r.p[i + 3] * q];
    for (const s of segs) {
      const c = [s[0], s[1]], d = [s[2], s[3]];
      assert.ok(!(side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0), `${r.n || r.id} runs through the city wall`);
    }
  }
});

test('labels, hotspots and districts cover the city', () => {
  for (const [, , ...rest] of [...YOGYA_MACRO_AREAS, ...YOGYA_AREA_LABELS]) assert.ok(inside(...toXZ(rest)));
  for (const h of YOGYA_TRAFFIC_HOTSPOTS) assert.ok(inside(...h.p));
  assert.equal(resolveJakartaDistrict(6050, 480), 'menteng_elite'); // Kotabaru
  assert.equal(resolveJakartaDistrict(5330, 1200), 'pasar_baru_senen'); // Malioboro
  assert.equal(resolveJakartaDistrict(5110, 2720), 'tanah_abang_kampung'); // Kraton
  assert.notEqual(resolveJakartaDistrict(-500, 1258, 'cbd'), 'pasar_baru_senen');
});

test('without a browser the original Jakarta world stays the default', () => {
  assert.equal(CITY, 'jakarta');
  assert.equal(worldVariant(), '');
  assert.equal(worldVariant({ variant: 'canonical' }), 'canonical');
});

test('light mode keeps the heritage core and stays off unless asked for', () => {
  assert.equal(LITE, false);
  const q = world[0].q, at = r => Array.isArray(r.r?.[0]) ? r.r[0] : r.r || r.p;
  const kept = world.filter(r => r.k === 'b' && inLiteCore(at(r), q)).length, all = world.filter(r => r.k === 'b').length;
  assert.ok(kept > 20000 && kept < all * 0.3, `${kept} of ${all} buildings`);
  assert.ok(inLiteCore(TUGU_AT)); // Tugu
  assert.ok(inLiteCore([5110, 2750]) && inLiteCore([4650, 2920])); // Kraton, Taman Sari
  assert.ok(!inLiteCore([6715, -1650])); // UGM
  assert.ok(inLiteCore([3600, 1000, 8000, 1000])); // a road crossing the core
});

test('Kotagede: gates stand in wall openings, walls and graves keep clear of buildings, light mode covers it', () => {
  const q = world[0].q, area = LITE_AREAS.kotagede;
  const rings = world.filter(r => r.k === 'b').map(r => { const o = []; for (let i = 0; i < r.r[0].length; i += 2) o.push([r.r[0][i] * q, r.r[0][i + 1] * q]); return o; })
    .filter(r => r[0][0] > 8740 && r[0][0] < 9000 && r[0][1] > 5060 && r[0][1] < 5260);
  const within = (x, z) => rings.some(r => { let hit = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) hit = !hit; return hit; });
  assert.ok(rings.length > 80 && KG_WALLS.length > 15 && KG_GRAVES.length > 50 && KG_GATES.length === 4);
  for (const [ax, az, bx, bz] of [...KG_WALLS, ...KG_SCREENS]) for (let t = 0; t <= 1; t += 0.05) assert.ok(!within(ax + (bx - ax) * t, az + (bz - az) * t), `wall at ${ax},${az} runs through a building`);
  for (const g of [...KG_GRAVES, ...KG_POOL]) assert.ok(inside(...g) && !within(...g));
  for (const { p, n } of KG_GATES) {
    const near = Math.min(...KG_WALLS.map(([ax, az, bx, bz]) => { const L = (bx - ax) ** 2 + (bz - az) ** 2, t = Math.max(0, Math.min(1, ((p[0] - ax) * (bx - ax) + (p[1] - az) * (bz - az)) / L)); return Math.hypot(p[0] - ax - t * (bx - ax), p[1] - az - t * (bz - az)); }));
    assert.ok(near > 1.6 && near < 4, `${n}: nearest wall ${near.toFixed(1)} m away`);
  }
  for (const id of Object.keys(YOGYA_KOTAGEDE)) assert.ok(inLiteCore(world.find(r => r.id === id).r[0], q, area), id);
  assert.ok(!inLiteCore(TUGU_AT, 1, area));
});

test('railway: ramps are continuous, clear the streets below and leave level crossings on the ground', () => {
  const q = world[0].q;
  for (let x = X0; x < X1; x++) assert.ok(Math.abs(yogyaRailY(x + 1) - yogyaRailY(x)) < 0.07, `step in the track at ${x}`);
  for (const r of RAIL_RAMPS) {
    assert.ok(yogyaRailY(r.x0) >= 5 && yogyaRailY(r.x1) >= 5, r.n);
    assert.ok(yogyaRailY(r.from) < 0.01 && yogyaRailY(r.to) < 0.01, r.n);
  }
  for (const [n, x] of [['Jalan Haji Oemar Said Cokroaminoto', 4004], ['Jalan Ipda Tut Harsono', 8382]]) {
    assert.ok(world.some(r => r.k === 'r' && r.n === n), n);
    assert.equal(yogyaRailY(x), 0, n);
  }
  // Every OSM street bridge of the line lies on the level part of a ramp; the others only cross water.
  for (const r of world) if (r.k === 'l' && r.y) {
    const x = (r.p[0] + r.p.at(-2)) / 2 * q;
    assert.ok(yogyaRailY(x) > 5 || Math.abs(x - 4152) < 30 || Math.abs(x - 6952) < 30, `${r.id} at ${x}`);
  }
});

test('railway: corridors start and end on real tracks, avoid only real tracks and serve both stations', () => {
  const q = world[0].q, tracks = world.filter(r => r.k === 'l'), ids = new Set(tracks.map(r => r.id));
  const ends = tracks.flatMap(r => [[r.p[0] * q, r.p[1] * q], [r.p.at(-2) * q, r.p.at(-1) * q]]);
  for (const c of YOGYA_CORRIDORS) {
    for (const p of [c.a, c.b]) assert.ok(ends.some(e => Math.hypot(e[0] - p[0], e[1] - p[1]) < 1), `${c.name} ${p}`);
    for (const id of c.avoidIds) assert.ok(ids.has(id), id);
    assert.ok(YOGYA_RAIL_SERVICES[c.name], c.name);
  }
  const near = ([x, z]) => Math.min(...tracks.flatMap(r => r.p.slice(2).flatMap((_, i) => {
    if (i % 2) return [];
    const a = [r.p[i] * q, r.p[i + 1] * q], b = [r.p[i + 2] * q, r.p[i + 3] * q], dx = b[0] - a[0], dz = b[1] - a[1];
    const u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    return [Math.hypot(a[0] + u * dx - x, a[1] + u * dz - z)];
  })));
  for (const [n, p] of YOGYA_STATIONS) assert.ok(near(p) < 12, n);
  for (const [k, list] of Object.entries(PLATFORMS)) for (const [ax, az, bx, bz] of list) for (const t of [0.1, 0.3, 0.5, 0.7, 0.9])
    assert.ok(near([ax + (bx - ax) * t, az + (bz - az) * t]) > 1.6, `a platform column in ${k} stands on a track`);
});

test('station light mode holds Tugu, both stations and Kridosono', () => {
  const at = ([x, z]) => inLiteCore([x, z], 1, LITE_AREAS.stasiun);
  assert.ok(at(TUGU_AT) && YOGYA_STATIONS.every(s => at(s[1])) && KRIDO_RING.every(at));
});

test('Kridosono: wall and pitch are the OSM outlines', () => {
  const q = world[0].q, ring = id => { const r = world.find(a => a.id === id).r[0]; return r.flatMap((v, i) => i % 2 ? [] : [[v * q, r[i + 1] * q]]); };
  assert.deepEqual(KRIDO_RING, ring('w286234164'));
  assert.deepEqual(KRIDO_PITCH, ring('w1073644988'));
});
