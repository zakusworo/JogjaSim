import { YOGYA_MAPS } from '../../src/data/yogya-maps.js';
import { T } from './bahasa.js';
import { el, tulis } from './unsur.js';

const TINGGI = 44, lintang = m => m.at?.[1] ?? m.places.reduce((s, p) => s + p[2], 0) / m.places.length;
/** Maps from north to south. */
export const URUTAN = Object.entries(YOGYA_MAPS).map(([k, m]) => ({ k, nama: m.name, lat: lintang(m) })).sort((a, b) => b.lat - a.lat);

/** Heights for labels of equal height near their true places: they never overlap and stay inside [0, H]. */
export function susunLabel(y, H, t = TINGGI) { const p = y.map(v => Math.max(t / 2, v)); for (let i = 1; i < p.length; i++) p[i] = Math.max(p[i], p[i - 1] + t); let b = H - t / 2; for (let i = p.length - 1; i >= 0; i--) { p[i] = Math.min(p[i], b); b = p[i] - t; } return p; }

/** Left edge of the page: the line from Merapi to the south sea, with the camera on it. */
export class Rel {
  constructor(app) {
    this.app = app; this.e = document.getElementById('rel'); const [, Z0, , Z1] = app.peta.slab, i = URUTAN.findIndex(m => m.k === app.peta.map); this.Z0 = Z0; this.Z1 = Z1; this.T = app.peta.tempat.map((a, n) => ({ a, n })).sort((a, b) => a.a[2] - b.a[2]); this.utara = URUTAN[i - 1]; this.selatan = URUTAN[i + 1];
    const ujung = m => el('button', { type: 'button', class: 'ujung', onclick: () => app.pindah(m.k, 0) }, el('span'), el('b')); this.u = ujung(this.utara); this.s = ujung(this.selatan); this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('aria-hidden', 'true'); this.kini = el('div', { class: 'kini' });
    this.r = el('input', { type: 'range', min: 0, max: 1000, step: 1, oninput: () => { app.lepas(); app.K.pergi({ z: Z0 + (Z1 - Z0) * this.r.value / 1000 }); } }); this.isi = el('div', { id: 'sumbu' }, this.svg, this.r, this.kini); this.e.append(this.u, this.isi, this.s); new ResizeObserver(() => this.gambar()).observe(this.isi); this.bahasa();
  }
  bahasa() { this.e.setAttribute('aria-label', T('poros')); this.r.setAttribute('aria-label', T('posisi')); for (const [b, m, k] of [[this.u, this.utara, 'keUtara'], [this.s, this.selatan, 'keSelatan']]) { b.disabled = !m; tulis(b.children[0], m ? T(k) : ''); tulis(b.children[1], m ? m.nama : T(k === 'keUtara' ? 'ujungUtara' : 'ujungSelatan')); } }
  gambar() {
    const H = this.isi.clientHeight, x = this.isi.clientWidth; if (!x || H < 60) return; const muat = Math.floor(H / TINGGI), pilih = this.T.length <= muat ? this.T : this.T.filter(q => q.n < muat), y = pilih.map(q => (q.a[2] - this.Z0) / (this.Z1 - this.Z0) * H), p = susunLabel(y, H), X = 16 - (x < 130 ? 2 : 0), kiri = x < 130 ? 34 : 44; for (const b of this.isi.querySelectorAll('button')) b.remove();
    this.svg.innerHTML = `<path class="tiang" d="M${X} 0V${H}"/><path d="${y.map((v, i) => `M${X} ${v.toFixed(1)}h9L${kiri} ${p[i].toFixed(1)}`).join('')}"/>`; this.tombol = pilih.map((q, i) => { const b = el('button', { type: 'button', gaya: `top:${p[i] - TINGGI / 2}px`, teks: q.a[0], onclick: () => this.app.keTempat(q.a) }); b._a = q.a; this.isi.append(b); return b; }); this.segar();
  }
  segar() { const f = Math.max(0, Math.min(1, (this.app.K.now.z - this.Z0) / (this.Z1 - this.Z0))); this.kini.style.top = `${f * 100}%`; if (!this.r.matches(':active')) this.r.value = Math.round(f * 1000); this.r.setAttribute('aria-valuetext', this.app.namaDekat || ''); for (const b of this.tombol || []) if (b._a === this.app.dekat) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current'); }
}
