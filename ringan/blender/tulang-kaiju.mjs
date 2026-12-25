/**
 * Writes the rest pose of the kaiju for Blender: node ringan/blender/tulang-kaiju.mjs <out.json>
 * The movement code in src/disaster/kaiju.js stays the owner of the skeleton; the sculpture is built around its joints.
 */
import fs from 'node:fs';
import { posisiDiam, rangkaKaiju } from '../src/kulit.js';
import { createKaiju } from '../../src/disaster/kaiju.js';

const u = { id: 1, seed: 1, events: 0, rand: () => 0, spec: { H: 1, speed: 1e-9, padR: 0.07, breathEvery: 1e9, lifetime: 1e9 }, scope: { trackGeometry: g => g, trackMaterial: m => m } };
const kosong = () => {}, T = { sim: { query: () => [], ledger: { entities: { get: () => null } }, time: 0 }, ctx: {}, ground: () => 0, height: () => 0, clamp: (x, z) => ({ x, z }), hit: kosong, dust: kosong, tremor: kosong, sweepStreet: kosong, fire: kosong, flash: kosong, strike: kosong, goal: (x, z) => ({ x, z: z + 1e6 }) };
const S = createKaiju(u, { x: 0, z: 0 }, T); for (let i = 0; i < 400; i++) S.step(0.05, i * 0.05); S.render(19.95);
const N = rangkaKaiju(S.root); posisiDiam(S.root, N);
fs.writeFileSync(process.argv[2], JSON.stringify(Object.fromEntries(Object.entries(N).map(([k, o]) => [k, o.matrixWorld.elements.map(v => +v.toFixed(5))]))));
for (const [k, o] of Object.entries(N)) console.log(k.padEnd(8), o.matrixWorld.elements.slice(12, 15).map(v => v.toFixed(3)).join(' '));
