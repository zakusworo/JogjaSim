import * as THREE from 'three';
import { beam } from '../../src/disaster/roamer-mesh.js';
import { bahanAktor } from './bahan.js';
import { Raga } from './raga.js';
import { Z } from './zarah.js';

/** Fighters for ringan/src/laga.js. All share place, turn, tilt and push; each knows its own body. +z is forward, sizes are in heights H. */
const R3 = Math.random, TAU = 2 * Math.PI, jepit = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => { t = jepit(t); return t * t * (3 - 2 * t); }, beda = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), K = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ');

export class Petarung {
  constructor(app, H, x, z) { Object.assign(this, { app, H, x, z, y: 0, yaw: 0, lx: 0, lz: 0, poros: 0.5, vx: 0, vz: 0, hp: 1, umur: 0, done: false, hadap: null, laju: 1, wy: 0, luar: null }); this.dasar = app.K.tinggi(x, z); this.goyang = 0; }
  /** Turns towards a point, at most `w` radians a second, gaining and losing speed on the way. */
  putar(x, z, dt, w = 1.5) { const d = beda(this.yaw, Math.atan2(x - this.x, z - this.z)); this.wy += (jepit(d * 3.4, -w, w) - this.wy) * (1 - Math.exp(-dt * 9)); this.yaw += this.wy * dt; return Math.abs(d); }
  dorong(dx, dz, v) { const l = Math.hypot(dx, dz) || 1; this.vx += dx / l * v; this.vz += dz / l * v; }
  step(dt) {
    this.umur += dt; const k = Math.exp(-3.2 * dt); this.x += this.vx * dt; this.z += this.vz * dt; this.vx *= k; this.vz *= k; if (!this.luar) { const [X0, Z0, X1, Z1] = this.app.peta.slab; this.x = jepit(this.x, X0 + 40, X1 - 40); this.z = jepit(this.z, Z0 + 40, Z1 - 40); }
    this.dasar += (this.app.K.tinggi(this.x, this.z) - this.dasar) * Math.min(1, dt * 3); if (this.hadap) this.putar(this.hadap.x, this.hadap.z, dt); else this.wy = 0; this.goyang *= Math.exp(-4 * dt); this.gerak?.(dt);
  }
  arahKe(o) { return Math.atan2(o.x - this.x, o.z - this.z); }
  jarak(o) { return Math.hypot(o.x - this.x, o.z - this.z); }
  get atas() { return this.dasar + this.y + this.H; }
  sembunyi(v = true) { this.root.visible = !v; this.hilang = v; }
}

/** A fighter with a rigged body (raga.js). */
class Bertulang extends Petarung {
  /** `langkah`: metres per height the walk covers in a second at its own speed. */
  tubuh(model, opsi, langkah) { this.raga = new Raga(model, opsi); this.root = new THREE.Group(); this.root.add(this.raga.akar); this.raga.injak = (x, z) => this.injak?.(x, z); this.langkah = langkah; this.gas = this.mau = 0; this.sisa = 0; this.pijar = 1; this.W = { q: new THREE.Quaternion(), tinggi: (x, z) => this.app.K.tinggi(x, z) - this.dasar - this.y }; this.main('siaga', { ulang: true, campur: 0 }); }
  /** A new motion ends the walk that led to it. */
  main(nama, o) { if (nama !== 'jalan') this.mau = 0; this.raga.main(nama, typeof o === 'number' ? { laju: o } : o); }
  get nama() { return this.raga.nama; }
  /** Trembling of the body, from 0 to 1; it dies down by itself. */
  get goyang() { return this.raga?.getar || 0; }
  set goyang(v) { if (this.raga) this.raga.getar = v; }
  /** Seconds until the blow of a motion lands, and until the motion is over. */
  saat(nama) { return this.SAAT[nama] / this.laju; }
  lama(nama) { return this.raga.panjang(nama) / this.laju; }
  siaga() { this.main('siaga', { ulang: true, campur: 0.4 }); }
  /** Puts the fighter somewhere else at once, without steps in between. */
  pindah(x, z, yaw) { Object.assign(this, { x, z, yaw, wy: 0, gas: 0, vx: 0, vz: 0 }); this.dasar = this.app.K.tinggi(x, z); this.raga.lompat(); }
  goyah() { this.main(this.raga.D.G.goyah ? 'goyah' : 'siaga', { ulang: true, campur: 0.5 }); }
  /** Walks while it is called; 1 is a brisk walk, less than 0 walks backwards. */
  jalan(maju) { this.mau = maju; }
  gerak(dt) {
    this.gas += (this.mau - this.gas) * (1 - Math.exp(-dt * (this.mau ? 4 : 9))); if (this.mau && this.nama !== 'jalan') this.main('jalan', { ulang: true, campur: 0.4 }); if (Math.abs(this.gas) > 0.01) { const v = this.langkah * this.H * this.laju * this.gas * dt; this.x += Math.sin(this.yaw) * v; this.z += Math.cos(this.yaw) * v; } if (this.nama === 'jalan') { this.raga.cepat = this.gas; if (!this.mau && Math.abs(this.gas) < 0.06) this.siaga(); } this.mau = 0;
    this.raga.maju(dt * (this.tepat ? 1 : this.laju)); this.sisa += dt;
  }
  render() {
    const { W, H } = this; E.set(this.lx, this.yaw, this.lz, 'YXZ'); W.q.setFromEuler(E); A.set(0, this.poros * H, 0); B.copy(A).applyQuaternion(W.q); W.x = this.x + A.x - B.x; W.y = this.dasar + this.y + A.y - B.y; W.z = this.z + A.z - B.z; W.arah = this.yaw; W.s = H * (this.kecil || 1); W.tempo = this.laju; W.kokoh = Math.abs(this.y) < 0.02 * H && Math.abs(this.lx) + Math.abs(this.lz) < 0.15; const l = this.hadap && this.MELIRIK.has(this.nama) ? this.hadap : null; this.raga.lihat = l && { x: l.x, y: l.atas ? l.atas - 0.15 * (l.H || H) : W.y + 0.8 * H, z: l.z }; this.raga.pasang(this.sisa, W); this.sisa = 0;
  }
  /** Lands on its feet: the knees give way. */
  mendarat(k = 1) { this.y = 0; this.raga.tindih(k); }
  keDunia(k, v) { return this.raga.keDunia(k, v); }
  titik(k, o) { return this.raga.tulang(k).getWorldPosition(o); }
  pusat(o) { return this.keDunia('dada', o.set(0, 0.03, 0)); }
}

const BAGIAN = ['bahuKa', 'bahuKi', 'pahaKa', 'pahaKi', 'kepala', 'keris'];
/** The robot: mesh, rig and motions come from ringan/blender/robot.py. */
export class Robot extends Bertulang {
  SAAT = { tinjuKa: 0.5, tinjuKi: 0.48, siku: 0.5, tendang: 0.54, sapuan: 0.78, tebas: 0.6, tebasBalik: 0.48, putar: 0.82, pamungkas: 1.8, tangkis: 0.2, hindar: 0.36, sinar: 0.95, lempar: 2.5, cabut: 0.55 }; MELIRIK = new Set(['siaga', 'jalan', 'melayang', 'tangkis']);
  constructor(app, M, H, x, z, buang) {
    super(app, H, x, z); this.laju = Math.min(1.12, (74 / H) ** 0.3); this.tubuh(M.$, { berhenti: ['lutut', 'rebah', 'menang', 'sedekap', 'salam', 'jatuh', 'pamungkas', 'gabung', 'terjang'], bebas: ['gabung', 'terbang', 'melayang', 'terjang', 'terangkat'], lentur: { perut: 0.3, dada: 0.45, leher: 0.3, kepala: 0.45, lenganKa: -0.35, lenganKi: -0.35 } }, 0.25); this.urai = {}; this.daya = 1; this.arang = 0; this.pijarKeris = 1; const { adegan } = M.$, ambil = k => adegan.getObjectByName(k);
    this.badan = ambil('Jagabaya'); this.keris = ambil('Keris'); this.mesin = ambil('Mesin'); const L = [this.badan, this.keris, this.mesin], asal = L.map(o => o.userData.asal ||= o.material); [this.m, this.mk, this.mm] = asal.map(a => bahanAktor(a, { kulit: true, bias: H * 0.004, nyala: 3 })); L.forEach((o, i) => { o.material = [this.m, this.mk, this.mm][i]; o.frustumCulled = false; o.renderOrder = 7; }); this.badan.visible = true; this.keris.visible = this.mesin.visible = false; buang.push(this.m, this.mk, this.mm, { dispose: () => { L.forEach((o, i) => { o.material = asal[i]; }); this.raga.akar.remove(adegan); } });
    // Light left in the air by the blade: a strip through its last places
    this.nBuntut = 16; const g = this.buntutG = new THREE.BufferGeometry(), p = new Float32Array(this.nBuntut * 6), I = []; g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.nBuntut * 6), 3).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < this.nBuntut - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(I);
    this.buntut = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); this.buntut.frustumCulled = false; this.buntut.renderOrder = 57; this.buntut.layers.set(1); this.buntut.visible = false; this.jejak = []; buang.push(g, this.buntut.material);
  }
  gerak(dt) {
    super.gerak(dt); this.mesin.visible = this.nama === 'gabung' && !this.hilang; this.mm.uniforms.uNyala.value = 3 + this.silau;
    const kedip = this.hp < 0.32 && this.daya > 0 ? (Math.sin(this.umur * 9) > 0 ? 1 : 0.25) : 1; this.m.uniforms.uNyala.value = 3 * this.daya * kedip + this.silau; this.silau *= Math.exp(-3 * dt); this.mk.uniforms.uNyala.value = 2.6 * this.pijarKeris * Math.max(0.1, this.daya); const c = 1 - 0.32 * (1 - this.hp) - 0.62 * this.arang; this.m.uniforms.uCorak.value.setRGB(c, c * (1 - 0.03 * this.arang), c * (1 - 0.06 * this.arang)); if (this.roket) this.api(dt);
  }
  silau = 0; kecil = 1;
  /** Flames under the boosters on the back. */
  api(dt) { this.sisaApi = Math.min(6, (this.sisaApi || 0) + dt * 90); for (; this.sisaApi >= 1; this.sisaApi--) { const s = R3() < 0.5 ? 1 : -1; A.set(s * 0.045, 0.63, -0.135).sub(B.set(0, 0.59, 0)); this.keDunia('dada', A); const g = this.H * 0.55; this.app.bencana.zarah.tambah(Z.api, A.x, A.y, A.z, -Math.sin(this.yaw) * g * 0.25 + (R3() - 0.5) * g * 0.1, -g, -Math.cos(this.yaw) * g * 0.25 + (R3() - 0.5) * g * 0.1, 0.3 + R3() * 0.16, this.H * 0.03, this.H * 0.012); } }
  inti(o) { return this.keDunia('dada', o.set(0, 0.075, 0.12)); }
  ujung(o, k = 0.8) { return this.keDunia('keris', o.set(0, 0, k)); }
  /** `urai` moves single parts away from the figure: [x, y, z, turn] in its own frame, or a place { p, q } for the sword alone. */
  render() {
    const { raga, urai } = this, D = raga.D; for (const f of raga.kaki) f.mati = !!urai['paha' + f.k]; super.render(); let ada = false; for (const k of BAGIAN) { const u = urai[k]; if (!u) continue; ada = true; const i = D.no.get(k), b = D.T[i]; Q.identity(); for (let q = D.induk[i]; q >= 0; q = D.induk[q]) Q.premultiply(D.T[q].quaternion);
      if (u.p) { A.fromArray(u.p).applyMatrix4(raga.akar.matrixWorld); b.parent.worldToLocal(A); b.position.copy(A); b.quaternion.copy(Q.invert()).multiply(u.q).multiply(D.dunia[i]); continue; }
      b.position.add(A.fromArray(u).applyQuaternion(Q.invert())); if (u[3]) b.quaternion.premultiply(Q2.setFromAxisAngle(A.set(0.3, 1, 0.2).normalize(), u[3])); }
    if (ada) raga.akar.updateMatrixWorld(true);
    if (!this.keris.visible || !this.tebasan) { this.jejak.length = 0; this.buntut.visible = false; return; } this.jejak.unshift([this.ujung(new THREE.Vector3(), 0.24), this.ujung(new THREE.Vector3(), 0.82)]); if (this.jejak.length > this.nBuntut) this.jejak.pop(); const p = this.buntutG.attributes.position, w = this.buntutG.attributes.color; for (let i = 0; i < this.nBuntut; i++) { const [a, b] = this.jejak[Math.min(i, this.jejak.length - 1)], k = (1 - i / (this.nBuntut - 1)) ** 1.6 * 0.9; p.setXYZ(i * 2, a.x, a.y, a.z); p.setXYZ(i * 2 + 1, b.x, b.y, b.z); w.setXYZ(i * 2, 0.02 * k, 0.12 * k, 0.24 * k); w.setXYZ(i * 2 + 1, 0.35 * k, 0.9 * k, 1.3 * k); } p.needsUpdate = w.needsUpdate = true; this.buntut.visible = this.jejak.length > 1;
  }
}

/** Feet that follow a body by themselves: one leaves the ground when it is too far from its place. */
class Kaki {
  constructor(n, rumah, { ambang, lama, angkat, injak }) { Object.assign(this, { rumah, ambang, lama, angkat, injak }); this.F = Array.from({ length: n }, (_, i) => { const [x, z] = rumah(i, 0, 0); return { x, z, fx: x, fz: z, k: 1, naik: 0 }; }); }
  maju(dt, vx, vz) { let terbang = null, jauh = null, d0 = 0; this.F.forEach((f, i) => { if (f.k < 1) terbang = i; else { const [x, z] = this.rumah(i, vx * this.lama * 0.5, vz * this.lama * 0.5), d = Math.hypot(x - f.x, z - f.z); if (d > d0) { d0 = d; jauh = i; } } }); if (terbang === null && d0 > this.ambang) { terbang = jauh; Object.assign(this.F[terbang], { k: 0, fx: this.F[terbang].x, fz: this.F[terbang].z }); } if (terbang === null) return; const f = this.F[terbang], [x, z] = this.rumah(terbang, vx * this.lama * 0.5, vz * this.lama * 0.5); f.k = Math.min(1, f.k + dt / this.lama); const e = ease(f.k); f.x = f.fx + (x - f.fx) * e; f.z = f.fz + (z - f.fz) * e; f.naik = Math.sin(Math.PI * f.k) * this.angkat; if (f.k >= 1) { f.naik = 0; this.injak?.(f.x, f.z); } }
  pindah() { this.F.forEach((f, i) => { [f.x, f.z] = this.rumah(i, 0, 0); f.k = 1; f.naik = 0; }); }
}

/** The kaiju: sculpture from ringan/blender/kaiju.py, rig and motions from ringan/blender/gerak_kaiju.py. */
export class Kaiju extends Bertulang {
  SAAT = { auman: 0.85, cakar: 0.56, cakarKi: 0.56, ekor: 1.02, gigit: 0.6, seruduk: 0.8, semburan: 1.3, pegang: 0.6, jatuh: 1.02, muncul: 0.9 }; MELIRIK = new Set(['siaga', 'jalan', 'semburan', 'goyah']); jenis = 'darat';
  constructor(app, M, H, x, z, buang, titan = false) {
    super(app, H, x, z); this.laju = Math.min(1.1, (70 / H) ** 0.25); this.tubuh(M.$, { berhenti: ['jatuh', 'pegang', 'meringkuk'], bebas: ['meringkuk', 'lontar'], lentur: { perut: 0.25, dada: 0.3, punggung: 0.25, leher1: 0.25, leher2: 0.25, kepala: 0.3, lenganKa: -0.3, lenganKi: -0.3 }, leher: ['leher1', 'leher2', 'kepala'], ekor: Array.from({ length: 12 }, (_, i) => `ekor${i}`) }, 0.29); const { adegan } = M.$, badan = this.badan = adegan.getObjectByName('Kaiju'), asal = badan.userData.asal ||= badan.material; this.terang = titan ? 3.4 : 2.6; this.dasarWarna = titan ? [0.888, 0.871, 0.905] : [1, 1, 1];
    this.m = badan.material = bahanAktor(asal, { kulit: true, bias: H * 0.006, nyala: this.terang }); badan.frustumCulled = false; badan.renderOrder = 7; buang.push(this.m, { dispose: () => { badan.material = asal; this.raga.akar.remove(adegan); } });
    // The straight ray stays as an unseen cone that gives the flames their depth in the lens; ringan/src/bencana.js draws the fire along it
    const catat = { trackGeometry: g => (buang.push(g), g), trackMaterial: m => (buang.push(m), m) }, sinar = this.sinar = beam(catat, 0xff6a1c, 0.024 * H), [inti, tepi] = sinar.children; inti.geometry = catat.trackGeometry(new THREE.CylinderGeometry(0.06 * H, 0.014 * H, 1, 14, 1, true).translate(0, 0.5, 0)); inti.scale.set(1, 1, 1); inti.renderOrder = 60; tepi.visible = false; Object.assign(inti.material, { colorWrite: false, depthWrite: true }); this.root.add(sinar);
  }
  gerak(dt) { super.gerak(dt); this.m.uniforms.uNyala.value = this.terang * this.pijar * (0.84 + 0.16 * Math.sin(this.umur * 2.1)) + this.silau; this.silau *= Math.exp(-3 * dt); const c = (1 - 0.3 * (1 - this.hp)) ** 2.2, [r, g, b] = this.dasarWarna; this.m.uniforms.uCorak.value.setRGB(r * c, g * c, b * c); }
  silau = 0;
  /** Alone in the city it acts by itself: `otak` (kaiju.js) decides every step, `tembak` is where its breath goes. */
  step(dt) { this.tembak = null; this.otak?.(dt); super.step(dt); }
  render() { super.render(); this.napas = null; if (!this.otak) return; this.sinar.visible = false; if (this.tembak) { this.sinar.userData.aim(this.mulut(A), this.tembak, this.tembak.k); this.napas = this.sinar.visible ? this.sinar : null; } }
  mulut(o) { return this.keDunia('kepala', o.set(0, 0.0, 0.115)); }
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
