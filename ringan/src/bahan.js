import * as THREE from 'three';

/**
 * Every material of the light engine. Four small programs draw the city: buildings, the flat ground, instanced shapes and
 * the sky; two more fill the shadow map, and the modelled attackers and storms have their own. They share one set of
 * uniforms and tone-map in place, so the picture is finished before the optional miniature lens (lensa.js) touches it.
 */
/** Smooth noise is read from this table: the values of h2() on a grid of 256 by 256, which then repeats. Four hashes per sample cost too much. */
const DERAU = (() => { const n = 256, d = new Uint8Array(n * n), fr = x => x - Math.floor(x); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let x = fr(i * 0.1031), y = fr(j * 0.103); const s = x * (y + 33.33) + y * (x + 33.33); x += s; y += s; d[j * n + i] = fr((x + y) * x * 7.13) * 255; } const t = new THREE.DataTexture(d, n, n, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
export const U = {
  uDerau: { value: DERAU },
  uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, uSunC: { value: new THREE.Color(1, 0.95, 0.85) }, uSky: { value: new THREE.Color(0.45, 0.55, 0.7) }, uGnd: { value: new THREE.Color(0.3, 0.27, 0.22) },
  uFog: { value: new THREE.Color(0.7, 0.78, 0.85) }, uFogD: { value: 1 / 9000 }, uNight: { value: 0 }, uTime: { value: 0 }, uWet: { value: 0 }, uExp: { value: 1 },
  uShM: { value: new THREE.Matrix4() }, uShT: { value: null }, uShOn: { value: 1 }, uShP: { value: 1 / 2048 }, uShB: { value: 0.0006 },
  uDekat: { value: 1 }, uAbu: { value: 0 }, uAwan: { value: 0 }, uRusak: { value: 0 }, uRusT: { value: null }, uRusB: { value: new THREE.Vector3(0, 0, 1) }, uGetar: { value: new THREE.Vector3() }, uRebah: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uHangus: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) },
  uTeduh: { value: null }, uTeduhB: { value: new THREE.Vector4(0, 0, 1, 1) }, uSlab: { value: new THREE.Vector4() },
};

const SAMA = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform mat4 viewMatrix; uniform vec3 uSun, uSunC, uSky, uGnd, uFog; uniform float uFogD, uNight, uTime, uWet, uExp, uShOn, uShP, uShB, uDekat, uAbu, uAwan; uniform sampler2DShadow uShT;
float h1(float n){ return fract(sin(n * 91.3458) * 47453.5453); }
float h2(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
uniform sampler2D uDerau; float vn(vec2 p){ vec2 i = floor(p), f = fract(p); return textureLod(uDerau, (i + f * f * (3. - 2. * f) + .5) / 256., 0.).r; }
float condong(float nl){ return uShB * (1. + min(5., (1. - nl) / max(nl, .12))); } // steeper to the sun, further off the surface
float bayang(vec3 s){ // four hardware-filtered taps; light everywhere outside the map
  if (uShOn < .5 || s.x < .002 || s.y < .002 || s.x > .998 || s.y > .998 || s.z > 1.) return 1.;
  float e = uShP * .75, a = texture(uShT, vec3(s.xy + vec2(-e, -e), s.z)) + texture(uShT, vec3(s.xy + vec2(e, -e), s.z)) + texture(uShT, vec3(s.xy + vec2(-e, e), s.z)) + texture(uShT, vec3(s.xy + vec2(e, e), s.z));
  vec2 b = abs(s.xy - .5) * 2.; return mix(a * .25, 1., smoothstep(.9, 1., max(b.x, b.y))); }
vec3 lin(vec3 c){ return c * c * (c * .305306 + .682171) + c * .012523; }
vec3 hijau(vec3 a){ float k = clamp((a.g - max(a.r, a.b)) / (a.g + .001) * 2.2, 0., 1.); return mix(a, dot(a, vec3(.32, .58, .1)) * vec3(.93, 1., .56), k * .55); } // map colours for plants are purer than real leaves
float merahBata(vec3 a, vec3 n, float y){ return step(.22, abs(n.y)) * max(step(abs(n.y), .9995), step(3., y)) * step(a.g * 1.75, a.r) * step(a.b * 1.9, a.r) * step(.05, a.r); } // clay roofs of the landmarks, which carry only a plain colour
vec3 debu(vec3 a, float n, vec2 p){ return uAbu < .01 ? a : mix(a, vec3(.29, .28, .27) * (.85 + .3 * vn(p * .8)), uAbu * smoothstep(.15, .7, n) * (.72 + .28 * vn(p * .21))); } // volcanic ash on whatever faces up
float mega(vec2 p){ return uAwan < .01 ? 1. : 1. - uAwan * smoothstep(.48, .74, vn(p * .0012 + uTime * vec2(.0045, .002))); }
vec3 akhir(vec3 c, float d){ c = mix(c, uFog, 1. - exp(-pow(d * uFogD, 1.6))); c *= uExp; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
`;

/** Damage in the vertex shaders: the texture holds collapse, burning, fallen plants and power cuts for every spot of the map. */
const V_RUSAK = /* glsl */`
uniform float uRusak, uTime; uniform highp sampler2D uRusT; uniform vec3 uRusB, uGetar; uniform vec4 uRebah[6];
float hx(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec4 rusakDi(vec2 p){ return texelFetch(uRusT, ivec2((p - uRusB.xy) * uRusB.z), 0); }
// Damage of the building this vertex belongs to: at a party wall the cell may hold the neighbour, so the cells around are asked too
vec4 rusakB(vec2 p, float S){ ivec2 i = ivec2((p - uRusB.xy) * uRusB.z); vec4 o = texelFetch(uRusT, i, 0); int s = int(S + .5), k = 1 + s % 63; float q = 0.; for (int n = 0; n < 9; n++) { vec4 t = n == 0 ? o : texelFetch(uRusT, i + ivec2(n % 3 == 0 ? 0 : n % 3 == 1 ? 1 : -1, n / 3 == 0 ? 0 : n / 3 == 1 ? 1 : -1), 0); int c = int(t.a * 255. + .5) & 63; if (s == 0 || c == 0 || c == k) q = max(q, t.r); if (s > 0 && c == k) break; } return vec4(q, o.g, o.b, step(.5, o.a)); }
vec3 runtuh(vec3 w, float q){ float t = w.y; if (q < .02 || t < .05) return w; float a = hx(floor(w.xz * 2.)), b = hx(floor(w.zx * 2.) + t), k = smoothstep(.42, .95, q); w.y = t * mix(1., .08 + .2 * a, k) + (b - .5) * min(t, 6.) * .45 * q * (1. - k * .4); w.xz += (vec2(a, b) - .5) * min(t * .5, 5.) * q; return w; }
`;

const V_KOTA = /* glsl */`
precision highp float; precision highp int;
in vec4 aPos; in vec4 aCol; in vec4 aLook; uniform mat4 modelMatrix, modelViewMatrix, viewMatrix, projectionMatrix, uShM; uniform float uAwan;
out vec3 vV, vC, vS, vW, vN; out vec4 vR; out float vU, vAo, vA; flat out vec3 vK;${V_RUSAK}
void main(){ vec4 p = vec4(aPos.xyz, 1.), v = modelViewMatrix * p, w = modelMatrix * p; vR = vec4(0., 0., 0., 1.); vN = (aLook.yzw - 1.) / 127. - 1.; // only kinds from 30 on carry a normal
  if (uRusak > .5) { vec4 r = rusakB(w.xz, aLook.x > 29.5 ? 0. : aLook.z); vR.xyz = r.xyw; w.xyz = runtuh(w.xyz, r.r); w.xz += uGetar.xy * min(w.y, 60.) * sin(uTime * uGetar.z + hx(floor(w.xz * .06)) * 6.28); if (r.r > .995) w.y = -80.; v = viewMatrix * w; } // a crater swallows it: under the ground, where the bowl hides it
  vV = v.xyz; vW = w.xyz; vC = aCol.rgb; vAo = aCol.a; vK = aLook.xyz; vA = aLook.w / 255.; vU = (aPos.w < 0. ? aPos.w + 65536. : aPos.w) * .05; vS = (uShM * w).xyz; gl_Position = projectionMatrix * v; }`;

/** Normal and look of curved parts, terrain and temple stone, shared by the near and the far shader. */
const G_HALUS = /* glsl */`
vec3 normalK(vec3 datar, vec3 n, float k){ if (k < 29.5) return datar; n = normalize(n); return dot(n, datar) < 0. ? -n : n; }
// Hillside: grass and scrub on gentle ground, bare soil between, rock where it is steep
vec3 lereng(vec3 a, inout vec3 N, vec3 w, float d){ a = hijau(a); float dekat = 1. - smoothstep(120., 900., d), n1 = vn(w.xz * .045), n2 = vn(w.xz * .31 + 3.), n3 = mix(.5, vn(w.xz * 1.9), dekat), n4 = mix(.5, vn(w.xz * 7.3), 1. - smoothstep(40., 220., d)), t = 1. - N.y, terang = dot(a, vec3(.33));
  float rumput = clamp((a.g - max(a.r * 1.02, a.b)) * 22., 0., 1.); vec3 tn = mix(vec3(.15, .105, .062), vec3(.2, .16, .1), n2) * mix(.8, 1.2, n4); vec3 o = a * mix(.62, 1.3, n1 * .35 + n2 * .35 + n3 * .3) * mix(.8, 1.2, n4); o = mix(o, tn, rumput * smoothstep(.56, .8, n2 * .6 + n1 * .4) * .5);
  float lapis = vn(vec2(dot(w.xz, vec2(.09, .07)), w.y * .62 + n1 * 3.)); vec3 batu = mix(vec3(.13, .12, .1), vec3(.29, .27, .235), lapis) * mix(.7, 1.25, n3) * clamp(terang * 5.5, .45, 1.25); float k = smoothstep(.2, .42, t + (n2 - .5) * .2); o = mix(o, batu, k);
  float g = dekat * mix(.35, .9, k); N = normalize(N + vec3(vn(w.xz * 1.1 + 7.) - .5, 0., vn(w.zx * 1.1 + 19.) - .5) * g + vec3(vn(w.xz * 4.7) - .5, 0., vn(w.zx * 4.7 + 5.) - .5) * g * .6); return o; }
// Andesite blocks in courses, with joints, stains and pale lichen
vec3 batuan(vec3 a, inout vec3 N, vec3 w, float d){ bool atas = abs(N.y) > .7; vec2 q = atas ? w.xz : vec2(dot(w.xz, normalize(vec2(-N.z, N.x) + 1e-4)), w.y); q *= vec2(1. / .62, 1. / .31); float b = floor(q.y); q.x += .5 * mod(b, 2.) + h1(b) * .3; float c = floor(q.x), r = h2(vec2(c, b)), f = max(fwidth(q.x), fwidth(q.y)), near = 1. - smoothstep(.18, .6, f); a = mix(a, dot(a, vec3(.3, .55, .15)) * vec3(1.02, 1., .95), .62) * .94; vec2 e = min(fract(q), 1. - fract(q)) * vec2(2., 1.);
  a *= mix(1., .74 + .5 * r, near * .8) * mix(.72, 1.2, vn(w.xz * .7 + w.y * .9)) * mix(.88, 1.12, vn(w.xz * 5. + w.y * 6.)); a = mix(a, a * .42, (1. - smoothstep(.02, .09 + f, min(e.x, e.y))) * near * .85); a = mix(a, vec3(.27, .27, .2), .4 * smoothstep(.66, .9, vn(w.xz * 1.6 + w.y * 1.2 + 40.))); a = mix(a, vec3(.045, .045, .04), .5 * smoothstep(.55, .9, vn(vec2(w.x + w.z, w.y * .3) * .8 + 11.)));
  N = normalize(N + (vec3(h2(vec2(b, c + 3.)), h2(vec2(c, b + 7.)), h2(vec2(c + 5., b))) - .5) * .22 * near); return a; }
`;
const F_KOTA = /* glsl */`${SAMA}${G_HALUS}
// Direction down a slope, in small steps: far from the origin the tiniest change would shift the pattern
vec2 arah(vec2 n){ return normalize(floor(n / (length(n) + 1e-5) * 40. + .5) + 1e-5); }
// What a window mirrors: sky with clouds above a dark line of roofs across the street
vec3 pantulan(vec3 R, float s){ vec3 c = mix(uFog, uSky * 1.3, smoothstep(0., .7, R.y)); if (R.y > .03) { vec2 q = R.xz / (R.y + .15) * 1.3; c = mix(c, uSunC * .3 + uSky * .75, smoothstep(.48, .78, vn(q) * .6 + vn(q * 2.7) * .4) * .6 * smoothstep(.03, .25, R.y)); } float g = .03 + .16 * vn(vec2(atan(R.x, R.z) * 8. + s, s)); return mix(mix(uGnd, uSky, .4) * .6, c, smoothstep(g - .015, g + .015, R.y)); }
in vec3 vV, vC, vS, vW, vN; in vec4 vR; in float vU, vAo, vA; flat in vec3 vK; out vec4 o; uniform sampler2D uTeduh; uniform vec4 uTeduhB;
float kotak(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) - smoothstep(b - w, b + w, x); }
void main(){
  vec3 n = normalize(cross(dFdx(vV), dFdy(vV))), N = normalK(normalize(n * mat3(viewMatrix)), vN, vK.x); float K = floor(vK.x + .5), rk = .5, H = vK.y * .5, S = vK.z, dist = length(vV) * uDekat, y = vW.y;
  vec3 a = lin(vC), glow = vec3(0.); float kilap = 0.; vec3 E = normalize(-vV) * mat3(viewMatrix); if (K == 30.) K = 0.; else if (K == 31.) K = 20.;
  bool dinding = abs(N.y) < .35;
  if (dinding && K >= 1. && K <= 3.) {
    float fu = max(fwidth(vU), 1e-4), fy = max(fwidth(y), 1e-4), n0 = max(1., floor(H / (K == 3. ? 3.7 : 3.3) + .45)), fh = H / n0, lv = floor(y / fh), Y = fract(y / fh), wy = fy / fh * .7;
    float bay = K == 3. ? 1.9 + mod(S, 5.) * .32 : K == 2. ? 3.6 : 2.5 + mod(S, 7.) * .22, c = floor(vU / bay), X = fract(vU / bay), wx = fu / bay * .7, near = 1. - smoothstep(.22, .75, max(wx, wy)), r = h2(vec2(c + S * 3.1, lv + S)), win, bingkai = 0.;
    vec3 pantul = mix(uSky, uFog, .55); vec3 kaca = mix(vec3(.02, .025, .027), pantul * .13, .3 + .4 * r); float T = mod(S, 5.), teras = 0.;
    if (K == 3.) { // five kinds of front: ribbon windows, curtain wall, balconies, pilasters, sun shades
      if (T < .5) { float m = kotak(fract(vU / bay * 2.), .05, .95, wx * 2.); win = kotak(Y, .3, .8, wy) * mix(.55, 1., m); a = mix(a, a * .8, kotak(Y, .8, .86, wy)); }
      else if (T < 1.5) { win = kotak(X, .035, .965, wx) * kotak(Y, .04, .97, wy); float tk = mod(S, 4.); kaca = mix(kaca, pantul * (tk < 1. ? vec3(.16, .25, .34) : tk < 2. ? vec3(.17, .27, .24) : tk < 3. ? vec3(.2, .22, .23) : vec3(.25, .2, .14)), .7) * mix(1., .5, kotak(Y, .74, 1.02, wy)) * (.8 + .4 * r); a *= .55; }
      else if (T < 2.5) { win = kotak(X, .2, .8, wx) * kotak(Y, .1, .72, wy); a = mix(a, a * .5, kotak(Y, .86, 1.02, wy)); a = mix(a, a * 1.12, kotak(Y, -.02, .07, wy)); teras = kotak(X, .06, .94, wx) * kotak(Y, .07, .32, wy); }
      else if (T < 3.5) { win = kotak(X, .22, .97, wx) * kotak(Y, .16, .84, wy); a = mix(a, a * .62, kotak(X, .17, .23, wx)); a = mix(a, a * .78, kotak(X, .23, 1., wx) * (1. - win)); }
      else { win = kotak(X, .1, .9, wx) * kotak(Y, .24, .8, wy); kaca *= mix(1., .35, kotak(Y, .66, .8, wy)); a = mix(a, a * 1.12, kotak(Y, .8, .86, wy)); a = mix(a, a * .78, kotak(Y, .18, .24, wy)); }
      if (lv < .5) { win = kotak(X, .04, .96, wx) * kotak(Y, .02, .86, wy); teras = 0.; } }
    else if (K == 2. && lv < .5) { // shop front: shutters, open shops with goods, and the sign board over them
      float m = kotak(X, .06, .94, wx) * kotak(Y, -.1, .74, wy), t = h1(c * 7. + S), papan = kotak(X, .03, .97, wx) * kotak(Y, .79, .985, wy);
      vec3 toko = t < .42 ? vec3(.24, .265, .28) * (.8 + .2 * step(.5, fract(y * 5.)) * near) : t < .8 ? mix(vec3(.07, .05, .035), vec3(.34, .24, .14), h2(vec2(floor(vU * 1.6), floor(y * 2.2) + S)) * smoothstep(.72, .3, Y)) : vec3(.035, .05, .06);
      float p = h1(c * 3. + S * 1.7); vec3 wr = p < .2 ? vec3(.5, .055, .04) : p < .36 ? vec3(.035, .14, .4) : p < .5 ? vec3(.62, .4, .035) : p < .64 ? vec3(.04, .27, .13) : p < .8 ? vec3(.52, .5, .46) : vec3(.13, .11, .1);
      wr = mix(wr, vec3(.72), .75 * kotak(X, .2, .8, wx) * kotak(Y, .85, .93, wy) * step(.35, h2(vec2(floor(vU * 3.2), S))) * near);
      a = mix(a, toko, m); a = mix(a, wr, papan); glow += uNight * (m * step(.55, t) * vec3(1., .72, .38) * .8 + papan * wr * 1.3) * step(.42, h1(c + S * 5.)); win = 0.; }
    else {
      float door = lv < .5 && K == 1. ? step(h1(c + S), .3) : 0., G = K == 2. ? mod(S, 4.) : 4.; vec3 kusen = mod(S, 3.) < 1. ? vec3(.17, .085, .04) : mod(S, 3.) < 2. ? vec3(.5, .49, .46) : vec3(.1, .11, .12);
      if (G < .5) { win = kotak(X, .08, .92, wx) * kotak(Y, .3, .78, wy) * mix(.5, 1., kotak(fract(X * 4.), .07, .93, wx * 4.)); bingkai = kotak(X, .05, .95, wx) * kotak(Y, .27, .81, wy); }
      else if (G < 1.5) { float q = h1(S * 1.3); vec3 acp = q < .3 ? vec3(.33, .05, .04) : q < .55 ? vec3(.05, .13, .3) : q < .75 ? vec3(.42, .4, .37) : vec3(.4, .27, .05); a = mix(a, acp * (.9 + .12 * step(.03, fract(vU / 1.2))), kotak(Y, .1, .92, wy)); win = 0.; }
      else if (G < 2.5) { win = kotak(X, .18, .82, wx) * kotak(Y, .06, .74, wy); a = mix(a, a * .55, kotak(Y, .86, 1.02, wy)); teras = kotak(X, .04, .96, wx) * kotak(Y, .06, .3, wy); }
      else { win = kotak(X, .27, .73, wx) * mix(kotak(Y, .3, .74, wy), kotak(Y, -.05, .7, wy), door); bingkai = kotak(X, .235, .765, wx) * mix(kotak(Y, .265, .775, wy), kotak(Y, -.05, .74, wy), door); a = mix(a, a * 1.08, kotak(X, .19, .81, wx) * kotak(Y, .8, .85, wy)); a = mix(a, a * .6, kotak(X, .2, .82, wx) * kotak(Y, .765, .8, wy)); win *= mix(.6, 1., max(door, kotak(abs(X - .5), .012, 1., wx))); }
      a = mix(a, kusen, bingkai * (1. - win) * near * .9); kaca = mix(kaca, door > .5 ? vec3(.1, .05, .025) : r > .7 ? vec3(.2, .185, .15) : kaca, .75); kaca *= mix(1., .45, kotak(Y, .64, .78, wy));
      if (lv > .5) a = mix(a, a * .72, kotak(Y, -.02, .04, wy)); if (K == 1. && mod(S, 3.) < 1.) a = mix(a, vec3(.115, .095, .08) * (.8 + .4 * h2(floor(vec2(vU * 3., y * 5.)))), 1. - smoothstep(.58, .62, y)); }
    win *= mix(.62, 1., near); a = mix(a, kaca, win); rk = mix(.5, r, near); kilap = win * (K == 3. ? T > .5 && T < 1.5 ? 1.5 : 1.1 : .7);
    if (teras > 0.) a = mix(a, mix(vec3(.05), vec3(.3, .29, .27), step(.5, h1(S * 3.7))), teras * mix(.4, .55 + .45 * step(.45, fract(vU * 5.)), near));
    glow += win * uNight * step(.76 - .1 * step(2.5, K), r) * mix(vec3(1., .67, .3), vec3(.8, .9, 1.), step(.85, h1(r * 77.))) * (.45 + .45 * r);
    if (K == 2.) glow += uNight * a * vec3(1., .62, .27) * 1.5 * exp(-y * .3); if (K != 3.) a *= mix(.52, 1., smoothstep(.1, .75, H - y)); // street light on the shop fronts; shade under the eaves
    a *= mix(1., .74, smoothstep(.5, .85, vn(vec2(vU * 1.7 + S, y * .16))) * (.4 + .6 * smoothstep(0., H, y))) * mix(.72, 1., smoothstep(0., .9, y)); // rain streaks and a dirty foot
    a *= mix(.93, 1.05, vn(vec2(vU * .35 + S, y * .3)));
  } else if (K == 4. || K == 5.) { // clay tiles or zinc: courses along the slope, weathering in patches
    float s = K == 4. ? vW.y * 4.6 : dot(vW.xz, vec2(-N.z, N.x)) * 2.4, f = fwidth(s), g = 1. - smoothstep(.25, .8, f), t = fract(s);
    a *= 1. - g * (K == 4. ? .26 * smoothstep(.55, 1., t) : .16 * abs(t - .5) * 2.); { vec2 kb = arah(N.xz) * step(.05, length(N.xz)); float v = dot(vW.xz, vec2(-kb.y, kb.x)) * (K == 4. ? 4.2 : 6.), fv = 1. - smoothstep(.2, .7, fwidth(v)); N = normalize(N + vec3(kb.x, .3, kb.y) * (K == 4. ? (t - .45) * .55 * g : 0.) + vec3(-kb.y, 0., kb.x) * sin(v * 6.28318) * fv * .3); } a *= mix(.78, 1.16, vn(vW.xz * .55 + S)) * mix(.9, 1.08, vn(vW.xz * 2.3)); if (K == 4.) a = mix(a, vec3(.075, .07, .055), .34 * smoothstep(.55, .95, vn(vW.xz * .23 + S * 2.))); kilap = K == 5. ? .25 : 0.;
  } else if (K == 6.) { vec2 q = vW.xz, m = abs(fract(q / 6. + S) - .5); float f = fwidth(q.x) + fwidth(q.y), r = 1. - clamp(f * .8, 0., 1.); a *= mix(.8, 1., h1(S * 3.1)) * mix(.9, 1.05, vn(q * .9 + S)) * mix(1., mix(.86, 1.1, vn(q * 4.7)), r); a *= 1. - .22 * smoothstep(.485, .497, max(m.x, m.y)) * r; a = mix(a, vec3(.1, .095, .082), .34 * smoothstep(.62, .9, vn(q * .11 + S * 2.) * .6 + vn(q * .5) * .4)); } // slab in 6 m bays, with stains
  else if (K == 7.) { float w = vK.y * .1, x = (vA - .5) * w, f = fwidth(x) + .02, d = step(.5, fract(vU / 8.)); a *= .9 + .2 * vn(vW.xz * 2.); if (w > 1.) a = mix(a, vec3(.6), (1. - smoothstep(.07, .07 + f, abs(x))) * d * min(1., .12 / f)); }
  else if (K == 11.) { float x = abs(vA - .5) * 3.6, f = fwidth(x); a = mix(a * (.8 + .4 * vn(vW.xz * 6.)), vec3(.2, .15, .12), step(.35, fract(vU / .65)) * step(x, 1.05) * .6); a = mix(a, vec3(.5, .47, .44), kotak(x, .5, .57, f)); }
  else if (K == 12.) { a = mix(a * .35, uSky * .3, .45); kilap = .7; glow += uNight * vec3(1., .72, .38) * step(.45, h2(floor(vec2(vW.x + vW.z, vW.y) / 2.4))) * .55; }
  else if (K == 13.) glow += a * (.12 + uNight * 2.6);
  else if (K == 9.) { vec2 q = vW.xz * .9; float e = clamp(1. - dist * .012, 0., 1.); N = normalize(vec3((vn(q + uTime * .5) - .5) * .22 * e, 1., (vn(q.yx * 1.2 - uTime * .4) - .5) * .22 * e)); a *= mix(.8, 1.1, vn(vW.xz * .3)); kilap = 1.; } // pool or fountain above the ground layers
  else if (K == 20.) { // old lime plaster: patches, streaks below the ledges, damp at the foot
    vec2 q = abs(N.y) > .5 ? vW.xz : vec2(dot(vW.xz, vec2(-N.z, N.x)), y); float p = vn(q * .55 + 3.); a *= mix(.76, 1.12, p) * mix(.88, 1.06, vn(q * 3.3)); a = mix(a, a * vec3(.5, .47, .41), smoothstep(.52, .86, vn(vec2(q.x * 1.9, q.y * .23))) * .5); if (dinding) a = mix(a, vec3(.17, .17, .12), .5 * (1. - smoothstep(0., 1.1, y)) * p); }
  else if (K == 14.) a = hijau(a) * mix(.72, 1.22, vn(vW.xz * .8 + y));
  else if (K == 32.) a = lereng(a, N, vW, dist);
  else if (K == 33.) a = batuan(a, N, vW, dist);
  else { a = hijau(a) * mix(.95, 1.04, vn(vW.xz * 1.7 + y)); float sirap = smoothstep(.045, .02, dot(a, vec3(.333))) * step(.22, abs(N.y)) * step(3., y); if (sirap > 0.) { float s = y * 4.6, f = fwidth(s); a = mix(a, vec3(.074, .073, .075) * mix(.75, 1.2, vn(vW.xz * .6)) * (1. - (1. - smoothstep(.25, .8, f)) * .24 * smoothstep(.55, 1., fract(s))), sirap * .85); } if (merahBata(a, N, y) > .5) { float s = y * 4.6, f = fwidth(s); a = mix(a, vec3(.23, .105, .068), .62) * (1. - (1. - smoothstep(.25, .8, f)) * .26 * smoothstep(.55, 1., fract(s))) * mix(.74, 1.14, vn(vW.xz * .5)); { vec2 kb = arah(N.xz); float v = dot(vW.xz, vec2(-kb.y, kb.x)) * 4.2, g = 1. - smoothstep(.25, .8, f), fv = 1. - smoothstep(.2, .7, fwidth(v)); N = normalize(N + vec3(kb.x, .3, kb.y) * (fract(s) - .45) * .5 * g + vec3(-kb.y, 0., kb.x) * sin(v * 6.28318) * fv * .28); } a = mix(a, vec3(.07, .065, .05), .3 * smoothstep(.55, .95, vn(vW.xz * .21))); } }
  if (vR.x > .02) { float q = smoothstep(.2, .85, vR.x); a = mix(a, mix(vec3(.17, .14, .11), vec3(.36, .33, .29), vn(vW.xz * 1.9 + y * 2.)), q * .85); kilap *= 1. - q; }
  if (vR.y > .02) { a = mix(a, vec3(.022, .02, .019), vR.y * (.55 + .4 * vn(vW.xz * .7 + y))); kilap *= 1. - vR.y; } glow *= 1. - clamp(max(vR.x * 1.6, vR.z), 0., 1.); a = debu(a, N.y, vW.xz);
  float nl = max(0., dot(N, uSun)) * mega(vW.xz), sh = nl > 0. ? bayang(vS + vec3(0., 0., -condong(nl))) : 0., ao = mix(vAo, 1., clamp(y * .22, 0., 1.)); if (dinding) { ao *= mix(.72, 1., clamp(y * .3, 0., 1.)); ao *= mix(mix(.42, 1., texture(uTeduh, (vW.xz + N.xz * 2.6 - uTeduhB.xy) * uTeduhB.zw).r), 1., clamp(y * .09, 0., 1.)); } // walls in narrow lanes see little sky
  if (N.y > .5) a *= 1. - uWet * .3;
  vec3 c = a * (uSunC * nl * sh + mix(uGnd, uSky, N.y * .5 + .5) * ao);
  if (kilap > 0.) { vec3 R = reflect(-E, N); R = normalize(R + vec3(rk - .5, (rk - .5) * .6, .5 - rk) * .07); float fr = .1 + .62 * pow(1. - max(0., dot(E, N)), 4.); c += kilap * (pantulan(R, vK.z) * fr + uSunC * sh * pow(max(0., dot(R, uSun)), 60.) * 1.6); }
  o = vec4(akhir(c + glow, dist), 1.);
}`;

/** Buildings from about 1.7 km away, where a window is smaller than a pixel: mean colours instead of patterns, one shadow tap. */
const F_JAUH = /* glsl */`${SAMA}${G_HALUS}
in vec3 vV, vC, vS, vW, vN; in vec4 vR; in float vU, vAo, vA; flat in vec3 vK; out vec4 o;
void main(){
  vec3 n = normalize(cross(dFdx(vV), dFdy(vV))), N = normalK(n * mat3(viewMatrix), vN, vK.x), a = lin(vC), glow = vec3(0.); float K = floor(vK.x + .5), S = vK.z, y = vW.y; bool dinding = abs(N.y) < .35;
  if (K == 32.) a = lereng(a, N, vW, length(vV) * uDekat); else if (dinding && K >= 1. && K <= 3.) { float m = K == 3. ? mod(S, 5.) > .5 && mod(S, 5.) < 1.5 ? .85 : .45 : K == 2. ? .3 : .22; a = mix(a * .9, uSky * .16 + .015, m); if (uNight > .02) glow = uNight * m * step(.74, h2(floor(vec2(vU / 3., y / 3.3)) + S)) * vec3(1., .7, .36) * .7; }
  else if (K == 4. || K == 5.) a *= .84 + .18 * h1(S); else if (K == 6.) a *= mix(.8, 1., h1(S * 3.1)) * mix(.88, 1.02, vn(vW.xz * .5 + S)); else if (K == 12.) a = mix(a * .35, uSky * .3, .45); else if (K == 13.) glow = a * (.12 + uNight * 2.6); else if (K != 7. && K != 11.) { a = hijau(a); a = mix(a, vec3(.07), .85 * smoothstep(.045, .02, dot(a, vec3(.333))) * step(.22, abs(N.y)) * step(3., y)); if (merahBata(a, N, y) > .5) a = mix(a, vec3(.2, .095, .063), .62) * mix(.8, 1.1, vn(vW.xz * .5)); }
  if (vR.x > .02) { float q = smoothstep(.2, .85, vR.x); a = mix(a, mix(vec3(.17, .14, .11), vec3(.36, .33, .29), vn(vW.xz * 1.9 + y * 2.)), q * .85); }
  if (vR.y > .02) { a = mix(a, vec3(.022, .02, .019), vR.y * (.55 + .4 * vn(vW.xz * .7 + y))); } glow *= 1. - clamp(max(vR.x * 1.6, vR.z), 0., 1.); a = debu(a, N.y, vW.xz);
  float nl = max(0., dot(N, uSun)) * mega(vW.xz), sh = 1.; if (nl > 0. && uShOn > .5 && vS.x > .002 && vS.y > .002 && vS.x < .998 && vS.y < .998 && vS.z < 1.) { vec2 b = abs(vS.xy - .5) * 2.; sh = mix(texture(uShT, vS + vec3(0., 0., -condong(nl))), 1., smoothstep(.9, 1., max(b.x, b.y))); }
  float ao = mix(vAo, 1., clamp(y * .22, 0., 1.)); if (dinding) ao *= mix(.72, 1., clamp(y * .3, 0., 1.)); if (N.y > .5) a *= 1. - uWet * .3;
  o = vec4(akhir(a * (uSunC * nl * sh + mix(uGnd, uSky, N.y * .5 + .5) * ao) + glow, length(vV) * uDekat), 1.);
}`;

const V_DASAR = V_KOTA.replace(/  if \(uRusak > \.5\) \{.*\n/, ''); // the ground stays where it is; damage shows in its colour
const F_DASAR = /* glsl */`${SAMA}
in vec3 vV, vC, vS, vW; in vec4 vR; in float vU, vAo, vA; flat in vec3 vK; out vec4 o; uniform sampler2D uTeduh; uniform vec4 uTeduhB, uSlab, uHangus[6]; uniform float uRusak; uniform highp sampler2D uRusT; uniform vec3 uRusB;
void main(){
  float K = floor(vK.x + .5), dist = length(vV) * uDekat, px = dist * .0011, alpha = 1., ses = 1.; vec2 p = vW.xz; vec3 a = lin(vC), glow = vec3(0.), E = normalize(-vV) * mat3(viewMatrix), N = vec3(0., 1., 0.); float kilap = uWet * .25;
  vec2 t = (p - uTeduhB.xy) * uTeduhB.zw; float inside = step(0., t.x) * step(0., t.y) * step(t.x, 1.) * step(t.y, 1.); float terbuka = texture(uTeduh, t).r; ses = mix(1., mix(.3, 1., terbuka), inside);
  float g1 = vn(p * .06), g2 = vn(p * .45 + 7.), g3 = px < .5 ? vn(p * 3.1) : .5;
  if (K == 8. && (p.x < uSlab.x || p.y < uSlab.y || p.x > uSlab.z || p.y > uSlab.w)) { // beyond the map: rice fields in plots
    vec2 bl = p / 540. + .8 * vec2(vn(p * .0021), vn(p * .0019 + 7.)), be = abs(fract(bl) - .5); float ar = floor(h2(floor(bl)) * 5.) * .63, lr = floor(h2(floor(bl) + 3.) * 3.); /* blocks of plots, each with its own direction and width */ vec2 q = mat2(cos(ar), sin(ar), -sin(ar), cos(ar)) * p / vec2(46. + lr * 17., 24. + lr * 6.); q.y += .5 * vn(q * .23 + 9.); q.x += h2(vec2(floor(q.y), lr)) + .45 * vn(q * .31); vec2 c = floor(q), e = abs(fract(q) - .5); float r = h2(c), f = clamp(1.25 - px * .11, 0., 1.); vec3 b = mix(r < .6 ? vec3(.072, .118, .036) : r < .86 ? vec3(.105, .132, .05) : vec3(.128, .112, .066), vec3(.088, .12, .045), .35) * mix(.88, 1.12, h2(c + 5.)) * mix(1., mix(.85, 1.12, g2), f); a = mix(vec3(.095, .135, .048), b, f) * (1. - .3 * smoothstep(.44, .49, max(e.x, e.y)) * clamp(1. - px * .15, 0., 1.)) * mix(.75, 1.2, vn(p * .0016)); a = mix(a, vec3(.045, .072, .026) * mix(.7, 1.2, g1), smoothstep(.47, .485, max(be.x, be.y) + .02 * g1 - .01) * .85); K = 99.; }
  if (K == 0.) a *= .8 + .28 * g2;
  else if (K == 16.) a *= mix(.8, 1.2, g1) * mix(.86, 1.12, g2) * mix(.9, 1.1, g3);
  else if (K == 8.) { // open spots carry grass, narrow ones paving or trodden soil
    float lega = inside > .5 ? terbuka : 1., rumput = clamp((a.g - max(a.r, a.b)) * 14. + .5, 0., 1.), k = smoothstep(.5, .78, lega * .62 + g1 * .3 + g2 * .2 + rumput * .26 - .1), kasar = clamp(1.2 - px * 1.6, 0., 1.);
    float g4 = px < .09 ? vn(p * 11.) * .6 + vn(p * 27.) * .4 : .5; float g0 = vn(p * .013 + 31.); vec3 hj = mix(mix(vec3(.052, .078, .024), vec3(.108, .122, .046), g1 * .6 + g2 * .4), vec3(.158, .142, .07), .62 * smoothstep(.46, .86, g0 * .65 + g2 * .35)) * mix(1., mix(.66, 1.26, g3 * .5 + .25), kasar) * mix(.55, 1.45, g4), tn = mix(vec3(.15, .118, .078), vec3(.205, .17, .12), g2) * mix(1., mix(.8, 1.15, g3), kasar) * mix(.86, 1.14, g4); vec2 e = abs(fract(p * vec2(1.7, 3.4) + vec2(.5 * mod(floor(p.y * 3.4), 2.), 0.)) - .5);
    vec3 pv = mix(vec3(.185, .177, .162), vec3(.23, .205, .175), g1) * mix(.82, 1.08, g2) * (1. - .22 * smoothstep(.4, .5, max(e.x, e.y)) * clamp(1. - px * 9., 0., 1.)); a = mix(mix(tn, pv, px > 1.3 ? .5 : smoothstep(.42, .6, vn(p * .09 + 17.))), hj, k); a = mix(a, hj * 1.05, rumput * .55); }
  else if (K == 7.) {
    float w = vK.y * .1, S = vK.z, one = mod(S, 2.), L = max(1., floor(S * .5)), x = (vA - .5) * w, f = max(fwidth(x), .004), fu = fwidth(vU); a *= mix(.86, 1.1, g2) * mix(.93, 1.07, g3);
    if (w > 1.) { float m = 0., lw = w / L, near = min(1., .13 / f), dash = smoothstep(-.1, .1, abs(fract(vU / 9.) - .5) - .28); dash = mix(dash, .45, clamp(fu / 5., 0., 1.));
      float q = abs(fract(x / lw + L * .5 + .5) - .5) * lw, ends = step(abs(x), w * .5 - lw * .5); m = (1. - smoothstep(.06, .06 + f, q)) * ends * dash; if (one < .5) { float mid = L > 3. ? abs(abs(x) - .13) : abs(x); m = max(m, (1. - smoothstep(.055, .055 + f, mid)) * (L > 3. ? 1. : dash)); }
      m = max(m, (1. - smoothstep(.055, .055 + f, abs(abs(x) - w * .5 + .5)))); a = mix(a, vec3(.6, .59, .55), m * near * .85 * mix(.55, 1., g2));
      float kb = smoothstep(w * .5 - .2 - f, w * .5 - .2 + f, abs(x)); a = mix(a, mix(vec3(.035), vec3(.55, .54, .5), mix(smoothstep(-.06, .06, abs(fract(vU / 1.2) - .5) - .25), .5, clamp(fu * 1.4, 0., 1.))), kb * min(1., .2 / f) * .92); // kerb stones, black and white
      float l = vU / 32., s = step(.5, fract(l * .5)) * 2. - 1.; vec2 d = vec2((fract(l) - .5) * 32., x - s * w * .42); glow += uNight * a * vec3(1., .62, .27) * 5.5 * exp(-dot(d, d) * .011); }
    else glow += uNight * a * vec3(1., .66, .32) * .7 * smoothstep(.62, .95, vn(p * .045)); }
  else if (K == 9. || K == 17.) {
    float s = K == 17. ? .05 : .22, tt = uTime * (K == 17. ? .5 : .35); vec2 q = p * s; float e = clamp(1. - px * s * .7, 0., 1.);
    vec2 d = vec2(vn(q + vec2(tt, 0.)) - vn(q * 1.3 + vec2(5., -tt)), vn(q.yx * 1.1 + vec2(tt, 9.)) - vn(q + vec2(-tt * .8, 3.))) * e; N = normalize(vec3(d.x * .3, 1., d.y * .3)); kilap = 1.; ses = mix(ses, 1., .5); if (K == 9.) a = mix(a, vec3(.03, .075, .08), .6) * mix(.75, 1.2, g1); if (K == 17.) { a = mix(a, vec3(.02, .10, .16), .45 + .25 * g1); } }
  else if (K == 18.) { float d = vU - 40.; float wob = vn(p * .016 + uTime * .02) * 20. + vn(p * .07 + 3.) * 5., f = 0.; for (int i = 0; i < 4; i++) { float k = fract(uTime * .035 + float(i) * .25), c = mix(150., -4., k) + wob * (.3 + k) - 8., w = d - c, gr = smoothstep(0., .45, k) * (1. - smoothstep(.93, 1., k)), torn = smoothstep(.46, .68, vn(p * .16 + float(i) * 7.) * .6 + vn(p * .37) * .4); f = max(f, gr * (smoothstep(-2.2, 0., w) * (1. - smoothstep(0., 3.5, w)) * .8 + .6 * torn * smoothstep(0., 2., w) * (1. - smoothstep(4., 26., w)))); }
    a = vec3(.86, .9, .9); alpha = f * smoothstep(-8., -3., d) * (1. - smoothstep(120., 150., d)) * .9; if (alpha < .01) discard; }
  else if (K == 34.) { vec2 q = vec2(p.x * .9395 + p.y * .3427, p.y * .9395 - p.x * .3427) / 7.5, m = abs(fract(q) - .5); a *= mix(.9, 1.06, h2(floor(q))) * mix(.86, 1.08, g2) * mix(.94, 1.05, g3); a *= 1. - .34 * smoothstep(.487 - px * .1, .498, max(m.x, m.y)) * clamp(1. - px * 1.6, 0., 1.); a = mix(a, vec3(.07, .068, .064), .34 * smoothstep(.66, .95, vn(p * .19 + 4.))); } // apron: concrete bays of 7.5 m with oil stains
  else if (K == 35.) { a *= mix(.86, 1.1, g2) * mix(.93, 1.07, g3); if (vK.y > 1.) { float x = (vA - .5) * vK.y, l = vK.z * 16., u = min(vU, l - vU); a = mix(a, vec3(.018), .75 * smoothstep(170., 380., u) * (1. - smoothstep(620., 1000., u)) * (1. - smoothstep(3., 11., abs(abs(x) - 3.))) * mix(.5, 1., vn(vec2(vU * .016, x * 2.2)))); a *= 1. - .1 * smoothstep(.45, .5, abs(fract(x / 7.5) - .5)); } } // runway: rubber where the wheels touch down
  else if (K == 10.) { float q = max(fwidth(p.x), fwidth(p.y)); vec2 e = abs(fract(p * 1.6) - .5); a *= mix(.9, 1.08, g2) * (1. - .14 * smoothstep(.42, .5, max(e.x, e.y)) * clamp(1. - q * 3., 0., 1.)); }
  else if (K == 11.) { float x = abs(vA - .5) * 3.4, f = fwidth(x) + .001, r = smoothstep(.49 - f, .49 + f, x) - smoothstep(.58 - f, .58 + f, x), z = smoothstep(.3, .36, fract(vU / .65)) * step(x, 1.05) * clamp(1. - fwidth(vU), 0., 1.); a *= .75 + .5 * g3; a = mix(a, vec3(.16, .13, .11), z * .55); a = mix(a, vec3(.46, .43, .4), r * min(1., .1 / f)); }
  else if (K == 15.) { float s = abs(fract(vA * 5.) - .5), f = fwidth(vA * 5.) + .001; float u = fract(vU / 1.1), fu = fwidth(vU / 1.1); alpha = mix(smoothstep(.5 - fu, .5 + fu, abs(u - .5) * 2.), .5, clamp(fu * 1.5, 0., 1.)) * .85; }
  if (uRusak > .5 && K != 9. && K != 17. && K != 18.) { vec4 r = texelFetch(uRusT, ivec2((p + (g3 - .5) * 4. - uRusB.xy) * uRusB.z), 0); float h = r.g * .8; for (int i = 0; i < 6; i++) { vec4 u = uHangus[i]; if (u.w > .01) h = max(h, u.w * (1. - smoothstep(u.z * .35, u.z, distance(p, u.xy) * (.86 + .28 * g2)))); } a = mix(a, vec3(.035, .031, .028), h * .88); glow *= 1. - max(h, step(.5, r.a)); }
  if (K != 9. && K != 17. && K != 18.) a = debu(a, 1., p); float nl = max(0., uSun.y) * mega(p), sh = bayang(vS + vec3(0., 0., -uShB)); if (K != 9. && K != 17.) a *= 1. - uWet * .42;
  vec3 c = a * (uSunC * nl * sh * mix(.86, 1., ses) + uSky * ses);
  if (kilap > 0.) { vec3 R = reflect(-E, N); float fr = .03 + .72 * pow(1. - max(0., dot(E, N)), 5.); c = mix(c, uFog * .85 + uSky * .25, fr * kilap); c += kilap * uSunC * sh * pow(max(0., dot(R, uSun)), 140.) * 1.5; }
  o = vec4(akhir(c + glow, dist), alpha);
}`;

/** A plant that the wave has passed lies on the ground, pointing away from its source; burned ones are bare. */
const V_TUMBANG = /* glsl */`
vec3 tumbang(vec3 q, vec3 o, out float g){ if (uB.w < .5) { g = 0.; return q; } vec4 r = rusakDi(o.xz); float t = r.b, h = hx(o.xz); vec2 d = vec2(cos(h * 6.28), sin(h * 6.28)); g = r.g; for (int i = 0; i < 6; i++) { vec4 u = uRebah[i]; float l = distance(o.xz, u.xy); if (u.w > .01 && l < u.z) { float k = u.w * (1.25 - l / max(u.z, 1.)); if (k > t) { t = k; d = (o.xz - u.xy) / max(l, .1); g = max(g, k - .75); } } }
  t = smoothstep(.3 + .3 * h, .62 + .3 * h, t); q *= 1. - .55 * clamp(g, 0., 1.); if (t < .01) return q; float a = t * 1.42, s = sin(a), c = cos(a), u = dot(q.xz, d); vec2 e = q.xz - d * u; float n = u * c + q.y * s; return vec3(d.x * n + e.x, max(.08, q.y * c - u * s * .5), d.y * n + e.y); }
`;
/** Colours of people by part (see sosok.js): c is the colour of the shirt, s a number from 0 to 1 that picks the rest. */
const G_ORANG = /* glsl */`
vec3 pilih(float s, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e, vec3 f){ s = fract(s) * 6.; return s < 1. ? a : s < 2. ? b : s < 3. ? c : s < 4. ? d : s < 5. ? e : f; }
vec3 warnaOrang(float k, vec3 baju, float s){
  if (k < 40.5) return baju; if (k < 41.5) return pilih(s * 7.31, vec3(.14, .17, .25), vec3(.1, .1, .11), vec3(.36, .31, .25), vec3(.24, .27, .32), vec3(.33, .22, .17), vec3(.5, .46, .4));
  if (k < 42.5) return mix(vec3(.72, .52, .39), vec3(.45, .29, .2), fract(s * 13.7)); if (k < 43.5) return mix(vec3(.075, .06, .055), vec3(.17, .12, .09), step(.8, fract(s * 5.9)));
  if (k < 44.5) return pilih(s * 3.7, vec3(.1), vec3(.86), vec3(.25, .17, .12), vec3(.12, .12, .15), vec3(.5, .48, .45), vec3(.35, .12, .1)); if (k < 45.5) return pilih(s * 9.3, vec3(.12, .13, .14), vec3(.72, .13, .1), vec3(.1, .27, .5), vec3(.88), vec3(.09, .3, .2), vec3(.93, .66, .12));
  if (k < 46.5) return pilih(s * 4.3, vec3(.13), vec3(.5, .2, .14), vec3(.16, .24, .38), vec3(.3, .33, .24), vec3(.6, .5, .36), vec3(.22, .2, .26)); if (k < 47.5) return vec3(.23, .14, .08); if (k < 48.5) return pilih(s * 8.9, vec3(.07), vec3(.9), vec3(.6, .09, .07), vec3(.12, .13, .16), vec3(.12, .25, .5), vec3(.4, .42, .44));
  if (k < 49.5) return vec3(.13, .15, .19); if (k < 50.5) return pilih(s * 6.1, vec3(.72, .5, .55), vec3(.35, .42, .33), vec3(.5, .55, .66), vec3(.82, .78, .68), vec3(.46, .3, .38), vec3(.3, .34, .42)); if (k < 51.5) return vec3(.85, .69, .29); if (k < 52.5) return vec3(.12, .56, .27);
  return pilih(s * 11.7, vec3(.85, .76, .74), vec3(.29, .36, .3), vec3(.16, .17, .22), vec3(.62, .48, .5), vec3(.78, .72, .58), vec3(.36, .42, .55)); }
`;
/** Instanced shapes: plants, animals, boats, people, vehicles. Paint (kind 19) takes the colour of the instance; a moving vehicle leans by its fourth byte. */
const V_BENDA = /* glsl */`
precision highp float; precision highp int;
in vec4 aPos; in vec4 aCol; in vec4 aLook; in vec3 iPos; in float iRot, iSc; in vec4 iCol; uniform mat4 modelMatrix, viewMatrix, projectionMatrix, uShM; uniform vec3 uQ; uniform vec4 uB; uniform vec3 uEye; uniform float uDekat;${V_RUSAK}${V_TUMBANG}${G_ORANG}
out vec3 vV, vC, vS, vN, vP; out vec2 vT; out float vY, vK, vH;
void main(){ float r = iRot * uB.x, s = sin(r), c = cos(r), k = iSc * uB.y; float rl = uB.x > .5 ? (iCol.w * 2.0079 - 1.) * .8 : 0., rs = sin(rl), rc = cos(rl); vec3 p = aPos.xyz * uB.z * k; if (rl != 0.) p.yz = vec2(p.y * rc - p.z * rs, p.y * rs + p.z * rc); vec3 q = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c), O = iPos * uQ; vK = aLook.x;
  if (uB.w > .5) { float m = p.y * .012; q.x += sin(uTime * 1.1 + O.x * .2 + p.y * .3) * m; q.z += cos(uTime * .9 + O.z * .2) * m; }
  vec3 dasar = (modelMatrix * vec4(O, 1.)).xyz; float gosong = 0.; if (uRusak > .5) q = tumbang(q, dasar, gosong);
  vec3 w = dasar + q; vY = p.y; bool cat = vK > 18.5 && vK < 35.5; vC = uB.w > .5 ? aCol.rgb * iCol.rgb * 2.0079 : cat ? iCol.rgb * 2.0079 : aCol.rgb; if (vK > 39.5) { float sd = fract(iSc * 1000. / 16. + .03); vC = warnaOrang(vK, warnaOrang(50., vec3(0.), sd * 3.3) * .8, sd); vK = vK > 47.5 && vK < 48.5 || vK > 51.5 && vK < 52.5 ? 19. : 0.; } vC *= 1. - gosong * .88; vN = normalize(vec3(q.x, (p.y - 3.2 * k) * .9 + 1.2, q.z) + 1e-4); vP = q; vT = vec2(aPos.w > 1.5 && aPos.w < 3.5 ? 1. : 0., aPos.w > 2.5 ? 1. : 0.); vH = step(.5, aLook.y + aLook.z + aLook.w); if (vH > .5) { vec3 m = (aLook.yzw - 1.) / 127. - 1.; if (rl != 0.) m.yz = vec2(m.y * rc - m.z * rs, m.y * rs + m.z * rc); vN = vec3(m.x * c + m.z * s, m.y, -m.x * s + m.z * c); }
  vS = (uShM * vec4(w, 1.)).xyz; vV = mat3(viewMatrix) * (w - uEye); gl_Position = projectionMatrix * vec4(vV, 1.);
  if (uB.w > .5 && vK > 21.5 && vK < 22.5 && fract(dot(aLook.yzw, vec3(.371, .713, .137))) < smoothstep(110., 420., distance(dasar, uEye) * uDekat)) gl_Position = vec4(2., 2., 2., 1.); } // sprays of leaves leave one by one where they are only a few pixels
`;
const F_BENDA = /* glsl */`${SAMA}
in vec3 vV, vC, vS, vN, vP; in vec2 vT; in float vY, vK, vH; out vec4 o; uniform vec4 uB;
void main(){ vec3 n = normalize(cross(dFdx(vV), dFdy(vV))), N = normalize(n * mat3(viewMatrix)), a = lin(min(vC, vec3(1.))), glow = vec3(0.); bool daun = uB.w > .5, tajuk = daun && vH > .5 && vK > 13.5; float ao = 1.;
  if (vH > .5) N = normalize(vN); else if (daun) N = normalize(mix(N, vN, .62));
  if (vK > 35.5 && vK < 36.5) { // weathered breccia: flutes down the face, beds across it, moss on the shoulders
    float d = length(vV) * uDekat, dk = 1. - smoothstep(90., 700., d), t = smoothstep(.35, .65, abs(N.x) / (abs(N.x) + abs(N.z) + 1e-3)), n1 = mix(vn(vP.xy * vec2(.55, .1)), vn(vP.zy * vec2(.55, .1) + 7.), t), n2 = mix(vn(vP.xy * vec2(.8, 1.3) + 3.), vn(vP.zy * vec2(.8, 1.3) + 13.), t), n3 = mix(vn(vP.xy * 4.1), vn(vP.zy * 4.1 + 5.), t), lapis = vn(vec2(vP.y * .55 + n1 * 1.6, vP.x * .05));
    a *= mix(1., (.5 + .5 * n1 + .35 * n2 + .3 * lapis) * mix(.78, 1.25, n3 * dk + .5 * (1. - dk)), .9); a *= 1. - .42 * smoothstep(.42, .12, n1 * .75 + n2 * .25) * (.4 + .6 * dk); a = mix(a, vec3(.075, .1, .035) * (.6 + .9 * n3), smoothstep(.42, .72, N.y + (n2 - .5) * .7) * .85); N = normalize(N + (vec3(n1, n3, n2) - .5) * vec3(1.1, .5, 1.1) * (.35 + .65 * dk)); }
  if (tajuk) { // leaves: each card holds a spray of them, the clump behind shows light and dark patches
    float far = length(vV) * uDekat, dkt = clamp(1.3 - far * .005, 0., 1.);
    if (vK > 21.5) { vec2 g = vT * 3.4, c = floor(g), f = fract(g) - .5; float r = h2(c + floor(vC.r * 90.)), w = r * 6.28, s = sin(w), k = cos(w); f = mat2(k, s, -s, k) * f; if (abs(f.x) * 2.5 + f.y * f.y * 5. > .62 || distance(vT, vec2(.5)) > .52 + r * .12) discard; a *= .7 + .5 * r; N = normalize(N + vec3(0., .35, 0.)); }
    else { float n1 = vn(vP.xz * 3.1 + vP.y * .7), n2 = vn(vP.xy * 3.7 + 5.) , n3 = vn(vP.zy * 3.3 + 9.), n = (n1 + n2 + n3) / 3.; if (abs(dot(N, normalize(vV))) < (.75 - n * 1.2) * dkt) discard; a *= mix(.86, .58, dkt) * mix(1., mix(.42, 1.1, smoothstep(.34, .64, n)), clamp(1.6 - far * .003, .3, 1.)); vec3 b = floor(vP * 7.); a *= mix(1., .55 + .9 * h2(b.xz + b.y * 17.3), dkt * .55); N = normalize(N + (vec3(n2, n1, n3) - .5) * .8 * dkt); }
    ao = mix(.45, 1.05, clamp(N.y * .5 + .5, 0., 1.)); }
  if (daun) a = hijau(a);
  a = debu(a, daun ? N.y * .8 : N.y, vec2(vY)); float nl = max(0., dot(N, uSun)), sh = bayang(vS + vec3(0., 0., -uShB * 1.6)); if (daun) nl = nl * .86 + .07; vec3 c = a * (uSunC * nl * mix(daun ? .16 : 0., 1., sh) + mix(uGnd, uSky, N.y * .5 + .5) * ao * (daun ? mix(.55, 1.1, clamp(vY * .16, 0., 1.)) : mix(.7, 1., clamp(vY, 0., 1.))));
  if (daun) ; else if (vK > 11.5 && vK < 12.5) { c = mix(c * .5, uSky * .5, .35); glow = uNight * vec3(1., .78, .5) * .35; } else if (vK > 12.5 && vK < 13.5) glow = a * (.15 + uNight * 3.); else if (vK > 20.5) { c = a * .25; glow = a * mix(2.2, 3.2, uNight); } else if (vK > 18.5) { vec3 E = normalize(-vV) * mat3(viewMatrix), R = reflect(-E, N); c += uSky * .16 * pow(1. - max(0., dot(E, N)), 3.) + uSunC * sh * pow(max(0., dot(R, uSun)), 40.) * .5; }
  o = vec4(akhir(c + glow, length(vV) * uDekat), 1.); }`;

/**
 * Walkers, runners and cyclists. iGerak = (phase of the step, gait): 0 stands, 1 walks, 2 runs, 3 rides a bicycle.
 * Joints: 1 head; 2, 3 and 4, 5 arms; 6, 7 and 8, 9 legs; 10 frame, 11 and 12 wheels, 13 crank. Lengths match TUAS and SEPEDA in sosok.js.
 */
const V_ORANG = /* glsl */`
precision highp float; precision highp int;
in vec4 aPos; in vec4 aCol; in vec4 aLook; in vec3 iPos; in float iRot, iSc; in vec4 iCol; in vec2 iGerak; uniform mat4 modelMatrix, viewMatrix, projectionMatrix, uShM; uniform vec3 uQ; uniform vec4 uB; uniform vec3 uEye;${G_ORANG}
out vec3 vV, vC, vS, vN, vP; out vec2 vT; out float vY, vK, vH;
vec2 pt(vec2 v, float a){ float s = sin(a), c = cos(a); return vec2(v.x * c - v.y * s, v.x * s + v.y * c); }
// Angles of a two-part limb from h to t: the upper part from straight down, and the bend. arah 1: knee, -1: elbow
vec2 tekuk(vec2 h, vec2 t, float a, float b, float arah){ vec2 d = t - h; float l = clamp(length(d), .05, a + b - .004), u = atan(d.x, -d.y), v = acos(clamp((a * a + l * l - b * b) / (2. * a * l), -1., 1.)), w = 3.14159 - acos(clamp((a * a + b * b - l * l) / (2. * a * b), -1., 1.)); return vec2(u + v * arah, w); }
void main(){
  float r = iRot, s = sin(r), c = cos(r), b = aPos.w, f = iGerak.x, g = iGerak.y, jalan = clamp(g, 0., 1.) * step(g, 2.5), lari = clamp(g - 1., 0., 1.) * step(g, 2.5), gowes = step(2.5, g); vec3 p = aPos.xyz * uB.z, n = (aLook.yzw - 1.) / 127. - 1.; vK = aLook.x;
  float condong = .035 * jalan + .15 * lari + .4 * gowes, naik = jalan * (.018 * cos(2. * f) - .012) + lari * (.045 * cos(2. * f + .6) + .02); vec2 PG = vec2(0., .88), geser = vec2(-.2, .06) * gowes + vec2(0., naik);
  if (b > 9.5) { vec2 o = b < 10.5 ? vec2(0.) : b < 11.5 ? vec2(-.5, .33) : b < 12.5 ? vec2(.54, .33) : vec2(-.02, .3); float a = b < 10.5 ? 0. : b < 12.5 ? -f * 2.4 : -f; p.xy = pt(p.xy - o, a) + o; n.xy = pt(n.xy, a); }
  else {
    if (b > 5.5) { float kiri = step(b, 7.5), q = f + 3.14159 * kiri, A = jalan * mix(.42, .78, lari), t = A * sin(q) + .06 * lari, w = jalan * (mix(.07, .34, lari) + mix(.95, 1.45, lari) * pow(max(0., cos(q)), 1.4)) + .02;
      if (gowes > .5) { vec2 e = vec2(-.02, .3) + .17 * vec2(cos(-f + 3.14159 * kiri), sin(-f + 3.14159 * kiri)), k = tekuk(PG + geser, e + vec2(-.06, .1), .41, .39, 1.); t = k.x; w = k.y; }
      bool betis = b == 7. || b == 9.; if (betis) { vec2 K = vec2(0., .47); float ta = p.y < .1 ? .35 * jalan * max(0., cos(q)) : 0.; p.xy = pt(p.xy - K, -w) + K; n.xy = pt(n.xy, -w); } p.xy = pt(p.xy - PG, t) + PG; n.xy = pt(n.xy, t); }
    else { if (b > 1.5) { float kiri = step(b, 3.5), q = f + 3.14159 * kiri, t = -jalan * mix(.36, .72, lari) * sin(q) + condong * .8, w = .12 + .16 * jalan + 1.25 * lari; vec2 S = vec2(0., 1.36), E = vec2(0., 1.09);
        if (gowes > .5) { vec2 k = tekuk(S - PG, pt(vec2(.34, 1.03) - PG - geser, condong), .27, .25, -1.); t = k.x; w = k.y; } if (b == 3. || b == 5.) { p.xy = pt(p.xy - E, w) + E; n.xy = pt(n.xy, w); } p.xy = pt(p.xy - S, t) + S; n.xy = pt(n.xy, t); }
      else if (b > .5) { float t = condong * .85; p.xy = pt(p.xy - vec2(0., 1.45), t) + vec2(0., 1.45); n.xy = pt(n.xy, t); }
      float k = -condong * smoothstep(-.1, .2, p.y - PG.y); p.xy = pt(p.xy - PG, k) + PG; n.xy = pt(n.xy, k); p.z += sin(f) * .012 * jalan; }
    p.xy += geser; }
  p *= iSc; vec3 q = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); vec3 w = iPos + q; vN = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c);
  vC = vK > 39.5 ? warnaOrang(vK, iCol.rgb * 2.0079, iCol.w) : aCol.rgb; vK = vK > 44.5 && vK < 45.5 && b > 9.5 ? 19. : 0.; vY = p.y; vP = q; vT = vec2(0.); vH = 1.; vS = (uShM * vec4(w, 1.)).xyz; vV = mat3(viewMatrix) * (w - uEye); gl_Position = projectionMatrix * vec4(vV, 1.); }`;

const V_BAYANG = `precision highp float; precision highp int; in vec4 aPos, aLook; uniform mat4 modelMatrix, viewMatrix, modelViewMatrix, projectionMatrix;${V_RUSAK} void main(){ if (uRusak > .5) { vec4 w = modelMatrix * vec4(aPos.xyz, 1.); float q = rusakB(w.xz, aLook.x > 29.5 ? 0. : aLook.z).r; w.xyz = runtuh(w.xyz, q); if (q > .995) w.y = -80.; gl_Position = projectionMatrix * viewMatrix * w; } else gl_Position = projectionMatrix * modelViewMatrix * vec4(aPos.xyz, 1.); }`;
const V_BAYANG_BENDA = `precision highp float; precision highp int; in vec4 aPos; in vec3 iPos; in float iRot, iSc; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 uQ; uniform vec4 uB;${V_RUSAK}${V_TUMBANG} void main(){ float r = iRot * uB.x, s = sin(r), c = cos(r), g = 0.; vec3 p = aPos.xyz * uB.z * iSc * uB.y, o = (modelMatrix * vec4(iPos * uQ, 1.)).xyz, q = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); if (uRusak > .5) q = tumbang(q, o, g); vec3 w = o + q; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const F_BAYANG = 'precision mediump float; out vec4 o; void main(){ o = vec4(1.); }';

const V_LANGIT = `precision highp float; in vec3 position; uniform mat4 uInv; out vec3 vD; void main(){ vec4 a = uInv * vec4(position.xy, 1., 1.); vD = a.xyz / a.w; gl_Position = vec4(position.xy, 1., 1.); }`;
const F_LANGIT = /* glsl */`${SAMA}
in vec3 vD; out vec4 o; uniform vec3 uZen, uBulan; uniform float uFase;
void main(){ vec3 d = normalize(vD); float h = clamp(d.y, 0., 1.); vec3 c = mix(uFog, uZen, pow(h, .55)); float s = max(0., dot(d, uSun)); c += uSunC * (pow(s, 900.) * 6. + pow(s, 12.) * .07) * (1. - uNight); if (d.y > .02) { vec2 q = d.xz / (d.y + .12) * 1.4 + uTime * .002; float k = vn(q) * .55 + vn(q * 2.3) * .3 + vn(q * 5.1) * .15; c = mix(c, uSunC * .32 + uSky * .75, smoothstep(.5, .8, k) * .6 * smoothstep(.02, .25, d.y)); } if (uNight > .05 && uBulan.y > .02) { float m = dot(d, uBulan); if (m > .99984) { vec3 r = normalize(cross(uBulan, vec3(0., 1., 0.))), u = cross(r, uBulan); vec2 q = vec2(dot(d, r), dot(d, u)) / .0179; float z = sqrt(max(0., 1. - dot(q, q))), l = smoothstep(-.06, .12, q.x * sin(uFase) - z * cos(uFase)); c = mix(c, vec3(.95, .93, .86) * (.8 + .3 * vn(q * 3. + 9.)), l * uNight * .95); } c += vec3(.5, .56, .7) * pow(max(0., m), 900.) * .12 * uNight; }
  if (uNight > .2) c += step(.9975, h2(floor(d.xz / (d.y + .2) * 260.))) * uNight * .6; c = c * uExp; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }`;

/** Trees beyond half a kilometre: no leaves to cut out, one shadow tap. */
const F_TAJUK_JAUH = /* glsl */`${SAMA}
in vec3 vV, vC, vS, vN, vP; in vec2 vT; in float vY, vK, vH; out vec4 o; uniform vec4 uB;
void main(){ vec3 N = normalize(vN), a = hijau(lin(min(vC, vec3(1.)))) * mix(.62, 1.02, vn(vP.xz * 1.7 + vP.y)); float ao = mix(.45, 1.05, clamp(N.y * .5 + .5, 0., 1.)), sh = 1.; a = debu(a, N.y * .8, vec2(vY));
  if (uShOn > .5 && vS.x > .002 && vS.y > .002 && vS.x < .998 && vS.y < .998 && vS.z < 1.) { vec2 b = abs(vS.xy - .5) * 2.; sh = mix(texture(uShT, vS + vec3(0., 0., -uShB * 1.6)), 1., smoothstep(.9, 1., max(b.x, b.y))); }
  o = vec4(akhir(a * (uSunC * (max(0., dot(N, uSun)) * .86 + .07) * mix(.16, 1., sh) + mix(uGnd, uSky, N.y * .5 + .5) * ao * mix(.55, 1.1, clamp(vY * .16, 0., 1.))), length(vV) * uDekat), 1.); }`;
const buat = (vertexShader, fragmentShader, more = {}, extra = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms: { ...U, ...extra }, side: THREE.DoubleSide, ...more });
export const MAT = {
  kota: buat(V_KOTA, F_KOTA), jauh: buat(V_KOTA, F_JAUH),
  dasar: buat(V_DASAR, F_DASAR, { depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
  dasarRapat: buat(V_DASAR, F_DASAR, { depthWrite: false }),
  langit: buat(V_LANGIT, F_LANGIT, { depthWrite: false, depthFunc: THREE.LessEqualDepth }, { uInv: { value: new THREE.Matrix4() }, uZen: { value: new THREE.Color(0.2, 0.4, 0.75) }, uBulan: { value: new THREE.Vector3(0, -1, 0) }, uFase: { value: 3.14 } }),
  bayang: buat(V_BAYANG, F_BAYANG, { colorWrite: false }),
};
export const uEye = { value: new THREE.Vector3() };
/** Material pair of one kind of instanced shape. q: metres per unit of iPos; rot, scale: units of iRot and iSc; unit: metres per unit of aPos. */
export function bahanBenda({ q = [1, 1, 1], rot = 1, skala = 1, unit = 1, daun = false }) {
  const e = { uQ: { value: new THREE.Vector3(...q) }, uB: { value: new THREE.Vector4(rot, skala, unit, daun ? 1 : 0) }, uEye };
  return { gambar: buat(V_BENDA, F_BENDA, {}, e), jauh: daun ? buat(V_BENDA, F_TAJUK_JAUH, {}, e) : null, bayang: buat(V_BAYANG_BENDA, F_BAYANG, { colorWrite: false }, e) };
}

/** Aircraft: one matrix per mesh, glossy paint that mirrors the sky, lamps that blink. Same light and haze as the city. */
const V_PESAWAT = 'precision highp float; precision highp int; in vec4 aPos, aCol, aLook; uniform mat4 modelMatrix, viewMatrix, projectionMatrix, uShM; uniform vec3 uEye; out vec3 vV, vC, vS, vN, vP; out float vK; void main(){ vP = aPos.xyz * .002; vec4 w = modelMatrix * vec4(vP, 1.); vN = mat3(modelMatrix) * ((aLook.yzw - 1.) / 127. - 1.); vC = aCol.rgb; vK = aLook.x; vS = (uShM * w).xyz; vV = mat3(viewMatrix) * (w.xyz - uEye); gl_Position = projectionMatrix * vec4(vV, 1.); }';
const F_PESAWAT = /* glsl */`${SAMA}
in vec3 vV, vC, vS, vN, vP; in float vK; out vec4 o; uniform float uLampu; uniform vec4 uCat; uniform vec3 uEkor, uGaris;
void main(){ vec3 N = normalize(vN), a = lin(vC), glow = vec3(0.), E = normalize(-vV) * mat3(viewMatrix), R = reflect(-E, N); float nl = max(0., dot(N, uSun)), sh = nl > 0. ? bayang(vS + vec3(0., 0., -uShB * 2.)) : 0., fr = .04 + .5 * pow(1. - max(0., dot(E, N)), 4.), k = floor(vK + .5), t = fract(uTime * .9), far = length(vV) * uDekat;
  if (k == 63.) { float h = vP.y - uCat.y, e = max(fwidth(h), .01), x = vP.x - uCat.x - h * uCat.z, ex = max(fwidth(x), .01); a = mix(mix(lin(vec3(.79, .8, .81)), uGaris, smoothstep(-e, e, h + uCat.w + .24)), a, smoothstep(-e, e, h + uCat.w)); a = mix(uEkor, mix(uGaris, a, smoothstep(-ex, ex, x - .5)), smoothstep(-ex, ex, x)); }
  vec3 langit = mix(uFog, uSky * 1.15, clamp(R.y * 1.4, 0., 1.)); if (R.y < 0.) langit = mix(uFog * .7, uGnd, clamp(-R.y * 3., 0., 1.)); if (k == 12.) { a = vec3(.012, .014, .017); fr = .12 + .7 * pow(1. - max(0., dot(E, N)), 3.); }
  vec3 c = a * (uSunC * nl * sh + mix(uGnd, uSky, N.y * .5 + .5)) + langit * fr + uSunC * sh * pow(max(0., dot(R, uSun)), 90.) * .8;
  float l = uLampu * (.25 + uNight) * (1. + min(6., far * .004)); if (k == 13.) glow = lin(vC) * 3. * l; else if (k == 60.) glow = vec3(4., .25, .15) * l * smoothstep(.0, .06, t) * (1. - smoothstep(.1, .3, t)) * 2.; else if (k == 61.) glow = vec3(6.) * l * step(t, .05); else if (k == 62.) glow = vec3(4., 3.8, 3.4) * l; if (k == 12. && uNight > .1) glow = vec3(1., .82, .55) * uNight * .5 * uLampu;
  o = vec4(akhir(c + glow, far), 1.); }`;
/** Birds: s = (pace, place on the path, height, colour), uB = middle and reach of the flock. */
const V_BURUNG = /* glsl */`
precision highp float; in vec4 position, s; uniform mat4 viewMatrix, projectionMatrix; uniform vec4 uB; uniform vec3 uEye; uniform float uTime, uDekat; out vec3 vW, vV; out float vN; flat out float vS;
void main(){ float t = uTime * (.13 + s.x * .05) + s.y * .9, r = uB.w * (.55 + .45 * sin(uTime * .05 + s.z * 6.)), a = t * 1.3; vec3 c = uB.xyz + vec3(cos(t) * r + s.x * 14., sin(uTime * .3 + s.z * 9.) * 5. + s.y * 9., sin(a) * r * .7 + s.z * 14.);
  vec2 v = vec2(-sin(t), .91 * cos(a)), d = normalize(v + 1e-4); float bank = clamp((v.x * -1.18 * sin(a) + v.y * cos(t)) / (dot(v, v) + .3), -1., 1.) * .55;
  float kepak = smoothstep(-.35, .25, sin(uTime * (.5 + s.x * .4) + s.y * 40.)), f = uTime * (26. + s.x * 7.) + s.y * 60., bahu = mix(.1, .12 + .72 * sin(f), kepak), siku = mix(-.06, .5 * sin(f - 1.1) - .12, kepak); // beats, then glides
  vec3 p = position.xyz; float w = abs(p.x), g = sign(p.x); if (w > .029) { float l = min(w, .15) - .03, m = max(0., w - .15); p.x = g * (.03 + cos(bahu) * l + cos(bahu + siku) * m); p.y += sin(bahu) * l + sin(bahu + siku) * m; p.z -= m * (1. - kepak) * .25; } else p.y -= .012 * sin(f) * kepak;
  p *= (.88 + .3 * s.w) * clamp(distance(c, uEye) * uDekat / 90., 1., 2.4); // a little larger far away, or they vanish between pixels
  p.xy = vec2(p.x * cos(bank) + p.y * sin(bank), p.y * cos(bank) - p.x * sin(bank)); vec3 q = c + vec3(-d.y * p.x + d.x * p.z, p.y, d.x * p.x + d.y * p.z); vW = q - uEye; vV = vW; vN = position.w; vS = s.w; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * vW, 1.); }`;
const F_BURUNG = /* glsl */`${SAMA}
in vec3 vW, vV; in float vN; flat in float vS; out vec4 o;
void main(){ vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(N, vW) > 0.) N = -N; vec3 a = vS < .62 ? vec3(.2, .22, .26) : vS < .82 ? vec3(.07, .065, .07) : vec3(.62, .6, .56); a = mix(a, a * (vS < .82 ? .42 : .8), smoothstep(1.2, 2., vN)); if (vN > 2.4) a = vec3(.3, .22, .16);
  vec3 c = a * (uSunC * max(0., dot(N, uSun)) + mix(uGnd, uSky, N.y * .5 + .5)); o = vec4(akhir(c, length(vV)), 1.); }`;
export const bahanBurung = uB => buat(V_BURUNG, F_BURUNG, {}, { uEye, uB });
export const bahanPesawat = (cat, ekor, garis) => { const w = h => ({ value: new THREE.Vector3(h >> 16 & 255, h >> 8 & 255, h & 255).divideScalar(255).multiply(new THREE.Vector3(h >> 16 & 255, h >> 8 & 255, h & 255).divideScalar(255)) }); return buat(V_PESAWAT, F_PESAWAT, {}, { uEye, uLampu: { value: 1 }, uCat: { value: cat }, uEkor: w(ekor), uGaris: w(garis) }); };

export const bahanOrang = () => buat(V_ORANG, F_BENDA, {}, { uQ: { value: new THREE.Vector3(1, 1, 1) }, uB: { value: new THREE.Vector4(1, 1, 0.001, 0) }, uEye });

const F_TAPAK = `precision highp float; in vec3 vC; in vec3 vV; out vec4 o; uniform float uNight; uniform vec4 uB; uniform float uSorot, uKuat; void main(){ vec2 p = vC.xy * 2. - 1.; if (uSorot > .5) { float a = pow(1. - vC.x, 1.6) * (1. - p.y * p.y) * uNight; o = vec4(vec3(1., .86, .6) * a * .34, 1.); } else { float a = (1. - smoothstep(.55, 1., abs(p.x))) * (1. - smoothstep(.45, 1., abs(p.y))); o = vec4(0., 0., 0., a * uKuat); } }`;
export const uKuat = { value: 0.4 };
/** Soft shadow under a vehicle, or the light of its head lamps on the road. */
const V_TAPAK = V_BENDA.replace('p = aPos.xyz * uB.z * k;', 'p = aPos.xyz * uB.z * vec3(k, 1., iCol.x * 12.75);'); // the quad is k long and as wide as its colour says
export function bahanTapak(sorot) { return buat(V_TAPAK, F_TAPAK, { transparent: true, depthWrite: false, ...(sorot ? { blending: THREE.AdditiveBlending } : {}) }, { uQ: { value: new THREE.Vector3(1, 1, 1) }, uB: { value: new THREE.Vector4(1, 1, 0.01, 0) }, uEye, uSorot: { value: sorot ? 1 : 0 }, uKuat }); }

const F_GAYA = `precision highp float; in vec2 q; out vec4 o; uniform sampler2D uC; uniform highp sampler2D uD; uniform vec4 uP; uniform float uNight; float z(vec2 p){ float d = texture(uD, p).r; return uP.z * uP.w / (uP.w - d * (uP.w - uP.z)); } void main(){ vec2 e = uP.xy * 1.2; float c = z(q), g = abs(z(q + vec2(e.x, 0.)) + z(q - vec2(e.x, 0.)) - 2. * c) + abs(z(q + vec2(0., e.y)) + z(q - vec2(0., e.y)) - 2. * c), t = smoothstep(.0016, .007, g / c) * (1. - .8 * smoothstep(1.15, 3., c / z(vec2(.5)))); vec3 a = texture(uC, q).rgb; float l = dot(a, vec3(.3, .59, .11)), b = (floor(l * 5.) + smoothstep(.35, .65, fract(l * 5.))) / 5.; a = mix(vec3(l), a, .82) * (b + .04) / (l + .04); a = mix(a, mix(vec3(.98, .95, .87), vec3(.1, .12, .25), uNight), .16); o = vec4(mix(a, mix(vec3(.1, .13, .32), vec3(.75, .78, .95), uNight * .6), t * .85), 1.); }`;
export const bahanGaya = () => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: 'in vec3 position; out vec2 q; void main(){ q = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: F_GAYA, uniforms: { uC: { value: null }, uD: { value: null }, uP: { value: new THREE.Vector4() }, uNight: U.uNight } });

/** Modelled actors: skinned if `kulit`, relief from a tangent-space map, the same sun, shadows, haze and tone curve as the city. */
const V_AKTOR = kulit => /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
in vec3 position, normal; in vec4 tangent; in vec2 uv; ${kulit ? 'in vec4 skinIndex, skinWeight; uniform mat4 bindMatrix, bindMatrixInverse; uniform sampler2D boneTexture; mat4 tulang(float i){ int w = textureSize(boneTexture, 0).x, j = int(i) * 4, x = j % w, y = j / w; return mat4(texelFetch(boneTexture, ivec2(x, y), 0), texelFetch(boneTexture, ivec2(x + 1, y), 0), texelFetch(boneTexture, ivec2(x + 2, y), 0), texelFetch(boneTexture, ivec2(x + 3, y), 0)); }' : ''}
uniform mat4 modelMatrix, viewMatrix, projectionMatrix, uShM; uniform vec3 uEye; uniform float uBias; out vec3 vV, vS, vW, vN, vT, vB; out vec2 vU;
void main(){ mat4 m = modelMatrix; ${kulit ? 'm = modelMatrix * bindMatrixInverse * (tulang(skinIndex.x) * skinWeight.x + tulang(skinIndex.y) * skinWeight.y + tulang(skinIndex.z) * skinWeight.z + tulang(skinIndex.w) * skinWeight.w) * bindMatrix;' : ''}
  vec4 w = m * vec4(position, 1.); vN = normalize(mat3(m) * normal); vT = normalize(mat3(m) * tangent.xyz); vB = cross(vN, vT) * tangent.w; vW = w.xyz; vU = uv; vS = (uShM * vec4(w.xyz + vN * uBias, 1.)).xyz; vV = w.xyz - uEye; gl_Position = projectionMatrix * viewMatrix * w; }`;
const F_AKTOR = /* glsl */`${SAMA}
in vec3 vV, vS, vW, vN, vT, vB; in vec2 vU; out vec4 o; uniform sampler2D uTW, uTN, uTO, uTE; uniform float uNyala, uLogam, uPotong; uniform vec3 uCorak;
void main(){
  if (vW.y < uPotong) discard;
  vec3 a = lin(texture(uTW, vU).rgb) * uCorak, r = texture(uTO, vU).rgb, n = texture(uTN, vU).xyz * 2. - 1., N = normalize(vT * n.x + vB * n.y + vN * n.z), G = normalize(vN), E = normalize(-vV); if (!gl_FrontFacing) { N = -N; G = -G; }
  a = debu(a, N.y, vW.xz * .2); float ao = r.r, g = clamp(r.g, .08, 1.), m = r.b * uLogam, nl = max(0., dot(N, uSun)), ne = max(.001, dot(N, E)), sh = nl > 0. ? bayang(vS + vec3(0., 0., -condong(nl))) * smoothstep(-.05, .12, dot(G, uSun)) : 0.;
  vec3 F0 = mix(vec3(.04), a, m), D = a * (1. - m), H = normalize(uSun + E); float nh = max(0., dot(N, H)), k = g * g, q = nh * nh * (k * k - 1.) + 1., kil = min(9., k * k / (3.1416 * q * q) * .25 / mix(ne * nl + .02, 1., .5 * k));
  vec3 F = F0 + (1. - F0) * pow(1. - max(0., dot(H, E)), 5.), R = reflect(-E, N), langit = mix(uGnd * .8, mix(uFog * .9, uSky * 1.15, smoothstep(.05, .7, R.y)), smoothstep(-.25, .12, R.y)), tepi = F0 + (max(vec3(1. - g), F0) - F0) * pow(1. - ne, 5.);
  vec3 c = (D + F * kil * 3.1416) * uSunC * nl * sh * mix(1., ao, .35) + D * mix(uGnd, uSky, N.y * .5 + .5) * ao * 1.5 + tepi * langit * ao * mix(1., .55, g);
  vec3 e = lin(texture(uTE, vU).rgb); c += e * uNyala * (1. + uNight * .8); if (uWet > .5) c += uSky * .22 * pow(1. - ne, 3.) * max(0., N.y + .3);
  o = vec4(akhir(c, length(vV) * uDekat), 1.); }`;
const putih = () => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; };
export function bahanAktor(asal, { kulit = false, bias = 0.4, nyala = 1.6, corak = 0xffffff, logam = 1 } = {}) {
  return buat(V_AKTOR(kulit), F_AKTOR, { side: THREE.FrontSide }, { uEye, uTW: { value: asal.map }, uTN: { value: asal.normalMap }, uTO: { value: asal.roughnessMap }, uTE: { value: asal.emissiveMap || putih() }, uNyala: { value: nyala }, uLogam: { value: logam }, uCorak: { value: new THREE.Color(corak) }, uBias: { value: bias }, uPotong: { value: -1e6 } });
}

/** Open sea for the scene in which the kaiju rises (ringan/src/laut.js). uRaga: place, girth and swell over the body; uRiak: height and reach of the rings around it. */
const OMBAK = /* glsl */`
uniform vec4 uRaga; uniform vec2 uRiak;
float gel(vec2 p, vec2 d, float l, float a, float j){ return a * sin(dot(d, p) * 6.2832 / l + uTime * sqrt(61.6 / l) + a) * smoothstep(l * 60., l * 14., j); }
float tinggiAir(vec2 p, float j){ vec2 q = p - uRaga.xy; float r = length(q);
  return gel(p, vec2(.36, .93), 270., 2.1, j) + gel(p, vec2(-.52, .85), 151., 1.3, j) + gel(p, vec2(.88, .47), 83., .8, j) + gel(p, vec2(-.1, .99), 41., .42, j) + gel(p, vec2(.7, -.71), 23., .24, j) + gel(p, vec2(-.94, .34), 11., .1, j) + uRaga.w * exp(-r * r / (uRaga.z * uRaga.z * 1.4)) + uRiak.x * sin(r * 6.2832 / (uRaga.z * .62) - uTime * 3.4) * exp(-r / uRiak.y); }`;
export const bahanLaut = extra => buat(/* glsl */`precision highp float; in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix, uShM; uniform vec3 uEye; uniform float uTime; out vec3 vV, vS; out vec2 vP; out float vJ;${OMBAK}
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xz; vJ = distance(w.xyz, uEye); w.y += tinggiAir(w.xz, max(vJ, length(position.xz) * 6.)); vS = (uShM * vec4(w.xyz, 1.)).xyz; vV = w.xyz - uEye; gl_Position = projectionMatrix * viewMatrix * w; }`, /* glsl */`${SAMA}${OMBAK}
in vec3 vV, vS; in vec2 vP; in float vJ; out vec4 o;
void main(){
  float e = .35 + vJ * .0016, h = tinggiAir(vP, vJ), r = distance(vP, uRaga.xy) / uRaga.z, b = vn(vP * .55 + uTime * .5) + .5 * vn(vP * 1.7 - uTime * .7); vec3 N = normalize(vec3(h - tinggiAir(vP + vec2(e, 0.), vJ), e, h - tinggiAir(vP + vec2(0., e), vJ))); N = normalize(N + vec3(vn(vP * .9 + uTime) - .5, 0., vn(vP * .9 - uTime + 9.) - .5) * .5 * exp(-vJ / 700.));
  vec3 E = normalize(-vV), R = reflect(-E, N); R.y = abs(R.y); float sh = bayang(vS), F = .02 + .75 * pow(1. - max(0., dot(N, E)), 5.);
  vec3 langit = mix(uFog, uSky * 1.1, smoothstep(.0, .55, R.y)), c = vec3(.012, .062, .075) * (uSky + uSunC * max(0., uSun.y) * mix(.45, 1., sh)) + vec3(.02, .17, .15) * smoothstep(.4, 4.5, h) * uSunC * .35 * sh; c = mix(c, langit, F) + uSunC * sh * pow(max(0., dot(R, uSun)), 260.) * 2.4;
  float puncak = smoothstep(2.1, 4.2, h + b * 1.1) * .55, tubuh = smoothstep(2.1, .55, r + (b - .75) * .9) * uRiak.x * .6 + smoothstep(.75, 1., sin(r * 10. - uTime * 3.4 + b * 2.)) * smoothstep(4.5, 1., r) * uRiak.x * .22, buih = clamp(max(puncak, tubuh) * smoothstep(.35, .95, b), 0., .95);
  c = mix(c, vec3(.78, .84, .86) * (uSunC * max(.15, dot(N, uSun)) * sh + uSky * .9), buih); o = vec4(akhir(c, vJ * uDekat), 1.); }`, { depthWrite: false }, { uEye, ...extra });

/** Noise block that repeats in every direction; one small texture for every storm. */
let derau3 = null;
function derauBlok() {
  if (derau3) return derau3; const n = 32, d = new Uint8Array(n ** 3), h = (x, y, z, s) => { let a = (x * 374761393 + y * 668265263 + z * 1103515245 + s * 974634777) | 0; a = Math.imul(a ^ a >>> 13, 1274126177); return ((a ^ a >>> 16) >>> 0) / 4294967295; }, k = v => v * v * (3 - 2 * v);
  const oktaf = (x, y, z, g) => { const f = n / g, X = x / f, Y = y / f, Z = z / f, i = X | 0, j = Y | 0, l = Z | 0, u = k(X - i), v = k(Y - j), w = k(Z - l), q = (a, b, c) => h((i + a) % g, (j + b) % g, (l + c) % g, g), m = (a, b, t) => a + (b - a) * t; return m(m(m(q(0, 0, 0), q(1, 0, 0), u), m(q(0, 1, 0), q(1, 1, 0), u), v), m(m(q(0, 0, 1), q(1, 0, 1), u), m(q(0, 1, 1), q(1, 1, 1), u), v), w); };
  for (let z = 0, i = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[i++] = 255 * (oktaf(x, y, z, 4) * 0.55 + oktaf(x, y, z, 8) * 0.3 + oktaf(x, y, z, 16) * 0.15);
  derau3 = new THREE.Data3DTexture(d, n, n, n); derau3.format = THREE.RedFormat; derau3.minFilter = derau3.magFilter = THREE.LinearFilter; derau3.wrapS = derau3.wrapT = derau3.wrapR = THREE.RepeatWrapping; derau3.unpackAlignment = 1; derau3.needsUpdate = true; return derau3;
}
/** Radius of the funnel at a height from 0 to 1, in core radii. The same in the shader below. */
export const jariPusaran = h => 0.62 + 0.75 * Math.exp(-h * 16) + 1.9 * h ** 1.7 + 3.4 * Math.max(0, (h - 0.72) / 0.28) ** 2.2;
/** Funnel of a storm as a volume of dust: marched from the front of its hull to the back, turning faster inside than outside. */
export function bahanPusaran(core, top) {
  return buat(/* glsl */`precision highp float; in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 uEye; out vec3 vL, vV; void main(){ vL = position; vec4 w = modelMatrix * vec4(position, 1.); vV = w.xyz - uEye; gl_Position = projectionMatrix * viewMatrix * w; }`, /* glsl */`${SAMA.replace('precision highp sampler2DShadow;', 'precision highp sampler2DShadow; precision highp sampler3D;')}
in vec3 vL, vV; out vec4 o; uniform sampler3D uD3; uniform vec2 uUk; uniform float uUmur, uKuat;
float jari(float h){ return .62 + .75 * exp(-h * 16.) + 1.9 * pow(h, 1.7) + 3.4 * pow(max(0., (h - .72) / .28), 2.2); }
vec2 sumbu(vec2 p, float h){ return p - vec2(sin(uUmur * .7 + h * 4.), cos(uUmur * .53 + h * 3.3)) * uUk.x * .8 * h * (1.2 - h); }
float isi(vec3 p, out vec3 d){ float h = clamp(p.y / uUk.y, 0., 1.), R = jari(h) * uUk.x; vec2 q = sumbu(p.xz, h); float r = length(q) / R; d = vec3(q / max(1., R * r), r);
  if (r > 1.25) return 0.; float a = -uUmur * mix(3.2, 1.1, clamp(r, 0., 1.)) * mix(1., .35, h) + h * 9., c = cos(a), s = sin(a); vec3 u = vec3(mat2(c, s, -s, c) * q / (uUk.x * 2.6), p.y / (uUk.x * 7.) - uUmur * .05);
  float n = texture(uD3, u).r * .62 + texture(uD3, u * vec3(2.7, 2.7, 1.9) + .37).r * .38; return clamp((1. - r) * 2.1 + (n - .5) * 4., 0., 1.) * smoothstep(1.22, .92, r) * smoothstep(0., .03, h) * smoothstep(1., .82, h); }
void main(){ vec3 D = normalize(vV), p = vL; float h = clamp(p.y / uUk.y, 0., 1.), l2 = max(1e-4, dot(D.xz, D.xz)), jalan = clamp(-2. * dot(p.xz, D.xz) / l2, 0., uUk.x * 14.); if (D.y < 0.) jalan = min(jalan, p.y / -D.y);
  const int N = 40; float T = 1., t0 = 0., acak = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); vec3 c = vec3(0.), d; float pekat = 2.8 / uUk.x;
  for (int i = 1; i < 14; i++) { float t = jalan * float(i) / 28.; p = vL + D * t; float y = clamp(p.y / uUk.y, 0., 1.); if (length(sumbu(p.xz, y)) < jari(y) * uUk.x * 1.25) break; t0 = t; } // walk to the dust first, then short steps at its surface and longer ones behind
  jalan -= t0; float awal = t0;
  for (int i = 0; i < N && T > .03; i++) { float t = awal + jalan * pow((float(i) + 1.) / float(N), 1.7), ds = t - t0; p = vL + D * (t0 + ds * acak); t0 = t; float k = isi(p, d); if (k < .01) continue; float y = p.y / uUk.y, a = 1. - exp(-k * pekat * ds), sisi = dot(d.xy, uSun.xz) * d.z, dalam = isi(p + uSun * uUk.x * .45, d);
    vec3 w = mix(vec3(.17, .12, .082), vec3(.2, .205, .22), smoothstep(0., .42, y)); c += T * a * w * (uSunC * exp(-dalam * 2.2) * (.55 + .45 * sisi) + mix(uGnd, uSky, .45 + .4 * y) * (1. - .45 * k)); T *= 1. - a; }
  float A = 1. - T; if (A < .004) discard; o = vec4(akhir(c / A, length(vV) * uDekat), A * uKuat); }`, { transparent: true, depthWrite: false, side: THREE.FrontSide }, { uEye, uD3: { value: derauBlok() }, uUk: { value: new THREE.Vector2(core, top) }, uUmur: { value: 0 }, uKuat: { value: 0 } });
}
