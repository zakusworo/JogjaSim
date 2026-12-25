/**
 * What is heard at each place. Levels run from 0 to 1 and every file has about the same loudness, so they can be compared.
 * Reasons, sources and guesses are in docs/research/yogya-sound.md. A name is looked up among the places of the map, then
 * among its buildings and areas; `at` gives a point instead.
 *
 *   r      metres within which the place is heard, `penuh` metres within which it is at full level
 *   redam  how much of the street noise its walls, yard or distance keep out
 *   jauh   camera distance in metres at which it is down to a quarter, 1400 unless given
 *   s      sounds: level, or [level, from hour, to hour], or { v, jam, hari, laju } with days 0 (Sunday) to 6 and a speed
 */
const SIANG = [6, 17.8], KUNJUNG = [8, 16];
export const TEMPAT_SUARA = {
  kota: {
    'Tugu Pal Putih': { r: 170, redam: 0, s: { gumam: [0.05, 19, 24] } },
    'Stasiun Tugu': { r: 230, redam: 0.45, s: { peron: 0.34, pengumuman: [0.5, 4, 23.5] } },
    Malioboro: { r: 420, penuh: 200, redam: 0.1, s: { pasar: [0.5, 8, 23] } },
    'Teras Malioboro 1': { r: 130, penuh: 40, redam: 0.3, s: { angklung: [0.42, 16, 21], gumam: [0.22, 9, 22] } },
    'Teras Malioboro 2': { r: 110, penuh: 30, redam: 0.3, s: { angklung: { v: 0.3, jam: [16, 21], laju: 0.94 }, gumam: [0.2, 9, 22] } },
    'Pasar Beringharjo': { r: 150, penuh: 60, redam: 0.5, s: { pasar: { v: 0.6, jam: [6, 17], laju: 1.03 }, gumam: [0.18, 6, 17] } },
    'Titik Nol': { r: 170, redam: 0, s: { gumam: [0.14, 16, 23.5] } },
    'Museum Benteng Vredeburg · Diorama 2': { r: 130, penuh: 60, redam: 0.7, s: { burung: { v: 0.2, jam: SIANG }, daun: 0.1, gumam: [0.05, 8, 20] } },
    'Gedung Agung (Istana Kepresidenan Yogyakarta)': { r: 140, penuh: 60, redam: 0.75, s: { burung: { v: 0.34, jam: SIANG }, daun: 0.24 } },
    'Masjid Gedhe Kauman': { r: 130, penuh: 60, redam: 0.75, s: { daun: 0.12, perkutut: { v: 0.16, jam: SIANG, laju: 1.04 }, sapu: [0.1, 5.5, 8] } },
    'Alun-Alun Utara Yogyakarta': { r: 170, penuh: 90, redam: 0.5, s: { angin: 0.16, gumam: [0.07, 16, 22] } },
    'Bangsal Pagelaran': { r: 90, penuh: 30, redam: 0.7, s: { angin: 0.08, perkutut: { v: 0.14, jam: SIANG }, gumam: [0.05, 8, 14] } },
    Kraton: { r: 260, penuh: 120, redam: 0.92, s: { 'gamelan-keraton': [0.34, 10, 12], perkutut: { v: 0.3, jam: SIANG }, sapu: [0.16, 6, 9.8], daun: 0.06 } },
    'Taman Sari': { r: 170, penuh: 70, redam: 0.88, s: { air: 0.3, gumam: [0.06, 9, 15], burung: { v: 0.08, jam: SIANG } } },
    'Alun Alun Kidul': { r: 170, penuh: 90, redam: 0.3, s: { gumam: [0.3, 17.5, 23.5], daun: 0.12 } },
    Kridosono: { r: 170, penuh: 60, redam: 0.35, s: { daun: 0.14, burung: { v: 0.12, jam: SIANG } } },
    'Balairung UGM': { r: 260, penuh: 120, redam: 0.7, s: { daun: 0.32, burung: { v: 0.36, jam: SIANG } } },
    'Rektorat UNY': { r: 200, penuh: 80, redam: 0.6, s: { gumam: { v: 0.12, jam: [7, 17], hari: [1, 2, 3, 4, 5] }, burung: { v: 0.16, jam: SIANG }, daun: 0.14 } },
    'Puro Pakualaman': { r: 150, penuh: 70, redam: 0.8, s: { perkutut: { v: 0.24, jam: SIANG, laju: 0.96 }, daun: 0.26 } },
    'Gembira Loka': { r: 480, penuh: 260, redam: 0.75, s: { satwa: { v: 0.42, jam: [6, 17.5] }, burung: { v: 0.26, jam: SIANG }, gumam: [0.1, ...KUNJUNG], 'serangga-siang': [0.05, 9, 16] } },
    Kotagede: { r: 210, penuh: 80, redam: 0.75, s: { perak: { v: 0.2, jam: [8, 16], hari: [1, 2, 3, 4, 5, 6] }, sapu: [0.12, 5.5, 8], daun: 0.07 }, bedug: 0.6 },
    'Klenteng Fuk Ling Miau (Gondomanan)': { r: 80, penuh: 25, redam: 0.45, s: { genta: [0.22, 6, 19] } },
    'Masjid Syuhada': { r: 110, penuh: 45, redam: 0.5, s: { burung: { v: 0.2, jam: SIANG }, riak: 0.08 } },
  },
  monjali: { 'Monumen Jogja Kembali': { r: 420, penuh: 160, redam: 0.75, s: { riak: 0.2, angin: 0.1, gumam: [0.05, ...KUNJUNG] } } },
  kalasan: {
    'Candi Sambisari': { r: 320, penuh: 110, redam: 0.85, s: { daun: 0.12, burung: { v: 0.24, jam: SIANG }, sawah: [0.3, 18, 5.5] } },
    'Candi Kalasan': { r: 240, penuh: 60, redam: 0.2, s: { burung: { v: 0.12, jam: SIANG } } },
    'Candi Sari': { r: 220, penuh: 60, redam: 0.6, s: { perkutut: { v: 0.14, jam: SIANG }, daun: 0.18 } },
  },
  prambanan: {
    'Candi Prambanan': { r: 420, penuh: 170, redam: 0.7, s: { 'gamelan-ramayana': { v: 0.36, jam: [19.5, 21], hari: [2, 4, 6] }, gumam: [0.2, 6.5, 17], angin: 0.1, burung: { v: 0.1, jam: SIANG } } },
    'Candi Sewu': { r: 330, penuh: 130, redam: 0.9, s: { burung: { v: 0.26, jam: SIANG }, 'serangga-siang': [0.1, 9, 16.5], daun: 0.12 } },
    'Candi Plaosan': { r: 420, penuh: 150, redam: 0.9, s: { sawah: { v: 0.34, jam: [17.5, 6] }, angin: 0.14, 'serangga-siang': [0.06, 9, 16.5] } },
    'Candi Sojiwan': { r: 280, penuh: 80, redam: 0.75, s: { perkutut: { v: 0.18, jam: SIANG }, sawah: [0.18, 18, 5.5], daun: 0.08 } },
    'Ratu Boko': { r: 450, penuh: 190, redam: 0.95, s: { angin: 0.36, burung: { v: 0.08, jam: SIANG } } },
    'Tebing Breksi': { r: 330, penuh: 120, redam: 0.8, s: { jeep: { v: 0.16, jam: [7, 17] }, gumam: [0.16, 7, 20], angin: 0.16 } },
    'Candi Ijo': { r: 420, penuh: 140, redam: 0.95, s: { angin: { v: 0.42, laju: 1.12 }, 'serangga-siang': [0.12, 9, 16.5] } },
  },
  merapi: {
    'Gunung Merapi': { r: 1900, penuh: 900, redam: 1, jauh: 6500, s: { kawah: 0.62, angin: { v: 0.4, laju: 0.84 } } },
    'Bunker Kaliadem': { r: 520, penuh: 170, redam: 0.9, s: { jeep: [0.3, ...KUNJUNG], angin: 0.32, kawah: 0.06 } },
    Kaliurang: { r: 700, penuh: 260, redam: 0.6, s: { burung: { v: 0.3, jam: SIANG }, daun: 0.2, 'serangga-siang': [0.14, 9, 17], gumam: [0.05, 8, 17] } },
    'Tlogo Putri': { r: 240, penuh: 80, redam: 0.85, s: { air: 0.34, 'serangga-siang': [0.18, 9, 17], burung: { v: 0.14, jam: SIANG } } },
    'Museum Ullen Sentalu': { r: 230, penuh: 80, redam: 0.9, s: { daun: 0.3, burung: { v: 0.18, jam: SIANG }, air: 0.06 } },
    'Museum Sisa Hartaku': { r: 330, penuh: 90, redam: 0.85, s: { angin: 0.16, jeep: { v: 0.14, jam: KUNJUNG, laju: 0.93 }, ayam: { v: 0.12, jam: [5, 10] } } },
  },
  parangtritis: {
    'Pantai Parangtritis': { r: 1500, penuh: 420, redam: 0.7, s: { 'ombak-besar': 0.74, andong: { v: 0.12, jam: [7, 18] }, gumam: [0.14, 7, 18] } },
    'Gumuk Pasir': { r: 700, penuh: 300, redam: 0.95, s: { angin: { v: 0.5, laju: 1.06 }, 'ombak-besar': { v: 0.1, laju: 0.9 } } },
    'Pantai Parangkusumo': { r: 1100, penuh: 350, redam: 0.85, s: { 'ombak-besar': { v: 0.6, laju: 0.95 }, angin: 0.2 } },
    'Pantai Depok': { r: 900, penuh: 300, redam: 0.7, s: { 'ombak-besar': { v: 0.44, laju: 1.05 }, perahu: { v: 0.2, jam: [5, 11] }, gumam: [0.3, 8, 18] } },
    'Bukit Paralayang': { r: 550, penuh: 200, redam: 1, s: { angin: { v: 0.52, laju: 1.16 }, 'ombak-besar': { v: 0.12, laju: 0.86 } } },
  },
  imogiri: {
    'Makam Raja-Raja Imogiri': { r: 420, penuh: 180, redam: 0.95, s: { daun: 0.2, sapu: [0.12, 6, 10], 'serangga-siang': [0.08, 9, 17] } },
    'Hutan Pinus Mangunan': { r: 650, penuh: 300, redam: 0.85, s: { pinus: 0.44, gumam: [0.06, 7, 17] } },
    'Kebun Buah Mangunan': { r: 700, penuh: 300, redam: 0.9, s: { burung: { v: 0.26, jam: SIANG }, angin: 0.2, ayam: { v: 0.14, jam: [4.5, 9] } } },
    'Puncak Becici': { r: 600, penuh: 220, redam: 0.95, s: { pinus: { v: 0.3, laju: 0.9 }, angin: 0.3 } },
  },
  sermo: {
    'Waduk Sermo': { r: 2000, penuh: 900, redam: 0.9, s: { riak: 0.32, burung: { v: 0.16, jam: SIANG }, sawah: [0.2, 18, 5.5] } },
    Kalibiru: { r: 600, penuh: 200, redam: 0.95, s: { 'serangga-siang': [0.2, 8, 17], daun: 0.3, burung: { v: 0.2, jam: SIANG } } },
  },
  nglanggeran: {
    'Gunung Api Purba': { r: 900, penuh: 400, redam: 1, s: { angin: 0.34, 'serangga-siang': [0.14, 8, 17], burung: { v: 0.1, jam: SIANG } } },
    'Embung Nglanggeran': { r: 330, penuh: 110, redam: 0.95, s: { riak: 0.2, angin: 0.2, gumam: [0.05, 15, 18.5] } },
  },
  glagah: {
    'Pantai Glagah': { r: 1300, penuh: 420, redam: 0.8, s: { 'ombak-besar': { v: 0.5, laju: 1.04 }, 'ombak-karang': 0.34, gumam: [0.08, 7, 18] } },
    'Bandara YIA': { r: 1300, penuh: 600, redam: 0.6, jauh: 3600, s: { apron: 0.4, pesawat: [0.5, 5, 22] } },
  },
  baron: {
    'Pantai Baron': { r: 620, penuh: 200, redam: 0.7, s: { 'ombak-teluk': 0.44, perahu: { v: 0.24, jam: [5, 11] }, gumam: [0.26, 7, 18] } },
    'Mercusuar Baron': { r: 330, penuh: 120, redam: 0.95, s: { angin: 0.4, 'ombak-karang': { v: 0.2, laju: 0.92 } } },
    'Pantai Kukup': { r: 520, penuh: 190, redam: 0.75, s: { 'ombak-karang': { v: 0.36, laju: 1.05 }, 'ombak-teluk': 0.22, gumam: [0.14, 7, 18] } },
    'Pantai Porok': { r: 420, penuh: 150, redam: 0.95, s: { 'ombak-karang': { v: 0.46, laju: 0.98 }, daun: 0.1 } },
    'Pantai Sepanjang': { r: 800, penuh: 330, redam: 0.9, s: { 'ombak-besar': { v: 0.56, laju: 1.08 }, daun: 0.1 } },
    'Pantai Watu Kodok': { r: 360, penuh: 130, redam: 0.85, s: { 'ombak-teluk': { v: 0.4, laju: 1.06 }, daun: 0.2 } },
    'Pantai Drini': { r: 420, penuh: 160, redam: 0.8, s: { 'ombak-teluk': { v: 0.46, laju: 0.94 }, perahu: { v: 0.12, jam: [5, 10] }, gumam: [0.12, 7, 18] } },
    'Pantai Krakal': { r: 760, penuh: 300, redam: 0.85, s: { 'ombak-besar': { v: 0.62, laju: 1.12 }, gumam: [0.06, 7, 18] } },
    'Pantai Sadranan': { r: 300, penuh: 110, redam: 0.8, s: { 'ombak-teluk': { v: 0.28, laju: 1.12 }, gumam: [0.16, 8, 17] } },
    'Pantai Ngandong': { r: 280, penuh: 100, redam: 0.85, s: { 'ombak-teluk': { v: 0.34, laju: 1.02 }, perahu: { v: 0.08, jam: [5, 10] } } },
    'Pantai Sundak': { r: 420, penuh: 160, redam: 0.8, s: { 'ombak-teluk': { v: 0.42, laju: 0.9 }, daun: 0.16, gumam: [0.08, 7, 18] } },
    'Pantai Indrayanti': { r: 520, penuh: 190, redam: 0.6, s: { 'ombak-besar': { v: 0.4, laju: 1.16 }, gumam: [0.32, 8, 20] } },
    'Pantai Watu Lawang': { r: 420, penuh: 140, redam: 0.95, s: { 'ombak-karang': { v: 0.42, laju: 1.1 }, angin: 0.12 } },
    'Pantai Pok Tunggal': { r: 420, penuh: 150, redam: 0.9, s: { 'ombak-teluk': { v: 0.36, laju: 0.86 }, angin: 0.16 } },
  },
  ngobaran: {
    'Pantai Ngobaran': { r: 480, penuh: 170, redam: 0.9, s: { 'ombak-karang': { v: 0.48, laju: 0.94 }, angin: 0.16 } },
    'Pantai Ngrenehan': { r: 380, penuh: 130, redam: 0.8, s: { 'ombak-teluk': { v: 0.38, laju: 0.98 }, perahu: { v: 0.2, jam: [5, 11] }, gumam: [0.14, 6, 16] } },
    'Pantai Nguyahan': { r: 380, penuh: 140, redam: 0.95, s: { 'ombak-teluk': { v: 0.34, laju: 1.08 }, burung: { v: 0.08, jam: SIANG } } },
  },
  wediombo: {
    'Pantai Timang': { r: 620, penuh: 220, redam: 1, s: { 'ombak-karang': { v: 0.8, laju: 0.88 }, angin: 0.24 } },
    'Pantai Jogan': { r: 380, penuh: 130, redam: 0.95, s: { air: { v: 0.42, laju: 0.8 }, 'ombak-karang': 0.32 } },
    'Pantai Siung': { r: 620, penuh: 220, redam: 0.9, s: { 'ombak-karang': { v: 0.52, laju: 0.97 }, 'ombak-besar': { v: 0.24, laju: 1.1 } } },
    'Pantai Wediombo': { r: 1000, penuh: 380, redam: 0.9, s: { 'ombak-besar': { v: 0.46, laju: 0.92 }, 'ombak-teluk': { v: 0.16, laju: 0.9 } } },
  },
};

/** The five prayer times as hours of the day, from the height of the sun: dawn at -20 degrees, night at -18, the afternoon at one shadow length. Two minutes are added, as the printed tables do. */
export function waktuSalat(ms, lat = -7.8, lon = 110.36, zona = 7) {
  const R = Math.PI / 180, d = ms / 864e5 - 10957.5, g = (357.529 + 0.98560028 * d) * R, q = 280.459 + 0.98564736 * d, L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, e = 23.439 * R, dek = Math.asin(Math.sin(e) * Math.sin(L)), ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / R / 15, eq = ((q / 15 - ra) % 24 + 36) % 24 - 12, siang = 12 + zona - lon / 15 - eq;
  const jarak = t => Math.acos((Math.sin(t * R) - Math.sin(lat * R) * Math.sin(dek)) / (Math.cos(lat * R) * Math.cos(dek))) / R / 15, asar = Math.atan(1 / (1 + Math.tan(Math.abs(lat * R - dek)))) / R;
  return [siang - jarak(-20), siang, siang + jarak(asar), siang + jarak(-0.95), siang + jarak(-18)].map(t => t + 2 / 60);
}

const lewat = (h, [a, b]) => { const j = b < a ? h >= a || h < b : h >= a && h < b; if (!j) return 0; const t = Math.min((h - a + 24) % 24, (b - h + 24) % 24); return Math.min(1, t / 0.12 + 0.05); };
/** Level and speed of each sound of one place at an hour and a day of the week. */
export function isiTempat(P, jam, hari) { const o = {}; for (const [k, q] of Object.entries(P.s)) { const L = typeof q === 'number' ? { v: q } : Array.isArray(q) ? { v: q[0], jam: q.slice(1) } : q; if (L.hari && !L.hari.includes(hari)) continue; const v = L.v * (L.jam ? lewat(jam, L.jam) : 1); if (v > 0) o[k] = [v, L.laju || 1]; } return o; }
/** How strongly a place is heard from a point `d` metres away: 1 inside `penuh`, 0 beyond `r`. */
export const dekatnya = (P, d) => { const a = P.penuh ?? P.r * 0.4, t = Math.min(1, Math.max(0, (P.r - d) / (P.r - a))); return t * t * (3 - 2 * t); };
/** Street noise from the vehicles around a point: those within a block count, the rest of the map does not. */
export function deruJalan(A, x, z, tinggi = 0) { let s = 0; for (const b of A) { const q = (b.x - x) ** 2 + (b.z - z) ** 2 + tinggi * tinggi; if (q < 90000) s += (0.35 + Math.min(1, (b.v || 0) / 9) * 0.65) / (1 + q / 2200); } return 1 - Math.exp(-s / 5); }
/** The loudest wish for each sound wins, with its speed. The nearest place drowns its neighbours, so a calm bay keeps its calm; its walls take street noise away. */
export function racik(daftar, x, z, jam, hari, jauh = 0) { const o = {}; let redam = 0, sisa = 1; const L = daftar.map(P => [P, Math.hypot(P.x - x, P.z - z)]).sort((a, b) => a[1] - b[1]); for (const [P, d] of L) { const w = sisa * dekatnya(P, d) * Math.max(0, Math.min(1, 1.25 - jauh / (P.jauh || 1400))); if (w <= 0) continue; sisa *= 1 - 0.85 * w; redam = Math.max(redam, w * P.redam); const s = isiTempat(P, jam, hari); for (const k in s) if (!o[k] || o[k][0] < s[k][0] * w) o[k] = [s[k][0] * w, s[k][1]]; } return { s: o, redam }; }
