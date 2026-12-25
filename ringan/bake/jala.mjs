/**
 * Mesh writer for the light engine. One vertex is 16 bytes and most carry no normal: the shader takes the flat normal from
 * screen derivatives, so walls and roofs can share corners. Kinds 30 to 33 are curved and keep a packed normal in h, seed and v. A chunk stores all positions first (8 bytes each: x, y, z, u),
 * then all looks (8 bytes each: r … v), so the page hands both parts to the GPU without touching them.
 *   int16 x, y, z   relative to the tile centre, times the chunk scale
 *   uint16 u        metres along the wall or road, times 20
 *   uint8 r, g, b   sRGB colour;  uint8 ao  255 = open to the sky
 *   uint8 kind      JENIS;  uint8 h  top height * 2 or road width * 10;  uint8 seed;  uint8 v  0..255 across a road
 */
export const JENIS = { polos: 0, rumah: 1, ruko: 2, kantor: 3, genteng: 4, seng: 5, dak: 6, aspal: 7, tanah: 8, air: 9, trotoar: 10, rel: 11, kaca: 12, lampu: 13, tajuk: 14, marka: 15, pasir: 16, laut: 17, ombak: 18, lapuk: 20, padas: 36, halus: 30, lapukHalus: 31, relief: 32, batu: 33, beton: 34, landasan: 35 };
export const SKALA = 40; // int16 steps per metre
const LIMIT = 65000;

export class Jala {
  constructor(ox, oz) { this.ox = ox; this.oz = oz; this.chunks = []; this.box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; this.fresh(); }
  fresh() { this.n = 0; this.f = new Float32Array(3 * 1024); this.m = new Uint8Array(10 * 1024); this.idx = []; this.table = new Int32Array(4096).fill(-1); this.chunks.push(this); this.cur = { }; }
  /** Starts another chunk when `need` more vertices would not fit 16-bit indices. */
  room(need) { if (this.n + need > LIMIT) { this.close(); this.fresh(); } }
  close() { if (this.n) (this.done ||= []).push({ n: this.n, f: this.f.slice(0, this.n * 3), m: this.m.slice(0, this.n * 10), idx: Uint16Array.from(this.idx) }); this.n = 0; this.idx = []; }
  vert(x, y, z, c, kind, { u = 0, ao = 255, h = 0, seed = 0, v = 0 } = {}) {
    if (this.n * 3 + 3 > this.f.length) { const f = new Float32Array(this.f.length * 2); f.set(this.f); this.f = f; const m = new Uint8Array(this.m.length * 2); m.set(this.m); this.m = m; }
    const i = this.n, f = this.f, m = this.m, q = Math.max(0, Math.min(65535, Math.round(u * 20)));
    f[i * 3] = x - this.ox; f[i * 3 + 1] = y; f[i * 3 + 2] = z - this.oz;
    const k = i * 10; m[k] = q & 255; m[k + 1] = q >> 8; m[k + 2] = c[0]; m[k + 3] = c[1]; m[k + 4] = c[2]; m[k + 5] = ao; m[k + 6] = kind; m[k + 7] = Math.max(0, Math.min(255, Math.round(h))); m[k + 8] = seed & 255; m[k + 9] = Math.max(0, Math.min(255, Math.round(v)));
    this.n++; return i;
  }
  /** Same as vert, but returns an existing equal vertex. For triangle soups. */
  weld(x, y, z, c, kind, o) {
    const i = this.vert(x, y, z, c, kind, o), f = this.f, m = this.m;
    if (this.n * 2 > this.table.length) { const t = new Int32Array(this.table.length * 4).fill(-1); for (let j = 0; j < i; j++) { let s = this.hash(j) & (t.length - 1); while (t[s] >= 0) s = (s + 1) & (t.length - 1); t[s] = j; } this.table = t; }
    let s = this.hash(i) & (this.table.length - 1);
    for (; this.table[s] >= 0; s = (s + 1) & (this.table.length - 1)) {
      const j = this.table[s]; let same = Math.abs(f[j * 3] - f[i * 3]) < 0.012 && Math.abs(f[j * 3 + 1] - f[i * 3 + 1]) < 0.012 && Math.abs(f[j * 3 + 2] - f[i * 3 + 2]) < 0.012;
      for (let k = 0; same && k < 10; k++) same = m[j * 10 + k] === m[i * 10 + k];
      if (same) { this.n--; return j; }
    }
    this.table[s] = i; return i;
  }
  hash(i) { const f = this.f, m = this.m; let h = Math.imul(Math.round(f[i * 3] * 20), 73856093) ^ Math.imul(Math.round(f[i * 3 + 1] * 20), 19349663) ^ Math.imul(Math.round(f[i * 3 + 2] * 20), 83492791) ^ Math.imul(m[i * 10 + 2] | m[i * 10 + 3] << 8 | m[i * 10 + 4] << 16 | m[i * 10 + 6] << 24, 2654435761 | 0); h ^= h >>> 15; return h >>> 0; }
  tri(a, b, c) { if (a !== b && b !== c && a !== c) this.idx.push(a, b, c); }
  quad(a, b, c, d) { this.idx.push(a, b, c, a, c, d); }
  /** Chunks as { scale, n, vb, ib, box } with box in tile metres. */
  finish() {
    this.close(); const out = [];
    for (const { n, f, m, idx } of this.done || []) {
      const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { const a = i % 3; if (f[i] < box[a]) box[a] = f[i]; if (f[i] > box[a + 3]) box[a + 3] = f[i]; }
      const far = Math.max(...box.map(Math.abs)), scale = far * SKALA > 32000 ? far / 32000 : 1 / SKALA, vb = new ArrayBuffer(n * 16), dv = new DataView(vb);
      for (let i = 0; i < n; i++) { for (let a = 0; a < 3; a++) dv.setInt16(i * 8 + a * 2, Math.round(f[i * 3 + a] / scale), true); dv.setUint8(i * 8 + 6, m[i * 10]); dv.setUint8(i * 8 + 7, m[i * 10 + 1]); for (let k = 0; k < 8; k++) dv.setUint8(n * 8 + i * 8 + k, m[i * 10 + 2 + k]); }
      out.push({ scale, n, vb: new Uint8Array(vb), ib: new Uint8Array(idx.buffer, idx.byteOffset, idx.byteLength), ni: idx.length, box });
    }
    return out;
  }
}

/** One binary file: "JSR1", uint32 JSON length, JSON, padding, then the buffers named in the JSON as [offset, length]. */
export function pack(meta, buffers) {
  let at = 0; const parts = [], table = buffers.map(b => { const p = (4 - at % 4) % 4; if (p) { parts.push(new Uint8Array(p)); at += p; } const r = [at, b.byteLength]; parts.push(new Uint8Array(b.buffer, b.byteOffset, b.byteLength)); at += b.byteLength; return r; });
  const json = new TextEncoder().encode(JSON.stringify({ ...meta, b: table })), pad = (4 - json.length % 4) % 4, head = new Uint8Array(8 + json.length + pad);
  head.set([74, 83, 82, 49]); new DataView(head.buffer).setUint32(4, json.length + pad, true); head.set(json, 8); head.fill(32, 8 + json.length);
  return Buffer.concat([head, ...parts]);
}
