"""Models, rigs and animates the giant robot Jagabaya: blender -b --python robot.py -- robot <out.glb> [uTEXTURE] [kasar] [gerak] [hanya=a,b] [foto=FOLDER] [simpan=FILE.blend] [dari=FILE.blend]

The design is our own. Five machines make it up: the red one is head and trunk, and each limb has its own colour. The
shoulders are three-tiered roofs, crest and chest plate have the outline of a gunungan, and the sword is a wavy keris.
Height is 1, the figure looks along +z, so its right side ("Ka") is at -x. `kasar` skips baking for a quick look;
`simpan` keeps the baked model and `dari` starts from it, to work on the motions alone; `gerak` with `foto` draws the
motions in place of the still pictures.
"""
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gerak as G
import mesin as M
import pahat as P
from gerak import Gerak, putar, sebagian, Rx, Ry, Rz
from pahat import catat, halus

A = M.A
KASAR, SIMPAN, DARI, HANYA = 'kasar' in A, *(next((a[len(k):] for a in A if a.startswith(k)), None) for k in ('simpan=', 'dari=', 'hanya='))
MERAH, GADING, NILA, EMAS, BAJA, HITAM, BILAH, HIJAU = range(10, 18)
M.CAT.update({MERAH: ((0.42, 0.016, 0.014), 0.3, 0.25), GADING: ((0.60, 0.575, 0.50), 0.36, 0.1), NILA: ((0.024, 0.062, 0.205), 0.32, 0.3), EMAS: ((0.66, 0.39, 0.085), 0.27, 0.95), BAJA: ((0.085, 0.09, 0.1), 0.46, 0.75), HITAM: ((0.022, 0.022, 0.027), 0.3, 0.35), BILAH: ((0.50, 0.51, 0.54), 0.2, 0.95), HIJAU: ((0.012, 0.125, 0.07), 0.32, 0.3)})
PIJAR, MATA = 0.62, 1.0  # glow numbers: blue-white lamps, amber eyes

# joint of every bone and the bone it hangs from; the side bones are written for the left
TULANG = {'akar': (None, (0, 0, 0)), 'pinggul': ('akar', (0, 0.475, 0)), 'perut': ('pinggul', (0, 0.525, 0)), 'dada': ('perut', (0, 0.59, 0)), 'leher': ('dada', (0, 0.80, 0)), 'kepala': ('leher', (0, 0.83, 0.004))}
SISI = {'bahu': ('dada', (0.150, 0.748, 0)), 'lengan': ('bahu', (0.186, 0.742, 0)), 'siku': ('lengan', (0.194, 0.588, 0)), 'tangan': ('siku', (0.196, 0.436, 0)), 'paha': ('pinggul', (0.074, 0.462, 0)), 'betis': ('paha', (0.082, 0.262, 0)), 'telapak': ('betis', (0.086, 0.064, -0.006)), 'ujung': ('telapak', (0.086, 0.020, 0.060)),
        # shells that turn the parts into machines while they fly (mesh Mesin)
        'sayap': ('dada', (0.125, 0.66, -0.03)), 'hidung': ('siku', (0.196, 0.45, 0)), 'sirip': ('siku', (0.196, 0.57, 0)), 'moncong': ('paha', (0.08, 0.40, 0)), 'ekor': ('betis', (0.084, 0.13, -0.03))}
for k_, s_ in (('Ki', 1), ('Ka', -1)):
    for n_, (i_, (x_, y_, z_)) in SISI.items():
        TULANG[n_ + k_] = (i_ + k_ if i_ in SISI else i_, (x_ * s_, y_, z_))
TULANG['keris'] = ('tanganKa', (-0.196, 0.394, 0.004))
TULANG['tudung'] = ('dada', (0, 0.80, -0.055))
SENDI = {k: np.array(v[1], float) for k, v in TULANG.items()}


class Bagian(M.Kulit):
    """Shell of one bone. `cermin` = -1 builds the right-hand twin of a part that is written for the left."""

    def __init__(self):
        super().__init__()
        self.cermin = 1

    def muka(self, titik, pan, cat=0, nyala=0):
        t = [(p[0] * self.cermin, p[1], p[2]) for p in titik]
        super().muka(t[::self.cermin], pan[::self.cermin], cat, nyala)

    def prisma(self, bid, poli, a, b, cat, ch=0.004, nyala=0, susut=(1, 1), geser=(0, 0), catsisi=None):
        """Outline in the plane `bid`, pushed from a to b along the third axis, with bevelled ends; the b end may shrink or shift."""
        q = np.array(poli, float)
        n = len(q)
        luas = sum(q[i][0] * q[(i + 1) % n][1] - q[(i + 1) % n][0] * q[i][1] for i in range(n))
        if luas < 0:
            q = q[::-1]
        tengah = (q.max(0) + q.min(0)) / 2
        ch = min(ch, abs(b - a) * 0.45)

        def ciut(p, d):  # moves every side inwards by d
            t = [p[(i + 1) % n] - p[i] for i in range(n)]
            nr = [np.array([-v[1], v[0]]) / max(1e-9, np.hypot(*v)) for v in t]
            o = []
            for i in range(n):
                m = nr[i - 1] + nr[i]
                m = m / max(0.35, np.dot(m, nr[i]))
                o.append(p[i] + m * d)
            return np.array(o)
        q2 = tengah + (q - tengah) * np.array(susut) + np.array(geser)
        arah_ = 1 if b > a else -1
        cincin = [(ciut(q, ch), a), (q + (q2 - q) * ch / abs(b - a), a + ch * arah_), (q2 + (q - q2) * ch / abs(b - a), b - ch * arah_), (ciut(q2, ch), b)]
        letak = {'xy': lambda u, v, w: (u, v, w), 'zy': lambda u, v, w: (w, v, u), 'xz': lambda u, v, w: (u, w, v)}[bid]
        balik = (bid != 'xy') != (b < a)
        s0 = M.rng.uniform(0, 9)
        kel = np.concatenate([[0], np.cumsum([math.dist(q[i], q[(i + 1) % n]) for i in range(n)])]) * 14 + s0

        def tambah(t, pan, c, ny=0):
            self.muka(t[::-1] if balik else t, pan[::-1] if balik else pan, c, ny)
        for j in range(3):
            (p, w), (r, z) = cincin[j], cincin[j + 1]
            for i in range(n):
                k = (i + 1) % n
                h0, h1 = (w - a) * 14, (z - a) * 14
                tambah([letak(*p[i], w), letak(*p[k], w), letak(*r[k], z), letak(*r[i], z)], [(kel[i], h0), (kel[i + 1], h0), (kel[i + 1], h1), (kel[i], h1)], cat if catsisi is None else catsisi, nyala if j == 2 else 0)
        p, w = cincin[3]
        tambah([letak(*v, w) for v in p], [(v[0] * 14 + s0, v[1] * 14) for v in p], cat, nyala)
        p, w = cincin[0]
        tambah([letak(*v, w) for v in p[::-1]], [(v[0] * 14 + s0, v[1] * 14) for v in p[::-1]], cat)

    def bubut(self, pusat, sumbu, prof, sisi, cat, nyala=0, pipih=(1, 1), fase=0.0):
        """Turned part around an axis; `prof` is [(radius, height)], `cat` and `nyala` may depend on the ring."""
        w = np.array(sumbu, float)
        w /= np.linalg.norm(w)
        u = np.cross(w, [0, 0, 1] if abs(w[2]) < 0.9 else [0, 1, 0])
        u /= np.linalg.norm(u)
        v = np.cross(w, u)
        c = np.array(pusat, float)
        a = np.linspace(0, math.tau, sisi + 1) + fase
        T = lambda i, j: c + u * math.cos(a[i]) * prof[j][0] * pipih[0] + v * math.sin(a[i]) * prof[j][0] * pipih[1] + w * prof[j][1]
        for j in range(len(prof) - 1):
            ct, ny = (cat(j) if callable(cat) else cat), (nyala(j) if callable(nyala) else nyala)
            h0, h1 = prof[j][1] * 14, prof[j + 1][1] * 14 + (0.3 if abs(prof[j][1] - prof[j + 1][1]) < 1e-6 else 0)
            for i in range(sisi):
                q = [T(i, j), T(i + 1, j), T(i + 1, j + 1), T(i, j + 1)]
                pan = [(i * 0.4, h0), (i * 0.4 + 0.4, h0), (i * 0.4 + 0.4, h1), (i * 0.4, h1)]
                if prof[j + 1][0] < 1e-6:
                    q, pan = q[:3], pan[:3]
                elif prof[j][0] < 1e-6:
                    q, pan = [q[0], q[2], q[3]], [pan[0], pan[2], pan[3]]
                self.muka(q, pan, ct, ny)


def kotak8(hx, hz, cx=0.0, cz=0.0, p=0.3):
    """Rectangle with cut corners, as an outline in the xz plane."""
    a, b = hx * (1 - p), hz * (1 - p)
    return [(cx + x, cz + z) for x, z in ((-a, -hz), (a, -hz), (hx, -b), (hx, b), (a, hz), (-a, hz), (-hx, b), (-hx, -b))]


def geser(poli, dx=0.0, dy=0.0, k=1.0):
    return [(x * k + dx, y * k + dy) for x, y in poli]


# half outline of a gunungan standing on 0 with height 1
GUNUNGAN = [(0.0, 0.0), (0.13, 0.0), (0.15, 0.09), (0.225, 0.2), (0.255, 0.34), (0.235, 0.47), (0.165, 0.6), (0.095, 0.73), (0.045, 0.87), (0.0, 1.0)]
GUNUNGAN = GUNUNGAN[1:] + [(-x, y) for x, y in GUNUNGAN[-2:0:-1]]


def badan(B):
    q = B['pinggul']
    q.prisma('xy', [(-0.05, 0.43), (-0.022, 0.402), (0.022, 0.402), (0.05, 0.43), (0.064, 0.47), (0.068, 0.512), (-0.068, 0.512), (-0.064, 0.47)], -0.044, 0.044, MERAH, 0.006)
    q.prisma('xy', [(-0.03, 0.43), (-0.016, 0.408), (0.016, 0.408), (0.03, 0.43), (0.034, 0.492), (-0.034, 0.492)], 0.040, 0.058, GADING, 0.004, susut=(0.8, 0.86))
    q.prisma('xz', kotak8(0.078, 0.056), 0.494, 0.520, EMAS, 0.004)
    q.prisma('xy', geser(GUNUNGAN, 0, 0.468, 0.074), 0.052, 0.070, EMAS, 0.003)
    q.prisma('xy', geser(GUNUNGAN, 0, 0.476, 0.052), 0.069, 0.074, MERAH, 0.002)
    q = B['perut']
    for i in range(5):
        y, r = 0.514 + i * 0.0165, 0.052 + (i % 2) * 0.004
        q.prisma('xz', kotak8(r, r * 0.76), y, y + 0.0165, BAJA if i % 2 else HITAM, 0.003)
    q.prisma('xy', [(-0.026, 0.518), (0.026, 0.518), (0.036, 0.556), (0.034, 0.592), (-0.034, 0.592), (-0.036, 0.556)], 0.034, 0.054, MERAH, 0.004, susut=(0.86, 0.9))
    for y in (0.535, 0.553, 0.571):
        q.prisma('xy', [(-0.02, y), (0.02, y), (0.022, y + 0.006), (-0.022, y + 0.006)], 0.052, 0.057, EMAS, 0.001)
    for s in (1, -1):
        q.cermin = s
        q.prisma('zy', [(-0.022, 0.522), (0.026, 0.522), (0.03, 0.588), (-0.026, 0.588)], 0.05, 0.062, BAJA, 0.003)

    q = B['dada']
    q.cermin = 1
    q.prisma('xy', [(-0.072, 0.588), (0.072, 0.588), (0.112, 0.636), (0.130, 0.70), (0.124, 0.775), (0.066, 0.802), (-0.066, 0.802), (-0.124, 0.775), (-0.130, 0.70), (-0.112, 0.636)], -0.062, 0.050, MERAH, 0.009)
    q.prisma('xy', [(-0.052, 0.59), (0.052, 0.59), (0.084, 0.632), (0.07, 0.65), (-0.07, 0.65), (-0.084, 0.632)], 0.045, 0.066, BAJA, 0.004, susut=(0.92, 0.9))
    for s in (1, -1):
        q.cermin = s
        q.prisma('xy', [(0.012, 0.660), (0.080, 0.642), (0.122, 0.684), (0.120, 0.752), (0.058, 0.784), (0.012, 0.760)], 0.045, 0.086, MERAH, 0.006, susut=(0.84, 0.80), geser=(-0.006, 0.0))
        q.prisma('xy', [(0.010, 0.652), (0.081, 0.633), (0.129, 0.681), (0.127, 0.756), (0.060, 0.792), (0.010, 0.768)], 0.040, 0.058, EMAS, 0.003)
        for i in range(3):  # air intakes under the breast plates
            y = 0.602 + i * 0.0125
            q.prisma('xy', [(0.030 + i * 0.004, y), (0.056 + i * 0.009, y), (0.060 + i * 0.009, y + 0.006), (0.032 + i * 0.004, y + 0.006)], 0.060, 0.071, HITAM, 0.0015)
        q.prisma('zy', [(-0.05, 0.64), (0.036, 0.64), (0.042, 0.70), (0.03, 0.735), (-0.05, 0.735)], 0.112, 0.137, GADING, 0.005, susut=(0.8, 0.8))
        q.bubut([0.118, 0.748, 0], [1, 0, 0], [(0.0, 0), (0.034, 0), (0.034, 0.02), (0.027, 0.024), (0.027, 0.034), (0.0, 0.034)], 14, BAJA)
        # collar
        q.prisma('xy', [(0.024, 0.796), (0.070, 0.792), (0.088, 0.806), (0.060, 0.846), (0.036, 0.838)], -0.036, 0.040, GADING, 0.005, susut=(0.9, 0.86))
        q.prisma('xy', [(0.060, 0.838), (0.088, 0.800), (0.096, 0.806), (0.064, 0.852)], -0.038, 0.030, EMAS, 0.002)
        # boosters and the two fins behind the shoulder
        q.bubut([0.044, 0.665, -0.112], [0.12, -0.92, -0.38], [(0.0, -0.05), (0.020, -0.05), (0.026, -0.03), (0.026, 0.012), (0.021, 0.02), (0.031, 0.056), (0.026, 0.056), (0.012, 0.02), (0.0, 0.018)], 14, lambda j: [BAJA, BAJA, GADING, EMAS, BAJA, BAJA, HITAM, HITAM][j], lambda j: PIJAR if j == 7 else 0)
        q.prisma('xy', [(0.040, 0.735), (0.095, 0.800), (0.178, 0.985), (0.196, 0.930), (0.188, 0.862), (0.150, 0.772), (0.085, 0.690), (0.045, 0.680)], -0.112, -0.100, MERAH, 0.003)
        q.prisma('xy', [(0.050, 0.725), (0.098, 0.783), (0.176, 0.945), (0.183, 0.902), (0.168, 0.850), (0.134, 0.775), (0.082, 0.706)], -0.101, -0.096, EMAS, 0.0015)
        q.prisma('xy', [(0.045, 0.690), (0.110, 0.720), (0.232, 0.835), (0.236, 0.790), (0.205, 0.728), (0.140, 0.665), (0.060, 0.640)], -0.122, -0.111, MERAH, 0.003)
        q.prisma('xy', [(0.062, 0.682), (0.112, 0.706), (0.216, 0.800), (0.214, 0.776), (0.188, 0.728), (0.134, 0.676), (0.070, 0.654)], -0.111, -0.106, GADING, 0.0015)
    q.cermin = 1
    q.prisma('xy', [(-0.062, 0.640), (0.062, 0.640), (0.070, 0.70), (0.058, 0.788), (-0.058, 0.788), (-0.070, 0.70)], -0.058, -0.116, BAJA, 0.007, susut=(0.82, 0.86))
    q.prisma('xy', [(-0.030, 0.665), (0.030, 0.665), (0.036, 0.71), (0.026, 0.775), (-0.026, 0.775), (-0.036, 0.71)], -0.110, -0.128, MERAH, 0.004, susut=(0.8, 0.86))
    # gunungan on the chest with the core in it
    q.prisma('xy', geser(GUNUNGAN, 0, 0.606, 0.198), 0.062, 0.096, EMAS, 0.004, susut=(0.94, 0.96))
    q.prisma('xy', geser(GUNUNGAN, 0, 0.618, 0.158), 0.094, 0.101, GADING, 0.002)
    q.prisma('xy', geser(GUNUNGAN, 0, 0.700, 0.052), 0.100, 0.105, MERAH, 0.0015)
    q.bubut([0, 0.664, 0.094], [0, 0, 1], [(0.029, 0.0), (0.029, 0.011), (0.026, 0.014), (0.0225, 0.014), (0.021, 0.009), (0.019, 0.012), (0.012, 0.0165), (0.0, 0.018)], 20, lambda j: EMAS if j < 4 else GADING, lambda j: PIJAR if j > 3 else 0)
    for s in (1, -1):
        q.cermin = s
        for y in (0.638, 0.690):
            q.prisma('xy', [(0.026, y), (0.034, y + 0.002), (0.034, y + 0.008), (0.026, y + 0.006)], 0.099, 0.103, EMAS, 0.001)

    q = B['leher']
    q.bubut([0, 0.79, 0], [0, 1, 0], [(0.0, 0), (0.030, 0), (0.030, 0.012), (0.025, 0.015), (0.025, 0.024), (0.028, 0.027), (0.028, 0.036), (0.022, 0.05), (0.0, 0.05)], 14, lambda j: BAJA if j % 2 else HITAM)

    q = B['kepala']
    q.cermin = 1
    q.bubut([0, 0, 0.002], [0, 1, 0], [(0.0, 0.832), (0.030, 0.832), (0.037, 0.842), (0.0405, 0.862), (0.0405, 0.886), (0.037, 0.904), (0.028, 0.919), (0.014, 0.927), (0.0, 0.929)], 18, MERAH, pipih=(1, 1.1), fase=math.pi / 18)
    q.prisma('xy', [(-0.022, 0.832), (-0.013, 0.820), (0.013, 0.820), (0.022, 0.832), (0.029, 0.858), (0.030, 0.876), (-0.030, 0.876), (-0.029, 0.858)], 0.020, 0.052, GADING, 0.004, susut=(0.84, 0.86))
    q.prisma('xy', [(-0.006, 0.822), (0.006, 0.822), (0.0045, 0.866), (-0.0045, 0.866)], 0.049, 0.0565, GADING, 0.0015)
    q.prisma('xy', [(-0.036, 0.889), (-0.037, 0.875), (-0.010, 0.868), (0, 0.863), (0.010, 0.868), (0.037, 0.875), (0.036, 0.889), (0, 0.880)], 0.026, 0.0505, GADING, 0.0015, nyala=MATA)
    q.prisma('xy', [(-0.043, 0.904), (-0.041, 0.890), (0, 0.8805), (0.041, 0.890), (0.043, 0.904), (0, 0.894)], 0.022, 0.058, EMAS, 0.002, susut=(0.92, 1))
    q.prisma('xy', geser(GUNUNGAN, 0, 0.892, 0.108), 0.036, 0.052, EMAS, 0.002, susut=(0.94, 0.97))
    q.prisma('xy', geser(GUNUNGAN, 0, 0.899, 0.080), 0.051, 0.056, MERAH, 0.0015)
    q.prisma('xy', [(0, 0.912), (0.0065, 0.921), (0, 0.936), (-0.0065, 0.921)], 0.055, 0.060, GADING, 0.0015, nyala=PIJAR)
    for s in (1, -1):
        q.cermin = s
        for i in (0, 1):
            q.prisma('xy', [(0.007, 0.836 + i * 0.009), (0.019, 0.838 + i * 0.009), (0.020, 0.842 + i * 0.009), (0.007, 0.840 + i * 0.009)], 0.0485, 0.0525, HITAM, 0.0008)
        q.prisma('zy', [(-0.022, 0.840), (0.018, 0.836), (0.028, 0.862), (0.018, 0.888), (-0.022, 0.888)], 0.034, 0.047, GADING, 0.003, susut=(0.8, 0.84))
        q.bubut([0.044, 0.868, 0.0], [1, 0, 0], [(0.0, 0), (0.013, 0), (0.013, 0.007), (0.009, 0.010), (0.0, 0.010)], 12, EMAS)
        q.prisma('zy', [(0.010, 0.878), (0.002, 0.906), (-0.026, 0.950), (-0.066, 0.988), (-0.048, 0.936), (-0.034, 0.896), (-0.026, 0.864), (-0.008, 0.856)], 0.0445, 0.0535, EMAS, 0.002)
        q.prisma('zy', [(0.000, 0.884), (-0.006, 0.904), (-0.028, 0.938), (-0.050, 0.960), (-0.040, 0.926), (-0.028, 0.892), (-0.018, 0.870)], 0.053, 0.0555, MERAH, 0.001)


def lengan(B, s, k, warna):
    q = B['bahu' + k]
    q.cermin = s
    q.bubut([0.186, 0.742, 0], [1, 0, 0], [(0.0, -0.032), (0.024, -0.032), (0.034, -0.016), (0.036, 0), (0.034, 0.016), (0.024, 0.030), (0.0, 0.032)], 14, BAJA)
    # three roofs on top of each other, each with a gold eave
    for y0, y1, r0, r1, c in ((0.752, 0.762, 0.062, 0.062, EMAS), (0.762, 0.790, 0.060, 0.042, warna), (0.790, 0.797, 0.048, 0.048, EMAS), (0.797, 0.820, 0.046, 0.030, warna), (0.820, 0.826, 0.035, 0.035, EMAS), (0.826, 0.850, 0.033, 0.012, warna), (0.850, 0.866, 0.010, 0.003, EMAS)):
        q.prisma('xz', kotak8(r0, r0 * 1.04, 0.188, 0, 0.16), y0, y1, c, 0.002, susut=(r1 / r0, r1 / r0))
    q.prisma('zy', [(-0.052, 0.700), (0.052, 0.700), (0.062, 0.752), (-0.062, 0.752)], 0.226, 0.248, warna, 0.004, susut=(0.86, 0.9))
    q.prisma('zy', [(-0.030, 0.708), (0.030, 0.708), (0.038, 0.746), (-0.038, 0.746)], 0.246, 0.253, EMAS, 0.002)
    q = B['lengan' + k]
    q.cermin = s
    q.bubut([0.190, 0, 0], [0, 1, 0], [(0.0, 0.585), (0.021, 0.585), (0.021, 0.735), (0.0, 0.735)], 12, BAJA)
    q.prisma('xy', [(0.164, 0.618), (0.216, 0.618), (0.222, 0.650), (0.220, 0.706), (0.162, 0.706), (0.160, 0.650)], -0.033, 0.034, GADING, 0.005)
    q.prisma('xy', [(0.174, 0.630), (0.206, 0.630), (0.210, 0.690), (0.170, 0.690)], 0.032, 0.040, warna, 0.002)
    q = B['siku' + k]
    q.cermin = s
    q.bubut([0.194, 0.588, 0], [1, 0, 0], [(0.0, -0.034), (0.018, -0.034), (0.026, -0.028), (0.026, 0.028), (0.018, 0.036), (0.0, 0.036)], 14, lambda j: EMAS if j in (0, 4) else BAJA)
    q.prisma('xy', [(0.164, 0.450), (0.228, 0.450), (0.237, 0.478), (0.236, 0.535), (0.224, 0.574), (0.168, 0.574), (0.156, 0.535), (0.155, 0.478)], -0.037, 0.038, warna, 0.006)
    q.prisma('xz', kotak8(0.043, 0.041, 0.196), 0.442, 0.464, EMAS, 0.003)
    q.prisma('xz', kotak8(0.041, 0.040, 0.196), 0.552, 0.562, EMAS, 0.002)
    q.prisma('zy', [(-0.026, 0.466), (0.026, 0.466), (0.036, 0.520), (0.020, 0.575), (0.0, 0.625), (-0.020, 0.575), (-0.036, 0.520)], 0.234, 0.246, EMAS, 0.003)
    q.prisma('zy', [(-0.020, 0.474), (0.020, 0.474), (0.028, 0.520), (0.014, 0.570), (0.0, 0.604), (-0.014, 0.570), (-0.028, 0.520)], 0.245, 0.251, GADING, 0.002)
    q.prisma('zy', [(-0.004, 0.490), (0.004, 0.490), (0.004, 0.556), (-0.004, 0.556)], 0.250, 0.2535, GADING, 0.001, nyala=PIJAR)
    q.prisma('xy', [(0.176, 0.472), (0.216, 0.472), (0.222, 0.535), (0.170, 0.535)], 0.036, 0.046, BAJA, 0.003)
    q = B['tangan' + k]
    q.cermin = s
    q.bubut([0.196, 0, 0], [0, 1, 0], [(0.0, 0.424), (0.020, 0.424), (0.020, 0.448), (0.0, 0.448)], 10, HITAM)
    q.prisma('xy', [(0.176, 0.388), (0.216, 0.388), (0.220, 0.402), (0.216, 0.430), (0.176, 0.430), (0.173, 0.402)], -0.027, 0.029, BAJA, 0.004)
    for i in range(4):
        z = -0.024 + i * 0.0132
        q.prisma('xy', [(0.172, 0.366), (0.206, 0.362), (0.219, 0.370), (0.222, 0.392), (0.206, 0.396), (0.176, 0.390)], z, z + 0.0122, GADING, 0.0022)
    q.prisma('zy', [(0.004, 0.372), (0.030, 0.376), (0.036, 0.398), (0.026, 0.416), (0.010, 0.402)], 0.166, 0.178, GADING, 0.003)
    q.prisma('zy', [(-0.026, 0.396), (0.028, 0.396), (0.024, 0.428), (-0.022, 0.428)], 0.217, 0.226, warna, 0.002)


def tungkai(B, s, k, warna, lawan):
    q = B['paha' + k]
    q.cermin = s
    q.bubut([0.074, 0.462, 0], [1, 0, 0], [(0.0, -0.036), (0.026, -0.036), (0.032, -0.024), (0.032, 0.026), (0.024, 0.034), (0.0, 0.034)], 14, BAJA)
    q.prisma('xz', kotak8(0.027, 0.029, 0.078), 0.262, 0.462, BAJA, 0.004)
    q.prisma('xy', [(0.044, 0.300), (0.118, 0.300), (0.124, 0.352), (0.119, 0.432), (0.050, 0.420), (0.040, 0.352)], -0.040, 0.042, lawan, 0.006, susut=(0.94, 1))
    q.prisma('xy', [(0.056, 0.312), (0.106, 0.312), (0.111, 0.352), (0.104, 0.400), (0.060, 0.400), (0.052, 0.352)], 0.040, 0.052, warna, 0.003, susut=(0.84, 0.88))
    q.prisma('xy', [(0.028, 0.418), (0.092, 0.404), (0.104, 0.486), (0.030, 0.492)], 0.040, 0.064, MERAH, 0.004, susut=(0.86, 0.88))
    q.prisma('xy', [(0.040, 0.428), (0.084, 0.418), (0.092, 0.474), (0.041, 0.478)], 0.062, 0.068, EMAS, 0.002)
    q.prisma('zy', [(-0.042, 0.392), (0.040, 0.392), (0.050, 0.488), (0.030, 0.498), (-0.034, 0.498), (-0.050, 0.488)], 0.112, 0.132, MERAH, 0.005, susut=(0.84, 0.86))
    q.prisma('zy', [(-0.026, 0.408), (0.024, 0.408), (0.032, 0.478), (-0.032, 0.478)], 0.130, 0.1365, EMAS, 0.002)
    q = B['betis' + k]
    q.cermin = s
    q.bubut([0.082, 0.262, 0], [1, 0, 0], [(0.0, -0.040), (0.022, -0.040), (0.029, -0.032), (0.029, 0.034), (0.022, 0.042), (0.0, 0.042)], 14, lambda j: EMAS if j in (0, 4) else BAJA)
    q.prisma('xy', [(0.040, 0.072), (0.130, 0.072), (0.137, 0.108), (0.131, 0.196), (0.116, 0.246), (0.050, 0.246), (0.036, 0.196), (0.033, 0.108)], -0.046, 0.042, warna, 0.007)
    q.prisma('xz', kotak8(0.055, 0.051, 0.085), 0.070, 0.092, EMAS, 0.004)
    q.prisma('xy', [(0.050, 0.094), (0.118, 0.094), (0.124, 0.134), (0.112, 0.226), (0.056, 0.226), (0.045, 0.134)], 0.038, 0.054, EMAS, 0.004, susut=(0.94, 0.95))
    q.prisma('xy', [(0.057, 0.102), (0.111, 0.102), (0.116, 0.136), (0.105, 0.218), (0.063, 0.218), (0.052, 0.136)], 0.053, 0.063, lawan, 0.003, susut=(0.9, 0.93))
    q.prisma('xy', [(0.080, 0.118), (0.088, 0.118), (0.088, 0.196), (0.080, 0.196)], 0.0615, 0.0655, GADING, 0.001, nyala=PIJAR)
    q.prisma('zy', [(-0.040, 0.084), (-0.064, 0.108), (-0.070, 0.164), (-0.056, 0.222), (-0.040, 0.236)], 0.052, 0.116, BAJA, 0.006, susut=(1, 0.95))
    for i in range(3):
        y = 0.120 + i * 0.026
        q.prisma('xy', [(0.060, y), (0.108, y), (0.108, y + 0.012), (0.060, y + 0.012)], -0.066, -0.074, HITAM, 0.002)
    q.prisma('zy', [(-0.034, 0.110), (0.022, 0.104), (0.034, 0.182), (0.004, 0.262), (-0.040, 0.292), (-0.030, 0.200)], 0.132, 0.143, warna, 0.003)
    q.prisma('zy', [(-0.024, 0.122), (0.014, 0.118), (0.022, 0.180), (-0.002, 0.240), (-0.026, 0.262), (-0.019, 0.196)], 0.142, 0.147, EMAS, 0.0015)
    q.prisma('xy', [(0.082, 0.224), (0.110, 0.240), (0.112, 0.282), (0.082, 0.306), (0.052, 0.282), (0.054, 0.240)], 0.024, 0.066, warna, 0.006, susut=(0.72, 0.74))
    q.prisma('xy', [(0.082, 0.244), (0.096, 0.254), (0.096, 0.274), (0.082, 0.286), (0.068, 0.274), (0.068, 0.254)], 0.064, 0.072, EMAS, 0.002)
    q = B['telapak' + k]
    q.cermin = s
    q.prisma('zy', [(-0.074, 0.0), (0.112, 0.0), (0.119, 0.013), (-0.077, 0.013)], 0.036, 0.137, HITAM, 0.002)
    q.prisma('zy', [(-0.068, 0.012), (0.110, 0.012), (0.113, 0.026), (0.082, 0.047), (0.040, 0.066), (-0.048, 0.070), (-0.070, 0.048)], 0.041, 0.132, warna, 0.006)
    q.prisma('zy', [(0.062, 0.010), (0.116, 0.010), (0.119, 0.026), (0.092, 0.047), (0.062, 0.058)], 0.037, 0.136, EMAS, 0.005)
    q.prisma('zy', [(-0.076, 0.010), (-0.040, 0.010), (-0.040, 0.050), (-0.072, 0.044)], 0.038, 0.135, BAJA, 0.004)
    q.bubut([0.086, 0.066, -0.006], [1, 0, 0], [(0.0, -0.042), (0.020, -0.042), (0.026, -0.034), (0.026, 0.034), (0.020, 0.042), (0.0, 0.042)], 12, BAJA)


def keris(q):
    """Blade of nine waves along +z from the fist; the edges look up and down."""
    x, y, z = SENDI['keris']
    q.bubut([x, y, z], [0, 0, 1], [(0.0, -0.058), (0.012, -0.056), (0.015, -0.046), (0.010, -0.036), (0.0095, 0.030), (0.016, 0.040), (0.016, 0.050), (0.0, 0.050)], 12, lambda j: EMAS if j not in (3,) else HITAM)
    q.prisma('zy', [(z + 0.046, y - 0.036), (z + 0.056, y - 0.050), (z + 0.072, y - 0.020), (z + 0.078, y + 0.018), (z + 0.064, y + 0.078), (z + 0.052, y + 0.060), (z + 0.046, y + 0.020)], x - 0.0085, x + 0.0085, EMAS, 0.002)
    n, L, luk = 72, 0.74, 4.5
    lebar = lambda t: 0.034 * (1 - 0.42 * t) * min(1.0, ((1 - t) / 0.16)) ** 0.75
    gel = lambda t: math.sin(t * luk * math.tau) * 0.0105 * min(1, t * 6) * (1 - 0.55 * t)
    tebal = lambda t: 0.0082 * (1 - 0.6 * t)
    R = []
    for i in range(n + 1):
        t = i / n
        zi, c, w, d = z + 0.066 + t * L, y + gel(t), max(1e-4, lebar(t)), tebal(t)
        R.append([(x, c + w, zi), (x + d * 0.62, c + w * 0.52, zi), (x + d, c + w * 0.2, zi), (x + d, c - w * 0.2, zi), (x + d * 0.62, c - w * 0.52, zi), (x, c - w, zi), (x - d * 0.62, c - w * 0.52, zi), (x - d, c - w * 0.2, zi), (x - d, c + w * 0.2, zi), (x - d * 0.62, c + w * 0.52, zi)])
    for i in range(n):
        for j in range(10):
            k = (j + 1) % 10
            ny = PIJAR if j in (2, 7) and 0.03 < i / n < 0.9 else 0
            q.muka([R[i][j], R[i + 1][j], R[i + 1][k], R[i][k]], [(j * 0.7, i * 0.21), (j * 0.7, i * 0.21 + 0.21), (j * 0.7 + 0.7, i * 0.21 + 0.21), (j * 0.7 + 0.7, i * 0.21)], BILAH, ny)
    q.muka([R[0][j] for j in range(10)], [(0, 0)] * 10, BILAH)


def buat():
    B = {k: Bagian() for k in TULANG}
    badan(B)
    lengan(B, 1, 'Ki', HIJAU)
    lengan(B, -1, 'Ka', NILA)
    tungkai(B, 1, 'Ki', GADING, MERAH)
    tungkai(B, -1, 'Ka', HITAM, GADING)
    keris(B['keris'])
    return kulit(B)


def kulit(B):
    O = []
    for k, q in B.items():
        if q.v:
            # Limbs are drawn slim and thickened around their joints here
            x, z = {'siku': (1.15, 1.15), 'tangan': (1.2, 1.2), 'lengan': (1.1, 1.12), 'betis': (1.1, 1.16), 'telapak': (1.08, 1.12), 'paha': (1.06, 1.14)}.get(k[:-2], (1, 1))
            q.v = [SENDI[k] + (v - SENDI[k]) * [x, 1, z] for v in q.v]
            o = q.benda(k)
            o.vertex_groups.new(name=k).add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
            M.tajam(o, 34)
            O.append(o)
    return O


def buat_mesin():
    """Nose cones, wings, tail planes and engines: folded away once the parts have joined."""
    B = {k: Bagian() for k in TULANG}
    q = B['tudung']
    q.bubut([0, 0.792, -0.004], [0, 1, 0], [(0.0, 0), (0.104, 0), (0.108, 0.016), (0.106, 0.026), (0.098, 0.09), (0.079, 0.165), (0.053, 0.228), (0.034, 0.262), (0.016, 0.284), (0.0, 0.292)], 22, lambda j: [EMAS, EMAS, EMAS, MERAH, MERAH, MERAH, GADING, GADING, EMAS][j], pipih=(1, 0.74))
    q.prisma('xy', geser(GUNUNGAN, 0, 0.806, 0.150), 0.040, 0.080, EMAS, 0.003, susut=(0.92, 0.94))
    q.prisma('xy', geser(GUNUNGAN, 0, 0.816, 0.114), 0.078, 0.085, GADING, 0.002)
    q.bubut([0, 0.830, -0.066], [0, 1, 0.16], [(0.0, 0), (0.026, 0.012), (0.034, 0.04), (0.030, 0.082), (0.016, 0.118), (0.0, 0.13)], 14, lambda j: HITAM, lambda j: PIJAR * 0.55 if 0 < j < 4 else 0)
    for s in (1, -1):
        q.cermin = s
        q.prisma('xy', [(0.088, 0.806), (0.140, 0.812), (0.128, 0.850), (0.078, 0.948), (0.070, 0.900)], -0.010, 0.002, EMAS, 0.002)
    for k, s, w in (('Ki', 1, HIJAU), ('Ka', -1, NILA)):
        q = B['sayap' + k]
        q.cermin = s
        q.prisma('xy', [(0.118, 0.775), (0.205, 0.705), (0.440, 0.585), (0.446, 0.540), (0.300, 0.556), (0.118, 0.600)], -0.042, -0.024, MERAH, 0.004)
        q.prisma('xy', [(0.150, 0.722), (0.212, 0.675), (0.405, 0.578), (0.408, 0.566), (0.298, 0.580), (0.150, 0.622)], -0.025, -0.020, EMAS, 0.0015)
        q.prisma('xy', [(0.165, 0.696), (0.214, 0.660), (0.360, 0.588), (0.298, 0.596), (0.165, 0.636)], -0.021, -0.0175, GADING, 0.001)
        q.prisma('xy', [(0.150, 0.722), (0.212, 0.675), (0.405, 0.578), (0.408, 0.566), (0.298, 0.580), (0.150, 0.622)], -0.041, -0.046, EMAS, 0.0015)
        q.bubut([0.446, 0.500, -0.033], [0, 1, 0], [(0.0, 0), (0.012, 0), (0.017, 0.014), (0.017, 0.085), (0.010, 0.120), (0.0, 0.135)], 12, lambda j: GADING if j == 2 else EMAS, lambda j: PIJAR if j == 0 else 0)
        q = B['hidung' + k]
        q.cermin = s
        q.bubut([0.196, 0.458, 0], [0, -1, 0], [(0.0, 0), (0.052, 0), (0.056, 0.014), (0.054, 0.022), (0.050, 0.080), (0.037, 0.150), (0.022, 0.200), (0.010, 0.226), (0.0055, 0.232), (0.004, 0.292), (0.0, 0.294)], 18, lambda j: [EMAS, EMAS, EMAS, w, w, GADING, EMAS, BAJA, BAJA, BAJA][j])
        q.bubut([0.196, 0.420, 0.044], [0, -1, -0.24], [(0.0, 0), (0.015, 0.010), (0.019, 0.034), (0.012, 0.076), (0.0, 0.094)], 12, HITAM, lambda j: PIJAR * 0.55 if j in (1, 2) else 0)
        q = B['sirip' + k]
        q.cermin = s
        for m in (1, -1):
            f = lambda L: [(0.196 + m * (x - 0.196), y) for x, y in L]
            q.prisma('xy', f([(0.236, 0.478), (0.300, 0.560), (0.372, 0.668), (0.372, 0.706), (0.306, 0.672), (0.236, 0.632)]), -0.008, 0.008, w, 0.003)
            q.prisma('xy', f([(0.250, 0.520), (0.302, 0.586), (0.352, 0.664), (0.304, 0.644), (0.250, 0.612)]), 0.007, 0.0115, EMAS, 0.0012)
            q.prisma('xy', f([(0.250, 0.520), (0.302, 0.586), (0.352, 0.664), (0.304, 0.644), (0.250, 0.612)]), -0.007, -0.0115, EMAS, 0.0012)
            q.bubut([0.196, 0.640, m * 0.058], [0, 1, 0], [(0.0, -0.05), (0.014, -0.045), (0.022, -0.02), (0.022, 0.03), (0.018, 0.036), (0.027, 0.066), (0.022, 0.066), (0.010, 0.036), (0.0, 0.034)], 14, lambda j: [BAJA, BAJA, GADING, EMAS, BAJA, BAJA, HITAM, HITAM][j], lambda j: PIJAR if j == 7 else 0)
        q.prisma('zy', [(-0.040, 0.520), (-0.092, 0.610), (-0.128, 0.704), (-0.128, 0.734), (-0.080, 0.700), (-0.040, 0.660)], 0.190, 0.202, w, 0.003)
    for k, s, w, l in (('Ki', 1, GADING, MERAH), ('Ka', -1, HITAM, GADING)):
        q = B['moncong' + k]
        q.cermin = s
        q.bubut([0.080, 0.404, 0.006], [0, 1, 0], [(0.0, 0), (0.066, 0), (0.071, 0.014), (0.069, 0.026), (0.066, 0.090), (0.053, 0.155), (0.034, 0.202), (0.014, 0.232), (0.0, 0.240)], 20, lambda j: [EMAS, EMAS, EMAS, w, w, l, l, EMAS][j], pipih=(0.92, 1.02))
        q.prisma('xy', geser(GUNUNGAN, 0.080, 0.420, 0.120), 0.050, 0.079, EMAS, 0.003, susut=(0.92, 0.94))
        q.bubut([0.080, 0.470, -0.050], [0, 1, 0.22], [(0.0, 0), (0.018, 0.012), (0.024, 0.042), (0.016, 0.088), (0.0, 0.108)], 12, HITAM, lambda j: PIJAR * 0.55 if j in (1, 2) else 0)
        q = B['ekor' + k]
        q.cermin = s
        q.prisma('xy', [(0.128, 0.226), (0.214, 0.122), (0.262, 0.020), (0.262, -0.020), (0.206, 0.018), (0.128, 0.074)], -0.036, -0.020, w, 0.004)
        q.prisma('xy', [(0.146, 0.184), (0.212, 0.100), (0.246, 0.020), (0.206, 0.044), (0.146, 0.092)], -0.021, -0.0165, EMAS, 0.0015)
        q.prisma('zy', [(-0.056, 0.236), (-0.128, 0.120), (-0.168, 0.012), (-0.168, -0.024), (-0.118, 0.014), (-0.056, 0.074)], 0.078, 0.090, l, 0.003)
        for x in (0.052, 0.116):
            q.bubut([x, 0.096, -0.076], [0, -1, 0], [(0.0, -0.05), (0.018, -0.044), (0.027, -0.02), (0.027, 0.028), (0.022, 0.036), (0.034, 0.072), (0.028, 0.072), (0.012, 0.036), (0.0, 0.034)], 14, lambda j: [BAJA, BAJA, w, EMAS, BAJA, BAJA, HITAM, HITAM][j], lambda j: PIJAR if j == 7 else 0)
    return kulit(B)


SUDUT = {'depan': ([0.55, 0.62, 2.3], [0, 0.5, 0], 62), 'samping': ([2.2, 0.75, 0.75], [0, 0.5, 0], 62), 'belakang': ([-0.9, 0.95, -2.1], [0, 0.5, 0], 62), 'kepala': ([0.18, 0.9, 0.62], [0, 0.82, 0], 62), 'bawah': ([-0.45, 0.06, 1.15], [0, 0.55, 0], 32)}


def rias(O, nama='Jagabaya'):
    """One texture space for the whole figure, baked."""
    s = P.satukan(O, nama)
    catat(P.segitiga(s), 'triangles')
    M.bentang(s, 0.0022)
    pijar = lambda k: np.where(k > 0.8, k * np.array([1.0, 0.42, 0.06]), k / PIJAR * np.array([0.22, 0.72, 1.0]))
    M.panggang_sendiri(s, 9.0, 0.0016, pijar, garis=0.6, petak=(0.62, 0.74), ao_jauh=0.06)
    return s


def belah(s):
    """Triangles only, and the sword as a mesh of its own so that the page can hide it."""
    import bmesh
    for k in ('Ki', 'Ka'):  # the front of the foot bends on its own
        a, b = s.vertex_groups['telapak' + k], s.vertex_groups.get('ujung' + k) or s.vertex_groups.new(name='ujung' + k)
        q = P.titik(s)
        i = [v.index for v in s.data.vertices if v.groups[0].group == a.index and q[v.index][2] > 0.061]
        a.remove(i)
        b.add(i, 1.0, 'REPLACE')
    g, O = s.vertex_groups['keris'].index, []
    for nama, simpan_ in (('Jagabaya', lambda k: k != g), ('Keris', lambda k: k == g)):
        o = P.salin(s, nama + '_')
        b = bmesh.new()
        b.from_mesh(o.data)
        dl = b.verts.layers.deform.active
        bmesh.ops.delete(b, geom=[v for v in b.verts if not simpan_(next(iter(v[dl].keys())))], context='VERTS')
        b.to_mesh(o.data)
        b.free()
        for a in ('pan', 'cat', 'nyala'):
            if a in o.data.attributes:
                o.data.attributes.remove(o.data.attributes[a])
        P.ubah(o, 'TRIANGULATE', keep_custom_normals=True)
        O.append(o)
    for o in [x for x in bpy.data.objects if x.type == 'MESH' and x not in O and x.name != 'Mesin']:
        bpy.data.objects.remove(o)
    for o in O:
        o.name = o.data.name = o.name[:-1]
    return O


# rig

ANAK = {'pinggul': 'perut', 'perut': 'dada', 'dada': 'leher', 'leher': 'kepala', **{a + k: b + k for k in ('Ka', 'Ki') for a, b in (('bahu', 'lengan'), ('lengan', 'siku'), ('siku', 'tangan'), ('paha', 'betis'), ('betis', 'telapak'), ('telapak', 'ujung'))}}
UJUNG = {'akar': (0, 0.08, 0), 'kepala': (0, 0.1, 0), 'tangan': (0, -0.05, 0), 'ujung': (0, 0, 0.05), 'keris': (0, 0, 0.3), 'tudung': (0, 0.2, 0), 'sayap': (0.2, 0, 0), 'hidung': (0, -0.2, 0), 'sirip': (0, 0.1, 0), 'moncong': (0, 0.2, 0), 'ekor': (0, -0.1, 0)}
SAMPING = ('Ki', 1), ('Ka', -1)
# what the channels of the joining scene say while the figure is whole
UTUH = {'turun': (0,), 'tudung': (0, 1), **{a + k: v for k in ('Ki', 'Ka') for a, v in (('sayap', (0, 1)), ('lepasTangan', (0, 0, 0, 0.34)), ('lepasKaki', (0, 0, 0, 0, 0, 0, 0)), ('mesinTangan', (1, 1)), ('mesinKaki', (1, 1)))}}


def pecah(g, t):
    """Turns, shifts and sizes of all bones at a time. Legs follow the place of the foot unless they fly by themselves."""
    p, S, U = (lambda k, d=0.0: g(k, t - d) if k in g.D else np.array(UTUH[k], float)), {}, {}
    R = {k: np.eye(3) for k in TULANG}
    R['akar'], R['pinggul'] = putar(*p('akar')[3:]), putar(*p('h')[3:])
    S['akar'], S['pinggul'] = p('akar')[:3], p('h')[:3]
    for k in ('perut', 'dada', 'leher', 'kepala'):
        R[k] = putar(*p(k))
    lepas = 'turun' in g.D
    if lepas:
        S['leher'] = np.array([0, p('turun')[0], 0])
        a, U['tudung'] = p('tudung')
        R['tudung'] = Rx(-a)
    for k, s in SAMPING:
        x, y, z = p('lengan' + k)
        L, (ox, oy, oz, f) = putar(x, y * s, z * s), p('lepasTangan' + k)
        B = sebagian(L, f)  # the shoulder roof follows the arm a third of the way, or all of it while the arm flies
        R['bahu' + k], R['lengan' + k] = B, B.T @ L
        x, y, z = p('siku' + k)
        R['siku' + k] = Rx(x) @ Ry(y * s) @ Rz(z * s)
        x, y, z = p('tangan' + k, 0.02)
        R['tangan' + k] = putar(x, y * s, z * s)
        fx, fy, fz, angkat, serong = p('kaki' + k)
        H = R['pinggul']
        a = SENDI['pinggul'] + S['pinggul'] + H @ (SENDI['paha' + k] - SENDI['pinggul'])
        naik = math.sin(math.radians(max(0, angkat))) * 0.062  # a heel lifts while the toes stay
        c = np.array([fx * s, SENDI['telapak' + k][1] + fy + naik, fz + SENDI['telapak' + k][2] + naik * 0.3])
        F = Ry(serong * s * 0.7) @ (H @ np.array([0, 0.25, 1.0]))
        T, B = G.kaki(a, c, SENDI['betis' + k] - SENDI['paha' + k], SENDI['telapak' + k] - SENDI['betis' + k], F)
        K = Ry(serong * s) @ Rx(angkat)
        R['paha' + k], R['betis' + k], R['telapak' + k] = H.T @ T, T.T @ B, B.T @ K
        R['ujung' + k] = Rx(G.jari(fy, -0.8 * max(0, angkat), 0))
        if not lepas:
            continue
        S['bahu' + k] = np.array([ox * s, oy, oz])
        ox, oy, oz, x, z, w, tumit = p('lepasKaki' + k)
        S['paha' + k] = np.array([ox * s, oy, oz])
        for b, V in (('paha', putar(x, 0, z * s)), ('betis', np.eye(3)), ('telapak', Rx(tumit)), ('ujung', np.eye(3))):
            R[b + k] = R[b + k] @ sebagian(R[b + k].T @ V, w)
        a, U['sayap' + k] = p('sayap' + k)
        R['sayap' + k] = Ry(a * s)
        U['hidung' + k], U['sirip' + k] = p('mesinTangan' + k)
        U['moncong' + k], U['ekor' + k] = p('mesinKaki' + k)
    return R, S, {k: max(0.004, float(v)) for k, v in U.items()}


# motions

SIAGA = {'akar': (0, 0, 0, 0, 0, 0), 'h': (0, -0.050, 0, 5, -20, 0), 'perut': (3, 5, 0), 'dada': (4, 7, 0), 'leher': (0, 4, 0), 'kepala': (2, 4, 0), 'lenganKi': (-50, -6, 14), 'sikuKi': (-92, 0, 0), 'tanganKi': (0, 0, 0), 'lenganKa': (-30, -2, 20), 'sikuKa': (-104, 0, 0), 'tanganKa': (0, 0, 0), 'kakiKi': (0.105, 0, 0.10, 0, 8), 'kakiKa': (0.118, 0, -0.10, 0, 30)}
TEGAK = {'akar': (0, 0, 0, 0, 0, 0), 'h': (0, -0.006, 0, 0, 0, 0), 'perut': (0, 0, 0), 'dada': (0, 0, 0), 'leher': (0, 0, 0), 'kepala': (0, 0, 0), 'lenganKi': (0, 0, 12), 'sikuKi': (-10, 0, 0), 'tanganKi': (0, 0, 0), 'lenganKa': (0, 0, 12), 'sikuKa': (-10, 0, 0), 'tanganKa': (0, 0, 0), 'kakiKi': (0.100, 0, 0.0, 0, 8), 'kakiKa': (0.100, 0, 0.0, 0, 8)}
TELENTANG = {**TEGAK, 'akar': (0, 0.128, 0.30, -89, 0, 0), 'h': (0, -0.02, 0, 0, 0, 0), 'kepala': (8, 14, 0), 'lenganKi': (-12, 0, 58), 'sikuKi': (-24, 0, 0), 'lenganKa': (-8, 0, 44), 'sikuKa': (-36, 0, 0), 'kakiKi': (0.12, 0.03, 0.05, 24, 20), 'kakiKa': (0.10, 0.01, 0.01, 20, 24)}
BERLUTUT = {**TEGAK, 'h': (0, -0.215, -0.01, 8, 0, 0), 'perut': (8, 0, 0), 'dada': (14, 0, 0), 'leher': (8, 0, 0), 'kepala': (26, 0, 0), 'lenganKi': (-26, 0, 10), 'sikuKi': (-14, 0, 0), 'lenganKa': (-26, 0, 10), 'sikuKa': (-10, 0, 0), 'kakiKi': (0.105, 0, 0.13, 0, 6), 'kakiKa': (0.095, 0, -0.17, 62, 6)}
PADU = {**TEGAK, 'h': (0, -0.070, 0, 4, 0, 0), 'dada': (-6, 0, 0), 'kepala': (-2, 0, 0), 'lenganKi': (-14, 0, 44), 'sikuKi': (-96, 0, 0), 'lenganKa': (-14, 0, 44), 'sikuKa': (-96, 0, 0), 'kakiKi': (0.150, 0, 0.02, 0, 22), 'kakiKa': (0.150, 0, -0.02, 0, 22)}

KEPALA = {'leher': (3.0, 0.55), 'kepala': (3.0, 0.5)}
KIRI = {'lenganKi': (3.0, 0.55), 'sikuKi': (2.8, 0.5), 'tanganKi': (3.4, 0.5)}
KANAN = {'lenganKa': (3.0, 0.55), 'sikuKa': (2.8, 0.5), 'tanganKa': (3.4, 0.5)}
TANGAN = {**KEPALA, **KIRI, **KANAN}


def G_(lama, K, ulang=False, lentur=KEPALA, duluan=None):
    return Gerak(lama, K, ulang, lentur, duluan)


GERAK = {
    'siaga': G_(3.0, [(0, SIAGA), (0.75, {'h': (0.010, -0.058, 0.004, 6, -18, -1), 'dada': (5, 5, 1), 'kepala': (1, 5, 0), 'lenganKi': (-46, -6, 17), 'sikuKi': (-95, 0, 0), 'lenganKa': (-33, -2, 18)}), (1.5, {'h': (0, -0.046, 0, 4, -20, 0), 'dada': (3, 8, 0), 'lenganKi': (-52, -6, 13), 'sikuKi': (-90, 0, 0), 'lenganKa': (-28, -2, 21), 'sikuKa': (-107, 0, 0)}), (2.25, {'h': (-0.010, -0.058, -0.004, 6, -22, 1), 'dada': (5, 9, -1), 'kepala': (3, 2, 0), 'lenganKi': (-54, -6, 12), 'lenganKa': (-26, -2, 23), 'sikuKa': (-102, 0, 0)}), (3.0, SIAGA)], True, TANGAN),
    'tinjuKa': G_(1.2, [(0, SIAGA), (0.12, {'h': (0, -0.066, -0.010, 6, -28, 0)}), (0.34, {'h': (0, -0.070, -0.035, 0, -46, 0), 'perut': (2, -2, 0), 'dada': (0, -10, 0), 'leher': (0, 18, 0), 'kepala': (3, 28, 0), 'lenganKa': (22, 6, 34), 'sikuKa': (-122, 0, 0), 'lenganKi': (-70, 6, 12), 'sikuKi': (-62, 0, 0), 'kakiKa': (0.118, 0, -0.10, 0, 34)}), (0.5, {'h': (0.006, -0.080, 0.070, 11, 26, 0), 'perut': (6, 9, 0), 'dada': (6, 18, 0), 'leher': (-4, -16, 0), 'kepala': (-4, -30, 0), 'lenganKa': (-98, 34, 8), 'sikuKa': (-3, 0, 0), 'lenganKi': (-14, 0, 26), 'sikuKi': (-122, 0, 0), 'kakiKi': (0.105, 0, 0.19, 0, 4), 'kakiKa': (0.118, 0, -0.10, 24, 22)}, 'c'), (0.62, {'h': (0.008, -0.086, 0.078, 13, 31, 0), 'lenganKa': (-94, 40, 6)}), (0.86, {'h': (0, -0.062, 0.03, 7, -4, 0), 'dada': (5, 10, 0), 'lenganKa': (-60, 10, 18), 'sikuKa': (-84, 0, 0), 'kakiKi': (0.105, 0, 0.10, 0, 8)}), (1.2, SIAGA)], False, {**KEPALA, **KIRI}),
    'tinjuKi': G_(1.15, [(0, SIAGA), (0.12, {'h': (0, -0.064, -0.004, 5, -12, 0)}), (0.32, {'h': (0, -0.070, -0.02, 2, 22, 0), 'perut': (3, 6, 0), 'dada': (2, 18, 0), 'leher': (0, -14, 0), 'kepala': (3, -28, 0), 'lenganKi': (-26, 40, 48), 'sikuKi': (-84, 0, 0), 'lenganKa': (-56, -8, 12)}), (0.48, {'h': (-0.006, -0.078, 0.06, 7, -56, 0), 'perut': (3, -8, 0), 'dada': (4, -14, 0), 'leher': (0, 28, 0), 'kepala': (0, 44, 0), 'lenganKi': (-88, 26, 6), 'sikuKi': (-40, 0, 0), 'lenganKa': (-14, 0, 30), 'sikuKa': (-122, 0, 0), 'kakiKi': (0.09, 0, 0.17, 0, -20)}, 'c'), (0.62, {'h': (-0.008, -0.082, 0.064, 8, -64, 0), 'lenganKi': (-86, 0, 4)}), (0.84, {'h': (0, -0.060, 0.02, 6, -30, 0), 'lenganKi': (-62, 0, 14), 'sikuKi': (-84, 0, 0), 'kakiKi': (0.105, 0, 0.10, 0, 8)}), (1.15, SIAGA)], False, {**KEPALA, **KANAN}),
    'siku': G_(1.2, [(0, SIAGA), (0.32, {'h': (0, -0.150, 0.0, 20, -34, 0), 'perut': (8, 0, 0), 'dada': (12, -8, 0), 'leher': (-6, 14, 0), 'kepala': (-10, 16, 0), 'lenganKa': (20, 0, 20), 'sikuKa': (-70, 0, 0), 'lenganKi': (-70, 0, 12)}), (0.5, {'h': (0, -0.012, 0.055, -8, 24, 0), 'perut': (-4, 6, 0), 'dada': (-12, 14, 0), 'leher': (0, -12, 0), 'kepala': (-6, -24, 0), 'lenganKa': (-152, 24, 6), 'sikuKa': (-58, 0, 0), 'lenganKi': (16, 0, 26), 'sikuKi': (-110, 0, 0), 'kakiKi': (0.105, 0, 0.17, 0, 4), 'kakiKa': (0.115, 0, -0.08, 34, 20)}, 'c'), (0.66, {'h': (0, 0.0, 0.05, -12, 32, 0), 'lenganKa': (-166, 24, 4)}), (0.9, {'h': (0, -0.045, 0.02, 2, 0, 0), 'lenganKa': (-80, 8, 20), 'sikuKa': (-96, 0, 0), 'kakiKi': (0.105, 0, 0.10, 0, 8), 'kakiKa': (0.118, 0, -0.10, 0, 30)}), (1.2, SIAGA)], False, {**KEPALA, **KIRI}),
    'tendang': G_(1.35, [(0, SIAGA), (0.16, {'h': (0.012, -0.072, -0.01, 6, -24, 0)}), (0.36, {'h': (0.03, -0.03, 0.02, -8, 0, 0), 'dada': (8, 0, 0), 'kepala': (6, 0, 0), 'kakiKa': (0.07, 0.19, 0.10, 24, 5), 'kakiKi': (0.07, 0, 0.03, 0, 14), 'lenganKi': (-36, 0, 32), 'lenganKa': (-8, 0, 40)}), (0.54, {'h': (0.02, -0.012, 0.055, -27, 16, 0), 'dada': (16, -8, 0), 'kepala': (14, -6, 0), 'kakiKa': (0.03, 0.41, 0.38, -62, 0), 'lenganKa': (32, 0, 44), 'sikuKa': (-54, 0, 0), 'lenganKi': (-56, 0, 34)}, 'c'), (0.68, {'h': (0.02, -0.012, 0.06, -29, 18, 0), 'kakiKa': (0.03, 0.42, 0.385, -64, 0)}), (0.84, {'kakiKa': (0.05, 0.26, 0.20, -20, 4), 'h': (0.018, -0.03, 0.05, -12, 4, 0)}), (1.04, {'h': (0.008, -0.075, 0.04, 4, -8, 0), 'kakiKa': (0.10, 0.0, 0.02, 0, 12), 'dada': (8, 4, 0)}), (1.35, SIAGA)], False, TANGAN),
    'sapuan': G_(1.5, [(0, SIAGA), (0.26, {'akar': (0, 0, 0, 0, 34, 0), 'h': (0, -0.085, 0, 8, -6, 0), 'dada': (6, 22, 0), 'kepala': (2, -30, 0), 'lenganKi': (-40, 20, 40), 'lenganKa': (-60, 0, 20)}), (0.52, {'akar': (0, 0, 0, 0, -120, 0), 'h': (0.02, -0.03, 0, 4, 0, 8), 'dada': (6, -26, 0), 'kepala': (0, 40, 0), 'kakiKi': (0.10, 0.12, 0.0, 30, 0), 'kakiKa': (0.05, 0, 0.0, 24, 10), 'lenganKi': (-20, 0, 60), 'lenganKa': (-20, 0, 50), 'sikuKi': (-60, 0, 0), 'sikuKa': (-60, 0, 0)}),
                         (0.78, {'akar': (0, 0, 0, 0, -285, 0), 'h': (-0.02, -0.02, 0, 0, 0, 24), 'dada': (0, -10, -14), 'kepala': (0, 14, -8), 'kakiKi': (0.40, 0.42, 0.10, -30, 40), 'lenganKi': (10, 0, 70), 'lenganKa': (-60, 0, 40)}, 'c'), (0.92, {'akar': (0, 0, 0, 0, -322, 0), 'kakiKi': (0.36, 0.40, 0.18, -26, 30)}), (1.14, {'akar': (0, 0, 0, 0, -356, 0), 'h': (0, -0.075, 0, 8, -14, 4), 'dada': (6, 4, 0), 'kakiKi': (0.12, 0, 0.10, 0, 8), 'kakiKa': (0.118, 0, -0.10, 0, 30)}), (1.5, {**SIAGA, 'akar': (0, 0, 0, 0, -360, 0)})], False, TANGAN),
    'tebas': G_(1.4, [(0, SIAGA), (0.14, {'h': (0, -0.072, 0, 8, -26, 0)}), (0.42, {'h': (0, -0.03, -0.025, -5, -44, 0), 'perut': (-2, -4, 0), 'dada': (-10, -18, 0), 'leher': (0, 22, 0), 'kepala': (6, 34, 0), 'lenganKa': (-166, 10, 28), 'sikuKa': (-58, 0, 0), 'tanganKa': (20, 0, 0), 'lenganKi': (-70, -4, 14), 'sikuKi': (-54, 0, 0)}), (0.6, {'h': (0, -0.095, 0.08, 15, 32, 0), 'perut': (8, 11, 0), 'dada': (13, 22, 0), 'leher': (-10, -18, 0), 'kepala': (-14, -32, 0), 'lenganKa': (-66, 6, 6), 'sikuKa': (-5, 0, 0), 'tanganKa': (52, 0, 0), 'lenganKi': (30, 0, 38), 'sikuKi': (-64, 0, 0), 'kakiKi': (0.11, 0, 0.21, 0, 4), 'kakiKa': (0.12, 0, -0.13, 18, 34)}, 'c'), (0.76, {'lenganKa': (-24, -44, -2), 'tanganKa': (22, 0, 0), 'h': (0, -0.108, 0.085, 17, 42, 0)}), (1.05, {'h': (0, -0.070, 0.03, 8, 0, 0), 'lenganKa': (-28, -14, 12), 'sikuKa': (-60, 0, 0), 'tanganKa': (10, 0, 0), 'kakiKi': (0.105, 0, 0.10, 0, 8)}), (1.4, SIAGA)], False, {**KEPALA, **KIRI}),
    # up again from where the first cut ended
    'tebasBalik': G_(1.25, [(0, SIAGA), (0.3, {'h': (0, -0.115, 0.02, 16, 34, 0), 'perut': (6, 10, 0), 'dada': (12, 20, 0), 'leher': (-6, -16, 0), 'kepala': (-8, -30, 0), 'lenganKa': (-20, -56, -4), 'sikuKa': (-26, 0, 0), 'tanganKa': (20, 0, 0), 'lenganKi': (-60, 0, 14)}), (0.48, {'h': (0, -0.040, 0.07, -4, -26, 0), 'perut': (-3, -6, 0), 'dada': (-8, -12, 0), 'leher': (0, 14, 0), 'kepala': (2, 26, 0), 'lenganKa': (-96, 34, 30), 'sikuKa': (-4, 0, 0), 'tanganKa': (66, 0, 0), 'lenganKi': (10, 0, 40), 'sikuKi': (-70, 0, 0), 'kakiKi': (0.105, 0, 0.19, 0, 6)}, 'c'), (0.64, {'h': (0, -0.028, 0.07, -8, -40, 0), 'lenganKa': (-138, 50, 44), 'tanganKa': (50, 0, 0)}), (0.9, {'h': (0, -0.050, 0.03, 2, -24, 0), 'lenganKa': (-60, 10, 30), 'sikuKa': (-84, 0, 0), 'tanganKa': (10, 0, 0), 'kakiKi': (0.105, 0, 0.10, 0, 8)}), (1.25, SIAGA)], False, {**KEPALA, **KIRI}),
    # once round with the blade at arm's length
    'putar': G_(1.7, [(0, SIAGA), (0.34, {'akar': (0, 0, 0, 0, -40, 0), 'h': (0, -0.110, 0, 10, -14, 0), 'dada': (8, -20, 0), 'kepala': (0, 44, 0), 'lenganKa': (-60, 40, 60), 'sikuKa': (-40, 0, 0), 'tanganKa': (60, 0, 0), 'lenganKi': (-50, 0, 20)}), (0.62, {'akar': (0, 0, 0, 0, 120, 0), 'h': (0, -0.060, 0, 6, 10, 0), 'dada': (4, 10, 0), 'kepala': (0, -30, 0), 'lenganKa': (-84, 40, 30), 'sikuKa': (-4, 0, 0), 'tanganKa': (84, 0, 0), 'lenganKi': (10, 0, 60), 'sikuKi': (-40, 0, 0), 'kakiKa': (0.10, 0.09, 0.02, 24, 10), 'kakiKi': (0.06, 0, 0.02, 18, 10)}, 'c'), (0.86, {'akar': (0, 0, 0, 0, 322, 0), 'h': (0, -0.095, 0.07, 12, 24, 0), 'perut': (6, 8, 0), 'dada': (8, 20, 0), 'kepala': (-4, -30, 0), 'lenganKa': (-84, 6, 10), 'sikuKa': (-4, 0, 0), 'tanganKa': (80, 0, 0), 'kakiKi': (0.11, 0, 0.20, 0, 4), 'kakiKa': (0.12, 0, -0.12, 16, 30)}, 'l'), (1.04, {'akar': (0, 0, 0, 0, 354, 0), 'h': (0, -0.105, 0.075, 14, 36, 0), 'lenganKa': (-70, -40, 6)}), (1.3, {'akar': (0, 0, 0, 0, 360, 0), 'h': (0, -0.070, 0.02, 8, 0, 0), 'lenganKa': (-34, -8, 16), 'sikuKa': (-70, 0, 0), 'tanganKa': (10, 0, 0), 'kakiKi': (0.105, 0, 0.10, 0, 8)}), (1.7, {**SIAGA, 'akar': (0, 0, 0, 0, 360, 0)})], False, {**KEPALA, **KIRI}),
    'pamungkas': G_(3.0, [(0, SIAGA), (0.3, {'h': (0, -0.080, 0.02, 14, -10, 0), 'dada': (14, 0, 0), 'kepala': (12, 0, 0), 'lenganKa': (-20, 0, 14), 'lenganKi': (-30, 0, 12)}), (0.9, {'h': (0, -0.012, 0, -4, 0, 0), 'perut': (-3, 0, 0), 'dada': (-10, 0, 0), 'leher': (0, 0, 0), 'kepala': (8, 0, 0), 'lenganKa': (-166, -4, 4), 'sikuKa': (-22, 0, 0), 'tanganKa': (88, 0, 0), 'lenganKi': (-158, -14, 4), 'sikuKi': (-44, 0, 0), 'kakiKi': (0.10, 0, 0.05, 0, 8), 'kakiKa': (0.11, 0, -0.06, 0, 20)}), (1.6, {'h': (0, -0.016, -0.02, -8, 0, 0), 'dada': (-16, 0, 0), 'tanganKa': (72, 0, 0), 'lenganKa': (-174, -4, 4), 'kakiKi': (0.10, 0.05, 0.08, -8, 8)}), (1.8, {'h': (0, -0.14, 0.11, 17, 4, 0), 'perut': (10, 0, 0), 'dada': (21, 2, 0), 'leher': (-12, 0, 0), 'kepala': (-22, 0, 0), 'lenganKa': (-52, -8, 0), 'sikuKa': (-6, 0, 0), 'tanganKa': (30, 0, 0), 'lenganKi': (-54, -22, 0), 'sikuKi': (-14, 0, 0), 'kakiKi': (0.11, 0, 0.27, 0, 4), 'kakiKa': (0.12, 0, -0.17, 24, 30)}, 'c'), (1.98, {'h': (0, -0.152, 0.116, 20, 5, 0), 'lenganKa': (-40, -8, 0), 'tanganKa': (24, 0, 0)}), (2.4, {'h': (0, -0.146, 0.114, 18, 4, 0)}), (3.0, {**TEGAK, 'lenganKa': (-6, 0, 24), 'sikuKa': (-8, 0, 0), 'tanganKa': (46, 0, 0)})], False, {**KEPALA, **KIRI}),
    'tangkis': G_(1.2, [(0, SIAGA), (0.2, {'h': (0, -0.085, -0.03, 9, -8, 0), 'dada': (13, 2, 0), 'kepala': (10, 2, 0), 'lenganKi': (-76, -18, 8), 'sikuKi': (-96, -34, 0), 'lenganKa': (-76, -18, 8), 'sikuKa': (-96, -34, 0)}), (0.34, {'h': (0, -0.100, -0.060, 2, -8, 0), 'dada': (6, 2, 0), 'kakiKa': (0.125, 0, -0.17, 0, 34)}, 'c'), (0.8, {'h': (0, -0.080, -0.045, 6, -10, 0)}), (1.2, SIAGA)], False, KEPALA, {}),
    'hindar': G_(1.1, [(0, SIAGA), (0.12, {'h': (0.01, -0.060, 0.01, 6, -20, 0)}), (0.38, {'h': (0.045, -0.150, -0.05, 24, -34, -16), 'perut': (8, 0, -8), 'dada': (10, 0, -10), 'leher': (0, 6, 8), 'kepala': (-6, 14, 16), 'lenganKi': (-60, 0, 26), 'lenganKa': (-20, 0, 36), 'kakiKi': (0.16, 0, 0.07, 0, 20)}), (0.66, {'h': (-0.015, -0.110, 0, 16, -10, 8), 'dada': (8, 0, 6), 'kepala': (0, 6, -4)}), (1.1, SIAGA)], False, TANGAN),
    'kena': G_(1.1, [(0, SIAGA), (0.1, {'h': (0, -0.05, -0.06, -16, -30, 0), 'perut': (-10, 0, 0), 'dada': (-19, -8, 5), 'leher': (-8, 0, 0), 'kepala': (-20, 18, 10), 'lenganKi': (-34, 14, 54), 'sikuKi': (-40, 0, 0), 'lenganKa': (-6, 10, 62), 'sikuKa': (-38, 0, 0)}, 'l'), (0.38, {'h': (0, -0.100, -0.07, 8, -22, 0), 'perut': (6, 0, 0), 'dada': (12, 0, 0), 'kepala': (14, 6, 0), 'lenganKi': (-20, 0, 18), 'lenganKa': (-10, 0, 20), 'kakiKa': (0.125, 0, -0.20, 0, 34)}), (0.7, {'h': (0, -0.060, -0.03, 6, -20, 0), 'dada': (6, 6, 0), 'kepala': (2, 4, 0)}), (1.1, SIAGA)], False, TANGAN, {}),
    'jatuh': G_(2.0, [(0, SIAGA), (0.2, {'h': (0, -0.04, -0.05, -18, -10, 0), 'dada': (-18, 0, 0), 'kepala': (-18, 0, 0), 'lenganKi': (-66, 0, 64), 'sikuKi': (-26, 0, 0), 'lenganKa': (-56, 0, 70), 'sikuKa': (-26, 0, 0)}, 'l'), (0.5, {'akar': (0, 0.01, 0.06, -30, 0, 2), 'h': (0, -0.08, -0.02, -4, -4, 0), 'dada': (6, 0, 0), 'kepala': (14, 0, 0), 'lenganKi': (-90, 0, 50), 'lenganKa': (-80, 0, 56), 'kakiKi': (0.11, 0.05, 0.10, -14, 10), 'kakiKa': (0.11, 0, -0.02, 0, 20)}), (0.95, {**TELENTANG, 'lenganKi': (-50, 0, 60), 'lenganKa': (-44, 0, 60), 'kakiKi': (0.12, 0.09, 0.16, 6, 16), 'kakiKa': (0.10, 0.05, 0.06, 10, 20)}, 'c'), (1.1, {'akar': (0, 0.146, 0.30, -84, 0, 0), 'kakiKi': (0.12, 0.08, 0.11, 16, 18)}), (1.32, TELENTANG), (2.0, {})], False, TANGAN, {}),
    'bangun': G_(2.6, [(0, TELENTANG), (0.35, {'akar': (0, 0.115, 0.28, -78, 0, 8), 'dada': (12, -8, 0), 'kepala': (22, 4, 0), 'lenganKa': (26, 0, 34), 'kakiKi': (0.12, 0.03, 0.10, 6, 14)}), (0.85, {'akar': (0, 0.05, 0.20, -48, 0, 4), 'h': (0, -0.13, -0.02, 34, 0, 0), 'dada': (20, 0, 0), 'kepala': (14, 0, 0), 'lenganKi': (30, 0, 30), 'sikuKi': (-10, 0, 0), 'lenganKa': (34, 0, 26), 'sikuKa': (-8, 0, 0), 'kakiKi': (0.11, 0.0, 0.10, 0, 12), 'kakiKa': (0.11, 0, 0.02, 10, 16)}), (1.5, {**BERLUTUT, 'h': (0, -0.215, 0.01, 20, 0, 0), 'kepala': (2, 0, 0), 'lenganKi': (-62, 0, 8), 'sikuKi': (-30, 0, 0), 'lenganKa': (-10, 0, 14)}), (1.95, {'h': (0, -0.130, 0.05, 20, -8, 0), 'dada': (12, 0, 0), 'kakiKa': (0.118, 0, -0.10, 14, 24)}), (2.6, SIAGA)], False, TANGAN),
    'sinar': G_(3.6, [(0, SIAGA), (0.55, {'h': (0, -0.07, -0.01, 12, 0, 0), 'perut': (6, 0, 0), 'dada': (16, 0, 0), 'leher': (0, 0, 0), 'kepala': (14, 0, 0), 'lenganKi': (-66, -26, 10), 'sikuKi': (-98, -30, 0), 'lenganKa': (-66, -26, 10), 'sikuKa': (-98, -30, 0), 'kakiKi': (0.135, 0, 0.05, 0, 18), 'kakiKa': (0.135, 0, -0.06, 0, 18)}), (0.95, {'h': (0, -0.075, 0.01, -5, 0, 0), 'perut': (-7, 0, 0), 'dada': (-12, 0, 0), 'kepala': (8, 0, 0), 'lenganKi': (20, 0, 58), 'sikuKi': (-62, 0, 0), 'lenganKa': (20, 0, 58), 'sikuKa': (-62, 0, 0)}, 'c'), (1.2, {'h': (0, -0.088, -0.02, -7, 0, 0)}), (3.0, {'h': (0, -0.094, -0.04, -7, 0, 0), 'lenganKi': (26, 0, 60), 'lenganKa': (26, 0, 60)}), (3.6, SIAGA)], False, TANGAN),
    'terbang': G_(1.6, [(0, {**TEGAK, 'akar': (0, 0, 0, 58, 0, 0), 'dada': (-8, 0, 0), 'kepala': (-34, 0, 0), 'lenganKa': (-166, 0, 4), 'sikuKa': (-4, 0, 0), 'lenganKi': (18, 0, 16), 'sikuKi': (-16, 0, 0), 'kakiKi': (0.08, 0.02, -0.06, 46, 4), 'kakiKa': (0.085, 0.07, -0.13, 58, 4)}), (0.8, {'akar': (0, 0.01, 0, 56, 0, 3), 'kakiKi': (0.08, 0.04, -0.09, 50, 4), 'lenganKi': (24, 0, 20)}), (1.6, {'akar': (0, 0, 0, 58, 0, 0), 'kakiKi': (0.08, 0.02, -0.06, 46, 4), 'lenganKi': (18, 0, 16)})], True, TANGAN),
    'melayang': G_(2.4, [(0, {**TEGAK, 'akar': (0, 0, 0, 7, 0, 0), 'kepala': (-4, 0, 0), 'lenganKi': (6, 0, 26), 'sikuKi': (-34, 0, 0), 'lenganKa': (6, 0, 26), 'sikuKa': (-34, 0, 0), 'kakiKi': (0.09, 0.012, -0.03, 34, 6), 'kakiKa': (0.09, 0.08, -0.03, 40, 6)}), (0.6, {'akar': (0.006, 0.010, 0, 8, 0, 1.5)}), (1.2, {'akar': (0, 0.016, 0, 6, 0, 0), 'lenganKi': (0, 0, 33), 'lenganKa': (0, 0, 33), 'kakiKa': (0.09, 0.095, -0.05, 46, 6)}), (1.8, {'akar': (-0.006, 0.008, 0, 8, 0, -1.5)}), (2.4, {'akar': (0, 0, 0, 7, 0, 0), 'lenganKi': (6, 0, 26), 'lenganKa': (6, 0, 26), 'kakiKa': (0.09, 0.08, -0.03, 40, 6)})], True, TANGAN),
    'terjang': G_(1.0, [(0, {**TEGAK, 'akar': (0, 0, 0, 20, 0, 0)}), (0.34, {'akar': (0, 0, 0, -34, 10, 0), 'h': (0, 0, 0, -10, 12, 0), 'dada': (18, -10, 0), 'kepala': (22, -8, 0), 'lenganKi': (-30, 0, 48), 'sikuKi': (-70, 0, 0), 'lenganKa': (38, 0, 34), 'sikuKa': (-50, 0, 0), 'kakiKa': (0.03, 0.23, 0.36, -36, 0), 'kakiKi': (0.09, 0.19, 0.02, 40, 14)}, 'c'), (1.0, {})], False, TANGAN),
    'menang': G_(3.2, [(0, SIAGA), (0.4, {'h': (0, -0.090, 0, 16, -10, 0), 'dada': (14, 0, 0), 'kepala': (12, 0, 0), 'lenganKa': (0, 0, 30), 'sikuKa': (-90, 0, 0)}), (0.95, {**TEGAK, 'h': (0, 0, 0, -2, -8, 0), 'dada': (-7, 4, 0), 'kepala': (-12, 4, 0), 'lenganKa': (-172, 0, 12), 'sikuKa': (-3, 0, 0), 'tanganKa': (82, 0, 0), 'lenganKi': (22, 0, 44), 'sikuKi': (-92, -50, 0), 'kakiKi': (0.125, 0, 0.03, 0, 18), 'kakiKa': (0.125, 0, -0.03, 0, 20)}, 'c'), (1.3, {'h': (0, -0.010, 0, 0, -8, 0), 'lenganKa': (-168, 0, 12)}), (3.2, {'dada': (-10, 4, 0), 'lenganKa': (-171, 0, 12)})], False, TANGAN),
    'sedekap': G_(2.6, [(0, SIAGA), (0.4, {**TEGAK, 'h': (0, -0.03, 0, 4, 0, 0), 'lenganKi': (-30, 0, 30), 'sikuKi': (-70, 0, 0), 'lenganKa': (-40, 0, 30), 'sikuKa': (-70, 0, 0), 'kakiKi': (0.125, 0, 0.0, 0, 18), 'kakiKa': (0.125, 0, 0.0, 0, 18)}), (0.95, {'h': (0, -0.006, 0, 0, 0, 0), 'dada': (-7, 0, 0), 'kepala': (5, 0, 0), 'lenganKi': (-40, -14, 12), 'sikuKi': (-92, -62, 0), 'lenganKa': (-52, -16, 12), 'sikuKa': (-88, -62, 0)}), (2.6, {'dada': (-9, 0, 0)})], False, KEPALA),
    'salam': G_(3.4, [(0, SIAGA), (1.0, {**TEGAK, 'lenganKi': (-48, -20, 14), 'sikuKi': (-92, -36, 0), 'lenganKa': (-48, -20, 14), 'sikuKa': (-92, -36, 0), 'kakiKi': (0.085, 0, 0, 0, 6), 'kakiKa': (0.085, 0, 0, 0, 6)}), (1.8, {'h': (0, -0.012, -0.012, 10, 0, 0), 'perut': (7, 0, 0), 'dada': (9, 0, 0), 'kepala': (18, 0, 0)}), (2.5, {}), (3.4, {'h': (0, -0.006, 0, 0, 0, 0), 'perut': (0, 0, 0), 'dada': (0, 0, 0), 'kepala': (0, 0, 0)})], False, KEPALA),
    'lutut': G_(3.0, [(0, SIAGA), (0.5, {'h': (0.025, -0.08, -0.02, 12, -10, -6), 'dada': (20, 4, -5), 'kepala': (22, 4, -8), 'lenganKi': (-14, 0, 14), 'sikuKi': (-24, 0, 0), 'lenganKa': (-8, 0, 16), 'sikuKa': (-24, 0, 0), 'kakiKi': (0.12, 0, 0.13, 0, 8)}), (1.05, {'h': (-0.025, -0.10, 0, 10, -6, 6), 'dada': (15, 0, 6), 'kepala': (18, 0, 8)}), (1.7, {**BERLUTUT, 'h': (0, -0.228, -0.01, 14, 0, 0)}, 'c'), (1.9, {**BERLUTUT, 'h': (0, -0.205, -0.01, 6, 0, 0)}), (2.15, BERLUTUT), (3.0, {'dada': (19, 0, 0), 'kepala': (31, 0, 0)})], False, TANGAN),
    'rebah': G_(1.8, [(0, {**BERLUTUT, 'dada': (19, 0, 0), 'kepala': (31, 0, 0)}), (0.3, {'h': (0, -0.21, 0.01, 18, 0, 0)}), (0.9, {**TEGAK, 'akar': (0, 0.105, -0.30, 88, 0, 0), 'h': (0, -0.01, 0, 2, 0, 0), 'kepala': (-6, 38, 0), 'lenganKi': (-120, 0, 40), 'sikuKi': (-40, 0, 0), 'lenganKa': (-20, 0, 30), 'sikuKa': (-20, 0, 0), 'kakiKi': (0.11, 0.04, 0.0, 50, 14), 'kakiKa': (0.10, 0.04, -0.02, 54, 10)}, 'c'), (1.05, {'akar': (0, 0.120, -0.30, 85, 0, 0)}), (1.24, {'akar': (0, 0.105, -0.30, 88, 0, 0)}), (1.8, {})], False, KEPALA, {}),
    'datang': G_(2.4, [(0, {**BERLUTUT, 'h': (0, -0.205, 0, 18, 14, 0), 'dada': (18, 10, 0), 'kepala': (4, -10, 0), 'lenganKa': (-62, -4, 6), 'sikuKa': (-6, 0, 0), 'lenganKi': (30, 0, 60), 'sikuKi': (-24, 0, 0)}), (0.1, {'h': (0, -0.255, 0, 28, 14, 0), 'dada': (26, 10, 0), 'kepala': (18, -10, 0), 'lenganKi': (14, 0, 40)}, 'c'), (0.4, {'h': (0, -0.232, 0, 22, 14, 0), 'dada': (22, 10, 0)}), (0.95, {'kepala': (-16, -10, 0), 'lenganKi': (24, 0, 48)}), (1.6, {'h': (0, -0.13, 0.02, 14, -4, 0), 'dada': (12, 6, 0), 'lenganKa': (-40, 0, 14), 'sikuKa': (-60, 0, 0), 'kakiKa': (0.118, 0, -0.13, 20, 24)}), (2.4, SIAGA)], False, KEPALA, {}),
    'lempar': G_(3.2, [(0, SIAGA), (0.5, {'h': (0, -0.13, 0.02, 24, 0, 0), 'perut': (6, 0, 0), 'dada': (12, 0, 0), 'leher': (-6, 0, 0), 'kepala': (-16, 0, 0), 'lenganKi': (-76, -14, 4), 'sikuKi': (-18, 0, 0), 'lenganKa': (-76, -14, 4), 'sikuKa': (-18, 0, 0), 'kakiKi': (0.135, 0, 0.06, 0, 16), 'kakiKa': (0.135, 0, -0.06, 0, 20)}), (0.9, {'h': (0, -0.07, -0.05, -8, 0, 0), 'dada': (-4, 0, 0), 'lenganKi': (-88, -14, 4), 'lenganKa': (-88, -14, 4)}), (2.3, {'h': (0, -0.09, -0.05, -6, 0, 0)}), (2.5, {'h': (0, -0.03, 0.04, -12, 0, 0), 'dada': (-16, 0, 0), 'kepala': (-12, 0, 0), 'lenganKi': (-150, 6, 14), 'sikuKi': (-6, 0, 0), 'lenganKa': (-150, 6, 14), 'sikuKa': (-6, 0, 0)}, 'c'), (2.72, {'h': (0, -0.04, 0.05, -4, 0, 0), 'lenganKi': (-120, 6, 20), 'lenganKa': (-120, 6, 20)}), (3.2, SIAGA)], False, KEPALA),
    'terangkat': G_(2.4, [(0, {**TEGAK, 'akar': (0, 0, 0, -16, 0, 4), 'dada': (-10, 0, 0), 'kepala': (24, 10, 0), 'lenganKi': (20, 0, 40), 'sikuKi': (-22, 0, 0), 'lenganKa': (26, 0, 34), 'sikuKa': (-14, 0, 0), 'kakiKi': (0.10, 0.02, 0.07, 40, 12), 'kakiKa': (0.10, 0.06, -0.04, 46, 12)}), (0.6, {'kakiKi': (0.10, 0.05, 0.02, 44, 12), 'kakiKa': (0.10, 0.03, 0.04, 42, 12), 'lenganKi': (30, 0, 50)}), (1.2, {'akar': (0, 0, 0, -21, 0, -4), 'dada': (-6, 4, 0), 'lenganKi': (18, 0, 44), 'lenganKa': (34, 0, 44), 'kakiKi': (0.10, 0.06, -0.04, 46, 12), 'kakiKa': (0.10, 0.02, 0.07, 40, 12)}), (1.8, {'kakiKi': (0.10, 0.03, 0.04, 42, 12), 'kakiKa': (0.10, 0.05, 0.02, 44, 12)}), (2.4, {'akar': (0, 0, 0, -16, 0, 4), 'dada': (-10, 0, 0), 'lenganKi': (20, 0, 40), 'lenganKa': (26, 0, 34), 'kakiKi': (0.10, 0.02, 0.07, 40, 12), 'kakiKa': (0.10, 0.06, -0.04, 46, 12)})], True, TANGAN),
    'cabut': G_(1.8, [(0, SIAGA), (0.2, {'h': (0, -0.085, 0, 12, -18, 0), 'dada': (12, 0, 0), 'lenganKa': (0, 0, 24)}), (0.55, {**TEGAK, 'h': (0, -0.01, 0, -3, -14, 0), 'dada': (-10, 0, 0), 'kepala': (-18, 8, 0), 'lenganKa': (-170, 0, 14), 'sikuKa': (-5, 0, 0), 'tanganKa': (80, 0, 0), 'lenganKi': (-10, 0, 20), 'sikuKi': (-60, 0, 0), 'kakiKi': (0.110, 0, 0.06, 0, 10), 'kakiKa': (0.120, 0, -0.06, 0, 26)}, 'c'), (0.85, {}), (1.15, {'lenganKa': (-60, 20, 40), 'sikuKa': (-10, 0, 0), 'tanganKa': (30, 0, 0), 'h': (0, -0.06, 0, 6, 16, 0), 'dada': (6, 14, 0), 'kepala': (4, -18, 0), 'lenganKi': (16, 0, 34)}, 'c'), (1.3, {'lenganKa': (-34, 0, 44), 'h': (0, -0.07, 0, 7, 20, 0)}), (1.8, SIAGA)], False, {**KEPALA, **KIRI}),
}


def jalan(T=2.0, diam=0.6, langkah=0.15):
    """Walk on the spot; a foot is on the ground for the share `diam` of the time and goes back evenly."""
    g = Gerak(T, [(0, SIAGA), (T, SIAGA)], True)
    w = g.t / T * math.tau
    kol = lambda *k: np.stack([np.broadcast_to(np.asarray(q, float), g.t.shape) for q in k], 1)
    for k, f0 in (('Ki', 0.0), ('Ka', 0.5)):
        u = (g.t / T + f0) % 1
        v = np.clip((u - diam) / (1 - diam), 0, 1)
        m = v * v * (3 - 2 * v)
        z = np.where(u < diam, langkah * (1 - 2 * u / diam), langkah * (2 * m - 1))
        tumit = 34 * halus(diam * 0.62, diam, u) * (1 - halus(0, 0.45, v)) - 16 * halus(0.55, 0.95, v) * (v > 0) - 16 * (1 - halus(0, 0.09, u)) * (u < 0.1)
        g.D['kaki' + k] = kol(0.092, 0.072 * np.sin(np.pi * v) ** 1.3, z, tumit, 6)
    g.D['h'] = kol(0.017 * np.sin(w - 0.5), -0.040 - 0.013 * np.cos(2 * w - 0.9), 0.004 * np.sin(2 * w - 0.9), 6 + np.cos(2 * w), -8 * np.cos(w), -3 * np.sin(w - 0.35))
    g.D['perut'] = kol(2, 4 * np.cos(w - 0.25), 1.5 * np.sin(w - 0.4))
    g.D['dada'] = kol(2 + 1.5 * np.cos(2 * w - 1.3), 9 * np.cos(w - 0.4), 2 * np.sin(w - 0.6))
    g.D['leher'] = kol(0, -2 * np.cos(w - 0.5), 0)
    g.D['kepala'] = kol(-2 - 1.5 * np.cos(2 * w - 2.0), -4 * np.cos(w - 0.6), 0)
    for k, a in (('Ki', 1), ('Ka', -1)):
        g.D['lengan' + k] = kol(-10 + a * 25 * np.cos(w - 0.35), 0, 13)
        g.D['siku' + k] = kol(-46 + a * 14 * np.cos(w - 0.9), 0, 0)
        g.D['tangan' + k] = kol(a * 6 * np.cos(w - 1.4), 0, 0)
    return g


GERAK['jalan'] = jalan()

# The joining scene. The five machines fly in line ahead of the city, climb, and lock on one after another; the page
# knows the moments of the locks as KUNCI in ringan/src/gabung.js. Machine channels say how far a part is from its
# place on the figure; the arms fly fist first, the legs with the thigh in front.
TERBANG = {**TEGAK, 'akar': (0, 0, 0, 84, 0, 0), 'h': (0, 0, 0, 0, 0, 0), 'turun': (-0.205,), 'tudung': (0, 1), **{a + k: v for k in ('Ki', 'Ka') for a, v in (('lengan', (0, 0, 180)), ('siku', (0, 0, 0)), ('sayap', (0, 1)), ('lepasTangan', (0.52, -0.20, 0.0, 1)), ('lepasKaki', (0.19, -0.66, 0.05, 0, 0, 1, 76)), ('mesinTangan', (1, 1)), ('mesinKaki', (1, 1)))}}
# drawn by eye, then moved onto the beats of the music (0.375 s)
KETUK = [(0, 0), (3.10, 3.0), (4.05, 4.125), (4.30, 4.5), (5.10, 5.25), (5.35, 5.625), (6.45, 6.75), (7.25, 7.5), (9.0, 9.0)]
GERAK['gabung'] = Gerak(9.0, [(float(np.interp(w, *zip(*KETUK))), *q) for w, *q in [
    (0, {**TERBANG, 'lepasTanganKi': (0.62, -0.42, -0.04, 1), 'lepasTanganKa': (0.60, -0.34, 0.06, 1), 'lepasKakiKi': (0.26, -1.05, 0.10, 0, 0, 1, 76), 'lepasKakiKa': (0.24, -0.92, -0.02, 0, 0, 1, 76)}),
    (0.9, {'akar': (0, 0, 0, 84, 0, 5), 'lepasTanganKi': (0.50, -0.16, 0.02, 1), 'lepasKakiKa': (0.18, -0.70, 0.04, 0, 0, 1, 76)}),
    (1.9, {**TERBANG, 'akar': (0, 0, 0, 86, 0, -4), 'lepasTanganKa': (0.48, -0.14, -0.02, 1)}),
    (3.1, {'akar': (0, 0, 0, 0, 0, 0), 'lepasTanganKi': (0.46, 0.30, 0.05, 1), 'lepasTanganKa': (0.46, 0.24, 0.05, 1), 'lepasKakiKi': (0.15, -0.52, 0.03, 0, 0, 1, 76), 'lepasKakiKa': (0.15, -0.46, 0.03, 0, 0, 1, 76)}),
    (3.55, {'lepasKakiKa': (0.05, -0.27, 0.01, 0, 0, 1, 76), 'mesinKakiKa': (1, 1)}),
    (3.80, {'mesinKakiKa': (0, 1), 'lepasKakiKa': (0.015, -0.20, 0, 0, 0, 1, 70), 'mesinKakiKi': (1, 1), 'lepasKakiKi': (0.06, -0.30, 0.01, 0, 0, 1, 76)}),
    (4.05, {'lepasKakiKa': (0, 0, 0, 0, 0, 1, 60), 'akar': (0, 0, 0, 0, 0, 0), 'mesinKakiKi': (0, 1), 'lepasKakiKi': (0.015, -0.20, 0, 0, 0, 1, 70)}, 'c'),
    (4.30, {'lepasKakiKi': (0, 0, 0, 0, 0, 1, 60), 'akar': (0, 0.045, 0, 0, 0, -2), 'mesinKakiKa': (0, 0)}, 'c'),
    (4.55, {'mesinKakiKi': (0, 0), 'akar': (0, 0.035, 0, 0, 0, 1), 'lepasTanganKa': (0.42, 0.18, 0.02, 1), 'lenganKa': (0, 0, 132), 'lepasKakiKa': (0, 0, 0, 0, 0, 1, 10), 'mesinTanganKa': (1, 1), 'sayapKi': (0, 1), 'sayapKa': (0, 1)}),
    (4.85, {'lepasTanganKa': (0.24, 0.02, 0, 1), 'lenganKa': (0, 0, 92), 'lepasKakiKi': (0, 0, 0, 0, 0, 1, 10), 'mesinTanganKa': (0, 0.9), 'lepasTanganKi': (0.42, 0.18, 0.02, 1), 'lenganKi': (0, 0, 132), 'sayapKi': (80, 0.6), 'sayapKa': (80, 0.6)}),
    (5.10, {'lepasTanganKa': (0, 0, 0, 1), 'lenganKa': (0, 0, 84), 'akar': (0.0, 0.03, 0, 0, 0, 0), 'lepasTanganKi': (0.24, 0.02, 0, 1), 'lenganKi': (0, 0, 92), 'mesinTanganKi': (0, 0.9), 'mesinTanganKa': (0, 0), 'sayapKi': (86, 0), 'sayapKa': (86, 0)}, 'c'),
    (5.35, {'lepasTanganKi': (0, 0, 0, 1), 'lenganKi': (0, 0, 84), 'akar': (0.02, 0.03, 0, 0, 0, -3), 'lepasTanganKa': (0, 0, 0, 0.34), 'mesinTanganKi': (0, 0), 'lepasKakiKi': (0, 0, 0, 0, 0, 0, 0), 'lepasKakiKa': (0, 0, 0, 0, 0, 0, 0)}, 'c'),
    (5.65, {'akar': (0, 0.03, 0, 0, 0, 0), 'lepasTanganKi': (0, 0, 0, 0.34), 'tudung': (0, 1), 'turun': (-0.205,), 'lenganKi': (0, 0, 70), 'lenganKa': (0, 0, 70)}),
    (6.00, {'tudung': (118, 1), 'lenganKi': (0, 0, 40), 'lenganKa': (0, 0, 40)}),
    (6.10, {'turun': (-0.200,), 'tudung': (150, 0.8)}),
    (6.45, {'turun': (0.012,), 'tudung': (165, 0)}),
    (6.60, {'turun': (0,), 'kepala': (0, 0, 0), 'h': (0, 0, 0, 0, 0, 0)}),
    (6.95, {'kepala': (14, 0, 0), 'dada': (10, 0, 0), 'h': (0, -0.03, 0, 6, 0, 0), 'lenganKi': (-30, -10, 12), 'sikuKi': (-108, -20, 0), 'lenganKa': (-30, -10, 12), 'sikuKa': (-108, -20, 0)}),
    (7.25, {**PADU}, 'c'), (7.5, {'h': (0, -0.080, 0, 6, 0, 0), 'dada': (-3, 0, 0)}), (9.0, {'dada': (-7, 0, 0), 'h': (0, -0.070, 0, 4, 0, 0)}),
]], False, {'kepala': (3.0, 0.55), 'sikuKi': (3.2, 0.5), 'sikuKa': (3.2, 0.5)}, {})


def bahan_cepat(O):
    for o in O:
        c = np.zeros((len(o.data.loops), 4), np.float32)
        t = np.zeros_like(c)
        for i, (k, n) in enumerate(zip(o.data.attributes['cat'].data, o.data.attributes['nyala'].data)):
            rgb, r, g = M.CAT[int(round(k.value))]
            c[i], t[i] = (*rgb, 1), (r, g * 0.4, n.value * 6, 1)
        for nama, a in (('warna', c), ('topeng', t)):
            o.data.color_attributes.new(nama, 'FLOAT_COLOR', 'CORNER').data.foreach_set('color', a.ravel())
    m = P.bahan_warna()
    for o in O:
        o.data.materials.clear()
        o.data.materials.append(m)


def bersih(o):
    for a in ('pan', 'cat', 'nyala'):
        if a in o.data.attributes:
            o.data.attributes.remove(o.data.attributes[a])
    P.ubah(o, 'TRIANGULATE', keep_custom_normals=True)
    return o


if KASAR:
    O = buat()
    X = buat_mesin()
    catat(sum(P.segitiga(o) for o in O), 'triangles and', sum(P.segitiga(o) for o in X), 'for the machines')
    bahan_cepat(O + X)
    O += X
    if 'gerak' not in A:
        P.potret_semua(M.FOTO, 'robot', O, SUDUT, ukuran=(700, 900), contoh=16)
else:
    if DARI:
        bpy.ops.wm.open_mainfile(filepath=DARI)
    else:
        rias(buat())
    if 'Mesin' not in bpy.data.objects:
        M.UK = 1024
        M.rng = np.random.default_rng(12)
        rias(buat_mesin(), 'Mesin')
    if SIMPAN:
        bpy.ops.wm.save_as_mainfile(filepath=SIMPAN)
    X = bersih(bpy.data.objects['Mesin'])
    O = belah(max((o for o in bpy.data.objects if o.type == 'MESH' and o is not X), key=lambda o: len(o.data.vertices))) + [X]
    if M.FOTO and 'gerak' not in A:
        P.potret_semua(M.FOTO, 'robot', O[:2], SUDUT, ukuran=(700, 900), contoh=16)
r = G.rangka('rangka', TULANG, lambda k: SENDI[ANAK[k]] if k in ANAK else SENDI[k] + UJUNG.get(k, UJUNG.get(k[:-2])), O)
if HANYA:
    GERAK = {k: v for k, v in GERAK.items() if k in HANYA.split(',')}
G.tulis(r, GERAK, pecah)
if M.FOTO and 'gerak' in A:
    B = [o for o in O if not (o.name.startswith('Mesin') or o.name[:-2] in ('sayap', 'hidung', 'sirip', 'moncong', 'ekor') or o.name == 'tudung')]
    G.lembar(r, B, {k: v for k, v in GERAK.items() if k != 'gabung'}, M.FOTO)
    if 'gabung' in GERAK:
        r.location.z = 4  # clear of the floor of the picture
        G.lembar(r, [o for o in O if o.name not in ('Keris', 'keris')], {'gabung': GERAK['gabung']}, M.FOTO, dari=(1.7, 4.25, 3.3), ke=(0, 4.45, 0.15), lensa=44, n=20, ukuran=(300, 300))
if not KASAR and M.KELUAR != '-':
    bpy.context.scene.frame_set(0)
    P.simpan(M.KELUAR, [*O, r], tangen=True, export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True, export_optimize_animation_size=True, export_def_bones=False)
catat('done')
