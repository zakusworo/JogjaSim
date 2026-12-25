import * as THREE from 'three';
import { bahanLaut } from './bahan.js';

/** A piece of the southern sea around one body, out to the horizon; rings of the mesh grow with the distance. */
export class Laut {
  constructor(scene, x, y, z, H) {
    const N = 120, M = 74, p = [], I = []; for (let j = 0; j <= M; j++) { const r = 0.02 * H + 11600 * ((Math.exp(j / M * 6) - 1) / (Math.exp(6) - 1)); for (let i = 0; i < N; i++) { const a = (i + (j % 2) * 0.5) / N * 6.28319; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); } } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; I.push(a, b, a + N, b, b + N, a + N); } for (let i = 1; i < N - 1; i++) I.push(0, i + 1, i);
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); this.raga = new THREE.Vector4(x, z, 0.24 * H, 0); this.riak = new THREE.Vector2(0, 0.6 * H); this.m = new THREE.Mesh(g, bahanLaut({ uRaga: { value: this.raga }, uRiak: { value: this.riak } })); this.m.position.set(x, y, z); this.m.updateMatrixWorld(true); this.m.matrixAutoUpdate = false; this.m.frustumCulled = false; this.m.renderOrder = 40; this.scene = scene; this.y = y; scene.add(this.m);
  }
  /** `gunduk`: metres of water lifted over the body; `riak`: height of the rings it sends out. */
  atur(x, z, gunduk, riak) { this.raga.x = x; this.raga.y = z; this.raga.w = gunduk; this.riak.x = riak; }
  buang() { this.scene.remove(this.m); this.g.dispose(); this.m.material.dispose(); }
}
