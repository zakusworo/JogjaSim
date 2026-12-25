import * as THREE from 'three';
import './gaya.css';
import { berikutnya, susunLayanan } from './angkutan.js';
import { Antarmuka } from './antarmuka.js';
import { Armada } from './armada.js';
import { T } from './bahasa.js';
import { U } from './bahan.js';
import { Hujan } from './hujan.js';
import { Kamera } from './kamera.js';
import { Label } from './label.js';
import { Lalin } from './lalin.js';
import { Mesin } from './mesin.js';
import { Cctv, Ikut, judul, Pantau, susunPerhentian } from './pantau.js';
import { PetaKecil } from './peta-kecil.js';
import { el } from './unsur.js';

const Q = new URLSearchParams(location.search), MAP = Q.get('map') || 'kota', wib = () => (Date.now() / 1000 + 7 * 3600) % 86400, muat = document.getElementById('muat'), teks = document.getElementById('muatTeks'); teks.textContent = T('muat');
/** Heights of hills over the level ground of the map: samples every 24 m from its north-west corner. */
function tanah(P) { if (!P.land) return () => 0; const { w, h, d } = P.land, [X0, Z0] = P.slab; return (x, z) => { const u = Math.max(0, Math.min(w - 1.001, (x - X0) / 24)), v = Math.max(0, Math.min(h - 1.001, (z - Z0) / 24)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * w + i; return ((d[k] * (1 - f) + d[k + 1] * f) * (1 - g) + (d[k + w] * (1 - f) + d[k + w + 1] * f) * g) / 10; }; }

class App {
  constructor(M, P) {
    this.M = M; this.peta = P; this.ui = document.getElementById('ui'); this.K = new Kamera(M.r.domElement, P.slab, tanah(P)); this.K.max = Math.min(16000, Math.max(P.slab[2] - P.slab[0], P.slab[3] - P.slab[1]) * 1.7); this.lalin = new Lalin(P); this.layanan = susunLayanan(P.rute || []); this.perhentian = susunPerhentian(this.layanan, P, this.lalin); this.armada = new Armada(M, this.lalin, this.layanan, P); this.hujan = new Hujan(M.scene);
    const jam = Q.get('jam'); this.live = jam === null; this.laju = 1; this.detik = this.live ? wib() : +jam * 3600; this.cuaca = Q.get('cuaca') || 'cerah'; this.ikut = null; this.naik = false; this.kc = new THREE.PerspectiveCamera(46, 1.8, 2, 1500);
    this.ui.append((this.label = new Label(this)).e); this.pantau = new Pantau(this); this.kartu = new Ikut(this); this.cctv = new Cctv(this, this.kc); this.kecil = new PetaKecil(this); this.ui.append(this.kecil.e, this.cctv.e, this.kartu.e, this.pantau.e); this.antar = new Antarmuka(this); this.K.onGeser = () => this.lepas(); this.K.onKlik = (x, y) => this.klik(x, y);
    const a = P.tempat[+(Q.get('at') ?? Q.get('t') ?? 0)] || P.tempat[0], q = k => (Q.get(k) === null ? undefined : +Q.get(k)); this.K.pergi({ x: a[1], z: a[2], d: q('d') ?? Kamera.jarak(a[3]), yaw: q('yaw') ?? a[4], pitch: q('p') ?? 0.66 }, true); this.ukuran(); addEventListener('resize', () => this.ukuran()); this.cahaya(); if (Q.has('pantau') || innerWidth > 1100 && !Q.has('polos')) this.pantau.buka(['bus', 'ka', 'halte', 'simpang'].includes(Q.get('pantau')) ? Q.get('pantau') : this.layanan.some(l => l.bus) ? 'bus' : this.layanan.length ? 'ka' : 'simpang'); if (!this.layanan.length && !this.lalin.simpang.length && !Q.has('pantau')) this.tampilPantau(false);
  }
  ukuran() { this.M.ukuran(innerWidth, innerHeight); this.K.ukuran(innerWidth, innerHeight); }
  cahaya() { this.M.cahaya(this.detik / 3600, this.cuaca); this.sinar = this.detik; document.body.classList.toggle('malam', U.uNight.value > 0.45); }
  // clock and weather
  setel(d) { this.live = false; this.detik = d; this.armada.tunda.clear(); this.antar.tombol(); this.cahaya(); }
  langsung() { this.live = true; this.laju = 1; this.detik = wib(); this.armada.tunda.clear(); this.antar.tombol(); this.cahaya(); }
  jeda() { if (this.laju) { this.lama = this.laju; this.laju = 0; } else this.laju = this.lama || 1; this.live = false; this.antar.tombol(); }
  lajukan(v) { this.live = false; this.laju = v; this.antar.tombol(); }
  cuacakan(c) { this.cuaca = c; this.antar.tombol(); this.cahaya(); }
  // places
  pergi(x, z, d) { this.lepas(); this.K.pergi(d ? { x, z, d } : { x, z }); }
  keTempat(a) { this.lepas(); this.K.pergi({ x: a[1], z: a[2], d: Kamera.jarak(a[3]), yaw: a[4], pitch: 0.66 }); }
  pindah(map, i) { const q = new URLSearchParams(location.search); for (const k of ['t', 'd', 'p', 'yaw']) q.delete(k); q.set('map', map); q.set('at', i); teks.textContent = T('muat'); muat.classList.remove('usai'); location.search = q; }
  tampilPantau(v) { this.pantau.e.hidden = !v; document.body.classList.toggle('monitor', v); this.antar?.tP.setAttribute('aria-expanded', v); if (v) this.pantau.segar(); }
  gantiBahasa() { this.antar.bahasa(); this.pantau.bahasa(); this.kartu.segar(); if (this.cctv.S) this.cctv.segar(); }
  // vehicles
  sasaran() { return this.ikut && ((this.ikut.includes('Kereta') && this.armada.ka.find(b => b.id === this.ikut)) || this.armada.bus.find(b => b.id === this.ikut) || this.armada.ka.find(b => b.id === this.ikut)); }
  ikuti(id) { this.ikut = id; const b = this.sasaran(); if (!b) { this.ikut = null; return; } if (this.cctv.S) this.cctv.buka(null); if (innerWidth <= 760) this.tampilPantau(false); this.garisRute([b.lay]); this.ikutMode(); this.kartu.segar(); }
  ikutMode() { const K = this.K, b = this.sasaran(); if (!b) return; if (this.pita) this.pita.visible = !this.naik; K.pergi(this.naik ? { d: b.lay.bus ? 34 : 60, pitch: 0.3 } : { d: b.lay.bus ? 150 : 260, pitch: 0.62 }); K.ikut = () => { const q = this.sasaran(); return q ? [q.x, q.z, this.naik ? Math.atan2(-Math.cos(q.ry), Math.sin(q.ry)) : undefined] : null; }; }
  lepas() { if (!this.ikut) return; this.ikut = null; this.K.ikut = null; if (this.K.to.d < 90) this.K.pergi({ d: 160, pitch: 0.62 }); this.kartu.segar(); this.garisRute(null); }
  /** Draws lines on the streets and on the small map. */
  garisRute(list) {
    if (this.pita) { this.M.scene.remove(this.pita); this.pita.geometry.dispose(); this.pita = null; } this.kecil.garis = list || null; if (!list) return; const p = [], c = [], ix = [], [X0, Z0, X1, Z1] = this.peta.slab, col = new THREE.Color(), o = {};
    for (const l of list) { col.setHex(parseInt(l.warna.slice(1), 16), THREE.LinearSRGBColorSpace); let last = -1; for (let s = 0; s <= l.jalur.L; s += 7) { l.jalur.at(s, o, 0, 4); if (o.x < X0 || o.z < Z0 || o.x > X1 || o.z > Z1) { last = -1; continue; } const y = 0.35 + (l.bus ? 0 : this.armada.relY(o.x)), g = l.bus ? -2.2 : 0, n = p.length / 3; for (const e of [-1.3, 1.3]) { p.push(o.x - o.uz * (g + e), y, o.z + o.ux * (g + e)); c.push(col.r, col.g, col.b); } if (last >= 0) ix.push(last, n, last + 1, last + 1, n, n + 1); last = n; } }
    if (!ix.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); this.pita = new THREE.Mesh(g, this.bPita ||= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); this.pita.renderOrder = 39; this.pita.frustumCulled = false; this.M.scene.add(this.pita); this.pita.updateMatrixWorld(true);
  }
  /** A click picks a vehicle first, then the building under the pointer. */
  klik(px, py) {
    const o = [0, 0]; let b = null; for (const v of [...this.armada.ka, ...this.armada.bus]) if (v.dalam && this.label.layar(v.x, 1.5, v.z, this.K.c, o)) { const d = Math.hypot(o[0] - px, o[1] - py); if (d < 26 && (!b || d < b[0])) b = [d, v]; } if (b) return this.ikuti(b[1].id);
    const c = this.K.c, D = new THREE.Vector3(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, 0.5).unproject(c).sub(c.position).normalize(), P = c.position; let hit = null; for (const g of this.peta.bangunan) { const [, , x, z, L, W, a, h] = g, y = this.K.tinggi(x, z), ca = Math.cos(a), sa = Math.sin(a), ox = P.x - x, oz = P.z - z, r = [[ox * ca + oz * sa, D.x * ca + D.z * sa, L / 2], [-ox * sa + oz * ca, -D.x * sa + D.z * ca, W / 2]]; let t0 = 0, t1 = 1e9; for (const [q, d, e] of r) { const u = (-e - q) / d, v = (e - q) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } const u = (y - P.y) / D.y, v = (y + h - P.y) / D.y; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); if (t0 < t1 && (!hit || t0 < hit[0])) hit = [t0, g]; }
    if (hit) this.antar.tampilInfo(hit[1][0], T('tinggi', Math.round(hit[1][7])), px, py);
  }
  bingkai(t, dt) {
    const { M, K, armada } = this, n = K.now; const lalu = this.detik; if (this.live) this.detik = wib(); else this.detik = (this.detik + dt * this.laju) % 86400; let maju = this.detik - lalu; if (maju < -43200) maju += 86400; maju = Math.max(0, Math.min(maju, 0.1 * Math.max(1, this.laju)));
    if (this.laju) U.uTime.value += dt; if (Math.abs(this.detik - this.sinar) > 20) this.cahaya(); if (this.ikut && !this.sasaran() && this.pernah) this.lepas(); this.pernah = !!this.ikut; K.maju(dt); M.alir(n.x, n.z); M.pasang();
    const F = M.frustum, V = this.v3 ||= new THREE.Vector3(); armada.maju(this.detik, maju, Math.max(1, this.laju), K, (x, z) => Math.hypot(x - K.c.position.x, z - K.c.position.z) < 750 && F.containsPoint(V.set(x, 1, z)), this.cctv.S); M.r.info.reset(); M.bayangan(K); M.jalanJejak(U.uTime.value, n, n.d); this.hujan.atur(this.cuaca === 'hujan', K.c, n.d); M.gambar(K.c, n);
    if (this.cctv.S && !document.body.classList.contains('polos')) { const k = this.cctv.kotak(); this.kc.aspect = k[2] / k[3]; this.kc.updateProjectionMatrix(); this.kc.updateMatrixWorld(); this.hujan.atur(this.cuaca === 'hujan', this.kc, 60); M.gambar(this.kc, this.cctv.pusat, null, k); }
    this.label.segar(t); if (t - (this.t4 || 0) > 250) { this.t4 = t; this.antar.segar(); this.kecil.segar(); if (this.ikut) this.kartu.segar(); if (this.cctv.S) this.cctv.segar(); } if (t - (this.t1 || 0) > 900) { this.t1 = t; this.pantau.segar(); }
  }
}

async function mulai() {
  const M = new Mesin(document.getElementById('kanvas')), P = await M.muat(MAP, './'), app = new App(M, P); window.__j = { M, K: app.K, P, U, app, berikutnya, judul }; document.title = `${P.nama} | JogjaSim`; let last = performance.now(); const cukup = Math.min(6, M.petak.size);
  requestAnimationFrame(function f(t) { requestAnimationFrame(f); const dt = Math.min(0.1, Math.max(0, (t - last) / 1000)); last = t; app.bingkai(t, dt); if (M.siap >= cukup && !window.__awal) { window.__awal = performance.now(); muat.classList.add('usai'); } if (M.semua && !window.__siap) window.__siap = performance.now(); });
}
mulai().catch(e => { console.error(e); teks.replaceChildren(T('gagal'), ' ', el('button', { type: 'button', gaya: 'text-decoration:underline', teks: T('ulang'), onclick: () => location.reload() })); });
