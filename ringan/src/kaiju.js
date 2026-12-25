import * as THREE from 'three';
import { antara, API, Efek, R3 } from './efek.js';
import { ADEGAN_TIBA, pilihTiba, raung, sudutTiba } from './kedatangan.js';
import { beda, jepit } from './petarung.js';

const A = new THREE.Vector3(), CAKAR = ['cakar', 'cakarKi', 'gigit', 'ekor'];
/** Without the battle there is no battle sound: the beast uses the sounds of the disasters. */
const suaraKota = s => ({ efek(n, x, z, v = 1) { if (n === 'auman') s.dengung(130, 38, 3.4, 0.5); else if (n === 'lontar') s.dengung(420, 70, 2, 0.12); else s.ledak(x, z, v * (n === 'ledakan' ? 1.6 : 0.8), n === 'ledakan' ? 4 : 1.8, n === 'langkah' ? 90 : 200); } });

/** A kaiju alone in the city: it arrives, walks from quarter to quarter, tears down what stands in its way, breathes fire and digs itself in. */
export class KaijuLiar extends Efek {
  constructor(D, m, { spec, datang = 'acak', pandang }) {
    super(D, suaraKota(D.app.suara)); this.m = m; this.H = m.H; this.spec = spec; this.pandang = pandang; this.asal = [m.x, m.z]; this.cara = pilihTiba(datang, D.tibaLalu); D.tibaLalu = this.cara; this.T = D.alat(); m.liar = this; m.injak = (x, z) => this.injak(m, x, z); m.otak = dt => { this.maju(dt); }; this.badan = 0; this.ambil('kawah', true); this.cerita = this.kisah();
  }
  /** Tells a battle where the beast stands, also while it is still on its way. */
  get letak() { const m = this.m; return m.luar || this.laut ? { x: this.asal[0], z: this.asal[1], yaw: 0 } : { x: m.x, z: m.z, yaw: m.yaw }; }
  sudut() { return sudutTiba(this, this.m, this.bidikan) || sudutTiba(this, this.m, { ...this.bidikan, n: 'kawah' }); }
  lepasKamera() { super.lepasKamera(); this.D.lacak = 0; }
  *kisah() {
    const { m, D, spec, H } = this; yield* ADEGAN_TIBA[this.cara](this, m); yield* raung(this, m); if (this.kam) { this.kam = false; Object.assign(this.app.K.to, { naik: 0, pitch: 0.3 }); D.bingkai(this.pandang, m.x, m.z); } let napas = this.t + antara(4, 9); const akhir = this.t + spec.lifetime - 14, laju = spec.speed / (m.langkah * H * m.laju);
    while (this.t < akhir) {
      const g = this.T.goal(m.x, m.z, m.yaw, 2.2 * H, 5 * H), habis = this.t + 26; m.hadap = null;
      while (this.t < Math.min(habis, akhir) && Math.hypot(g.x - m.x, g.z - m.z) > 0.35 * H) {
        const d = beda(m.yaw, Math.atan2(g.x - m.x, g.z - m.z)); m.putar(g.x, g.z, this.dt, 0.4); m.jalan(1.35 * laju * jepit(0.35 + Math.cos(d), 0.35, 1)); this.tabrak(); if (this.t > napas && Math.abs(d) < 0.5) { yield* this.membakar(); napas = this.t + spec.breathEvery * antara(0.8, 1.2); }
        const i = this.halangan(); if (i !== null) yield* this.robek(i); yield;
      }
    }
    m.main('auman'); this.kelakAuman(); yield* this.tunggu(m.lama('auman') - 0.3); yield* this.menggali(m, 0.5); m.sembunyi(); m.done = true;
  }
  kelakAuman() { const m = this.m; this.serentak(this.kelak(m.saat('auman'), () => this.bunyi.efek('auman', m.x, m.z))); }
  /** Walls the body runs into; what is low stays between the legs until a foot lands on it. */
  tabrak() { const { m, D, H } = this; if ((this.badan += this.dt) < 0.3) return; this.badan = 0; const r = D.rusak; for (const i of r.cari(m.x + Math.sin(m.yaw) * 0.08 * H, m.z + Math.cos(m.yaw) * 0.08 * H, 0.14 * H)) if (r.tinggi(i) > 0.22 * H) D.pukul(i, 1.15, {}); m.titik('ekor10', A); for (const i of r.cari(A.x, A.z, 0.05 * H)) if (this.app.K.tinggi(A.x, A.z) + r.tinggi(i) > A.y - 0.04 * H) D.pukul(i, 0.85, {}); }
  /** A tall building in reach of the claws, still standing. */
  halangan() { if ((this.intip = (this.intip || 0) - this.dt) > 0) return null; this.intip = 0.5; const { m, D, H } = this, r = D.rusak; for (const i of r.cari(m.x + Math.sin(m.yaw) * 0.36 * H, m.z + Math.cos(m.yaw) * 0.36 * H, 0.2 * H)) if (r.tinggi(i) > 0.16 * H && r.v[i] < 0.7) return i; return null; }
  *robek(i) {
    const { m, D, H } = this, r = D.rusak, o = { x: r.x[i], z: r.z[i], atas: r.y[i] + r.tinggi(i) }; m.hadap = o; yield* this.tunggu(0.45); const k = CAKAR[Math.floor(R3() * CAKAR.length)]; if (k === 'ekor') m.hadap = null; m.main(k, { campur: 0.3 }); yield* this.tunggu(m.saat(k)); D.pukul(i, 1.4, {}); A.set(o.x, o.atas - 0.3 * r.tinggi(i), o.z); this.percik(A, 0.5 * H, { n: 10, bunyi: 'hantam', v: 0.8 }); for (const j of r.cari(o.x, o.z, 0.12 * H)) if (r.tinggi(j) > 0.1 * H) D.pukul(j, 0.9, {}); D.gemetar(o.x, o.z, 0.2, 7, 0.8); yield* this.tunggu(m.lama(k) - m.saat(k) - 0.3); m.hadap = null;
  }
  /** Fire swept over the quarter in front of it. */
  *membakar() {
    const { m, D, H } = this, r = D.rusak, K = this.app.K, w = m.yaw + antara(-0.3, 0.3), busur = (R3() < 0.5 ? -1 : 1) * antara(0.7, 1.1), d = antara(1.1, 1.9) * H, ke = { x: 0, y: 0, z: 0, k: 1, atas: 0 }, T = 4, di = u => { const a = w + (u - 0.5) * busur, l = d * (0.8 + 0.3 * u); ke.x = m.x + Math.sin(a) * l; ke.z = m.z + Math.cos(a) * l; ke.y = K.tinggi(ke.x, ke.z) + 1; ke.atas = ke.y + 0.3 * H; }; di(0); m.hadap = ke; m.main('semburan', { tahan: [1.7, 3], campur: 0.5 }); yield* this.tunggu(m.saat('semburan'), u => { m.silau = 3 * u * u; }); this.bunyi.efek('ledakan', m.x, m.z, 0.4); let q = 0, n = 0;
    yield* this.tunggu(T, u => { di(u); ke.k = Math.min(1, u * 14, (1 - u) * 9); m.tembak = ke; m.silau = 2.5; D.kilat(0.14, API); if ((q += this.dt) < 0.12) return; q = 0; const s = 0.13 * H; for (const i of r.cari(ke.x, ke.z, s)) D.pukul(i, 1.05, { hot: true, again: 1.4 }); D.sapu(ke.x, ke.z, s * 1.2); if (++n % 3 === 0) { D.bakar(ke.x, ke.z, 3 + 0.03 * H * R3(), antara(60, 120)); r.bulat(ke.x, ke.z, 0.12 * H, 1, 0.9); } if (n % 6 === 0) { D.zarah.debu(ke.x, ke.y, ke.z, 0.1 * H, 7, 0.5); D.gemetar(ke.x, ke.z, 0.06, 8, 0.5); } }); m.raga.lepas(); m.hadap = null; yield* this.tunggu(0.8);
  }
  usai() { this.tutupLaut(); this.cerita = null; this.anak = []; this.app.K.to.naik = 0; }
}
