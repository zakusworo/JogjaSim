"""Music of the robot battle: python3 ringan/bake/tema.py [tiba gabung tema menang kalah seri]   (needs libfluidsynth, FluidR3_GM.sf2, numpy, scipy, ffmpeg)

Written for this project in the manner of giant-robot series: 160 beats a minute, C minor, brass in front, galloping bass,
wah guitar, runs of strings, a last chorus half a step higher, with bonang and gong around it. It quotes no existing tune.
`tiba` lies under the arrival and goes round. `gabung` lasts 12 seconds; its strokes are the locks of ringan/src/gabung.js.
`tema` follows without a seam and goes round after 72 seconds.
"""
import ctypes as ct
import pathlib
import re
import subprocess
import sys

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

LAJU, KETUK = 44100, 60 / 160
BAR = 4 * KETUK
HURUF = pathlib.Path('/usr/share/soundfonts/FluidR3_GM.sf2')
KELUAR = pathlib.Path(__file__).resolve().parent.parent / 'public/audio/laga'
ACAK = np.random.default_rng(1755)

TEROMPET, TROMBON, KORNO, TIUP, DAWAI, TREMOLO, TIMPANI, LONCENG, KOOR, GITAR, LEAD, BERSIH, BAS, ORGEL, TUTTI = 56, 57, 60, 61, 48, 44, 47, 14, 52, 30, 29, 27, 34, 18, 55
KIT = -1


def nada(s):
    m = re.fullmatch(r'([A-G])([b#]?)(-?\d)', s)
    return {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[m[1]] + {'': 0, '#': 1, 'b': -1}[m[2]] + 12 * (int(m[3]) + 1)


class Synth:
    """FluidSynth through its C library; one instrument at a time, so that each gets its own place in the mix."""

    def __init__(self):
        L = self.L = ct.CDLL('libfluidsynth.so.3')
        P, I, D = ct.c_void_p, ct.c_int, ct.c_double
        for nama, hasil, arg in (('new_fluid_settings', P, []), ('fluid_settings_setnum', I, [P, ct.c_char_p, D]), ('fluid_settings_setint', I, [P, ct.c_char_p, I]), ('new_fluid_synth', P, [P]), ('fluid_synth_sfload', I, [P, ct.c_char_p, I]), ('fluid_synth_program_select', I, [P, I, I, I, I]), ('fluid_synth_noteon', I, [P, I, I, I]), ('fluid_synth_noteoff', I, [P, I, I]), ('fluid_synth_cc', I, [P, I, I, I]), ('fluid_synth_pitch_bend', I, [P, I, I]), ('fluid_synth_system_reset', I, [P]), ('fluid_synth_write_float', I, [P, I, P, I, I, P, I, I])):
            f = getattr(L, nama)
            f.restype, f.argtypes = hasil, arg
        s = L.new_fluid_settings()
        for k, v in ((b'synth.sample-rate', LAJU), (b'synth.gain', 0.5)):
            L.fluid_settings_setnum(s, k, float(v))
        for k in (b'synth.reverb.active', b'synth.chorus.active'):
            L.fluid_settings_setint(s, k, 0)
        self.s = L.new_fluid_synth(s)
        self.huruf = L.fluid_synth_sfload(self.s, str(HURUF).encode(), 1)
        assert self.huruf >= 0, HURUF

    def main(self, program, N, lama):
        """N: (second, length, key, velocity[, bend at the start in half steps]). Returns two channels."""
        L, s, n = self.L, self.s, int(lama * LAJU)
        L.fluid_synth_system_reset(s)
        kanal = 9 if program == KIT else 0
        L.fluid_synth_program_select(s, kanal, self.huruf, 128 if program == KIT else 0, 16 if program == KIT else program)
        A = []
        for t, d, k, v, *tekuk in N:
            A += [(t, 1, k, v, tekuk[0] if tekuk else 0), (t + d, 0, k, 0, 0)]
            if tekuk and tekuk[0]:
                A += [(t + 0.012 * i, 2, k, 0, tekuk[0] * (1 - i / 8)) for i in range(1, 9)]
        o, p = np.zeros((2, n), np.float32), 0
        for t, jenis, k, v, b in sorted(A, key=lambda q: (q[0], q[1])):
            q = min(n, max(p, int(t * LAJU)))
            if q > p:
                L.fluid_synth_write_float(s, q - p, o[0, p:].ctypes.data, 0, 1, o[1, p:].ctypes.data, 0, 1)
                p = q
            if jenis == 0:
                L.fluid_synth_noteoff(s, kanal, k)
                continue
            L.fluid_synth_pitch_bend(s, kanal, int(np.clip(8192 + b * 4096, 0, 16383)))
            if jenis == 1:
                L.fluid_synth_noteon(s, kanal, k, int(np.clip(v, 1, 127)))
        if n > p:
            L.fluid_synth_write_float(s, n - p, o[0, p:].ctypes.data, 0, 1, o[1, p:].ctypes.data, 0, 1)
        return o.astype(float)


def saring(x, bawah=None, atas=None):
    if bawah:
        x = sosfilt(butter(2, bawah, 'high', fs=LAJU, output='sos'), x)
    return sosfilt(butter(2, atas, 'low', fs=LAJU, output='sos'), x) if atas else x


def wah(x):
    """A pedal that opens on every beat: blends of fixed bands, which is quicker than a moving filter."""
    F = np.geomspace(420, 2600, 7)
    B = [sosfilt(butter(1, (f * 0.8, f * 1.25), 'band', fs=LAJU, output='sos'), x) for f in F]
    t = np.arange(x.shape[1]) / LAJU
    c = 0.5 + 0.5 * np.sin(2 * np.pi * t / (2 * KETUK) - 1.2)
    p = c * (len(F) - 1)
    return 2.6 * sum(b * np.clip(1 - np.abs(p - i), 0, 1) for i, b in enumerate(B)) + 0.12 * x


def ruang(lama=1.5):
    n = int(lama * LAJU)
    t = np.arange(n) / LAJU
    g = ACAK.standard_normal((2, n)) * np.exp(-t * 4.2) * np.minimum(1, t / 0.012)
    g = saring(g, 220, 5200)
    return g / np.sqrt((g ** 2).sum(1, keepdims=True))


class Lagu:
    def __init__(self, bar, ekor=2.6):
        self.lama, self.ekor, self.N, self.X = bar * BAR, ekor, {}, []

    def __call__(self, jalur, t, d, k, v=96, tekuk=0, goyah=0.005):
        """One note: beats from the start, length in beats."""
        k = nada(k) if isinstance(k, str) else k
        self.N.setdefault(jalur, []).append((max(0, t * KETUK + ACAK.uniform(-goyah, goyah)), d * KETUK, k, v + ACAK.uniform(-5, 5), tekuk))

    def garis(self, jalur, t, L, v=100, geser=0, sambung=0.92, tekuk=0):
        """A melody: (key, beats) one after the other; '-' rests."""
        for k, d in L:
            if k != '-':
                self(jalur, t, d * sambung, nada(k) + geser, v + (6 if t % 1 == 0 else 0), tekuk if d >= 1 else 0)
            t += d
        return t

    def akor(self, jalur, t, d, K, v=90, geser=0):
        for k in K:
            self(jalur, t, d, nada(k) + geser, v)

    def logam(self, t, k, v, lama, P, pan=0.0, redam=6.0):
        """Kettles and gongs of the gamelan: sums of partials (ratio, strength, decay)."""
        f, n = 440 * 2 ** ((nada(k) - 69) / 12), int(lama * LAJU)
        s = np.arange(n) / LAJU
        x = v * sum(a * np.sin(2 * np.pi * f * r * s + i) * np.exp(-s * redam * q) for i, (r, a, q) in enumerate(P)) * np.minimum(1, s / 0.003)
        self.X.append((int(t * KETUK * LAJU), np.stack([x * np.sqrt(0.5 - pan / 2), x * np.sqrt(0.5 + pan / 2)])))

    def campur(self, S, putar):
        """All instruments through their place, room and level; a ring takes its own tail back at the start."""
        n, G = int((self.lama + self.ekor) * LAJU), ruang()
        kering, basah = np.zeros((2, n)), np.zeros((2, n))
        for (nama, N), (program, g, pan, kirim, bawah, atas, olah) in ((q, MEJA[q[0]]) for q in self.N.items()):
            x = saring(S.main(program, N, self.lama + self.ekor), bawah, atas)
            x = olah(x) if olah else x
            m = x.mean(0)
            x = g * (np.stack([m * np.sqrt(1 - pan), m * np.sqrt(1 + pan)]) * 0.7 + x * 0.3 if pan else x)
            kering += x
            basah += kirim * x
        for i, x in self.X:
            j = min(n, i + x.shape[1])
            kering[:, i:j] += x[:, :j - i]
            basah[:, i:j] += 0.35 * x[:, :j - i]
        o = kering + 0.42 * np.stack([fftconvolve(basah[c], G[c])[:n] for c in (0, 1)])
        if putar:
            m = int(round(self.lama * LAJU))
            o[:, :n - m] += o[:, m:]
            o = o[:, :m]
        return o


# program, level, place, share of the room, lowest and highest frequency, treatment
MEJA = {
    'trompet': (TEROMPET, 1.0, -0.12, 0.5, 180, None, None), 'trompet2': (TEROMPET, 0.8, 0.28, 0.5, 180, None, None), 'tiup': (TIUP, 0.95, 0.1, 0.4, 120, None, None), 'trombon': (TROMBON, 0.85, 0.3, 0.45, 70, None, None), 'korno': (KORNO, 0.95, -0.35, 0.7, 90, None, None),
    'dawai': (DAWAI, 0.75, -0.2, 0.6, 160, None, None), 'lari': (DAWAI, 0.95, 0.15, 0.5, 260, None, None), 'tremolo': (TREMOLO, 0.8, 0, 0.6, 60, None, None), 'koor': (KOOR, 0.75, 0, 0.8, 160, None, None), 'timpani': (TIMPANI, 1.15, 0.1, 0.5, 35, None, None), 'lonceng': (LONCENG, 0.55, 0.4, 0.7, 200, None, None), 'tutti': (TUTTI, 0.8, 0, 0.5, 50, None, None),
    'gitarKi': (GITAR, 0.55, -0.75, 0.12, 95, 6500, None), 'gitarKa': (GITAR, 0.55, 0.75, 0.12, 95, 6500, None), 'solo': (LEAD, 0.62, 0.05, 0.45, 160, 7500, None), 'wah': (BERSIH, 0.95, 0.5, 0.15, 180, None, wah), 'bas': (BAS, 1.05, 0, 0.03, 38, 5000, None), 'orgel': (ORGEL, 0.28, -0.45, 0.3, 200, 6000, None), 'drum': (KIT, 1.0, 0, 0.16, 32, None, None), 'marching': (KIT, 0.8, 0.12, 0.45, 120, None, None),
}
PENCON, GONG = [(1, 1, 1), (1.52, 0.28, 1.4), (2.01, 0.35, 1.7), (3.46, 0.12, 3)], [(1, 1, 1), (1.99, 0.5, 1.4), (2.98, 0.2, 2), (4.1, 0.12, 3), (5.3, 0.06, 5)]
AKOR = {'Cm': ('C', ['C4', 'Eb4', 'G4']), 'Ab': ('Ab', ['C4', 'Eb4', 'Ab4']), 'Bb': ('Bb', ['D4', 'F4', 'Bb4']), 'Eb': ('Eb', ['Bb3', 'Eb4', 'G4']), 'Fm': ('F', ['C4', 'F4', 'Ab4']), 'Gm': ('G', ['Bb3', 'D4', 'G4']), 'G': ('G', ['B3', 'D4', 'G4']), 'Gs': ('G', ['C4', 'D4', 'G4']), 'C': ('C', ['C4', 'E4', 'G4']), 'Db': ('Db', ['Db4', 'F4', 'Ab4'])}
rendah = lambda a: nada(a + '2') - (12 if nada(a + '2') > nada('Eb2') else 0)


def tabuh(M, b, *, isi=False, ramai=False, geser=0):
    """One bar of drums: kick on every beat, back beat, hats in eighths; `isi` ends it with a roll over the toms."""
    t = 4 * b
    for i in range(4):
        if not isi or i < 2:
            M('drum', t + i, 0.2, 36, 116, goyah=0.002)
    for i in (1, 3):
        if not isi or i < 2:
            M('drum', t + i, 0.2, 38, 116, goyah=0.003)
            M('drum', t + i, 0.2, 40, 70, goyah=0.003)
    if ramai:
        M('drum', t + 2.5, 0.2, 36, 96)
        M('drum', t + 1.75, 0.1, 38, 42)
    for i in range(8):
        if not isi or i < 4:
            M('drum', t + i / 2, 0.2, 46 if ramai and i % 2 else 42, 82 if i % 2 else 66)
            M('drum', t + i / 2, 0.1, 54, 58 if i % 2 else 34)
    if isi:
        for i, k in enumerate((38, 38, 50, 50, 47, 47, 43, 43)):
            M('drum', t + 2 + i / 4, 0.2, k, 92 + 4 * i, goyah=0.002)


def irama(M, b, a, *, geser=0, chorus=False, wahwah=True):
    """Bass, guitars and organ for a bar over a chord."""
    akar, T = AKOR[a]
    r, t = rendah(akar) + geser, 4 * b
    for i, k in enumerate((0, 12, 0, 12, 0, 12, 7, 12)):
        M('bas', t + i / 2, 0.42, r + k, 104 if i % 2 == 0 else 88)
    for g, d in (('gitarKi', 0), ('gitarKa', 0.004)):
        for i in ((0, 1.45), (1.5, 0.9), (2.5, 1.4)) if chorus else ((0, 0.4), (0.5, 0.2), (0.75, 0.2), (1, 0.4), (1.5, 0.2), (2, 0.4), (2.5, 0.2), (2.75, 0.2), (3, 0.4), (3.5, 0.3)):
            for k in (12, 19, 24):
                M(g, t + i[0] + d, i[1], r + k, 92 if i[0] % 1 == 0 else 74)
    if wahwah:
        for i in (0.5, 0.75, 1.25, 1.5, 2.5, 2.75, 3.25, 3.5):
            for k in T:
                M('wah', t + i, 0.16, nada(k) + 12 + geser, 88 if i % 1 == 0.5 else 66)


def lari(M, t, dari, n, langkah, v=88, jalur='lari', d=0.25):
    """A run along the harmonic or natural minor scale."""
    S = [0, 2, 3, 5, 7, 8, 11] if langkah > 0 else [0, 2, 3, 5, 7, 8, 10]
    p = nada(dari)
    o, i = divmod(p, 12)
    i = S.index(i) if i in S else 0
    for j in range(n):
        q = i + j * (1 if langkah > 0 else -1)
        for tinggi in (0, 12):
            M(jalur, t + j * d, d * 0.95, 12 * (o + q // 7) + S[q % 7] + tinggi, v + j)


def gong(M, t, k='C2', v=0.5):
    M.logam(t, k, v, 5.5, GONG, 0, 0.75)


def bonang(M, b, a, v=0.085, geser=0):
    """Two bonang in interlocking sixteenths."""
    T = [nada(k) + 12 + geser for k in AKOR[a][1]]
    for i, q in enumerate((0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 2, 1, 2, 0, 1, 2)):
        f = T[q] + (12 if i % 4 == 3 else 0)
        nama = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'][f % 12] + str(f // 12 - 1)
        M.logam(4 * b + i / 4, nama, v * (1.3 if i % 4 == 0 else 0.8), 0.6, PENCON, 0.55 if i % 2 else -0.55, 6.5)


A_BAIT = ['Cm', 'Cm', 'Ab', 'Bb', 'Cm', 'Eb', 'Fm', 'G']
M_BAIT = [('C5', 1.5), ('G4', .5), ('Eb5', 1), ('D5', .5), ('Eb5', .5), ('F5', .75), ('G5', .25), ('F5', .5), ('D5', .5), ('C5', 2), ('Eb5', 1.5), ('C5', .5), ('Ab4', 1), ('C5', 1), ('D5', 1), ('Eb5', .5), ('F5', 2), ('-', .5),
          ('G5', 1.5), ('Eb5', .5), ('C5', 1), ('G5', 1), ('Bb5', 1.5), ('Ab5', .5), ('G5', 2), ('F5', .5), ('G5', .5), ('Ab5', 1.5), ('F5', .5), ('C5', 1), ('D5', 1.5), ('F5', .5), ('G5', 1.6), ('-', .4)]
A_NAIK = ['Fm', 'Gm', 'Ab', 'Bb']
M_NAIK = [('C5', .5), ('F5', .5), ('Ab5', .5), ('-', .5), ('Ab5', .5), ('G5', .5), ('F5', 1), ('D5', .5), ('G5', .5), ('Bb5', .5), ('-', .5), ('Bb5', .5), ('Ab5', .5), ('G5', 1), ('Eb5', 1), ('Ab5', 1), ('C6', 2), ('Bb5', 1), ('D6', 2.6), ('-', .4)]
A_REFF = ['Ab', 'Bb', 'Gm', 'Cm', 'Ab', 'Bb', 'Eb', 'G']
M_REFF = [('Eb5', 1), ('C5', .5), ('Eb5', .5), ('Ab5', 1.5), ('G5', .5), ('F5', 1), ('D5', .5), ('F5', .5), ('Bb5', 2), ('G5', 1), ('D5', .5), ('G5', .5), ('Bb5', 1), ('G5', 1), ('C6', 2.5), ('Bb5', .5), ('G5', 1),
          ('Ab5', 1), ('Eb5', .5), ('Ab5', .5), ('C6', 1.5), ('Bb5', .5), ('Ab5', .5), ('Bb5', .5), ('F5', 1), ('D5', 1), ('F5', 1), ('G5', 1.5), ('F5', .5), ('Eb5', 1), ('G5', 1), ('F5', 1), ('D5', 1), ('G5', 1.6), ('-', .4)]
M_SOLO = [('G5', 1), ('Eb5', .5), ('F5', .5), ('G5', .5), ('Bb5', .5), ('C6', 1), ('Bb5', .5), ('G5', .5), ('F5', .5), ('Eb5', .5), ('F5', 1.5), ('G5', .5), ('Ab5', 1), ('C6', .5), ('Ab5', .5), ('F5', 1), ('Ab5', 1), ('G5', 3), ('Eb5', .5), ('G5', .5),
          ('C6', 1.5), ('Bb5', .5), ('Ab5', .5), ('G5', .5), ('Ab5', 1), ('Eb5', .5), ('F5', .5), ('G5', .5), ('Ab5', .5), ('Bb5', 1), ('C6', 1), ('D6', 1.5), ('C6', .5), ('B5', 1), ('G5', 1), ('D6', 2), ('B5', 2)]


def lagu_tiup(M, b, L, v=102, geser=0, oktaf=True):
    M.garis('trompet', 4 * b, L, v, geser, tekuk=-0.6)
    M.garis('trompet2', 4 * b, L, v - 12, geser)
    M.garis('tiup', 4 * b, L, v - 8, geser)
    if oktaf:
        M.garis('trombon', 4 * b, L, v - 10, geser - 12)


def jawab(M, b, a, geser=0):
    """Stabs of the whole brass between the phrases."""
    for t, d in ((1.5, 0.3), (3.5, 0.3)):
        M.akor('korno', 4 * b + t, d, AKOR[a][1], 104, geser)
        M.akor('tiup', 4 * b + t, d, AKOR[a][1], 88, geser)


def refrain(M, b, geser=0, akhir=False):
    for i, a in enumerate(A_REFF):
        tabuh(M, b + i, isi=i == 7, ramai=True)
        irama(M, b + i, a, geser=geser, chorus=True)
        M.akor('koor', 4 * (b + i), 3.9, AKOR[a][1], 92, geser + 12)
        M.akor('dawai', 4 * (b + i), 3.9, AKOR[a][1], 84, geser + 12)
        M.akor('korno', 4 * (b + i), 3.8, AKOR[a][1], 88, geser)
        M('timpani', 4 * (b + i), 0.9, rendah(AKOR[a][0]) + geser + (12 if rendah(AKOR[a][0]) < 31 else 0), 98)
        if i % 2 == 0:
            M('lonceng', 4 * (b + i), 3, nada(AKOR[a][0] + '5') + geser, 88)
            M('drum', 4 * (b + i), 1, 49 if i % 4 == 0 else 57, 104)
        if akhir:
            bonang(M, b + i, a, 0.07, geser)
    lagu_tiup(M, b, M_REFF, 108, geser)
    for i, n in ((3, 'G5'), (7, 'D5')):
        lari(M, 4 * (b + i) + 2, n, 8, 1 if i == 3 else -1, 92)


def tema():
    M = Lagu(48)
    # the riff
    for b in range(4):
        tabuh(M, b, isi=b == 3)
        irama(M, b, 'Cm', wahwah=b > 1)
        for i, k in enumerate((('C4', 0), ('C4', .5), ('Eb4', 1.5), ('F4', 2.5), ('F#4', 3), ('G4', 3.5)) if b % 2 == 0 else (('Bb4', 0), ('G4', .5), ('F4', 1.5), ('Eb4', 2), ('C4', 3))):
            for j, g in (('tiup', 0), ('trombon', -12), ('trompet', 12), ('korno', 0)):
                M(j, 4 * b + k[1], 0.42, nada(k[0]) + g, 108)
        M('timpani', 4 * b, 0.9, 'C3', 104)
    gong(M, 0)
    M('drum', 0, 2, 49, 118)
    # verse
    for i, a in enumerate(A_BAIT):
        b = 4 + i
        tabuh(M, b, isi=i == 7)
        irama(M, b, a)
        M.akor('dawai', 4 * b, 3.8, AKOR[a][1], 70)
        if i % 2:
            jawab(M, b, a)
    M('drum', 16, 2, 49, 110)
    lagu_tiup(M, 4, M_BAIT, 102, oktaf=False)
    lari(M, 4 * 7 + 2, 'C5', 8, 1, 84)
    lari(M, 4 * 11 + 2, 'G4', 8, 1, 90)
    # bridges into both choruses
    for p in (12, 32):
        for i, a in enumerate(A_NAIK):
            tabuh(M, p + i, isi=i == 3, ramai=i > 1)
            irama(M, p + i, a)
            jawab(M, p + i, a)
            M.akor('tremolo', 4 * (p + i), 3.9, AKOR[a][1], 74 + 8 * i, 12)
            for j in range(8):
                M('timpani', 4 * (p + i) + j / 2, 0.4, rendah(AKOR[a][0]) + (12 if rendah(AKOR[a][0]) < 31 else 0), 60 + 6 * i + (14 if j % 4 == 0 else 0))
        M('drum', 4 * p, 2, 57, 104)
        lagu_tiup(M, p, M_NAIK, 104)
        for j in range(16):
            M('marching', 4 * (p + 3) + j / 4, 0.2, 38, 48 + 4.4 * j)
    refrain(M, 16)
    # gamelan and lead guitar
    for i, a in enumerate(['Cm', 'Cm', 'Fm', 'Cm', 'Ab', 'Bb', 'G', 'G']):
        b = 24 + i
        tabuh(M, b, isi=i in (3, 7))
        irama(M, b, a)
        bonang(M, b, a, 0.13)
        M.akor('orgel', 4 * b, 3.8, AKOR[a][1], 84, 12)
        if i % 4 == 0:
            gong(M, 4 * b, 'C2', 0.42)
        for k in (0, 1.5, 3):
            M('trombon', 4 * b + k, 0.4, rendah(AKOR[a][0]) + 12, 96)
    M.garis('solo', 96, M_SOLO, 108, tekuk=-1, sambung=0.98)
    M('drum', 96, 2, 49, 110)
    lari(M, 4 * 31, 'G4', 16, 1, 84)
    # last chorus, half a step up, and the way back
    refrain(M, 36, 1, True)
    for i, (a, g) in enumerate((('Ab', 1), ('Bb', 1), ('Cm', 1), ('G', 0))):
        b = 44 + i
        tabuh(M, b, isi=i > 1, ramai=i < 2)
        irama(M, b, a, geser=g, chorus=True, wahwah=False)
        for j in ('korno', 'tiup', 'koor'):
            M.akor(j, 4 * b, 3.7, AKOR[a][1], 104, g + (12 if j == 'koor' else 0))
        M('timpani', 4 * b, 1, rendah(AKOR[a][0]) + g + (12 if rendah(AKOR[a][0]) < 31 else 0), 108)
        M('drum', 4 * b, 2, 49, 108)
    lagu_tiup(M, 44, [('C5', .5), ('Eb5', .5), ('Ab5', 1), ('G5', .5), ('Ab5', .5), ('C6', 1), ('D5', .5), ('F5', .5), ('Bb5', 1), ('Ab5', .5), ('Bb5', .5), ('D6', 1), ('C6', 3.8), ('-', .2)], 110, 1)
    lagu_tiup(M, 47, [('G4', .5), ('G4', .5), ('B4', .5), ('D5', .5), ('F5', .5), ('G5', 1.2), ('-', .3)], 110)
    gong(M, 4 * 46, 'C#2', 0.45)
    lari(M, 4 * 47, 'G4', 16, 1, 90)
    return M, True


def gabung():
    """Twelve seconds: the flight, five locks, the finished robot, the fall and the landing."""
    M = Lagu(8, 3)
    k = lambda detik: detik / KETUK
    for b in range(2):
        for i in range(16):
            M('marching', 4 * b + i / 4, 0.2, 38, 98 if i % 4 == 0 else 62 if i % 2 == 0 else 46)
        for i in range(8):
            M('bas', 4 * b + i / 2, 0.42, nada('C2') + (12 if i % 2 else 0), 98)
            M('trombon', 4 * b + i / 2, 0.3, nada('C3') if i not in (3, 6) else nada('Eb3'), 92)
        M('timpani', 4 * b, 1, 'C3', 104)
        M.akor('tremolo', 4 * b, 3.9, AKOR['Cm' if b == 0 else 'Ab'][1], 82, 12)
        M('drum', 4 * b, 2, 49, 96)
    lagu_tiup(M, 0, [('G4', .5), ('C5', .5), ('G5', 2), ('F5', .5), ('Eb5', .5), ('Eb5', 1), ('C5', .5), ('Eb5', .5), ('Ab5', 1.9), ('-', .1)], 106)
    lari(M, 8, 'C4', 12, 1, 80)
    for j in range(12):
        M('marching', 8 + j / 4, 0.2, 38, 44 + 5 * j)
        M('timpani', 8 + j / 4, 0.3, 'G2', 56 + 5 * j)
    KUNCI = ((4.125, 'Cm', 0), (4.5, 'Db', 0), (5.25, 'Eb', 0), (5.625, 'Fm', 0), (6.75, 'G', 0))
    for i, (t, a, _) in enumerate(KUNCI):
        d = 0.5
        for j, g, v in (('tutti', 0, 104), ('tiup', 12, 116), ('korno', 0, 112), ('trompet', 12, 112), ('koor', 12, 100)):
            M.akor(j, k(t), d, AKOR[a][1], v, g)
        r = rendah(AKOR[a][0])
        M('timpani', k(t), 0.6, r + (12 if r < 31 else 0), 120)
        M('bas', k(t), 0.6, r, 116)
        for g in ('gitarKi', 'gitarKa'):
            for q in (12, 19, 24):
                M(g, k(t), 0.7, r + q, 104)
        for q in (36, 49 if i % 2 else 57, 38):
            M('drum', k(t), 0.4, q, 122, goyah=0.001)
        M.logam(k(t), ('C5', 'Db5', 'Eb5', 'F5', 'G5')[i], 0.2, 1.2, PENCON, 0.3 * (-1) ** i, 3)
    lari(M, k(4.875), 'Eb5', 4, 1, 90)
    lari(M, k(6.0), 'G4', 8, 1, 92)
    for j in range(12):
        M('marching', k(6.75) + 0.5 + j / 8, 0.1, 38, 56 + 5 * j)
    # the finished robot stands in C major
    t = k(POSE)
    gong(M, t, 'C2', 0.55)
    for j, g, v in (('tutti', 0, 110), ('tiup', 12, 118), ('korno', 0, 116), ('koor', 12, 112), ('dawai', 12, 100), ('lonceng', 12, 100)):
        M.akor(j, t, 3.8, AKOR['C'][1], v, g)
    for q in (36, 49, 57):
        M('drum', t, 2, q, 124)
    M('timpani', t, 2, 'C3', 122)
    lagu_tiup(M, t / 4, [('G5', .5), ('C5', .25), ('E5', .25), ('G5', .5), ('A5', .5), ('C6', 2)], 114)
    for j in range(4):
        M('bas', t + j, 0.9, 'C2', 112)
        for g in ('gitarKi', 'gitarKa'):
            for q in (0, 7, 12):
                M(g, t + j, 0.95, nada('C3') + q, 100)
    # down, and the blow of the landing
    lari(M, k(9), 'C7', 16, -1, 96, d=0.125)
    t = k(9.75)
    gong(M, t, 'G1', 0.6)
    for j, g in (('tutti', -12), ('trombon', -12), ('korno', 0)):
        M.akor(j, t, 1.5, AKOR['Cm'][1], 118, g)
    M('timpani', t, 2, 'C3', 126)
    M('timpani', t, 2, 'G2', 120)
    M('bas', t, 2, 'C2', 122)
    for q in (36, 49, 57, 41):
        M('drum', t, 2, q, 126)
    for i, q in enumerate((38, 38, 50, 50, 48, 48, 47, 47, 45, 45, 43, 43, 41, 41, 38, 38)):
        M('drum', 28 + i / 4, 0.2, q, 80 + 3 * i, goyah=0.002)
        M('timpani', 28 + i / 4, 0.2, 'G2', 64 + 3.6 * i)
    lagu_tiup(M, 7, [('G4', .5), ('G4', .5), ('C5', .5), ('D5', .5), ('Eb5', .5), ('F5', .5), ('G5', .9), ('-', .1)], 110)
    return M, False


def tiba():
    """Under the arrival: low brass over a slow drum, with the tritone between C and F sharp."""
    M = Lagu(8)
    for b in range(8):
        for t, v in ((0, 118), (0.5, 84), (2.5, 100)):
            M('timpani', 4 * b + t, 0.8, 'C3' if b % 4 != 3 else 'F#2', v)
        M('drum', 4 * b, 0.5, 36, 118)
        M('drum', 4 * b, 0.5, 41, 100)
        r = ('C2', 'C2', 'Db2', 'C2', 'C2', 'C2', 'F#2', 'G2')[b]
        for j, g in (('tremolo', 0), ('tremolo', 12), ('tremolo', 24)):
            M(j, 4 * b, 4.05, nada(r) + g, 84)
        for i in range(8):
            M('bas', 4 * b + i / 2, 0.3, nada(r), 92 if i % 4 == 0 else 66)
    for t, k, d in ((0, 'C3', 3), (3, 'Eb3', 1), (4, 'F#3', 5), (9, 'F3', 1), (10, 'Db3', 5.6), (16, 'C3', 2), (18, 'G3', 2), (20, 'F#3', 4), (24, 'A3', 3), (27, 'Ab3', 1), (28, 'G3', 3.8)):
        for j, g in (('trombon', 0), ('trombon', -12), ('korno', 0), ('tiup', -12)):
            M(j, t, d * 0.96, nada(k) + g, 108)
    for b, K in ((2, ('C5', 'F#5')), (6, ('Eb5', 'A5'))):
        M.akor('koor', 4 * b, 7.6, K, 84)
        M.akor('lari', 4 * b + 6, 1.8, K, 80, 12)
    gong(M, 0, 'C2', 0.45)
    gong(M, 16, 'F#1', 0.45)
    for j in range(16):
        M('marching', 28 + j / 4, 0.2, 38, 30 + 4.5 * j)
    return M, True


def penutup(jenis):
    M = Lagu(6, 3.5)
    L = {'menang': (('Ab', 0, 2), ('Bb', 2, 2), ('C', 4, 4), ('Fm', 8, 2), ('G', 10, 2), ('C', 12, 8)), 'kalah': (('Cm', 0, 4), ('Ab', 4, 4), ('Fm', 8, 4), ('Cm', 12, 8)), 'seri': (('Ab', 0, 4), ('Bb', 4, 4), ('Fm', 8, 4), ('Gs', 12, 8))}[jenis]
    G = {'menang': [('Eb5', .5), ('Eb5', .5), ('Ab5', 1), ('F5', .5), ('F5', .5), ('Bb5', 1), ('G5', .5), ('C5', .5), ('G5', .5), ('A5', .5), ('C6', 2), ('Ab5', 1), ('C6', 1), ('B5', 1), ('D6', 1), ('C6', 6)], 'kalah': [('G4', 2), ('Eb4', 1), ('D4', 1), ('C4', 3), ('Bb3', 1), ('Ab3', 2), ('C4', 2), ('G3', 7)], 'seri': [('Eb5', 1.5), ('D5', .5), ('C5', 2), ('F5', 1.5), ('Eb5', .5), ('D5', 2), ('Ab4', 1), ('C5', 1), ('F5', 2), ('G5', 6)]}[jenis]
    for a, t, d in L:
        for j, g, v in (('korno', 0, 104), ('dawai', 12, 92), ('koor', 12, 96), ('tremolo', 0, 76)):
            M.akor(j, t, d * 0.97, AKOR[a][1], v if jenis == 'menang' else v - 16, g)
        r = rendah(AKOR[a][0])
        M('bas', t, d * 0.95, r, 104)
        M('timpani', t, 1, r + (12 if r < 31 else 0), 114)
    if jenis == 'menang':
        lagu_tiup(M, 0, G, 112)
        for t in (0, 2, 4, 8, 10, 12):
            M('drum', t, 2, 49, 108)
            M('drum', t, 0.3, 36, 116)
        for j in range(16):
            M('marching', 10 + j / 8, 0.1, 38, 50 + 4 * j)
        M('lonceng', 12, 6, 'C5', 104)
        M('lonceng', 14, 4, 'G5', 92)
        lari(M, 10, 'G4', 8, 1, 92)
    else:
        M.garis('korno', 0, G, 104)
        M.garis('trombon' if jenis == 'kalah' else 'trompet', 0, G, 92, -12 if jenis == 'kalah' else 0)
    gong(M, 0 if jenis == 'kalah' else 12, 'C2', 0.5)
    return M, False


POSE = 7.5
LAGU = {'tiba': tiba, 'gabung': gabung, 'tema': tema, **{k: (lambda k=k: penutup(k)) for k in ('menang', 'kalah', 'seri')}}
KERAS = {'tiba': -17, 'gabung': -13.5, 'tema': -14.5, 'menang': -15, 'kalah': -18, 'seri': -17}


def tulis(nama, o):
    """Brings a piece to its loudness, rounds the peaks and packs it."""
    o = saring(o, 30)
    k = 10 ** (KERAS[nama] / 20) / np.sqrt((o ** 2).mean())
    for _ in range(4):  # rounding takes loudness away
        y = np.tanh(o * k * 1.05) / 1.05
        k *= 10 ** (KERAS[nama] / 20) / np.sqrt((y ** 2).mean())
    KELUAR.mkdir(parents=True, exist_ok=True)
    f = KELUAR / f'{nama}.mp3'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(LAJU), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', str(f)], input=(y * 0.93).T.astype('<f4').tobytes(), check=True)
    print(f'{nama}: {y.shape[1] / LAJU:.3f} s, peak {np.abs(y).max() * 0.93:.2f}, rms {20 * np.log10(np.sqrt((y ** 2).mean())):.1f} dB, {f.stat().st_size // 1024} KB')


if __name__ == '__main__':
    S = Synth()
    for nama in sys.argv[1:] or LAGU:
        M, putar = LAGU[nama]()
        tulis(nama, M.campur(S, putar))
