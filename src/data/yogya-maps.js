/**
 * The separate maps of Daerah Istimewa Yogyakarta. `kota` is the main map (scripts/yogya/area.json); every other
 * map is a small pack of its own, opened with `?map=<key>`, so none of them costs the others anything.
 *
 * at: [lon, lat] of the map centre, which lies at world (5450, 0). size: [width, depth] in metres.
 * land: relief shown as hills. `cap` keeps the shape above that many metres of altitude; `valley` measures hills
 *       from the valley floor within that radius in metres. sea: the south coast is on this map.
 *       pads: [lon, lat, radius], level ground on a hill for a landmark. own: OSM ids that a landmark builder replaces.
 * tapak: [lon, lat, radius], grounds of a landmark that are not farmed.
 * places: name, lon, lat, zoom, yaw, 1 for the perspective view. The first one is the opening view.
 */
export const YOGYA_MAPS = {
  kota: { name: 'Kota Yogyakarta', regency: 'Kota', places: [
    ['Tugu Pal Putih', 110.36707, -7.78291, 9, 0.785], ['Stasiun Tugu', 110.3635, -7.7895, 7, 1], ['Malioboro', 110.36589, -7.79373, 5, 0.785], ['Titik Nol', 110.36507, -7.80096, 8, 0.785],
    ['Kraton', 110.36424, -7.80761, 5, 0.4], ['Taman Sari', 110.35981, -7.80928, 9, 0.785], ['Masjid Gedhe Kauman', 110.36235, -7.804, 9, 0.785], ['Kridosono', 110.3743, -7.7877, 6.5, 0.785],
    ['Balairung UGM', 110.37853, -7.76802, 6, 0], ['Rektorat UNY', 110.3875, -7.77565, 6, 0.6], ['Puro Pakualaman', 110.37609, -7.8001, 6, 0.3], ['Gembira Loka', 110.39701, -7.80551, 3.6, 0.785], ['Kotagede', 110.39821, -7.82938, 8, 1.2],
  ] },
  monjali: { name: 'Monjali', regency: 'Sleman', tapak: [[110.36963, -7.74962, 200]], at: [110.36963, -7.7502], size: [2400, 2400], own: ['w120381029'], places: [['Monumen Jogja Kembali', 110.36963, -7.74962, 7, 0.785]] },
  kalasan: { name: 'Sambisari · Kalasan', regency: 'Sleman', tapak: [[110.44694, -7.76236, 110], [110.4723, -7.7673, 75], [110.4742, -7.7616, 60]], at: [110.4597, -7.7646], size: [4000, 2200], places: [['Candi Sambisari', 110.44694, -7.76236, 14, 0.785], ['Candi Kalasan', 110.4723, -7.7673, 14, 0.785], ['Candi Sari', 110.4742, -7.7616, 14, 0.785]] },
  prambanan: { name: 'Prambanan · Ratu Boko', regency: 'Sleman', tapak: [[110.4915, -7.752, 280], [110.49289, -7.74433, 200], [110.50457, -7.7407, 130], [110.49606, -7.76106, 70]], at: [110.4985, -7.761], size: [3800, 6000], land: { valley: 900, min: 9, pads: [[110.4897, -7.7695, 95], [110.4911, -7.7715, 75], [110.5049, -7.7815, 105], [110.5116, -7.7837, 110]] }, places: [
    ['Candi Prambanan', 110.4915, -7.752, 7, 0.785], ['Candi Sewu', 110.49289, -7.74433, 8, 0.785], ['Candi Plaosan', 110.50457, -7.7407, 9, 0.785], ['Candi Sojiwan', 110.49606, -7.76106, 12, 0.785], ['Ratu Boko', 110.48946, -7.77051, 7, 0.785], ['Tebing Breksi', 110.50498, -7.78142, 8, 0.785], ['Candi Ijo', 110.5118, -7.7838, 10, 0.785]] },
  merapi: { name: 'Merapi · Kaliurang', regency: 'Sleman', tapak: [[110.42339, -7.59764, 120], [110.4479, -7.58292, 90]], at: [110.4385, -7.5705], size: [6200, 8600], land: { cap: 1150, volcano: true, pads: [[110.4479, -7.58292, 26]] }, places: [
    ['Gunung Merapi', 110.4462, -7.55, 0.3, 0.2, 1], ['Bunker Kaliadem', 110.4479, -7.58292, 8, 0.4], ['Kaliurang', 110.4304, -7.59857, 4, 0.4], ['Tlogo Putri', 110.43216, -7.59372, 7, 0.4], ['Museum Ullen Sentalu', 110.42339, -7.59764, 9, 0.4], ['Museum Sisa Hartaku', 110.4491, -7.60047, 10, 0.4]] },
  parangtritis: { name: 'Parangtritis · Gumuk Pasir', regency: 'Bantul', tapak: [[110.3225, -8.0222, 60]], at: [110.3145, -8.0175], size: [7400, 4600], sea: true, land: { valley: 700, min: 9 }, places: [
    ['Pantai Parangtritis', 110.3335, -8.0256, 5, 0.6], ['Gumuk Pasir', 110.31772, -8.01713, 5, 0.6], ['Pantai Parangkusumo', 110.3225, -8.0222, 7, 0.6], ['Pantai Depok', 110.2915, -8.0132, 7, 0.6], ['Bukit Paralayang', 110.342, -8.0236, 4, 0.6]] },
  imogiri: { name: 'Imogiri · Mangunan', regency: 'Bantul', at: [110.4165, -7.922], size: [5800, 5800], land: { valley: 900, min: 12, pads: [[110.39583, -7.92055, 135], [110.4248, -7.94148, 30]] }, places: [
    ['Makam Raja-Raja Imogiri', 110.3965, -7.9205, 6, 0.785], ['Hutan Pinus Mangunan', 110.4341, -7.92286, 7, 0.785], ['Kebun Buah Mangunan', 110.4248, -7.94148, 5, 0.785], ['Puncak Becici', 110.43725, -7.90125, 6, 0.785]] },
  baron: { name: 'Pantai Baron sampai Indrayanti', regency: 'Gunungkidul', at: [110.5845, -8.1385], size: [9400, 4800], sea: true, own: ['w581016429'], land: { valley: 420, min: 5 }, places: [
    ['Pantai Baron', 110.5488, -8.1292, 6, 0.4], ['Mercusuar Baron', 110.54897, -8.1315, 8, 0.4], ['Pantai Kukup', 110.5545, -8.1337, 7, 0.4], ['Pantai Sepanjang', 110.5665, -8.1366, 7, 0.4], ['Pantai Drini', 110.5776, -8.1383, 7, 0.4], ['Pantai Krakal', 110.5996, -8.1452, 6, 0.4], ['Pantai Sundak', 110.60807, -8.14718, 7, 0.4], ['Pantai Indrayanti', 110.6126, -8.1503, 7, 0.4], ['Pantai Pok Tunggal', 110.62187, -8.15548, 7, 0.4], ['Pantai Watu Kodok', 110.57466, -8.13740, 7, 0.4], ['Pantai Sadranan', 110.60431, -8.14569, 7, 0.4], ['Pantai Ngandong', 110.60587, -8.14652, 7, 0.4], ['Pantai Porok', 110.55779, -8.13412, 7, 0.4], ['Pantai Watu Lawang', 110.61771, -8.15367, 7, 0.4]] },
  wediombo: { name: 'Timang · Siung · Wediombo', regency: 'Gunungkidul', at: [110.6875, -8.18], size: [6800, 3800], sea: true, land: { valley: 420, min: 5 }, places: [
    ['Pantai Timang', 110.66264, -8.17696, 8, 0.4], ['Pantai Jogan', 110.67649, -8.18023, 9, 0.4], ['Pantai Siung', 110.68397, -8.18215, 7, 0.4], ['Pantai Wediombo', 110.71, -8.1868, 5, 0.4]] },
  ngobaran: { name: 'Ngobaran · Ngrenehan', regency: 'Gunungkidul', tapak: [[110.5034, -8.1188, 60]], at: [110.5075, -8.119], size: [3000, 2400], sea: true, land: { valley: 420, min: 5 }, places: [['Pantai Ngobaran', 110.5031, -8.1187, 11, 0.4], ['Pantai Ngrenehan', 110.5145, -8.1215, 9, 0.4], ['Pantai Nguyahan', 110.52018, -8.12505, 7, 0.4]] },
  nglanggeran: { name: 'Gunung Api Purba Nglanggeran', regency: 'Gunungkidul', at: [110.542, -7.843], size: [3400, 3000], land: { valley: 700, min: 14, rock: true, pads: [[110.54687, -7.8472, 52]] }, places: [['Gunung Api Purba', 110.542, -7.8415, 3.4, 0.4], ['Embung Nglanggeran', 110.54687, -7.8472, 9, 0.4]] },
  glagah: { name: 'Pantai Glagah · Bandara YIA', regency: 'Kulon Progo', tapak: [[110.0587, -7.8998, 420]], at: [110.0615, -7.9045], size: [7000, 3800], sea: true, own: ['w697022412', 'w697022374'], places: [['Pantai Glagah', 110.0772, -7.9171, 6, 0.6], ['Bandara YIA', 110.0587, -7.8998, 2.2, 0.6]] },
  sermo: { name: 'Waduk Sermo · Kalibiru', regency: 'Kulon Progo', at: [110.12, -7.8165], size: [3800, 4400], land: { valley: 700, min: 10 }, places: [['Waduk Sermo', 110.1208, -7.8225, 1.3, 0.785], ['Kalibiru', 110.12942, -7.80824, 7, 0.785]] },
};

export const MAP_CENTRE_X = 5450, MAP_KX = 110290, MAP_KZ = 110594;
/** Slab [x0, z0, x1, z1] of a separate map, on multiples of 2 m. */
export function mapSlab(key) { const [w, d] = YOGYA_MAPS[key].size; return [MAP_CENTRE_X - w / 2, -d / 2, MAP_CENTRE_X + w / 2, d / 2]; }
/** World metres of a longitude and latitude on that map. */
export function mapXZ(key, lon, lat) { const [a, b] = YOGYA_MAPS[key].at ?? [110.36706, -7.78288]; return [MAP_CENTRE_X + (lon - a) * MAP_KX, (b - lat) * MAP_KZ]; }
