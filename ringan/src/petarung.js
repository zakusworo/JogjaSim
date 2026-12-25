import * as THREE from 'three';
import { beam } from '../../src/disaster/roamer-mesh.js';
import { bahanAktor } from './bahan.js';
import { rangkaKaiju } from './kulit.js';
import { Z } from './zarah.js';

/** Fighters for ringan/src/laga.js. All share place, turn, tilt and push; each knows its own body. +z is forward, sizes are in heights H. */
const R3 = Math.random, TAU = 2 * Math.PI, jepit = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => { t = jepit(t); return t * t * (3 - 2 * t); }, beda = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), F = new THREE.Vector3(), K = new THREE.Vector3(), Uv = new THREE.Vector3(), Rv = new THREE.Vector3(), Wv = new THREE.Vector3(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ');

/** Pose between keys [second, changes, how]: "c" speeds up into a blow, "l" is even, otherwise it eases in and out. */
export function poseDi(kunci, t) {
  let p = null, w0 = 0; for (const [w, ubah, cara] of kunci) {
    const q = { ...p, ...ubah }; if (p && w >= t) { const u = jepit((t - w0) / (w - w0)), f = cara === 'c' ? u ** 2.4 : cara === 'l' ? u : ease(u), o = {}; for (const k in q) o[k] = Array.isArray(q[k]) ? q[k].map((v, i) => p[k][i] + (v - p[k][i]) * f) : p[k] + (q[k] - p[k]) * f; return o; } p = q; w0 = w;
  } return p;
}

export class Petarung {
  constructor(app, H, x, z) { Object.assign(this, { app, H, x, z, y: 0, yaw: 0, lx: 0, lz: 0, poros: 0.5, vx: 0, vz: 0, hp: 1, umur: 0, done: false, hadap: null, laju: 1, geser: 0 }); this.dasar = app.K.tinggi(x, z); this.goyang = 0; }
  /** Turned towards a point, at most `w` radians a second. */
  putar(x, z, dt, w = 1.5) { const d = beda(this.yaw, Math.atan2(x - this.x, z - this.z)); this.yaw += jepit(d, -w * dt, w * dt); return Math.abs(d); }
  dorong(dx, dz, v) { const l = Math.hypot(dx, dz) || 1; this.vx += dx / l * v; this.vz += dz / l * v; }
  step(dt) {
    this.umur += dt; const k = Math.exp(-3.2 * dt); this.x += this.vx * dt; this.z += this.vz * dt; this.vx *= k; this.vz *= k; const [X0, Z0, X1, Z1] = this.app.peta.slab; this.x = jepit(this.x, X0 + 40, X1 - 40); this.z = jepit(this.z, Z0 + 40, Z1 - 40);
    this.dasar += (this.app.K.tinggi(this.x, this.z) - this.dasar) * Math.min(1, dt * 3); if (this.hadap) this.putar(this.hadap.x, this.hadap.z, dt); this.goyang *= Math.exp(-4 * dt); this.gerak?.(dt);
  }
  /** Places the root: base, turn, and a tilt around a point at `poros` heights. */
  letak(root, skala) { const g = Math.sin(this.umur * 41) * this.goyang; E.set(this.lx, this.yaw, this.lz + g * 0.03, 'YXZ'); Q.setFromEuler(E); A.set(0, this.poros * this.H, 0); B.copy(A).applyQuaternion(Q); C.set(this.x + A.x - B.x, this.dasar + this.y + A.y - B.y, this.z + A.z - B.z); root.matrixAutoUpdate = false; root.matrix.compose(C, Q, K.setScalar(skala)); root.matrixWorldNeedsUpdate = true; }
  arahKe(o) { return Math.atan2(o.x - this.x, o.z - this.z); }
  jarak(o) { return Math.hypot(o.x - this.x, o.z - this.z); }
  get atas() { return this.dasar + this.y + this.H; }
  sembunyi(v = true) { this.root.visible = !v; this.hilang = v; }
}

const HITUNG_ROBOT = { tinjuKa: 0.5, tinjuKi: 0.48, tendang: 0.54, tebas: 0.6, pamungkas: 1.8, tangkis: 0.3, sinar: 0.95, lempar: 2.5, cabut: 0.6 }, BAGIAN = ['bahuKa', 'bahuKi', 'pahaKa', 'pahaKi', 'kepala', 'keris'];
/** The robot: mesh, rig and motions come from ringan/blender/robot.py. */
export class Robot extends Petarung {
  constructor(app, M, H, x, z, buang) {
    super(app, H, x, z); const { adegan, klip } = M.$; this.root = new THREE.Group(); this.root.add(adegan); this.mix = new THREE.AnimationMixer(adegan); this.aksi = {}; this.laju = Math.min(1.12, (74 / H) ** 0.3); this.tulang = {}; this.diam = {}; this.urai = {}; this.nama = null; this.daya = 1; this.arang = 0; this.pijarKeris = 1;
    for (const k of klip) { const T = k.tracks.filter(t => t.name.endsWith('.quaternion') || /^(akar|pinggul)\.position$/.test(t.name)); this.aksi[k.name] = this.mix.clipAction(new THREE.AnimationClip(k.name, k.duration, T)); }
    adegan.traverse(o => { if (o.isBone) { this.tulang[o.name] = o; this.diam[o.name] = (o.userData.diam ||= o.position.clone()).clone(); o.position.copy(this.diam[o.name]); } }); this.badan = adegan.getObjectByName('Jagabaya'); this.keris = adegan.getObjectByName('Keris'); const asal = this.badan.userData.asal ||= this.badan.material;
    this.m = bahanAktor(asal, { kulit: true, bias: H * 0.004, nyala: 3 }); this.mk = bahanAktor(asal, { kulit: true, bias: H * 0.004, nyala: 3 }); this.badan.material = this.m; this.keris.material = this.mk; for (const o of [this.badan, this.keris]) { o.frustumCulled = false; o.renderOrder = 7; o.visible = true; } this.keris.visible = false; this.badan.visible = true; this.diamKeris = (this.tulang.keris.userData.putarDiam ||= this.tulang.keris.quaternion.clone()).clone(); buang.push(this.m, this.mk, { dispose: () => { this.mix.stopAllAction(); this.mix.uncacheRoot(adegan); this.badan.material = this.keris.material = asal; this.root.remove(adegan); } });
    // Light left in the air by the blade: a strip through its last places
    this.nBuntut = 16; const g = this.buntutG = new THREE.BufferGeometry(), p = new Float32Array(this.nBuntut * 6), I = []; g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.nBuntut * 6), 3).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < this.nBuntut - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(I);
    this.buntut = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); this.buntut.frustumCulled = false; this.buntut.renderOrder = 57; this.buntut.layers.set(1); this.buntut.visible = false; this.jejak = []; buang.push(g, this.buntut.material); this.main('siaga', { ulang: true, campur: 0 });
  }
  main(nama, { ulang = false, campur = 0.16, laju = 1, mulai = 0 } = {}) { const a = this.aksi[nama], l = this.kini; if (l === a && ulang) { a.setEffectiveTimeScale(laju * this.laju); return a; } a.reset(); a.time = mulai; a.setLoop(ulang ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = true; a.setEffectiveTimeScale(laju * this.laju).setEffectiveWeight(1).play(); if (l && l !== a) { if (campur) { l.fadeOut(campur); a.fadeIn(campur); } else l.stop(); } this.kini = a; this.nama = nama; this.injakKe = 0; return a; }
  /** Seconds until the blow of a motion lands, and until the motion is over. */
  saat(nama) { return HITUNG_ROBOT[nama] / this.laju; }
  lama(nama) { return this.aksi[nama].getClip().duration / this.laju; }
  siaga() { this.main('siaga', { ulang: true, campur: 0.3 }); }
  jalan(maju, dt) { const v = 0.25 * this.H * this.laju * 1.25; if (this.nama !== 'jalan') this.main('jalan', { ulang: true, laju: 1.25, campur: 0.25 }); this.x += Math.sin(this.yaw) * v * maju * dt; this.z += Math.cos(this.yaw) * v * maju * dt; }
  gerak(dt) {
    this.mix.update(dt); if (this.nama === 'jalan') { const n = Math.floor(this.kini.time / 1.2); if (n !== this.injakKe) { this.injakKe = n; const s = n ? -1 : 1, c = Math.cos(this.yaw), w = Math.sin(this.yaw); this.injak?.(this.x + (s * 0.09 * c + 0.12 * w) * this.H, this.z + (-s * 0.09 * w + 0.12 * c) * this.H); } }
    const kedip = this.hp < 0.32 && this.daya > 0 ? (Math.sin(this.umur * 9) > 0 ? 1 : 0.25) : 1; this.m.uniforms.uNyala.value = 3 * this.daya * kedip + this.silau; this.silau *= Math.exp(-3 * dt); this.mk.uniforms.uNyala.value = 2.6 * this.pijarKeris * Math.max(0.1, this.daya); const c = 1 - 0.32 * (1 - this.hp) - 0.62 * this.arang; this.m.uniforms.uCorak.value.setRGB(c, c * (1 - 0.03 * this.arang), c * (1 - 0.06 * this.arang)); if (this.roket) this.api(dt);
  }
  silau = 0; kecil = 1;
  /** Flames under the boosters on the back. */
  api(dt) { this.sisaApi = Math.min(6, (this.sisaApi || 0) + dt * 90); for (; this.sisaApi >= 1; this.sisaApi--) { const s = R3() < 0.5 ? 1 : -1; A.set(s * 0.045, 0.63, -0.135).sub(B.set(0, 0.59, 0)); this.keDunia('dada', A); const g = this.H * 0.55; this.app.bencana.zarah.tambah(Z.api, A.x, A.y, A.z, -Math.sin(this.yaw) * g * 0.25 + (R3() - 0.5) * g * 0.1, -g, -Math.cos(this.yaw) * g * 0.25 + (R3() - 0.5) * g * 0.1, 0.3 + R3() * 0.16, this.H * 0.03, this.H * 0.012); } }
  /** A point given from the joint of a bone in the axes of the standing figure, moved to where the bone is now. */
  keDunia(k, v) { const b = this.tulang[k]; Q.copy(this.putarDiam(k)).invert(); return v.applyQuaternion(Q).applyMatrix4(b.matrixWorld); }
  putarDiam(k) { const D = this.tulang.akar.parent.userData.putar ||= {}; if (D[k]) return D[k]; const kerangka = this.badan.skeleton, i = kerangka.bones.indexOf(this.tulang[k]), m = M4.copy(kerangka.boneInverses[i]).invert(); return D[k] = new THREE.Quaternion().setFromRotationMatrix(m); }
  titik(k, o) { return this.tulang[k].getWorldPosition(o); }
  inti(o) { return this.keDunia('dada', o.set(0, 0.075, 0.12)); }
  pusat(o) { return this.keDunia('dada', o.set(0, 0.02, 0)); }
  ujung(o, k = 0.8) { return this.keDunia('keris', o.set(0, 0, k)); }
  render() {
    this.letak(this.root, this.H * this.kecil); this.root.updateMatrixWorld(true); for (const k of BAGIAN) { const u = this.urai[k], b = this.tulang[k]; b.position.copy(this.diam[k]); if (!u) { if (k === 'keris') b.quaternion.identity().copy(this.diamKeris); continue; } Q.identity(); for (let q = b.parent; q && q !== this.root; q = q.parent) Q.premultiply(q.quaternion);
      if (u.p) { A.fromArray(u.p).applyMatrix4(this.root.matrixWorld); b.parent.worldToLocal(A); b.position.copy(A); b.quaternion.copy(Q.invert()).multiply(u.q).multiply(this.putarDiam(k)); continue; } // the sword alone, placed in the frame of the figure
      b.position.add(A.fromArray(u).applyQuaternion(Q.invert())); if (u[3]) b.quaternion.premultiply(Q2.setFromAxisAngle(A.set(0.3, 1, 0.2).normalize(), u[3])); }
    this.root.updateMatrixWorld(true); if (!this.keris.visible || !this.tebasan) { this.jejak.length = 0; this.buntut.visible = false; return; } this.jejak.unshift([this.ujung(new THREE.Vector3(), 0.24), this.ujung(new THREE.Vector3(), 0.82)]); if (this.jejak.length > this.nBuntut) this.jejak.pop(); const p = this.buntutG.attributes.position, w = this.buntutG.attributes.color; for (let i = 0; i < this.nBuntut; i++) { const [a, b] = this.jejak[Math.min(i, this.jejak.length - 1)], k = (1 - i / (this.nBuntut - 1)) ** 1.6 * 0.9; p.setXYZ(i * 2, a.x, a.y, a.z); p.setXYZ(i * 2 + 1, b.x, b.y, b.z); w.setXYZ(i * 2, 0.02 * k, 0.12 * k, 0.24 * k); w.setXYZ(i * 2 + 1, 0.35 * k, 0.9 * k, 1.3 * k); } p.needsUpdate = w.needsUpdate = true; this.buntut.visible = this.jejak.length > 1;
  }
}

/** Feet that follow a body by themselves: one leaves the ground when it is too far from its place. */
class Kaki {
  constructor(n, rumah, { ambang, lama, angkat, injak }) { Object.assign(this, { rumah, ambang, lama, angkat, injak }); this.F = Array.from({ length: n }, (_, i) => { const [x, z] = rumah(i, 0, 0); return { x, z, fx: x, fz: z, k: 1, naik: 0 }; }); }
  maju(dt, vx, vz) { let terbang = null, jauh = null, d0 = 0; this.F.forEach((f, i) => { if (f.k < 1) terbang = i; else { const [x, z] = this.rumah(i, vx * this.lama * 0.5, vz * this.lama * 0.5), d = Math.hypot(x - f.x, z - f.z); if (d > d0) { d0 = d; jauh = i; } } }); if (terbang === null && d0 > this.ambang) { terbang = jauh; Object.assign(this.F[terbang], { k: 0, fx: this.F[terbang].x, fz: this.F[terbang].z }); } if (terbang === null) return; const f = this.F[terbang], [x, z] = this.rumah(terbang, vx * this.lama * 0.5, vz * this.lama * 0.5); f.k = Math.min(1, f.k + dt / this.lama); const e = ease(f.k); f.x = f.fx + (x - f.fx) * e; f.z = f.fz + (z - f.fz) * e; f.naik = Math.sin(Math.PI * f.k) * this.angkat; if (f.k >= 1) { f.naik = 0; this.injak?.(f.x, f.z); } }
  pindah() { this.F.forEach((f, i) => { [f.x, f.z] = this.rumah(i, 0, 0); f.k = 1; f.naik = 0; }); }
}

const DIAM = { by: 0, bx: 0, bw: 0, dada: [0.26, 0, 0], leher: [0.12, 0, 0], kepala: [-0.2, 0, 0], rahang: 0.06, ka: [-0.5, 0, 0.24, -0.75], ki: [-0.5, 0, 0.24, -0.75], ekor: [0, 0, 0] };
/** Moves of the kaiju: [length, moment of the blow, keys]. Angles in radians; arms are lift, swing, spread and elbow; tail is lift, sweep and bend. */
const KAIJU = {
  siaga: [2.6, 0, [[0, DIAM], [1.3, { dada: [0.3, 0.05, 0], kepala: [-0.24, -0.05, 0], ka: [-0.62, 0, 0.3, -0.85], ki: [-0.62, 0, 0.3, -0.85] }], [2.6, DIAM]]],
  auman: [3.4, 0.6, [[0, DIAM], [0.6, { dada: [0.02, 0, 0], leher: [-0.28, 0, 0], kepala: [-0.52, 0, 0], rahang: 0.6, ka: [-1.0, 0, 0.7, -0.6], ki: [-1.0, 0, 0.7, -0.6], ekor: [-0.05, 0.3, 0] }], [1.5, { kepala: [-0.5, 0.22, 0] }], [2.4, { kepala: [-0.5, -0.22, 0], rahang: 0.52 }], [3.4, DIAM]]],
  cakar: [1.35, 0.56, [[0, DIAM], [0.38, { by: -0.01, dada: [0.12, -0.62, 0.1], leher: [0.05, 0.3, 0], kepala: [-0.2, 0.3, 0], rahang: 0.35, ka: [-1.7, 0, 1.25, -0.5] }], [0.56, { by: -0.03, bx: 0.1, dada: [0.36, 0.62, -0.08], leher: [0.1, -0.3, 0], kepala: [-0.24, -0.3, 0], ka: [-1.5, -0.5, 0.15, -0.2] }, 'c'], [0.78, { ka: [-0.9, -0.9, 0, -0.4] }], [1.35, DIAM]]],
  ekor: [1.9, 1.0, [[0, DIAM], [0.42, { by: -0.035, bw: -0.75, dada: [0.34, -0.35, 0], kepala: [-0.2, -0.4, 0], ekor: [0.02, 0, -0.1] }], [1.0, { bw: 3.0, dada: [0.4, 0.3, 0], ekor: [0.09, 0, 0.13] }, 'c'], [1.3, { bw: 5.5, ekor: [0.06, 0, 0.1] }, 'l'], [1.9, { ...DIAM, bw: 6.2832 }]]],
  gigit: [1.4, 0.62, [[0, DIAM], [0.4, { by: -0.02, dada: [0.02, 0, 0], leher: [-0.35, 0, 0], kepala: [-0.1, 0, 0], rahang: 0.85, ka: [-1.2, 0, 0.6, -0.6], ki: [-1.2, 0, 0.6, -0.6] }], [0.62, { by: -0.04, bx: 0.16, dada: [0.5, 0, 0], leher: [0.42, 0, 0], kepala: [-0.42, 0, 0], rahang: 0.06, ka: [-1.4, 0, 0.1, -0.7], ki: [-1.4, 0, 0.1, -0.7] }, 'c'], [0.95, { kepala: [-0.42, 0.3, 0.2] }], [1.4, DIAM]]],
  seruduk: [1.7, 0.8, [[0, DIAM], [0.45, { by: -0.05, bx: 0.22, dada: [0.5, 0, 0], leher: [0.3, 0, 0], kepala: [0.1, 0, 0] }], [0.8, { by: -0.04, bx: 0.3, dada: [0.56, 0, 0], leher: [0.35, 0, 0], kepala: [0.3, 0, 0], ekor: [-0.06, 0, 0] }, 'l'], [1.05, { bx: 0.1, dada: [0.1, 0, 0], leher: [-0.1, 0, 0], kepala: [-0.4, 0, 0], rahang: 0.4 }], [1.7, DIAM]]],
  semburan: [4.4, 1.3, [[0, DIAM], [1.2, { by: 0.005, bx: -0.05, dada: [0.02, 0, 0], leher: [-0.2, 0, 0], kepala: [-0.1, 0, 0], rahang: 0.35, ka: [-0.8, 0, 0.6, -0.8], ki: [-0.8, 0, 0.6, -0.8] }], [1.4, { by: -0.015, bx: 0.03, dada: [0.24, 0, 0], leher: [0.28, 0, 0], kepala: [0.0, 0, 0], rahang: 0.95 }, 'c'], [2.4, { dada: [0.24, 0.06, 0] }], [3.6, { dada: [0.24, -0.06, 0] }], [4.4, DIAM]]],
  kena: [1.0, 0, [[0, DIAM], [0.12, { bx: -0.16, dada: [-0.05, 0.3, 0.1], leher: [-0.25, 0.2, 0], kepala: [-0.35, 0.35, 0.25], rahang: 0.5, ka: [-1.0, 0, 0.9, -0.4], ki: [-0.9, 0, 0.8, -0.4], ekor: [0, 0, 0.05] }, 'l'], [0.45, { bx: 0.03, dada: [0.4, 0.1, 0], kepala: [0, 0.1, 0] }], [1.0, DIAM]]],
  goyah: [2.4, 0, [[0, { ...DIAM, by: -0.03, dada: [0.5, 0.06, 0.05], leher: [0.35, 0, 0], kepala: [0.1, 0.1, 0.12], rahang: 0.3, ka: [-0.25, 0, 0.12, -0.35], ki: [-0.25, 0, 0.12, -0.35] }], [1.2, { by: -0.038, dada: [0.54, -0.06, -0.05], kepala: [0.14, -0.1, -0.1] }], [2.4, { by: -0.03, dada: [0.5, 0.06, 0.05], kepala: [0.1, 0.1, 0.12] }]]],
  tunduk: [3.4, 0, [[0, DIAM], [1.3, { by: -0.05, bx: 0.1, dada: [0.6, 0, 0], leher: [0.5, 0, 0], kepala: [0.32, 0, 0], rahang: 0, ka: [-0.4, 0, 0.12, -0.5], ki: [-0.4, 0, 0.12, -0.5] }], [2.4, {}], [3.4, DIAM]]],
  lontar: [1.2, 0, [[0, { ...DIAM, dada: [-0.1, 0.1, 0], leher: [-0.3, 0, 0], kepala: [-0.4, 0.2, 0], rahang: 0.6, ka: [-2.0, 0, 0.9, -0.3], ki: [-1.6, 0, 1.0, -0.3] }], [0.6, { ka: [-1.4, 0, 1.0, -0.6], ki: [-2.1, 0, 0.8, -0.3] }], [1.2, { ka: [-2.0, 0, 0.9, -0.3], ki: [-1.6, 0, 1.0, -0.3] }]]],
  pegang: [2.0, 0.6, [[0, DIAM], [0.6, { dada: [0.4, 0, 0], leher: [0.3, 0, 0], kepala: [-0.3, 0, 0], rahang: 0.3, ka: [-1.5, -0.2, 0.05, -0.3], ki: [-1.5, -0.2, 0.05, -0.3] }], [1.2, { by: 0.01, dada: [-0.05, 0, 0], leher: [-0.1, 0, 0], ka: [-2.3, -0.2, 0.05, -0.3], ki: [-2.3, -0.2, 0.05, -0.3] }], [2.0, {}]]],
}, ULANG = new Set(['siaga', 'goyah', 'lontar']);
const PINGGUL = 0.4, SETENGAH = 0.105, PAHA = 0.215, BETIS = 0.2;
/** The kaiju, moved joint by joint; its scene graph and skin are those of the disaster. */
export class Kaiju extends Petarung {
  constructor(app, S, m, H, panggung) {
    super(app, H, S.x, S.z); this.yaw = S.yaw; this.root = S.root; this.m = m; this.N = rangkaKaiju(S.root); this.badan = S.root.children[0]; this.sinar = S.root.children.find(c => c.userData.aim); S.root.children[S.root.children.indexOf(this.sinar) + 1].visible = false; panggung.add(this.sinar); this.sinar.visible = false; this.poros = 0.35; this.laju = Math.min(1.1, (70 / H) ** 0.25); this.main('siaga'); this.pose = poseDi(KAIJU.siaga[2], 0); this.lama0 = null; this.jenis = 'darat';
    this.kaki = new Kaki(2, (i, vx, vz) => { const s = i ? 1 : -1, c = Math.cos(this.yaw), w = Math.sin(this.yaw); return [this.x + s * SETENGAH * H * c + vx, this.z - s * SETENGAH * H * w + vz]; }, { ambang: 0.05 * H, lama: 0.46 / this.laju, angkat: 0.075 * H, injak: (x, z) => this.injak?.(x, z) }); this.px = this.x; this.pz = this.z;
  }
  roboh(k) { this.poros = 0; this.lx = -1.42 * k; this.y = 0.12 * this.H * k; }
  main(nama, laju = 1) { if (this.nama === nama && ULANG.has(nama)) return; this.dari = this.pose; this.nama = nama; this.t = 0; this.cepat = laju; }
  siaga() { this.main('siaga'); }
  goyah() { this.main('goyah'); }
  saat(n) { return KAIJU[n][1] / this.laju; }
  lama(n) { return KAIJU[n][0] / this.laju; }
  jalan(maju, dt) { const v = 0.3 * this.H * this.laju; if (this.nama !== 'siaga') this.main('siaga'); this.x += Math.sin(this.yaw) * v * maju * dt; this.z += Math.cos(this.yaw) * v * maju * dt; }
  gerak(dt) {
    this.t += dt * this.laju * this.cepat; const [L, , K] = KAIJU[this.nama], t = ULANG.has(this.nama) ? this.t % L : Math.min(L, this.t), p = poseDi(K, t), f = ease(this.t / 0.2); if (this.dari && f < 1) for (const k in p) p[k] = Array.isArray(p[k]) ? p[k].map((v, i) => this.dari[k][i] + (v - this.dari[k][i]) * f) : k === 'bw' ? p[k] : this.dari[k] + (p[k] - this.dari[k]) * f; else this.dari = null; this.pose = p; if (this.nama === 'ekor' && t >= L) this.main('siaga');
    const vx = (this.x - this.px) / Math.max(dt, 1e-3), vz = (this.z - this.pz) / Math.max(dt, 1e-3); this.px = this.x; this.pz = this.z; if (this.y < 0.02 * this.H && Math.abs(this.lx) + Math.abs(this.lz) < 0.2) this.kaki.maju(dt, vx, vz); else this.kaki.pindah(); this.m.uniforms.uNyala.value = this.pijar * (0.8 + 0.2 * Math.sin(this.umur * 2.1)) + this.silau; this.silau *= Math.exp(-3 * dt); this.arang = this.arang || 0; const c = 1 - 0.3 * (1 - this.hp) - 0.5 * this.arang; this.m.uniforms.uCorak.value.setRGB(c, c, c);
  }
  pijar = 2.4; silau = 0;
  render() {
    const { N, H, pose: p, umur: t } = this, a = (o, r) => o.rotation.set(r[0], r[1], r[2]), hy = (PINGGUL - 0.012 + p.by + 0.004 * Math.sin(t * 1.3)) * H; this.badan.position.set(0, hy, 0); this.badan.rotation.set(p.bx, p.bw, 0, 'YXZ'); a(N.dada, p.dada); a(N.leher, p.leher); a(N.kepala, p.kepala); N.rahang.rotation.x = p.rahang; for (const [k, s, l, h] of [['ki', -1, 'lenganKi', 'hastaKi'], ['ka', 1, 'lenganKa', 'hastaKa']]) { const q = p[k]; N[l].rotation.set(q[0] + 0.03 * Math.sin(t * 1.7 + s), s * q[1], s * q[2], 'ZYX'); N[h].rotation.x = q[3]; }
    for (let i = 0; N[`ekor${i}`]; i++) N[`ekor${i}`].rotation.set((i < 2 ? -0.17 : i < 5 ? -0.02 : 0.1) + p.ekor[0], (0.09 + p.ekor[1] * 0.3) * Math.sin(t * 1.4 - i * 0.55) + p.ekor[2], 0);
    const c = Math.cos(-this.yaw), s = Math.sin(-this.yaw), gantung = this.y > 0.02 * H; this.kaki.F.forEach((f, i) => { const q = i ? 1 : -1, dx = f.x - this.x, dz = f.z - this.z, lx = dx * c + dz * s, lz = -dx * s + dz * c, sw = Math.cos(p.bw), cw = Math.sin(p.bw), hx = q * SETENGAH * H; this.tungkai(i ? 'Ki' : 'Ka', hx * sw, hy, -hx * cw, gantung ? hx * 1.1 : lx * sw + lz * cw, gantung ? hy - 0.33 * H : f.naik + Math.max(-0.05 * H, this.app.K.tinggi(f.x, f.z) - this.dasar), gantung ? (0.05 + 0.04 * Math.sin(t * 5 + i * 3)) * H : lz * sw - lx * cw, p.bw, gantung ? 0.7 : 0.5 * Math.sin(Math.PI * (f.k < 1 ? f.k : 0))); });
    this.letak(this.root, 1);
  }
  /** Two-bone leg from hip to foot; the knee bends forward. */
  tungkai(k, hx, hy, hz, fx, fy, fz, yaw, angkat) {
    const { N, H } = this, a = PAHA * H, b = BETIS * H, tulang = (o, p, r) => { Uv.subVectors(p, r).normalize(); Rv.crossVectors(Uv, F).normalize(); Wv.crossVectors(Rv, Uv); M4.makeBasis(Rv, Uv, Wv); o.quaternion.setFromRotationMatrix(M4); o.position.addVectors(p, r).multiplyScalar(0.5); }; A.set(hx, hy, hz); C.set(fx, fy + 0.055 * H, fz); B.subVectors(C, A); const d = Math.min(B.length(), (a + b) * 0.998); B.normalize(); C.copy(A).addScaledVector(B, d);
    const q = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - q * q)); F.set(Math.sin(yaw), 0, Math.cos(yaw)); F.addScaledVector(B, -F.dot(B)).normalize(); K.copy(A).addScaledVector(B, q).addScaledVector(F, h); tulang(N[`paha${k}`], A, K); tulang(N[`betis${k}`], K, C); const o = N[`telapak${k}`]; o.position.set(C.x, C.y - 0.055 * H, C.z); o.rotation.set(angkat, yaw, 0, 'YXZ');
  }
  pusat(o) { return this.N.dada.localToWorld(o.set(0, 0.09 * this.H, 0)); }
  mulut(o) { return this.N.rahang.localToWorld(o.set(0, 0.004 * this.H, 0.12 * this.H)); }
}

/** The tripod: a hull on three legs that place themselves. It faces an opponent with the gap between two legs. */
const SELA = Math.PI / 3;
export class Tripod extends Petarung {
  constructor(app, S, m, H, panggung) { super(app, H, S.x, S.z); this.S = S; this.root = S.root; this.m = m; this.sinar = S.ray; panggung.add(S.ray); S.ray.visible = false; this.tinggi = 0.72; this.jenis = 'darat'; this.poros = 0; this.laju = 1; this.tusuk = null; this.mx = this.mz = 0; this.rebah = 0; this.kaki = new Kaki(3, (i, vx, vz) => { const a = this.yaw + SELA + i * 2.0944, r = (0.32 + 0.14 * this.rebah) * H; return [this.x + Math.sin(a) * r + vx, this.z + Math.cos(a) * r + vz]; }, { ambang: 0.07 * H, lama: 0.5, angkat: 0.12 * H, injak: (x, z) => this.injak?.(x, z) }); this.px = this.x; this.pz = this.z; }
  roboh(k) { this.rebah = k; }
  main() {} siaga() { this.lemah = 0; } goyah() { this.lemah = 1; } saat(n) { return { tusuk: 0.8, tabrak: 0.8 }[n]; } lama(n) { return { tusuk: 1.7, tabrak: 1.7 }[n]; }
  jalan(maju, dt) { const v = 0.24 * this.H; this.x += Math.sin(this.yaw) * v * maju * dt; this.z += Math.cos(this.yaw) * v * maju * dt; }
  gerak(dt) { const vx = (this.x - this.px) / Math.max(dt, 1e-3), vz = (this.z - this.pz) / Math.max(dt, 1e-3); this.px = this.x; this.pz = this.z; if (this.y < 0.02 * this.H && this.rebah < 0.5) this.kaki.maju(dt, vx, vz); else this.kaki.pindah(); this.mx += (jepit((vx * Math.sin(this.yaw) + vz * Math.cos(this.yaw)) / this.H, -0.5, 0.5) * 0.4 - this.mx) * Math.min(1, dt * 4); this.m.uniforms.uNyala.value = 3 * (this.lemah ? 0.5 + 0.5 * Math.sign(Math.sin(this.umur * 13)) : 1) + this.silau; this.silau *= Math.exp(-3 * dt); const c = 1 - 0.35 * (1 - this.hp); this.m.uniforms.uCorak.value.setRGB(c, c, c); }
  silau = 0; lemah = 0;
  render() { const { H, umur: t } = this, by = this.dasar + this.y + (this.tinggi - 0.05 * this.lemah + 0.008 * Math.sin(t * 1.3)) * H * (1 - 0.86 * this.rebah), g = Math.sin(t * 37) * this.goyang * 0.12, L = this.kaki.F.map((f, i) => { const o = this.tusuk?.i === i ? this.tusuk : null, y = this.app.K.tinggi(f.x, f.z) + this.y + f.naik; return o ? [f.x + (o.x - f.x) * o.k, y + (o.y - y) * o.k + Math.sin(Math.PI * o.k) * 0.1 * H, f.z + (o.z - f.z) * o.k] : this.y > 0.02 * H ? [this.x + (f.x - this.x) * 0.7, y, this.z + (f.z - this.z) * 0.7] : [f.x, y, f.z]; }); this.S.rangkai(this.x, by, this.z, this.yaw + SELA, 0.05 + this.mx + this.lx + g, this.lz + Math.sin(t * 0.9) * 0.03 + 0.5 * this.rebah + this.lemah * 0.08 * Math.sin(t * 3), L, this.silau > 0.5 ? 1.8 : 1, this.yaw); }
  pusat(o) { return o.copy(this.S.badan.position); }
  mulut(o) { return o.set(0, 0, 0.14 * this.H).applyQuaternion(this.S.badan.quaternion).add(this.S.badan.position); }
  get atas() { return this.dasar + this.y + this.tinggi * 1.15 * this.H; }
}

/** One saucer: it flies to `tuju` and leans into its turns. */
export class Kapal extends Petarung {
  constructor(app, S, m, R, panggung) { super(app, R * 0.6, S.x, S.z); this.R = R; this.root = S.root; this.hull = S.root.children.filter(o => !o.isMesh)[0]; this.m = m; this.kerucut = this.hull.children.find(o => o.material?.uniforms?.uW); this.sinar = S.root.children.find(c => c.userData.aim); this.bintik = S.root.children[S.root.children.indexOf(this.sinar) + 1]; this.bintik.visible = false; panggung.add(this.sinar); this.sinar.visible = false; this.y = S.y ? S.y - this.dasar : 420; this.tuju = null; this.vy = 0; this.sx = this.sz = 0; this.cepat = 1.6; this.spin = R3() * 6; this.jenis = 'udara'; this.poros = 0; this.miringX = this.miringZ = 0; }
  main() {} jalan() {} siaga() { this.lemah = 0; } goyah() { this.lemah = 1; }
  roboh(k) { if (k && this.y0 === undefined) { this.y0 = this.y; this.tuju = null; } this.y = this.y0 * (1 - k) + 0.2 * this.R * k; this.lz = 0.4 * k; if (!k) this.y0 = undefined; }
  gerak(dt) { this.spin += dt * (this.R > 60 ? 0.09 : 1.1) * (this.liar || 1); if (this.tuju) { const [x, y, z] = this.tuju, k = Math.min(1, dt * this.cepat * 1.4), c = this.cepat; this.sx += ((x - this.x) * c - this.sx) * k; this.sz += ((z - this.z) * c - this.sz) * k; this.vy += ((y - this.y) * c - this.vy) * k; this.x += this.sx * dt; this.z += this.sz * dt; this.y += this.vy * dt; } const w = 1 / (this.R * 4); this.miringX += (jepit(this.sz * w, -0.5, 0.5) - this.miringX) * Math.min(1, dt * 3); this.miringZ += (jepit(-this.sx * w, -0.5, 0.5) - this.miringZ) * Math.min(1, dt * 3); this.m.uniforms.uNyala.value = (this.R > 60 ? 3.2 : 2.4) * (this.lemah ? 0.4 + 0.6 * (Math.sin(this.umur * 17) > 0) : 1) + this.silau; this.silau *= Math.exp(-3 * dt); }
  silau = 0;
  render() { const g = Math.sin(this.umur * 39) * this.goyang * 0.14; this.hull.position.set(this.x, this.dasar + this.y + Math.sin(this.umur * 1.4) * this.R * 0.03, this.z); this.hull.rotation.set(this.miringX + this.lx + g, 0, this.miringZ + this.lz, 'YXZ'); this.hull.rotateY(this.spin); const h = Math.max(1, this.y - 0.14 * this.R); if (this.kerucut) { this.kerucut.visible = !!this.sorot; this.kerucut.position.y = -0.14 * this.R; this.kerucut.scale.set(0.6 * this.R, h, 0.6 * this.R); } }
  pusat(o) { return o.copy(this.hull.position); }
  mulut(o) { return o.set(this.x, this.dasar + this.y - 0.16 * this.R, this.z); }
  get atas() { return this.dasar + this.y + this.R * 0.4; }
}
export const buatSinar = (panggung, buang, warna, r) => { const b = beam({ trackGeometry: g => (buang.push(g), g), trackMaterial: m => (buang.push(m), m) }, warna, r); b.traverse(o => { if (o.isMesh) { o.layers.set(1); o.renderOrder = 60; } }); b.visible = false; panggung.add(b); return b; };
export { beda, ease, jepit, TAU };
