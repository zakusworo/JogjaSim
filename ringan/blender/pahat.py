"""Sculpting helpers for Blender 4.5: smooth volumes on a voxel grid, skin noise, texture baking and glTF export.

Coordinates are those of the city: x east, y up, z towards the viewer's south, and a figure looks along +z.
They are turned to Blender's z-up only when a mesh is made.
"""
import math
import os
import time

import bpy
import numpy as np
import openvdb

T0 = time.time()


def catat(*a):
    print(f'[{time.time() - T0:6.1f}s]', *a, flush=True)


# noise

def _acak(i, j, k, s=0):
    n = (i.astype(np.int64) * 374761393 + j.astype(np.int64) * 668265263 + k.astype(np.int64) * 1103515245 + s * 974634777) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    n = ((n ^ (n >> 16)) * 2246822519) & 0xFFFFFFFF
    return ((n ^ (n >> 15)) & 0xFFFFFF).astype(np.float32) / 0xFFFFFF


def halus(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def derau(p, f, s=0):
    q = p * f
    i = np.floor(q)
    u = q - i
    u = u * u * (3 - 2 * u)
    i = i.astype(np.int64)
    o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (u[:, 0] if a else 1 - u[:, 0]) * (u[:, 1] if b else 1 - u[:, 1]) * (u[:, 2] if c else 1 - u[:, 2])
                o = o + w * _acak(i[:, 0] + a, i[:, 1] + b, i[:, 2] + c, s)
    return o.astype(np.float32)


def fbm(p, f, n=4, s=0):
    o, a, t = 0, 1, 0
    for k in range(n):
        o = o + a * derau(p, f * 2.03 ** k, s + k)
        t += a
        a *= 0.5
    return o / t


def sel(p, f, s=0):
    """Cells: distance to the nearest and second nearest point, and a random number of the nearest cell."""
    q = p * f
    i = np.floor(q).astype(np.int64)
    n = len(p)
    f1, f2, idn = np.full(n, 9, np.float32), np.full(n, 9, np.float32), np.zeros(n, np.float32)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                x, y, z = i[:, 0] + a, i[:, 1] + b, i[:, 2] + c
                d = np.sqrt((x + _acak(x, y, z, s) - q[:, 0]) ** 2 + (y + _acak(x, y, z, s + 1) - q[:, 1]) ** 2 + (z + _acak(x, y, z, s + 2) - q[:, 2]) ** 2).astype(np.float32)
                m = d < f1
                f2 = np.where(m, f1, np.minimum(f2, d))
                idn = np.where(m, _acak(x, y, z, s + 3), idn)
                f1 = np.where(m, d, f1)
    return f1, f2, idn


# volumes

def putar(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    return np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])


class Tanah:
    """Signed distances on a grid. `tambah` blends a shape in, `kurang` carves one out; k is the width of the blend."""

    def __init__(self, lo, hi, v):
        self.lo, self.v = np.array(lo, np.float64), v
        self.n = np.ceil((np.array(hi) - self.lo) / v).astype(int) + 1
        self.d = np.full(self.n, 0.05, np.float32)

    def _kotak(self, lo, hi, k):
        a = np.clip(np.floor((np.array(lo) - k * 1.5 - 0.01 - self.lo) / self.v).astype(int), 0, self.n)
        b = np.clip(np.ceil((np.array(hi) + k * 1.5 + 0.01 - self.lo) / self.v).astype(int) + 1, 0, self.n)
        s = tuple(slice(a[i], b[i]) for i in range(3))
        g = np.meshgrid(*[(self.lo[i] + np.arange(a[i], b[i]) * self.v).astype(np.float32) for i in range(3)], indexing='ij', sparse=True)
        return s, g

    def _gabung(self, s, d, k, tanda):
        a = self.d[s] if tanda > 0 else -self.d[s]
        h = np.clip(0.5 + 0.5 * (a - d) / k, 0, 1) if k > 0 else (d < a).astype(np.float32)
        r = a * (1 - h) + d * h - k * h * (1 - h)
        self.d[s] = r if tanda > 0 else -r

    def telur(self, c, r, R=None, k=0.02, kurang=False):
        c, r = np.array(c, float), np.array(r, float)
        R = np.eye(3) if R is None else R
        e = np.abs(R) @ r
        s, (x, y, z) = self._kotak(c - e, c + e, k)
        q = [(x - c[0]) * R[0, i] + (y - c[1]) * R[1, i] + (z - c[2]) * R[2, i] for i in range(3)]
        k0 = np.sqrt(sum((q[i] / r[i]) ** 2 for i in range(3)))
        k1 = np.sqrt(sum((q[i] / r[i] ** 2) ** 2 for i in range(3)))
        self._gabung(s, (k0 * (k0 - 1) / np.maximum(k1, 1e-6)).astype(np.float32), k, -1 if kurang else 1)

    def batang(self, a, b, ra, rb, k=0.02, kurang=False):
        a, b = np.array(a, float), np.array(b, float)
        m = max(ra, rb)
        s, (x, y, z) = self._kotak(np.minimum(a, b) - m, np.maximum(a, b) + m, k)
        u = b - a
        t = np.clip(((x - a[0]) * u[0] + (y - a[1]) * u[1] + (z - a[2]) * u[2]) / max(1e-9, u @ u), 0, 1)
        d = np.sqrt((x - a[0] - t * u[0]) ** 2 + (y - a[1] - t * u[1]) ** 2 + (z - a[2] - t * u[2]) ** 2) - (ra + (rb - ra) * t)
        self._gabung(s, d.astype(np.float32), k, -1 if kurang else 1)

    def bentuk(self, f, lo, hi, k=0.0, kurang=False):
        """Any other shape: f(x, y, z) gives the distance."""
        s, g = self._kotak(np.array(lo, float), np.array(hi, float), k)
        self._gabung(s, f(*g).astype(np.float32) + np.zeros(self.d[s].shape, np.float32), k, -1 if kurang else 1)

    def rantai(self, P, r, k=0.02):
        for i in range(len(P) - 1):
            self.batang(P[i], P[i + 1], r[i], r[i + 1], k)

    def nilai(self, p):
        q = np.clip(np.round((np.asarray(p) - self.lo) / self.v).astype(int), 0, self.n - 1)
        return self.d[q[..., 0], q[..., 1], q[..., 2]]

    def kulit(self, asal, arah):
        """First point outside the volume on a ray that starts inside."""
        p, a = np.array(asal, float), np.array(arah, float) / np.linalg.norm(arah)
        for _ in range(600):
            if self.nilai(p) > 0:
                return p
            p = p + a * self.v * 0.5
        return p

    def jala(self, nama):
        g = openvdb.FloatGrid(0.05)
        g.copyFromArray(self.d)
        p, t, q = g.convertToPolygons(isovalue=0.0, adaptivity=0.0)
        return mesh(nama, p.astype(np.float64) * self.v + self.lo, [*t.tolist(), *q.tolist()])


# meshes

def ke_blender(p):
    return np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1)


def ke_kota(p):
    return np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1)


def mesh(nama, p, f):
    m = bpy.data.meshes.new(nama)
    m.from_pydata(ke_blender(np.asarray(p, float)).tolist(), [], np.asarray(f).tolist() if isinstance(f, np.ndarray) else f)
    m.update()
    o = bpy.data.objects.new(nama, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def titik(o):
    a = np.empty(len(o.data.vertices) * 3, np.float32)
    o.data.vertices.foreach_get('co', a)
    return ke_kota(a.reshape(-1, 3))


def arah(o):
    a = np.empty(len(o.data.vertices) * 3, np.float32)
    o.data.vertex_normals.foreach_get('vector', a)
    return ke_kota(a.reshape(-1, 3))


def pindah(o, p):
    o.data.vertices.foreach_set('co', ke_blender(p).astype(np.float32).ravel())
    o.data.update()


def pilih(*O, aktif=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in O:
        o.select_set(True)
    bpy.context.view_layer.objects.active = aktif or O[-1]


def ubah(o, jenis, **k):
    m = o.modifiers.new(jenis, jenis)
    for a, b in k.items():
        setattr(m, a, b)
    pilih(o)
    bpy.ops.object.modifier_apply(modifier=m.name)
    return o


def salin(o, nama):
    c = o.copy()
    c.data = o.data.copy()
    c.name = nama
    bpy.context.scene.collection.objects.link(c)
    return c


def satukan(O, nama):
    pilih(*O, aktif=O[0])
    bpy.ops.object.join()
    O[0].name = nama
    return O[0]


def segitiga(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)


def mulus(o, v=True):
    o.data.polygons.foreach_set('use_smooth', [v] * len(o.data.polygons))


def warnai(o, nama, rgb):
    """Vertex colours in linear light."""
    a = o.data.color_attributes.get(nama) or o.data.color_attributes.new(nama, 'FLOAT_COLOR', 'POINT')
    c = np.ones((len(o.data.vertices), 4), np.float32)
    c[:, :3] = rgb
    a.data.foreach_set('color', c.ravel())


def tanduk(nama, P, r, sisi=8, ruas=None, puntir=0, pipih=1):
    """Curved cone through the points P with radii r: horns, claws and teeth."""
    P, n = np.array(P, float), ruas or 10
    t = np.linspace(0, 1, n + 1)
    s = t * (len(P) - 1)
    B = []
    for u in s:  # Catmull-Rom through the points
        i = min(int(u), len(P) - 2)
        f = u - i
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        B.append(0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    B = np.array(B)
    R = np.interp(t, np.linspace(0, 1, len(r)), r)
    v, fs = [], []
    up = np.array([0.13, 0.99, 0.07])
    for i in range(n):
        d = B[min(n, i + 1)] - B[max(0, i - 1)]
        d /= np.linalg.norm(d) + 1e-12
        x = np.cross(up, d)
        x /= np.linalg.norm(x) + 1e-12
        y = np.cross(d, x)
        for j in range(sisi):
            a = j / sisi * math.tau + puntir * i / n
            v.append(B[i] + R[i] * (x * math.cos(a) * pipih + y * math.sin(a)))
    v.append(B[n])
    for i in range(n - 1):
        for j in range(sisi):
            k = (j + 1) % sisi
            fs.append([i * sisi + j, i * sisi + k, (i + 1) * sisi + k, (i + 1) * sisi + j])
    for j in range(sisi):
        fs.append([(n - 1) * sisi + j, (n - 1) * sisi + (j + 1) % sisi, len(v) - 1])
    return mesh(nama, v, fs)


# baking and export

def siap(cpu=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = 1
    s.view_settings.view_transform = 'Standard'
    s.world = bpy.data.worlds.new('dunia')


def _bahan_pancar(nama, atribut):
    m = bpy.data.materials.new(nama)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    a, e, o = n.new('ShaderNodeVertexColor'), n.new('ShaderNodeEmission'), n.new('ShaderNodeOutputMaterial')
    a.layer_name = atribut
    l.new(a.outputs['Color'], e.inputs['Color'])
    l.new(e.outputs[0], o.inputs['Surface'])
    return m


def bahan_teduh(jauh, contoh):
    """Occlusion as light, counted within one object: Blender's own occlusion bake is also shaded by the coarse target."""
    m = bpy.data.materials.new('teduh')
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    N.clear()
    a, e, k = N.new('ShaderNodeAmbientOcclusion'), N.new('ShaderNodeEmission'), N.new('ShaderNodeOutputMaterial')
    a.only_local, a.samples = True, contoh
    a.inputs['Distance'].default_value = jauh
    L.new(a.outputs['AO'], e.inputs[0])
    L.new(e.outputs[0], k.inputs[0])
    return m


def panggang(tinggi, rendah, ukuran, jarak=0.012, sinar=0.03, contoh_ao=24, ao_jauh=0.35, margin=8):
    """High to low: returns images warna, normal, ao, topeng (red: roughness, green: metal, blue: glow)."""
    s = bpy.context.scene
    s.render.bake.use_selected_to_active = True
    s.render.bake.cage_extrusion = jarak
    s.render.bake.max_ray_distance = sinar
    s.render.bake.margin = margin
    m = bpy.data.materials.new('sasaran')
    m.use_nodes = True
    t = m.node_tree.nodes.new('ShaderNodeTexImage')
    m.node_tree.nodes.active = t
    rendah.data.materials.clear()
    rendah.data.materials.append(m)
    hasil = {}
    for nama, jenis, atribut, warna, contoh in (('warna', 'EMIT', 'warna', 'sRGB', 4), ('topeng', 'EMIT', 'topeng', 'Non-Color', 2), ('normal', 'NORMAL', None, 'Non-Color', 4), ('ao', 'EMIT', None, 'Non-Color', 4)):
        im = bpy.data.images.new(f'{rendah.name}_{nama}', ukuran, ukuran, alpha=False, float_buffer=False)
        im.colorspace_settings.name = warna
        t.image = im
        for o in tinggi:
            o.data.materials.clear()
            o.data.materials.append(bahan_teduh(ao_jauh, contoh_ao) if nama == 'ao' else _bahan_pancar(f'pancar_{nama}', atribut) if atribut else bpy.data.materials.new('polos'))
        s.cycles.samples = contoh
        pilih(*tinggi, rendah, aktif=rendah)
        bpy.ops.object.bake(type=jenis)
        hasil[nama] = im
        catat('baked', im.name)
    tambal(hasil)
    return hasil


def tambal(h, gelap=(0.02, 0.018, 0.018)):
    """Where a bake ray found nothing the normal has no length: make those spots flat, dark and dull."""
    n, c, t = piksel(h['normal']), piksel(h['warna']), piksel(h['topeng'])
    v = n[:, :, :3] * 2 - 1
    luput = (np.linalg.norm(v, axis=2) < 0.7) | (v[:, :, 2] < 0.02)
    n[luput, :3] = (0.5, 0.5, 1)
    c[luput, :3] = gelap
    t[luput, :3] = (0.9, 0, 0)
    for k, a in (('normal', n), ('warna', c), ('topeng', t)):
        h[k].pixels.foreach_set(a.ravel())
        h[k].update()


def piksel(im):
    a = np.empty(im.size[0] * im.size[1] * 4, np.float32)
    im.pixels.foreach_get(a)
    return a.reshape(im.size[1], im.size[0], 4)


def gambar(nama, a, warna='Non-Color'):
    im = bpy.data.images.new(nama, a.shape[1], a.shape[0], alpha=False)
    im.colorspace_settings.name = warna
    im.pixels.foreach_set(a.astype(np.float32).ravel())
    im.pack()
    return im


def bahan(nama, warna, normal, orm, nyala=None, kuat=1.0):
    """glTF material: base colour, normal, packed occlusion-roughness-metal and glow."""
    m = bpy.data.materials.new(nama)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']

    def tex(im):
        t = n.new('ShaderNodeTexImage')
        t.image = im
        return t
    l.new(tex(warna).outputs['Color'], b.inputs['Base Color'])
    if normal:
        k = n.new('ShaderNodeNormalMap')
        l.new(tex(normal).outputs['Color'], k.inputs['Color'])
        l.new(k.outputs['Normal'], b.inputs['Normal'])
    p = n.new('ShaderNodeSeparateColor')
    l.new(tex(orm).outputs['Color'], p.inputs['Color'])
    l.new(p.outputs['Green'], b.inputs['Roughness'])
    l.new(p.outputs['Blue'], b.inputs['Metallic'])
    g = bpy.data.node_groups.get('glTF Material Output')
    if not g:
        g = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
        g.interface.new_socket('Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    q = n.new('ShaderNodeGroup')
    q.node_tree = g
    l.new(p.outputs['Red'], q.inputs['Occlusion'])
    if nyala:
        l.new(tex(nyala).outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = kuat
    return m


def paket(nama, h, tajam=1.35, nyala=(1.0, 0.24, 0.03)):
    """Turns the baked images into the textures of one material."""
    ao, t = np.clip(piksel(h['ao']), 0, 1), piksel(h['topeng'])
    c = piksel(h['warna'])
    c[:, :, :3] *= (0.55 + 0.45 * ao[:, :, :1])  # a little of the creases stays in the colour, for direct sun
    orm = np.ones_like(t)
    orm[:, :, 0], orm[:, :, 1], orm[:, :, 2] = np.clip(ao[:, :, 0] ** tajam, 0, 1), t[:, :, 0], t[:, :, 1]
    e = np.ones_like(t)
    e[:, :, :3] = nyala(t[:, :, 2:3]) if callable(nyala) else t[:, :, 2:3] * np.array(nyala)
    h['normal'].pack()
    return bahan(nama, gambar(f'{nama}_warna', c, 'sRGB'), h['normal'], gambar(f'{nama}_orm', orm), gambar(f'{nama}_nyala', e, 'sRGB') if t[:, :, 2].max() > 0.02 else None)


def simpan(berkas, O, mutu=86, tangen=False, **k):
    pilih(*O)
    bpy.ops.export_scene.gltf(filepath=berkas, export_format='GLB', use_selection=True, export_apply=False, export_yup=True, export_image_quality=mutu, export_tangents=tangen, export_extras=True, export_influence_nb=4, **{'export_animations': False, 'export_image_format': 'WEBP'} | k)
    catat('saved', berkas, f'{os.path.getsize(berkas) / 1e6:.2f} MB')


def potret(berkas, O, dari, ke, lensa=50, ukuran=(960, 960), contoh=48, matahari=(0.6, 0.9, 0.7), kuat=3.2, tanah=True, langit=(0.52, 0.62, 0.78)):
    """Render for looking at the work; not used by the page."""
    from mathutils import Vector
    s = bpy.context.scene
    s.render.bake.use_selected_to_active = False
    for o in bpy.data.objects:
        if o.type == 'MESH':
            o.hide_render = o not in O
    c = bpy.data.objects.new('kamera', bpy.data.cameras.new('kamera'))
    s.collection.objects.link(c)
    a, b = (Vector(ke_blender(np.array([q], float))[0]) for q in (dari, ke))
    c.location = a
    c.rotation_euler = (b - a).to_track_quat('-Z', 'Y').to_euler()
    c.data.lens = lensa
    c.data.clip_start, c.data.clip_end = 0.001, 1000
    s.camera = c
    l = bpy.data.objects.new('surya', bpy.data.lights.new('surya', 'SUN'))
    s.collection.objects.link(l)
    l.data.energy, l.data.angle = kuat, 0.02
    l.rotation_euler = Vector(ke_blender(np.array([matahari], float))[0]).to_track_quat('Z', 'Y').to_euler()
    s.world.use_nodes = True
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (*langit, 1)
    s.world.node_tree.nodes['Background'].inputs[1].default_value = 0.7
    lantai = None
    if tanah:
        lantai = mesh('lantai', [[-9, 0, -9], [-9, 0, 9], [9, 0, 9], [9, 0, -9]], [[0, 1, 2, 3]])
    s.render.resolution_x, s.render.resolution_y = ukuran
    s.render.engine = 'BLENDER_EEVEE_NEXT'
    s.eevee.taa_render_samples = contoh
    s.view_settings.view_transform = 'AgX'
    s.render.image_settings.file_format = 'JPEG'
    s.render.filepath = berkas
    bpy.ops.render.render(write_still=True)
    s.view_settings.view_transform = 'Standard'
    s.render.engine = 'CYCLES'
    for o in (c, l, lantai):
        if o:
            bpy.data.objects.remove(o)
    catat('rendered', berkas)


def potret_semua(folder, nama, O, sudut, **k):
    for i, (a, b, l) in sudut.items():
        potret(f'{folder}/{nama}-{i}.jpg', O, a, b, l, **k)


def bahan_warna():
    """Material that shows the vertex colours, with the glow channel lit."""
    m = bpy.data.materials.new('lihat')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b, w, t, p = n['Principled BSDF'], n.new('ShaderNodeVertexColor'), n.new('ShaderNodeVertexColor'), n.new('ShaderNodeSeparateColor')
    w.layer_name, t.layer_name = 'warna', 'topeng'
    l.new(w.outputs['Color'], b.inputs['Base Color'])
    l.new(t.outputs['Color'], p.inputs['Color'])
    l.new(p.outputs['Red'], b.inputs['Roughness'])
    l.new(p.outputs['Green'], b.inputs['Metallic'])
    l.new(p.outputs['Blue'], b.inputs['Emission Strength'])
    b.inputs['Emission Color'].default_value = (1, 0.24, 0.03, 1)
    return m


def lihat(folder, nama, O, sudut, **k):
    m = bahan_warna()
    for o in O:
        o.data.materials.clear()
        o.data.materials.append(m)
    potret_semua(folder, nama, O, sudut, **{'contoh': 24, 'ukuran': (800, 800)} | k)
