import * as THREE from 'three';
import { kode } from './pantau.js';
import { el, tulis, warnaKode } from './unsur.js';

const V = new THREE.Vector3(), BATAS = [0, 5200, 2300, 950];
/** Names over the map as page elements: always sharp, and only as many as fit without touching. */
export class Label {
  constructor(app) {
    this.app = app; this.e = el('div', { id: 'label', 'aria-hidden': 'true' }); const P = app.peta, y = (x, z) => app.K.tinggi(x, z);
    this.L = [...P.tempat.map(a => ({ n: a[0], x: a[1], z: a[2], t: 'pin', max: 9000, p: 0, h: 24 })), ...app.perhentian.map(p => ({ n: p.n, x: p.x, z: p.z, t: p.bus ? 'pin hl' : 'pin st', max: p.bus ? 620 : 7000, p: p.bus ? 3 : 1, h: p.bus ? 4 : 14, stop: p })), ...P.label.map(a => ({ n: a[0].replace(/^Jalan /, 'Jl. '), x: a[1], z: a[2], t: 'jl', max: BATAS[a[4]] || 900, p: 3 + a[4], h: 0 })), ...P.area.map(a => ({ n: a[0], x: a[2], z: a[3], t: 'jl', max: 1100, p: 5, h: 0 }))].map(a => ({ ...a, y: y(a.x, a.z) + a.h, w: a.n.length * (a.t === 'jl' ? 6.6 : 7) + (a.t === 'jl' ? 4 : 16) }));
    this.on = new Map(); this.tag = new Map(); this.t = 0;
  }
  layar(x, y, z, c, o) { V.set(x, y, z).applyMatrix4(c.matrixWorldInverse); if (V.z > -1) return null; V.applyMatrix4(c.projectionMatrix); o[0] = (V.x + 1) / 2 * innerWidth; o[1] = (1 - V.y) / 2 * innerHeight; return o; }
  pilih() {
    const { K } = this.app, n = K.now, c = K.c, o = [0, 0], cand = [], kotak = [], next = new Map(), names = new Map(), M = innerWidth < 760 ? 16 : 34;
    for (const a of this.L) { if (n.d > a.max || Math.abs(a.x - n.x) + Math.abs(a.z - n.z) > n.d * 4 + 400) continue; if (!this.layar(a.x, a.y, a.z, c, o) || o[0] < 0 || o[1] < 0 || o[0] > innerWidth || o[1] > innerHeight) continue; const far = Math.hypot(a.x - c.position.x, a.z - c.position.z); if (far > a.max * 2.1 + 300) continue; cand.push([a.p * 1000 + far * 0.4 - (this.on.has(a) ? 160 : 0), a, o[0], o[1]]); }
    for (const e of [this.app.antar?.papan, this.app.antar?.alat, this.app.antar?.waktu, this.app.pantau?.e, this.app.cctv?.e, this.app.kartu?.e]) { const r = e && !e.hidden && e.getBoundingClientRect(); if (r) kotak.push([r.left, r.top, r.right, r.bottom]); }
    cand.sort((a, b) => a[0] - b[0]); for (const [, a, x, y] of cand) { if (next.size >= M) break; if ((names.get(a.n) || 0) >= (a.t === 'jl' ? 2 : 1)) continue; const b = [x - a.w / 2 - 6, y - 15, x + a.w / 2 + 6, y + 15]; if (kotak.some(q => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1])) continue; kotak.push(b); names.set(a.n, (names.get(a.n) || 0) + 1); next.set(a, this.on.get(a) || this.e.appendChild(el(a.stop ? 'button' : 'span', { class: a.t, teks: a.n, tabindex: a.stop ? '-1' : undefined, onclick: a.stop && (() => this.app.pantau.buka('halte', a.stop)) }))); }
    for (const [a, e] of this.on) if (!next.has(a)) e.remove(); this.on = next;
  }
  segar(t) {
    if (t - this.t > 240) { this.t = t; this.pilih(); } const { K, armada } = this.app, c = K.c, o = [0, 0], n = K.now; for (const [a, e] of this.on) { const v = this.layar(a.x, a.y, a.z, c, o); e.style.transform = v ? `translate(${o[0].toFixed(1)}px,${o[1].toFixed(1)}px) translate(-50%,-50%)` : 'translate(-999px,0)'; }
    const ada = new Set(), F = this.app.cctv?.S && this.app.cctv.e.getBoundingClientRect(); if (n.d < 2600) for (const list of [armada.ka, armada.bus]) for (const b of list) { if (!b.dalam || ada.size > 45 || Math.abs(b.x - n.x) + Math.abs(b.z - n.z) > n.d * 3) continue; if (!this.layar(b.x, (b.y || 0) + (b.lay.bus ? 5 : 7), b.z, c, o) || o[0] < 0 || o[1] < 0 || o[0] > innerWidth || o[1] > innerHeight || F && o[0] > F.left - 20 && o[0] < F.right + 20 && o[1] > F.top && o[1] < F.bottom + 20) continue; ada.add(b.id); let e = this.tag.get(b.id); if (!e) { this.tag.set(b.id, e = this.e.appendChild(el('button', { class: 'tag', gaya: warnaKode(b.lay.warna), tabindex: '-1', onclick: () => this.app.ikuti(b.id) }))); tulis(e, kode(b.lay)); } e.style.transform = `translate(${o[0].toFixed(1)}px,${o[1].toFixed(1)}px) translate(-50%,-100%)`; }
    for (const [id, e] of this.tag) if (!ada.has(id)) { e.remove(); this.tag.delete(id); }
  }
}
