import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';

// The city switch reads the address when it is first imported, so this file runs as a page on the Prambanan map.
globalThis.window = { location: { search: '?map=prambanan&lite=1' } };
const city = await import('../src/city.js');
const { mapSlab, mapXZ, YOGYA_MAPS } = await import('../src/data/yogya-maps.js');
const read = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const keys = Object.keys(YOGYA_MAPS).filter(k => k !== 'kota');

test('the address chooses a separate map, and the city keeps its own code path', () => {
  assert.equal(city.MAP, 'prambanan'); assert.ok(city.IS_YOGYA && !city.IS_KOTA);
  assert.equal(city.worldVariant(), 'yogya-prambanan'); assert.deepEqual(city.LITE_CORE, mapSlab('prambanan'));
});

test('every regency has places, and each place lies on its own map', () => {
  assert.deepEqual([...new Set(Object.values(YOGYA_MAPS).map(m => m.regency))].sort(), ['Bantul', 'Gunungkidul', 'Kota', 'Kulon Progo', 'Sleman']);
  for (const k of keys) {
    const [x0, z0, x1, z1] = mapSlab(k); assert.ok(x0 >= 750, `${k} reaches into Jakarta`); assert.ok([x0, z0, x1, z1].every(v => v % 2 === 0), k);
    for (const [name, lon, lat, zoom] of YOGYA_MAPS[k].places) { const [x, z] = mapXZ(k, lon, lat); assert.ok(x > x0 && x < x1 && z > z0 && z < z1, `${k}: ${name}`); assert.ok(zoom > 0, name); }
    for (const [lon, lat, r] of YOGYA_MAPS[k].tapak || []) { const [x, z] = mapXZ(k, lon, lat); assert.ok(r > 20 && x > x0 && x < x1 && z > z0 && z < z1, `${k}: grounds`); }
  }
});

test('every separate map has its data, hills where it asks for them and a coast where it has one', () => {
  for (const k of keys) {
    const pack = JSON.parse(gunzipSync(fs.readFileSync(new URL(`../public/data/yogya-${k}.json.gz`, import.meta.url)))), kinds = new Map(pack.map(q => [q.k, q])), m = YOGYA_MAPS[k];
    assert.ok(pack.some(q => q.k === 'b') && pack.some(q => q.k === 'r'), k);
    if (m.land) { const l = kinds.get('land'); assert.ok(l && l.d.length === l.w * l.h, `${k}: relief grid`); assert.equal(l.b.length % 6, 0); }
    if (m.sea) assert.ok(kinds.get('sea'), `${k}: coast`);
  }
});

test('the Places menu keeps the rest of the address and picks the light area that holds the place', async () => {
  const { placeUrl } = await import('../src/ui/places-menu.js'), q = s => new URLSearchParams(s);
  assert.equal(q(placeUrl('?dpr=1&map=baron', 'merapi', 2, false)).get('map'), 'merapi'); assert.equal(q(placeUrl('?dpr=1&map=baron', 'merapi', 2, false)).get('dpr'), '1');
  const zoo = YOGYA_MAPS.kota.places.findIndex(p => p[0] === 'Gembira Loka'), u = q(placeUrl('?map=baron&lite=1', 'kota', zoo, true));
  assert.equal(u.get('lite'), 'gembiraloka'); assert.equal(u.get('map'), null); assert.equal(q(placeUrl('?lite=ugm', 'baron', 0, true)).get('lite'), '1');
});

test('walkers get a region around the opening place, and none on a hill map', async () => {
  const { WALK_AREA, YOGYA_WALK } = await import('../src/data/yogya-walk.js'), { CERTIFIED_REGIONS, GAMBIR_BORDER_PORTALS, isPointInCertifiedRegion } = await import('../src/sim/pedestrian/spatial/regional-graph.js');
  assert.notEqual(WALK_AREA, 'Gambir'); assert.deepEqual(CERTIFIED_REGIONS.map(r => r.id), ['yogya_core']); assert.ok(YOGYA_WALK.walkers);
  assert.ok(isPointInCertifiedRegion(...mapXZ('prambanan', 110.4915, -7.752))); assert.ok(!isPointInCertifiedRegion(-42, -775), 'nobody walks at Monas');
  for (const p of [...GAMBIR_BORDER_PORTALS, ...YOGYA_WALK.spots]) assert.ok(isPointInCertifiedRegion(p.x, p.z), p.name);
});

test('raw binary files are not mistaken for damaged packs when the server has already unzipped them', () => {
  assert.match(read('src/workers/tile-decode.worker.js'), /expectGzip:\s*kind !== 'raw'/);
});

test('things, animals and plants are small, finite shapes that build the same every time', async () => {
  const { BENDA, HEWAN, ORANG } = await import('../src/world/landmarks/yogya/benda.js'), { TUMBUHAN } = await import('../src/world/landmarks/yogya/tetumbuhan.js');
  const all = { ...BENDA, ...HEWAN, ...TUMBUHAN, ...Object.fromEntries(ORANG.map((f, i) => [`orang${i}`, f])) }, seen = new Set();
  assert.ok(Object.keys(HEWAN).length >= 20 && ORANG.length >= 8);
  for (const [k, make] of Object.entries(all)) {
    const g = make(), p = g.attributes.position.array; assert.ok(p.length > 0 && p.every(Number.isFinite), k); assert.ok(g.attributes.color, `${k}: colours`);
    const tris = (g.index ? g.index.count : g.attributes.position.count) / 3; assert.ok(tris <= 2600, `${k}: ${tris} triangles`);
    assert.deepEqual(make().attributes.position.array, p, `${k} is not deterministic`); seen.add(`${p.length}:${p.slice(0, 60).join()}:${g.attributes.color.array.slice(0, 60).join()}`);
  }
  assert.equal(seen.size, Object.keys(all).length, 'two kinds share one look');
});

test('animals stay inside their enclosure and do not walk in line', async () => {
  const { dekatJalan, jalanSantai } = await import('../src/world/landmarks/yogya/fauna.js'), o = {}, X = [], Z = [];
  for (let i = 0; i < 12; i++) for (let t = 0; t < 400; t += 7) { jalanSantai([100, 50, 10, i * 9, 1, 0.5], i, t, o, () => 0); assert.ok(Math.hypot(o.x - 100, o.z - 50) < 10, 'left the enclosure'); X.push(o.x - 100); Z.push(o.z - 50); }
  const c = X.reduce((s, x, i) => s + x * Z[i], 0) / Math.sqrt(X.reduce((s, x) => s + x * x, 0) * Z.reduce((s, z) => s + z * z, 0)); assert.ok(Math.abs(c) < 0.35, `positions line up: ${c}`);
  const near = dekatJalan({ ROADS: [{ r: { w: 6 }, pl: { p: [[0, 0], [100, 0]] } }] }); assert.ok(near(50, 3)); assert.ok(!near(50, 14));
});

test('filling a coast row by row marks the same cells as testing every cell', async () => {
  const { ringCrossings } = await import('../src/core/math.js');
  const inRing = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [d, e] = r[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
  for (const key of ['baron', 'glagah']) {
    const pack = JSON.parse(gunzipSync(fs.readFileSync(new URL(`../public/data/yogya-${key}.json.gz`, import.meta.url)))), sea = pack.filter(q => q.k === 'a' || q.k === 'w').map(q => q.r?.[0]).filter(r => r?.length > 60).sort((a, b) => b.length - a.length)[0];
    const ring = Array.isArray(sea[0]) ? sea : sea.reduce((o, v, i) => (i % 2 ? o[o.length - 1].push(v) : o.push([v]), o), []); let cells = 0;
    const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    for (let r = 0; r < 60; r++) for (let z = z0 + (r + 0.5) * (z1 - z0) / 60, X = ringCrossings(ring, z), c = 0; c < 60; c++) { const x = x0 + (c + 0.5) * (x1 - x0) / 60, hit = inRing(x, z, ring); cells += hit; assert.equal(X.filter(v => v > x).length % 2 === 1, hit, `${key} ${x},${z}`); }
    assert.ok(cells > 100, key);
  }
});

test('nobody walks on a pond, and a street that crosses water stays open', async () => {
  const { createNavWorldTiles } = await import('../src/sim/nav-world-tiles.js'), { SURF_SOLID } = await import('../src/sim/pedestrian/contracts/states.js');
  const [x, z] = mapXZ('prambanan', 110.4915, -7.752), box = r => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
  const nav = WATERP => createNavWorldTiles({ REC: {}, ROADS: [], MODB: [], WATERP, pts2: p => p, state: {} });
  assert.notEqual(nav([]).sampleSurf(x, z), SURF_SOLID); assert.equal(nav([[box(12)]]).sampleSurf(x, z), SURF_SOLID, 'ground.js form, [outer, ...holes]');
  assert.notEqual(nav([[box(12)]]).sampleSurf(x + 40, z), SURF_SOLID);
  assert.match(read('src/sim/nav-world-tiles.js'), /_notStreet = cur => cur !== SURF_SIDEWALK && cur !== SURF_CROSSWALK && cur !== SURF_CARRIAGEWAY/);
});

test('the walled court of Prambanan is walkable inside, and its gates open the closed wall', async () => {
  const { createNavWorldTiles } = await import('../src/sim/nav-world-tiles.js'), { SURF_SOLID, SURF_SIDEWALK } = await import('../src/sim/pedestrian/contracts/states.js'), { YOGYA_WALK } = await import('../src/data/yogya-walk.js');
  const [{ box: [x0, z0, x1, z1], gates }] = YOGYA_WALK.courts, wall = [[x0 - 1, z0 - 1], [x1 + 1, z0 - 1], [x1 + 1, z1 + 1], [x0 - 1, z1 + 1], [x0 - 1, z0 - 1]];
  const nav = createNavWorldTiles({ REC: { f: [{ p: wall }] }, ROADS: [], MODB: [], WATERP: [], pts2: p => p, state: {} });
  assert.ok(nav.sampleSurf((x0 + x1) / 2, (z0 + z1) / 2) >= SURF_SIDEWALK); assert.equal(nav.sampleSurf(x1 + 1, z0 + 20), SURF_SOLID, 'the wall still blocks');
  assert.equal(gates.length, 4); for (const [x, z] of gates) assert.ok(nav.sampleSurf(x, z) >= SURF_SIDEWALK, `gate ${x},${z}`);
});
