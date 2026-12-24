import { mapXZ } from '../../../data/yogya-maps.js';
import { BENDA, ORANG } from './benda.js';
import { Bentuk } from './bentuk.js';

const KREM = d => (d < 9 ? 0xb39a72 : d < 16 ? 0xd2bd92 : 0xe6d6b0), COKLAT = d => (d < 9 ? 0x866547 : d < 18 ? 0xa9835a : 0xc09a6c), HITAM = d => (d < 14 ? 0x4c4a48 : d < 30 ? 0x67635e : 0x807a72);
const MERAH = [0xd8322c, 0xcf2b2b, 0xe0473a], CAMPUR = [0xd8322c, 0x2f77c4, 0xf0b52e, 0x3b9a5c, 0xf2efe6], TERPAL = [0x3f77b5, 0xc8653a, 0xe0dccf, 0x4d8a5c, 0xb9a26c];

/**
 * How each beach looks, from the photographs listed in docs/research/diy-landmarks.md.
 * boats: [kinds, share of the beach from, to, rows]. umbrellas: [rows, colours, from, to]. stalls: [shape, spacing in metres].
 * plants: { kind: spacing }. people: visitors per 100 m. walkers: visitors who stroll between the stalls and the water.
 */
const GAYA = {
  'Pantai Parangtritis': { sand: HITAM, umbrellas: [1, CAMPUR, 0.52, 0.82], stalls: ['warung', 17], plants: { pandan: 13, kelapa: 42 }, people: 9, walkers: 60, span: [0.45, 1] },
  'Pantai Parangkusumo': { sand: HITAM, umbrellas: [1, CAMPUR, 0.3, 0.6], stalls: ['warung', 24], plants: { pandan: 15, cemara: 12 }, people: 5, walkers: 18 },
  'Pantai Depok': { sand: HITAM, boats: [['jukungBiru', 'jukungPutih', 'jukungHijau'], 0.3, 0.62, 2], stalls: ['warung', 13], plants: { cemara: 11, kelapa: 30 }, people: 6, walkers: 24 },
  'Pantai Baron': { sand: COKLAT, boats: [['jukungBiru', 'jukungPutih', 'jukungBiru'], 0, 1, 3], umbrellas: [1, MERAH, 0.6, 1], stalls: ['warung', 9], plants: { kelapa: 12 }, people: 26, walkers: 24 },
  'Pantai Drini': { sand: KREM, boats: [['jukungBiru', 'jukungBiru', 'jukungPutih'], 0, 0.55, 2], umbrellas: [1, CAMPUR, 0.55, 1], stalls: ['gubuk', 11], plants: { pandan: 14, kelapa: 22 }, people: 16, walkers: 24 },
  'Pantai Indrayanti': { sand: KREM, umbrellas: [2, MERAH, 0, 1], stalls: ['gubuk', 10], plants: { pandan: 16, kelapa: 15 }, people: 20, walkers: 40, sar: 0.3 },
  'Pantai Sepanjang': { sand: KREM, umbrellas: [1, CAMPUR, 0.2, 0.8], stalls: ['gubuk', 12], plants: { pandan: 10, kelapa: 16 }, people: 9, walkers: 24 },
  'Pantai Kukup': { sand: KREM, umbrellas: [1, CAMPUR, 0, 0.6], stalls: ['warung', 11], plants: { kelapa: 14 }, people: 14, walkers: 14 },
  'Pantai Pok Tunggal': { sand: KREM, umbrellas: [1, CAMPUR, 0, 1], stalls: ['gubuk', 12], plants: { pandan: 14, kelapa: 28 }, people: 13, walkers: 18 },
  'Pantai Siung': { sand: KREM, boats: [['jukungBiru', 'jukungHijau'], 0, 0.35, 1], stalls: ['gubuk', 15], plants: { pandan: 12, kelapa: 24 }, people: 9, walkers: 12, rocks: 9 },
  'Pantai Wediombo': { sand: COKLAT, boats: [['jukungPutih', 'jukungBiru'], 0.1, 0.25, 1], umbrellas: [1, CAMPUR, 0.4, 0.7], stalls: ['gubuk', 26], plants: { pandan: 14, kelapa: 26 }, people: 5, walkers: 20, rocks: 14 },
  'Pantai Timang': { sand: KREM, stalls: ['gubuk', 22], plants: { pandan: 10 }, people: 8, walkers: 0, rocks: 9 },
  Ngrenehan: { sand: KREM, boats: [['jukungBiru', 'jukungPutih', 'jukungHijau'], 0, 1, 2], stalls: ['warung', 10], plants: { kelapa: 12 }, people: 12, walkers: 6 },
  Ngobaran: { sand: KREM, stalls: ['gubuk', 26], plants: { pandan: 9 }, people: 6, walkers: 8, rocks: 7 },
  'Pantai Glagah': { sand: HITAM, umbrellas: [1, CAMPUR, 0.4, 0.8], stalls: ['warung', 14], plants: { cemara: 9 }, people: 9, walkers: 24 },
  '': { sand: KREM, stalls: ['gubuk', 34], plants: { pandan: 11 }, people: 4, walkers: 0, rocks: 13 },
};
/** Share of the visitors on a beach through the day. */
const RAMAI = h => (h < 5 || h > 19.5 ? 0.04 : h < 8 ? 0.35 + (h - 5) * 0.15 : h < 11 ? 1 : h < 14.5 ? 0.6 : h < 18 ? 1 : 1 - (h - 18) * 0.6);

/** The south coast maps: sand and dunes, surf, islets, boats, stalls and visitors, then the landmark of each beach. */
export function bangunPesisir(ctx, L, C, key) {
  const { LK } = ctx, { rnd } = L, coast = L.pantai(4), rows = {}, add = (k, r) => (rows[k] ||= []).push(r), pick = a => a[Math.floor(rnd() * a.length)], at = (lon, lat) => mapXZ(key, lon, lat);
  const people = ORANG.map(() => []), stand = (x, z, ry, y = L.y(x, z)) => people[Math.floor(rnd() * ORANG.length)].push([x, y > 0.05 ? y + 0.6 : 0.16, z, ry ?? rnd() * 6.28, 0.93 + rnd() * 0.12, pick([0xffffff, 0xe6e6e6, 0xffe9d6, 0xd9e4f2])]);
  const beaches = {};
  for (const b of ctx.DIY.beach || []) {
    const ring = ctx.pts2(b.r), dune = /^w(1275504019|919623745)$/.test(b.id), g = GAYA[b.n] || GAYA[''];
    if (dune) { // Gumuk Pasir: crescent dunes with a gentle windward and a steep lee side
      const main = b.id === 'w1275504019', H = main ? 13 : 7;
      const tall = (x, z, e) => { const u = (x * 0.55 + z * 0.84 + 26 * L.noise(x / 90, z / 90)) / 58, f = u - Math.floor(u), r = f < 0.76 ? f / 0.76 : (1 - f) / 0.24; return H * Math.pow(r, 1.5) * Math.max(0.1, 0.5 + 0.8 * L.noise(x / 130 + 5, z / 130)) * Math.min(1, e / 40); };
      L.pasir(ring, (d, n) => (n > 0.2 ? 0xa39c91 : n > -0.4 ? 0x968f84 : 0x8a8478), tall);
      const X = ring.map(q => q[0]), Z = ring.map(q => q[1]), n = main ? 140 : 900;
      for (let i = 0; i < n; i++) { const x = Math.min(...X) + rnd() * (Math.max(...X) - Math.min(...X)), z = Math.min(...Z) + rnd() * (Math.max(...Z) - Math.min(...Z)); if (!ctx.inRing(x, z, ring) || ctx.inBld?.(x, z)) continue; const k = rnd(); add(k < 0.5 ? 'rumput' : k < (main ? 0.9 : 0.75) ? 'semak' : 'cemara', [x, 0.15, z, rnd() * 6, 0.7 + rnd() * 0.7]); }
      if (main) for (let i = 0; i < 26; i++) { const x = 5757 + (rnd() - 0.5) * 260, z = -60 + (rnd() - 0.5) * 160; if (ctx.inRing(x, z, ring)) stand(x, z, null, tall(x, z, 60) - 0.35); }
      continue;
    }
    L.pasir(ring, g.sand);
    const S = coast.filter(([x, z, nx, nz]) => ctx.inRing(x - nx * 7, z - nz * 7, ring)).map(([x, z, nx, nz]) => { let d = 7; while (d < 110 && ctx.inRing(x - nx * (d + 3), z - nz * (d + 3), ring)) d += 3; return { x, z, nx, nz, d, in: k => [x - nx * k, z - nz * k], ry: Math.atan2(-nz, nx) }; });
    if (S.length < 4) continue;
    beaches[b.n || b.id] = S; const N = S.length, len = N * 4, [s0, s1] = g.span || [0, 1], each = (m, f, a = s0, z = s1) => { for (let u = a * len + m / 2; u < z * len; u += m) f(S[Math.min(N - 1, Math.floor(u / 4))], u); };
    if (g.boats) { const [kinds, a, z, n] = g.boats; for (let r = 0; r < n; r++) each(7.2, s => { const d = Math.min(13, Math.max(6, s.d - 6)) + r * 11; if (d > s.d - 3 && r) return; if (rnd() < 0.16) return; const [x, q] = s.in(d); add(pick(kinds), [x, 0.35, q, s.ry + (rnd() - 0.5) * 0.35, 0.92 + rnd() * 0.16]); }, a, z); }
    if (g.umbrellas) { const [n, colours, a, z] = g.umbrellas; for (let r = 0; r < n; r++) each(4.6, s => { const d = 14 + r * 6; if (d > s.d - 2 || rnd() < 0.18) return; const [x, q] = s.in(d); add('payung', [x, 0.1, q, rnd() * 6, 1, pick(colours)]); add('tikar', [x, 0, q, s.ry, 1, pick(CAMPUR)]); if (rnd() < 0.5) stand(...s.in(d - 2.2), s.ry + (rnd() - 0.5)); }, a, z); }
    each(g.stalls[1], s => { const [x, q] = s.in(Math.min(s.d - 1, 60) + (g.stalls[0] === 'warung' ? 1 : -2)); if ([0, 5, -5].some(k => ctx.inBld?.(x + s.nx * k, q + s.nz * k) || ctx.inBld?.(x - s.nz * k, q + s.nx * k)) || ctx.roadNear?.(x, q, 3) || rnd() < 0.2) return; add(g.stalls[0], [x, L.y(x, q) > 0.05 ? L.y(x, q) + 0.4 : 0.05, q, s.ry - Math.PI / 2, 0.95 + rnd() * 0.15, g.stalls[0] === 'warung' ? pick(TERPAL) : 0xffffff]); if (rnd() < 0.7) stand(...s.in(Math.min(s.d - 1, 60) - 4), rnd() * 6); });
    for (const [k, m] of Object.entries(g.plants)) each(m, s => { const [x, q] = s.in(Math.min(s.d, 70) + 2 + rnd() * 16); if (!ctx.inBld?.(x, q) && !ctx.roadNear?.(x, q, 2)) add(k, [x, L.y(x, q), q, rnd() * 6, 0.8 + rnd() * 0.5]); }, 0, 1);
    if (g.rocks) each(g.rocks, s => { const [x, q] = s.in(-3 - rnd() * 22); add('batu', [x, -0.3, q, rnd() * 6, 0.7 + rnd() * 1.6, pick([0xffffff, 0xd8d0c4])]); }, 0, 1);
    for (let i = 0, n = Math.round(g.people * len * (s1 - s0) / 100); i < n; i++) { const s = S[Math.floor((s0 + rnd() * (s1 - s0)) * (N - 1))]; stand(...s.in(1 + Math.pow(rnd(), 1.6) * Math.min(34, s.d - 3))); }
    if (g.sar) { const s = S[Math.floor(g.sar * N)], [x, q] = s.in(Math.min(s.d - 5, 30)); add('menaraSAR', [x, 0.1, q, s.ry + Math.PI / 2, 1]); }
    if (g.walkers) { // from the stalls to the water, a while there, and back
      const n = g.walkers, R = new Float32Array(n * 6);
      for (let i = 0; i < n; i++) { const s = S[Math.floor((s0 + rnd() * (s1 - s0)) * (N - 1))], e = S[Math.min(N - 1, Math.max(0, S.indexOf(s) + Math.floor((rnd() - 0.5) * 30)))]; R.set([...s.in(Math.min(s.d - 3, 40)), ...e.in(1.5), rnd() * 400, 25 + rnd() * 50], i * 6); }
      const mid = S[Math.floor(N * (s0 + s1) / 2)], V = Math.min(6, n);
      for (let k = 0; k < V; k++) L.gerak(`pengunjung${k}`, ORANG[k], Math.ceil((n - k) / V), (i, t, o) => {
        const j = (i * V + k) * 6, dx = R[j + 2] - R[j], dz = R[j + 3] - R[j + 1], walk = Math.hypot(dx, dz) / 1.15, T = 2 * (walk + R[j + 5]), u = (t + R[j + 4]) % T, f = u < walk ? u / walk : u < walk + R[j + 5] ? 1 : u < 2 * walk + R[j + 5] ? 1 - (u - walk - R[j + 5]) / walk : 0, go = f > 0 && f < 1, back = u > walk + R[j + 5];
        o.x = R[j] + dx * f; o.z = R[j + 1] + dz * f; o.y = 0.14 + (go ? Math.abs(Math.sin(t * 5.5 + i)) * 0.05 : 0); o.ry = Math.atan2(back ? dz : -dz, back ? -dx : dx);
      }, { at: [mid.x, mid.z], radius: len * (s1 - s0) * 0.6 + 80, share: RAMAI });
    }
  }

  // Fishing boats at work outside the surf
  const sea = coast.filter((q, i) => i % 170 === 85).map(([x, z, nx, nz]) => [x + nx * (210 + rnd() * 160), z + nz * (210 + rnd() * 160), rnd() * 6.28]).filter(q => q[1] < ctx.SZ1 - 30 && q[0] > ctx.SX0 + 20 && q[0] < ctx.SX1 - 20);
  L.gerak('jukungLaut', BENDA.jukungPutih, sea.length, (i, t, o) => { const q = sea[i]; o.x = q[0] + Math.sin(t * 0.05 + i) * 9; o.z = q[1] + Math.cos(t * 0.04 + i * 2) * 9; o.y = 0.2 + Math.sin(t * 0.9 + i * 1.7) * 0.25; o.ry = q[2] + Math.sin(t * 0.03 + i) * 0.4; }, { at: [5450, 700], radius: 5000 });

  TENGARA[key]?.({ ctx, L, C, LK, add, stand, beaches, at, rnd, pick });

  L.relief((h, s, n) => (s > 0.62 ? (n > 0.1 ? 0xcdbf9f : 0xa8997c) : h < 4 && n > 0.2 ? 0xa59b72 : n > 0.25 ? 0x6b8a42 : n > -0.3 ? 0x567a38 : 0x486a32));
  L.permukiman(C);
  L.hutan((h, s, r) => (s > 1 ? (r < 0.35 ? 'semak' : null) : r < 0.55 ? 'pohon' : r < 0.86 ? 'semak' : 'kelapa'), key === 'parangtritis' ? 9000 : 12000);
  L.ombak(key === 'parangtritis' || key === 'glagah' ? 190 : 110);
  for (const [k, r] of Object.entries(rows)) if (BENDA[k]) L.sebar(k, BENDA[k], r); else L.tanam(k, r);
  people.forEach((r, i) => L.sebar(`orang${i}`, ORANG[i], r, { cell: 500 }));
}

const PUTIH = 0xefede6, BETON = 0xb9b5ab, KAYU = 0x8a6a47;
/** The landmark of each coast. Positions are the mapped ones; sizes not in the map data are read from photographs. */
const TENGARA = {
  parangtritis({ ctx, L, C, LK, add, stand, beaches, rnd, pick }) {
    const S = beaches['Pantai Parangtritis'], N = S.length, part = S.slice(Math.floor(N * 0.45), Math.floor(N * 0.97)), run = (a, b, s = part) => L.jalur([...s.filter((q, i) => i % 6 === 0).map(q => q.in(a)), ...s.filter((q, i) => i % 6 === 0).reverse().map(q => q.in(b))]);
    // Horse carts and hired jeeps carry visitors up and down the hard sand
    const cart = run(7, 17), jeep = run(24, 31), mid = part[part.length >> 1], o = { at: [mid.x, mid.z], radius: 900, share: RAMAI };
    L.gerak('bendi', BENDA.bendi, 9, (i, t, q) => { cart.at(t * 2.6 + i * cart.len / 9, q); q.y = 0.16 + Math.abs(Math.sin(t * 7 + i)) * 0.04; }, o);
    L.gerak('jip', BENDA.jip, 5, (i, t, q) => { jeep.at(t * 5.5 + i * jeep.len / 5, q); q.y = 0.16; }, { ...o, colour: i => [0xf0c22e, 0x2f7ac0, 0xc23a2e, 0x3f8a54, 0xeeeae0][i] });
    part.filter((q, i) => i % 26 === 9).forEach((q, i) => { const [x, z] = q.in(26 + (i % 3) * 3); add('bendi', [x, 0.14, z, q.ry + 1.57, 1]); });
    for (const [x, z] of [[6140, -300], [6156, -286], [5700, 20]]) add('jip', [x, 0.2, z, rnd() * 6, 1, pick([0xf0c22e, 0x2f7ac0, 0xc23a2e])]);
    // Paragliders from Watugupit hill
    const [px, pz] = [8860, 1090]; L.gerak('parasut', BENDA.parasut, 5, (i, t, q) => { const a = t * (0.05 + i * 0.006) + i * 1.3, r = 70 + i * 26; q.x = px + Math.cos(a) * r * 1.5; q.z = pz + 40 + Math.sin(a) * r; q.y = 118 + i * 11 + Math.sin(t * 0.12 + i) * 12; q.ry = Math.atan2(-Math.cos(a) * r, -Math.sin(a) * r * 1.5); }, { at: [px, pz], radius: 420, share: h => (h > 8 && h < 17.8 ? 1 : 0.01) });
    for (let i = 0; i < 14; i++) stand(8935 + (rnd() - 0.5) * 30, 1030 + (rnd() - 0.5) * 20);
    // Cepuri Parangkusumo: the walled court around the two stones
    const B = C.batch(ctx.addFeat('b', { id: 'w721050335', n: 'Cepuri Parangkusumo', t: 'attraction', h: 3, hs: 1, r: [] }, [6597, 405], 12)), f = LK.frame(6607, 392, 0.25);
    for (const s of [-1, 1]) { B.box(0xd9cfb8, f, 0, s * 9, -0.15, 22, 1.75, 0.5); B.box(0xd9cfb8, f, s * 11, s > 0 ? 0 : 5.5, -0.15, 0.5, 1.75, s > 0 ? 18 : 7); if (s < 0) B.box(0xd9cfb8, f, -11, -5.5, -0.15, 0.5, 1.75, 7); B.box(0x9c4a33, f, -11, s * 2.4, -0.15, 1.1, 3.3, 1.1); }
    B.box(0xc6bda6, f, 0, 0, -0.15, 21, 0.27, 17.4); B.drum(0x5a5650, ...f.P(-1.5, 1), 0.1, 0.9, 1.5, 0.7, 9); B.drum(0x5a5650, ...f.P(4, -2), 0.1, 0.6, 0.9, 0.5, 8); B.done();
    for (const [u, v] of [[-7, 6], [7, 6.5], [8, -6]]) { const [x, z] = f.P(u, v); add('kamboja', [x, 0.1, z, u, 1]); }
  },
  baron({ ctx, L, C, LK, add, stand, beaches, rnd }) {
    // Baron lighthouse on the eastern headland
    const [x, z] = [1531, -775], y = L.y(x, z), B = C.batch(ctx.addFeat('b', { id: 'w581016429', n: 'Mercusuar Baron', t: 'lighthouse', h: 40, hs: 1, r: [] }, [x, z], 9)), f = LK.frame(x, z, 0.4);
    B.box(BETON, f, 0, 0, y - 2, 13, 2.6, 13); B.box(PUTIH, f, 0, 0, y + 0.6, 9.5, 5, 9.5); B.box(BETON, f, 0, 0, y + 5.6, 10.3, 0.4, 10.3); B.drum(PUTIH, x, z, y + 6, 27, 3.1, 2.3, 8); B.drum(0xb52c28, x, z, y + 24, 3, 2.62, 2.5, 8, false);
    B.drum(PUTIH, x, z, y + 33, 0.5, 3.9, 3.9, 16); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; B.drum(0xb52c28, x + Math.cos(a) * 3.7, z + Math.sin(a) * 3.7, y + 33.5, 1.1, 0.05, 0.05, 4); } B.drum('warm', x, z, y + 33.5, 2.6, 1.5, 1.5, 10, false); B.lathe(0xb52c28, x, z, y + 36.1, [[0, 1.9], [0.8, 1.4], [1.5, 0.3], [2.6, 0.06]], 10);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const a = (i + 0.5) * Math.PI / 4 * 2 + 0.39; B.box(0x3c4247, LK.frame(x + Math.cos(a) * 2.75, z + Math.sin(a) * 2.75, a), 0, 0, y + 9 + k * 5.4, 0.3, 1.3, 0.7); }
    B.done(); L.pulau(C, (s, cx) => (Math.abs(cx - 4734) < 60 ? 15 : Math.abs(cx - 2231) < 40 ? 19 : 13));
    const bridge = (a, b, ya, yb, rail) => { const G = C.batch(-1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), fr = LK.frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])), n = Math.ceil(l / 3); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, yy = ya + (yb - ya) * u; G.box(BETON, fr, (u - 0.5) * l, 0, yy - 0.3, l / n + 0.1, 0.3, 1.9); for (const s of [-1, 1]) { G.box(rail, fr, (u - 0.5) * l, s * 0.9, yy, 0.09, 1, 0.09); G.box(rail, fr, (u - 0.5) * l, s * 0.9, yy + 0.95, l / n + 0.1, 0.08, 0.08); } if (i % 3 === 1) G.box(BETON, fr, (u - 0.5) * l, 0, -0.6, 0.7, yy + 0.3, 0.9); } G.done(); };
    const hut = (px, pz, py, roof) => { const G = C.batch(-1), fr = LK.frame(px, pz, 0.5); G.box(BETON, fr, 0, 0, py - 1.2, 5.4, 1.5, 5.4); for (const u of [-2, 2]) for (const v of [-2, 2]) G.box(PUTIH, fr, u, v, py + 0.3, 0.25, 2.6, 0.25); G.hip(roof, fr, -3.2, 3.2, -3.2, 3.2, py + 2.9, py + 5); G.done(); };
    // Kukup: footbridge from the headland to Pulau Jumino and its lookout. Drini: steps up the green islet.
    bridge([2205, -486], [2226, -456], 9, 18, 0x4c8f63); hut(2231, -443, 18.6, 0xa4472f); for (let i = 0; i < 6; i++) stand(2231 + (rnd() - 0.5) * 9, -443 + (rnd() - 0.5) * 9, null, 18.4);
    bridge([4722, 34], [4728, 60], 1, 12.5, 0x7a6a52); hut(4736, 86, 15, 0x7c5a3a);
    // Pok Tunggal keeps its lone tree on the sand
    const S = beaches['Pantai Pok Tunggal']; if (S) { const q = S[S.length >> 1].in(17); add('pohon', [q[0], 0, q[1], 1, 1.25]); }
  },
  wediombo({ ctx, L, C, LK, stand, rnd }) {
    L.pulau(C, (s, x) => (x < 3000 ? 12 : 17));
    // Timang: hand-pulled wooden cable car and rope bridge to the lobster rock
    const b = [2694, -300], shore = L.pantai(4).reduce((m, p) => (Math.hypot(p[0] - b[0], p[1] - b[1]) < Math.hypot(m[0] - b[0], m[1] - b[1]) ? p : m)), a = [shore[0] - shore[2] * 4, shore[1] - shore[3] * 4], ya = 13;
    const head = LK.frame(a[0] - shore[2] * 16, a[1] - shore[3] * 16, Math.atan2(shore[3], shore[2])); L.karang(C, Array.from({ length: 10 }, (_, i) => head.P(Math.cos(i * 0.628) * 21, Math.sin(i * 0.628) * 40)), 13, 0.35);
    const B = C.batch(ctx.addFeat('b', { id: 'n14483158603', n: 'Gondola Pantai Timang', t: 'attraction', h: 8, hs: 1, r: [] }, a, 8)), yb = 12.6, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(b[1] - a[1], b[0] - a[0]), f = LK.frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, t), Y = (u, sag) => ya + (yb - ya) * u - sag * 4 * u * (1 - u);
    for (const [u, y0] of [[0, ya], [1, yb]]) for (const v of [-6, -4, 1, 3]) { B.box(KAYU, f, (u - 0.5) * l, v, y0 - 3, 0.35, 7.2, 0.35); if (v < 0) B.box(KAYU, f, (u - 0.5) * l, v, y0 + 3.6, 1.6, 0.3, 0.3); }
    for (const u of [0, 1]) { B.box(KAYU, f, (u - 0.5) * l, -5, (u ? yb : ya) + 3.9, 0.3, 0.3, 2.6); B.box(0xa98d5d, f, (u - 0.5) * l + (u ? 3 : -3), -1.5, (u ? yb : ya) - 0.5, 6, 0.4, 11); }
    for (let i = 0; i < 24; i++) { const u = (i + 0.5) / 24; for (const [v, sag, h] of [[-5.6, 1.6, 3.7], [-4.4, 1.6, 3.7], [1.1, 5, 1.1], [2.9, 5, 1.1]]) B.box(0xcfc7a8, f, (u - 0.5) * l, v, Y(u, sag) + h, l / 24 + 0.1, 0.1, 0.1); B.box(i % 2 ? KAYU : 0x9d7c54, f, (u - 0.5) * l, 2, Y(u, 5), l / 24 - 0.4, 0.12, 1.6); }
    B.done(); for (let i = 0; i < 12; i++) stand(...f.P(-l / 2 - 4 - rnd() * 8, (rnd() - 0.5) * 14), null, ya - 0.1); const Q = f.P(0, 0);
    L.gerak('gondola', () => new Bentuk().box(KAYU, 0, -1.9, 0, 1.5, 0.15, 1.2).box(KAYU, 0, -1.4, 0.6, 1.5, 0.12, 0.06).box(KAYU, 0, -1.4, -0.6, 1.5, 0.12, 0.06).rod(0xcfc7a8, [-0.7, -1.9, 0.6], [0, 0.3, 0.6], 0.04).rod(0xcfc7a8, [0.7, -1.9, 0.6], [0, 0.3, 0.6], 0.04).rod(0xcfc7a8, [-0.7, -1.9, -0.6], [0, 0.3, -0.6], 0.04).rod(0xcfc7a8, [0.7, -1.9, -0.6], [0, 0.3, -0.6], 0.04).box(0xd8452f, 0, -1.8, 0, 0.45, 0.85, 0.5).ball(0x2a211c, 0, -0.8, 0, 0.14).build(), 1, (i, T, o) => { const c = T % 70, u = c < 30 ? c / 30 : c < 35 ? 1 : c < 65 ? 1 - (c - 35) / 30 : 0, p = f.P((u - 0.5) * l, -5); o.x = p[0]; o.z = p[1]; o.y = Y(u, 1.6) + 1.6; o.ry = -t; }, { at: Q, radius: 80 });
    // Siung: the rock pillar Watu Togog in the surf
    const G = C.batch(-1); G.lathe(0x6b6255, 5052, 338, -0.6, [[0, 5.5], [3, 4], [6, 3.4], [9, 3.9], [13, 3.5], [16, 2.7], [18, 1.2]], 9); G.drum(0x7d7262, 5058, 334, -0.6, 4, 4.5, 2.5, 8); G.drum(0x5d5548, 5044, 343, -0.6, 3, 4, 2, 8);
    // Jogan: the stream that falls over the cliff into the sea
    const [jx, jz] = mapXZ('wediombo', 110.67649, -8.18023), q = L.pantai(4).reduce((m, p) => (Math.hypot(p[0] - jx, p[1] - jz) < Math.hypot(m[0] - jx, m[1] - jz) ? p : m)), F = LK.frame(q[0], q[1], Math.atan2(-q[2], q[3])), YL = v => { const [a, b] = F.P(0, v); return Math.max(L.y(a, b), L.y(a - 2, b), L.y(a + 2, b)); };
    let v = 9, low = 0; for (; v > -40; v -= 2) { // narrow white water that follows the slope, broken into steps, between dark boulders
      const y0 = low, y1 = Math.max(low, YL(v - 2) + 1.1), P = (i, w, h) => { const [a, b] = F.P(i + L.noise(w * 0.3, 5) * 1.6, w); return [a, h, b]; }; low = y1;
      for (let i = 0; i < 4; i++) { const u = (i - 2) * 1.05, c = [0xf4f9f9, 0xdbe8ea, 0xe9f2f3][(i + v + 60) % 3]; G.quad(c, P(u, v, y0), P(u + 1.05, v, y0), P(u + 1.05, v - 0.7, y1), P(u, v - 0.7, y1), [F.v[0], 0.4, F.v[1]]); G.quad(c, P(u, v - 0.7, y1), P(u + 1.05, v - 0.7, y1), P(u + 1.05, v - 2, y1), P(u, v - 2, y1), [0, 1, 0]); }
      for (const e of [-1, 1]) if (rnd() < 0.62) { const [a, b] = F.P(e * (2.8 + rnd() * 3.2), v + rnd()); G.drum([0x57503f, 0x6a5f50, 0x4c463a][(v + 60) % 3], a, b, YL(v) - 1.6, 2.6 + rnd() * 1.6, 1.7 + rnd(), 1, 6); }
    }
    for (let i = 0; i < 9; i++) { const [a, b] = F.P((i - 4) * 1.4, 4 + (i % 3)); G.drum(0xf2f7f7, a, b, -0.3, 0.7, 1.4, 0.9, 7); } G.done();
  },
  ngobaran({ ctx, L, C }) { ngobaranPura(ctx, L, C); L.pulau(C, () => 11); },
  glagah({ ctx, L, C, LK, add, stand, rnd, pick }) {
    const S = -442; // metres from the survey these outlines were read in to this map
    // Tetrapods along the harbour moles
    for (const ring of [[[2030, -163], [2055, -178], [1932, 118], [1898, 98]], [[2146, -67], [2158, -68], [2140, 20], [2050, 172], [2034, 164]], [[7204, 1870], [7226, 1870], [7216, 1945], [7236, 2030], [7216, 2080], [7203, 2065], [7212, 2005]]]) for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let u = 0; u < l; u += 1.9) for (const w of [0, 2.6]) { const t = u / l; add('tetrapod', [a[0] + (b[0] - a[0]) * t + (rnd() - 0.5) * 2 + w, 0.1 + rnd() * 1.3, S + a[1] + (b[1] - a[1]) * t + (rnd() - 0.5) * 2 + w, rnd() * 6, 0.8 + rnd() * 0.35, pick([0xffffff, 0xd9d6ce, 0xc9c4b8])]); } }
    for (let i = 0; i < 8; i++) stand(7212 + (rnd() - 0.5) * 8, S + 1900 + rnd() * 90, null, 2.1);
    bandara(ctx, L, C, LK);
  },
};

/** Pura on the cliff at Ngobaran: two crowned nagas, a stair, the split gate and white figures facing the sea. */
function ngobaranPura(ctx, L, C) {
  const x = 4985, z = -58, y = L.y(x, z) + 0.3, f = ctx.LK.frame(x, z, Math.PI / 2), B = C.batch(ctx.addFeat('b', { id: 'w579982638', n: 'Pura Segara Wukir, Ngobaran', t: 'temple', h: 7, hs: 1, r: [] }, [x, z], 9)), G = [0x4a4b4a, 0x3d3f3f, 0x575856];
  B.box(0x9a8a78, f, 0, 0, y - 3, 22, 3.2, 15); for (let i = 0; i < 3; i++) B.box(0xa9b0ab, f, -11 - 0.5 * (3 - i) / 2, 0, y - 1, 0.5 * (3 - i), 1.05 + i * 0.28, 5);
  for (const s of [-1, 1]) {
    B.box(0xd9d6cc, f, -9, s * 3, y, 2.4, 0.9, 1.9); const N = 7; let p = [-9.6, 0.9]; // naga: white-gold belly, green back, red crowned head
    for (let i = 1; i <= N; i++) { const t = i / N, q = [-9.6 + Math.sin(t * 3) * 0.9, 0.9 + t * 3.3]; B.box(0x2f8d7a, f, q[0] + 0.25, s * 3, y + p[1], 0.75 - t * 0.2, 0.52, 0.85 - t * 0.2); B.box(i % 2 ? 0xefe9d8 : 0xe0c66a, f, q[0] - 0.2, s * 3, y + p[1], 0.35, 0.5, 0.7 - t * 0.15); p = q; }
    B.box(0xc22f2c, f, -9.7, s * 3, y + 4.2, 1.15, 0.85, 0.85); B.box(0xf5f1e6, f, -10.3, s * 3, y + 4.25, 0.1, 0.22, 0.6); B.box(0xd9ab3a, f, -9.5, s * 3, y + 5.05, 0.8, 0.35, 0.9); B.lathe(0xd9ab3a, ...f.P(-9.4, s * 3), y + 5.4, [[0, 0.4], [0.3, 0.25], [0.8, 0.05]], 6);
    for (let i = 0; i < 6; i++) { const a = 0.25 + i * 0.42; B.box(i % 2 ? 0xb8642f : 0x7e4a2a, f, -8.6, s * (3 + Math.cos(a) * 1.35), y + 1.1 + Math.sin(a) * 1.5, 0.12, 0.95, 0.42); }
    [[2.6, 1.7], [2.1, 1.5], [1.6, 1.5], [1.15, 1.3], [0.7, 1]].reduce((yy, [w, h], i) => { B.box(G[i % 3], f, 3, s * (1.15 + w / 2), y + yy, 1.9 - i * 0.22, h, w); B.box(G[2], f, 3, s * (1.15 + w / 2 + 0.1), y + yy + h - 0.2, 2.2 - i * 0.22, 0.24, w + 0.25); return yy + h; }, 0);
    B.box(G[0], f, 3, s * 6, y, 0.6, 1.9, 4.6); B.box(G[1], f, 6.5, s * 7.2, y, 7.4, 1.5, 0.5);
    for (const u of [5.5, 8]) { B.box(0x8a857a, f, u, s * 4.6, y, 1, 0.9, 1); B.box(0xf2f0ea, f, u, s * 4.6, y + 0.9, 0.5, 1.5, 0.6); B.drum(0xf2f0ea, ...f.P(u, s * 4.6), y + 2.4, 0.4, 0.22, 0.14, 7); }
  }
  B.box(G[0], f, 9, 0, y, 2.2, 0.8, 2.2); B.box(G[1], f, 9, 0, y + 0.8, 1.5, 2, 1.5); B.box(G[2], f, 9, 0, y + 2.8, 1.9, 0.3, 1.9); B.box(0xd9ab3a, f, 9, 0, y + 3.1, 1, 1.2, 0.3); B.done();
  L.tanam('pandan', [[4972, y - 0.5, -50, 1, 1.2], [4999, y - 0.5, -44, 2, 1.1], [4970, y - 0.5, -68, 3, 1]]);
}

/** Yogyakarta International Airport: white rolling roof with eye-shaped skylights over a glazed hall, and the tower. */
function bandara(ctx, L, C, LK) {
  const q = (ctx.DIY.situs || []).find(s => s.id === 'w697022412'); if (!q) return;
  const ring = ctx.pts2(q.r), f = LK.frame(5143, -522, 0.353), B = C.batch(ctx.addFeat('b', { id: q.id, n: 'Yogyakarta International Airport', t: 'terminal', h: 24, hs: 3, r: [] }, [5143, -522], 26));
  B.prism(0xd9d8d2, [ring], -0.15, 1); B.prism('grey', [ring], 1, 14.5, { cap: false }); for (const e of ctx.edges(ring, 6)) for (let u = 0; u <= e.l; u += 9) { const [x, z] = e.fr.P(u, -0.3); B.drum(0xf1f0ea, x, z, 0, 15, 0.45, 0.45, 6, false); }
  const st = 5, H = (u, v) => 17.5 + 3.4 * Math.sin(u / 23) + 2.4 * Math.sin(v / 17 + 1), eye = (u, v) => { const a = ((u / 34) % 1 + 1) % 1 - 0.5, b = ((v / 26 + (Math.floor(u / 34) % 2) * 0.5) % 1 + 1) % 1 - 0.5; return (a / 0.34) ** 2 + (b / 0.2) ** 2 < 1; };
  for (let u = -270; u < 270; u += st) for (let v = -150; v < 150; v += st) { const [x, z] = f.P(u + st / 2, v + st / 2); if (!ctx.inRing(x, z, ring)) continue; const P = (a, b) => f.P3(a, b, H(a, b)), k = [P(u, v), P(u + st, v), P(u + st, v + st), P(u, v + st)]; B.quad(eye(u + st / 2, v + st / 2) ? 0x53656f : 0xf4f4ef, ...k, [0, 1, 0]); B.quad(0xdedcd4, ...k.map(t => [t[0], t[1] - 0.8, t[2]]), [0, -1, 0]); }
  B.done(); const [x, z] = [5918, -186], T = C.batch(ctx.addFeat('b', { id: 'w697022374', n: 'Menara ATC YIA', t: 'tower', h: 50, hs: 1, r: [] }, [x, z], 8));
  T.drum(0xe9e8e2, x, z, -0.15, 38, 3.4, 2.9, 12); T.drum(0xf4f4ef, x, z, 37.8, 3, 3.2, 6, 14); T.drum('blue', x, z, 40.8, 4, 5.6, 6.3, 14, false); T.drum(0xf4f4ef, x, z, 44.8, 1, 6.7, 6.4, 14); T.drum(0xc23a2e, x, z, 45.8, 4.2, 0.3, 0.1, 6); T.done();
}
