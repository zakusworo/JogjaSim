/**
 * Kinds of day and the Javanese calendar. Pure functions, so Node can test them. `ramai` scales the traffic of an hour,
 * `orang` the walkers of Malioboro, `tutup` lists the streets without motor vehicles. All of it is simulation.
 */
const PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'], HARI = { id: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
/** Day of the week and of the five-day week for a date in Yogyakarta. 17 August 1945 was Jumat Legi. */
export function pasaran(ms, bahasa = 'id') { const h = Math.floor((ms / 1000 + 7 * 3600) / 86400), nol = Math.floor(Date.UTC(1945, 7, 17) / 864e5), p = ((h - nol) % 5 + 5) % 5, d = ((h + 4) % 7 + 7) % 7; return { hari: HARI[bahasa][d], pasaran: PASARAN[p], d, p, selasaWage: d === 2 && p === 3 }; }

const antara = (h, a, b) => (a <= b ? h >= a && h < b : h >= a || h < b), MAL = /^Jalan (Malioboro|Margo Mulyo|Margomulyo|Ahmad Yani|Jenderal Ahmad Yani)$/;
/** fase: [from hour, to hour, key of the text, traffic factor, walkers factor]. */
export const HARI_JENIS = {
  kerja: { fase: [[5, 7, 'fBangun', 1, 1], [7, 9, 'fMasuk', 1.12, 0.8], [9, 15, 'fSiang', 1, 1], [15, 18, 'fPulang', 1.12, 1.1], [18, 22, 'fMalam', 1, 1.2], [22, 5, 'fSepi', 1, 1]] },
  jumat: { fase: [[5, 11.4, 'fMasuk', 1, 1], [11.4, 13.1, 'fJumat', 0.55, 0.5], [13.1, 18, 'fPulang', 1.1, 1.1], [18, 23, 'fMalam', 1.1, 1.4], [23, 5, 'fSepi', 1, 1]] },
  minggu: { fase: [[5, 9, 'fLibur', 0.5, 1], [9, 17, 'fWisata', 0.95, 1.5], [17, 22, 'fMalam', 1, 1.5], [22, 5, 'fSepi', 0.8, 1]] },
  malming: { fase: [[5, 16, 'fWisata', 1, 1.2], [16, 19, 'fPenuh', 1.25, 1.6], [19, 24, 'fMalming', 1.35, 1.8], [0, 5, 'fSepi', 1.6, 1.5]] },
  bebas: { tutup: MAL, fase: [[6, 21, 'fBebas', 0.9, 2], [21, 6, 'fSepi', 1, 1]] },
  ramadan: { fase: [[2.8, 4.5, 'fSahur', 2.2, 1], [4.5, 8, 'fPagi', 0.8, 0.5], [8, 16, 'fPuasa', 0.8, 0.5], [16, 17.7, 'fNgabuburit', 1.35, 1.6], [17.7, 18.6, 'fBuka', 0.25, 0.7], [18.6, 21, 'fTarawih', 0.8, 1.1], [21, 2.8, 'fMalam', 1, 1.2]] },
  lebaran: { fase: [[5, 6.3, 'fBangun', 0.6, 0.6], [6.3, 8, 'fSalatId', 0.2, 0.3], [8, 17, 'fSilaturahmi', 1.3, 1.6], [17, 23, 'fPenuh', 1.4, 2], [23, 5, 'fSepi', 1, 1]] },
  laga: { fase: [[5, 13.5, 'fSiang', 1, 1], [13.5, 15.5, 'fSuporter', 1.3, 1], [15.5, 17.5, 'fLaga', 0.9, 0.9], [17.5, 19.5, 'fBubar', 1.45, 1.2], [19.5, 5, 'fMalam', 1, 1]] },
};
export function faseHari(jenis, jam) { const J = HARI_JENIS[jenis] || HARI_JENIS.kerja, f = J.fase.find(q => antara(jam, q[0], q[1])) || J.fase[0]; return { kunci: f[2], ramai: f[3], orang: f[4], tutup: J.tutup && f[2] === 'fBebas' ? J.tutup : null }; }
/** The kind of day that fits a real date: Friday, Saturday night, Sunday and Selasa Wage; other days are working days. */
export const jenisHari = ms => { const q = pasaran(ms); return q.selasaWage ? 'bebas' : q.d === 5 ? 'jumat' : q.d === 6 ? 'malming' : q.d === 0 ? 'minggu' : 'kerja'; };

const acak = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** Simulated weather of an hour: wet season from November to April, showers mostly in the afternoon. Not a forecast. */
export function cuacaSimulasi(ms, jam) { const t = new Date(ms + 7 * 36e5), b = t.getUTCMonth(), hujan = [0.62, 0.62, 0.58, 0.42, 0.22, 0.14, 0.08, 0.06, 0.1, 0.24, 0.5, 0.6][b], h = Math.floor(ms / 864e5) + 0.5, sore = jam > 12.5 && jam < 19 ? 1 : 0.28, q = acak(h * 24 + Math.floor(jam / 2)); return q < hujan * sore * 0.3 ? 'badai' : q < hujan * sore ? 'hujan' : q < hujan * sore + 0.3 ? 'berawan' : 'cerah'; }
/** Simulated wind in metres per second [to the east, to the south]: west in the wet season, south-east in the dry one, sea breeze at noon. */
export function anginSimulasi(ms, jam, cuaca) { const b = new Date(ms + 7 * 36e5).getUTCMonth(), basah = b < 3 || b > 9, siang = Math.max(0, Math.sin((jam - 8) / 11 * Math.PI)), k = cuaca === 'badai' ? 3 : cuaca === 'hujan' ? 1.6 : 1; return [(basah ? 2.6 : -1.7) * k, ((basah ? 0.7 : -1.6) - 2.4 * siang) * (cuaca === 'badai' ? 1.5 : 1)]; }
