/**
 * Yogyakarta names for the HUD, the loader and the traffic model.
 * Positions are world metres read from OSM features (Tugu Pal Putih = 5451, 3.5).
 */
import { IS_KOTA, IS_YOGYA, MAP } from '../city.js';
import { mapXZ, YOGYA_MAPS } from './yogya-maps.js';

const ll = (x, z) => [110.36706 + (x - 5450) / 110290, -7.78288 - z / 110594];

/* key, name, lon, lat, priority */
const other = IS_YOGYA && !IS_KOTA ? YOGYA_MAPS[MAP] : null; // a separate map takes its names from the registry
export const YOGYA_MACRO_AREAS = other ? other.places.map(([n, lon, lat], i) => [`p${i}`, n, lon, lat, i ? 3 : 5]) : [
  ['tugu', 'Tugu · Jetis', ...ll(5451, -60), 5],
  ['malioboro', 'Malioboro', ...ll(5330, 1200), 5],
  ['kraton', 'Kraton', ...ll(5110, 2720), 5],
  ['kotabaru', 'Kotabaru', ...ll(6050, 480), 4],
  ['ugm', 'UGM · Bulaksumur', ...ll(6646, -1408), 4],
  ['pakualaman', 'Pakualaman', ...ll(6363, 2011), 3],
  ['prawirotaman', 'Prawirotaman', ...ll(5700, 4050), 3],
  ['mandalakrida', 'Umbulharjo', ...ll(7340, 1500), 2],
  ['kotagede', 'Kotagede', ...ll(8960, 5100), 5],
  ['wirobrajan', 'Wirobrajan · Ngampilan', ...ll(4100, 1950), 2],
];

/* title, subtitle, lon, lat, anchor height (m), macro area, priority */
export const YOGYA_AREA_LABELS = other ? other.places.map(([n, lon, lat], i) => [n, other.name, lon, lat, 14, `p${i}`, 3]) : [
  ['Tugu Pal Putih', 'Simpang Tugu', ...ll(5451, 3), 15, 'tugu', 3],
  ['Stasiun Yogyakarta', 'Stasiun Tugu', ...ll(5060, 730), 12, 'malioboro', 3],
  ['Jalan Malioboro', 'Malioboro Mall', ...ll(5380, 1150), 20, 'malioboro', 3],
  ['Pasar Beringharjo', 'Pecinan · Ketandan', ...ll(5480, 1780), 14, 'malioboro', 2],
  ['Titik Nol Kilometer', 'Vredeburg · Gedung Agung', ...ll(5230, 2000), 12, 'malioboro', 3],
  ['Masjid Gedhe Kauman', 'Kauman', ...ll(4930, 2335), 20, 'kraton', 2],
  ['Alun-Alun Utara', 'Pagelaran', ...ll(5150, 2360), 10, 'kraton', 2],
  ['Kraton Ngayogyakarta', 'Cepuri Kraton', ...ll(5110, 2760), 12, 'kraton', 3],
  ['Taman Sari', 'Pulo Kenanga', ...ll(4650, 2920), 12, 'kraton', 2],
  ['Alun-Alun Kidul', 'Plengkung Gading', ...ll(5024, 3204), 8, 'kraton', 2],
  ['Kotabaru', 'Stadion Kridosono', ...ll(6242, 532), 14, 'kotabaru', 2],
  ['Stasiun Lempuyangan', 'Lempuyangan', ...ll(6342, 824), 10, 'kotabaru', 2],
  ['Balairung UGM', 'Kantor Pusat Universitas Gadjah Mada', ...ll(6715, -1650), 18, 'ugm', 3],
  ['Grha Sabha Pramana', 'Universitas Gadjah Mada', ...ll(6646, -1408), 18, 'ugm', 3],
  ['Bundaran UGM', 'Jalan Colombo', ...ll(6443, -760), 8, 'ugm', 2],
  ['Puro Pakualaman', 'Jalan Sultan Agung', ...ll(6363, 2011), 10, 'pakualaman', 2],
  ['Prawirotaman', 'Pasar Prawirotaman', ...ll(5700, 4080), 10, 'prawirotaman', 2],
  ['Stadion Mandala Krida', 'Semaki', ...ll(7340, 1456), 18, 'mandalakrida', 2],
  ['Masjid Gedhe Mataram', 'Kotagede', ...ll(8885, 5140), 13, 'kotagede', 3],
  ['Makam Raja-Raja Mataram', 'Pasarean Kotagede', ...ll(8830, 5150), 9, 'kotagede', 3],
  ['Pasar Legi Kotagede', 'Jalan Mondorakan', ...ll(9060, 5025), 9, 'kotagede', 2],
  ['Jogja National Museum', 'Wirobrajan', ...ll(3926, 1900), 12, 'wirobrajan', 2],
];

/** Congestion magnets. Zones select the time-of-day profile already defined in traffic.js. */
export const YOGYA_TRAFFIC_HOTSPOTS = other ? [{ p: mapXZ(MAP, ...other.places[0].slice(1, 3)), r: 420, m: 2.5, zone: 'monas' }] : [
  { p: [5451, 3], r: 380, m: 6.6, zone: 'hi' }, // Simpang Tugu
  { p: [5330, 850], r: 420, m: 6.8, zone: 'ta' }, // Stasiun Tugu, Jalan Pasar Kembang, Malioboro north
  { p: [5250, 1980], r: 460, m: 7.0, zone: 'ta' }, // Titik Nol, Jalan Ahmad Yani, Jalan Senopati
  { p: [6150, 120], r: 420, m: 6.2, zone: 'hi' }, // Jalan Jenderal Sudirman, Galeria
  { p: [6443, -760], r: 420, m: 6.0, zone: 'hi' }, // Bundaran UGM, Jalan Colombo
  { p: [6342, 850], r: 380, m: 5.4, zone: 'ta' }, // Stasiun Lempuyangan
  { p: [7600, 60], r: 520, m: 6.4, zone: 'hi' }, // Jalan Urip Sumoharjo
  { p: [9075, 4970], r: 300, m: 5.4, zone: 'ta' }, // Pasar Kotagede, Jalan Mondorakan, Jalan Kemasan
  { p: [5620, 3500], r: 380, m: 5.2, zone: 'monas' }, // Pojok Beteng Wetan
];

export const YOGYA_QUIPS = [
  'Memuat Kota Yogyakarta…', 'Menata andong di Malioboro…', 'Menunggu Trans Jogja di halte…', 'Menyeduh kopi joss di utara stasiun…',
  'Mengukus gudeg sejak subuh…', 'Memasang lampu becak hias di Alun-Alun Kidul…', 'Berjalan lurus di antara dua beringin… melenceng…',
  'Meluruskan sumbu Tugu, Kraton, Panggung Krapyak…', 'Mengecat ulang Tugu Pal Putih…', 'Menggelar tikar angkringan…',
  'Menyetel gamelan di Sri Manganti…', 'Mengantar mahasiswa baru yang salah gedung…', 'Menghitung motor di Simpang Tugu…',
  'Membuka lapak batik di Beringharjo…', 'Menunggu hujan reda di Titik Nol…', 'Membakar bakpia sampai hangat…',
];
