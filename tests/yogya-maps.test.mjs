import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';

// src/city.js reads the address when it is first imported, so this file runs as a page on the Prambanan map.
globalThis.window = { location: { search: '?map=prambanan' } };
const city = await import('../src/city.js');
const { mapSlab, mapXZ, YOGYA_MAPS } = await import('../src/data/yogya-maps.js');
const keys = Object.keys(YOGYA_MAPS).filter(k => k !== 'kota');

test('the address chooses a separate map', () => { assert.equal(city.MAP, 'prambanan'); assert.ok(!city.IS_KOTA); });

test('every regency has places, and each place lies on its own map', () => {
  assert.deepEqual([...new Set(Object.values(YOGYA_MAPS).map(m => m.regency))].sort(), ['Bantul', 'Gunungkidul', 'Kota', 'Kulon Progo', 'Sleman']);
  for (const k of keys) {
    const [x0, z0, x1, z1] = mapSlab(k); assert.ok([x0, z0, x1, z1].every(v => v % 2 === 0), k);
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
