import { el } from './unsur.js';

/** Overview map: streets and railway once, then view, buses and trains a few times a second. */
export class PetaKecil {
  constructor(app) {
    this.app = app; const P = app.peta, [X0, Z0, X1, Z1] = P.slab, k = Math.min(212 / (X1 - X0), 236 / (Z1 - Z0)), r = Math.min(2, devicePixelRatio || 1); this.k = k; this.w = Math.round((X1 - X0) * k); this.h = Math.round((Z1 - Z0) * k); this.r = r; this.X0 = X0; this.Z0 = Z0;
    const cv = () => { const c = document.createElement('canvas'); c.width = this.w * r; c.height = this.h * r; return c; }; this.c = cv(); this.c.style.cssText = `width:${this.w}px;height:${this.h}px`; this.dasar = cv(); this.e = el('div', { id: 'kecil', class: 'kartu' }, this.c); this.gambarDasar(P);
    const go = e => { const b = this.c.getBoundingClientRect(); app.pergi(X0 + (e.clientX - b.left) / k, Z0 + (e.clientY - b.top) / k); }; this.c.addEventListener('pointerdown', e => { this.c.setPointerCapture(e.pointerId); go(e); }); this.c.addEventListener('pointermove', e => { if (e.buttons) go(e); });
  }
  gambarDasar(P) {
    const g = this.dasar.getContext('2d'), L = this.app.lalin; g.scale(this.r, this.r); g.fillStyle = '#e9e7da'; g.fillRect(0, 0, this.w, this.h); const q = (x, z) => [(x - this.X0) * this.k, (z - this.Z0) * this.k]; g.lineJoin = 'round';
    if (P.land) { const { w, h, d } = P.land; for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) { const v = d[j * w + i]; if (v < 20) continue; g.fillStyle = `rgba(96,120,72,${Math.min(0.75, 0.15 + v / 6000)})`; const [x, y] = q(this.X0 + i * 24, this.Z0 + j * 24); g.fillRect(x, y, 48 * this.k + 0.6, 48 * this.k + 0.6); } }
    if (P.laut) { g.fillStyle = '#9fc6c4'; for (const r of [P.laut].filter(a => a.length > 2)) { g.beginPath(); r.forEach((a, i) => { const [x, y] = q(...a); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.fill(); } }
    for (const [lo, hi, w, c] of [[5, 9, 0.5, '#c9c5b4'], [3, 4, 0.9, '#a9a592'], [0, 2, 1.7, '#7e7b6c']]) { g.beginPath(); for (const e of L.E) { if (e.k < lo || e.k > hi) continue; for (let i = 0; i < e.P.length; i += 2) { const [x, y] = q(e.P[i], e.P[i + 1]); i ? g.lineTo(x, y) : g.moveTo(x, y); } } g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
    g.beginPath(); for (const r of P.rel || []) for (let i = 0; i < r.length; i += 2) { const [x, y] = q(r[i], r[i + 1]); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = '#263c6b'; g.lineWidth = 1.1; g.stroke();
  }
  segar() {
    if (!this.e.getClientRects().length) return; const g = this.c.getContext('2d'), { K, armada } = this.app, W = innerWidth, H = innerHeight, q = (x, z) => [(x - this.X0) * this.k, (z - this.Z0) * this.k]; g.setTransform(this.r, 0, 0, this.r, 0, 0); g.drawImage(this.dasar, 0, 0, this.w, this.h);
    if (this.garis) for (const l of this.garis) { const p = l.jalur.p; g.beginPath(); for (let i = 0; i < p.length; i += 2) { const [x, y] = q(p[i], p[i + 1]); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = l.warna; g.lineWidth = 2; g.stroke(); }
    for (const [list, s] of [[armada.bus, 3.4], [armada.ka, 5.4]]) for (const b of list) { if (!b.dalam) continue; const [x, y] = q(b.x, b.z); g.fillStyle = '#fff'; g.fillRect(x - s / 2 - 0.8, y - s / 2 - 0.8, s + 1.6, s + 1.6); g.fillStyle = b.lay.warna; g.fillRect(x - s / 2, y - s / 2, s, s); }
    const far = K.now.d * 2.2, n = K.now, c = [[0, H], [W, H], [W, H * 0.16], [0, H * 0.16]].map(([a, b]) => { const p = K.titik(a, b) || [n.x - Math.sin(n.yaw) * 1e5, n.z - Math.cos(n.yaw) * 1e5], dx = p[0] - n.x, dz = p[1] - n.z, l = Math.hypot(dx, dz), k = l > far ? far / l : 1; return q(n.x + dx * k, n.z + dz * k); }); g.beginPath(); c.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fillStyle = '#d9a52040'; g.fill(); g.strokeStyle = '#1c2a24'; g.lineWidth = 1.5; g.stroke();
  }
}
