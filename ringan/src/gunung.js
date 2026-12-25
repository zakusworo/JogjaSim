import * as THREE from 'three';
import { bahanPolos } from './udara.js';
import { Z, Zarah } from './zarah.js';

const KX = 110290, KZ = 110594, SAMAR = new THREE.Vector3(), hx = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
/** Summits north of the city: [name, lon, lat, metres above sea level, radius over which the slope falls by 1/e]. Rounded published values; the slope is a fitted curve, not survey data. */
const PUNCAK = [['Merapi', 110.4461, -7.5407, 2910, 5000], ['Merbabu', 110.44, -7.455, 3145, 5600]];

/**
 * Merapi and Merbabu on the northern horizon, 28 km from Tugu. They are drawn close to the camera and shrunk by the same
 * factor, so they keep the true direction and size without a far plane of 40 km.
 */
export class Gunung {
  constructor(app) {
    this.app = app; const P = app.peta, [, lat0] = P.asal; this.daftar = PUNCAK.map(([n, lon, lat, h, r]) => ({ n, x: (lon - P.asal[0]) * KX, z: -(lat - lat0) * KZ, h, r })); const [X0, Z0, X1, Z1] = P.slab; this.jarak = Math.hypot(this.daftar[0].x - (X0 + X1) / 2, this.daftar[0].z - (Z0 + Z1) / 2); this.on = this.jarak > 14000; const p = [], c = [], sisi = [], O = this.daftar[0];
    for (const g of this.daftar) { const N = 72, M = 18, t = (i, j) => { const a = i % N / N * 6.283, q = (j / M) ** 1.7 * 15500, alur = 1 + 0.16 * Math.sin(a * 11 + hx(g.h) * 9) * Math.min(1, q / 2500) + 0.1 * Math.sin(a * 23 + 2), y = Math.max(-300, (g.h - 90) * Math.exp(-q / g.r * alur) - 160 * (j / M) ** 2 - (j < 1 ? 60 : 0) - (g.n === 'Merapi' && Math.cos(a - 1.1) > 0.7 && j < 4 ? 130 : 0)); return [g.x - O.x + Math.cos(a) * q, y, g.z - O.z + Math.sin(a) * q]; }; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = [t(i, j), t(i + 1, j), t(i + 1, j + 1), t(i, j + 1)], w = j < 5 ? [0.46, 0.44, 0.43] : j < 10 ? [0.33, 0.38, 0.3] : [0.27, 0.36, 0.23]; sisi.push([Math.min(q[0][2], q[2][2]) + (g.n === 'Merapi' ? 1e6 : 0), q, w]); } }
    sisi.sort((a, b) => a[0] - b[0]); for (const [, q, w] of sisi) for (const k of [0, 1, 2, 0, 2, 3]) { p.push(...q[k]); c.push(...w); } // no depth is written, so the far side must be drawn first; the city always lies to the south
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); this.uS = { value: 1 }; const m = bahanPolos({ depthWrite: false }); m.uniforms = { ...m.uniforms, uS: this.uS }; m.vertexShader = m.vertexShader.replace('out float vD;', 'out float vD; uniform float uS;').replace('vD = length(v.xyz);', 'vD = length(v.xyz) / uS * .5;'); this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.matrixAutoUpdate = false; this.m.renderOrder = 9; this.m.visible = false; app.M.scene.add(this.m); this.kolom = 0; this.abu = 0; this.letus = null;
  }
  /** The mountain in the scaled frame of this camera. */
  letak(cam) { const O = this.daftar[0], s = this.s = Math.min(0.9, cam.far * 0.6 / (this.jarak + 16000)); this.uS.value = s; SAMAR.set(O.x, 0, O.z).sub(cam.position).multiplyScalar(s).add(cam.position); this.m.matrix.makeScale(s, s, s).setPosition(SAMAR); this.m.matrixWorld.copy(this.m.matrix); if (this.asap) { this.asap.m.matrixAutoUpdate = false; this.asap.m.matrix.copy(this.m.matrix); this.asap.m.matrixWorld.copy(this.m.matrix); } }
  /** Turns the view towards the summit. */
  hadapi() { if (!this.on) return; const { K } = this.app, O = this.daftar[0]; K.pergi({ yaw: Math.atan2(K.now.x - O.x, K.now.z - O.z), pitch: 0.075, d: Math.max(K.to.d, 1500) }); }
  meletus(v) { this.letus = v ? { t: 0, sisa: 0 } : null; if (v && !this.asap) { this.asap = new Zarah(this.app.M.scene, 620); this.asap.m.renderOrder = 9.5; this.asap.m.material.depthTest = false; } if (!v) this.asap?.kosong(); }
  /** Ash column above the summit; ash reaches the city about a quarter of a minute later in this shortened time. */
  maju(dt, angin) {
    this.m.visible = this.on && !this.app.K.rata; if (this.m.visible) this.letak(this.app.K.c); if (this.asap) { this.asap.uAngin.value.set(angin[0] * 14, 42 + angin[1] * 6); this.asap.maju(dt); if (!this.m.visible) this.asap.m.visible = false; }
    const L = this.letus; if (!L) { this.abu = Math.max(0, this.abu - dt * 0.12); return; } L.t += dt; const k = L.t < 95 ? 1 : Math.max(0, 1 - (L.t - 95) / 25); this.abu = Math.min(0.86, Math.max(0, L.t - 14) / 70); L.sisa += dt * 6.5 * k; while (L.sisa > 1) { L.sisa--; const a = Math.random() * 6.283, r = Math.random() * 260; this.asap.tambah(Z.abu, Math.cos(a) * r, this.daftar[0].h - 200, Math.sin(a) * r, Math.cos(a) * 40, 230 + Math.random() * 270, Math.sin(a) * 40, 60 + Math.random() * 30, 330, 1500 + Math.random() * 1500); }
  }
}
