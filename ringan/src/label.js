import * as THREE from 'three';
import { kode } from './pantau.js';
import { el, tulis, warnaKode } from './unsur.js';

const V = new THREE.Vector3(), BATAS = [0, 5200, 2300, 950];
/** Names over the map as page elements: always sharp, and only as many as fit without touching. */
export class Label {
  constructor(app) {
    this.app = app; this.on2 = true; this.e = el('div', { id: 'label', 'aria-hidden': 'true' }); const P = app.peta, y = (x, z) => app.K.tinggi(x, z);
    this.L = [...P.tempat.map(a => ({ n: a[0], x: a[1], z: a[2], t: 'bendera', max: 9000, p: 0, h: 17 })), ...app.perhentian.map(p => ({ n: p.n.replace(/^Halte /, ''), x: p.x, z: p.z, t: 'bendera', max: p.bus ? 620 : 7000, p: p.bus ? 3 : 1, h: p.bus ? 4 : 14, stop: p, w: [...p.ref.values()][0] })), ...P.label.map(a => ({ n: a[0].replace(/^Jalan /, 'Jl. '), x: a[1], z: a[2], t: 'jl', max: BATAS[a[4]] || 900, p: 3 + a[4], h: 0 })), ...P.area.map(a => ({ n: a[0], x: a[2], z: a[3], t: 'jl', max: 1100, p: 5, h: 0 }))].map(a => ({ ...a, y: y(a.x, a.z) + a.h, l: a.n.length * (a.t === 'jl' ? 6.6 : 7) + (a.t === 'jl' ? 4 : 22) }));
    this.on = new Map(); this.tag = new Map(); this.t = 0;
  }
  /** Position on the canvas in CSS pixels. */
  layar(x, y, z, c, o) { V.set(x, y, z).applyMatrix4(c.matrixWorldInverse); if (V.z > -1) return null; V.applyMatrix4(c.projectionMatrix); o[0] = (V.x + 1) / 2 * this.app.W; o[1] = (1 - V.y) / 2 * this.app.H; return o; }
  /** Flags stand on a stem, so their foot is the place; street names are centred on it. */
  letak(a, o) { return a.t === 'jl' ? `translate(${o[0].toFixed(1)}px,${o[1].toFixed(1)}px) translate(-50%,-50%)` : `translate(${o[0].toFixed(1)}px,${(o[1] - 14).toFixed(1)}px) translate(0,-100%)`; }
  pilih() {
    const { K, W, H, kiri, atas } = this.app, n = K.now, c = K.c, k = K.k, o = [0, 0], cand = [], kotak = [], next = new Map(), names = new Map(), M = W < 620 ? 14 : 34, skala = n.d * k;
    for (const a of this.L) { if (n.d > a.max || Math.abs(a.x - n.x) + Math.abs(a.z - n.z) > n.d * 4 + 400) continue; if (!this.layar(a.x, a.y, a.z, c, o) || o[0] < 0 || o[1] < 0 || o[0] > W || o[1] > H) continue; const far = Math.max(0, Math.hypot(a.x - c.position.x, a.z - c.position.z) - skala + n.d); if (far > a.max * 2.1 + 300) continue; cand.push([a.p * 1000 + far * 0.4 - (this.on.has(a) ? 160 : 0), a, o[0], o[1]]); }
    for (const e of [...this.app.antar.kaki.children, this.app.cctv.e, this.app.kartu.e, this.app.papanLaga.e, this.app.antar.laci]) { if (e.tagName === 'CANVAS' || e === this.e || e.hidden) continue; const r = e.getBoundingClientRect(); if (r.width) kotak.push([r.left - kiri, r.top - atas, r.right - kiri, r.bottom - atas]); }
    this.tutup = this.pelaku(c); kotak.push(...this.tutup);
    for (const e of this.tag.values()) if (e._o) kotak.push([e._o[0] - 15, e._o[1] - 24, e._o[0] + 15, e._o[1] + 2]);
    cand.sort((a, b) => a[0] - b[0]); for (const [, a, x, y] of cand) { if (next.size >= M) break; if ((names.get(a.n) || 0) >= (a.t === 'jl' ? 2 : 1)) continue; const b = a.t === 'jl' ? [x - a.l / 2 - 6, y - 12, x + a.l / 2 + 6, y + 12] : [x - 4, y - 40, x + a.l + 6, y + 2]; if (b[0] < 0 || b[2] > W || kotak.some(q => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1])) continue; kotak.push(b); names.set(a.n, (names.get(a.n) || 0) + 1); next.set(a, this.on.get(a) || this.e.appendChild(el(a.stop ? 'button' : 'span', { class: a.t, gaya: a.w && `--w:${a.w}`, tabindex: a.stop ? '-1' : undefined, onclick: a.stop && (() => this.app.pantau.buka('halte', a.stop)) }, a.stop ? el('i') : null, a.n))); }
    for (const [a, e] of this.on) if (!next.has(a)) e.remove(); this.on = next;
  }
  /** The attackers on the canvas, so that no name covers them. */
  pelaku(c) {
    const o = [0, 0], a = [0, 0], R = []; for (const [x, z, r, y0, y1] of this.app.bencana.ruang()) { if (!this.layar(x, y0, z, c, o) || !this.layar(x, y1, z, c, a)) continue; const q = r * this.app.H / (2 * Math.tan(c.fov * Math.PI / 360) * -V.set(x, y0, z).applyMatrix4(c.matrixWorldInverse).z); R.push([Math.min(o[0], a[0]) - q, Math.min(o[1], a[1]), Math.max(o[0], a[0]) + q, Math.max(o[1], a[1])]); } return R;
  }
  kosong() { for (const m of [this.on, this.tag]) { for (const e of m.values()) e.remove(); m.clear(); } }
  segar(t) {
    if (!this.on2) return; const { K, armada, W, H, kiri, atas } = this.app, c = K.c, o = [0, 0], n = K.now; if (t - this.t > 240) { this.t = t; this.pilih(); } for (const [a, e] of this.on) { const v = this.layar(a.x, a.y, a.z, c, o); e.style.transform = v ? this.letak(a, o) : 'translate(-999px,0)'; }
    const ada = new Set(), f = this.app.cctv?.S && this.app.cctv.e.getBoundingClientRect(), F = f && [f.left - kiri - 20, f.top - atas, f.right - kiri + 20, f.bottom - atas + 20]; if (n.d < 2600) for (const list of [armada.ka, armada.bus]) for (const b of list) { if (!b.dalam || ada.size > 45 || Math.abs(b.x - n.x) + Math.abs(b.z - n.z) > n.d * 3) continue; if (!this.layar(b.x, (b.y || 0) + (b.lay.bus ? 5 : 7), b.z, c, o) || o[0] < 0 || o[1] < 0 || o[0] > W || o[1] > H || F && o[0] > F[0] && o[0] < F[2] && o[1] > F[1] && o[1] < F[3] || this.tutup?.some(q => o[0] > q[0] && o[0] < q[2] && o[1] > q[1] && o[1] < q[3])) continue; ada.add(b.id); let e = this.tag.get(b.id); if (!e) { this.tag.set(b.id, e = this.e.appendChild(el('button', { class: 'tag', gaya: warnaKode(b.lay.warna), tabindex: '-1', onclick: () => this.app.ikuti(b.id) }))); tulis(e, kode(b.lay)); } e._o = [o[0], o[1]]; e.style.transform = `translate(${o[0].toFixed(1)}px,${o[1].toFixed(1)}px) translate(-50%,-100%)`; }
    for (const [id, e] of this.tag) if (!ada.has(id)) { e.remove(); this.tag.delete(id); }
  }
}
