"""Models the machines and the meteor: blender -b --python mesin.py -- <piring|induk|tripod|meteor> <out.glb> [uTEXTURE] [preview folder]

The ships borrow their outline from Javanese gongs: a turned-down rim and a round boss in the middle, which here is
the mouth of the beam. A ship is modelled as one slice; the page turns it round to make the whole, so its texture can
be fine enough for a hull 300 m wide. Lengths are fractions of the ship's radius or of the tripod's height.
"""
import math
import os
import sys

import bmesh
import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pahat as P
from pahat import catat, derau, fbm, halus, sel

A = sys.argv[sys.argv.index('--') + 1:]
APA, KELUAR = A[0], A[1]
UK = int(next((a[1:] for a in A if a.startswith('u') and a[1:].isdigit()), 2048))
FOTO = next((a[5:] for a in A if a.startswith('foto=')), None)
P.siap()
rng = np.random.default_rng({'piring': 5, 'induk': 8, 'tripod': 3, 'meteor': 6}.get(APA, 1))


# a shell built from quads whose corners carry panel coordinates, a paint number and a glow number

class Kulit:
    def __init__(self):
        self.v, self.f, self.pan, self.cat, self.nyala = [], [], [], [], []

    def muka(self, titik, pan, cat=0, nyala=0):
        o = len(self.v)
        self.v += [np.array(p, float) for p in titik]
        self.f.append(list(range(o, o + len(titik))))
        self.pan.append(pan)
        self.cat.append(cat)
        self.nyala.append(nyala)

    def panel(self, q, pan, naik, susut, cat, nyala=0, catsisi=None):
        """A quad raised or sunk by `naik`, with its walls."""
        q = [np.array(p, float) for p in q]
        n = np.cross(q[2] - q[0], q[3] - q[1])
        L = np.linalg.norm(n)
        if L < 1e-9 or abs(naik) < 1e-7:
            return self.muka(q, pan, cat, nyala)
        n /= L
        m = sum(q) / 4
        a = min(np.linalg.norm(q[i] - q[(i + 1) % 4]) for i in range(4))
        d = [p + (m - p) / np.linalg.norm(m - p) * min(susut, a * 0.3) * 1.414 for p in q]
        e = [p + (m - p) / np.linalg.norm(m - p) * min(abs(naik) * 0.5, a * 0.12) + n * naik for p in d]
        w = cat if catsisi is None else catsisi
        for i in range(4):
            j = (i + 1) % 4
            self.muka([q[i], q[j], d[j], d[i]], [pan[i], pan[j], pan[j], pan[i]], w)
            self.muka([d[i], d[j], e[j], e[i]], [pan[i], pan[j], pan[j], pan[i]], w)
        self.muka(e, pan, cat, nyala)

    def kotak(self, c, u, r, cat=0, nyala=0, taper=1.0):
        """Box with axes u (rows) and half sizes r; the +y side may be smaller."""
        c, u, r = np.array(c, float), np.array(u, float), np.array(r, float)
        if np.linalg.det(u) < 0:  # a left-handed set would turn the box inside out
            u[0] = -u[0]
        T = lambda x, y, z: c + u[0] * x * r[0] * (taper if y > 0 else 1) + u[1] * y * r[1] + u[2] * z * r[2] * (taper if y > 0 else 1)
        for a in ([(-1, 1, 1), (1, 1, 1), (1, 1, -1), (-1, 1, -1)], [(-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)], [(1, -1, -1), (-1, -1, -1), (-1, 1, -1), (1, 1, -1)], [(1, -1, 1), (1, -1, -1), (1, 1, -1), (1, 1, 1)], [(-1, -1, -1), (-1, -1, 1), (-1, 1, 1), (-1, 1, -1)]):
            q = [T(*p) for p in a]
            w, h = np.linalg.norm(q[1] - q[0]), np.linalg.norm(q[3] - q[0])
            s = rng.uniform(0, 9)
            self.muka(q, [(s, 0), (s + w * 14, 0), (s + w * 14, h * 14), (s, h * 14)], cat, nyala)

    def putaran(self, prof, sudut0, sudut1, n, aturan):
        """Turned profile [(radius, height)] between two angles; `aturan(i, j)` gives rise, inset, paint and glow."""
        a = np.linspace(sudut0, sudut1, n + 1)
        s = np.concatenate([[0], np.cumsum([math.dist(prof[i], prof[i + 1]) for i in range(len(prof) - 1)])])
        for j in range(len(prof) - 1):
            for i in range(n):
                T = lambda x, y: [math.sin(a[x]) * prof[y][0], prof[y][1], math.cos(a[x]) * prof[y][0]]
                q = [T(i, j), T(i + 1, j), T(i + 1, j + 1), T(i, j + 1)]
                pan = [(i, s[j] * 20), (i + 1, s[j] * 20), (i + 1, s[j + 1] * 20), (i, s[j + 1] * 20)]
                if prof[j + 1][0] < 1e-6:
                    self.muka(q[:3], pan[:3], *aturan(i, j)[2:4])
                elif prof[j][0] < 1e-6:
                    self.muka([q[0], q[2], q[3]], [pan[0], pan[2], pan[3]], *aturan(i, j)[2:4])
                else:
                    self.panel(q, pan, *aturan(i, j))

    def benda(self, nama, tutup=1e-5):
        o = P.mesh(nama, np.array(self.v), self.f)
        m = o.data
        a = m.attributes.new('pan', 'FLOAT_VECTOR', 'CORNER')
        a.data.foreach_set('vector', np.array([(*q[:2], 0) for p in self.pan for q in p], np.float32).ravel())
        c = m.attributes.new('cat', 'FLOAT', 'CORNER')
        c.data.foreach_set('value', np.array([w for w, p in zip(self.cat, self.pan) for _ in p], np.float32))
        c = m.attributes.new('nyala', 'FLOAT', 'CORNER')
        c.data.foreach_set('value', np.array([w for w, p in zip(self.nyala, self.pan) for _ in p], np.float32))
        b = bmesh.new()
        b.from_mesh(m)
        bmesh.ops.remove_doubles(b, verts=b.verts, dist=tutup)
        b.to_mesh(m)
        b.free()
        return o


# paint: numbers point into this table of (colour, roughness, metal)
CAT = {
    0: ((0.205, 0.215, 0.215), 0.46, 0.75), 1: ((0.105, 0.112, 0.118), 0.55, 0.7), 2: ((0.03, 0.033, 0.036), 0.7, 0.5),
    3: ((0.36, 0.225, 0.085), 0.36, 0.95), 4: ((0.30, 0.31, 0.30), 0.42, 0.7), 5: ((0.012, 0.015, 0.018), 0.16, 0.2), 6: ((0.115, 0.125, 0.105), 0.5, 0.6),
}


def bahan_mesin(skala, bevel, garis=1.0, debu=0.0, petak=(0.5, 0.62)):
    """Procedural paint: panel lines and rivets as relief, worn edges, streaks and dirt in the corners."""
    m = bpy.data.materials.new('mesin')
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    N.clear()

    def n(t, **k):
        x = N.new('ShaderNode' + t)
        for a, b in k.items():
            if a.startswith('i_'):
                x.inputs[int(a[2:]) if a[2:].isdigit() else a[2:]].default_value = b
            else:
                setattr(x, a, b)
        return x

    def mat(op, a, b=None, c=None, jepit=False):
        x = n('Math', operation=op, use_clamp=jepit)
        for i, q in enumerate((a, b, c)):
            if q is None:
                continue
            if isinstance(q, (int, float)):
                x.inputs[i].default_value = q
            else:
                L.new(q, x.inputs[i])
        return x.outputs[0]

    def campur(f, a, b, jenis='MIX'):
        x = n('Mix', data_type='RGBA', blend_type=jenis, clamp_factor=True)
        for i, q in ((0, f), (6, a), (7, b)):
            if isinstance(q, (int, float)):
                x.inputs[i].default_value = q
            elif isinstance(q, tuple):
                x.inputs[i].default_value = (*q, 1)
            else:
                L.new(q, x.inputs[i])
        return x.outputs[2]

    def jenjang(x, a, b, c=0.0, d=1.0):
        r = n('MapRange', interpolation_type='SMOOTHSTEP')
        L.new(x, r.inputs[0])
        for i, q in ((1, a), (2, b), (3, c), (4, d)):
            r.inputs[i].default_value = q
        return r.outputs[0]

    pan, cat, nya, tem = n('Attribute', attribute_name='pan'), n('Attribute', attribute_name='cat'), n('Attribute', attribute_name='nyala'), n('NewGeometry')
    pos = tem.outputs['Position']

    def bising(f, detail=4.0, kasar=0.55, regang=None):
        x = n('TexNoise', i_Scale=f, i_Detail=detail, i_Roughness=kasar)
        if regang:
            g = n('Mapping')
            g.inputs['Scale'].default_value = regang
            L.new(pos, g.inputs['Vector'])
            L.new(g.outputs[0], x.inputs['Vector'])
        else:
            L.new(pos, x.inputs['Vector'])
        return x.outputs['Fac']

    bata = n('TexBrick', offset=0.0, i_Scale=1.0)
    for k, q in (('Mortar Size', 0.018), ('Mortar Smooth', 0.25), ('Brick Width', petak[0]), ('Row Height', petak[1]), ('Color1', (0, 0, 0, 1)), ('Color2', (1, 1, 1, 1)), ('Mortar', (0.5, 0.5, 0.5, 1))):
        bata.inputs[k].default_value = q
    L.new(pan.outputs['Vector'], bata.inputs['Vector'])
    bata2 = n('TexBrick', offset=0.0, offset_frequency=3, squash=0.6, squash_frequency=2, i_Scale=2.7)
    for k, q in (('Mortar Size', 0.02), ('Mortar Smooth', 0.3), ('Brick Width', 0.9), ('Row Height', 0.42), ('Color1', (0, 0, 0, 1)), ('Color2', (1, 1, 1, 1)), ('Mortar', (0.5, 0.5, 0.5, 1))):
        bata2.inputs[k].default_value = q
    L.new(pan.outputs['Vector'], bata2.inputs['Vector'])
    alur, alur2 = mat('MULTIPLY', bata.outputs['Fac'], garis), mat('MULTIPLY', bata2.outputs['Fac'], 0.3 * garis)
    nada = mat('ADD', mat('MULTIPLY', n('SeparateColor').outputs[0], 0), 0)
    s1, s2 = n('SeparateColor'), n('SeparateColor')
    L.new(bata.outputs['Color'], s1.inputs[0])
    L.new(bata2.outputs['Color'], s2.inputs[0])
    nada = mat('ADD', mat('MULTIPLY', s1.outputs[0], 0.26), mat('MULTIPLY', s2.outputs[0], 0.16))

    # base colour, roughness and metal from the paint number
    warna, kasar, logam = (0.2, 0.2, 0.2), 0.5, 0.5
    first = True
    for k, (rgb, r_, g_) in CAT.items():
        pas = mat('COMPARE', cat.outputs['Fac'], float(k), 0.4)
        warna = campur(pas, rgb if first else warna, rgb)
        kasar = mat('ADD', mat('MULTIPLY', pas, r_), 0.0) if first else mat('ADD', kasar, mat('MULTIPLY', pas, r_))
        logam = mat('ADD', mat('MULTIPLY', pas, g_), 0.0) if first else mat('ADD', logam, mat('MULTIPLY', pas, g_))
        first = False
    bv = n('Bevel', samples=8, i_Radius=bevel)
    bl = n('Bevel', samples=8, i_Radius=bevel * 2.4)
    dot = n('VectorMath', operation='DOT_PRODUCT')
    L.new(bl.outputs[0], dot.inputs[0])
    L.new(tem.outputs['Normal'], dot.inputs[1])
    ao = n('AmbientOcclusion', samples=12, only_local=True)
    ao.inputs['Distance'].default_value = bevel * 14
    b1, b2, b3 = bising(skala * 9), bising(skala * 42, 5.0, 0.65), bising(skala * 16, 4.0, 0.6, (1.0, 1.0, 0.12))  # the last one is stretched downwards: rain streaks
    cembung = mat('MULTIPLY', jenjang(dot.outputs['Value'], 0.985, 0.86), jenjang(ao.outputs['AO'], 0.45, 0.8))
    aus = mat('MULTIPLY', cembung, jenjang(b2, 0.4, 0.62))
    kotor = mat('ADD', jenjang(ao.outputs['AO'], 0.85, 0.3, 0.0, 0.8), mat('MULTIPLY', jenjang(b3, 0.5, 0.72), 0.45), jepit=True)
    w = campur(1.0, warna, n('CombineColor').outputs[0], 'ADD')
    terang = mat('ADD', mat('ADD', 0.62, nada), mat('MULTIPLY', b1, 0.36))
    cc = n('CombineColor')
    for i in range(3):
        L.new(terang, cc.inputs[i])
    w = campur(1.0, w, cc.outputs[0], 'MULTIPLY')
    w = campur(mat('MULTIPLY', kotor, 0.72), w, (0.021, 0.017, 0.013))
    w = campur(mat('MULTIPLY', mat('MAXIMUM', alur, alur2), 0.72), w, (0.008, 0.009, 0.01))
    w = campur(mat('MULTIPLY', aus, 0.8), w, (0.42, 0.41, 0.385))
    if debu:
        sp = n('SeparateXYZ')
        L.new(tem.outputs['Normal'], sp.inputs[0])
        w = campur(mat('MULTIPLY', jenjang(sp.outputs[2], 0.5, 1.0), mat('MULTIPLY', jenjang(b1, 0.42, 0.7), debu)), w, (0.2, 0.165, 0.12))
    w = campur(jenjang(nya.outputs['Fac'], 0.2, 0.6), w, (0.05, 0.05, 0.05))
    kas = mat('ADD', kasar, mat('ADD', mat('MULTIPLY', mat('SUBTRACT', b2, 0.5), 0.35), mat('MULTIPLY', kotor, 0.3)), jepit=True)
    kas = mat('SUBTRACT', kas, mat('MULTIPLY', aus, 0.16), jepit=True)
    log = mat('MULTIPLY', logam, mat('SUBTRACT', 1.0, mat('MULTIPLY', kotor, 0.7)), jepit=True)
    top = n('CombineColor')
    L.new(kas, top.inputs[0])
    L.new(log, top.inputs[1])
    L.new(nya.outputs['Fac'], top.inputs[2])
    tinggi = mat('SUBTRACT', mat('MULTIPLY', b2, 0.06), mat('ADD', mat('MULTIPLY', alur, 0.7), mat('MULTIPLY', alur2, 0.45)))
    tinggi = mat('MULTIPLY', tinggi, mat('SUBTRACT', 1.0, mat('COMPARE', cat.outputs['Fac'], 5.0, 0.4)))  # glass stays smooth
    bum = n('Bump', i_Strength=0.9, i_Distance=bevel * 0.9)
    L.new(tinggi, bum.inputs['Height'])
    L.new(bv.outputs[0], bum.inputs['Normal'])
    dif, out = n('BsdfPrincipled'), n('OutputMaterial')
    L.new(bum.outputs[0], dif.inputs['Normal'])
    L.new(w, dif.inputs['Base Color'])
    L.new(kas, dif.inputs['Roughness'])
    L.new(log, dif.inputs['Metallic'])
    e1, e2 = n('Emission'), n('Emission')
    L.new(w, e1.inputs[0])
    L.new(top.outputs[0], e2.inputs[0])
    L.new(dif.outputs[0], out.inputs[0])

    def pilih_(apa):
        L.new({'warna': e1.outputs[0], 'topeng': e2.outputs[0]}.get(apa, dif.outputs[0]), out.inputs[0])
    return m, pilih_


def bentang(o, margin=0.003, sudut=50, jarak_bagian=None):
    P.pilih(o)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(sudut), island_margin=0.0)
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(margin=margin, rotate=True, scale=True, shape_method='CONVEX')
    bpy.ops.object.mode_set(mode='OBJECT')


def tajam(o, derajat=32):
    P.pilih(o)
    bpy.ops.object.shade_smooth()
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(derajat))


def panggang_sendiri(o, skala, bevel, nyala, garis=1.0, debu=0.0, petak=(0.5, 0.62), ao_jauh=0.12, lain=(), halusnya=None):
    """Bakes the procedural paint of one object into its own texture space; `lain` only casts occlusion."""
    s = bpy.context.scene
    m, pilih_ = bahan_mesin(skala, bevel, garis, debu, petak)
    o.data.materials.clear()
    o.data.materials.append(m)
    for x in lain:
        x.data.materials.clear()
        x.data.materials.append(m)
    s.render.bake.use_selected_to_active = False
    s.render.bake.margin = 8
    s.world.light_settings.distance = ao_jauh
    h = {}
    t = m.node_tree.nodes.new('ShaderNodeTexImage')
    m.node_tree.nodes.active = t
    for nama, jenis, warna, contoh in (('warna', 'EMIT', 'sRGB', 8), ('topeng', 'EMIT', 'Non-Color', 4), ('normal', 'NORMAL', 'Non-Color', 8), ('ao', 'AO', 'Non-Color', 24)):
        im = bpy.data.images.new(f'{o.name}_{nama}', UK, UK, alpha=False)
        im.colorspace_settings.name = warna
        t.image = im
        pilih_(nama)
        s.cycles.samples = contoh
        s.render.bake.use_clear = True
        s.render.bake.use_selected_to_active = False
        P.pilih(o)
        bpy.ops.object.bake(type=jenis)
        if halusnya:  # the sculpted part takes over wherever its rays land
            dasar = P.piksel(im)
            s.render.bake.use_selected_to_active = True
            s.render.bake.cage_extrusion, s.render.bake.max_ray_distance = 0.003, 0.0075
            halusnya.data.materials.clear()
            halusnya.data.materials.append(P.bahan_teduh(ao_jauh, 16) if nama == 'ao' else m)
            polos = bpy.data.materials.new('tujuan')
            polos.use_nodes = True
            tt = polos.node_tree.nodes.new('ShaderNodeTexImage')
            tt.image = im
            polos.node_tree.nodes.active = tt
            o.data.materials[0] = polos
            topeng_ = halusnya['wilayah']
            P.pilih(halusnya, o, aktif=o)
            bpy.ops.object.bake(type='EMIT' if nama == 'ao' else jenis)
            atas = P.piksel(im)
            w = P.piksel(bpy.data.images[topeng_])[:, :, :1]
            im.pixels.foreach_set((dasar * (1 - w) + atas * w).astype(np.float32).ravel())
            im.update()
            o.data.materials[0] = m
        h[nama] = im
        catat('baked', im.name)
    b = P.paket(o.name, h, 1.25, nyala)
    o.data.materials.clear()
    o.data.materials.append(b)
    for x in lain:
        x.data.materials.clear()
        x.data.materials.append(b)
    return b


def irisan_penuh(o, n):
    """The whole ship, for previews and for shade between the slices while baking."""
    O = []
    for i in range(1, n):
        c = P.salin(o, f'{o.name}_{i}')
        a = math.tau * i / n
        q = P.titik(c)
        P.pindah(c, np.stack([q[:, 0] * math.cos(a) + q[:, 2] * math.sin(a), q[:, 1], -q[:, 0] * math.sin(a) + q[:, 2] * math.cos(a)], 1))
        O.append(c)
    return O


def kapal(besar):
    K = Kulit()
    n = 16 if besar else 8
    w = math.tau / n
    if besar:
        # underside from the boss outwards, rim, then up over the deck to the crown
        bawah = [(0.0, -0.185), (0.075, -0.183), (0.135, -0.172), (0.168, -0.152), (0.176, -0.128), (0.215, -0.122), (0.235, -0.13), (0.30, -0.128), (0.318, -0.112), (0.40, -0.108), (0.415, -0.118), (0.50, -0.112), (0.515, -0.094), (0.60, -0.088), (0.645, -0.088), (0.66, -0.074), (0.74, -0.066), (0.755, -0.076), (0.84, -0.066), (0.86, -0.048), (0.935, -0.052), (0.97, -0.044)]
        tepi = [(0.985, -0.03), (0.985, -0.012), (0.972, -0.008), (0.972, 0.008), (0.985, 0.012), (1.0, 0.022), (0.992, 0.042), (0.962, 0.052)]
        atas = [(0.90, 0.058), (0.89, 0.07), (0.80, 0.08), (0.79, 0.07), (0.755, 0.074), (0.745, 0.092), (0.66, 0.106), (0.65, 0.094), (0.60, 0.1), (0.59, 0.124), (0.49, 0.146), (0.48, 0.136), (0.445, 0.142), (0.435, 0.172), (0.35, 0.196), (0.335, 0.186), (0.30, 0.192), (0.29, 0.23), (0.215, 0.256), (0.205, 0.246), (0.175, 0.25), (0.168, 0.285), (0.12, 0.308), (0.06, 0.32), (0.0, 0.323)]
        m = 8
    else:
        bawah = [(0.0, -0.2), (0.12, -0.196), (0.2, -0.178), (0.225, -0.14), (0.29, -0.13), (0.315, -0.142), (0.42, -0.132), (0.44, -0.112), (0.56, -0.096), (0.68, -0.08), (0.7, -0.092), (0.83, -0.072), (0.85, -0.052), (0.95, -0.036)]
        tepi = [(0.972, -0.018), (0.955, -0.008), (0.955, 0.018), (0.975, 0.026), (1.0, 0.042), (0.985, 0.068), (0.94, 0.078)]
        atas = [(0.84, 0.092), (0.825, 0.112), (0.68, 0.138), (0.66, 0.126), (0.6, 0.134), (0.58, 0.162), (0.45, 0.196), (0.43, 0.186), (0.4, 0.192), (0.385, 0.232), (0.33, 0.292), (0.24, 0.342), (0.12, 0.368), (0.0, 0.374)]
        m = 6
    prof = bawah + tepi + atas
    nb, nt = len(bawah), len(bawah) + len(tepi)
    satu = 0.016 if besar else 0.02

    tenang = {j: rng.random() < 0.36 for j in range(len(prof))}

    def aturan(i, j):
        r0, r1 = prof[j][0], prof[j + 1][0]
        lebar, dy = abs(r1 - r0), abs(prof[j + 1][1] - prof[j][1])
        if j < 3:
            return 0, 0, 3 if j < 2 else 2, 1.0 if j < 1 else 0  # the boss, brass around a glowing mouth
        if nb - 1 <= j < nt - 1 and abs(r0 - prof[nb + 1][0]) < 0.03 and dy > 0.012 and r0 < 0.98 and lebar < 0.004:
            return (-satu * 0.4, satu * 0.35, 2, 1.0 if i % 2 == 0 else 0) if besar else (-satu * 0.4, satu * 0.6, 2, 1.0 if i % 2 == 0 else 0)
        if lebar < 0.035:
            return 0, 0, 2 if dy < 0.016 else 1
        k = rng.random()
        if tenang[j] and besar and r0 > 0.2:
            return 0, 0, 4 if j % 2 else 0
        if r0 < 0.05 or r1 < 0.05:
            return 0, 0, 3 if besar else 5
        if not besar and j >= len(prof) - 5:
            return 0, 0, 5
        cat = 0 if k < 0.5 else 4 if k < 0.7 else 1 if k < 0.92 else 6
        return (satu * rng.uniform(0.35, 1.0) if k > 0.35 else -satu * rng.uniform(0.2, 0.5)), satu * 0.55, cat if k > 0.35 else 1, 0, 1
    K.putaran(prof, -w / 2, w / 2, m, lambda i, j: (*aturan(i, j), 0)[:5] if len(aturan(i, j)) > 3 else (*aturan(i, j), 0))
    # radial spine that ties rim, deck and crown together, and buildings on the deck
    if besar:
        naik = np.array([0, 1, 0])
        for a0, r0, r1, tebal, t_ in ((0.0, 0.31, 0.93, 0.012, 0.03), (w * 0.5, 0.45, 0.8, 0.008, 0.02)):
            ar = np.array([math.sin(a0), 0, math.cos(a0)])
            sm = np.array([ar[2], 0, -ar[0]])
            rr = np.linspace(r0, r1, 9)
            y = np.interp(rr, [p[0] for p in atas][::-1], [p[1] for p in atas][::-1])
            for i in range(8):
                p, q = ar * rr[i] + naik * y[i], ar * rr[i + 1] + naik * y[i + 1]
                d = (q - p) / np.linalg.norm(q - p)
                K.kotak((p + q) / 2 + naik * t_ * 0.35, [sm, np.cross(d, sm) * np.sign(np.cross(d, sm)[1]), d], [tebal * (1.4 if i % 3 == 0 else 1), t_ * (0.75 if i % 3 == 0 else 0.5), np.linalg.norm(q - p) / 2 * 0.985], 3 if i % 3 == 0 else 1, 0, 0.7)
        for _ in range(30):
            a, r = rng.uniform(-0.46, 0.46) * w, math.sqrt(rng.uniform(0.33 ** 2, 0.93 ** 2))
            y = float(np.interp(r, [p[0] for p in atas][::-1], [p[1] for p in atas][::-1]))
            if abs(a) * r < 0.022 or (r < 0.8 and abs(abs(a) - w / 2) * r < 0.02):
                continue
            ar = np.array([math.sin(a), 0, math.cos(a)])
            h = rng.uniform(0.006, 0.02) * (1.6 if rng.random() < 0.15 else 1)
            K.kotak(ar * r + naik * (y + h * 0.4), [[ar[2], 0, -ar[0]], naik, ar], [rng.uniform(0.004, 0.012), h, rng.uniform(0.005, 0.017)], int(rng.choice([0, 1, 4, 6])), 0, rng.uniform(0.75, 1))
        for _ in range(16):
            a, r = rng.uniform(-0.45, 0.45) * w, rng.uniform(0.24, 0.9)
            y = float(np.interp(r, [p[0] for p in bawah], [p[1] for p in bawah]))
            ar = np.array([math.sin(a), 0, math.cos(a)])
            K.kotak(ar * r + naik * (y - 0.004), [[-ar[2], 0, ar[0]], -naik, ar], [rng.uniform(0.005, 0.014), rng.uniform(0.005, 0.014), rng.uniform(0.006, 0.02)], int(rng.choice([1, 2, 4])), 0, 0.85)
    else:
        ar, sm = np.array([0, 0, 1.0]), np.array([1.0, 0, 0])
        for i, (r, y, h) in enumerate(((0.9, 0.086, 0.028), (0.76, 0.125, 0.034), (0.52, 0.18, 0.03))):
            K.kotak([0, y, r], [sm, [0, 0.98, 0.2], [0, -0.2, 0.98]], [0.034, h, 0.062], 3 if i == 0 else 1, 0, 0.7)
        for s in (-1, 1):
            a = s * w * 0.33
            K.kotak([math.sin(a) * 0.76, -0.088, math.cos(a) * 0.76], [[math.cos(a), 0, -math.sin(a)], [0, -1, 0], [math.sin(a), 0, math.cos(a)]], [0.036, 0.026, 0.07], 2, 0, 0.8)
    o = K.benda('Induk' if besar else 'Piring')
    tajam(o, 34)
    catat(o.name, P.segitiga(o), 'triangles per slice, slices', n)
    bentang(o, 0.0025)
    lain = irisan_penuh(o, n)
    panggang_sendiri(o, 3.2 if besar else 2.0, 0.0022 if besar else 0.008, (0.27, 0.72, 1.0) if besar else (0.28, 1.0, 0.42), ao_jauh=0.07 if besar else 0.16, lain=lain, petak=(0.5, 0.62) if besar else (1.0, 1.5))
    o['iris'] = n
    P.simpan(KELUAR, [o], tangen=True)
    if FOTO:
        S = {'1': ([1.5, 0.85, 1.9], [0, 0.03, 0], 50), '2': ([1.2, -0.95, 1.6], [0, 0, 0], 48), '3': ([0.35, 0.45, 1.25], [0.05, 0.08, 0.5], 50)}
        P.potret_semua(FOTO, APA, [o, *lain], S, ukuran=(760, 560), contoh=24, tanah=False)


def telur_d(x, y, z, c, r):
    k0 = np.sqrt(((x - c[0]) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + ((z - c[2]) / r[2]) ** 2)
    k1 = np.sqrt(((x - c[0]) / r[0] ** 2) ** 2 + ((y - c[1]) / r[1] ** 2) ** 2 + ((z - c[2]) / r[2] ** 2) ** 2)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)


PERISAI = (0.156, 0.073, 0.14)


def lambung():
    """Hull with the outline of a horseshoe crab: a wide shield, a spiny rear plate and a tail spike."""
    t = P.Tanah([-0.17, -0.075, -0.3], [0.17, 0.125, 0.19], 0.0011)
    atap = lambda x, z, a=0.0: [x, -0.004 + PERISAI[1] * math.sqrt(max(0.0, 1 - (x / PERISAI[0]) ** 2 - ((z - 0.012) / PERISAI[2]) ** 2)) + a, z]
    # rear plate first, the shield lies over it
    t.bentuk(lambda x, y, z: np.maximum(telur_d(x, y, z, (0, 0.0, -0.085), (0.096, 0.052, 0.082)), -0.012 - y), [-0.1, -0.02, -0.17], [0.1, 0.06, 0.0])
    for s in (-1, 1):
        for i in range(5):
            z = -0.07 - i * 0.021
            x = 0.094 * math.sqrt(max(0.05, 1 - ((z + 0.085) / 0.085) ** 2))
            t.batang([s * x * 0.9, 0.0, z], [s * (x + 0.026 - i * 0.002), 0.001, z - 0.022], 0.0072, 0.0014, 0.004)
        t.rantai([[s * 0.034, 0.048, -0.045], [s * 0.031, 0.045, -0.085], [s * 0.022, 0.03, -0.13]], [0.006, 0.0055, 0.003], 0.005)
    t.rantai([[0, 0.02, -0.14], [0, 0.026, -0.19], [0, 0.046, -0.285]], [0.0125, 0.0085, 0.0018], 0.008)
    # shield: a dome cut flat below, open to the back between two horns
    kub = lambda x, y, z: np.maximum(np.maximum(telur_d(x, y, z, (0, -0.004, 0.012), PERISAI), -0.012 - y), -telur_d(x, y, z, (0, 0.0, -0.13), (0.104, 0.3, 0.092)))
    t.bentuk(kub, [-0.155, -0.02, -0.125], [0.155, 0.095, 0.15], 0.0)
    for s in (-1, 1):
        t.batang([s * 0.125, -0.002, -0.05], [s * 0.128, 0.0, -0.118], 0.0105, 0.0022, 0.008)
        t.rantai([atap(s * 0.05, -0.03), atap(s * 0.061, 0.0), atap(s * 0.066, 0.035), atap(s * 0.06, 0.075), atap(s * 0.046, 0.108)], [0.006, 0.0075, 0.0075, 0.0055, 0.0025], 0.006)
        t.telur(atap(s * 0.068, 0.028), [0.011, 0.012, 0.02], P.putar(0.2, s * 0.3, s * -0.5), 0.004)
    t.rantai([atap(0, -0.034), atap(0, 0.01), atap(0, 0.06), atap(0, 0.1)], [0.0065, 0.0075, 0.0065, 0.003], 0.006)
    # stepped plates on the shield: shallow cuts that follow its outline
    for r_, w_ in ((0.80, 0.0022), (0.52, 0.0018)):
        t.bentuk(lambda x, y, z, r_=r_, w_=w_: np.maximum(np.abs(np.sqrt((x / PERISAI[0]) ** 2 + ((z - 0.012) / PERISAI[2]) ** 2) - r_) * 0.14 - w_, -(telur_d(x, y, z, (0, -0.004, 0.012), PERISAI) + 0.0032)), [-0.15, 0.0, -0.13], [0.15, 0.095, 0.15], 0.0, True)
    # vents behind the side eyes
    for s in (-1, 1):
        for i in range(4):
            t.batang(atap(s * (0.086 + i * 0.0075), -0.008), atap(s * (0.092 + i * 0.0068), -0.036), 0.0023, 0.0023, 0.0, True)
    # eye: a barrel that breaks through the front lip under a brow
    t.telur([0, 0.004, 0.12], [0.036, 0.024, 0.032], None, 0.004, True)
    laras = lambda r0, z0, z1: (lambda x, y, z: np.maximum(np.sqrt(x ** 2 + (y - 0.0037) ** 2) - r0, np.maximum(z0 - z, z - z1)))
    t.bentuk(laras(0.0265, 0.07, 0.131), [-0.03, -0.03, 0.06], [0.03, 0.035, 0.14], 0.0)
    t.bentuk(laras(0.0305, 0.10, 0.124), [-0.035, -0.035, 0.09], [0.035, 0.04, 0.13], 0.0)
    t.bentuk(laras(0.0185, 0.118, 0.2), [-0.02, -0.02, 0.11], [0.02, 0.03, 0.15], 0.0, True)
    for s in (-1, 1):  # jaws under the shield
        t.rantai([[s * 0.05, -0.012, 0.075], [s * 0.052, -0.03, 0.11], [s * 0.03, -0.04, 0.142], [s * 0.012, -0.036, 0.156]], [0.0105, 0.0098, 0.0065, 0.0016], 0.004)
    # machinery below: a stepped core and the three hips
    for r0, y0, y1 in ((0.092, -0.022, -0.004), (0.074, -0.034, -0.01), (0.05, -0.048, -0.02), (0.03, -0.058, -0.03)):
        t.bentuk(lambda x, y, z, r0=r0, y0=y0, y1=y1: np.maximum(np.sqrt(x ** 2 + z ** 2) - r0, np.maximum(y0 - y, y - y1)), [-r0, y0, -r0], [r0, y1, r0], 0.0)
    for i in range(3):
        a = i * math.tau / 3
        ar, sm = np.array([math.sin(a), 0, math.cos(a)]), np.array([math.cos(a), 0, -math.sin(a)])
        t.batang(ar * 0.088 + sm * 0.03 + [0, -0.021, 0], ar * 0.088 - sm * 0.03 + [0, -0.021, 0], 0.0185, 0.0185, 0.003)
        t.batang(ar * 0.05 + [0, -0.03, 0], ar * 0.082 + [0, -0.024, 0], 0.014, 0.016, 0.004)
    o = t.jala('lambung')
    P.ubah(o, 'SMOOTH', factor=0.5, iterations=2)
    q, n = P.titik(o), P.arah(o)
    x, y, z = q.T
    perisai = np.abs(telur_d(x, y, z, (0, -0.004, 0.012), PERISAI)) < 0.009
    ekor = z < -0.165
    laras_ = (np.sqrt(x ** 2 + (y - 0.0037) ** 2) < 0.032) & (z > 0.098) & (y > -0.03)
    jari = np.sqrt((x / PERISAI[0]) ** 2 + ((z - 0.012) / PERISAI[2]) ** 2)
    cat = np.where(perisai & (y > -0.008), np.where(jari > 0.8, 6, np.where(jari > 0.52, 0, 6)), 1)
    cat = np.where((z < -0.02) & (y > -0.008) & ~perisai, 0, cat)
    cat = np.where((y < -0.009) & ~laras_, 2, cat)
    cat = np.where(laras_, 3, cat)
    cat = np.where(ekor, 3, cat)
    pan = np.stack([np.arctan2(x, z - 0.012) * 1.3, jari * 1.9, z * 0], 1)
    m = o.data
    for nama, isi, jenis in (('pan', pan, 'FLOAT_VECTOR'), ('cat', cat, 'FLOAT'), ('nyala', z * 0, 'FLOAT')):
        a = m.attributes.new(nama, jenis, 'POINT')
        a.data.foreach_set('vector' if jenis == 'FLOAT_VECTOR' else 'value', isi.astype(np.float32).ravel())
    P.mulus(o)
    low = P.salin(o, 'badan')
    P.ubah(low, 'DECIMATE', ratio=11000 / P.segitiga(low))
    for a in ('pan', 'cat', 'nyala'):
        if a in low.data.attributes:
            low.data.attributes.remove(low.data.attributes[a])
    catat('hull', P.segitiga(o), 'to', P.segitiga(low))
    return o, low


def tripod():
    """Parts for the page to assemble. Height is 1; the hull is drawn at 1.35 times its size."""
    halusnya, badan = lambung()

    def batang(nama, seksi, sisi, cat, garis_):
        """Limb of length 1 along +y; radii are in tripod heights, so only its length is stretched on the page."""
        Q = Kulit()

        def at(i, j):
            return (*cat(i, j), 1)
        Q.putaran([(r, y) for y, r in seksi], 0, math.tau, sisi, at)
        return Q.benda(nama)
    paha = batang('paha', [(0.0, 0.016), (0.05, 0.0225), (0.08, 0.0225), (0.095, 0.017), (0.2, 0.019), (0.215, 0.0225), (0.24, 0.0225), (0.255, 0.018), (0.58, 0.0215), (0.6, 0.0265), (0.7, 0.0275), (0.72, 0.021), (0.86, 0.019), (0.88, 0.0145), (1.0, 0.0145)], 12, lambda i, j: ((0.0022 if j in (4, 8) and i % 2 else 0, 0.0014, 3 if j in (5, 6) else 2 if j in (3, 13, 14) else 0 if (i + j) % 3 else 6, 0)), 1)
    betis = batang('betis', [(0.0, 0.0085), (0.06, 0.0095), (0.07, 0.014), (0.1, 0.0145), (0.11, 0.0105), (0.34, 0.0135), (0.36, 0.0175), (0.52, 0.0205), (0.68, 0.0215), (0.7, 0.026), (0.76, 0.0265), (0.78, 0.0185), (0.9, 0.0185), (0.92, 0.0145), (1.0, 0.0145)], 12, lambda i, j: ((0.0022 if j in (6, 7) and i % 2 else 0, 0.0014, 3 if j in (2, 9) else 2 if j in (0, 13) else 0 if (i + j) % 3 else 6, 0)), 1)
    # knee: a drum across the leg with an armour plate over the bend
    U = Kulit()
    U.putaran([(0.0, -0.034), (0.017, -0.034), (0.02, -0.031), (0.02, -0.024), (0.029, -0.022), (0.029, 0.022), (0.02, 0.024), (0.02, 0.031), (0.017, 0.034), (0.0, 0.034)], 0, math.tau, 18, lambda i, j: (0.002 if j == 4 and i % 3 else 0, 0.0016, 3 if j in (2, 6) else 2 if j in (0, 1, 7, 8) else 1, 0, None))
    lutut = U.benda('lutut')
    q = P.titik(lutut)
    P.pindah(lutut, np.stack([q[:, 1], q[:, 0], q[:, 2]], 1) * [1, 1, -1])  # its axis lies across
    U = Kulit()
    for a, r_, l_ in ((0.0, 0.034, 0.021), (0.75, 0.033, 0.017), (-0.75, 0.033, 0.017)):
        d = np.array([0, math.cos(a), math.sin(a)])
        U.kotak(d * r_, [[1, 0, 0], d, np.cross([1, 0, 0], d)], [0.019, 0.0055, l_], 0 if a else 6, 0, 0.78)
    pel = U.benda('pelat')
    lutut = P.satukan([lutut, pel], 'lutut')
    # foot: three spread claws under a cuff
    F = Kulit()
    F.putaran([(0.0, 0.002), (0.02, 0.003), (0.028, 0.012), (0.026, 0.024), (0.017, 0.034), (0.017, 0.042), (0.012, 0.05), (0.0, 0.05)], 0, math.tau, 15, lambda i, j: (0, 0, 3 if j == 4 else 1 if j < 4 else 2, 0, None))
    for i in range(3):
        a = i * math.tau / 3
        ar, sm = np.array([math.sin(a), 0, math.cos(a)]), np.array([math.cos(a), 0, -math.sin(a)])
        for (r0, y0), (r1, y1), wd, th, c in (((0.018, 0.018), (0.05, 0.026), 0.0115, 0.008, 0), ((0.047, 0.026), (0.078, 0.008), 0.0095, 0.0068, 6), ((0.074, 0.0095), (0.096, 0.001), 0.006, 0.0045, 2)):
            p, q_ = ar * r0 + [0, y0, 0], ar * r1 + [0, y1, 0]
            d = (q_ - p) / np.linalg.norm(q_ - p)
            u = np.cross(d, sm)
            F.kotak((p + q_) / 2, [sm, u * np.sign(u[1]), d], [wd, th, np.linalg.norm(q_ - p) / 2 * 1.04], c, 0, 0.66)
    telapak = F.benda('telapak')
    # eyes: a lens in a brass barrel at the front, and one on each side of the shield
    def lensa(c, arah_, r_, dalam):
        E = Kulit()
        E.putaran([(1.32, -dalam), (1.32, 0.12), (1.22, 0.3), (1.02, 0.3), (0.94, 0.16), (0.9, 0.05), (0.72, 0.16), (0.42, 0.27), (0.0, 0.32)], 0, math.tau, 24, lambda i, j: (0, 0, 3 if j < 5 else 5, 1.0 if j > 4 else 0))
        e = E.benda('mata')
        d = np.array(arah_, float) / np.linalg.norm(arah_)
        u = np.cross([0, 1, 0], d)
        u /= np.linalg.norm(u)
        q_ = P.titik(e) * r_
        P.pindah(e, np.array(c) + q_[:, [0]] * u + q_[:, [1]] * d + q_[:, [2]] * np.cross(u, d))
        return e
    mata = [lensa([0, 0.0037, 0.128], [0, 0, 1], 0.0215, 1.4)]
    for s_ in (-1, 1):
        x_, z_ = s_ * 0.086, 0.052
        y_ = -0.004 + PERISAI[1] * math.sqrt(1 - (x_ / PERISAI[0]) ** 2 - ((z_ - 0.012) / PERISAI[2]) ** 2)
        mata.append(lensa([x_, y_, z_], [x_ / PERISAI[0] ** 2, y_ / PERISAI[1] ** 2 * 0.6, z_ / PERISAI[2] ** 2], 0.0088, 0.9))
    mata = P.satukan(mata, 'mata')
    bagian = [badan, paha, betis, lutut, telapak, mata]
    # place them apart for baking, so that they do not shade each other, and in one texture space
    geser = {'badan': (0, 0, 0), 'paha': (0.6, 0, 0), 'betis': (1.0, 0, 0), 'lutut': (1.4, 0, 0), 'telapak': (1.8, 0, 0), 'mata': (2.2, 0, 0)}
    skala = {'paha': 0.42, 'betis': 0.62}
    hitung, sat = [], []
    for o in bagian:
        if o is badan:
            P.mulus(o)
        else:
            tajam(o, 38)
        c = P.salin(o, o.name + '_p')
        P.pindah(c, P.titik(c) * [1, skala.get(o.name, 1), 1] + geser[o.name])
        g = c.vertex_groups.new(name=o.name)
        g.add(list(range(len(c.data.vertices))), 1.0, 'REPLACE')
        hitung.append((o.name, P.segitiga(o)))
        sat.append(c)
    catat(hitung)
    s = P.satukan(sat, 'Tripod')
    bentang(s, 0.0025)
    # which part of the texture belongs to the hull
    gb = s.vertex_groups['badan'].index
    im = bpy.data.images.new('wilayah', UK, UK, alpha=False)
    im.colorspace_settings.name = 'Non-Color'
    P.warnai(s, 'wil', np.array([[1.0 if any(g_.group == gb for g_ in v.groups) else 0.0] * 3 for v in s.data.vertices]))
    mw = P._bahan_pancar('wilayah', 'wil')
    tw = mw.node_tree.nodes.new('ShaderNodeTexImage')
    tw.image = im
    mw.node_tree.nodes.active = tw
    s.data.materials.clear()
    s.data.materials.append(mw)
    bpy.context.scene.render.bake.use_selected_to_active = False
    bpy.context.scene.cycles.samples = 1
    P.pilih(s)
    bpy.ops.object.bake(type='EMIT')
    s.data.color_attributes.remove(s.data.color_attributes['wil'])
    halusnya['wilayah'] = im.name
    panggang_sendiri(s, 11.0, 0.0011, (1.0, 0.3, 0.1), ao_jauh=0.03, debu=0.35, halusnya=halusnya)
    if FOTO:
        S = {'1': ([0.22, 0.17, 0.42], [0, 0.02, 0], 50), '2': ([-0.3, 0.22, -0.32], [0, 0.03, 0], 50), '3': ([1.4, 0.2, 0.75], [1.2, 0.17, 0], 34)}
        P.potret_semua(FOTO, 'tripod', [s], S, ukuran=(760, 560), contoh=24, tanah=False)
    # cut it into its parts again, each back in its own frame
    O = []
    for nama in geser:
        c = P.salin(s, nama + '_x')
        gi = c.vertex_groups[nama].index
        b = bmesh.new()
        b.from_mesh(c.data)
        dl = b.verts.layers.deform.active
        bmesh.ops.delete(b, geom=[v for v in b.verts if gi not in v[dl]], context='VERTS')
        b.to_mesh(c.data)
        b.free()
        P.pindah(c, (P.titik(c) - geser[nama]) / [1, skala.get(nama, 1), 1])
        c.vertex_groups.clear()
        O.append(c)
    for x in list(bpy.data.objects):
        if x not in O:
            bpy.data.objects.remove(x)
    for c, nama in zip(O, geser):
        c.name = c.data.name = nama
    O[0] = P.satukan([O[0], O.pop()], 'badan')
    P.simpan(KELUAR, O, tangen=False)


def meteor():
    t = P.Tanah([-1.25] * 3, [1.25] * 3, 0.016)
    t.telur([0, 0, 0], [0.92, 0.78, 0.86], k=0.02)
    for _ in range(9):
        d = rng.normal(size=3)
        d /= np.linalg.norm(d)
        t.telur(d * rng.uniform(0.35, 0.6), rng.uniform(0.35, 0.58, 3), k=0.1)
    for _ in range(16):
        d = rng.normal(size=3)
        d /= np.linalg.norm(d)
        r = rng.uniform(0.12, 0.34)
        t.telur(d * (0.93 + r * 0.45), [r] * 3, k=0.07, kurang=True)
    o = t.jala('batu')
    P.ubah(o, 'SMOOTH', factor=0.5, iterations=4)
    P.ubah(o, 'SUBSURF', levels=1)
    q, n = P.titik(o), P.arah(o)
    a1, a2, ai = sel(q + 0.12 * (np.stack([derau(q, 3.0, s) for s in (1, 2, 3)], 1) - 0.5), 2.4, 4)
    b1, b2, bi = sel(q, 8.0, 9)
    mana = halus(0.38, 0.55, fbm(q, 1.6, 3, 8))
    retak = (1 - halus(0.015, 0.07 + 0.05 * mana, a2 - a1)) * mana
    d = 0.16 * (fbm(q, 2.2, 5, 12) - 0.5) + 0.035 * (ai - 0.5) + 0.03 * (halus(0, 0.3, b2 - b1) - 0.5) - 0.05 * retak + 0.02 * (fbm(q, 14.0, 4, 17) - 0.5)
    P.pindah(o, q + n * d[:, None])
    c = np.array([0.045, 0.036, 0.031])[None] * (0.45 + 1.2 * fbm(q, 5.0, 5, 21))[:, None] * (0.6 + 0.5 * halus(0, 0.3, b2 - b1))[:, None]
    p = np.clip(retak * 1.2 + 0.55 * mana * halus(0.62, 0.8, fbm(q, 6.0, 4, 31)), 0, 1)
    c = c * (1 - p)[:, None] + p[:, None] * np.array([0.6, 0.13, 0.015])
    P.warnai(o, 'warna', np.clip(c, 0.004, 1))
    P.warnai(o, 'topeng', np.stack([np.full(len(q), 0.88), p * 0, p ** 1.3], 1))
    P.mulus(o)
    low = P.salin(o, 'Meteor')
    P.ubah(low, 'DECIMATE', ratio=3600 / P.segitiga(low))
    P.mulus(low)
    for a in [x.name for x in low.data.color_attributes]:
        low.data.color_attributes.remove(low.data.color_attributes[a])
    bentang(low, 0.004, 66)
    h = P.panggang([o], low, UK, jarak=0.08, sinar=0.2, contoh_ao=20, ao_jauh=0.6)
    low.data.materials.clear()
    low.data.materials.append(P.paket('Meteor', h, 1.2, (1.0, 0.3, 0.05)))
    catat('meteor', P.segitiga(low), 'triangles')
    P.simpan(KELUAR, [low], tangen=True)
    if FOTO:
        P.potret_semua(FOTO, 'meteor', [low], {'1': ([1.6, 1.2, 2.6], [0, 0, 0], 50)}, ukuran=(640, 560), contoh=24, tanah=False)


if __name__ == '__main__':  # robot.py borrows the tools above
    {'piring': lambda: kapal(False), 'induk': lambda: kapal(True), 'tripod': tripod, 'meteor': meteor}[APA]()
    catat('done')
