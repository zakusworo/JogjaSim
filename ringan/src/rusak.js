import * as THREE from 'three';
import { U } from './bahan.js';
import { ambil, buka } from './muat.js';

const PETAK = 128, SEL = 64, acak = i => { const v = Math.sin((i + 1) * 12.9898) * 43758.5453; return v - Math.floor(v); };
/** Damage states: 0 intact, 1 light, 2 heavy, 3 collapsed, 4 gone (inside a crater). */
export const TINGKAT = v => (v > 0.995 ? 4 : v >= 0.72 ? 3 : v >= 0.4 ? 2 : v >= 0.12 ? 1 : 0);

/**
 * The state of every building and of the ground, kept in one texture over the map: red collapse, green burning, blue
 * fallen plants, alpha power cut. The shaders read it, so no geometry is rebuilt. It takes memory only after the first hit.
 */
export class Rusak {
  constructor(app) { this.app = app; this.n = 0; this.petak = new Map(); this.kotor = new Set(); this.hitung = [0, 0, 0, 0, 0]; this.sejak = new Map(); this.pernah = false; }
  /** Plans of all buildings; fetched once, when a disaster or the inspector needs them. */
  muat() {
    return this.janji ||= ambil(`${this.app.M.dir}rumah.bin.gz`).then(buka).then(f => {
      const [ab, at] = f.buf(0), v = new DataView(ab, at), n = this.n = f.n, [X0, Z0, X1] = this.app.peta.slab, K = this.app.K; this.lebar = Math.ceil((X1 - X0) / SEL) + 1; this.X0 = X0; this.Z0 = Z0; this.sel = new Map();
      for (const k of ['x', 'z', 'L', 'W', 'a', 'h', 'y']) this[k] = new Float32Array(n); this.jenis = new Uint8Array(n); this.sandi = new Uint8Array(n); this.v = new Float32Array(n); this.b = new Array(n);
      for (let i = 0; i < n; i++) { const q = i * 12; this.x[i] = X0 + v.getUint16(q, true) / 5; this.z[i] = Z0 + v.getUint16(q + 2, true) / 5; this.L[i] = v.getUint16(q + 4, true) / 5; this.W[i] = v.getUint16(q + 6, true) / 5; this.a[i] = v.getInt16(q + 8, true) / 10000; this.h[i] = v.getUint8(q + 10) / 2; this.jenis[i] = v.getUint8(q + 11) & 3; this.sandi[i] = v.getUint8(q + 11) >> 2; this.y[i] = K.tinggi(this.x[i], this.z[i]); const s = this.kunci(this.x[i], this.z[i]); (this.sel.get(s) || this.sel.set(s, []).get(s)).push(i); }
      return this;
    }).catch(e => { this.janji = null; throw e; });
  }
  kunci(x, z) { return Math.floor((z - this.Z0) / SEL) * this.lebar + Math.floor((x - this.X0) / SEL); }
  /** Numbers of the buildings whose centre lies within r of a point. */
  cari(x, z, r, isi = []) { const s = SEL; for (let j = Math.floor((z - r - this.Z0) / s); j <= (z + r - this.Z0) / s; j++) for (let i = Math.max(0, Math.floor((x - r - this.X0) / s)); i <= Math.min(this.lebar - 1, (x + r - this.X0) / s); i++) for (const b of this.sel?.get(j * this.lebar + i) || []) if (Math.hypot(this.x[b] - x, this.z[b] - z) <= r + Math.min(this.L[b], this.W[b]) * 0.5) isi.push(b); return isi; }
  /** The building as the shared disaster actors expect it. */
  benda(i) { return this.b[i] ||= (() => { const c = Math.abs(Math.cos(this.a[i])), s = Math.abs(Math.sin(this.a[i])), ex = (this.L[i] * c + this.W[i] * s) / 2, ez = (this.L[i] * s + this.W[i] * c) / 2; return { id: i, x: this.x[i], z: this.z[i], x0: this.x[i] - ex, x1: this.x[i] + ex, z0: this.z[i] - ez, z1: this.z[i] + ez, y0: this.y[i], y1: this.y[i] + this.h[i] }; })(); }
  tinggi(i) { const v = this.v[i]; return this.h[i] * (v > 0.995 ? 0 : v >= 0.72 ? 0.2 : 1); }
  /** Building under a ray, by its box; returns its number or -1. */
  sinar(P, D) { let b = -1, best = 1e9; for (let i = 0; i < this.n; i++) { const ox = P.x - this.x[i], oz = P.z - this.z[i], r = (this.L[i] + this.W[i]) * 0.5, t = -(ox * D.x + oz * D.z) / (D.x * D.x + D.z * D.z || 1); if (Math.hypot(ox + D.x * t, oz + D.z * t) > r) continue; const c = Math.cos(this.a[i]), s = Math.sin(this.a[i]); let a = 0, e = best; for (const [q, d, h] of [[ox * c + oz * s, D.x * c + D.z * s, this.L[i] / 2], [-ox * s + oz * c, -D.x * s + D.z * c, this.W[i] / 2]]) { const u = (-h - q) / d, w = (h - q) / d; a = Math.max(a, Math.min(u, w)); e = Math.min(e, Math.max(u, w)); } const u = (this.y[i] - P.y) / D.y, w = (this.y[i] + this.h[i] - P.y) / D.y; a = Math.max(a, Math.min(u, w)); e = Math.min(e, Math.max(u, w)); if (a < e && a < best) { best = a; b = i; } } return b; }

  siapkan() {
    if (this.tex) return; const [X0, Z0, X1, Z1] = this.app.peta.slab, s = this.s = Math.max(2.8, Math.max(X1 - X0, Z1 - Z0) / 4096); this.w = Math.ceil((X1 - X0) / s); this.t = Math.ceil((Z1 - Z0) / s); this.pw = Math.ceil(this.w / PETAK);
    const t = this.tex = new THREE.DataTexture(null, this.w, this.t, THREE.RGBAFormat); t.source.dataReady = false; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; this.app.M.r.initTexture(t); U.uRusT.value = t; U.uRusB.value.set(X0, Z0, 1 / s); U.uRusak.value = 1; this.pernah = true;
  }
  /** Raises one channel to at least v inside a turned rectangle. The alpha channel holds the power cut in its top bit and the code of the damaged building in the low six. */
  cat(x, z, L, W, a, ch, v, tepi = 0.7, sandi = -1) {
    this.siapkan(); const s = this.s, [X0, Z0] = this.app.peta.slab, c = Math.cos(a), q = Math.sin(a), hl = L / 2 + tepi * s, hw = W / 2 + tepi * s, ex = Math.abs(hl * c) + Math.abs(hw * q), ez = Math.abs(hl * q) + Math.abs(hw * c), n = Math.round(Math.min(1, v) * 255);
    for (let j = Math.max(0, Math.floor((z - ez - Z0) / s)); j <= Math.min(this.t - 1, (z + ez - Z0) / s); j++) for (let i = Math.max(0, Math.floor((x - ex - X0) / s)); i <= Math.min(this.w - 1, (x + ex - X0) / s); i++) {
      const dx = X0 + (i + 0.5) * s - x, dz = Z0 + (j + 0.5) * s - z; if (Math.abs(dx * c + dz * q) > hl || Math.abs(-dx * q + dz * c) > hw) continue; const p = (j >> 7) * this.pw + (i >> 7); let d = this.petak.get(p); if (!d) this.petak.set(p, d = new Uint8Array(PETAK * PETAK * 4)); const k = ((j & 127) * PETAK + (i & 127)) * 4 + ch; if (ch === 3) { if (!(d[k] & 128)) { d[k] |= 128; this.kotor.add(p); } } else if (d[k] < n) { d[k] = n; if (sandi >= 0) d[k + 3] = d[k + 3] & 128 | sandi; this.kotor.add(p); }
    }
  }
  /** Writes the damage of one building. */
  tandai(i, v) { this.cat(this.x[i], this.z[i], this.L[i], this.W[i], this.a[i], 0, v, 0.3, this.sandi[i]); }
  bulat(x, z, r, ch, v) { this.cat(x, z, r * 1.7, r * 1.7, 0, ch, v, 0); this.cat(x, z, r * 1.7, r * 1.7, 0.785, ch, v, 0); }
  /** Damages one building; strength about 1 brings an ordinary house down. Returns the new state if it changed. */
  kena(i, kuat, { panas = false, lagi = 0, waktu = 0 } = {}) {
    if (kuat <= 0) return 0; if (lagi) { if (waktu - (this.sejak.get(i) ?? -99) < lagi) return 0; this.sejak.set(i, waktu); }
    const lama = this.v[i], tahan = this.jenis[i] === 2 ? 1.25 : this.jenis[i] === 3 ? 1.12 : 0.88 + acak(i) * 0.34, v = kuat >= 9 ? 1 : Math.min(0.96, Math.max(lama, kuat / tahan * (0.8 + acak(i * 3) * 0.36) + lama * 0.35)); if (v <= lama + 0.01 && !panas) return 0;
    const a = TINGKAT(lama), b = TINGKAT(v); this.v[i] = v; if (v > 0.1) this.tandai(i, v); if (panas) this.cat(this.x[i], this.z[i], this.L[i] + 3, this.W[i] + 3, this.a[i], 1, Math.min(0.95, kuat * 0.8)); if (a !== b) { this.hitung[a]--; this.hitung[b]++; return b; } return 0;
  }
  /** Sends changed squares of the texture to the graphics card, a few per frame. */
  kirim(max = 28) {
    if (!this.kotor.size) return; const r = this.app.M.r, gl = r.getContext(), h = r.properties.get(this.tex).__webglTexture; r.state.activeTexture(gl.TEXTURE0); r.state.bindTexture(gl.TEXTURE_2D, h); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, PETAK);
    for (const p of this.kotor) { if (!max--) break; this.kotor.delete(p); const x = (p % this.pw) * PETAK, y = Math.floor(p / this.pw) * PETAK; gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, Math.min(PETAK, this.w - x), Math.min(PETAK, this.t - y), gl.RGBA, gl.UNSIGNED_BYTE, this.petak.get(p)); }
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); this.app.M.dirty = true;
  }
  /** Everything stands again; the texture is given back. */
  pulih() { U.uRusak.value = 0; U.uRusT.value = null; this.tex?.dispose(); this.tex = null; this.petak.clear(); this.kotor.clear(); this.sejak.clear(); this.v?.fill(0); this.hitung.fill(0); this.pernah = false; for (const k of ['uRebah', 'uHangus']) for (const q of U[k].value) q.set(0, 0, 0, 0); U.uGetar.value.set(0, 0, 0); this.app.M.dirty = true; }
}
