/** Rules of the robot battle: who fights whom and how it may end. */

/** Opponents of the robot and how tall it is built against each. */
export const LAWAN = { kaiju: { jenis: 'kaiju', H: 74 }, kaijuTitan: { jenis: 'kaiju', H: 146 }, colossus: { jenis: 'tripod', H: 172 }, titan: { jenis: 'tripod', H: 386 }, scouts: { jenis: 'piring', H: 62 }, mothership: { jenis: 'induk', H: 150 } };
/** Endings: who wins, and which opponents can play it. Each is a method `a_name` of Laga in laga.js. */
export const AKHIR = {
  tebasan: { h: 'menang' }, sinarDada: { h: 'menang' }, tendangan: { h: 'menang' }, kerisTerbang: { h: 'menang' }, lemparan: { h: 'menang', l: ['kaiju', 'tripod', 'piring'] }, damai: { h: 'menang' }, kabur: { h: 'menang' },
  dayaHabis: { h: 'kalah' }, meledak: { h: 'kalah' }, cerai: { h: 'kalah' }, hangus: { h: 'kalah', l: ['kaiju', 'tripod', 'induk'] }, terlempar: { h: 'kalah', l: ['kaiju', 'tripod'] }, kepala: { h: 'kalah', l: ['kaiju'] }, diculik: { h: 'kalah', l: ['piring', 'induk'] },
  rubuhBersama: { h: 'seri' }, keLangit: { h: 'seri' }, gencatan: { h: 'seri' },
};
export const HASIL = ['acak', 'menang', 'kalah', 'seri'];
export const cocok = (akhir, lawan) => !AKHIR[akhir].l || AKHIR[akhir].l.includes(LAWAN[lawan].jenis);
/** Picks an ending. `sudah` lists the endings seen so far, the latest last: new ones come first, and never the same twice in a row. */
export function pilihAkhir(lawan, hasil, sudah = [], acak = Math.random) {
  if (hasil === 'acak' || !HASIL.includes(hasil)) { const r = acak(); hasil = r < 0.45 ? 'menang' : r < 0.85 ? 'kalah' : 'seri'; } const L = Object.keys(AKHIR).filter(k => AKHIR[k].h === hasil && cocok(k, lawan)), baru = L.filter(k => !sudah.includes(k)), lain = L.filter(k => k !== sudah.at(-1)), D = baru.length ? baru : lain.length ? lain : L; return D[Math.min(D.length - 1, Math.floor(acak() * D.length))];
}
