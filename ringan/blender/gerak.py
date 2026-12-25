"""Motion kit for the rigs of robot.py and gerak_kaiju.py.

A motion is a list of key poses: [(second, {channel: values}, how)]. Every channel runs on its own curve through the
keys and only stops where it turns round. "c" gathers speed into a blow, "l" is even. The trunk runs ahead of the limbs
by `DULUAN` seconds, loose channels swing after on a spring, and a foot that moves over the ground lifts by itself.
Angles are degrees in city axes: +y up, +z forward, +x the left of the figure.
"""
import math

import bpy
import numpy as np

import pahat as P
from pahat import catat

LAJU, RAPAT = 30, 120  # frames a second in the file, and steps a second while computing
C = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)  # city axes to Blender axes
DULUAN = {'akar': 0.0, 'h': 0.06, 'perut': 0.045, 'dada': 0.03, 'punggung': 0.015}


def Rx(d):
    c, s = math.cos(math.radians(d)), math.sin(math.radians(d))
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def Ry(d):
    c, s = math.cos(math.radians(d)), math.sin(math.radians(d))
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def Rz(d):
    c, s = math.cos(math.radians(d)), math.sin(math.radians(d))
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def putar(x, y, z):
    return Ry(y) @ Rz(z) @ Rx(x)


def sebagian(R, k):
    """The same turn, k times as far."""
    from mathutils import Matrix, Quaternion
    q = Matrix(R.tolist()).to_quaternion()
    ax, w = q.to_axis_angle()
    w = (w + math.pi) % math.tau - math.pi
    return np.array(Quaternion(ax, w * k).to_matrix())


def poros(v, u):
    """Axes from a main direction and a hint for the third one."""
    v = v / np.linalg.norm(v)
    f = u - v * np.dot(u, v)
    f /= np.linalg.norm(f)
    return np.stack([np.cross(v, f), v, f], 1)


def kaki(a, c, t0, b0, F, maju=np.array([0, 0, 1.0])):
    """Two-bone leg from hip a to ankle c. t0, b0: thigh and shin at rest; F: where the knee points. Gives the turns of both."""
    la, lb = np.linalg.norm(t0), np.linalg.norm(b0)
    v = c - a
    d = min(np.linalg.norm(v), (la + lb) * 0.998)
    v = v / np.linalg.norm(v)
    F = F - v * np.dot(F, v)
    F /= np.linalg.norm(F)
    m = (la * la - lb * lb + d * d) / (2 * d)
    lutut = a + v * m + F * math.sqrt(max(0, la * la - m * m))
    c = a + v * d
    return poros(lutut - a, F) @ poros(t0, maju).T, poros(c - lutut, F) @ poros(b0, maju).T


class Gerak:
    """One motion as dense tables, one for each channel."""

    def __init__(self, lama, K, ulang=False, lentur=(), duluan=None):
        self.lama, self.ulang = lama, ulang
        p, L = {}, []
        for w, d, *e in K:
            p = {**p, **d}
            L.append((w, p, e[0] if e else 's'))
        for k in L[-1][1]:  # a channel that starts later begins with its first value
            awal = next(q[k] for _, q, _ in L if k in q)
            L = [(w, {k: awal, **q}, e) for w, q, e in L]
        self.t = np.arange(round(lama * RAPAT) + 1) / RAPAT
        self.D = {k: self.kurva(L, k, (duluan or DULUAN).get(k, 0)) for k in L[0][1]}
        for k in self.D:
            if k.startswith('kaki'):
                self.langkah(L, k)
        for k, (f, z) in dict(lentur).items():
            if k in self.D:
                self.D[k] = self.pegas(self.D[k], f, z)

    def kurva(self, L, k, awal):
        T, V, E = np.array([w for w, _, _ in L]), np.array([q[k] for _, q, _ in L], float), [e for *_, e in L]
        n = len(T)
        s = (V[1:] - V[:-1]) / np.maximum(1e-6, T[1:] - T[:-1])[:, None]
        masuk, keluar = np.zeros_like(V), np.zeros_like(V)
        for i in range(n):
            a = s[i - 1] if i else (s[-1] if self.ulang else np.zeros_like(s[0]))
            b = s[i] if i < n - 1 else (s[0] if self.ulang else np.zeros_like(s[0]))
            ha, hb = (T[i] - T[i - 1] if i else T[-1] - T[-2]), (T[i + 1] - T[i] if i < n - 1 else T[1] - T[0])
            w1, w2 = 2 * hb + ha, hb + 2 * ha
            with np.errstate(divide='ignore', invalid='ignore'):
                m = np.where(a * b > 0, (w1 + w2) / (w1 / a + w2 / b), 0)
            masuk[i] = keluar[i] = np.nan_to_num(m)
            if E[i] == 'c':
                masuk[i], keluar[i] = 2.3 * a, np.where(a * b > 0, 1.7 * b, 0)
            if E[i] == 'l':
                masuk[i] = a
            if i < n - 1 and E[i + 1] == 'l':
                keluar[i] = b
        t = self.t + awal * (1 if self.ulang else np.clip(self.t / 0.12, 0, 1))
        t = t % self.lama if self.ulang else np.minimum(t, self.lama)
        i = np.clip(np.searchsorted(T, t, 'right') - 1, 0, n - 2)
        h = (T[i + 1] - T[i])[:, None]
        u = ((t - T[i])[:, None] / h).clip(0, 1)
        return V[i] * (2 * u ** 3 - 3 * u ** 2 + 1) + keluar[i] * h * (u ** 3 - 2 * u ** 2 + u) + V[i + 1] * (3 * u ** 2 - 2 * u ** 3) + masuk[i + 1] * h * (u ** 3 - u ** 2)

    def langkah(self, L, k):
        for (w0, a, _), (w1, b, _) in zip(L, L[1:]):
            a, b = np.array(a[k], float), np.array(b[k], float)
            jauh = math.hypot(b[0] - a[0], b[2] - a[2])
            if jauh > 0.018 and abs(a[1]) < 0.006 and abs(b[1]) < 0.006:
                u = np.sin(np.pi * np.clip((self.t - w0) / (w1 - w0), 0, 1)) ** 2
                self.D[k][:, 1] += u * (0.012 + 0.2 * jauh)
                self.D[k][:, 3] += u * 12

    def pegas(self, x, f, z):
        """The channel as the free end of a spring of f swings a second and damping z."""
        w, dt = math.tau * f, 1 / RAPAT
        y, v = x[0].copy(), np.zeros(x.shape[1])
        for _ in range(4 if self.ulang else 1):
            o = np.empty_like(x)
            for i in range(len(x)):
                for _ in range(2):
                    v += (w * w * (x[i] - y) - 2 * z * w * v) * dt / 2
                    y = y + v * dt / 2
                o[i] = y
        return o

    def __call__(self, k, t):
        """Value of a channel at a time; times outside the motion wrap or stay at the ends."""
        i = (t % self.lama if self.ulang else min(max(t, 0), self.lama)) * RAPAT
        a = min(int(i), len(self.t) - 1)
        b = min(a + 1, len(self.t) - 1)
        return self.D[k][a] + (self.D[k][b] - self.D[k][a]) * (i - a)


def rangka(nama, TULANG, ekor, O):
    """Armature from {bone: (parent, joint)}; `ekor` gives the far end of a bone."""
    a = bpy.data.armatures.new(nama)
    r = bpy.data.objects.new(nama, a)
    bpy.context.scene.collection.objects.link(r)
    P.pilih(r)
    bpy.ops.object.mode_set(mode='EDIT')
    for k, (induk, p) in TULANG.items():
        e = a.edit_bones.new(k)
        e.head, e.tail = (P.ke_blender(np.array([q], float))[0].tolist() for q in (p, ekor(k)))
        if induk:
            e.parent = a.edit_bones[induk]
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in O:
        o.parent = r
        for m in [m for m in o.modifiers if m.type == 'ARMATURE']:
            o.modifiers.remove(m)
        o.modifiers.new('rangka', 'ARMATURE').object = r
    for b in r.pose.bones:
        b.rotation_mode = 'QUATERNION'
    return r


def jari(naik, lantai, udara):
    """Bend of the toes: flat on the floor under a rising heel, loose in the air, without a snap in between."""
    u = min(1, max(0, (naik - 0.004) / 0.06))
    u = u * u * (3 - 2 * u)
    return lantai + (udara - lantai) * u


def tulis(r, GERAK, pecah):
    """Writes every motion as an action. `pecah(gerak, t)` gives turns, shifts and sizes of the bones inside their parents."""
    from mathutils import Matrix
    s = bpy.context.scene
    s.render.fps = LAJU
    r.animation_data_create()
    diam = {b.name: np.array(b.bone.matrix_local.to_3x3()) for b in r.pose.bones}
    for nama, g in GERAK.items():
        a = bpy.data.actions.new(nama)
        a.use_fake_user = True
        r.animation_data.action = a
        n = round(g.lama * LAJU)
        S = [pecah(g, i / LAJU) for i in range(n + 1)]
        w = np.arange(n + 1, dtype=float)
        for b in r.pose.bones:
            m, k, lalu, jalur = diam[b.name], b.name, None, {}
            Q = np.empty((n + 1, 4))
            for i, (R, _, _) in enumerate(S):
                q = Matrix((m.T @ C @ R[k] @ C.T @ m).tolist()).to_quaternion()
                if lalu is not None and lalu.dot(q) < 0:
                    q.negate()
                lalu = q
                Q[i] = q
            jalur['rotation_quaternion'] = Q
            if any(k in G for _, G, _ in S):
                jalur['location'] = np.array([m.T @ C @ G.get(k, np.zeros(3)) for _, G, _ in S])
            if any(k in U for _, _, U in S):
                jalur['scale'] = np.array([[U.get(k, 1.0)] * 3 for _, _, U in S])
            for apa, V in jalur.items():
                b.keyframe_insert(apa, frame=0)
                for j in range(V.shape[1]):
                    f = a.fcurves.find(b.path_from_id(apa), index=j)
                    f.keyframe_points.add(n)
                    f.keyframe_points.foreach_set('co', np.stack([w, V[:, j]], 1).ravel())
                    f.keyframe_points.foreach_set('interpolation', [1] * (n + 1))
                    f.update()
    catat(len(GERAK), 'motions')


def lembar(r, O, GERAK, folder, dari=(1.9, 0.75, 2.0), ke=(0, 0.42, 0.06), lensa=52, n=8, hanya=None, ukuran=(180, 200)):
    """One strip of pictures for each motion, to judge the flow of the poses."""
    for nama, g in GERAK.items():
        if hanya and nama not in hanya:
            continue
        r.animation_data.action = bpy.data.actions[nama]
        for j in range(n):
            bpy.context.scene.frame_set(round(j / (n - 1) * g.lama * LAJU))
            P.potret(f'{folder}/g-{nama}-{j}.jpg', O, dari, ke, lensa, ukuran=ukuran, contoh=4)
