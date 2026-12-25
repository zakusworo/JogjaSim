import { T } from './bahasa.js';
import { kode } from './pantau.js';
import { daftar, el, ikon, tombol, tulis, warnaKode } from './unsur.js';

const urut = (a, b) => a.localeCompare(b, 'id', { numeric: true }), huruf = s => s[0].toUpperCase() + s.slice(1);
/** The first page of the panel: what the hour means, and where the city moves or waits. Every row leads to the thing itself. */
export class Ringkasan {
  constructor(app) {
    this.app = app; const { layanan, perhentian, lalin } = app, B = layanan.filter(l => l.bus); this.warna = new Map(B.map(l => [kode(l), l.warna])); this.fase = el('p', { class: 'fase' }); this.jalan = el('p', { class: 'catatan' }); this.rusak = tombol({ class: 'lebar', onclick: () => app.antar.buka('bencana') }); this.e = [el('section', { class: 'isi' }, this.fase, this.jalan, this.rusak)];
    if (B.length) { this.jb = el('h3'); this.bus = el('div'); this.kb = el('p', { class: 'kosong' }); this.semua = tombol({ class: 'lebar', onclick: () => app.pantau.buka('bus') }); this.e.push(el('section', { class: 'isi rapat' }, this.jb, this.bus, this.kb, this.semua)); }
    if (perhentian.some(p => !p.bus)) { this.jk = el('h3'); this.ka = el('div'); this.kk = el('p', { class: 'kosong' }); this.e.push(el('section', { class: 'isi rapat' }, this.jk, this.ka, this.kk)); }
    if (app.udara.lapangan) { this.jp = el('h3'); this.terbang = el('div'); this.kp = el('p', { class: 'kosong' }); this.semuaP = tombol({ class: 'lebar', onclick: () => app.pantau.buka('udara') }); this.e.push(el('section', { class: 'isi rapat' }, this.jp, this.terbang, this.kp, this.semuaP)); }
    if (lalin.simpang.length) { this.js = el('h3'); this.simpang = el('div'); this.ks = el('p', { class: 'kosong' }); this.e.push(el('section', { class: 'isi rapat' }, this.js, this.simpang, this.ks)); }
    this.cat = el('p', { class: 'kosong' }); this.e.push(this.cat);
  }
  pasang(wadah) { wadah.append(...this.e); this.segar(); }
  batang(klik) { const r = el('button', { type: 'button', class: 'batang', onclick: () => klik(r._d) }); r.k = el('span', { class: 'kode' }); r.a = el('span', { class: 'apa' }); r.g = el('i'); r.c = el('b'); r.append(r.k, r.a, el('span', { class: 'jalur' }, r.g), r.c); return r; }
  segar() {
    const { app } = this, { armada, lalin, K, bencana, pantau, detik } = app, n = K.now, dekat = q => Math.hypot(q.x - n.x, q.z - n.z), R = n.d < 3200 ? Math.max(260, n.d * 1.25) : 0; tulis(this.fase, `${huruf(T(app.fase.kunci))}.`);
    const A = R ? lalin.A.filter(a => dekat(a) < R) : [], v = A.length ? A.reduce((s, a) => s + a.v, 0) / A.length * 3.6 : 0; tulis(this.jalan, A.length > 4 ? T('rJalan', A.length, Math.round(v)) : T('rSepi')); this.rusak.hidden = !bencana.ada; if (bencana.ada) tulis(this.rusak, T('rRusak', (bencana.rusak.hitung || []).slice(1).reduce((a, b) => a + (b || 0), 0)));
    if (this.bus) { const N = new Map(); for (const b of armada.bus) if (b.dalam) N.set(kode(b.lay), (N.get(kode(b.lay)) || 0) + 1); const D = [...N].sort((a, b) => b[1] - a[1] || urut(a[0], b[0])).slice(0, 6), maks = Math.max(1, D[0]?.[1] || 0); tulis(this.jb, T('rBus')); tulis(this.semua, T('rSemua', armada.bus.filter(b => b.dalam).length)); this.semua.hidden = !D.length; tulis(this.kb, D.length ? '' : T('tidakAda')); this.kb.hidden = !!D.length; daftar(this.bus, D, d => d[0], () => this.batang(d => pantau.jalur(d[0])), (r, [k, c]) => { r.k.style.cssText = warnaKode(this.warna.get(k)); r.g.style.setProperty('--w', this.warna.get(k)); tulis(r.k, k); r.a.hidden = true; r.g.style.width = `${c / maks * 100}%`; tulis(r.c, c); r.setAttribute('aria-label', T('rBaris', k, c)); }); }
    if (this.ka) { const st = app.perhentian.filter(p => !p.bus).sort((a, b) => dekat(a) - dekat(b))[0]; tulis(this.jk, T('rKa', st.n)); const c = pantau.isiPapan(this.ka, st, detik, 3); this.kk.hidden = !!c; tulis(this.kk, c ? '' : T('kosongTiba')); }
    if (this.terbang) { tulis(this.jp, T('terbangNanti')); const c = pantau.isiTerbang(this.terbang, detik, 3); this.kp.hidden = !!c; tulis(this.kp, c ? '' : T('kosongTerbang')); tulis(this.semuaP, T('semuaPesawat')); }
    if (this.simpang) { const S = lalin.simpang.filter(s => dekat(s) < R).map(s => ({ s, n: lalin.antrean(s).reduce((a, b) => a + b, 0) })).filter(q => q.n).sort((a, b) => b.n - a.n).slice(0, 4), maks = Math.max(1, S[0]?.n || 0); tulis(this.js, T('rAntre')); this.ks.hidden = !!S.length; tulis(this.ks, S.length ? '' : T(R ? 'rLancar' : 'rZum')); daftar(this.simpang, S, q => q.s.id, () => { const r = this.batang(q => app.cctv.buka(q.s)); r.classList.add('dua'); r.k.replaceChildren(ikon('kamera')); r.k.style.cssText = '--w:var(--dasar2);--t:var(--tinta)'; return r; }, (r, q) => { tulis(r.a, q.s.nama); r.g.style.width = `${q.n / maks * 100}%`; tulis(r.c, q.n); r.setAttribute('aria-label', T('rBarisS', q.s.nama, q.n)); }); }
    tulis(this.cat, T('rCatatan'));
  }
}
