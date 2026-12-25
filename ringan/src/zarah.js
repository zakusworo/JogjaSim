import * as THREE from 'three';
import { U } from './bahan.js';

const F = 12;
/** Kinds of puff: how the shader moves and paints it. */
export const Z = { debu: 0, asap: 1, api: 2, bunga: 3, tudung: 4, batang: 5, bola: 6, puing: 7, abu: 8, warna: 9, air: 10 };
/** Seeds that give coloured smoke (`warna`) one of its colours: red, green, indigo, ivory, gold. */
export const bibitWarna = i => (i + 0.02 + Math.random() * 0.96) / 5;

const V = /* glsl */`
precision highp float; in vec2 position; in vec4 aA, aB, aC; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float uT; uniform vec2 uAngin; out vec2 q; out vec3 vV; flat out vec4 vP;
void main(){
  float t = uT - aA.w, u = t / aB.w, K = aC.z, sd = aC.w; gl_Position = vec4(2., 2., 2., 1.); if (t < 0. || u >= 1.) return; vec3 p = aA.xyz; float s = mix(aC.x, aC.y, sqrt(u)), rot = sd * 6.28 + t * (sd - .5) * .5, panas = 0.;
  if (K < 3.5 || K > 5.5) { float k = K < .5 ? 1.2 : K < 1.5 ? .35 : K < 2.5 ? .6 : K < 3.5 ? .25 : K > 9.5 ? .3 : K > 8.5 ? 1.1 : .12; p += aB.xyz * (1. - exp(-k * t)) / k; if (K > 2.5 && K < 3.5 || K > 6.5 && K < 7.5 || K > 9.5) p.y = max(aA.y * .0 + .2, p.y - 4.9 * t * t); if (K < 1.5) p.xz += uAngin * t * (K < .5 ? .35 : .8); if (K > 7.5 && K < 9.5) p.xz += uAngin * t; }
  else { float H = aB.z, naik = 1. - exp(-t / 13.), y = H * naik, R = H * (.06 + .3 * (1. - exp(-t / 17.))), a = aB.x + t * .012; // mushroom cloud: a rolling ring on a stem
    if (K < 4.5) { float r = R * .46, f = aB.y + t * .55 * exp(-t / 38.); vec2 d = vec2(cos(a), sin(a)); p += vec3(d.x * (R + r * cos(f)), y + r * .78 * sin(f), d.y * (R + r * cos(f))); s = r * (1.05 + sd * .5); panas = exp(-t / 8.5) * 1.5; }
    else { float f = aB.y, w = H * (.035 + .06 * pow(1. - f, 4.) + .03 * f * f) * (.7 + .3 * naik); if (f * H * .98 > y) return; p += vec3(cos(a * 1.7) * w, f * H * .95, sin(a * 1.7) * w); s = H * (.055 + .03 * sd) * (.6 + .4 * naik); panas = exp(-t / 7.) * 1.1 * f; }
    p.xz += uAngin * t * .5 * smoothstep(20., 120., t) * clamp(p.y / H, 0., 1.); u = max(0., (u - .55) / .45); }
  vP = vec4(K, u, sd, panas); q = position; float c = cos(rot), n = sin(rot); vec2 e = K > 2.5 && K < 3.5 ? position : mat2(c, n, -n, c) * position; float m = length(modelMatrix[0].xyz); vec4 v = viewMatrix * modelMatrix * vec4(p, 1.); v.xy += e * s * m; vV = v.xyz / m * (m < .99 ? .35 : 1.); gl_Position = projectionMatrix * v; }`;
const FR = /* glsl */`
precision highp float; in vec2 q; in vec3 vV; flat in vec4 vP; out vec4 o; uniform mat4 viewMatrix; uniform vec3 uSun, uSunC, uSky, uGnd, uFog; uniform float uFogD, uExp, uDekat, uJernih;
uniform sampler2D uDerau; float vn(vec2 p){ vec2 i = floor(p), f = fract(p); return texture(uDerau, (i + f * f * (3. - 2. * f) + .5) / 64.).r; }
vec3 asapWarna(float s){ int i = int(s * 5.); return i == 0 ? vec3(.86, .07, .05) : i == 1 ? vec3(.03, .5, .16) : i == 2 ? vec3(.06, .17, .78) : i == 3 ? vec3(.86, .83, .76) : vec3(.95, .6, .06); }
void main(){
  float K = vP.x, u = vP.y, r = length(q); if (r > 1.) discard; float n = vn(q * 2.3 + vP.z * 40.) * .6 + vn(q * 5.1 + vP.z * 90.) * .4; vec3 c; float a;
  if (K > 2.5 && K < 3.5) { a = 1. - r; o = vec4(vec3(1., .62, .22) * a * (1. - u) * 2., 0.); return; }
  if (K > 6.5 && K < 7.5) { if (max(abs(q.x), abs(q.y)) > .55) discard; c = vec3(.16, .14, .12) * (uSunC * .5 + uSky); a = 1. - smoothstep(.8, 1., u); }
  else if (K > 1.5 && K < 2.5) { float f = smoothstep(1., .1, r + n * .5) * (1. - u) * (1. - .4 * u); vec3 w = mix(vec3(1.5, .28, .03), vec3(2.4, 1.5, .5), f * f); o = vec4(w * f * .9, f * .25); return; }
  else if (K > 5.5 && K < 6.5) { float f = smoothstep(1., .5, r); o = vec4(mix(vec3(3., 1.1, .3), vec3(4., 3.6, 3.), 1. - u) * f * (1. - u * u), f * (1. - u)); return; }
  else { // a soft ball lit by the sun, so clouds have a bright and a dark side
    vec3 N = normalize(vec3(q * (1. - .35 * n), sqrt(max(0., 1. - r * r)))), W = N * mat3(viewMatrix); float l = clamp(dot(W, uSun) * .55 + .45, 0., 1.);
    vec3 b = K < .5 ? vec3(.40, .35, .29) : K < 1.5 ? mix(vec3(.05, .047, .045), vec3(.22, .21, .21), u) : K > 9.5 ? vec3(.8, .86, .88) : K > 8.5 ? asapWarna(vP.z) : K > 7.5 ? vec3(.27, .265, .26) : mix(vec3(.34, .28, .24), vec3(.5, .47, .45), .5 + .5 * q.y);
    c = b * (uSunC * l * .8 + mix(uGnd, uSky, W.y * .5 + .5)) * (.7 + .6 * n); c += vP.w * mix(vec3(1.6, .32, .04), vec3(2.6, 1.7, .7), clamp(vP.w - .4, 0., 1.)) * smoothstep(.75, .25, n + r * .3); float e = smoothstep(1., .42, r + (n - .5) * .55);
    a = e * (K < .5 ? .62 * (1. - u) * smoothstep(0., .06, u) : K < 1.5 ? .5 * (1. - u) * smoothstep(0., .1, u) : K > 9.5 ? .85 * (1. - u * u) : K > 8.5 ? .8 * (1. - u) * smoothstep(0., .04, u) : K > 7.5 ? .8 * (1. - u) * smoothstep(0., .03, u) : .92 * (1. - u)); }
  if (K < 1.5 && uJernih > 0.) a *= mix(.16, 1., smoothstep(.6, 1.08, length(vV) / uJernih)); // smoke in front of the scene thins out
  c = mix(c, uFog, 1. - exp(-pow(length(vV) * uDekat * uFogD, 1.6))) * uExp; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); o = vec4(c * a, a); }`;

/** Random values the puffs read instead of computing noise in every pixel; many puffs lie over each other. */
const DERAU = (() => { const d = new Uint8Array(4096); for (let i = 0; i < 4096; i++) { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; d[i] = (v - Math.floor(v)) * 255; } const t = new THREE.DataTexture(d, 64, 64, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();

/** Dust, smoke, fire, sparks and clouds: one draw call over a ring of puffs whose paths the shader computes. */
export class Zarah {
  constructor(scene, MAX = 5200) {
    this.max = MAX; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 1, -1, 1, 1, -1, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); this.d = new Float32Array(MAX * F); for (let i = 0; i < MAX; i++) this.d[i * F + 7] = 1e-3; const b = this.b = new THREE.InstancedInterleavedBuffer(this.d, F); b.setUsage(THREE.DynamicDrawUsage); ['aA', 'aB', 'aC'].forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(b, 4, i * 4))); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(undefined, Infinity);
    this.uT = { value: 0 }; this.uAngin = { value: new THREE.Vector2(1.5, 0.6) }; this.uJernih = { value: 0 }; this.m = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: V, fragmentShader: FR, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, uT: this.uT, uAngin: this.uAngin, uJernih: this.uJernih, uDerau: { value: DERAU } } }));
    this.m.frustumCulled = false; this.m.renderOrder = 58; this.m.visible = false; scene.add(this.m); this.i = 0; this.isi = 0; this.a = 1e9; this.z = -1; this.akhir = 0;
  }
  tambah(k, x, y, z, vx, vy, vz, umur, s0, s1, seed = Math.random(), tunda = 0) {
    const i = this.i, o = i * F, d = this.d, t = this.uT.value + tunda; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = t; d[o + 4] = vx; d[o + 5] = vy; d[o + 6] = vz; d[o + 7] = umur; d[o + 8] = s0; d[o + 9] = s1; d[o + 10] = k; d[o + 11] = seed; this.a = Math.min(this.a, i); this.z = Math.max(this.z, i); this.i = (i + 1) % this.max; this.isi = Math.min(this.max, this.isi + 1); this.akhir = Math.max(this.akhir, t + umur);
  }
  /** A cloud of dust thrown up from a circle of radius r. */
  debu(x, y, z, r, naik = 5, banyak = 1) { const n = Math.min(26, Math.round((4 + r * 0.35) * banyak)); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; this.tambah(Z.debu, x + Math.cos(a) * d, y + 1 + Math.random() * 2, z + Math.sin(a) * d, Math.cos(a) * r * 0.45, naik * (0.5 + Math.random()), Math.sin(a) * r * 0.45, 5 + Math.random() * 6, r * 0.25 + 1.5, r * 0.75 + 5); } }
  bunga(x, y, z, n, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = Math.random(); this.tambah(Z.bunga, x, y, z, Math.cos(a) * v * e, v * (0.4 + Math.random()), Math.sin(a) * v * e, 0.7 + Math.random() * 1.2, 0.35, 0.1); } }
  puing(x, y, z, n, v, s = 0.8) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = 0.3 + Math.random(); this.tambah(Z.puing, x, y, z, Math.cos(a) * v * e, v * (0.6 + Math.random()), Math.sin(a) * v * e, 2.5 + Math.random() * 2, s * (0.4 + Math.random()), s * 0.5); } }
  maju(dt) { this.uT.value += dt; const on = this.uT.value < this.akhir; this.m.visible = on; if (!on) return; this.g.instanceCount = this.isi; if (this.z >= 0) { this.b.addUpdateRange(this.a * F, (this.z - this.a + 1) * F); this.b.needsUpdate = true; this.a = 1e9; this.z = -1; } }
  kosong() { this.akhir = 0; for (let i = 0; i < this.max; i++) this.d[i * F + 7] = 1e-3; this.a = 0; this.z = this.max - 1; this.maju(0); this.m.visible = false; }
}
