/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */































































import{
Color,Vector2,Vector3 as s,Vector4 as f,MeshStandardMaterial,MeshBasicMaterial as h,ShaderMaterial as u,MeshDepthMaterial,
UniformsUtils,UniformsLib,DoubleSide,FrontSide,NormalBlending as r,LinearSRGBColorSpace,RGBADepthPacking,
}from'three';
import{GATE_RULES as b,ZOMBIES as K,RENDER as A,PALETTE as o}from'./data.js';
import{warnOnce}from'./util.js';
import{makeParticleMaterial,makeDecalMaterial}from'./fxmaterials.js';
import{makeSkyMaterial}from'./environment.js';





const t=['plus','mult','minus','div','zero','item','sprint','wall'];


const L=0.14;
const X=0.12;
const Q=0.05;
const M=0.3;
const C=0.07;
const q=0.24;
const D=0.34;
const U=0.14;
const H=0.065;





const $=A.bloom.threshold-0.05;
const F=0.3;



const O=0.15;
const e=0.38;
const G=0.42;


const k=Math.max(0,b.panel.bottom+b.panel.h-b.frame.postH);
const p=0.22;
const c=0.08;
const d=0.1;

const S=0.5*b.glyph.icon*(A.atlas.advance.M+A.atlas.advance.A+A.atlas.advance.X)+p;
const x=0.5*b.glyph.icon+c;

const Z=b.glyph,V=(S-p)*Z.pill/Z.icon+p,j=0.5*Z.pill+c;


const W=b.glyph.badgeLift;


const Y=0.6;
const z=0.04;
const i=0.75;
const B=0.56;
const J=0.32;
const I=0.24;
const w=0.09;



const l=0.5;
const _=0.35;
const ee=0.85;
const et=1.0;
const ea=0.25;
const en=0.6;




const er=0.45;
const ei=0.5;
const es=0.0;
const eo=0.84;
const ec=0.52;
const el=0.25;
const ed=0.97;
const eu=0.45;




const eh=0.6;
const em=0.06;




const ef=0.85;
const ep=0.9;
const eg=0.02;


const P=b.frame.chevron.rows;
const ev=b.frame.chevron.len;
const ey=b.frame.chevron.angle;
const eb=Math.sin(ey)*ev*0.45;
const ew=0.32;
const ek=0.4;


const ex=0.2;


const ej=0.018;
const eq=K.common.hpBar.lowPulse;
const ez=1.25;


const eE=o.material.cloth.roughness;
const eT=o.material.cloth.metalness;





function v(e){return new Color().setHex(e);}



function T(e){return Object.assign(UniformsUtils.merge([UniformsLib.fog]),e);}


const n=['emissive','emissiveIntensity','flatShading','transparent','opacity','side','depthWrite',
'depthTest','fog','blending','toneMapped','alphaTest','map','emissiveMap','polygonOffset','wireframe'];
function g(o){
if(!o)return'';
let m='';
for(let i=0;i<n.length;i++){
const t=n[i];
const e=o[t];
if(e===undefined)continue;
m+='|'+t+'='+(e!==null&&typeof e==='object'?(e.uuid||'obj'):String(e));
}
return m;
}


function a(m,o){
if(!o)return;
if(o.transparent!==undefined)m.transparent=!!o.transparent;
if(o.opacity!==undefined)m.opacity=o.opacity;
if(o.side!==undefined)m.side=o.side;
if(o.depthWrite!==undefined)m.depthWrite=!!o.depthWrite;
if(o.depthTest!==undefined)m.depthTest=!!o.depthTest;
if(o.fog!==undefined)m.fog=!!o.fog;
if(o.blending!==undefined)m.blending=o.blending;
if(o.alphaTest!==undefined)m.alphaTest=o.alphaTest;
if(o.wireframe!==undefined)m.wireframe=!!o.wireframe;
if(o.toneMapped!==undefined)m.toneMapped=!!o.toneMapped;
if(o.polygonOffset){m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-1;}
}


function E(){
try{
return typeof window!=='undefined'&&typeof window.matchMedia==='function'&&
window.matchMedia('(prefers-reduced-motion: reduce)').matches===true;
}catch(e){return false;}
}




const N=`

float grRoundBox(vec2 p, vec2 b, float r) {
vec2 q = abs(p) - b + r;
return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
`;


function m(e){return Number(e).toFixed(4);}


const y=`
float grGateFog() {
#ifdef USE_FOG
#ifdef FOG_EXP2
return 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
#else
return smoothstep(fogNear, fogFar, vFogDepth);
#endif
#else
return 0.0;
#endif
}
vec3 grGateFogColor() {
#ifdef USE_FOG
return mix(vec3(dot(fogColor, vec3(0.2126, 0.7152, 0.0722))), fogColor, ${m(_)});
#else
return vec3(0.0);
#endif
}
`;

const R=`
#ifdef USE_FOG
gl_FragColor.rgb = mix(gl_FragColor.rgb, grGateFogColor(), min(grGateFog(), ${m(l)}));
#endif
`;




const eA=`
attribute vec4 iPanel;
attribute float iScale;
uniform vec2 uHalf;
uniform vec4 uPad;
uniform vec4 uPill;
varying vec2 vP;
varying vec4 vPanel;
varying float vHalfW;
varying float vSeed;
varying vec3 vWorld;
#include <fog_pars_vertex>
void main() {
vPanel = iPanel;
float sx = max(iScale, 0.001);
float pf = step(15.5, iPanel.x);
float maxed = step(7.5, iPanel.x - 16.0 * pf);
vec3 p = position;

float ex = step(uHalf.x - 0.001, abs(p.x));
float ey = step(uHalf.y - 0.001, abs(p.y));
float top = step(0.0, p.y);
p.x += sign(p.x) * ex * uPad.x / sx;
p.y += sign(p.y) * ey * mix(uPad.y, mix(mix(uPad.z, uPad.w, maxed), uPill.w, pf), top);
vP = vec2(p.x * sx, p.y);
vHalfW = uHalf.x * sx;
#ifdef USE_INSTANCING
vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
vWorld = (modelMatrix * instanceMatrix * vec4(p, 1.0)).xyz;
vSeed = instanceMatrix[3].x * 0.37;
#else
vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
vSeed = 0.0;
#endif
gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}
`;

const eN=`
uniform vec3 uTints[8];
uniform vec3 uGold;
uniform vec3 uDark;
uniform float uOpacity;
uniform float uOpacityZero;
uniform vec2 uHalf;
uniform vec3 uCorner;
uniform float uPeak;
uniform vec4 uChev;
uniform vec3 uRim;
uniform vec3 uStripe;
uniform vec3 uRing;
uniform vec3 uBadge;
uniform vec4 uPill;
uniform vec3 uPillC;
uniform vec4 uFogK;
uniform vec3 uRoadBg;
uniform vec4 uPlate;
uniform vec4 uPlateK;
uniform float uPlateCap;
varying vec3 vWorld;
uniform float uMotion;
uniform float uTime;
varying vec2 vP;
varying vec4 vPanel;
varying float vHalfW;
varying float vSeed;
#include <fog_pars_fragment>
${y}
${N}

float grRoundBox2(vec2 p, vec2 b, float rTop, float rBot) {
float r = p.y > 0.0 ? rTop : rBot;
vec2 q = abs(p) - b + r;
return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}


float grPanelSd(vec2 p, vec2 b, int ti) {
if (ti == 2 || ti == 3 || ti == 7) return grRoundBox(p, b, uCorner.z);
if (ti == 5 || ti == 6) {
vec2 n = normalize(vec2(uPeak, b.x));
return max(grRoundBox(p, b, uCorner.z), dot(vec2(abs(p.x), p.y - b.y), n));
}
return grRoundBox2(p, b, min(uCorner.y, min(b.x, b.y)), uCorner.x);
}
float grSeg(vec2 p, vec2 a, vec2 b) {
vec2 pa = p - a, ba = b - a;
float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
return length(pa - ba * h);
}

float grChevron(vec2 p, float w, float h) {
p.x = abs(p.x);
return grSeg(p, vec2(0.0, 0.5 * h), vec2(w, -0.5 * h));
}
void main() {
float code = vPanel.x;
float pf = step(15.5, code);
float maxed = step(7.5, code - 16.0 * pf);
int ti = int(clamp(floor(code - 16.0 * pf - 8.0 * maxed + 0.5), 0.0, 7.0));
float wide = pf * maxed;
maxed -= wide;
vec3 tint = uTints[ti];
float stripeMix = clamp(vPanel.y, 0.0, 1.0);
float flash = clamp(vPanel.z, 0.0, 1.5);


float reach = step(1.5, vPanel.w);
float ring = clamp(vPanel.w - 2.0 * reach, 0.0, 1.0);
float isZero = ti == 4 ? 1.0 : 0.0;
float isItem = ti == 5 ? 1.0 : 0.0;

float gauge = (ti == 1 || ti == 2 || ti == 3 || ti == 7 || ring > 0.0005) ? 1.0 : 0.0;
float ff = grGateFog();

vec2 hb = vec2(vHalfW, uHalf.y);
float d = grPanelSd(vP, hb, ti);
float aa = max(fwidth(d), 0.0005);
float inside = 1.0 - smoothstep(-aa, aa, d);
float edge = max(-d, 0.0);
float y01 = clamp(vP.y / uHalf.y * 0.5 + 0.5, 0.0, 1.0);


vec3 col = tint * (0.85 + 0.4 * y01);
float inner = exp(-edge / uRim.y);
col += tint * inner * 0.4;

float bodyLum = dot(col, vec3(0.2126, 0.7152, 0.0722));
col *= min(1.0, uPlateK.z / max(bodyLum, 1e-3));
float alpha = mix(uOpacity, uOpacityZero, isZero) * (0.82 + 0.4 * inner);




float bgFog = 0.0;
vec3 grBg = uRoadBg;
#ifdef USE_FOG
float gH = cameraPosition.y - vWorld.y;
float dG = length(vWorld - cameraPosition) * (gH > 0.05 ? cameraPosition.y / gH : 40.0);
#ifdef FOG_EXP2
bgFog = 1.0 - exp(-fogDensity * fogDensity * dG * dG);
#else
bgFog = smoothstep(fogNear, fogFar, dG);
#endif
grBg = mix(uRoadBg, fogColor, bgFog);
#endif
float farA = mix(alpha, max(alpha, uFogK.y), smoothstep(0.0, 0.6, bgFog));
vec3 comp = max((col - (1.0 - farA) * grBg) / max(farA, 0.05), vec3(0.0));

comp *= min(1.0, uPlateK.w / max(max(comp.r, max(comp.g, comp.b)), 1e-3));
col = mix(col, comp, uFogK.z);
alpha = farA;


float plateD = grRoundBox(vP - vec2(0.0, -uPlate.x * 2.0 * uHalf.y), vec2(mix(uPlate.y, ${m(ed)}, wide) * vHalfW, uPlate.z * uHalf.y), uPlate.w);
float plate = (1.0 - smoothstep(0.0, aa, plateD)) * inside;



if (stripeMix > 0.001) {
float sdir = ti == 3 ? -1.0 : 1.0;
float sv = sin((vP.x * sdir + vP.y) * (6.2831853 / uStripe.y));
float sw = fwidth(sv) + 0.0001;
float sp = smoothstep(-sw, sw, sv);
float bandDist = uHalf.y - abs(vP.y);
float bandH = uStripe.x + uStripe.z * step(0.0, vP.y);
float band = 1.0 - smoothstep(bandH - aa, bandH + aa, bandDist);
vec3 bandCol = mix(uDark, tint * 1.35 + vec3(0.06), sp);
col = mix(col, col * 0.72, (1.0 - sp) * stripeMix * 0.35 * (1.0 - band));
col = mix(col, bandCol, band * stripeMix);
alpha = mix(alpha, 0.85, band * stripeMix);
}


if (isItem > 0.5) {
float tw = sin(vP.x * 7.0 + uTime * 1.9 * uMotion) * sin(vP.y * 7.0 - uTime * 1.4 * uMotion + vSeed);
col += tint * 0.45 * pow(max(tw, 0.0), 6.0);
}

col = mix(col, uDark, mix(uPlateK.x, ${m(ef)}, isItem) * plate);
alpha = mix(alpha, max(alpha, mix(uPlateK.y, ${m(ep)}, isItem)), plate);


if (gauge > 0.5) {
vec2 rb = vec2(vHalfW - uRing.x, uHalf.y - uRing.x - 0.5 * uRing.z);
float dR = grPanelSd(vP + vec2(0.0, 0.5 * uRing.z), rb, ti);
float rd = abs(dR) - uRing.y;
float rIn = inside * (1.0 - wide * plate);
float trackMask = (1.0 - smoothstep(-aa, aa, rd - 0.012)) * rIn;
float bandMask = (1.0 - smoothstep(-aa, aa, rd)) * rIn;
float a01 = fract(atan(vP.x, vP.y + 0.5 * uRing.z) / 6.2831853);
float af = min(fwidth(a01), 0.01) + 0.0005;
float filled = ring >= 0.999 ? 1.0 : (1.0 - smoothstep(ring - af, ring + af, a01)) * step(0.0005, ring);
float full = step(0.999, ring);


vec3 fillCol = mix(tint * 1.8, vec3(1.0), ti == 2 ? ${m(O)} : 0.5);
fillCol *= (ti == 2 ? ${m(e)} : ${m($)}) / max(dot(fillCol, vec3(0.2126, 0.7152, 0.0722)), 1e-3);


vec3 reachCol = ti == 2 ? uTints[0] : (ti == 0 ? uGold : vec3(1.0));
reachCol *= (ti == 2 ? ${m(G)} : ${m($)}) / max(dot(reachCol, vec3(0.2126, 0.7152, 0.0722)), 1e-3);

fillCol = mix(fillCol, reachCol, max(reach * (1.0 - full), ti == 0 ? maxed : 0.0));
fillCol *= 1.0 - ${m(F)} * full * (0.5 + 0.5 * sin(uTime * 6.0 * uMotion));
col = mix(col, uDark, trackMask * 0.92);
alpha = max(alpha, 0.82 * trackMask);
col = mix(col, fillCol, bandMask * filled);
alpha = mix(alpha, 1.0, bandMask * filled);

float dh = abs(a01 - ring);
float head = exp(-dh * 70.0) * (1.0 - full) * step(0.0005, ring) * (1.0 - smoothstep(-aa, aa, rd - 0.03)) * rIn;
head *= 1.0 + reach * (0.6 + 0.4 * sin(uTime * 10.0 * uMotion));
col += vec3(1.0) * head * 1.2;
alpha = max(alpha, head);
}


float nCh = (ti == 0 || ti == 2) ? 1.0 : ((ti == 1 || ti == 3) ? 2.0 : 0.0);
if (nCh > 0.5) {
vec2 cp = vP - vec2(0.0, uHalf.y - uChev.x);
if (ti >= 2) cp.y = -cp.y;
float spc = uChev.y * 1.3;
float dc = nCh > 1.5
? min(grChevron(cp - vec2(spc, 0.0), uChev.y, uChev.z), grChevron(cp + vec2(spc, 0.0), uChev.y, uChev.z))
: grChevron(cp, uChev.y, uChev.z);
dc -= 0.5 * uChev.w;
float caa = max(fwidth(dc), 0.0005);
float chev = (1.0 - smoothstep(-caa, caa, dc)) * inside;
float chevO = (1.0 - smoothstep(-caa, caa, dc - 0.45 * uChev.w)) * inside;
col = mix(col, uDark, chevO * 0.9);
col = mix(col, tint * 1.5 + vec3(0.32), chev);
alpha = max(alpha, max(0.85 * chevO, chev));
}


float rim = (1.0 - smoothstep(0.0, uRim.x, edge)) * inside * (0.7 + 0.5 * y01);
vec3 rimCol = mix(tint * 1.5 + vec3(0.28), uGold * 1.9, maxed);
col = mix(col, rimCol, rim);
alpha = max(alpha, 0.92 * rim);


float u = (vP.x * 0.55 + vP.y) / (vHalfW * 0.55 + uHalf.y);
float c = fract(uTime * 0.21 * uMotion + vSeed) * 3.4 - 1.7;
float sq = (u - c) / 0.16;
float sheen = exp(-sq * sq) * 0.16 * inside * uMotion * (1.0 - plate);
col += vec3(sheen);



float hitF = clamp(flash, 0.0, 1.0);
float flipF = clamp(flash - 1.0, 0.0, 0.5) * 2.0;
col = mix(col, tint * 1.6 + vec3(0.12), hitF * uFogK.x * inside);
col += vec3(1.0) * flipF * 0.9 * inside;
alpha = min(1.0, alpha + 0.35 * hitF * inside);

float plateLum = dot(col, vec3(0.2126, 0.7152, 0.0722));
col *= mix(1.0, min(1.0, mix(uPlateCap, ${m(eg)}, isItem) / max(plateLum, 1e-3)), plate * (1.0 - flipF));

alpha *= inside;


float halo = exp(-max(d, 0.0) / uRim.z) * (1.0 - inside);
vec3 haloCol = mix(tint * 1.3, uGold * 1.6, maxed);
float haloA = halo * (0.32 + 0.25 * hitF + 0.15 * maxed);
col = mix(haloCol, col, inside);
alpha = max(alpha, haloA);



if (maxed > 0.5 || pf > 0.5) {
vec3 bq = mix(uBadge, uPill.xyz, pf);
vec2 bp = (vP - vec2(0.0, uHalf.y + bq.z)) / (1.0 + 0.12 * hitF * maxed);
float pd = grRoundBox(bp, bq.xy, bq.y);
float paa = max(fwidth(pd), 0.0005);
float pill = 1.0 - smoothstep(-paa, paa, pd);
float prim = (1.0 - smoothstep(0.0, 0.07, max(-pd, 0.0))) * pill;
float pgrad = clamp(bp.y / bq.y * 0.5 + 0.5, 0.0, 1.0);
vec3 pillCol = mix(uDark + uGold * (0.08 + 0.1 * pgrad), uGold * 1.9, prim);
float shine = (0.75 + 0.25 * sin(uTime * 4.0 * uMotion)) * prim;
pillCol += uGold * 0.4 * shine;
pillCol = mix(pillCol, mix(uPillC * (0.8 + 0.4 * pgrad), uTints[4] * 1.2, prim), pf);
col = mix(col, pillCol, pill);
alpha = mix(alpha, 0.94, pill);
float phalo = exp(-max(pd, 0.0) / 0.08) * (1.0 - pill) * (1.0 - pf);
col = mix(col, uGold * 1.6, phalo * (1.0 - inside) * 0.8);
alpha = max(alpha, phalo * 0.5);
}

if (alpha < 0.003) discard;
gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#ifdef USE_FOG
gl_FragColor.rgb = mix(gl_FragColor.rgb, grGateFogColor(), min(ff, uFogK.w));
#endif
}
`;




const eR=`
attribute vec4 iGlyph;
attribute float iPopTime;
attribute vec3 iColor;
uniform float uTime;
uniform float uBillboard;
uniform float uPop;
uniform float uPopTime;
varying vec2 vUv;
varying vec3 vColor;
#include <fog_pars_vertex>
void main() {
vUv = vec2(mix(iGlyph.x, iGlyph.z, uv.x), mix(iGlyph.y, iGlyph.w, uv.y));
vColor = iColor;
float age = uTime - iPopTime;
float pop = 1.0;
if (iPopTime > 0.0 && age >= 0.0 && age < uPopTime) pop = 1.0 + uPop * (1.0 - age / uPopTime);
vec3 p = position * pop;
#ifdef USE_INSTANCING
mat4 im = instanceMatrix;
#else
mat4 im = mat4(1.0);
#endif
vec4 mvPosition;
if (uBillboard > 0.5) {
vec2 s = vec2(length(im[0].xyz), length(im[1].xyz));
mvPosition = modelViewMatrix * vec4(im[3].xyz, 1.0);
mvPosition.xy += p.xy * s;
} else {
mvPosition = modelViewMatrix * im * vec4(p, 1.0);
}
gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}
`;

const eI=`
uniform sampler2D uAtlas;
uniform float uHasAtlas;
uniform float uFadeKnee;
varying vec2 vUv;
varying vec3 vColor;
#include <fog_pars_fragment>
${y}
void main() {
vec4 t = uHasAtlas > 0.5 ? texture2D(uAtlas, vUv) : vec4(1.0);
float peak = max(vColor.r, max(vColor.g, vColor.b));
float a = t.a * clamp(peak / uFadeKnee, 0.0, 1.0);
if (a < 0.004) discard;
vec3 straight = t.rgb / max(t.a, 0.0001);
gl_FragColor = vec4(straight * vColor, a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
${R}
#include <premultiplied_alpha_fragment>
}
`;




const eS=`
attribute float iHp;
uniform vec2 uSize;
varying vec2 vUv;
varying float vHp;
varying vec2 vSize;
#include <fog_pars_vertex>
void main() {
vUv = uv;
vHp = iHp;
#ifdef USE_INSTANCING
mat4 im = instanceMatrix;
#else
mat4 im = mat4(1.0);
#endif
vec2 s = vec2(length(im[0].xyz), length(im[1].xyz));
vSize = uSize * s;
vec4 mvPosition = modelViewMatrix * vec4(im[3].xyz, 1.0);
mvPosition.xy += position.xy * s;
gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}
`;

const eO=`
uniform vec3 uFull;
uniform vec3 uMid;
uniform vec3 uLow;
uniform vec3 uTrack;
uniform vec3 uBorder;
uniform vec4 uBar;
uniform float uMotion;
uniform float uTime;
varying vec2 vUv;
varying float vHp;
varying vec2 vSize;
#include <fog_pars_fragment>
${N}
void main() {
if (vHp < 0.0) discard;
float hp = clamp(vHp, 0.0, 1.0);
vec2 hs = vSize * 0.5;
vec2 p = (vUv - 0.5) * vSize;
float d = grRoundBox(p, hs, hs.y);
float aa = max(fwidth(d), 0.0005);
float outer = 1.0 - smoothstep(-aa, aa, d);
float innerD = d + uBar.x;
float inner = 1.0 - smoothstep(-aa, aa, innerD);
float iw = max(vSize.x - 2.0 * uBar.x, 0.001);
float x01 = clamp((p.x + hs.x - uBar.x) / iw, 0.0, 1.0);
float fx = max(fwidth(x01), 0.0005);
float filled = (1.0 - smoothstep(hp - fx, hp + fx, x01)) * step(0.0001, hp);
vec3 fill = hp > 0.5 ? mix(uMid, uFull, (hp - 0.5) * 2.0) : mix(uLow, uMid, hp * 2.0);
fill *= uBar.w * (0.82 + 0.36 * vUv.y);
fill += vec3(0.18) * smoothstep(0.62, 0.8, vUv.y) * (1.0 - smoothstep(0.8, 0.95, vUv.y));
float lowPulse = (1.0 - step(uBar.z, hp)) * (0.5 + 0.5 * sin(uTime * 10.0 * uMotion));
fill = mix(fill, fill * 1.5 + vec3(0.12), lowPulse * 0.6);

float tk = abs(fract(x01 / uBar.y + 0.5) - 0.5) * uBar.y * iw;
float tick = (1.0 - smoothstep(0.006, 0.006 + fwidth(tk) + 0.0005, tk)) * step(0.02, x01) * step(x01, 0.98);
vec3 track = uTrack * (0.9 + 0.3 * vUv.y);
vec3 col = mix(track, fill, filled);
col = mix(col, col * 0.55, tick * 0.7);
col = mix(uBorder, col, inner);
float alpha = outer * 0.95;
if (alpha < 0.003) discard;
gl_FragColor = vec4(col, alpha);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}
`;




const eC=`
attribute vec4 iFrame;
uniform vec3 uGrChevRows;
uniform vec4 uGrChev;
uniform float uGrPostX;
varying vec4 vGrFrame;
varying vec3 vGrObj;
varying float vGrChev;
`;

const eL=`
vGrFrame = iFrame;
float grTi = floor(iFrame.x + 0.5);
float grNeg = (abs(grTi - 2.0) < 0.5 || abs(grTi - 3.0) < 0.5) ? 1.0 : 0.0;
float grChev = step(uGrChev.y, position.z) * step(uGrChev.z, position.y) * step(position.y, uGrChev.w);
float grFlip = grNeg * grChev;
if (grFlip > 0.5) objectNormal.xy = -objectNormal.xy;
`;

const eD=`
vGrObj = position;
vGrChev = grChev;
if (grFlip > 0.5) {
float grRow = uGrChevRows.x;
float grDd = abs(position.y - uGrChevRows.x);
if (abs(position.y - uGrChevRows.y) < grDd) { grRow = uGrChevRows.y; grDd = abs(position.y - uGrChevRows.y); }
if (abs(position.y - uGrChevRows.z) < grDd) { grRow = uGrChevRows.z; }
float grCy = grRow - uGrChev.x;
float grCx = sign(position.x) * uGrPostX;
transformed.x = 2.0 * grCx - position.x;
transformed.y = 2.0 * grCy - position.y;
}

if (grChev > 0.5 && iFrame.z < -0.5) transformed.x = sign(position.x) * max(abs(position.x), uGrPostX - 0.05);
`;
const eU=`
uniform vec3 uGrCols[8];
uniform vec3 uGrGold;
uniform vec3 uGrDark;
uniform float uGrEmissive;
uniform float uGrStripe;
uniform float uGrBodyGain;
uniform float uGrMotion;
uniform float uTime;
varying vec4 vGrFrame;
varying vec3 vGrObj;
varying float vGrChev;
`;

const eH=`
int grI = int(clamp(floor(vGrFrame.x + 0.5), 0.0, 7.0));
vec3 grCol = uGrCols[grI];
float grT = vGrFrame.y;
if (grT > 0.0 && grT < 1.0) grCol = grT < 0.5 ? uGrCols[4] : mix(uGrCols[4], grCol, grT * 2.0 - 1.0);
float grNegF = (grI == 2 || grI == 3) ? 1.0 : 0.0;
float grSv = sin((vGrObj.y + vGrObj.x) * (6.2831853 / uGrStripe));
float grSw = fwidth(grSv) + 0.0001;
float grStripe = smoothstep(-grSw, grSw, grSv) * grNegF * (1.0 - vGrChev);
grCol = mix(grCol, uGrDark, grStripe * 0.85);
grCol = mix(grCol, uGrGold, clamp(vGrFrame.z, 0.0, 1.0));
diffuseColor.rgb = grCol;
`;

const eM=`
float grPulse = 1.0 + 0.15 * vGrChev * sin(uTime * 3.2 * uGrMotion - vGrObj.y * 2.2);
totalEmissiveRadiance = grCol * uGrEmissive * max(vGrFrame.w, 0.0) * mix(uGrBodyGain, 1.0, vGrChev) * grPulse;
`;




export class MaterialLibrary{





constructor(o){
this.ctx=o;
const t=o&&o.render?o.render:null;

this.uTime=t&&t.uniforms&&t.uniforms.uTime?t.uniforms.uTime:{value:0};


this._standard=new Map();
this._hdr=new Map();
this._particles=new Map();
this._glyphs=[null,null];
this._gatePanel=null;
this._gateFrame=null;
this._hpBar=null;
this._tracer=null;
this._blobShadow=null;
this._decal=null;
this._sky=null;
this._frameUniforms=null;
this._depth=[null,null,null,null,null,null,null,null];


this._hc=false;
this._low=false;
this._reducedMotion=false;
this._uMotion={value:1};


const p=o?o.quality:null;
if(p&&p.params)this._low=MaterialLibrary._isLow(p.params,p.tier);
let m=null;
try{m=o&&o.save?o.save.settings:null;}catch(_){m=null;}
if(m){
this._hc=m.hcGates===true;
const e=m.reducedMotion;
this._reducedMotion=e===null||e===undefined?E():e===true;
}else{
this._reducedMotion=E();
}
this._uMotion.value=this._reducedMotion?0:1;


this._offs=[];
const e=o?o.events:null;
if(e&&typeof e.on==='function'){
this._offs.push(e.on('quality:change',(p)=>{if(p&&p.params)this.applyQuality(p.params,p.tier);}));
this._offs.push(e.on('settings:change',(o)=>{
if(!o)return;
if(o.key==='hcGates')this.setHighContrast(o.value===true);
else if(o.key==='reducedMotion')this.setReducedMotion(o.value===null||o.value===undefined?E():o.value===true);
}));
}
}


static _isLow(t,e){return e==='low'||(!!t&&t.bloom==='off');}


_textures(){
const t=this.ctx?this.ctx.render:null;
return t&&t.textures?t.textures:null;
}










standard(c,b){
const o=b||null;
const r=o&&o.roughness!==undefined?o.roughness:eE;
const i=o&&o.metalness!==undefined?o.metalness:eT;
const e=!!(o&&o.vertexColors);
const n=c===undefined||c===null?0xFFFFFF:c;
const t=n+'|'+r+'|'+i+'|'+e+g(o);
let m=this._standard.get(t);
if(m)return m;
m=new MeshStandardMaterial({roughness:r,metalness:i,vertexColors:e});
m.color.setHex(n);
if(o){
if(o.emissive!==undefined&&o.emissive!==null)m.emissive.setHex(o.emissive);
if(o.emissiveIntensity!==undefined)m.emissiveIntensity=o.emissiveIntensity;
if(o.flatShading!==undefined)m.flatShading=!!o.flatShading;
if(o.map)m.map=o.map;
if(o.emissiveMap)m.emissiveMap=o.emissiveMap;
a(m,o);
}
m.name='gr.standard';
this._standard.set(t,m);
return m;
}






hdrBasic(n,r,i,b){
const o=b||null;
const e=!!(o&&o.vertexColors);
const t=n+'|'+r+'|'+i+'|'+e+g(o);
let m=this._hdr.get(t);
if(m)return m;
m=new h({toneMapped:false,vertexColors:e});
m.color.setRGB(n,r,i,LinearSRGBColorSpace);
if(o){
if(o.map)m.map=o.map;
a(m,o);
}
m.toneMapped=false;
m.name='gr.hdr';
this._hdr.set(t,m);
return m;
}


tracer(){
if(this._tracer)return this._tracer;
const m=new h({color:0xFFFFFF,toneMapped:false});
m.name='gr.tracer';
this._tracer=m;
return m;
}


blobShadow(){
if(this._blobShadow)return this._blobShadow;
const o=this._textures();
const m=new h({
transparent:true,opacity:A.blobShadow.opacity,depthWrite:false,
polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
});
m.color.setRGB(0,0,0);
if(o&&o.glow)m.map=o.glow;
m.name='gr.blobShadow';
this._blobShadow=m;
return m;
}












depthFor(o){
const i=(o&&o.instanced?1:0)|(o&&o.instanceColor?2:0)|(o&&o.map?4:0);
let m=this._depth[i];
if(m)return m;
m=new MeshDepthMaterial({depthPacking:RGBADepthPacking});
m.name='gr.depth'+(i&1?'.inst':'')+(i&2?'.color':'')+(i&4?'.map':'');
this._depth[i]=m;
return m;
}









gatePanel(){
if(this._gatePanel)return this._gatePanel;
const P=b.panel;
const l=new Array(t.length);
for(let i=0;i<t.length;i++)l[i]=v(b.colors[t[i]].tint);
const n=T({
uTints:{value:l},
uGold:{value:v(b.colors.max)},
uDark:{value:v(o.glyph.outline)},
uOpacity:{value:P.opacity},
uOpacityZero:{value:P.opacityZero},
uHalf:{value:new Vector2(P.w*0.5,P.h*0.5)},

uPad:{value:new f(X,X,X,W+x+d)},
uCorner:{value:new s(L,Y,z)},
uPeak:{value:i},
uChev:{value:new f(B,J,I,w)},
uRim:{value:new s(Q,M,C)},
uStripe:{value:new s(q,D,k)},
uRing:{value:new s(U,H,k)},
uBadge:{value:new s(S,x,W)},
uPill:{value:new f(V,j,Z.pillLift,Z.pillLift+j+X)},
uPillC:{value:v(b.colors.toll)},
uFogK:{value:new f(en,ee,et,ea)},
uRoadBg:{value:v(o.road.asphalt)},
uPlate:{value:new f(es,eo,ec,el)},
uPlateK:{value:new f(eu,eh,er,ei)},
uPlateCap:{value:em},
});
n.uTime=this.uTime;
n.uMotion=this._uMotion;
const m=new u({
name:'gr.gatePanel',uniforms:n,vertexShader:eA,fragmentShader:eN,
transparent:true,side:DoubleSide,depthWrite:false,fog:true,blending:r,
});
m.forceSinglePass=true;
this._gatePanel=m;
this._applyPanelOpacity();
return m;
}






gateFrame(){
if(this._gateFrame)return this._gateFrame;
const Z=b.frame;
const l=new Array(t.length);
for(let i=0;i<t.length;i++)l[i]=v(b.colors[t[i]].frame);
const e={
uGrCols:{value:l},
uGrGold:{value:v(b.colors.max)},
uGrDark:{value:v(o.glyph.outline)},
uGrEmissive:{value:this._frameEmissive()},
uGrStripe:{value:ew},
uGrBodyGain:{value:ek},
uGrChevRows:{value:new s(P[0],P[1],P[2])},
uGrChev:{value:new f(eb,Z.postW*0.5-0.005,P[0]-0.5,P[2]+0.3)},
uGrPostX:{value:Z.barW*0.5-Z.postW*0.5},
uGrMotion:this._uMotion,
uTime:this.uTime,
};
this._frameUniforms=e;
const m=new MeshStandardMaterial({
color:0xFFFFFF,roughness:o.material.metal.roughness,metalness:o.material.metal.metalness,
});
m.name='gr.gateFrame';
m.onBeforeCompile=(m)=>{
const t=Object.keys(e);
for(let i=0;i<t.length;i++)m.uniforms[t[i]]=e[t[i]];
m.vertexShader=m.vertexShader
.replace('#include <common>','#include <common>\n'+eC)
.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+eL)
.replace('#include <begin_vertex>','#include <begin_vertex>\n'+eD);
m.fragmentShader=m.fragmentShader
.replace('#include <common>','#include <common>\n'+eU)
.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+y)
.replace('#include <color_fragment>','#include <color_fragment>\n'+eH)
.replace('#include <emissivemap_fragment>',eM)
.replace('#include <fog_fragment>',R);
};
m.customProgramCacheKey=()=>'gr:gateframe';
this._gateFrame=m;
return m;
}



















glyph(o=false){
const i=o?1:0;
if(this._glyphs[i])return this._glyphs[i];
const t=this._textures();
const l=t&&t.digitAtlas?t.digitAtlas:null;
if(!l)warnOnce('materials.atlas','MaterialLibrary.glyph(): digit atlas missing — glyphs render as solid quads');
const n=T({
uBillboard:{value:i},
uPop:{value:b.glyph.pop},
uPopTime:{value:b.glyph.popTime},
uHasAtlas:{value:l?1:0},
uFadeKnee:{value:ex},
});
n.uTime=this.uTime;
n.uAtlas={value:l};
const m=new u({
name:o?'gr.glyphBillboard':'gr.glyph',uniforms:n,vertexShader:eR,fragmentShader:eI,
transparent:true,depthWrite:false,side:DoubleSide,fog:true,premultipliedAlpha:true,toneMapped:false,
blending:r,
});
m.forceSinglePass=true;
this._glyphs[i]=m;
return m;
}






hpBar(){
if(this._hpBar)return this._hpBar;
const P=K.common.hpBar;
const n=T({
uSize:{value:new Vector2(P.w,P.h)},
uFull:{value:v(o.ui.success)},
uMid:{value:v(o.ui.primary)},
uLow:{value:v(o.ui.danger)},
uTrack:{value:v(o.ui.bossTrack)},
uBorder:{value:v(o.glyph.outline)},
uBar:{value:new f(ej,K.brute.staggerEvery,eq,ez)},
});
n.uTime=this.uTime;
n.uMotion=this._uMotion;
const m=new u({
name:'gr.hpBar',uniforms:n,vertexShader:eS,fragmentShader:eO,
transparent:true,depthWrite:false,side:FrontSide,fog:true,blending:r,
});
this._hpBar=m;
return m;
}





particle(e){
const t=e===undefined||e===null?'':String(e);
let m=this._particles.get(t);
if(m)return m;
m=makeParticleMaterial(this.ctx,e);
if(m)this._particles.set(t,m);
return m;
}


decal(){
if(!this._decal)this._decal=makeDecalMaterial(this.ctx)||null;
return this._decal;
}


sky(){
if(!this._sky)this._sky=makeSkyMaterial(this.ctx)||null;
return this._sky;
}





applyQuality(t,o){
const e=o!==undefined?o:(this.ctx&&this.ctx.quality?this.ctx.quality.tier:undefined);
this._low=MaterialLibrary._isLow(t,e);
if(this._frameUniforms)this._frameUniforms.uGrEmissive.value=this._frameEmissive();
}


setHighContrast(e){
this._hc=!!e;
this._applyPanelOpacity();
}


setReducedMotion(e){
this._reducedMotion=!!e;
this._uMotion.value=this._reducedMotion?0:1;
}

_frameEmissive(){
return A.gateFrameEmissive*(this._low?1+A.lowTierEmissiveBoost:1);
}

_applyPanelOpacity(){
if(!this._gatePanel)return;
const P=b.panel;
const m=this._gatePanel.uniforms;
m.uOpacity.value=this._hc?P.opacityHC:P.opacity;
m.uOpacityZero.value=this._hc?P.opacityZero*(P.opacityHC/P.opacity):P.opacityZero;
}





_each(e){
for(const m of this._standard.values())e(m);
for(const m of this._hdr.values())e(m);
for(const m of this._particles.values())e(m);
const t=[this._glyphs[0],this._glyphs[1],this._gatePanel,this._gateFrame,this._hpBar,this._tracer,
this._blobShadow,this._decal,this._sky];
for(let i=0;i<t.length;i++)if(t[i])e(t[i]);
for(let i=0;i<this._depth.length;i++)if(this._depth[i])e(this._depth[i]);
}


markAllNeedsUpdate(){
this._each((m)=>{m.needsUpdate=true;});
}


dispose(){
for(let i=0;i<this._offs.length;i++){
const m=this._offs[i];
if(typeof m==='function'){try{m();}catch(_){}}
}
this._offs.length=0;
this._each((m)=>{try{m.dispose();}catch(_){}});
this._standard.clear();
this._hdr.clear();
this._particles.clear();
this._glyphs[0]=null;this._glyphs[1]=null;
this._gatePanel=null;this._gateFrame=null;this._hpBar=null;this._tracer=null;
this._blobShadow=null;this._decal=null;this._sky=null;this._frameUniforms=null;
this._depth.fill(null);
}
}
