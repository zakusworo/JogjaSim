import { BENDA, HEWAN, ORANG } from './benda.js';
import { dekatJalan, jalanSantai } from './fauna.js';
import { lahanKit } from './lahan.js';

/** Zoo boundary, OSM w110996272, world metres. */
const BATAS = [[8871, 2154], [8734, 2151], [8715, 2171], [8688, 2200], [8663, 2232], [8641, 2247], [8635, 2307], [8615, 2313], [8610, 2380], [8635, 2449], [8637, 2487], [8598, 2545], [8549, 2585], [8520, 2645], [8494, 2646], [8466, 2769], [8451, 2858], [8504, 2882], [8520, 2888], [8599, 2844], [8679, 2787], [8864, 2780], [8887, 2425], [8853, 2422], [8851, 2351], [8846, 2312], [8814, 2302], [8849, 2245], [8879, 2177]];
const DANAU = [[8711, 2287], [8655, 2368], [8652, 2397], [8673, 2479], [8658, 2571], [8652, 2685], [8671, 2720], [8697, 2647], [8718, 2535], [8712, 2458], [8705, 2393], [8733, 2310], [8757, 2267], [8741, 2252]];
/**
 * Enclosures: [animal, number, name, look, ring or radius, position].
 * With `id` the enclosure is the mapped one; the rest stand on free ground inside the boundary (SIMULATED positions).
 */
const KANDANG = [
  { id: 'w511886319', h: 'gajah', n: 4, nama: 'Gajah', look: 'tanah', ring: [[8596, 2672], [8629, 2694], [8614, 2725], [8595, 2720], [8583, 2704]], kolam: 7, rumah: true },
  { id: 'w511886321', h: 'beruang', n: 3, nama: 'Beruang', look: 'rumput', ring: [[8528, 2848], [8514, 2857], [8509, 2848], [8510, 2843], [8521, 2838]] },
  { id: 'w511893862', h: 'harimau', n: 3, nama: 'Harimau', look: 'rumput', ring: [[8510, 2860], [8502, 2866], [8492, 2863], [8483, 2848], [8499, 2843]], kolam: 3 },
  { id: 'r19299724', h: 'orangutan', n: 4, nama: 'Anjungan Orangutan', look: 'pulau', ring: [[8634, 2755], [8641, 2746], [8651, 2752], [8646, 2763]], panjat: true },
  { id: 'r19299725', h: 'siamang', n: 4, nama: 'Anjungan Simpanse', look: 'pulau', ring: [[8622, 2771], [8628, 2762], [8641, 2771], [8634, 2779]], panjat: true },
  { h: 'rusa', n: 12, nama: 'Rusa', look: 'rumput', r: 21, at: [8800, 2700] }, { h: 'zebra', n: 5, nama: 'Zebra', look: 'rumput', r: 17, at: [8760, 2640] }, { h: 'unta', n: 3, nama: 'Unta', look: 'pasir', r: 14, at: [8810, 2620] },
  { h: 'kudaNil', n: 2, nama: 'Kuda Nil', look: 'tanah', r: 13, at: [8765, 2590], kolam: 9 }, { h: 'singa', n: 3, nama: 'Singa', look: 'rumput', r: 14, at: [8815, 2570] }, { h: 'komodo', n: 3, nama: 'Komodo', look: 'pasir', r: 9, at: [8755, 2540] },
  { h: 'buaya', n: 4, nama: 'Buaya', look: 'tanah', r: 10, at: [8790, 2480], kolam: 7 }, { h: 'penguin', n: 10, nama: 'Penguin', look: 'batu', r: 7, at: [8765, 2440], kolam: 4.5 }, { h: 'kasuari', n: 2, nama: 'Kasuari', look: 'rumput', r: 8, at: [8800, 2430] },
  { h: 'pelikan', n: 9, nama: 'Pelikan', look: 'tanah', r: 12, at: [8765, 2380], kolam: 8 }, { h: 'merak', n: 5, nama: 'Taman Burung', look: 'rumput', r: 12, at: [8800, 2350], sangkar: true }, { h: 'kuraKura', n: 5, nama: 'Kura-kura', look: 'pasir', r: 6, at: [8765, 2345] }, { h: 'monyet', n: 8, nama: 'Monyet', look: 'pulau', r: 9, at: [8580, 2790], panjat: true },
];
const TANAH = { rumput: 0x63893f, tanah: 0x7d6a55, pasir: 0xcbb489, pulau: 0x5d8140, batu: 0xa9b7bf };

/** Gembira Loka zoo: enclosures with moat, rail, shelter and pool, their animals, the lake boats, the gate sign and visitors. */
export function buildGembiraLoka(ctx, K, C) {
  const L = lahanKit(ctx, K), { LK } = ctx, { rnd } = L, B = C.batch(-1), people = ORANG.map(() => []), placed = [], kudaan = {};
  const stand = (x, z, ry) => people[Math.floor(rnd() * ORANG.length)].push([x, 0.12, z, ry ?? rnd() * 6.28, 0.93 + rnd() * 0.12]);
  const free = (x, z, r) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; for (const k of [0.5, 1]) { const px = x + Math.cos(a) * r * k, pz = z + Math.sin(a) * r * k; if (!ctx.inRing(px, pz, BATAS) || ctx.inRing(px, pz, DANAU) || ctx.inBld?.(px, pz) || ctx.isInOpenWater?.(px, pz, 1)) return false; } } return placed.every(q => Math.hypot(q[0] - x, q[1] - z) > q[2] + r + 4); };
  for (const k of KANDANG) {
    let ring = k.ring, x, z, r;
    if (ring) { x = ring.reduce((t, q) => t + q[0], 0) / ring.length; z = ring.reduce((t, q) => t + q[1], 0) / ring.length; r = Math.min(...ring.map((q, i) => { const p = ring[(i + 1) % ring.length], l = Math.hypot(p[0] - q[0], p[1] - q[1]); return Math.abs((p[0] - q[0]) * (q[1] - z) - (q[0] - x) * (p[1] - q[1])) / l; })); }
    else {
      [x, z] = k.at; r = k.r; let ok = free(x, z, r + 2);
      for (let i = 0; !ok && i < 160; i++) { const a = i * 2.4, d = 4 * Math.sqrt(i); x = k.at[0] + Math.cos(a) * d * 1.6; z = k.at[1] + Math.sin(a) * d * 1.6; ok = free(x, z, r + 2); }
      if (!ok) continue; const n = 11; ring = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, w = r * (0.95 + 0.12 * Math.sin(i * 2.3 + x)); return [x + Math.cos(a) * w, z + Math.sin(a) * w]; });
    }
    placed.push([x, z, r + 2]); ring = ctx.orient([ring])[0];
    const E = C.batch(ctx.addFeat('b', { id: k.id || `glz-${k.h}`, n: `${k.nama}, Gembira Loka`, t: 'zoo', h: 4, hs: 1, r: [] }, [x, z], 5)), out = LK.offR(ring, 2.4);
    if (!k.id?.startsWith('r')) { E.prism(0x4f7f86, [out], -0.1, 0.09); E.prism(0xb9ab93, [LK.offR(ring, 3), LK.offR(ring, 2.4).reverse()], -0.1, 0.75); } E.prism(TANAH[k.look], [ring], -0.1, 0.3); E.prism(0x9a9184, [LK.offR(ring, 0.35), ring.slice().reverse()], -0.1, 0.42);
    for (const e of ctx.edges(LK.offR(ring, 2.8), 0.05)) { const m = Math.max(1, Math.round(e.l / 2.2)); for (let i = 0; i < m; i++) { const [px, pz] = e.fr.P((i + 0.5) * e.l / m, 0); E.box(0x3c7a4c, LK.frame(px, pz, 0), 0, 0, 0.7, 0.08, 1.05, 0.08); if (rnd() < 0.42) { const [sx, sz] = e.fr.P((i + 0.5) * e.l / m, -1.1); stand(sx, sz, Math.atan2(sz - z, x - sx)); } } for (const h of [1.2, 1.7]) E.box(0x3c7a4c, e.fr, e.l / 2, 0, h, e.l, 0.06, 0.06); }
    if (k.kolam) { const p = [x - r * 0.3, z + r * 0.28]; E.drum(0xa79f90, ...p, 0.2, 0.28, k.kolam * 0.62, k.kolam * 0.6, 16); E.drum(0x4f8a8c, ...p, 0.3, 0.22, k.kolam * 0.52, k.kolam * 0.52, 16); for (let i = 0; i < 7; i++) { const a = i * 0.9; E.box([0xb7b2a8, 0x9b968b][i % 2], LK.frame(p[0] + Math.cos(a) * k.kolam * 0.6, p[1] + Math.sin(a) * k.kolam * 0.6, a), 0, 0, 0.1, 0.9 + (i % 3) * 0.4, 0.5 + (i % 2) * 0.5, 0.8); } }
    if (k.rumah || (!k.panjat && !k.sangkar && r > 8)) { const w = k.rumah ? 14 : 5.5, d = k.rumah ? 9 : 4, h = k.rumah ? 4.2 : 2.6, f = LK.frame(x + r * 0.45, z - r * 0.5, 0.35); for (const s of [-1, 0, 1]) for (const t of [-1, 1]) E.box(0xe8dcc0, f, s * w * 0.45, t * d * 0.45, 0.2, 0.45, h, 0.45); E.box(0xd9cba8, f, 0, d * 0.45, 0.2, w * 0.9, h, 0.25); E.box(0xe8dcc0, f, 0, 0, h + 0.1, w, 0.35, d); E.hip(0x9a4a30, f, -w * 0.56, w * 0.56, -d * 0.58, d * 0.58, h + 0.4, h + 0.4 + d * 0.3); }
    if (k.panjat) for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5, f = LK.frame(x + Math.cos(a) * r * 0.5, z + Math.sin(a) * r * 0.5, a + 1.2); E.box(0x7a5d3e, f, 0, 0, 0.2, 0.3, 5, 0.3); E.box(0x8a6a47, f, 0, 0, 3 + (i % 2), r * 0.7, 0.18, 0.18); if (i % 2) E.box(0x8a6a47, f, 0, 0, 4.9, 2, 0.15, 1.6); }
    if (k.sangkar) for (let i = 0; i < 12; i++) { const a = i / 12 * 3.1416; for (let j = 0; j < 9; j++) { const t0 = j / 9 * 3.1416, t1 = (j + 1) / 9 * 3.1416, q = t => [Math.cos(t) * (r + 1.2), Math.sin(t) * 7]; const [u0, y0] = q(t0), [u1, y1] = q(t1), f = LK.frame(x, z, a), l = Math.abs(u1 - u0); E.box(0x6f7a70, f, (u0 + u1) / 2, 0, Math.min(y0, y1) + 0.2, l + 0.06, Math.abs(y1 - y0) + 0.07, 0.07); } }
    E.done();
    const list = kudaan[k.h] ||= []; for (let i = 0; i < k.n; i++) list.push([x, z, r * 0.62, rnd() * 100, 0.85 + rnd() * 0.3, rnd()]);
    for (let i = 0; i < 3; i++) { const a = rnd() * 6.28; (kudaan._t ||= []).push([x + Math.cos(a) * r * 0.75, 0.1, z + Math.sin(a) * r * 0.75, a, 0.5 + rnd() * 0.4]); }
  }
  // Animals amble from spot to spot in their enclosure and stop to feed
  for (const [h, list] of Object.entries(kudaan)) if (h !== '_t') L.gerak(`satwa-${h}`, HEWAN[h], list.length, (i, t, o) => {
    jalanSantai(list[i], i, t, o, () => 0.3);
  }, { at: [8680, 2560], radius: 460, colour: i => [0xffffff, 0xeae4dc, 0xf4ece0][i % 3] });
  L.tanam('semak', kudaan._t || []);
  // The park is a wood with paths: trees on every free spot
  { const jalan = dekatJalan(ctx), rows = { pohon: [], semak: [], kelapa: [], pandan: [] }; for (let i = 0; i < 900; i++) { const x = 8450 + rnd() * 440, z = 2150 + rnd() * 740; if (!ctx.inRing(x, z, BATAS) || ctx.inRing(x, z, DANAU) || ctx.inBld?.(x, z) || jalan(x, z) || ctx.isInOpenWater?.(x, z, 3) || placed.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 5)) continue; const k = rnd(); rows[k < 0.56 ? 'pohon' : k < 0.84 ? 'semak' : k < 0.93 ? 'kelapa' : 'pandan'].push([x, 0, z, rnd() * 6, 0.75 + rnd() * 0.65, [0xffffff, 0xe6eed8, 0xd8e6c8, 0xf4ecd2][Math.floor(rnd() * 4)]]); } for (const k in rows) L.tanam(k, rows[k]); }
  // Boats on Waduk Loka and the wooden gate sign
  const P = [[8719, 2330], [8703, 2390], [8705, 2440], [8704, 2490]], putar = L.jalur([...P, ...[...P].reverse().map(([x, z]) => [x - 9, z])]);
  L.gerak('perahuLoka', BENDA.jukungHijau, 3, (i, t, o) => { putar.at(t * 1.4 + i * putar.len / 3, o); o.y = -0.6; o.s = 0.8; }, { at: [8690, 2480], radius: 260 });
  const g = LK.frame(8846, 2262, -1.1); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B.box([0x7b6247, 0x6a543c][i % 2], g, s * (4.6 + i * 0.7), 0, -0.1, 0.55, 4.6 - i * 0.9, 0.55); B.box(0x5b4229, g, 0, 0, 2.6, 9, 1.5, 0.3); B.box(0xb9ad98, g, 0, -0.8, -0.1, 11, 0.8, 1.2); B.done(); C.sign({ fid: -1 }, g, 'GEMBIRA LOKA ZOO', 3.0, 0.75, { off: 0.3 });
  people.forEach((r, i) => L.sebar(`orang${i}`, ORANG[i], r, { cell: 500 })); globalThis.__glz = { ...L.counts, kandang: placed.length };
}
