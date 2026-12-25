import * as THREE from 'three';
import { U } from './bahan.js';
import { beda, ease, jepit } from './petarung.js';
import { Z } from './zarah.js';

const R3 = Math.random, antara = (a, b) => a + (b - a) * R3(), A = new THREE.Vector3(), ATAP = 14, TENANG = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches: false }, BIRU = [0.5, 0.85, 1], API = [1, 0.7, 0.4];
export { antara, API, BIRU, R3 };

/** Shots that may turn aside when a building stands in front, and how far. */
const SELA = { robot: [0, 0.4, -0.4, 0.8, -0.8], lawan: [0, 0.4, -0.4, 0.8, -0.8], kawah: [0, 0.4, -0.4, 0.8, -0.8], samping: [0, 0.35, -0.35], lebar: [0, 0.35, -0.35] };
/**
 * A stage on which giants act: `D` holds the shared effects (bencana.js), `bunyi` the sounds. The story runs as a
 * generator, one step a frame; the camera follows it in shots until the visitor moves the map.
 */
export class Efek {
  constructor(D, bunyi) { this.D = D; this.app = D.app; this.bunyi = bunyi; this.dt = 0; this.t = 0; this.beku = 0; this.tempo = 1; this.anak = []; this.cerita = null; this.laut = null; this.sisi = 1; this.kam = true; this.cap = D.app.K.gerakTerakhir; }
  maju(dt) { this.dt = dt; this.t += dt; if (this.beku > 0) this.beku -= dt / Math.max(0.05, this.tempo); this.anak = this.anak.filter(g => !g.next().done); if (this.cerita?.next().done) this.cerita = null; }
  /** Speed of the story: a heavy blow stops it for a moment, a last blow slows it down. */
  get laju() { return this.beku > 0 ? 0.06 : this.tempo; }
  fase() {}
  *tunggu(T, f) { let t = 0; while (t < T) { t += this.dt; f?.(Math.min(1, t / T), t); yield; } }
  serentak(...g) { this.anak.push(...g); }
  *kelak(T, f) { yield* this.tunggu(T); f(); }
  // blows on the city
  /** Everything within r of a point is crushed. */
  timpa(x, z, r, kuat = 1.5) { const { rusak } = this.D; for (const i of rusak.cari(x, z, r)) this.D.pukul(i, kuat, {}); this.D.sapu(x, z, r); rusak.bulat(x, z, r, 2, 1); }
  injak(p, x, z) { const s = p.H; this.timpa(x, z, 0.055 * s); this.D.zarah.debu(x, this.app.K.tinggi(x, z), z, 0.07 * s, 6, 0.6); this.D.gemetar(x, z, 0.09 + s / 4300, 7, 0.9); this.bunyi.efek('langkah', x, z, 0.5, 74 / Math.max(60, s) * 0.35 + 0.65); }
  /** Something of the size s hits the ground. */
  hentak(x, z, s, kuat = 1) { const y = this.app.K.tinggi(x, z), q = this.D.zarah, N = 46; this.timpa(x, z, 0.2 * s * kuat); for (let i = 0; i < N; i++) { const a = i / N * 6.283 + R3() * 0.1, v = s * kuat * antara(0.5, 1.1); q.tambah(Z.debu, x, y + 2, z, Math.cos(a) * v, s * antara(0.02, 0.14), Math.sin(a) * v, antara(3, 7), s * 0.05, s * 0.2); } q.puing(x, y + 2, z, 24, s * 0.35, s * 0.018); this.D.gemetar(x, z, 0.75 * kuat, 6, 1.6); this.bunyi.efek('langkah', x, z, 1, 0.6); this.bunyi.efek('hantam', x, z, 0.5, 0.55); }
  /** A body of length s lies down from a point in a direction. */
  rebahDi(p, yaw, s) { for (let i = 0; i <= 5; i++) this.timpa(p.x + Math.sin(yaw) * s * i / 5, p.z + Math.cos(yaw) * s * i / 5, 0.13 * s); this.hentak(p.x + Math.sin(yaw) * s * 0.5, p.z + Math.cos(yaw) * s * 0.5, s, 0.9); }
  percik(o, s, { n = 24, bunyi = 'hantam', v = 1, rgb = API, tahan = 0 } = {}) { const q = this.D.zarah; for (let i = 0; i < 3; i++) q.tambah(Z.bola, o.x, o.y, o.z, 0, 0, 0, 0.13 + R3() * 0.1, s * 0.03, s * antara(0.09, 0.17)); for (let i = 0; i < n; i++) { const a = R3() * 6.283, e = antara(-0.4, 1), l = s * antara(0.4, 1.1); q.tambah(Z.bunga, o.x, o.y, o.z, Math.cos(a) * l, e * l, Math.sin(a) * l, antara(0.35, 1.1), s * 0.012, s * 0.004); } q.puing(o.x, o.y, o.z, 8, s * 0.4, s * 0.012); this.D.kilat(0.32, rgb); this.beku = tahan; if (bunyi) this.bunyi.efek(bunyi, o.x, o.z, v, antara(0.92, 1.08)); }
  ledakan(o, s, k = 1) { const q = this.D.zarah; for (let i = 0; i < 7; i++) q.tambah(Z.bola, o.x + antara(-0.1, 0.1) * s, o.y + antara(-0.1, 0.1) * s, o.z + antara(-0.1, 0.1) * s, 0, s * 0.04, 0, antara(0.35, 0.9), s * 0.08, s * antara(0.25, 0.5)); for (let i = 0; i < 42 * k; i++) { const a = R3() * 6.283, e = antara(-0.6, 1), v = s * antara(0.2, 0.8); q.tambah(i % 3 ? Z.api : Z.asap, o.x, o.y, o.z, Math.cos(a) * v, e * v, Math.sin(a) * v, i % 3 ? antara(0.7, 1.6) : antara(5, 11), s * 0.09, i % 3 ? s * 0.05 : s * 0.34); } q.puing(o.x, o.y, o.z, 30 * k, s * 0.55, s * 0.025); this.D.kilat(2.2 * k, [1, 0.8, 0.5]); this.D.gemetar(o.x, o.z, 0.9 * k, 6, 1.8); this.bunyi.efek('ledakan', o.x, o.z, k, antara(0.9, 1.1)); }
  letupan(p, s) { p.pusat(A); A.x += antara(-0.16, 0.16) * s; A.y += antara(-0.3, 0.25) * s; A.z += antara(-0.16, 0.16) * s; this.D.zarah.tambah(Z.bola, A.x, A.y, A.z, 0, 0, 0, 0.3, s * 0.04, s * 0.14); for (let i = 0; i < 6; i++) this.D.zarah.tambah(i % 2 ? Z.asap : Z.api, A.x, A.y, A.z, antara(-0.2, 0.2) * s, antara(0.05, 0.3) * s, antara(-0.2, 0.2) * s, i % 2 ? 4 : 0.8, s * 0.04, s * 0.13); this.D.kilat(0.25, API); this.bunyi.efek('hantam', A.x, A.z, 0.45, antara(0.7, 1.2)); }
  bintang(x, y, z, s) { for (let i = 0; i < 3; i++) this.D.zarah.tambah(Z.bola, x, y, z, 0, 0, 0, 0.25 + i * 0.12, s * 0.1, s * (0.6 + i * 0.3)); this.D.kilat(0.5, BIRU); this.bunyi.efek('kunci', this.app.K.now.x, this.app.K.now.z, 0.35, 1.9); }
  /** Smoke and sparks from a damaged fighter. */
  asap(p, k) { if (R3() < this.dt * 9 * k) { p.pusat(A); this.D.zarah.tambah(Z.asap, A.x + antara(-0.1, 0.1) * p.H, A.y + antara(-0.2, 0.2) * p.H, A.z, 0, p.H * 0.1, 0, 5, p.H * 0.03, p.H * 0.17); } }

  /** The kaiju walks off and digs itself into the ground. */
  *menggali(p, jauh = 2.4) { const H = p.H, R = this.R, w = !R || R.hilang ? p.yaw : Math.atan2(p.x - R.x, p.z - R.z), t = { x: p.x + Math.sin(w) * 9 * H, z: p.z + Math.cos(w) * 9 * H }; p.siaga(); p.hadap = t; yield* this.tunggu(jauh, () => { if (Math.abs(beda(p.yaw, p.arahKe(t))) < 0.7) p.jalan(1.5, this.dt); }); p.hadap = null; p.main('gali', { ulang: true, campur: 0.5 }); yield* this.tunggu(0.5); p.m.uniforms.uPotong.value = p.dasar - 0.2; this.D.gemetar(p.x, p.z, 0.6, 6, 3.4); let q = 0; this.timpa(p.x, p.z, 0.2 * H); yield* this.tunggu(2.8, u => { p.y = -1.15 * H * ease(u); p.lx = 0.25 * ease(u * 2); if ((q += this.dt) > 0.12) { q = 0; this.D.zarah.debu(p.x, p.dasar, p.z, 0.2 * H, 0.2 * H, 0.5); this.D.zarah.puing(p.x, p.dasar + 2, p.z, 5, 0.3 * H, 0.02 * H); } }); }
  // camera
  ambil(n, awal = false) { if (TENANG.matches && !awal) return; this.sisi = R3() < 0.5 ? -this.sisi : this.sisi; this.bidikan = { n, t: 0, potong: true, s: this.sisi, g: antara(-1, 1) }; }
  /** Distance from which a height and a width fill the picture. */
  muat(tinggi, lebar) { return Math.max(tinggi * 1.2 / 0.536, lebar * 1.12 / (0.536 * this.app.W / this.app.H)); }
  /** Slow drift of a shot. */
  hanyut() { const b = this.bidikan; return TENANG.matches ? 0 : b.t * 0.035 * b.g; }
  /** A figure seen from the front is seen from its sunny side. */
  muka(arah, w) { const b = this.bidikan; if (b.serong === undefined) { const q = beda(arah, Math.atan2(U.uSun.value.x, U.uSun.value.z)); b.serong = U.uSun.value.y < 0.05 ? w * b.s : Math.sign(q || 1) * jepit(Math.abs(q) - 0.5, w, 1.05); } return arah + b.serong + this.hanyut(); }
  /** Turn of a new shot that keeps buildings from covering the legs of whom it shows. */
  celah(P, n) {
    const r = this.D.rusak, H = this.H, G = SELA[n], kaki = 0.12 * H, atas = P.y + P.d * Math.sin(P.pitch); let pilih = 0, kecil = 1e9; if (!G || !r.sel) return 0;
    for (const w of G) { let nilai = Math.abs(w) * 0.35; for (let f = 0.12; f < 0.9; f += 0.13) { const l = f * P.d * Math.cos(P.pitch); for (const i of r.cari(P.x + Math.sin(P.yaw + w) * l, P.z + Math.cos(P.yaw + w) * l, 0.05 * P.d)) nilai += Math.max(0, r.tinggi(i) - kaki - (atas - kaki) * f) / H; } if (nilai < kecil) { kecil = nilai; pilih = w; } }
    return pilih;
  }
  kamera(dt) {
    const K = this.app.K, b = this.bidikan; if (!this.kam) return; this.D.zarah.uJernih.value = K.now.d * K.k; this.app.M.hemat = this.app.lensa.kuat > 0.01; if (K.ikut || K.gerakTerakhir > this.cap) { this.lepasKamera(); return; } b.t += dt; const P = this.sudut(), atap = this.app.papanLaga?.tinggi || 0, sela = 1 - Math.min(0.4, (atap && atap + 10) / this.app.H); P.d /= sela; P.y += P.d * 0.536 * (1 - sela) / 2; if (!P.rendah) P.y = Math.max(P.y, 0.3 * this.H); P.pitch = Math.max(P.pitch, Math.asin(jepit(((P.rendah || ATAP) - P.y) / P.d, -1, 1))); // over the roofs, also when a figure sinks into the ground
    if (b.potong) b.geser = this.celah(P, b.n); P.yaw += b.geser || 0;
    Object.assign(K.to, { x: P.x, z: P.z, d: Math.min(K.max, P.d), pitch: P.pitch, naik: P.y }); K.to.yaw = K.now.yaw + beda(K.now.yaw, P.yaw); if (b.potong) { b.potong = false; const y = K.tinggi(P.x, P.z); Object.assign(K.to, { y }); Object.assign(K.now, K.to); K.susun(); } else if (P.lekat) { K.now.x = P.x; K.now.z = P.z; K.now.naik = P.y; }
  }
  lepasKamera() { this.kam = false; const K = this.app.K; if (K.bebas) { const [x, z] = this.asal; K.bebas = false; K.pergi({ x, z, d: Math.max(400, K.to.d) }, true); this.cap = K.gerakTerakhir; } K.to.naik = 0; K.to.pitch = Math.max(0.1, K.to.pitch); this.app.papanLaga?.segar(); }
  ikutKamera() { this.kam = true; this.cap = this.app.K.gerakTerakhir; this.bidikan.potong = !TENANG.matches; this.app.papanLaga?.segar(); }
  tutupLaut() { this.app.K.bebas = false; this.laut?.buang(); this.laut = null; }
}
