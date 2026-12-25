/**
 * Music and battle sounds of the robot Jagabaya: node ringan/bake/musik.mjs [name ...]   (needs ffmpeg)
 * The theme is written for this project: brass over rock drums in D minor, with bonang, saron and gong around it.
 * It quotes no existing tune. `tema-awal` plays once and runs into the ring `tema`.
 */
import { fileURLToPath } from 'node:url';
import { SR, TAU, acak, bp, campur, derau, dua, halus, hp, jalankan, larik, lp, pukul, ruang, ruasKurva, sebar, suara, tempel } from './bunyi.mjs';

const KELUAR = fileURLToPath(new URL('../public/audio/laga/', import.meta.url)), KETUK = 60 / 144, BAR = KETUK * 4;
const LOGAM = [[1, 1], [2.76, 0.3, 0.45], [5.4, 0.1, 0.2]], PENCON = [[1, 1], [1.52, 0.28, 0.7], [2.01, 0.35, 0.6], [3.46, 0.12, 0.3]], GONG = [[1, 1], [1.99, 0.5, 0.7], [2.98, 0.2, 0.5], [4.1, 0.12, 0.3], [5.3, 0.06, 0.2]];
const midi = s => { const [, n, a, o] = /^([A-G])([b#]?)(\d)$/.exec(s); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n] + (a === '#' ? 1 : a === 'b' ? -1 : 0) + 12 * (+o + 1); }, hz = m => 440 * 2 ** ((m - 69) / 12);

/** Detuned saws without harsh aliasing, through a filter that opens with `buka(t)`, times `keras(t)`. */
function gergaji(f, d, { det = [-0.004, 0.0005, 0.0045], buka, keras, q = 0.8, getar = 0, lebar = 1 }) {
  const n = Math.round(d * SR), o = new Float32Array(n), P = det.map((_, i) => i * 0.37 % 1); let a = 0, b = 0, g = 0.1; const k = 1 / q;
  for (let i = 0; i < n; i++) {
    const t = i / SR, v = 1 + getar * Math.sin(TAU * 5.6 * t) * halus(t, 0.18, 0.5); let x = 0; for (let j = 0; j < P.length; j++) { const w = f * (1 + det[j] * lebar) * v / SR; P[j] += w; if (P[j] >= 1) P[j] -= 1; const p = P[j]; x += 2 * p - 1 - (p < w ? 2 * p / w - (p / w) ** 2 - 1 : p > 1 - w ? ((p - 1) / w) ** 2 + 2 * (p - 1) / w + 1 : 0); }
    if (!(i & 15)) g = Math.tan(Math.PI * Math.min(buka(t), 13000) / SR); const a1 = 1 / (1 + g * (g + k)), v3 = x / P.length - b, v1 = a1 * a + a1 * g * v3, v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; o[i] = v2 * keras(t);
  }
  return o;
}
const sampul = (d, a = 0.03, r = 0.09, s = 0.8) => t => Math.min(1, t / a) * (s + (1 - s) * Math.exp(-t * 5)) * Math.min(1, Math.max(0, (d - t) / r));
const tiup = (o, pan, t, nama, d, g = 1, terang = 1) => { const f = hz(midi(nama)); tempel(o, pan, t, gergaji(f, d, { getar: 0.006, q: 1.1, buka: s => f * 1.5 + 2900 * terang * (1 - Math.exp(-s * 26)) * (0.45 + 0.55 * Math.exp(-s * 2.2)), keras: sampul(d, 0.035, 0.1, 0.78) }), g); };
const gitar = (o, t, nama, d, g, redup) => { const m = midi(nama); for (const [pan, geser] of [[-0.75, 0.9985], [0.75, 1.0015]]) { const x = [0, 7, 12].map(k => gergaji(hz(m + k) * geser, d, { det: [-0.001, 0.0012], buka: () => 6000, keras: s => Math.exp(-s * (redup ? 13 : 1.1)) * Math.min(1, s * 400) * Math.min(1, (d - s) / 0.03) })), y = new Float32Array(x[0].length); let l = 0, h = 0; const a = 1 - Math.exp(-TAU * (redup ? 1500 : 2900) / SR), b = 1 - Math.exp(-TAU * 110 / SR); for (let i = 0; i < y.length; i++) { const v = Math.tanh(5 * (x[0][i] + x[1][i] * 0.9 + x[2][i] * 0.6)); l += (v - l) * a; h += (l - h) * b; y[i] = l - h; } tempel(o, pan, t, y, g); } };
const bas = (o, t, nama, d, g) => { const f = hz(midi(nama)); tempel(o, 0, t, gergaji(f, d, { det: [0, 0.002], buka: s => 240 + 900 * Math.exp(-s * 12), keras: s => Math.min(1, s * 300) * Math.exp(-s * 2.4) * Math.min(1, (d - s) / 0.02) }), g); sebar(o, 0, t, d, s => g * 0.55 * Math.sin(TAU * f * s) * Math.min(1, s * 200) * Math.exp(-s * 2) * Math.min(1, (d - s) / 0.02)); };
const senar = (o, t, L, d, g) => L.forEach((nama, i) => { const f = hz(midi(nama)); tempel(o, (i % 2 ? 1 : -1) * 0.5, t, gergaji(f, d + 0.35, { det: [-0.007, -0.003, 0.002, 0.006], buka: () => 1900, keras: s => Math.min(1, s / 0.22) * Math.min(1, Math.max(0, (d + 0.35 - s) / 0.35)) }), g); });
const drum = (o, r) => ({
  k: (t, g = 1) => sebar(o, 0, t, 0.34, s => g * (Math.sin(TAU * (46 * s + 3.1 * (1 - Math.exp(-s * 34)))) * Math.exp(-s * 11) + 0.35 * (r() * 2 - 1) * Math.exp(-s * 330))),
  s: (t, g = 1) => { let z = 0; sebar(o, 0.06, t, 0.26, s => { const w = r() * 2 - 1, y = w - z; z = w; return g * (0.5 * Math.sin(TAU * (182 * s + 0.5 * (1 - Math.exp(-s * 60)))) * Math.exp(-s * 24) + 0.42 * y * Math.exp(-s * 17) + 0.2 * w * Math.exp(-s * 12)); }); },
  h: (t, g = 1, buka = 0) => { let z = 0, y = 0; sebar(o, 0.35, t, buka ? 0.3 : 0.06, s => { const w = r() * 2 - 1, u = w - z; z = w; const v = u - y; y = u; return g * 0.13 * v * Math.exp(-s * (buka ? 14 : 75)); }); },
  c: (t, g = 1) => { let z = 0; sebar(o, -0.4, t, 1.9, s => { const w = r() * 2 - 1, u = w - z; z = w; return g * 0.3 * u * Math.exp(-s * 2.6) * Math.min(1, s * 900); }); },
  t: (t, f, g = 1) => sebar(o, (150 - f) / 110, t, 0.4, s => g * Math.sin(TAU * (f * s + f / 95 * (1 - Math.exp(-s * 26)))) * Math.exp(-s * 8.5)),
});
const bonang = (o, t, nama, g, pan = 0.55) => sebar(o, pan, t, 0.7, (f => s => g * f(s))(pukul(hz(midi(nama)), PENCON, 0.6))), saron = (o, t, nama, g) => sebar(o, -0.35, t, 1.4, (f => s => g * f(s))(pukul(hz(midi(nama)), LOGAM, 1.5, 0.002))), gong = (o, t, f, g) => sebar(o, 0, t, 7, (h => s => g * h(s))(pukul(f, GONG, 6.5, 0.006, 1.4)));
const lagu = (o, t, L, f) => { for (const [n, k] of L) { if (n !== '-') f(o, t, n, k * KETUK); t += k * KETUK; } return t; };

// root of the bar, its triad, and the four bonang tones over it
const AKOR = { Dm: ['D', ['D4', 'F4', 'A4'], ['D5', 'F5', 'A5', 'Bb5']], Bb: ['Bb', ['D4', 'F4', 'Bb4'], ['D5', 'F5', 'Bb5', 'A5']], Gm: ['G', ['D4', 'G4', 'Bb4'], ['D5', 'G5', 'Bb5', 'A5']], A: ['A', ['C#4', 'E4', 'A4'], ['E5', 'A5', 'C#6', 'A5']], F: ['F', ['C4', 'F4', 'A4'], ['F5', 'A5', 'C6', 'A5']], Eb: ['Eb', ['Eb4', 'G4', 'Bb4'], ['Eb5', 'G5', 'Bb5', 'A5']], C: ['C', ['C4', 'E4', 'G4'], ['E5', 'G5', 'C6', 'G5']] };
const BAIT = ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'F', 'Eb', 'A'], REFF = ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Eb', 'A'];
const M_BAIT = [['D4', 1.5], ['A4', 0.5], ['Bb4', 1], ['A4', 1], ['F4', 1.5], ['A4', 0.5], ['D5', 2], ['Eb5', 1.5], ['D5', 0.5], ['Bb4', 1], ['G4', 1], ['A4', 3], ['A4', 0.5], ['Bb4', 0.5], ['A4', 1.5], ['D5', 0.5], ['F5', 1], ['D5', 1], ['C5', 1], ['A4', 1], ['F4', 1], ['A4', 1], ['Bb4', 1.5], ['Eb5', 0.5], ['D5', 1], ['Bb4', 1], ['A4', 2], ['C#5', 2]];
const M_REFF = [['C5', 1.5], ['C5', 0.5], ['F5', 2], ['E5', 1.5], ['D5', 0.5], ['C5', 2], ['D5', 1.5], ['D5', 0.5], ['A5', 1], ['F5', 1], ['D5', 3], ['C5', 0.5], ['D5', 0.5], ['F5', 1.5], ['G5', 0.5], ['A5', 2], ['G5', 1.5], ['F5', 0.5], ['E5', 1], ['C5', 1], ['Eb5', 1.5], ['F5', 0.5], ['G5', 1], ['Bb5', 1], ['A5', 3.6], ['-', 0.4]];
const turun = (L, n) => L.map(([a, k]) => { if (a === '-') return [a, k]; const m = midi(a) - n, N = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B']; return [N[m % 12] + (Math.floor(m / 12) - 1), k]; });

function tema() {
  const o = [larik(BAR * 32), larik(BAR * 32)], r = acak(211), D = drum(o, r);
  for (let b = 0; b < 32; b++) {
    const reff = Math.floor(b / 8) % 2 === 1, akhir = b >= 16, [akar, tiga, empat] = AKOR[(reff ? REFF : BAIT)[b % 8]], t = b * BAR, isi = b % 8 === 7, k = i => t + i * KETUK / 4;
    if (b % 8 === 0) { gong(o, t, 73.4, 0.75); D.c(t, 1); } else if (b % 4 === 0) D.c(t, 0.5);
    for (const i of reff ? [0, 3, 6, 8, 11] : [0, 6, 8, 14]) if (!isi || i < 8) D.k(k(i), 1.15); for (const i of [4, 12]) if (!isi || i < 8) D.s(k(i), 0.95); for (let i = 0; i < 16; i += 2) if (!isi || i < 8) D.h(k(i), i % 4 ? 0.7 : 1, reff && i % 4 === 2);
    if (isi) [[8, 190], [9, 190], [10, 160], [11, 160], [12, 130], [13, 130], [14, 100], [15, 100]].forEach(([i, f], j) => { D.t(k(i), f, 0.5 + j * 0.05); D.s(k(i), 0.22 + j * 0.05); });
    const g3 = `${akar}${/[CDEF]/.test(akar[0]) ? 3 : 2}`, g2 = `${akar}${/[CDEF]/.test(akar[0]) ? 2 : 1}`; if (reff) { gitar(o, t, g3, KETUK * 1.45, 0.17, false); gitar(o, k(6), g3, KETUK * 2.4, 0.17, false); } else for (const i of [0, 2, 3, 4, 6, 8, 10, 11, 12, 14]) gitar(o, k(i), g3, KETUK * (i % 6 ? 0.24 : 0.48), i % 6 ? 0.13 : 0.19, i % 6 !== 0);
    for (let i = 0; i < 8; i++) bas(o, k(i * 2), i === 7 && !reff ? `${akar}${/[CDEF]/.test(akar[0]) ? 3 : 2}` : g2, KETUK * 0.48, 0.34); senar(o, t, tiga, BAR, reff ? 0.085 : 0.06);
    [0, 1, 2, 1, 3, 2, 1, 2, 0, 2, 3, 2, 1, 2, 3, 1].forEach((q, i) => bonang(o, k(i), empat[q], (i % 4 ? 0.075 : 0.12) * (akhir ? 1.15 : 1)));
  }
  for (const p of [0, 16]) {
    lagu(o, p * BAR, M_BAIT, (o, t, n, d) => { tiup(o, -0.12, t, n, d * 0.94, 0.42); if (p) { saron(o, t, turun([[n, 1]], -12)[0][0], 0.16); } }); lagu(o, p * BAR, turun(M_BAIT, 12), (o, t, n, d) => tiup(o, 0.25, t, n, d * 0.94, 0.26, 0.7));
    lagu(o, (p + 8) * BAR, M_REFF, (o, t, n, d) => { tiup(o, -0.1, t, n, d * 0.95, 0.44, 1.15); saron(o, t, n, 0.15); }); lagu(o, (p + 8) * BAR, turun(M_REFF, 12), (o, t, n, d) => tiup(o, 0.3, t, n, d * 0.95, 0.3, 0.8));
  }
  // answers of the horns in the long notes of the verse
  for (const p of [0, 16]) for (const [b, L] of [[3, ['E4', 'A4', 'C#5', 'E5']], [7, ['A4', 'C#5', 'E5', 'A5']]]) L.forEach((n, i) => tiup(o, 0.55, (p + b) * BAR + KETUK * (1 + i * 0.5), n, KETUK * 0.42, 0.16));
  return ruang(o, 0.22, 1.5);
}
function awal() {
  const o = [larik(BAR * 4 + 5), larik(BAR * 4 + 5)], r = acak(213), D = drum(o, r); gong(o, 0, 73.4, 1.1); gong(o, 2 * BAR, 77.8, 0.7); D.c(0, 0.7);
  for (let i = 0; i < 64; i++) { const t = i * KETUK / 4, b = Math.floor(i / 16), T = AKOR[['Dm', 'Dm', 'Eb', 'A'][b]][2]; bonang(o, t, T[[0, 1, 2, 1, 3, 2, 1, 2][i % 8]], 0.06 + 0.1 * i / 64); if (b < 3 ? i % 4 === 0 : i % 2 === 0) D.t(t, b % 2 ? 98 : 82, 0.35 + 0.45 * i / 64); }
  senar(o, 0, ['D3', 'A3'], BAR * 2, 0.13); senar(o, 2 * BAR, ['Eb3', 'Bb3', 'G4'], BAR, 0.14); senar(o, 3 * BAR, ['A2', 'E3', 'C#4', 'A4'], BAR, 0.17); bas(o, 0, 'D2', BAR * 1.9, 0.4); bas(o, 2 * BAR, 'Eb2', BAR * 0.95, 0.42); bas(o, 3 * BAR, 'A1', BAR * 0.95, 0.46);
  lagu(o, BAR, [['A3', 0.5], ['D4', 0.5], ['A4', 2.8], ['-', 0.2], ['Bb3', 0.5], ['Eb4', 0.5], ['Bb4', 2.8], ['-', 0.2], ['A4', 0.75], ['C#5', 0.75], ['E5', 0.5], ['A5', 1.9]], (o, t, n, d) => { tiup(o, -0.2, t, n, d * 0.95, 0.44, 1.1); const [[m]] = turun([[n, 1]], 12); tiup(o, 0.3, t, m, d * 0.95, 0.34, 0.8); });
  for (let i = 0; i < 16; i++) D.s(3 * BAR + i * KETUK / 4, 0.18 + 0.5 * (i / 16) ** 1.5); D.c(2 * BAR, 0.6); gitar(o, 2 * BAR, 'Eb3', BAR * 0.95, 0.16, false); gitar(o, 3 * BAR, 'A2', BAR * 0.98, 0.2, false); return ruang(o, 0.3, 1.8);
}
const penutup = (d, f) => { const o = [larik(d), larik(d)]; f(o, drum(o, acak(217))); return ruang(o, 0.35, 2); };

/** Blast body: a low drop, a wide burst, and what falls afterwards. */
const dentuman = (o, r, t, g, f, d) => { let l = 0; const a = i => 1 - Math.exp(-TAU * (160 + 2600 * Math.exp(-i * 5 / d)) / SR); sebar(o, 0, t, d, s => g * Math.sin(TAU * (f * s + f / 14 * (1 - Math.exp(-s * 20)))) * Math.exp(-s * 5 / d)); for (const p of [-0.6, 0.6]) { l = 0; sebar(o, p, t, d, s => { l += (r() * 2 - 1 - l) * a(s); return g * 1.5 * l * Math.min(1, s * 500) * Math.exp(-s * 4.4 / d); }); } };
const dentang = (o, r, t, g, f, d, pan = 0) => { const P = [1, 1.48, 2.09, 2.56, 3.39, 4.08, 5.43].map((m, i) => [m * (0.97 + r() * 0.06), 1 / (1 + i * 0.7), 1 / (1 + i * 0.45)]); sebar(o, pan, t, d, (h => s => g * h(s))(pukul(f, P, d, 0.001))); };
const DAFTAR = {
  'tema-awal': awal, tema,
  // D major at last: the minor theme with its third raised
  menang: () => penutup(9, (o, D) => { gong(o, 0, 73.4, 1); D.c(0, 1); lagu(o, 0, [['D4', 0.5], ['F#4', 0.5], ['A4', 0.5], ['D5', 1], ['B4', 0.5], ['D5', 1], ['E5', 1], ['F#5', 1.5], ['E5', 0.5], ['D5', 0.5], ['A5', 5]], (o, t, n, d) => { tiup(o, -0.15, t, n, d * 0.95, 0.44, 1.15); tiup(o, 0.3, t, turun([[n, 1]], 12)[0][0], d * 0.95, 0.32, 0.8); saron(o, t, n, 0.16); }); for (const [b, a, L] of [[0, 'D2', ['D4', 'F#4', 'A4']], [2.5, 'G1', ['D4', 'G4', 'B4']], [5, 'A1', ['E4', 'A4', 'C#5']], [7.5, 'D2', ['D4', 'F#4', 'A4', 'D5']]]) { senar(o, b * KETUK, L, KETUK * (b > 7 ? 5 : 2.5), 0.13); bas(o, b * KETUK, a, KETUK * (b > 7 ? 5 : 2.4), 0.4); D.k(b * KETUK, 1.1); } for (let i = 0; i < 8; i++) D.s((5.5 + i / 4) * KETUK, 0.25 + i * 0.07); D.c(7.5 * KETUK, 1); gong(o, 7.5 * KETUK, 73.4, 0.9); }),
  kalah: () => penutup(9.5, (o, D) => { gong(o, 0, 55, 1); const K = 1.7; lagu(o, 0.1, [['A3', 1 * K], ['G3', 0.5 * K], ['F3', 1 * K], ['Eb3', 1 * K], ['D3', 3.4 * K]], (o, t, n, d) => { tiup(o, -0.2, t, n, d * 0.98, 0.42, 0.45); tiup(o, 0.25, t, turun([[n, 1]], 12)[0][0], d * 0.98, 0.42, 0.5); }); for (const [t, L] of [[0.1, ['D3', 'F3', 'A3']], [1.9, ['Bb2', 'F3', 'Bb3']], [2.55, ['G2', 'Eb3', 'Bb3']], [3.3, ['D2', 'A2', 'D3', 'F3']]]) senar(o, t, L, t > 3 ? 4.5 : 0.9, 0.17); for (const t of [0.1, 1.9, 3.3]) D.t(t, 62, 0.9); gong(o, 3.3, 49, 0.9); }),
  seri: () => penutup(8, (o, D) => { gong(o, 0, 65, 0.9); lagu(o, 0.1, [['D4', 1], ['F4', 1], ['G4', 1.5], ['A4', 0.5], ['G4', 5]], (o, t, n, d) => { tiup(o, -0.2, t, n, d * 0.97, 0.36, 0.6); tiup(o, 0.25, t, turun([[n, 1]], 12)[0][0], d * 0.97, 0.36, 0.6); }); senar(o, 0.1, ['D3', 'A3', 'D4'], 1.5, 0.15); senar(o, 1.6, ['G2', 'D3', 'C4', 'D4'], 3, 0.16); D.t(1.6, 62, 0.8); }),
  hantam: () => { const o = [larik(1.8), larik(1.8)], r = acak(223); dentuman(o, r, 0, 1, 58, 0.5); dentang(o, r, 0, 0.5, 214, 1.2, -0.1); dentang(o, r, 0.012, 0.22, 640, 0.5, 0.3); return ruang(o, 0.35, 1.1); },
  tinju: () => { const o = [larik(1.4), larik(1.4)], r = acak(227); dentuman(o, r, 0, 1.2, 66, 0.4); dentang(o, r, 0.004, 0.16, 171, 0.5); return ruang(o, 0.3, 0.8); },
  tebas: () => { const n = Math.round(1.7 * SR), o = [larik(1.7), larik(1.7)], r = acak(229), w = derau(n, r), e = i => { const t = i / SR; return halus(t, 0, 0.12) * (1 - halus(t, 0.13, 0.34)); }; dentang(o, r, 0.15, 0.3, 1180, 1.3, 0.2); dentang(o, r, 0.16, 0.16, 2140, 0.8, -0.2); const s = campur([bp(w, i => 700 + 4200 * halus(i / SR, 0, 0.17), 1.2), i => 1.5 * e(i)]); return ruang(o.map(x => campur([x, 1], [s, 1])), 0.35, 1); },
  kunci: () => { const o = [larik(1.6), larik(1.6)], r = acak(233); dentuman(o, r, 0, 0.6, 72, 0.3); dentang(o, r, 0, 0.5, 330, 0.7, -0.2); dentang(o, r, 0.09, 0.4, 495, 0.9, 0.2); sebar(o, 0, 0.12, 0.5, s => 0.16 * Math.sin(TAU * (900 * s + 900 * s * s)) * Math.exp(-s * 7)); return ruang(o, 0.35, 1); },
  langkah: () => { const o = [larik(1.6), larik(1.6)], r = acak(239); dentuman(o, r, 0.02, 1, 41, 0.75); dentang(o, r, 0.03, 0.1, 118, 0.5); return ruang(o, 0.3, 1.2); },
  ledakan: () => { const o = [larik(5.5), larik(5.5)], r = acak(241); dentuman(o, r, 0, 1, 38, 3.4); dentuman(o, r, 0.22, 0.6, 52, 1.6); for (let i = 0; i < 60; i++) { const t = 0.5 + r() * 3.2, f = 300 + r() * 1800, v = 0.09 * Math.exp(-t * 0.6) * r(); sebar(o, r() * 1.8 - 0.9, t, 0.08, s => v * (r() * 2 - 1 + Math.sin(TAU * f * s)) * Math.exp(-s * 60)); } return ruang(o, 0.45, 2.2); },
  sinar: () => { const D = 2, n = D * SR, r = acak(251), x = new Float32Array(n), w = derau(n, r); for (let i = 0; i < n; i++) { const t = i / SR; for (const f of [110, 110.5, 165, 220.5, 331]) x[i] += Math.sign(Math.sin(TAU * f * t)) * 0.12; x[i] *= 0.7 + 0.3 * Math.sin(TAU * 27 * t); } const a = bp(x, i => 1100 + 500 * Math.sin(TAU * i / n * 3), 0.8), b = hp(w, 3500); return ruang(dua(s => campur([a, 1], [lp(x, 300), 0.8], [b, i => 0.12 + 0.08 * Math.sin(TAU * (i / n * 14 + s * 0.3))])), 0.3, 0.8); },
  isi: () => { const o = [larik(2.2), larik(2.2)], r = acak(257); for (const [k, p] of [[1, 0], [1.5, -0.5], [2.01, 0.5]]) sebar(o, p, 0, 1.9, s => 0.3 * Math.sin(TAU * 90 * k * (2 ** (s * 1.9) - 1) / (1.9 * Math.LN2)) * halus(s, 0, 1.5) * (1 - halus(s, 1.75, 1.9)) * (0.8 + 0.2 * Math.sin(TAU * 24 * s))); const w = derau(o[0].length, r), h = bp(w, i => 500 + 5000 * (i / o[0].length) ** 2, 1.4); return ruang(o.map(x => campur([x, 1], [h, i => 0.35 * halus(i / SR, 0.2, 1.8) * (1 - halus(i / SR, 1.8, 1.95))])), 0.35, 1); },
  mati: () => { const o = [larik(3.2), larik(3.2)], r = acak(263); for (const k of [1, 1.5, 2]) sebar(o, (k - 1.5) * 0.8, 0, 2.6, s => 0.34 / k * Math.sign(Math.sin(TAU * 210 * k * (1 - Math.exp(-s * 1.25)) / 1.25)) * (1 - halus(s, 1.7, 2.6)) * (0.75 + 0.25 * Math.sin(TAU * (12 - 3 * s) * s))); dentuman(o, r, 2.5, 0.4, 44, 0.5); return ruang(o.map(x => lp(x, 1500)), 0.35, 1.2); },
  lontar: () => { const n = Math.round(1.8 * SR), r = acak(269); return ruang(dua(s => campur([bp(derau(n, acak(270 + s)), i => 300 + 1900 * Math.sin(Math.PI * Math.min(1, i / SR / 1.4)) ** 2, 0.9), i => 1.4 * Math.sin(Math.PI * Math.min(1, i / SR / 1.4)) ** 1.6])), 0.3, 1); },
  // Two throats, one an octave below, torn by a slow flutter
  auman: () => { const D = 4.4, o = [larik(D), larik(D)], r = acak(271), P = ruasKurva([[0, 74], [0.5, 128], [1.4, 112], [2.6, 78], [3.4, 46]]), e = s => halus(s, 0, 0.3) * (1 - halus(s, 2.2, 3.4)) * (0.72 + 0.28 * Math.sin(TAU * 21 * s + 2 * Math.sin(TAU * 3.1 * s))); for (const [k, pan, g] of [[1, -0.25, 1], [0.5, 0.25, 1], [1.51, 0, 0.45]]) { const x = suara(3.4, s => P(s) * k * (1 + 0.05 * Math.sin(TAU * 33 * s)), e, [[s => 420 + 260 * halus(s, 0, 0.6) - 200 * halus(s, 1.8, 3.2), 1.4, 1], [s => 1050 + 500 * halus(s, 0, 0.7) - 500 * halus(s, 1.8, 3.2), 2.2, 0.6], [2700, 2.5, 0.22]], r, 0.9); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 5); tempel(o, pan, 0, x, g * 0.6); } sebar(o, 0, 0, 3.2, s => 0.5 * Math.sin(TAU * 41 * s) * e(s)); return ruang(o, 0.55, 2.4); },
  piring: () => { const D = 2.6, o = [larik(D), larik(D)]; sebar(o, 0, 0, 2.2, s => 0.4 * Math.sin(TAU * 420 * s + 9 * Math.sin(TAU * 7.3 * s)) * Math.sin(Math.PI * s / 2.2)); sebar(o, 0.4, 0, 2.2, s => 0.25 * Math.sin(TAU * 633 * s + 7 * Math.sin(TAU * 7.3 * s + 1)) * Math.sin(Math.PI * s / 2.2)); return ruang(o, 0.6, 1.8); },
};
const MUSIK = new Set(['tema-awal', 'tema', 'menang', 'kalah', 'seri']);
jalankan(import.meta.url, DAFTAR, k => ({ keluar: KELUAR, jarang: !MUSIK.has(k) && k !== 'sinar', keras: k === 'tema' ? -15 : MUSIK.has(k) ? -15.5 : -14, kbps: MUSIK.has(k) ? 128 : 96 }));
export const NAMA_LAGA = Object.keys(DAFTAR), MULAI_TEMA = BAR * 4;
