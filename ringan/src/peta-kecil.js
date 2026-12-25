import { el } from './unsur.js';

const WARNA = { terang: { dasar: '#f0f2f1', kecil: '#d3d9d6', sedang: '#a9b2af', besar: '#6b7573', rel: '#15191a', laut: '#a8c6d6', bukit: '92,112,84', tepi: '#fff', pandang: '#b5410f' }, gelap: { dasar: '#232a2b', kecil: '#38413f', sedang: '#56615f', besar: '#a3adab', rel: '#eef2f1', laut: '#2c4b5b', bukit: '120,150,116', tepi: '#171b1c', pandang: '#ff8f57' } };
/** Overview map: streets and railway once per theme, then view, buses and trains a few times a second. */
export class PetaKecil {
  constructor(app) {
    this.app = app; const P = app.peta, [X0, Z0, X1, Z1] = P.slab, k = Math.min(340 / (X1 - X0), 300 / (Z1 - Z0)), r = Math.min(2, devicePixelRatio || 1); this.k = k; this.w = Math.round((X1 - X0) * k); this.h = Math.round((Z1 - Z0) * k); this.r = r; this.X0 = X0; this.Z0 = Z0; this.dasar = {};
    this.c = this.kanvas(); this.c.style.cssText = `width:${this.w}px;height:${this.h}px`; this.e = el('div', { id: 'kecil' }, this.c); const go = e => { const b = this.c.getBoundingClientRect(); app.pergi(X0 + (e.clientX - b.left) / k, Z0 + (e.clientY - b.top) / k); }; this.c.addEventListener('pointerdown', e => { this.c.setPointerCapture(e.pointerId); go(e); }); this.c.addEventListener('pointermove', e => { if (e.buttons) go(e); });
  }
  kanvas() { const c = document.createElement('canvas'); c.width = this.w * this.r; c.height = this.h * this.r; return c; }
  titik(x, z) { return [(x - this.X0) * this.k, (z - this.Z0) * this.k]; }
  gambarDasar(P, W) {
    const c = this.kanvas(), g = c.getContext('2d'), L = this.app.lalin, q = (x, z) => this.titik(x, z), garis = (p, i) => { const [x, y] = q(p[i], p[i + 1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }; g.scale(this.r, this.r); g.fillStyle = W.dasar; g.fillRect(0, 0, this.w, this.h); g.lineJoin = 'round';
    if (P.land) { const { w, h, d } = P.land; for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) { const v = d[j * w + i]; if (v < 20) continue; g.fillStyle = `rgba(${W.bukit},${Math.min(0.75, 0.15 + v / 6000)})`; const [x, y] = q(this.X0 + i * 24, this.Z0 + j * 24); g.fillRect(x, y, 48 * this.k + 0.6, 48 * this.k + 0.6); } }
    if (P.laut?.length > 2) { g.fillStyle = W.laut; g.beginPath(); P.laut.forEach((a, i) => { const [x, y] = q(...a); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.fill(); }
    for (const [lo, hi, w, warna] of [[5, 9, 0.5, W.kecil], [3, 4, 0.9, W.sedang], [0, 2, 1.7, W.besar]]) { g.beginPath(); for (const e of L.E) { if (e.k < lo || e.k > hi) continue; for (let i = 0; i < e.P.length; i += 2) garis(e.P, i); } g.strokeStyle = warna; g.lineWidth = w; g.stroke(); }
    g.beginPath(); for (const r of P.rel || []) for (let i = 0; i < r.length; i += 2) garis(r, i); g.strokeStyle = W.rel; g.lineWidth = 1.3; g.setLineDash([4, 2]); g.stroke(); return c;
  }
  segar() {
    if (!this.e.getClientRects().length) return; const g = this.c.getContext('2d'), { K, armada, peta, bencana } = this.app, tema = document.documentElement.dataset.tema === 'gelap' ? 'gelap' : 'terang', C = WARNA[tema], r = this.app.M.r.domElement.getBoundingClientRect(), q = (x, z) => this.titik(x, z); g.setTransform(this.r, 0, 0, this.r, 0, 0); g.drawImage(this.dasar[tema] ||= this.gambarDasar(peta, C), 0, 0, this.w, this.h);
    if (this.garis) for (const l of this.garis) { const p = l.jalur.p; g.beginPath(); for (let i = 0; i < p.length; i += 2) { const [x, y] = q(p[i], p[i + 1]); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = l.warna; g.lineWidth = 2.4; g.stroke(); }
    if (bencana.ada && bencana.jangkau && bencana.pusat) { const [x, y] = q(bencana.pusat.x, bencana.pusat.z); g.beginPath(); g.arc(x, y, Math.max(3, bencana.jangkau * this.k), 0, 6.283); g.strokeStyle = C.rel; g.lineWidth = 1.5; g.stroke(); }
    for (const [list, s] of [[armada.bus, 4], [armada.ka, 6.4]]) for (const b of list) { if (!b.dalam) continue; const [x, y] = q(b.x, b.z); g.fillStyle = C.tepi; g.fillRect(x - s / 2 - 0.8, y - s / 2 - 0.8, s + 1.6, s + 1.6); g.fillStyle = b.lay.warna; g.fillRect(x - s / 2, y - s / 2, s, s); }
    const far = K.now.d * 2.2, n = K.now, c = [[0, 1], [1, 1], [1, 0.16], [0, 0.16]].map(([a, b]) => { const p = K.titik(r.left + a * r.width, r.top + b * r.height) || [n.x - Math.sin(n.yaw) * 1e5, n.z - Math.cos(n.yaw) * 1e5], dx = p[0] - n.x, dz = p[1] - n.z, l = Math.hypot(dx, dz), k = l > far ? far / l : 1; return q(n.x + dx * k, n.z + dz * k); }); g.beginPath(); c.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fillStyle = `${C.pandang}22`; g.fill(); g.strokeStyle = C.pandang; g.lineWidth = 2; g.stroke();
  }
}
