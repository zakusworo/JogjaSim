import { T } from './bahasa.js';
import { AKHIR } from './akhir.js';
import { el, ikon, tombol, tulis } from './unsur.js';

/** Board over the map during the robot battle: strength of both sides, what is going on, and the result. */
export class PapanLaga {
  constructor(app) {
    this.app = app; const sisi = k => { const n = el('b'), i = el('i'), b = el('span', { class: 'daya', role: 'img' }, i); return { e: el('div', { class: `pihak ${k}` }, n, b), n, i, b }; }; this.a = sisi('robot'); this.b = sisi('musuh'); this.teks = el('p', { role: 'status' }); this.hitung = el('small');
    this.bK = tombol({ class: 'ikonik', onclick: () => { const L = this.laga; if (L.kam) L.lepasKamera(); else L.ikutKamera(); } }, ikon('kamera')); this.bS = tombol({ class: 'ikonik', onclick: () => { this.laga.bunyi.atur(!this.laga.bunyi.on); this.segar(); } }, ikon('nada')); this.bH = tombol({ onclick: () => { app.bencana.usai(); app.antar.segarLaci(); } }); this.bU = tombol({ class: 'utama', onclick: () => app.kirimRobot({ ulang: true }) }); this.bP = tombol({ onclick: () => app.pulihkan() });
    this.e = el('section', { id: 'laga', hidden: true }, el('div', { class: 'daya2' }, this.a.e, this.b.e), el('div', { class: 'kabar' }, el('div', {}, this.teks, this.hitung), el('div', { class: 'pilihan' }, this.bU, this.bP, this.bK, this.bS, this.bH))); app.bidang.append(this.e); this.tinggi = 0; new ResizeObserver(() => { this.tinggi = this.e.offsetHeight; app.bidang.style.setProperty('--laga', `${this.tinggi && this.tinggi + 8}px`); }).observe(this.e); // the camera frames the fight in the room that is left
  }
  get laga() { return this.app.bencana.laga; }
  segar() {
    const L = this.laga, ada = !!L && !L.tutup; this.e.hidden = !ada; if (!ada) return; const tamat = L.tamat, musuh = T(L.lawan); this.e.setAttribute('aria-label', T('robot')); tulis(this.a.n, 'Jagabaya'); tulis(this.b.n, musuh); for (const [q, p] of [[this.a, L.R], [this.b, L.m]]) { const v = Math.round(p.hp * 100); if (q.v !== v) { q.v = v; q.i.style.transform = `scaleX(${v / 100})`; q.b.classList.toggle('lemah', v < 30); q.b.setAttribute('aria-label', T('dayaTinggal', v)); } }
    tulis(this.teks, tamat ? `${T(`h-${L.hasil}`, musuh)} ${T(`a-${L.akhir}`)}` : T(`l-${L.tahap}`)); this.hitung.hidden = !tamat; if (tamat) tulis(this.hitung, T('akhirKe', this.app.bencana.sudah.length, Object.keys(AKHIR).length)); this.e.classList.toggle('tamat', tamat); this.bU.hidden = this.bP.hidden = !tamat; tulis(this.bU, T('lagaLagi')); tulis(this.bP, T('pulih')); tulis(this.bH, T(tamat ? 'tutup' : 'henti')); this.bK.hidden = tamat; for (const [b, k, on] of [[this.bK, 'ikutLaga', L.kam], [this.bS, 'musikLaga', L.bunyi.on]]) { b.title = T(k); b.setAttribute('aria-label', T(k)); b.setAttribute('aria-pressed', on); }
  }
}
