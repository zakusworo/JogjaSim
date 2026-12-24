import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _c = new THREE.Color();
/** Unindexed copy of a geometry with one vertex colour, placed by position, rotation and scale. */
export function part(g, hex, [x = 0, y = 0, z = 0] = [], [rx = 0, ry = 0, rz = 0] = [], s = [1, 1, 1]) {
  const o = g.index ? g.toNonIndexed() : g; if (o !== g) g.dispose();
  o.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...s)));
  const n = o.attributes.position.count, c = new Float32Array(n * 3); _c.set(hex); for (let i = 0; i < n; i++) c.set([_c.r, _c.g, _c.b], i * 3);
  o.setAttribute('color', new THREE.BufferAttribute(c, 3)); o.deleteAttribute('uv'); return o;
}
export function merge(scope, parts) { const g = mergeGeometries(parts); for (const p of parts) p.dispose(); g.computeVertexNormals(); return scope.trackGeometry(g); }
export const solid = (scope, o = {}) => scope.trackMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0.05, flatShading: true, ...o }));
export const glow = (scope, hex, k = 2, o = {}) => scope.trackMaterial(new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, ...o }));
export function mesh(geo, mat, shadow = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = shadow; m.frustumCulled = false; return m; }

const UP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
const BEAM_V = `varying vec3 vN; varying vec3 vV; varying float vH; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = m.xyz; vH = uv.y; gl_Position = projectionMatrix * m; }`;
const BEAM_F = `varying vec3 vN; varying vec3 vV; varying float vH; uniform vec3 uHue; uniform float uPow, uGain;
  void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), uPow); gl_FragColor = vec4(uHue * uGain * f * (.8 + .2 * sin(vH * 40.)), f); }`;
/** Bright beam between two points: a thin core inside a wider halo, both fading out towards their edges. */
export function beam(scope, hex, r) {
  const geo = scope.trackGeometry(new THREE.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, 0.5, 0)), g = new THREE.Group();
  const layer = (hue, pow, gain, w) => { const o = mesh(geo, scope.trackMaterial(new THREE.ShaderMaterial({ uniforms: { uHue: { value: new THREE.Color(hue) }, uPow: { value: pow }, uGain: { value: gain } }, vertexShader: BEAM_V, fragmentShader: BEAM_F, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })), false); o.scale.set(w, 1, w); o.renderOrder = 34; g.add(o); };
  layer(0xffffff, 1.6, 1.8, r * 0.45); layer(hex, 2.4, 1.3, r * 1.25); g.visible = false;
  g.userData.aim = (a, b, k = 1) => { _d.set(b.x - a.x, b.y - a.y, b.z - a.z); const l = _d.length() || 1; g.visible = k > 0.02; g.position.set(a.x, a.y, a.z); g.quaternion.setFromUnitVectors(UP, _d.divideScalar(l)); g.scale.set(k, l, k); };
  return g;
}
