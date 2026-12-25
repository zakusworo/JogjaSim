"""Rigs and animates the kaiju: blender -b --python gerak_kaiju.py -- <sculpture.glb> <out.glb> [foto=FOLDER] [hanya=a,b]

Takes the baked sculpture of kaiju.py, drops the skeleton it came with and gives it one of its own: a trunk of four
bones, a neck of two, collar bones, wrists, fingers, toes and a tail of twelve. The figure is 1 high, looks along +z and
has its right side ("Ka") at -x. The file it writes can be used as its input again.
"""
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gerak as G
import pahat as P
from gerak import Gerak, putar, sebagian
from pahat import catat, halus

A = sys.argv[sys.argv.index('--') + 1:]
MASUK, KELUAR = A[0], A[1]
FOTO, HANYA = (next((a.split('=', 1)[1] for a in A if a.startswith(k)), None) for k in ('foto=', 'hanya='))
P.siap()

# joints
JALUR = np.array([(0, 0.392, -0.085), (0, 0.372, -0.181), (0, 0.345, -0.258), (0, 0.316, -0.335), (0, 0.286, -0.411), (0, 0.254, -0.487), (0, 0.230, -0.565), (0, 0.213, -0.645), (0, 0.205, -0.727), (0, 0.205, -0.817), (0, 0.212, -0.9)])
TEBAL = np.array([0.112, 0.1, 0.088, 0.078, 0.068, 0.058, 0.049, 0.041, 0.033, 0.026, 0.012])
RUAS = 12
_s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(JALUR, axis=0), axis=1))])
_u = np.linspace(0, _s[-1], RUAS + 1)
EKOR, R_EKOR = np.stack([np.interp(_u, _s, JALUR[:, i]) for i in range(3)], 1), np.interp(_u, _s, TEBAL)
TULANG = {'akar': (None, (0, 0, 0)), 'pinggul': ('akar', (0, 0.395, -0.01)), 'perut': ('pinggul', (0, 0.455, -0.005)), 'dada': ('perut', (0, 0.53, 0.01)), 'punggung': ('dada', (0, 0.605, 0.03)), 'leher1': ('punggung', (0, 0.685, 0.075)), 'leher2': ('leher1', (0, 0.738, 0.118)), 'kepala': ('leher2', (0, 0.786, 0.165)), 'rahang': ('kepala', (0, 0.772, 0.180))}
SISI = {'bahu': ('punggung', (0.055, 0.655, 0.06)), 'lengan': ('bahu', (0.135, 0.64, 0.098)), 'siku': ('lengan', (0.160, 0.54, 0.122)), 'tangan': ('siku', (0.178, 0.485, 0.209)), 'jari': ('tangan', (0.187, 0.458, 0.252)), 'paha': ('pinggul', (0.105, 0.376, 0)), 'betis': ('paha', (0.105, 0.206, 0.131)), 'telapak': ('betis', (0.105, 0.055, 0)), 'ujung': ('telapak', (0.105, 0.022, 0.075))}
for k_, s_ in (('Ki', 1), ('Ka', -1)):
    for n_, (i_, (x_, y_, z_)) in SISI.items():
        TULANG[n_ + k_] = (i_ + k_ if i_ in SISI else i_, (x_ * s_, y_, z_))
for i in range(RUAS):
    TULANG[f'ekor{i}'] = (f'ekor{i - 1}' if i else 'pinggul', tuple(EKOR[i]))
SENDI = {k: np.array(v[1], float) for k, v in TULANG.items()}
NAMA = [k for k in TULANG if k != 'akar']


# flesh around the bones: segment, radius, and how softly it passes into the next one
DAGING = {'pinggul': [((0, 0.37, -0.02), (0, 0.42, 0.0), 0.115, 0.026)], 'perut': [((0, 0.46, 0.0), (0, 0.5, 0.012), 0.112, 0.026)], 'dada': [((0, 0.54, 0.018), (0, 0.575, 0.028), 0.118, 0.026)], 'punggung': [((0, 0.615, 0.035), (0, 0.66, 0.06), 0.112, 0.024)],
          'leher1': [((0, 0.69, 0.08), (0, 0.725, 0.107), 0.080, 0.018)], 'leher2': [((0, 0.742, 0.122), (0, 0.768, 0.145), 0.070, 0.016)], 'kepala': [((0, 0.80, 0.17), (0, 0.775, 0.31), 0.058, 0.012)]}
for k_, s_ in (('Ki', 1), ('Ka', -1)):
    t_ = lambda n: SENDI[n + k_]
    DAGING |= {'bahu' + k_: [((s_ * 0.075, 0.655, 0.066), (s_ * 0.12, 0.65, 0.088), 0.058, 0.018)], 'lengan' + k_: [(t_('lengan'), t_('siku'), 0.043, 0.013)], 'siku' + k_: [(t_('siku'), t_('tangan'), 0.036, 0.012)], 'tangan' + k_: [(t_('tangan'), t_('jari'), 0.03, 0.009)], 'jari' + k_: [(t_('jari'), (s_ * 0.197, 0.425, 0.303), 0.018, 0.008)],
               'paha' + k_: [((s_ * 0.108, 0.35, 0.02), t_('betis'), 0.075, 0.018)], 'betis' + k_: [(t_('betis'), t_('telapak'), 0.045, 0.013)], 'telapak' + k_: [((s_ * 0.105, 0.03, -0.04), (s_ * 0.105, 0.024, 0.06), 0.045, 0.011)], 'ujung' + k_: [((s_ * 0.105, 0.02, 0.09), (s_ * 0.105, 0.016, 0.15), 0.04, 0.010)]}
for i in range(RUAS):
    DAGING[f'ekor{i}'] = [(EKOR[i], EKOR[i + 1], (R_EKOR[i] + R_EKOR[i + 1]) / 2, 0.016)]


def bobot(q):
    D, L = np.full((len(q), len(NAMA)), 9.0), np.full(len(NAMA), 0.012)
    for b, ruas in DAGING.items():
        j = NAMA.index(b)
        for a, c, r, lunak in ruas:
            a, u = np.array(a, float), np.array(c, float) - np.array(a, float)
            t = np.clip(((q - a) @ u) / (u @ u), 0, 1)
            D[:, j] = np.minimum(D[:, j], np.linalg.norm(q - a - t[:, None] * u, axis=1) - r)
            L[j] = lunak
    W = np.exp(-(D - D.min(1, keepdims=True)) / L)
    for i, b in enumerate(NAMA):
        if b.endswith('Ki'):
            W[:, i] *= halus(-0.012, 0.02, q[:, 0])
        if b.endswith('Ka'):
            W[:, i] *= halus(-0.012, 0.02, -q[:, 0])
    return W / W.sum(1, keepdims=True)


def lekatkan(o):
    """Skin weights: soft over the body, one bone for every horn, tooth, claw and column. Seams of the texture count as closed."""
    m, q = o.data, P.titik(o)
    kun, ke = np.unique(np.round(q, 5), axis=0, return_inverse=True)
    ke = ke.ravel()
    e = np.empty(len(m.edges) * 2, np.int32)
    m.edges.foreach_get('vertices', e)
    e = np.unique(np.sort(ke[e.reshape(-1, 2)], 1), axis=0)
    e = e[e[:, 0] != e[:, 1]]
    n, induk = len(kun), np.arange(len(kun))
    while True:  # every point takes the smallest number among its neighbours until nothing changes
        lama = induk.copy()
        np.minimum.at(induk, e[:, 0], induk[e[:, 1]])
        np.minimum.at(induk, e[:, 1], induk[e[:, 0]])
        induk = induk[induk]
        if (induk == lama).all():
            break
    pulau, banyak = np.unique(induk, return_counts=True)
    badan = induk == pulau[banyak.argmax()]
    W = bobot(kun)
    derajat = np.bincount(e.ravel(), minlength=n)[:, None].clip(1)
    for _ in range(10):  # evens out the borders between bones along the surface
        S = np.zeros_like(W)
        np.add.at(S, e[:, 0], W[e[:, 1]])
        np.add.at(S, e[:, 1], W[e[:, 0]])
        W[badan] = (0.5 * W + 0.5 * S / derajat)[badan]
    g = o.vertex_groups.get('rahang')
    rahang = np.zeros(n)
    if g:
        for v in m.vertices:
            for x in v.groups:
                if x.group == g.index:
                    rahang[ke[v.index]] = max(rahang[ke[v.index]], x.weight)
    ib = np.nonzero(badan)[0]
    for p in pulau:
        L = np.nonzero(induk == p)[0]
        if badan[L[0]]:
            continue
        if rahang[L].mean() > 0.6:
            W[L] = np.eye(len(NAMA))[NAMA.index('rahang')]
            continue
        d = np.linalg.norm(kun[L][:, None] - kun[ib][None, ::3], axis=2) if len(L) < 400 else None
        W[L] = W[ib[::3][d.min(0).argmin()]] if d is not None else W[L].mean(0)
    catat(len(pulau), 'pieces,', int(badan.sum()), 'points on the body')
    s = np.sort(W, 1)[:, -4][:, None]
    W = np.where(W >= s, W, 0)
    W = (W / W.sum(1, keepdims=True))[ke]
    o.vertex_groups.clear()
    for i, b in enumerate(NAMA):
        g, w = o.vertex_groups.new(name=b), np.round(W[:, i], 2)
        for lv in np.unique(w[w > 0.005]):
            g.add(np.nonzero(w == lv)[0].tolist(), float(lv), 'REPLACE')


LENGAN = ('Ki', 1), ('Ka', -1)


def pecah(g, t):
    """Turns, shifts and sizes of all bones at a time."""
    p, R, S = lambda k, d=0.0: g(k, t - d), {}, {}
    R['akar'], R['pinggul'] = putar(*p('akar')[3:]), putar(*p('h')[3:])
    S['akar'], S['pinggul'] = p('akar')[:3], p('h')[:3]
    for k in ('perut', 'dada', 'punggung', 'leher1', 'leher2', 'kepala'):
        R[k] = putar(*p(k, {'leher2': 0.03, 'kepala': 0.05}.get(k, 0)))
    R['rahang'] = putar(p('rahang')[0], 0, 0)
    for k, s in LENGAN:
        x, y, z = p('lengan' + k)
        L = putar(x, y * s, z * s)
        B = sebagian(L, 0.3)  # the collar bone takes a third of the reach
        R['bahu' + k], R['lengan' + k] = B, B.T @ L
        x, y, z = p('siku' + k)
        R['siku' + k] = putar(x, y * s, z * s)
        x, y, z = p('tangan' + k, 0.03)
        R['tangan' + k], R['jari' + k] = putar(x, y * s, z * s), putar(p('jari' + k)[0], 0, 0)
        fx, fy, fz, angkat, serong = p('kaki' + k)
        H = R['pinggul']
        a = SENDI['pinggul'] + S['pinggul'] + H @ (SENDI['paha' + k] - SENDI['pinggul'])
        naik = math.sin(math.radians(max(0, angkat))) * 0.075  # a heel lifts while the toes stay
        c = np.array([fx * s, SENDI['telapak' + k][1] + fy + naik, fz + SENDI['telapak' + k][2] + naik * 0.35])
        F = putar(0, serong * s * 0.7, 0) @ (H @ np.array([0, 0.2, 1.0]))
        T, B = G.kaki(a, c, SENDI['betis' + k] - SENDI['paha' + k], SENDI['telapak' + k] - SENDI['betis' + k], F)
        K = putar(angkat, serong * s, 0)
        R['paha' + k], R['betis' + k], R['telapak' + k], R['ujung' + k] = H.T @ T, T.T @ B, B.T @ K, putar(G.jari(fy, -0.85 * max(0, angkat), 14), 0, 0)
    for i in range(RUAS):
        u = i / (RUAS - 1)
        a, b, c, d, w = p('ekor', 0.24 * u)
        pk, uj = (1 - u) * 2 / RUAS, u * 2 / RUAS
        T = g.lama / max(1, round(g.lama / 2.6)) if g.ulang else 2.6
        R[f'ekor{i}'] = putar(a * pk + b * uj, -(c * pk + d * uj) - w * (0.5 + 0.8 * u) * math.sin(math.tau * t / T - i * 0.5) / 3.2, 0)
    return R, S, {}


# poses

DIAM = {'akar': (0, 0, 0, 0, 0, 0), 'h': (0, -0.022, -0.004, 5, 0, 0), 'perut': (2, 0, 0), 'dada': (2, 0, 0), 'punggung': (0, 0, 0), 'leher1': (-5, 0, 0), 'leher2': (-4, 0, 0), 'kepala': (4, 0, 0), 'rahang': (3,), 'lenganKi': (-4, 0, 6), 'sikuKi': (-8, 0, 0), 'tanganKi': (6, 0, 0), 'jariKi': (0,), 'lenganKa': (-4, 0, 6), 'sikuKa': (-8, 0, 0), 'tanganKa': (6, 0, 0), 'jariKa': (0,), 'kakiKi': (0.12, 0, 0.045, 0, 10), 'kakiKa': (0.12, 0, -0.045, 0, 14), 'ekor': (6, 10, 0, 0, 10)}
MERINGKUK = {**DIAM, 'h': (0, -0.06, 0, 38, 0, 0), 'perut': (26, 0, 0), 'dada': (22, 0, 0), 'punggung': (14, 0, 0), 'leher1': (26, 0, 0), 'leher2': (24, 0, 0), 'kepala': (26, 0, 0), 'rahang': (0,), 'lenganKi': (-26, -10, 4), 'sikuKi': (-60, -20, 0), 'jariKi': (40,), 'lenganKa': (-26, -10, 4), 'sikuKa': (-60, -20, 0), 'jariKa': (40,), 'kakiKi': (0.10, 0.16, 0.09, 40, 4), 'kakiKa': (0.10, 0.14, 0.06, 46, 4), 'ekor': (-120, -90, 14, 20, 0)}
JONGKOK = {**DIAM, 'h': (0.012, -0.175, -0.015, 34, -14, 5), 'perut': (12, 4, 0), 'dada': (10, 4, 0), 'punggung': (6, 0, 0), 'leher1': (8, 6, 0), 'leher2': (10, 4, 0), 'kepala': (18, 2, 0), 'lenganKa': (-24, 0, 14), 'sikuKa': (34, 0, 0), 'tanganKa': (-30, 0, 0), 'jariKa': (30,), 'lenganKi': (26, 0, 34), 'sikuKi': (-24, 0, 0), 'kakiKi': (0.15, 0, 0.09, 0, 22), 'kakiKa': (0.15, 0, -0.07, 18, 26), 'ekor': (34, 26, 20, 26, 0)}
REBAH = {**DIAM, 'akar': (0.05, 0.128, 0.02, -6, 0, 83), 'h': (0, -0.03, 0, 4, 0, 0), 'perut': (6, 0, -6), 'dada': (6, 0, -6), 'punggung': (4, 0, -4), 'leher1': (6, 0, -8), 'leher2': (6, 0, -8), 'kepala': (8, 0, -12), 'rahang': (16,), 'lenganKa': (-52, 10, 10), 'sikuKa': (20, 0, 0), 'lenganKi': (-22, -34, -6), 'sikuKi': (4, 0, 0), 'kakiKa': (0.10, 0.03, 0.10, 14, 6), 'kakiKi': (0.05, 0.10, 0.17, 30, 0), 'ekor': (-10, -10, -16, -22, 0)}


def cermin(K):
    """The same motion with left and right exchanged."""
    def tukar(k, v):
        k = k[:-2] + ('Ka' if k.endswith('Ki') else 'Ki') if k[-2:] in ('Ka', 'Ki') else k
        if k in ('akar', 'h'):
            v = (-v[0], v[1], v[2], v[3], -v[4], -v[5])
        elif k in ('perut', 'dada', 'punggung', 'leher1', 'leher2', 'kepala'):
            v = (v[0], -v[1], -v[2])
        elif k == 'ekor':
            v = (v[0], v[1], -v[2], -v[3], v[4])
        return k, v
    return [(w, dict(tukar(k, v) for k, v in d.items()), *e) for w, d, *e in K]


LEMAS = {'leher1': (2.6, 0.55), 'leher2': (2.4, 0.5), 'kepala': (2.6, 0.5), 'tanganKi': (3, 0.45), 'tanganKa': (3, 0.45), 'ekor': (1.9, 0.6)}
KIRI, KANAN = {'lenganKi': (2.8, 0.55), 'sikuKi': (2.6, 0.5)}, {'lenganKa': (2.8, 0.55), 'sikuKa': (2.6, 0.5)}
CAKAR = [(0, DIAM), (0.18, {'h': (0.012, -0.05, -0.012, 10, -12, 0), 'lenganKa': (10, 8, 24)}),
         (0.4, {'h': (-0.014, -0.045, -0.03, -2, -30, -4), 'perut': (-4, -10, 0), 'dada': (-8, -14, -4), 'punggung': (-6, -14, -4), 'leher1': (0, 16, 0), 'leher2': (0, 16, 0), 'kepala': (6, 18, 0), 'rahang': (26,), 'lenganKa': (-96, 26, 66), 'sikuKa': (-26, 0, 0), 'tanganKa': (-34, 0, 0), 'jariKa': (-24,), 'lenganKi': (-30, 0, 18), 'sikuKi': (-44, 0, 0), 'kakiKa': (0.13, 0, -0.10, 8, 30), 'ekor': (10, 14, 40, 26, 4)}),
         (0.56, {'h': (0.016, -0.075, 0.075, 18, 30, 4), 'perut': (8, 12, 2), 'dada': (10, 16, 4), 'punggung': (8, 14, 4), 'leher1': (-10, -20, 0), 'leher2': (-10, -16, 0), 'kepala': (-6, -18, 0), 'rahang': (34,), 'lenganKa': (-84, -44, 6), 'sikuKa': (10, 0, 0), 'tanganKa': (22, 0, 0), 'jariKa': (26,), 'lenganKi': (18, 0, 30), 'kakiKa': (0.12, 0, 0.17, 0, 4), 'ekor': (8, 8, -34, -50, 0)}, 'c'),
         (0.76, {'h': (0.022, -0.085, 0.085, 22, 40, 5), 'lenganKa': (-52, -70, -8), 'sikuKa': (-8, 0, 0), 'dada': (12, 20, 4), 'ekor': (6, 6, -44, -30, 0)}), (1.0, {'rahang': (12,), 'h': (0.01, -0.06, 0.04, 12, 16, 2)}), (1.45, DIAM)]
GERAK = {
    'siaga': Gerak(3.4, [(0, DIAM), (0.85, {'h': (0.020, -0.030, 0, 6, 4, -2), 'perut': (3, -2, 2), 'dada': (0, -2, 1), 'punggung': (-3, 0, 0), 'kepala': (3, -6, 0), 'lenganKi': (-9, 0, 11), 'lenganKa': (-6, 0, 9), 'sikuKa': (-14, 0, 0), 'jariKi': (14,), 'rahang': (6,)}), (1.7, {'h': (0, -0.020, 0, 4, 0, 0), 'perut': (2, 0, 0), 'dada': (3, 0, 0), 'punggung': (1, 0, 0), 'kepala': (4, 2, 0), 'lenganKi': (-3, 0, 5), 'lenganKa': (-3, 0, 5), 'jariKi': (0,), 'jariKa': (0,), 'rahang': (2,)}),
                         (2.55, {'h': (-0.020, -0.030, 0, 6, -4, 2), 'perut': (3, 2, -2), 'dada': (0, 2, -1), 'punggung': (-3, 0, 0), 'kepala': (3, 7, 0), 'lenganKi': (-6, 0, 9), 'lenganKa': (-9, 0, 11), 'sikuKi': (-14, 0, 0), 'jariKa': (14,), 'rahang': (6,)}), (3.4, DIAM)], True, LEMAS),
    'auman': Gerak(3.4, [(0, DIAM), (0.42, {'h': (0, -0.075, -0.012, 16, 0, 0), 'perut': (10, 0, 0), 'dada': (12, 0, 0), 'punggung': (8, 0, 0), 'leher1': (14, 0, 0), 'leher2': (12, 0, 0), 'kepala': (20, 0, 0), 'rahang': (0,), 'lenganKi': (14, 0, 8), 'lenganKa': (14, 0, 8), 'sikuKi': (-50, 0, 0), 'sikuKa': (-50, 0, 0), 'jariKi': (40,), 'jariKa': (40,), 'ekor': (-8, -4, 0, 0, 4)}),
                         (0.85, {'h': (0, -0.018, 0.014, -8, 0, 0), 'perut': (-6, 0, 0), 'dada': (-12, 0, 0), 'punggung': (-14, 0, 0), 'leher1': (-24, 0, 0), 'leher2': (-20, 0, 0), 'kepala': (-16, 0, 0), 'rahang': (44,), 'lenganKi': (-34, 10, 46), 'lenganKa': (-34, 10, 46), 'sikuKi': (-30, 0, 0), 'sikuKa': (-30, 0, 0), 'tanganKi': (-20, 0, 0), 'tanganKa': (-20, 0, 0), 'jariKi': (-26,), 'jariKa': (-26,), 'ekor': (26, 30, 0, 0, 14)}, 'c'),
                         (1.4, {'kepala': (-14, 14, 4), 'leher2': (-20, 10, 0), 'dada': (-10, 5, 0)}), (2.0, {'kepala': (-14, -14, -4), 'leher2': (-20, -10, 0), 'dada': (-10, -5, 0), 'rahang': (40,)}), (2.45, {'kepala': (-6, 0, 0), 'leher2': (-12, 0, 0), 'rahang': (26,)}), (3.4, DIAM)], False, {**LEMAS, **KIRI, **KANAN}),
    'cakar': Gerak(1.45, CAKAR, False, {**LEMAS, **KIRI}),
    'cakarKi': Gerak(1.45, cermin(CAKAR), False, {**LEMAS, **KANAN}),
    'ekor': Gerak(2.1, [(0, DIAM), (0.42, {'akar': (0, 0, 0, 0, -34, 0), 'h': (0, -0.075, 0, 14, 0, 0), 'dada': (6, 14, 0), 'leher1': (-6, 14, 0), 'leher2': (-6, 14, 0), 'kepala': (0, 16, 0), 'lenganKi': (-20, 0, 20), 'lenganKa': (-24, 0, 24), 'ekor': (4, 8, 36, 30, 0)}), (1.02, {'akar': (0, 0, 0, 0, 178, 0), 'h': (0, -0.085, 0, 26, 0, -5), 'perut': (8, 0, 0), 'dada': (8, -14, 0), 'leher1': (-10, -20, 0), 'leher2': (-8, -20, 0), 'kepala': (-6, -20, 0), 'lenganKi': (10, 0, 48), 'lenganKa': (0, 0, 44), 'ekor': (20, 16, -30, -76, 0)}, 'c'),
                        (1.3, {'akar': (0, 0, 0, 0, 262, 0), 'ekor': (14, 14, 34, 60, 0)}), (1.7, {'akar': (0, 0, 0, 0, 350, 0), 'h': (0, -0.06, 0, 12, 0, 3), 'dada': (4, 6, 0), 'kepala': (2, 4, 0), 'ekor': (8, 10, 30, 30, 4)}), (2.1, {**DIAM, 'akar': (0, 0, 0, 0, 360, 0)})], False, {**{k: v for k, v in LEMAS.items() if k != 'ekor'}, **KIRI, **KANAN}),
    'gigit': Gerak(1.5, [(0, DIAM), (0.4, {'h': (0, -0.055, -0.045, -6, 6, 0), 'perut': (-6, 0, 0), 'dada': (-6, 4, 0), 'punggung': (-8, 0, 0), 'leher1': (-26, 6, 0), 'leher2': (-18, 4, 0), 'kepala': (26, -4, 0), 'rahang': (40,), 'lenganKi': (-26, 0, 30), 'lenganKa': (-26, 0, 30), 'sikuKi': (-30, 0, 0), 'sikuKa': (-30, 0, 0), 'jariKi': (-20,), 'jariKa': (-20,), 'ekor': (-6, 0, 0, 0, 6)}), (0.6, {'h': (0, -0.09, 0.10, 24, 0, 0), 'perut': (10, 0, 0), 'dada': (10, 0, 0), 'punggung': (4, 0, 0), 'leher1': (8, 0, 0), 'leher2': (-8, 0, 0), 'kepala': (-38, 0, 0), 'rahang': (4,), 'lenganKi': (-66, -10, 14), 'lenganKa': (-66, -10, 14), 'sikuKi': (-8, 0, 0), 'sikuKa': (-8, 0, 0), 'jariKi': (30,), 'jariKa': (30,), 'kakiKi': (0.12, 0, 0.18, 0, 6), 'ekor': (24, 20, 0, 0, 0)}, 'c'),
                         (0.78, {'kepala': (-34, 20, 16), 'leher2': (-8, 12, 0), 'dada': (10, 6, 0)}), (0.94, {'kepala': (-34, -20, -16), 'leher2': (-8, -12, 0), 'dada': (10, -6, 0)}), (1.1, {'kepala': (-20, 6, 4), 'leher2': (0, 4, 0), 'dada': (8, 0, 0), 'rahang': (20,)}), (1.5, DIAM)], False, {'tanganKi': (3, 0.5), 'tanganKa': (3, 0.5), 'ekor': (1.9, 0.6)}),
    'seruduk': Gerak(1.9, [(0, DIAM), (0.4, {'h': (0, -0.07, -0.05, 24, 0, 0), 'perut': (12, 0, 0), 'dada': (12, 0, 0), 'punggung': (8, 0, 0), 'leher1': (22, 0, 0), 'leher2': (18, 0, 0), 'kepala': (26, 0, 0), 'rahang': (0,), 'lenganKi': (26, 0, 22), 'lenganKa': (26, 0, 22), 'sikuKi': (-40, 0, 0), 'sikuKa': (-40, 0, 0), 'kakiKa': (0.12, 0, -0.14, 26, 14), 'ekor': (20, 16, 0, 0, 0)}), (0.62, {'h': (0.01, -0.05, 0.02, 34, 5, 0), 'kakiKa': (0.11, 0.05, 0.06, 10, 8), 'kakiKi': (0.12, 0, -0.05, 14, 8)}, 'l'), (0.8, {'h': (0, -0.075, 0.10, 40, 0, 0), 'leher1': (12, 0, 0), 'leher2': (14, 0, 0), 'kepala': (34, 0, 0), 'kakiKa': (0.12, 0, 0.17, 0, 6), 'kakiKi': (0.12, 0, -0.13, 28, 10), 'ekor': (30, 26, 0, 0, 0)}, 'c'),
                           (1.05, {'h': (0, -0.03, 0.09, 2, 0, 0), 'perut': (-4, 0, 0), 'dada': (-10, 0, 0), 'punggung': (-12, 0, 0), 'leher1': (-22, 0, 0), 'leher2': (-20, 0, 0), 'kepala': (-26, 10, 8), 'rahang': (32,), 'lenganKi': (-20, 0, 40), 'lenganKa': (-20, 0, 40), 'ekor': (-10, -12, 0, 0, 8)}), (1.35, {'rahang': (18,), 'kepala': (-10, 0, 0)}), (1.9, DIAM)], False, {'tanganKi': (3, 0.5), 'tanganKa': (3, 0.5), 'ekor': (1.9, 0.6), **KIRI, **KANAN}),
    'semburan': Gerak(4.4, [(0, DIAM), (0.55, {'h': (0, -0.05, -0.02, -2, 0, 0), 'perut': (-6, 0, 0), 'dada': (-10, 0, 0), 'punggung': (-10, 0, 0), 'leher1': (-20, 0, 0), 'leher2': (-14, 0, 0), 'kepala': (16, 0, 0), 'rahang': (6,), 'lenganKi': (6, 0, 26), 'lenganKa': (6, 0, 26), 'sikuKi': (-46, 0, 0), 'sikuKa': (-46, 0, 0), 'jariKi': (34,), 'jariKa': (34,), 'ekor': (30, 40, 0, 0, 6)}), (1.12, {'h': (0, -0.035, -0.045, -8, 0, 0), 'dada': (-15, 0, 0), 'punggung': (-14, 0, 0), 'leher1': (-26, 0, 0), 'leher2': (-18, 0, 0), 'kepala': (24, 0, 0), 'rahang': (14,), 'kakiKi': (0.15, 0, 0.09, 0, 16), 'kakiKa': (0.15, 0, -0.09, 0, 22)}),
                              (1.3, {'h': (0, -0.075, 0.05, 14, 0, 0), 'perut': (6, 0, 0), 'dada': (6, 0, 0), 'punggung': (4, 0, 0), 'leher1': (2, 0, 0), 'leher2': (-6, 0, 0), 'kepala': (-18, 0, 0), 'rahang': (46,), 'lenganKi': (20, 6, 34), 'lenganKa': (20, 6, 34), 'jariKi': (-20,), 'jariKa': (-20,), 'ekor': (40, 44, 0, 0, 8)}, 'c'), (2.1, {'dada': (6, 6, 0), 'leher2': (-6, 5, 0), 'h': (0.006, -0.078, 0.046, 14, 3, 0)}), (3.1, {'dada': (6, -6, 0), 'leher2': (-6, -5, 0), 'h': (-0.006, -0.08, 0.042, 14, -3, 0)}), (3.55, {'rahang': (30,), 'dada': (8, 0, 0), 'leher2': (0, 0, 0)}), (4.4, DIAM)], False, {'tanganKi': (3, 0.5), 'tanganKa': (3, 0.5), 'ekor': (1.9, 0.6), **KIRI, **KANAN}),
    'kena': Gerak(1.25, [(0, DIAM), (0.1, {'h': (0, -0.03, -0.055, -14, 10, 0), 'perut': (-10, 6, 0), 'dada': (-14, 8, 4), 'punggung': (-12, 8, 4), 'leher1': (-6, 5, 4), 'leher2': (-14, 6, 6), 'kepala': (-20, 8, 14), 'rahang': (30,), 'lenganKi': (-40, 10, 58), 'lenganKa': (-24, 10, 48), 'sikuKi': (4, 0, 0), 'sikuKa': (0, 0, 0), 'jariKi': (-24,), 'jariKa': (-24,), 'ekor': (-10, -10, -10, -10, 0)}, 'l'), (0.42, {'h': (0, -0.095, -0.05, 14, 4, 0), 'perut': (12, 0, 0), 'dada': (12, 2, 0), 'punggung': (8, 0, 0), 'leher1': (8, 0, 0), 'leher2': (12, -6, 0), 'kepala': (16, -12, -6), 'rahang': (12,), 'lenganKi': (6, 0, 22), 'lenganKa': (0, 0, 20), 'kakiKa': (0.14, 0, -0.17, 0, 24), 'ekor': (20, 20, 10, 16, 0)}), (0.75, {'h': (0, -0.05, -0.025, 8, 0, 0), 'kepala': (4, 4, 0)}), (1.25, DIAM)], False, {**LEMAS, **KIRI, **KANAN}, {}),
    'goyah': Gerak(2.8, [(0, {**DIAM, 'h': (0.026, -0.07, 0, 18, 6, -7), 'perut': (10, 0, 4), 'dada': (12, 0, 3), 'leher1': (12, 0, 4), 'leher2': (14, 0, 6), 'kepala': (20, 6, 10), 'rahang': (18,), 'lenganKi': (10, 0, 6), 'lenganKa': (4, 0, 14), 'sikuKi': (20, 0, 0), 'sikuKa': (14, 0, 0), 'ekor': (-10, -14, 8, 8, 10)}), (0.7, {'h': (0, -0.095, 0.03, 24, 0, 0), 'dada': (16, 4, 0), 'kepala': (26, 0, 0), 'rahang': (10,)}), (1.4, {'h': (-0.026, -0.07, 0, 18, -6, 7), 'perut': (10, 0, -4), 'dada': (12, 0, -3), 'leher1': (12, 0, -4), 'leher2': (14, 0, -6), 'kepala': (20, -6, -10), 'rahang': (20,), 'lenganKi': (4, 0, 14), 'lenganKa': (10, 0, 6), 'ekor': (-10, -14, -8, -8, 10)}), (2.1, {'h': (0, -0.055, -0.025, 10, 0, 0), 'dada': (8, -4, 0), 'kepala': (12, 0, 0), 'rahang': (24,)}), (2.8, {**DIAM, 'h': (0.026, -0.07, 0, 18, 6, -7), 'perut': (10, 0, 4), 'dada': (12, 0, 3), 'leher1': (12, 0, 4), 'leher2': (14, 0, 6), 'kepala': (20, 6, 10), 'rahang': (18,), 'lenganKi': (10, 0, 6), 'lenganKa': (4, 0, 14), 'sikuKi': (20, 0, 0), 'sikuKa': (14, 0, 0), 'ekor': (-10, -14, 8, 8, 10)})], True, {**LEMAS, **KIRI, **KANAN}),
    'tunduk': Gerak(3.4, [(0, DIAM), (1.2, {'h': (0, -0.085, 0.01, 28, 0, 0), 'perut': (14, 0, 0), 'dada': (12, 0, 0), 'leher1': (22, 0, 0), 'leher2': (20, 0, 0), 'kepala': (18, 0, 0), 'rahang': (0,), 'lenganKi': (8, 0, 4), 'lenganKa': (8, 0, 4), 'ekor': (16, 10, 0, 0, 4)}), (2.2, {'h': (0, -0.092, 0.01, 30, 0, 0)}), (3.4, DIAM)], False, LEMAS),
    'lontar': Gerak(1.4, [(0, {**DIAM, 'h': (0, 0, 0, -12, 0, 0), 'dada': (-10, 6, 0), 'leher1': (-16, 0, 0), 'leher2': (-14, 0, 0), 'kepala': (-18, 14, 0), 'rahang': (38,), 'lenganKi': (-110, 0, 60), 'lenganKa': (-60, 0, 74), 'sikuKi': (10, 0, 0), 'sikuKa': (-30, 0, 0), 'kakiKi': (0.14, 0.09, 0.12, 30, 16), 'kakiKa': (0.14, 0.05, -0.08, 46, 16), 'ekor': (-20, -20, 30, 40, 18)}), (0.7, {'h': (0, 0, 0, -6, 0, 0), 'dada': (-6, -6, 0), 'kepala': (-14, -14, 0), 'lenganKi': (-60, 0, 74), 'lenganKa': (-110, 0, 60), 'sikuKi': (-30, 0, 0), 'sikuKa': (10, 0, 0), 'kakiKi': (0.14, 0.05, -0.08, 46, 16), 'kakiKa': (0.14, 0.09, 0.12, 30, 16), 'ekor': (-10, -20, -30, -40, 18)}), (1.4, {'h': (0, 0, 0, -12, 0, 0), 'dada': (-10, 6, 0), 'kepala': (-18, 14, 0), 'lenganKi': (-110, 0, 60), 'lenganKa': (-60, 0, 74), 'sikuKi': (10, 0, 0), 'sikuKa': (-30, 0, 0), 'kakiKi': (0.14, 0.09, 0.12, 30, 16), 'kakiKa': (0.14, 0.05, -0.08, 46, 16), 'ekor': (-20, -20, 30, 40, 18)})], True, LEMAS),
    'pegang': Gerak(2.4, [(0, DIAM), (0.3, {'h': (0, -0.07, -0.02, 8, 0, 0), 'lenganKi': (-30, 14, 40), 'lenganKa': (-30, 14, 40), 'jariKi': (-30,), 'jariKa': (-30,)}), (0.6, {'h': (0, -0.09, 0.07, 24, 0, 0), 'perut': (8, 0, 0), 'dada': (8, 0, 0), 'leher1': (0, 0, 0), 'kepala': (-14, 0, 0), 'rahang': (22,), 'lenganKi': (-72, -16, 10), 'lenganKa': (-72, -16, 10), 'sikuKi': (12, 0, 0), 'sikuKa': (12, 0, 0), 'jariKi': (44,), 'jariKa': (44,), 'kakiKi': (0.14, 0, 0.13, 0, 10)}, 'c'), (1.4, {'h': (0, -0.03, 0.0, -6, 0, 0), 'perut': (-6, 0, 0), 'dada': (-10, 0, 0), 'punggung': (-8, 0, 0), 'leher1': (-14, 0, 0), 'kepala': (-10, 0, 0), 'rahang': (34,), 'lenganKi': (-122, -14, 8), 'lenganKa': (-122, -14, 8), 'ekor': (-14, -10, 0, 0, 6)}), (2.4, {'h': (0, -0.034, 0.0, -7, 0, 0)})], False, LEMAS),
    # over its right side, as an animal with a tail falls
    'jatuh': Gerak(2.2, [(0, DIAM), (0.16, {'h': (0, -0.03, -0.05, -16, 6, 4), 'dada': (-16, 4, 4), 'punggung': (-12, 0, 4), 'leher2': (-12, 4, 6), 'kepala': (-20, 6, 12), 'rahang': (36,), 'lenganKi': (-70, 0, 70), 'lenganKa': (-54, 0, 60), 'sikuKi': (6, 0, 0), 'sikuKa': (6, 0, 0)}, 'l'), (0.55, {'akar': (0.02, 0, 0, -6, 0, 17), 'h': (-0.03, -0.05, -0.02, 6, 0, 6), 'dada': (6, 0, -10), 'kepala': (10, 0, -16), 'lenganKi': (-96, 0, 84), 'lenganKa': (-60, 0, 74), 'kakiKi': (0.16, 0.10, 0.06, 10, 16), 'ekor': (16, 20, -30, -40, 0)}),
                         (1.02, {**REBAH, 'akar': (0.05, 0.12, 0.02, -6, 0, 88), 'lenganKi': (-60, -10, 40), 'kakiKi': (0.12, 0.16, 0.20, 10, 6), 'ekor': (30, 40, -10, 10, 0)}, 'c'), (1.2, {'akar': (0.05, 0.15, 0.02, -6, 0, 78), 'ekor': (-6, 10, -14, -20, 0)}), (1.45, REBAH), (2.2, {'rahang': (10,), 'perut': (3, 0, -6)})], False, {**LEMAS, **KIRI}, {}),
    'bangun': Gerak(2.8, [(0, REBAH), (0.55, {'akar': (0.05, 0.10, 0.02, 0, 0, 62), 'dada': (12, 0, -20), 'leher2': (4, 0, -16), 'kepala': (0, 0, -16), 'lenganKa': (-10, 0, 40), 'sikuKa': (30, 0, 0), 'lenganKi': (-50, -30, 10), 'kakiKi': (0.12, 0.06, 0.12, 0, 10)}), (1.25, {**JONGKOK, 'akar': (0.01, 0.0, 0.0, 0, 0, 8), 'h': (0.012, -0.19, -0.03, 30, -10, 5), 'rahang': (14,)}), (1.75, {'akar': (0, 0, 0, 0, 0, 0), 'h': (0.006, -0.13, 0, 26, -8, 3), 'kepala': (0, 2, 0), 'rahang': (24,), 'lenganKa': (-14, 0, 20), 'sikuKa': (-10, 0, 0)}), (2.8, DIAM)], False, LEMAS),
    'gali': Gerak(1.0, [(0, {**DIAM, 'h': (0.014, -0.10, 0.02, 40, 10, 4), 'perut': (12, 6, 0), 'dada': (12, 8, 0), 'leher1': (6, -8, 0), 'leher2': (4, -6, 0), 'kepala': (10, -6, 0), 'rahang': (20,), 'lenganKi': (-120, 0, 16), 'sikuKi': (-10, 0, 0), 'jariKi': (-10,), 'lenganKa': (-24, 0, 26), 'sikuKa': (-20, 0, 0), 'jariKa': (34,), 'ekor': (40, 30, 14, 14, 10)}), (0.5, {'h': (-0.014, -0.10, 0.02, 40, -10, -4), 'perut': (12, -6, 0), 'dada': (12, -8, 0), 'leher1': (6, 8, 0), 'leher2': (4, 6, 0), 'kepala': (10, 6, 0), 'lenganKa': (-120, 0, 16), 'sikuKa': (-10, 0, 0), 'jariKa': (-10,), 'lenganKi': (-24, 0, 26), 'sikuKi': (-20, 0, 0), 'jariKi': (34,), 'ekor': (40, 30, -14, -14, 10)}), (1.0, {'h': (0.014, -0.10, 0.02, 40, 10, 4), 'perut': (12, 6, 0), 'dada': (12, 8, 0), 'leher1': (6, -8, 0), 'leher2': (4, -6, 0), 'kepala': (10, -6, 0), 'lenganKi': (-120, 0, 16), 'sikuKi': (-10, 0, 0), 'jariKi': (-10,), 'lenganKa': (-24, 0, 26), 'sikuKa': (-20, 0, 0), 'jariKa': (34,), 'ekor': (40, 30, 14, 14, 10)})], True, LEMAS),
    # out of the ground: ringan/src/kedatangan.js lifts the figure at the same moments
    'muncul': Gerak(4.2, [(0, {**DIAM, 'h': (0, 0, 0, -8, 0, 0), 'leher1': (-10, 0, 0), 'kepala': (-20, 0, 0), 'rahang': (10,), 'lenganKi': (-158, 0, 10), 'lenganKa': (-120, 0, 16), 'sikuKi': (26, 0, 0), 'sikuKa': (-10, 0, 0), 'jariKi': (-24,), 'jariKa': (-24,), 'ekor': (-60, -10, 0, 0, 0)}), (0.55, {'lenganKi': (-166, 0, 14), 'lenganKa': (-164, 0, 10), 'sikuKa': (26, 0, 0)}), (0.9, {'h': (0, 0, 0, 12, 0, 0), 'dada': (10, 0, 0), 'lenganKi': (-96, 0, 34), 'lenganKa': (-100, 0, 30), 'sikuKi': (20, 0, 0), 'jariKi': (30,), 'jariKa': (30,), 'kepala': (-10, 10, 0), 'rahang': (28,)}, 'c'),
                          (1.5, {'dada': (14, 8, 4), 'kepala': (-14, -16, 6), 'lenganKi': (-90, 0, 38), 'h': (0, 0, 0, 20, 0, 0)}), (2.5, {'h': (0, -0.10, 0.02, 34, 0, 0), 'perut': (10, 0, 0), 'dada': (10, 0, 0), 'leher1': (-10, 0, 0), 'kepala': (-10, 0, 0), 'rahang': (16,), 'lenganKi': (-40, 0, 24), 'lenganKa': (-40, 0, 24), 'sikuKi': (22, 0, 0), 'sikuKa': (22, 0, 0), 'kakiKi': (0.14, 0, 0.13, 0, 14), 'ekor': (14, 20, 10, 10, 8)}), (3.2, {'h': (0, -0.06, 0, 14, 0, 0), 'dada': (4, 12, 0), 'kepala': (6, 20, 14), 'leher2': (0, 14, 0)}), (3.5, {'dada': (4, -12, 0), 'kepala': (6, -20, -14), 'leher2': (0, -14, 0), 'ekor': (10, 14, -20, -20, 8)}), (4.2, DIAM)], False, {**LEMAS}),
    # out of the sea: the back first, then the head, then the cry
    'laut': Gerak(5.6, [(0, {**DIAM, 'h': (0, -0.06, 0, 46, 0, 0), 'perut': (18, 0, 0), 'dada': (16, 0, 0), 'punggung': (10, 0, 0), 'leher1': (18, 0, 0), 'leher2': (14, 0, 0), 'kepala': (8, 0, 0), 'rahang': (0,), 'lenganKi': (30, 0, 10), 'lenganKa': (30, 0, 10), 'sikuKi': (20, 0, 0), 'sikuKa': (20, 0, 0), 'ekor': (20, 10, 0, 0, 12)}), (1.6, {'h': (0.012, -0.05, 0, 42, 6, 3), 'dada': (14, 6, 0), 'kepala': (4, 0, 0)}), (2.8, {'h': (0, -0.02, 0, 6, -4, 0), 'perut': (2, 0, 0), 'dada': (0, -4, 0), 'punggung': (-4, 0, 0), 'leher1': (4, 0, 0), 'leher2': (6, 0, 0), 'kepala': (22, 0, 0), 'lenganKi': (-8, 0, 22), 'lenganKa': (-8, 0, 22), 'sikuKi': (-10, 0, 0), 'sikuKa': (-10, 0, 0), 'jariKi': (24,), 'jariKa': (24,)}), (3.3, {'kepala': (18, 16, 16), 'leher2': (4, 10, 6)}), (3.55, {'kepala': (18, -16, -16), 'leher2': (4, -10, -6), 'rahang': (4,)}),
                        (3.85, {'h': (0, -0.055, -0.01, 12, 0, 0), 'dada': (8, 0, 0), 'leher1': (10, 0, 0), 'leher2': (10, 0, 0), 'kepala': (22, 0, 0)}), (4.2, {'h': (0, -0.012, 0.012, -8, 0, 0), 'perut': (-6, 0, 0), 'dada': (-12, 0, 0), 'punggung': (-12, 0, 0), 'leher1': (-24, 0, 0), 'leher2': (-20, 0, 0), 'kepala': (-18, 0, 0), 'rahang': (44,), 'lenganKi': (-40, 10, 50), 'lenganKa': (-40, 10, 50), 'sikuKi': (-24, 0, 0), 'sikuKa': (-24, 0, 0), 'jariKi': (-26,), 'jariKa': (-26,)}, 'c'), (4.9, {'kepala': (-16, 12, 0), 'rahang': (40,)}), (5.6, {'kepala': (-10, -6, 0), 'rahang': (24,), 'lenganKi': (-20, 0, 26), 'lenganKa': (-20, 0, 26)})], False, LEMAS),
    'meringkuk': Gerak(1.2, [(0, MERINGKUK), (0.6, {'dada': (24, 0, 0), 'ekor': (-116, -86, 16, 24, 0)}), (1.2, MERINGKUK)], True),
    'mendarat': Gerak(3.8, [(0, {**JONGKOK, 'h': (0.012, -0.15, -0.015, 40, -14, 5)}), (0.12, {'h': (0.012, -0.205, -0.02, 48, -14, 6), 'dada': (16, 4, 0), 'kepala': (26, 2, 0), 'ekor': (-20, -14, 20, 26, 0)}), (0.5, {**JONGKOK}), (1.5, {'dada': (12, 5, 0)}), (2.0, {'leher1': (-8, 6, 0), 'leher2': (-10, 4, 0), 'kepala': (-6, 2, 0), 'rahang': (12,)}), (2.9, {'h': (0, -0.06, 0, 10, -4, 0), 'perut': (0, 0, 0), 'dada': (-2, 0, 0), 'punggung': (-4, 0, 0), 'lenganKa': (-14, 0, 24), 'sikuKa': (-20, 0, 0), 'jariKa': (-10,), 'lenganKi': (-14, 0, 26), 'ekor': (10, 16, -10, -10, 8)}), (3.8, DIAM)], False, {k: v for k, v in LEMAS.items() if k != 'ekor'}, {}),
}


def jalan(T=1.9, diam=0.6, langkah=0.165):
    """Heavy walk on the spot; each foot is on the ground for the share `diam` of the time and goes back evenly."""
    g = Gerak(T, [(0, DIAM), (T, DIAM)], True)
    w = g.t / T * math.tau
    s, c, c2, s2 = np.sin(w), np.cos(w), np.cos(2 * w - 0.9), np.sin(2 * w - 0.9)
    kol = lambda *k: np.stack([np.broadcast_to(np.asarray(q, float), g.t.shape) for q in k], 1)
    for k, f0 in (('Ki', 0.0), ('Ka', 0.5)):
        u = (g.t / T + f0) % 1
        v = np.clip((u - diam) / (1 - diam), 0, 1)
        m = v * v * (3 - 2 * v)
        z = np.where(u < diam, langkah * (1 - 2 * u / diam), langkah * (2 * m - 1))
        y = 0.085 * np.sin(np.pi * v) ** 1.3
        tumit = 30 * halus(diam * 0.62, diam, u) * (1 - halus(0, 0.45, v)) - 15 * halus(0.55, 0.95, v) * (1 - halus(0.0, 0.09, u) * (u < diam)) * (v > 0) - 15 * (1 - halus(0, 0.09, u)) * (u < 0.1)
        g.D['kaki' + k] = kol(0.108, y, z, tumit, 8)
    # the hips sink onto the foot that lands, sway over it and swing the other side forward; chest, head and tail answer
    g.D['h'] = kol(0.024 * np.sin(w - 0.5), -0.034 + 0.015 * -c2, 0.006 * s2, 7 + 1.5 * c2, -9 * np.cos(w), -4.5 * np.sin(w - 0.35))
    g.D['perut'] = kol(3 + 1.5 * c2, 4 * np.cos(w - 0.3), 2.5 * np.sin(w - 0.5))
    g.D['dada'] = kol(3 + 2 * np.cos(2 * w - 1.4), 7 * np.cos(w - 0.45), 2.5 * np.sin(w - 0.7))
    g.D['punggung'] = kol(1 + 2 * np.cos(2 * w - 1.8), 5 * np.cos(w - 0.6), 1.5 * np.sin(w - 0.9))
    g.D['leher1'] = kol(-5 - 2.5 * np.cos(2 * w - 2.1), -3 * np.cos(w - 0.7), -1.5 * np.sin(w - 0.9))
    g.D['leher2'] = kol(-4 - 2.5 * np.cos(2 * w - 2.5), -3 * np.cos(w - 0.9), 0)
    g.D['kepala'] = kol(5 - 3 * np.cos(2 * w - 2.9), -2 * np.cos(w - 1.1), 2 * np.sin(w - 1.2))
    g.D['rahang'] = kol(4 + 2.5 * np.cos(2 * w - 3.2))
    for k, a in (('Ki', 1), ('Ka', -1)):
        g.D['lengan' + k] = kol(-6 + a * 17 * np.cos(w - 0.55), 0, 9 + 3 * np.cos(2 * w - 1.5))
        g.D['siku' + k] = kol(-16 + a * 9 * np.cos(w - 1.1), 0, 0)
        g.D['tangan' + k] = kol(6 + a * 9 * np.cos(w - 1.6), 0, 0)
        g.D['jari' + k] = kol(8 + a * 7 * np.cos(w - 2.0))
    g.D['ekor'] = kol(8 + 3 * np.cos(2 * w - 1.2), 12 + 4 * np.cos(2 * w - 2.0), 16 * np.cos(w - 0.4), 22 * np.cos(w - 1.0), 0)
    return g


GERAK['jalan'] = jalan()

bpy.ops.import_scene.gltf(filepath=MASUK)
O = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
for o in [o for o in bpy.data.objects if o is not O]:
    if o.type == 'MESH':
        bpy.data.objects.remove(o)
O.parent, O.matrix_world = None, O.matrix_world.copy()
for o in [o for o in bpy.data.objects if o.type == 'ARMATURE']:
    bpy.data.objects.remove(o)
for a in list(bpy.data.actions):
    bpy.data.actions.remove(a)
P.pilih(O)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for k in list(O.keys()):
    del O[k]
O.name = O.data.name = 'Kaiju'
lekatkan(O)
BERIKUT = {'pinggul': 'perut', 'perut': 'dada', 'dada': 'punggung', 'punggung': 'leher1', 'leher1': 'leher2', 'leher2': 'kepala', **{a + k: b + k for k in ('Ka', 'Ki') for a, b in (('bahu', 'lengan'), ('lengan', 'siku'), ('siku', 'tangan'), ('tangan', 'jari'), ('paha', 'betis'), ('betis', 'telapak'), ('telapak', 'ujung'))}, **{f'ekor{i}': f'ekor{i + 1}' for i in range(RUAS - 1)}}
SISA = {'akar': (0, 0.08, 0), 'kepala': (0, 0, 0.1), 'rahang': (0, -0.01, 0.1), 'jari': (0, -0.02, 0.04), 'ujung': (0, 0, 0.05), f'ekor{RUAS - 1}': tuple(EKOR[-1] - EKOR[-2])}
r = G.rangka('rangka', TULANG, lambda k: SENDI[BERIKUT[k]] if k in BERIKUT else SENDI[k] + SISA.get(k, SISA.get(k[:-2])), [O])
G.tulis(r, GERAK, pecah)
if FOTO:
    G.lembar(r, [O], GERAK, FOTO, dari=(2.35, 0.85, 1.5), ke=(0, 0.40, -0.12), lensa=50, hanya=HANYA and HANYA.split(','))
if KELUAR != '-':
    bpy.context.scene.frame_set(0)
    P.simpan(KELUAR, [O, r], tangen=True, export_image_format='AUTO', export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True, export_optimize_animation_size=True, export_def_bones=False)
catat('done')
