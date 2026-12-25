/** Street traffic around the camera, traffic lights and level crossings. No drawing here, so Node can test it. */
const LAJU = [16, 13, 11.5, 10.5, 9, 7.5, 6, 4.2], BOBOT = [5, 5, 6, 5, 3.4, 1.2, 0.55, 0.22];
const JENIS = { motor: [2, 1.12], ojol: [2, 1.08], mobil: [4.4, 1], sedan: [4.6, 1.02], pikap: [4.6, 0.92], truk: [7.2, 0.78], becak: [2.6, 0.33], andong: [5, 0.3], sepeda: [1.8, 1] };
/** Widths in metres, and how far slow vehicles keep from the left kerb. */
const LEBAR = { motor: 0.8, ojol: 0.8, sepeda: 0.6, becak: 1.1, andong: 1.6 }, TEPI = { sepeda: 0.5, becak: 0.8, andong: 1.1 }, KAUS = [0xc8453a, 0xe9e4d8, 0x2f7f78, 0x3d6fb0, 0xe6b53c, 0x37404f, 0x5b6f5a, 0xd96a2b];
const lebar = b => b.lb || (b.len > 3 ? 1.8 : 0.8);
const CAT = [0xe9e9e6, 0xe9e9e6, 0xc9ccd0, 0x9ea4aa, 0x2c2f33, 0x2c2f33, 0x7e1f22, 0x274a7a, 0x8a7d66, 0x3f5b52, 0xb8322c];
/** Share of the busiest hour, by hour. */
export const RAMAI = [0.1, 0.06, 0.05, 0.06, 0.14, 0.4, 0.85, 1, 0.86, 0.78, 0.78, 0.82, 0.86, 0.82, 0.8, 0.88, 1, 1, 0.9, 0.78, 0.66, 0.5, 0.32, 0.18];
export const ramai = jam => { const a = Math.floor(jam) % 24, f = jam - Math.floor(jam); return RAMAI[a] * (1 - f) + RAMAI[(a + 1) % 24] * f; };
const O = {}, O2 = {};

export class Lalin {
  constructor(peta, { seed = 7 } = {}) {
    let s = seed; this.rnd = () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const N = peta.simpul, q = 0.5; this.nx = i => N[i * 3] * q; this.nz = i => N[i * 3 + 1] * q; this.nama = peta.jalan; this.keluar = Array.from({ length: N.length / 3 }, () => []);
    this.E = peta.ruas.map(([a, b, k, w, ln, o, n, p, h, at], id) => { const P = [N[a * 3] * q, N[a * 3 + 1] * q, ...p.map(v => v * q), N[b * 3] * q, N[b * 3 + 1] * q], m = P.length / 2, S = [0]; for (let i = 1; i < m; i++) S.push(S[i - 1] + Math.hypot(P[i * 2] - P[i * 2 - 2], P[i * 2 + 1] - P[i * 2 - 1])); w /= 10; const wide = o ? w : w / 2; return { id, a, b, k, w, o, at: at || null, lawan: 0, tutupJam: false, n, P, S, L: S[m - 1], H: h ? h.map(v => v / 10) : null, lajur: Math.max(1, Math.floor(wide / 2.9)), stop: [null, null], lin: [[], []] }; });
    for (const e of this.E) { if (e.L < 0.5) continue; this.keluar[e.a].push([e, 0]); if (!e.o) this.keluar[e.b].push([e, 1]); }
    this.sel = new Map(); for (const e of this.E) { if (e.L < 14) continue; const k = `${Math.floor((e.P[0] + e.P.at(-2)) / 500)},${Math.floor((e.P[1] + e.P.at(-1)) / 500)}`; (this.sel.get(k) || this.sel.set(k, []).get(k)).push(e); }
    this.petak = new Map(); for (const e of this.E) for (const k of this.kunci(Math.min(e.P[0], e.P.at(-2), ...e.P.filter((v, i) => !(i & 1))), Math.min(...e.P.filter((v, i) => i & 1)), Math.max(...e.P.filter((v, i) => !(i & 1))), Math.max(...e.P.filter((v, i) => i & 1)))) (this.petak.get(k) || this.petak.set(k, []).get(k)).push(e);
    this.A = []; this.id = 0; this.sinyal(peta.sinyal || []); this.palang(peta.rel || [], peta.relTanjak); this.t = 0; this.halang = []; this.khusus = this.E.filter(e => e.at); this.aturJam(12);
  }
  /** Keys of the 100 m cells that a box touches. */
  kunci(x0, z0, x1, z1) { const o = []; for (let i = Math.floor(x0 / 100); i <= Math.floor(x1 / 100); i++) for (let j = Math.floor(z0 / 100); j <= Math.floor(z1 / 100); j++) o.push(i * 65536 + j); return o; }
  /** Lateral place of a lane, metres to the right of the centre line; traffic keeps left. */
  geser(e, j) { return e.o ? -e.w / 2 + (j + 0.5) * e.w / e.lajur : -e.w / 2 + (j + 0.5) * e.w / 2 / e.lajur; }
  titik(e, d, s, g, o) {
    const u = Math.max(0, Math.min(e.L, d ? e.L - s : s)), S = e.S, P = e.P; let i = 1; while (i < S.length - 1 && S[i] < u) i++; const l = S[i] - S[i - 1] || 1, f = (u - S[i - 1]) / l, sg = d ? -1 : 1, ux = (P[i * 2] - P[i * 2 - 2]) / l * sg, uz = (P[i * 2 + 1] - P[i * 2 - 1]) / l * sg;
    o.x = P[i * 2 - 2] + (P[i * 2] - P[i * 2 - 2]) * f - uz * g; o.z = P[i * 2 - 1] + (P[i * 2 + 1] - P[i * 2 - 1]) * f + ux * g; o.y = e.H ? e.H[i - 1] + (e.H[i] - e.H[i - 1]) * f : 0; o.ux = ux; o.uz = uz; return o;
  }
  dekatRuas(x, z, max) { let b = null; const list = new Set(this.kunci(x - max, z - max, x + max, z + max).flatMap(k => this.petak.get(k) || [])); for (const e of list) { for (let i = 1; i < e.S.length; i++) { const ax = e.P[i * 2 - 2], az = e.P[i * 2 - 1], ux = e.P[i * 2] - ax, uz = e.P[i * 2 + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))), d = Math.hypot(ax + ux * t - x, az + uz * t - z); if (d < max && (!b || d < b.d)) b = { e, d, s: e.S[i - 1] + (e.S[i] - e.S[i - 1]) * t }; } } return b; }

  masukKe(node) { if (!this.datang) { this.datang = this.keluar.map(() => []); for (const e of this.E) { this.datang[e.b].push([e, 0]); if (!e.o) this.datang[e.a].push([e, 1]); } } return this.datang[node]; }
  /** Groups the mapped signals into junctions. Every approach gets a green of its own, as at most junctions here. */
  sinyal(flat) {
    const p = []; for (let i = 0; i < flat.length; i += 2) p.push([flat[i], flat[i + 1], -1]); let n = 0; for (const a of p) { if (a[2] >= 0) continue; const st = [a]; a[2] = n; while (st.length) { const c = st.pop(); for (const b of p) if (b[2] < 0 && Math.hypot(b[0] - c[0], b[1] - c[1]) < 48) { b[2] = n; st.push(b); } } n++; }
    this.simpang = Array.from({ length: n }, (q, id) => ({ id, p: p.filter(a => a[2] === id), masuk: [] }));
    for (const S of this.simpang) {
      S.x = S.p.reduce((t, a) => t + a[0], 0) / S.p.length; S.z = S.p.reduce((t, a) => t + a[1], 0) / S.p.length; const add = (e, d, s) => { if (e.stop[d] || S.masuk.some(m => m.e === e && m.d === d)) return; const o = this.titik(e, d, s, 0, {}); S.masuk.push(e.stop[d] = { S, e, d, s, arah: Math.atan2(o.uz, o.ux), x: o.x, z: o.z, fase: 0 }); };
      for (const [x, z] of S.p) { const r = this.dekatRuas(x, z, 2.5); if (!r) continue; const { e, s } = r, end = s < 1.5 ? 0 : s > e.L - 1.5 ? 1 : -1; if (end >= 0) { const node = end ? e.b : e.a; for (const [f, g] of this.masukKe(node)) if (f.L >= 9) add(f, g, Math.max(f.L * 0.4, f.L - 9)); } else for (const d of e.o ? [0] : [0, 1]) { const o = this.titik(e, d, d ? e.L - s : s, 0, {}); if (S.p.length < 2 || o.ux * (S.x - x) + o.uz * (S.z - z) > 0) add(e, d, d ? e.L - s : s); } }
      const m = S.masuk.sort((a, b) => a.arah - b.arah); let f = -1, last = -9; for (const a of m) { if (a.arah - last > 0.7) f++; last = a.arah; a.fase = f; } if (f > 0 && m[0].arah + 6.283 - m.at(-1).arah < 0.7) for (const a of m) if (a.fase === f) a.fase = 0; S.fase = Math.max(1, new Set(m.map(a => a.fase)).size); S.hijau = S.fase > 3 ? 21 : S.fase > 2 ? 24 : 28; S.siklus = S.fase * (S.hijau + 5); S.mulai = (S.x * 7 + S.z * 13) % S.siklus;
      const names = []; for (const a of m) { const n = this.nama[a.e.n]; if (n && !names.includes(n)) names.push(n); } S.nama = names.slice(0, 2).map(n => n.replace(/^Jalan /, 'Jl. ')).join(' – ') || 'Simpang'; S.besar = Math.min(...m.map(a => a.e.k), 9);
    }
    this.simpang = this.simpang.filter(S => S.masuk.length > 1);
  }
  /** Signal pole of an approach: foot at the left kerb, unit vector of travel, and the two lamp heads as [x, y, z]. */
  tiang(a) { const { e, d } = a, w = e.w / 2, o = this.titik(e, d, Math.min(e.L, a.s + 0.6), 0, {}), g = -(w + 0.75), l = Math.min(4.2, w * 0.75 + 0.9), P = k => [o.x - o.uz * k, o.z + o.ux * k], [x, z] = P(g), [ax, az] = P(g + l); return { x, z, y: o.y, ux: o.ux, uz: o.uz, lengan: l, kepala: [[x, o.y + 2.7, z], [ax, o.y + 5.15, az]] }; }
  /** Lamp of an approach: { w: 'hijau' | 'kuning' | 'merah', sisa: seconds }. */
  lampu(a, t = this.t) { const S = a.S, L = S.hijau + 5, u = ((t + S.mulai) % S.siklus + S.siklus) % S.siklus, v = (u - a.fase * L + S.siklus) % S.siklus; return v < S.hijau ? { w: 'hijau', sisa: S.hijau - v } : v < S.hijau + 3 ? { w: 'kuning', sisa: S.hijau + 3 - v } : { w: 'merah', sisa: S.siklus - v }; }
  /** Places where a street crosses the railway at the same level. */
  palang(rel, tanjak) {
    this.lintas = []; const seg = []; for (const p of rel) for (let i = 2; i < p.length; i += 2) seg.push([p[i - 2], p[i - 1], p[i], p[i + 1]]);
    const near = new Map(); for (const q of seg) for (const k of this.kunci(Math.min(q[0], q[2]), Math.min(q[1], q[3]), Math.max(q[0], q[2]), Math.max(q[1], q[3]))) for (const e of this.petak.get(k) || []) (near.get(e) || near.set(e, new Set()).get(e)).add(q);
    for (const [e, list] of near) { if (e.H) continue; for (let i = 1; i < e.S.length; i++) { const ax = e.P[i * 2 - 2], az = e.P[i * 2 - 1], bx = e.P[i * 2], bz = e.P[i * 2 + 1]; for (const [cx, cz, dx, dz] of list) { if (Math.max(cx, dx) < Math.min(ax, bx) || Math.min(cx, dx) > Math.max(ax, bx) || Math.max(cz, dz) < Math.min(az, bz) || Math.min(cz, dz) > Math.max(az, bz)) continue; const D = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx); if (Math.abs(D) < 1e-6) continue; const t = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / D, u = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / D; if (t < 0 || t > 1 || u < 0 || u > 1) continue; const x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (tanjak?.some(r => x > r.from && x < r.to)) continue; let g = this.lintas.find(q => Math.hypot(q.x - x, q.z - z) < 40); if (!g) this.lintas.push(g = { x, z, e: new Map(), tutup: false, nama: this.nama[e.n] }); const s = e.S[i - 1] + (e.S[i] - e.S[i - 1]) * t, o = g.e.get(e) || [1e9, -1e9]; g.e.set(e, [Math.min(o[0], s), Math.max(o[1], s)]); g.nama ||= this.nama[e.n]; } } }
    for (const g of this.lintas) for (const e of g.e.keys()) (e.lintas ||= []).push(g);
  }

  /** Closes streets by name to motor vehicles; pedicabs and horse carts may stay. */
  aturTutup(re) { this.adaTutup = !!re; for (const e of this.E) e.tutup = !!re && re.test(this.nama[e.n] || ''); }
  /** Street rules that depend on the hour: one-way for some hours or for cars only, and streets without motor vehicles in the evening. */
  aturJam(jam) {
    jam = (jam % 24 + 24) % 24; const m = Math.floor(jam * 12); if (m === this.menit) return; this.menit = m; const dalam = J => J.some(([a, b]) => (a <= b ? jam >= a && jam < b : jam >= a || jam < b));
    for (const e of this.khusus) { const A = e.at, satu = A.a && (A.on ? dalam(A.on) : A.off ? !dalam(A.off) : true); e.lawan = satu ? (A.m ? 1 : 2) : 0; e.tutupJam = !!A.tutup && dalam(A.tutup); }
    this.sepedaan = jam > 5 && jam < 8.5 ? 0.13 : jam > 15.5 && jam < 18 ? 0.08 : jam > 20 || jam < 4.5 ? 0.015 : 0.045; this.malamBebas = this.khusus.some(e => e.tutupJam && /Malioboro/.test(this.nama[e.n]));
  }
  /** May this kind of vehicle use the street in direction d now? lawan: 1 bars cars from driving against it, 2 bars all but pedicabs and carts. */
  boleh(e, j, d = 0) { const pelan = j === 'becak' || j === 'andong'; return !e.putus && (pelan || j === 'sepeda' || !(e.tutup || e.tutupJam)) && !(d && e.lawan && !pelan && (e.lawan > 1 || !/motor|ojol|sepeda/.test(j))); }
  /** Cuts the streets inside a circle, for example in a crater. */
  putuskan(x, z, r) { for (const e of this.E) for (let i = 0; i < e.P.length; i += 2) if (Math.hypot(e.P[i] - x, e.P[i + 1] - z) < r) { e.putus = true; break; } }
  sambung() { for (const e of this.E) e.putus = false; }
  /** Takes the vehicles inside a circle off the street and returns them. */
  buang(x, z, r) { const o = this.A.filter(b => Math.hypot(b.x - x, b.z - z) < r); if (!o.length) return o; for (const b of o) { const l = b.e.lin[b.d], i = l.indexOf(b); if (i >= 0) l.splice(i, 1); } const s = new Set(o); this.A = this.A.filter(b => !s.has(b)); return o; }

  /** A street that leads nowhere else: few vehicles go in, so they do not queue to turn round. */
  buntu(e, d) { return !this.keluar[d ? e.a : e.b].some(([f]) => f !== e); }
  pilih(e, d, j) { // next street: prefer going on, larger streets and streets that are not full
    const node = d ? e.a : e.b; let c = this.keluar[node].filter(([f]) => f !== e); if (!c.length) return e.o || !this.boleh(e, j, 1 - d) ? null : [e, 1 - d]; { const b = c.filter(([f, g]) => this.boleh(f, j, g)); if (b.length) c = b; } if (c.length === 1) return c[0]; const o = this.titik(e, d, e.L, 0, O), ux = o.ux, uz = o.uz; let sum = 0; const w = c.map(([f, g]) => { const q = this.titik(f, g, 0, 0, O2), cos = ux * q.ux + uz * q.uz, v = BOBOT[f.k] * (cos > 0.8 ? 3 : cos > -0.5 ? 1 : 0.05) * (f.k > e.k + 1 ? 0.25 : 1) / (1 + 40 * (f.lin[g].length / (f.L * f.lajur / 6 + 1)) ** 2) * (this.boleh(f, j, g) ? 1 : 1e-4) * (this.buntu(f, g) ? 0.03 : 1); sum += v; return v; }); let r = this.rnd() * sum; for (let i = 0; i < c.length; i++) if ((r -= w[i]) <= 0) return c[i]; return c.at(-1);
  }
  lahir(cx, cz, R, tampak) {
    const a = this.rnd() * 6.283, r = Math.sqrt(this.rnd()) * R, k = `${Math.floor((cx + Math.cos(a) * r) / 250)},${Math.floor((cz + Math.sin(a) * r) / 250)}`, l = this.sel.get(k); if (!l) return; let e = l[Math.floor(this.rnd() * l.length)]; for (let i = 0; i < 3; i++) { const f = l[Math.floor(this.rnd() * l.length)]; if (BOBOT[f.k] * f.L > BOBOT[e.k] * e.L * (0.5 + this.rnd())) e = f; } if (this.rnd() * 3 > BOBOT[e.k]) return;
    const d = e.o ? 0 : this.rnd() < 0.5 ? 0 : 1, s = this.rnd() * (e.L - 6) + 3, o = this.titik(e, d, s, 0, {}); if (tampak && tampak(o.x, o.z)) return; const pusat = this.wisata && Math.hypot(o.x - this.wisata[0], o.z - this.wisata[1]) < this.wisata[2], q = this.rnd(), j = e.k > 1 && this.rnd() < this.sepedaan ? 'sepeda' : pusat && q < 0.1 ? 'becak' : pusat && q < 0.13 ? 'andong' : q < 0.56 ? 'motor' : q < 0.66 ? 'ojol' : q < 0.85 ? 'mobil' : q < 0.94 ? 'sedan' : q < 0.98 || e.k > 5 ? 'pikap' : 'truk';
    if (!this.boleh(e, j, d) || e.k > 6 && !/motor|ojol|becak|sepeda/.test(j)) return; if (e.lin[d].length > e.L * e.lajur / 22) return; const kecil = /motor|ojol/.test(j), lane = /becak|andong|sepeda|truk/.test(j) ? 0 : Math.floor(this.rnd() * e.lajur), len = JENIS[j][0]; if (e.lin[d].some(b => Math.abs(b.s - s) < (len + b.len) / 2 + 3)) return;
    const b = { id: ++this.id, j, len, lb: LEBAR[j] || 1.8, tepi: TEPI[j] || 0, sendiri: j === 'sepeda' ? 3.4 + this.rnd() * 1.9 : 0, hindar: 0, miring: 0, f: JENIS[j][1] * (0.9 + this.rnd() * 0.2), e, d, s, lane, jit: kecil ? (this.rnd() - 0.5) * 1.7 : 0, v: 4, next: null, prev: null, r: 0, rp: 0, tunggu: 0, umur: 90 + this.rnd() * 240, warna: j === 'sepeda' ? KAUS[Math.floor(this.rnd() * KAUS.length)] : j === 'becak' ? [0xc6362e, 0x2f6fb0, 0x3f8a4e, 0xd9a12c][Math.floor(this.rnd() * 4)] : j === 'ojol' ? 0x6d7d8c : CAT[Math.floor(this.rnd() * CAT.length)], x: o.x, y: o.y, z: o.z, ry: Math.atan2(-o.uz, o.ux) }; b.lalu = []; this.depan(b); this.sudut(b); this.A.push(b); e.lin[d].push(b);
  }
  /** Keeps the next four streets of a vehicle decided, so it can see queues beyond short pieces of street. */
  depan(b) { while (b.lalu.length < 4) { const [e, d] = b.lalu.at(-1) || [b.e, b.d], q = this.pilih(e, d, b.j); if (!q) break; b.lalu.push(q); } b.next = b.lalu[0] || null; }
  sudut(b) { b.r = b.next ? Math.min(7, b.e.L / 2, b.next[0].L / 2) : 0; b.belok = 1; if (b.next) { const p = this.titik(b.e, b.d, b.e.L, 0, O), ux = p.ux, uz = p.uz, q = this.titik(b.next[0], b.next[1], 0, 0, O2); b.belok = ux * q.ux + uz * q.uz; } }
  /** Lateral place of a vehicle: slow ones keep to the left kerb. */
  lat0(e, b) { return b.tepi ? Math.max(-e.w / 2 + 0.3, Math.min(e.o ? 0 : -0.35, -e.w / 2 + b.tepi)) : Math.max(e.o ? -e.w / 2 + 0.5 : Math.min(-e.w / 2 + 0.5, -b.lb / 2 - 0.1), Math.min(e.o ? e.w / 2 - 0.5 : -b.lb / 2 - 0.1, this.geser(e, Math.min(b.lane, e.lajur - 1)) + b.jit)); }
  /** The same with the way it moves over to pass a slow one. */
  lat(e, b) { const g = this.lat0(e, b); return b.hindar ? Math.max(g, Math.min(e.w / 2 - b.lb / 2, g + b.hindar)) : g; }
  /** Metres to move right to pass slow vehicles just ahead or alongside; 0 when there is no room or somebody comes the other way. */
  elak(b, v0) {
    const { e, d } = b, l = e.lin[d]; let p = 0, sisi = false; const lihat = (f, g, c, jarak) => { if (!c.tepi || c === b || (c.ingin ?? 9) > v0 * 0.85) return; p = Math.max(p, this.lat0(f, c) + (c.lb + b.lb) / 2 + 0.3 - this.lat0(f, b)); if (Math.abs(jarak) < (b.len + c.len) / 2 + 0.6) sisi = true; }, near = 9 + b.v * 1.8;
    for (const c of l) { const q = c.s - b.s; if (q > -(b.len + c.len) / 2 - 0.8 && q < near) lihat(e, d, c, q); } if (b.next && e.L - b.s < near) { const [f, g] = b.next; for (const c of f.lin[g]) if (e.L - b.s + c.s < near) lihat(f, g, c, 99); }
    if (p <= 0) return 0; const g = this.lat0(e, b) + p; if (g > e.w / 2 - b.lb / 2) return sisi ? b.hindar : 0; if (!e.o && g > -b.lb / 2 - 0.05 && !sisi) { if (g > b.lb / 2 + 0.3 || e.L - b.s < 14) return 0; const h = b.v * 4 + 30; for (const c of e.lin[1 - d]) { const q = e.L - c.s - b.s; if (q > -4 && q < h && -this.lat(e, c) - c.lb / 2 < g + b.lb / 2 + 0.25) return 0; } } return p;
  }
  /** Pose with rounded corners. */
  pose(b) {
    const { e, d, s } = b; let P, Q, t; if (b.next && s > e.L - b.r) { P = this.titik(e, d, e.L - b.r, this.lat(e, b), O); Q = this.titik(b.next[0], b.next[1], b.r, this.lat(b.next[0], b), O2); t = (s - e.L + b.r) / (2 * b.r || 1); } else if (b.prev && s < b.rp) { P = this.titik(b.prev[0], b.prev[1], b.prev[0].L - b.rp, this.lat(b.prev[0], b), O); Q = this.titik(e, d, b.rp, this.lat(e, b), O2); t = 0.5 + s / (2 * b.rp || 1); } else { const o = this.titik(e, d, s, this.lat(e, b), O); b.x = o.x; b.y = o.y; b.z = o.z; b.ux = o.ux; b.uz = o.uz; b.ry = Math.atan2(-o.uz, o.ux); return; }
    const l = Math.hypot(Q.x - P.x, Q.z - P.z) * 0.5, cx = (P.x + P.ux * l + Q.x - Q.ux * l) / 2, cz = (P.z + P.uz * l + Q.z - Q.uz * l) / 2, u = 1 - t; b.x = u * u * P.x + 2 * u * t * cx + t * t * Q.x; b.z = u * u * P.z + 2 * u * t * cz + t * t * Q.z; b.y = P.y * u + Q.y * t; const dx = u * (cx - P.x) + t * (Q.x - cx), dz = u * (cz - P.z) + t * (Q.z - cz), m = Math.hypot(dx, dz); if (m > 0.01) { b.ux = dx / m; b.uz = dz / m; b.ry = Math.atan2(-dz, dx); }
  }
  /** One step. `pusat`: circles [x, z, radius] that have traffic; `halang`: buses as { x, z, ux, uz, len, v }. */
  langkah(dt, t, pusat, want, tampak, halang = []) {
    this.t = t; this.aturJam(t / 3600); for (let i = 0; i < 24 && this.A.length < want; i++) { const p = pusat[i % pusat.length]; this.lahir(p[0], p[1], p[2], this.A.length > want * 0.5 ? tampak : null); }
    const grid = new Map(), key = (x, z) => Math.floor(x / 12) * 65536 + Math.floor(z / 12), put = q => { const k = key(q.x, q.z), l = grid.get(k); if (l) l.push(q); else grid.set(k, [q]); }; for (const b of this.A) put(b); for (const h of halang) put(h);
    for (const e of this.kena || []) for (const l of e.lin) if (l.length > 1) l.sort((a, b) => a.s - b.s);
    const kena = new Set(), dead = new Set(); this.macet = 0;
    for (const b of this.A) {
      const { e, d } = b, line = e.lin[d], wb = b.lb; let v0 = b.sendiri || LAJU[e.k] * b.f, gap = 200, vl = 99, merah = false, base = -b.s, f = e, g = d, from = line.indexOf(b) + 1;
      // Along the streets it is going to take: vehicles in its lane, red lights and closed crossings
      for (let n = 0; n < 5; n++) {
        const mine = this.lat(f, b), l = f.lin[g]; for (let k = from; k < l.length; k++) { const c = l[k]; if (c === b || Math.abs(this.lat(f, c) - mine) > (wb + c.lb) / 2 + 0.15) continue; const q = base + c.s - (c.len + b.len) / 2; if (q < gap) { gap = q; vl = c.v; } break; }
        const st = f.stop[g]; if (st && base + st.s > -0.5) { const q = base + st.s - b.len / 2; if (q < gap && q > -1.5) { const w = this.lampu(st, t).w; if (w === 'merah' || (w === 'kuning' && q > b.v * 1.6)) { gap = Math.max(0, q); vl = 0; merah = true; } } }
        if (f.lintas) for (const x of f.lintas) if (x.tutup) { const q = x.e.get(f), w = base + (g ? f.L - q[1] : q[0]) - 5 - b.len / 2; if (w > -3 && w < gap) { gap = Math.max(0, w); vl = 0; merah = true; } }
        base += f.L; if (base > 45 || base > gap + 8 || !b.lalu[n]) break; [f, g] = b.lalu[n]; from = 0;
      }
      b.ingin = v0; const left = e.L - b.s; if (b.belok < 0.75 && left < 22) v0 = Math.min(v0, 3.2 + left * 0.35); if (!b.next && left < 20) dead.add(b);
      // Others whose path crosses or joins just ahead: the smaller street gives way, and nobody waits for ever
      if (b.ux !== undefined && gap > 1 && b.tunggu < 1.5) for (let gx = -1; gx <= 1; gx++) for (let gz = -1; gz <= 1; gz++) { const l = grid.get(key(b.x + gx * 12, b.z + gz * 12)); if (l) for (const c of l) {
        if (c === b || (c.e === e && c.d === d) || c.y - b.y > 3 || b.lalu.some(q => q[0] === c.e && q[1] === c.d)) continue; const dx = c.x - b.x, dz = c.z - b.z, far = dx * b.ux + dz * b.uz; if (far < 0.5 || far > 11) continue; const side = Math.abs(dx * b.uz - dz * b.ux), same = c.ux * b.ux + c.uz * b.uz, wc = lebar(c); if (same < -0.7) continue; const cross = same <= 0.7; if (side > (cross ? c.len / 2 + wb / 2 : (wb + wc) / 2) + 0.15) continue;
        if (c.id !== undefined && c.tunggu < 1.5) { const atas = e.k !== c.e.k ? e.k < c.e.k : b.id < c.id; if (atas && (cross ? c.v < 4 : far < b.len)) continue; } const q = far - (b.len + (cross ? wc : c.len)) / 2 - 0.5; if (q < gap) { gap = Math.max(0, q); vl = cross ? 0 : c.v; } } }
      const geser = b.tepi && b.j !== 'sepeda' ? 0 : this.elak(b, v0) - b.hindar, laju = Math.min(1.4, 0.15 + b.v * 0.4), dg = Math.max(-laju * dt, Math.min(laju * dt, geser)); b.hindar += dg; if (Math.abs(b.hindar) < 0.01) b.hindar = 0;
      const s0 = b.len > 3 ? 1.8 : 1, want2 = s0 + Math.max(0, b.v * 1.1 + b.v * (b.v - Math.min(vl, 30)) / 4.4), acc = 1.9 * (1 - (b.v / v0) ** 4 - (gap < 150 ? (want2 / Math.max(0.3, gap)) ** 2 : 0)); b.v = Math.max(0, b.v + Math.max(-7, acc) * dt); if (gap < 0.25) b.v = 0; b.merah = merah; b.tunggu = b.v < 0.4 ? b.tunggu + dt : 0; if (b.v < 1) this.macet++; b.s += Math.min(b.v * dt, Math.max(0, gap - 0.1));
      if (b.s >= e.L) { line.splice(line.indexOf(b), 1); if (!b.next) { dead.add(b); continue; } b.s -= e.L; b.prev = [e, d]; b.rp = b.r; [b.e, b.d] = b.next; b.lalu.shift(); if (b.lane >= b.e.lajur) b.lane = b.e.lajur - 1; else if (b.e.lajur > e.lajur && b.len < 6) b.lane = Math.floor(this.rnd() * b.e.lajur); this.depan(b); this.sudut(b); b.s = Math.min(b.s, b.e.L * 0.9); b.e.lin[b.d].unshift(b); }
      if (b.e.putus || (b.e.tutup || b.e.tutupJam || b.e.lawan && b.d) && !this.boleh(b.e, b.j, b.d) && !tampak?.(b.x, b.z)) dead.add(b); kena.add(b.e); const ry0 = b.ry; this.pose(b); if (dg) b.ry -= Math.atan2(dg / dt, Math.max(2.5, b.v)); if (b.lb < 1) { const r = Math.atan2(Math.sin(b.ry - ry0), Math.cos(b.ry - ry0)) / dt, m = Math.max(-0.5, Math.min(0.5, -Math.atan(b.v * r / 9.8))); b.miring += (m - b.miring) * (1 - Math.exp(-dt * 6)); } b.umur -= dt; let far = 9; for (const p of pusat) far = Math.min(far, Math.hypot(b.x - p[0], b.z - p[1]) / p[2]); if (far > 1.25 || b.tunggu > (b.merah ? 170 : 60) || b.umur < 0 && !tampak?.(b.x, b.z) || this.A.length - dead.size > want + 30 && far > 0.6) dead.add(b);
    }
    if (dead.size) { for (const b of dead) { const l = b.e.lin[b.d], i = l.indexOf(b); if (i >= 0) l.splice(i, 1); } this.A = this.A.filter(b => !dead.has(b)); } this.kena = kena;
  }
  /** Vehicles waiting at each approach of a junction. */
  antrean(S) { return S.masuk.map(m => m.e.lin[m.d].filter(b => b.v < 1.2 && b.s < m.s + 2 && b.s > m.s - 90).length); }
  kosongkan() { for (const b of this.A) b.e.lin[b.d].length = 0; this.A = []; }
}
