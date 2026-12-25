/**
 * Detailed vehicles for close views, reduced from the JakSim models to one small file: node ringan/bake/kendaraan.mjs
 * Writes ringan/public/peta/kendaraan.bin.gz. Vertices carry a packed normal in the three bytes after their kind.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as THREE from 'three';
import { buildVehicleGeometries } from '../../src/sim/traffic-models.js';
import { JENIS, pack } from './jala.mjs';

export const SATUAN = 0.0005; // metres per unit of a position
const colorize = (g, f) => { const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const c = f(p.getX(i), p.getY(i), p.getZ(i), i); a.set(Array.isArray(c) ? c : [c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const fillAttr = (g, n, s, v) => { const c = g.attributes.position.count, a = new Float32Array(c * s); for (let i = 0; i < c; i++) a.set(v, i * s); g.setAttribute(n, new THREE.BufferAttribute(a, s)); return g; };
const PAKAI = { mobil: 'car', suv: 'suv', hatch: 'hatch', mewah: 'mpvLux', sedan: 'sedan', pikap: 'pickup', truk: 'truckBak', motor: 'moto', matik: 'motoMaxi', bonceng: 'motoPillion', ojol: 'motoOjol', parkirMotor: '_motoParkedBox', parkirMotorDekat: 'motoParked', parkirMobil: '_carFar', parkirSuv: '_suvFar', parkirHatch: '_hatchFar' };
const JAKET = { motor: [0x2b, 0x3c, 0x50], matik: [0x5a, 0x37, 0x31], bonceng: [0x3b, 0x48, 0x39] }; // the paint of the vehicle colours the helmet, not the jacket
export function kendaraan() {
  const G = buildVehicleGeometries({ colorize, fillAttr }), s8 = v => Math.round(255 * Math.min(1, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)), out = {};
  for (const [n, dari] of Object.entries(PAKAI)) {
    const g = G[dari]; if (!g) throw new Error(`no vehicle model ${dari}`); const a = g.attributes, P = [], L = [], I = [], id = new Map(), m = g.index ? g.index.count : a.position.count;
    for (let i = 0; i < m; i++) { const v = g.index ? g.index.getX(i) : i, li = a.aLight?.getX(v) || 0, tinggi = a.position.array[v * 3 + 1], jaket = JAKET[n] && tinggi > 0.86 && tinggi < 1.42 && Math.abs(a.position.array[v * 3]) < 0.6, cat = a.aPaint?.getX(v) > 0.5 && !jaket, bajuCat = a.aPaint?.getX(v) > 0.5 && jaket, mat = a.aMatId?.getX(v) || 0, k = li > 0.5 ? JENIS.lampu : cat ? 19 : mat === 1 ? JENIS.kaca : JENIS.polos, p = [0, 1, 2].map(q => Math.round(a.position.array[v * 3 + q] / SATUAN)), N = [0, 1, 2].map(q => Math.round((a.normal.array[v * 3 + q] * 0.5 + 0.5) * 254) + 1), c = bajuCat ? JAKET[n] : [0, 1, 2].map(q => s8(a.color.array[v * a.color.itemSize + q])), key = [...p, ...c, k, ...N].join(); let e = id.get(key); if (e === undefined) { id.set(key, e = P.length / 4); P.push(...p, 0); L.push(...c, 255, k, ...N); } I.push(e); }
    out[n] = { P: Int16Array.from(P), L: Uint8Array.from(L), I: Uint16Array.from(I) };
  }
  return out;
}
if (process.argv[1]?.endsWith('kendaraan.mjs')) { const K = kendaraan(), buf = [], daftar = {}; for (const [n, { P, L, I }] of Object.entries(K)) { daftar[n] = { n: P.length / 4, i: I.length, b: buf.length }; buf.push(P, L, I); } const z = gzipSync(pack({ satuan: SATUAN, daftar }, buf), { level: 9 }); mkdirSync(new URL('../public/peta/', import.meta.url), { recursive: true }); writeFileSync(new URL('../public/peta/kendaraan.bin.gz', import.meta.url), z); console.log(Object.entries(daftar).map(([n, d]) => `${n} ${d.i / 3}`).join(', '), `| ${(z.length / 1e3).toFixed(0)} kB`); }
