/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */



























import{
InstancedBufferGeometry,InstancedBufferAttribute,BufferAttribute,Mesh,Group,ShaderMaterial as C,UniformsLib,UniformsUtils,
Color as D,Vector2,Vector3 as U,Vector4,DynamicDrawUsage,AdditiveBlending,PlaneGeometry,DataTexture,RGBAFormat,FloatType,
NearestFilter,DoubleSide as I,PerspectiveCamera,
}from'three';
import{Rng,warnOnce}from'./util.js';
import{CROWD as e,ZOMBIES as W,FIRE,PALETTE}from'./data.js';
import{zombieFaces,ZOMBIE_COLORS,GLSL_BITE}from'./models.js';

const q=e.field,Q=e.grid,o=e.steer,E=e.governor,Y=e.render;
const t=Q.x1-Q.x0,s=Q.z1-Q.z0,n=t*s,r=e.slots,a=e.queueCap;
const F=e.radius,ei=4*F*F,es=Math.max(0,Math.floor(e.sep.zMin-Q.z0));
const x=0,O=1,p=2;
const eo=Object.freeze({WALK:0,WALL:1,CLIMB:2,PASS:3,HOLD:4,FLEE:5});
const $=0,d=2,G=3,R=4,H=5;
const w=12,ec=(1<<w)-1,el=0x7FFFF;
const k=0.3;
const X=1024,b=Math.ceil(2*e.tiers.high.cap/X);
const u=W.common.types,h=u.length,Z={};
const T=new Float32Array(h),g=new Float32Array(h),B=new Float32Array(h);
let K=0;
for(let k=0;k<h;k++){
const t=e.units[u[k]];
Z[u[k]]=k;T[k]=t.speed;g[k]=t.hitR;B[k]=t.height;
if(t.hitR>K)K=t.hitR;
}
const _=Z.crawler,ed=Z.spitter,A=e.units.crawler;
const L=A.hitZ,eu=q.wallZ-A.lunge[0]-0.5,eh=A.lunge[1],em=FIRE.bullet.y;


function ef(z){
if(z>=q.throatZ)return q.wallHalf;
if(z>=q.funnelZ)return q.wallHalf+(q.streetHalf-q.wallHalf)*(q.throatZ-z)/(q.throatZ-q.funnelZ);
return q.streetHalf;
}
const m=(z)=>{const r=Math.floor(z-Q.x0);return r<0?0:(r>=t?t-1:r);};
const l=(z)=>{const r=Math.floor(z-Q.z0);return r<0?0:(r>=s?s-1:r);};
const f=()=>performance.now();
const z={n:0,coins:0.5,x:0.5,z:0.5};

const ee=0.6,ep=-4,eg=3,ev=6,v=96;
const i={cap:0,living:0,floor:0,ref:0.5};
const P=new D(),_v=new U();




const ey=14;
const c=(c)=>Math.round((c+1)*15.5);

function et(e,r){
const t=W[e].radius*0.8,a=new U(0,1,0),m=(a)=>new U(Math.cos(a*Math.PI/3)*t,0.012,-Math.sin(a*Math.PI/3)*t*0.83);
return(r>1?[[0,1.5,3,4.5]]:[[0,1,2,3],[0,3,4,5]]).map((c)=>({v:c.map(m),n:a,part:6,c:ey}))
.concat(zombieFaces(e,r).filter((e)=>e.n.y>-0.7||e.part===3||e.part===4));
}

function eb(){
const e=u.flatMap((e)=>[et(e,1),et(e,2)]),N=[0,1].map((c)=>Math.max(...e.map((e,r)=>(r&1)===c&&e.length)));
const P=new Float32Array(h*24),n=N[0]*4,g=new Float32Array(n*e.length*4),a=new DataTexture(g,n,e.length,RGBAFormat,FloatType);
e.forEach((e,r)=>e.forEach((e,a)=>{
if(e.pivot)e.pivot.toArray(P,((r>>1)*8+e.part)*3);
for(let k=0;k<4;k++){const t=e.v[k]||e.v[2];g.set([t.x,t.y,t.z,e.part+8*(e.c+1)+128*(c(e.n.x)+32*c(e.n.y)+1024*c(e.n.z))],(r*n+a*4+k)*4);}
}));
a.needsUpdate=true;
return{tex:a,quads:N,piv:P};
}

function S(e,r){
const n=e*4,I=new Float32Array(n*r*3),t=new Uint16Array(e*r*6),N=[0,1,2,0,2,3],g=new InstancedBufferGeometry();
for(let k=0;k<n*r;k++){I[k*3]=k%n;I[k*3+2]=k/n|0;}
for(let k=0;k<t.length;k++)t[k]=(k/6|0)*4+N[k%6];
g.setAttribute('position',new BufferAttribute(I,3));g.setIndex(new BufferAttribute(t,1));g.instanceCount=0;
return g;
}

const ew={walker:[2,1,0,0],runner:[0,1,0,1],crawler:[2,1,0,0],brute:[0,0,0,0],spitter:[2,10,0,0]};













const y=(e,r)=>r.split(' ').map((c)=>`uniform ${e} ${c};`).join(' ');
const ea=`
uniform highp sampler2D uData; uniform highp sampler2D uBody;
${y('int','uBase uN uNoDisc')} ${y('float','uTime uSince uDeathS uFlash uBodyMax uSac uFace uGait uEyeHdr')} ${y('vec4','uEyeZ uChomp')} ${y('vec2','uEyeK')}
${y('vec3','uSunDir uSunCol uSky uGround uFill uSkin[4] uShirt[8] uHair[4] uPiv[40] uPal[31]')} ${y('vec4','uG[5] uP[5]')}
vec4 iPos; vec4 iDat; vec2 grXZ; float grDeath; float grBright; float grFade; float grW; float grFlash; float grK; float grBlock;
int grVar; int grType; vec4 grG; vec4 grP;
bool grFetch() {
int i = gl_InstanceID * GR_K + int(position.z);
if (i >= uN) return false;
int t = (uBase + i) * 2;
iPos = texelFetch(uData, ivec2(t & 1023, t >> 10), 0); iDat = texelFetch(uData, ivec2((t + 1) & 1023, (t + 1) >> 10), 0);
return true;
}
void grDecode() {
vec2 vel = iPos.zw;
grXZ = iPos.xy + vel * uSince;
grDeath = iDat.z >= 0.0 ? clamp((uTime - iDat.z) / uDeathS, 0.0, 1.0) : 0.0;
int L = int(iDat.y + 0.5);
grVar = L & 3; grType = (L >> 10) & 7; grBright = 0.82 + 0.024 * float((L >> 6) & 15); grFade = float((L >> 13) & 15) / 15.0;
grG = uG[grType]; grP = uP[grType];
grW = (uTime * mix(grG.x, grG.y, float((L >> 2) & 15) / 15.0) + iDat.x) * 6.2831853;
float spd = length(vel);
grK = 0.55 + 0.45 * clamp((spd + uGait) / 3.0, 0.0, 1.0); grBlock = 1.0 - clamp(spd / 1.5, 0.0, 1.0);
grFlash = iDat.z >= 0.0 ? 0.0 : clamp(1.0 - (uTime - iDat.w) * 16.0, 0.0, 1.0);
}
vec3 grRotX(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); }
${GLSL_BITE}
void grPose(int p, inout vec3 q, inout vec3 n) {
float sw = sin(grW), a = 0.0, s = p == 1 || p == 4 ? 1.0 : -1.0;
if (p == 1 || p == 2) a = s * grG.z * sw * grK;
else if (p == 3 || p == 4) a = grP.x + grP.w * grBlock + s * grG.w * sw * grK;
else if (p == 5 || p == 7) a = 0.06 * sin(2.0 * grW) * grK;
if (p == 7) a -= grP.z * (grDeath > 0.0 ? 0.9 : mix(grBite(uTime * uChomp.x + iDat.x), grBite(uTime * uChomp.y + iDat.x), smoothstep(uChomp.z, uChomp.w, grXZ.y)));
if (p > 0 && p != 6) {
vec3 h = uPiv[grType * 8 + p];
q = grRotX(q - h, a); n = grRotX(n, a);
if (p > 4) { float r = grP.z * (1.2 * fract(iDat.x * 19.7) - 0.6 + 0.25 * sw * grK), c = cos(r), d = sin(r); mat2 m = mat2(c, d, -d, c); q.xy = m * q.xy; n.xy = m * n.xy; }
q += h;
}
if (p < 1 || p > 2 && p != 6) q.y += grP.y * abs(sw) * grK;
float d = grDeath;
if (d > 0.0) {
float tp = min(d * 1.7, 1.0);
if (p != 6) { q = grRotX(q, 0.45 * tp); q.y *= 1.0 - 0.7 * tp; } else q.xz *= 1.0 - d;
q.y -= max(d - 0.55, 0.0) * 0.9;
}
}
uniform float uWade;
float grWade() { return uWade * smoothstep(6.2, 7.4, abs(grXZ.x)); }
void grPlace(vec3 q, vec3 n, out vec3 wp, out vec3 wn) {
vec2 f = normalize(vec2(iPos.z, iPos.w + uFace));
float cy = -f.y, sy = -f.x;
wp = vec3(cy * q.x + sy * q.z + grXZ.x, q.y - grWade(), -sy * q.x + cy * q.z + grXZ.y); wn = vec3(cy * n.x + sy * n.z, n.y, -sy * n.x + cy * n.z);
}
float grEyeK(float z) { return mix(mix(uEyeK.y, uEyeK.x, smoothstep(uEyeZ.z, uEyeZ.y, z)), 1.0, smoothstep(uEyeZ.y, uEyeZ.x, z)); }
vec3 grIrr(vec3 n) { return uSunCol * max(dot(n, uSunDir), 0.0) + mix(uGround, uSky, n.y * 0.5 + 0.5); }
vec3 grPal(int m) {
vec3 c = uPal[m < 6 ? grType * 5 + m - 1 : m + 19];
return m == 1 || m == 4 ? c * uSkin[grVar] : (m == 6 ? uHair[grVar] : (m == 2 && grType < 3 ? uShirt[grVar + (grType == 1 ? 4 : 0)] : c));
}
vec3 grShade(int m, vec3 wn, vec3 wp) {
if (m == 15) return vec3(0.008);
vec3 base = grPal(m);
float glow = grEyeK(grXZ.y) * (1.0 - grDeath);
if (m == 5) return base * uEyeHdr * glow;
vec3 col = base * grBright * min(0.5 + 0.42 * wp.y, 1.0) * (grIrr(wn) + uFill * max(dot(wn, normalize(cameraPosition - wp)), 0.0));
if (m == 11) col += base * uSac * glow;
return min((col + base * grFlash * uFlash) * (1.0 - grDeath * 0.45), vec3(uBodyMax));
}
float grDither(float f) { return grDeath > 0.7 ? min(f, 1.0 - (grDeath - 0.7) / 0.3) : f; }
`;
const V='gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return;';
const N=`vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`;

const M=`varying vec3 vCol; varying float vFade;
#include <common>
#include <fog_pars_vertex>
${ea}
void main() {
if (!grFetch()) { ${V} }
grDecode();
vec4 b = texelFetch(uBody, ivec2(int(position.x), grType * 2 + GR_LOD), 0);
int c = int(b.w), m = (c >> 3) & 15;
if (c == 0 || m == 15 && gl_InstanceID * GR_K + int(position.z) < uNoDisc) { ${V} }
vec3 q = b.xyz, n = normalize(vec3((c >> 7) & 31, (c >> 12) & 31, c >> 17) / 15.5 - 1.0), wp, wn;
grPose(c & 7, q, n); grPlace(q, n, wp, wn);
#ifndef GR_DEPTH
vCol = grShade(m, wn, wp); vFade = grDither(GR_LOD == 1 ? 1.0 - grFade : grFade);
#endif
${N}`;
const j=`#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;


const en=(e,r)=>`varying vec3 vCol; varying float vFade;
#include <common>
#include <fog_pars_fragment>
void main() {
ivec2 q = ivec2(gl_FragCoord.xy) & 3; int a = q.x & 1, b = q.y & 1, c = q.x >> 1, d = q.y >> 1;
float bay = (float(4 * (2 * (a ^ b) + b) + 2 * (c ^ d) + d) + 0.5) / 16.0;
${r?'':`if (vFade < 0.999 && ${e?'bay <= 1.0 - vFade':'bay > vFade'}) discard;`}
gl_FragColor = vec4(vCol, 1.0);
${j}`;
const ek=`#include <common>
#include <packing>
void main() { gl_FragColor = packDepthToRGBA(gl_FragCoord.z); }`;

const er='varying vec4 vP; flat varying vec4 vB; flat varying vec3 vC[5];';
const ex=`${er}
#include <common>
#include <fog_pars_vertex>
${ea}
uniform vec4 uFar[5]; uniform vec4 uImp[5];
void main() {
if (!grFetch()) { ${V} }
grDecode();
vec3 camR = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])), camF = normalize(vec3(viewMatrix[0][2], 0.0, viewMatrix[2][2]));
float d = grDeath;
vB = uFar[grType];
vec2 o = vec2(position.x == 1.0 || position.x == 2.0 ? vB.z : -vB.z, position.x > 1.0 ? vB.w : 0.0);
vec3 wp = vec3(grXZ.x, 0.0, grXZ.y) + camR * o.x;
wp.y = o.y * (1.0 - 0.75 * min(d * 1.7, 1.0)) + abs(cos(grW)) * 0.05 - max(d - 0.5, 0.0) - grWade();
vec3 irr = grIrr(camF);
for (int i = 0; i < 4; i++) vC[i] = grPal(int(uImp[grType][i]) + 1) * grBright * vec4(0.6, 0.85, 0.85, 1.0)[i] * (1.0 - d * 0.6) * irr;
vC[4] = grPal(5) * uEyeHdr * grEyeK(grXZ.y) * (1.0 - d);
vP = vec4(o, sin(grW) * 0.055, dot(grIrr(vec3(0.0, 1.0, 0.0)), vec3(0.333)) / max(dot(irr, vec3(0.333)), 1e-3));
${N}`;
const ej=`uniform float uBodyMax;
${er}
#include <common>
#include <fog_pars_fragment>
void main() {
float x = abs(vP.x), y = vP.y, t = vB.w - y, s = vB.y - y, k = y / vB.y;
bool h = x < 0.18 && t < 0.44, b = x < vB.x && s > 0.0 && k > 0.5, a = x > vB.x && s > 0.0 && k > 0.6;
if (!(h || b || a || k < 0.55 && y > (vP.x < 0.0 ? vP.z : -vP.z) && x > vB.x * 0.15 && x < vB.x * 0.8)) discard;
vec3 col = min((h ? vC[3] : b ? vC[1] : a ? vC[2] : vC[0]) * ((h ? t : s) < 0.07 ? vP.w : 1.0), vec3(uBodyMax));
if (h && abs(x - 0.08) < 0.036 && abs(t - 0.22) < 0.045) col = vC[4];
gl_FragColor = vec4(col, 1.0);
${j}`;
const eq=`attribute float aRow;
uniform float uTime; uniform float uFront; uniform float uBack; uniform float uSpeed; uniform float uHalf; uniform float uRows;
uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uSky; uniform vec3 uGround;
varying vec2 vP; varying float vSeed; varying float vFade; varying vec3 vBody;
#include <common>
#include <fog_pars_vertex>
void main() {
float span = uFront - uBack, k = aRow + uTime * uSpeed / span * uRows, t = fract(k / uRows), jit = (fract(sin(aRow * 91.7) * 4375.5) - 0.5) * 0.35;
vSeed = floor(k / uRows) * 7.13 + aRow * 1.37;
vec3 wp = vec3(position.x * uHalf, position.y * 1.85, uBack + span * t + jit);
vP = vec2(position.x * uHalf + mod(aRow, 2.0) * 0.28, position.y * 1.85);
vFade = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.94, 1.0, t));
vBody = (uSunCol * max(uSunDir.z, 0.0) + mix(uGround, uSky, 0.5)) * vec3(0.36, 0.43, 0.32);
${N}`;

const ez=`uniform float uTime; uniform float uDensity; uniform vec3 uEye; uniform float uEyeCarpet;
varying vec2 vP; varying float vSeed; varying float vFade; varying vec3 vBody;
#include <common>
#include <fog_pars_fragment>
float grH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
float cell = floor((vP.x + 64.0) / 0.56), h1 = grH(vec2(cell, vSeed)), h2 = grH(vec2(cell + 31.0, vSeed));
if (grH(vec2(cell, vSeed + 9.0)) > uDensity * vFade) discard;
float cx = (cell + 0.5) * 0.56 - 64.0 + (h1 - 0.5) * 0.22, sc = 0.86 + 0.28 * h2;
vec2 q = vec2((vP.x - cx) / sc, (vP.y - abs(sin(uTime * 9.0 + h1 * 20.0)) * 0.05) / sc);
bool head = abs(q.x) < 0.165 && q.y > 1.14 && q.y < 1.53;
bool legs = abs(abs(q.x) - 0.1) < 0.07 && q.y < 0.74, arms = abs(abs(q.x) - 0.24) < 0.06 && q.y > 0.8 && q.y < 1.14;
if (!(legs || (abs(q.x) < 0.2 && q.y > 0.6 && q.y < 1.15) || arms || head)) discard;
vec3 col = head && abs(abs(q.x) - 0.07) < 0.036 && abs(q.y - 1.34) < 0.03 ? uEye * uEyeCarpet : vBody * (0.75 + 0.5 * h2);
gl_FragColor = vec4(col, 1.0);
${j}`;
const eE=`attribute vec4 aA; attribute vec4 aB; uniform float uTime; uniform float uLen; varying float vA;
#include <common>
#include <fog_pars_vertex>
void main() {
float t = (uTime - aA.w) / max(aB.w, 1e-3); vec3 dir = aB.xyz - aA.xyz; float L = length(dir); dir /= max(L, 1e-4);
float head = clamp(t, 0.0, 1.0) * L;
vec3 wp = aA.xyz + dir * mix(max(head - uLen, 0.0), head, position.y) + normalize(vec3(-dir.z, 0.0, dir.x)) * position.x * 0.07;
if (t < 0.0 || t > 1.0) wp = vec3(0.0, -50.0, 0.0);
vA = position.y;
${N}`;
const eT=`uniform vec3 uColor; varying float vA;
#include <common>
#include <fog_pars_fragment>
void main() { gl_FragColor = vec4(uColor * (0.25 + 0.75 * vA), 1.0);
${j}`;
const eA=`attribute vec4 aG; attribute float aR; uniform float uTime; varying vec2 vUv;
#include <common>
#include <fog_pars_vertex>
void main() {
float c = cos(aR), s = sin(aR), grow = clamp((uTime - aG.w) * 5.0, 0.0, 1.0);
vec2 q = vec2(c * position.x - s * position.y, s * position.x + c * position.y) * aG.z;
vec3 wp = vec3(aG.x + q.x * grow, 0.02, aG.y + q.y * grow * 0.8);
vUv = position.xy * 2.0;
${N}`;
const eN=`uniform vec3 uColor; varying vec2 vUv;
#include <common>
#include <fog_pars_fragment>
void main() { float a = smoothstep(1.0, 0.55, length(vUv)) * 0.78; if (a < 0.01) discard; gl_FragColor = vec4(uColor, a);
${j}`;


const J=(t)=>{P.setHex(t);return new U(P.r,P.g,P.b);};

export class CrowdSystem{
constructor(r){

this.ctx=r;this.active=false;this.programsReady=false;this.MODE=eo;
this._built=false;this._prep=null;this._prepRun=null;this._rules=null;this._demo=0;this._demoLane=0.5;this._demoLane=0;
this.kills=0;this.bites=0;this.coin=0.5;this.coin=0;this.t=0.5;this.t=0;

this._block=false;this._front=0.5;this._front=0;this._squeeze=0.5;this._squeeze=1;
this._budget=0;this._bDepth=0.5;this._bDepth=30;this._bHalf=0.5;this._bHalf=7;
}


init(){
const f=()=>new Float32Array(r),m=(a)=>new Int32Array(a);
this.x=f();this.z=f();this.vx=f();this.vz=f();this.px=f();this.pz=f();this.spd=f();this.hp=f();
this.tx=f();this.tm=f();this.aw=f();this.phase=f();this.look=f();this.hitT=f();this.deathT=f();this.dieT=f();
this.type=new Uint8Array(r);this.state=new Uint8Array(r);this.mode=new Uint8Array(r);this.gen=new Uint32Array(r);
this.cell=m(r);this.free=m(r);this.live=m(r);this._livePos=m(r);this.nFree=0;this.nLive=0;
this._alive=0;this._byType=m(h);
this._cc=m(n);this._cs=m(n+1);this._cf=m(n);this._cl=m(r);this._cv=new Float32Array(n);
this._feed=m(n);
this._colFront=new Float32Array(t);this._order=m(r);this._dying=m(r);this._dying2=m(r);this._dRow=m(s);
this._order2=m(r);this._cand=m(r);this._bkt=m(v+1);


this._qT=new Float32Array(a);this._qHp=new Float32Array(a);this._qX=new Int16Array(a);this._qZ=new Int16Array(a);
this._qTx=new Int16Array(a);this._qType=new Uint8Array(a);this._qFlag=new Uint8Array(a);this._qHead=0;this._qN=0;
this._sT=new Float32Array(a);this._sH=new Float32Array(a);this._sX=new Int16Array(a);this._sTx=new Int16Array(a);
this._sTy=new Uint8Array(a);
this._rng=new Rng(1);this._rngLook=new Rng(2);
this._texData=new Float32Array(X*b*4);
this._nd=0;this._n0=0;this._xf0=0;this._n1e=0;this._drawn40=0;this._drawnDying=0;this._culled=0;this._undrawn=0;
this._carpetFront=0.5;this._carpetFront=e.carpet.front;this._carpetK=0.5;this._carpetK=0;this._density=0.5;this._density=0;
this._tickEl=0.5;this._tickEl=0;this._phaseAB=0;this._fled=false;this._killN=0;this._dmgUsed=0.5;
this._killCoins=0.5;this._killCoins=0;this._killX=0.5;this._killX=0;this._killZ=0.5;this._killZ=0;this._killT=0.5;this._killT=0;

this._refIv=new Float32Array(1200);this._refSort=new Float32Array(1200);this._refN=0;this._refHead=0;this._refSum=0.5;this._refSum=0;
this._lastNow=-1;this._ref=0.5;this._ref=1000/60;this._ivEma=0.5;this._ivEma=0;
this._slowT=0.5;this._slowT=0;this._fastT=0.5;this._fastT=0;this._floorT=0.5;this._floorT=0;this._frameMs=0.5;this._frameMs=0;
this.perf={msA:0.5,nA:0,msB:0.5,nB:0,renderMs:0.5,renderN:0,steps:new Float32Array(4096),nSteps:0,uploads:0};
this.debugReset();
this._cam=null;this._soft=false;
this._vm0=0.5;this._vm2=0.5;this._vm8=0.5;this._vm10=0.5;this._vmx=0.5;this._vmz=0.5;this._tanH=0.5;
this._applyTier();
this._onQuality=()=>this._applyTier();
if(this.ctx.events)this.ctx.events.on('quality:change',this._onQuality);
const i=this;
this._demoPolicy={pierce:4,tracerY:1.0,rate(){return 90;},
shot(x,e){const t=e.ox-i._demoLane;e.weight=t<1.25&&t>-1.25?1:0.25;return true;}};
this._clearPool();
return this;
}



prepare(){
if(this._prep)return this._prep;
const t=this.ctx.render;
if(!t||!t.scene||!t.renderer){this.programsReady=true;return(this._prep=Promise.resolve());}
this._build();
const e=this._prepRun={dead:false};
return(this._prep=Promise.resolve(t.addWarmable(this._group,e)).then(()=>{if(!e.dead){this.programsReady=true;this._prepRun=null;}}));
}


cancelPrepare(){
if(!this._prepRun)return;
this._prepRun.dead=true;
this._prepRun=null;
this._prep=null;
}


begin(o){
o=o||{};
this.reset();
const e=(o.seed>>>0)||1;
this._rng.reseed(e);this._rngLook.reseed((e^0x9E3779B9)>>>0);
this.coin=o.coin>0?o.coin:0;this._rules=o.rules||null;this.active=true;this._fled=false;
this._ref=this._refMedian();this._ivEma=0;this._lastNow=-1;this._slowT=0;this._fastT=0;this._floorT=0;this._govCap=this._T.cap;
if(!this._built&&this.ctx.render&&this.ctx.render.scene)this._build();
if(this._group)this._group.visible=true;
const r=this.ctx.weapons;
if(r&&r.addTarget)r.addTarget(this,o.priority||0);
}



flee(){
if(!this.active)return;
for(let k=0;k<this.nLive;k++){const i=this.live[k];if(this.state[i]===O)this.mode[i]=H;}
this._qN=0;this._demo=0;this._fled=true;
}

setRules(n){this._rules=n||null;}





beginBlock(o){
this.reset();
const e=(o.seed>>>0)||1;
this._rng.reseed(e);this._rngLook.reseed((e^0x9E3779B9)>>>0);
this.coin=0;this._rules=null;this.active=true;this._fled=false;
this._front=o.front;this._squeeze=1;this._bDepth=o.depth>0?o.depth:30;this._bHalf=o.halfX>0?o.halfX:7;
this._ref=this._refMedian();this._ivEma=0;this._lastNow=-1;this._slowT=0;this._fastT=0;this._floorT=0;this._govCap=this._T.cap;
if(!this._built&&this.ctx.render&&this.ctx.render.scene)this._build();
if(this._group)this._group.visible=true;
this._setBlock(true);
this.setDrawBudget(o.budget);
const n=Math.min(r,Math.max(this._budget,1));
for(let k=0;k<n;k++)this._blockPlace(this._spawn(k%3===2?1:0,0,0,0,1),this._rngLook.next());
}


_setBlock(o){
const e=this._cu;
this._block=o;
if(!e)return;
e.uFace.value=o?ep:ee;e.uGait.value=o?eg:0;
PALETTE.zombie[o?'backs':'hoods'].forEach((h,r)=>J(h).toArray(e.uShirt.value,12+r*3));
}


setFront(x,r){
if(!this._block)return;
this._front=x;this._squeeze=r>0?r:1;
}


setDrawBudget(n){this._budget=Math.max(0,Math.min(this._T.cap,n|0));}


killNear(e,x,r){
if(!this._block||e<=0)return 0;
const a=this._rngLook,Z=this.z,A=this.state,j=this._front+3;
let s=0;
for(let k=0;s<e&&k<e*6;k++){
const i=this.live[(a.next()*this.nLive)|0];
if(A[i]!==O||Z[i]>j)continue;
const t=this._el();
A[i]=p;this.dieT[i]=this.t;this.deathT[i]=t;this.vx[i]=0;this.vz[i]=0;this._alive--;this._byType[this.type[i]]--;
if(this._built){this._goreAt(this.x[i],Z[i],t);if(s<3)this._streak(x+(a.next()-0.5)*2,r,this.x[i],Z[i]);}
s++;
}
return s;
}


_blockPlace(i,r){
const a=this._rngLook,n=this._bDepth*r*r,t=this._bHalf;
this.tm[i]=n;
this.tx[i]=(a.next()*2-1)*t*(0.75+0.25*a.next());
this.x[i]=this.tx[i];this.z[i]=this._front+n;this.vx[i]=0;this.vz[i]=0;
this.phase[i]=a.next();
}


_blockTick(o){
const X=this.x,Z=this.z,A=this.vx,m=this.vz,l=this.state,j=this.t,k=this._rngLook,d=Math.min(1,ev*o);
const r=this._front,t=this._squeeze,N=this.live,i=this.nLive;
this._view();
const P=this._vm0,D=this._vm2,V=this._vm8,B=this._vm10,w=this._vmx,K=this._vmz,I=this._tanH;
const y=this._bkt,s=this._order,u=this._cand,a=r+this._bDepth+2;
y.fill(0);
let e=0;
for(let s=0;s<i;s++){
const i=N[s];
if(l[i]===p){
if(j-this.dieT[i]<Y.deathS){Z[i]+=(r+this.tm[i]*t-Z[i])*0.02;}
else{l[i]=O;this._alive++;this._byType[this.type[i]]++;this.deathT[i]=-1;this._blockPlace(i,0.75+0.25*k.next());continue;}
}else{
const a=r+this.tm[i]*t,z=Z[i]+(a-Z[i])*d;
const x=X[i]+(this.tx[i]-X[i])*d*0.5;
m[i]=(z-Z[i])/o;A[i]=(x-X[i])/o;Z[i]=z;X[i]=x;
}
const x=X[i],z=Z[i],T=P*x+V*z+w,n=D*x+B*z+K;
if(!(n<0&&(T<0?-T:T)<=-n*I+1))continue;
let b=((a-z)*2)|0;b=b<0?0:(b>=v?v-1:b);
u[e++]=i;y[b+1]++;
}
for(let k=0;k<v;k++)y[k+1]+=y[k];
for(let k=0;k<e;k++){const i=u[k];let b=((a-Z[i])*2)|0;b=b<0?0:(b>=v?v-1:b);s[y[b]++]=i;}
const n=Math.min(this._budget,this._govCap),x=e<n?e:n;
this._pack(s,x,this._T);
this._culled=i-e;this._undrawn=e-x;this._drawn40=x;this._drawnDying=0;
this._density=0;this._carpetK=0;
this._tickEl=this._el();
}


reset(){
const r=this.ctx.level;
if(r&&Object.prototype.hasOwnProperty.call(r,'step'))delete r.step;
this._demo=0;
if(!this.active&&this.nLive===0&&this._qN===0)return;
this.active=false;this._rules=null;this._qN=0;
if(this._block)this._setBlock(false);
this._clearPool();
if(this._group)this._group.visible=false;
const e=this.ctx.weapons,n=this.ctx.engine;
if(e&&e.removeTarget)e.removeTarget(this);
if(n&&n.scalerGuard){n.scalerGuard.exemptMs=0;n.scalerGuard.dropOk=true;}
}

end(){this.reset();}

dispose(){
this.reset();
if(this.ctx.events&&this.ctx.events.off)this.ctx.events.off('quality:change',this._onQuality);
const t=this.ctx.render,e=this._group;
if(!e)return;
if(t){t.removeWarmable(e);if(t.scene)t.scene.remove(e);}
e.traverse((a)=>{if(a.geometry)a.geometry.dispose();if(a.material)a.material.dispose();});
this._depth.dispose();this._tex.dispose();this._bodyTex.dispose();
this._group=null;this._built=false;this._prep=null;this.programsReady=false;
}

_clearPool(){
this.state.fill(0);this.nLive=0;this._alive=0;this._byType.fill(0);this.nFree=0;
for(let k=r-1;k>=0;k--)this.free[this.nFree++]=k;
this.kills=0;this.bites=0;this.t=0;this._phaseAB=0;this._killN=0;this._killCoins=0;this._killX=0;this._killZ=0;this._killT=0;
this._nd=0;this._n0=0;this._xf0=0;this._n1e=0;this._drawn40=0;this._drawnDying=0;this._carpetK=0;this._density=0;this._fled=false;
this._colFront.fill(-1e9);this._cc.fill(0);this._cs.fill(0);
if(!this._built)return;
this._commit(this._m0,0,0);this._commit(this._m1,0,0);this._commit(this._m2,0,0);

const e=this._goA.array,t=this._trA.array;
for(let k=0;k<e.length;k+=4){e[k+1]=500;e[k+2]=0;}
for(let k=0;k<t.length;k+=4)t[k+3]=-1e4;
this._goNext=0;this._trNext=0;this._goDirty=true;this._trDirty=true;
}



_applyTier(){
const r=this.ctx.quality;
this._tier=r&&r.software?'sw':(r&&e.tiers[r.tier]?r.tier:'high');
const t=this._T=e.tiers[this._tier];
this._govCap=t.cap;this._floorT=0;
if(this.active)this._logGov();
if(!this._built)return;
this._m0.castShadow=t.shadows>0;
this._carpet.geometry.instanceCount=t.carpetRows;this._carpet.material.uniforms.uRows.value=t.carpetRows;
this._gore.geometry.instanceCount=t.gore;
}



typeIndex(i){return typeof i==='number'?(i>=0&&i<h?i:-1):(Z[i]!==undefined?Z[i]:-1);}




queue(h,c,b,x,z,r){
const t=this.typeIndex(c);
if(t<0||this._fled)return false;
if(this._qN>=a){warnOnce('crowd.queueFull','crowd: spawn queue full');return false;}
const y=this._qT,H=this._qHp,Z=this._qX,T=this._qZ,u=this._qTx,X=this._qType,l=this._qFlag;
const n=Math.fround(h);
let i=this._qHead+this._qN,e=this._qN;
if(i>=a)i-=a;
while(e>0){
const k=i===0?a-1:i-1;
if(y[k]<=n)break;
y[i]=y[k];H[i]=H[k];Z[i]=Z[k];T[i]=T[k];u[i]=u[k];X[i]=X[k];l[i]=l[k];
i=k;e--;
}
const s=r!==undefined&&r===r;
y[i]=n;H[i]=z;Z[i]=Math.round(b*100);T[i]=s?Math.round(r*100):0;u[i]=Math.round(x*100);
X[i]=t;l[i]=s?1:0;
this._qN++;
return true;
}





spawnSurge(o){
const e=this._rng,w=o.n|0,V=o.window>0?o.window:0,I=this.t+(o.t0>0?o.t0:0);
const r=o.type!==undefined?this.typeIndex(o.type):-1,b=o.x0e!==undefined?o.x0e:o.x0,A=o.x1e!==undefined?o.x1e:o.x1;
if(this._fled||(o.type!==undefined&&r<0))return 0;
const c=this._sT,f=this._sH,j=this._sX,g=this._sTx,s=this._sTy,O=a-this._qN;
let i=0;
for(let k=0;k<w;k++){
const t=(k+e.next())/w,N=o.mix;
let n=r;
if(n<0){let t=e.next()*(N[0]+N[1]+N[2]+N[3]+N[4]);n=0;while(n<h-1&&t>=N[n]){t-=N[n];n++;}}
const P=o.x0+(b-o.x0)*t,z=o.x1+(A-o.x1)*t,a=P+(z-P)*e.next();
const x=o.pA>0&&e.next()<o.pA?o.ta0+(o.ta1-o.ta0)*e.next():o.tx0+(o.tx1-o.tx0)*e.next();
if(i===O)continue;
c[i]=I+V*t;f[i]=typeof o.hp==='number'?o.hp:o.hp[n];j[i]=Math.round(a*100);g[i]=Math.round(x*100);s[i]=n;
i++;
}
if(i<w)warnOnce('crowd.queueFull','crowd: spawn queue full');

const y=this._qT,H=this._qHp,Z=this._qX,T=this._qZ,u=this._qTx,X=this._qType,l=this._qFlag,n=this._qHead;
for(let t=this._qN-1,r=i-1,e=this._qN+i-1;r>=0;e--){
const i=n+e<a?n+e:n+e-a,k=n+t<a?n+t:n+t-a;
if(t>=0&&y[k]>c[r]){y[i]=y[k];H[i]=H[k];Z[i]=Z[k];T[i]=T[k];u[i]=u[k];X[i]=X[k];l[i]=l[k];t--;}
else{y[i]=c[r];H[i]=f[r];Z[i]=j[r];T[i]=0;u[i]=g[r];X[i]=s[r];l[i]=0;r--;}
}
this._qN+=i;
return i;
}


spawnBurst(x,i,w,c,z,r){
const t=this.typeIndex(c),a=this._rng,d=r>0?r:2.5;
let s=0;
for(let k=0;t>=0&&!this._fled&&k<w;k++){
const r=x+(a.next()*2-1)*d,n=i-a.next()*d,c=(a.next()*2-1)*(q.wallHalf-0.5);
if(this._alive<e.feedCap+e.reserve&&this.nFree>0){this._spawn(t,r,n,c,z);s++;}
else this.queue(this.t,t,r,c,z,n);
}
return s;
}


pushCircle(x,z,r){
const p=r+F,X=this.x,Z=this.z,u=this._cand;
for(let k=0,e=this._collect(x-p,x+p,z-p,z+p);k<e;k++){
const i=u[k],t=X[i]-x,a=Z[i]-z,r=t*t+a*a;
if(r>=p*p)continue;
if(r<1e-8){X[i]=x+p;continue;}
const n=p/Math.sqrt(r);X[i]=x+t*n;Z[i]=z+a*n;
}
}

_spawn(t,s,x,z,r){
const i=this.free[--this.nFree],a=this._rngLook;
this.x[i]=s;this.z[i]=x;this.vx[i]=0;this.px[i]=0;this.pz[i]=0;
this.vz[i]=this.spd[i]=T[t]*(1+e.speedJitter*(this._rng.next()*2-1));
this.hp[i]=r>0?r:1;this.type[i]=t;this.mode[i]=$;this.tx[i]=z;this.tm[i]=0;this.aw[i]=0;
this.look[i]=((a.next()*4)|0)+4*((a.next()*16)|0)+64*((a.next()*16)|0)+1024*t;
this.phase[i]=a.next();this.hitT[i]=-1e3;this.deathT[i]=-1;
this.state[i]=O;this.cell[i]=-1;this._livePos[i]=this.nLive;this.live[this.nLive++]=i;
this._alive++;this._byType[t]++;
return i;
}

_release(i){
if(this.state[i]===O){this._alive--;this._byType[this.type[i]]--;}
this.state[i]=x;this.gen[i]=(this.gen[i]+1)&el;
const k=this._livePos[i],t=this.live[--this.nLive];
this.live[k]=t;this._livePos[t]=k;this.free[this.nFree++]=i;
}



kill(i,r){
if(this.state[i]!==O)return;
const t=this._el(),a=this.mode[i]===H;
this.state[i]=p;this.dieT[i]=this.t;this.deathT[i]=t;this.vx[i]=0;this.vz[i]=0;this._alive--;this._byType[this.type[i]]--;
if(r==='bite'){if(!a)this.bites++;}
else if(r!=='cleanup'&&r!=='flee'&&!a){
this.kills++;this._killN++;this._killCoins+=this.coin;this._killX+=this.x[i];this._killZ+=this.z[i];
}
if(r!=='cleanup'&&this._built&&this.z[i]>e.gore.maxZ)this._goreAt(this.x[i],this.z[i],t);
}


remove(i){if(this.state[i]!==x)this._release(i);}
idOf(i){return(this.gen[i]<<w)|i;}

slotOf(e){const i=e&ec;return i<r&&this.state[i]===O&&this.gen[i]===e>>>w?i:-1;}
get alive(){return this._alive;}
aliveOfType(t){const r=this.typeIndex(t);return r<0?0:this._byType[r];}

get queued(){return this._qN;}

get waiting(){let k=0,e=this._qHead;while(k<this._qN&&this._qT[e]<=this.t){k++;if(++e===a)e=0;}return k;}
_el(){return this.ctx.time?this.ctx.time.elapsed:this.t;}


step(r){
if(!this.active)return;
const e=f(),P=this.perf;
this.t+=r;
if(this._block){
if(this._phaseAB===0)this._phaseAB=1;else{this._blockTick(2*r);this._phaseAB=0;}
const a=f()-e;this._frameMs+=a;P.steps[P.nSteps&4095]=a;P.nSteps++;
return;
}
if(this._demo>0)this._demoLane=3*Math.sin(this.t*1.05);
if(this._phaseAB===0){this._phaseA();this._phaseAB=1;P.msA+=f()-e;P.nA++;}
else{this._phaseB(2*r);this._phaseAB=0;P.msB+=f()-e;P.nB++;}
const a=f()-e;
this._frameMs+=a;P.steps[P.nSteps&4095]=a;P.nSteps++;
}

_phaseA(){
const X=this.x,Z=this.z,A=this.state,j=this.cell,l=this.px,m=this.pz,h=this.t;
const y=this._cc,I=this._cs,u=this._cf,N=this._cl;
for(let k=this.nLive-1;k>=0;k--){const i=this.live[k];if(A[i]===p&&h-this.dieT[i]>=Y.deathS)this._release(i);}
for(let k=this._demo>0?this._demo-this._alive-this._qN:0;k>0;k--){
this.queue(h,0,(this._rng.next()*2-1)*q.feedX,(this._rng.next()*2-1)*3.6,1);
}
this._feedTick(h);

y.fill(0);this._cv.fill(0);
const c=this.live,w=this.nLive;
for(let k=0;k<w;k++){
const i=c[k];
if(A[i]!==O){j[i]=-1;continue;}
let e=(X[i]-Q.x0)|0;if(e<0)e=0;else if(e>=t)e=t-1;
let r=(Z[i]-Q.z0)|0;if(r<0)r=0;else if(r>=s)r=s-1;
const a=r*t+e;j[i]=a;y[a]++;this._cv[a]+=this.vz[i];l[i]=0;m[i]=0;
}
let i=0;
for(let k=0;k<n;k++){I[k]=i;u[k]=i;i+=y[k];}
I[n]=i;
for(let k=0;k<w;k++){const i=c[k],r=j[i];if(r>=0)N[u[r]++]=i;}



const a=e.sep.max,z=2*F;
for(let n=es;n<s;n++){
const y=Q.z0+n+1-z,A=n+1<s;
for(let k=0;k<t;k++){
const e=n*t+k,i=I[e],O=I[e+1],j=Q.x0+k+z,w=Q.x0+k+1-z,r=k+1<t;
if(i===O)continue;
for(let n=i;n<O;n++){
const i=N[n],c=X[i],z=Z[i];
let b=0,p=0,d=0,o=0,x=0,h=0;
if(r&&c>w){d=I[e+1];o=I[e+2];if(o-d>a)o=d+a;}
if(A&&z>y){
x=I[k>0&&c<j?e+t-1:e+t];h=I[(r&&c>w?e+t+1:e+t)+1];
if(h-x>3*a)h=x+3*a;
}
for(let k=0;k<3;k++){
let s=k===0?n+1:(k===1?d:x);
const i=k===0?(n+1+a<O?n+1+a:O):(k===1?o:h);
for(;s<i;s++){
const i=N[s],e=X[i]-c,t=Z[i]-z,r=e*e+t*t;
if(r>=ei||r<1e-8)continue;
const n=Math.sqrt(r),d=(2*F-n)/n*0.5,x=e*d,a=t*d;
b-=x;p-=a;l[i]+=x;m[i]+=a;
}
}
l[i]+=b;m[i]+=p;
}
}
}
}


_feedTick(o){
const y=this._feed,k=this._rng,d=q.feedZ[0],I=q.feedZ[1]-q.feedZ[0];
y.set(this._cc);
for(let s=0;this._qN>0&&s<q.feedPerTick;s++){
const i=this._qHead;
if(this._qT[i]>o)break;
const c=(this._qFlag[i]&1)!==0;
let r=this.nFree>0&&this._alive<e.feedCap+(c?e.reserve:0);
if(r){
const e=this._qType[i],X=this._qX[i]*0.01,l=this._qTx[i]*0.01,n=this._qHp[i];
if(c)this._spawn(e,X,this._qZ[i]*0.01,l,n);
else{
r=false;
for(let s=0;s<q.feedTries&&!r;s++){
const z=d+I*k.next();
let x=X+(s?(k.next()*2-1)*3:0);
x=x>q.feedX?q.feedX:(x<-q.feedX?-q.feedX:x);
const i=((z-Q.z0)|0)*t+((x-Q.x0)|0);
if(y[i]<q.feedDens){y[i]++;this._spawn(e,x,z,l,n);r=true;}
}
}
}
if(!r){
const e=this.ctx.debug;
if((this._qFlag[i]&2)===0&&e&&e.dropped){this._qFlag[i]|=2;e.dropped['crowd.wait']=(e.dropped['crowd.wait']|0)+1;}
break;
}
if(++this._qHead===a)this._qHead=0;
this._qN--;
}
}

_phaseB(a){
const r=this._rules,X=this.x,Z=this.z,u=this.vx,m=this.vz,PX=this.px,PZ=this.pz,l=this.state,j=this.mode;
const ty=this.type,W=this.spd,en=this.tx,f=this._cc,g=this._cs,cl=this._cl,cv=this._cv,A=this._order,y=this._colFront;
if(r&&r.begin)r.begin(a);
const J=1-Math.exp(-o.accel*a),U=o.densCap,Y=e.sep.k,S=r&&r.wallZ?r:null;
const M=r&&typeof r.reachZ==='number'?r.reachZ:q.reachZ;
const er=r&&typeof r.spitZ==='number'?r.spitZ:q.spitZ;
const ei=this._T,h=this._govCap,es=Math.floor(h*(1-e.dyingReserve));
this._view();
const P=this._vm0,D=this._vm2,V=this._vm8,B=this._vm10,w=this._vmx,K=this._vmz,I=this._tanH;
let c=0,ee=0,k=0,et=0;
y.fill(-1e9);

for(let E=s-1;E>=0;E--){
for(let s=g[E*t],i=g[(E+1)*t];s<i;s++){
const i=cl[s];
if(l[i]!==O)continue;
const p=j[i],g=ty[i];
if(p===R){u[i]=0;m[i]=0;if(r&&r.onHold)r.onHold(i);}
else if(p===d){
Z[i]+=q.climbSpeed*a;u[i]=0;m[i]=q.climbSpeed;
if(r&&r.onClimb)r.onClimb(i);
if(l[i]===O&&j[i]===d&&Z[i]>=M)this._reach(i,r);
}else{
const c=X[i],d=Z[i],C=this.cell[i],P=C-E*t,A=p===H,y=p===G;
let x=(en[i]-c)*(d<q.funnelZ?o.street:(d<q.throatZ&&!y?o.funnel:o.wall));
x=x>o.max?o.max:(x<-o.max?-o.max:x);
const e=f[C],T=P>0?f[C-1]:99,v=P+1<t?f[C+1]:99;
if(T<e)x-=(e-T)*o.diffuse;
if(v<e)x+=(e-v)*o.diffuse;
let b=A?-W[i]*q.fleeK:(g===_&&d>eu&&d<q.wallZ?eh:W[i]);

const L=(S&&d>q.wallZ-3?S.wallZ(c):q.wallZ)-F,k=!y&&d>L-1?C:C+t;
if(!A&&k<n){
const e=f[k];
if(e>U){if(e>2*U)b=0;else{const r=cv[k]/e+0.3;if(r<b)b=r>0?r:0;}}
if(!y&&f[C]>2*U){
const e=-o.relief*(f[C]-2*U);b=e>-W[i]?e:-W[i];
}
}
const V=u[i]+(x-u[i])*J,I=m[i]+(b-m[i])*J;
let s=c+V*a+PX[i]*Y,z=d+I*a+PZ[i]*Y;

const N=(y||z>=q.throatZ?q.wallHalf:(z>=q.funnelZ?q.wallHalf+(q.streetHalf-q.wallHalf)*(q.throatZ-z)/(q.throatZ-q.funnelZ):q.streetHalf))-F;
s=s>N?N:(s<-N?-N:s);
u[i]=V;m[i]=I;X[i]=s;Z[i]=z;
if(A){if(z<q.fleeZ){this._release(i);continue;}}
else if(y){
if(r&&r.onBreach)r.onBreach(i);
if(l[i]===O&&j[i]===G&&Z[i]>=M)this._reach(i,r);
}else{
if(g===ed&&p===$&&z>=er&&r&&r.spitHold)r.spitHold(i);
if(l[i]===O&&j[i]!==G&&j[i]!==R&&Z[i]>L){Z[i]=L;m[i]=0;if(r&&r.onWall)r.onWall(i);}
}
}
if(l[i]!==O)continue;
const x=X[i],z=Z[i],b=Math.floor(x-Q.x0),C=b<0?0:(b>=t?t-1:b);
if(z>y[C]&&(g!==_||z>L))y[C]=z;
const T=P*x+V*z+w,v=D*x+B*z+K;
if(!(v<0&&(T<0?-T:T)<=-v*I+1)){ee++;continue;}
if(c>=es){k++;continue;}
A[c++]=i;
if(z>=e.near40)et++;
}
}


const dy=this._dying,T=this._dying2,i=this._dRow,o2=this._order2;
let b=0,nd=0,C=0,v=0;
i.fill(0);

for(let k=0;k<this.nLive;k++){
const t=this.live[k];
if(l[t]!==p)continue;
const x=X[t],z=Z[t],T=P*x+V*z+w,n=D*x+B*z+K;
if(!(n<0&&(T<0?-T:T)<=-n*I+1))continue;
const r=Math.floor(z-Q.z0);
dy[b++]=t;i[r<0?0:(r>=s?s-1:r)]++;
}
for(let k=s-1,n=0;k>=0;k--){const a=i[k];i[k]=n;n+=a;}
for(let k=0;k<b;k++){const a=dy[k],r=Math.floor(Z[a]-Q.z0);T[i[r<0?0:(r>=s?s-1:r)]++]=a;}
const x=b<h-c?b:h-c;
while(C<c||v<x)o2[nd++]=v>=x||(C<c&&Z[A[C]]>=Z[T[v]])?A[C++]:T[v++];
this._pack(o2,nd,ei);
this._culled=ee;this._undrawn=k;this._drawn40=et;this._drawnDying=x;

const E=e.carpet,N=E.density,kw=!this._fled&&this._alive+this._qN>0?1:0;
let ea=E.front;
if(k>0&&c>0){const r=Z[A[c-1]]-1;ea=r<E.front?E.front:(r>E.nearest?E.nearest:r);}
this._carpetFront+=(ea-this._carpetFront)*Math.min(1,a*E.ease);
this._carpetK+=Math.max(-a/E.fade,Math.min(a/E.fade,kw-this._carpetK));
this._density=Math.max(N[2],Math.min(1,(this._qN+k+N[0])/N[1]))*this._carpetK;
if(r&&r.end)r.end(a);
this._tickEl=this._el();
if(this._killN>0&&this.t-this._killT>=1/e.killsHz-1e-6){
z.n=this._killN;z.coins=this._killCoins;z.x=this._killX/this._killN;z.z=this._killZ/this._killN;
this._killN=0;this._killCoins=0;this._killX=0;this._killZ=0;this._killT=this.t;
if(this.ctx.events)this.ctx.events.emit('crowd:kills',z);
}
}


_reach(i,r){if(r&&r.onReach)r.onReach(i);else this.kill(i,'bite');}


_view(){
const r=this.ctx.render;
let e=r&&r.camera;
if(!e){
if(!this._cam){
const e=this._cam=new PerspectiveCamera(55,390/844,0.1,200);
e.position.set(0,10.8,10.3);e.lookAt(0,0,-11);e.updateMatrixWorld();e.matrixWorldInverse.copy(e.matrixWorld).invert();
}
e=this._cam;
}
const N=e.matrixWorldInverse.elements;
this._vm0=N[0];this._vm2=N[2];this._vm8=N[8];this._vm10=N[10];this._vmx=N[12]+N[4]*0.9;this._vmz=N[14]+N[6]*0.9;
this._tanH=Math.tan(e.fov*Math.PI/360)*e.aspect;
}


_pack(u,t,o){
const X=this.x,Z=this.z,A=this.vx,m=this.vz,l=this.state,I=this._texData;
let n=0,a;
while(n<t&&n<o.lod0&&Z[u[n]]>o.lod0Z)n++;
const c=this._soft?0:(e.xfade<n>>1?e.xfade:n>>1),r=n-c;
for(a=n;a<t&&Z[u[a]]>o.lod1Z;)a++;
for(let k=0,e=0;k<t;k++,e+=8){
const i=u[k],t=l[i]===p,a=k<r?15:(k<n?Math.round(15*(n-k)/(c+1)):0);
I[e]=X[i];I[e+1]=Z[i];I[e+2]=t?0:A[i];I[e+3]=t?0:m[i];
I[e+4]=this.phase[i];I[e+5]=this.look[i]+8192*a;I[e+6]=t?this.deathT[i]:-1;I[e+7]=this.hitT[i];
}
if(this._built){
this._commit(this._m0,n,0);this._commit(this._m1,a-r,r);this._commit(this._m2,t-a,a);

const e=this.ctx.render.lights.sun,s=this._m0.castShadow&&e&&e.castShadow?Math.min(n,o.shadows):0;
this._depthU.uN.value=s;this._m0.material.uniforms.uNoDisc.value=s;this._m1.material.uniforms.uNoDisc.value=s>r?s-r:0;
if(t>0||this._nd>0){this._tex.needsUpdate=true;this.perf.uploads++;}
}
this._nd=t;this._n0=n;this._xf0=r;this._n1e=a;
}

_commit(a,i,r){
a.geometry.instanceCount=Math.ceil(i/a.userData.K);a.visible=i>0;
a.material.uniforms.uBase.value=r;a.material.uniforms.uN.value=i;
}



hitTestSeg(y,o,i){
if(this._alive===0||!this.active||this._fled)return false;
const z=y[0],x=y[1],E=y[2],s=y[3],V=E-z,I=s-x,T=V*V+I*I,p=o+K+k;
const a=(x<s?x:s)-p,c=(x>s?x:s)+p,d=m((z<E?z:E)-p),N=m((z>E?z:E)+p);
let r=false;
for(let k=d;k<=N;k++)if(this._colFront[k]>=a){r=true;break;}
if(!r)return false;
const X=this.x,Z=this.z,A=this.state,j=this.type,w=this._cs,u=this._cl;
let n=2,e=-1;
for(let r=l(c),i=l(a);r>=i;r--){
for(let k=d;k<=N;k++){
for(let s=w[r*t+k],i=w[r*t+k+1];s<i;s++){
const i=u[s],r=j[i],d=Z[i];
if(A[i]!==O||(r===_&&d<=L))continue;
let b=0;
if(T>0){b=((X[i]-z)*V+(d-x)*I)/T;b=b<0?0:(b>1?1:b);}
const a=z+V*b-X[i],t=x+I*b-d,P=g[r]+o;
if(a*a+t*t<=P*P&&b<n){n=b;e=i;}
}
}
}
if(e<0)return false;
i.id=this.idOf(e);i.t=n;i.x=z+V*n;i.z=x+I*n;i.y=Math.min(em,B[j[e]]);
return true;
}



applyHit(h,s,r,b,x,z,n){
let i=this.slotOf(h);
if(i<0||this._fled)return s;
const k=m(this.x[i]),u=this.x[i],t=this.z[i],O=r>=1?r:1;
let e=s,a=0,o=u,c=t;
for(;;){
a++;o=this.x[i];c=this.z[i];
if(!this._damage(i,e,n)){e=0;break;}
e-=this._dmgUsed;
if(e<=0||a>=O||(i=this._behind(k,c))<0)break;
}
if(a>1&&this._built)this._streak(u,t,o,c);
return e>0?e:0;
}


_damage(i,e,r){
const t=this.hp[i];
if(e>=t){this._dmgUsed=t;this.hp[i]=0;this.kill(i,r);return true;}
this.hp[i]=t-e;this._dmgUsed=e;
const a=this._el();
if(a-this.hitT[i]>=Y.flashCool)this.hitT[i]=a;
return false;
}


_behind(k,c){
const y=this.state,Z=this.z,A=this.type,w=this._cs,u=this._cl;
for(let r=l(c),a=l(q.rangeZ);r>=a;r--){
let e=-1,n=q.rangeZ;
for(let s=w[r*t+k],i=w[r*t+k+1];s<i;s++){
const i=u[s],z=Z[i];
if(y[i]===O&&z<c&&z>n&&(A[i]!==_||z>L)){e=i;n=z;}
}
if(e>=0)return e;
}
return-1;
}



_collect(x,r,o,c){
const i=this._cs,u=this._cl,Z=this.state,j=this._cand,d=m(x-k),N=m(r+k);
let s=0;
if(this._fled)return 0;
for(let r=l(c+k),a=l(o-k);r>=a;r--){
for(let k=d;k<=N;k++)for(let a=i[r*t+k],e=i[r*t+k+1];a<e;a++)if(Z[u[a]]===O)j[s++]=u[a];
}
return s;
}


damageInCircle(x,z,r,o,c){
const p=r+K,u=this._cand;
let s=0;
for(let k=0,e=this._collect(x-p,x+p,z-p,z+p);k<e;k++){
const i=u[k],t=this.x[i]-x,a=this.z[i]-z,d=r+g[this.type[i]];
if(this.state[i]===O&&t*t+a*a<=d*d&&this._damage(i,o,c))s++;
}
return s;
}



damageInLine(x,n,o,i,c,z,r){
const a=r===r&&r!==undefined?r:Q.z0,Z=this.z,u=this._cand,p=o+K;
if(a>n)return 0;
let e=0,s=0;
for(let k=0,w=this._collect(x-p,x+p,a,n);k<w;k++){
const i=u[k],z=Z[i],r=o+g[this.type[i]],t=this.x[i]-x;
if(z>=a&&z<=n&&t<=r&&t>=-r&&(this.type[i]!==_||z>L))u[e++]=i;
}
const t=z>=0&&z<e?z|0:e;
for(let k=0;k<t;k++){
if(t<e){let i=k;for(let a=k+1;a<e;a++)if(Z[u[a]]>Z[u[i]])i=a;const a=u[k];u[k]=u[i];u[i]=a;}
if(this.state[u[k]]===O&&this._damage(u[k],i,c))s++;
}
return s;
}


damageInCone(x,z,e,t,b,r,o,c){
const y=Math.cos(b>Math.PI?b*Math.PI/180:b),n=Math.sqrt(e*e+t*t);
const a=n>0?e/n:0,I=n>0?t/n:-1,p=r+K,u=this._cand;
let s=0;
for(let k=0,e=this._collect(x-p,x+p,z-p,z+p);k<e;k++){
const i=u[k],e=this.x[i]-x,t=this.z[i]-z,d=Math.sqrt(e*e+t*t),n=g[this.type[i]];
if(this.state[i]===O&&d<=r+n&&(d<=n||(e*a+t*I)/d>=y)&&this._damage(i,o,c))s++;
}
return s;
}


_nearest(r,x,z,i){
let e=-1,n=Infinity;
for(let k=0;k<this.nLive;k++){
const i=this.live[k];
if(this.state[i]!==O||(r>=0&&this.type[i]!==r))continue;
const t=this.x[i]-x,a=this.z[i]-z,b=t*t+a*a;
if(b<n){n=b;e=i;}
}
return e>=0&&this._out(e,i);
}

_out(i,z){z.id=this.idOf(i);z.x=this.x[i];z.z=this.z[i];z.y=B[this.type[i]]*0.6;return true;}
nearest(x,z,n){return this._alive>0&&!this._fled&&this._nearest(-1,x,z,n);}
nearestOfType(t,x,z,e){const r=this.typeIndex(t);return r>=0&&this._byType[r]>0&&!this._fled&&this._nearest(r,x,z,e);}


highestHp(i,r=-Infinity){
let e=-1,n=-1;
if(this._fled)return false;
for(let k=0;k<this.nLive;k++){
const i=this.live[k],t=this.z[i];
if(this.state[i]===O&&this.mode[i]!==G&&t<0&&t>=r&&this.hp[i]>n){n=this.hp[i];e=i;}
}
if(e<0)return false;
i.hp=n;
return this._out(e,i);
}


densestCell(r,h,o,c,z){
const i=this._cc,d=m(r),N=m(h);
let n=0,e=-1;
if(this._fled)return false;
for(let r=l(c),a=l(o);r>=a;r--){
for(let k=d;k<=N;k++)if(i[r*t+k]>n){n=i[r*t+k];e=r*t+k;}
}
if(e<0)return false;
z.x=Q.x0+(e%t)+0.5;z.z=Q.z0+Math.floor(e/t)+0.5;z.n=n;
return true;
}


render(){
const e=f();
if(!this.active){this._sampleRef();return;}
if(this._built){
const r=this._el()-this._tickEl,s=this._carpet.material.uniforms;
this._cu.uSince.value=r>0.1?0.1:(r<0?0:r);
this._syncLights();
s.uFront.value=this._carpetFront;s.uDensity.value=this._density;this._carpet.visible=this._density>0;
if(this._trDirty){this._trDirty=false;this._trA.needsUpdate=true;this._trB.needsUpdate=true;}
if(this._goDirty){this._goDirty=false;this._goA.needsUpdate=true;this._goR.needsUpdate=true;}
}
this._governor();
this.perf.renderMs+=f()-e;this.perf.renderN++;
}


_sampleRef(){
const t=this.ctx,a=t.time;
if(!a||!t.state||!t.state.is('playing')){this._lastNow=-1;return;}
const e=this._lastNow<0?0:a.now-this._lastNow,R=this._refIv.length;
this._lastNow=a.now;
if(!(e>0)||e>E.hitchMs)return;
if(this._refN===R){this._refSum-=this._refIv[this._refHead];this._refN--;if(++this._refHead===R)this._refHead=0;}
let r=this._refHead+this._refN;if(r>=R)r-=R;
this._refIv[r]=e;this._refN++;this._refSum+=e;
while(this._refSum>E.refS*1000&&this._refN>1){
this._refSum-=this._refIv[this._refHead];this._refN--;if(++this._refHead===R)this._refHead=0;
}
}



_refMedian(){
const r=this._refN,I=this._refSort,a=this._refIv.length,e=this.ctx.engine,n=e&&e.frameTargetMs>0?e.frameTargetMs:1000/60;
let s=e&&e.sustainedFrameMs>0?e.sustainedFrameMs:n;
if(r>=10){
for(let k=0,e=this._refHead;k<r;k++){I[k]=this._refIv[e];if(++e===a)e=0;}
s=I.subarray(0,r).sort()[r>>1];
}
return s>n?s:n;
}


_governor(){
const t=this.ctx,a=t.time,n=t.engine,u=this._T,e=this._lastNow<0||!a?0:a.now-this._lastNow;
if(a)this._lastNow=a.now;
if((!t.state||t.state.is('playing'))&&e>0&&e<E.hitchMs){
const r=this._ivEma=this._ivEma>0?this._ivEma+(e-this._ivEma)*E.ema:e;
if(this._tier!=='sw'){
if(r>E.up*this._ref){this._slowT+=e;this._fastT=0;}
else{this._slowT=0;this._fastT=r<=E.raise*this._ref?this._fastT+e:0;}
if(this._slowT>=E.upS*1000&&this._govCap>u.floor){this.debugGovernor(-1);this._slowT=0;}
else if(this._fastT>=E.raiseS*1000&&this._govCap<u.cap){this.debugGovernor(1);this._fastT=0;}
}
this._floorT=this._govCap<=u.floor?this._floorT+e:0;
}
if(n&&n.scalerGuard){n.scalerGuard.exemptMs=this._frameMs;n.scalerGuard.dropOk=this._floorT>=E.dropOkS*1000;}
this._frameMs=0;
}


_logGov(){
const t=this._govCap;
i.cap=t;i.living=Math.floor(t*(1-e.dyingReserve));i.floor=this._T.floor;i.ref=this._ref;
if(this.ctx.events)this.ctx.events.emit('crowd:governor',i);
}

_syncLights(){
const i=this.ctx.render.lights,e=i.sun,t=i.hemi,r=1/Math.PI,s=this._cu;
if(e){
s.uSunDir.value.copy(_v.copy(e.position).sub(e.target.position).normalize());s.uSunCol.value.copy(e.color).multiplyScalar(e.intensity*r);
}
if(t){s.uSky.value.copy(t.color).multiplyScalar(t.intensity*r);s.uGround.value.copy(t.groundColor).multiplyScalar(t.intensity*r);}
s.uFill.value.copy(s.uSunCol.value).multiplyScalar(Y.fill[0]).add(P.copy(s.uSky.value).multiplyScalar(Y.fill[1]));
s.uWade.value=this.ctx.render.district.ground.wade||0;
}


setStreaks(i){if(this._built)this._tracers.visible=i;}

_streak(x,z,r,n){
const k=this._trNext,A=this._trA.array,I=this._trB.array,t=e.tracers;
this._trNext=k+1<t.cap?k+1:0;
A[k*4]=x;A[k*4+1]=t.y;A[k*4+2]=z;A[k*4+3]=this._el();
I[k*4]=r;I[k*4+1]=t.y;I[k*4+2]=n;I[k*4+3]=Math.max(0.02,Math.abs(z-n)/t.speed);
this._trDirty=true;
}

_goreAt(x,z,n){
const k=this._goNext,A=this._goA.array,t=this.ctx.rngFx,q=e.gore;
this._goNext=k+1<this._T.gore?k+1:0;
A[k*4]=x;A[k*4+1]=z;A[k*4+2]=q.size[0]+(q.size[1]-q.size[0])*(t?t.next():0.5);A[k*4+3]=n;
this._goR.array[k]=t?t.next()*6.283:0;
this._goDirty=true;
}


_build(){
if(this._built)return;
const i=this.ctx,g=i.render,d=g.uniforms.uTime,T=e.eye,[H,z,O]=Y.K;
const c=this._soft=!!(i.quality&&i.quality.software);
const P=this._tex=new DataTexture(this._texData,X,b,RGBAFormat,FloatType);
P.minFilter=NearestFilter;P.magFilter=NearestFilter;P.generateMipmaps=false;P.needsUpdate=true;
const s=this._cu=UniformsUtils.merge([UniformsLib.fog,{
uSince:{value:0},uDeathS:{value:Y.deathS},uFlash:{value:Y.flash},uBodyMax:{value:Y.bodyMax},uSac:{value:Y.sac},
uSunDir:{value:new U(0,1,0)},uSunCol:{value:new D(1,1,1)},uSky:{value:new D()},uGround:{value:new D()},
uFill:{value:new D()},uEyeHdr:{value:T.hdr},uChomp:{value:new Vector4(...W.common.chomp)},uEyeZ:{value:new Vector4(T.nearZ,T.bandZ,T.farZ,0)},
uEyeK:{value:new Vector2(T.band,T.far)},uFace:{value:ee},uGait:{value:0},uWade:{value:0},
}]);
s.uTime=d;s.uData={value:P};
const{tex:j,quads:N,piv:E}=eb(),o=PALETTE.zombie,q=u.map((c)=>e.units[c]);
const l=(a)=>({value:new Float32Array(a)}),A=(h)=>J(h).toArray();
s.uBody={value:this._bodyTex=j};s.uPiv={value:E};
s.uG=l(q.flatMap((e)=>[...e.gait,e.leg,e.arm]));
s.uP=l(q.flatMap((e,r)=>[e.armRest,e.bob,W[u[r]].limb.uJaw,e.wall]));
s.uPal=l(u.flatMap((e)=>ZOMBIE_COLORS.slice(0,5).map((c)=>o[e][c])).concat(ZOMBIE_COLORS.slice(5).map((c)=>o[c])).flatMap(A));
s.uSkin=l(e.skins.flat());s.uShirt=l(o.shirts.concat(o.hoods).flatMap(A));s.uHair=l(o.hairs.flatMap(A));
const y=(e,r)=>{const i={};for(const k in e)i[k]=e[k];return Object.assign(i,r);};
const L=(e,t,r,n)=>Object.assign(new C(Object.assign({
uniforms:y(s,{uBase:{value:0},uN:{value:0},uNoDisc:{value:0}}),vertexShader:e,fragmentShader:t,fog:true,defines:{GR_K:Y.K[r],GR_LOD:r},
},n)),{name:'crowd.lod'+r});
const f=(i,e,r)=>{const a=new Mesh(i,e);a.frustumCulled=false;a.name=e.name;a.userData.K=r;a.visible=false;return a;};
const a=this._group=new Group();
a.name='crowd';a.visible=this.active;

this._m0=f(S(N[0],H),L(M,en(false,c),0),H);
this._m1=f(S(N[1],z),L(M,en(true,c),1),z);
this._m2=f(S(1,O),L(ex,ej,2,{side:I}),O);
Object.assign(this._m2.material.uniforms,{uFar:l(q.flatMap((e)=>e.far)),uImp:l(u.flatMap((e)=>ew[e]))});
this._depthU=y(s,{uBase:{value:0},uN:{value:0},uNoDisc:{value:r}});
this._depth=this._m0.customDepthMaterial=new C({uniforms:this._depthU,vertexShader:M,fragmentShader:ek,
defines:{GR_K:H,GR_LOD:0,GR_DEPTH:1}});
this._depth.name='crowd.lod0.depth';

const x=(r,i,e,n)=>{
const P=new PlaneGeometry(i,1),g=new InstancedBufferGeometry();
P.translate(0,r,0);g.setIndex(P.index);g.setAttribute('position',P.attributes.position);
for(const k in e)g.setAttribute(k,e[k]);
g.instanceCount=n;
return g;
};
const p=(i,e,t,r,n)=>Object.assign(new C(Object.assign({
uniforms:Object.assign(UniformsUtils.merge([UniformsLib.fog,i]),{uTime:d}),vertexShader:e,fragmentShader:t,fog:true,
},n)),{name:r});
const Z=e.carpet,h=e.tiers.high.carpetRows,B=new Float32Array(h);
for(let k=0;k<h;k++)B[k]=k;
const k=p({uFront:{value:Z.front},uBack:{value:Z.back},uSpeed:{value:Z.speed},uHalf:{value:Z.half},uRows:{value:h},
uDensity:{value:0},uEyeCarpet:{value:T.carpet}},eq,ez,'crowd.carpet',{side:I});
Object.assign(k.uniforms,{uSunDir:s.uSunDir,uSunCol:s.uSunCol,uSky:s.uSky,uGround:s.uGround,uEye:{value:J(o.walker.eyes).multiplyScalar(T.hdr)}});
this._carpet=f(x(0.5,2,{aRow:new InstancedBufferAttribute(B,1)},h),k,1);
const t=e.tracers,m=(e,r)=>{const a=new InstancedBufferAttribute(new Float32Array(e*r),r);a.setUsage(DynamicDrawUsage);return a;};
this._trA=m(t.cap,4);this._trB=m(t.cap,4);this._trNext=0;this._trDirty=false;
for(let k=0;k<t.cap;k++){this._trA.array[k*4+3]=-1e4;this._trB.array[k*4+3]=0.001;}
this._tracers=f(x(0.5,1,{aA:this._trA,aB:this._trB},t.cap),p({uColor:{value:J(t.color).multiplyScalar(t.hdr)},
uLen:{value:t.len}},eE,eT,'crowd.tracers',{blending:AdditiveBlending,depthWrite:false,transparent:true,side:I}),1);
const n=e.tiers.high.gore;
this._goA=m(n,4);this._goR=m(n,1);this._goNext=0;this._goDirty=false;
for(let k=0;k<n;k++)this._goA.array[k*4+1]=500;
this._gore=f(x(0,1,{aG:this._goA,aR:this._goR},n),p({uColor:{value:J(e.gore.color)}},eA,eN,'crowd.gore',
{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),1);
this._tracers.renderOrder=5;this._gore.renderOrder=1;this._tracers.visible=true;this._gore.visible=true;
a.add(this._m0,this._m1,this._m2,this._carpet,this._tracers,this._gore);
g.scene.add(a);
this._built=true;
this._applyTier();
}





debugDemo(o){
const e=this.ctx,P=e.world,A=e.level;
if(!e.debug||!e.debug.enabled)return false;
o=o||{};
const r=o.alive>=0?o.alive|0:1300,n=o.queued>=0?o.queued|0:500,a=this._rng;
this.begin({seed:o.seed||1});
if(A)A.step=()=>{P.roadSpeed=0;};
P.roadSpeed=0;P.invulnerable=true;
if(e.zombies)e.zombies.killAll('cleanup');
if(e.gates)e.gates.reset();
if(e.pickups)e.pickups.reset();
if(e.squad)e.squad.setFormation('wall',{easeS:0});
if(e.render)e.render.setRig('hold',0);
if(e.weapons)e.weapons.setPolicy(this._demoPolicy);
const y=this._feed;
y.fill(0);
for(let k=0,s=0;k<r+n&&this.nFree>0&&s<50*(r+n);s++){
const e=k<r?q.wallZ-F-39.7*Math.pow(a.next(),1.6):q.feedZ[0]+(q.feedZ[1]-q.feedZ[0])*a.next();
const c=(a.next()*2-1)*(ef(e)-F),i=l(e)*t+m(c);
if(y[i]>=(k<r?4:q.feedDens))continue;
y[i]++;k++;
this._spawn(k<=r&&a.next()<0.2?1:0,c,e,(a.next()*2-1)*3.6,1);
}
this._demo=r+n;
return true;
}


debugGovernor(r){
const t=this._T;
if(this._tier==='sw')return this._govCap;
const i=this._govCap=r<0?Math.max(t.floor,Math.round(this._govCap*E.down)):Math.min(t.cap,Math.round(this._govCap*(1+E.step)));
this._logGov();
return i;
}

get debugMeshes(){
if(!this._built)return null;
return{lod0:this._m0,lod1:this._m1,lod2:this._m2,carpet:this._carpet,depth:this._depth,tracers:this._tracers,gore:this._gore,tex:this._tex};
}


stats(){
const P=this.perf,n=Math.min(P.nSteps,4096),r=Array.from(P.steps.subarray(0,n)).sort((a,n)=>a-n),t=this._govCap;
return{tier:this._tier,alive:this._alive,waiting:this.waiting,queued:this._qN,kills:this.kills,bites:this.bites,
drawn:[this._n0,this._n1e-this._n0,this._nd-this._n1e],drawnTotal:this._nd,drawn40:this._drawn40,drawnDying:this._drawnDying,
culled:this._culled,
undrawn:this._undrawn,carpetFront:this._carpetFront,governorCap:t,livingCap:Math.floor(t*(1-e.dyingReserve)),floor:this._T.floor,
reference:this._ref,dropOk:this._floorT>=E.dropOkS*1000,shadowCasters:this._built&&this._m0.castShadow?this._depthU.uN.value:0,
tickA:P.nA?P.msA/P.nA:0,tickB:P.nB?P.msB/P.nB:0,stepMean:n?r.reduce((a,n)=>a+n,0)/n:0,
stepP95:n?r[Math.floor(0.95*(n-1))]:0,
stepMax:n?r[n-1]:0,renderMs:P.renderN?P.renderMs/P.renderN:0,uploads:P.uploads,uploadBytes:this._built?X*b*16:0};
}


debugReset(){const P=this.perf;P.msA=0;P.nA=0;P.msB=0;P.nB=0;P.renderMs=0;P.renderN=0;P.nSteps=0;P.uploads=0;}
}
