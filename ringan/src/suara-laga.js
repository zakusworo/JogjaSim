/** Music and blows of the robot battle (ringan/bake/tema.py, ringan/bake/musik.mjs). It has its own switch, so the theme plays while the city is silent. */
const TIBA = 12, GABUNG = 12, PUTARAN = 72, KUNCI = 'jogjarama.laga', STING = { menang: 'menang', kalah: 'kalah', seri: 'seri' };
const EFEK = ['hantam', 'tinju', 'tebas', 'kunci', 'langkah', 'ledakan', 'sinar', 'isi', 'mati', 'lontar', 'auman', 'piring'];
const ingat = () => { try { return localStorage.getItem(KUNCI) !== 'mati'; } catch { return true; } };

export class SuaraLaga {
  constructor(suara) { this.s = suara; this.on = ingat(); this.main = null; this.bab = 'diam'; this.lembam = false; this.lihat = () => this.redam(); document.addEventListener('visibilitychange', this.lihat); }
  /** Opens the sound system; a browser may keep it asleep until the visitor touches the page. */
  siap() {
    if (this.g) return; const c = this.c = this.s.buat(); this.s.tahan = true; this.g = c.createGain(); this.musik = c.createGain(); this.efekG = c.createGain(); this.musik.gain.value = 0.62; this.efekG.gain.value = 0.8; this.musik.connect(this.g); this.efekG.connect(this.g); this.g.connect(this.s.kompres); c.resume().catch(() => {}); if (c.state !== 'running') { this.bangun = () => c.resume().catch(() => {}); for (const e of ['pointerdown', 'keydown']) addEventListener(e, this.bangun, { once: true }); } for (const k of [...EFEK, ...Object.values(STING)]) this.s.muat(`laga/${k}.mp3`);
  }
  /** The bed under the arrival goes round until the machines appear. */
  mulai() { this.bab = 'tiba'; if (!this.on) return; this.siap(); this.putar('tiba', true); this.s.muat('laga/gabung.mp3'); this.s.muat('laga/tema.mp3'); }
  gabung() { this.bab = 'gabung'; if (!this.on) return; this.siap(); this.putar('gabung', false); }
  /** The joining piece runs into the ring of the battle without a seam; switched on later, the ring starts at once. */
  async putar(nama, ulang) {
    const bab = this.bab, [a, b] = await Promise.all([this.s.muat(`laga/${nama}.mp3`), nama === 'gabung' && this.s.muat('laga/tema.mp3')]); if (!a || !this.on || this.tutup || this.bab !== bab) return; this.hentikan(0.25); const c = this.c, t = c.currentTime + 0.03, put = (buf, saat, akhir) => { const s = c.createBufferSource(); s.buffer = buf; if (akhir) { s.loop = true; s.loopEnd = Math.min(akhir, buf.duration); } s.connect(this.musik); s.start(saat); return s; }; this.main = [put(a, t, ulang && (nama === 'tiba' ? TIBA : PUTARAN))]; if (b) this.main.push(put(b, t + GABUNG, PUTARAN));
  }
  hentikan(lama = 0.35) { if (!this.main) return; const t = this.c.currentTime; for (const s of this.main) { s.disconnect(); const g = this.c.createGain(); g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + lama); s.connect(g).connect(this.musik); s.stop(t + lama + 0.05); } this.main = null; }
  async penutup(hasil) { this.bab = 'tamat'; if (!this.on || !this.g) return; this.hentikan(); const b = await this.s.muat(`laga/${STING[hasil]}.mp3`); if (!b || !this.on || this.tutup) return; const s = this.c.createBufferSource(); s.buffer = b; s.connect(this.musik); s.start(this.c.currentTime + 0.2); this.main = [s]; }
  async efek(nama, x, z, v = 1, laju = 1) { if (!this.on || !this.g || this.lembam) return; const b = await this.s.muat(`laga/${nama}.mp3`); if (!b || this.tutup || !this.on) return; const n = this.s.app.K.now, w = Math.min(1, v / (1 + Math.max(0, Math.hypot(x - n.x, z - n.z) - n.d) / 900)); if (w < 0.03) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; s.playbackRate.value = laju; g.gain.value = w; s.connect(g).connect(this.efekG); s.start(); }
  /** A sound held for `lama` seconds, such as a beam. */
  async dengung(nama, lama, laju = 1) { if (!this.on || !this.g) return; const b = await this.s.muat(`laga/${nama}.mp3`); if (!b || this.tutup || !this.on) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = laju; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.7, t + 0.08); g.gain.setValueAtTime(0.7, t + Math.max(0.1, lama - 0.2)); g.gain.linearRampToValueAtTime(0, t + lama); s.connect(g).connect(this.efekG); s.start(); s.stop(t + lama + 0.05); }
  atur(v) { this.on = v; try { localStorage.setItem(KUNCI, v ? 'nyala' : 'mati'); } catch { /* private window: the choice lasts until reload */ } if (v) { if (this.bab !== 'diam') { this.siap(); this.redam(); if (this.bab !== 'tamat') this.putar(this.bab === 'tiba' ? 'tiba' : 'tema', true); } } else this.hentikan(0.15); }
  /** Silent while the simulation is paused or the page is hidden. */
  jeda(v) { if (this.lembam !== v) { this.lembam = v; this.redam(); } }
  redam() { this.g?.gain.setTargetAtTime(this.lembam || document.hidden ? 0 : 1, this.c.currentTime, 0.06); }
  usai() { if (this.tutup) return; this.tutup = true; document.removeEventListener('visibilitychange', this.lihat); if (this.bangun) for (const e of ['pointerdown', 'keydown']) removeEventListener(e, this.bangun); if (!this.g) return; const t = this.c.currentTime; this.g.gain.cancelScheduledValues(t); this.g.gain.setTargetAtTime(0, t, this.bab === 'tamat' ? 1.2 : 0.2); setTimeout(() => { for (const s of this.main || []) try { s.stop(); } catch { /* never started */ } this.g.disconnect(); this.s.lepas(); }, this.bab === 'tamat' ? 5000 : 1200); }
}
