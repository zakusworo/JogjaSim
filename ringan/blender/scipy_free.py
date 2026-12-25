"""Nearest column of every point, with plain arrays because Blender's Python has no scipy."""
import numpy as np


def terdekat_kolom(q, kolom):
    D = np.array([k[0] for k in kolom])
    A = np.array([k[1] / np.linalg.norm(k[1]) for k in kolom])
    best, tb, ib = np.full(len(q), 9.0), np.zeros(len(q)), np.zeros(len(q), int)
    R = np.array([max(np.linalg.norm(c) for c in k[2]) for k in kolom])
    H = np.array([max(k[3]) for k in kolom])
    for i in range(len(kolom)):
        u = q - D[i]
        t = u @ A[i]
        r = np.linalg.norm(u - t[:, None] * A[i], axis=1)
        d = np.maximum(r / R[i] - 1, 0) + np.maximum(t - H[i], 0) / R[i] + np.maximum(-t, 0) / R[i] + r / R[i] * 0.01
        m = d < best
        best, tb, ib = np.where(m, d, best), np.where(m, t - R[i] * 1.2, tb), np.where(m, i, ib)
    return tb, H[ib], ib
