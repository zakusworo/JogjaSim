/**
 * Tools of the synthesisers suara.mjs and musik.mjs. Each sound is a ring: notes wrap around its end, and every filter
 * runs twice so its second pass starts in the state the first one ended in. Same seeds, same samples.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { isMainThread, Worker, workerData } from 'node:worker_threads';

export const SR = 32000, TAU = 2 * Math.PI;
export const acak = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const larik = d => new Float32Array(Math.round(d * SR)), jepit = (v, a, b) => Math.min(b, Math.max(a, v)), halus = (v, a, b) => { const t = jepit((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const derau = (n, r) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = r() * 2 - 1; return o; };
export const campur = (...L) => { const o = new Float32Array(L[0][0].length); for (const [x, g] of L) for (let i = 0; i < o.length; i++) o[i] += x[i] * (typeof g === 'function' ? g(i) : g); return o; };

/** State variable filter over a ring; the cutoff may be a function of the sample index. */
export function saring(x, f, q, jenis) {
  const o = new Float32Array(x.length), k = 1 / q, tetap = typeof f !== 'function'; let a = 0, b = 0, g = Math.tan(Math.PI * Math.min(tetap ? f : f(0), SR * 0.45) / SR);
  for (let p = 0; p < 2; p++) for (let i = 0; i < x.length; i++) { if (!tetap && !(i & 31)) g = Math.tan(Math.PI * jepit(f(i), 20, SR * 0.45) / SR); const a1 = 1 / (1 + g * (g + k)), v3 = x[i] - b, v1 = a1 * a + a1 * g * v3, v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; o[i] = jenis === 'lp' ? v2 : jenis === 'bp' ? v1 * k : x[i] - k * v1 - v2; }
  return o;
}
export const lp = (x, f, q = 0.7) => saring(x, f, q, 'lp'), hp = (x, f, q = 0.7) => saring(x, f, q, 'hp'), bp = (x, f, q = 1) => saring(x, f, q, 'bp');
/** Phase of an engine at `f(i)` turns a second, stretched a little so that the ring holds a whole number of turns. */
export const putaran = (n, f, kali = 1) => { const o = new Float64Array(n + 1); for (let i = 0; i < n; i++) o[i + 1] = o[i] + f(i) / SR; const k = Math.round(o[n] / kali) * kali / o[n]; return o.map(v => v * k); };
/** Slow random curve from 0 to 1 that closes on itself. */
export function lambat(n, r, m) { const H = Array.from({ length: m }, (_, k) => [k + 1, r() * TAU, (0.5 + r()) / (k + 1) ** 0.6]), o = new Float32Array(n); let a = 1e9, b = -1e9; for (let i = 0; i < n; i += 16) { let s = 0; for (const [k, p, v] of H) s += v * Math.sin(TAU * k * i / n + p); a = Math.min(a, s); b = Math.max(b, s); o.fill(s, i, Math.min(n, i + 16)); } for (let i = 0; i < n; i++) o[i] = (o[i] - a) / (b - a); return lp(o, 12); }
/** Adds a sound of `d` seconds at time `t`; it wraps around the end of the ring. */
export const taruh = (o, t, d, f) => { const n = o.length, i0 = Math.round(t * SR), m = Math.round(d * SR); for (let i = 0; i < m; i++) o[((i0 + i) % n + n) % n] += f(i / SR); };
/** Room: eight combs with damping and two all-passes a side, run twice so the tail closes. */
export function ruang([L, R], basah, lama = 1.2, redam = 0.35) {
  const n = L.length, m = new Float32Array(n); for (let i = 0; i < n; i++) m[i] = (L[i] + R[i]) * 0.5; const sisi = geser => { const o = new Float32Array(n);
    for (const d0 of [0.0297, 0.0371, 0.0411, 0.0437, 0.0533, 0.0617]) { const d = Math.round((d0 + geser) * SR), g = 10 ** (-3 * d0 / lama), b = new Float32Array(d); let k = 0, l = 0; for (let p = 0; p < 2; p++) for (let i = 0; i < n; i++) { const y = b[k]; l = y * (1 - redam) + l * redam; b[k] = m[i] + l * g; k = (k + 1) % d; if (p) o[i] += y / 6; } }
    for (const d0 of [0.005, 0.0017]) { const d = Math.round((d0 + geser) * SR), b = new Float32Array(d); let k = 0; const s = o.slice(); for (let p = 0; p < 2; p++) for (let i = 0; i < n; i++) { const y = b[k], v = s[i] + y * 0.7; b[k] = v; k = (k + 1) % d; if (p) o[i] = y - v * 0.7; } } return o; };
  const a = sisi(0), b = sisi(0.0011); return [campur([L, 1], [a, basah]), campur([R, 1], [b, basah])];
}
export const dua = f => [f(0), f(1)], sebar = (o, pan, t, d, f) => { const a = Math.cos((pan + 1) * Math.PI / 4), b = Math.sin((pan + 1) * Math.PI / 4), n = Math.round(d * SR), s = new Float32Array(n); for (let i = 0; i < n; i++) s[i] = f(i / SR, i); taruh(o[0], t, d, q => a * s[Math.round(q * SR)] || 0); taruh(o[1], t, d, q => b * s[Math.round(q * SR)] || 0); };
/** Struck bar, kettle, gong or tube: partials with their own decay and a soft or hard start. */
export const pukul = (f, P, lama, awal = 0.002, ombak = 0) => t => { let s = 0; for (const [m, a, l = 1] of P) if (f * m < SR * 0.45) s += a * Math.sin(TAU * f * m * t) * Math.exp(-t * 6.9 / (lama * l)); return s * Math.min(1, t / awal) * (ombak ? 1 - 0.3 + 0.3 * Math.cos(TAU * ombak * t) : 1); };
export const gelembung = (o, r, D, laju, f0, f1, v) => { for (let i = 0; i < D * laju; i++) { const f = f0 * (f1 / f0) ** r(), d = 0.012 + 40 / f * r(), k = v * (0.2 + r() * r()), t = r() * D; sebar(o, r() * 1.6 - 0.8, t, d, q => k * Math.sin(TAU * f * (q + q * q * 5)) * Math.exp(-q * 5 / d) * Math.min(1, q * 1500)); } };
/** Voice or animal call: a pulse source through formants. `f(t)` is the pitch, `v(t)` the loudness. */
export function suara(d, f, v, F, r, desah = 0.05) { const n = Math.round(d * SR), x = new Float32Array(n); let p = r(); for (let i = 0; i < n; i++) { const t = i / SR, f0 = f(t); p += f0 / SR; const q = p % 1; x[i] = ((q < 0.6 ? Math.sin(Math.PI * q / 0.6) ** 2 : 0) - 0.36 + (r() - 0.5) * desah * 2) * v(t); } const o = new Float32Array(n); for (const [f1, q, g] of F) { let a = 0, b = 0; for (let i = 0; i < n; i++) { const w = Math.tan(Math.PI * Math.min(typeof f1 === 'function' ? f1(i / SR) : f1, 14000) / SR), k = 1 / q, a1 = 1 / (1 + w * (w + k)), v3 = x[i] - b, v1 = a1 * a + a1 * w * v3, v2 = b + w * v1; a = 2 * v1 - a; b = 2 * v2 - b; o[i] += v1 * k * g; } } return o; }
export const tempel = (o, pan, t, s, g = 1) => sebar(o, pan, t, s.length / SR, (q, i) => s[i] * g), ruasKurva = P => t => { for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const [a, x] = P[i - 1], [b, y] = P[i]; return x + (y - x) * halus(t, a, b); } return P.at(-1)[1]; };

/** Levels one sound and writes it as MP3. `jarang`: levelled by its peak, for sounds with much silence. */
function tulis(nama, buat, { keluar, jarang = false, keras = -20, kbps = 80 }) {
  const [L, R] = buat(), n = L.length, pcm = new Int16Array(n * 2), wav = `${tmpdir()}/jogja-${process.pid}-${nama}.wav`; let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i])); if (!(m > 0) || !Number.isFinite(m)) throw new Error(`${nama} is silent or broken`);
  for (let i = 0; i < n; i++) { pcm[i * 2] = Math.round(L[i] / m * 26000); pcm[i * 2 + 1] = Math.round(R[i] / m * 26000); }
  const h = Buffer.alloc(44), simpan = () => writeFileSync(wav, Buffer.concat([h, Buffer.from(pcm.buffer)])); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.byteLength, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.byteLength, 40); simpan();
  const ff = a => { const q = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...a], { encoding: 'utf8' }); if (q.status) throw new Error(`${nama}: ${q.stderr || q.error}`); return q.stderr; };
  const ukur = () => +ff(['-i', wav, '-af', 'ebur128', '-f', 'null', '-']).match(/I:\s+(-?[\d.]+) LUFS/g).at(-1).match(/-?[\d.]+/)[0], mau = keras; let I = ukur(), p = 26000;
  // A bed whose peaks keep it too soft is rounded off at the top; on surf and hooves that is not heard as distortion
  for (let k = 0; k < 4 && !jarang && 20 * Math.log10(p / 32767) + mau - I > -1.9; k++) { const g = 10 ** ((mau - I) / 20); p = 0; for (let i = 0; i < pcm.length; i++) { pcm[i] = Math.round(25500 * Math.tanh(pcm[i] * g / 25500)); p = Math.max(p, Math.abs(pcm[i])); } simpan(); I = ukur(); }
  const puncak = 20 * Math.log10(p / 32767), naik = Math.min(-2 - puncak, mau - I);
  ff(['-i', wav, '-af', `volume=${naik.toFixed(2)}dB`, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', `${kbps}k`, `${keluar}${nama}.mp3`]); rmSync(wav); console.log(`${nama.padEnd(18)} ${(n / SR).toFixed(1)} s  ${(I + naik).toFixed(1)} LUFS  peak ${(puncak + naik).toFixed(1)} dB`);
}

/** Command line of a synthesiser: renders the sounds named in the arguments, or all, on four threads. */
export function jalankan(url, daftar, atur) {
  const berkas = fileURLToPath(url); if (!isMainThread) { if (workerData?.berkas === berkas) for (const nama of workerData.L) tulis(nama, daftar[nama], atur(nama)); return; } if (process.argv[1] !== berkas) return;
  const mau = process.argv.slice(2), L = mau.length ? mau : Object.keys(daftar), salah = L.filter(k => !daftar[k]); if (salah.length) { console.error(`unknown sound: ${salah.join(', ')}\nknown: ${Object.keys(daftar).join(', ')}`); process.exit(1); }
  mkdirSync(atur(L[0]).keluar, { recursive: true }); const N = Math.min(4, L.length); for (let i = 0; i < N; i++) new Worker(berkas, { workerData: { berkas, L: L.filter((_, j) => j % N === i) } }).on('error', e => { console.error(e.message); process.exitCode = 1; });
}
