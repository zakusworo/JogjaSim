import * as THREE from 'three';
import { antara, API, R3 } from './efek.js';
import { Laut } from './laut.js';
import { ease } from './petarung.js';
import { Z } from './zarah.js';

/** Ways the kaiju comes: each is a scene for an Efek stage and a fighter, played before its roar. */
export const TIBA = ['laut', 'langit', 'tanah'], KEDATANGAN = ['acak', ...TIBA];
/** Picks a way; without a wish never the same twice in a row. */
export function pilihTiba(mau, lalu = null, acak = Math.random, L = TIBA) { if (L.includes(mau)) return mau; const S = L.filter(k => k !== lalu); return S[Math.min(S.length - 1, Math.floor(acak() * S.length))]; }

const A = new THREE.Vector3(), BASAH = ['kepala', 'leher1', 'punggung', 'dada', 'tanganKa', 'tanganKi', 'sikuKa', 'sikuKi', 'ekor3', 'ekor6', 'pinggul'];
export function* raung(E, m) { m.main('auman'); const t = m.saat('auman'); yield* E.tunggu(t); E.bunyi.efek('auman', m.x, m.z, 1, (70 / m.H) ** 0.3); E.D.gemetar(m.x, m.z, 0.28, 11, 2); m.silau = 1.2; yield* E.tunggu(m.lama('auman') - t - 0.25); }

/** Out of the southern sea, then on foot into the city from the south. */
function* laut(E, m) {
  const { app, D } = E, { K } = app, H = m.H, [X0, , X1, Z1] = app.peta.slab, tx = m.x, tz = m.z, x = (X0 + X1) / 2, z = Z1 + 5200, y = K.tinggi(x, z) + 1.5, L = E.laut = new Laut(app.M.scene, x, y, z, H), Q = D.zarah, surut = 0.2 * H; K.bebas = true; m.luar = true; m.pindah(x, z, Math.PI); m.dasar = y; m.y = -surut; m.hadap = null; m.sembunyi(); E.fase('laut'); E.ambil('laut', true); E.bunyi.efek('langkah', x, z, 0.7, 0.4);
  const percik = (px, py, pz, n, v, s) => { for (let i = 0; i < n; i++) { const a = R3() * 6.283, w = v * antara(0.3, 1); Q.tambah(Z.air, px, py, pz, Math.cos(a) * w * 0.55, w, Math.sin(a) * w * 0.55, antara(1, 2.3), s * antara(0.4, 1), s * antara(1, 2.4)); } };
  yield* E.tunggu(1.7, u => { L.atur(x, z, 0.085 * H * u * u, 1.1 * u); if (R3() < E.dt * 40 * u) { const a = R3() * 6.283, r = 0.2 * H * Math.sqrt(R3()); percik(x + Math.cos(a) * r, y + 1, z + Math.sin(a) * r, 2, 0.16 * H, 0.02 * H); } });
  m.sembunyi(false); m.main('laut', { campur: 0 }); D.gemetar(x, z, 0.5, 6, 3); E.bunyi.efek('hantam', x, z, 0.9, 0.5); const T = m.lama('laut'), teriak = 4.2 / m.laju; let dekat = false, raungan = false, ombak = 0; percik(x, y, z, 90, 0.5 * H, 0.07 * H); for (let i = 0; i < 130; i++) { const a = R3() * 6.283, r = antara(0.12, 0.24) * H, v = antara(0.25, 0.62) * H; Q.tambah(Z.air, x + Math.cos(a) * r, y, z + Math.sin(a) * r, Math.cos(a) * v * 0.3, v, Math.sin(a) * v * 0.3, antara(1.4, 2.6), antara(0.03, 0.07) * H, antara(0.09, 0.2) * H); }
  yield* E.tunggu(T, (u, t) => {
    L.atur(m.x, m.z, 0.085 * H * Math.exp(-t * 2.2), 1 + 0.9 * Math.exp(-t * 0.7)); if ((ombak -= E.dt) < 0) { ombak = 0.09; const a = R3() * 6.283; percik(m.x + Math.cos(a) * 0.17 * H, y, m.z + Math.sin(a) * 0.17 * H, 5, 0.24 * H * Math.exp(-t * 0.3), 0.05 * H); }
    // Water runs off the back and arms until the beast has shaken itself dry
    const deras = Math.max(0, 1 - Math.max(0, t - 3.6) / 2.2); for (let i = 0; i < 5; i++) if (R3() < deras * E.dt * 60) { m.titik(BASAH[Math.floor(R3() * BASAH.length)], A); if (A.y > y + 2) Q.tambah(Z.air, A.x + antara(-0.05, 0.05) * H, A.y + antara(-0.02, 0.05) * H, A.z + antara(-0.05, 0.05) * H, antara(-0.04, 0.04) * H, antara(-0.02, 0.05) * H, antara(-0.04, 0.04) * H, antara(0.9, 1.9), H * 0.012, H * antara(0.025, 0.06)); }
    if (!dekat && t > teriak - 0.45) { dekat = true; E.ambil('lautDekat', true); } if (!raungan && t > teriak) { raungan = true; E.bunyi.efek('auman', x, z, 1, (70 / H) ** 0.3); D.gemetar(x, z, 0.3, 11, 2); m.silau = 1.5; }
  });
  E.ambil('laut', true); yield* E.tunggu(1.5, () => { m.jalan(1); L.atur(m.x, m.z, 0, 1.5); if (R3() < E.dt * 22) { m.titik(R3() < 0.5 ? 'betisKa' : 'betisKi', A); percik(A.x, y, A.z - 0.05 * H, 5, 0.14 * H, 0.03 * H); } });
  E.tutupLaut(); m.luar = null; m.y = 0; const Zb = app.peta.slab[3] - 60; m.pindah(tx, Math.min(Zb, tz + 1.75 * H), Math.PI); m.dasar = K.tinggi(m.x, m.z); E.fase('datang'); E.ambil('masuk', true); let t = 0; while (m.z > tz + 0.04 * H && t < 6) { m.jalan(1.3); t += E.dt; yield; }
}

/** Curled up as a ball of fire, down into a crater, and up on its feet out of the smoke. */
function* langit(E, m) {
  const { app, D } = E, H = m.H, Q = D.zarah, x = m.x, z = m.z, w = R3() * 6.283, jauh = 6 * H, tinggi = 8.5 * H, yaw = m.yaw, T = 2.3, dalam = Math.min(6, 0.06 * H); m.luar = true; m.hadap = null; m.main('meringkuk', { ulang: true, campur: 0 }); m.poros = 0.3; E.fase('langit'); E.bunyi.efek('lontar', x, z, 1, 0.45); E.tempat = w; const di = s => { m.x = x + Math.cos(w) * jauh * s; m.z = z + Math.sin(w) * jauh * s; m.y = tinggi * s; }; di(1); m.pindah(m.x, m.z, yaw); E.ambil('jatuh', true);
  let px = m.x, py = m.y, pz = m.z; yield* E.tunggu(T, u => { di(1 - u ** 1.35); m.lx = u * 9; m.silau = 2.4; const y = m.dasar + 0.3 * H, v = 0.62 / Math.max(E.dt, 0.004), vx = (m.x - px) * v, vy = (m.y - py) * v, vz = (m.z - pz) * v, n = 9; for (let i = 0; i < n; i++) { const k = i / n, a = 0.17 * H; Q.tambah(i % 4 ? Z.api : Z.bola, px + (m.x - px) * k + antara(-a, a), y + py + (m.y - py) * k + antara(-a, a), pz + (m.z - pz) * k + antara(-a, a), vx * antara(0.7, 1.05), vy * antara(0.7, 1.05), vz * antara(0.7, 1.05), antara(0.35, 0.8), H * antara(0.08, 0.15), H * 0.03); } if (R3() < E.dt * 40) Q.tambah(Z.asap, m.x, y + m.y, m.z, vx * 0.15, vy * 0.15, vz * 0.15, antara(3, 5), H * 0.09, H * 0.3); px = m.x; py = m.y; pz = m.z; D.kilat(0.06 + 0.12 * u, API); });
  m.luar = null; m.lx = 0; m.poros = 0.35; m.x = x; m.z = z; m.y = -dalam * 0.8; m.pindah(x, z, yaw); D.ledak({ x, z, R: 0.42 * H, luar: 1.5 * H, kawah: 0.3 * H, dalam, laju: 170, panas: 0.3 * H, api: 5, kuat: 0.9, tipis: 0.3 }); D.kilat(3.4, [1, 0.85, 0.6]); E.bunyi.efek('ledakan', x, z, 1, 0.7); D.gemetar(x, z, 1, 6, 2.4); m.main('mendarat', { campur: 0.05 }); E.ambil('kawah', true); let q = 0;
  yield* E.tunggu(m.lama('mendarat') - 0.2, (u, t) => { m.y = -dalam * 0.8 * (1 - ease((u - 0.6) / 0.4)); m.silau = Math.max(m.silau, 2.2 * (1 - u)); if ((q += E.dt) > 0.07 && u < 0.3) { q = 0; const a = R3() * 6.283; Q.tambah(R3() < 0.6 ? Z.asap : Z.debu, x + Math.cos(a) * 0.2 * H, m.dasar + 2, z + Math.sin(a) * 0.2 * H, Math.cos(a) * 0.05 * H, antara(0.1, 0.22) * H, Math.sin(a) * 0.05 * H, antara(1.6, 3), 0.05 * H, 0.2 * H); } if (t < 1.4) D.gemetar(x, z, 0.2, 7, 0.3); });
}

/** The ground cracks, and it climbs out. */
function* tanah(E, m) {
  const { D, app } = E, H = m.H, { x, z, yaw } = m, Q = D.zarah, y = app.K.tinggi(x, z); m.hadap = null; m.sembunyi(); E.fase('tanah'); E.ambil('kawah', true); D.gemetar(x, z, 0.5, 7, 3.4); E.bunyi.efek('langkah', x, z, 1, 0.45);
  for (let i = 0; i < 8; i++) { const p = [], w = []; let a = i / 8 * 6.283 + antara(-0.2, 0.2), px = x + Math.cos(a) * 0.05 * H, pz = z + Math.sin(a) * 0.05 * H; for (let k = 0; k < 9; k++) { p.push([px, pz]); w.push(0.017 * H * (1 - k / 9) + 0.15); a += antara(-0.35, 0.35); px += Math.cos(a) * 0.085 * H; pz += Math.sin(a) * 0.085 * H; } D.retak(p, w); }
  yield* E.tunggu(1.5, u => { if (R3() < E.dt * 30 * u) { const a = R3() * 6.283, r = R3() * 0.24 * H; Q.debu(x + Math.cos(a) * r, y, z + Math.sin(a) * r, 0.05 * H, 0.12 * H, 0.5); } }); E.timpa(x, z, 0.24 * H); D.buatKawah(x, y, z, 0.17 * H, 0.05 * H); m.pindah(x, z, yaw); m.main('muncul', { campur: 0 }); m.y = -0.95 * H; m.sembunyi(false); const potong = m.m.uniforms.uPotong, utuh = potong.value; potong.value = m.dasar - 0.04 * H; D.gemetar(x, z, 0.7, 6, 3); E.bunyi.efek('hantam', x, z, 1, 0.45); let hantam = false; Q.puing(x, y + 2, z, 40, 0.42 * H, 0.03 * H);
  const T = m.lama('muncul'), tukik = m.saat('muncul'), naik = t => -H * (t < tukik ? 0.95 - 0.43 * ease(t / tukik) : 0.52 * (1 - ease((t - tukik * 1.25) / (0.42 * T)))); yield* E.tunggu(T - 0.2, (u, t) => { m.y = naik(t); if (t < 0.62 * T) m.goyang = 0.5; if (R3() < E.dt * 26 * Math.max(0, 1 - u * 1.7)) { const a = R3() * 6.283, r = antara(0.08, 0.2) * H; Q.debu(x + Math.cos(a) * r, y, z + Math.sin(a) * r, 0.09 * H, 0.2 * H, 0.6); Q.puing(x + Math.cos(a) * r, y + 2, z + Math.sin(a) * r, 4, 0.2 * H, 0.022 * H); } if (!hantam && t > tukik) { hantam = true; const px = x + Math.sin(yaw) * 0.32 * H, pz = z + Math.cos(yaw) * 0.32 * H; E.hentak(px, pz, 0.6 * H, 0.7); } });
  potong.value = utuh; m.y = 0;
}
export const ADEGAN_TIBA = { laut, langit, tanah };

/** Shots of an arrival; `E.tempat` is the side from which the ball of fire comes. */
export function sudutTiba(E, m, { n, s, t }) {
  const H = m.H, o = { x: m.x, z: m.z }; if (n === 'laut') return { ...o, y: Math.max(0.3, 0.42 + m.y / H) * H, d: E.muat(1.35 * H, 1.7 * H) * (1 + 0.02 * t), yaw: E.muka(m.yaw, 0.35), pitch: 0.035, rendah: 7 };
  if (n === 'lautDekat') { m.titik('kepala', A); return { x: (A.x + m.x) / 2, z: (A.z + m.z) / 2, y: 0.4 * (A.y - m.dasar) + 0.6 * (m.y + 0.8 * H), d: E.muat(0.66 * H, 0.8 * H) * (1 - 0.03 * t), yaw: E.muka(m.yaw, 0.3), pitch: -0.05, rendah: 7 }; } if (n === 'masuk') return { ...o, y: 0.5 * H, d: E.muat(1.2 * H, 1.1 * H), yaw: E.muka(m.yaw, 0.5), pitch: -0.05 };
  if (n === 'jatuh') { const w = E.tempat; return { x: m.x, z: m.z, y: m.y + 0.3 * H, d: E.muat(2.5 * H, 2.5 * H), yaw: w + 1.15 * s, pitch: 0.2, lekat: true }; } if (n === 'kawah') return { ...o, y: 0.42 * H, d: E.muat(1.35 * H, 1.35 * H) * (1 - 0.012 * t), yaw: E.muka(m.yaw, 0.4), pitch: 0.19 }; return null;
}
