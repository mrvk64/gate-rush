/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */





































import{
InstancedMesh,InstancedBufferAttribute,Mesh,PlaneGeometry as I,BoxGeometry,ShaderMaterial as eN,MeshBasicMaterial,
Color as ta,Vector3 as eR,Quaternion,Matrix4,DynamicDrawUsage,AdditiveBlending as tn,NormalBlending,DoubleSide,LinearSRGBColorSpace,
CustomBlending,MinEquation,OneFactor,
UniformsLib,UniformsUtils,
}from'three';
import{clamp as z,vibrate}from'./util.js';
import{
WORLD as eh,SQUAD as O,FIRE as tr,GATE_RULES as b,ZOMBIES as em,BOSSES as eI,WEAPONS as D,GEAR as ee,TROOPS,PICKUPS as V,RENDER as H,PALETTE as s,JUICE as e,CHASE as ti,
}from'./data.js';
import{
makeParticleMaterial,makeDecalMaterial,fxColorIndex as eS,FX_COLOR as Q,PACKED_COLOR,PARTICLE_KIND as p,PARTICLE_ADDITIVE,GOO_EDGE,DECAL_KIND as o,
}from'./fxmaterials.js';




const eO=Math.PI/180;
const ts=12;
const tP=(1<<ts)-1;
const aW=s.glyph.emissive;
const aK=2.0;


const to=e.label.gain>0?e.label.gain:0.82;
const aX=1.1;
const aJ=1.0;
const eC=1.05;
const ef=to;
const eL=1.6;
const ep=e.caps.particlesPerMesh;
const tc=3;


const i=p.spark,eg=p.goo,tG=p.muzzle,K=p.smoke;
const et=p.gold,P=p.confetti,A=p.dust;
const aQ=p.splash,eD=p.coinSparkle;
const h=p.chip,ea=p.helmet,tV=p.lens;
const tY=14;


const tl=o.ring,td=o.lane,ev=o.splat,aZ=o.xband;
const a$=o.arc,a_=o.swipe,ne=o.scorch;
const f=o.goo,tB=o.wave,tW=o.crack,tK=o.scorch;


const c=Q.spark,nt=Q.muzzle,m=Q.gold,tu=Q.blue,ey=Q.acid;
const na=Q.flame,eU=Q.smoke,w=Q.dust,tX=Q.white;
const eb=Q.rocket,nn=Q.splash,ew=Q.goo,nr=Q.confetti0;
const ni=Q.confettiCount,tJ=Q.shield;
const eH=[Q.plus,Q.mult,Q.minus,Q.div,Q.zero,Q.item,
eS(b.colors.sprint.tint),eS(b.colors.wall.tint)];






const g=new Float32Array([0.35,0.6,tr.muzzleFlash.ms/1000,1.2,0.8,0.5,2.6,0.8,0.4,0.55,0.45,1.6,1.7,1.8]);
const R=new Float32Array([0.12,e.goo.size,tr.muzzleFlash.size,0.5,0.13,0.1,0.16,0.38,0.3,0.16,0.11,0.26,0.36,0.3]);
const E=new Float32Array([5.0,4.0,0.0,0.8,5.0,3.0,7.0,1.4,1.0,3.6,1.6,4.2,1.3,0.0]);
const j=new Float32Array([0.55,0.55,0.0,0.8,0.85,0.5,0.95,0.35,0.7,0.75,0.5,0.6,0.5,0.0]);
const G=new Float32Array([-9.8,-e.goo.gravity,0,0.6,-7.5,-9.8,-2.2,0.3,1.5,-9.8,-1.0,-17,-14,0]);
const th=new Float32Array([1,1,0,1,1,1,1,1,0,1,1,1,1,0]);
const tm=new Int8Array([c,ew,nt,eU,m,tu,-1,w,na,nn,m,eU,Q.helmet,ew]);


const tf=E[i],tp=j[i],tg=g[i],tQ=R[i];
const tv=G[i],ns=R[i]*e.goo.bossSpark;
const no=b.panel.bottom+0.15;
const ty=0.25;
const CK=e.crowdKills;
const _=e.goo;
const nc=new Float32Array([2.0,0.5,1.0,0.4,0.7,0.45,1.3,0.35]);
const nl=PACKED_COLOR+s.road.curb;



const nd=0,tZ=1,tb=2,t$=3,tw=4,t_=5,ek=6,eM=7;
const nu=Object.freeze({hitSpark:nd,gateSpark:tZ,max:tb,flip:t$,
rocket:tw,splat:t_,bossDeath:ek,coinFountain:eM});
const eF=new Int16Array([e.bursts.hitSpark,e.bursts.gateSpark,e.bursts.max,
e.bursts.flip,e.bursts.rocket,e.bursts.splat,e.bursts.bossDeath,e.bursts.coinFountain]);
const nh=new Int8Array([i,i,et,i,i,aQ,P,et]);
const ae=new Int8Array([c,c,m,tu,eb,ey,-1,m]);
const tk=new Float32Array([1.0,0.8,1.1,1.2,2.2,1.0,1.0,1.0]);
const nm=tf*tk[tZ];


const nf=24;
const at=0.25;
const np=0.35;
const en=44;
const eP=20;
const ng=110;
const nv=10;
const ny=8;
const nb=0.05;
const aa=0.18;
const nw=0.6;
const an=0.15;
const ar=0.35;
const nk=0.18;
const nx=0.55;
const nj=60;
const nq=1.15;
const nz=0.5;
const ai=0.12;
const ao=0.12;
const nE=1;
const ac=3;
const nT=eI.radius*3;
const nA=0.08;
const nN=0.06;
const U=28,BM=11;
const nR=s.tracer.sniper,ex=e.bolt;
const al=1.0;
const nI=1.0;


const ad=e.damageNumber.mergeSeconds>0?e.damageNumber.mergeSeconds:0.12;
const au=0.35;
const k=8;
const eG=1.45;




const tx=e.damageNumber.bossScale;
const nS=e.damageNumber.bossSide;
const nO=e.damageNumber.bossRise;
const eV=Math.max(1,e.damageNumber.bossSlots|0);
const ah=Math.max(1,Math.min(e.caps.bossNumbers|0,2*eV));





const am=Math.max(1,Math.min(eV,e.damageNumber.bossRows>0?e.damageNumber.bossRows|0:eV));
const tj=Math.max(1,Math.min(ah,2*am));
const nC=Math.max(ad,(e.floater.life>0?e.floater.life:0.7)/tj);
const nL=1.3;

const tq=eI.radius*2;




const eY=9999;
const nD=14;
const af=3;
const nU=6;
const nH=eh.gravity;
const nM=1.0;
const nF=0.8;
const ap=0.55;
const nP=0.35;
const tz=[2,4];
const tE=[2,4];
const ej=[0.5,0.4,0.05];
const eB=0,eW=1,tT=2;
const ag=0.55;
const av=1.9;
const ay=0.25;
const ab=0.62;
const aw=0.45;
const nG=4.5;
const nV=0.3;
const ak=2.5;
const ax=1.5;
const aj=6;
const nY=9.5;
const aq=2.0;
const eK=H.bloom.deathRise;
const eX=0.15;
const nB=0.35;
const nW=60;
const tA=24;


const d=5;

const tN=e.floater.size;
const tR=e.floater.lossScale>0?e.floater.lossScale:1;
const az=e.floater.lossScaleBig>0?e.floater.lossScaleBig:tR;
const nK=e.floater.lossBigFrom>0?e.floater.lossBigFrom|0:3;


const aE=e.label.plateAlpha;
const tI=e.label.platePad;
const eq=0.74;
const aT=0.5;
const er=1.12;
const tS=0.16;

const tO=0.6;
const tC=H.bloom.threshold*0.9;


const nX=tO/(eq+2*tI+2*tO);
const nJ=64;



const nQ=40,nZ=41,aA=42,n$=43,aN=44;
const aR=270;
const eJ=45;
const n_=120;
const eQ=0.25;
const eZ=e.label.pale;




const a=-0;


const u=256;
const tL=4*u;
const e$=[''];
e$.length=0;
for(let i=0;i<=tL;i++)e$.push(i/u);
const Y=e.caps.labelQuads;
const B=e.caps.badgeQuads;


const aI=H.atlas.rows[0].concat(H.atlas.rows[1]);
const e_=aI.length;
const ez=10,ei=11,aS=12,re=13;


function tD(t){
if(t>=48&&t<=57)return t-48;
switch(t){
case 43:return ez;
case 45:case 0x2212:return ei;
case 120:case 88:case 0xD7:case 42:return aS;
case 47:case 0xF7:return re;
case 77:return 14;case 65:return 15;
case 46:return 17;case 0x2605:return 18;case 0x26A1:return 19;
default:return-1;
}
}






function es(P,o,c,i,t){
let e=Math.round(Math.abs(c));
const a=e>eY?1:0;
if(a===1)e=eY;
let k=1;
for(let i=e;i>=10;i=Math.floor(i/10))k++;
const r=a===1&&k+1<=t;
const u=i>=0&&k+1+(r?1:0)<=t;
let n=0;
if(u)P[o+n++]=i;
for(let i=k-1;i>=0;i--){
P[o+n+i]=e%10;
e=Math.floor(e/10);
}
n+=k;
if(r)P[o+n++]=ez;
return n;
}




const rt=`
attribute vec4 iGlyph; attribute float iPopTime; attribute vec3 iColor;
varying vec2 vUv; varying vec3 vColor;
void main() {
vUv = vec2(mix(iGlyph.x, iGlyph.z, uv.x), mix(iGlyph.y, iGlyph.w, uv.y));
vColor = iColor;
#ifdef USE_INSTANCING
mat4 im = instanceMatrix;
#else
mat4 im = mat4(1.0);
#endif
vec4 mv = modelViewMatrix * vec4(im[3].xyz, 1.0);
mv.xy += position.xy * vec2(length(im[0].xyz), length(im[1].xyz));
gl_Position = projectionMatrix * mv;
}
`;
const ra=`
uniform sampler2D uAtlas; uniform float uHasAtlas;
varying vec2 vUv; varying vec3 vColor;
void main() {
vec4 t = uHasAtlas > 0.5 ? texture2D(uAtlas, vUv) : vec4(1.0);
float peak = max(vColor.r, max(vColor.g, vColor.b));
float a = t.a * clamp(peak / 0.2, 0.0, 1.0);
if (a < 0.004) discard;
gl_FragColor = vec4(t.rgb / max(t.a, 0.0001) * vColor, a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}
`;








const aO=`
varying vec2 vUv; varying vec2 vSize;
void main() {
vUv = uv;
#ifdef USE_INSTANCING
mat4 im = instanceMatrix;
#else
mat4 im = mat4(1.0);
#endif
vSize = vec2(length(im[0].xyz), length(im[1].xyz));
vec4 mv = modelViewMatrix * vec4(im[3].xyz, 1.0);
mv.xy += position.xy * vSize;
gl_Position = projectionMatrix * mv;
}
`;
const aC=`
uniform float uRadius;
#ifdef PLATE_CLAMP
uniform float uCeil; uniform float uCeilHalo; uniform float uHaloFrac;
#else
uniform vec3 uColor; uniform float uAlpha; uniform float uInflate;
#endif
varying vec2 vUv; varying vec2 vSize;
void main() {
#ifdef PLATE_CLAMP
float halo = vSize.y * uHaloFrac;
vec2 hs = vSize * 0.5 - halo;
#else
vec2 hs = vSize * (0.5 / uInflate);
#endif
float r = min(hs.x, hs.y) * uRadius;
vec2 q = abs((vUv - 0.5) * vSize) - (hs - r);
float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
float aa = max(fwidth(d), 1e-5);
#ifdef PLATE_CLAMP
if (d > halo) discard;
float t = max(0.0, d / halo - 0.6) / 0.4;
float capOut = uCeilHalo * exp2(t * 7.0);
gl_FragColor = vec4(vec3(mix(uCeil, capOut, smoothstep(-aa, aa, d))), 1.0);
#else
float cov = 1.0 - smoothstep(-aa, aa, d);
if (cov < 0.003) discard;
gl_FragColor = vec4(uColor, uAlpha * cov);
#endif
#include <tonemapping_fragment>
#include <colorspace_fragment>
}
`;




const n=new ta();
const l=new eR();
const _q=new Quaternion();
const aL=new Matrix4();
const aD=new eR();
const L=new eR();
const aU=new eR();
const x={u0:-0,v0:-0,u1:1,v1:1,advance:0.62};
const F={x:a,y:a};
const J={x:a,y:a};
const tU={x:a};
const rn=6;
const rr=0.9;
const aH=V.items.find((e)=>e.indexOf('troop.')===0)||null;
const aM={volume:nx,pitch:1,value:0};
const q=new Float32Array(3);
const S=new Float64Array(6);
const X=new Float32Array(7);
const RS=new Uint32Array(1);


function r(){
let e=RS[0];
e^=e<<13;e^=e>>>17;e^=e<<5;
RS[0]=e;
return(e>>>0)/4294967296;
}
const t=new Float32Array(12);
const T=new Float64Array(3);
const eo={volume:1,pitch:1,delayMs:0,pos:{x:-0,z:-0}};
const N=e.caps.decals;


function eE(e,k){
n.setHex(e);
q[0]=n.r*k;q[1]=n.g*k;q[2]=n.b*k;
}


function eT(e,t){
n.setHex(e);
const a=Math.max(n.r,n.g,n.b);
const k=a>1e-4?t/a:0;
q[0]=n.r*k;q[1]=n.g*k;q[2]=n.b*k;
}






function eA(P,o){
P[o]=S[3];P[o+1]=0;P[o+2]=0;P[o+3]=0;
P[o+4]=0;P[o+5]=S[4];P[o+6]=0;P[o+7]=0;
P[o+8]=0;P[o+9]=0;P[o+10]=S[5];P[o+11]=0;
P[o+12]=S[0];P[o+13]=S[1];P[o+14]=S[2];P[o+15]=1;
}



const aF=1.70158;
function ec(t){const u=1-t;return 1-u*u;}
function W(t){const u=1-t;return 1-u*u*u;}
function el(e){if(e<0.5)return 4*e*e*e;const u=2-2*e;return 1-u*u*u*0.5;}
function tH(a,t){const u=a-1;return 1+u*u*((t+1)*u+t);}


const te=0.18;
function aP(u){return u<te?ec(u/te):1;}
function tM(u){return u>0.6?el((u-0.6)/0.4):0;}





function aG(t){
let e=Math.imul(t|0,0x27D4EB2D)^0x165667B1;
e=Math.imul(e^(e>>>15),0x2C1B3C6D);
e=Math.imul(e^(e>>>12),0x297A2D39);
e^=e>>>15;
return e>>>2;
}
const ri=new Float64Array([0,37.1,71.7]);
const tt=new Float64Array(3);
const aV=1/1073741824;


function aY(P,o){
for(let i=0;i<16;i++)P[o+i]=0;
P[o+15]=1;
}






function rs(){}


function ro(){this._grPending=false;}


function aB(e){
e._grRange={start:0,count:0};
e._grPending=false;
e.clearUpdateRanges=rs;
e.onUploadCallback=ro;
return e;
}






function v(e,i,n){
const a=e.itemSize;
const c=i*a,u=(n+1)*a;
const t=e._grRange;
const L=e.updateRanges;
if(L.length!==1||L[0]!==t){L.length=0;L.push(t);e._grPending=false;}
if(!e._grPending){
t.start=c;t.count=u-c;
e._grPending=true;
}else{
const e=t.start+t.count;
if(c<t.start)t.start=c;
t.count=(u>e?u:e)-t.start;
}
e.needsUpdate=true;
}


function Z(e,a){
e.count=a;
e.visible=a>0;
}


function $(F,t){
return aB(new InstancedBufferAttribute(new Float32Array(F*t),t).setUsage(DynamicDrawUsage));
}


function y(n,a,i,t){
const e=new InstancedMesh(n,a,i);
aB(e.instanceMatrix.setUsage(DynamicDrawUsage));
Z(e,0);
e.frustumCulled=false;
e.renderOrder=t;
e.matrixAutoUpdate=false;
e.castShadow=false;
e.receiveShadow=false;
return e;
}


function rc(){
try{
if(typeof window!=='undefined'&&typeof window.matchMedia==='function')return window.matchMedia('(prefers-reduced-motion: reduce)');
}catch(_){}
return null;
}


function ed(e,t){
const a=e.debug&&e.debug.dropped;
if(a)a[t]=(a[t]|0)+1;
}






class DomSprite{
constructor(e,t){
this._manage=t!==false;
this.el=e;
this.shown=false;
this._typed=false;

this._qx=-1e6|0;this._qy=-1e6|0;this._qs=-1;this._qa=-1;
try{
const r=typeof globalThis!=='undefined'?globalThis:null;
if(r&&typeof r.CSSTranslate==='function'&&typeof r.CSSScale==='function'&&typeof r.CSSTransformValue==='function'
&&r.CSS&&typeof r.CSS.px==='function'&&typeof r.CSS.number==='function'&&e.attributeStyleMap){
this._tx=r.CSS.px(0);this._ty=r.CSS.px(0);this._s=r.CSS.number(1);this._o=r.CSS.number(1);
this._tv=new r.CSSTransformValue([new r.CSSTranslate(this._tx,this._ty),new r.CSSScale(this._s,this._s)]);
e.attributeStyleMap.set('transform',this._tv);
e.attributeStyleMap.set('opacity',this._o);
this._typed=true;
}
}catch(_){this._typed=false;}
if(this._manage)this.hide();
}

show(){if(!this.shown){this.shown=true;if(this._manage)this.el.style.display='block';}}
hide(){this.shown=false;if(this._manage)this.el.style.display='none';}






move(k,n,s,w){
const a=Math.round(k)|0,y=Math.round(n)|0;
let t=Math.round(s*u)|0,e=Math.round(w*u)|0;
if(t<0)t=0;else if(t>tL)t=tL;
if(e<0)e=0;else if(e>u)e=u;
if(a===this._qx&&y===this._qy&&t===this._qs&&e===this._qa)return;
const r=e!==this._qa;
this._qx=a;this._qy=y;this._qs=t;this._qa=e;
if(this._typed){
try{
this._tx.value=a;this._ty.value=y;this._s.value=e$[t];
const L=this.el.attributeStyleMap;
L.set('transform',this._tv);
if(r){this._o.value=e$[e];L.set('opacity',this._o);}
return;
}catch(_){this._typed=false;}
}

this.el.style.transform='translate3d('+a+'px,'+y+'px,0) scale('+(t/u).toFixed(3)+')';
if(r)this.el.style.opacity=(e/u).toFixed(3);
}
}









class CountLabel{
constructor(e){
this._fx=e;

this.target=0;
this.shown=a;
this.from=a;
this.tweenT=a;
this.tweenDur=a;
this.now=a;
this.punchT=a;this.punchT=1;
this.punchAmp=a;
this.flashT=a;
this.flashDur=a;
this.flashRGB=new Float32Array(3);
this.badgeN=0;
this.badgeGlyph=new Uint8Array(B);
this.badgeT=a;
this.badgeHideAt=a;this.badgeHideAt=-1;
this.tickAcc=a;
this.lastTickInt=-1;
this.x=a;this.y=a;this.z=a;
this.hasPos=false;
this.mPerPx=0.01;
this.height=0.5;
this.width=0.5;
this.plateH=0.5;
this.digits=new Uint8Array(Y);
this.nDigits=1;
this.shownInt=-1;
this.glyphDirty=true;
}


setCount(n){
const a=z(Math.round(n)||0,0,O.countCap);
this.target=a;this.shown=a;this.from=a;
this.tweenDur=0;this.tweenT=0;
this.flashDur=0;
if(this.badgeN>0){this.badgeN=0;this.glyphDirty=true;}
this.badgeHideAt=-1;
this._punch(nq);
this._fx._labelPending=-1;
}


tweenTo(n){
const a=z(Math.round(n)||0,0,O.countCap);
if(a<this.shown-1e-6){this.snapTo(a);return;}
this.target=a;
const u=a-this.shown;
if(u<=1e-6)return;
const L=e.label;
this.from=this.shown;
this.tweenT=0;
this.tweenDur=Math.max(1/60,Math.min(L.tweenMax,L.tweenPer*u));
this.tickAcc=0;
this._punch(L.punchUp);
this._flash(s.flash.gain,L.flashUp);
if(this.badgeHideAt>=0){
const a=this.now+this.tweenDur+ar;
if(a>this.badgeHideAt)this.badgeHideAt=a;
}
}


snapTo(n){
const a=z(Math.round(n)||0,0,O.countCap);
if(a===this.target&&this.tweenDur===0&&a===Math.round(this.shown))return;
this.target=a;
if(this.tweenDur>0&&a>this.shown){
this.from=this.shown;this.tweenT=0;
this.tweenDur=Math.max(1/60,Math.min(e.label.tweenMax,e.label.tweenPer*(a-this.shown)));
}else{
this.shown=a;this.from=a;this.tweenDur=0;
}
this._punch(e.label.punchDown);
this._flash(s.flash.loss,e.label.flashDown);
}


showMult(a,t){
const r=typeof a==='string'?a:String(a);
let n=0;
for(let i=0;i<r.length&&n<B;i++){
const t=tD(r.charCodeAt(i));
if(t>=0)this.badgeGlyph[n++]=t;
}
this._badge(n,t);
}


_showMultValue(e,t){
this.badgeGlyph[0]=aS;
const n=1+es(this.badgeGlyph,1,e,-1,B-1);
this._badge(n,t);
}

_badge(n,t){
this.badgeN=n;
this.badgeT=0;
this.badgeHideAt=n>0?this.now+Math.max(0,t)+ar:-1;
this.glyphDirty=true;
}

_punch(_){this.punchAmp=_-1;this.punchT=0;}

_flash(e,a){
eT(e,aX);
this.flashRGB[0]=q[0];this.flashRGB[1]=q[1];this.flashRGB[2]=q[2];
this.flashDur=a;this.flashT=0;
}


_clear(){
this.target=0;this.shown=0;this.from=0;this.tweenDur=0;this.tweenT=0;
this.punchT=1;this.punchAmp=0;this.flashDur=0;this.flashT=0;
this.badgeN=0;this.badgeHideAt=-1;this.tickAcc=0;this.lastTickInt=-1;
this.shownInt=-1;this.glyphDirty=true;
}


_advance(t){
this.now+=t;
if(this.tweenDur>0){
this.tweenT+=t;
const u=this.tweenT>=this.tweenDur?1:this.tweenT/this.tweenDur;
this.shown=this.from+(this.target-this.from)*W(u);

this.tickAcc+=t;
const n=e.label.tickMs/1000;
if(this.tickAcc>=n){
this.tickAcc-=n*Math.floor(this.tickAcc/n);
const a=Math.round(this.shown);
if(a!==this.lastTickInt){
this.lastTickInt=a;
this._fx._labelTick(u);
}
}
if(u>=1){this.shown=this.target;this.tweenDur=0;}
}
if(this.punchT<1)this.punchT+=t/e.label.spring;
if(this.flashDur>0){
this.flashT+=t;
if(this.flashT>=this.flashDur)this.flashDur=0;
}
if(this.badgeHideAt>=0){
this.badgeT+=t;
if(this.now>=this.badgeHideAt&&this.tweenDur===0){this.badgeHideAt=-1;this.badgeN=0;this.glyphDirty=true;}
}
const a=Math.round(this.shown);
if(a!==this.shownInt){
this.shownInt=a;
this.nDigits=es(this.digits,0,a,-1,Y);
this.glyphDirty=true;
}
}


_scale(){
const u=this.punchT;
if(u>=1)return 1;
return 1+this.punchAmp*Math.exp(-5*u)*Math.cos(3*Math.PI*u);
}


setWorldPos(x,y,z){
if(!(x===x&&y===y&&z===z))return;
this.x=x;this.y=y;this.z=z;
this.hasPos=true;
this._fx._writeLabel(this);
}
}






const C=2;
const M=5;

class Label2{
constructor(){
this.on=new Uint8Array(C);
this.n=new Uint8Array(C);
this.glyph=new Uint8Array(C*M);
this.pos=new Float32Array(C*3);
this.px=new Float32Array(C);
this.pin=new Float32Array(C);
this.rgb=new Float32Array(C*3);
this.pinnedNow=new Uint8Array(C);
this.any=false;
}






set(i,e,r,s,a,x,y,z,t){
if(!(i>=0&&i<C)||!(x===x&&y===y&&z===z))return;
const o=i*M;
let n=e>=0?es(this.glyph,o,e,-1,M-1):0;
const u=r?tD(r.charCodeAt(0)):-1;
if(u>=0)this.glyph[o+n++]=u;
this.n[i]=n;
this.pos[i*3]=x;this.pos[i*3+1]=y;this.pos[i*3+2]=z;
this.px[i]=a>0?a:O.label.px;
this.pin[i]=t>0&&t<1?t:0;
eE(s,to);
this.rgb[i*3]=q[0];this.rgb[i*3+1]=q[1];this.rgb[i*3+2]=q[2];
this.on[i]=n>0?1:0;
this.any=true;
}

hide(i){if(i>=0&&i<C){this.on[i]=0;this.pinnedNow[i]=0;}}

hideAll(){this.on.fill(0);this.pinnedNow.fill(0);}


pinned(i){return i>=0&&i<C&&this.pinnedNow[i]===1;}
}




const rl=['plus','mult','minus','div','zero','item','sprint','wall'];




const rd=`
uniform float uLen;
varying vec2 vP;
#include <fog_pars_vertex>
void main() {
vP = vec2(position.x, (position.z + 0.5) * uLen);
vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`;
const ru=`
uniform vec3 uColor;
uniform float uAlpha;
uniform float uTime;
uniform float uChev;
varying vec2 vP;
#include <fog_pars_fragment>
void main() {
float edge = smoothstep(0.5, 0.36, abs(vP.x));
float c = fract((vP.y + uTime * ${ti.ribbon.crawl.toFixed(2)}) / uChev - abs(vP.x) * 1.4);
float chev = smoothstep(0.0, 0.08, c) * smoothstep(0.36, 0.2, c);
gl_FragColor = vec4(uColor * uAlpha * edge * (0.45 + 0.55 * chev), 1.0);
#include <fog_fragment>
}`;
const eu=b.panel.bottom+b.panel.h*0.5;
const tF=18;

export class Fx{
constructor(e){
this.ctx=e;

this.label=new CountLabel(this);
this.label2=new Label2();
this._inited=false;
this._priming=false;
this._primeMs=a;
this._cam=null;
this._rsize=null;
this._offs=null;
this._labelPending=a;this._labelPending=-1;
this._labelHideT=a;this._labelHideT=-1;
this._introFade=a;this._introFade=1;
this._pale=a;
this._renderRef=null;
this._lastCount=0;

this._ckN=0;this._ckCoins=a;this._ckX=a;this._ckZ=a;this._ckT=a;this._ckCoinT=a;
this._ckCx=a;this._ckCz=a;


this._delay=a;this._gooLeft=0;this._puffLeft=0;this._helmLeft=0;this._puddleAt=a;this._dropAt=a;
this._deadWait=a;this._deadWait=-1;this._deadX=a;this._deadZ=a;this._deadCoins=false;this._twins=false;
}




init(){
const p=this.ctx;
const t=p.render||null;
this._scene=t&&t.scene?t.scene:null;
const m=t&&t.uniforms&&t.uniforms.uTime?t.uniforms.uTime:null;
this._uTime=m||{value:0};
this._ownTime=m===null;
this._ownGeos=[];
this._ownMats=[];
this._meshes=[];



this._real=a;
this._shakeT=a;
this._trauma=a;
this._fovAmp=a;this._fovT=a;this._fovDur=a;
this._desatT=a;this._desatT=-1;
this._bloomT=a;this._bloomT=-1;
this._hitBudget=tA;
this._lastHaptic=a;this._lastHaptic=-1e9;
this._boosterOn=false;
this._labelVisible=false;
this._lossF=-1;this._lossTime=a;this._lossTime=-1e9;this._lossK=0;
this._biteVigAt=a;this._biteVigAt=-1e9;
this._biteSumAt=a;this._biteSumAt=-1e9;this._biteSum=0;
this._lastHitDmg=a;this._lastHitStamp=-1;this._lastHitAcc=-1;this._hitStamp=0;
this._shieldDecal=-1;
this._pCap=ep;
this._tier=0;
this._fallbackSeed=0x9E3779B9>>>0;

this._buildParticles(t);
this._buildGlyphs(t);
this._buildDecals(t);
this._buildRibbon();
this._buildShards();
this._buildBeams();
this._buildDom();
if(this._scene)for(let i=0;i<this._meshes.length;i++)this._scene.add(this._meshes[i]);


this._weaponColor=new Map();
const r=Object.keys(D);
for(let i=0;i<r.length;i++)this._weaponColor.set(D[r[i]].id,D[r[i]].color);
const o=Object.keys(ee);
for(let i=0;i<o.length;i++)this._weaponColor.set(ee[o[i]].id,ee[o[i]].color);
const n=Math.max(0,Math.round(e.ui.starStagger*1000)-e.haptics.star);
this._starPatterns=[null,[e.haptics.star],[e.haptics.star,n,e.haptics.star],
[e.haptics.star,n,e.haptics.star,n,e.haptics.star]];

eE(s.glyph.fill,to);
this._white=new Float32Array([q[0],q[1],q[2]]);
eT(s.gate.mult.tint,aJ);
this._badgeRGB=new Float32Array([q[0],q[1],q[2]]);

this._readSettings();
this._applyQuality(p.quality&&p.quality.params?p.quality.params:null);
this._labelVisible=this._labelStateOk(p.state&&p.state.current);
this._subscribe();
this._inited=true;
this.reset();
return this;
}











prime(){
const L=this.label;
const c=this._labelVisible,t=performance.now();
this._priming=true;
try{


const F={x:a,y:a,roll:a};
let t=-1;
for(let i=0;i<aR;i++){
if(i%eJ===0&&i<aR-n_)t=this._primeWave(i);
if(t>=0&&i%eJ===eJ>>1){this.removeDecal(t);t=-1;}
this.update(1/60,1/60);
this._labelVisible=(i&7)!==7;
L.setWorldPos(0.5+i*0.001,2.6,0.8);
this.getShake(F);
this.getFovKick();
if((i&15)===0)void this.particleCount;
}
}catch(_){this._primeError=_;}
this._priming=false;
this._labelVisible=c;
this.reset();
this._primeMs+=performance.now()-t;
}


_primeWave(a){
const L=this.label;
for(let m=0;m<2;m++){const e=this._pm[m];if(a===eJ)e.next=e.cap-1;}
for(let i=0;i<tY;i++)this._emitRaw(i,2,0.5,1.5,-6.5,0,0.5,0,1.5,0.5,0.25,0.15,-9.8,0.5,i===P?-1:c);
for(let i=0;i<eF.length;i++)this._burstColored(i,0.5,1.5,-6.5,ae[i],0.05);
this._shatter(0.5,-6.5,b.panel.w,b.panel.h,s.flash.gain,eW);
this._shatter(0.5,-6.5,b.panel.w,b.panel.h,s.flash.loss,eB);
this._shatter(0.5,-6.5,b.panel.w,b.panel.h,s.flash.loss,tT);
this._allocDecal(tK,0.5,-6.5,ak,ax,eb,false,true);
this._spawnBeam(0.5,1.5,2.5,0.5,1.0,-8.5);
this.bolt(0.5,1.5,2.5,0.5,1.0,-8.5,s.boss.core);
const i=this._allocDecal(tl,0.5,-6.5,2,0.6,c,false,false);
this._allocDecal(td,0.5,-6.5,2,0.6,c,false,true);
this._allocDecal(ev,0.5,-6.5,2,0.6,ey,false,true);
this._allocDecal(aZ,0.5,-6.5,2,0.6,c,false,false);

this._allocDecal(tl,0.5,-6.5,2,0.6,c,false,false,1);
this._allocDecal(a$,0.5,-6.5,2,0.6,ey,false,false,1);
this._allocDecal(a_,0.5,-6.5,2,0.6,Q.brute,false,false,1);

this._emitGoo(9,0.5,1.5,-6.5,0,1,0,2.5,0.5,0.2,1,0);
this._land(0.5,-6.5,2);
this._burstGoo(0.5,2.5,-6.5,0.4,2);
const n=this._allocDecal(td,0.5,-6.5,2,Infinity,c,true,false);
this.moveDecal(i,0.7,-6.4);this.decalProgress(i,0.5+a*1e-3);
this._floaterNum(12,ez,0.5,1.5,-6.5,s.flash.gain,1.2,0.7,0.6,eC);
this.floater('-3',0.5,1.5,-6.5,s.glyph.fill);
const t=this._floaterNum(1,ei,0.5,av,-6.5,s.flash.loss,e.floater.rise,e.floater.life,e.floater.size,eC);
if(t>=0)this._besideLabel(t,(a&1)===0?this._lossSide():1);
this._numberSpawn(37.5,0.5,2.5,-6.5,s.glyph.fill,tx,ef,-2);
this._numberSpawn(12.5,0.5,2.5,-6.5,s.glyph.fill,1,ef,0);
this._numberSpawn(88.5,0.5,2.5,-6.5,s.gate.max,eG,eL,-1);
this._numberSpawn(12345.5,0.5,2.5,-6.5,s.gate.max,eG,eL,-1);
this._accDamage(0,true,3.5,0.5,2.5,-6.5);
this._accDamage(1,false,2.5,0.5,2.5,-6.5);
this._accDamage(1,false,9998.5,0.5,2.5,-6.5);
this._labelVisible=true;
L.setCount(5);L.tweenTo(23+(a&7));L._showMultValue(3,0.05);L.snapTo(21);
this.addTrauma(0.5);
this.fovKick(1,0.2);
if(this._coinSprites.length>0)this._launchCoins(0.5,1,-6.5,2,0);
if(this._iconSprites.length>0&&V.items.length>0)this.iconFlight(V.items[0],0.5,0.8,-6.5);
if(this._iconSprites.length>1&&aH)this.iconFlight(aH,0.5,0.8,-6.5);
return n;
}


_buildParticles(p){
const r=p&&p.materials?p.materials:null;
this._pm=[null,null];
for(let m=0;m<2;m++){
const t=m===0?'add':'norm';
let e=null;
if(r&&typeof r.particle==='function'){try{e=r.particle(t);}catch(_){e=null;}}
if(!e){e=makeParticleMaterial(this.ctx,t);this._ownMats.push(e);}
this._linkTime(e);
e.forceSinglePass=true;
const F=ep;
const n=new I(1,1);
this._ownGeos.push(n);
const o=$(F,3),p=$(F,3),i=$(F,4),s=$(F,4);
const L=new Int32Array(F);
n.setAttribute('p0',o);n.setAttribute('v0',p);n.setAttribute('pLife',i);n.setAttribute('pKind',s);
const c=y(n,e,F,m===0?31:30);
c.name=m===0?'fx.particlesAdd':'fx.particlesNorm';
this._meshes.push(c);
this._pm[m]={mesh:c,aP0:o,aV0:p,aLife:i,aKind:s,p0:o.array,v0:p.array,life:i.array,kind:s.array,cap:m===0?F:F-tc,next:0,high:0,liveUntil:a,deathMs:L};
}
this.particlesAdd=this._pm[0].mesh;
this.particlesNorm=this._pm[1].mesh;
}


_linkTime(e){
if(e&&e.uniforms&&e.uniforms.uTime&&e.uniforms.uTime!==this._uTime)e.uniforms.uTime=this._uTime;
}


_buildGlyphs(p){

this._gUV=new Float32Array(e_*4);
this._gAdv=new Float32Array(e_);
this._gAsp=new Float32Array(e_);
const r=p&&p.textures?p.textures:null;
const h=H.textures.digitAtlas[0],s=H.textures.digitAtlas[1];
const L=H.atlas.cell[0],u=H.atlas.cell[1],l=H.atlas.insetPx;
for(let i=0;i<e_;i++){
const t=aI[i];
let a=false;
if(r&&typeof r.glyphUV==='function'){
try{r.glyphUV(t,x);a=Number.isFinite(x.u0)&&x.u1>x.u0;}catch(_){a=false;}
}
if(!a){
const a=i<10?0:1,n=i<10?i:i-10;
x.u0=(n*L+l)/h;
x.u1=((n+1)*L-l)/h;
x.v1=1-(a*u+l)/s;
x.v0=1-((a+1)*u-l)/s;
const e=H.atlas.advance;
x.advance=i<10?e.digit:(e[t]!==undefined?e[t]:e.digit);
}
this._gUV[i*4]=x.u0;this._gUV[i*4+1]=x.v0;this._gUV[i*4+2]=x.u1;this._gUV[i*4+3]=x.v1;
this._gAdv[i]=x.advance>0?x.advance:H.atlas.advance.digit;
const n=Math.abs(x.u1-x.u0)*h,e=Math.abs(x.v1-x.v0)*s;
this._gAsp[i]=e>0?n/e:(L-2*l)/(u-2*l);
}


const c=p&&p.materials?p.materials:null;
let t=null;
if(c&&typeof c.glyph==='function'){
try{
const e=c.glyph(true);
if(e&&e.uniforms&&e.uniforms.uBillboard){
t=e.clone();
if(e.uniforms.uTime)t.uniforms.uTime=e.uniforms.uTime;
if(e.uniforms.uAtlas)t.uniforms.uAtlas=e.uniforms.uAtlas;
t.uniforms.uBillboard.value=1;
}
}catch(_){t=null;}
}
if(!t){
const a=r&&r.digitAtlas?r.digitAtlas:null;
t=new eN({
name:'gr.fx.glyph.fallback',vertexShader:rt,fragmentShader:ra,
uniforms:{uAtlas:{value:a},uHasAtlas:{value:a?1:0}},
transparent:true,side:DoubleSide,
});
}
t.depthTest=false;
t.forceSinglePass=true;
t.depthWrite=false;
t.transparent=true;
this._ownMats.push(t);
this._glyphMat=t;

const z=(F,m,a)=>{
const n=new I(1,1);
this._ownGeos.push(n);
const o=$(F,4),s=$(F,3);
const e=new InstancedBufferAttribute(new Float32Array(F),1);
n.setAttribute('iGlyph',o);n.setAttribute('iColor',s);n.setAttribute('iPopTime',e);
const c=y(n,t,F,m);
c.name=a;
this._meshes.push(c);
return{mesh:c,aGlyph:o,aColor:s,glyph:o.array,color:s.array,mat4:c.instanceMatrix.array};
};

this._fl=z(Math.max(e.caps.floaterQuads,e.caps.floaters*d),n$,'fx.floaters');
this._nb=z(Math.max(e.caps.numberQuads,e.caps.damageNumbers*d),nQ,'fx.numbers');
this._lb=z(Y+B,aN,'fx.label');
this.floaters=this._fl.mesh;this.numbers=this._nb.mesh;this.labelMesh=this._lb.mesh;
this._buildPlate();

this._l2=z(C*M,aN,'fx.label2');
this._l2Plate=y(this.labelPlate.geometry,this.labelPlate.material,C,aA);
this._l2Plate.name='fx.label2Plate';
this._meshes.push(this._l2Plate);







const i=p&&typeof p.overlayLayer==='number'?p.overlayLayer:-1;
if(i>=0){
this.labelClamp.layers.enable(i);
this.labelPlate.layers.set(i);
this.labelMesh.layers.set(i);
this.floaters.layers.enable(i);
this._l2.mesh.layers.set(i);
this._l2Plate.layers.set(i);
}


const n=e.caps.floaters;
this._fAlive=new Uint8Array(n);this._fN=new Uint8Array(n);this._fGlyph=new Uint8Array(n*d);
this._fX=new Float32Array(n);this._fY=new Float32Array(n);this._fZ=new Float32Array(n);
this._fRise=new Float32Array(n);this._fLife=new Float32Array(n);this._fSize=new Float32Array(n);this._fAge=new Float32Array(n);
this._fRGB=new Float32Array(n*3);
this._fFollow=new Uint8Array(n);
this._fSide=new Int8Array(n);
this._fNext=new Int8Array(n);
this._fTop=0;

const F=e.caps.damageNumbers;
this._nAlive=new Uint8Array(F);this._nN=new Uint8Array(F);this._nGlyph=new Uint8Array(F*d);
this._nX=new Float32Array(F);this._nY=new Float32Array(F);this._nZ=new Float32Array(F);
this._nScale=new Float32Array(F);this._nAge=new Float32Array(F);this._nRGB=new Float32Array(F*3);
this._nOut=new Float32Array(F);
this._nHalf=new Float32Array(F);
this._nRise=new Float32Array(F);
this._nBoss=new Uint8Array(F);
this._nTargetId=new Int32Array(F);
this._nBorn=new Float64Array(F);
this._nSeq=0;
this._nSlot=new Uint8Array(F);
this._nFollow=new Uint8Array(F);
this._nAX=new Float32Array(F);this._nAZ=new Float32Array(F);
this._bossLX=a;this._bossLZ=a;
this._nTop=0;

this._naId=new Int32Array(k).fill(-1);
this._naSum=new Float32Array(k);
this._naX=new Float32Array(k);this._naY=new Float32Array(k);this._naZ=new Float32Array(k);
this._naT0=new Float64Array(k);
this._naBoss=new Uint8Array(k);
this._naWin=new Float32Array(k);
}








_buildPlate(){
const n=new I(1,1);
this._ownGeos.push(n);
eE(s.glyph.outline,1);
const t=new eN({
name:'gr.fx.labelPlate',vertexShader:aO,fragmentShader:aC,
uniforms:{
uColor:{value:new ta().setRGB(q[0],q[1],q[2],LinearSRGBColorSpace)},uAlpha:{value:aE},
uInflate:{value:er},uRadius:{value:aT},
},
transparent:true,depthTest:false,depthWrite:false,blending:NormalBlending,
});
const e=new eN({
name:'gr.fx.labelClamp',vertexShader:aO,fragmentShader:aC,defines:{PLATE_CLAMP:1},
uniforms:{uCeil:{value:tS},uCeilHalo:{value:tC},uHaloFrac:{value:nX},uRadius:{value:aT}},
transparent:true,depthTest:false,depthWrite:false,
blending:CustomBlending,blendEquation:MinEquation,blendEquationAlpha:MinEquation,blendSrc:OneFactor,blendDst:OneFactor,
});
t.forceSinglePass=true;e.forceSinglePass=true;
this._ownMats.push(t,e);
const c=y(n,t,1,aA);
c.name='fx.labelPlate';
const l=y(n,e,1,nZ);
l.name='fx.labelClamp';
this._meshes.push(l,c);
this.labelPlate=c;
this.labelClamp=l;
this._plateAlpha=t.uniforms.uAlpha;
this._plateCeil=e.uniforms.uCeil;
this._plateCeilHalo=e.uniforms.uCeilHalo;
this._plateFade=a;this._plateFade=1;this._platePale=a;
}


_plateCount(n){
Z(this.labelPlate,n);
Z(this.labelClamp,n);
}


_buildDecals(p){
const r=p&&p.materials?p.materials:null;
let e=null;
if(r&&typeof r.decal==='function'){try{e=r.decal();}catch(_){e=null;}}
if(!e){e=makeDecalMaterial(this.ctx);this._ownMats.push(e);}
this._linkTime(e);
e.forceSinglePass=true;
const F=N,m=F+_.decals[0];
const a=new I(1,1);
this._ownGeos.push(a);
const h=$(m,4),w=$(m,4);
a.setAttribute('iDecal',h);a.setAttribute('iDecalB',w);
const l=y(a,e,m,1);
l.name='fx.decals';
this._meshes.push(l);
this.decals=l;
this._dAttr=h;this._dAttrB=w;






const t=e.clone();
t.uniforms=e.uniforms;
t.depthTest=false;
t.depthWrite=false;
t.forceSinglePass=true;
t.name='gr.fx.decals.top';
this._ownMats.push(t);
const n=new I(1,1);
this._ownGeos.push(n);
const o=$(F,4),s=$(F,4);
n.setAttribute('iDecal',o);n.setAttribute('iDecalB',s);
const c=y(n,t,F,1);
c.name='fx.decalsTop';
this._meshes.push(c);
this.decalsTop=c;
this._dAttrT=o;this._dAttrBT=s;
this._dActive=new Uint8Array(F);this._dGen=new Uint32Array(F).fill(1);this._dKind=new Uint8Array(F);
this._dX=new Float32Array(F);this._dZ=new Float32Array(F);this._dSize=new Float32Array(F);this._dProg=new Float32Array(F);
this._dSec=new Float32Array(F);this._dAge=new Float32Array(F);this._dSeed=new Float32Array(F);this._dColor=new Uint8Array(F);
this._dReserved=new Uint8Array(F);this._dRoad=new Uint8Array(F);this._dAuto=new Uint8Array(F);
this._dTop=new Uint8Array(F);
}


_buildShards(){
const F=e.caps.shards;
const r=this.ctx.models;
let a=r&&r.geo&&r.geo.shard?r.geo.shard:null;
if(!a){a=new BoxGeometry(ej[0],ej[1],ej[2]);this._ownGeos.push(a);}
const t=new MeshBasicMaterial({
color:0xFFFFFF,transparent:true,opacity:1,depthWrite:false,side:DoubleSide,toneMapped:false,blending:tn,
});
t.name='gr.fx.shards';



t.forceSinglePass=true;
this._ownMats.push(t);
const n=y(a,t,F,32);
n.instanceColor=$(F,3);
n.name='fx.shards';
this._meshes.push(n);
this._shardMesh=n;
this._sh=new Float32Array(F*tF);
this._shAlive=new Uint8Array(F);
this._shNext=0;
}


_buildBeams(){
const a=new BoxGeometry(1,1,1);
this._ownGeos.push(a);
const t=new MeshBasicMaterial({transparent:true,depthWrite:false,blending:tn,toneMapped:false});
t.name='gr.fx.beams';
this._ownMats.push(t);
const n=y(a,t,U,33);
n.instanceColor=$(U,3);
n.name='fx.beams';
this._meshes.push(n);
this.beams=n;
this._bAlive=new Uint8Array(U);
this._bP=new Float32Array(U*BM);
this._bAge=new Float32Array(U);
}


_buildDom(){
this._coinSprites=[];
this._iconSprites=[];
this._iconItem=[];
this._hudCoin=null;
this._domOffX=a;this._domOffY=a;
const F=e.caps.coinFlights,n=e.caps.iconFlights;
this._cfAlive=new Uint8Array(F);this._cfT=new Float32Array(F);this._cfDur=new Float32Array(F);
this._cfN=new Uint16Array(F);
this._cfAmt=new Float32Array(F);
this._coinsInFlight=a;
this._cfP=new Float32Array(F*6);
this._ifAlive=new Uint8Array(n);this._ifPhase=new Uint8Array(n);this._ifT=new Float32Array(n);
this._ifP=new Float32Array(n*7);
this._ifBorn=new Float64Array(n);
this._ifTroop=new Uint8Array(n);
this._ifDx=new Float32Array(n);
this._ifDxSet=new Uint8Array(n);
this._punchT=a;this._punchT=-1;
let p=null;
try{p=typeof document!=='undefined'?document:null;}catch(_){p=null;}
if(!p)return;
let r=null;
try{r=p.getElementById('coin-flights');}catch(_){r=null;}
if(!r)return;
this._domBox=r;
const v=(a)=>'#'+(a>>>0).toString(16).padStart(6,'0');
const i='radial-gradient(circle at 35% 30%, #FFF6C8 0%, '+v(s.props.coin)+' 48%, '+v(s.props.coinEmissive)+' 100%)';
for(let e=0;e<F;e++){
const t=p.createElement('div');
t.className='fx-coin';
t.setAttribute('aria-hidden','true');
const e=t.style;
e.position='absolute';e.left='0';e.top='0';
e.width=eP+'px';e.height=eP+'px';
e.marginLeft=(-eP/2)+'px';e.marginTop=(-eP/2)+'px';
e.borderRadius='50%';e.background=i;
e.boxShadow='0 0 8px rgba(255,210,63,0.85), inset 0 -2px 0 rgba(0,0,0,0.28), inset 0 0 0 2px '+v(s.ui.primaryBorder);
e.pointerEvents='none';e.willChange='transform, opacity';
r.appendChild(t);
this._coinSprites.push(new DomSprite(t,true));
}
for(let e=0;e<n;e++){
const t=p.createElement('img');
t.className='fx-icon';
t.alt='';
t.setAttribute('aria-hidden','true');
t.draggable=false;
const e=t.style;
e.position='absolute';e.left='0';e.top='0';
e.width=en+'px';e.height=en+'px';
e.marginLeft=(-en/2)+'px';e.marginTop=(-en/2)+'px';
e.pointerEvents='none';e.willChange='transform, opacity';
e.filter='drop-shadow(0 2px 4px rgba(0,0,0,0.55))';
r.appendChild(t);
this._iconSprites.push(new DomSprite(t,true));
this._iconItem.push('');
}
try{
const c=this.ctx.app||null;
const r=c&&typeof c.querySelector==='function'?c.querySelector('#coins .coin-icon'):p.querySelector('#coins .coin-icon');
if(r)this._hudCoin=new DomSprite(r,false);
}catch(_){this._hudCoin=null;}
this._measureDom();
}



flightIcon(p){
const r=this.ctx.render?this.ctx.render.textures:null;
return r?r.iconDataURL(p,en*2):'';
}






sampleFlights(n){
const L=this._coinSprites[0],p=this._hudCoin,r=this._iconSprites,t=n>=0;
if(!L||!p)return;
if(t){L.show();L.move(60,120,1,1);}else L.hide();
for(let i=0;i<r.length;i++){
if(!t){r[i].hide();continue;}
const a=V.items[i];
if(this._iconItem[i]!==a){this._iconItem[i]=a;r[i].el.src=this.flightIcon(a);}
r[i].show();r[i].move(60+60*i,180,0.48+0.04*(4*n+i),1);
}
p.move(0,0,t?e.coinFlight.punch:1,1);
p.el.style.width=t?'calc(26 * var(--u) + 2px)':'';
p.el.style.borderRadius=t?'9px':'';
}


_measureDom(){
const t=this._domBox,r=this.ctx.app;
if(!t||!r||typeof t.getBoundingClientRect!=='function'||typeof r.getBoundingClientRect!=='function')return;
try{
const L=r.getBoundingClientRect(),e=t.getBoundingClientRect();
this._domOffX=e.left-L.left;this._domOffY=e.top-L.top;
}catch(_){this._domOffX=0;this._domOffY=0;}
}


_readSettings(){
const e=this.ctx.save&&this.ctx.save.settings?this.ctx.save.settings:null;
this._haptics=e?e.haptics!==false:true;
this._rmSetting=e&&(e.reducedMotion===true||e.reducedMotion===false)?e.reducedMotion:null;
if(!this._mq){
this._mq=rc();
if(this._mq){
const e=this;
this._mqFn=function r(){e._updateReduced();};
try{
if(typeof this._mq.addEventListener==='function')this._mq.addEventListener('change',this._mqFn);
else if(typeof this._mq.addListener==='function')this._mq.addListener(this._mqFn);
}catch(_){}
}
}
this._updateReduced();
}

_updateReduced(){
let a=false;
try{a=!!(this._mq&&this._mq.matches);}catch(_){a=false;}
this._reduced=this._rmSetting===null?a:this._rmSetting;
if(this._reduced){this._fovDur=0;}
}

_applyQuality(t){
const e=t&&typeof t.particles==='number'?t.particles:ep*2;
let a=Math.floor(e/2);
if(a<16)a=16;
if(a>ep)a=ep;
this._pCap=a;
this._tier=a>=512?0:(a>=256?1:2);
const r=this.decals.material.uniforms,q=_.cover[this._tier<2?0:1];
if(r&&r.uCover){r.uCover.value[0]=q[0];r.uCover.value[1]=q[1];}
for(let m=0;m<2;m++){
const e=this._pm[m];
if(!e)continue;
e.cap=m===0?a:a-tc;
if(e.next>=e.cap)e.next=0;
Z(e.mesh,e.high<a?e.high:a);
}
}



_labelStateOk(e){
return e==='playing'||e==='paused';
}


_hideLabel(){
this._labelHideT=-1;
Z(this._lb.mesh,0);
this._plateCount(0);
}




reset(){
if(!this._inited)return;

for(let m=0;m<2;m++){const e=this._pm[m];e.next=0;e.high=0;e.liveUntil=0;Z(e.mesh,0);}

this._fAlive.fill(0);this._fTop=0;Z(this._fl.mesh,0);
this._nAlive.fill(0);this._nTop=0;Z(this._nb.mesh,0);
this._naId.fill(-1);
this._lossF=-1;this._lossK=0;this._lossTime=-1e9;this._biteVigAt=-1e9;this._biteSumAt=-1e9;
this._lastHitStamp=-1;this._lastHitAcc=-1;
this.label._clear();
this._labelPending=-1;
this._lastCount=0;
this._hideLabel();
this.label2.hideAll();this.label2.any=false;Z(this._l2.mesh,0);Z(this._l2Plate,0);
this._ckN=0;this._ckCoins=0;this._ckX=0;this._ckZ=0;this._ckT=0;this._ckCoinT=0;

for(let i=0;i<N;i++)if(this._dActive[i])this._freeDecal(i);
Z(this.decals,0);
Z(this.decalsTop,0);
this._shieldDecal=-1;
this._delay=0;this._puddleAt=-1e9;this._dropAt=-1e9;this._deadWait=-1;this._deadCoins=false;this._twins=false;

this._shAlive.fill(0);this._shNext=0;Z(this._shardMesh,0);
this._bAlive.fill(0);Z(this.beams,0);

this._cfAlive.fill(0);this._ifAlive.fill(0);
this._cfAmt.fill(0);this._coinsInFlight=0;
for(let i=0;i<this._coinSprites.length;i++)this._coinSprites[i].hide();
for(let i=0;i<this._iconSprites.length;i++)this._iconSprites[i].hide();
if(this._punchT>=0&&this._hudCoin)this._hudCoin.move(0,0,1,1);
this._punchT=-1;

this._trauma=0;this._fovDur=0;this._fovAmp=0;this._fovT=0;
this._desatT=-1;
if(this._bloomT>=0){
this._bloomT=-1;
const r=this.ctx.render;

if(r&&typeof r.setBloomStrength==='function')r.setBloomStrength();
}
this._hitBudget=tA;
this._boosterOn=false;

this._reseed();
}




dispose(){
if(this._offs){for(let i=0;i<this._offs.length;i++){try{this._offs[i]();}catch(_){}}this._offs=null;}
if(this._mq&&this._mqFn){
try{
if(typeof this._mq.removeEventListener==='function')this._mq.removeEventListener('change',this._mqFn);
else if(typeof this._mq.removeListener==='function')this._mq.removeListener(this._mqFn);
}catch(_){}
this._mq=null;this._mqFn=null;
}
if(this._meshes){
for(let i=0;i<this._meshes.length;i++){
const r=this._meshes[i];
if(r.parent)r.parent.remove(r);
if(typeof r.dispose==='function')r.dispose();
}
this._meshes.length=0;
}
if(this._ownGeos){for(let i=0;i<this._ownGeos.length;i++)this._ownGeos[i].dispose();this._ownGeos.length=0;}
if(this._ownMats){for(let i=0;i<this._ownMats.length;i++)this._ownMats[i].dispose();this._ownMats.length=0;}
const r=this._coinSprites?this._coinSprites.concat(this._iconSprites):[];
for(let i=0;i<r.length;i++){const t=r[i].el;if(t&&t.parentNode)t.parentNode.removeChild(t);}
if(this._hudCoin){try{this._hudCoin.move(0,0,1,1);}catch(_){}}
this._coinSprites=[];this._iconSprites=[];this._hudCoin=null;this._domBox=null;
this._inited=false;
}




update(w,F){
if(!this._inited)return;
const L=this.ctx;
const k=F>0?F:0;
const n=w>0?w:0;
const t=n>0?k:0;
this._real+=k;
this._hitBudget=tA;
this._gooLeft=_.perFrame[this._tier];this._puffLeft=this._gooLeft>>1;this._helmLeft=_.helmets[this._tier];
if(this._deadWait>0){this._deadWait-=t;if(this._deadWait<=0)this._celebrate(this._deadX,eI.coreY,this._deadZ,1);}
if(this._ownTime)this._uTime.value=L.time?L.time.elapsed:this._uTime.value+n;
this._readCamera();

const c=L.time;
const u=c&&typeof c.elapsed==='number'?c.elapsed:this._uTime.value;
for(let m=0;m<2;m++){
const e=this._pm[m];
if(e.high>0&&u>=e.liveUntil){e.high=0;e.next=0;Z(e.mesh,0);}
}


if(this._trauma>0&&t>0){
this._trauma-=e.shake.decay*t;
if(this._trauma<0)this._trauma=0;
}
this._shakeT+=t;
if(this._fovDur>0){this._fovT+=t;if(this._fovT>=this._fovDur){this._fovDur=0;this._fovAmp=0;}}


if(this._labelPending>=0){
this._labelPending-=t;
if(this._labelPending<0){this._labelPending=-1;this.label.tweenTo(this._lastCount);}
}
this.label._advance(t);
if(this._labelHideT>=0){
this._labelHideT+=k;
if(this._labelHideT>=eQ){this._labelVisible=false;this._hideLabel();}
}



let a=this._renderRef;
if(a===null){a=this.ctx.render||null;this._renderRef=a;}
const d=a!==null&&a.dollying===true?0:1;
if(this._introFade!==d){
const a=k/eQ;
this._introFade=d>this._introFade?Math.min(1,this._introFade+a):Math.max(0,this._introFade-a);
}

if(this._tier===2&&a!==null)this.decals.material.uniforms.uCover.value[0]=_.cover[1][0]*(1-a._dim);

const i=this._overHead()-this._pale;
if(i!==0)this._pale+=z(i,-t/eZ[3],t/eZ[2]);
if(!this._labelVisible||!this.label.hasPos){Z(this._lb.mesh,0);this._plateCount(0);}
if(this.label2.any)this._writeLabel2();


const r=L.world;
if(r&&r.bossActive){
const a=r.bossX-this._bossLX,n=r.bossZ-this._bossLZ;
if(a*a+n*n>tq*tq){
for(let i=0;i<this._nTop;i++)if(this._nFollow[i]===1){this._nAX[i]+=a;this._nAZ[i]+=n;}
}
this._bossLX=r.bossX;this._bossLZ=r.bossZ;
}
this._flushNumbers(false);
this._updateFloaters(t);
this._updateNumbers(t);
this._updateDecals(n);
this._updateShards(n);
this._updateBeams(k);
this._updateFlights(k,n);
this._updateRamps(k);
if(this._ckN>0||this._ckCoins>0)this._flushKills(n);
}


_readCamera(){
const e=this._camera();
if(!e){t[0]=1;t[1]=0;t[2]=0;t[3]=0;t[4]=1;t[5]=0;t[6]=0;t[7]=0;t[8]=-1;t[9]=0;t[10]=10;t[11]=12;return;}
const q=e.matrixWorld.elements;
t[0]=q[0];t[1]=q[1];t[2]=q[2];
t[3]=q[4];t[4]=q[5];t[5]=q[6];
t[6]=-q[8];t[7]=-q[9];t[8]=-q[10];
t[9]=q[12];t[10]=q[13];t[11]=q[14];
}






_camera(){
let e=this._cam;
if(e===null){
const t=this.ctx.render;
e=t&&t.camera?t.camera:null;
this._cam=e;
if(this._rsize===null&&t&&t.size)this._rsize=t.size;
}
return e;
}


_rnd(){
const r=this.ctx.rngFx;
if(r&&typeof r.next==='function')return r.next();
this._fallbackSeed=(Math.imul(this._fallbackSeed,1664525)+1013904223)>>>0;
return this._fallbackSeed/4294967296;
}


_reseed(){
const c=(this._rnd()*4294967296)>>>0;
RS[0]=c!==0?c:0x9E3779B9;
}


get coinsInFlight(){return this._coinsInFlight>0?this._coinsInFlight:0;}


get particleCount(){
if(!this._inited)return 0;
const c=this.ctx.time;
const u=c&&typeof c.elapsed==='number'?c.elapsed:this._uTime.value;
const t=(u*1000)|0;
let n=0;
for(let m=0;m<2;m++){
const e=this._pm[m];
const N=e.mesh.count;
const a=e.deathMs;
for(let i=0;i<N;i++)if(a[i]>t)n++;
}
return n;
}












emit(e,x,y,z,a,t){
if(!this._inited)return;
const k=typeof e==='number'?e:p[e];
if(k===undefined||k<0||k>=tY)return;
const n=a|0;
if(n<=0)return;
const c=t!==undefined&&t!==null;
const u=c&&typeof t.life==='number'&&t.life>0?t.life:g[k];
const l=c&&typeof t.size==='number'&&t.size>0?t.size:R[k];
const i=c&&typeof t.spread==='number'?t.spread:E[k];
const s=c&&typeof t.gravity==='number'?t.gravity:G[k];
const r=c&&typeof t.vx==='number',b=c&&typeof t.vy==='number',h=c&&typeof t.vz==='number';
const o=r||b||h;
const f=this.ctx.world?this.ctx.world.roadSpeed:0;
const m=o?0:th[k]*f;
const d=c&&typeof t.colorIdx==='number'&&t.colorIdx>=0?t.colorIdx|0:tm[k];
this._emitRaw(k,n,x,y,z,r?t.vx:0,b?t.vy:0,h?t.vz:0,i,o?0:j[k],u,l,s,m,d);
}


_emitRaw(k,n,x,y,z,m,b,O,M,T,h,A,s,l,w){
if(k===eg){this._emitGoo(n,x,y,z,m,b,O+l,M,T,A,0,0);return;}
const e=this._pm[PARTICLE_ADDITIVE[k]?0:1];
const F=e.cap;
const N=n>F?F:n;
const c=this.ctx.time;
const f=(c&&typeof c.elapsed==='number'?c.elapsed:this._uTime.value)+this._delay;
const P=e.p0,V=e.v0,L=e.life,K=e.kind,B=e.deathMs;
const j=k===tG?0:A*0.3;
let t=e.next>=F?0:e.next;
const o=t;
let i=false;
for(let e=0;e<N;e++){
const d=r()*Math.PI*2;
const W=r();
const c=(2*W-1)*(1-T)+W*T;
const n=Math.sqrt(Math.max(0,1-c*c));
const a=M*(0.35+0.65*r());
const o=t*3,e=t*4;
P[o]=x+(r()-0.5)*j;
P[o+1]=y+(r()-0.5)*j;
P[o+2]=z+(r()-0.5)*j;
V[o]=m+Math.cos(d)*n*a;
V[o+1]=b+c*a;
V[o+2]=O+Math.sin(d)*n*a;
L[e]=f;
const q=h*(1+(r()*2-1)*ty);
L[e+1]=q;
B[t]=((f+q)*1000)|0;
L[e+2]=A*(1+(r()*2-1)*ty);
L[e+3]=w>=0?w:nr+Math.floor(r()*ni);
K[e]=k;K[e+1]=s;K[e+2]=r();K[e+3]=l;
t++;
if(t>=F){t=0;i=true;}
}
e.next=t;
const d=i?F-1:t-1;
const a=i?0:o;
if(d>=a){
v(e.aP0,a,d);v(e.aV0,a,d);
v(e.aLife,a,d);v(e.aKind,a,d);
}
const p=i?F:t;
if(p>e.high)e.high=p;
const u=f+h*(1+ty);
if(u>e.liveUntil)e.liveUntil=u;
Z(e.mesh,e.high<this._pCap?e.high:this._pCap);
}








_emitGoo(n,H,G,X,m,b,O,M,T,A,U,w,j=0){
const e=this._pm[1],F=e.cap;
if(n>F>>1)n=F>>1;
if(!(n>0))return;
const c=this.ctx.time;
const i=c&&typeof c.elapsed==='number'?c.elapsed:this._uTime.value;
const N=this.ctx.world?this.ctx.world.roadSpeed:0;
const P=e.p0,V=e.v0,L=e.life,K=e.kind,B=e.deathMs;
const a=e.next+2*n>F?0:e.next;
const o=w>0.5,C=r()*0.8-(r()<0.5?0.4:3.54);
let u=i;
for(let e=0;e<n;e++){
const t=nc[(n<3?e+6:e)&7],Y=j*e/n,f=i+Y;
const d=o?C+e*2.583:r()*Math.PI*2,W=r();
const c=(2*W-1)*(1-T)+W*T,I=Math.sqrt(Math.max(0,1-c*c));
const p=M*(0.35+0.65*r())*(t>1?0.75:1);
const k=A*t*(0.85+0.3*r()),l=r();
const v=Math.cos(d)*I,E=Math.sin(d)*I,h=w*Math.sqrt(o?(e+0.5)/n:r());
const x=H+v*h,y=Math.max(0.2,G+c*h),R=X+E*h;
const g=m+v*p,s=b+c*p,z=O+E*p;
const F=(s+Math.sqrt(s*s+2*_.gravity*y))/_.gravity;
const q=F+_.restS*(0.5+0.5*r());
if(f+q>u)u=f+q;
for(let t=a+e,m=0;m<2;m++,t+=n){
const o=t*3,e=t*4;
P[o]=x;P[o+1]=y;P[o+2]=R;
V[o]=g;V[o+1]=s;V[o+2]=z;
L[e]=f;L[e+1]=q;L[e+2]=k;L[e+3]=m===0?Q.gooDark:ew;
B[t]=((f+q)*1000)|0;
K[e]=m===0?eg+GOO_EDGE:eg;K[e+1]=-_.gravity;K[e+2]=l;K[e+3]=N;
}
if(U>0&&t>1){U--;this._puddle(x+g*F,R+z*F,k*1.6,_.puddleS,Y+F);}
}
const t=a+2*n;
e.next=t>=F?0:t;
v(e.aP0,a,t-1);v(e.aV0,a,t-1);v(e.aLife,a,t-1);v(e.aKind,a,t-1);
if(t>e.high)e.high=t;
if(u>e.liveUntil)e.liveUntil=u;
Z(e.mesh,e.high<this._pCap?e.high:this._pCap);
}


_puddle(x,z,n,s,a){
const t=this._allocDecal(f,x,z,n*2.7,s,Q.gooSplat,false,true);
if(t>=0)this._dAge[t&tP]=-a;
}


burst(e,x,y,z){
if(!this._inited)return;
const k=typeof e==='number'?e:nu[e];
if(k===undefined||k<0||k>=eF.length)return;
this._burstColored(k,x,y,z,ae[k],1);
}


_burstColored(c,x,y,z,a,t){
const n=Math.max(1,Math.round(eF[c]*t));
const k=nh[c];
const e=this.ctx.world?this.ctx.world.roadSpeed:0;
const d=a;
if(c===eM){
const t=this._delay,w=t>0?3:0;
for(let i=0;i<n;i++){
this._delay=t*(1+2*i/n);
const d=aj+(nY-aj)*r();
this._emitRaw(et,1,x+w*(r()-0.5),y+w*(r()-0.5),z,0,d,0,E[et]*0.6,0,1.6,R[et]*1.4,G[et],e*0.5,m);
}
this._delay=t;
return;
}
if(c===ek){
this._emitRaw(P,n,x,y,z,0,4.5,0,E[P],0.9,g[P],R[P],G[P],e*0.3,-1);
return;
}
if(c===tw){
this._emitRaw(i,n,x,y,z,0,0,0,E[i]*tk[c],0.45,g[i]*1.4,R[i]*1.3,G[i],e,d);
this._emitRaw(tG,2,x,y,z,0,0,0,0,0,nV,nG,0,e,eb);
this._emitRaw(K,Math.max(2,n>>2),x,y,z,0,1.2,0,1.6,0.6,g[K],R[K]*1.6,G[K],e,eU);
this._emitRaw(A,Math.max(2,n>>2),x,0.1,z,0,0,0,3.0,0.1,g[A],R[A]*1.4,G[A],e,w);
return;
}
this._emitRaw(k,n,x,y,z,0,0,0,E[k]*tk[c],j[k],g[k],R[k],G[k],th[k]*e,d>=0?d:tm[k]);
}






floater(a,x,y,z,m,t){
if(!this._inited)return;
const r=typeof a==='string'?a:String(a);
const i=this._allocFloater();
if(i<0)return;
let n=0;
for(let e=0;e<r.length&&n<d;e++){
const t=tD(r.charCodeAt(e));
if(t>=0)this._fGlyph[i*d+n++]=t;
}
const c=t!==undefined&&t!==null;
this._initFloater(i,n,x,y,z,m,
c&&typeof t.rise==='number'?t.rise:e.floater.rise,
c&&typeof t.life==='number'?t.life:e.floater.life,
c&&typeof t.size==='number'?t.size:e.floater.size);
}


_floaterNum(t,c,x,y,z,a,e,m,p,w){
const i=this._allocFloater();
if(i<0)return-1;
const n=es(this._fGlyph,i*d,t,c,d);
this._initFloater(i,n,x,y,z,a,e,m,p,w);
return i;
}

_allocFloater(){
const N=this._fAlive.length;
for(let i=0;i<N;i++)if(!this._fAlive[i])return i;
ed(this.ctx,'fx.floaters');
return-1;
}

_initFloater(i,n,x,y,z,m,p,e,a,t){
this._fAlive[i]=n>0?1:0;
this._fN[i]=n;
this._fX[i]=x;this._fY[i]=y;this._fZ[i]=z;
this._fRise[i]=p;this._fLife[i]=e>0.05?e:0.05;this._fSize[i]=a;this._fAge[i]=0;
this._fFollow[i]=0;this._fNext[i]=-1;
if(t>0)eT(m,t);
else eE(m,m===s.glyph.fill?aW:aK);
this._fRGB[i*3]=q[0];this._fRGB[i*3+1]=q[1];this._fRGB[i*3+2]=q[2];
if(i+1>this._fTop)this._fTop=i+1;
}


damageNumber(a,x,y,z,t){
if(!this._inited)return;
this._numberSpawn(a,x,y,z,t===undefined?s.glyph.fill:t,1,ef,-1);
}








_numberSpawn(k,x,c,z,m,p,w,a){
const n=Math.round(k);
if(!(n>=1))return;
const N=this._nAlive.length;
let u=0;
if(a!==-1){

let e=-1,t=-1;
for(let i=0;i<N;i++){
if(this._nAlive[i]&&this._nBoss[i]===1&&this._nTargetId[i]===a&&this._nBorn[i]>t){t=this._nBorn[i];e=i;}
}
if(e>=0)u=(this._nSlot[e]+1)%(a===-2?tj:ah);
for(let i=0;i<N;i++){
if(this._nAlive[i]&&this._nBoss[i]===1&&this._nTargetId[i]===a&&this._nSlot[i]===u)this._nAlive[i]=0;
}
}
let i=-1;
for(let e=0;e<N;e++)if(!this._nAlive[e]){i=e;break;}
if(i<0){ed(this.ctx,'fx.numbers');return;}
const s=es(this._nGlyph,i*d,n,-1,d);
this._nN[i]=s;
this._nAlive[i]=1;
if(a!==-1){
let y=x,f=z;


this._nFollow[i]=0;
if(a===-2){

const e=this.ctx.world;
const r=!!(e&&e.bossActive);
const t=r?e.bossX:this._bossLX,n=r?e.bossZ:this._bossLZ;
if(Math.abs(t-x)<=tq){
y=t;f=n;
this._nFollow[i]=1;
this._bossLX=y;this._bossLZ=f;
}
}else{
const r=this.ctx.zombies;
if(r&&typeof r.position==='function'){
L.set(x,0,z);
r.position(a,L);
y=L.x;f=L.z;
this._nFollow[i]=2;
}
}
this._nAX[i]=y;this._nAZ[i]=f;
const F=e.floater.size*p;
let n=0;
for(let k=0;k<s;k++)n+=this._gAdv[this._nGlyph[i*d+k]]*F;
const r=a===-2,o=r&&this._twins;
const g=o?(x<0?-1:1):((u&1)===0?-1:1);
const m=g*((r?e.damageNumber.shoulder:nS)+n*0.5);
this._nOut[i]=r?g*e.damageNumber.drift:0;
this._nHalf[i]=n*0.5;

const k=o?tj:(r?am:eV);
const h=((o?u:u>>1)-(k-1)*0.5)*e.floater.size*(r?tx:1)*nL;
this._nX[i]=y+t[0]*m+t[3]*h;
this._nY[i]=c+t[1]*m+t[4]*h;
this._nZ[i]=f+t[2]*m+t[5]*h;
this._nRise[i]=nO;
this._nSlot[i]=u;
}else{
this._nFollow[i]=0;
this._nX[i]=x+(this._rnd()-0.5)*1.0;this._nY[i]=c+this._rnd()*0.3;this._nZ[i]=z;
this._nRise[i]=nI;
this._nOut[i]=0;
}
this._nBoss[i]=a!==-1?1:0;
this._nTargetId[i]=a;
this._nBorn[i]=++this._nSeq;
this._nScale[i]=p;this._nAge[i]=0;
eT(m,w>0?w:ef);
this._nRGB[i*3]=q[0];this._nRGB[i*3+1]=q[1];this._nRGB[i*3+2]=q[2];
if(i+1>this._nTop)this._nTop=i+1;
}


_accDamage(a,s,p,x,y,t){
let e=-1,n=0,r=Infinity;
for(let i=0;i<k;i++){
const t=this._naId[i];
if(t===a&&this._naBoss[i]===(s?1:0)){e=i;break;}
if(t<0&&e===-1)e=-2-i;
if(t>=0&&this._naT0[i]<r){r=this._naT0[i];n=i;}
}
if(e>=0){


if(!(this._naSum[e]+p>eY)||this._naSum[e]<0.5){
this._naSum[e]+=p;this._naX[e]=x;this._naY[e]=y;this._naZ[e]=t;
return e;
}
this._flushSlot(e);
}else if(e<=-2)e=-2-e;
else{this._flushSlot(n);e=n;}
this._naId[e]=a;this._naBoss[e]=s?1:0;
this._naSum[e]=p;this._naX[e]=x;this._naY[e]=y;this._naZ[e]=t;this._naT0[e]=this._real;


this._naWin[e]=s?nC*(1+this._rnd()*au)
:ad*(1+(this._rnd()*2-1)*au);
return e;
}

_flushSlot(e){
if(this._naId[e]<0)return;
const t=this._naBoss[e]===1;
const c=this._boosterOn?ee.booster.numberColor:s.glyph.fill;
this._numberSpawn(this._naSum[e],this._naX[e],this._naY[e],this._naZ[e],c,t?tx:1,ef,
t?-2:this._naId[e]);
this._naId[e]=-1;this._naSum[e]=0;
}


_flushNumbers(t){
for(let i=0;i<k;i++){
if(this._naId[i]>=0&&(t||this._real-this._naT0[i]>=this._naWin[i]))this._flushSlot(i);
}
}


_writeRow(e,x,P,o,s,a){
const y=X[0],f=X[1],c=X[2],h=X[3],p=X[4],g=X[5],z=X[6];
let n=0;
for(let k=0;k<s;k++)n+=this._gAdv[P[o+k]]*h;
let r=-n*0.5;
const F=e.mat4,L=e.glyph,C=e.color;
for(let k=0;k<a;k++){
const n=x+k;
if(k>=s){aY(F,n*16);continue;}
const i=P[o+k];
const u=this._gAdv[i]*h;
const e=r+u*0.5;
r+=u;
S[0]=y+t[0]*e;S[1]=f+t[1]*e;S[2]=c+t[2]*e;S[3]=h*this._gAsp[i];S[4]=h;S[5]=1;
eA(F,n*16);
L[n*4]=this._gUV[i*4];L[n*4+1]=this._gUV[i*4+1];L[n*4+2]=this._gUV[i*4+2];L[n*4+3]=this._gUV[i*4+3];
C[n*3]=p;C[n*3+1]=g;C[n*3+2]=z;
}
}


_screenAt(y,z,n){
const m=y-t[9],v=z-t[10],w=n-t[11],s=this._camera(),a=this._rsize;
const k=m*t[6]+v*t[7]+w*t[8];
T[0]=m*t[0]+v*t[1]+w*t[2];
T[1]=(k>0.1?k:0.1)*Math.tan((s&&s.fov?s.fov:55)*eO*0.5)*(a&&a.h>0?a.w/a.h:e.ui.refBox[0]/e.ui.refBox[1]);
T[2]=m*t[3]+v*t[4]+w*t[5];
}



_overHead(){
const L=this.label,r=this.ctx.boss?this.ctx.boss._units:null;
let n=0;
if(!r||!L.hasPos)return 0;
for(let i=0;i<r.length;i++){
const t=r[i].rig,p=t?t.sculpt:null;
if(!p||!p.loose||!t.group.visible)continue;
this._screenAt(L.x,L.y,L.z);
const e=1/L.mPerPx,s=T[0]*e,o=T[2]*e,k=T[1]*e;
p.skullAt(l);
this._screenAt(l.x,l.y,l.z);
const a=k/T[1];
const v=Math.max(Math.abs(T[0]*a-s)-L.width*e/2-p.skullR.x*a,Math.abs(T[2]*a-o)-L.plateH*e/2-p.skullR.y*a);
n=Math.max(n,0.5-v/(2*eZ[1]));
}
return Math.min(n,1);
}




_lossSide(){
const L=this.label;
if(!L.hasPos)return-1;
this._screenAt(L.x,L.y,L.z);
const v=T[0],p=T[1];
if(v<-0.35*p)return 1;

const h=O.label.px*L.mPerPx;
let n=0;
for(let k=0;k<L.nDigits;k++)n+=this._gAdv[L.digits[k]]*h;
const c=(this._gAdv[ei]+2*this._gAdv[0])*h*ab*az;
return n*0.5+ay*h+c+aw>(v+p)*0.97?1:-1;
}


_besideLabel(e,a){
for(let i=0;i<this._fTop;i++)if(this._fAlive[i]&&this._fFollow[i]===1&&this._fSide[i]===a&&this._fNext[i]<0)this._fNext[i]=e;
this._fFollow[e]=1;this._fSide[e]=a;
}








_followLoss(i,e){
const L=this.label;
if(!L.hasPos||!this._labelVisible)return false;
const h=O.label.px*L.mPerPx,w=h*ab/tN;
let n=0;
for(let k=0;k<L.nDigits;k++)n+=this._gAdv[L.digits[k]]*h;
const c=w*this._fSize[i],r=this._fAge[i]/this._fLife[i],a=aP(r),l=tM(r);
let y=this._fRise[i]*l-c*0.5,C=0,p=c;
for(let e=this._fNext[i];e>=0;e=this._fNext[e]){
const r=this._fAge[e]/this._fLife[e],c=w*this._fSize[e];
C+=c*aP(r);
y=Math.max(y,this._fRise[e]*tM(r)-c*0.5+C);
}
const x=r/te-1;
e=a<1?a:(x<1?1+0.5*x*(1-x):e);
const N=i*d,s=this._fN[i],F=n*0.5+ay*h;
let u=0;
for(let k=0;k<s;k++)u+=this._gAdv[this._fGlyph[N+k]]*p;

this._screenAt(L.x,L.y,L.z);
const v=T[1]*0.97-this._fSide[i]*T[0]-F,f=z(v/u,0.5,1);
p*=f;u*=f;
const m=this._fSide[i]*(F+u*0.5+z(v-u,0,aw)*l),o=y+c*a*0.5;
X[0]=L.x+t[0]*m+t[3]*o;X[1]=L.y+t[1]*m+t[4]*o;X[2]=L.z+t[2]*m+t[5]*o;
X[3]=p*e;
return true;
}

_updateFloaters(t){
const N=this._fTop;
let r=0;
for(let i=0;i<N;i++){
if(!this._fAlive[i]||(this._fAge[i]+=t)<this._fLife[i])continue;
this._fAlive[i]=0;
if(this._lossF===i)this._lossF=-1;
}
for(let i=0;i<N;i++){
if(!this._fAlive[i]){this._writeRow(this._fl,i*d,this._fGlyph,0,0,d);continue;}
r=i+1;
const u=this._fAge[i]/this._fLife[i];

let e=u<0.18?tH(u/0.18,aF):1;
if(u>0.75)e*=1-el((u-0.75)/0.25)*0.6;
const a=u>0.65?1-(u-0.65)/0.35:1;
const c=i*3;
if(this._fFollow[i]===0||!this._followLoss(i,e)){
X[0]=this._fX[i];X[1]=this._fY[i]+this._fRise[i]*W(u);X[2]=this._fZ[i];X[3]=this._fSize[i]*e;
}
X[4]=this._fRGB[c]*a;X[5]=this._fRGB[c+1]*a;X[6]=this._fRGB[c+2]*a;
this._writeRow(this._fl,i*d,this._fGlyph,i*d,this._fN[i],d);
}
this._fTop=r;
this._commitGlyphs(this._fl,r*d,N*d);
}

_updateNumbers(h){
const N=this._nTop;
const c=this.ctx.zombies;
const l=c&&typeof c.position==='function'?c:null;
const F=e.floater.life;
let r=0;
for(let i=0;i<N;i++){
if(!this._nAlive[i]){this._writeRow(this._nb,i*d,this._nGlyph,0,0,d);continue;}
const f=this._nAge[i]+h;
this._nAge[i]=f;
const u=f/F;
if(u>=1){this._nAlive[i]=0;this._writeRow(this._nb,i*d,this._nGlyph,0,0,d);continue;}
r=i+1;
let p=u<0.15?0.4+0.6*tH(u/0.15,2.4):1;
if(u>0.7)p*=1-el((u-0.7)/0.3)*0.7;
const a=u>0.6?1-(u-0.6)/0.4:1;
const m=this._nRise[i]*W(u),o=this._nOut[i]*W(u);
const c=i*3;
let y=0,n=0;
const k=this._nFollow[i];
if(k===1){y=this._bossLX-this._nAX[i];n=this._bossLZ-this._nAZ[i];}
else if(k===2&&l!==null){
L.set(this._nAX[i],0,this._nAZ[i]);
l.position(this._nTargetId[i],L);
y=L.x-this._nAX[i];n=L.z-this._nAZ[i];
}
X[0]=this._nX[i]+y+t[3]*m+t[0]*o;X[1]=this._nY[i]+t[4]*m+t[1]*o;
X[2]=this._nZ[i]+n+t[5]*m+t[2]*o;
if(this._nBoss[i]===1&&this._nTargetId[i]===-2){

this._screenAt(X[0],X[1],X[2]);
const v=T[1]*0.95-this._nHalf[i],e=z(T[0],-v,v)-T[0];
X[0]+=t[0]*e;X[1]+=t[1]*e;X[2]+=t[2]*e;
}
X[3]=e.floater.size*this._nScale[i]*p;
X[4]=this._nRGB[c]*a;X[5]=this._nRGB[c+1]*a;X[6]=this._nRGB[c+2]*a;
this._writeRow(this._nb,i*d,this._nGlyph,i*d,this._nN[i],d);
}
this._nTop=r;
this._commitGlyphs(this._nb,r*d,N*d);
}


_commitGlyphs(e,w,a){
Z(e.mesh,w);
const n=w>a?w:a;
if(n<=0)return;
v(e.mesh.instanceMatrix,0,n-1);
v(e.aGlyph,0,n-1);
v(e.aColor,0,n-1);
}


_writeLabel(L){
const P=this._lb;
if(!this._inited||!P)return;
if(!this._labelVisible){Z(P.mesh,0);this._plateCount(0);return;}
const s=this._camera();
const r=this._rsize;
this._readCamera();

const m=L.x-t[9],z=L.y-t[10],w=L.z-t[11];
let y=m*t[6]+z*t[7]+w*t[8];
if(y<eh.camera.near)y=eh.camera.near;
const x=s&&s.fov?s.fov:55;
const d=r!==null&&r.h>0?r.h:e.ui.refBox[1];
const f=2*y*Math.tan(x*eO*0.5)/d;
L.mPerPx=f;
const u=L.punchT;
const k=u>=1?1:1+L.punchAmp*Math.exp(-5*u)*Math.cos(3*Math.PI*u);
const h=O.label.px*f*k;
L.height=h;


const o=this._labelHideT>=0?1-this._labelHideT/eQ:1;
const F=o<this._introFade?o:this._introFade;
const a=F>0?F:0;

const q=this._white;
let A=q[0],l=q[1],j=q[2];
if(L.flashDur>0){
const e=1-ec(L.flashT/L.flashDur);
A+=(L.flashRGB[0]-A)*e;l+=(L.flashRGB[1]-l)*e;j+=(L.flashRGB[2]-j)*e;
}
X[0]=L.x;X[1]=L.y;X[2]=L.z;X[3]=h;X[4]=A*a;X[5]=l*a;X[6]=j*a;
this._writeRow(P,0,L.digits,0,L.nDigits,Y);
let n=0;
for(let k=0;k<L.nDigits;k++)n+=this._gAdv[L.digits[k]]*h;

const p=tI*h;
L.width=n+2*p;
L.plateH=h*eq+2*p;
const N=this.labelPlate.instanceMatrix.array;
S[0]=L.x;S[1]=L.y;S[2]=L.z;S[3]=(n+2*p)*er;S[4]=(h*eq+2*p)*er;S[5]=1;
eA(N,0);
const i=tO*h;
S[3]=n+2*p+2*i;S[4]=h*eq+2*p+2*i;
eA(this.labelClamp.instanceMatrix.array,0);
const c=this._pale;
if(a!==this._plateFade||c!==this._platePale){
this._plateFade=a;this._platePale=c;
this._plateAlpha.value=aE*a*(1-eZ[0]*c);
const n=a<1?(1-a)*nJ:0;
this._plateCeil.value=tS+(tC-tS)*c+n;
this._plateCeilHalo.value=tC+n;
}
this._plateCount(1);
v(this.labelPlate.instanceMatrix,0,0);
v(this.labelClamp.instanceMatrix,0,0);

if(L.badgeN>0&&L.badgeHideAt>=0){
let e=L.badgeT<an?2-W(L.badgeT/an):1;
const i=L.badgeHideAt-L.now;
if(i<0.1&&L.tweenDur===0)e*=i>0?i/0.1:0;
const p=h*nw*e;
let u=0;
for(let k=0;k<L.badgeN;k++)u+=this._gAdv[L.badgeGlyph[k]]*p;
const m=n*0.5+nk*h+u*0.5;
const o=h*0.18;
const q=this._badgeRGB;
X[0]=L.x+t[0]*m+t[3]*o;X[1]=L.y+t[1]*m+t[4]*o;X[2]=L.z+t[2]*m+t[5]*o;
X[3]=p;X[4]=q[0]*a;X[5]=q[1]*a;X[6]=q[2]*a;
this._writeRow(P,Y,L.badgeGlyph,0,L.badgeN,B);
}else{
this._writeRow(P,Y,L.badgeGlyph,0,0,B);
}
L.glyphDirty=false;
this._commitGlyphs(P,Y+B,Y+B);
}


_writeLabel2(){
const L=this.label2,P=this._l2;
const s=this._camera();
const a=this._rsize;
const F=Math.tan((s&&s.fov?s.fov:55)*eO*0.5);
const d=a!==null&&a.h>0?a.h:e.ui.refBox[1];
const x=F*(a!==null&&a.w>0&&a.h>0?a.w/a.h:e.ui.refBox[0]/e.ui.refBox[1]);
const o=this._labelHideT>=0?1-this._labelHideT/eQ:1;
const f=this._labelVisible?(o<this._introFade?o:this._introFade):0;
const N=this._l2Plate.instanceMatrix.array;
let n=0,r=0;
for(let i=0;i<C;i++){
const o=i*M;
r+=L.on[i];
let y=L.pos[i*3],z=L.pos[i*3+1],l=L.pos[i*3+2];
const m=y-t[9],v=z-t[10],w=l-t[11];
const k=m*t[6]+v*t[7]+w*t[8];
if(L.on[i]===0||f<=0||k<=eh.camera.near){
L.pinnedNow[i]=0;
this._writeRow(P,o,L.glyph,o,0,M);
aY(N,i*16);
continue;
}

const c=m*t[3]+v*t[4]+w*t[5];
const a=(1-2*L.pin[i])*k*F;
const e=L.pin[i]>0&&c<a?1:0;
L.pinnedNow[i]=e;
if(e===1){const e=a-c;y+=t[3]*e;z+=t[4]*e;l+=t[5]*e;}
const h=L.px[i]*2*k*F/d;
X[0]=y;X[1]=z;X[2]=l;X[3]=h;
X[4]=L.rgb[i*3]*f;X[5]=L.rgb[i*3+1]*f;X[6]=L.rgb[i*3+2]*f;
const s=L.n[i];
this._writeRow(P,o,L.glyph,o,s,M);
let u=0;
for(let k=0;k<s;k++)u+=this._gAdv[L.glyph[o+k]]*h;
const p=tI*h;
if(L.pin[i]>0){
const a=(y-t[9])*t[0]+(z-t[10])*t[1]+(l-t[11])*t[2];
const n=Math.max(0,k*x-(u*0.5+p)*er);
const e=a>n?n-a:(a<-n?-n-a:0);
if(e!==0){
y+=t[0]*e;z+=t[1]*e;l+=t[2]*e;
X[0]=y;X[1]=z;X[2]=l;
this._writeRow(P,o,L.glyph,o,s,M);
}
}
S[0]=y;S[1]=z;S[2]=l;S[3]=(u+2*p)*er;S[4]=(h*eq+2*p)*er;S[5]=1;
eA(N,i*16);
n++;
}
L.any=r>0;
this._commitGlyphs(P,n>0?C*M:0,C*M);
Z(this._l2Plate,n>0?C:0);
if(n>0)v(this._l2Plate.instanceMatrix,0,C-1);
}


_labelTick(n){
if(this._priming)return;
const r=this.ctx.audio;
if(!r||typeof r.play!=='function')return;
aM.value=Math.round(n*nj);
try{r.play('tick',aM);}catch(_){}
}













decal(e,y,z,n,a,s,t){
if(!this._inited)return-1;
const k=typeof e==='number'?e:o[e];
if(k===undefined||k<0||k>ne)return-1;
const r=k===td&&a===Infinity;
return this._allocDecal(k,y,z,n,a,eS(s),r,k>=f,t===true?1:0);
}

_allocDecal(k,y,z,i,n,a,r,s,c=0){
let t=0,e=-1;
for(let i=0;i<N;i++)if(!this._dActive[i]){t++;if(e<0)e=i;}
if(k===ev&&!r){
if(t<ac){ed(this.ctx,'fx.decals');return-1;}
}else if(k>=f){
let n=0;
for(let i=0;i<N;i++)if(this._dActive[i]&&this._dKind[i]>=f)n++;
if(n>=_.decals[this._tier]||t<ac){
e=this._oldestSplat();
if(e<0)return-1;
this._freeDecal(e);
}
}else if(!r&&t<=nE){
const t=this._oldestSplat();
if(t<0){ed(this.ctx,'fx.decals');return-1;}
this._freeDecal(t);
e=t;
}else if(e<0){
const t=this._oldestSplat();
if(t<0){ed(this.ctx,'fx.decals');return-1;}
this._freeDecal(t);
e=t;
}
this._dActive[e]=1;
this._dKind[e]=k;
this._dX[e]=y;this._dZ[e]=z;
this._dSize[e]=i>0?i:1;
this._dProg[e]=0;
this._dSec[e]=n>0?n:0.0001;
this._dAge[e]=0;
this._dSeed[e]=this._rnd();
this._dColor[e]=a;
this._dReserved[e]=r?1:0;
this._dRoad[e]=s?1:0;
this._dAuto[e]=k===ev||k>=f?1:0;
this._dTop[e]=c===1?1:0;
return((this._dGen[e]&0x7FFFF)<<ts)|e;
}

_oldestSplat(){
let e=-1,t=-100;
for(let i=0;i<N;i++){
const a=this._dKind[i];
if(this._dActive[i]&&(a===ev||(a>=f&&a!==tB))&&this._dAge[i]>t){t=this._dAge[i];e=i;}
}
return e;
}

_freeDecal(e){
this._dActive[e]=0;
this._dGen[e]=(this._dGen[e]+1)&0x7FFFF;
if(this._dGen[e]===0)this._dGen[e]=1;
}


_decalSlot(t){
if(typeof t!=='number'||!(t>=0))return-1;
const e=t&tP;
if(e>=N||!this._dActive[e])return-1;
return((this._dGen[e]&0x7FFFF)===(t>>>ts))?e:-1;
}

moveDecal(e,a,t){
const i=this._decalSlot(e);
if(i<0)return;
this._dX[i]=a;this._dZ[i]=t;
}

decalProgress(t,e){
const i=this._decalSlot(t);
if(i<0)return;
this._dProg[i]=e<0?0:(e>1?1:e);
}

removeDecal(e){
const i=this._decalSlot(e);
if(i<0)return;
this._freeDecal(i);
if(e===this._shieldDecal)this._shieldDecal=-1;
}

_updateDecals(h){
const e=this.ctx.world;
const d=e?e.roadSpeed:0;

if(this._shieldDecal>=0){
const i=this._decalSlot(this._shieldDecal);
if(i<0)this._shieldDecal=-1;
else if(e&&e.bossActive){this._dX[i]=e.bossX;this._dZ[i]=e.bossZ;}
}
const L=this.decals.instanceMatrix.array,p=this._dAttr.array,b=this._dAttrB.array;
const x=this.decalsTop.instanceMatrix.array,q=this._dAttrT.array,w=this._dAttrBT.array;
let t=0,n=0;

for(let m=0;m<N*4;m++){
const c=m/N|0,i=m-c*N,s=this._dKind[i];
if(!this._dActive[i]||c!==(s<f?3:(s>=tW?0:(c===2?2:1))))continue;
const u=c===2?this._dAge[i]:this._dAge[i]+h;
this._dAge[i]=u;
if(u<0)continue;
const a=this._dSec[i];
const r=a!==Infinity;
if(r&&u>=a){this._freeDecal(i);continue;}
if(this._dRoad[i]&&c!==2)this._dZ[i]+=d*h;
if(this._dAuto[i]&&r)this._dProg[i]=u/a;
let y=u<ai?u/ai:1;
if(r&&a-u<ao)y*=(a-u)/ao;

const e=this._dTop[i];
const k=e===1?n:t;
const F=e===1?x:L,V=e===1?q:p,P=e===1?w:b;
S[0]=this._dX[i];S[1]=0;S[2]=this._dZ[i];S[3]=1;S[4]=1;S[5]=1;
eA(F,k*16);
const o=k*4;
V[o]=s;V[o+1]=this._dProg[i];V[o+2]=this._dSize[i];V[o+3]=c===1?Q.gooDark:this._dColor[i];
P[o]=y;P[o+1]=u;P[o+2]=this._dSeed[i];P[o+3]=c===1?1:0;
if(e===1)n++;else t++;
}
Z(this.decals,t);
if(t>0){
v(this.decals.instanceMatrix,0,t-1);
v(this._dAttr,0,t-1);
v(this._dAttrB,0,t-1);
}
Z(this.decalsTop,n);
if(n>0){
v(this.decalsTop.instanceMatrix,0,n-1);
v(this._dAttrT,0,n-1);
v(this._dAttrBT,0,n-1);
}
}










shatter(x,z,n,s,a,t){
this._shatter(x,z,n,s,a,t?eW:eB);
}







_shatter(x,z,t,o,s,a){
if(!this._inited)return;
const n=a===tT?e.shatter.shards>>1:e.shatter.shards;
const k=t>0?t:b.panel.w,i=o>0?o:b.panel.h;
const F=Math.max(1,Math.round(Math.sqrt(n*k/i)));
const v=Math.max(1,Math.ceil(n/F));
const u=k/F,j=i/v;
const p=b.panel.bottom;
const L=this.ctx.world?this.ctx.world.roadSpeed:0;
eE(s,nM*nF);
const g=q[0],f=q[1],l=q[2];
const P=this._sh;
const N=this._shAlive.length;
for(let i=0;i<n;i++){
let t=-1;
for(let e=0;e<N;e++){
const i=(this._shNext+e)%N;
if(!this._shAlive[i]){t=i;break;}
}
if(t<0){ed(this.ctx,'fx.shards');return;}
this._shNext=(t+1)%N;
const d=i%F,E=Math.floor(i/F);
const m=x-k*0.5+(d+0.5)*u+(r()-0.5)*u*0.3;
const y=p+(E+0.5)*j+(r()-0.5)*j*0.3;
const h=(m-x)/(k*0.5);
const n=af+(nU-af)*r();
const o=t*tF;
P[o]=m;P[o+1]=y;P[o+2]=z+(r()-0.5)*0.1;
if(a===eW){
P[o+3]=h*(tE[0]+(tE[1]-tE[0])*r());
P[o+4]=tz[0]+(tz[1]-tz[0])*r();
P[o+5]=nP*n+L;
}else if(a===eB){
P[o+3]=h*(1+2*r());
P[o+4]=0.5+3*r()+(y-p)*0.4;
P[o+5]=L-n;
}else{
P[o+3]=h*(0.3+0.7*r());
P[o+4]=0.3+1.2*r();
P[o+5]=L-0.5*r();
}

let s=r()*2-1,w=r()*2-1,c=r()*2-1;
const v=Math.sqrt(s*s+w*w+c*c)||1;
s/=v;w/=v;c/=v;
P[o+6]=s;P[o+7]=w;P[o+8]=c;
P[o+9]=r()*Math.PI*2;
P[o+10]=(r()*2-1)*nD;
P[o+11]=0;
P[o+12]=e.shatter.seconds*(0.8+0.4*r());
P[o+13]=u/ej[0]*ap*(0.6+0.45*r());
P[o+14]=j/ej[1]*ap*(0.6+0.45*r());
P[o+15]=g;P[o+16]=f;P[o+17]=l;
this._shAlive[t]=1;
}
}

_updateShards(h){
const r=this._shardMesh;
const N=this._shAlive.length;
const P=this._sh;
const F=r.instanceMatrix.array,C=r.instanceColor.array;
let n=0;
for(let i=0;i<N;i++){
if(!this._shAlive[i])continue;
const o=i*tF;
const t=P[o+11]+h;
P[o+11]=t;
const u=t/P[o+12];
if(u>=1){this._shAlive[i]=0;continue;}
P[o+4]+=nH*h;
P[o]+=P[o+3]*h;P[o+1]+=P[o+4]*h;P[o+2]+=P[o+5]*h;
if(P[o+1]<0.03){P[o+1]=0.03;P[o+4]=-P[o+4]*0.3;}
P[o+9]+=P[o+10]*h;
const e=u<0.6?1:1-(u-0.6)/0.4*0.5;
const a=(1-u)*(1-u);
aD.set(P[o+6],P[o+7],P[o+8]);
_q.setFromAxisAngle(aD,P[o+9]);
L.set(P[o],P[o+1],P[o+2]);
aU.set(P[o+13]*e,P[o+14]*e,e);
aL.compose(L,_q,aU);
aL.toArray(F,n*16);
C[n*3]=P[o+15]*a;C[n*3+1]=P[o+16]*a;C[n*3+2]=P[o+17]*a;
n++;
}
Z(r,n);
if(n>0){v(r.instanceMatrix,0,n-1);v(r.instanceColor,0,n-1);}
}




_spawnBeam(m,y,z,x,p,w,S=nR,f=nA,a=nN){
let e=-1,n=0,t=-1;
for(let i=0;i<U;i++){
if(!this._bAlive[i]){e=i;break;}
if(this._bAge[i]>t){t=this._bAge[i];n=i;}
}
if(e<0)e=n;
const o=e*BM,P=this._bP;
P[o]=m;P[o+1]=y;P[o+2]=z;P[o+3]=x;P[o+4]=p;P[o+5]=w;P[o+6]=S[0];P[o+7]=S[1];P[o+8]=S[2];P[o+9]=f;P[o+10]=a;
this._bAge[e]=0;
this._bAlive[e]=1;
}


bolt(m,c,j,x,y,z,t){
if(!this._inited)return;
const n=ex.parts,E=Math.hypot(x-m,y-c,z-j)*ex.jag;
eT(t,ex.peak);
for(let i=1,t=m,e=c,l=j;i<=n;i++){
const u=i/n,a=i<n?E:0,w=m+(x-m)*u+(r()-0.5)*a,h=c+(y-c)*u+(r()-0.5)*a,o=j+(z-j)*u+(r()-0.5)*a;
this._spawnBeam(t,e,l,w,h,o,q,ex.seconds,ex.thick);
t=w;e=h;l=o;
}
}

_updateBeams(p){
const r=this.beams;
const L=r.instanceMatrix.array,C=r.instanceColor.array;
let n=0;
for(let i=0;i<U;i++){
if(!this._bAlive[i])continue;
const u=this._bAge[i]+p,o=i*BM,r=this._bP[o+9];
this._bAge[i]=u;
if(u>=r){this._bAlive[i]=0;continue;}
let s=this._bP[o+3]-this._bP[o],w=this._bP[o+4]-this._bP[o+1],c=this._bP[o+5]-this._bP[o+2];
const v=Math.sqrt(s*s+w*w+c*c);
if(v<1e-4){this._bAlive[i]=0;continue;}
s/=v;w/=v;c/=v;

let a=c,h=0,l=-s;
let t=Math.sqrt(a*a+l*l);
if(t<1e-4){a=1;l=0;t=1;}
a/=t;l/=t;
const d=w*l-c*h,g=c*a-s*l,y=s*h-w*a;
const f=this._bP[o+10]*(1-0.6*u/r);
const e=n*16;
L[e]=a*f;L[e+1]=h*f;L[e+2]=l*f;L[e+3]=0;
L[e+4]=d*f;L[e+5]=g*f;L[e+6]=y*f;L[e+7]=0;
L[e+8]=s*v;L[e+9]=w*v;L[e+10]=c*v;L[e+11]=0;
L[e+12]=(this._bP[o]+this._bP[o+3])*0.5;L[e+13]=(this._bP[o+1]+this._bP[o+4])*0.5;L[e+14]=(this._bP[o+2]+this._bP[o+5])*0.5;L[e+15]=1;
C[n*3]=this._bP[o+6];C[n*3+1]=this._bP[o+7];C[n*3+2]=this._bP[o+8];
n++;
}
Z(r,n);
if(n>0){v(r.instanceMatrix,0,n-1);v(r.instanceColor,0,n-1);}
}






coinFlight(x,y,z,t){
if(!this._inited||this._coinSprites.length===0)return;
this._launchCoins(x,y,z,t>=nv?3:1,t);
}


_launchCoins(x,y,z,n,t=0){
const r=this.ctx.render;
if(!r||typeof r.worldToScreen!=='function')return;
l.set(x,y,z);
try{r.worldToScreen(l,F);}catch(_){return;}
if(!Number.isFinite(F.x)||!Number.isFinite(F.y))return;
this._coinTarget(J);
const N=this._cfAlive.length;
const a=t>0&&n>0?t/n:0;
for(let i=0;i<n;i++){
let t=-1;
for(let i=0;i<N;i++)if(!this._cfAlive[i]){t=i;break;}
if(t<0){this._mergeCoin(a);continue;}
const x=F.x-this._domOffX+(this._rnd()-0.5)*20;
const n=F.y-this._domOffY+(this._rnd()-0.5)*20;
const p=J.x-this._domOffX,z=J.y-this._domOffY;
const o=t*6;
this._cfP[o]=x;this._cfP[o+1]=n;
this._cfP[o+2]=(x+p)*0.5+(this._rnd()-0.5)*80;
this._cfP[o+3]=(n<z?n:z)-ng*(0.7+0.6*this._rnd());
this._cfP[o+4]=p;this._cfP[o+5]=z;
this._cfT[t]=-i*nb;
this._cfDur[t]=e.coinFlight.seconds;
this._cfAlive[t]=1;
this._cfN[t]=1;
this._cfAmt[t]=a;
this._coinsInFlight+=a;
}
}


_mergeCoin(a=0){
const N=this._cfAlive.length;
let e=-1,r=Infinity;
for(let i=0;i<N;i++)if(this._cfAlive[i]&&this._cfT[i]<r){r=this._cfT[i];e=i;}
if(e<0)return;
if(this._cfN[e]<65535)this._cfN[e]++;
this._cfAmt[e]+=a;
this._coinsInFlight+=a;
}

_coinTarget(t){
const r=this.ctx.ui;
t.x=NaN;t.y=NaN;
if(r&&typeof r.coinIconScreenPos==='function'){try{r.coinIconScreenPos(t);}catch(_){t.x=NaN;}}
if(!Number.isFinite(t.x)||!Number.isFinite(t.y)){
const a=this.ctx.render&&this.ctx.render.size;
t.x=(a&&a.w>0?a.w:e.ui.refBox[0])-56;t.y=34;
}
}


iconFlight(a,x,y,z){
if(!this._inited||this._iconSprites.length===0)return;
const t=this.flightIcon(a);
if(!t)return;
const N=this._ifAlive.length;
let e=-1,n=0,r=Infinity;
for(let i=0;i<N;i++){
if(!this._ifAlive[i]){e=i;break;}
if(this._ifBorn[i]<r){r=this._ifBorn[i];n=i;}
}
if(e<0)e=n;
const c=this._iconSprites[e];
if(this._iconItem[e]!==a){this._iconItem[e]=a;c.el.src=t;}
const o=e*7;
this._ifP[o]=x;this._ifP[o+1]=y;this._ifP[o+2]=z;
this._ifAlive[e]=1;this._ifPhase[e]=0;this._ifT[e]=0;this._ifBorn[e]=this._real;
this._ifTroop[e]=typeof a==='string'&&a.indexOf('troop.')===0?1:0;
this._ifDx[e]=0;this._ifDxSet[e]=0;
}









_clearOfLabel(t,y,w){
tU.x=0;
const L=this.label;
const r=this.ctx.render;
if(!this._labelVisible||!L.hasPos||!(L.width>0)||!(L.mPerPx>0)||!r||typeof r.worldToScreen!=='function')return;
l.set(L.x,L.y,L.z);
try{r.worldToScreen(l,F);}catch(_){return;}
const n=F.x-this._domOffX,z=F.y-this._domOffY;
const i=L.width*0.5/L.mPerPx,p=L.plateH*0.5/L.mPerPx;
const m=y-V.iconRise/L.mPerPx;
if(Math.abs(t-n)>=i+w||m-w>z+p||y+w<z-p)return;
const a=this._rsize;
const d=a!==null&&a.w>0?a.w*0.5:n;
const u=t>n+2?1:(t<n-2?-1:(n<d?1:-1));
tU.x=n+u*(i+w+rn)-t;
}

_updateFlights(k,h){

const N=this._cfAlive.length;
for(let i=0;i<N;i++){
if(!this._cfAlive[i])continue;
const e=this._coinSprites[i];
const t=this._cfT[i]+k;
this._cfT[i]=t;
if(t<0)continue;
const u=t/this._cfDur[i];
if(u>=1){
this._cfAlive[i]=0;
e.hide();
this._punchT=0;
this._coinsInFlight-=this._cfAmt[i];
if(this._coinsInFlight<1e-3)this._coinsInFlight=0;
this._cfAmt[i]=0;
continue;
}
e.show();
const a=el(u),s=1-a;
const o=i*6;
const x=s*s*this._cfP[o]+2*s*a*this._cfP[o+2]+a*a*this._cfP[o+4];
const c=s*s*this._cfP[o+1]+2*s*a*this._cfP[o+3]+a*a*this._cfP[o+5];
const L=this._cfN[i]>1?1+0.12*Math.min(4,this._cfN[i]-1):1;
const m=L*(u<0.2?0.6+2*u:1)*(u>0.8?1-(u-0.8)*1.25:1);
e.move(x,c,m,1);
}

if(this._punchT>=0&&this._hudCoin){
this._punchT+=k;
if(this._punchT>=aa){this._punchT=-1;this._hudCoin.move(0,0,1,1);}
else this._hudCoin.move(0,0,1+(e.coinFlight.punch-1)*(1-ec(this._punchT/aa)),1);
}else if(this._punchT>=0)this._punchT=-1;

const r=this.ctx.render;
const L=this.ctx.world?this.ctx.world.roadSpeed:0;
const n=this._ifAlive.length;
for(let i=0;i<n;i++){
if(!this._ifAlive[i])continue;
const e=this._iconSprites[i];
const o=i*7;
const t=this._ifT[i]+k;
this._ifT[i]=t;
if(this._ifPhase[i]===0){

this._ifP[o+2]+=L*h;
const u=t>=at?1:t/at;
l.set(this._ifP[o],this._ifP[o+1]+V.iconRise*W(u),this._ifP[o+2]);
let a=false;
if(r&&typeof r.worldToScreen==='function'){try{r.worldToScreen(l,F);a=Number.isFinite(F.x)&&Number.isFinite(F.y);}catch(_){a=false;}}
if(!a){this._ifAlive[i]=0;e.hide();continue;}
const c=F.y-this._domOffY;
const m=0.5+0.5*tH(u,aF);
const n=F.x-this._domOffX;

if(this._ifDxSet[i]===0){this._ifDxSet[i]=1;this._clearOfLabel(n,c,en*0.5);this._ifDx[i]=tU.x;}
const x=n+this._ifDx[i]*W(u<0.3?u/0.3:1);
e.show();
e.move(x,c,m,u<0.3?u/0.3:1);
if(u>=1){
this._ifPhase[i]=1;this._ifT[i]=0;
this._ifP[o+3]=x;this._ifP[o+4]=c;

if(this._ifTroop[i]===1)this._squadTarget(x,c,J);
else this._iconTarget(this._iconItem[i],J);
this._ifP[o+5]=J.x-this._domOffX;this._ifP[o+6]=J.y-this._domOffY;
}
}else{
const u=t/np;
if(u>=1){this._ifAlive[i]=0;e.hide();continue;}
const a=el(u);
const r=this._ifTroop[i]===1;
const x=this._ifP[o+3]+(this._ifP[o+5]-this._ifP[o+3])*a;
const c=this._ifP[o+4]+(this._ifP[o+6]-this._ifP[o+4])*a-Math.sin(Math.PI*u)*(r?12:30);
if(r)e.move(x,c,1-0.65*a,u>0.6?(1-u)/0.4:1);
else e.move(x,c,1-0.45*a,u>0.85?(1-u)/0.15:1);
}
}
}


_squadTarget(x,c,e){
e.x=x+this._domOffX;e.y=c+this._domOffY;
const r=this.ctx.render,p=this.ctx.world,t=this.ctx.squad;
if(!r||typeof r.worldToScreen!=='function'||!p)return;
l.set(p.squadX,rr,t&&typeof t.centerZ==='number'?t.centerZ:0);
try{r.worldToScreen(l,F);}catch(_){return;}
if(Number.isFinite(F.x)&&Number.isFinite(F.y)){e.x=F.x;e.y=F.y;}
}

_iconTarget(a,t){
const r=this.ctx.ui;
t.x=NaN;t.y=NaN;
if(r&&typeof r.powerupIconScreenPos==='function'){try{r.powerupIconScreenPos(a,t);}catch(_){t.x=NaN;}}
if(!Number.isFinite(t.x)||!Number.isFinite(t.y)){
const a=this.ctx.render&&this.ctx.render.size;
t.x=(a&&a.w>0?a.w:e.ui.refBox[0])*0.5;t.y=70;
}
}






addTrauma(n){
if(!(n>0))return;
this._trauma=Math.min(1,this._trauma+n);
}


getShake(t){
if(this._reduced||!(this._trauma>0)){t.x=0;t.y=0;t.roll=0;return t;}
const u=this._trauma*this._trauma;
const r=this._shakeT*nf;
for(let i=0;i<3;i++){
const e=r+ri[i];
const a=Math.floor(e);
const u=e-a;
const n=a|0;
const x=aG(n)*aV*2-1;
const t=aG(n+1)*aV*2-1;
tt[i]=x+(t-x)*(u*u*(3-2*u));
}
let a=e.shake.x*u*tt[0];
let c=e.shake.y*u*tt[1];
const n=Math.sqrt(a*a+c*c);
const F=e.shake.clamp;
if(n>F){a*=F/n;c*=F/n;}
t.x=a;t.y=c;
t.roll=e.shake.rollDeg*eO*u*tt[2];
return t;
}


slowmo(i,n){
const r=this.ctx.engine;
if(!r||typeof r.setTimeScale!=='function')return;
const a=z(Number.isFinite(i)?i:1,eh.timeScaleMin,1);
const t=this.ctx.time;
if(t&&t.slowmoLeft>0&&t.scale<a)return;
r.setTimeScale(a,n);
}


flash(n,z,t){
const r=this.ctx.ui;
if(!r||typeof r.flash!=='function')return;
if(this._reduced)r.flash(s.ui.pauseDim,e.flashes.reducedDimMs/1000,nB);
else r.flash(n,z,t===undefined?1:t);
}






vignette(t,a,n){
const r=this.ctx.ui;
if(r&&typeof r.vignette==='function')r.vignette(t,a,n);
}


fovKick(a,t){
if(this._reduced||!(t>0))return;
const n=this.getFovKick();
this._fovAmp=a>n?a:n;
this._fovT=0;
this._fovDur=t;
}

getFovKick(){
if(this._fovDur<=0||this._reduced)return 0;
const u=this._fovT/this._fovDur;
if(u>=1)return 0;
const e=u<eX?u/eX:1-ec((u-eX)/(1-eX));
return this._fovAmp*e;
}


setDesaturate(e){
const r=this.ctx.render;
if(r&&typeof r.setDesaturate==='function')r.setDesaturate(e<0?0:(e>1?1:e));
}


_updateRamps(t){
if(this._desatT>=0){
this._desatT+=t;
const u=this._desatT/e.gameOverDesat;
if(u>=1){this.setDesaturate(1);this._desatT=-1;}
else this.setDesaturate(ec(u));
}
if(this._bloomT>=0){
const r=this.ctx.render;
this._bloomT+=t;
const e=H.bloom;


const n=r&&Number.isFinite(r.bloomBase)?r.bloomBase:e.strength;
const a=(r&&r.district&&Number.isFinite(r.district.bloom.pulse)?r.district.bloom.pulse:1)*e.boss;
const x=n+(e.deathPeak-e.strength)*a;
const u=this._bloomT/e.deathTime;
if(u>=1){
this._bloomT=-1;
if(r&&typeof r.setBloomStrength==='function')r.setBloomStrength();
}else{
const e=u<eK
?n+(x-n)*ec(u/eK)
:x+(n-x)*el((u-eK)/(1-eK));
if(r&&typeof r.setBloomStrength==='function')r.setBloomStrength(e);
}
}
}


haptic(e){
if(!this._haptics||e===undefined||e===null)return;
if(typeof e==='number'){
const t=this.ctx.time;
const a=t&&typeof t.now==='number'?t.now:this._real*1000;
if(a-this._lastHaptic<nW)return;
this._lastHaptic=a;
}
vibrate(e);
}





_subscribe(){
const r=this.ctx.events;
this._offs=[];
if(!r||typeof r.on!=='function')return;
const e=this;
const v=(a,t)=>{e._offs.push(r.on(a,t));};

v('state:change',function(p){e._onState(p);});
v('resize',function(){e._measureDom();});
v('quality:change',function(p){e._applyQuality(p&&p.params?p.params:null);});
v('settings:change',function(p){e._onSettings(p);});
v('level:start',function(){e._onLevelStart();});
v('level:complete',function(p){e._onLevelComplete(p);});
v('level:failed',function(){e._onRunLost();});
v('endless:end',function(){e._onRunLost();});

v('squad:count',function(p){e._onSquadCount(p);});
v('squad:spawn',function(p){e._onSquadSpawn(p);});
v('squad:loss',function(p){e._onSquadLoss(p);});
v('armor:change',function(p){e._onArmor(p);});

v('gate:hit',function(p){e._onGateHit(p);});
v('gate:max',function(p){e._onGateMax(p);});
v('gate:flip',function(p){e._onGateFlip(p);});
v('gate:step',function(p){e._onGateStep(p);});
v('gate:pass',function(p){e._onGatePass(p);});

v('weapon:start',function(p){e._onPowerup(p);});
v('gear:start',function(p){e._onPowerup(p);});
v('gear:end',function(p){if(p&&p.id===ee.booster.id)e._boosterOn=false;});
v('weapon:fire',function(p){e._onWeaponFire(p);});
v('explosion',function(p){e._onExplosion(p);});
v('troop:fire',function(p){e._onTroopFire(p);});

v('zombie:hit',function(p){e._onZombieHit(p);});
v('zombie:die',function(p){e._onZombieDie(p);});
v('zombie:bite',function(p){e._onZombieBite(p);});
v('zombie:stagger',function(p){e._onZombieStagger(p);});
v('spit:impact',function(p){e._onSpitImpact(p);});

v('boss:spawn',function(p){e._twins=!!(p&&p.twins);});
v('boss:phase',function(p){e._onBossPhase(p);});
v('boss:hit',function(p){e._onBossHit(p);});
v('boss:shield',function(p){e._onBossShield(p);});
v('boss:dead',function(p){e._onBossDead(p);});

v('crate:open',function(p){e._onCrateOpen(p);});
v('item:pickup',function(p){if(p&&p.item!=='coins')e.iconFlight(p.item,p.x,0.8,p.z);});
v('coin:pickup',function(p){e._onCoinPickup(p);});

v('fx:burst',function(p){e._onFxBurst(p);});
v('fx:decal',function(p){e._onFxDecal(p);});
v('crowd:kills',function(p){e._onCrowdKills(p);});
}


_onState(t){
const e=t?t.to:null;
if(this._labelStateOk(e)){this._labelVisible=true;this._labelHideT=-1;return;}
if((e==='complete'||e==='gameover')&&this._labelVisible&&this._introFade>0){
if(this._labelHideT<0)this._labelHideT=0;
return;
}
this._labelVisible=false;
this._hideLabel();
}

_onSettings(p){
if(!p)return;
if(p.key==='haptics')this._haptics=p.value!==false;
else if(p.key==='reducedMotion'){
this._rmSetting=p.value===true||p.value===false?p.value:null;
this._updateReduced();
}
}


_onLevelStart(){
this._desatT=-1;
if(this._ribbon)this._ribbon.visible=false;
this.setDesaturate(0);
const r=this.ctx.render;
if(r&&typeof r.gameOverCamera==='function')r.gameOverCamera(false);
}


_onLevelComplete(p){
const t=p&&p.stars>0?Math.min(3,p.stars|0):0;
this.haptic(t>0?this._starPatterns[t]:e.haptics.complete);
}


_onRunLost(){
this._desatT=0;
const r=this.ctx.render;
if(r&&typeof r.gameOverCamera==='function')r.gameOverCamera(true);
this.haptic(e.haptics.gameover);
}



_onSquadCount(p){
if(!p)return;
const n=p.count,a=p.reason;
this._lastCount=n;
const L=this.label;
if(a==='start'){L.setCount(n);return;}
if(a==='gate')return;
if(p.delta>0){
if(this._labelPending<0)L.tweenTo(n);
if(a==='medic')this._labelBurst(p.delta,ez,s.flash.gain);
}else if(p.delta<0){
if(this._labelPending>=0&&n>L.shown){
L._punch(e.label.punchDown);
L._flash(s.flash.loss,e.label.flashDown);
return;
}
L.snapTo(n);
}
}


_labelBurst(t,a,n){
const L=this.label;
if(!L.hasPos||!(t>0))return;
const i=L.height>0?L.height:0.5;
this._floaterNum(t,a,L.x,L.y+i*0.95,L.z,n,e.gateBurst.risePx*L.mPerPx,e.gateBurst.life,i*0.72,eC);
}


_onSquadSpawn(t){
if(!t)return;
this._emitRaw(i,e.bursts.flip>>1,t.x,0.7,t.z,0,1.5,0,3.5,0.6,g[i],R[i],G[i],0,tX);
this._emitRaw(A,5,t.x,0.1,t.z,0,0,0,2.2,0.15,g[A],R[A],G[A],0,w);
}








_onSquadLoss(t){
if(!t)return;
const x=t.x,z=t.z,p=this.ctx.world?this.ctx.world.roadSpeed:0;
const n=this._puffLeft>3?3:1;
if((this._puffLeft-=n)>-32)this._emitRaw(A,n,x,0.7,z,0,0.6,0,1.3,0.3,0.6,0.4,0.3,p,w);
const r=t.vy>0,a=r?t.vy:0;
if(--this._helmLeft>=0)this._emitRaw(ea,1,x,1.2,z,r?t.vx*1.15:0,4.4+a*0.7,r?t.vz*1.15:0,E[ea],j[ea],g[ea]+a*0.1,
R[ea],G[ea],p,Q.helmet);
if(r)this._sfx('whistle',x,z,1,1);
if(r&&this._tier<2){
const n=O.thrown.gravity,h=(a+Math.sqrt(a*a+n))/n;
this._delay=t.wait+h;
this._emitRaw(A,2,x+t.vx*h,0.2,z+t.vz*h,0,0.4,0,1.2,0.2,0.5,0.45,0.3,p,w);
this._delay=0;
}
const i=this._lossF;
if(i>=0&&this._fAlive[i]&&(this._real-this._lossTime)*1000<=e.floater.mergeMs&&tM(this._fAge[i]/this._fLife[i])===0
&&this._lossK<eY){
this._lossK++;
this._fN[i]=es(this._fGlyph,i*d,this._lossK,ei,d);
this._fAge[i]=Math.min(this._fAge[i],this._fLife[i]*te);
this._fSize[i]=tN*(this._lossK>=nK?az:tR);
}else{
this._lossK=1;

this._lossF=this._floaterNum(1,ei,x,av,z,s.flash.loss,e.floater.rise,e.floater.life,tN*tR,eC);
if(this._lossF>=0)this._besideLabel(this._lossF,this._lossSide());
this._lossTime=this._real;
}
if(this._real-this._biteSumAt>e.flashes.biteVignetteSum){this._biteSumAt=this._real;this._biteSum=0;}
this._biteSum++;
const c=t.cause;
if((c==='bite'||c==='spit')&&this._real-this._biteVigAt>=e.flashes.biteVignetteGap){
this._biteVigAt=this._real;
const n=e.flashes.biteVignetteAlpha+e.flashes.biteVignetteAlphaPer*(this._biteSum-1);
this.vignette(s.flash.red,e.flashes.biteVignette,n<1?n:1);
}
this.haptic(e.haptics.loss);
}


_onArmor(p){
if(!p||!(p.delta<0))return;
const r=this.ctx.world,t=this.ctx.squad;
const d=r?r.squadX:0;
const e=t&&typeof t.centerZ==='number'?t.centerZ:(r?r.squadDepth*0.5:0);
this._emitRaw(i,Math.min(12,-p.delta*3),d,1.2,e,0,1.0,0,4.0,0.5,g[i],R[i],G[i],0,tu);
}



_gateType(e,n,r){
if(e==='max')return 4;
if(e==='item')return 5;
if(e==='sprint')return 6;
if(e==='wall')return 7;
if(e==='+')return 0;
if(e==='x')return n>1?1:4;
if(e==='-')return r&&r.flipped?0:2;
if(e==='/')return r&&r.flipped?1:(n>1?3:4);
return 0;
}


_onGateHit(p){
if(!p)return;
const t=p.gate;
const k=t?this._gateType(t.op,t.value,t):0;
const r=p.y>b.panel.bottom?p.y:no;
const n=this._hitBudget>0?e.bursts.gateSpark:1;
this._hitBudget--;
this._emitRaw(i,n,p.x,r,p.z,0,0.5,2.0,nm,tp,tg,tQ,tv,0,eH[k]);
}


_onGateMax(p){
const t=p&&p.gate;
if(!t)return;
this._burstColored(tb,t.x,eu,t.z,m,1);
this.haptic(e.haptics.max);
}



_onGateFlip(p){
const t=p&&p.gate;
if(!t)return;
this._burstColored(t$,t.x,eu,t.z,eH[this._gateType(t.op,t.value,t)],1);
this.haptic(e.haptics.flip);
}


_onGateStep(p){
const t=p&&p.gate;
if(!t)return;
this._emitRaw(i,6,t.x,eu,t.z,0,0,1.0,3.0,0.3,g[i],R[i],G[i]*0.5,0,eH[1]);
this.haptic(e.haptics.step);
}







_passKind(e,n,s,a,t){
const r=!!(s&&s.flipped);
if(e==='item'||e==='sprint'||e==='wall')return 1;
if(e==='+')return n>0?1:0;
if(e==='-')return n===0?0:(r?1:-1);
if(e==='x')return n>1?1:(n>0&&n<1?-1:0);
if(e==='/')return r?(n>1?1:0):(n>1?-1:0);
return t>a?1:(t<a?-1:0);
}


_onGatePass(t){
if(!t)return;
const r=t.gate,c=t.op,F=t.before,n=t.after;
const L=this.label;
const a=this._passKind(c,t.value,r,F,n);

if((c==='x'||(c==='/'&&r&&r.flipped))&&a>0){
L._showMultValue(t.value,e.label.multShow);
this._labelPending=e.label.multShow;
}else if(c==='+'){
L.tweenTo(n);
}else if(c==='-'||c==='/'||c==='x'||c==='max'){
if(n>F)L.tweenTo(n);else L.snapTo(n);
}

const o=r&&r.layout==='triple';
const m=o?b.panel.wTriple:b.panel.w;
const k=a===0?4:this._gateType(c,t.value,r);
const p=b.colors[rl[k]].tint;
if(a>0){
this._shatter(t.x,t.z,m,b.panel.h,p,eW);
this.addTrauma(e.trauma.gatePass);
this.haptic(e.haptics.passUp);
if(n>F){
this._labelBurst(n-F,ez,s.flash.gain);
this._emitRaw(i,10,t.x,eu,t.z,0,0,3.0,4.0,0.4,g[i],R[i],G[i],0,eH[k]);
}
}else if(a<0){
this._shatter(t.x,t.z,m,b.panel.h,p,eB);
this.vignette(s.flash.red,e.flashes.negVignette);
this.haptic(e.haptics.passDown);
this._labelBurst(F-n,ei,s.flash.loss);
}else{

this._shatter(t.x,t.z,m,b.panel.h,p,tT);
const e=this.ctx.world?this.ctx.world.roadSpeed:0;
this._emitRaw(K,4,t.x,eu,t.z,0,0.4,0,1.0,0.5,g[K]*0.6,R[K],G[K],e,eU);
this._emitRaw(A,6,t.x,eu,t.z,0,0,0,1.6,0.4,g[A]*0.5,R[A],G[A],e,w);
}
}



_onPowerup(p){
if(!p)return;
const a=this._weaponColor.get(p.id);
this.vignette(a!==undefined?a:s.flash.weaponEdge,e.powerup.edgeGlow);
this.haptic(e.haptics.powerup);
if(p.id===ee.booster.id)this._boosterOn=true;
}





_onWeaponFire(p){
if(!p)return;
if(p.id===D.rocket.id)this.haptic(e.haptics.rocket);
else if(p.id===D.railgun.id)this.haptic(e.haptics.rail);
}


_onExplosion(p){
if(!p)return;
const i=p.radius>0?p.radius/D.rocket.splash:1;
const d=i<0.6?0.6:(i>2?2:i);
this._burstColored(tw,p.x,0.6,p.z,eb,d);
this._allocDecal(tK,p.x,p.z,ak*d,ax,eb,false,true);
if(p.kind==='apc'){
this.addTrauma(e.trauma.rocket);
this.fovKick(e.fovKick.rocket,e.fovKick.seconds);
this.haptic(e.haptics.rocket);
}
}


_onTroopFire(t){
if(!t||t.id!==TROOPS.sniper.id)return;

const r=typeof t.y==='number'&&t.y===t.y?t.y:TROOPS.sniper.crateH+tr.muzzleOffset[1];
const k=typeof t.ty==='number'&&t.ty===t.ty?t.ty:al;
this._spawnBeam(t.x,r,t.z,t.tx,k,t.tz);
if(this._lastHitStamp===this._hitStamp&&this._lastHitDmg>0){

const e=this._lastHitAcc;
if(e>=0&&this._naId[e]>=0){
this._naSum[e]-=this._lastHitDmg;
if(this._naSum[e]<=0.5){this._naId[e]=-1;this._naSum[e]=0;}
}
this._numberSpawn(this._lastHitDmg,t.tx,al+1.2,t.tz,s.gate.max,eG,eL,-1);
this._lastHitStamp=-1;
}
}



_onZombieHit(p){
if(!p)return;
const n=this._hitBudget>0?e.bursts.hitSpark:1;
this._hitBudget--;
this._emitRaw(i,n,p.x,p.y,p.z,0,0.4,1.5,tf,tp,tg,tQ,tv,0,c);
this._hitStamp++;
this._lastHitStamp=this._hitStamp;
this._lastHitDmg=p.damage>0?p.damage:0;
this._lastHitAcc=-1;
if(p.type==='brute'&&p.damage>0){
this._lastHitAcc=this._accDamage(p.id,false,p.damage,p.x,em.brute.height+0.4,p.z);
if(p.killed){this._flushSlot(this._lastHitAcc);this._lastHitAcc=-1;}
}
}


_splash(x,y,z,a,e,t){
const u=this._gooLeft;
if(u<=0)return;
const n=Math.min(a,1+Math.floor(a*u/_.perFrame[this._tier]));
this._gooLeft=u-n;
if(t>0&&this._real-this._puddleAt<_.puddleGapS)t=0;
else if(t>0)this._puddleAt=this._real;
const L=this.ctx.world?this.ctx.world.roadSpeed:0;
this._emitGoo(n,x,y,z,0,1.4,L-0.8,E[eg],j[eg],e,t,e*0.5);
}


_onZombieDie(t){
if(!t||t.cause==='cleanup')return;
const L=em[t.type];
const i=L?L.height:1.6;
const c=i*ag;
if(t.cause==='bite'){this._splash(t.x,c,t.z,_.bite,_.size*0.8,0);return;}
if(t.type==='brute'){this._splash(t.x,c,t.z,_.brute,_.size*1.5,2);this._sfx('goo_big',t.x,t.z,0.6,1);}
else this._splash(t.x,c,t.z,_.kill,_.size*0.8,1);
const r=this.ctx.squad;
if(r&&typeof r.intersectsCircle==='function'&&r.intersectsCircle(t.x,t.z,e.nearMissRadius)){
this.slowmo(e.slowmo.nearMiss[0],e.slowmo.nearMiss[1]);
this._emitRaw(A,6,t.x,0.1,t.z,0,0,0,2.0,0.2,g[A],R[A],G[A],this.ctx.world?this.ctx.world.roadSpeed:0,w);
}
}


_onZombieBite(t){
if(!t||t.type!=='brute')return;
this.addTrauma(e.trauma.brute);
this.haptic(e.haptics.brute);
if(this._helmLeft<_.helmets[this._tier])this._sfx('whistle',t.x,t.z,0.7,1.15);
this._emitRaw(A,8,t.x,0.1,t.z+0.6,0,0,0,3.0,0.15,g[A],R[A]*1.3,G[A],0,w);
}


_onZombieStagger(p){
if(!p)return;
this._emitRaw(i,8,p.x,em.brute.height*0.65,p.z,0,0.5,0.5,4.0,0.4,g[i],R[i]*1.2,G[i],0,tX);
}


_onSpitImpact(p){
if(!p)return;
const i=p.radius>0?p.radius:em.spitter.spit.splash;
this._allocDecal(ev,p.x,p.z,i*2,nz,ey,false,true);
this._burstColored(t_,p.x,0.15,p.z,ey,1);
if(p.kills>0)this.haptic(e.haptics.spit);
}




_onBossPhase(p){
if(!p||!(p.phase>=2)||p.beatAt>0)return;
this.flash(s.flash.white,e.flashes.bossPhase,e.flashes.bossBeat);
this.addTrauma(e.trauma.bossPhase);
this.haptic(e.haptics.bossPhase);
}


_onBossHit(p){
if(!p)return;
if(--this._hitBudget>=0)this._emitRaw(i,1,p.x,p.y,p.z,0,0.4,1.5,tf,tp,tg,ns,tv,0,c);
if(this._real-this._dropAt>=_.bossHitS/_.lod[this._tier]){
this._dropAt=this._real;
this._emitGoo(1,p.x,p.y,p.z,0,1.5,2,2.5,0.6,0.17,0,0);
}
this._hitStamp++;
this._lastHitStamp=this._hitStamp;
this._lastHitDmg=p.damage>0?p.damage:0;
this._lastHitAcc=-1;
if(!(p.damage>0))return;
if(p.crit){this._numberSpawn(p.damage,p.x,e.damageNumber.shoulderY,p.z,s.gate.max,eG,eL,-2);this._lastHitStamp=-1;return;}
this._lastHitAcc=this._accDamage(0,true,p.damage,p.x,e.damageNumber.shoulderY,p.z);
}


_onBossShield(p){
if(!p)return;
if(p.up){
let e=this._decalSlot(this._shieldDecal);
if(e<0){
this._shieldDecal=this._allocDecal(tl,p.x,p.z,nT,Infinity,tJ,true,false);
e=this._decalSlot(this._shieldDecal);
}
if(e>=0){
this._dX[e]=p.x;this._dZ[e]=p.z;
this._dProg[e]=p.needed>0?z(p.hits/p.needed,0,1):0;
}
}else if(this._shieldDecal>=0){
this.removeDecal(this._shieldDecal);
this._shieldDecal=-1;
this._emitRaw(i,e.bursts.flip,p.x,eI.coreY*0.25,p.z,0,1.0,0,6.0,0.3,g[i],R[i]*1.3,G[i],0,tJ);
}
}


_onBossDead(p){
if(!p)return;
this._flushNumbers(true);
if(this._shieldDecal>=0){this.removeDecal(this._shieldDecal);this._shieldDecal=-1;}
this._deadX=p.x;this._deadZ=p.z;
this._deadWait=_.burstWaitS;
}



_celebrate(x,y,z,t){
this._sfx('fanfare',0,0,1,1,250);
this._deadWait=0;
this.flash(s.flash.white,e.flashes.bossDeath,e.flashes.bossBurst);
this._burstColored(ek,x,y+aq,z,-1,t);
this._bloomT=0;
this.haptic(e.haptics.bossDeath);
if(this._deadCoins){this._deadCoins=false;this._burstColored(eM,x,y,z,m,1);}
}



_onCrateOpen(t){
if(!t)return;
const r=V.crate.size*0.6;
this._burstColored(tb,t.x,r,t.z,m,1);
this._emitRaw(A,6,t.x,0.1,t.z,0,0,0,2.0,0.2,g[A],R[A],G[A],this.ctx.world?this.ctx.world.roadSpeed:0,w);
this.haptic(e.haptics.crate);
}


_onCoinPickup(t){
if(!t||t.source==='bonus'||!(t.amount>0))return;
const r=typeof t.y==='number'?t.y:1;
if(t.source==='boss'){
if(this._deadWait>0)this._deadCoins=true;else this._burstColored(eM,t.x,r,t.z,m,1);
if(this._coinSprites.length>0)this._launchCoins(t.x,r,t.z,ny,t.amount);
return;
}
if(t.source==='pile')this._emitRaw(eD,3,t.x,r,t.z,0,0.6,0,1.2,0.5,g[eD],R[eD],G[eD],0,m);
this.coinFlight(t.x,r,t.z,t.amount);
}


_sfx(x,y,z,i,n,t=0){
const r=this.ctx.audio;
if(!r||typeof r.play!=='function')return;
eo.volume=i;eo.pitch=n;eo.delayMs=t;eo.pos.x=y;eo.pos.z=z;
r.play(x,eo);
}


sound(x,y,z,m=1,t=1){this._sfx(x,y,z,m,t);}


goo(x,y,z,n,a,t=0,c=0){
if(!this._inited||!(n>0))return;
const e=t!==0||c!==0;
if(n>1)this._sfx(n<14?'goo':'goo_big',x,z,n<14?0.4+0.03*n:0.7,1);
n=Math.max(1,Math.round(n*_.lod[this._tier]));
const i=n<3;
this._emitGoo(i?n*3:n,x,y,z,t*a*0.8,a*(e?0.3:0.2),c*a*0.8,a*(e?0.55:0.9),0.6,
_.size*(0.8+a*0.05)*(i?0.55:1),n>>3,0.3,e?0.25:0);
}


splat(x,z,n){
if(!this._inited||!(n>0))return;
this._puddle(x,z,n,_.puddleS,0);
this._sfx(n<1.2?'goo':'goo_big',x,z,n<1.2?0.8:0.7,1);
}


shock(x,z,t){
if(!this._inited||!(t>0))return;
this._land(x,z,t);
if(t<1)this._sfx('bonk',x,z,0.6+0.4*t,1);else this._sfx('landing',x,z,Math.min(1,0.55+0.13*t),1);
}

_land(x,z,a){
const q=_.lod[this._tier],e=a<1,p=this.ctx.world?this.ctx.world.roadSpeed:0;
const n=Math.round((e?7:18)*q),l=r();
for(let i=0;i<n;i++){
const d=(i+l+0.5*r())/n*Math.PI*2,c=Math.cos(d),s=Math.sin(d),h=a*(1.9+0.6*r());
this._emitRaw(A,1,x+c*a*0.2,0.2+a*0.06,z+s*a*0.2,c*h,0.4,s*h,0,0,0.9,0.42+a*0.2,0.2,p,w);
}
this._emitRaw(h,Math.round((e?3:12)*q),x,0.1,z,0,e?1.6:4,0,a*1.2,0.35,g[h],e?0.14:0.32,G[h],p,nl);
if(!e)this._allocDecal(tW,x,z,a*1.7,_.puddleS,Q.crack,false,true);
}


shards(x,y,z,n,a){
if(!this._inited||!(n>0))return;
this._sfx('armour',x,z,n<8?0.7:1,1);
const e=this.ctx.world?this.ctx.world.roadSpeed:0,t=PACKED_COLOR+(a>>>0);
n=Math.max(1,Math.round(n*_.lod[this._tier]));
this._emitRaw(h,(n+2)/3|0,x,y,z,0,2.6,1.5,E[h],j[h],1.9,0.75,G[h],e,t);
if(n>1)this._emitRaw(h,n-((n+2)/3|0),x,y,z,0,3.2,1.5,E[h]*1.3,j[h],1.7,0.38,G[h],e,t);
}


bossBurst(x,y,z,m=1,t=2){
if(!this._inited)return;
const r=this.ctx.world,a=this._deadWait>0||!r||!r.bossActive;
if(!a&&t>1)t=1;


const n=Math.min(1,(this._pCap-150*_.lod[this._tier])/eF[ek]);
this._delay=0.12;
if(!a){
this.flash(s.flash.white,e.flashes.bossDeath,_.twinFlash);
this._burstColored(ek,x,y+aq,z,-1,n*0.4);
this.haptic(e.haptics.bossDeath);
}else if(this._deadWait!==0)this._celebrate(x,y,z,n);
else t=0;
this._delay=0;
this._burstGoo(x,y,z,m,t);
this._sfx('goo_big',x,z,1.2,0.7);
this._sfx('landing',x,z,0.8,1);
}



_burstGoo(x,y,z,d,t){
const q=_.lod[this._tier];
this._allocDecal(tB,x,z,11*d,0.9,ew,false,true);
this._puddle(x,z,2.6*d,_.bossPuddleS,0.1);
this._land(x,z,3.4*d);
this._emitGoo(Math.round(18*q),x,y*0.6,z,0,3,1,8.5,0.35,0.38*d,5,0.8*d);
this._emitGoo(Math.round(26*q),x,y,z,0,8.5,2.5,5.5,0.6,0.44*d,2,0.8*d);
this._emitGoo(Math.round(16*q),x,y*0.75,z,0,2.5,1,5,0.5,0.9*d,0,3.2*d);
const e=this._pm[1],a=e.next,h=t<2?_.twinLens:1;
if(!this._reduced&&t>0)for(let i=0;i<2;i++){
if(t<2&&(i===0)!==(x<0))continue;
const d=r();
this._delay=0.18+0.16*i;
e.cap=this._pCap;e.next=e.cap-1-(t<2?2:i);
this._emitRaw(tV,1,(i===0?-1:1)*(0.5+0.3*r()),0.45+0.2*d,0,0,(0.18+0.16*d)*h,0,0,0,g[tV]*h,i===0?0.25:0.18,0,0,ew);
}
e.cap=this._pCap-tc;e.next=a;
this._delay=0;
}



_onFxBurst(t){
if(!t||!this._inited)return;
const a=e.kinds.burst[t.kind];
const k=p[a!==undefined?a.kind:t.kind];
if(k===undefined)return;
const r=typeof t.color==='number'?eS(t.color):(a!==undefined&&a.color?Q[a.color]:tm[k]);
const L=this.ctx.world?this.ctx.world.roadSpeed:0;
this._emitRaw(k,t.n>0?t.n|0:(a!==undefined?a.n:4),t.x,t.y,t.z,0,0,0,E[k]*(a!==undefined?a.speed:1),j[k],g[k],R[k],G[k],th[k]*L,r);
}


_buildRibbon(){
if(!this._scene)return;
const n=new I(1,1);
n.rotateX(-Math.PI/2);
const t=new eN({
name:'fx.ribbon',uniforms:UniformsUtils.merge([UniformsLib.fog,{uColor:{value:new ta(1,1,1)},uAlpha:{value:0},uLen:{value:1},uChev:{value:ti.ribbon.chevronM}}]),
vertexShader:rd,fragmentShader:ru,transparent:true,depthWrite:false,blending:tn,fog:true,
});
t.uniforms.uTime=this._uTime;
const e=this._ribbon=new Mesh(n,t);
e.visible=false;e.frustumCulled=false;e.renderOrder=2;e.name='fx.ribbon';
this._scene.add(e);
this._ownGeos.push(n);this._ownMats.push(t);
}


ribbon(a,t,p,x,z,n){
const e=this._ribbon;
if(!e)return;
const u=p-t;
if(!(n>0)||!(u>0.05)){e.visible=false;return;}
e.visible=true;
e.position.set(a,ti.ribbon.y,(t+p)*0.5);
e.scale.set(x*2,1,u);
const L=e.material.uniforms;
L.uColor.value.setHex(z).convertSRGBToLinear();L.uAlpha.value=n;L.uLen.value=u;
}


_onFxDecal(t){
if(!t)return;
const a=e.kinds.decal[t.kind]||t.kind;
t.id=o[a]===undefined?-1
:this.decal(a,t.x,t.z,t.size,t.seconds>0?t.seconds:1,typeof t.color==='number'?t.color:s.flash.red,t.top===true);
}


_onCrowdKills(p){
if(!p||!(p.n>0))return;
this._ckN+=p.n;
this._ckX+=p.x*p.n;this._ckZ+=p.z*p.n;
if(p.coins>0)this._ckCoins+=p.coins;
}


_flushKills(t){
this._ckT+=t;this._ckCoinT+=t;
if(this._ckT<1/CK.flushHz)return;
this._ckT=0;
const a=this._ckN;
if(a>0){
this._ckCx=this._ckX/a;this._ckCz=this._ckZ/a;

for(let e=Math.min(CK.cap,a*CK.perKill);e>0;e-=3){
this._splash(this._ckCx+(r()-0.5)*3,em.walker.height*ag,this._ckCz+(r()-0.5)*1.6,Math.min(3,e),_.size,1);
}
this._ckN=0;this._ckX=0;this._ckZ=0;
}
if(this._ckCoins>0&&this._ckCoinT>=CK.coinEvery){
this.coinFlight(this._ckCx,1,this._ckCz,this._ckCoins);
this._ckCoins=0;this._ckCoinT=0;
}
}
}
