import { YOGYA_MAPS } from '../../src/data/yogya-maps.js';
import { jamTeks } from './angkutan.js';
import { U } from './bahan.js';
import { T } from './bahasa.js';
import { pasaran } from './jadwal.js';
import { ramai } from './lalin.js';
import { kode } from './pantau.js';
import { URUTAN } from './rel.js';
import { el, ikon, tombol, tulis } from './unsur.js';

const N = 288, LAJU = [1, 10, 60], warna = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
/** Departures in each five minutes of the day: how many, and the line that has most of them. */
export function benangHari(layanan) {
  const B = Array.from({ length: N }, () => ({ n: 0, per: new Map() }));
  for (const l of layanan) for (const t of l.pergi) { const b = B[Math.floor((t % 86400) / 300)], k = kode(l), q = b.per.get(k) || { k, warna: l.warna, n: 0 }; q.n++; b.n++; b.per.set(k, q); }
  return B.map(({ n, per }) => { const a = [...per.values()].sort((x, y) => y.n - x.n || (x.k < y.k ? -1 : 1))[0]; return { n, kode: a?.k, warna: a?.warna }; });
}

/** Header (map, search, weather, clock) and the chart of the day under the map, which also sets the clock. */
export class Pita {
  constructor(app) {
    this.app = app; this.B = benangHari(app.layanan); this.maks = Math.max(1, ...this.B.map(b => b.n)); this.ada = this.B.some(b => b.n);
    this.peta = el('select', { id: 'peta', onchange: () => app.pindah(this.peta.value, 0) }, URUTAN.map(m => { const o = el('option', { value: m.k, teks: YOGYA_MAPS[m.k].name }); o.selected = m.k === app.peta.map; return o; })); this.kotakCari = el('div', { id: 'kotak-cari' });
    this.cuaca = el('button', { type: 'button', id: 'cuaca', onclick: () => app.antar.buka(app.antar.tab === 'harian' ? null : 'harian') }, this.ic = el('span', { class: 'gambar' }), el('span', {}, this.cu = el('b'), this.fa = el('small'))); this.jam = el('output'); this.hari = el('small');
    this.live = tombol({ class: 'live', onclick: () => app.langsung() }); this.main = tombol({ class: 'ikonik', onclick: () => app.jeda() }); this.laju = LAJU.map(v => tombol({ class: 'cepat', teks: `${v}×`, onclick: () => app.lajukan(v) }));
    document.getElementById('pita').append(el('label', { class: 'pilih' }, this.lp = el('span', { class: 'samar' }), this.peta, ikon('turun')), this.kotakCari, this.cuaca, el('div', { id: 'jam' }, this.jam, this.hari), el('div', { class: 'laju', role: 'group' }, this.live, this.main, this.laju));
    this.c = el('canvas', { 'aria-hidden': 'true' }); this.jarum = el('div', { id: 'jarum' }); this.r = el('input', { type: 'range', min: 0, max: 1439, step: 1, id: 'hari', oninput: () => { app.setel(+this.r.value * 60); this.tunjuk = null; this.segar(); } }); this.skala = el('ol', { 'aria-hidden': 'true' }, [0, 3, 6, 9, 12, 15, 18, 21, 24].map(h => el('li', { gaya: `left:${h / 24 * 100}%`, teks: String(h).padStart(2, '0') })));
    this.l = el('div', { id: 'grafik' }, this.c, this.jarum, this.skala, this.r); this.l.addEventListener('pointermove', e => { const b = this.l.getBoundingClientRect(); this.tunjuk = (e.clientX - b.left) / b.width; this.baca(); }); this.l.addEventListener('pointerleave', () => { this.tunjuk = null; this.baca(); });
    this.w = document.getElementById('waktu'); this.w.append(el('div', { class: 'atas' }, this.jd = el('h2'), this.tip = el('p', { id: 'benang' })), this.l); new ResizeObserver(() => { this.sidik = ''; this.gambar(); }).observe(this.l); this.bahasa();
  }
  bahasa() { document.getElementById('pita').setAttribute('aria-label', T('waktu')); this.w.setAttribute('aria-label', T(this.ada ? 'grafik' : 'grafikJalan')); tulis(this.jd, T(this.ada ? 'grafik' : 'grafikJalan')); tulis(this.lp, T('petaIni')); this.r.setAttribute('aria-label', T('hari')); tulis(this.live, T('langsung')); this.laju.forEach((b, i) => b.setAttribute('aria-label', `${T('laju')} ${LAJU[i]}×`)); this.tombol(); this.segar(); }
  tombol() { const a = this.app, main = a.laju > 0; this.live.setAttribute('aria-pressed', a.live); this.main.replaceChildren(ikon(main ? 'jeda' : 'main')); this.main.setAttribute('aria-label', T(main ? 'jeda' : 'main')); this.main.title = T(main ? 'jeda' : 'main'); this.laju.forEach((e, i) => e.setAttribute('aria-pressed', !a.live && a.laju === LAJU[i])); }
  /** What one bar says: the bar under the pointer, else the present one. */
  baca() { const f = this.tunjuk ?? this.app.detik / 86400, i = Math.max(0, Math.min(N - 1, Math.floor(f * N))), b = this.B[i]; tulis(this.tip, `${jamTeks(i * 300)}  ${!this.ada ? T('padat', Math.round(100 * Math.min(1, ramai(i / 12)))) : b.n ? T(b.n === 1 ? 'benang1' : 'benang', b.n, b.kode) : T('benang0')}`); }
  /** Bars of the day. On a narrow chart several five-minute steps share one bar. */
  gambar() {
    const w = this.c.clientWidth, h = this.c.clientHeight, r = Math.min(3, devicePixelRatio || 1), kini = Math.floor(this.app.detik / 300), sidik = `${w}|${h}|${kini}|${document.documentElement.dataset.tema}`; if (!w || sidik === this.sidik) return; this.sidik = sidik; this.c.width = Math.round(w * r); this.c.height = Math.round(h * r);
    const g = this.c.getContext('2d'), k = [1, 2, 3, 4, 6].find(q => w / (N / q) >= 3) || 6, n = N / k, L = w / n, W = { malam: warna('--dasar2'), lalu: warna('--tinta'), nanti: warna('--nanti'), garis: warna('--garis') }; g.scale(r, r); g.fillStyle = W.malam; g.fillRect(0, 0, w * 5.6 / 24, h); g.fillRect(w * 17.8 / 24, 0, w, h);
    for (let i = 0; i < n; i++) { let v = 0; for (let j = 0; j < k; j++) v += this.ada ? this.B[i * k + j].n / this.maks : Math.min(1, ramai((i * k + j) / 12)); v /= k; const t = v ? Math.max(1.5, v * (h - 3)) : 0; g.fillStyle = (i + 1) * k <= kini + 1 ? W.lalu : W.nanti; g.fillRect(i * L + L * 0.14, h - t, L * 0.72, t); } g.fillStyle = W.garis; g.fillRect(0, h - 1, w, 1);
  }
  segar() {
    const { detik, cuacaKini: c, fase } = this.app, m = Math.floor(detik / 60), q = pasaran(Date.now(), document.documentElement.lang); tulis(this.jam, jamTeks(detik)); tulis(this.hari, `${q.hari} ${q.pasaran}`); if (!this.r.matches(':active')) this.r.value = m; this.r.setAttribute('aria-valuetext', jamTeks(detik)); this.jarum.style.left = `${detik / 864}%`;
    const g = c === 'cerah' && U.uNight.value > 0.45 ? 'malam' : c; if (g !== this.g) { this.g = g; this.ic.replaceChildren(ikon(g)); } tulis(this.cu, T(c)); tulis(this.fa, T(fase.kunci)); this.cuaca.title = T('cuacaKe'); this.baca(); this.gambar();
  }
}
