import { Halus } from './halus.js';

/**
 * People, bicycles and motorcycles as small smooth models. Walkers carry a joint number per vertex, and the shader
 * bahanOrang bends hips, knees, shoulders and elbows; riders of motorcycles are built in their pose.
 * Kinds, coloured in warnaOrang of bahan.js: 40 shirt, 41 trousers or skirt, 42 skin, 43 hair, 44 shoes, 45 bicycle or cap,
 * 46 bag, 47 blangkon, 48 helmet, 49 to 52 fixed cloth, 53 scarf.
 */
export const TUAS = { pinggul: 0.88, lutut: 0.47, bahu: 1.36, siku: 1.09, tangan: 0.84, leher: 1.42 };
/** Bicycle: hubs, crank, saddle and grips in metres from the middle of the wheelbase. */
export const SEPEDA = { belakang: [-0.5, 0.33], depan: [0.54, 0.33], engkol: [-0.02, 0.3], sadel: [-0.22, 0.9], setang: [0.36, 1.02], jari: 0.17 };
const KAIN = 0xffffff, { pinggul: PG, lutut: LT, bahu: BH, siku: SK, tangan: TG } = TUAS;

/** Looks of the walkers. `bawah`: celana, pendek, rok or sarung. */
export const RUPA = [
  { kepala: 'pendek', bawah: 'celana' }, { kepala: 'hijab', bawah: 'rok' }, { kepala: 'pendek', bawah: 'celana', tas: true }, { kepala: 'panjang', bawah: 'celana' },
  { kepala: 'hijab', bawah: 'celana', tas: true }, { kepala: 'topi', bawah: 'pendek' }, { kepala: 'blangkon', bawah: 'sarung' }, { kepala: 'caping', bawah: 'celana' },
];
function kepala(B, x, y, gaya, n, helm) {
  if (helm) { B.bola(x + 0.045, y - 0.015, 0, 0.09, 0.115, 0.088, KAIN, { n, m: 4, k: 42 }); B.bola(x - 0.01, y + 0.03, 0, 0.145, 0.145, 0.13, KAIN, { n: n + 1, m: 5, k: helm, sampai: 0.72 }); if (n > 5) B.balok(x + 0.1, x + 0.15, y - 0.03, y + 0.06, -0.075, 0.075, 0x20262c, { k: 12, a: 0.02 }); if (gaya === 'hijab') B.pipa([[x - 0.03, y - 0.02, 0], [x - 0.02, y - 0.17, 0], [x, y - 0.27, 0]], [[0.12, 0.11], [0.13, 0.11], [0.17, 0.12]], KAIN, { n, k: 53 }); return; }
  B.bola(x + 0.012, y, 0, 0.095, 0.122, 0.082, KAIN, { n, m: 5, k: 42 }); if (n > 5) B.balok(x + 0.09, x + 0.122, y - 0.028, y + 0.012, -0.014, 0.014, KAIN, { k: 42, a: 0.018 });
  if (gaya === 'hijab') { B.bola(x - 0.018, y + 0.008, 0, 0.115, 0.142, 0.104, KAIN, { n, m: 5, k: 53, sampai: 0.8 }); B.pipa([[x - 0.012, y - 0.06, 0], [x, y - 0.17, 0], [x + 0.01, y - 0.3, 0]], [[0.1, 0.1], [0.14, 0.115], [0.215, 0.14]], KAIN, { n, k: 53 }); return; }
  B.bola(x - 0.014, y + 0.03, 0, 0.108, 0.115, 0.094, KAIN, { n, m: 4, k: gaya === 'blangkon' ? 47 : 43, sampai: 0.56 }); B.bola(x - 0.05, y + 0.005, 0, 0.072, 0.098, 0.088, KAIN, { n, m: 3, k: 43 });
  if (gaya === 'panjang') B.pipa([[x - 0.055, y + 0.02, 0], [x - 0.08, y - 0.12, 0], [x - 0.075, y - 0.24, 0]], [[0.09, 0.055], [0.09, 0.05], [0.06, 0.03]], KAIN, { n, k: 43 });
  if (gaya === 'topi') { B.bola(x - 0.005, y + 0.045, 0, 0.114, 0.1, 0.1, KAIN, { n, m: 3, k: 45, sampai: 0.5 }); B.balok(x + 0.06, x + 0.2, y + 0.045, y + 0.06, -0.07, 0.07, KAIN, { k: 45 }); }
  if (gaya === 'caping') B.kulit([0, 1].map(i => Array.from({ length: n + 3 }, (q, j) => { const t = j / (n + 3) * 6.28319, r = i ? 0.27 : 0.012; return [x + Math.cos(t) * r, y + 0.2 - i * 0.15, Math.sin(t) * r]; })), 0xc9ab72, 0);
}
/** Walker in the rest position. halus: more sides on every part. */
export function orang(r = RUPA[0], halus = true) {
  const B = new Halus(0.001, !halus), n = halus ? 7 : 4, bulat = halus, P = (a, b, c, k, t) => { B.tulang = t; B.pipa(a, b, KAIN, { n, k: c, bulat }); };
  for (const [s, paha, kaki] of [[-1, 6, 7], [1, 8, 9]]) {
    const z = s * 0.092, kulit = r.bawah === 'pendek' ? 42 : 41;
    if (r.bawah === 'rok' || r.bawah === 'sarung') { P([[0, PG + 0.03, z * 0.8], [0, LT, z * 1.05]], [[0.125, 0.135], [0.125, 0.14]], 41, 0, paha); P([[0, LT + 0.02, z * 1.05], [0, 0.13, z * 1.05]], [[0.12, 0.135], [0.115, 0.15]], 41, 0, kaki); }
    else { P([[0, PG + 0.02, z], [0, 0.66, z], [0, LT, z]], [[0.082, 0.086], [0.08, 0.088], [0.062, 0.066]], 41, 0, paha); P([[0, LT, z], [-0.012, 0.33, z], [0, 0.09, z]], [[0.06, 0.064], [0.058, 0.066], [0.043, 0.047]], kulit, 0, kaki); }
    B.tulang = kaki; B.badan([[-0.075, 0.045, 0.04, 0.04], [0.02, 0.05, 0.05, 0.046], [0.12, 0.034, 0.032, 0.048], [0.175, 0.026, 0.022, 0.034]].map(q => [q[0], q[1], q[2], q[3], 3]), KAIN, { n: halus ? 8 : 5, k: 44, z });
    const [lengan, hasta] = s < 0 ? [2, 3] : [4, 5]; P([[0, BH + 0.005, s * 0.165], [0, BH - 0.07, s * 0.2], [0, SK, s * 0.225]], [0.062, 0.058, 0.045], 40, 0, lengan); P([[0, SK, s * 0.225], [0.012, TG + 0.03, s * 0.235]], [0.041, 0.03], r.kepala === 'hijab' ? 40 : 42, 0, hasta); B.tulang = hasta; if (halus) B.bola(0.02, TG - 0.035, s * 0.235, 0.034, 0.062, 0.024, KAIN, { n: 5, m: 3, k: 42 });
  }
  B.tulang = 0; const panjang = r.kepala === 'hijab' ? 0.72 : 0.84; B.pipa([[0, panjang, 0], [0, 0.98, 0], [-0.005, 1.14, 0], [0, 1.3, 0], [0, 1.41, 0], [0, 1.45, 0]], [[0.196, 0.125], [0.17, 0.112], [0.165, 0.108], [0.192, 0.112], [0.15, 0.084], [0.055, 0.05]], KAIN, { n: halus ? 10 : 6, k: 40 });
  B.tulang = 1; B.pipa([[0, 1.42, 0], [0.005, 1.53, 0]], [0.048, 0.045], KAIN, { n: Math.max(4, n - 2), k: 42 }); kepala(B, 0.012, 1.615, r.kepala, n); B.tulang = 0; if (r.tas) B.badan([[-0.27, 1.13, 0.17, 0.12, 4], [-0.2, 1.14, 0.21, 0.145, 4], [-0.1, 1.15, 0.2, 0.14, 4]], KAIN, { n: 8, k: 46 }); return B;
}
/** Thin bicycle frame in a style: `onthel` upright with fenders, `sepeda` with a straight bar. */
export function sepeda(B, onthel, halus = true) {
  const n = halus ? 5 : 3, [bx, by] = SEPEDA.belakang, [dx, dy] = SEPEDA.depan, [ex, ey] = SEPEDA.engkol, [sx, sy] = SEPEDA.sadel, [hx, hy] = SEPEDA.setang, pipa = (a, b, r, k = 45, c = KAIN) => B.pipa([a, b], r, c, { n, k }), H = [0.38, 0.86, 0], D = [sx + 0.03, sy - 0.16, 0];
  B.tulang = 10; if (!halus) { pipa([ex, ey, 0], D, 0.022); pipa(D, H, 0.022); pipa([ex, ey, 0], H, 0.024); pipa([H[0], H[1], 0], [dx, dy, 0], 0.02); pipa([ex, ey, 0], [bx, by, 0], 0.02); B.pipa([[hx - 0.08, hy, -0.27], [hx - 0.08, hy, 0.27]], 0.016, 0x8d9296, { n }); for (const [t, x, y] of [[11, bx, by], [12, dx, dy]]) { B.tulang = t; B.roda(x, y, 0, 0.34, 0.035, { isi: false }); } B.tulang = 0; return B; } pipa([ex, ey, 0], D, 0.018); pipa(D, H, 0.018); pipa([ex, ey, 0], [H[0] + 0.02, H[1] - 0.12, 0], 0.021); for (const s of [-1, 1]) { pipa([ex, ey, s * 0.03], [bx, by, s * 0.055], 0.011); pipa(D, [bx, by, s * 0.055], 0.01); pipa([H[0] + 0.01, H[1] - 0.06, s * 0.03], [dx, dy, s * 0.05], 0.012); pipa([hx, hy, 0], [hx - (onthel ? 0.12 : 0.02), hy - 0.01, s * 0.27], 0.013, 0, 0x8d9296); }
  pipa(H, [hx, hy, 0], 0.015, 0, 0x8d9296); pipa(D, [sx, sy - 0.02, 0], 0.014, 0, 0x8d9296); B.badan([[sx - 0.13, sy, 0.03, 0.08], [sx, sy + 0.01, 0.028, 0.06], [sx + 0.14, sy + 0.005, 0.018, 0.02]], 0x1c1a19, { n: 6 });
  if (onthel) { for (const [x, y] of [[bx, by], [dx, dy]]) B.pipa([-0.6, 0.25, 1.1, 1.95, 2.7].map(t => [x + Math.cos(t) * 0.375, y + Math.sin(t) * 0.375, 0]), [[0.012, 0.03]].concat(Array(4).fill([0.012, 0.03])).map(q => [q[1], q[0]]), KAIN, { n: 4, k: 45 }); B.balok(bx - 0.18, bx + 0.2, by + 0.42, by + 0.44, -0.07, 0.07, 0x3a3d40); }
  for (const [t, x, y] of [[11, bx, by], [12, dx, dy]]) { B.tulang = t; B.roda(x, y, 0, 0.34, 0.035, { n: halus ? 16 : 9, isi: false }); if (halus) for (let i = 0; i < 6; i++) { const a = i / 6 * 3.14159, c = Math.cos(a) * 0.32, s = Math.sin(a) * 0.32; B.pipa([[x - c, y - s, 0], [x + c, y + s, 0]], 0.004, 0xa9adb0, { n: 3 }); } }
  B.tulang = 13; B.roda(ex, ey, 0.045, 0.095, 0.008, { n: 10, ban: 0x777b7e, isi: false }); for (const s of [-1, 1]) { B.pipa([[ex, ey, s * 0.06], [ex + s * SEPEDA.jari, ey, s * 0.075]], 0.012, 0x777b7e, { n: 4 }); B.balok(ex + s * SEPEDA.jari - 0.045, ex + s * SEPEDA.jari + 0.045, ey - 0.012, ey + 0.012, s * 0.1 - 0.045, s * 0.1 + 0.045, 0x202224); } B.tulang = 0; return B;
}
export const pesepeda = (r, onthel, halus) => sepeda(orang(r, halus), onthel, halus);

/** Seated rider. x, y: seat; the hands and feet are given as points. baju: kind of the jacket, or a colour. */
export function penunggang(B, { x, y, tangan, kaki, condong = 0.1, k = 1, helm = 48, baju = 40, warnaBaju = KAIN, gaya = 'pendek', bawah = 0x2b3140, n = 7, lebar = 0.13, peluk = false }) {
  const bahu = [x + Math.sin(condong) * 0.5 * k, y + 0.06 + Math.cos(condong) * 0.5 * k], kp = [bahu[0] + 0.03 + condong * 0.12, bahu[1] + 0.245 * k], pinggang = [x, y + 0.08], jk = baju, w = warnaBaju, bul = n > 5;
  B.pipa([[x - 0.02, y + 0.0, 0], [pinggang[0], pinggang[1] + 0.1, 0], [(pinggang[0] + bahu[0]) / 2, (pinggang[1] + bahu[1]) / 2 + 0.02, 0], [bahu[0], bahu[1] - 0.02, 0], [bahu[0] + 0.015, bahu[1] + 0.07 * k, 0]], [[0.19 * k, 0.135 * k], [0.172 * k, 0.122 * k], [0.178 * k, 0.125 * k], [0.195 * k, 0.115 * k], [0.07 * k, 0.06 * k]], w, { n: n + 2, k: jk });
  for (const s of [-1, 1]) {
    const pg = [x + 0.02, y + 0.07, s * 0.085 * k], ka = [kaki[0], kaki[1], s * (kaki[2] ?? 0.16)], lt = [(pg[0] + ka[0]) / 2 + 0.2 * k, Math.max(pg[1], ka[1] + 0.36 * k) - 0.01, s * (lebar + 0.05) * k]; B.pipa([pg, lt], [[0.088 * k, 0.088 * k], [0.062 * k, 0.062 * k]], bawah, { n, bulat: bul }); B.pipa([lt, ka], [0.06 * k, 0.045 * k], bawah, { n, bulat: bul }); B.badan([[ka[0] - 0.09 * k, ka[1] - 0.05, 0.035, 0.04], [ka[0] + 0.02, ka[1] - 0.045, 0.045, 0.045], [ka[0] + 0.16 * k, ka[1] - 0.06, 0.025, 0.035]].map(q => [...q, 3]), 0x1d1c1c, { n: 6, z: ka[2] });
    const bh = [bahu[0], bahu[1] - 0.01, s * 0.165 * k], tg = [tangan[0], tangan[1], s * tangan[2]], sk = [(bh[0] + tg[0]) / 2 - 0.02, (bh[1] + tg[1]) / 2 - 0.09 * k, s * (peluk ? 0.25 : 0.27) * k]; B.pipa([bh, sk], [0.064 * k, 0.047 * k], w, { n, k: jk, bulat: bul }); B.pipa([sk, tg], [0.044 * k, 0.034 * k], w, { n, k: jk, bulat: bul }); B.bola(tg[0], tg[1], tg[2], 0.045 * k, 0.035 * k, 0.04 * k, KAIN, { n: 5, m: 3, k: 42 });
  }
  B.pipa([[bahu[0] + 0.01, bahu[1] + 0.03, 0], [kp[0] - 0.01, kp[1] - 0.08, 0]], 0.05 * k, KAIN, { n: 5, k: 42 }); kepala(B, kp[0], kp[1], gaya, n, helm);
}
const HITAM = 0x1b1d20, BESI = 0x8d9296, MESIN = 0x4c5054, CAT = 19, LAMPU = 13;
/** The machine: bebek (underbone), matik (scooter), sport, or vespa (classic scooter). */
function mesinMotor(B, jenis, n) {
  const s = n > 6, rr = { bebek: 0.29, matik: 0.26, sport: 0.3, vespa: 0.235 }[jenis], lb = { bebek: 0.085, matik: 0.105, sport: 0.13, vespa: 0.1 }[jenis], X = { bebek: [-0.62, 0.62], matik: [-0.64, 0.64], sport: [-0.68, 0.68], vespa: [-0.6, 0.62] }[jenis], m = s ? 14 : 8;
  X.forEach((x, i) => { B.roda(x, rr, 0, rr, i || jenis === 'vespa' ? lb * 0.85 : lb, { n: m, pelek: jenis === 'sport' ? 0x2a2d30 : BESI }); }); const [b, d] = X, pipa = (t, r, c = HITAM, k = 0) => B.pipa(t, r, c, { n: s ? 6 : 4, k }), G = { bebek: [0.38, 0.99], matik: [0.36, 1.0], sport: [0.38, 0.9], vespa: [0.36, 0.98] }[jenis];
  const badan = (q, c = KAIN, k = CAT, nn = s ? 12 : 6) => B.badan(q, c, { n: nn, k }), cermin = () => { if (s) for (const z of [-0.27, 0.27]) { pipa([[G[0], G[1], z * 0.8], [G[0] - 0.02, G[1] + 0.17, z * 1.1]], 0.008); B.bola(G[0] - 0.02, G[1] + 0.2, z * 1.15, 0.015, 0.035, 0.055, 0x3a4148, { n: 6, m: 3, k: 12 }); } }, setang = l => { for (const z of [-1, 1]) { pipa([[G[0] + 0.02, G[1], 0], [G[0] - 0.05, G[1] + 0.01, z * l]], 0.016, 0x2a2c2f); } cermin(); };
  if (jenis === 'bebek' || jenis === 'matik') {
    const mt = jenis === 'matik'; for (const z of [-0.085, 0.085]) pipa([[d, rr, z], [d - 0.13, 0.72, z * 0.8]], 0.024, BESI); badan([[d - 0.24, rr + 0.27, 0.05, 0.04, 3], [d - 0.05, rr + rr + 0.05, 0.045, 0.075, 3], [d + 0.17, rr + rr * 0.8, 0.05, 0.06, 3]]); // front fender
    if (mt) { B.kulit([[0.5, 0.42, 0.1], [0.5, 0.62, 0.21], [0.46, 0.82, 0.22], [0.42, 1.0, 0.15]].map(([x, y, w]) => [[x + 0.1, y, 0], [x + 0.05, y, w * 0.7], [x - 0.03, y, w], [x - 0.09, y, w * 0.9], [x - 0.09, y, -w * 0.9], [x - 0.03, y, -w], [x + 0.05, y, -w * 0.7]]), KAIN, CAT); badan([[-0.16, 0.3, 0.055, 0.15, 5], [0.42, 0.32, 0.05, 0.15, 5]], HITAM, 0); badan([[-0.92, 0.72, 0.05, 0.05, 3], [-0.7, 0.62, 0.13, 0.13, 3.4], [-0.35, 0.56, 0.2, 0.15, 3.4], [-0.1, 0.5, 0.2, 0.12, 3.6]]); badan([[-0.78, 0.8, 0.045, 0.1, 3.4], [-0.45, 0.78, 0.055, 0.14, 3.4], [0.0, 0.74, 0.045, 0.1, 3.4]], HITAM, 0); badan([[-0.72, 0.28, 0.09, 0.05, 4], [-0.2, 0.27, 0.08, 0.05, 4]], MESIN, 0); }
    else { B.kulit([[0.42, 0.4, 0.16], [0.42, 0.6, 0.2], [0.37, 0.8, 0.13]].map(([x, y, w]) => [[x + 0.05, y, 0], [x, y, w], [x - 0.05, y, w * 0.9], [x - 0.05, y, -w * 0.9], [x, y, -w]]), KAIN, CAT); badan([[-0.3, 0.6, 0.09, 0.075, 3], [0.1, 0.56, 0.075, 0.07, 3], [0.4, 0.82, 0.075, 0.075, 3]]); badan([[-0.92, 0.74, 0.04, 0.06, 3], [-0.6, 0.66, 0.1, 0.11, 3], [-0.25, 0.62, 0.11, 0.1, 3]]); badan([[-0.82, 0.8, 0.03, 0.09, 3.4], [-0.4, 0.79, 0.045, 0.12, 3.4], [0.02, 0.74, 0.035, 0.08, 3.4]], HITAM, 0); badan([[-0.22, 0.34, 0.1, 0.09, 4], [0.05, 0.35, 0.11, 0.1, 4], [0.22, 0.38, 0.06, 0.06, 4]], MESIN, 0); pipa([[b, rr, 0.07], [-0.15, 0.36, 0.07]], 0.02); }
    badan([[G[0] - 0.09, G[1] + 0.01, 0.06, 0.09, 3], [G[0] + 0.02, G[1] + 0.01, 0.08, 0.13, 3], [G[0] + 0.12, G[1] - 0.02, 0.055, 0.085, 3]]); B.bola(G[0] + 0.12, G[1] - 0.02, 0, 0.03, 0.05, 0.075, 0xfff2cf, { n: 7, m: 3, k: LAMPU }); setang(0.31);
  } else if (jenis === 'sport') {
    for (const z of [-0.09, 0.09]) pipa([[d, rr, z], [d - 0.24, 0.92, z]], 0.026, 0xb99b52); badan([[d - 0.24, rr + 0.2, 0.05, 0.05, 3], [d, rr + rr + 0.04, 0.035, 0.07, 3], [d + 0.2, rr + 0.18, 0.04, 0.05, 3]]); badan([[-0.02, 0.76, 0.07, 0.09, 3], [0.12, 0.84, 0.11, 0.15, 3], [0.34, 0.85, 0.09, 0.13, 3], [0.44, 0.82, 0.05, 0.08, 3]]); badan([[0.02, 0.44, 0.13, 0.12, 4], [0.3, 0.5, 0.2, 0.17, 4], [0.52, 0.7, 0.18, 0.16, 3], [0.72, 0.82, 0.06, 0.09, 3]]); badan([[-0.96, 0.92, 0.025, 0.04, 3], [-0.65, 0.84, 0.07, 0.1, 3], [-0.3, 0.74, 0.08, 0.1, 3]]);
    badan([[-0.72, 0.915, 0.02, 0.08, 3.4], [-0.35, 0.82, 0.03, 0.12, 3.4], [0.0, 0.79, 0.025, 0.07, 3.4]], HITAM, 0); badan([[-0.25, 0.4, 0.13, 0.11, 4], [0.1, 0.4, 0.16, 0.13, 4], [0.32, 0.42, 0.1, 0.1, 4]], MESIN, 0); pipa([[b, rr, 0.09], [-0.22, 0.42, 0.09]], 0.03); B.kulit([[0.6, 0.9, 0.1], [0.46, 1.04, 0.075]].map(([x, y, w]) => [[x + 0.05, y, 0], [x, y, w], [x - 0.02, y, w], [x + 0.03, y, 0], [x - 0.02, y, -w], [x, y, -w]]), 0x2a3138, 12); B.bola(0.72, 0.82, 0, 0.03, 0.04, 0.075, 0xfff2cf, { n: 7, m: 3, k: LAMPU }); setang(0.29);
  } else {
    pipa([[d, rr, 0.06], [d - 0.05, 0.5, 0.03], [d - 0.2, 0.9, 0]], 0.03, KAIN, CAT); badan([[d - 0.22, rr + 0.12, 0.1, 0.07, 3], [d, rr + rr * 0.75, 0.09, 0.1, 3], [d + 0.2, rr + 0.08, 0.06, 0.05, 3]]); B.kulit([[0.42, 0.36, 0.16], [0.43, 0.6, 0.23], [0.4, 0.84, 0.16]].map(([x, y, w]) => [[x + 0.05, y, 0], [x + 0.02, y, w * 0.8], [x - 0.02, y, w], [x - 0.05, y, w * 0.8], [x - 0.05, y, -w * 0.8], [x - 0.02, y, -w], [x + 0.02, y, -w * 0.8]]), KAIN, CAT);
    badan([[-0.12, 0.27, 0.04, 0.17, 5], [0.4, 0.29, 0.04, 0.17, 5]]); badan([[-0.9, 0.5, 0.05, 0.06, 2.6], [-0.75, 0.52, 0.18, 0.2, 2.4], [-0.45, 0.5, 0.24, 0.25, 2.3], [-0.15, 0.46, 0.2, 0.14, 2.6]]); badan([[-0.75, 0.79, 0.04, 0.08, 3], [-0.4, 0.79, 0.055, 0.12, 3], [-0.05, 0.76, 0.045, 0.09, 3]], 0x4a2f22, 0); badan([[G[0] - 0.08, G[1], 0.05, 0.06, 2.4], [G[0] + 0.05, G[1], 0.07, 0.085, 2.2], [G[0] + 0.11, G[1], 0.05, 0.065, 2.2]]); B.bola(G[0] + 0.115, G[1], 0, 0.025, 0.06, 0.06, 0xfff2cf, { n: 8, m: 3, k: LAMPU }); setang(0.3);
  }
  if (jenis !== 'vespa') { B.pipa([[0.12, 0.26, 0.12], [-0.3, 0.24, 0.14], [-0.82, jenis === 'sport' ? 0.46 : 0.33, 0.16]], [0.02, 0.03, 0.045], 0x5a5d60, { n: s ? 7 : 4 }); } B.balok(b - 0.33, b - 0.29, 0.62, 0.7, -0.06, 0.06, 0xc8201a, { k: LAMPU }); B.balok(b - 0.31, b - 0.295, 0.46, 0.56, -0.09, 0.09, 0xe8e6df); // tail lamp and plate
  return { sadel: { bebek: 0.8, matik: 0.8, sport: 0.84, vespa: 0.82 }[jenis], tangan: [G[0] - 0.03, G[1] + 0.02, 0.27], kaki: { bebek: [0.08, 0.3], matik: [0.2, 0.42, 0.11], sport: [-0.12, 0.38], vespa: [0.2, 0.38, 0.12] }[jenis] };
}
/** Motorcycles with their riders. n: sides of a tube; 7 close to the camera, 4 further away. */
export const MOTOR = {
  bebek: n => rakitMotor('bebek', n, [{}]), matik: n => rakitMotor('matik', n, [{ gaya: 'hijab', bawah: 0x3d3a45 }]), sport: n => rakitMotor('sport', n, [{ x: -0.16, condong: 0.55, baju: 49 }]), vespa: n => rakitMotor('vespa', n, [{ helm: 45, bawah: 0x6a5a44 }]),
  bonceng: n => rakitMotor('matik', n, [{ x: -0.02 }, { x: -0.42, gaya: 'hijab', baju: 50, bonceng: true, bawah: 0x54434d }]), keluarga: n => rakitMotor('bebek', n, [{ x: -0.04 }, { x: 0.2, k: 0.6, baju: 51, anak: true, helm: 45 }, { x: -0.48, gaya: 'hijab', baju: 50, bonceng: true, bawah: 0x33402f }]),
  bronjong: n => { const B = rakitMotor('bebek', n, [{ x: -0.06, helm: 48, bawah: 0x5a4a3a }]); for (const s of [-1, 1]) { B.badan([[-0.86, 0.56, 0.23, 0.13, 6], [-0.34, 0.56, 0.23, 0.13, 6]], 0x9c7b4c, { n: 8, z: s * 0.28 }); for (let i = 0; i < 4; i++) B.bola(-0.78 + i * 0.13, 0.82, s * 0.28, 0.1, 0.09, 0.12, [0x4f7a35, 0x6f9a3f, 0xb8482c, 0x3f6a30][i], { n: 5, m: 3 }); } return B; },
  ojol: n => rakitMotor('matik', n, [{ x: -0.02, baju: 0, warnaBaju: 0x1f8f45, helm: 52 }, { x: -0.44, baju: 50, bonceng: true, helm: 52, bawah: 0x3a4050 }]),
};
/** The same machine on its stand, with s metres per unit. */
export const motorParkir = (jenis, s, n = 5) => { const B = rakitMotor(jenis, n, []); B.s = s; return B; };
function rakitMotor(jenis, n, orangnya) { const B = new Halus(0.001, n < 6), M = mesinMotor(B, jenis, n); for (const o of orangnya) { const x = o.x ?? -0.1; penunggang(B, { n, x, y: M.sadel + (o.anak ? 0.02 : 0), tangan: o.bonceng ? [x + 0.3, M.sadel + 0.24, 0.13] : o.anak ? [M.tangan[0] - 0.05, M.tangan[1], 0.12] : M.tangan, kaki: o.bonceng ? [x + 0.24, 0.36, 0.19] : o.anak ? [x + 0.16, 0.52, 0.12] : M.kaki, condong: jenis === 'vespa' ? 0.02 : 0.08, peluk: o.bonceng, ...o }); } return B; }
