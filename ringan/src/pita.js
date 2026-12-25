import { jamTeks } from './angkutan.js';
import { T } from './bahasa.js';
import { pasaran } from './jadwal.js';
import { ramai } from './lalin.js';
import { kode } from './pantau.js';
import { el, ikon, tombol, tulis } from './unsur.js';

const N = 288, LAJU = [1, 10, 60];
/** Departures in each five minutes of the day: how many, and the line that has most of them. */
export function benangHari(layanan) {
  const B = Array.from({ length: N }, () => ({ n: 0, per: new Map() }));
  for (const l of layanan) for (const t of l.pergi) { const b = B[Math.floor((t % 86400) / 300)], k = kode(l), q = b.per.get(k) || { k, warna: l.warna, n: 0 }; q.n++; b.n++; b.per.set(k, q); }
  return B.map(({ n, per }) => { const a = [...per.values()].sort((x, y) => y.n - x.n || (x.k < y.k ? -1 : 1))[0]; return { n, kode: a?.k, warna: a?.warna }; });
}

/** Top edge of the page: clock, the 24 hours as lurik threads, and the speed of the clock. */
export class Pita {
  constructor(app) {
    this.app = app; this.B = benangHari(app.layanan); this.maks = Math.max(1, ...this.B.map(b => b.n)); this.jam = el('output'); this.hari = el('small'); this.c = el('canvas', { 'aria-hidden': 'true' }); this.jarum = el('div', { id: 'jarum' }); this.tip = el('div', { id: 'benang', hidden: true });
    this.r = el('input', { type: 'range', min: 0, max: 1439, step: 1, id: 'hari', oninput: () => { app.setel(+this.r.value * 60); this.baca(+this.r.value / 1440); } }); this.skala = el('ol', { 'aria-hidden': 'true' }, [0, 3, 6, 9, 12, 15, 18, 21, 24].map(h => el('li', { gaya: `left:${h / 24 * 100}%`, teks: String(h).padStart(2, '0') })));
    this.l = el('div', { id: 'lurik' }, this.c, this.skala, this.jarum, this.r, this.tip); this.l.addEventListener('pointermove', e => { const b = this.l.getBoundingClientRect(); this.baca((e.clientX - b.left) / b.width); }); this.l.addEventListener('pointerleave', () => { this.tip.hidden = true; }); this.r.addEventListener('blur', () => { this.tip.hidden = true; });
    this.live = tombol({ onclick: () => app.langsung() }); this.main = tombol({ class: 'ikonik', onclick: () => app.jeda() }); this.laju = LAJU.map(v => tombol({ class: 'cepat', teks: `${v}×`, onclick: () => app.lajukan(v) }));
    document.getElementById('pita').append(el('div', { id: 'jam' }, this.jam, this.hari), this.l, el('div', { class: 'laju' }, this.live, this.main, this.laju)); new ResizeObserver(() => this.gambar()).observe(this.l); this.bahasa();
  }
  bahasa() { document.getElementById('pita').setAttribute('aria-label', T('waktu')); this.r.setAttribute('aria-label', T('hari')); tulis(this.live, T('langsung')); this.laju.forEach((b, i) => b.setAttribute('aria-label', `${T('laju')} ${LAJU[i]}×`)); this.tombol(); this.segar(); }
  tombol() { const a = this.app, main = a.laju > 0; this.live.setAttribute('aria-pressed', a.live); this.main.replaceChildren(ikon(main ? 'jeda' : 'main')); this.main.setAttribute('aria-label', T(main ? 'jeda' : 'main')); this.main.title = T(main ? 'jeda' : 'main'); this.laju.forEach((e, i) => e.setAttribute('aria-pressed', !a.live && a.laju === LAJU[i])); }
  /** What one thread says, next to the pointer. */
  baca(f) { const i = Math.max(0, Math.min(N - 1, Math.floor(f * N))), b = this.B[i], w = this.l.clientWidth; tulis(this.tip, `${jamTeks(i * 300)}  ${b.n ? T(b.n === 1 ? 'benang1' : 'benang', b.n, b.kode) : T('benang0')}`); this.tip.hidden = false; this.tip.style.left = `${Math.max(0, Math.min(w - this.tip.offsetWidth, f * w - this.tip.offsetWidth / 2))}px`; }
  /** Cloth: indigo ground at night, white by day, the two woven thread by thread at dawn and dusk. */
  gambar() {
    const w = this.c.clientWidth, h = this.c.clientHeight, r = Math.min(3, devicePixelRatio || 1); if (!w) return; this.c.width = Math.round(w * r); this.c.height = Math.round(h * r); const g = this.c.getContext('2d'), W = this.c.width, H = this.c.height;
    for (let i = 0; i < N; i++) {
      const x0 = Math.round(i / N * W), x1 = Math.round((i + 1) / N * W), jam = i / 12, d = Math.min(1, Math.max(0, (6.3 - Math.abs(jam - 11.75)) / 1.1 + 0.5)), gelap = d <= 0 || d < 1 && (i * 0.618) % 1 > d, b = this.B[i], tebal = Math.max(1, Math.round((x1 - x0) * (b.n ? 0.8 : 0.34)));
      g.fillStyle = gelap ? '#1a2151' : '#ffffff'; g.fillRect(x0, 0, x1 - x0, H); if (b.n) { g.globalAlpha = 0.35 + 0.65 * Math.sqrt(b.n / this.maks); g.fillStyle = b.warna; } else { g.globalAlpha = 0.18 + 0.34 * Math.min(1, ramai(jam)); g.fillStyle = gelap ? '#aab1d8' : '#545b84'; } g.fillRect(x0, 0, tebal, H); g.globalAlpha = 1;
    }
  }
  segar() { const { detik } = this.app, m = Math.floor(detik / 60), q = pasaran(Date.now(), document.documentElement.lang); tulis(this.jam, jamTeks(detik)); tulis(this.hari, `${q.hari} ${q.pasaran}`); if (!this.r.matches(':active')) this.r.value = m; this.r.setAttribute('aria-valuetext', jamTeks(detik)); this.jarum.style.left = `${detik / 864}%`; }
}
