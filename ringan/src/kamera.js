import * as THREE from 'three';

/** Orbit camera over the map: drag moves, right drag or two fingers turn, wheel zooms towards the pointer. */
export class Kamera {
  constructor(el, slab, tinggi) {
    this.c = new THREE.PerspectiveCamera(30, 1, 10, 60000); this.c.layers.enable(1); this.el = el; this.slab = slab; this.tinggi = tinggi;
    this.now = { x: 0, z: 0, d: 900, yaw: 0.785, pitch: 0.7, y: 0, naik: 0 }; this.to = { ...this.now }; this.ikut = null; this.keys = new Set(); this.onGeser = null; this.gerakTerakhir = 0; this.k = 1; this.rata = false; this.bebas = false; this.goyang = [0, 0, 0]; this.pasang();
  }
  static jarak(zoom) { return 900 / zoom / (2 * Math.tan(Math.PI / 12)); }
  pergi(o, langsung) { Object.assign(this.to, o); if (o.yaw !== undefined) { const t = this.to.yaw - this.now.yaw; this.now.yaw += Math.round(t / 6.28318) * 6.28318; } if (langsung) Object.assign(this.now, this.to); this.gerakTerakhir = performance.now(); }
  /** Point on the plane at height y under a screen position. */
  titik(px, py, y = this.now.y) { const r = this.el.getBoundingClientRect(), v = new THREE.Vector3((px - r.left) / r.width * 2 - 1, 1 - (py - r.top) / r.height * 2, 0.5).unproject(this.c).sub(this.c.position), t = (y - this.c.position.y) / v.y; return t > 0 ? [this.c.position.x + v.x * t, this.c.position.z + v.z * t] : null; }
  pasang() {
    const el = this.el, P = new Map(); let mode = null, last = null, moved = 0, pinch = null; el.style.touchAction = 'none'; el.addEventListener('contextmenu', e => e.preventDefault());
    const pan = (a, b) => { const p = this.titik(...a), q = this.titik(...b); if (!p || !q) return; const m = this.to.d * 1.5, dx = p[0] - q[0], dz = p[1] - q[1], l = Math.hypot(dx, dz), k = l > m ? m / l : 1; this.to.x += dx * k; this.to.z += dz * k; this.now.x += dx * k; this.now.z += dz * k; this.lepas(); this.susun(); };
    const putar = (dx, dy) => { this.to.yaw -= dx * 0.0052; this.to.pitch = Math.min(1.5, Math.max(0.06, this.to.pitch + dy * 0.004)); };
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); mode = e.button === 2 || e.ctrlKey || e.shiftKey ? 'putar' : 'geser'; last = [e.clientX, e.clientY]; moved = P.size > 1 ? 99 : 0; pinch = null; });
    el.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId)) return; const q = [e.clientX, e.clientY]; P.set(e.pointerId, q); this.gerakTerakhir = performance.now();
      if (P.size === 2) { const [a, b] = [...P.values()], s = { l: Math.hypot(a[0] - b[0], a[1] - b[1]), r: Math.atan2(b[1] - a[1], b[0] - a[0]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; if (pinch) { this.zum(pinch.l / s.l, ...s.m); let r = s.r - pinch.r; if (r > 3.14) r -= 6.283; if (r < -3.14) r += 6.283; this.to.yaw += r; putar(0, (s.m[1] - pinch.m[1]) * 0.7); pan(pinch.m, [s.m[0], pinch.m[1]]); } pinch = s; return; }
      moved += Math.abs(q[0] - last[0]) + Math.abs(q[1] - last[1]); if (moved > 4) { if (mode === 'geser') pan(last, q); else putar(q[0] - last[0], q[1] - last[1]); } last = q;
    });
    const up = e => { if (P.delete(e.pointerId) && moved <= 4 && e.type === 'pointerup' && mode === 'geser') this.onKlik?.(e.clientX, e.clientY); pinch = null; last = [...P.values()][0] || null; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); this.zum(Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * 0.0021), e.clientX, e.clientY); this.gerakTerakhir = performance.now(); }, { passive: false });
    addEventListener('keydown', e => { if (!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey) this.keys.add(e.code); }); addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => this.keys.clear());
  }
  zum(k, px, py) { const d = Math.min(this.max || 16000, Math.max(28, this.to.d * k)); k = d / this.to.d; const p = this.ikut || px === undefined ? null : this.titik(px, py); this.to.d = d; if (p) { this.to.x = p[0] + (this.to.x - p[0]) * k; this.to.z = p[1] + (this.to.z - p[1]) * k; } }
  lepas() { if (this.ikut) { this.ikut = null; this.onGeser?.(); } }
  maju(dt) {
    const K = this.keys, a = this.to, n = this.now, v = a.d * 0.75 * dt * (K.has('ShiftLeft') ? 2.2 : 1), s = Math.sin(a.yaw), c = Math.cos(a.yaw), fx = (K.has('KeyD') || K.has('ArrowRight') ? 1 : 0) - (K.has('KeyA') || K.has('ArrowLeft') ? 1 : 0), fz = (K.has('KeyS') || K.has('ArrowDown') ? 1 : 0) - (K.has('KeyW') || K.has('ArrowUp') ? 1 : 0);
    if (fx || fz) { a.x += (fx * c + fz * s) * v; a.z += (-fx * s + fz * c) * v; this.lepas(); this.gerakTerakhir = performance.now(); }
    if (K.has('KeyQ')) a.yaw -= dt * 1.1; if (K.has('KeyE')) a.yaw += dt * 1.1; if (K.has('KeyR')) this.zum(1 - dt * 1.1); if (K.has('KeyF')) this.zum(1 + dt * 1.1); if (K.has('KeyT')) a.pitch = Math.min(1.5, a.pitch + dt * 0.7); if (K.has('KeyG')) a.pitch = Math.max(0.06, a.pitch - dt * 0.7);
    if (this.ikut) { const q = this.ikut(); if (q) { a.x = q[0]; a.z = q[1]; if (q[2] !== undefined) a.yaw += Math.atan2(Math.sin(q[2] - a.yaw), Math.cos(q[2] - a.yaw)); } }
    const [X0, Z0, X1, Z1] = this.slab; if (!this.bebas && !this.terbang) { a.x = Math.min(X1 + 200, Math.max(X0 - 200, a.x)); a.z = Math.min(Z1 + 200, Math.max(Z0 - 200, a.z)); } a.y = this.tinggi(a.x, a.z);
    const k = 1 - Math.exp(-dt * 9), j = this.ikut ? 1 - Math.exp(-dt * 14) : k; n.x += (a.x - n.x) * j; n.z += (a.z - n.z) * j; for (const q of ['d', 'yaw', 'pitch', 'y', 'naik']) n[q] += (a[q] - n[q]) * k; this.susun();
  }
  /** `naik` lifts the point the camera looks at above the ground, for things that are taller than the city. */
  susun() {
    // Parallel projection: a 3 degree lens from ten times as far, so every ray and label still works
    const n = this.now, c = this.c, k = this.k = this.rata ? 10.232 : 1, R = n.d * k, h = Math.cos(n.pitch) * R, g = this.goyang; c.fov = this.rata ? 3 : 30; c.position.set(n.x + Math.sin(n.yaw) * h + g[0], n.y + n.naik + Math.sin(n.pitch) * R + g[1], n.z + Math.cos(n.yaw) * h + g[2]); const min = this.tinggi(c.position.x, c.position.z) + 4; if (c.position.y < min) c.position.y = min;
    c.near = this.rata ? Math.max(20, R - n.d * 5 - 900) : Math.max(1, n.d * 0.08); c.far = this.rata ? R + n.d * 8 + 3000 : Math.max(42000, n.d * 9); c.lookAt(n.x + g[0], n.y + n.naik + g[1] * 0.4, n.z + g[2]); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  ukuran(w, h) { this.c.aspect = w / h; this.c.updateProjectionMatrix(); }
}
