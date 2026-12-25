/**
 * Campus, hotel and church rows. `YOGYA_KAMPUS` holds buildings read from photographs; every other campus building
 * of 200 m² or more gets the style of its campus (kampus-data.js). Evidence: docs/research/yogya-landmarks.md
 */
import { KAMPUS_DATA } from './kampus-data.js';

const UGM_WALL = 0xebe6da, UGM_ROOF = 0x6b3626;
const S = [-0.28, 0.96], W = [-1, 0], N = [0, -1];
/** Options shared by the buildings of one campus. Lists are varied per building. */
const STYLE = {
  UGM: { walls: [0xebe6da, 0xf0ede4, 0xe6dfc9], roofs: [0x6b3626, 0x603022, 0x78402b], facades: ['punched', 'gallery', 'ribbon', 'gallery', 'louver', 'punched'], trim: 0xf6f3ea, stone: 0x5d6062, shade: true, flatFrom: 6 },
  UNY: { walls: [0xefe5c4, 0xece0bc, 0xf2ecd6], roofs: [0xa34c2e, 0x96452c, 0xab5533], facades: ['gallery', 'punched', 'gallery', 'ribbon'], trim: 0xf7f0da, stone: 0x7a5a48, shade: true, flatFrom: 6 },
  UIN: { walls: [0xe6e8e4, 0xdfe3e0, 0xeceee8], roofs: [0x59635f, 0x4f5c5a, 0x6b4a40], facades: ['ribbon', 'louver', 'punched', 'curtain'], trim: 0xf5f6f3, stone: 0x59615f, glass: 'blue', flatFrom: 5 },
  USD: { walls: [0xeee2bf, 0xf0e8cf], roofs: [0x8a5a46, 0x7d5040], facades: ['punched', 'gallery'], trim: 0xf6efd8, stone: 0x3c4446, flatFrom: 7 },
  UAD: { walls: [0xf1f1ee, 0xe9ebea], roofs: [0x4b4f53], facades: ['ribbon', 'curtain', 'punched'], trim: 0xfafaf8, stone: 0x25282b, glass: 'blue', flatFrom: 2 },
  UAJY: { walls: [0xefeeea], roofs: [0x3d4043], facades: ['punched'], trim: 0xffffff, stone: 0x55585a, accent: 0xb8623e, shade: true, flatFrom: 9 },
  UKDW: { walls: [0xe9dfcb, 0xe4d6bd], roofs: [0x8b4d3b], facades: ['punched', 'ribbon'], trim: 0xf6efe0, stone: 0x6a5a4e, flatFrom: 5 },
  RS: { walls: [0xeef0ec, 0xe4ebe4], roofs: [0x6b3626], facades: ['ribbon', 'punched'], trim: 0x7fa58e, stone: 0x6b7270, flatFrom: 4 },
  ETC: { walls: [0xe9e6dc, 0xe2dccb, 0xdfe3e2], roofs: [0x783f2b, 0x6b4a40], facades: ['punched', 'gallery', 'ribbon'], trim: 0xf4f1e8, stone: 0x66696a, shade: true, flatFrom: 5 },
};
export const CAMPUS_NAME = { UGM: 'UGM', UNY: 'UNY', UIN: 'UIN Sunan Kalijaga', UAD: 'UAD', UKDW: 'UKDW', USD: 'Universitas Sanata Dharma', UII: 'UII', UJB: 'Universitas Janabadra', UWM: 'Universitas Widya Mataram', UTY: 'UTY', UST: 'UST', UCY: 'Universitas Cokroaminoto', INSTIPER: 'INSTIPER' };
const hash = id => { let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const styled = (id, campus, floors, extra = {}) => {
  const s = STYLE[campus] || STYLE.ETC, h = hash(id), at = (l, k) => l[(h >>> k) % l.length];
  return { build: 'modern', floors, fh: 3.6, wall: at(s.walls, 3), trim: s.trim, stone: s.stone, accent: s.accent, roofTone: at(s.roofs, 7), facade: at(s.facades, 11), glass: s.glass, shade: s.shade, ends: floors > 1 && (h >>> 17) % 3 > 0, base: floors > 2 && (h >>> 20) % 2 ? 1 : 0, roof: floors >= s.flatFrom ? 'flat' : 'hip', style: true, ...extra };
};

export const YOGYA_KAMPUS = {
  // Universitas Gadjah Mada
  w119054315: { n: 'Grha Sabha Pramana UGM', t: 'university', build: 'grha', h: 31 },
  w265567214: { n: 'Masjid Kampus UGM', t: 'place_of_worship', build: 'masjidKampus', h: 34 },
  w571860581: { n: 'Menara Masjid Kampus UGM', t: 'place_of_worship', build: 'minaret', h: 60 },
  w1084197567: { n: 'Masjid Kampus UGM · atap lentera', t: 'roof', build: 'none', h: 21 },
  ...Object.fromEntries(['w265567215', 'w265567216', 'w265567217', 'w265567218', 'w265567220'].map(id => [id, { n: 'Kompleks Masjid Kampus UGM', build: 'modern', floors: 1, fh: 4.4, wall: 0xefeade, trim: 0xf7f4ea, roofTone: 0x96452c, facade: 'arches', bay: 3.4, fill: 0x4a4038, rise: 3.6, over: 1.4 }])),
  w258251880: { n: 'Pertamina Tower · FEB UGM', t: 'university', build: 'pertamina', h: 36 },
  w120393430: { n: 'Fakultas Ilmu Budaya UGM', t: 'university', build: 'fib', h: 27 },
  w263939027: styled('w263939027', 'UGM', 4, { n: 'Fakultas Ilmu Budaya UGM', facade: 'ribbon' }),
  w120381924: { n: 'Sekolah Pascasarjana UGM', t: 'university', build: 'modern', floors: 6, fh: 3.7, base: 1, wall: 0xf1f0ec, trim: 0xf8f7f3, roofTone: 0x4b3a35, facade: 'punched', look: [0, 1], frontKind: 'columns', bay: 4.6, poly: true, rise: 4.5, over: 2, glass: 'grey' },
  w120383036: { n: 'Perpustakaan Universitas Gadjah Mada', t: 'library', build: 'modern', floors: 5, fh: 3.8, wall: 0xf0eee8, trim: 0xf7f5ef, roofTone: UGM_ROOF, facade: 'gallery', accent: 0xa55a42, bay: 5, face: S },
  w1423902581: { n: 'Perpustakaan Universitas Gadjah Mada', t: 'library', build: 'modern', floors: 5, fh: 3.8, wall: 0xf0eee8, trim: 0xa55a42, roofTone: UGM_ROOF, facade: 'fins', roof: 'flat' },
  // The other three blocks of the library, mapped as building parts
  ...Object.fromEntries([['w1353420651', 'gallery'], ['w1423902579', 'fins'], ['w1423902580', 'punched']].map(([id, facade]) => [id, { n: 'Perpustakaan Pusat Universitas Gadjah Mada', t: 'library', build: 'modern', floors: 5, fh: 3.8, wall: 0xf0eee8, trim: 0xf7f5ef, accent: 0xa55a42, roofTone: UGM_ROOF, facade, shade: true, ends: true, roof: 'hip' }])),
  w120393620: { n: 'Fakultas Filsafat UGM', t: 'university', build: 'modern', floors: 5, fh: 3.7, base: 1, wall: 0xf4f4f1, trim: 0xfbfbf9, roofTone: 0x5a4a44, facade: 'louver', face: S, porch: { w: 15, d: 9, h: 3.6, beam: 1.1, post: 0x55585a, thick: 1.2 }, sign: 'FAKULTAS FILSAFAT', signSize: 0.6, over: 1.6 },
  w120393618: { n: 'Fakultas Filsafat UGM', t: 'university', build: 'modern', floors: 3, fh: 3.8, wall: 0xf1efe9, trim: 0xfaf9f5, roofTone: 0x6f4a3e, facade: 'ribbon', over: 2, pitch: 0.62 },
  w258251879: { n: 'Fakultas Psikologi UGM', t: 'university', build: 'modern', floors: 3, fh: 3.8, base: 1, wall: 0xeceeea, trim: 0xf7f8f5, stone: 0x7b7a72, roofTone: 0x784c38, facade: 'fins', face: [0.28, -0.96], porch: { w: 20, d: 6, h: 4, beam: 1.2, post: 0x7b7a72, thick: 1.5 }, sign: 'FAKULTAS PSIKOLOGI', signSize: 0.6, glass: 'grey' },
  w120379303: { n: 'Gedung Sayap Selatan FEB UGM', t: 'university', build: 'modern', floors: 3, fh: 3.8, wall: UGM_WALL, trim: 0xf8f5ec, roofTone: 0x7a3e2b, facade: 'punched', shade: true, face: S, porch: { w: 12, d: 5, h: 4, kind: 'hip' }, pitch: 0.6 },
  w265559405: { n: 'Gedung Sayap Utara FEB UGM', t: 'university', build: 'modern', floors: 3, fh: 3.8, wall: UGM_WALL, trim: 0xf8f5ec, roofTone: 0x7a3e2b, facade: 'punched', shade: true, pitch: 0.6 },
  w122889908: { n: 'Gedung Sayap Barat FEB UGM', t: 'university', build: 'modern', floors: 3, fh: 3.8, wall: UGM_WALL, trim: 0xf8f5ec, roofTone: 0x7a3e2b, facade: 'punched', shade: true, pitch: 0.6 },
  w120628526: { n: 'Gedung Sayap Timur FEB UGM', t: 'university', build: 'modern', floors: 3, fh: 3.8, wall: UGM_WALL, trim: 0xf8f5ec, roofTone: 0x7a3e2b, facade: 'punched', shade: true, pitch: 0.6 },
  w975622601: { n: 'Smart Green Learning Center (SGLC) UGM', t: 'university', build: 'modern', floors: 11, fh: 3.5, base: 1, wall: 0xe9ebe9, trim: 0xf6f7f5, facade: 'fins', roof: 'flat', glass: 'blue', style: true },
  r20016757: { n: 'Teaching Industry Learning Center UGM', t: 'university', build: 'modern', floors: 8, fh: 3.5, base: 1, wall: 0xe6e3da, trim: 0xf6f4ee, facade: 'curtain', roof: 'flat', glass: 'blue', style: true },
  w612950346: { n: 'Rumah Sakit Hewan Prof. Soeparwi UGM', t: 'veterinary', build: 'modern', floors: 3, fh: 3.7, wall: 0xf0f0ec, trim: 0xf9f9f6, roofTone: 0x823a2e, facade: 'punched', glass: 'blue', pitch: 0.62, face: W, porch: { w: 9, d: 3, h: 10.4, beam: 0.8, cols: 2, thick: 1.2 } },
  // Universitas Negeri Yogyakarta
  r20283705: { n: 'Rektorat Universitas Negeri Yogyakarta', t: 'university', build: 'rektoratUNY', h: 26 },
  w340169834: { n: 'Digital Library UNY', t: 'library', build: 'modern', floors: 4, fh: 4, base: 1, wall: 0xc39a58, trim: 0xf2f3f1, stone: 0x8b8e90, facade: 'curtain', roof: 'flat', glass: 'blue', face: [1, 0], porch: { w: 12, d: 5, h: 4, beam: 1, cols: 4 }, sign: 'DIGITAL LIBRARY', signSize: 0.7 },
  w340182395: { n: 'Pascasarjana UNY', t: 'university', build: 'modern', floors: 6, fh: 3.8, base: 1, wall: 0xf2f3f1, trim: 0xfafaf8, stone: 0x33373c, facade: 'louver', roof: 'flat', glass: 'blue', face: W, porch: { w: 18, d: 4.5, h: 4.4, beam: 1.6, post: 0x33373c, thick: 1.4 }, sign: 'PROGRAM PASCASARJANA', signSize: 0.8 },
  w610170575: { n: 'Auditorium UNY', t: 'university', build: 'modern', floors: 2, fh: 5, wall: 0xefe5c4, trim: 0xf7f0da, roofTone: 0xa34c2e, facade: 'punched', look: S, frontKind: 'columns', pitch: 0.5, rise: 9, over: 2, style: true },
  // UIN Sunan Kalijaga
  w270036404: styled('w270036404', 'UIN', 4, { n: 'Gedung Rektorat UIN Sunan Kalijaga', t: 'university', facade: 'curtain', roof: 'hip', pitch: 0.7 }),
  w767446285: styled('w767446285', 'UIN', 4, { n: 'Perpustakaan UIN Sunan Kalijaga', t: 'library', facade: 'louver' }),
  w613607535: styled('w613607535', 'UIN', 3, { n: 'Gelanggang UIN Sunan Kalijaga', t: 'theatre', facade: 'fins', roof: 'hip', poly: true, rise: 5 }),
  // Sanata Dharma, campus 2 (Mrican)
  w612930708: { n: 'Universitas Sanata Dharma · Gedung Pusat', t: 'university', build: 'modern', floors: 2, fh: 3.7, wall: 0xeee2bf, trim: 0xf6efd8, stone: 0x3c4446, roofTone: 0x8a5a46, facade: 'punched', pitch: 0.8, face: S, porch: { w: 10, d: 6, h: 3.6, kind: 'gable', rise: 5, beam: 0.5, emblem: 0x3b5a8c }, sign: 'UNIVERSITAS SANATA DHARMA', signY: 1.1, signSize: 0.42 },
  w612930707: styled('w612930707', 'USD', 3, { n: 'Perpustakaan Universitas Sanata Dharma', t: 'library' }),
  w612930704: styled('w612930704', 'USD', 3, { n: 'Kampus 2 Universitas Sanata Dharma Pasca Sarjana', t: 'university', facade: 'gallery' }),
  w612930709: styled('w612930709', 'USD', 2, { n: 'Auditorium Sanata Dharma', t: 'university', fh: 4.5, rise: 9 }),
  w129909483: styled('w129909483', 'UAJY', 4, { n: 'Fakultas Hukum Universitas Atma Jaya Yogyakarta', t: 'university' }),
  // Churches and mosques
  w120690524: { n: 'Gereja Katolik Santo Fransiskus Xaverius Kidul Loji', t: 'place_of_worship', build: 'church', h: 25, eave: 9, pitch: 0.72, roofTone: 0x5b463c, face: N, front: 'lojiFront' },
  w120694131: { n: 'Gereja Katolik Santo Yusuf Bintaran', t: 'place_of_worship', build: 'bintaran', h: 17 },
  w120694129: { n: 'Gereja Katolik Santo Antonius Padua Kotabaru', t: 'church', build: 'church', h: 21, eave: 6.6, pitch: 1, roofTone: 0x8a4a38, towers: [{ at: [5870.5, 584.5], w: 5.4, h: 17, over: 1 }] },
  w326922953: { n: 'Gereja Kristen Jawa Gondokusuman', t: 'church', build: 'church', h: 20, eave: 6.4, pitch: 0.95, roofTone: 0x8a4a38, towers: [{ at: [6784.5, 307.5], w: 5, h: 15.5, slot: true, over: 0.9 }] },
  w362024528: { n: 'HKBP Yogyakarta', t: 'church', build: 'church', h: 21, eave: 7, pitch: 0.55, hip: true, stone: 0x2c2f33, roofTone: 0x4a4a4c, towers: [{ at: [5783, 459], w: 4.4, h: 17, over: 1.8, cap: 1.8 }] },
  w120694126: { n: 'Gereja Katolik Santa Maria Tak Bercela Kumetiran', t: 'place_of_worship', build: 'church', h: 16, eave: 7, pitch: 0.7, roofTone: 0x8a4a38, style: true },
  w120694128: { n: 'Gereja Katolik Santo Albertus Magnus Jetis', t: 'place_of_worship', build: 'church', h: 15, eave: 6.5, pitch: 0.75, roofTone: 0x7d4637, style: true },
  w120694124: { n: 'Gereja Katolik Hati Kudus Tuhan Yesus Pugeran', t: 'place_of_worship', build: 'church', h: 16, eave: 6, pitch: 0.9, roofTone: 0x7d4637, style: true },
  w610097825: { n: 'Gereja Katolik Kristus Raja Baciro', t: 'place_of_worship', build: 'church', h: 15, eave: 6.5, pitch: 0.75, roofTone: 0x7d4637, style: true },
  w121541920: { n: 'Masjid Syuhada', t: 'mosque', build: 'syuhada', h: 29 },
  // Pakualaman, museums, monument, market, hotels
  w610104457: { n: 'Pura Pakualaman · Bangsal Sewatama', t: 'palace', build: 'modern', floors: 1, fh: 5, wall: 0xf0ede4, trim: 0xe3dcc8, post: 0x3f6a55, rail: 0x3f6a55, railFrom: 9, facade: 'gallery', depth: 2.4, bay: 4.4, roofTone: 0x743c26, pitch: 0.62, rise: 9, over: 1.6 },
  w241068274: styled('w241068274', 'ETC', 3, { n: 'Jogja National Museum', t: 'museum', wall: 0xf0efea, facade: 'gallery', roof: 'hip' }),
  w1152598568: { n: 'Museum Perjuangan Yogyakarta', t: 'museum', build: 'perjuangan', h: 25 },
  w316773198: { n: 'Monumen Serangan Oemoem 1 Maret', t: 'monument', build: 'seranganUmum', h: 9 },
  w610114028: { n: 'Pasar Beringharjo · los utama', t: 'marketplace', build: 'modern', floors: 2, fh: 4, wall: 0xeee9da, trim: 0xf7f4ea, stone: 0x5b6460, roofTone: 0x8a857a, facade: 'louver', pitch: 0.3 },
  w610113976: { n: 'Pasar Beringharjo', t: 'marketplace', build: 'beringharjo', h: 12 },
  w610113966: { n: 'Pasar Beringharjo · serambi depan', t: 'marketplace', build: 'beringharjoDepan', h: 6 },
  // The axis south of the Kraton and the royal garden
  w610955982: { n: 'Klenteng Fuk Ling Miau (Gondomanan)', t: 'place_of_worship', build: 'klenteng', dir: [-1, 0], h: 9 },
  w372482036: { n: 'Gerbang Barat Benteng Vredeburg', t: 'museum', build: 'gerbangVredeburg', h: 11 },
  w283720504: { n: 'De Javasche Bank (Museum Bank Indonesia Yogyakarta)', t: 'museum', build: 'javasche', h: 23 },
  w293031478: { n: 'Hotel Toegoe (bekas hotel)', t: 'ruins', build: 'toegoe', dir: [1, 0], h: 16 },
  w616211647: { n: 'Gaok dan Pasar Sore Beringharjo', t: 'marketplace', build: 'gaok', h: 26 },
  w273193684: { n: 'Pojok Beteng Lor Kulon', t: 'attraction', build: 'pojokBeteng', luar: [-1, -1], h: 8 },
  w928792511: { n: 'Pojok Beteng Kidul Kulon', t: 'attraction', build: 'pojokBeteng', luar: [-1, 1], h: 8 },
  w1152817623: { n: 'Pojok Beteng Lor Wetan', t: 'attraction', build: 'pojokBeteng', luar: [1, -1], h: 8 },
  w1266063992: { n: 'Pojok Beteng Kidul Wetan', t: 'attraction', build: 'pojokBeteng', luar: [1, 1], h: 8 },
  w739731309: { n: 'Panggung Krapyak', t: 'attraction', build: 'krapyak', h: 7.5 },
  w610111222: { n: 'Gapura Agung Taman Sari', t: 'city_gate', build: 'gapuraAgung', h: 13 },
  w610107730: { n: 'Menara Umbul Pasiraman Taman Sari', t: 'attraction', build: 'menaraUmbul', h: 12 },
  w610107734: { n: 'Gapura Panggung Taman Sari', t: 'city_gate', build: 'gedhong', gate: [1, 0.17], eave: 5.2, rise: 2.8, h: 9 },
  w610111220: { n: 'Umbul Pasiraman Taman Sari · gerbang barat', t: 'city_gate', build: 'gedhong', gate: [1, 0.17], eave: 4.9, rise: 2.4, h: 8 },
  w645684707: { n: 'Umbul Pasiraman Taman Sari · gerbang timur', t: 'city_gate', build: 'gedhong', gate: [1, 0.17], eave: 4.9, rise: 2.4, h: 8 },
  w645684704: { n: 'Taman Sari · gedhong', t: 'attraction', build: 'gedhong', h: 6 },
  w645684705: { n: 'Taman Sari · gedhong', t: 'attraction', build: 'gedhong', h: 6 },
  w645684706: { n: 'Taman Sari · gedhong', t: 'attraction', build: 'gedhong', h: 6 },
  w610107738: { n: 'Taman Sari · gedhong', t: 'attraction', build: 'gedhong', h: 6 },
  r8972809: { n: 'Sumur Gumuling (Taman Sari)', t: 'attraction', build: 'sumurGumuling', h: 8 },
  // Mandala Krida stadium: two roofed stands, two open ends
  w786144229: { n: 'Stadion Mandala Krida · tribun barat', t: 'stadium', build: 'tribun', sisi: 'x', atap: true, h: 20 },
  w786144230: { n: 'Stadion Mandala Krida · tribun timur', t: 'stadium', build: 'tribun', sisi: 'x', atap: true, h: 20 },
  w1469374138: { n: 'Stadion Mandala Krida · tribun selatan', t: 'stadium', build: 'tribun', sisi: 'z', h: 8 },
  w1230530139: { n: 'Stadion Mandala Krida · tribun utara', t: 'stadium', build: 'tribun', sisi: 'z', h: 8 },
  w314510849: { n: 'Grand Inna Malioboro', t: 'hotel', build: 'modern', floors: 8, fh: 3.5, base: 1, wall: 0xf3f1ea, trim: 0xfbfaf6, roofTone: 0x873628, facade: 'ribbon', pitch: 0.42, over: 1.8 },
  w314510855: { n: 'Grand Inna Malioboro · sayap depan', t: 'hotel', build: 'modern', floors: 2, fh: 4, wall: 0xf3f1ea, trim: 0xfbfaf6, roofTone: 0x873628, facade: 'punched', shade: true, pitch: 0.75 },
  w276154376: { n: 'Hotel Melia Purosani', t: 'hotel', build: 'modern', floors: 7, fh: 3.4, base: 1, wall: 0xecd9c6, trim: 0xf7f0e6, stone: 0xc08a68, roofTone: 0x86402c, facade: 'punched', shade: false, pitch: 0.42, over: 1.8, glass: 'blue' },
  r21222851: { n: 'The Phoenix Hotel Yogyakarta', t: 'hotel', build: 'modern', floors: 4, fh: 3.8, base: 1, wall: 0xf0e6cd, trim: 0xfaf5e6, stone: 0xe6d8b8, roofTone: 0x783f2b, facade: 'gallery', pitch: 0.55 },
};
for (const [id, campus, floors, name, type] of KAMPUS_DATA) {
  if (YOGYA_KAMPUS[id] || id === 'r2617237') continue;
  YOGYA_KAMPUS[id] = styled(id, type === 'hospital' || type === 'clinic' ? 'RS' : campus, floors, { n: name || `Bangunan Kampus ${CAMPUS_NAME[campus]}`, t: type || 'university', auto: true });
}
for (const p of Object.values(YOGYA_KAMPUS)) p.h ??= Math.round(((p.floors * p.fh) + (p.roof === 'flat' ? 1.5 : 4.5)) * 2) / 2;
