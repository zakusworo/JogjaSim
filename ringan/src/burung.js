import * as THREE from 'three';
import { bahanBurung } from './bahan.js';

/**
 * A flock over the busiest place of the map. A bird is a body, a tail and two wings with an elbow, at the size of a
 * pigeon (span 0.65 m); path, wing beat and glide are computed in the vertex shader. Species and number are invented.
 */
const N = 34, acak = n => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };
/** Rings of the body from beak to tail: [forward, radius, height]. */
const BADAN = [[0.175, 0.002, 0.012], [0.15, 0.02, 0.018], [0.12, 0.027, 0.02], [0.085, 0.03, 0.01], [0.04, 0.047, 0], [-0.03, 0.046, 0], [-0.1, 0.026, 0.004], [-0.145, 0.012, 0.006]];
/** Wing: [distance from the body, front edge, back edge]; the elbow is at the third row. */
const SAYAP = [[0.03, 0.062, -0.06], [0.09, 0.082, -0.066], [0.15, 0.078, -0.062], [0.23, 0.05, -0.058], [0.29, 0.008, -0.062], [0.325, -0.045, -0.07]];
/** Triangles as [right, up, forward, tone]; tone 0 body, 1 wing, 2 wing tip and tail band, 3 beak. */
export function bentukBurung() {
  const o = [], sudut = 6, cincin = ([z, r, y]) => Array.from({ length: sudut }, (e, i) => { const a = i / sudut * 6.28318; return [Math.cos(a) * r, y + Math.sin(a) * r * 0.9, z]; });
  for (let k = 1; k < BADAN.length; k++) { const a = cincin(BADAN[k - 1]), b = cincin(BADAN[k]), t = k === 1 ? 3 : 0; for (let i = 0; i < sudut; i++) { const j = (i + 1) % sudut; o.push([...a[i], t], [...b[i], t], [...b[j], t], [...a[i], t], [...b[j], t], [...a[j], t]); } }
  for (const s of [-1, 1]) {
    o.push([0, 0.006, -0.12, 1], [s * 0.022, 0.006, -0.125, 1], [s * 0.05, 0.004, -0.215, 2], [0, 0.006, -0.12, 1], [s * 0.05, 0.004, -0.215, 2], [0, 0.008, -0.225, 2]);
    for (let k = 1; k < SAYAP.length; k++) { const [x0, a0, b0] = SAYAP[k - 1], [x1, a1, b1] = SAYAP[k], t0 = k > 3 ? 2 : 1, t1 = k > 2 ? 2 : 1; o.push([s * x0, 0.02, a0, t0], [s * x1, 0.02, a1, t1], [s * x1, 0.014, b1, t1], [s * x0, 0.02, a0, t0], [s * x1, 0.014, b1, t1], [s * x0, 0.014, b0, t0]); }
  }
  return o;
}

export class Burung {
  constructor(scene) {
    const b = bentukBurung(), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.flat(), 4)); g.instanceCount = N;
    g.setAttribute('s', new THREE.InstancedBufferAttribute(Float32Array.from({ length: N * 4 }, (e, i) => acak((i >> 2) + (i & 3) * 60)), 4)); this.uB = { value: new THREE.Vector4() };
    const m = this.mesh = new THREE.Mesh(g, bahanBurung(this.uB)); m.frustumCulled = false; m.visible = false; m.renderOrder = 7; scene.add(m);
  }
  /** Circles around (x, z) within r metres, about y above the ground. */
  di(x, y, z, r) { this.uB.value.set(x, y, z, r); }
}
