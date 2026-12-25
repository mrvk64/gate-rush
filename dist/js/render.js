/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */




































import{
WebGLRenderer,WebGLRenderTarget,Scene as D,PerspectiveCamera,Color as f,Fog,Vector2,Vector3 as M,Vector4,
Mesh,InstancedMesh,CircleGeometry,PlaneGeometry,MeshBasicMaterial,CanvasTexture,DynamicDrawUsage,
ColorManagement,SRGBTransfer,MeshDepthMaterial,RGBADepthPacking,FrontSide,BackSide,DoubleSide,
DirectionalLight,HemisphereLight,PointLight,
SRGBColorSpace as ea,NoColorSpace,ACESFilmicToneMapping as en,PCFSoftShadowMap,PCFShadowMap,
RepeatWrapping,ClampToEdgeWrapping,LinearFilter,LinearMipmapLinearFilter,HalfFloatType,UnsignedByteType,ShaderChunk,
}from'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';
import{RenderPass}from'three/addons/postprocessing/RenderPass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';
import{OutputPass}from'three/addons/postprocessing/OutputPass.js';
import{OutputShader}from'three/addons/shaders/OutputShader.js';
import{clamp as I,lerp as H,lerpExp as $,smoothstep,ease as m,mulberry32,isIOS,warnOnce as n}from'./util.js';
import{WORLD as Q,QUALITY_TIERS as o,RENDER as e,PALETTE as L,GATE_RULES,JUICE,STRINGS as er,WEAPONS as t,GEAR as T,DISTRICTS as q,NIGHT as ei,NIGHT_DISTRICTS as O,BOSS_LOOK}from'./data.js';
import{detectTier,maxAutoTierFor,isSoftwareGpu}from'./engine.js';
import{MaterialLibrary}from'./materials.js';
import{Environment}from'./environment.js';
import{installNightChunks,NightSystem,applyVariant,variantFor}from'./night.js';

export{MaterialLibrary}from'./materials.js';
export{Environment}from'./environment.js';
export{NIGHT_UNIFORM,EYE_FRAG}from'./night.js';




const W=Math.PI/180;
const es=o.order[0];
const l=e.blobShadow.capacity;
const eJ=Q.segmentLength;
const eQ=1e-4;

ShaderChunk.shadowmap_pars_fragment=ShaderChunk.shadowmap_pars_fragment.replace('shadow, shadowIntensity','shadow, smoothstep( 0.0, max( shadowIntensity - 0.9999, 0.0001 ), shadowCoord.y ) * min( shadowIntensity, 1.0 )');
const eb=Object.freeze({failIfMajorPerformanceCaveat:false});



const eZ=Object.freeze({failIfMajorPerformanceCaveat:true});

const e$=o.renderScale.minBackingPx;

const e_=/^(WebKit WebGL|Mozilla|WebGL( ?2)?|Generic Renderer)$/i;


const ew=e.pointLights.distance;
const ek=e.pointLights.decay;
const te=e.blobShadow.y;



const eo=Object.freeze({bottomNdc:0.8,topNdc:0.62,backMaxM:8,maxPullM:8,solveIters:10,easeRate:3});

const tt=3000;

const ta=6;
const c=31;





const v=30;

const ec=Object.freeze({newPerFrame:1,budgetMs:6,pollMs:16,touchPerTick:3});






const A={
isMesh:false,isPoints:false,isLine:false,isSprite:false,isLight:false,isInstancedMesh:false,
isBatchedMesh:false,isSkinnedMesh:false,visible:true,
material:null,geometry:null,instanceColor:null,morphTexture:null,_colorsTexture:null,
parent:null,children:[],
traverse(e){e(this);},
traverseVisible(e){e(this);},
};

function ex(e,t){
if(Array.isArray(e)){for(let i=0;i<e.length;i++)applyVariant(e[i],t);}else applyVariant(e,t);
}


function tn(e,t,a){
const r=A;
r.isMesh=e.isMesh===true;r.isPoints=e.isPoints===true;r.isLine=e.isLine===true;r.isSprite=e.isSprite===true;
r.isInstancedMesh=e.isInstancedMesh===true;r.isBatchedMesh=e.isBatchedMesh===true;r.isSkinnedMesh=e.isSkinnedMesh===true;
r.material=t||e.material||null;
r.geometry=e.geometry||null;
r.instanceColor=e.instanceColor!==undefined?e.instanceColor:null;
r.morphTexture=e.morphTexture!==undefined?e.morphTexture:null;
r._colorsTexture=e._colorsTexture!==undefined?e._colorsTexture:null;
r.parent=a;
return r;
}



const ej=Object.freeze({newPerFrame:8,budgetMs:16,pollMs:8,touchPerTick:8});
const el=16;
const s=0.6;
const ed=0.97;
const x=0.8;
const tr=100;
const ti=16;

const eq=Object.freeze({[FrontSide]:BackSide,[BackSide]:FrontSide,[DoubleSide]:DoubleSide});

const ts=1;
const to=1/3;
const tc=30;
const tl=5;


const td=Object.freeze({barW:0.7,barH:0.12,dot:0.24,gap:0.13});






const i=0;
const eu=3;
const P=4;
const ez=7;
const Y=8;
const j=11;
const eE=14;
const eT=15;
const J=16;
const eA=19;
const eh=20;
const N=21;
const K=22;
const eN=25,eR=26;
const X=27;
const eI=30,eS=31;
const eO=32,eC=33,eL=34,eD=35;
const V=36;
const em=39;
const w=40;
const R=43;
const k=46;

function Z(e,v){return Number.isFinite(e)?e:v;}


function u(e,a){if(e.value!==a)e.value=a;}
function d(r,i,v,e){e.setHex(v);r[i]=e.r;r[i+1]=e.g;r[i+2]=e.b;}


function E(e,r,a){
const m=e.sun,H=e.hemi,p=e.grade,A=p.vignette,s=m.offset;
d(r,i,m.color,a);
r[eu]=m.intensity;
r[P]=s[0];r[P+1]=s[1];r[P+2]=s[2];
r[ez]=Z(m.titleAzimuthDeg,0);
d(r,Y,H.sky,a);
d(r,j,H.ground,a);
r[eE]=H.intensity;
r[eT]=Z(H.title,H.intensity);
d(r,J,e.fog.color,a);
r[eA]=e.exposure;
r[eh]=e.bloom.strength;
r[N]=e.bloom.radius;
d(r,K,p.shadowTint,a);
r[eN]=p.shadowMix;r[eR]=p.shadowLuma;
d(r,X,p.highlightTint,a);
r[eI]=p.highlightMix;r[eS]=p.highlightLuma;
r[eO]=p.saturation;r[eC]=A.strength;r[eL]=A.a;r[eD]=A.b;
d(r,V,e.road.asphalt,a);
r[em]=e.zombie.eyesEmissive;
const T=BOSS_LOOK.light[e.nightOf||e.id]||BOSS_LOOK.light.sunset,t=e.nightOf?T.night:T.day;
d(r,w,t[0],a);d(r,R,t[2],a);
for(let i=0;i<3;i++){r[w+i]*=t[1];r[R+i]*=t[3];}
return r;
}





function eU(d,n,r){
const o=Math.hypot(d,n,r)||1;
const s=d/o,h=n/o,i=r/o;
let t=i,l=-s;
const a=Math.hypot(t,0,l)||1;
t/=a;l/=a;
return-h*t;
}




const ef=new M();
const ep=new Vector2();
const eH=new M();
const a={x:0,y:0,roll:0};


function U(v){return'#'+(v>>>0).toString(16).padStart(6,'0');}


function eg(b,e,t){
const n=e>0?e:1;
const a=2*Math.atan(Math.tan(b*W*0.5)/n)/W;
return I(a,t[0],t[1]);
}




function ev(a,e,r,i,s,h,w,c,p){
const t=e+i*a,y=r+s*a;
return(Math.atan2(t,y-h)-c)-(Math.atan2(t,y-w)+p);
}



function _(e){
if(!e)return 0;
return Number.isFinite(e.theatre)?e.theatre:e.now;
}


function S(e,r,a){
if(e<r)return Math.min(r,e+a);
if(e>r)return Math.max(r,e-a);
return e;
}


function eM(e){
if(e===true||e===false)return e;
try{
if(typeof window!=='undefined'&&typeof window.matchMedia==='function'){
const e=window.matchMedia('(prefers-reduced-motion: reduce)');
return!!(e&&e.matches);
}
}catch(_){}
return false;
}


function tu(){
try{
if(typeof navigator!=='undefined'&&navigator&&typeof navigator.deviceMemory==='number')return navigator.deviceMemory;
}catch(_){}
return null;
}


function th(){
try{
if(typeof window!=='undefined'&&window&&window.devicePixelRatio>0)return window.devicePixelRatio;
}catch(_){}
return 1;
}


function eF(e){
let s=null;
try{
const t=e.getExtension('WEBGL_debug_renderer_info');
if(t)s=e.getParameter(t.UNMASKED_RENDERER_WEBGL);
}catch(_){s=null;}
if(typeof s!=='string'||s.length===0){
s=null;
try{
const a=e.getParameter(e.RENDERER);
if(typeof a==='string'&&a.length>0&&!e_.test(a.trim()))s=a;
}catch(_){s=null;}
}
return s;
}








function tm(){
let e=null;
let t=false;
for(let i=0;i<2&&!e;i++){
let s=null;
try{s=document.createElement('canvas');}catch(_){return{ok:false,gpu:null,caveat:false};}
try{e=s.getContext('webgl2',i===0?eZ:eb);}catch(_){e=null;}
if(e&&i===1)t=true;
}
if(!e)return{ok:false,gpu:null,caveat:false};
const a=eF(e);
try{
const t=e.getExtension('WEBGL_lose_context');
if(t)t.loseContext();
}catch(_){}
return{ok:true,gpu:a,caveat:t};
}


function tf(g,e,r,a){
e.start=r;
e.count=a;
const t=g.updateRanges;
if(t.length===0)t.push(e);
else if(t[0]===e&&t.length===1){}
else{t.length=0;t.push(e);}
g.needsUpdate=true;
}








function tp(){
const e=OutputShader.fragmentShader;
const a='uniform sampler2D tDiffuse;';
const t=e.indexOf(a);
const s=e.indexOf('// color space');
if(t<0||s<0||s<t)throw new Error('render: OutputShader source changed; GRADE_FRAG cannot be built');
const r=`
uniform vec3 uShadowTint; uniform float uShadowMix; uniform float uShadowLuma;
uniform vec3 uHighTint; uniform float uHighMix; uniform float uHighLuma;
uniform float uSat; uniform float uVignette; uniform float uVigA; uniform float uVigB; uniform float uDesat; uniform float uAspect;
`;
const i=`

{
vec3 rgb = gl_FragColor.rgb;
float luma = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
rgb = mix(rgb, rgb * uShadowTint * 2.0, uShadowMix * (1.0 - smoothstep(0.0, uShadowLuma, luma)));
rgb = mix(rgb, rgb * uHighTint, uHighMix * smoothstep(uHighLuma, 1.0, luma));
rgb = mix(vec3(luma), rgb, uSat);
rgb = mix(rgb, vec3(luma), uDesat);
rgb *= 1.0 - uVignette * smoothstep(uVigA, uVigB, length((vUv - 0.5) * vec2(uAspect, 1.0)) * 2.0);
gl_FragColor.rgb = rgb;
}
`;
return e.slice(0,t+a.length)+r+e.slice(t+a.length,s)+i+'\n\t\t\t'+e.slice(s);
}



export class GradeOutputPass extends OutputPass{
constructor(){
super();
const p=e.grade;
this.material.fragmentShader=tp();
Object.assign(this.material.uniforms,{
uShadowTint:{value:new f(p.shadowTint)},uShadowMix:{value:p.shadowMix},uShadowLuma:{value:p.shadowLuma},
uHighTint:{value:new f(p.highlightTint)},uHighMix:{value:p.highlightMix},uHighLuma:{value:p.highlightLuma},
uSat:{value:p.saturation},uVignette:{value:p.vignette.strength},uVigA:{value:p.vignette.a},uVigB:{value:p.vignette.b},
uDesat:{value:0},uAspect:{value:1},
});
this.material.needsUpdate=true;
}




prime(r){
if(!r||(this._outputColorSpace===r.outputColorSpace&&this._toneMapping===r.toneMapping))return;
if(r.toneMapping!==en)return;
this._outputColorSpace=r.outputColorSpace;
this._toneMapping=r.toneMapping;
const a={};
if(ColorManagement.getTransfer(this._outputColorSpace)===SRGBTransfer)a.SRGB_TRANSFER='';
a.ACES_FILMIC_TONE_MAPPING='';
this.material.defines=a;
this.material.needsUpdate=true;
}
}








class TierBloomPass extends UnrealBloomPass{
constructor(e,v,r,i,n,t){
super(e,v,r,i);
this._scale=n;
const a=Number.isFinite(t)?Math.max(1,Math.min(this.nMips,Math.floor(t))):this.nMips;
if(a<this.nMips){
for(let i=a;i<this.nMips;i++){this.renderTargetsHorizontal[i].dispose();this.renderTargetsVertical[i].dispose();}
this.renderTargetsHorizontal.length=a;
this.renderTargetsVertical.length=a;
const t=this.compositeMaterial.uniforms,e=this.renderTargetsVertical[a-1].texture;
for(let i=a;i<this.nMips;i++){
t['blurTexture'+(i+1)].value=e;
this.bloomTintColors[i].set(0,0,0);
}
this.nMips=a;
}
}





getSeperableBlurMaterial(t){
const c=t+ts;
const e=super.getSeperableBlurMaterial(c);
const a=c*to;
const s=e.uniforms.gaussianCoefficients.value;
for(let i=0;i<s.length;i++)s[i]=Math.exp(-0.5*i*i/(a*a));
return e;
}
setSize(e,t){
super.setSize(Math.max(2,Math.round(e*this._scale)),Math.max(2,Math.round(t*this._scale)));
}



dispose(){
for(let i=0;i<this.renderTargetsHorizontal.length;i++)this.renderTargetsHorizontal[i].dispose();
for(let i=0;i<this.renderTargetsVertical.length;i++)this.renderTargetsVertical[i].dispose();
this.renderTargetBright.dispose();
for(let i=0;i<this.separableBlurMaterials.length;i++)this.separableBlurMaterials[i].dispose();
this.compositeMaterial.dispose();
this.blendMaterial.dispose();
this.basic.dispose();
}
}


class CountingRenderPass extends RenderPass{
constructor(e,t){
super(e,t);
this.callsAfter=0;
}
render(e,r,i,n,t){
super.render(e,r,i,n,t);
this.callsAfter=e.info.render.calls;
}
}









class OverlayRenderPass extends RenderPass{
constructor(e,t){
super(e,t);
this.clear=false;
this.needsSwap=false;
this.calls=0;
}
render(e,r,i,s,o){
const t=this.camera,g=this.scene;
const p=t.layers.mask,l=g.matrixWorldAutoUpdate;
const A=e.info.render.calls;
const a=e.shadowMap,u=a.autoUpdate;
t.layers.set(v);
g.matrixWorldAutoUpdate=false;
a.autoUpdate=false;
try{
super.render(e,r,i,s,o);
}finally{
a.autoUpdate=u;
t.layers.mask=p;
g.matrixWorldAutoUpdate=l;
this.calls=e.info.render.calls-A;
}
}
}














const eP=Object.freeze({willReadFrequently:true});
function C(r,a){
if(typeof document==='undefined')throw new Error('render: TextureFactory needs a DOM');
const e=document.createElement('canvas');
e.width=r;e.height=a;
return e;
}
function z(c){
const e=c.getContext('2d',eP);
if(!e)throw new Error('render: canvas 2d context unavailable');
return e;
}


function y(g,e){
if(typeof g.reset==='function'){g.reset();return;}
g.setTransform(1,0,0,1,0,0);
g.globalAlpha=1;g.globalCompositeOperation='source-over';
g.lineWidth=1;g.lineCap='butt';g.lineJoin='miter';
g.textAlign='start';g.textBaseline='alphabetic';
g.fillStyle='#000000';g.strokeStyle='#000000';
g.clearRect(0,0,e.width,e.height);
}

function eG(c,t,a){
try{
const e=c.getContext('2d',eP);
if(!e||(typeof e.isContextLost==='function'&&e.isContextLost()))return-1;
return e.getImageData(t,a,1,1).data[3];
}catch(_){return-1;}
}
function B(e,v){return'rgba('+((e>>16)&255)+','+((e>>8)&255)+','+(e&255)+','+v+')';}
function eV(g,x,y,l,e,r){
r=Math.min(r,l*0.5,e*0.5);
g.beginPath();
g.moveTo(x+r,y);g.lineTo(x+l-r,y);g.quadraticCurveTo(x+l,y,x+l,y+r);
g.lineTo(x+l,y+e-r);g.quadraticCurveTo(x+l,y+e,x+l-r,y+e);
g.lineTo(x+r,y+e);g.quadraticCurveTo(x,y+e,x,y+e-r);
g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
}

function G(y){
try{
if(typeof requestAnimationFrame==='function'){requestAnimationFrame(()=>y());return;}
}catch(_){}
setTimeout(y,16);
}
function tg(){
return new Promise((d)=>{if(typeof setTimeout==='function')setTimeout(d,0);else d();});
}




function F(){
return new Promise((d)=>{
let r=false;
const y=()=>{if(!r){r=true;d();}};
try{
if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{setTimeout(y,0);});
}catch(_){}
if(typeof setTimeout==='function')setTimeout(y,tr);else y();
});
}

function tv(c,t,a){
let r=Math.imul(c|0,0x27D4EB2D)^Math.imul(t|0,0x165667B1)^Math.imul((a|0)+1,0x9E3779B1);
r=Math.imul(r^(r>>>15),0x2C1B3C6D);
r=Math.imul(r^(r>>>12),0x297A2D39);
r^=r>>>15;
return(r>>>0)/4294967296;
}


function ty(e,i,o,r){
const t=i*r,v=o*r;
const k=Math.floor(t),w=Math.floor(v);
const n=t-k,f=v-w;
const a=n*n*(3-2*n),c=f*f*(3-2*f);
const y=((k%r)+r)%r,g=(y+1)%r,s=((w%r)+r)%r,u=(s+1)%r;
const d=e[s*r+y],b=e[s*r+g],p=e[u*r+y],h=e[u*r+g];
return(d+(b-d)*a)*(1-c)+(p+(h-p)*a)*c;
}


const eY=Object.freeze({
'-':e.atlas.rows[1][1],'x':e.atlas.rows[1][2],'*':e.atlas.rows[1][2],'/':e.atlas.rows[1][3],
});



const tb=e.atlas.rows[1].length-2;
const tw=e.atlas.rows[1][3];
const eB='\u2605',tk='\u26A1';
const tx=0.45;
const tj=0.82;

const b=Object.freeze([0.60,0.00,0.08,0.58,0.44,0.58,0.30,1.00,0.92,0.36,0.55,0.36,0.74,0.00]);
const eW=0.62;
const tq=0.8;
const tz='︎';




const h=e.icons.order.length;
const p=e.icons.row2||[];
const r=Math.floor(e.textures.icons[0]/h);
const eK=32;
const g=0.5;
const ee=64;
const tE=0.07;
const eX=4;
const tT=1.5;
const et=-0.6;
const ey=0.86;

const tA=Object.freeze([0,1,0.22,0.85,0.55,0.3,1,0]);
const tN=Object.freeze([0,1,0.35,0.75,1,0]);
const tR=Object.freeze([0,1,0.45,0.4,1,0]);

export class TextureFactory{
constructor(n){
this.ctx=n;
this.road=null;this.digitAtlas=null;this.glow=null;this.smoke=null;this.windows=null;
this.facade=null;
this.particle=null;this.muzzle=null;this.dust=null;this.icons=null;
this._all=[];
this._atlasCanvas=null;
this._iconsCanvas=null;
this._iconCache=new Map();
this._atlasWithFont=false;

this._recs=[];
this._roadRec=null;this._atlasRec=null;
this._divProbeX=0;this._divProbeY=0;
this._fontWaiting=false;
this.onRepaint=null;

this.repaints=0;this.lastRepaint='';this.lastRepaintMs=0;
this._listening=false;
this._onResume=()=>{this._resumeCheck();};
this._fontSet=null;
this._onFontsDone=()=>{

if(!this._atlasWithFont&&this._atlasRec&&this._atlasRec.lostMask===0&&this._recs.length&&this._fontLoaded())this._repaint(this._atlasRec,'font');
};
}






async build(a){
const y=(e)=>{if(typeof a==='function'){try{a(e);}catch(_){}}};
const d=this._waitFont();
const L=e.textures;
const t=[
()=>{
this._roadRec=this._record('road',[C(L.road[0],L.road[1])],(c)=>this._paintRoad(c[0]),
[{repeat:true,mips:true,aniso:1}],1,1);
this.road=this._roadRec.texes[0];
},
()=>{
this._atlasCanvas=C(L.digitAtlas[0],L.digitAtlas[1]);

this._atlasRec=this._record('digitAtlas',[this._atlasCanvas],(c)=>this._paintAtlas(c[0]),
[{mips:true,premult:true,aniso:e.atlas.anisotropy}],-1,-1);
this._setProbe(this._atlasRec,this._divProbeX,this._divProbeY);
this.digitAtlas=this._atlasRec.texes[0];
},
()=>{
this.glow=this._discRecord('glow',L.glow[0],tA);
this.particle=this._discRecord('particle',L.particle[0],tN);
this.dust=this._discRecord('dust',L.dust[0],tR);
},
()=>{
this.smoke=this._record('smoke',[C(L.smoke[0],L.smoke[1])],(c)=>this._paintSmoke(c[0]),
[{repeat:true,mips:true,linear:true}],L.smoke[0]>>1,L.smoke[1]>>1,true).texes[0];
},
()=>{
const c=L.windows[0],t=L.windows[1];
const e=this._record('windows',[C(c,t),C(c,t)],(c)=>this._paintWindows(c[0],c[1]),
[{repeat:true,mips:true},{repeat:true,mips:true}],1,1);
this.windows=e.texes[0];
this.facade=e.texes[1];
},
()=>{
this.muzzle=this._record('muzzle',[C(L.muzzle[0],L.muzzle[1])],(c)=>this._paintMuzzle(c[0]),
[{premult:true}],L.muzzle[1]>>1,L.muzzle[1]>>1).texes[0];
},
()=>{
this._iconsCanvas=C(L.icons[0],L.icons[1]);
const e=this._record('icons',[this._iconsCanvas],(c)=>this._paintIcons(c[0]),[{mips:true,premult:true}],-1,-1);
this._findInk(e,r,r);
this.icons=e.texes[0];
},
];
let s=performance.now();
for(let i=0;i<t.length;i++){
t[i]();
y((i+1)/(t.length+1));


if(performance.now()-s>=ti){await F();s=performance.now();}else await tg();
}
const p=await d;
if((p||this._fontLoaded())&&!this._atlasWithFont)this._repaint(this._atlasRec,'font');
this._installListeners();
y(1);
}


glyphUV(c,t){
const A=e.atlas;
const a=eY[c]!==undefined?eY[c]:c;
let s=0,i=A.rows[0].indexOf(a);
if(i<0){s=1;i=A.rows[1].indexOf(a);}
if(i<0){t.u0=0;t.v0=0;t.u1=0;t.v1=0;t.advance=0;return;}
const W=e.textures.digitAtlas[0],H=e.textures.digitAtlas[1];
const r=A.cell[0],n=A.cell[1],g=A.insetPx;
t.u0=(i*r+g)/W;
t.u1=((i+1)*r-g)/W;
t.v1=1-(s*n+g)/H;
t.v0=1-((s+1)*n-g)/H;
t.advance=s===0?A.advance.digit:(A.advance[a]!==undefined?A.advance[a]:A.advance.digit);
}



iconUV(c,t){
const a=this._iconCol(c);
if(a<0){t.u0=0;t.v0=0;t.u1=0;t.v1=0;return;}
const W=e.textures.icons[0],H=e.textures.icons[1];
const i=a%h,s=a<h?0:2*r;
t.u0=(i*r+g)/W;
t.u1=((i+1)*r-g)/W;
t.v1=1-(s+g)/H;
t.v0=1-(s+r-g)/H;
}



iconDataURL(c,v){
const a=this._iconCol(c);
if(a<0)return'';
const n=Math.max(1,Math.round(v>0?v:r));
const t=a+'|'+n;
const d=this._iconCache.get(t);
if(d!==undefined)return d;
let s='';
try{
const t=C(n,n),g=z(t);
this._paintIcon(g,a<h?e.icons.order[a]:p[a-h],n/2,n/2,n/eK);
s=t.toDataURL('image/png');
}catch(_){s='';}
this._iconCache.set(t,s);
return s;
}



setRoadAnisotropy(e){
if(this.road&&this.road.anisotropy!==e){
this.road.anisotropy=e;
if(this._roadRec&&this._isBlank(this._roadRec))this._repaint(this._roadRec,'aniso');
this.road.needsUpdate=true;
}
}



markAllNeedsUpdate(){for(let i=0;i<this._all.length;i++)this._all[i].needsUpdate=true;}






restoreAll(){this._repaintAll('webgl');}





verify(){
for(let i=0;i<this._recs.length;i++){
if(this._isBlank(this._recs[i])){this._repaintAll('blank:'+this._recs[i].name);return true;}
}
if(!this._atlasWithFont&&this._atlasRec&&this._atlasRec.lostMask===0){
if(this._fontLoaded()){this._repaint(this._atlasRec,'font');return true;}
this._ensureFont();
}
return false;
}

dispose(){
this._removeListeners();
for(let i=0;i<this._all.length;i++)this._all[i].dispose();
this._all.length=0;this._recs.length=0;this._iconCache.clear();
this.onRepaint=null;
}






_record(c,s,a,t,i,v,r){
const e={name:c,canvases:s,texes:[],paint:a,direct:!!r,px:0,py:0,expect:new Int16Array(s.length),lostMask:0};
this._paintRec(e);
for(let i=0;i<s.length;i++)e.texes.push(this._tex(s[i],t[i]));
if(i>=0)this._setProbe(e,i,v);
for(let i=0;i<s.length;i++)this._listen2d(e,i);
this._recs.push(e);
return e;
}










_paintRec(t){
const e=t.canvases;
let s=null;
if(!t.direct){
try{
s=[];
for(let i=0;i<e.length;i++){
const c=C(e[i].width,e[i].height);
const r=c.getContext('2d');
if(!r){s=null;break;}
s.push(c);
}
}catch(_){s=null;}
}
if(s){
t.paint(s);
let r=true;
for(let i=0;i<e.length;i++){
const e=s[i].getContext('2d');
if(typeof e.isContextLost==='function'&&e.isContextLost()){r=false;break;}
}
if(r){
try{
for(let i=0;i<e.length;i++){
const t=s[i].getContext('2d').getImageData(0,0,e[i].width,e[i].height);
const g=z(e[i]);
y(g,e[i]);
g.putImageData(t,0,0);
}
}catch(_){r=false;}
}
for(let i=0;i<s.length;i++)s[i].width=0;
if(r)return;
}
t.paint(e);
}


_discRecord(c,t,a){
return this._record(c,[C(t,t)],(c)=>this._paintDisc(c[0],a),[{premult:true}],t>>1,t>>1).texes[0];
}



_setProbe(e,t,a){
e.px=Math.max(0,Math.floor(t));e.py=Math.max(0,Math.floor(a));
for(let i=0;i<e.canvases.length;i++){
const a=eG(e.canvases[i],e.px,e.py);
if(a>0)e.expect[i]=a;
}
}


_findInk(e,r,a){
try{
const s=z(e.canvases[0]).getImageData(0,0,r,a).data;
for(let i=3;i<s.length;i+=4){
if(s[i]>=200){const v=(i-3)>>2;this._setProbe(e,v%r,(v/r)|0);return;}
}
}catch(_){}
}


_isBlank(e){
for(let i=0;i<e.canvases.length;i++){
if(e.expect[i]>0&&(e.lostMask&(1<<i))===0&&eG(e.canvases[i],e.px,e.py)===0)return true;
}
return false;
}


_repaint(e,t){
if(!e)return;
const s=performance.now();
try{this._paintRec(e);}catch(t){n('render.repaint.'+e.name,'texture re-draw failed ('+e.name+'): '+((t&&t.message)?t.message:String(t)));}
if(e===this._atlasRec)this._setProbe(e,this._divProbeX,this._divProbeY);
for(let i=0;i<e.texes.length;i++)e.texes[i].needsUpdate=true;
this.repaints++;this.lastRepaint=e.name+':'+t;this.lastRepaintMs=performance.now()-s;
if(typeof this.onRepaint==='function'){try{this.onRepaint();}catch(_){}}
}


_repaintAll(t){
this._ensureFont();
const s=performance.now();
for(let i=0;i<this._recs.length;i++)this._repaint(this._recs[i],t);
this.lastRepaint='all:'+t;this.lastRepaintMs=performance.now()-s;
}


_ensureFont(){
if(this._fontLoaded()||this._fontWaiting)return;
this._fontWaiting=true;
this._waitFont().then((p)=>{
this._fontWaiting=false;
if((p||this._fontLoaded())&&!this._atlasWithFont&&this._atlasRec&&this._atlasRec.lostMask===0&&this._recs.length){
this._repaint(this._atlasRec,'font');
}
},()=>{this._fontWaiting=false;});
}




_listen2d(e,a){
const t=e.canvases[a],r=1<<a;
try{
t.addEventListener('contextlost',()=>{e.lostMask|=r;});
t.addEventListener('contextrestored',()=>{
e.lostMask&=~r;
if(e.lostMask===0&&this._recs.length)this._repaint(e,'2d');
});
}catch(_){}
}



_installListeners(){
if(this._listening)return;
try{
if(typeof document!=='undefined'){
document.addEventListener('visibilitychange',this._onResume);
document.addEventListener('resume',this._onResume);
}
if(typeof window!=='undefined')window.addEventListener('pageshow',this._onResume);
this._listening=true;
const e=typeof document!=='undefined'?document.fonts:null;
if(e&&typeof e.addEventListener==='function'){e.addEventListener('loadingdone',this._onFontsDone);this._fontSet=e;}
}catch(_){}
}

_removeListeners(){
if(!this._listening)return;
this._listening=false;
try{
if(typeof document!=='undefined'){
document.removeEventListener('visibilitychange',this._onResume);
document.removeEventListener('resume',this._onResume);
}
if(typeof window!=='undefined')window.removeEventListener('pageshow',this._onResume);
if(this._fontSet){this._fontSet.removeEventListener('loadingdone',this._onFontsDone);this._fontSet=null;}
}catch(_){}
}

_resumeCheck(){
try{
if(typeof document!=='undefined'&&document.visibilityState==='hidden')return;
}catch(_){}
if(this._recs.length)this.verify();
}


_iconCol(c){
const a=e.icons.ofItem[c]!==undefined?e.icons.ofItem[c]:c;
const r=e.icons.order.indexOf(a);
if(r>=0)return r;
const s=p.indexOf(a);
return s>=0?h+s:-1;
}

_tex(v,r){
const e=new CanvasTexture(v);
e.wrapS=e.wrapT=r.repeat?RepeatWrapping:ClampToEdgeWrapping;
e.colorSpace=r.linear?NoColorSpace:ea;
e.generateMipmaps=!!r.mips;
e.minFilter=r.mips?LinearMipmapLinearFilter:LinearFilter;
e.magFilter=LinearFilter;
e.premultiplyAlpha=!!r.premult;
e.anisotropy=r.aniso||1;
e.needsUpdate=true;
this._all.push(e);
return e;
}



_fontLoaded(){
try{
if(typeof document==='undefined'||!document.fonts||typeof document.fonts.forEach!=='function')return false;
const t=e.textures.font;
let r=false;
document.fonts.forEach((e)=>{
if(e&&e.status==='loaded'&&String(e.family).replace(/["']/g,'').trim()===t)r=true;
});
return r;
}catch(_){return false;}
}


_waitFont(){
try{
if(typeof document==='undefined'||!document.fonts||typeof document.fonts.load!=='function')return Promise.resolve(false);
const A=e.atlas.glyphPx+'px "'+e.textures.font+'"';
const s=document.fonts.load(A).then((e)=>!!e&&e.length>0,()=>false);
const a=new Promise((d)=>setTimeout(()=>d(false),e.textures.fontWaitMs));
return Promise.race([s,a]).then((e)=>e===true,()=>false);
}catch(_){return Promise.resolve(false);}
}




_wrapY(g,r,i,s,y){
if(s>=0&&i<=r)y();
if(s-r>=0){g.save();g.translate(0,-r);y();g.restore();}
if(i+r<=r){g.save();g.translate(0,r);y();g.restore();}
}


_paintStripe(g,x,y,w,h,o,i,n,a){
g.fillStyle=B(o,0.92);
g.fillRect(x,y,w,h);
const k=Math.round(i*(w*h)/30);
g.fillStyle=B(n,0.9);
for(let i=0;i<k;i++){
const r=2+a()*5,p=2+a()*5;
g.fillRect(x+a()*(w-r),y+a()*(h-p),r,p);
}
}


_paintRoad(c){
const W=c.width,H=c.height;
const g=z(c);
y(g,c);
const T=L.road;
const r=W/e.road.textureM[0],w=H/e.road.textureM[1];
const a=mulberry32(0x6F0B13);
g.fillStyle=U(T.asphalt);g.fillRect(0,0,W,H);

for(let i=0;i<70;i++){
const x=a()*W,y=a()*H,e=(0.4+a()*1.8)*r,n=a()<0.5?T.crack:T.patch;
this._wrapY(g,H,y-e,y+e,()=>{
const t=g.createRadialGradient(x,y,0,x,y,e);
t.addColorStop(0,B(n,0.2));t.addColorStop(1,B(n,0));
g.fillStyle=t;g.fillRect(x-e,y-e,e*2,e*2);
});
}

for(let i=0;i<12;i++){
const x=a()*W,y=a()*H,h=(0.6+a()*1.6)*r,o=(0.8+a()*2.2)*w,n=(a()-0.5)*0.2;
const e=0.5*Math.sqrt(h*h+o*o);
this._wrapY(g,H,y-e,y+e,()=>{
g.save();g.translate(x,y);g.rotate(n);
g.fillStyle=B(T.patch,0.85);eV(g,-h/2,-o/2,h,o,6);g.fill();
g.restore();
});
}

g.lineCap='round';
for(let i=0;i<4;i++){
const s=i%2===0?-1:1;
const c=W/2+s*(1.0+a()*1.6)*r,o=(0.1+a()*0.25)*r,y=1+a()*2,e=a()*6.28;
const x=a()*0.3,n=0.6+a()*0.35;
const t=g.createLinearGradient(0,0,0,H);
t.addColorStop(0,B(T.tyre,0));t.addColorStop(x+0.15,B(T.tyre,T.tyreOpacity));
t.addColorStop(n-0.1,B(T.tyre,T.tyreOpacity));t.addColorStop(1,B(T.tyre,0));
g.strokeStyle=t;g.lineWidth=0.22*r;
g.beginPath();
for(let i=0;i<=H;i+=16){
const x=c+Math.sin((i/H)*6.28*y+e)*o;
if(i===0)g.moveTo(x,i);else g.lineTo(x,i);
}
g.stroke();
}

const s=0.15*r;
const k=Math.max(1,Math.round(e.road.textureM[1]/(T.dashM+T.dashGapM)));
const h=H/k,p=T.dashM*w;
for(let i=0;i<k;i++){
this._paintStripe(g,W/2-s/2,i*h+(h-p)*0.5,s,p,T.dash,T.dashWorn,T.asphalt,a);
}
const x=0.35*r,n=0.12*r;
this._paintStripe(g,x,0,n,H,T.edge,0.2,T.asphalt,a);
this._paintStripe(g,W-x-n,0,n,H,T.edge,0.2,T.asphalt,a);

g.strokeStyle=U(T.crack);g.lineJoin='round';
const t=new Float32Array(64);
for(let i=0;i<16;i++){
let i=a()*W,y=a()*H,e=a()*6.28;
const l=6+Math.floor(a()*10),r=1.5+a()*2.5;
t[0]=i;t[1]=y;
for(let s=1;s<=l;s++){e+=(a()-0.5)*1.2;const r=10+a()*24;i+=Math.cos(e)*r;y+=Math.sin(e)*r;t[s*2]=i;t[s*2+1]=y;}
let s=t[1],u=t[1];
for(let i=1;i<=l;i++){const a=t[i*2+1];if(a<s)s=a;else if(a>u)u=a;}
g.lineWidth=r;
this._wrapY(g,H,s-r,u+r,()=>{
g.beginPath();g.moveTo(t[0],t[1]);
for(let s=1;s<=l;s++)g.lineTo(t[s*2],t[s*2+1]);
g.stroke();
});
}



g.fillStyle=B(T.patch,0.55);
for(let i=0;i<70;i++)g.fillRect(a()*W,a()*H,1+a()*3,1+a()*3);



this._grain(g,W,H,T.asphaltNoise,a);
}



_grain(g,W,H,p,a){
const c=C(ee,ee),s=z(c);
const t=s.createImageData(ee,ee),r=t.data;
for(let i=0;i<r.length;i+=4){
const e=Math.round(255*(0.5+(a()-0.5)*p));
r[i]=e;r[i+1]=e;r[i+2]=e;r[i+3]=255;
}
s.putImageData(t,0,0);
const e=g.createPattern(c,'repeat');
if(!e)return;
g.save();
g.globalCompositeOperation='overlay';
g.fillStyle=e;
g.fillRect(0,0,W,H);
g.restore();
}







_paintAtlas(c){
const g=z(c);
const A=e.atlas,H=A.cell[0],n=A.cell[1];
y(g,c);
const r=this._fontLoaded();
const w='"'+e.textures.font+'", '+A.fallbackFont;
const l=H-2*A.padPx-A.strokePx,v=n-2*A.padPx-A.strokePx;
g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=A.strokePx;
g.strokeStyle=U(L.glyph.outline);g.fillStyle=U(L.glyph.fill);

g.font=A.glyphPx+'px '+w;
const m=g.measureText(A.rows[0][0]);
const d=typeof m.actualBoundingBoxAscent==='number'&&(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)>0;
const b=d?m.actualBoundingBoxAscent:A.glyphPx*0.72;
const p=d?m.actualBoundingBoxDescent:0;
for(let t=0;t<A.rows.length;t++){
for(let i=0;i<A.rows[t].length;i++){
if(t===1&&A.rows[t][i]===tw){
this._paintDivide(g,i*H,t*n,H,n,w,b,p);
continue;
}
if(t===1&&(A.rows[t][i]===eB||A.rows[t][i]===tk)){
this._paintSymbol(g,A.rows[t][i]===eB,i*H,t*n,H,n,l,v);
continue;
}
const q=t===1&&i>=tb;

const c=q?A.rows[t][i]+tz:A.rows[t][i];
const s=q?A.fallbackFont:w;
let r=A.glyphPx;
g.font=r+'px '+s;
let m=g.measureText(c);
const d=typeof m.actualBoundingBoxAscent==='number';
const e=m.width;
const k=d?m.actualBoundingBoxAscent+m.actualBoundingBoxDescent:r*0.75;
const a=Math.min(1,l/Math.max(1,e),v/Math.max(1,k));
if(a<1){
r=Math.max(8,Math.floor(r*a));
g.font=r+'px '+s;
m=g.measureText(c);
}
const u=i*H,o=t*n;
const x=u+H/2,h=o+n/2;
const y=(q&&d)
?h+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
:h+(b-p)/2*(r/A.glyphPx);
g.save();
g.beginPath();g.rect(u,o,H,n);g.clip();
g.strokeText(c,x,y);
g.fillText(c,x,y);
g.restore();
}
}
this._atlasWithFont=r;
}




_paintDivide(g,u,i,s,o,w,b,p){
const A=e.atlas,H=td;
const l=s*H.barW,h=o*H.barH,n=o*H.dot*0.5,v=o*H.gap;
const f=h*0.5+v+2*n;
const d=u+s*0.5;

let a=i+o*0.5;
g.font=A.glyphPx+'px '+w;
const m=g.measureText(A.rows[1][0]);
if(typeof m.actualBoundingBoxAscent==='number'&&m.actualBoundingBoxAscent+m.actualBoundingBoxDescent>0){
const t=i+o*0.5+(b-p)*0.5;
a=t-(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*0.5;
}
const t=f+A.strokePx*0.5;
a=Math.min(i+o-t,Math.max(i+t,a));
this._divProbeX=d;this._divProbeY=a;
const T=h*0.5+v+n;
const x=d-l*0.5,y=a-h*0.5,r=h*0.5;
g.save();
g.beginPath();g.rect(u,i,s,o);g.clip();
g.beginPath();
g.moveTo(x+r,y);g.lineTo(x+l-r,y);g.arc(x+l-r,a,r,-Math.PI/2,Math.PI/2);
g.lineTo(x+r,y+h);g.arc(x+r,a,r,Math.PI/2,Math.PI*1.5);g.closePath();
g.moveTo(d+n,a-T);g.arc(d,a-T,n,0,Math.PI*2);g.closePath();
g.moveTo(d+n,a+T);g.arc(d,a+T,n,0,Math.PI*2);g.closePath();
g.lineWidth=A.strokePx;g.lineJoin='round';
g.strokeStyle=U(L.glyph.outline);g.stroke();
g.fillStyle=U(L.glyph.fill);g.fill();
g.restore();
}




_paintSymbol(g,p,u,i,s,o,c,v){
const A=e.atlas;
const d=u+s*0.5,t=i+o*0.5;
g.save();
g.beginPath();g.rect(u,i,s,o);g.clip();
g.beginPath();
if(p){

const s=tj*Math.min(c/(2*Math.sin(Math.PI*0.4)),v/(1+Math.cos(Math.PI*0.2)));
const a=t+s*(1-Math.cos(Math.PI*0.2))*0.5;
for(let i=0;i<10;i++){
const e=-Math.PI*0.5+i*Math.PI*0.2,r=(i&1)?s*tx:s;
if(i===0)g.moveTo(d+Math.cos(e)*r,a+Math.sin(e)*r);else g.lineTo(d+Math.cos(e)*r,a+Math.sin(e)*r);
}
}else{
const r=Math.min(v*tq,c/eW),l=r*eW;
const x=d-l*0.5,y=t-r*0.5;
for(let i=0;i<b.length;i+=2){
if(i===0)g.moveTo(x+b[i]*l,y+b[i+1]*r);else g.lineTo(x+b[i]*l,y+b[i+1]*r);
}
}
g.closePath();
g.lineWidth=A.strokePx;g.lineJoin='round';
g.strokeStyle=U(L.glyph.outline);g.stroke();
g.fillStyle=U(L.glyph.fill);g.fill();
g.restore();
}

_paintDisc(c,s){
const r=c.width,g=z(c);
y(g,c);
const t=g.createRadialGradient(r/2,r/2,0,r/2,r/2,r/2);
for(let i=0;i<s.length;i+=2)t.addColorStop(s[i],'rgba(255,255,255,'+s[i+1]+')');
g.fillStyle=t;g.fillRect(0,0,r,r);
return c;
}



_paintSmoke(c){
const W=c.width,H=c.height;
const g=z(c);
y(g,c);
const t=g.createImageData(W,H),r=t.data;


const s=[];
for(let a=0,k=4;a<4;a++,k*=2){
const e=new Float32Array(k*k);
for(let t=0;t<k;t++)for(let i=0;i<k;i++)e[t*k+i]=tv(i,t,a);
s.push(e);
}
for(let t=0;t<H;t++){
for(let k=0;k<W;k++){
const d=k/W,c=t/H;
let u=0,l=1,a=0,y=4;
for(let i=0;i<4;i++){u+=ty(s[i],d,c,y)*l;a+=l;l*=0.5;y*=2;}
u/=a;
const h=d-0.5,o=c-0.5;
const n=Math.max(0,1-Math.sqrt(h*h+o*o)*2.1);
const p=n*n*(0.45+0.55*u);
const i=(t*W+k)*4,e=Math.round(255*u);
r[i]=e;r[i+1]=e;r[i+2]=e;r[i+3]=Math.round(255*Math.min(1,p));
}
}
g.putImageData(t,0,0);
}


_paintWindows(c,v){
const W=c.width,H=c.height;
const s=z(c),g=z(v);
y(s,c);y(g,v);
const T=L.props;
const a=mulberry32(0x7E6B45);
s.fillStyle='#000000';s.fillRect(0,0,W,H);
g.fillStyle=U(T.building);g.fillRect(0,0,W,H);
const p=2,f=4,h=H/p,i=W/f;
const r=Math.round(i*0.6),e=Math.round(h*0.47),n=Math.round((i-r)/2),w=Math.round(h*0.23);
for(let k=0;k<p;k++){
const u=k*h;

g.fillStyle='rgba(0,0,0,0.18)';g.fillRect(0,u+h-h*0.11,W,h*0.11);
g.fillStyle='rgba(255,255,255,0.06)';g.fillRect(0,u+h-h*0.11,W,2);
for(let k=0;k<f;k++){
const x=k*i+n,y=u+w;
const t=a()<T.windowLitFraction,p=!t&&a()<0.22;

g.fillStyle='rgba(255,255,255,0.12)';g.fillRect(x-2,y-2,r+4,e+4);
g.fillStyle=U(T.window);g.fillRect(x,y,r,e);
if(p){
g.fillStyle='rgba(0,0,0,0.55)';
g.beginPath();g.moveTo(x,y);g.lineTo(x+r*(0.4+a()*0.5),y);g.lineTo(x+r*(0.2+a()*0.4),y+e*(0.5+a()*0.5));g.lineTo(x,y+e);g.closePath();g.fill();
}else{
g.fillStyle='rgba(255,255,255,0.08)';g.fillRect(x+2,y+2,r*0.3,e-4);
}
g.fillStyle='rgba(0,0,0,0.5)';g.fillRect(x+r/2-1,y,2,e);
if(t){
const t=s.createLinearGradient(0,y,0,y+e);
t.addColorStop(0,U(T.windowLit));t.addColorStop(1,B(T.windowLit,0.55));
s.fillStyle=t;s.fillRect(x+1,y+1,r-2,e-2);
if(a()<0.5){s.fillStyle='rgba(0,0,0,0.6)';s.fillRect(x+1,y+1,r*(0.3+a()*0.4),e-2);}
g.fillStyle=B(T.windowLit,0.45);g.fillRect(x+1,y+1,r-2,e-2);
}
}
}

this._grain(g,W,H,tE,a);
g.fillStyle='rgba(0,0,0,0.12)';
for(let i=0;i<10;i++){const x=a()*W,w=2+a()*5,y=a()*H,h=20+a()*90;g.fillRect(x,y,w,h);}
}


_paintMuzzle(c){
const W=c.width,r=c.height;
const g=z(c);
y(g,c);
const d=(c,a,n,s,w,e)=>{
const t=g.createRadialGradient(c,a,0,c,a,e);
t.addColorStop(0,'rgba(255,255,255,0.9)');t.addColorStop(0.5,'rgba(255,255,255,0.35)');t.addColorStop(1,'rgba(255,255,255,0)');
g.fillStyle=t;g.fillRect(c-e,a-e,e*2,e*2);
g.fillStyle='rgba(255,255,255,1)';g.beginPath();
for(let i=0;i<n*2;i++){
const e=(i/(n*2))*Math.PI*2-Math.PI/2,r=(i%2===0)?s:w;
const x=c+Math.cos(e)*r,y=a+Math.sin(e)*r;
if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
}
g.closePath();g.fill();
};
d(r/2,r/2,4,28,7,22);
d(W-r/2,r/2,6,18,6,16);
}


_paintIcons(c){
const g=z(c);
y(g,c);
const s=e.icons.order;
const v=r/eK;
for(let i=0;i<s.length;i++){
g.save();
g.beginPath();g.rect(i*r,0,r,r);g.clip();
this._paintIcon(g,s[i],i*r+r/2,r/2,v);
g.restore();
}
const a=2*r;
for(let i=0;i<p.length;i++){
g.save();
g.beginPath();g.rect(i*r,a,r,r);g.clip();
this._paintIcon(g,p[i],i*r+r/2,a+r/2,v);
g.restore();
}
}












_paintIcon(g,w,c,s,a){
const l=U(L.glyph.outline);
const e=L.ui.bossBarShield,v=L.troop.sniperCoat,r=L.ui.text;
let i=1;
const x=(a)=>{g.fillStyle=typeof a==='number'?U(a):a;};
const m=(o)=>{g.strokeStyle=l;g.lineWidth=eX/i;g.lineJoin='round';g.stroke();x(o);g.fill();};
const y=(x,y,w,h,c,t)=>{eV(g,x,y,w,h,c);m(t);};
const u=(x,r,e,t)=>{g.beginPath();g.arc(x,r,e,0,6.2832);m(t);};
const n=(e,t)=>{g.beginPath();for(let i=0;i<e.length;i+=2){if(i===0)g.moveTo(e[i],e[i+1]);else g.lineTo(e[i],e[i+1]);}g.closePath();m(t);};
const f=(e,y,x,t)=>{g.beginPath();g.moveTo(e,y);g.lineTo(x,t);g.strokeStyle=l;g.lineWidth=tT/i;g.stroke();};

const d=(c,a,n,e,y)=>{g.save();g.translate(c,a);g.rotate(n);g.scale(e,e);const t=i;i=t*e;y();i=t;g.restore();};

const k=(c,a,n,t)=>d(c,a,0,n,()=>{
y(-6,-13,12,7,2.5,e);y(-15,-8,30,21,3,t);y(-15,-8,30,6,2,v);
d(0,5.5,-0.5,1,()=>{y(-10,-1.6,15,3.2,1.2,r);u(8,0,3.6,r);});
});
const A={

shotgun(){
d(0.6,0.75,et,0.94,()=>{
n([-9,-6,-16,-3,-16,6.5,-11.5,7,-9,2.5],t.shotgun.color);
y(-3,-1.5,17,3.5,1.2,v);
y(-3,-7,22,5.5,2,e);
y(-10,-7.5,9,10,2,t.shotgun.color);
y(4,-2.5,10,7,2.5,t.shotgun.color);
f(7.3,-2.5,7.3,4.5);f(10.7,-2.5,10.7,4.5);
});
},

minigun(){
d(0,0,et,0.82,()=>{
y(-18,-7,12,14,3.5,e);
y(-21,-3,4,6,1.5,v);
for(let i=0;i<3;i++)y(-7,-7+i*4.8,25,4.4,2,t.minigun.color);
y(-6,-9.5,4,19,1.5,e);
y(10,-9,4,18,1.5,e);
});
},

rocket(){
d(1.75,-1.75,-Math.PI/4,0.92,()=>{
n([-12,-2.5,-20,0,-12,2.5],L.fx.gold);
n([-4,-4,-11,-4,-15,-10.5,-9,-10.5],v);
n([-4,4,-11,4,-15,10.5,-9,10.5],v);
y(-13,-5,22,10,3.5,t.rocket.color);
g.beginPath();g.moveTo(8,-5);g.quadraticCurveTo(16,-4,19,0);g.quadraticCurveTo(16,4,8,5);g.closePath();m(r);
f(1,-5,1,5);
});
},


rail(){
d(-1.85,0.8,et,0.8,()=>{
n([-17,-3,-9,-4.5,-9,4.5,-17,7],e);
n([-7,3,-2,3,-4,10.5,-9,10.5],v);
y(-3,-9,23,5,2,L.fx.blue);
y(-3,4,23,5,2,L.fx.blue);
y(-10,-6.5,10,13,2.5,e);
y(1,-2,18,4,2,t.railgun.color);
});
},

laser(){
d(-0.2,-2,et*0.6,0.95,()=>{
n([-11,1,-4,1,-6.5,13,-13.5,13],e);
y(-4,-6,17,7,2.5,t.laser.color);
u(-7,-2.5,7.5,t.laser.color);
y(1,-8.5,3,12,1.2,r);
y(6.5,-8,3,11,1.2,r);
u(15,-2.5,3.5,r);
});
},

armor(){
g.beginPath();g.moveTo(0,-15);g.lineTo(13,-10);g.lineTo(12,2);g.quadraticCurveTo(9,11,0,15.5);g.quadraticCurveTo(-9,11,-12,2);g.lineTo(-13,-10);g.closePath();m(T.armor.color);
g.beginPath();g.moveTo(0,-11);g.lineTo(-9.5,-7.5);g.lineTo(-8.5,2);g.quadraticCurveTo(-6.5,8.5,0,12);g.closePath();x('rgba(255,255,255,0.4)');g.fill();
},

chip(){
for(let i=-1;i<=1;i++){y(-15,i*6-1.75,30,3.5,1,e);y(i*6-1.75,-15,3.5,30,1,e);}
y(-10.5,-10.5,21,21,3,T.chip.color);
y(-5,-5,10,10,1.5,L.glyph.outline);
y(-2,-2,4,4,1,r);
},

booster(){n([-14,1,0,-15,14,1,5.5,1,5.5,14,-5.5,14,-5.5,1],T.booster.color);},

magnet(){
g.beginPath();g.arc(0,-2,13,Math.PI,0);g.lineTo(13,13);g.lineTo(5,13);g.lineTo(5,-2);g.arc(0,-2,5,0,Math.PI,true);g.lineTo(-5,13);g.lineTo(-13,13);g.closePath();m(T.magnet.color);
y(-13,6,8,7,0.5,r);y(5,6,8,7,0.5,r);
},

sniper(){
const t=U(L.troop.sniperLens);
g.beginPath();g.arc(0,0,10,0,6.2832);
g.moveTo(0,-13.5);g.lineTo(0,-5.5);g.moveTo(0,5.5);g.lineTo(0,13.5);g.moveTo(-13.5,0);g.lineTo(-5.5,0);g.moveTo(5.5,0);g.lineTo(13.5,0);
g.lineCap='round';g.strokeStyle=l;g.lineWidth=(eX+4*i)/i;g.stroke();g.strokeStyle=t;g.lineWidth=4;g.stroke();
u(0,0,3,L.ui.danger);
},

medic(){u(0,0,14.5,L.troop.medic);x(L.troop.medicCross);g.fillRect(-3.75,-10.5,7.5,21);g.fillRect(-10.5,-3.75,21,7.5);},

flame(){
g.beginPath();g.moveTo(1,-15.5);g.bezierCurveTo(11,-5,14,3,10,10);g.bezierCurveTo(7,15,-7,15,-10,10);g.bezierCurveTo(-14,3,-10,-5,-5,-8);g.bezierCurveTo(-4,-3,-1,-3,1,-15.5);g.closePath();m(L.troop.flamerTank);
g.beginPath();g.moveTo(0,-4);g.bezierCurveTo(7,2,7,9,0,12);g.bezierCurveTo(-7,9,-7,2,0,-4);x(L.fx.spark);g.fill();
},

drone(){
d(0,0,Math.PI/4,1,()=>{y(-15,-2.75,30,5.5,2.5,v);y(-2.75,-15,5.5,30,2.5,v);});
u(-10.5,-10.5,4.75,L.troop.drone);u(10.5,-10.5,4.75,L.troop.drone);u(-10.5,10.5,4.75,L.troop.drone);u(10.5,10.5,4.75,L.troop.drone);
y(-6.5,-6.5,13,13,3.5,L.troop.drone);u(0,0,3,L.troop.droneLed);
},

apc(){
y(-4,-12,17,3,1,e);
y(-8,-13.5,11,7,2.5,L.soldier.helmet);
n([-15,-6,7,-6,15,0,15,6,-15,6],L.soldier.helmet);
u(-9,7.5,4.5,v);u(0,7.5,4.5,v);u(9,7.5,4.5,v);
x(L.troop.apcLight);g.fillRect(11.5,-1,2.5,3);
},


kit(){k(0,0,1,L.ui.primary);},
kit2(){k(-4.5,5.5,0.62,L.gate.item.tint);k(4.5,-5.5,0.62,L.gate.item.tint);},
airstrike(){
d(2,-2,Math.PI/4,1,()=>n([0,-16,3,-9,3,1,15,8,15,11,3,8,3,12,7,15,7,16.5,0,15,-7,16.5,-7,15,-3,12,-3,8,-15,11,-15,8,-3,1,-3,-9],e));
d(-9.5,9.5,Math.PI/4,1,()=>y(-2.6,-5,5.2,10,2.6,t.rocket.color));
},
flare(){
g.beginPath();g.arc(5,-6,10.5,0,6.2832);x(B(L.fx.flame,0.35));g.fill();
d(0,0,0.6,1,()=>y(-2.8,-4,5.6,19,1.5,L.ui.danger));
g.beginPath();g.moveTo(3.5,-15.5);g.bezierCurveTo(10,-8,9.5,-3,6,-1);g.bezierCurveTo(2.5,1,-1,-2,0,-6);g.closePath();m(L.fx.flame);
u(4.3,-4.8,2.3,L.fx.spark);
},
supply(){
g.beginPath();g.moveTo(-14,-4);g.quadraticCurveTo(-14,-16,0,-16);g.quadraticCurveTo(14,-16,14,-4);g.quadraticCurveTo(0,-9,-14,-4);m(L.ui.primary);
f(-12,-4.5,-6,2);f(12,-4.5,6,2);
y(-8,2,16,13.5,1.5,L.crate.body);
f(-8,8.75,8,8.75);
},

planks(){
d(0,-6,-0.14,1,()=>y(-15,-4.5,30,9,1.5,L.crate.body));
d(0,6,0.1,1,()=>y(-15,-4.5,30,9,1.5,L.crate.body));
u(-9.5,-5,1.7,v);u(9.5,-7.5,1.7,v);u(-9.5,5.5,1.7,v);u(9.5,6.5,1.7,v);
},
plate(){
y(-14,-11,28,22,2.5,e);
f(-14,-2,14,-2);
u(-10,-7,1.8,v);u(10,-7,1.8,v);u(-10,7,1.8,v);u(10,7,1.8,v);
},

sprint(){
n([-14,2,-2,-12,10,2,4,2,-2,-5,-8,2],r);
n([-14,13,-2,-1,10,13,4,13,-2,6,-8,13],r);
},

coins(){
u(0,0,14.5,L.ui.coin);
g.beginPath();g.arc(0,0,9.5,0,6.2832);g.strokeStyle=B(L.ui.primaryBorder,0.95);g.lineWidth=2.5;g.stroke();
x('rgba(255,255,255,0.55)');g.beginPath();g.arc(-4.5,-4.5,4,0,6.2832);g.fill();
},
star(){const t=[];for(let i=0;i<10;i++){const e=(i/10)*Math.PI*2-Math.PI/2,r=i%2===0?15.5:7;t.push(Math.cos(e)*r,Math.sin(e)*r+1);}n(t,L.ui.primary);},
};
g.save();
g.translate(c,s);
g.scale(a*ey,a*ey);
i=ey;
g.lineCap='round';
const o=A[w];
if(o)o();else u(0,0,10,L.ui.textMuted);
g.restore();
}
}











export class RenderSystem{
constructor(n){
this.ctx=n;
this.renderer=null;
this.scene=null;
this.camera=null;
this.composer=null;
this.overlayLayer=v;
this.overlayPass=null;
this.textures=null;
this.materials=null;
this.env=null;
this.uniforms={uTime:{value:0},
uBossHero:{value:new f()},uBossRim:{value:new f()}};
this.size={w:0,h:0,dpr:0.5,portrait:true};
this.size.dpr=1;
this.dirty=true;


this._scalePending=false;
this._sizeDirty=false;
this.lights={sun:null,hemi:null,bossCore:null,laser:null};
this.callStats={main:0,shadow:0,post:0,total:0,materials:0};

this._matTick=0;this._matStamp=0;this._matCount=0;



this._matStamps=new Int32Array(256);
this._countMat=(o)=>{
if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite)||(o.isInstancedMesh&&!(o.count>0)))return;
const e=o.material;
if(Array.isArray(e)){for(let i=0;i<e.length;i++)this._stampMat(e[i]);}else this._stampMat(e);
};
this.blobShadows=null;
this._dim=0.5;this._dim=0;
this._onTexRepaint=()=>{this.dirty=true;};
this.renderPass=null;
this.bloomPass=null;
this.gradePass=null;
this.gpu=null;


this._halfFloatOk=false;
this._maxSamples=0;
this._maxAniso=1;

this._composerOn=false;
this._composerSamples=-1;

this._committedKey='';
this._committedParams=null;
this._pendingTier=null;
this._tierToken=0;
this._tierTimer=0;
this._warmTarget=null;
this._passGeo=null;
this._warming=null;
this._depthProbes=new Map();
this._staleBloom=null;
this._warmChunkToken=0;
this._warmCam=null;
this._warmVp=new Vector4();this._warmSc=new Vector4();
this._bloomMode=null;
this._bloomStrength=e.bloom.strength;
this._desat=0;

this._shadowType=-1;


this._texelU=0.5;this._texelU=0;this._texelV=0.5;this._texelV=0;
this._lxX=0.5;this._lxX=0;this._lxY=0.5;this._lxY=0;this._lxZ=0.5;this._lxZ=0;
this._lyX=0.5;this._lyX=0;this._lyY=0.5;this._lyY=0;this._lyZ=0.5;this._lyZ=0;
this._sunAz=0.5;this._sunAz=0;
this._sunOffX=0.5;this._sunOffX=0;this._sunOffY=0.5;this._sunOffY=0;this._sunOffZ=0.5;this._sunOffZ=0;


const a=new f();
this._dColor=a;
this._dPacks=q.map((d)=>E(d,new Float64Array(k),a));
this._dCustom=new Float64Array(k);
this._cur=new Float64Array(k);
this._cur.set(this._dPacks[0]);
this._dFrom=new Float64Array(k);
this._dTo=this._dPacks[0];
this._dTarget=q[0];
this._fadeOn=false;
this._fadeT0=0.5;this._fadeT0=0;this._fadeDur=0.5;this._fadeDur=0;
this._bloomHold=-1;
this._bloomShare=0.5;this._bloomShare=1;this._bloomTo=0.5;this._bloomTo=1;
this._eyeApplied=NaN;
this._roadBgU=null;
this._districtWarmCount=0;
const t=e.sun.offset;
this._yz1=eU(t[0],t[1],t[2]);
this._baseOffX=0.5;this._baseOffX=t[0];this._baseOffY=0.5;this._baseOffY=t[1];this._baseOffZ=0.5;this._baseOffZ=t[2];

this._presetBlend=0.5;this._presetBlend=1;
this._presetSnap=true;
this._fovP=0.5;this._fovP=55;this._fovL=0.5;this._fovL=42;
this._camX=0.5;this._camX=0;this._lookX=0.5;this._lookX=0;
this._idleOn=false;this._idleBlend=0.5;this._idleBlend=0;

this._rig=0.5;this._rig=0;this._rigTarget=0;
this._rigTween=0.5;this._rigTween=e.rigs.hold.tween;
this._rigDef=e.rigs.hold;this._rigName='run';
this._rigBoss=0.5;this._rigBoss=0;
this.warmables=[];
this.lightsVersion=0;


this.night=null;
this._nPacks=O.map((d)=>E(d,new Float64Array(k),a));
this._progReady=new Set();
this._progPrep=null;
this._ctxGen=0;
this.lastPrep=null;
this._onLevelStart=()=>{this._rigBoss=0;if(this._rigTarget!==0||this._rig!==0){this._rigName='run';this._rigTarget=0;this._rig=0;}};
this._countDolly=0.5;this._countDolly=0;
this._frameBack=0.5;this._frameBack=0;this._framePitch=0.5;this._framePitch=0;
this._frameBackT=0.5;this._frameBackT=0;this._framePitchT=0.5;this._framePitchT=0;
this._goOn=false;this._goStart=0.5;this._goStart=0;
this._shotPos=new M();this._shotLook=new M();
this._shotW=0.5;this._shotW=0;
this._shotZ=0.5;this._shotZ=e.shotShadowZ;
this.filming=false;
this.shade=0.5;this.shade=1;
this._reducedMotion=false;
this._hc=false;
this._lastDist=0.5;this._lastDist=0;
this._envUpdate=false;

this._mainStart=-1;

this._blobActive=false;
this._blobArr=null;
this._blobMin=l;this._blobMax=-1;
this._blobRange={start:0,count:0};
this._blobOwnMat=null;

this._unsubs=[];
this._onQuality=(p)=>this._handleQuality(p);
this._onSettings=(p)=>this._handleSettings(p);
this._inited=false;
}





async init(){
if(this._inited)return this;
const t=this.ctx;
const c=t.canvas;
if(!c)throw new Error(er.noWebGL2);



let a=null;
let s=null;
const g=tm();
if(g.ok){
a=g.gpu;
}else{
try{s=c.getContext('webgl2',eb);}catch(_){s=null;}
if(!s)throw new Error(er.noWebGL2);
a=eF(s);
}


const v=t.config&&t.config.quality!=null?t.config.quality:null;
let i=detectTier(a,tu(),v);



const q=isSoftwareGpu(a)||g.caveat===true;
if(q&&v==null)i=es;

t.quality={
tier:i,initialTier:i,maxAutoTier:q&&v==null?es:maxAutoTierFor(a,i),auto:v==null,
params:o[i],dpr:0.5,frozenUntil:0,
renderScale:0.5,software:q,squadFill:o.squadFill.ladder[0],
};
t.quality.dpr=1;
t.quality.renderScale=q&&v==null?o.renderScale.softwareStart:1;
this.gpu=a;
const p=t.quality.params;



const A={
canvas:c,antialias:i===es&&!q,alpha:false,stencil:false,depth:true,
powerPreference:'high-performance',preserveDrawingBuffer:false,failIfMajorPerformanceCaveat:false,
};
if(s)A.context=s;
let r;
try{r=new WebGLRenderer(A);}catch(e){
n('render.context','WebGLRenderer creation failed: '+(e&&e.message?e.message:String(e)));
throw new Error(er.noWebGL2);
}
this.renderer=r;
installNightChunks();
r.outputColorSpace=ea;
r.toneMapping=en;
r.toneMappingExposure=e.exposure;
r.info.autoReset=false;

try{r.debug.checkShaderErrors=!!(t.config&&t.config.debug);}catch(_){}
r.shadowMap.enabled=true;
r.shadowMap.type=RenderSystem._shadowTypeOf(p);
this._shadowType=r.shadowMap.type;
r.setClearColor(e.fogColor,1);
try{this._halfFloatOk=r.extensions.has('EXT_color_buffer_float')||r.extensions.has('EXT_color_buffer_half_float');}catch(_){this._halfFloatOk=false;}
if(!this._halfFloatOk)n('render.halfFloat','No float colour buffers: composer uses 8-bit targets and bloom is off for this session');
try{this._maxSamples=r.capabilities.maxSamples|0;}catch(_){this._maxSamples=0;}
try{this._maxAniso=Math.max(1,r.capabilities.getMaxAnisotropy());}catch(_){this._maxAniso=1;}
this._progress(0.1);


this.scene=new D();
this.scene.fog=new Fog(e.fogColor,Q.fog.near,p.fogFar);
const L=Q.camera;
this.camera=new PerspectiveCamera(this._fovP,1,L.near,L.far);
this.camera.position.set(L.portrait.pos[0],L.portrait.pos[1],L.portrait.pos[2]);
this._buildLights(p);
this._buildBlobShadows();
this._readSettings();
await F();


this.textures=new TextureFactory(t);
await this.textures.build((p)=>this._progress(0.1+0.6*p));
this.textures.onRepaint=this._onTexRepaint;
await F();


this.materials=new MaterialLibrary(t);
this._progress(0.75);
this.renderPass=new CountingRenderPass(this.scene,this.camera);
this.overlayPass=new OverlayRenderPass(this.scene,this.camera);
this.gradePass=new GradeOutputPass();
this._attachBlobMaterial();
this._applyHighContrast(this._hc);
this.applyQuality(p);
this._progress(0.8);
await F();
this.env=new Environment(t);
this.env.build();
this.night=new NightSystem(t);
this.night.build();
this._envUpdate=typeof this.env.update==='function';
this._installCallProbe();
this._progress(0.95);
await F();


this.resize();
this._lastDist=t.world?t.world.distance:0;
this._updateCamera(0,0,0,true);
this._applyDistrictState(true);
this._updateSun(0);

const m=t.events;
if(m){
this._unsubs.push(m.on('quality:change',this._onQuality));
this._unsubs.push(m.on('settings:change',this._onSettings));
this._unsubs.push(m.on('level:start',this._onLevelStart));
}
this._inited=true;
this.dirty=true;
this._progress(1);
return this;
}






update(c){
if(!this.renderer)return;
const m=this.ctx;
const t=m.time;
const q=m.world;
this.uniforms.uTime.value=t?t.elapsed:this.uniforms.uTime.value+c;



const a=this.env;
if(q&&a){
const r=t?t.alpha:0;
const e=q.distance+q.roadSpeed*r*Q.step;
const v=e-this._lastDist;
this._lastDist=e;
if(v>0&&v<eJ)a.scroll(v);
}
if(a&&this._envUpdate)a.update(c);

const r=t?t.unscaledDt:c;
const i=_(t);
if(this.filming)m.scenes.update();
this._updateCamera(c,r,i,false);
const v=r*e.bloom.shareRate;
this._bloomShare+=I(this._bloomTo-this._bloomShare,-v,v);
if(this._fadeOn)this._stepDistrictFade(i);


else if(this._bloomHold!==(t?t.frame:-2))this._restBloom();
if(this._eyeApplied!==this._cur[em])this._applyEyeGlow();
this._updateTitleLight();
this._updateSun(q?q.squadX:0);
}














setDistrict(p,s){
let a=p;
if(typeof a==='number'||typeof a==='string'){
const t=a;
a=null;
for(let i=0;i<q.length;i++){if(i===t||q[i].id===t){a=q[i];break;}}
}
if(!a||!a.sun||!a.fog||!a.hemi||!a.grade||!a.bloom||!a.road||!a.zombie){
n('render.district','setDistrict: not a district object');
return;
}
const i=q.indexOf(a),r=i<0?O.indexOf(a):-1;
let t=i>=0?this._dPacks[i]:(r>=0?this._nPacks[r]:null);
if(!t){
try{t=E(a,this._dCustom,this._dColor);}catch(e){
n('render.districtPack','setDistrict: district values incomplete: '+(e&&e.message));
return;
}
}
const v=Number.isFinite(s)&&s>0?s:0;
this._dTarget=a;
this._dTo=t;
if(v>0){
this._dFrom.set(this._cur);
this._fadeT0=_(this.ctx.time);
this._fadeDur=v*1000;
this._fadeOn=true;
}else{
this._fadeOn=false;
this._cur.set(t);
this._applyDistrictState(true);
}

const e=this.env;
if(e&&typeof e.setDistrict==='function'){
try{e.setDistrict(a,v);}catch(e){n('render.envDistrict','env.setDistrict failed: '+(e&&e.message?e.message:String(e)));}
}else if(e&&typeof e.setFog==='function'){

const q=this.ctx.quality;
const y=(q&&q.params?q.params.fogFar:Q.fog.far)*Z(a.fog.farScale,1);
try{e.setFog(a.fog.near,y,v);}catch(_){}
}
this.dirty=true;
}


get district(){return this._dTarget;}


get titleBlend(){return m.inOutCubic(this._idleBlend);}


get bloomBase(){return this._cur[eh];}


shareBloom(p){this._bloomTo=p;}

_restBloom(){
this._bloomStrength=this._cur[eh]*this._bloomShare;
if(this.bloomPass)this.bloomPass.strength=this._bloomStrength;
}



_stepDistrictFade(e){
const s=this._fadeDur>0?(e-this._fadeT0)/this._fadeDur:1;
if(s>=1){
this._fadeOn=false;
this._cur.set(this._dTo);
}else this._mixState(this._dFrom,this._dTo,m.inOutCubic(s>0?s:0));
this._applyDistrictState(false);
}

_mixState(e,s,a){
const r=this._cur;
for(let i=0;i<k;i++)r[i]=e[i]+(s[i]-e[i])*a;
const i=P;
const d=e[i],p=e[i+1],v=e[i+2],t=s[i],u=s[i+1],c=s[i+2];
const o=Math.hypot(d,p,v)||1,w=Math.hypot(t,u,c)||1;
const h=d/o+(t/w-d/o)*a,g=p/o+(u/w-p/o)*a,f=v/o+(c/w-v/o)*a;
const n=(o+(w-o)*a)/(Math.hypot(h,g,f)||1);
r[i]=h*n;r[i+1]=g*n;r[i+2]=f*n;
}



filmLight(d){return{d:E(d,new Float64Array(k),this._dColor),e:this.env.filmLight(d)};}

mixDistrict(a,e,t){
this._fadeOn=false;
this._mixState(a.d,e.d,t);
this._applyDistrictState(false);
this.env.mix(a.e,e.e,t);
}



_applyDistrictState(p){
const e=this._cur;
const m=this.lights;
this.lightsVersion++;
if(m.sun){
m.sun.color.setRGB(e[i],e[i+1],e[i+2]);
if(m.sun.intensity!==e[eu])m.sun.intensity=e[eu];
}
this._baseOffX=e[P];this._baseOffY=e[P+1];this._baseOffZ=e[P+2];
this._updateShadowBox();
this._setSunAzimuth(this._sunAz);
if(m.hemi){
m.hemi.color.setRGB(e[Y],e[Y+1],e[Y+2]);
m.hemi.groundColor.setRGB(e[j],e[j+1],e[j+2]);
}
this._updateTitleLight();
const t=this.scene?this.scene.fog:null;
const r=this.renderer;
if(t){
t.color.setRGB(e[J],e[J+1],e[J+2]);
if(r)r.setClearColor(t.color,1);
}
const n=this._exposure();
if(r&&r.toneMappingExposure!==n)r.toneMappingExposure=n;
const s=this.ctx.time?this.ctx.time.frame:-2;
if(p||this._bloomHold!==s){
this._restBloom();
if(p)this._bloomHold=-1;
}
if(this.bloomPass&&this.bloomPass.radius!==e[N])this.bloomPass.radius=e[N];
const a=this.gradePass;
if(a){
const t=a.uniforms;
t.uShadowTint.value.setRGB(e[K],e[K+1],e[K+2]);
u(t.uShadowMix,e[eN]);u(t.uShadowLuma,e[eR]);
t.uHighTint.value.setRGB(e[X],e[X+1],e[X+2]);
u(t.uHighMix,e[eI]);u(t.uHighLuma,e[eS]);
u(t.uSat,e[eO]);u(t.uVignette,e[eC]);u(t.uVigA,e[eL]);u(t.uVigB,e[eD]);
}
const q=this._roadBgUniform();
if(q)q.value.setRGB(e[V],e[V+1],e[V+2]);
this.uniforms.uBossHero.value.setRGB(e[w],e[w+1],e[w+2]);
this.uniforms.uBossRim.value.setRGB(e[R],e[R+1],e[R+2]);
this._applyEyeGlow();
if(p)this._updateSun(this.ctx.world?this.ctx.world.squadX:0);
this.dirty=true;
}


_roadBgUniform(){
if(this._roadBgU)return this._roadBgU;
const m=this.materials;
if(!m||typeof m.gatePanel!=='function')return null;
try{
const e=m.gatePanel();
const t=e&&e.uniforms?e.uniforms.uRoadBg:null;
if(t&&t.value&&t.value.isColor)this._roadBgU=t;
}catch(_){}
return this._roadBgU;
}


_applyEyeGlow(){
const e=this._cur[em];
if(e===this._eyeApplied)return;
const m=this.ctx.models;
if(!m||typeof m.setEyeGlow!=='function')return;
this._eyeApplied=e;
try{m.setEyeGlow(e);}catch(e){n('render.eyeGlow','models.setEyeGlow failed: '+(e&&e.message));}
}



_updateShadowBox(){
const r=this.lights.sun;
if(!r)return;
const v=eU(this._baseOffX,this._baseOffY,this._baseOffZ);
const t=e.sun.frustum.b*Math.max(1,v/this._yz1);
const g=r.shadow.camera;
if(g.bottom!==t){g.bottom=t;g.updateProjectionMatrix();}
this._updateTexelSize();
}





_updateTitleLight(){
const r=this.lights.hemi;
if(!r)return;
const e=this._cur;
const v=m.inOutCubic(this._idleBlend);
const a=H(e[eE],e[eT],v);
if(a!==r.intensity){r.intensity=a;this.lightsVersion++;}
const d=e[ez]*W*v;
if(d!==this._sunAz){this._setSunAzimuth(d);this.lightsVersion++;}
}




_setSunAzimuth(e){
this._sunAz=e;
const c=Math.cos(e),w=Math.sin(e);
const m=this._baseOffX,N=this._baseOffZ;
const d=m*c+N*w,n=this._baseOffY,r=-m*w+N*c;
this._sunOffX=d;this._sunOffY=n;this._sunOffZ=r;
const o=Math.hypot(d,n,r)||1;
const s=d/o,h=n/o,i=r/o;
let t=i,u=0,l=-s;
const a=Math.hypot(t,u,l)||1;
t/=a;u/=a;l/=a;
this._lxX=t;this._lxY=u;this._lxZ=l;
this._lyX=h*l-i*u;this._lyY=i*t-s*l;this._lyZ=s*u-h*t;
}



draw(){
const r=this.renderer;
if(!r)return;


if(this._scalePending){
this._scalePending=false;
if(this.size.w>0&&this.size.h>0)this._applySize(this.size.w,this.size.h,false);
}
this._sizeDirty=false;
if(this.night&&this.night.on)this.night.update(this.ctx.time.unscaledDt);
this._flushBlobs();
const m=r.info.render;
const e=m.calls;
this._mainStart=-1;
let d;
let s=0;
if(this.composer&&this._composerOn){
this.renderPass.callsAfter=e;
if(this.overlayPass)this.overlayPass.calls=0;
this.composer.render(this.ctx.time?this.ctx.time.unscaledDt:0);
d=this.renderPass.callsAfter;
s=this.overlayPass?this.overlayPass.calls:0;
}else{

const t=this.camera;
t.layers.enable(v);
r.render(this.scene,t);
t.layers.disable(v);
d=m.calls;
}
if(this._staleBloom&&(!this.composer||this._composerOn)){this._staleBloom.dispose();this._staleBloom=null;}
const t=m.calls;
const a=this._mainStart>=0?this._mainStart-e:0;
const g=this.callStats;
g.shadow=a;
g.main=d-e-a+s;
g.post=t-d-s;
g.total=t-e;
if(++this._matTick>=tc){
this._matTick=0;
this._matStamp++;
this._matCount=0;
this.scene.traverseVisible(this._countMat);
g.materials=this._matCount;
}
this.dirty=false;
}


_stampMat(e){
if(!e)return;
const i=e.id|0;
let t=this._matStamps;
if(i>=t.length){
let a=t.length;
while(a<=i)a*=2;
const r=new Int32Array(a);
r.set(t);
this._matStamps=t=r;
}
if(t[i]===this._matStamp)return;
t[i]=this._matStamp;
this._matCount++;
}








resize(){
if(!this.renderer)return;
const m=this.ctx;
let r=0,i=0;
const t=m.app;
if(t){r=t.clientWidth|0;i=t.clientHeight|0;}
if(!(r>0)||!(i>0)){
try{if(typeof window!=='undefined'){r=window.innerWidth|0;i=window.innerHeight|0;}}catch(_){r=0;i=0;}
}
if(!(r>0)||!(i>0)){r=JUICE.ui.refBox[0];i=JUICE.ui.refBox[1];}


this._applySize(r,i,false);
const e=m.ui;
if(e&&typeof e.refit==='function'){
try{e.refit();}catch(_){}
}
if(this._sizeDirty)this.dirty=true;
}






setRenderScale(a){
const q=this.ctx.quality;
if(q&&a>0)q.renderScale=a;
this._scalePending=true;
this.dirty=true;
}





_applySize(e,i,v){
const r=this.renderer;
const q=this.ctx.quality;
const c=q&&q.params?q.params:o.med;
const f=Math.sqrt(o.pixelCap/Math.max(1,e*i));
const n=Math.max(1,Math.min(th(),c.dpr,f));
const k=q&&q.renderScale>0&&q.renderScale<1?q.renderScale:1;
let a=n;
if(k<1){
const p=e$/(i*n);
a=n*Math.max(k,Math.min(1,p));
}
const s=this.size;
const p=v||a!==s.dpr||e!==s.w||i!==s.h;
if(p){
r.setPixelRatio(a);
r.setSize(e,i,false);
this._sizeDirty=true;
}
if(this.composer){
this.composer.setPixelRatio(a);
this.composer.setSize(e,i);
}
s.w=e;s.h=i;s.dpr=a;
const l=e/i;
s.portrait=l<Q.camera.portraitBelow;
if(q)q.dpr=a;
const L=Q.camera;
this._fovP=eg(L.hFovDeg.portrait,l,L.fovClamp.portrait);
this._fovL=eg(L.hFovDeg.landscape,l,L.fovClamp.landscape);
if(this._presetSnap){this._presetBlend=s.portrait?0:1;this._presetSnap=false;}
const t=this.camera;
if(t){
t.aspect=l;
t.fov=H(this._fovP,this._fovL,m.inOutCubic(this._presetBlend));
t.updateProjectionMatrix();
}
if(this.gradePass)this.gradePass.uniforms.uAspect.value=l;
}















applyQuality(t){
const r=this.renderer;
if(!r)return;
const q=this.ctx.quality;
const p=t||(q?q.params:o.med);


if(!this._inited)this._applyTierState(p);
else this._requestTier(p);




const g=this.scene.fog;
if(!(this.env&&typeof this.env.applyQuality==='function'))g.far=p.fogFar*Z(this._dTarget.fog.farScale,1);


if(this.textures)this.textures.setRoadAnisotropy(Math.max(1,Math.min(p.anisotropy,this._maxAniso)));


if(this.size.w>0&&this.size.h>0)this._applySize(this.size.w,this.size.h,false);


const m=this.materials;
if(m&&typeof m.applyQuality==='function'){
try{m.applyQuality(p);}catch(e){n('render.matQuality','materials.applyQuality failed: '+(e&&e.message));}
}
const e=this.env;
if(e&&typeof e.applyQuality==='function'){
try{e.applyQuality(p);}catch(e){n('render.envQuality','env.applyQuality failed: '+(e&&e.message));}
}
this.dirty=true;
}


static _shadowTypeOf(e){return e.shadowType==='pcfsoft'?PCFSoftShadowMap:PCFShadowMap;}


static _programKey(p){
return(p.shadows?'s'+RenderSystem._shadowTypeOf(p):'n')+(p.bloom==='off'?'|c0':'|c1');
}




_applyTierState(p){
const r=this.renderer;
const m=this.lights.sun;
m.castShadow=!!p.shadows;
if(p.shadows){
const a=RenderSystem._shadowTypeOf(p);
if(r.shadowMap.type!==a){
r.shadowMap.type=a;
r.shadowMap.needsUpdate=true;
const e=this.materials;
if(e&&typeof e.markAllNeedsUpdate==='function'){
try{e.markAllNeedsUpdate();}catch(e){n('render.markAll','materials.markAllNeedsUpdate failed: '+(e&&e.message));}
}
}
this._shadowType=a;

m.shadow.radius=a===PCFShadowMap?e.sun.shadowRadiusPcf*Math.max(1,p.shadowMap/o.med.shadowMap):1;
const s=p.shadowMap;
if(s>0&&m.shadow.mapSize.x!==s){
m.shadow.mapSize.set(s,s);
if(m.shadow.map){m.shadow.map.dispose();m.shadow.map=null;}
}
}
this._updateTexelSize();
this._setBlobActive(!p.shadows);
this._configureComposer(p,true);
if(this.size.w>0&&this.size.h>0)this._applySize(this.size.w,this.size.h,false);
this._committedKey=RenderSystem._programKey(p);
this._committedParams=p;
if(this.night&&this.night.on)r.toneMappingExposure=this._exposure();
this.dirty=true;
}



_requestTier(p){
const a=RenderSystem._programKey(p);

const N=this.night,i=N&&N.variant?this.variantForLevel(true):0;
if(a===this._committedKey&&(!N||i===N.variant||this._progReady.has(a+'|'+i))){
this._cancelPendingTier();
this._applyTierState(p);
if(N&&i!==N.variant)N.setVariant(i);
return;
}
const e=this._pendingTier;
if(e&&e.key===a&&e.variant===i){e.params=p;return;}
this._cancelPendingTier();
const t=++this._tierToken;
this._pendingTier={key:a,params:p,token:t,variant:i};
let r;
try{r=this._prepareTier(p,i);}catch(e){
n('render.tierPrep','tier pre-compile failed: '+(e&&e.message?e.message:String(e)));
r=null;
}
const y=()=>{if(this._pendingTier&&this._pendingTier.token===t)this._commitPendingTier();};
const d=this._ctxGen;
if(r&&typeof r.then==='function'){
r.then(()=>{
y();

if(this._committedKey===a&&d===this._ctxGen)this._progReady.add(a+'|'+i).add(a+'|0');
},(e)=>{
n('render.tierPrep','tier pre-compile failed: '+(e&&e.message?e.message:String(e)));
y();
});
}else{
y();
}
if(this._pendingTier&&this._pendingTier.token===t&&typeof setTimeout==='function'){
this._tierTimer=setTimeout(y,tt);
}
}

_cancelPendingTier(){
if(this._tierTimer){try{clearTimeout(this._tierTimer);}catch(_){}this._tierTimer=0;}
this._pendingTier=null;
this._tierToken++;
}

_commitPendingTier(){
const e=this._pendingTier;
if(!e||!this.renderer)return;
this._cancelPendingTier();
this._applyTierState(e.params);

if(this.night&&this.night.variant&&e.variant!==this.night.variant)this.night.setVariant(e.variant);



try{if(!this._emptyScene)this._emptyScene=new D();this.renderer.compile(this._emptyScene,this.camera,this.scene);}catch(_){}



this._warmHiddenChunked();
}





_warmHiddenChunked(){
if(!this.renderer||!this.scene)return;
const d=new Set();
this.scene.traverseVisible((o)=>{d.add(o);});
const t=[];
this.scene.traverse((o)=>{
if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite)||!o.material)return;
if(!d.has(o)||(o.isInstancedMesh&&!(o.count>0)))t.push(o);
});
if(t.length>0)this._warmDrawChunked(t,0,null);
}











_warmDrawChunked(s,v,a,e,l,o){
const p=e?0:++this._warmChunkToken;
const N=this.night,i=N&&l>=0?l:-1;
let k=0;
return new Promise((d)=>{
const y=()=>{
if((p!==0&&p!==this._warmChunkToken)||!this.renderer||(e&&e.dead)){d();return;}
const r=this.renderer;
if(!this._warmCam)this._warmCam=new PerspectiveCamera();
const t=this._warmCam;
t.copy(this.camera,false);
t.layers.set(c);
const b=performance.now();
do{
const e=[];
const W=o?s.length:Math.min(s.length,k+ta);
for(;k<W;k++){


const t=s[k];
const p=!!(t&&!t.isObject3D&&t.mesh&&t.geometry&&t.geometry.isBufferGeometry);
const r=p?t.mesh:t;
if(!r||!r.isObject3D)continue;
e.push(r,r.visible,r.frustumCulled,r.isInstancedMesh?r.count:-1,r.layers.mask,p?r.geometry:null);
if(p)r.geometry=t.geometry;
r.visible=true;r.frustumCulled=false;r.layers.enable(c);
if(r.isInstancedMesh&&!(r.count>0))r.count=1;
for(let t=r.parent;t;t=t.parent){if(!t.visible){e.push(t,false,t.frustumCulled,-1,t.layers.mask,null);t.visible=true;}}
}
const h=r.getRenderTarget();
const a=!(this.composer&&this._composerOn);
const d=this._warmVp,p=this._warmSc;
const v=r.getScissorTest();
r.getViewport(d);r.getScissor(p);
try{
r.setRenderTarget(a?null:(o?this.composer.readBuffer:this._getWarmTarget()));
if(a&&!o){r.setViewport(0,0,1,1);r.setScissor(0,0,1,1);r.setScissorTest(true);}
if(i>=0&&i!==N.variant){const e=N.variant;N.setVariant(i);try{r.render(this.scene,t);}finally{N.setVariant(e);}}
else r.render(this.scene,t);
}catch(e){
n('render.warmChunk','warm-up draw failed: '+(e&&e.message?e.message:String(e)));
}finally{
if(a){r.setScissorTest(v);r.setScissor(p);r.setViewport(d);}
r.setRenderTarget(h);
for(let i=e.length-6;i>=0;i-=6){
const r=e[i];
r.visible=e[i+1];r.frustumCulled=e[i+2];
if(e[i+3]>=0)r.count=e[i+3];
r.layers.mask=e[i+4];
if(e[i+5])r.geometry=e[i+5];
}
}
}while(k<s.length&&v>0&&performance.now()-b<v);
if(o){if(N)N.endWarm();try{this.draw();}catch(_){}}
this.dirty=true;
if(typeof a==='function'){try{a(s.length>0?k/s.length:1);}catch(_){}}
if(k<s.length)G(y);else d();
};
G(y);
});
}





_prepareTier(e,v){
const r=e.bloom!=='off';
if(r)this._configureComposer(e,false);

return this._compileChunked(e,r,null,null,null,v).then(()=>v>0&&this._compileChunked(e,r,null,null,null,0));
}












_compileChunked(p,N,h,w,c,l,o){
const T=h||ec;
const q=this.night&&l>=0?l:-1;
const f=(e)=>{if(typeof w==='function'){try{w(e);}catch(_){}}};
const r=this.renderer;
const e=[];
const v=(o)=>{
if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite)||!o.material)return;
e.push(o,null,0);



if(p.shadows&&(o.castShadow||o.customDepthMaterial!==undefined)&&(o.isMesh||o.isPoints||o.isLine)){
const m=Array.isArray(o.material)?o.material[0]:o.material;
let d=null;
if(o.customDepthMaterial!==undefined){

d=o.customDepthMaterial;
if(d&&m){
d.side=m.shadowSide!==null&&m.shadowSide!==undefined?m.shadowSide:eq[m.side];
d.alphaMap=m.alphaMap||null;d.alphaTest=m.alphaTest||0;d.map=m.map||null;
d.wireframe=!!m.wireframe;d.displacementMap=m.displacementMap||null;
}
}else{
d=this._depthProbe(m);
}
if(d)e.push(o,d,1);
}
};
(c||this.scene).traverse(v);
if(N&&this.composer&&!c){
const t=this._passScenes();
for(let i=0;i<t.off.children.length;i++)e.push(t.off.children[i],null,2);
for(let i=0;i<t.screen.children.length;i++)e.push(t.screen.children[i],null,3);
}
const W=!!r.extensions.get('KHR_parallel_shader_compile');
const d=new Set(r.info.programs);
const s=[];
const a=new D();
let i=0;
const t=this;
const g=()=>!t.renderer||(o&&o.dead);
const m=(o)=>{
if(g()){o();return;}
const b=performance.now();
let u=0;
const c=t.lights.sun;
const v=c.castShadow,l=r.shadowMap.type,h=r.getRenderTarget();
try{
c.castShadow=!!p.shadows;
if(p.shadows)r.shadowMap.type=RenderSystem._shadowTypeOf(p);
while(i<e.length&&u<T.newPerFrame&&performance.now()-b<T.budgetMs){
const o=e[i],p=e[i+1],v=e[i+2];
i+=3;
r.setRenderTarget(v===3||(v===0&&!N)?null:t._getWarmTarget());
const c=tn(o,p,a);
a.children.length=0;a.children.push(c);


const g=t.scene.fog;
if(v===1)t.scene.fog=null;
const k=q>=0&&v===0?o.material:null,l=k?t.night.variant:0;
if(k)ex(k,q);
try{r.compile(a,t.camera,v>=2?a:t.scene);}catch(e){
n('render.tierCompile','tier pre-compile item failed: '+(e&&e.message?e.message:String(e)));
}finally{t.scene.fog=g;if(k)ex(k,l);}
const m=r.info.programs;
for(let i=m.length-1;i>=0&&!d.has(m[i]);i--){
d.add(m[i]);s.push(m[i]);u++;
if(!W){try{m[i].getUniforms();}catch(_){}}
}
}
}finally{
a.children.length=0;
A.material=null;A.geometry=null;A.parent=null;
c.castShadow=v;
r.shadowMap.type=l;
r.setRenderTarget(h);
}
f(e.length>0?x*i/e.length:x);
if(i<e.length){G(()=>m(o));return;}



let k=0;
const y=()=>{
if(g()){o();return;}
let u=0;
const b=performance.now();



while(k<s.length&&u<T.touchPerTick&&(u===0||performance.now()-b<T.budgetMs)){
const e=s[k];
let r=true;
try{r=e.isReady();}catch(_){r=true;}
if(!r)break;
try{e.getUniforms();e.getAttributes();}catch(_){}
k++;u++;
}
f(x+(1-x)*(s.length>0?k/s.length:1));
if(k>=s.length)o();else setTimeout(y,T.pollMs);
};
y();
};
return new Promise((e)=>m(e));
}




_depthProbe(m){
if(!m)return null;
const e=m.shadowSide!==null&&m.shadowSide!==undefined?m.shadowSide:eq[m.side];
const t=e+'|'+(m.map?1:0)+(m.alphaMap?1:0)+(m.alphaTest>0?1:0)+(m.wireframe?1:0)
+(m.displacementMap?1:0);
let d=this._depthProbes.get(t);
if(!d){
d=new MeshDepthMaterial({depthPacking:RGBADepthPacking});
d.side=e;
d.map=m.map||null;d.alphaMap=m.alphaMap||null;d.alphaTest=m.alphaTest||0;
d.wireframe=!!m.wireframe;d.displacementMap=m.displacementMap||null;
this._depthProbes.set(t,d);
}
return d;
}


_getWarmTarget(){
if(!this._warmTarget){
this._warmTarget=new WebGLRenderTarget(1,1,{type:this._halfFloatOk?HalfFloatType:UnsignedByteType,depthBuffer:true,stencilBuffer:false});
this._warmTarget.texture.name='GateRush.warm';
}
return this._warmTarget;
}



_passScenes(){
const a=new D(),t=new D();
if(!this._passGeo)this._passGeo=new PlaneGeometry(2,2);
const y=(d,e)=>{if(e){const r=new Mesh(this._passGeo,e);r.frustumCulled=false;d.add(r);}};
const e=this.bloomPass;
if(e){
y(a,e.materialHighPassFilter);
for(let i=0;i<e.separableBlurMaterials.length;i++)y(a,e.separableBlurMaterials[i]);
y(a,e.compositeMaterial);
y(a,e.blendMaterial);
}
if(this.composer&&this.composer.copyPass)y(a,this.composer.copyPass.material);
if(this.gradePass){
this.gradePass.prime(this.renderer);
y(t,this.gradePass.material);
}
return{off:a,screen:t};
}




_configureComposer(p,r){
if(p.bloom==='off'){
if(r)this._disposeComposer();
return;
}
const d=this.renderer;
const s=this._samplesFor(p);
let a=false;
if(!this.composer||this._composerSamples!==s){
this._disposeComposer(true);
const r=Math.max(1,Math.round(Math.max(1,this.size.w)*this.size.dpr));
const n=Math.max(1,Math.round(Math.max(1,this.size.h)*this.size.dpr));
const e=new WebGLRenderTarget(r,n,{
type:this._halfFloatOk?HalfFloatType:UnsignedByteType,
samples:s,depthBuffer:true,stencilBuffer:false,
});
e.texture.name='GateRush.composer';
this.composer=new EffectComposer(d,e);
this._composerSamples=s;
a=true;
}
const t=this._halfFloatOk?p.bloom:'off';
const v=Number.isFinite(p.bloomMips)?p.bloomMips:tl;
const n=t==='off'?'off':t+':'+v;
if(this._bloomMode!==n){


if(this.bloomPass){
if(this._staleBloom)this._staleBloom.dispose();
this._staleBloom=this.bloomPass;
this.bloomPass=null;
}
if(t!=='off'){
const a=t==='half'?1:0.5;
const A=e.bloom;
const r=Math.max(2,Math.round(Math.max(1,this.size.w)*this.size.dpr*a));
const n=Math.max(2,Math.round(Math.max(1,this.size.h)*this.size.dpr*a));
this.bloomPass=new TierBloomPass(new Vector2(r,n),this._bloomStrength,this._cur[N],A.threshold,a,v);
}
this._bloomMode=n;
a=true;
}
if(a){
const t=this.composer;
t.passes.length=0;
t.addPass(this.renderPass);
if(this.bloomPass)t.addPass(this.bloomPass);
if(this.overlayPass)t.addPass(this.overlayPass);
t.addPass(this.gradePass);
this.gradePass.uniforms.uDesat.value=this._desat;
}
if(r)this._composerOn=true;
}

_samplesFor(p){
const t=isIOS?p.msaaIOS:p.msaa;
return Math.max(0,Math.min(t|0,this._maxSamples));
}



_disposeComposer(e){
if(this.bloomPass){
if(e){
if(this._staleBloom)this._staleBloom.dispose();
this._staleBloom=this.bloomPass;
}else{
this.bloomPass.dispose();
}
this.bloomPass=null;
}
this._bloomMode=null;
if(this.composer){
const t=this.composer;
t.passes.length=0;

t.renderTarget1.dispose();
t.renderTarget2.dispose();
if(t.copyPass&&t.copyPass.material)t.copyPass.material.dispose();
this.composer=null;
}
this._composerSamples=-1;
this._composerOn=false;
}






_dropLostContextObjects(){
this.bloomPass=null;
this._staleBloom=null;
this._bloomMode=null;
if(this.composer)this.composer.passes.length=0;
this.composer=null;
this._composerSamples=-1;
this._composerOn=false;
this._warmTarget=null;
const m=this.lights.sun;
if(m&&m.shadow)m.shadow.map=null;
}




addWarmable(e,r){
if(!e||!e.isObject3D||!this.renderer)return Promise.resolve();
if(this.warmables.indexOf(e)<0)this.warmables.push(e);
const q=this.ctx.quality;
const t=[];
e.traverse((o)=>{if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.material)t.push(o);});
return this._compileChunked(this._committedParams||(q&&q.params)||o.med,!!(this.composer&&this._composerOn),ec,null,e,-1,r)
.then(()=>this._warmDrawChunked(t,el,null,r||true))
.catch((e)=>{n('render.warmable','warmable warm-up failed: '+(e&&e.message?e.message:String(e)));});
}



loadBuffers(e){
const t=[];
e.traverse((o)=>{if(o.isMesh&&o.material)t.push(o);});
return this.renderer?this._warmDrawChunked(t,0,null,true):Promise.resolve();
}

removeWarmable(a){
const r=this.warmables.indexOf(a);
if(r>=0)this.warmables.splice(r,1);
}




_progKey(v){return(this._committedKey||'?')+'|'+(v===undefined||v===null?(this.night?this.night.variant:0):v);}


programsReady(v){return this._progReady.has(this._progKey(v));}


variantForLevel(e){
if(!e)return 0;
const q=this.ctx.quality,t=this.night;
return t&&t.forced>0?t.forced:variantFor(q&&q.tier,q&&q.software);
}









preparePrograms(v,b,p){
const a=this._progKey(v);
if(this._progReady.has(a)||!this.renderer)return Promise.resolve(this._progReady.has(a));
const m=this._progPrep;
if(m){
if(m.key===a&&!m.dead)return m.p;
if(m.idle&&!p)m.dead=true;
return m.p.then(()=>this.preparePrograms(v,b,p));
}
const d=this._ctxGen,N=this.night,i=performance.now();
const e=this._progPrep={key:a,idle:p,dead:false,p:null};
const g=()=>!this.renderer||d!==this._ctxGen||e.dead;
const r=e.p=(async()=>{
if(v>0&&N)N.attach(this.scene);
await this._compileChunked(this._committedParams,!!(this.composer&&this._composerOn),p?ec:ej,b,null,v,e);
if(g())return false;
const t=[];
this.scene.traverse((o)=>{if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.material)t.push(o);});
const s=performance.now();
if(v>0&&N)N.prime();
await this._warmDrawChunked(t,el,null,e,v);
if(!g())await this._warmDrawChunked(t,0,null,e,v,true);
if(N)N.endWarm();
await new Promise((e)=>G(()=>G(e)));
if(g())return false;
if(this._progKey(v)===a)this._progReady.add(a);
this.lastPrep={key:a,compileMs:Math.round(s-i),drawMs:Math.round(performance.now()-s)};
return this._progReady.has(a);
})();
const y=()=>{if(this._progPrep===e)this._progPrep=null;};
r.then(y,y);
return r;
}






setNight(e,v){
const r=this.night;
if(!r)return;
const t=this._progPrep;
if(t&&!(e&&t.key===this._progKey(this.variantForLevel(true))))t.dead=true;
const a=this._dTarget,i=O.indexOf(a);
if(e){
const t=i>=0?i:q.indexOf(a);
if(t<0){n('render.nightDistrict','setNight: no night table for this district');return;}
const s=this.variantForLevel(true);
if(!this.programsReady(s))n('render.nightUnprepared','night shown before render.preparePrograms');
r.enable(true,s,ei.blackout.districts.indexOf(q[t].id)>=0);
this.setDistrict(O[t],v);
const e=this._pendingTier;
if(e&&e.variant!==s)this._requestTier(e.params);
if(r.blackout&&this.env)this.env.blackout(ei.blackout.seconds);
}else{
r.enable(false);
if(i>=0)this.setDistrict(q[i],v);
}
if(this.renderer)this.renderer.toneMappingExposure=this._exposure();
this.lightsVersion++;
}


_exposure(){return(this._cur[eA]+(this.night&&this.night.on&&!(this.composer&&this._composerOn)?ei.lowExposure:0))*(1-this._dim);}




















warmup(a){
if(this._warming)return this._warming.then(()=>this.warmup(a));
const d=this._warmupRun(a).catch((e)=>{
n('render.warmup','shader warm-up failed: '+(e&&e.message?e.message:String(e)));
}).then(()=>{
this._warming=null;
if(typeof a==='function'){try{a(1);}catch(_){}}
});
this._warming=d;
return d;
}

async _warmupRun(a){
let i=0;
const y=(e)=>{
if(typeof a!=='function'||!(e>i))return;
i=e;
try{a(e);}catch(_){}
};
const m=this.renderer;
if(!m||!this.scene||!this.camera)return;
const q=this.ctx.quality;
const e=this._committedParams||(q&&q.params)||o.med;
const r=!!(this.composer&&this._composerOn);

try{
await this._compileChunked(e,r,ej,(e)=>y(s*e));
}catch(e){
n('render.warmupCompile','warm-up compile failed: '+(e&&e.message?e.message:String(e)));
}
if(!this.renderer)return;
y(s);

const t=[];
this.scene.traverse((o)=>{if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.material)t.push(o);});
this._appendDistrictWarm(t);
await this._warmDrawChunked(t,el,(e)=>y(s+(ed-s)*e));
if(!this.renderer)return;


await new Promise((e)=>G(e));
if(!this.renderer)return;
if(this.composer&&this._composerOn&&this.renderPass){
const r=this.renderPass;
r.enabled=false;
try{this.composer.render(0);}catch(e){
n('render.warmupPost','warm-up post pass failed: '+(e&&e.message?e.message:String(e)));
}finally{r.enabled=true;}
y(ed+(1-ed)*0.5);
await new Promise((e)=>G(e));
if(!this.renderer)return;
}

try{this.draw();}catch(e){
n('render.warmupDraw','warm-up frame failed: '+(e&&e.message?e.message:String(e)));
}
this.dirty=true;
this._progReady.add(this._progKey());
y(1);
}





_appendDistrictWarm(p){
const e=this.env;
if(!e)return 0;
const r=typeof e.districtWarmList==='function'?'districtWarmList':(typeof e.warmDistricts==='function'?'warmDistricts':null);
if(!r)return 0;
const t=[];
let a=null;
try{a=e[r](t);}catch(e){
n('render.districtWarm','env.'+r+' failed: '+(e&&e.message?e.message:String(e)));
return 0;
}
const s=Array.isArray(a)?a:t;
let d=0;
for(let i=0;i<s.length;i++){
const t=s[i];
if(t&&t.mesh&&t.mesh.isObject3D&&t.geometry&&t.geometry.isBufferGeometry){p.push(t);d++;}
}
this._districtWarmCount=d;
return d;
}







setRig(a,s){
const t=a==='run'?null:e.rigs[a];
if(a!=='run'&&!t){n('render.rig.'+a,'setRig: unknown rig "'+a+'"');return;}
if(t)this._rigDef=t;
const v=Number.isFinite(s)&&s>=0?s:this._rigDef.tween;
this._rigName=a;
this._rigTarget=t?1:0;
this._rigTween=v;
if(!(v>0))this._rig=this._rigTarget;
const m=this.env;
if(m&&typeof m.setFog==='function'){
const q=this.ctx.quality;
const c=q&&q.params?q.params.fogFar:Q.fog.far;
const a=this._dTarget;
try{
if(t&&t.fog)m.setFog(t.fog.near,t.fog.far*c/Q.fog.far,v);
else if(!t&&a&&a.fog)m.setFog(a.fog.near,c*Z(a.fog.farScale,1),v);
}catch(_){}
}
this.dirty=true;
}

get rig(){return this._rigName;}




shot(d,v,i,a=0,r=e.shotShadowZ){
if(a!==this._dim){this._dim=a;if(this.renderer)this.renderer.toneMappingExposure=this._exposure();}
if(this._reducedMotion)i=0;
this._shotW=i;this._shotZ=r;
if(i>0){this._shotPos.copy(d);this._shotLook.copy(v);}
}


get barShare(){
const e=document.getElementById('bossbar');
return e&&e.offsetHeight>0?(e.offsetTop+e.offsetHeight)/this.size.h:0;
}


cancelDolly(){this.shot(null,null,0);}



get dollying(){return this._shotW>0||this.filming;}


get wide(){return m.inOutCubic(this._presetBlend);}




setBloomStrength(e){
if(!Number.isFinite(e)){this._bloomHold=-1;this._restBloom();return;}
this._bloomHold=this.ctx.time?this.ctx.time.frame:-1;
this._bloomStrength=Math.max(0,e);
if(this.bloomPass)this.bloomPass.strength=this._bloomStrength;
}



setDesaturate(e){
const a=Number.isFinite(e)?I(e,0,1):0;
this._desat=a;
if(this.gradePass)this.gradePass.uniforms.uDesat.value=a;
if(this.composer)this.dirty=true;
}



gameOverCamera(e){
if(e){
if(!this._goOn){this._goOn=true;this._goStart=_(this.ctx.time);}
}else{
this._goOn=false;
}
}



idleCamera(e,t){
this._idleOn=!!e;
if(this._idleOn&&this._rigTarget!==0){this._rigName='run';this._rigTarget=0;}
if(t)this._updateCamera(0,0,_(this.ctx.time),true);
}



_solveFraming(e,i,v,u,b,p){
const g=eo;
const f=Math.tan(b*W*0.5);
const c=Math.atan(g.bottomNdc*f);
const n=Math.atan(g.topNdc*f);
const r=Math.min(Math.max(0,p||0),g.backMaxM);
const h=Q.spawnZ;
const d=e-v,H=i-u;
const o=Math.hypot(d,H)||1;
const s=d/o,w=H/o;

let a=0;
if(ev(0,e,i,s,w,r,h,c,n)>0){
let t=0,l=g.maxPullM;
if(ev(l,e,i,s,w,r,h,c,n)<=0){
for(let k=0;k<g.solveIters;k++){
const a=0.5*(t+l);
if(ev(a,e,i,s,w,r,h,c,n)>0)t=a;else l=a;
}
}
a=l;
}
const t=e+s*a,y=i+w*a;
const l=Math.atan2(t,y-r)-c;
const x=Math.atan2(t-v,y-u);
const k=Math.atan2(t,y-h)+n;
this._frameBackT=a;
this._framePitchT=Math.max(0,Math.min(l,Math.max(k,x))-x);
}


worldToScreen(d,e){
ef.copy(d).project(this.camera);
e.x=(ef.x*0.5+0.5)*this.size.w;
e.y=(0.5-ef.y*0.5)*this.size.h;
return e;
}


_updateCamera(y,f,b,p){
const g=this.camera;
if(!g)return;
const N=this.ctx;
const A=Q.camera;
const q=N.world;
const l=q?q.squadX:0;
const x=A.presetTween>0?f/A.presetTween:1;


this._presetBlend=S(this._presetBlend,this.size.portrait?0:1,p?1:x);
this._idleBlend=S(this._idleBlend,this._idleOn?1:0,p?1:x);
const t=m.inOutCubic(this._presetBlend);
const i=m.inOutCubic(this._idleBlend);


if(p){
this._camX=l;this._lookX=l;
}else if(y>0){
this._camX=$(this._camX,l,A.followRate,y);
this._lookX=$(this._lookX,l,A.lookRate,y);
}

const P=A.portrait,L=A.landscape;
let d=H(P.pos[0],L.pos[0],t)*this._camX;
let h=H(P.pos[1],L.pos[1],t);
let n=H(P.pos[2],L.pos[2],t);
let s=H(P.look[0],L.look[0],t)*this._lookX;
let w=H(P.look[1],L.look[1],t);
let u=H(P.look[2],L.look[2],t);
let D=H(this._fovP,this._fovL,t);


const o=A.countDolly;
const T=N.squad;
const R=T&&Number.isFinite(T.visible)?T.visible:(q?q.squadCount:0);
let r=0;
if(o&&R>o.ref)r=Math.min(o.maxS,Math.sqrt(R)-Math.sqrt(o.ref));
if(p||!(o&&o.seconds>0))this._countDolly=r;
else this._countDolly=$(this._countDolly,r,eo.easeRate/o.seconds,f);
if(o){h+=o.y*this._countDolly;n+=o.z*this._countDolly;}




this._solveFraming(h,n,w,u,D,q?q.squadDepth:0);
const j=1-i;
if(p){this._frameBack=this._frameBackT;this._framePitch=this._framePitchT;}
else{
const g=eo.easeRate/Math.max(0.05,A.presetTween);
this._frameBack=$(this._frameBack,this._frameBackT,g,f);
this._framePitch=$(this._framePitch,this._framePitchT,g,f);
}
if(j>0){
const d=h-w,H=n-u;
const o=Math.hypot(d,H)||1;
const a=this._frameBack*j;
h+=d/o*a;n+=H/o*a;
const e=Math.atan2(h-w,n-u)+this._framePitch*j;
w=h-(n-u)*Math.tan(e);
}


this._rig=S(this._rig,this._rigTarget,p||!(this._rigTween>0)?1:f/this._rigTween);
const v=m.inOutCubic(this._rig);
if(v>0){
const P=this._rigDef.portrait,L=this._rigDef.landscape;

const a=P.wallFrac>0?P.pos[1]-(P.pos[2]-P.look[2])*Math.tan(Math.atan2(P.pos[1],P.pos[2]-P.wallZ)
-Math.atan((2*P.wallFrac-1)*Math.tan(this._fovP*W*0.5))):P.look[1];

const c=P.follow?H(P.follow[0],L.follow?L.follow[0]:0,t)*this._camX:0,b=P.follow?H(P.follow[1],L.follow?L.follow[1]:0,t)*this._lookX:0;
d=H(d,H(P.pos[0],L.pos[0],t)+c,v);h=H(h,H(P.pos[1],L.pos[1],t),v);n=H(n,H(P.pos[2],L.pos[2],t),v);
s=H(s,H(P.look[0],L.look[0],t)+b,v);w=H(w,H(a,L.look[1],t),v);u=H(u,H(P.look[2],L.look[2],t),v);
D=H(D,H(this._fovP,eg(L.hFovDeg,g.aspect,L.fovClamp),t),v);
const e=L.boss;
if(e){
if(q&&q.bossActive)this._rigBoss=S(this._rigBoss,1,p?1:f/e.tween);
const a=smoothstep(0,1,this._rigBoss)*t*v;
h+=e.up*a;n+=e.back*a;w+=e.look*a;
}
}




if(i>0){
const P=A.title;
if(P){
const L=A.titleLandscape;
const c=L?t:0;
const a=H(P.pos[0]*this._camX,L?L.pos[0]:0,c),e=H(P.look[0]*this._lookX,L?L.look[0]:0,c);
const m=L?H(P.pos[1],L.pos[1],c):P.pos[1],f=L?H(P.pos[2],L.pos[2],c):P.pos[2];
const p=L?H(P.look[1],L.look[1],c):P.look[1],g=L?H(P.look[2],L.look[2],c):P.look[2];
d=H(d,a,i);h=H(h,m,i);n=H(n,f,i);
s=H(s,e,i);w=H(w,p,i);u=H(u,g,i);
}else{
h*=1-e.idleCameraDrop*i;
}
}



if(this._goOn&&!this._reducedMotion){
const r=e.gameOver;
const a=m.outCubic(I((b-this._goStart)/(r.seconds*1000),0,1));
h-=r.dropM*a;
const v=r.orbitDeg*W*a;
const c=Math.cos(v),w=Math.sin(v);
const t=this._lookX;
let i=d-t,N=n;
d=t+i*c+N*w;
n=-i*w+N*c;
i=s-t;N=u;
s=t+i*c+N*w;
u=-i*w+N*c;
}


if(this._shotW>0){
const i=this._shotW,e=this._shotPos,t=this._shotLook;
d=H(d,e.x,i);h=H(h,e.y,i);n=H(n,e.z,i);
s=H(s,t.x,i);w=H(w,t.y,i);u=H(u,t.z,i);
}


let k=0;
const c=N.fx;
if(c){
if(typeof c.getShake==='function'){
a.x=0;a.y=0;a.roll=0;
c.getShake(a);
if(Number.isFinite(a.x)){d+=a.x;s+=a.x;}
if(Number.isFinite(a.y)){h+=a.y;w+=a.y;}
if(Number.isFinite(a.roll))k=a.roll;
}
if(!this._reducedMotion&&typeof c.getFovKick==='function'){
const e=c.getFovKick();
if(Number.isFinite(e))D+=e;
}
}

g.position.set(d,h,n);
eH.set(s,w,u);
g.lookAt(eH);
if(k!==0)g.rotateZ(k);
if(Math.abs(g.fov-D)>eQ){g.fov=D;g.updateProjectionMatrix();}
g.updateMatrixWorld();
}





_buildLights(p){
const m=e.sun,H=e.hemi,A=m.frustum;
const d=this.scene;
const r=new DirectionalLight(m.color,m.intensity);
r.name='render.sun';
r.castShadow=!!p.shadows;
const g=r.shadow.camera;
g.left=A.l;g.right=A.r;g.top=A.t;g.bottom=A.b;g.near=A.near;g.far=A.far;
g.updateProjectionMatrix();
r.shadow.bias=m.bias;
r.shadow.normalBias=m.normalBias;
r.shadow.radius=m.shadowRadiusPcf;
const s=p.shadowMap>0?p.shadowMap:o.med.shadowMap;
r.shadow.mapSize.set(s,s);
d.add(r);
d.add(r.target);

const a=new HemisphereLight(H.sky,H.ground,H.intensity);
a.name='render.hemi';
a.matrixAutoUpdate=false;
a.updateMatrix();
d.add(a);

r.matrixAutoUpdate=false;
r.target.matrixAutoUpdate=false;





const i=new PointLight(L.boss.core,0.5,ew,ek);
i.intensity=0;
i.name='render.bossCore';
i.castShadow=false;
d.add(i);
const n=new PointLight(t.laser.color,0.5,ew,ek);
n.intensity=0;
n.name='render.laser';
n.castShadow=false;
d.add(n);

this.lights.sun=r;this.lights.hemi=a;this.lights.bossCore=i;this.lights.laser=n;

r.layers.enable(c);a.layers.enable(c);i.layers.enable(c);n.layers.enable(c);





r.layers.enable(v);a.layers.enable(v);i.layers.enable(v);n.layers.enable(v);


this._setSunAzimuth(0);
this._updateTexelSize();
}



_updateTexelSize(){
const m=this.lights.sun;
const A=e.sun.frustum;
const t=m?m.shadow.camera:null;
const r=Math.max(1,m?m.shadow.mapSize.x:1);
this._texelU=(t?t.right-t.left:A.r-A.l)/r;
this._texelV=(t?t.top-t.bottom:A.t-A.b)/r;
}



_updateSun(e){
const r=this.lights.sun;
if(!r)return;
let a=Number.isFinite(e)?e:0,t=0,n=0;
if(r.castShadow&&this._texelU>0&&this._texelV>0){
const u=a*this._lxX,v=a*this._lyX;
const e=Math.round(u/this._texelU)*this._texelU-u;
const r=Math.round(v/this._texelV)*this._texelV-v;
a+=e*this._lxX+r*this._lyX;
t+=e*this._lxY+r*this._lyY;
n+=e*this._lxZ+r*this._lyZ;
}
r.shadow.intensity=this.shade+(this._rigDef.landscape.fade||0)*this._rig*this._presetBlend;
if(this._shotW>0.5)n+=this._shotZ;
r.target.position.set(a,t,n);
r.position.set(a+this._sunOffX,t+this._sunOffY,n+this._sunOffZ);
r.updateMatrix();
r.target.updateMatrix();
r.updateMatrixWorld();
r.target.updateMatrixWorld();
}





_buildBlobShadows(){
const a=new CircleGeometry(e.blobShadow.radius,12);
a.rotateX(-Math.PI/2);

this._blobOwnMat=new MeshBasicMaterial({color:0x000000,transparent:true,opacity:e.blobShadow.opacity,depthWrite:false});
const r=new InstancedMesh(a,this._blobOwnMat,l);
r.name='render.blobShadows';
r.instanceMatrix.setUsage(DynamicDrawUsage);
r.frustumCulled=false;
r.castShadow=false;
r.receiveShadow=false;
r.matrixAutoUpdate=false;
r.renderOrder=1;
r.count=l;
r.visible=false;
this._blobArr=r.instanceMatrix.array;
this._zeroBlobs();
this.scene.add(r);
this.blobShadows=r;
}

_attachBlobMaterial(){
const m=this.materials;
if(!m||typeof m.blobShadow!=='function')return;
try{
const e=m.blobShadow();
if(e){
this.blobShadows.material=e;
if(this._blobOwnMat){this._blobOwnMat.dispose();this._blobOwnMat=null;}
}
}catch(e){n('render.blobMat','materials.blobShadow failed: '+(e&&e.message));}
}


_zeroBlobs(){
const r=this._blobArr;
r.fill(0);
for(let i=0;i<l;i++){r[i*16+5]=1;r[i*16+15]=1;}
this._blobMin=0;this._blobMax=l-1;
}

_setBlobActive(e){
if(!this.blobShadows||e===this._blobActive)return;
this._blobActive=e;
this.blobShadows.visible=e;
if(e)this._zeroBlobs();
}


blobShadowSlot(t,s,y,e){
if(!this._blobActive)return;
const a=t|0;
if(a<0||a>=l)return;
const n=e>0&&Number.isFinite(e)?e:0;
const r=this._blobArr,i=a*16;
r[i]=n;r[i+10]=n;
r[i+12]=n>0?s:0;r[i+13]=te;r[i+14]=n>0?y:0;
if(a<this._blobMin)this._blobMin=a;
if(a>this._blobMax)this._blobMax=a;
}

_flushBlobs(){
if(!this._blobActive||this._blobMax<this._blobMin)return;
tf(this.blobShadows.instanceMatrix,this._blobRange,this._blobMin*16,(this._blobMax-this._blobMin+1)*16);
this._blobMin=l;this._blobMax=-1;
}





_readSettings(){
let e=null;
try{e=this.ctx.save?this.ctx.save.settings:null;}catch(_){e=null;}
let r=!!(e&&e.hcGates);
if(!e){
try{r=typeof document!=='undefined'&&document.documentElement.classList.contains('hc-gates');}catch(_){r=false;}
}
this._hc=r;
this._reducedMotion=eM(e?e.reducedMotion:null);
}


_applyHighContrast(e){
this._hc=!!e;
const m=this.materials;
if(!m)return;
try{
if(typeof m.setHighContrast==='function'){
m.setHighContrast(this._hc);
}else if(typeof m.gatePanel==='function'){
const e=m.gatePanel();
if(e&&e.uniforms&&e.uniforms.uOpacity)e.uniforms.uOpacity.value=this._hc?GATE_RULES.panel.opacityHC:GATE_RULES.panel.opacity;
}
}catch(e){n('render.hc','high-contrast gates could not be applied: '+(e&&e.message));}
this.dirty=true;
}

_handleSettings(e){
if(!e)return;
if(e.key==='hcGates'){
this._applyHighContrast(e.value===true||e.value==='true'||e.value===1);
}else if(e.key==='reducedMotion'){
const t=e.value==='true'?true:(e.value==='false'?false:e.value);
this._reducedMotion=eM(t);
if(this._reducedMotion)this.cancelDolly();
this.dirty=true;
}
}


_handleQuality(t){
const q=this.ctx.quality;
const e=t&&t.params?t.params:(q?q.params:null);
if(!e)return;
this.applyQuality(e);
}

_installCallProbe(){
const m=this.env?this.env.sky:null;
if(!m||typeof m.onBeforeRender!=='function')return;
const t=this;
const a=m.onBeforeRender;


m.onBeforeRender=function y(e,v,r,i,s,o){
if(t._mainStart<0)t._mainStart=e.info.render.calls;
a.call(this,e,v,r,i,s,o);
};
}

_progress(p){
const e=this.ctx.ui;
if(e&&typeof e.setBootProgress==='function'){
try{e.setBootProgress(p);}catch(_){}
}
}




add(e){if(this.scene&&e)this.scene.add(e);return e;}

remove(e){if(this.scene&&e)this.scene.remove(e);return e;}

get digitAtlas(){return this.textures?this.textures.digitAtlas:null;}
get glow(){return this.textures?this.textures.glow:null;}
get icons(){return this.textures?this.textures.icons:null;}
glyphUV(e,t){if(this.textures)this.textures.glyphUV(e,t);}
iconUV(e,t){if(this.textures)this.textures.iconUV(e,t);}
iconDataURL(c,v){return this.textures?this.textures.iconDataURL(c,v):'';}

get reducedMotion(){return this._reducedMotion;}









rebuild(){
const r=this.renderer;
if(!r)return;
r.outputColorSpace=ea;
r.toneMapping=en;
r.toneMappingExposure=this._exposure();
r.info.autoReset=false;
r.shadowMap.enabled=true;
if(this._shadowType>=0)r.shadowMap.type=this._shadowType;
if(this.scene&&this.scene.fog)r.setClearColor(this.scene.fog.color,1);else r.setClearColor(e.fogColor,1);
const t=this._pendingTier;
this._cancelPendingTier();
this._dropLostContextObjects();
this._progReady.clear();
this._ctxGen++;
const s=this.size;
if(s.w>0&&s.h>0){
r.getSize(ep);
if(r.getPixelRatio()!==s.dpr||ep.x!==s.w||ep.y!==s.h){
r.setPixelRatio(s.dpr);
r.setSize(s.w,s.h,false);
}
}
const q=this.ctx.quality;
const p=t?t.params:(this._committedParams||(q&&q.params)||null);
if(p)this._applyTierState(p);


this._applyDistrictState(true);
r.shadowMap.needsUpdate=true;
if(this.textures)this.textures.restoreAll();
if(this.blobShadows){this._blobMin=0;this._blobMax=l-1;this.blobShadows.instanceMatrix.needsUpdate=true;}
this.dirty=true;
}

dispose(){
this._cancelPendingTier();
if(this._warmTarget){this._warmTarget.dispose();this._warmTarget=null;}
if(this._passGeo){this._passGeo.dispose();this._passGeo=null;}
this._depthProbes.forEach((e)=>e.dispose());
this._depthProbes.clear();
if(this._staleBloom){this._staleBloom.dispose();this._staleBloom=null;}
for(let i=0;i<this._unsubs.length;i++){
const a=this._unsubs[i];
if(typeof a==='function'){try{a();}catch(_){}}
}
this._unsubs.length=0;
const e=this.ctx.events;
if(e&&typeof e.off==='function'){
try{e.off('quality:change',this._onQuality);e.off('settings:change',this._onSettings);}catch(_){}
}
this._disposeComposer();
if(this.gradePass){this.gradePass.dispose();this.gradePass=null;}
if(this.renderPass){this.renderPass.dispose();this.renderPass=null;}
if(this.blobShadows){
if(this.scene)this.scene.remove(this.blobShadows);
this.blobShadows.geometry.dispose();
this.blobShadows.dispose();
if(this._blobOwnMat){this._blobOwnMat.dispose();this._blobOwnMat=null;}
this.blobShadows=null;
}
if(this.night){this.night.dispose();this.night=null;}
if(this.env&&typeof this.env.dispose==='function'){try{this.env.dispose();}catch(_){}}
if(this.materials&&typeof this.materials.dispose==='function'){try{this.materials.dispose();}catch(_){}}
if(this.textures)this.textures.dispose();
const m=this.lights;
if(m.sun&&m.sun.shadow&&m.sun.shadow.map){m.sun.shadow.map.dispose();m.sun.shadow.map=null;}
if(this.renderer){this.renderer.dispose();this.renderer=null;}
this.composer=null;
this._inited=false;
}
}
