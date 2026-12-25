import * as THREE from 'three';
import { T } from './bahasa.js';
import { TINGKAT } from './rusak.js';
import { el, tombol } from './unsur.js';

const D = new THREE.Vector3(), O = [0, 0], RUPA = ['rumah', 'ruko', 'gedung', 'ikon'], mata = (ux, uz) => T('mata8n').split(' ')[Math.round(Math.atan2(uz, ux) / (Math.PI / 4) + 8) % 8], kmj = v => `${Math.round(v * 3.6)} km/h`;
/** Entry of a ray into a turned box, or -1. */
export function kotakSinar(P, D, x, z, L, W, a, y, h) { const c = Math.cos(a), s = Math.sin(a), ox = P.x - x, oz = P.z - z; let t0 = 0, t1 = 1e9; for (const [q, d, e] of [[ox * c + oz * s, D.x * c + D.z * s, L / 2], [-ox * s + oz * c, -D.x * s + D.z * c, W / 2], [P.y - y - h / 2, D.y, h / 2]]) { const u = (-e - q) / (d || 1e-9), v = (e - q) / (d || 1e-9); t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } return t0 < t1 ? t0 : -1; }

/** Tells what was clicked. Without the Inspect switch only buses, trains, aircraft and named buildings answer. */
export class Periksa {
  constructor(app) { this.app = app; this.on = null; this.e = el('div', { class: 'incar', hidden: true }); app.label.e.append(this.e); }
  tutup() { if (this.app.terbang) this.app.lepas(); this.on = null; this.e.hidden = true; this.app.antar.rincian.hidden = true; }
  pilih(isi) { this.on = isi; this.e.hidden = false; }
  terdekat(list, px, py, r, y) { let b = null, f = r; for (const v of list) if (this.app.label.layar(v.x, (v.y || 0) + y, v.z, this.app.K.c, O)) { const d = Math.hypot(O[0] - px, O[1] - py); if (d < f) { f = d; b = v; } } return b; }
  /** The aircraft under the pointer: by its shape near by, by its place on the screen from far away. */
  pesawatDi(px, py, r) { const { udara, K } = this.app, P = K.c.position, A = [...udara.di, ...(udara.lintas?.on ? [udara.lintas] : [])]; if (!A.length) return null; D.set(px / this.app.W * 2 - 1, 1 - py / this.app.H * 2, 0.5).unproject(K.c).sub(P).normalize(); let b = null, f = 1e9; for (const a of A) { const [l, w, h] = a.id === 'lintas' ? [27, 27, 8] : [38, 34, 12], t = kotakSinar(P, D, a.x, a.z, l, w, -a.ry, a.y, h); if (t >= 0 && t < f) { f = t; b = a; } } return b || this.terdekat(A, px, py, r, 4); }
  /** Facts about an aircraft; they follow it as long as it exists. */
  pesawat(id, ikut = false) {
    const { antar, udara } = this.app, di = () => udara.cari(id), a = di(); if (!a) return; this.tutup(); const lintas = id === 'lintas', isi = a => [['tahap', T(lintas ? 'p-lintas' : `p-${a.fase}`)], ['laju2', kmj(a.laju)], ['ketinggian', a.y > 2 ? T('tinggiI', Math.round(a.y / 10) * 10) : T('diTanah')], ['arah', mata(Math.cos(a.ry), -Math.sin(a.ry))]];
    antar.tampilInfo(T(lintas ? 'baling' : 'jet'), [...isi(a), ...(lintas ? [] : [['stand', T('standKe', a.stand)]]), ['sumberB', T(lintas ? 'lintasI' : 'terbangI')]], ikut ? null : tombol({ teks: T('ikuti'), onclick: () => this.app.ikutiPesawat(id) })); this.pilih({ di, y: 4, segar: b => { for (const [k, v] of isi(b)) antar.ubahInfo(k, v); } });
  }
  klik(px, py) {
    const { app } = this, { armada, K, lalin, antar } = app, penuh = app.memeriksa, r = matchMedia('(pointer:coarse)').matches ? 30 : 22, Z = this.pesawatDi(px, py, r); if (Z) return penuh ? this.pesawat(Z.id) : app.ikutiPesawat(Z.id); const A = this.terdekat([...armada.ka, ...armada.bus].filter(b => b.dalam), px, py, r + 4, 1.5); if (A && !penuh) return app.ikuti(A.id); this.tutup();
    if (A) { const { lay } = A; antar.tampilInfo(lay.r.nama, [['laju2', kmj(A.v || 0)], ['arah', mata(Math.cos(A.ry), -Math.sin(A.ry))], ['sumberB', T(lay.bus ? 'jadwal' : 'jadwalKa')]], tombol({ teks: T('ikuti'), onclick: () => { this.tutup(); app.ikuti(A.id); } })); return this.pilih({ di: () => [...armada.ka, ...armada.bus].find(b => b.id === A.id), y: 2, segar: b => { antar.ubahInfo('laju2', kmj(b.v || 0)); antar.ubahInfo('arah', mata(Math.cos(b.ry), -Math.sin(b.ry))); } }); }
    if (penuh) {
      const m = this.terdekat(lalin.A, px, py, r, 0.8); if (m) { const jl = () => lalin.nama[m.e.n] || '·'; antar.tampilInfo(T(m.j), [['laju2', kmj(m.v)], ['arah', mata(m.ux, m.uz)], ['jalan', jl()], ['sumberB', T('simulasi')]]); return this.pilih({ di: () => (lalin.A.includes(m) ? m : null), y: 1, segar: () => { antar.ubahInfo('laju2', kmj(m.v)); antar.ubahInfo('arah', mata(m.ux, m.uz)); antar.ubahInfo('jalan', jl()); } }); }
      const w = this.terdekat(armada.pejalan(), px, py, r, 1); if (w) { const v = q => `${((q.laju ?? q.v) * 3.6).toFixed(1)} km/h`; antar.tampilInfo(T(w.gaya === undefined ? 'pejalan' : ['orangDiam', 'orangJalan', 'orangLari'][w.gaya]), [['laju2', v(w)], ['arah', mata(w.ux, w.uz)], ['sumberB', T('simulasi')]]); return this.pilih({ di: () => armada.pejalan().find(q => q.i === w.i), y: 1, segar: q => { antar.ubahInfo('laju2', v(q)); antar.ubahInfo('arah', mata(q.ux, q.uz)); } }); }
    }
    const c = K.c, P = c.position; D.set(px / app.W * 2 - 1, 1 - py / app.H * 2, 0.5).unproject(c).sub(P).normalize(); let g = null, f = 1e9; for (const q of app.peta.bangunan) { const t = kotakSinar(P, D, q[2], q[3], q[4] * 2, q[5] * 2, q[6], K.tinggi(q[2], q[3]), q[7]); if (t >= 0 && t < f) { f = t; g = q; } }
    if (!penuh) { if (g) this.bangunan(g[0], g[2], g[3], g[4] * 2, g[5] * 2, g[7], null); return; } const R = app.bencana.rusak, sinar = P.clone(), arah = D.clone(); if (!R.n) antar.tampilInfo(T('memuatB'), []);
    R.muat().then(() => { const i = R.sinar(sinar, arah); if (i < 0) { this.tutup(); return; } const sama = g && Math.hypot(g[2] - R.x[i], g[3] - R.z[i]) < g[4] + g[5] && Math.abs(g[7] - R.h[i]) < R.h[i] * 0.6 + 4; this.bangunan(sama ? g[0] : T('tanpaNama'), R.x[i], R.z[i], R.L[i], R.W[i], R.h[i], i); }).catch(e => { console.error(e); antar.tampilInfo(T('gagalB'), []); });
  }
  bangunan(nama, x, z, L, W, h, i) { const { antar, K, bencana } = this.app, R = bencana.rusak, keadaan = () => T(`k${i === null ? 0 : TINGKAT(R.v[i])}`), y = K.tinggi(x, z); antar.tampilInfo(nama, [...(i === null ? [] : [['jenis', T(RUPA[R.jenis[i]])]]), ['tinggi', T('tinggiI', Math.round(h))], ['denah', `${Math.round(L)} × ${Math.round(W)} m`], ...(i === null ? [] : [['keadaan', keadaan()], ['sumberB', T(R.jenis[i] === 3 ? 'bIkon' : 'bOsm')]])]); this.pilih({ di: () => ({ x, y, z }), y: h, segar: () => antar.ubahInfo('keadaan', keadaan()) }); }
  /** Keeps the mark on the picked thing; it is dropped when the thing leaves the map. */
  segar(t) { if (!this.on) return; const v = this.on.di(); if (!v) return this.tutup(); const p = this.app.label.layar(v.x, (v.y || 0) + this.on.y, v.z, this.app.K.c, O); this.e.style.transform = p ? `translate(${(O[0] - 17).toFixed(1)}px,${(O[1] - 17).toFixed(1)}px)` : 'translate(-99px,0)'; if (t - (this.t || 0) > 300) { this.t = t; this.on.segar(v); } }
}
