import * as THREE from 'three';

const _c = new THREE.Color();
/** Collects flat-shaded, vertex-coloured triangles for one small shared mesh: plants, boats, animals, huts. */
export class Bentuk {
  constructor() { this.p = []; this.c = []; this.round = []; }
  tri(hex, a, b, c) { _c.set(hex); this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) this.c.push(_c.r, _c.g, _c.b); return this; }
  quad(hex, a, b, c, d) { return this.tri(hex, a, b, c).tri(hex, a, c, d); }
  /** Any three.js geometry, scaled, turned (Euler) and moved. */
  add(hex, g, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1]) {
    const o = g.index ? g.toNonIndexed() : g;
    o.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
    const a = o.attributes.position.array; _c.set(hex);
    for (let i = 0; i < a.length; i += 3) { this.p.push(a[i], a[i + 1], a[i + 2]); this.c.push(_c.r, _c.g, _c.b); }
    o.dispose(); if (o !== g) g.dispose(); return this;
  }
  box(hex, x, y, z, w, h, d, ry = 0) { return this.add(hex, new THREE.BoxGeometry(w, h, d), [x, y + h / 2, z], [0, ry, 0]); }
  cyl(hex, x, y, z, h, r0, r1 = r0, n = 6) { return this.add(hex, new THREE.CylinderGeometry(r1, r0, h, n, 1), [x, y + h / 2, z]); }
  /** Round bar between two points. */
  rod(hex, a, b, r0, r1 = r0, n = 5) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    return this.add(hex, new THREE.CylinderGeometry(r1, r0, d.length(), n, 1), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [e.x, e.y, e.z]);
  }
  /** Ellipsoid, shaded as if smooth. */
  ball(hex, x, y, z, sx, sy = sx, sz = sx, detail = 0, ry = 0) { this.round.push([this.p.length, this.p.length + 180 * (detail + 1) ** 2, x, y, z, sx, sy, sz]); return this.add(hex, new THREE.IcosahedronGeometry(1, detail), [x, y, z], [0, ry, 0], [sx, sy, sz]); }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeVertexNormals();
    const n = g.attributes.normal.array;
    this.round.forEach(([at, end, x, y, z, sx, sy, sz]) => {
      for (let k = at; k < end; k += 3) { const a = (this.p[k] - x) / sx, b = (this.p[k + 1] - y) / sy, c = (this.p[k + 2] - z) / sz, l = Math.hypot(a, b, c) || 1; n[k] = n[k] * 0.35 + a / l * 0.65; n[k + 1] = n[k + 1] * 0.35 + b / l * 0.65; n[k + 2] = n[k + 2] * 0.35 + c / l * 0.65; }
    });
    return g;
  }
}
