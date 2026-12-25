import * as THREE from 'three';

/**
 * Body of a figure rigged in Blender: plays its motions and adds what a recorded motion cannot know. A new motion takes
 * over the speed of the last one, feet stay where they were put down, a blow runs through the spine, the head follows
 * the opponent and the tail follows the hips. Lengths are in heights of the figure; +z is forward.
 */
const jepit = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), beda = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), halus = u => u * u * (3 - 2 * u), V3 = () => new THREE.Vector3(), Q4 = () => new THREE.Quaternion();
const SISI = ['Ka', 'Ki'], TEGAK = new THREE.Vector3(0, 1, 0), A = V3(), B = V3(), C = V3(), K = V3(), U = V3(), F = V3(), T = V3(), N = V3(), q0 = Q4(), q1 = Q4(), q2 = Q4(), q3 = Q4(), qp = Q4();
/** Rotation vector of a quaternion, by the short way, and back. */
const catat = (q, o, i) => { const s = q.w < 0 ? -1 : 1, l = Math.hypot(q.x, q.y, q.z), k = l < 1e-6 ? 2 * s : s * 2 * Math.atan2(l, s * q.w) / l; o[i] = q.x * k; o[i + 1] = q.y * k; o[i + 2] = q.z * k; };
const putaran = (x, y, z, q) => { const l = Math.hypot(x, y, z), k = l < 1e-6 ? 0.5 : Math.sin(l / 2) / l; return q.set(x * k, y * k, z * k, Math.cos(l / 2)); };

/** Rest pose and motions of a file, prepared once. */
function siap({ adegan, klip }) {
  if (adegan.userData.siap) return adegan.userData.siap; const T = []; adegan.traverse(o => { if (o.isBone) T.push(o); }); const no = new Map(T.map((b, i) => [b.name, i])), induk = T.map(b => no.get(b.parent.name) ?? -1), q = T.map(b => b.quaternion.clone()), p = T.map(b => b.position.clone()), dunia = [], letak = [];
  T.forEach((_, i) => { const j = induk[i]; dunia[i] = j < 0 ? q[i].clone() : dunia[j].clone().multiply(q[i]); letak[i] = j < 0 ? p[i].clone() : p[i].clone().applyQuaternion(dunia[j]).add(letak[j]); });
  const G = {}; for (const k of klip) { const g = G[k.name] = { L: k.duration, R: [], P: [], S: [] }; for (const t of k.tracks) { const [nama, sifat] = t.name.split('.'), i = no.get(nama); if (i === undefined) continue; if (sifat === 'quaternion') { g.R.push([i, t.createInterpolant(new Float32Array(4))]); continue; } const diam = sifat === 'position' ? p[i].toArray() : [1, 1, 1]; if (t.values.some((v, j) => Math.abs(v - diam[j % 3]) > 3e-4)) g[sifat === 'position' ? 'P' : 'S'].push([i, t.createInterpolant(new Float32Array(3))]); } }
  return adegan.userData.siap = { T, no, induk, q, p, dunia, letak, G };
}

export class Raga {
  /** `berhenti`: motions that hold their last picture; all others run on into the stance. `lentur`: share of a shove for each joint of the spine. */
  constructor(model, { berhenti = [], lentur = {}, ekor = [], leher = ['leher', 'kepala'], ambang = 0.062, bebas = [] } = {}) {
    const D = this.D = siap(model), n = this.n = D.T.length; this.akar = new THREE.Group(); this.akar.matrixAutoUpdate = false; this.akar.add(model.adegan); this.berhenti = new Set(berhenti); this.lepasKaki = new Set(bebas); this.ambang = ambang; this.lentur = Object.entries(lentur).map(([k, v]) => [D.no.get(k), v]); this.ekor = ekor.map(k => D.no.get(k)); this.leher = leher.map(k => D.no.get(k));
    this.Q = new Float32Array(n * 4); this.P = new Float32Array(n * 3); this.S = new Float32Array(n).fill(1); this.Qo = new Float32Array(n * 4); this.Ql = new Float32Array(n * 4); this.Po = new Float32Array(n * 3); this.x0 = new Float32Array(n * 6); this.x1 = new Float32Array(n * 6); this.to = 1e3; this.lam = 15; this.dtl = 0; this.ada = false;
    this.nama = null; this.t = 0; this.laju = 1; this.cepat = 1; this.ulang = false; this.tahan = null; this.beku = false; this.pg = V3(); this.vg = V3(); this.pk = V3(); this.vk = V3(); this.getar = 0; this.umur = 0; this.turun = 0; this.tekan = 0; this.vt = 0; this.mata = [0, 0]; this.lihat = null; this.arahEkor = null; this.vx = this.vz = 0;
    this.kaki = SISI.map(k => { const i = ['akar', 'pinggul', 'paha' + k, 'betis' + k, 'telapak' + k, 'ujung' + k].map(q => D.no.get(q)); return { k, i, a: D.p[i[3]].length(), b: D.p[i[4]].length(), jari: D.letak[i[5]].y, maju: new THREE.Vector3(0, 0, 1).applyQuaternion(D.dunia[i[4]].clone().invert()), pos: V3(), q: Q4(), arah: 0, o: V3(), oy: 0, qo: Q4(), kunci: false, L: V3(), Ly: 0, langkah: 0, dari: V3(), dariY: 0, udara: 1, mati: false, klip: V3(), klipQ: Q4(), klipY: 0 }; });
  }
  tulang(k) { return this.D.T[this.D.no.get(k)]; }
  panjang(k) { return this.D.G[k].L; }
  /** Starts a motion. `campur`: seconds until the last one is forgotten. `tahan`: [from, to] is played to and fro until `lepas`. */
  main(nama, { ulang = false, campur = 0.3, laju = 1, mulai = 0, tahan = null } = {}) {
    if (!this.D.G[nama]) throw new Error(`no motion ${nama}`); if (ulang && this.ulang && this.nama === nama) { this.laju = laju; return; } this.nama = nama; this.klip = this.D.G[nama]; this.t = mulai; this.ulang = ulang; this.laju = laju; this.cepat = 1; this.tahan = tahan; this.beku = false; this.campur = campur; this.baru = true;
  }
  /** Forgets where the feet and the tail were, after a cut. */
  lompat() { this.lalu = null; this.sudahTapak = this.kini = false; this.vx = this.vz = this.va = 0; this.arahEkor = null; for (const f of this.kaki) { f.kunci = false; f.langkah = 0; } }
  lepas() { this.tahan = null; this.laju = Math.abs(this.laju); }
  /** A push in a direction of the world, felt by the spine; 1 is a hard blow. */
  dorong(x, z, k = 1) { const l = Math.hypot(x, z) || 1, a = this.arah || 0, s = Math.sin(a), c = Math.cos(a), lx = (x * c - z * s) / l, lz = (x * s + z * c) / l; this.vg.x += lz * 3.4 * k; this.vg.z -= lx * 3.4 * k; this.vg.y += (lx * 1.6 + (Math.random() - 0.5) * 1.4) * k; }
  /** The body sinks into its knees, as after a landing. */
  tindih(k = 1) { this.vt -= 0.62 * k; }
  maju(dt) {
    this.umur += dt; if (this.beku) return; const { L } = this.klip; let t = this.t + dt * this.laju * this.cepat; if (this.ulang) t = ((t % L) + L) % L; else if (this.tahan && t > this.tahan[1]) { t = this.tahan[1]; this.laju = -Math.abs(this.laju); } else if (this.tahan && this.laju < 0 && t < this.tahan[0]) { t = this.tahan[0]; this.laju = Math.abs(this.laju); } else if (t >= L && !this.berhenti.has(this.nama)) { this.main('siaga', { ulang: true, campur: 0.35 }); return; } this.t = jepit(t, 0, L);
  }
  contoh(k, t) { const { Q, P, S, D } = this; for (let i = 0; i < this.n; i++) { D.p[i].toArray(P, i * 3); S[i] = 1; } for (const [i, f] of k.R) Q.set(f.evaluate(t), i * 4); for (const [i, f] of k.P) P.set(f.evaluate(t), i * 3); for (const [i, f] of k.S) S[i] = f.evaluate(t)[0]; }
  /** Difference between the picture shown last and the new motion, with its speed; it fades without a jump in either. */
  sambung() {
    const { n, Q, P, Qo, Ql, Po, x0, x1 } = this, lam = this.lam = 4.74 / Math.max(0.02, this.campur), g = 1 / 60, w = new Float32Array(3), Qn = Q.slice(), r = this.ulang || this.t + g < this.klip.L ? this.laju * this.cepat : 0; this.to = 0; const P0 = P.slice(); this.contoh(this.klip, r ? jepit(this.t + g * Math.sign(r), 0, this.klip.L) : this.t);
    for (let i = 0; i < n; i++) { const a = i * 4, b = i * 6; q0.fromArray(Qn, a).invert(); q1.fromArray(Qo, a).multiply(q0); catat(q1, x0, b); if (this.dtl > 0) { q2.fromArray(Ql, a).invert(); catat(q1.fromArray(Qo, a).multiply(q2), w, 0); } else w.fill(0); const v = [w[0] / (this.dtl || 1), w[1] / (this.dtl || 1), w[2] / (this.dtl || 1)]; catat(q1.fromArray(Q, a).multiply(q0), w, 0); const besar = 3 + 1.4 * lam * Math.hypot(x0[b], x0[b + 1], x0[b + 2]); for (let j = 0; j < 3; j++) { x1[b + j] = jepit(v[j] - w[j] / g * Math.abs(r), -besar, besar) + lam * x0[b + j]; x0[b + 3 + j] = Po[i * 3 + j] - P0[i * 3 + j]; x1[b + 3 + j] = lam * x0[b + 3 + j]; } }
    Q.set(Qn); P.set(P0); this.contoh(this.klip, this.t);
  }
  putarW(i, o) { const { T, induk } = this.D; o.copy(T[i].quaternion); for (let p = induk[i]; p >= 0; p = induk[p]) o.premultiply(T[p].quaternion); return o.premultiply(this.qw).normalize(); }
  indukW(i, o) { const p = this.D.induk[i]; return p < 0 ? o.copy(this.qw) : this.putarW(p, o); }
  /** Turns a joint around an axis of the world. */
  tambahW(i, d) { this.indukW(i, qp); q3.copy(qp).invert().multiply(d).multiply(qp); this.D.T[i].quaternion.premultiply(q3).normalize(); }
  /** Places the body: W has x, y, z of its foot, turn q and arah, size s, `kokoh` if it may stand, and tinggi(x, z) above its ground. */
  pasang(dt, W) {
    const { n, D, Q, P, S, Qo, Ql, Po, x0, x1 } = this, { T } = D, bebas = this.lepasKaki.has(this.nama); this.qw = W.q; this.arah = W.arah; this.s = W.s; if (dt > 0) { const k = 1 - Math.exp(-dt * 10), l = this.lalu; if (l) { this.vx += ((W.x - l[0]) / dt - this.vx) * k; this.vz += ((W.z - l[1]) / dt - this.vz) * k; } this.lalu = [W.x, W.z]; }
    this.contoh(this.klip, this.t); const baru = this.baru; if (baru) { this.baru = false; if (this.ada && this.campur) this.sambung(); else this.to = 1e3; } this.to += dt; const e = Math.exp(-this.lam * this.to), hidup = this.lam * this.to < 10; if (dt > 0) { Ql.set(Qo); this.dtl = dt; }
    for (let i = 0; i < n; i++) { const b = i * 6, t = this.to, o = T[i]; q0.fromArray(Q, i * 4); o.position.fromArray(P, i * 3); if (hidup) { q0.premultiply(putaran((x0[b] + x1[b] * t) * e, (x0[b + 1] + x1[b + 1] * t) * e, (x0[b + 2] + x1[b + 2] * t) * e, q1)); o.position.x += (x0[b + 3] + x1[b + 3] * t) * e; o.position.y += (x0[b + 4] + x1[b + 4] * t) * e; o.position.z += (x0[b + 5] + x1[b + 5] * t) * e; } q0.toArray(Qo, i * 4); o.position.toArray(Po, i * 3); o.quaternion.copy(q0); o.scale.setScalar(S[i]); }
    this.ada = true; if (!bebas) { this.pegas(dt, W); this.tatap(dt, W); this.ikutEkor(dt); }
    this.akar.matrix.compose(A.set(W.x, W.y, W.z), W.q, B.setScalar(W.s)); this.akar.matrixWorldNeedsUpdate = true; this.akar.updateMatrixWorld(true); if (bebas) { for (const f of this.kaki) { f.kunci = false; f.langkah = 0; T[f.i[4]].getWorldPosition(f.pos); this.putarW(f.i[4], f.q); f.arah = this.hadapKaki(f, f.q); } return; } this.tapak(dt, W, baru); this.akar.updateMatrixWorld(true);
  }
  pegas(dt, W) {
    const w = 11.5 * W.tempo, { pg, vg, pk, vk } = this; let sisa = dt; while (sisa > 1e-6) { const h = Math.min(sisa, 1 / 90); sisa -= h; for (const k of ['x', 'y', 'z']) { vg[k] += (-w * w * pg[k] - 0.62 * w * vg[k]) * h; pg[k] += vg[k] * h; vk[k] += (w * w * 1.7 * (pg[k] * 1.15 - pk[k]) - 0.8 * w * vk[k]) * h; pk[k] += vk[k] * h; } this.vt += (-190 * this.tekan - 17 * this.vt) * h; this.tekan = jepit(this.tekan + this.vt * h, -0.09, 0.03); }
    this.getar *= Math.exp(-4 * dt); const g = this.getar * 0.035, u = this.umur, gx = g * (Math.sin(u * 47) + 0.6 * Math.sin(u * 31 + 1)), gz = g * (Math.sin(u * 41 + 2) + 0.6 * Math.sin(u * 27)); if (Math.abs(pg.x) + Math.abs(pg.y) + Math.abs(pg.z) + Math.abs(pk.x) + Math.abs(pk.z) + g < 1e-4) return;
    this.lentur.forEach(([i, k], j) => { const p = j < 2 ? pg : pk; if (k) this.tambahW(i, q1.copy(W.q).multiply(putaran(jepit(p.x, -0.9, 0.9) * k + (j === 1 ? gx : 0), jepit(p.y, -0.9, 0.9) * k, jepit(p.z, -0.9, 0.9) * k + (j === 1 ? gz : 0), q2)).multiply(q2.copy(W.q).invert())); });
  }
  /** Neck and head turn towards the point `lihat` as far as they can. */
  tatap(dt, W) {
    const { leher, D, mata } = this, i = leher.at(-1), l = this.lihat, k = 1 - Math.exp(-dt * 5); let a = 0, b = 0; if (l) { this.putarW(i, q1); F.set(0, 0, 1).applyQuaternion(q2.copy(D.dunia[i]).invert()).applyQuaternion(q1); a = jepit(beda(Math.atan2(F.x, F.z), Math.atan2(l.x - W.x, l.z - W.z)), -0.75, 0.75); const y = Math.atan2(l.y - (W.y + 0.85 * W.s), Math.hypot(l.x - W.x, l.z - W.z)); b = jepit(y - Math.asin(jepit(F.y, -1, 1)), -0.5, 0.4); }
    mata[0] += (a - mata[0]) * k; mata[1] += (b - mata[1]) * k; if (Math.abs(mata[0]) + Math.abs(mata[1]) < 1e-3) return; const n = leher.length, c = Math.cos(W.arah), s = Math.sin(W.arah); leher.forEach((j, m) => { const g = (m + 1) / (n * (n + 1) / 2); q1.setFromAxisAngle(A.set(c, 0, -s), -mata[1] * g).premultiply(q2.setFromAxisAngle(TEGAK, mata[0] * g)); this.tambahW(j, q1); });
  }
  /** Every joint of the tail turns a little later than the one before it. */
  ikutEkor(dt) {
    const { ekor, D } = this; if (!ekor.length) return; const p = D.induk[ekor[0]]; this.putarW(p, q1).multiply(q2.copy(D.dunia[p]).invert()); F.set(0, 0, 1).applyQuaternion(q1); if (Math.hypot(F.x, F.z) < 0.3) return; const a = Math.atan2(F.x, F.z), E = this.arahEkor ||= ekor.map(() => a), k = 1 - Math.exp(-dt * 20); let l = a; ekor.forEach((i, j) => { E[j] += beda(E[j], l) * k; let d = beda(l, E[j]); if (Math.abs(d) > 0.11) { d = Math.sign(d) * 0.11; E[j] = l + d; } l = E[j]; if (Math.abs(d) > 1e-4) this.tambahW(i, q1.setFromAxisAngle(TEGAK, d)); });
  }
  hadapKaki(f, q) { F.copy(f.maju).applyQuaternion(q); return Math.atan2(F.x, F.z); }
  /** Feet: the motion says where they want to be; the ground keeps them until they are lifted. */
  tapak(dt, W, baru) {
    const { D, Q, P, kaki, ambang } = this, s = W.s, tegak = W.kokoh; for (const f of kaki) {
      A.set(0, 0, 0); q0.identity(); let lutut = 0; f.i.forEach((i, j) => { A.add(B.fromArray(P, i * 3).applyQuaternion(q0)); q0.multiply(q1.fromArray(Q, i * 4)); if (j === 3) lutut = A.y; if (j === 4) { C.copy(A); f.klipQ.copy(q0); } }); f.pijak = tegak && Math.abs(A.y - f.jari + 0.008) < 0.022 && lutut > C.y + 0.05 && !f.mati; f.klip.copy(C).multiplyScalar(s).applyQuaternion(W.q).add(A.set(W.x, W.y, W.z)); f.klipQ.premultiply(W.q); f.klipY = this.hadapKaki(f, f.klipQ);
      if (baru && this.sudahTapak) { f.o.subVectors(f.pos, f.klip); f.oy = beda(f.klipY, f.arah); f.qo.copy(f.q).multiply(q1.setFromAxisAngle(TEGAK, f.oy).multiply(f.klipQ).invert()); if (f.langkah) { f.langkah = 0; f.kunci = false; } }
    }
    this.sudahTapak = true; const q = this.hadapKaki(kaki[0], kaki[0].klipQ), pusing = dt > 0 && !baru && this.hadapLalu !== undefined ? beda(this.hadapLalu, q) / dt : 0; this.hadapLalu = q; this.va = (this.va || 0) + (pusing - (this.va || 0)) * (1 - Math.exp(-dt * 25)); const licin = Math.abs(this.va) > 3.2 || Math.hypot(this.vx, this.vz) > 1.6 * s; // spinning or thrown: the feet glide
    const redam = Math.exp(-dt * 9), lama = 0.27 / W.tempo; kaki.forEach((f, j) => {
      const lain = kaki[1 - j]; let naik = 0; f.qo.slerp(q1.identity(), 1 - Math.exp(-dt * 12)); f.o.y *= redam;
      if (f.langkah) { f.langkah = Math.min(1, f.langkah + dt / lama); const u = f.langkah, e = halus(u); if (!f.pijak && u < 0.8) { f.langkah = 0; f.kunci = false; f.udara = 0.2; } else { const tx = f.klip.x + jepit(this.vx * 0.1, -0.1 * s, 0.1 * s), tz = f.klip.z + jepit(this.vz * 0.1, -0.1 * s, 0.1 * s); f.o.x = f.dari.x + (tx - f.dari.x) * e - f.klip.x; f.o.z = f.dari.z + (tz - f.dari.z) * e - f.klip.z; f.oy = beda(f.klipY, f.dariY) * (1 - e); naik = Math.sin(Math.PI * u) * 0.05 * s; if (u >= 1) { f.langkah = 0; this.jejak(f); } } }
      else if (f.pijak && !licin) {
        if (!f.kunci) this.jejak(f, f.udara < 0.12); f.o.x = f.L.x - f.klip.x; f.o.z = f.L.z - f.klip.z; f.oy = beda(f.klipY, f.Ly); const d = Math.hypot(f.o.x, f.o.z) / s, w = Math.abs(f.oy); if (dt > 0 && (d > ambang || w > 0.42) && !lain.langkah && (lain.pijak || d > 2.4 * ambang || w > 1)) { f.langkah = 1e-4; f.dari.copy(f.L); f.dariY = f.Ly; }
      } else { if (f.kunci) { f.kunci = false; f.udara = 0; } f.udara += dt; f.o.x *= redam; f.o.z *= redam; f.oy *= redam; }
      f.pos.copy(f.klip).add(f.o); f.dasar = tegak ? jepit(W.tinggi(f.pos.x, f.pos.z), -0.12 * s, 0.12 * s) : (f.dasar || 0) * redam; f.arah = f.klipY + f.oy; f.q.copy(f.qo).multiply(q1.setFromAxisAngle(TEGAK, f.oy)).multiply(f.klipQ); f.naik = naik;
    });
    // The hips come down as far as the legs need to reach their feet
    const pg = D.T[kaki[0].i[1]]; let perlu = 0; for (const f of kaki) { if (f.mati) continue; D.T[f.i[2]].getWorldPosition(A); const r = (f.a + f.b) * s * 0.996, h = Math.hypot(f.pos.x - A.x, f.pos.z - A.z), v = A.y - f.pos.y - f.dasar - f.naik; if (v > 0) perlu = Math.max(perlu, v - Math.sqrt(Math.max(0, r * r - h * h))); } this.turun += ((tegak ? Math.min(perlu, 0.14 * s) : 0) - this.turun) * (1 - Math.exp(-dt * 16)); const y = -this.turun + (tegak ? this.tekan * s : 0); if (Math.abs(y) > 1e-4 * s) { this.indukW(kaki[0].i[1], q1).invert(); pg.position.add(A.set(0, y / s, 0).applyQuaternion(q1)); pg.updateMatrixWorld(true); }
    for (const f of kaki) if (!f.mati) this.tungkai(f, W);
  }
  jejak(f, diam = false) { f.L.set(f.klip.x + f.o.x, 0, f.klip.z + f.o.z); f.Ly = f.klipY + f.oy; f.kunci = true; if (diam || !this.kini) { this.kini = true; return; } this.vt -= 0.05; this.injak?.(f.L.x + Math.sin(f.Ly) * 0.04 * this.s, f.L.z + Math.cos(f.Ly) * 0.04 * this.s); }
  /** Two-bone leg: the knee keeps the side it bends to, the foot keeps its own turn. */
  tungkai(f, W) {
    const { T } = this.D, [, , p, b, t] = f.i, s = W.s, a = f.a * s, c = f.b * s; T[p].getWorldPosition(A); T[b].getWorldPosition(B); T[t].getWorldPosition(C); K.copy(f.pos); K.y += f.dasar + f.naik; if (f.naik) f.q.premultiply(q1.setFromAxisAngle(N.set(Math.cos(f.arah), 0, -Math.sin(f.arah)), 0.32 * f.naik / (0.05 * s)));
    U.subVectors(K, A); const d = jepit(U.length(), Math.abs(a - c) * 1.05, (a + c) * 0.9985); U.normalize(); K.copy(A).addScaledVector(U, d); const x = (a * a - c * c + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)); F.subVectors(B, A).addScaledVector(N.set(0, 0, 1).applyQuaternion(W.q), 0.12 * a); F.addScaledVector(U, -F.dot(U)).normalize(); N.copy(A).addScaledVector(U, x).addScaledVector(F, h); // N: the knee
    this.putarW(p, q0); this.putarW(b, q1); q2.setFromUnitVectors(F.subVectors(B, A).normalize(), U.subVectors(N, A).normalize()); q0.premultiply(q2); q1.premultiply(q2); F.subVectors(C, B).normalize().applyQuaternion(q2); q1.premultiply(q2.setFromUnitVectors(F, U.subVectors(K, N).normalize())); this.indukW(p, qp).invert(); T[p].quaternion.copy(qp).multiply(q0); T[b].quaternion.copy(q0.invert()).multiply(q1); T[t].quaternion.copy(q1.invert()).multiply(f.q);
  }
  /** A point given from the joint of a bone in the axes of the standing figure, moved to where the bone is now. */
  keDunia(k, v) { const i = this.D.no.get(k); return v.applyQuaternion(q0.copy(this.D.dunia[i]).invert()).applyMatrix4(this.D.T[i].matrixWorld); }
  /** Largest distance a planted foot has slipped from its place, in heights; for tests. */
  get selip() { return Math.max(...this.kaki.map(f => (f.kunci && !f.langkah ? Math.hypot(f.pos.x - f.L.x, f.pos.z - f.L.z) : 0))); }
}
