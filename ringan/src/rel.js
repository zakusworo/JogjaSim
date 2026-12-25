import { YOGYA_MAPS } from '../../src/data/yogya-maps.js';
import { T } from './bahasa.js';
import { el, tulis } from './unsur.js';

const TINGGI = 44, lintang = m => m.at?.[1] ?? m.places.reduce((s, p) => s + p[2], 0) / m.places.length;
/** Maps from north to south. */
export const URUTAN = Object.entries(YOGYA_MAPS).map(([k, m]) => ({ k, nama: m.name, lat: lintang(m) })).sort((a, b) => b.lat - a.lat);

/** Heights for labels of equal height near their true places: they never overlap and stay inside [0, H]. */
export function susunLabel(y, H, t = TINGGI) { const p = y.map(v => Math.max(t / 2, v)); for (let i = 1; i < p.length; i++) p[i] = Math.max(p[i], p[i - 1] + t); let b = H - t / 2; for (let i = p.length - 1; i >= 0; i--) { p[i] = Math.min(p[i], b); b = p[i] - t; } return p; }

const jarak = m => (m < 80 ? '' : m < 950 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);
/** The axis of the city: places of the open map at their true north to south position, the camera on the line, and the next map at each end. */
export class Rel {
  constructor(app) {
    this.app = app; const [, Z0, , Z1] = app.peta.slab, i = URUTAN.findIndex(m => m.k === app.peta.map); this.Z0 = Z0; this.Z1 = Z1; this.T = [...app.peta.tempat].sort((a, b) => a[2] - b[2]); this.utara = URUTAN[i - 1]; this.selatan = URUTAN[i + 1];
    const ujung = m => el('button', { type: 'button', class: 'ujung', onclick: () => app.pindah(m.k, 0) }, el('small'), el('b')); this.u = ujung(this.utara); this.s = ujung(this.selatan); this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('aria-hidden', 'true'); this.kini = el('div', { class: 'kini' });
    this.r = el('input', { type: 'range', min: 0, max: 1000, step: 1, oninput: () => { app.lepas(); app.K.pergi({ z: Z0 + (Z1 - Z0) * this.r.value / 1000 }); } }); this.tombol = this.T.map(a => { const b = el('button', { type: 'button', onclick: () => { app.antar.lipatHp(); app.keTempat(a); } }, el('span', { teks: a[0] }), el('small')); b._a = a; return b; });
    this.isi = el('div', { id: 'sumbu', gaya: `height:${Math.max(4, this.T.length) * TINGGI}px` }, this.svg, this.r, this.kini, this.tombol); this.e = el('nav', { id: 'rel' }, this.u, this.isi, this.s); new ResizeObserver(() => this.gambar()).observe(this.isi); this.bahasa();
  }
  bahasa() { this.e.setAttribute('aria-label', T('poros')); this.r.setAttribute('aria-label', T('posisi')); for (const [b, m, k] of [[this.u, this.utara, 'keUtara'], [this.s, this.selatan, 'keSelatan']]) { b.disabled = !m; tulis(b.children[0], m ? T(k) : ''); tulis(b.children[1], m ? m.nama : T(k === 'keUtara' ? 'ujungUtara' : 'ujungSelatan')); } }
  gambar() {
    const H = this.isi.clientHeight; if (!H) return; const y = this.T.map(a => (a[2] - this.Z0) / (this.Z1 - this.Z0) * H), p = susunLabel(y, H); this.svg.innerHTML = `<path class="tiang" d="M22 0V${H}"/><path d="${y.map((v, i) => `M22 ${v.toFixed(1)}C34 ${v.toFixed(1)} 36 ${p[i].toFixed(1)} 48 ${p[i].toFixed(1)}`).join('')}"/>${y.map(v => `<circle cx="22" cy="${v.toFixed(1)}" r="4.5"/>`).join('')}`; this.tombol.forEach((b, i) => { b.style.top = `${p[i] - TINGGI / 2}px`; }); this.segar();
  }
  segar() { if (!this.isi.clientHeight) return; const n = this.app.K.now, f = Math.max(0, Math.min(1, (n.z - this.Z0) / (this.Z1 - this.Z0))); this.kini.style.top = `${f * 100}%`; if (!this.r.matches(':active')) this.r.value = Math.round(f * 1000); this.r.setAttribute('aria-valuetext', this.app.namaDekat || ''); for (const b of this.tombol) { const a = b._a; tulis(b.lastChild, jarak(Math.hypot(a[1] - n.x, a[2] - n.z))); if (a === this.app.dekat) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current'); } }
}
