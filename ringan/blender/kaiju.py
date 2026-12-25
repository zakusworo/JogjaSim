"""Models the walking giant: blender -b --python kaiju.py -- <rest.json> <out.glb> [titan] [voxel] [texture] [preview folder]

A volcano on two legs: water-buffalo horns, skin like cooling lava with embers in its cracks, and six-sided basalt
columns up the back and the tail. All lengths are fractions of its height; the joints come from tulang-kaiju.mjs.
"""
import json
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pahat as P
from pahat import catat, derau, fbm, halus, putar, sel

A = sys.argv[sys.argv.index('--') + 1:]
RANGKA, KELUAR = A[0], A[1]
TITAN = 'titan' in A
V = float(next((a[1:] for a in A if a.startswith('v')), 0.0024))
UK = int(next((a[1:] for a in A if a.startswith('u') and a[1:].isdigit()), 2048))
FOTO = next((a[5:] for a in A if a.startswith('foto=')), None)

P.siap()
SENDI = {k: np.array(v).reshape(4, 4).T for k, v in json.load(open(RANGKA)).items()}
SUDUT = {'1': ([0.95, 0.75, 1.55], [0, 0.46, -0.08], 50), '2': ([-1.25, 0.95, -1.35], [0, 0.42, -0.2], 50), '3': ([0.3, 0.85, 0.75], [0.0, 0.79, 0.2], 60), '4': ([0, 0.55, 1.9], [0, 0.48, 0], 55)}
rng = np.random.default_rng(90 if TITAN else 27)


def di(n, *q):
    return (SENDI[n] @ np.array([*q, 1.0]))[:3]


KB = 1.27  # the head is larger than the joints alone would suggest


def kep(x, y, z):
    return di('kepala', x * KB, y * KB, z * KB)


RK = SENDI['kepala'][:3, :3]
EKOR = [np.array([0, 0.405, -0.05])] + [di(f'ekor{i}', 0, 0, 0) for i in range(9)] + [np.array([0, 0.207, -0.8]), np.array([0, 0.222, -0.9])]
R_EKOR = [0.112, 0.105, 0.091, 0.08, 0.07, 0.06, 0.051, 0.043, 0.035, 0.028, 0.021, 0.008]

# body

t = P.Tanah([-0.27, -0.02, -0.95], [0.27, 0.93, 0.44], V)
t.telur([0, 0.405, -0.02], [0.118, 0.112, 0.128], k=0.03)
t.telur([0, 0.465, 0.035], [0.104, 0.13, 0.1], k=0.05)
t.telur([0, 0.595, 0.045], [0.148, 0.115, 0.112], putar(0.28), k=0.05)
t.telur([0, 0.64, 0.005], [0.122, 0.085, 0.09], putar(0.35), k=0.05)
t.rantai([[0, 0.65, 0.05], [0, 0.72, 0.1], di('kepala', 0, 0.012, -0.01)], [0.1, 0.082, 0.07], k=0.05)
t.rantai(EKOR, R_EKOR, k=0.035)
for s in (-1, 1):
    ki = 'Ki' if s < 0 else 'Ka'
    t.telur([s * 0.062, 0.622, 0.128], [0.068, 0.05, 0.045], putar(0.3, s * 0.28, s * 0.18), k=0.014)
    t.batang([s * 0.125, 0.672, 0.055], [s * 0.035, 0.745, 0.095], 0.043, 0.04, k=0.035)
    t.telur([s * 0.102, 0.545, -0.005], [0.046, 0.1, 0.066], putar(0.25, 0, s * -0.12), k=0.03)
    t.batang([s * 0.03, 0.70, 0.145], [s * 0.047, 0.775, 0.16], 0.022, 0.018, k=0.016)
    # arm
    a, b, c = di('lengan' + ki, 0, 0, 0), di('hasta' + ki, 0, 0, 0), di('hasta' + ki, 0, -0.112, 0.004)
    t.telur(a + [s * 0.012, 0.004, -0.008], [0.063, 0.064, 0.062], k=0.02)
    t.batang(a, b, 0.044, 0.035, k=0.02)
    t.telur((a * 0.45 + b * 0.55) + [s * 0.004, 0, 0.014], [0.031, 0.042, 0.03], k=0.012)
    t.telur(b + [s * 0.004, -0.002, -0.014], [0.03, 0.03, 0.03], k=0.012)
    t.batang(b, c, 0.04, 0.026, k=0.014)
    t.telur(b * 0.65 + c * 0.35 + [s * 0.008, 0.008, 0], [0.03, 0.03, 0.036], k=0.014)
    m = SENDI['hasta' + ki]
    t.telur(di('hasta' + ki, 0, -0.128, 0.002), [0.03, 0.024, 0.022], m[:3, :3], k=0.012)
    for i in (-1, 0, 1):
        t.rantai([di('hasta' + ki, i * 0.017, -0.135, 0.004), di('hasta' + ki, i * 0.024, -0.158, 0.012), di('hasta' + ki, i * 0.026, -0.172, 0.0)], [0.013, 0.0115, 0.01], k=0.006)
    t.rantai([di('hasta' + ki, -s * 0.022, -0.118, -0.006), di('hasta' + ki, -s * 0.04, -0.134, -0.014), di('hasta' + ki, -s * 0.042, -0.148, -0.022)], [0.013, 0.0115, 0.01], k=0.007)
    # leg
    h, l, e = np.array([s * 0.105, 0.376, 0]), np.array([s * 0.105, 0.206, 0.131]), np.array([s * 0.105, 0.055, 0])
    t.batang(h, l, 0.088, 0.054, k=0.04)
    t.telur([s * 0.122, 0.315, 0.062], [0.06, 0.094, 0.07], putar(-0.65), k=0.022)
    t.telur([s * 0.112, 0.3, 0.005], [0.058, 0.092, 0.05], putar(-0.75), k=0.022)
    t.telur(l + [0, 0.004, 0.012], [0.042, 0.04, 0.034], k=0.012)
    t.batang(l, e, 0.052, 0.036, k=0.016)
    t.telur([s * 0.11, 0.155, 0.044], [0.046, 0.066, 0.043], putar(0.6), k=0.018)
    t.batang([s * 0.105, 0.19, 0.128], [s * 0.105, 0.075, 0.032], 0.02, 0.016, k=0.012)
    t.telur([s * 0.105, 0.036, 0.018], [0.05, 0.04, 0.066], k=0.018)
    for i in (-1, 0, 1):
        t.rantai([[s * 0.105 + i * 0.028, 0.036, 0.055], [s * 0.105 + i * 0.041, 0.033, 0.095], [s * 0.105 + i * 0.047, 0.021, 0.13]], [0.024, 0.0225, 0.019], k=0.01)
    t.rantai([[s * 0.105, 0.04, -0.02], [s * 0.112, 0.024, -0.062]], [0.026, 0.017], k=0.012)

# skull, in the frame of the head joint
KE = lambda c, r, R=None, k=0.012, kurang=False: t.telur(kep(*c), np.array(r) * KB, RK if R is None else RK @ R, k * KB, kurang)
t.telur(kep(0, 0.03, 0.006), np.array([0.057, 0.047, 0.056]) * KB, RK, 0.03)
KE([0, 0.022, 0.066], [0.043, 0.032, 0.062], k=0.02)
KE([0, 0.0165, 0.125], [0.0285, 0.0185, 0.036], putar(0.12), k=0.012)
for s in (-1, 1):
    KE([s * 0.0155, 0.031, 0.143], [0.0115, 0.0085, 0.014], k=0.006)
t.batang(kep(0, 0.058, 0.03), kep(0, 0.036, 0.128), 0.0125 * KB, 0.0065 * KB, 0.01)
for s in (-1, 1):
    t.batang(kep(s * 0.061, 0.054, 0.012), kep(s * 0.027, 0.041, 0.092), 0.0165 * KB, 0.0095 * KB, 0.006)
    KE([s * 0.049, 0.006, 0.026], [0.022, 0.03, 0.036], k=0.016)
    t.batang(kep(s * 0.044, 0.006, 0.05), kep(s * 0.027, 0.006, 0.14), 0.0115 * KB, 0.0095 * KB, 0.008)
    KE([s * 0.051, 0.0255, 0.062], [0.0105, 0.0078, 0.0125], putar(0.28, s * 0.3, s * -0.25), 0.004, True)
    KE([s * 0.0185, 0.0325, 0.156], [0.0052, 0.0038, 0.008], putar(0.4, s * 0.7), 0.003, True)
    t.batang(kep(s * 0.043, 0.056, -0.006), kep(s * 0.07, 0.066, -0.014), 0.026 * KB, 0.021 * KB, 0.014)
KE([0, -0.024, 0.095], [0.031, 0.025, 0.075], k=0.006, kurang=True)
KE([0, -0.02, 0.05], [0.032, 0.018, 0.05], k=0.006, kurang=True)
catat('volume', t.n)

# lower jaw: its own closed piece, so that it can swing
g = P.Tanah(di('kepala', 0, 0, 0) + [-0.09, -0.12, -0.03], di('kepala', 0, 0, 0) + [0.09, 0.05, 0.23], V * 0.7)
for s in (-1, 1):
    g.rantai([kep(s * 0.043, 0.004, 0.004), kep(s * 0.043, -0.017, 0.022), kep(s * 0.034, -0.018, 0.085), kep(s * 0.014, -0.0155, 0.138)], np.array([0.017, 0.0175, 0.0135, 0.0125]) * KB, 0.01)
g.telur(kep(0, -0.022, 0.13), np.array([0.026, 0.0135, 0.022]) * KB, RK, 0.01)
g.telur(kep(0, -0.031, 0.065), np.array([0.038, 0.012, 0.07]) * KB, RK, 0.012)
g.telur(kep(0, -0.0195, 0.066), np.array([0.0165, 0.0065, 0.052]) * KB, RK, 0.004)
rahang = g.jala('rahang')
badan = t.jala('badan')
catat('skin', len(badan.data.vertices), 'jaw', len(rahang.data.vertices))
for o in (badan, rahang):
    P.ubah(o, 'SMOOTH', factor=0.5, iterations=3)

# basalt columns: many clusters of standing prisms, tallest between the shoulders

KOLOM = []


def kolom(dasar, arah, r, h, tulang, miring=0.22):
    arah = arah / np.linalg.norm(arah)
    x = np.cross([0.2, 0.1, 0.97], arah)
    x /= np.linalg.norm(x)
    y = np.cross(arah, x)
    a0, n = rng.uniform(0, 6.28), 6 if rng.random() < 0.75 else 5
    sr = [r * rng.uniform(0.88, 1.1) for _ in range(n)]
    c = [math.cos(a0 + math.tau * i / n) * x * sr[i] + math.sin(a0 + math.tau * i / n) * y * sr[i] for i in range(n)]
    mx, my = rng.uniform(-miring, miring, 2) * 1.6
    KOLOM.append((dasar, arah, c, [h * (1 + (q @ x / r) * mx * r / h + (q @ y / r) * my * r / h) for q in c], tulang))


def gugus(pusat, keluar, samping, r, h, tulang, n):
    keluar = keluar / np.linalg.norm(keluar)
    maju = np.cross(samping, keluar)
    for i in range(n):
        a, d = i * 2.4 + rng.uniform(-0.2, 0.2), r * 1.72 * math.sqrt(i * 0.78)
        u, w = math.cos(a) * d, math.sin(a) * d
        q = pusat + samping * u + maju * w
        k = P.Tanah.kulit(t, q - keluar * 0.05, keluar)
        tinggi = h * (1 - 0.42 * (d / (r * 1.72 * math.sqrt(n * 0.78) + 1e-6)) ** 1.3) * rng.uniform(0.78, 1.12)
        kolom(k - keluar * r * 1.2, keluar + samping * u * 3.2 + maju * w * 1.6 + rng.normal(0, 0.05, 3), r * rng.uniform(0.86, 1.12), tinggi + r * 1.2, tulang)


X = np.array([1.0, 0, 0])
B = 1.22 if TITAN else 1.0
for y, z, naik, h, r, n, b in ((0.47, -0.05, 0.05, 0.065, 0.0165, 5, 'pinggul'), (0.545, -0.045, 0.22, 0.1, 0.0195, 7, 'dada'), (0.615, -0.03, 0.42, 0.135, 0.0215, 8, 'dada'), (0.685, 0.01, 0.75, 0.115, 0.019, 7, 'dada'), (0.745, 0.055, 1.0, 0.07, 0.015, 5, 'leher')):
    gugus(np.array([0, y, z]), np.array([0, naik, -1.0]), X, r * B, h * B, b, n)
for s in (-1, 1):
    for y, z, h, r, n in ((0.60, -0.005, 0.055, 0.0165, 4), (0.665, 0.03, 0.062, 0.016, 4)):
        gugus(np.array([s * 0.082, y, z]), np.array([s * 0.75, 0.55, -0.62]), np.array([0.62, 0, s * 0.78]), r * B, h * B, 'dada', n)
    k = 'lenganKi' if s < 0 else 'lenganKa'
    gugus(di(k, 0, 0.01, 0), np.array([s * 0.9, 0.75, -0.25]), np.array([0.3, 0, s * 0.95]), 0.0135 * B, 0.036 * B, k, 4)
for i in range(1, 10):
    a, b = EKOR[i], EKOR[i + 1]
    f = 1 - (i - 1) / 9.6
    for u in (0.2, 0.7):
        q = a + (b - a) * u
        if f > 0.12:
            gugus(q, np.array([0, 1.0, -0.42]), X, 0.0152 * f ** 0.6 * B, 0.078 * f * B * rng.uniform(0.85, 1.12), f'ekor{i - 1}', max(1, round(4.4 * f)))
catat('columns', len(KOLOM))


def buat_kolom(nama, kasar):
    v, f, tul = [], [], []
    for d, a, c, h, b in KOLOM:
        n, o = len(c), len(v)
        mid = sum(h) / n
        v += [d + q * 1.06 for q in c] + [d + q * 0.97 + a * hh for q, hh in zip(c, h)]
        f += [[o + i, o + (i + 1) % n, o + n + (i + 1) % n, o + n + i] for i in range(n)] + [[o + n + i for i in range(n)]]
        tul += [b] * (2 * n)
    return P.mesh(nama, v, f), tul


# horns, claws and teeth: (points, radii, bone, sides, segments, kind)
RUNCING = []
for s in (-1, 1):
    ki = 'Ki' if s < 0 else 'Ka'
    q = 1.16 if TITAN else 1
    RUNCING.append(([kep(s * 0.05, 0.06, -0.006), kep(s * 0.095 * q, 0.074, -0.028), kep(s * 0.142 * q, 0.094, -0.03), kep(s * 0.167 * q, 0.142, 0.002), kep(s * 0.152 * q, 0.19 * q, 0.044)], np.array([0.0225, 0.0215, 0.0185, 0.013, 0.0014]) * KB, 'kepala', 12, 14, 'tanduk'))
    if TITAN:
        RUNCING.append(([kep(s * 0.048, 0.03, -0.018), kep(s * 0.085, 0.022, -0.05), kep(s * 0.112, 0.0, -0.05), kep(s * 0.118, -0.03, -0.015)], np.array([0.0165, 0.0145, 0.0105, 0.0012]) * KB, 'kepala', 10, 10, 'tanduk'))
    for i, (x, y, z, l) in enumerate(((0.052, 0.06, 0.03, 0.017), (0.042, 0.06, 0.055, 0.014), (0.032, 0.056, 0.078, 0.0115))):
        RUNCING.append(([kep(s * x, y - 0.004, z), kep(s * (x + l * 0.28), y + l * 0.6, z - l * 0.1), kep(s * (x + l * 0.3), y + l * 1.15, z - l * 0.6)], np.array([0.0062, 0.0045, 0.0006]) * KB * (1 - i * 0.12), 'kepala', 6, 4, 'tanduk'))
    for i, (y, z, l) in enumerate(((0.0, 0.0, 0.032), (-0.012, 0.024, 0.024))):
        RUNCING.append(([kep(s * 0.056, y, z), kep(s * (0.06 + l * 0.6), y - 0.004, z - l * 0.45), kep(s * (0.062 + l * 0.85), y + 0.002, z - l * 1.1)], np.array([0.0092, 0.0062, 0.0007]) * KB, 'kepala' if i == 0 else 'rahang', 7, 5, 'tanduk'))
    for i in range(6):
        u = i / 5
        x, z, l = 0.0385 - 0.0215 * u ** 1.6, 0.05 + 0.096 * u, (0.0135, 0.0165, 0.012, 0.0145, 0.0215, 0.0125)[i]
        RUNCING.append(([kep(s * x, 0.004, z), kep(s * (x + 0.001), 0.002 - l * 0.5, z + 0.0005), kep(s * (x - 0.001), 0.001 - l, z - l * 0.16)], np.array([0.0042, 0.0033, 0.0004]) * KB, 'kepala', 5, 3, 'gigi'))
        x, z, l = 0.034 - 0.02 * u ** 1.6, 0.058 + 0.086 * u, (0.011, 0.0125, 0.0105, 0.012, 0.0115, 0.0195)[i]
        RUNCING.append(([kep(s * x, -0.014, z), kep(s * (x + 0.001), -0.012 + l * 0.5, z), kep(s * (x - 0.001), -0.011 + l, z - l * 0.12)], np.array([0.0038, 0.003, 0.0004]) * KB, 'rahang', 5, 3, 'gigi'))
    m = 'hasta' + ki
    for i in (-1, 0, 1):
        RUNCING.append(([di(m, i * 0.026, -0.167, 0.003), di(m, i * 0.028, -0.188, -0.002), di(m, i * 0.027, -0.206, -0.018)], [0.0102, 0.0078, 0.0008], m, 7, 5, 'cakar'))
    RUNCING.append(([di(m, -s * 0.042, -0.143, -0.02), di(m, -s * 0.044, -0.16, -0.03), di(m, -s * 0.038, -0.172, -0.043)], [0.0098, 0.007, 0.0008], m, 7, 5, 'cakar'))
    for i in (-1, 0, 1):
        x = s * 0.105 + i * 0.047
        RUNCING.append(([[x, 0.026, 0.124], [x + i * 0.003, 0.029, 0.152], [x + i * 0.005, 0.004, 0.182]], [0.0168, 0.0128, 0.0012], 'telapak' + ki, 8, 6, 'cakar'))
    RUNCING.append(([[s * 0.112, 0.025, -0.055], [s * 0.114, 0.024, -0.075], [s * 0.115, 0.005, -0.094]], [0.0135, 0.0098, 0.001], 'telapak' + ki, 7, 5, 'cakar'))
RUNCING.append(([kep(0, 0.05, 0.112), kep(0, 0.071, 0.118), kep(0, 0.092, 0.107)], np.array([0.0125, 0.0082, 0.0007]) * KB, 'kepala', 8, 5, 'tanduk'))
MATA = [(kep(s * 0.0455, 0.0265, 0.0615), 0.0092 * KB) for s in (-1, 1)]


def runcing(nama, rapat):
    O, tul, jenis = [], [], []
    for i, (p, r, b, sisi, ruas, j) in enumerate(RUNCING):
        k = 4 if j == 'tanduk' and len(p) > 3 else 2
        o = P.tanduk(f'{nama}{i}', p, r, sisi * (3 if rapat else 1), ruas * (k * 3 if rapat else 1))
        if rapat and j == 'tanduk':
            q, n = P.titik(o), P.arah(o)
            u = np.linspace(0, 1, ruas * k * 3 + 1)
            u = np.append(np.repeat(u[:-1], sisi * 3), 1.0)
            cin = np.abs(np.sin(u * (46 if len(p) > 3 else 20) + 2.2 * derau(q, 40.0, 5))) ** 0.6
            P.pindah(o, q + n * ((cin - 0.6) * 0.0022 * (1 - u) ** 1.2 * (1 if len(p) > 3 else 0.35))[:, None])
        q = P.titik(o)
        c = np.linspace(0, 1, len(q))[:, None]
        pangkal, ujung = {'tanduk': ([0.034, 0.028, 0.025], [0.36, 0.28, 0.19]), 'gigi': ([0.30, 0.21, 0.12], [0.62, 0.52, 0.36]), 'cakar': ([0.035, 0.03, 0.028], [0.17, 0.135, 0.1])}[j]
        w = np.array(pangkal) * (1 - halus(0.25, 0.9, c)) + np.array(ujung) * halus(0.25, 0.9, c)
        P.warnai(o, 'warna', w * (0.72 + 0.5 * fbm(q, 60.0, 3, 2))[:, None])
        P.warnai(o, 'topeng', np.repeat([[0.42 if j == 'gigi' else 0.55, 0, 0]], len(q), 0))
        O.append(o)
        tul += [b] * len(q)
    for i, (c, r) in enumerate(MATA):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=36 if rapat else 14, ring_count=24 if rapat else 9, radius=float(r), location=P.ke_blender(c[None])[0])
        o = bpy.context.object
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        q = P.titik(o)
        a = (q - c) / r
        pandang = RK @ np.array([(-1, 1)[i] * 0.72, 0.02, 0.69])
        s = a @ (pandang / np.linalg.norm(pandang))
        celah = np.abs(a @ (RK @ np.array([(-1, 1)[i] * 0.69, 0, -0.72])))
        w = halus(0.55, 0.75, s) * (1 - (celah < 0.13) * (s > 0.5))
        P.warnai(o, 'warna', np.array([0.05, 0.02, 0.01]) + w[:, None] * np.array([0.9, 0.42, 0.05]))
        P.warnai(o, 'topeng', np.stack([np.full(len(q), 0.12), w * 0, w], 1))
        O.append(o)
        tul += ['kepala'] * len(q)
    return O, tul


# skin: plates, scales, belly bands and the cracks that glow

GELAP, SEDANG, PERUT = np.array([0.044, 0.039, 0.037]), np.array([0.14, 0.114, 0.097]), np.array([0.2, 0.142, 0.096])
if TITAN:
    GELAP, SEDANG, PERUT = np.array([0.05, 0.048, 0.05]), np.array([0.155, 0.146, 0.142]), np.array([0.21, 0.18, 0.15])


def kulit(o, rahang=False):
    q, n = P.titik(o), P.arah(o)
    x, y, z = q.T
    kepala = halus(0.02, 0.06, ((q - di('leher', 0, 0.06, 0)) @ (di('kepala', 0, 0, 0) - di('leher', 0, 0, 0)) / 0.128)) if not rahang else np.ones(len(q))
    if not rahang:
        kepala = halus(0.0, 0.05, (q - di('kepala', 0, -0.01, -0.03)) @ RK[:, 2]) * halus(-0.09, -0.03, (q - di('kepala', 0, 0, 0)) @ RK[:, 1])
    batang = halus(0.3, 0.36, y) * (1 - halus(0.76, 0.8, y)) * (np.abs(x) < 0.16)
    depan = halus(0.12, 0.62, n[:, 2] - 0.25 * n[:, 1]) * halus(0.03, 0.07, z) * batang * (1 - halus(0.056, 0.088, np.abs(x) + 0.02 * (fbm(q, 18.0, 3, 77) - 0.5)))
    bawah_ekor = halus(0.25, 0.75, -n[:, 1]) * halus(0.02, 0.1, -z - 0.03)
    perut = np.clip(depan + bawah_ekor * 0.9, 0, 1) * (1 - kepala)
    punggung = np.clip(halus(-0.15, 0.55, n[:, 1] * 0.6 - n[:, 2] * 0.8 + np.abs(n[:, 0]) * 0.25), 0, 1) * (1 - perut)
    luar = halus(0.1, 0.8, np.abs(n[:, 0]) + np.maximum(0, -n[:, 2]) * 0.6 + np.maximum(0, n[:, 1]) * 0.5) * (1 - perut)
    lengkung = q + 0.012 * (np.stack([derau(q, 22.0, s) for s in (1, 2, 3)], 1) - 0.5)
    b1, b2, bi = sel(lengkung, 30.0, 11)
    s1, s2, si = sel(lengkung, 74.0, 21)
    k1, k2, ki = sel(q, 175.0, 31)
    lempeng, sisik, butir = halus(0.02, 0.3, b2 - b1), halus(0.02, 0.32, s2 - s1), halus(0.0, 0.4, k2 - k1)
    kuat = punggung * (1 - kepala * 0.75)
    pita = (y * 34 + 9 * x * x * 6 + 0.35 * derau(q, 26.0, 7)) if not rahang else y * 0
    pita_ekor = -z * 30
    f = np.where(z < -0.08, pita_ekor, pita) % 1.0
    ruas = halus(0.0, 0.16, f) * (1 - halus(0.86, 1.0, f))
    d = 0.0052 * kuat * (lempeng - 0.45) + 0.0030 * (1 - perut) * (1 - kepala * 0.55) * (sisik - 0.5) * (0.6 + 0.8 * si) + 0.0009 * (butir - 0.5) + perut * 0.0052 * (ruas - 0.6)
    d = d + 0.0052 * (fbm(q, 13.0, 3, 41) - 0.5) + kuat * 0.004 * (bi - 0.5)
    # cracks: between large plates on back, shoulders, thighs and tail
    c1, c2, ci = sel(lengkung + 0.02 * (np.stack([derau(q, 9.0, s) for s in (5, 6, 7)], 1) - 0.5), 15.0, 51)
    mana = halus(0.47, 0.62, fbm(q, 6.5, 3, 61) + 0.1 * punggung + (0.045 if TITAN else 0)) * np.clip(luar * 1.2, 0, 1) * (1 - kepala * 0.9) * halus(0.09, 0.2, y + (z < -0.12) * 0.2)
    lebar = 0.035 + 0.038 * mana
    retak = (1 - halus(lebar * 0.25, lebar, c2 - c1)) * mana
    d = d - 0.0085 * retak + 0.0022 * mana * (1 - halus(lebar, lebar * 2.6, c2 - c1))
    # inside of the mouth
    lok = (q - di('kepala', 0, 0, 0)) @ RK / KB
    if rahang:
        mulut = halus(0.3, 0.8, n @ RK[:, 1]) * halus(0.02, 0.04, lok[:, 2]) * (1 - halus(0.128, 0.136, lok[:, 2])) * (1 - halus(0.021, 0.028, np.abs(lok[:, 0]) + 0.09 * np.maximum(0, lok[:, 2] - 0.05)))
    else:
        mulut = halus(0.2, 0.7, -(n @ RK[:, 1])) * halus(0.012, 0.03, lok[:, 2]) * (1 - halus(0.13, 0.14, lok[:, 2])) * (1 - halus(0.022, 0.029, np.abs(lok[:, 0]) + 0.09 * np.maximum(0, lok[:, 2] - 0.05))) * (lok[:, 1] > -0.004) * (lok[:, 1] < 0.022)
    d = d * (1 - mulut * 0.85)
    P.pindah(o, q + n * d[:, None])
    # colour
    c = GELAP[None] + (SEDANG - GELAP)[None] * np.clip(0.18 + 0.95 * fbm(q, 9.0, 4, 71) - 0.35 * kuat, 0, 1)[:, None]
    c = c * (0.62 + 0.55 * lempeng * kuat + 0.5 * (1 - kuat))[:, None] * (0.55 + 0.6 * sisik * (1 - perut) + 0.6 * perut)[:, None] * (0.8 + 0.4 * si)[:, None]
    cp = PERUT[None] * (0.5 + 0.62 * ruas)[:, None] * (0.75 + 0.5 * fbm(q, 24.0, 3, 81))[:, None]
    c = c + (cp - c) * (perut * 0.92)[:, None]
    abu = halus(0.45, 0.95, n[:, 1]) * halus(0.42, 0.7, fbm(q, 17.0, 3, 91)) * 0.4  # ash lying on whatever faces up
    c = c + (np.array([0.17, 0.155, 0.14]) - c) * abu[:, None]
    c = c + (np.array([0.1, 0.016, 0.012]) - c) * (mulut * 0.95)[:, None]
    tepi = (1 - halus(lebar * 0.8, lebar * 3.0, c2 - c1)) * mana
    c = c * (1 - 0.6 * tepi)[:, None]
    panas = np.clip(retak * 1.15, 0, 1)
    c = c * (1 - panas)[:, None] + panas[:, None] * np.array([0.55, 0.1, 0.012])
    kasar = 0.86 - 0.24 * (1 - perut) * sisik * (0.5 + 0.5 * si) - 0.45 * mulut
    P.warnai(o, 'warna', np.clip(c, 0.004, 1))
    P.warnai(o, 'topeng', np.stack([np.clip(kasar, 0.2, 1), np.zeros(len(q)), panas ** 1.4], 1))


# the coarse model comes from the smooth body: its surface then unfolds into few pieces, and the scales live in the texture
lb, lr = P.salin(badan, 'lb'), P.salin(rahang, 'lr')
kulit(badan)
kulit(rahang, True)
catat('skin detail')

# columns, fine version: rounded edges, chipped faces, embers at the foot
ktinggi, _ = buat_kolom('kolomhalus', True)
P.ubah(ktinggi, 'BEVEL', width=0.0024, segments=2, limit_method='NONE')
P.ubah(ktinggi, 'SUBSURF', levels=2, subdivision_type='SIMPLE')
q, n = P.titik(ktinggi), P.arah(ktinggi)
from scipy_free import terdekat_kolom  # noqa: E402  (small helper beside this file)
tk, hk, idk = terdekat_kolom(q, KOLOM)
d = 0.0042 * (fbm(q, 38.0, 4, 101) - 0.5) + 0.0016 * (derau(q * [1, 1, 1], 120.0, 7) - 0.5) - 0.0016 * (np.abs(((tk * 46 + idk * 7) % 1) - 0.5) > 0.44)
P.pindah(ktinggi, q + n * d[:, None])
nada = 0.65 + 0.7 * ((idk * 0.618) % 1)
c = np.array([0.135, 0.127, 0.125])[None] * nada[:, None] * (0.45 + 1.1 * fbm(q, 30.0, 4, 111))[:, None]
puncak = halus(0.55, 0.9, (n * np.array([k[1] / np.linalg.norm(k[1]) for k in KOLOM])[idk]).sum(1))
c = c + (np.array([0.27, 0.25, 0.23]) - c) * (puncak * 0.55 * halus(0.3, 0.7, fbm(q, 40.0, 3, 5)))[:, None]
panas = np.clip(1 - np.maximum(tk + 0.004, 0) / np.minimum(0.007 + 0.02 * derau(q, 34.0, 9), hk * 0.3), 0, 1) ** 1.6 * halus(0.4, 0.62, fbm(q, 21.0, 3, 121))
c = c * (1 - 0.7 * panas)[:, None] + panas[:, None] * np.array([0.5, 0.09, 0.01])
P.warnai(ktinggi, 'warna', np.clip(c, 0.004, 1))
P.warnai(ktinggi, 'topeng', np.stack([0.8 - 0.25 * puncak, panas * 0, np.clip(panas * 1.1, 0, 1)], 1))
rt, _ = runcing('rapat', True)
TINGGI = [badan, rahang, ktinggi, *rt]
for o in TINGGI:
    P.mulus(o)
catat('fine model', sum(P.segitiga(o) for o in TINGGI), 'triangles')
if 'cepat' in A:  # only a look at the sculpture, nothing is baked or saved
    P.lihat(FOTO, 'cepat', TINGGI, {k: v for k, v in SUDUT.items() if k in '123'}, contoh=10, ukuran=(560, 560))
    sys.exit()

# coarse model
P.ubah(lb, 'DECIMATE', ratio=17000 / P.segitiga(lb))
P.ubah(lr, 'DECIMATE', ratio=1500 / P.segitiga(lr))
lk, tk_ = buat_kolom('lk', False)
lt, tr_ = runcing('kasar', False)
catat('decimated')

KAPSUL = {
    'pinggul': [([0, 0.4, 0.0], [0, 0.44, 0.02], 0.115)], 'dada': [([0, 0.52, 0.03], [0, 0.65, 0.05], 0.125)],
    'leher': [([0, 0.7, 0.09], [0, 0.755, 0.13], 0.078)], 'kepala': [(kep(0, 0.03, 0), kep(0, 0.02, 0.13), 0.06)],
}
for s, k in ((-1, 'Ki'), (1, 'Ka')):
    a, b, c = di('lengan' + k, 0, 0, 0), di('hasta' + k, 0, 0, 0), di('hasta' + k, 0, -0.2, 0)
    KAPSUL |= {'lengan' + k: [(a, b, 0.043)], 'hasta' + k: [(b, c, 0.036)], 'paha' + k: [([s * 0.108, 0.35, 0.02], [s * 0.105, 0.206, 0.131], 0.075)], 'betis' + k: [([s * 0.105, 0.206, 0.131], [s * 0.105, 0.055, 0.0], 0.045)], 'telapak' + k: [([s * 0.105, 0.025, -0.05], [s * 0.105, 0.02, 0.13], 0.045)]}
for i in range(9):
    KAPSUL[f'ekor{i}'] = [(EKOR[i + 1], EKOR[i + 2], R_EKOR[i + 1])]
NAMA = list(SENDI)


def bobot(q):
    """Each point follows the bones whose flesh is nearest; joints bend over a few hundredths of the height."""
    D = np.full((len(q), len(NAMA)), 9.0)
    for b, L in KAPSUL.items():
        for a, c, r in L:
            a, c = np.array(a, float), np.array(c, float)
            u = c - a
            t_ = np.clip(((q - a) @ u) / (u @ u), 0, 1)
            D[:, NAMA.index(b)] = np.minimum(D[:, NAMA.index(b)], np.linalg.norm(q - a - t_[:, None] * u, axis=1) - r)
    W = np.exp(-(D - D.min(1, keepdims=True)) / 0.0105)
    # a foot or a hand never pulls at the other side
    for i, b in enumerate(NAMA):
        if b.endswith('Ki'):
            W[:, i] *= halus(-0.012, 0.012, -q[:, 0])
        if b.endswith('Ka'):
            W[:, i] *= halus(-0.012, 0.012, q[:, 0])
    s = np.sort(W, 1)[:, -4][:, None]
    W = np.where(W >= s, W, 0)
    return W / W.sum(1, keepdims=True)


def pasang(o, W):
    for i, b in enumerate(NAMA):
        g_ = o.vertex_groups.new(name=b)
        w = W[:, i]
        for lv in np.unique(np.round(w[w > 0.004], 2)):
            g_.add(np.nonzero(np.round(w, 2) == lv)[0].tolist(), float(max(lv, 0.01)), 'REPLACE')


def kaku(tul):
    W = np.zeros((len(tul), len(NAMA)))
    W[np.arange(len(tul)), [NAMA.index(b) for b in tul]] = 1
    return W


pasang(lb, bobot(P.titik(lb)))
pasang(lr, kaku(['rahang'] * len(lr.data.vertices)))
# columns follow the skin they stand on
dasar = np.concatenate([np.repeat([k[0]], 2 * len(k[2]), 0) for k in KOLOM])
pasang(lk, bobot(dasar))
rendah = [lb, lr, lk]
i0 = 0
for o in lt:
    n_ = len(o.data.vertices)
    pasang(o, kaku(tr_[i0:i0 + n_]))
    i0 += n_
low = P.satukan([lb, lr, lk, *lt], 'Titan' if TITAN else 'Kaiju')
P.ubah(low, 'TRIANGULATE')
P.mulus(low)
catat('coarse model', P.segitiga(low), 'triangles')

# texture space: the head gets twice the share, since people look at it
for a in [c.name for c in low.data.color_attributes]:
    low.data.color_attributes.remove(low.data.color_attributes[a])
P.pilih(low)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(64), island_margin=0.0)
bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.average_islands_scale()
bpy.ops.object.mode_set(mode='OBJECT')
q = P.titik(low)
uv = np.empty(len(low.data.loops) * 2, np.float32)
low.data.uv_layers.active.data.foreach_get('uv', uv)
uv = uv.reshape(-1, 2)
li = np.empty(len(low.data.loops), np.int32)
low.data.loops.foreach_get('vertex_index', li)
# one factor per island, or the pieces would tear
import collections  # noqa: E402
fl = [list(p.loop_indices) for p in low.data.polygons]
kunci = collections.defaultdict(list)
for i, L in enumerate(fl):
    for j in L:
        kunci[(li[j], round(float(uv[j, 0]), 5), round(float(uv[j, 1]), 5))].append(i)
ind = list(range(len(fl)))


def akar(a):
    while ind[a] != a:
        ind[a] = ind[ind[a]]
        a = ind[a]
    return a


for L in kunci.values():
    for b in L[1:]:
        ind[akar(b)] = akar(L[0])
pul = collections.defaultdict(list)
for i in range(len(fl)):
    pul[akar(i)].append(i)
for F in pul.values():
    L = [j for i in F for j in fl[i]]
    c = q[li[L]].mean(0)
    f = 2.0 if np.linalg.norm(c - kep(0, 0.01, 0.06)) < 0.13 else 1.0 if c[1] > 0.1 or c[2] < -0.1 else 0.85
    uv[L] *= f
low.data.uv_layers.active.data.foreach_set('uv', uv.ravel())
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(margin=0.0022, rotate=True, scale=True, shape_method='CONVEX')
bpy.ops.object.mode_set(mode='OBJECT')
catat('texture space', len(pul), 'islands')

for o in TINGGI:
    o.data.materials.clear()
TINGGI = [P.satukan(TINGGI, 'tinggi')]  # Blender bakes once per source object
P.mulus(TINGGI[0])
hasil = P.panggang(TINGGI, low, UK, jarak=0.0075, sinar=0.019, contoh_ao=20, ao_jauh=0.16)
low.data.materials.clear()
low.data.materials.append(P.paket(low.name, hasil))

rk = bpy.data.armatures.new('rangka')
ro = bpy.data.objects.new('rangka', rk)
bpy.context.scene.collection.objects.link(ro)
P.pilih(ro)
bpy.ops.object.mode_set(mode='EDIT')
for b in NAMA:
    e = rk.edit_bones.new(b)
    e.head = P.ke_blender(di(b, 0, 0, 0)[None])[0]
    e.tail = e.head + type(e.head)((0, 0, 0.03))
bpy.ops.object.mode_set(mode='OBJECT')
low.parent = ro
low.modifiers.new('rangka', 'ARMATURE').object = ro
low['diam'] = json.dumps({k: [round(float(v), 5) for v in SENDI[k].T.ravel()] for k in NAMA})
P.simpan(KELUAR, [low, ro], tangen=True)
if FOTO:
    P.potret_semua(FOTO, low.name.lower(), [low], SUDUT)
catat('done')
