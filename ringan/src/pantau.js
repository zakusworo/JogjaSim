import { berikutnya, jamTeks, kedatangan } from './angkutan.js';
import { T } from './bahasa.js';
import { daftar, el, ikon, tombol, tulis, warnaKode } from './unsur.js';

const NAMA_KA = { krl: 'KRL', bandara: 'YIA', prameks: 'PRM', jarakjauh: 'KA' }, TAB = ['bus', 'ka', 'halte', 'simpang', 'udara'];
export const kode = lay => lay.bus ? lay.r.ref || 'TJ' : NAMA_KA[lay.jenis];
/** Where a line goes, without its number or the word for its operator. */
export const tujuan = lay => (lay.r.ke || lay.r.nama.split('→').pop().trim()).replace(/^(Stasiun )?Yogyakarta International Airport.*/, 'Bandara YIA');
export const judul = lay => lay.jenis !== 'jarakjauh' ? tujuan(lay) : lay.r.nama.replace(/^Kereta Api /, '').replace(/:.*$/, '') + ' → ' + tujuan(lay);
export const sisaTeks = s => (s < 15 ? T('kini') : s < 55 ? `${Math.round(s / 10) * 10} ${T('dtk')}` : `${Math.max(1, Math.round(s / 60))} ${T('mnt')}`);
const jauh = d => (d < 950 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1)} km`), urut = (a, b) => a.localeCompare(b, 'id', { numeric: true });

/** One list of stops out of the stops of every line: name, place and the lines that call there. */
export function susunPerhentian(layanan, peta, lalin) {
  const [X0, Z0, X1, Z1] = peta.slab, P = [], q = [];
  for (const lay of layanan) for (const h of lay.stops) {
    lay.jalur.titik(h.s, q); const x = q[0], z = q[1]; h.p = null; if (x < X0 || z < Z0 || x > X1 || z > Z1) continue; const bus = lay.bus; let n = h.n || ''; if (!n && bus) { const d = peta.halte.map(a => [Math.hypot(a[0] - x, a[1] - z), a[2]]).filter(a => a[0] < 60 && a[1]).sort((a, b) => a[0] - b[0])[0]; n = d ? d[1] : ''; }
    let p = P.find(a => a.bus === bus && Math.hypot(a.x - x, a.z - z) < (bus ? 28 : 260)); if (!p) P.push(p = { i: P.length, n: '', x, z, bus, ref: new Map() }); p.n ||= n; p.ref.set(kode(lay), lay.warna); h.p = p;
  }
  for (const p of P) { if (!p.n) { const r = lalin.dekatRuas(p.x, p.z, 30), j = r && lalin.nama[r.e.n]; p.n = j ? `Halte ${j.replace(/^Jalan /, 'Jl. ')}` : 'Halte'; } p.n = p.n.replace(/^Halte Bus /, 'Halte '); } return P;
}

/** The Transport page of the drawer. */
export class Pantau {
  constructor(app) {
    this.app = app; this.tab = 'bus'; this.rute = null; this.papan = null; this.ada = TAB.filter(k => k !== 'udara' || app.udara.lapangan); this.tabs = this.ada.map(k => el('button', { type: 'button', class: 'tekan', role: 'tab', id: `tab-${k}`, 'aria-controls': 'isi', onclick: () => this.buka(k) })); this.daftarTab = el('div', { id: 'tab', role: 'tablist' }, this.tabs); this.ringkas = el('p', { id: 'ringkas' }); this.isi = el('div', { id: 'isi', role: 'tabpanel' });
    this.daftarTab.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); const A = this.ada; this.buka(A[(A.indexOf(this.tab) + d + A.length) % A.length]); this.tabs[A.indexOf(this.tab)].focus(); } });
  }
  get tampak() { return this.app.antar?.tab === 'angkutan'; }
  pasang(wadah) { wadah.append(this.daftarTab, this.ringkas, this.isi); this.segar(); }
  /** Opens the drawer on one list; the rows are built again only when the list changes. */
  buka(tab, papan = null) { if (tab !== this.tab || papan !== this.papan || !this.isi.firstChild) this.bersih(); this.tab = tab; this.papan = papan; if (!this.tampak) this.app.antar.buka('angkutan'); this.app.antar.hal.scrollTop = 0; this.segar(); }
  /** Opens the bus list on one line and draws that line on the map. */
  jalur(k) { this.rute = k; this.app.garisRute(this.app.layanan.filter(l => l.bus && kode(l) === k)); this.buka('bus'); }
  bersih() { this.isi.replaceChildren(); this.badan = null; }
  bahasa() { this.bersih(); this.segar(); }
  hitung(n, k) { this.ringkas.replaceChildren(el('b', { teks: n }), T(n === 1 ? `${k}1` : k)); }
  baris(klik) { const r = el('button', { type: 'button', class: 'baris', onclick: () => klik(r._d) }); r.k = el('span', { class: 'kode' }); r.a = el('b'); r.b = el('small'); r.c = el('span', { class: 'kanan' }); r.d = el('small'); r.append(r.k, r.a, r.c, r.b, r.d); return r; }
  segar() { this.daftarTab.setAttribute('aria-label', T('angkutan')); this.tabs.forEach((b, i) => { const on = this.ada[i] === this.tab; tulis(b, T(this.ada[i])); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) this.isi.setAttribute('aria-labelledby', b.id); }); if (this.tampak) this[this.tab](); }
  kosong(t) { this.ringkas.replaceChildren(); this.isi.replaceChildren(el('p', { class: 'kosong', teks: t })); this.badan = null; }
  jarak(q) { const n = this.app.K.now; return Math.hypot(q.x - n.x, q.z - n.z); }

  bus() {
    const { armada, layanan } = this.app, semua = layanan.filter(l => l.bus); if (!semua.length) return this.kosong(T('tanpaRute')); const jalan = armada.bus.filter(b => b.dalam && (!this.rute || kode(b.lay) === this.rute)).sort((a, b) => this.jarak(a) - this.jarak(b));
    if (!this.badan) { const ref = new Map(); for (const l of semua) if (!ref.has(kode(l))) ref.set(kode(l), l.warna); const chip = [...ref].sort((a, b) => urut(a[0], b[0])).map(([k, w]) => el('button', { type: 'button', class: 'kode', gaya: warnaKode(w), teks: k, 'data-k': k, onclick: () => { this.rute = this.rute === k ? null : k; this.app.garisRute(this.rute && semua.filter(l => kode(l) === k)); this.segar(); } })); this.chip = el('div', { class: 'rute', role: 'group', 'aria-label': T('pilihRute') }, chip); this.badan = el('div'); this.kaki = el('p', { class: 'kosong' }); this.isi.replaceChildren(this.chip, this.badan, this.kaki); }
    for (const c of this.chip.children) c.setAttribute('aria-pressed', c.dataset.k === this.rute); this.hitung(jalan.length, 'busJalan'); daftar(this.badan, jalan.slice(0, 40), b => b.id, () => this.baris(b => this.app.ikuti(b.id)), (r, b) => this.isiKendaraan(r, b)); tulis(this.kaki, jalan.length ? T('jadwal') : this.rute ? T('tidakAdaRute', this.rute) : T('tidakAda'));
  }
  isiKendaraan(r, b) {
    const h = berikutnya(b.lay, b.t); r.k.style.cssText = warnaKode(b.lay.warna); tulis(r.k, kode(b.lay)); tulis(r.a, judul(b.lay)); tulis(r.b, h ? (h.di ? `${h.h.p?.n || h.h.n || T('luarPeta')}, ${T(b.lay.bus ? 'tiba' : 'stasiunTiba')}` : `${T('menuju')}: ${h.h.p?.n || h.h.n || T('luarPeta')}`) : T('akhir')); tulis(r.c, h ? (h.di ? T('kini') : sisaTeks(h.sisa)) : ''); const m = Math.round((b.tunda || 0) / 60); r.d.className = m ? 'telat' : ''; tulis(r.d, m ? `+${m} ${T('mnt')} ${T('telat')}` : `${Math.round((b.v || 0) * 3.6)} km/h`);
  }
  ka() {
    const { armada, layanan, detik } = this.app; if (!layanan.some(l => !l.bus)) return this.kosong(T('tanpaRute')); const jalan = armada.ka.filter(b => b.dalam).sort((a, b) => this.jarak(a) - this.jarak(b));
    if (!this.badan) { this.badan = el('div'); this.kepala = el('h3', { class: 'baris-judul' }); this.datang = el('div'); this.kaki = el('p', { class: 'kosong' }); this.isi.replaceChildren(this.badan, this.kepala, this.datang, this.kaki); }
    this.hitung(jalan.length, 'kaJalan'); daftar(this.badan, jalan, b => b.id, () => this.baris(b => this.app.ikuti(b.id)), (r, b) => this.isiKendaraan(r, b)); const st = this.app.perhentian.filter(p => !p.bus).sort((a, b) => this.jarak(a) - this.jarak(b))[0]; this.kepala.hidden = !st; if (st) { tulis(this.kepala, st.n); this.isiPapan(this.datang, st, detik); } tulis(this.kaki, T('jadwalKa'));
  }
  isiPapan(wadah, p, detik, n = 10) {
    const list = kedatangan(this.app.layanan, h => h.p === p, detik, n); daftar(wadah, list, (d => `${d.lay.r.nama}|${Math.round((detik + d.sisa) / 60)}`), () => { const r = this.baris(() => {}); r.disabled = true; return r; }, (r, d) => { r.k.style.cssText = warnaKode(d.lay.warna); tulis(r.k, kode(d.lay)); tulis(r.a, judul(d.lay)); tulis(r.b, d.lay.jeda ? T('tiapMenit', d.lay.jeda) : ''); tulis(r.c, sisaTeks(d.sisa)); tulis(r.d, jamTeks(detik + d.sisa)); }); return list.length;
  }
  halte() {
    const { perhentian, detik } = this.app; if (!perhentian.length) return this.kosong(T('tanpaRute'));
    if (this.papan) { const p = this.papan; if (!this.badan) { this.badan = el('div'); this.kaki = el('p', { class: 'kosong' }); this.isi.replaceChildren(el('div', { class: 'baris-judul' }, el('h3', { teks: p.n }), tombol({ teks: T('semuaHalte'), onclick: () => this.buka('halte') })), this.badan, this.kaki); } tulis(this.ringkas, T('papanTiba')); const n = this.isiPapan(this.badan, p, detik); tulis(this.kaki, n ? T(p.bus ? 'jadwal' : 'jadwalKa') : T('kosongTiba')); return; }
    if (!this.badan) { this.badan = el('div'); this.isi.replaceChildren(this.badan); } tulis(this.ringkas, T('dekatSini'));
    daftar(this.badan, [...perhentian].sort((a, b) => this.jarak(a) - this.jarak(b)).slice(0, 25), p => p.i, () => this.baris(p => { this.app.pergi(p.x, p.z, 260); this.buka('halte', p); }), (r, p) => { const w = [...p.ref]; r.k.style.cssText = warnaKode(w[0][1]); tulis(r.k, w[0][0]); tulis(r.a, p.n); tulis(r.b, w.map(q => q[0]).sort(urut).join(', ')); tulis(r.c, jauh(this.jarak(p))); });
  }
  /** Aircraft at the airport now, then the next landings and take-offs. All of it is simulated. */
  udara() {
    const { udara, detik } = this.app, A = udara.lapangan.semua(detik).sort((a, b) => (a.fase === 'parkir') - (b.fase === 'parkir') || a.stand - b.stand);
    if (!this.badan) { this.badan = el('div'); this.kepala = el('h3', { class: 'baris-judul' }); this.datang = el('div'); this.kaki = el('p', { class: 'kosong' }); this.isi.replaceChildren(this.badan, this.kepala, this.datang, this.kaki); }
    this.hitung(A.length, 'pesawatSini'); daftar(this.badan, A, a => a.id, () => this.barisPesawat(a => this.app.ikutiPesawat(a.id)), (r, a) => { r.k.className = `kode pesawat ${{ mendekat: 'turun', mendarat: 'turun', lepas: 'naik', naik: 'naik' }[a.fase] || ''}`; tulis(r.a, T(`p-${a.fase}`)); tulis(r.b, T('standKe', a.stand)); const j = a.laju > 0.3; tulis(r.c, j ? `${Math.round(a.laju * 3.6)} km/h` : ''); tulis(r.d, a.y > 2 ? `${Math.round(a.y / 10) * 10} m` : ''); });
    tulis(this.kepala, T('terbangNanti')); const n = this.isiTerbang(this.datang, detik); this.kepala.hidden = !n; tulis(this.kaki, `${n ? '' : `${T('kosongTerbang')} `}${T('terbangI')}`);
  }
  barisPesawat(klik) { const r = this.baris(klik); r.k.classList.add('pesawat'); r.k.replaceChildren(ikon('pesawat')); r.k.style.cssText = '--w:var(--dasar2);--t:var(--tinta)'; return r; }
  isiTerbang(wadah, detik, n = 8) { const L = this.app.udara.lapangan.papan(detik, n); daftar(wadah, L, q => `${q[1]}${q[0]}`, () => { const r = this.barisPesawat(() => {}); r.disabled = true; return r; }, (r, [t, k, s]) => { r.k.className = `kode pesawat ${k === 'datang' ? 'turun' : 'naik'}`; tulis(r.a, T(`p-${k}`)); tulis(r.b, T('standKe', s)); tulis(r.c, sisaTeks(Math.max(0, t - detik))); tulis(r.d, jamTeks(t)); }); return L.length; }
  simpang() {
    const { lalin, cctv } = this.app, S = lalin.simpang; if (!S.length) return this.kosong(T('tanpaSimpang')); if (!this.badan) { this.badan = el('div'); this.isi.replaceChildren(this.badan); } this.hitung(S.length, 'simpangSini'); const n = this.app.K.now, R = n.d < 3200 ? Math.max(260, n.d * 1.25) : 0;
    daftar(this.badan, [...S].sort((a, b) => this.jarak(a) - this.jarak(b)).slice(0, 30), s => s.id, () => { const r = this.baris(s => cctv.buka(s)); r.k.replaceChildren(ikon('kamera')); r.k.style.cssText = '--w:var(--dasar2);--t:var(--tinta)'; r.lampu = el('small', { class: 'deret-lampu' }); r.b.replaceWith(r.lampu); return r; }, (r, s) => {
      tulis(r.a, s.nama); while (r.lampu.children.length < s.fase) r.lampu.append(el('i', { class: 'lampu' })); for (let f = 0; f < s.fase; f++) { const a = s.masuk.find(m => m.fase === f); if (a) r.lampu.children[f].className = `lampu ${lalin.lampu(a).w}`; }
      const near = this.jarak(s) < R; tulis(r.c, near ? lalin.antrean(s).reduce((a, b) => a + b, 0) : jauh(this.jarak(s))); tulis(r.d, near ? T('antre') : '');
    });
  }
}

/** Card of the vehicle the camera follows: line, next stops with times, speed and delay. */
export class Ikut {
  constructor(app) {
    this.app = app; this.k = el('span', { class: 'kode' }); this.a = el('b'); this.b = el('small'); this.v = el('span'); this.g = el('ul', { class: 'garis' }); this.titik = el('i'); this.mode = tombol({ onclick: () => { app.naik = !app.naik; app.ikutMode(); this.segar(); } });
    this.tutup = tombol({ class: 'ikonik', onclick: () => app.lepas() }, ikon('tutup')); this.e = el('section', { id: 'ikut', class: 'kartu', hidden: true }, el('div', { class: 'atas' }, this.k, el('div', {}, this.a, this.b), el('div', { class: 'kecepatan' }, this.v, el('small', { teks: ' km/h' })), this.mode, this.tutup), this.g);
  }
  segar() {
    const b = this.app.sasaran(); this.e.hidden = !b; if (!b) return; const { lay } = b, w = lay.warna, i = lay.stops.findIndex(h => h.t + lay.henti > b.t), at = i < 0 ? lay.stops.length - 1 : Math.max(0, i - 1), S = lay.stops.slice(at, at + 5), h = i < 0 ? null : lay.stops[i], m = Math.round((b.tunda || 0) / 60); this.tutup.setAttribute('aria-label', T('tutup')); this.tutup.title = T('tutup'); this.e.setAttribute('aria-label', `${kode(lay)} ${judul(lay)}`); this.k.style.cssText = warnaKode(w); this.g.style.setProperty('--w', w); tulis(this.k, kode(lay)); tulis(this.a, judul(lay)); tulis(this.mode, T(this.app.naik ? 'ikutAtas' : 'ikutBelakang'));
    tulis(this.b, [b.v < 0.2 && h && b.t < h.t - 3 ? T('tertahan') : h && b.t >= h.t ? `${h.p?.n || h.n || T('luarPeta')}, ${T(lay.bus ? 'tiba' : 'stasiunTiba')}` : h ? `${T('menuju')}: ${h.p?.n || h.n || T('luarPeta')}` : T('akhir'), m ? `+${m} ${T('mnt')} ${T('telat')}` : '', innerWidth < 620 ? `${Math.round((b.v || 0) * 3.6)} km/h` : ''].filter(Boolean).join(', ')); tulis(this.v, Math.round((b.v || 0) * 3.6));
    daftar(this.g, S, q => `${lay.r.nama}|${lay.stops.indexOf(q)}`, () => { const r = el('li'); r.j = el('span', { class: 'plat' }); r.n = el('span'); r.append(r.j, r.n); return r; }, (r, q) => { const lewat = q.t + lay.henti < b.t; r.className = lewat ? 'lewat' : ''; tulis(r.j, jamTeks(this.app.detik + q.t - b.t)); tulis(r.n, (q.p?.n || q.n || T('luarPeta')).replace(/^Halte /, '')); });
    const s0 = S[0].s, s1 = S[1]?.s ?? s0 + 1, f = Math.max(0, Math.min(1, (b.s - s0) / (s1 - s0 || 1))), lama = this.app.W < 620 ? 4 : 5; this.titik.style.left = `${f * 100 / Math.min(lama, S.length)}%`; if (this.titik.parentNode !== this.g) this.g.append(this.titik);
  }
}

/** Camera over a junction, drawn in the frame of this card, with the lamp and the queue of every approach. */
export class Cctv {
  constructor(app, kamera) {
    this.app = app; this.c = kamera; this.S = null; this.nama = el('h2'); this.jam = el('span', { class: 'jam' }); this.layar = el('div', { class: 'layar' }, this.jam); this.ul = el('ul'); this.lain = tombol({ class: 'ikonik', onclick: () => { this.arah = (this.arah + 1) % this.S.masuk.length; this.letak(); } }, ikon('kamera')); this.tutup = tombol({ class: 'ikonik', onclick: () => this.buka(null) }, ikon('tutup'));
    this.e = el('section', { id: 'cctv', class: 'kartu', hidden: true }, el('header', {}, this.nama, this.lain, this.tutup), this.layar, this.ul);
  }
  buka(S) { this.S = S; this.e.hidden = !S; if (!S) return; this.app.lepas(); this.app.periksa.tutup(); this.app.lipat(); this.arah = S.masuk.reduce((b, a, i) => (a.e.k < S.masuk[b].e.k ? i : b), 0); this.ul.replaceChildren(); this.ul._baris = null; this.letak(); this.segar(); }
  /** On a gantry over the middle of one approach, looking along it over the junction: the carriageway is open, so no building hides the view. */
  letak() { const { S } = this, L = this.app.lalin, a = S.masuk[this.arah], o = L.titik(a.e, a.d, Math.max(0, a.s - 24), 0, {}), dx = Math.cos(a.arah), dz = Math.sin(a.arah); if ((S.x - o.x) * dx + (S.z - o.z) * dz < 20) { o.x = S.x - dx * 30; o.z = S.z - dz * 30; } const l = Math.hypot(S.x - o.x, S.z - o.z) || 1, y = this.app.K.tinggi(S.x, S.z), k = Math.min(1, 14 / l); this.c.position.set(o.x, y + 10 + o.y, o.z); this.c.lookAt(S.x + (S.x - o.x) * k * 0.3, y, S.z + (S.z - o.z) * k * 0.3); this.pusat = { x: S.x, y, z: S.z, d: 60, yaw: 0, pitch: 0.4 }; }
  /** Frame of the picture in CSS pixels of the canvas. */
  kotak() { const r = this.layar.getBoundingClientRect(); return [r.left - this.app.kiri, r.top - this.app.atas, r.width, r.height]; }
  segar() {
    if (!this.S) return; const { S } = this, L = this.app.lalin, n = L.antrean(S); tulis(this.nama, S.nama); tulis(this.jam, jamTeks(this.app.detik)); for (const [b, k] of [[this.lain, 'kamera'], [this.tutup, 'tutup']]) { b.setAttribute('aria-label', T(k)); b.title = T(k); } const F = new Map(); S.masuk.forEach((a, i) => { const f = F.get(a.fase) || F.set(a.fase, { fase: a.fase, a, n: 0, nama: '' }).get(a.fase); f.n += n[i]; f.nama ||= (L.nama[a.e.n] || '').replace(/^Jalan /, 'Jl. '); });
    daftar(this.ul, [...F.values()], f => f.fase, () => { const r = el('li'); r.l = el('i', { class: 'lampu' }); r.s = el('span', { class: 'plat' }); r.t = el('span'); r.append(r.l, r.s, r.t); return r; }, (r, f) => { const l = L.lampu(f.a); r.l.className = `lampu ${l.w}`; tulis(r.s, Math.ceil(l.sisa)); const p = T('mata8').split(' ')[Math.round(((f.a.arah + Math.PI) / (Math.PI / 4)) + 8) % 8]; tulis(r.t, `${f.nama || T('arahDari')} (${p}), ${f.n} ${T('antre')}`); });
  }
}
