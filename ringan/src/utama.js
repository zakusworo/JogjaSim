import { YOGYA_MAPS } from '../../src/data/yogya-maps.js';
import * as THREE from 'three';
import './gaya.css';
import { berikutnya, susunLayanan } from './angkutan.js';
import { Antarmuka, TAB } from './antarmuka.js';
import { Armada } from './armada.js';
import { T } from './bahasa.js';
import { U } from './bahan.js';
import { Bencana, DAFTAR } from './bencana.js';
import { Hujan } from './hujan.js';
import { anginSimulasi, cuacaSimulasi, faseHari, jenisHari } from './jadwal.js';
import { Kamera } from './kamera.js';
import { Label } from './label.js';
import { Lalin } from './lalin.js';
import { Lensa } from './lensa.js';
import { Mesin } from './mesin.js';
import { Cctv, Ikut, judul, Pantau, susunPerhentian } from './pantau.js';
import { PapanLaga } from './papan-laga.js';
import { Periksa } from './periksa.js';
import { PetaKecil } from './peta-kecil.js';
import { Suara } from './suara.js';
import { Udara } from './udara.js';
import { el, tombol } from './unsur.js';

const Q = new URLSearchParams(location.search), MAP = Q.get('map') || 'kota', wib = () => (Date.now() / 1000 + 7 * 3600) % 86400, muat = document.getElementById('muat'), teks = document.getElementById('muatTeks'), batang = document.getElementById('muatBatang'), LEBAR = matchMedia('(min-width:1000px)'); teks.textContent = T('muat');
const simpan = (k, v) => { try { localStorage.setItem(`jogjarama.${k}`, v); } catch { /* private window: the choice lasts until reload */ } }, ingat = k => { try { return localStorage.getItem(`jogjarama.${k}`); } catch { return null; } };
/** Heights of hills over the level ground of the map: samples every 24 m from its north-west corner. */
function tanah(P) { if (!P.land) return () => 0; const { w, h, d } = P.land, [X0, Z0] = P.slab; return (x, z) => { const u = Math.max(0, Math.min(w - 1.001, (x - X0) / 24)), v = Math.max(0, Math.min(h - 1.001, (z - Z0) / 24)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * w + i; return ((d[k] * (1 - f) + d[k + 1] * f) * (1 - g) + (d[k + w] * (1 - f) + d[k + w + 1] * f) * g) / 10; }; }

/** Phases of the day whose words speak of the city; the other maps have words of their own for them. */
const LUAR = new Set(['fBangun', 'fWisata', 'fPenuh', 'fMalming', 'fBebas', 'fSuporter', 'fLaga']);

class App {
  constructor(M, P) {
    this.M = M; this.peta = P; this.bidang = document.getElementById('bidang'); this.K = new Kamera(M.r.domElement, P.slab, tanah(P)); this.K.max = Math.min(16000, Math.max(P.slab[2] - P.slab[0], P.slab[3] - P.slab[1]) * 1.7); this.lalin = new Lalin(P); this.layanan = susunLayanan(P.rute || []); this.perhentian = susunPerhentian(this.layanan, P, this.lalin); this.armada = new Armada(M, this.lalin, this.layanan, P); this.armada.muatRinci('./peta/kendaraan.bin.gz').catch(e => console.error(e)); this.hujan = new Hujan(M.scene); this.ukuran();
    const jam = Q.get('jam'); this.live = jam === null; this.laju = 1; this.detik = this.live ? wib() : +jam * 3600; this.cuaca = { auto: 'otomatis' }[Q.get('cuaca')] || Q.get('cuaca') || 'cerah'; this.jenisHari = Q.get('hari') || 'otomatis'; this.tema = ingat('tema') || 'ikut'; this.ikut = null; this.naik = false; this.memeriksa = false; this.tampilAngin = Q.has('angin'); this.bidik = null; this.kc = new THREE.PerspectiveCamera(46, 1.8, 2, 1500);
    this.lensa = M.lensa = new Lensa(this); this.lensa.on = Q.has('miniatur') ? Q.get('miniatur') !== '0' : ingat('miniatur') !== 'mati'; this.suara = new Suara(this); this.udara = new Udara(this); this.bencana = new Bencana(this); this.label = new Label(this); this.periksa = new Periksa(this); this.pantau = new Pantau(this); this.kartu = new Ikut(this); this.cctv = new Cctv(this, this.kc); this.kecil = new PetaKecil(this); this.bidang.append(this.label.e, this.cctv.e, this.kartu.e); this.hitungHari(); this.antar = new Antarmuka(this); this.papanLaga = new PapanLaga(this); this.K.onGeser = () => this.lepas(); this.K.onKlik = (x, y) => this.klik(x - this.kiri, y - this.atas); M.r.domElement.addEventListener('pointermove', e => { if (this.bidik) this.letakCincin(e.clientX, e.clientY); });
    const a = P.tempat[+(Q.get('at') ?? Q.get('t') ?? 0)] || P.tempat[0], q = k => (Q.get(k) === null ? undefined : +Q.get(k)); if (Q.has('sejajar')) this.K.rata = true; if (Q.has('tinta')) M.gaya = true; this.K.pergi({ x: a[1], z: a[2], d: q('d') ?? Kamera.jarak(a[3]), yaw: q('yaw') ?? a[4], pitch: q('p') ?? 0.66 }, true); new ResizeObserver(() => { this.ubah = true; }).observe(this.bidang); this.cahaya(); this.terapkanTema();
    if (Q.has('polos')) document.body.classList.add('polos', 'bersih'); else { const laci = Q.get('laci'), p = Q.get('pantau'); if (TAB.includes(laci)) this.antar.buka(laci); else if (this.pantau.ada.includes(p)) this.pantau.buka(p); else if (LEBAR.matches && laci !== 'tutup') this.antar.buka(this.layanan.length ? 'ringkas' : 'tempat'); } this.ukuran();
  }
  ukuran() { const r = this.bidang.getBoundingClientRect(); this.W = Math.max(1, Math.round(r.width)); this.H = Math.max(1, Math.round(r.height)); this.kiri = r.left; this.atas = r.top; this.M.ukuran(this.W, this.H); this.K.ukuran(this.W, this.H); this.ubah = false; }
  // clock, weather and kind of day
  hitungHari() { const ms = Date.now(), jam = this.detik / 3600, j = this.jenisHari === 'otomatis' ? jenisHari(ms) : this.jenisHari; this.cuacaKini = this.cuaca === 'otomatis' ? cuacaSimulasi(ms, jam) : this.cuaca; this.angin = anginSimulasi(ms, jam, this.cuacaKini); const f = this.fase = faseHari(j, jam); if (MAP !== 'kota' && LUAR.has(f.kunci)) f.kunci += 'L'; this.armada.faktor = f.ramai; this.armada.faktorOrang = f.orang; if (f.tutup !== this.tutup) { this.tutup = f.tutup; this.lalin.aturTutup(f.tutup); } }
  cahaya() { this.hitungHari(); this.M.cahaya(this.detik / 3600, this.cuacaKini); this.sinar = this.detik; this.terapkanTema(); }
  terapkanTema() { const g = this.tema === 'ikut' ? U.uNight.value > 0.45 : this.tema === 'gelap'; document.documentElement.dataset.tema = g ? 'gelap' : 'terang'; document.querySelector('meta[name=theme-color]').content = g ? '#0c0f10' : '#e4e8e6'; }
  aturTema(v) { this.tema = v; simpan('tema', v); this.terapkanTema(); }
  setel(d) { this.live = false; this.detik = d; this.armada.tunda.clear(); this.antar.pita.tombol(); this.cahaya(); }
  langsung() { this.live = true; this.laju = 1; this.detik = wib(); this.armada.tunda.clear(); this.cahaya(); this.antar.tombol(); }
  jeda() { if (this.laju) { this.lama = this.laju; this.laju = 0; } else this.laju = this.lama || 1; this.live = false; this.antar.tombol(); }
  lajukan(v) { this.live = false; this.laju = v; this.antar.tombol(); }
  cuacakan(c) { this.cuaca = c; this.cahaya(); this.antar.segarLaci(); }
  aturHari(j) { this.jenisHari = j; this.cahaya(); this.antar.segarLaci(); }
  // view
  proyeksi(v) { this.K.rata = v; this.M.dirty = true; this.antar.ulangi('tampilan'); }
  gaya(v) { this.M.gaya = v; this.antar.ulangi('tampilan'); }
  miniatur(v) { this.lensa.on = v; simpan('miniatur', v ? 'nyala' : 'mati'); this.antar.ulangi('tampilan'); }
  namaPeta(v) { this.label.on2 = v; if (!v) this.label.kosong(); this.antar.ulangi('tampilan'); }
  anginkan(v) { this.tampilAngin = v; this.antar.ulangi('harian'); }
  modePeriksa(v) { this.memeriksa = v; document.body.classList.toggle('membidik', v || !!this.bidik); if (!v) this.periksa.tutup(); else this.bencana.rusak.muat().catch(e => console.error(e)); this.antar.ulangi('tampilan'); }
  bunyi(v) { this.suara.nyala(v).catch(e => console.error(e)); this.antar.ulangi('tampilan'); }
  gantiBahasa() { this.periksa.tutup(); this.pantau.bahasa(); this.antar.bahasa(); this.kartu.segar(); this.papanLaga.segar(); if (this.cctv.S) this.cctv.segar(); }
  /** Closes what lies on top: aiming, inspector, camera card, followed vehicle, drawer. */
  tutupTeratas() { if (document.body.classList.contains('polos')) this.antar.sembunyi(false); else if (this.bidik) this.batalBidik(); else if (this.periksa.on) this.periksa.tutup(); else if (this.cctv.S) this.cctv.buka(null); else if (this.ikut) this.lepas(); else this.antar.buka(null); }
  /** On small windows the drawer covers the map, so it makes room for a card. */
  lipat() { if (!LEBAR.matches) this.antar.buka(null); }
  // places
  pergi(x, z, d) { this.lepas(); this.K.pergi(d ? { x, z, d } : { x, z }); }
  keTempat(a) { this.lepas(); this.K.pergi({ x: a[1], z: a[2], d: Kamera.jarak(a[3]), yaw: a[4], pitch: 0.66 }); }
  pindah(map, i) { const q = new URLSearchParams(location.search); for (const k of ['t', 'd', 'p', 'yaw', 'bencana', 'lawan', 'hasil', 'akhir', 'datang']) q.delete(k); q.set('map', map); q.set('at', i); teks.textContent = T('muat'); muat.classList.remove('usai'); location.search = q; }
  // disasters
  async mulaiBencana(id, x, z, o = this.pilihanLaga()) { this.batalBidik(); this.lepas(); this.lipat(); this.gagalB = false; try { const j = this.bencana.mulai(id, x, z, o); this.antar.segarLaci(); await j; } catch (e) { console.error(e); this.bencana.menunggu = false; this.gagalB = true; } this.antar.segarLaci(); this.papanLaga.segar(); this.antar.hal.scrollTop = 0; }
  /** Opponent and result chosen for the robot battle, and the way a kaiju comes. */
  pilihanLaga() { return { lawan: ingat('lawan') || 'kaiju', hasil: ingat('hasil') || 'acak', datang: ingat('datang') || 'acak' }; }
  aturLaga(k, v) { simpan(k, v); }
  /** Sends the robot against the attacker that is in the city now, or starts the last battle again in the same place. */
  kirimRobot({ ulang = false, akhir = null } = {}) { const L = this.bencana.laga, [x, z] = ulang && L ? L.asal : [], o = { ...this.pilihanLaga(), akhir, kini: !ulang && !!this.bencana.penyerang }; if (ulang && L) o.lawan = L.lawan; return this.mulaiBencana('robot', x, z, o); }
  pulihkan() { this.bencana.pulih(); this.gagalB = false; this.antar.segarLaci(); this.M.dirty = true; }
  mulaiBidik(d) { this.bidik = d; this.lipat(); document.body.classList.add('membidik'); this.tulisBidik(); const r = this.bidang.getBoundingClientRect(); this.letakCincin(r.left + r.width / 2, r.top + r.height / 2); }
  tulisBidik() { const e = this.antar.bidikTeks; e.replaceChildren(el('b', { teks: T(this.bidik.id) }), el('p', { teks: T('klikPeta') }), tombol({ teks: T('batal'), onclick: () => this.batalBidik() })); e.hidden = false; }
  batalBidik() { if (!this.bidik) return; this.bidik = null; this.antar.bidikTeks.hidden = true; document.body.classList.toggle('membidik', this.memeriksa); this.cincin.visible = false; }
  /** Circle of the reach on the ground under the pointer. */
  letakCincin(cx, cy) {
    const p = this.K.titik(cx, cy); if (!p) return; const R = this.bidik.jangkau, w = Math.max(1.2, this.K.now.d * 0.0045), N = 96, v = new Float32Array(N * 18), t = (i, r) => { const a = i / N * 6.28319, x = p[0] + Math.cos(a) * r, z = p[1] + Math.sin(a) * r; return [x, this.K.tinggi(x, z) + 1, z]; }; for (let i = 0; i < N; i++) v.set([...t(i, R - w), ...t(i + 1, R + w), ...t(i, R + w), ...t(i, R - w), ...t(i + 1, R - w), ...t(i + 1, R + w)], i * 18);
    if (!this.cincin) { this.cincin = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xb5410f, depthTest: false, transparent: true, side: THREE.DoubleSide, toneMapped: false })); this.cincin.frustumCulled = false; this.cincin.renderOrder = 58; this.M.scene.add(this.cincin); } this.cincin.geometry.dispose(); this.cincin.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(v, 3)); this.cincin.visible = true;
  }
  // vehicles
  sasaran() { return this.ikut && ((this.ikut.includes('Kereta') && this.armada.ka.find(b => b.id === this.ikut)) || this.armada.bus.find(b => b.id === this.ikut) || this.armada.ka.find(b => b.id === this.ikut)); }
  ikuti(id) { this.ikut = id; const b = this.sasaran(); if (!b) { this.ikut = null; return; } if (this.cctv.S) this.cctv.buka(null); this.periksa.tutup(); this.ikut = id; this.lipat(); this.garisRute([b.lay]); this.ikutMode(); this.kartu.segar(); }
  ikutMode() { const K = this.K, b = this.sasaran(); if (!b) return; if (this.pita) this.pita.visible = !this.naik; K.pergi(this.naik ? { d: b.lay.bus ? 34 : 60, pitch: 0.3 } : { d: b.lay.bus ? 150 : 260, pitch: 0.62 }); K.ikut = () => { const q = this.sasaran(); return q ? [q.x, q.z, this.naik ? Math.atan2(-Math.cos(q.ry), Math.sin(q.ry)) : undefined] : null; }; }
  /** The camera goes with an aircraft and rises with it; its facts stay beside it. */
  ikutiPesawat(id) { this.udara.on = true; const a = this.udara.cari(id), { K } = this; if (!a) return; this.lepas(); if (this.cctv.S) this.cctv.buka(null); this.lipat(); this.periksa.pesawat(id, true); this.terbang = a; K.terbang = true; /* aircraft leave the map, and the camera goes with them */ K.pergi({ d: Math.min(K.to.d, 170), pitch: 0.36 }); K.ikut = () => { const q = this.udara.cari(id); if (!q) { this.lepas(); return null; } this.terbang = q; K.to.naik = q.y - (this.bidang.clientWidth < 620 ? K.to.d * 0.15 : 0); /* on a phone it flies above its card */ return [q.x, q.z]; }; }
  lepas() { if (this.terbang) { this.terbang = null; this.K.terbang = false; this.K.to.naik = 0; } if (!this.ikut) { this.K.ikut = null; return; } this.ikut = null; this.K.ikut = null; if (this.K.to.d < 90) this.K.pergi({ d: 160, pitch: 0.62 }); this.kartu.segar(); this.garisRute(null); }
  /** Draws lines on the streets and on the overview map. */
  garisRute(list) {
    if (this.pita) { this.M.scene.remove(this.pita); this.pita.geometry.dispose(); this.pita = null; } this.kecil.garis = list || null; if (!list) return; const p = [], c = [], ix = [], [X0, Z0, X1, Z1] = this.peta.slab, col = new THREE.Color(), o = {};
    for (const l of list) { col.set(l.warna); let last = -1; for (let s = 0; s <= l.jalur.L; s += 7) { l.jalur.at(s, o, 0, 4); if (o.x < X0 || o.z < Z0 || o.x > X1 || o.z > Z1) { last = -1; continue; } const y = 0.35 + (l.bus ? 0 : this.armada.relY(o.x)), g = l.bus ? -2.2 : 0, n = p.length / 3; for (const e of [-1.3, 1.3]) { p.push(o.x - o.uz * (g + e), y, o.z + o.ux * (g + e)); c.push(col.r, col.g, col.b); } if (last >= 0) ix.push(last, n, last + 1, last + 1, n, n + 1); last = n; } }
    if (!ix.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); this.pita = new THREE.Mesh(g, this.bPita ||= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); this.pita.renderOrder = 39; this.pita.frustumCulled = false; this.M.scene.add(this.pita); this.pita.updateMatrixWorld(true);
  }
  klik(px, py) { if (this.bidik) { const d = this.bidik, p = this.K.titik(px + this.kiri, py + this.atas); if (p) this.mulaiBencana(d.id, ...p); return; } const f = this.K.titik(px + this.kiri, py + this.atas); if (f) this.lensa.tahan(f[0], this.K.now.y + 6, f[1]); this.periksa.klik(px, py); }
  bingkai(t, dt) {
    const { M, K, armada, bencana, udara } = this, n = K.now, lalu = this.detik; if (this.ubah) this.ukuran(); if (this.live) this.detik = wib(); else this.detik = (this.detik + dt * this.laju) % 86400; let maju = this.detik - lalu; if (maju < -43200) maju += 86400; maju = Math.max(0, Math.min(maju, 0.1 * Math.max(1, this.laju))); const dtB = this.laju ? dt : 0;
    U.uTime.value += dtB; if (Math.abs(this.detik - this.sinar) > (this.laju > 60 ? 120 : 20)) this.cahaya(); if (this.ikut && !this.sasaran() && this.pernah) this.lepas(); this.pernah = !!this.ikut; bencana.maju(dtB, this.angin); K.maju(dt); M.alir(n.x, n.z); M.pasang(); udara.maju(dtB, this.detik, this.angin); M.nyala(Math.max(udara.terang, bencana.nyala), udara.terang > bencana.nyala ? [0.75, 0.85, 1] : bencana.rgb, bencana.gunung.abu); U.uAbu.value = bencana.gunung.abu;
    const F = M.frustum, V = this.v3 ||= new THREE.Vector3(), hujan = this.cuacaKini === 'hujan' || this.cuacaKini === 'badai'; armada.maju(this.detik, maju, Math.max(1, this.laju), K, (x, z) => Math.hypot(x - K.c.position.x, z - K.c.position.z) < 750 && F.containsPoint(V.set(x, 1, z)), this.cctv.S, hujan); M.r.info.reset(); M.bayangan(K); M.jalanJejak(U.uTime.value, n, n.d); this.lensa.maju(dt, K); this.hujan.atur(hujan, K.c, n.d, K.k); M.gambar(K.c, n, null, null, K.k);
    if (this.cctv.S && !document.body.classList.contains('polos')) { const k = this.cctv.kotak(); this.kc.aspect = k[2] / k[3]; this.kc.updateProjectionMatrix(); this.kc.updateMatrixWorld(); this.hujan.atur(hujan, this.kc, 60); M.gambar(this.kc, this.cctv.pusat, null, k); }
    this.label.segar(t); this.periksa.segar(t); if (t - (this.t4 || 0) > 250) { this.t4 = t; this.antar.segar(); this.papanLaga.segar(); this.kecil.segar(); this.suara.segar(); if (this.ikut) this.kartu.segar(); if (this.cctv.S) this.cctv.segar(); } if (t - (this.t1 || 0) > 900) { this.t1 = t; if (this.pantau.tampak) this.pantau.segar(); else if (this.antar.tab === 'ringkas') this.antar.kini.segar(); }
  }
}

async function mulai() {
  if (!document.createElement('canvas').getContext('webgl2')) { teks.textContent = T('tanpaGL'); batang.hidden = true; return; }
  const M = new Mesin(document.getElementById('kanvas')), P = await M.muat(MAP, './'), app = new App(M, P); window.__j = { M, K: app.K, P, U, app, berikutnya, judul, DAFTAR }; document.title = `${P.nama} | Jogjarama`; let last = performance.now(); const cukup = Math.min(6, M.petak.size), B = Q.get('bencana');
  requestAnimationFrame(function f(t) { requestAnimationFrame(f); const dt = Math.min(0.1, Math.max(0, (t - last) / 1000)); last = t; app.bingkai(t, dt); if (!window.__awal) batang.value = M.siap / cukup; if (M.siap >= cukup && !window.__awal) { window.__awal = performance.now(); muat.classList.add('usai'); if (DAFTAR.some(d => d.id === B)) { app.antar.jenis = B; app.antar.ulangi('bencana'); app.mulaiBencana(B, undefined, undefined, { ...app.pilihanLaga(), ...Object.fromEntries(['lawan', 'hasil', 'akhir', 'datang'].filter(k => Q.has(k)).map(k => [k, Q.get(k)])) }); } } if (M.semua && !window.__siap) window.__siap = performance.now(); });
}
mulai().catch(e => { console.error(e); batang.hidden = true; const ada = Object.hasOwn(YOGYA_MAPS, MAP); teks.replaceChildren(T(ada ? 'gagal' : 'petaSalah'), el('br'), tombol({ teks: T(ada ? 'ulang' : 'bukaKota'), onclick: () => (ada ? location.reload() : location.assign(location.pathname)) })); });
