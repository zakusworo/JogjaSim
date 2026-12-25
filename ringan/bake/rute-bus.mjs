/**
 * Bus lines that obey the direction of every street. OpenStreetMap lists the streets and stops of a line, but often not in
 * travel order, so the order is found again: the shortest round trip past all stops, with each stop on the left of travel.
 */
const KX = 110290, KZ = 110594, jarak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** 1 along the way, -1 against it, 0 both, for a bus. */
export const satuArah = t => (/^no$/.test(t['oneway:bus'] || t['oneway:psv'] || '') || /opposite/.test(t.busway || '') ? 0 : t.oneway === '-1' ? -1 : /^(yes|1|true)$/.test(t.oneway || '') || /roundabout|circular/.test(t.junction || '') || t.highway === 'motorway' ? 1 : 0);

class Antrean {
  constructor() { this.h = []; }
  push(c, v) { const h = this.h; let i = h.length; h.push(0); while (i) { const p = (i - 1) >> 1; if (h[p][0] <= c) break; h[i] = h[p]; i = p; } h[i] = [c, v]; }
  pop() { const h = this.h, r = h[0], e = h.pop(); if (h.length) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= h.length) break; if (k + 1 < h.length && h[k + 1][0] < h[k][0]) k++; if (h[k][0] >= e[0]) break; h[i] = h[k]; i = k; } h[i] = e; } return r; }
}

/** Directed pieces of street between joints. */
function jaringan(ways, N) {
  const deg = new Map(), A = [], keluar = new Map(), sel = new Map(), kunci = (x, z) => Math.floor(x / 60) * 100003 + Math.floor(z / 60);
  for (const w of ways) w.nodes.forEach((n, i) => deg.set(n, (deg.get(n) || 0) + (i && i < w.nodes.length - 1 ? 1 : 2)));
  const tambah = (n, w, lawan = false) => { const a = { id: A.length, n, w: w.id, lawan, L: n.reduce((t, q, k) => t + (k ? jarak(N.get(q), N.get(n[k - 1])) : 0), 0), dari: n[0], ke: n.at(-1), balik: -1 }; A.push(a); (keluar.get(a.dari) || keluar.set(a.dari, []).get(a.dari)).push(a); return a; };
  for (const w of ways) { const o = satuArah(w.tags), ns = w.nodes.filter(n => N.has(n)); let c = ns.slice(0, 1); for (let i = 1; i < ns.length; i++) { c.push(ns[i]); if (deg.get(ns[i]) > 1 || i === ns.length - 1) { const f = tambah(c, w, o < 0), g = tambah(c.slice().reverse(), w, o > 0); if (!o) { f.balik = g.id; g.balik = f.id; } c = [ns[i]]; } } }
  for (const a of A) { const s = new Set(); for (let i = 1; i < a.n.length; i++) { const p = N.get(a.n[i - 1]), q = N.get(a.n[i]), l = jarak(p, q) || 1; for (let t = 0; t <= l; t += 30) s.add(kunci(p[0] + (q[0] - p[0]) * t / l, p[1] + (q[1] - p[1]) * t / l)); s.add(kunci(...q)); } for (const k of s) (sel.get(k) || sel.set(k, []).get(k)).push(a); }
  /** Foot of a point on a piece: distance, place along it, and whether the point lies left of travel. */
  const kaki = (a, x, z) => { let b = null, s = 0; for (let i = 1; i < a.n.length; i++) { const p = N.get(a.n[i - 1]), q = N.get(a.n[i]), ux = q[0] - p[0], uz = q[1] - p[1], l = Math.hypot(ux, uz) || 1e-6, t = Math.max(0, Math.min(1, ((x - p[0]) * ux + (z - p[1]) * uz) / l / l)), e = Math.hypot(p[0] + ux * t - x, p[1] + uz * t - z); if (!b || e < b.e) b = { a, e, s: s + l * t, kiri: ux * (z - p[1]) - uz * (x - p[0]) > 0 }; s += l; } return b; };
  const dekat = ([x, z]) => { const o = new Set(); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const a of sel.get(kunci(x + i * 60, z + j * 60)) || []) o.add(a); return [...o].map(a => kaki(a, x, z)).filter(k => k.e < 45); };
  return { A, keluar, dekat };
}

/** One line as a closed trip. `halte`: { p, nm, pf } with pf for a platform beside the street. */
function putaran(G, R, halte, awal, izin) {
  const { A } = G, boleh = a => !a.lawan || (izin && R.has(a.w)), keluar = new Map([...G.keluar].map(([k, l]) => [k, l.filter(boleh)])), berat = a => a.L * (R.has(a.w) ? 1 : 3) * (a.lawan ? 8 : 1); // streets that the line does not list count three times
  for (const q of halte) { q.C = G.dekat(q.p).filter(k => !k.a.lawan).map(k => ({ ...k, m: k.e + (q.pf && !k.kiri ? 45 : 0) + (R.has(k.a.w) ? 0 : 30) })).sort((a, b) => a.m - b.m); q.C = q.C.filter(k => k.m < q.C[0].m + (q.pf ? 12 : 25)).slice(0, 3); }
  const S = halte.filter(q => q.C.length), n = S.length, tujuan = [...new Set(S.flatMap(q => q.C.map(c => c.a.id)))];
  const cari = src => { const D = new Float64Array(A.length).fill(1e9), F = new Int32Array(A.length).fill(-1), T = new Antrean(), belum = new Set(tujuan); D[src] = 0; T.push(0, src); while (T.h.length && belum.size) { const [c, u] = T.pop(); if (c > D[u]) continue; belum.delete(u); if (c > 45000) break; const O = keluar.get(A[u].ke) || []; for (const b of O) { const k = c + (u === src ? 0 : berat(A[u])) + (b.id === A[u].balik ? (O.length === 1 ? 80 : 900) : 0); if (k < D[b.id]) { D[b.id] = k; F[b.id] = u; T.push(k, b.id); } } } return { D, F }; };
  const J = new Map(tujuan.map(g => [g, cari(g)]));
  const biaya = (p, q) => (p.a.id === q.a.id ? (q.s > p.s + 1 ? q.s - p.s : 3000 + Math.min(...(keluar.get(p.a.ke) || []).map(b => J.get(p.a.id).D[b.id]), 1e9)) : berat(p.a) * (1 - p.s / p.a.L) + J.get(p.a.id).D[q.a.id] + q.s * (R.has(q.a.w) ? 1 : 3));
  const M = S.map(p => Float64Array.from(S, q => (p === q ? 0 : biaya(p.C[0], q.C[0]) + (p.C[0].m + q.C[0].m) / 2))), total = o => o.reduce((t, q, i) => t + M[q][o[(i + 1) % n]], 0);
  // Moves runs of stops to a better place until nothing improves; runs keep their direction, because streets do
  const rapikan = o => { for (let baik = true; baik;) { baik = false; for (let i = 0; i < n; i++) for (let l = 1; l <= Math.min(12, n - 2); l++) { const x = o.slice(i).concat(o.slice(0, i)), seg = x.slice(0, l), sisa = x.slice(l), m = sisa.length, buang = M[sisa[m - 1]][seg[0]] + M[seg[l - 1]][sisa[0]] - M[sisa[m - 1]][sisa[0]]; let bj = -1, bg = -1e-6; for (let j = 0; j < m - 1; j++) { const g = M[sisa[j]][seg[0]] + M[seg[l - 1]][sisa[j + 1]] - M[sisa[j]][sisa[j + 1]] - buang; if (g < bg) { bg = g; bj = j; } } if (bj >= 0) { o = sisa.slice(0, bj + 1).concat(seg, sisa.slice(bj + 1)); baik = true; } } } return [total(o), o]; };
  let z = 12345; const acak = k => { z = Math.imul(z ^ (z >>> 15), 1 | z) + 0x6d2b79f5 | 0; return ((z ^ (z >>> 14)) >>> 0) % k; };
  let best = rapikan(S.map((q, i) => i)); for (let s0 = 0; s0 < n; s0 += Math.ceil(n / 12)) { const o = [s0], left = new Set(S.keys()); left.delete(s0); while (left.size) { let k = -1; for (const j of left) if (k < 0 || M[o.at(-1)][j] < M[o.at(-1)][k]) k = j; o.push(k); left.delete(k); } const e = rapikan(o); if (e[0] < best[0]) best = e; }
  for (let it = 0; it < 400 && n > 7; it++) { const [a, b, c] = [1 + acak(n - 1), 1 + acak(n - 1), 1 + acak(n - 1)].sort((x, y) => x - y); if (a === b || b === c) continue; const o = best[1], e = rapikan([...o.slice(0, a), ...o.slice(b, c), ...o.slice(a, b), ...o.slice(c)]); if (e[0] < best[0] - 1e-6) best = e; }
  let o = best[1]; { const i = o.findIndex(k => awal(S[k])); if (i > 0) o = o.slice(i).concat(o.slice(0, i)); }
  // With the order known, choose again which carriageway serves each stop
  const pilih = S[o[0]].C.map((c0, i0) => { let D = S[o[0]].C.map((c, i) => (i === i0 ? c.m : 1e12)); const P = []; for (let i = 1; i <= n; i++) { const p = S[o[i - 1]].C, q = S[o[i % n]].C, E = q.map(() => 1e12), B = q.map(() => 0); q.forEach((c, j) => { if (i === n && j !== i0) return; p.forEach((e, k) => { const v = D[k] + biaya(e, c) + c.m; if (v < E[j]) { E[j] = v; B[j] = k; } }); }); D = E; P.push(B); } const pick = [i0]; let k = i0; for (let i = n - 1; i >= 0; i--) { k = P[i][k]; pick.unshift(k); } return [D[i0], pick]; }).sort((a, b) => a[0] - b[0])[0][1];
  const kaki = o.map((k, i) => S[k].C[pilih[i]]), ruas = [kaki[0].a.id], tempat = [0], putus = [], putarBalik = [];
  for (let i = 0; i < n; i++) {
    const p = kaki[i], q = kaki[(i + 1) % n], { D, F } = J.get(p.a.id); if (!(p.a.id === q.a.id && q.s > p.s)) { if (D[q.a.id] > 1e8) { putus.push(i); ruas.push(q.a.id); } else { const l = [q.a.id]; while (l[0] !== p.a.id && F[l[0]] >= 0) l.unshift(F[l[0]]); for (const id of l.slice(1)) { if (id === A[ruas.at(-1)].balik && keluar.get(A[id].dari).length > 1) putarBalik.push(i); ruas.push(id); } } } if (i < n - 1) tempat.push(ruas.length - 1);
  }
  if (ruas.length > 2 && ruas.at(-1) === ruas[0]) ruas.pop(); // the trip ends where it began
  return { S, o, kaki, ruas, tempat, putus, putarBalik, hemat: i => M[o[(i + n - 1) % n]][o[i]] + M[o[i]][o[(i + 1) % n]] - M[o[(i + n - 1) % n]][o[(i + 1) % n]] };
}

/** All bus relations of an Overpass answer as { id, tags, km, titik: [[lon, lat], ...], henti: [[metres, name], ...] }. */
export function ruteBus(d) {
  const N = new Map(), nama = new Map(), W = new Map(); for (const e of d.elements) { if (e.type === 'node') { N.set(e.id, [e.lon * KX, e.lat * KZ]); if (e.tags) nama.set(e.id, e.tags); } if (e.type === 'way') W.set(e.id, e); }
  const rel = d.elements.filter(e => e.type === 'relation' && e.tags.route === 'bus'), milik = new Set(rel.flatMap(r => r.members.filter(m => m.type === 'way').map(m => m.ref)));
  if (![...W.values()].some(w => w.tags?.oneway)) throw new Error('the answer has no street tags, so directions are unknown: ask for the ways with "out body"');
  const G = jaringan([...W.values()].filter(w => w.tags?.highway && !/platform|footway|path|steps|pedestrian|construction|cycleway|track/.test(w.tags.highway) && (milik.has(w.id) || !/^(no|private)$/.test(w.tags.access || ''))), N), out = [];
  for (const r of rel) {
    const R = new Set(r.members.filter(m => m.type === 'way').map(m => m.ref)); let st = r.members.filter(m => m.type === 'node' && /platform|stop/.test(m.role || '') && N.has(m.ref)).map(m => ({ id: m.ref, pf: /platform/.test(m.role), p: N.get(m.ref), nm: (nama.get(m.ref)?.name || '').trim() }));
    st = st.filter((q, i) => st.findIndex(o => o.id === q.id) === i); st = st.filter(q => q.pf || !st.some(o => o.pf && jarak(o.p, q.p) < 45)); if (st.length < 3) continue;
    const kata = (r.tags.from || '').toLowerCase().split(/\W+/).filter(k => k.length > 4 && k !== 'terminal'), awal = q => kata.length && kata.every(k => q.nm.toLowerCase().replace('condong catur', 'condongcatur').includes(k)); let v, izin = false; const buang = [];
    for (;;) { // a stop that only a U-turn or streets of no bus line can reach is out of date in the map
      v = putaran(G, R, st, awal, izin); if (v.putus.length && !izin) { izin = true; continue; } // the map lists streets against their own one-way tag
      const n = v.o.length; let k = -1, h = 1700; for (let i = 0; i < n; i++) { const jauh = !R.has(v.kaki[i].a.w) || v.putarBalik.some(q => q === i || (q + 1) % n === i); if (jauh && v.hemat(i) > h) { h = v.hemat(i); k = i; } } if (k < 0 || buang.length > 5) break; const q = v.S[v.o[k]]; buang.push(q.nm); st = st.filter(s => s !== q);
    }
    const id = [], mulai = []; let km = 0, daftar = 0, lawan = 0; for (const a of v.ruas) { mulai.push(km); km += G.A[a].L; if (R.has(G.A[a].w)) daftar += G.A[a].L; if (G.A[a].lawan) lawan += G.A[a].L; for (const q of G.A[a].n) if (id.at(-1) !== q) id.push(q); }
    const henti = v.kaki.map((k, i) => [Math.round(mulai[v.tempat[i]] + k.s), v.S[v.o[i]].nm]);
    out.push({ id: r.id, tags: r.tags, km: km / 1000, titik: id.map(q => [N.get(q)[0] / KX, N.get(q)[1] / KZ]), henti, periksa: { daftar: daftar / km, putus: v.putus.length, putarBalik: v.putarBalik.length, lawan: Math.round(lawan), buang } });
  }
  return out;
}
