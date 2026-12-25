/**
 * Writes the rest pose of the kaiju for Blender: node ringan/blender/tulang-kaiju.mjs <out.json>
 * The movement code in src/disaster/kaiju.js stays the owner of the skeleton; the sculpture is built around its joints.
 */
import fs from 'node:fs';
import { createKaiju } from '../../src/disaster/kaiju.js';

/** Joints of the walking giant by name, found in the node tree that src/disaster/kaiju.js builds. */
function rangkaKaiju(root) {
  const G = o => o.children.filter(c => !c.isMesh), [badan, ...sisa] = G(root), pinggul = G(badan)[0], [dada, ekor0] = G(pinggul), [leher, lenganKi, lenganKa] = G(dada), kepala = G(leher)[0], rahang = G(kepala)[0], N = { pinggul, dada, leher, kepala, rahang, lenganKi, hastaKi: G(lenganKi)[0], lenganKa, hastaKa: G(lenganKa)[0] };
  sisa.slice(0, 6).forEach((o, i) => { N[['pahaKa', 'betisKa', 'telapakKa', 'pahaKi', 'betisKi', 'telapakKi'][i]] = o; }); for (let o = ekor0, i = 0; o; o = G(o)[0]) N[`ekor${i++}`] = o; return N;
}
/** The pose the sculpture was made in: standing, looking ahead, tail straight. */
function posisiDiam(root, N) {
  for (const [k, r] of [['dada', [0.26, 0, 0]], ['leher', [0.12, 0, 0]], ['kepala', [-0.2, 0, 0]], ['rahang', [0, 0, 0]], ['lenganKi', [-0.5, 0, -0.24]], ['lenganKa', [-0.5, 0, 0.24]], ['hastaKi', [-0.75, 0, 0]], ['hastaKa', [-0.75, 0, 0]]]) N[k].rotation.set(...r);
  for (let i = 0; N[`ekor${i}`]; i++) N[`ekor${i}`].rotation.y = 0; root.updateMatrixWorld(true);
}

const u = { id: 1, seed: 1, events: 0, rand: () => 0, spec: { H: 1, speed: 1e-9, padR: 0.07, breathEvery: 1e9, lifetime: 1e9 }, scope: { trackGeometry: g => g, trackMaterial: m => m } };
const kosong = () => {}, T = { sim: { query: () => [], ledger: { entities: { get: () => null } }, time: 0 }, ctx: {}, ground: () => 0, height: () => 0, clamp: (x, z) => ({ x, z }), hit: kosong, dust: kosong, tremor: kosong, sweepStreet: kosong, fire: kosong, flash: kosong, strike: kosong, goal: (x, z) => ({ x, z: z + 1e6 }) };
const S = createKaiju(u, { x: 0, z: 0 }, T); for (let i = 0; i < 400; i++) S.step(0.05, i * 0.05); S.render(19.95);
const N = rangkaKaiju(S.root); posisiDiam(S.root, N);
fs.writeFileSync(process.argv[2], JSON.stringify(Object.fromEntries(Object.entries(N).map(([k, o]) => [k, o.matrixWorld.elements.map(v => +v.toFixed(5))]))));
for (const [k, o] of Object.entries(N)) console.log(k.padEnd(8), o.matrixWorld.elements.slice(12, 15).map(v => v.toFixed(3)).join(' '));
