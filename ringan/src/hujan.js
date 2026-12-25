import * as THREE from 'three';
import { U } from './bahan.js';

/** Falling rain in a box that travels with the camera; the shader moves the drops, so the CPU has nothing to do. */
export class Hujan {
  constructor(scene, n = 2600) {
    const p = new Float32Array(n * 6), a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const h = k => { const v = Math.sin((i + 1) * k) * 43758.5453; return v - Math.floor(v); }, q = [h(12.9898), h(78.233), h(37.719)]; p.set([...q, ...q], i * 6); a[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('ujung', new THREE.BufferAttribute(a, 1));
    this.m = new THREE.LineSegments(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uFog: U.uFog, uMata: { value: new THREE.Vector3() }, uB: { value: 60 } },
      vertexShader: 'in vec3 position; in float ujung; uniform mat4 viewMatrix, projectionMatrix; uniform float uTime, uB; uniform vec3 uMata; out float a; void main(){ vec3 c = uMata / uB; vec3 q = position + vec3(uTime * .06, -uTime * 26. / uB, 0.); vec3 r = fract(q - c) - .5; vec3 p = uMata + r * uB + vec3(.02, .85, 0.) * ujung * uB * .014; a = 1. - ujung; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
      fragmentShader: 'precision mediump float; in float a; uniform vec3 uFog; out vec4 o; void main(){ o = vec4(uFog * .7 + .32, .16 + a * .16); }' }));
    this.m.frustumCulled = false; this.m.renderOrder = 60; this.m.visible = false; scene.add(this.m);
  }
  atur(on, cam, d, k = 1) { this.m.visible = on; if (!on) return; const u = this.m.material.uniforms, B = Math.min(260, Math.max(40, d * 0.4)); u.uB.value = B; u.uMata.value.copy(cam.position).addScaledVector(cam.getWorldDirection(ARAH), k > 1 ? d * k - B * 0.2 : B * 0.55); }
}
const ARAH = new THREE.Vector3();
