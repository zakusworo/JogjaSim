import * as THREE from 'three';
import { antara, BIRU, R3 } from './efek.js';
import { ease, jepit } from './petarung.js';
import { bibitWarna, Z } from './zarah.js';

/**
 * Five machines become one robot. The motion `gabung` in robot.glb moves the parts; this scene flies the whole over the
 * city, cuts the camera and lets things burn, spark and lock. Times are seconds of the motion, set on the beats of
 * laga/gabung.mp3 (160 a minute); robot.py puts the joints on the same moments.
 */
export const KUNCI = [[4.125, 'pahaKa'], [4.5, 'pahaKi'], [5.25, 'bahuKa'], [5.625, 'bahuKi'], [6.75, 'kepala']], POSE = 7.5, TERJUN = 9, MENDARAT = 9.75, PANJANG = 12;
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
/** Engines: joint, places from it in the axes of the standing figure, way of the flames, colour of the smoke. */
const MESIN = [['dada', [[0.045, 0.04, -0.135], [-0.045, 0.04, -0.135]], -1, 0], ['sikuKi', [[0.002, 0.09, 0.058], [0.002, 0.09, -0.058]], 1, 1, 5.1], ['sikuKa', [[-0.002, 0.09, 0.058], [-0.002, 0.09, -0.058]], 1, 2, 4.8], ['betisKi', [[-0.03, -0.21, -0.076], [0.034, -0.21, -0.076]], -1, 3, 4.4], ['betisKa', [[0.03, -0.21, -0.076], [-0.034, -0.21, -0.076]], -1, 4, 4]];

/** Flames and coloured trails behind the machines that still fly at the time t of the motion. */
export function semburan(E, R, t, kuat = 1) {
  const H = R.H, Q = E.D.zarah; for (const [k, L, s, warna, habis = 9] of MESIN) { if (t > habis) continue; const n = Math.min(3, E.dt * 70 * kuat); for (const p of L) { R.keDunia(k, A.fromArray(p)); R.keDunia(k, B.set(p[0], p[1] + 0.1 * s, p[2])).sub(A).normalize(); for (let i = R3() < n % 1 ? -1 : 0; i < Math.floor(n); i++) { const v = H * antara(0.5, 0.9); Q.tambah(Z.api, A.x, A.y, A.z, B.x * v, B.y * v, B.z * v, antara(0.12, 0.24), H * 0.024, H * 0.008); } }
    if (R3() < E.dt * 34 * kuat) Q.tambah(Z.warna, A.x + B.x * 0.1 * H, A.y + B.y * 0.1 * H, A.z + B.z * 0.1 * H, B.x * H * 0.12, B.y * H * 0.12, B.z * H * 0.12, antara(1.6, 2.6), H * 0.022, H * antara(0.08, 0.13), bibitWarna(warna)); }
}
const kunci = (E, R, bagian) => { const H = R.H; R.titik(bagian, C); E.percik(C, H * 0.8, { n: 34, bunyi: 'kunci', rgb: BIRU }); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; E.D.zarah.tambah(Z.bunga, C.x, C.y, C.z, Math.cos(a) * H * 0.9, Math.sin(a) * H * 0.9, antara(-0.2, 0.2) * H, 0.4, H * 0.014, H * 0.004); } R.silau = 3; R.goyang = 0.9; E.D.gemetar(R.x, R.z, 0.12, 9, 0.4); };

/** From the flight in formation to the landing before the opponent; 12 seconds, the length of its music. */
export function* gabungkan(E, R, m) {
  const { D } = E, H = R.H, x = R.x, z = R.z, w = Math.atan2(m.x - x, m.z - z), y0 = (E.jenis === 'induk' ? 2.9 : 2) * H, sw = Math.sin(w), cw = Math.cos(w), jarak = 7.5 * H, Q = D.zarah; R.luar = true; R.hadap = null; R.tepat = true; R.main('gabung', { campur: 0 }); R.pindah(x, z, w); R.sembunyi(false); E.bunyi.gabung(); E.fase('gabung'); E.ambil('formasi', true);
  // The road to the meeting point: fast over the roofs, then a climb that ends upright
  const di = t => { const u = jepit(t / 3.3), s = (1 - u) ** 1.7; R.x = x - sw * jarak * s; R.z = z - cw * jarak * s; R.y = y0 * (0.62 + 0.38 * ease((t - 1.5) / 1.9)) + Math.sin(t * 2.1) * 0.03 * H; }; const potong = [[1.65, 'kejar'], [3.05, 'kunciKaki'], [4.72, 'kunciTangan'], [5.95, 'kunciKepala'], [7.2, 'daya']]; let i = 0, j = 0, pose = false; di(0);
  yield* E.tunggu(TERJUN, (u, t) => {
    di(t); semburan(E, R, t); while (i < potong.length && t >= potong[i][0]) E.ambil(potong[i++][1], true); while (j < KUNCI.length && t >= KUNCI[j][0]) kunci(E, R, KUNCI[j++][1]); if (t > 6.75) R.silau = Math.max(R.silau, 1.2);
    if (!pose && t >= POSE) { pose = true; R.pusat(C); R.silau = 6; D.kilat(1.5, [1, 1, 1]); E.bunyi.efek('ledakan', x, z, 0.5, 1.4); for (let k = 0; k < 90; k++) { const a = R3() * 6.283, e = antara(-0.5, 1), v = H * antara(0.5, 1.5); Q.tambah(Z.bunga, C.x, C.y, C.z, Math.cos(a) * v, e * v, Math.sin(a) * v, antara(0.6, 1.3), H * 0.014, H * 0.004); } }
    // Five colours burst out behind the finished robot
    if (pose && t < POSE + 0.7) for (let k = 0; k < 5; k++) { const s = (k - 2) * 0.33; if (R3() < E.dt * 30) Q.tambah(Z.warna, x + cw * s * H - sw * 0.3 * H, R.dasar + R.y + 0.12 * H, z - sw * s * H - cw * 0.3 * H, cw * s * H * 0.5 - sw * H * 0.25, H * antara(0.5, 0.95), -sw * s * H * 0.5 - cw * H * 0.25, antara(2, 3.2), H * 0.06, H * antara(0.26, 0.42), bibitWarna(k)); }
  });
  R.luar = null; R.tepat = false; R.y = y0; R.hadap = m; E.ambil('mendarat', true); R.main('datang', { campur: 0.3 }); E.bunyi.efek('lontar', x, z, 0.9, 0.9); const jatuh = MENDARAT - TERJUN; yield* E.tunggu(jatuh, u => { R.raga.t = 0; R.y = y0 * (1 - u * u); });
  R.mendarat(1); E.hentak(x, z, H, 1.15); for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283; Q.tambah(Z.warna, x + Math.cos(a) * 0.1 * H, R.dasar + 3, z + Math.sin(a) * 0.1 * H, Math.cos(a) * H * 0.9, H * 0.08, Math.sin(a) * H * 0.9, antara(1.6, 2.6), H * 0.05, H * 0.2, bibitWarna(k % 5)); } yield* E.tunggu(PANJANG - MENDARAT);
}
/** The way back: the locks open and the machines flee, away from the opponent. */
export function* ceraikan(E, R, m) {
  const H = R.H, w = Math.atan2(R.x - m.x, R.z - m.z), T = 5.85, V = 1.25, Q = E.D.zarah; R.luar = true; R.hadap = { x: R.x + Math.sin(w) * 50 * H, z: R.z + Math.cos(w) * 50 * H }; R.tepat = true; R.main('gabung', { campur: 0.5, mulai: T, laju: -V }); let n = KUNCI.length - 2; const x = R.x, z = R.z; let s = 0;
  yield* E.tunggu(T / V + 1.2, (u, q) => { const t = Math.max(0, T - q * V); semburan(E, R, t, 1.2); while (n >= 0 && t <= KUNCI[n][0]) { R.titik(KUNCI[n][1], C); E.percik(C, H * 0.7, { n: 18, bunyi: 'kunci', rgb: BIRU }); E.bunyi.efek('lontar', x, z, 0.6, 1.4 - n * 0.1); n--; } R.y = 1.7 * H * ease(q / 2.6) + H * 5 * jepit((q - 3) / 2.9) ** 2; s += E.dt * H * 6 * jepit((3 - t) / 2.6) ** 1.5; R.x = x + Math.sin(w) * s; R.z = z + Math.cos(w) * s; R.silau = 1; if (R3() < E.dt * 8) Q.tambah(Z.bunga, R.x, R.dasar + R.y + 0.5 * H, R.z, antara(-0.3, 0.3) * H, 0, antara(-0.3, 0.3) * H, 0.7, H * 0.012, H * 0.004); });
  R.tepat = false;
}

/** Shots of the joining, seen from the robot that is being made. */
export function sudutGabung(E, R, { n, s, t }) {
  const H = R.H, muka = w => E.muka(R.yaw, w), o = { x: R.x, z: R.z, lekat: true };
  if (n === 'formasi') return { ...o, y: R.y + 0.24 * H, d: E.muat(1.7 * H, 2.5 * H) * (1 - 0.1 * t), yaw: R.yaw + (0.95 - 0.3 * t) * s, pitch: 0.14 + 0.03 * t }; if (n === 'kejar') return { ...o, y: R.y + 0.6 * H, d: E.muat(1.9 * H, 2.1 * H), yaw: R.yaw + Math.PI - 0.5 * s, pitch: 0.02 };
  if (n === 'kunciKaki') return { ...o, y: R.y + 0.36 * H, d: E.muat(1.35 * H, 1.5 * H) * (1 - 0.05 * t), yaw: muka(0.5), pitch: -0.1 }; if (n === 'kunciTangan') return { ...o, y: R.y + 0.62 * H, d: E.muat(1.05 * H, 1.6 * H) * (1 - 0.06 * t), yaw: muka(0.2), pitch: 0.02 };
  if (n === 'kunciKepala') return { ...o, y: R.y + 0.86 * H, d: E.muat(0.42 * H, 0.55 * H) * (1 - 0.06 * t), yaw: muka(0.3), pitch: -0.06 }; if (n === 'daya') return { ...o, y: R.y + 0.52 * H, d: E.muat(1.05 * H, 1.2 * H) * (1 + 0.09 * t), yaw: muka(0.25), pitch: -0.1 };
  if (n === 'mendarat') return { x: R.x, z: R.z, y: 0.55 * H, d: E.muat(1.5 * H, 1.2 * H), yaw: muka(0.55), pitch: 0.02 }; return null;
}
