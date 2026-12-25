import * as THREE from 'three';

/**
 * Every material of the light engine. Four small programs draw the whole picture: the city, the flat ground, instanced
 * shapes and the sky; two more fill the shadow map. They share one set of uniforms and tone-map in place, so there is no
 * post-processing pass and the canvas always runs at its full resolution.
 */
export const U = {
  uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, uSunC: { value: new THREE.Color(1, 0.95, 0.85) }, uSky: { value: new THREE.Color(0.45, 0.55, 0.7) }, uGnd: { value: new THREE.Color(0.3, 0.27, 0.22) },
  uFog: { value: new THREE.Color(0.7, 0.78, 0.85) }, uFogD: { value: 1 / 9000 }, uNight: { value: 0 }, uTime: { value: 0 }, uWet: { value: 0 }, uExp: { value: 1 },
  uShM: { value: new THREE.Matrix4() }, uShT: { value: null }, uShOn: { value: 1 }, uShP: { value: 1 / 2048 },
  uTeduh: { value: null }, uTeduhB: { value: new THREE.Vector4(0, 0, 1, 1) }, uSlab: { value: new THREE.Vector4() },
};

const SAMA = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform mat4 viewMatrix; uniform vec3 uSun, uSunC, uSky, uGnd, uFog; uniform float uFogD, uNight, uTime, uWet, uExp, uShOn, uShP; uniform sampler2DShadow uShT;
float h1(float n){ return fract(sin(n * 91.3458) * 47453.5453); }
float h2(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float bayang(vec3 s){ // four hardware-filtered taps; light everywhere outside the map
  if (uShOn < .5 || s.x < .002 || s.y < .002 || s.x > .998 || s.y > .998 || s.z > 1.) return 1.;
  float e = uShP * .75, a = texture(uShT, vec3(s.xy + vec2(-e, -e), s.z)) + texture(uShT, vec3(s.xy + vec2(e, -e), s.z)) + texture(uShT, vec3(s.xy + vec2(-e, e), s.z)) + texture(uShT, vec3(s.xy + vec2(e, e), s.z));
  vec2 b = abs(s.xy - .5) * 2.; return mix(a * .25, 1., smoothstep(.9, 1., max(b.x, b.y))); }
vec3 lin(vec3 c){ return c * c * (c * .305306 + .682171) + c * .012523; }
vec3 hijau(vec3 a){ float k = clamp((a.g - max(a.r, a.b)) / (a.g + .001) * 2.2, 0., 1.); return mix(a, dot(a, vec3(.32, .58, .1)) * vec3(.93, 1., .56), k * .55); } // map colours for plants are purer than real leaves
vec3 akhir(vec3 c, float d){ c = mix(c, uFog, 1. - exp(-pow(d * uFogD, 1.6))); c *= uExp; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
`;

const V_KOTA = /* glsl */`
precision highp float; precision highp int;
in vec4 aPos; in vec4 aCol; in vec4 aLook; uniform mat4 modelMatrix, modelViewMatrix, projectionMatrix, uShM;
out vec3 vV, vC, vS, vW; out float vU, vAo, vA; flat out vec3 vK;
void main(){ vec4 p = vec4(aPos.xyz, 1.), v = modelViewMatrix * p, w = modelMatrix * p; vV = v.xyz; vW = w.xyz; vC = aCol.rgb; vAo = aCol.a; vK = aLook.xyz; vA = aLook.w / 255.; vU = (aPos.w < 0. ? aPos.w + 65536. : aPos.w) * .05; vS = (uShM * w).xyz; gl_Position = projectionMatrix * v; }`;

const F_KOTA = /* glsl */`${SAMA}
in vec3 vV, vC, vS, vW; in float vU, vAo, vA; flat in vec3 vK; out vec4 o;
float kotak(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) - smoothstep(b - w, b + w, x); }
void main(){
  vec3 n = normalize(cross(dFdx(vV), dFdy(vV))), N = normalize(n * mat3(viewMatrix)); float K = floor(vK.x + .5), H = vK.y * .5, S = vK.z, dist = length(vV), y = vW.y;
  vec3 a = lin(vC), glow = vec3(0.); float kilap = 0.; vec3 E = normalize(-vV) * mat3(viewMatrix);
  bool dinding = abs(N.y) < .35;
  if (dinding && K >= 1. && K <= 3.) {
    float fu = max(fwidth(vU), 1e-4), fy = max(fwidth(y), 1e-4), n0 = max(1., floor(H / (K == 3. ? 3.7 : 3.3) + .45)), fh = H / n0, lv = floor(y / fh), Y = fract(y / fh), wy = fy / fh * .7;
    float bay = K == 3. ? 1.9 + mod(S, 5.) * .32 : K == 2. ? 3.6 : 2.5 + mod(S, 7.) * .22, c = floor(vU / bay), X = fract(vU / bay), wx = fu / bay * .7, near = 1. - smoothstep(.22, .75, max(wx, wy)), r = h2(vec2(c + S * 3.1, lv + S)), win, bingkai = 0.;
    vec3 kaca = mix(vec3(.028, .036, .042), uSky * .34, .35 + .3 * r);
    if (K == 3.) { win = kotak(X, .1, .9, wx) * kotak(Y, .24, .8, wy); a = mix(a, a * .86, kotak(Y, .9, 1.1, wy)); }
    else if (K == 2. && lv < .5) { // shop front: shutters, open shops with goods, and the sign board over them
      float m = kotak(X, .06, .94, wx) * kotak(Y, -.1, .74, wy), t = h1(c * 7. + S), papan = kotak(X, .03, .97, wx) * kotak(Y, .79, .985, wy);
      vec3 toko = t < .42 ? vec3(.33, .36, .38) * (.82 + .18 * step(.5, fract(y * 5.)) * near) : t < .8 ? mix(vec3(.10, .07, .05), vec3(.42, .3, .18), h2(vec2(floor(vU * 1.6), floor(y * 2.2) + S))) : vec3(.05, .07, .08);
      float p = h1(c * 3. + S * 1.7); vec3 wr = p < .2 ? vec3(.62, .07, .05) : p < .36 ? vec3(.04, .18, .5) : p < .5 ? vec3(.78, .5, .04) : p < .64 ? vec3(.05, .34, .16) : p < .8 ? vec3(.7, .68, .62) : vec3(.16, .13, .12);
      wr = mix(wr, vec3(.85), .75 * kotak(X, .2, .8, wx) * kotak(Y, .85, .93, wy) * step(.35, h2(vec2(floor(vU * 3.2), S))) * near);
      a = mix(a, toko, m); a = mix(a, wr, papan); glow += uNight * (m * step(.42, t) * vec3(1., .72, .38) * .85 + papan * wr * 1.5) * step(.3, h1(c + S * 5.)); win = 0.; }
    else { float door = lv < .5 && K == 1. ? step(h1(c + S), .3) : 0.; win = kotak(X, .27, .73, wx) * mix(kotak(Y, .3, .74, wy), kotak(Y, -.05, .7, wy), door); bingkai = kotak(X, .22, .78, wx) * mix(kotak(Y, .25, .79, wy), kotak(Y, -.05, .75, wy), door); a = mix(a, a * 1.12 + .02, bingkai); kaca = mix(kaca, door > .5 ? vec3(.12, .06, .03) : kaca, .8); if (lv > .5) a = mix(a, a * .82, kotak(Y, -.02, .05, wy)); }
    win *= mix(.62, 1., near); a = mix(a, kaca, win); kilap = win * .5;
    glow += win * uNight * step(.62 - .2 * step(2.5, K), r) * mix(vec3(1., .67, .3), vec3(.8, .9, 1.), step(.85, h1(r * 77.))) * (.5 + .5 * r);
    a *= mix(.93, 1.05, vn(vec2(vU * .35 + S, y * .3)));
  } else if (K == 4. || K == 5.) { // clay tiles or zinc: courses along the slope, weathering in patches
    float s = K == 4. ? vW.y * 4.6 : dot(vW.xz, vec2(-N.z, N.x)) * 2.4, f = fwidth(s), g = 1. - smoothstep(.25, .8, f), t = fract(s);
    a *= 1. - g * (K == 4. ? .26 * smoothstep(.55, 1., t) : .16 * abs(t - .5) * 2.); a *= mix(.78, 1.16, vn(vW.xz * .55 + S)) * mix(.9, 1.08, vn(vW.xz * 2.3)); if (K == 4.) a = mix(a, vec3(.075, .07, .055), .34 * smoothstep(.55, .95, vn(vW.xz * .23 + S * 2.))); kilap = K == 5. ? .25 : 0.;
  } else if (K == 6.) a *= mix(.8, 1.1, vn(vW.xz * .6 + S)) * mix(.92, 1.05, vn(vW.xz * 3.));
  else if (K == 7.) { float w = vK.y * .1, x = (vA - .5) * w, f = fwidth(x) + .02, d = step(.5, fract(vU / 8.)); a *= .9 + .2 * vn(vW.xz * 2.); if (w > 1.) a = mix(a, vec3(.6), (1. - smoothstep(.07, .07 + f, abs(x))) * d * min(1., .12 / f)); }
  else if (K == 11.) { float x = abs(vA - .5) * 3.6, f = fwidth(x); a = mix(a * (.8 + .4 * vn(vW.xz * 6.)), vec3(.2, .15, .12), step(.35, fract(vU / .65)) * step(x, 1.05) * .6); a = mix(a, vec3(.5, .47, .44), kotak(x, .5, .57, f)); }
  else if (K == 12.) { a = mix(a * .35, uSky * .3, .45); kilap = .7; glow += uNight * vec3(1., .72, .38) * step(.45, h2(floor(vec2(vW.x + vW.z, vW.y) / 2.4))) * .55; }
  else if (K == 13.) glow += a * (.12 + uNight * 2.6);
  else if (K == 14.) a = hijau(a) * mix(.72, 1.22, vn(vW.xz * .8 + y));
  else a = hijau(a) * mix(.95, 1.04, vn(vW.xz * 1.7 + y));
  float nl = max(0., dot(N, uSun)), sh = nl > 0. ? bayang(vS + vec3(0., 0., -.0006 - .0012 * (1. - nl))) : 0., ao = mix(vAo, 1., clamp(y * .22, 0., 1.)); if (dinding) ao *= mix(.72, 1., clamp(y * .3, 0., 1.));
  if (N.y > .5) a *= 1. - uWet * .3;
  vec3 c = a * (uSunC * nl * sh + mix(uGnd, uSky, N.y * .5 + .5) * ao);
  if (kilap > 0.) { vec3 R = reflect(-E, N); float fr = .06 + .6 * pow(1. - max(0., dot(E, N)), 4.); c += kilap * (uSky * fr * 1.4 + uSunC * sh * pow(max(0., dot(R, uSun)), 60.) * 1.6); }
  o = vec4(akhir(c + glow, dist), 1.);
}`;

/** Buildings from about 1.7 km away, where a window is smaller than a pixel: mean colours instead of patterns, one shadow tap. */
const F_JAUH = /* glsl */`${SAMA}
in vec3 vV, vC, vS, vW; in float vU, vAo, vA; flat in vec3 vK; out vec4 o;
void main(){
  vec3 n = normalize(cross(dFdx(vV), dFdy(vV))), N = n * mat3(viewMatrix), a = lin(vC), glow = vec3(0.); float K = floor(vK.x + .5), S = vK.z, y = vW.y; bool dinding = abs(N.y) < .35;
  if (dinding && K >= 1. && K <= 3.) { float m = K == 3. ? .42 : K == 2. ? .3 : .2; a = mix(a, uSky * .17 + .02, m); if (uNight > .02) glow = uNight * m * step(.62, h2(floor(vec2(vU / 3., y / 3.3)) + S)) * vec3(1., .7, .36) * .7; }
  else if (K == 4. || K == 5.) a *= .84 + .18 * h1(S); else if (K == 6.) a *= .94; else if (K == 12.) a = mix(a * .35, uSky * .3, .45); else if (K == 13.) glow = a * (.12 + uNight * 2.6); else if (K != 7. && K != 11.) a = hijau(a);
  float nl = max(0., dot(N, uSun)), sh = 1.; if (nl > 0. && uShOn > .5 && vS.x > .002 && vS.y > .002 && vS.x < .998 && vS.y < .998 && vS.z < 1.) { vec2 b = abs(vS.xy - .5) * 2.; sh = mix(texture(uShT, vS + vec3(0., 0., -.0006 - .0012 * (1. - nl))), 1., smoothstep(.9, 1., max(b.x, b.y))); }
  float ao = mix(vAo, 1., clamp(y * .22, 0., 1.)); if (dinding) ao *= mix(.72, 1., clamp(y * .3, 0., 1.)); if (N.y > .5) a *= 1. - uWet * .3;
  o = vec4(akhir(a * (uSunC * nl * sh + mix(uGnd, uSky, N.y * .5 + .5) * ao) + glow, length(vV)), 1.);
}`;

const V_DASAR = V_KOTA;
const F_DASAR = /* glsl */`${SAMA}
in vec3 vV, vC, vS, vW; in float vU, vAo, vA; flat in vec3 vK; out vec4 o; uniform sampler2D uTeduh; uniform vec4 uTeduhB, uSlab;
void main(){
  float K = floor(vK.x + .5), dist = length(vV), px = dist * .0011, alpha = 1., ses = 1.; vec2 p = vW.xz; vec3 a = lin(vC), glow = vec3(0.), E = normalize(-vV) * mat3(viewMatrix), N = vec3(0., 1., 0.); float kilap = uWet * .25;
  vec2 t = (p - uTeduhB.xy) * uTeduhB.zw; float inside = step(0., t.x) * step(0., t.y) * step(t.x, 1.) * step(t.y, 1.); ses = mix(1., mix(.42, 1., texture(uTeduh, t).r), inside);
  float g1 = vn(p * .06), g2 = vn(p * .45 + 7.), g3 = px < .5 ? vn(p * 3.1) : .5;
  if (K == 8. && (p.x < uSlab.x || p.y < uSlab.y || p.x > uSlab.z || p.y > uSlab.w)) { // beyond the map: rice fields in plots
    vec2 q = p / vec2(62., 38.); q.x += .5 * mod(floor(q.y), 2.); q += .35 * vec2(vn(q * .31), vn(q * .27 + 9.)); vec2 c = floor(q), e = abs(fract(q) - .5); float r = h2(c), f = clamp(1.25 - px * .11, 0., 1.); vec3 b = r < .55 ? vec3(.075, .135, .035) : r < .8 ? vec3(.12, .15, .05) : vec3(.15, .12, .065); a = mix(vec3(.095, .135, .048), b, f) * (1. - .3 * smoothstep(.44, .49, max(e.x, e.y)) * clamp(1. - px * .15, 0., 1.)) * mix(.75, 1.2, vn(p * .0016)); K = 99.; }
  if (K == 0.) a *= .93 + .1 * g3;
  else if (K == 8. || K == 16.) { a *= mix(.8, 1.2, g1) * mix(.86, 1.12, g2) * mix(.9, 1.1, g3); if (K == 8.) a = mix(a, a * vec3(.74, .92, .58), smoothstep(.45, .75, vn(p * .11 + 31.)) * .6); a = hijau(a); }
  else if (K == 7.) {
    float w = vK.y * .1, S = vK.z, one = mod(S, 2.), L = max(1., floor(S * .5)), x = (vA - .5) * w, f = max(fwidth(x), .004), fu = fwidth(vU); a *= mix(.86, 1.1, g2) * mix(.93, 1.07, g3);
    if (w > 1.) { float m = 0., lw = w / L, near = min(1., .13 / f), dash = smoothstep(-.1, .1, abs(fract(vU / 9.) - .5) - .28); dash = mix(dash, .45, clamp(fu / 5., 0., 1.));
      float q = abs(fract(x / lw + L * .5 + .5) - .5) * lw, ends = step(abs(x), w * .5 - lw * .5); m = (1. - smoothstep(.06, .06 + f, q)) * ends * dash; if (one < .5) { float mid = L > 3. ? abs(abs(x) - .13) : abs(x); m = max(m, (1. - smoothstep(.055, .055 + f, mid)) * (L > 3. ? 1. : dash)); }
      m = max(m, (1. - smoothstep(.06, .06 + f, abs(abs(x) - w * .5 + .28)))); a = mix(a, vec3(.62, .61, .57), m * near * .85);
      float l = vU / 32., s = step(.5, fract(l * .5)) * 2. - 1.; vec2 d = vec2((fract(l) - .5) * 32., x - s * w * .42); glow += uNight * a * vec3(1., .62, .27) * 5.5 * exp(-dot(d, d) * .011); }
    else glow += uNight * a * vec3(1., .66, .32) * .7 * smoothstep(.62, .95, vn(p * .045)); }
  else if (K == 9. || K == 17.) {
    float s = K == 17. ? .05 : .22, tt = uTime * (K == 17. ? .5 : .35); vec2 q = p * s; float e = clamp(1. - px * s * .7, 0., 1.);
    vec2 d = vec2(vn(q + vec2(tt, 0.)) - vn(q * 1.3 + vec2(5., -tt)), vn(q.yx * 1.1 + vec2(tt, 9.)) - vn(q + vec2(-tt * .8, 3.))) * e; N = normalize(vec3(d.x * .3, 1., d.y * .3)); kilap = 1.; ses = mix(ses, 1., .5); if (K == 17.) { a = mix(a, vec3(.02, .10, .16), .45 + .25 * g1); } }
  else if (K == 18.) { float d = vU - 40.; float wob = vn(p * .016 + uTime * .02) * 20. + vn(p * .07 + 3.) * 5., f = 0.; for (int i = 0; i < 4; i++) { float k = fract(uTime * .035 + float(i) * .25), c = mix(150., -4., k) + wob * (.3 + k) - 8., w = d - c, gr = smoothstep(0., .45, k) * (1. - smoothstep(.93, 1., k)), torn = smoothstep(.46, .68, vn(p * .16 + float(i) * 7.) * .6 + vn(p * .37) * .4); f = max(f, gr * (smoothstep(-2.2, 0., w) * (1. - smoothstep(0., 3.5, w)) * .8 + .6 * torn * smoothstep(0., 2., w) * (1. - smoothstep(4., 26., w)))); }
    a = vec3(.86, .9, .9); alpha = f * smoothstep(-8., -3., d) * (1. - smoothstep(120., 150., d)) * .9; if (alpha < .01) discard; }
  else if (K == 10.) { float q = max(fwidth(p.x), fwidth(p.y)); vec2 e = abs(fract(p * 1.6) - .5); a *= mix(.9, 1.08, g2) * (1. - .14 * smoothstep(.42, .5, max(e.x, e.y)) * clamp(1. - q * 3., 0., 1.)); }
  else if (K == 11.) { float x = abs(vA - .5) * 3.4, f = fwidth(x) + .001, r = smoothstep(.49 - f, .49 + f, x) - smoothstep(.58 - f, .58 + f, x), z = smoothstep(.3, .36, fract(vU / .65)) * step(x, 1.05) * clamp(1. - fwidth(vU), 0., 1.); a *= .75 + .5 * g3; a = mix(a, vec3(.16, .13, .11), z * .55); a = mix(a, vec3(.46, .43, .4), r * min(1., .1 / f)); }
  else if (K == 15.) { float s = abs(fract(vA * 5.) - .5), f = fwidth(vA * 5.) + .001; float u = fract(vU / 1.1), fu = fwidth(vU / 1.1); alpha = mix(smoothstep(.5 - fu, .5 + fu, abs(u - .5) * 2.), .5, clamp(fu * 1.5, 0., 1.)) * .85; }
  float nl = max(0., uSun.y), sh = bayang(vS + vec3(0., 0., -.0008)); if (K != 9. && K != 17.) a *= 1. - uWet * .42;
  vec3 c = a * (uSunC * nl * sh * mix(.86, 1., ses) + uSky * ses);
  if (kilap > 0.) { vec3 R = reflect(-E, N); float fr = .03 + .72 * pow(1. - max(0., dot(E, N)), 5.); c = mix(c, uFog * .85 + uSky * .25, fr * kilap); c += kilap * uSunC * sh * pow(max(0., dot(R, uSun)), 140.) * 1.5; }
  o = vec4(akhir(c + glow, dist), alpha);
}`;

/** Instanced shapes: plants, animals, boats, people, vehicles. Paint (kind 19) takes the colour of the instance. */
const V_BENDA = /* glsl */`
precision highp float; precision highp int;
in vec4 aPos; in vec4 aCol; in vec4 aLook; in vec3 iPos; in float iRot, iSc; in vec3 iCol; uniform mat4 modelMatrix, viewMatrix, projectionMatrix, uShM; uniform vec3 uQ; uniform vec4 uB; uniform vec3 uEye; uniform float uTime;
out vec3 vV, vC, vS, vN; out float vY, vK;
void main(){ float r = iRot * uB.x, s = sin(r), c = cos(r), k = iSc * uB.y; vec3 p = aPos.xyz * uB.z * k, q = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c), O = iPos * uQ; vK = aLook.x;
  if (uB.w > .5) { float m = p.y * .012; q.x += sin(uTime * 1.1 + O.x * .2 + p.y * .3) * m; q.z += cos(uTime * .9 + O.z * .2) * m; }
  vec3 w = (modelMatrix * vec4(O, 1.)).xyz + q; vY = p.y; bool cat = vK > 18.5; vC = uB.w > .5 ? aCol.rgb * iCol * 2.0079 : cat ? iCol * 2.0079 : aCol.rgb; vN = normalize(vec3(q.x, (p.y - 3.2 * k) * .9 + 1.2, q.z) + 1e-4);
  vS = (uShM * vec4(w, 1.)).xyz; vV = mat3(viewMatrix) * (w - uEye); gl_Position = projectionMatrix * vec4(vV, 1.); }`;
const F_BENDA = /* glsl */`${SAMA}
in vec3 vV, vC, vS, vN; in float vY, vK; out vec4 o; uniform vec4 uB;
void main(){ vec3 n = normalize(cross(dFdx(vV), dFdy(vV))), N = normalize(n * mat3(viewMatrix)), a = lin(min(vC, vec3(1.))), glow = vec3(0.); bool daun = uB.w > .5; if (daun) { N = normalize(mix(N, vN, .62)); a = hijau(a); }
  float nl = max(0., dot(N, uSun)), sh = bayang(vS + vec3(0., 0., -.0012)); if (daun) nl = nl * .82 + .1; vec3 c = a * (uSunC * nl * mix(daun ? .25 : 0., 1., sh) + mix(uGnd, uSky, N.y * .5 + .5) * (daun ? mix(.55, 1.1, clamp(vY * .16, 0., 1.)) : mix(.7, 1., clamp(vY, 0., 1.))));
  if (vK > 11.5 && vK < 12.5) { c = mix(c * .5, uSky * .5, .35); glow = uNight * vec3(1., .78, .5) * .35; } else if (vK > 12.5 && vK < 13.5) glow = a * (.15 + uNight * 3.); else if (vK > 18.5) { vec3 E = normalize(-vV) * mat3(viewMatrix), R = reflect(-E, N); c += uSky * .16 * pow(1. - max(0., dot(E, N)), 3.) + uSunC * sh * pow(max(0., dot(R, uSun)), 40.) * .5; }
  o = vec4(akhir(c + glow, length(vV)), 1.); }`;

const V_BAYANG = `precision highp float; in vec4 aPos; uniform mat4 modelViewMatrix, projectionMatrix; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(aPos.xyz, 1.); }`;
const V_BAYANG_BENDA = `precision highp float; in vec4 aPos; in vec3 iPos; in float iRot, iSc; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 uQ; uniform vec4 uB; void main(){ float r = iRot * uB.x, s = sin(r), c = cos(r); vec3 p = aPos.xyz * uB.z * iSc * uB.y, w = (modelMatrix * vec4(iPos * uQ, 1.)).xyz + vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const F_BAYANG = 'precision mediump float; out vec4 o; void main(){ o = vec4(1.); }';

const V_LANGIT = `precision highp float; in vec3 position; uniform mat4 uInv; out vec3 vD; void main(){ vec4 a = uInv * vec4(position.xy, 1., 1.); vD = a.xyz / a.w; gl_Position = vec4(position.xy, 1., 1.); }`;
const F_LANGIT = /* glsl */`${SAMA}
in vec3 vD; out vec4 o; uniform vec3 uZen;
void main(){ vec3 d = normalize(vD); float h = clamp(d.y, 0., 1.); vec3 c = mix(uFog, uZen, pow(h, .55)); float s = max(0., dot(d, uSun)); c += uSunC * (pow(s, 900.) * 6. + pow(s, 12.) * .07) * (1. - uNight); if (d.y > .02) { vec2 q = d.xz / (d.y + .12) * 1.4 + uTime * .002; float k = vn(q) * .55 + vn(q * 2.3) * .3 + vn(q * 5.1) * .15; c = mix(c, uSunC * .32 + uSky * .75, smoothstep(.5, .8, k) * .6 * smoothstep(.02, .25, d.y)); } if (uNight > .2) c += step(.9975, h2(floor(d.xz / (d.y + .2) * 260.))) * uNight * .6; c = c * uExp; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }`;

const buat = (vertexShader, fragmentShader, more = {}, extra = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms: { ...U, ...extra }, side: THREE.DoubleSide, ...more });
export const MAT = {
  kota: buat(V_KOTA, F_KOTA), jauh: buat(V_KOTA, F_JAUH),
  dasar: buat(V_DASAR, F_DASAR, { depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
  dasarRapat: buat(V_DASAR, F_DASAR, { depthWrite: false }),
  langit: buat(V_LANGIT, F_LANGIT, { depthWrite: false, depthFunc: THREE.LessEqualDepth }, { uInv: { value: new THREE.Matrix4() }, uZen: { value: new THREE.Color(0.2, 0.4, 0.75) } }),
  bayang: buat(V_BAYANG, F_BAYANG, { colorWrite: false }),
};
export const uEye = { value: new THREE.Vector3() };
/** Material pair of one kind of instanced shape. q: metres per unit of iPos; rot, scale: units of iRot and iSc; unit: metres per unit of aPos. */
export function bahanBenda({ q = [1, 1, 1], rot = 1, skala = 1, unit = 1, daun = false }) {
  const e = { uQ: { value: new THREE.Vector3(...q) }, uB: { value: new THREE.Vector4(rot, skala, unit, daun ? 1 : 0) }, uEye };
  return { gambar: buat(V_BENDA, F_BENDA, {}, e), bayang: buat(V_BAYANG_BENDA, F_BAYANG, { colorWrite: false }, e) };
}

const F_TAPAK = `precision highp float; in vec3 vC; in vec3 vV; out vec4 o; uniform float uNight; uniform vec4 uB; uniform float uSorot, uKuat; void main(){ vec2 p = vC.xy * 2. - 1.; if (uSorot > .5) { float a = pow(1. - vC.x, 1.6) * (1. - p.y * p.y) * uNight; o = vec4(vec3(1., .86, .6) * a * .34, 1.); } else { float a = (1. - smoothstep(.55, 1., abs(p.x))) * (1. - smoothstep(.45, 1., abs(p.y))); o = vec4(0., 0., 0., a * uKuat); } }`;
export const uKuat = { value: 0.4 };
/** Soft shadow under a vehicle, or the light of its head lamps on the road. */
const V_TAPAK = V_BENDA.replace('p = aPos.xyz * uB.z * k,', 'p = aPos.xyz * uB.z * vec3(k, 1., iCol.x * 12.75),'); // the quad is k long and as wide as its colour says
export function bahanTapak(sorot) { return buat(V_TAPAK, F_TAPAK, { transparent: true, depthWrite: false, ...(sorot ? { blending: THREE.AdditiveBlending } : {}) }, { uQ: { value: new THREE.Vector3(1, 1, 1) }, uB: { value: new THREE.Vector4(1, 1, 0.01, 0) }, uEye, uSorot: { value: sorot ? 1 : 0 }, uKuat }); }
