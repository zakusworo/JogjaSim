import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, bahanAktor, bahanPusaran, jariPusaran } from './bahan.js';
import { rangkaKaiju } from './kulit.js';

/** Actors modelled in Blender (ringan/blender/). Each file is fetched when its disaster is first started, then kept. */
const FILE = { kaiju: 'kaiju', kaijuTitan: 'titan', scouts: 'piring', mothership: 'induk', colossus: 'tripod', titan: 'tripod', incursion: 'tripod', meteor: 'meteor', meteorBesar: 'meteor', robot: 'robot' }, janji = new Map();

export function muatModel(id) {
  const f = FILE[id]; if (!f) return Promise.resolve(null); if (!janji.has(f)) janji.set(f, import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader().loadAsync(`./model/${f}.glb`)).then(g => siapkan(g.scene, g.animations)).catch(e => { janji.delete(f); console.error(`model ${f}: ${e.message}`); return null; })); // without its model the plain actor still walks
  return janji.get(f);
}
function siapkan(akar, klip) {
  const M = {}; if (klip.length) Object.defineProperty(M, '$', { value: { adegan: akar, klip } }); // rigged in Blender: the whole scene is used, not only its meshes
  akar.updateMatrixWorld(true); akar.traverse(o => { if (!o.isMesh) return; const g = o.geometry; for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap']) { const t = o.material[k]; if (t) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; } } if (!g.attributes.tangent) g.computeTangents(); M[o.name] = { g, m: o.material, tulang: o.skeleton?.bones.map(b => b.name), data: { ...o.parent?.userData, ...o.userData } }; });
  return M;
}
const jala = (g, m, order = 7) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; };
const mesinnya = S => S.root.children.filter(o => !o.isMesh);

/** Puts the sculpture on the joints that src/disaster/kaiju.js moves; its old lumps go, beam and glowing throat stay. */
function pasangKaiju(S, M, H, titan) {
  const q = Object.values(M)[0], N = rangkaKaiju(S.root), diam = JSON.parse(q.data.diam), Z = new THREE.Matrix4().makeScale(H, H, H);
  for (const [k, o] of Object.entries(N)) for (const c of o.children.filter(c => c.isMesh)) if (k !== 'rahang' || c.material.blending !== THREE.AdditiveBlending) o.remove(c);
  const m = bahanAktor(q.m, { kulit: true, bias: H * 0.006, nyala: titan ? 3.4 : 2.6, corak: titan ? 0xf2f0f4 : 0xffffff }), o = new THREE.SkinnedMesh(q.g, m); o.frustumCulled = false; o.renderOrder = 7;
  o.bind(new THREE.Skeleton(q.tulang.map(n => N[n]), q.tulang.map(n => new THREE.Matrix4().fromArray(diam[n]).invert().premultiply(Z))), new THREE.Matrix4()); S.root.add(o); const asli = S.render, dasar = m.uniforms.uNyala.value, sinar = S.root.children.find(c => c.userData.aim), semburat = S.root.children[S.root.children.indexOf(sinar) + 1], [inti, tepi] = sinar.children; let t = 0;
  // The straight ray stays as an unseen cone that gives the flames their depth in the lens; ringan/src/bencana.js draws the fire along it
  const kerucut = new THREE.CylinderGeometry(0.06 * H, 0.014 * H, 1, 14, 1, true).translate(0, 0.5, 0); inti.geometry = kerucut; inti.scale.set(1, 1, 1); inti.renderOrder = 60; tepi.visible = false; Object.assign(inti.material, { colorWrite: false, depthWrite: true });
  S.render = age => { asli(age); semburat.visible = false; S.napas = sinar.visible ? sinar : null; t = age; m.uniforms.uNyala.value = dasar * (0.82 + 0.18 * Math.sin(t * 1.7) + 0.06 * Math.sin(t * 7.3)); }; return [o.skeleton, m, kerucut];
}
/** Search light: bright at the lens, soft at its sides, gone before it touches the roofs. */
const sinar = w => new THREE.ShaderMaterial({ uniforms: { uW: { value: new THREE.Color(w) }, uNight: U.uNight }, vertexShader: 'varying float vH; varying vec3 vN, vV; void main(){ vH = uv.y; vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(m.xyz); gl_Position = projectionMatrix * m; }', fragmentShader: 'varying float vH; varying vec3 vN, vV; uniform vec3 uW; uniform float uNight; void main(){ float t = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uW * mix(.014, .06, uNight) * pow(t, 2.2) * smoothstep(0., .4, vH) * (.25 + .75 * vH * vH), 1.); }', transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
/** A ship is stored as one slice; turned copies close the ring. */
function utuh(q) { if (q.utuh) return q.utuh; const n = q.data.iris || 8, G = []; for (let i = 0; i < n; i++) G.push(q.g.clone().rotateY(i / n * 6.28318531)); return q.utuh = mergeGeometries(G); }
function pasangKapal(S, M, R) {
  const q = Object.values(M)[0], hull = mesinnya(S)[0], [badan, lampu, mata, cincin, kerucut] = hull.children, cahaya = sinar(R > 60 ? 0x7fc4ff : 0x8dffa8), m = bahanAktor(q.m, { bias: R * 0.012, nyala: R > 60 ? 3.2 : 2.4 }), o = jala(utuh(q), m); o.scale.setScalar(R); hull.remove(badan, lampu, cincin); hull.remove(mata); hull.add(o); kerucut.material = cahaya; return [m, cahaya];
}
/** The parts of the tripod, for ringan/src/tripod.js to place. */
export const bagianTripod = (M, H) => { const m = bahanAktor(M.badan.m, { bias: H * 0.003, nyala: 3 }); return { m, baru: n => { const o = jala(M[n].g, m); o.scale.setScalar(H); return o; } }; };
export function batuMeteor(M, r) { const q = Object.values(M)[0], o = jala(q.g, bahanAktor(q.m, { bias: 0, nyala: 7 })); o.scale.setScalar(r); return o; }

/** A storm keeps its path and the things it carries; its three glassy tubes give way to one volume of dust. An unseen core inside it gives shadow and depth. */
function pasangPusaran(S, { core, top }) {
  const [inti, ...lain] = S.root.children.slice(0, 3), H = [], m = bahanPusaran(core, top), asli = S.render, t = new THREE.ShaderMaterial({ uniforms: inti.material.uniforms, vertexShader: inti.material.vertexShader, fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }', colorWrite: false, side: THREE.DoubleSide }); S.root.remove(...lain); inti.material = t; inti.renderOrder = 31; S.bayang = inti; const T = [];
  for (let i = 0; i <= 28; i++) { const h = i / 28; H.push(new THREE.Vector2((Math.max(jariPusaran(0), jariPusaran(h)) * 1.25 + 0.8 * h * (1.2 - h)) * core, h * top)); T.push(new THREE.Vector2(jariPusaran(h * 0.86) * 0.62 * core, h * top * 0.86)); } const gi = inti.geometry = new THREE.LatheGeometry(T, 28); const g = new THREE.LatheGeometry([new THREE.Vector2(0.01, 0), ...H, new THREE.Vector2(0.01, top)], 36), o = jala(g, m, 30); S.root.add(o);
  S.render = age => { asli(age); m.uniforms.uUmur.value = age; const k = inti.scale.x; o.scale.set(k, 1, k); m.uniforms.uKuat.value = Math.min(1, Math.max(0, (k - 0.25) / 0.75)); }; return [g, gi, m, t];
}

/** The core of a beam writes depth, so the lens keeps the beam as sharp as the machine that fires it. */
export function tajamkan(root) { root.traverse(o => { if (o.userData.aim && o.children[0].material.colorWrite) o.children[0].material.depthWrite = true; }); }

/** Dresses an actor of the shared modules in its model; returns what must be disposed with it. */
export function pasangModel(id, S, M, spec) { return spec.roam === 'tornado' ? pasangPusaran(S, spec) : !M ? [] : id === 'kaiju' || id === 'kaijuTitan' ? pasangKaiju(S, M, spec.H, id === 'kaijuTitan') : id === 'scouts' || id === 'mothership' ? pasangKapal(S, M, spec.R) : []; }
