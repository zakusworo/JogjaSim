import * as THREE from 'three';
import { U } from './bahan.js';

/**
 * Miniature lens: the city as a model on a table. One upright plane is sharp, everything in front of it and behind it
 * melts away, and bright spots grow into discs. Where the picture is sharp the original full-resolution pixels are used
 * unchanged; only the blurred part is computed at half size, which nobody can see because it is blurred.
 */
const V = 'in vec3 position; out vec2 q; void main(){ q = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const SAMA = /* glsl */`precision highp float; precision highp int; in vec2 q; out vec4 o; uniform sampler2D uC, uH, uQ, uB; uniform highp sampler2D uD; uniform mat4 uInv; uniform vec3 uF, uN; uniform vec4 uL; uniform vec2 uP; uniform float uR, uGelap, uT;
// Circle of confusion from -1 (near) to 1 (far). uL: half width of the sharp zone, length of the slope, strength, strength for the sky
// All positions count from the camera. The ground writes no depth, so an empty spot is the ground at height uT if the ray goes down, and sky otherwise
float kabur(vec2 p){ float d = texture(uD, p).r; vec4 w = uInv * vec4(vec3(p, d) * 2. - 1., 1.); vec3 x = w.xyz / w.w; if (d > .999999) { vec4 a = uInv * vec4(p * 2. - 1., -1., 1.); vec3 b = a.xyz / a.w; if (b.y > -1e-5 * length(b)) return uL.w; x = b * (uT / b.y); } float s = dot(x - uF, uN), t = smoothstep(uL.x, uL.x + uL.y, abs(s)); t = pow(t, 1.35) * uL.z; return s < 0. ? -t : t; }
// The city writes finished colours. Undoing the shoulder of the tone curve gives lamps and sky their weight back.
vec3 buka(vec3 c){ c = pow(c, vec3(2.2)); return c / (1.06 - max(c.r, max(c.g, c.b))); }
vec3 tutup(vec3 c){ c *= 1.06 / (1. + max(c.r, max(c.g, c.b))); return pow(max(c, 0.), vec3(1. / 2.2)); }
`;
const F1 = /* glsl */`${SAMA} void main(){ vec3 s = vec3(0.); float w = 0., dekat = 0., rata = 0.; for (int i = 0; i < 4; i++) { vec2 p = q + (vec2(i & 1, i >> 1) - .5) * uP * 1.5; float k = kabur(p), b = .08 + abs(k); s += buka(texture(uC, p).rgb) * b; w += b; rata += k * .25; dekat = min(dekat, k); } o = vec4(s / w, dekat < -.02 ? mix(rata, dekat, .6) : rata); }`;
const F2 = /* glsl */`${SAMA} void main(){ vec3 s = vec3(0.); float w = 0., m = 0., r = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec4 t = texture(uH, q + vec2(x, y) * uP * 1.6); float g = (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.), b = g * (.1 + abs(t.a)); s += t.rgb * b; w += b; float n = max(0., -t.a); m = max(m, n); r += n * g / 16.; } o = vec4(s / w, mix(r, m, .55)); }`;
const F3 = /* glsl */`${SAMA} void main(){
  vec4 c = texture(uH, q); float dekat = texture(uQ, q).a, r = max(abs(c.a), dekat) * uR; if (r < .45) { o = vec4(c.rgb, 0.); return; }
  float mip = smoothstep(2.5, 8., r), sendiri = .6 + step(.02, abs(c.a)); vec3 s = c.rgb * sendiri; float w = sendiri, depan = 0.;
  for (int i = 0; i < 26; i++) { float f = sqrt((float(i) + .6) / 26.), a = float(i) * 2.39996; vec2 p = q + vec2(cos(a), sin(a)) * f * r * uP; vec4 t = texture(uH, p); vec3 b = mix(t.rgb, texture(uQ, p).rgb, mip);
    float j = t.a < 0. ? -t.a : min(t.a, max(c.a, dekat)), k = smoothstep(-1.4, .6, j * uR - f * r); s += b * k; w += k; depan += t.a < 0. ? k : 0.; }
  o = vec4(s / w, clamp(depan / 26. * 1.7, 0., 1.) * step(.02, dekat)); }`;
const F4 = /* glsl */`${SAMA} void main(){ vec3 a = texture(uC, q).rgb; float k = kabur(q); vec2 h = 1. / vec2(textureSize(uB, 0)); vec4 b = texture(uB, q) * .32 + (texture(uB, q + h * vec2(1., .5)) + texture(uB, q + h * vec2(-.5, 1.)) + texture(uB, q + h * vec2(-1., -.5)) + texture(uB, q + h * vec2(.5, -1.))) * .17; float m = max(smoothstep(.35, 1.5, abs(k) * uR * 2.), b.a); a = m > .003 ? mix(a, tutup(b.rgb), m) : a;
  vec2 e = q - .5; float l = dot(a, vec3(.3, .59, .11)); a = mix(vec3(l), a, 1. + .1 * uGelap); a *= 1. - uGelap * smoothstep(.22, .62, dot(e, e) * 1.25) * .3; o = vec4(a, 1.); }`;

export class Lensa {
  constructor(app) {
    this.app = app; this.on = true; this.kuat = 0; this.f = new THREE.Vector3(); this.g = new THREE.Vector3(); this.rel = null; this.tunjuk = null; this.kunci = null; this.uji = null;
    this.u = { uC: { value: null }, uH: { value: null }, uQ: { value: null }, uB: { value: null }, uD: { value: null }, uInv: { value: new THREE.Matrix4() }, uF: { value: new THREE.Vector3() }, uN: { value: new THREE.Vector3() }, uL: { value: new THREE.Vector4() }, uP: { value: new THREE.Vector2() }, uR: { value: 8 }, uGelap: { value: 1 }, uT: { value: 0 } };
    this.m = [F1, F2, F3, F4].map(fragmentShader => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: V, fragmentShader, uniforms: this.u, depthTest: false, depthWrite: false }));
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.kuas = new THREE.Mesh(s, this.m[0]); this.kuas.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.kuas); this.kc = new THREE.Camera();
    const el = app.M.r.domElement; el.addEventListener('pointermove', e => { this.tunjuk = e.pointerType === 'mouse' && !e.buttons ? [e.clientX, e.clientY] : null; }); el.addEventListener('pointerleave', () => { this.tunjuk = null; }); el.addEventListener('pointerdown', () => { this.tunjuk = null; });
  }
  /** Keeps one place sharp until the map moves. */
  tahan(x, y, z) { this.kunci = { x, y, z, t: performance.now() + 700 }; }
  /** Where the lens is focused: a followed vehicle, a clicked place, the ground under the pointer, or the middle. */
  sasaran(K) {
    const a = this.app, n = K.now, b = a.sasaran(), u = a.terbang; if (u) { this.kunci = null; return this.g.set(u.x, u.y + 2, u.z); } if (b) { this.kunci = null; return this.g.set(b.x, a.K.tinggi(b.x, b.z) + 2, b.z); }
    if (a.bencana.laga?.kam) return this.g.set(n.x, n.y + n.naik, n.z);
    if (this.kunci) { const k = this.kunci; if (K.gerakTerakhir > k.t) this.kunci = null; else return this.g.set(k.x, k.y, k.z); }
    if (this.tunjuk) { const p = K.titik(...this.tunjuk); if (p) { const dx = p[0] - n.x, dz = p[1] - n.z, d = Math.hypot(dx, dz), m = n.d * 0.62, k = d > 1 ? m * Math.tanh(d / m) / d : 1; return this.g.set(n.x + dx * k, n.y + 6, n.z + dz * k); } }
    return this.g.set(n.x, n.y + 6, n.z);
  }
  /** Moves the focus and works out the strength; returns false when the picture stays sharp everywhere. */
  maju(dt, K) {
    const n = K.now, S = THREE.MathUtils.smoothstep, tuju = this.on ? S(n.d, 26, 110) * (1 - S(n.d, 3200, 7500)) * (1 - 0.35 * S(n.pitch, 1.05, 1.45)) : 0, tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, k = tenang ? 1 : 1 - Math.exp(-dt * 7);
    this.kuat += (tuju - this.kuat) * k; if (this.kuat < 0.01 && !tuju) { this.kuat = 0; this.rel = null; return false; }
    const g = this.sasaran(K), r = this.rel || (this.rel = new THREE.Vector3().copy(g).sub(n)); r.x += (g.x - n.x - r.x) * k; r.y += (g.y - n.y - r.y) * k; r.z += (g.z - n.z - r.z) * k; this.f.set(n.x + r.x, n.y + r.y, n.z + r.z); // measured from the middle of the view, so it does not lag behind while the map is dragged
    const span = Math.max(40, n.d * 0.536), t = 0.05 + 0.12 * S(n.pitch, 0.5, 1.4), l = Math.hypot(1, t); this.u.uN.value.set(-Math.sin(n.yaw) / l, t / l, -Math.cos(n.yaw) / l); this.tanah = n.y; this.u.uL.value.set(Math.max(5, span * 0.16), Math.max(26, span * 1.02), this.kuat, this.kuat * 0.85); return this.kuat > 0.01;
  }
  ukuran() { for (const t of this.t || []) t.dispose(); this.t = null; }
  sasaranGambar(w, h) { if (this.t) return; const o = { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }, a = Math.ceil(w / 2), b = Math.ceil(h / 2); this.t = [new THREE.WebGLRenderTarget(a, b, o), new THREE.WebGLRenderTarget(Math.ceil(a / 2), Math.ceil(b / 2), o), new THREE.WebGLRenderTarget(a, b, o)]; this.wh = [w, h]; }
  /** Draws `warna` to the page through the lens. */
  lukis(r, cam, warna, dalam, w, h) {
    this.sasaranGambar(w, h); const u = this.u, [H, Q, B] = this.t, langkah = (i, ke, p) => { this.kuas.material = this.m[i]; u.uP.value.set(1 / p[0], 1 / p[1]); r.setRenderTarget(ke); r.render(this.sc, this.kc); };
    const mata = cam.position; u.uInv.value.copy(cam.matrixWorld).setPosition(0, 0, 0).multiply(cam.projectionMatrixInverse); u.uF.value.copy(this.f).sub(mata); u.uT.value = Math.min(-0.5, this.tanah - mata.y); u.uC.value = warna; u.uD.value = dalam; u.uH.value = H.texture; u.uQ.value = Q.texture; u.uB.value = B.texture; u.uR.value = Math.min(15, h / 2 * 0.0235); u.uGelap.value = this.kuat;
    u.uH.value = u.uQ.value = u.uB.value = null; langkah(0, H, [w, h]); u.uH.value = H.texture; langkah(1, Q, [H.width, H.height]); u.uQ.value = Q.texture; langkah(2, B, [H.width, H.height]); u.uB.value = B.texture; langkah(3, null, [w, h]);
  }
}
