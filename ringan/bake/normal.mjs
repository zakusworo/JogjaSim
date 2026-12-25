/**
 * Smooth normals for the solids of the landmarks. A corner takes the mean of the faces around it that turn away less
 * than a limit; the limit is wide for narrow faces, such as the sides of a column, and small for walls and roofs.
 */
const batas = w => Math.cos((w < 0.5 ? 62 : w < 1.2 ? 47 : w < 4 ? 30 : 21) * Math.PI / 180);

/** p: triangles as nine numbers each. Returns nine normal components per triangle, or null for a flat triangle. */
export function normalHalus(p, { semua = false, sudut = 78, lebarMaks = () => 1e9 } = {}) {
  const T = p.length / 9, N = new Float32Array(T * 3), W = new Float32Array(T), A = new Float32Array(T), id = new Int32Array(T * 3), key = new Map(), at = [];
  for (let t = 0; t < T; t++) {
    const i = t * 9, ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z), e = Math.max(Math.hypot(ax, ay, az), Math.hypot(bx, by, bz), Math.hypot(ax - bx, ay - by, az - bz));
    A[t] = l; W[t] = e ? l / e : 0; if (l > 1e-9) { N[t * 3] = x / l; N[t * 3 + 1] = y / l; N[t * 3 + 2] = z / l; }
    for (let k = 0; k < 3; k++) { const q = `${Math.round(p[i + k * 3] * 50)},${Math.round(p[i + k * 3 + 1] * 50)},${Math.round(p[i + k * 3 + 2] * 50)}`; let v = key.get(q); if (v === undefined) { key.set(q, v = at.length); at.push([]); } id[t * 3 + k] = v; at[v].push(t); }
  }
  const penuh = Math.cos(sudut * Math.PI / 180), out = new Array(T).fill(null), n = [0, 0, 0];
  for (let t = 0; t < T; t++) {
    if (!A[t] || W[t] > lebarMaks(t)) continue; const nx = N[t * 3], ny = N[t * 3 + 1], nz = N[t * 3 + 2], o = new Float32Array(9), b = batas(W[t]); let beda = semua;
    for (let k = 0; k < 3; k++) { n[0] = n[1] = n[2] = 0; for (const u of at[id[t * 3 + k]]) { const d = nx * N[u * 3] + ny * N[u * 3 + 1] + nz * N[u * 3 + 2]; if (d < (semua ? penuh : Math.max(b, batas(W[u])))) continue; const w = semua ? A[u] : Math.min(A[u], A[t] * 4); n[0] += N[u * 3] * w; n[1] += N[u * 3 + 1] * w; n[2] += N[u * 3 + 2] * w; } const l = Math.hypot(...n) || 1; o[k * 3] = n[0] / l; o[k * 3 + 1] = n[1] / l; o[k * 3 + 2] = n[2] / l; if ((o[k * 3] * nx + o[k * 3 + 1] * ny + o[k * 3 + 2] * nz) < 0.9992) beda = true; }
    if (beda) out[t] = o;
  }
  return out;
}
export const bungkus = v => Math.round((v * 0.5 + 0.5) * 254) + 1;
