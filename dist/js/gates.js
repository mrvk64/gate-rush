/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */















































































import{
InstancedMesh,InstancedBufferAttribute as _,PlaneGeometry as X,BoxGeometry as y,MeshBasicMaterial,MeshStandardMaterial,
ShaderMaterial,Color,AdditiveBlending,DoubleSide as ee,DynamicDrawUsage as g,
}from'three';
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
import{WORLD as n,SQUAD as V,FIRE,GATE_RULES as e,PALETTE as P,RENDER as p}from'./data.js';




const Q=e.pool;
const O=e.eventPool;
const E=e.glyphPool;
const ef=8;
const eE=e.panel.hitInset;
const eo=e.intakeWindowS;
const ep=e.frame.farEmissive;
const eN=e.frame.armedEmissive;
const eR=e.glow.gainBloom;
const eI=e.glow.gainLow;
const eU=e.glow.farFrac;
const eH=e.glow.scale;
const eS=e.glow.pulseHz;
const eM=e.glow.pulseAmp;
const ec=e.glyph.fit;
const tu=e.glyph.h4;
const eF=1.05;
const eT=-1e4;
const th=-0.05;
const eP=0.03;
const eG=0.14;






const eO=e.glyph.labelYieldS>0?e.glyph.labelYieldS:0.1;
const u=e.glyph.labelYieldMargin>0?e.glyph.labelYieldMargin:1.1;
const tm=e.fx.hitFlashCap;
const tf=e.fx.flashAttenHits;
const eC=e.fx.flipFlashPeak;
const el=1e6;
const I=-1e3;
const r=1e-6;

const et=e.intakePerSec*eo;



const tp=2;

const tg=0.5;
const eA=e.reach.rateTauS;
const tv=e.reach.minRate;
const ty=e.intakePerSec;



const eg=e.div.ladder.length-1;
const tb=e.div.stepFraction.flipBlock>=1;

const eL=e.fx.attnGain;
const eD=e.fx.attnRadPerS;
const tw=n.camera.portrait.pos[2];




const m=n.idleGateSink||null;
const ed=m&&m.z0Pad>=0?m.z0Pad:0.5;
const eV=m&&m.rate>0?m.rate:2;
const eY=e.panel.bottom+e.panel.h+e.glyph.badgeLift+e.glyph.icon*0.5;


const B=0,h=1,C=2,s=3,F=4,D=5,l=6,R=7;


const Y=['+','-','x','/','item','sprint','wall','max'];
const M=['single','pair','triple'];
const A=0,x=1,K=2,J=3,ea=4;
const eB=['far','armed','locked','passed','missed'];

const eu=0,eh=1,o=2,d=3,c=4,eW=5,eK=6,eX=7;
const k=['plus','mult','minus','div','zero','item','sprint','wall'];
const tk=8,tx=16;


const em=10,eJ=11,en=12,eb=13,W=14,ev=15,ey=16;
const ew=p.atlas.rows[0].concat(p.atlas.rows[1]);
const v=ew.length;




const L={eventId:0,layout:'pair',z:-0,hint:null};
const H={gate:null,eventId:0,laneIndex:0,laneCount:0};
const U={gate:null,value:0,prev:-0,weight:-0,x:-0,y:-0,z:-0};
const j={gate:null};
const er={gate:null,mult:0};
const ei={gate:null,lane:0};
const N={op:'+',value:0,wouldBe:-0};
const z={gate:null,op:'+',value:0,before:0,after:0,x:-0,z:-0,other:null};
const Z={amount:-0,x:-0,y:-0,z:-0,source:'gate'};
const ek=[[],[null],[null,null],[null,null,null]];
const i={id:0,layout:'pair',z:-0,lanes:ek[0]};

const ex=[];
for(let i=0;i<e.eventPool;i++){
const a=[[],[null],[null,null],[null,null,null]];
ex.push({id:0,layout:'pair',z:-0,lanes:a[0],_byCount:a});
}
const a={u0:-0,v0:-0,u1:-0,v1:-0,advance:-0};
const q=new Float32Array(3);
const f=new Color();


function eQ(){
return{id:0,op:'+',value:0,base:0,mult:1,x:0,z:0,lane:0,layout:'pair',state:'far',
maxed:false,flipped:false,item:null,hintOnHit:null,hintOnPass:null,hintIfOtherBetter:null};
}






const t=new Float64Array(6);


function T(f,g){
const s=g*16;
f[s]=t[3];f[s+1]=0;f[s+2]=0;f[s+3]=0;
f[s+4]=0;f[s+5]=t[4];f[s+6]=0;f[s+7]=0;
f[s+8]=0;f[s+9]=0;f[s+10]=t[5];f[s+11]=0;
f[s+12]=t[0];f[s+13]=t[1];f[s+14]=t[2];f[s+15]=1;
}






function eZ(){}





function w(t){
const r={start:0,count:0};
t._grRange=r;
t.updateRanges.length=0;
t.updateRanges.push(r);
t.clearUpdateRanges=eZ;
return t;
}


function b(a,r){
const t=a._grRange;
t.start=0;
t.count=r;
a.version++;
}






function es(a,g){
const t=a[g];
return t>=0?Math.floor(t+r):-Math.ceil(-t-r);
}

const TU=new Float64Array(1);
const ej=new Float64Array(1);
const $=new Float64Array(4);
const S=new Float64Array(1);
const G=new Float64Array(1);









const eq=`
attribute vec4 iUv; attribute vec3 iColor;
varying vec2 vUv; varying vec3 vColor; varying float vFogDepth;
void main() {
vUv = vec2(mix(iUv.x, iUv.z, uv.x), mix(iUv.y, iUv.w, uv.y));
vColor = iColor;
#ifdef USE_INSTANCING
vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
#else
vec4 mv = modelViewMatrix * vec4(position, 1.0);
#endif
vFogDepth = -mv.z;
gl_Position = projectionMatrix * mv;
}`;
const e$=`
uniform sampler2D uMap; uniform float uHasMap;
uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;
varying vec2 vUv; varying vec3 vColor; varying float vFogDepth;
void main() {
vec4 t = uHasMap > 0.5 ? texture2D(uMap, vUv) : vec4(1.0, 1.0, 1.0, 0.85);


float k = clamp(max(vColor.r, max(vColor.g, vColor.b)), 0.0, 1.0);
float a = t.a * k;
if (a < 0.02) discard;
vec3 rgb = t.rgb * vColor;
rgb = mix(rgb, fogColor * a, smoothstep(fogNear, fogFar, vFogDepth));
gl_FragColor = vec4(rgb, a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;






function ez(r,a,f=false){
const t=new ShaderMaterial({
vertexShader:a==='iUv'?eq:eq.split('iUv').join(a),fragmentShader:e$,
uniforms:{
uMap:{value:r||null},uHasMap:{value:r?1:0},
fogColor:{value:new Color()},fogNear:{value:el},fogFar:{value:el+1},
},


transparent:true,premultipliedAlpha:true,depthWrite:false,side:ee,toneMapped:!!f,fog:true,
});
t.forceSinglePass=true;
return t;
}

export class Gates{
constructor(g){
this.ctx=g;
this._inited=false;
}




init(){
const a=this.ctx;
const N=Q,E=O;


this._op=new Uint8Array(N);
this._valueF=new Float32Array(N);
this._base=new Int32Array(N);
this._cap=new Float32Array(N);
this._flipCap=new Float32Array(N);
this._stepCost=new Float32Array(N);
this._baseMult=new Int32Array(N);
this._mult=new Int32Array(N);
this._hits=new Float32Array(N);
this._intake=new Float32Array(N);
this._state=new Uint8Array(N);
this._x=new Float64Array(N);
this._z=new Float64Array(N);
this._lane=new Uint8Array(N);
this._layout=new Uint8Array(N);
this._eventSlot=new Int32Array(N);
this._item=new Array(N).fill(null);
this._maxed=new Uint8Array(N);
this._flipped=new Uint8Array(N);
this._popTime=new Float32Array(N);
this._flashTime=new Float32Array(N);
this._recentHits=new Float32Array(N);
this._stepTime=new Float32Array(N);
this._flipTime=new Float32Array(N);
this._maxTime=new Float32Array(N);
this._armTime=new Float32Array(N);
this._divStage=new Int8Array(N);
this._decorative=new Uint8Array(N);
this._generation=new Uint32Array(N).fill(1);
this._live=new Uint8Array(N);
this._maxCoinAcc=new Float32Array(N);
this._maxCoinPaid=new Int32Array(N);
this._glowPhase=new Float32Array(N);
this._curType=new Int8Array(N);
this._rampFromType=new Int8Array(N);
this._rampStart=new Float32Array(N);
this._hintOnHit=new Array(N).fill(null);
this._hintOnPass=new Array(N).fill(null);
this._hintIfOtherBetter=new Array(N).fill(null);

this._wAcc=new Float32Array(N);
this._rate=new Float32Array(N);

this._liveSlots=new Int32Array(N);
this._livePos=new Int32Array(N).fill(-1);
this._liveCount=0;

this._glyphIdx=new Uint8Array(N*ef);
this._hasOp=new Uint8Array(N);
this._textCount=new Uint8Array(N);
this._glyphCountOf=new Uint8Array(N);
this._digitH=new Float32Array(N);
this._opH=new Float32Array(N);
this._textW=new Float32Array(N);
this._textDx=new Float32Array(N);
this._iconDx=new Float32Array(N);
this._glyphScale=1;
this._hasBadge=new Uint8Array(N);
this._textDirty=new Uint8Array(N);
this._textFade=new Float32Array(N).fill(1);
this._fadeT=0.5;this._fadeT=0;
this._cam=null;
this._iconUV=new Float32Array(N*4);
this._hasIcon=new Uint8Array(N);
this._views=new Array(N);
for(let i=0;i<N;i++)this._views[i]=eQ();


this._evLayout=new Uint8Array(E);
this._evLaneCount=new Uint8Array(E);
this._evGates=new Int32Array(E*3).fill(-1);
this._evResolved=new Uint8Array(E);
this._evDecal=new Int32Array(E).fill(-1);
this._evDecalLane=new Int8Array(E).fill(-1);
this._evDecalType=new Int8Array(E).fill(-1);
this._evLockedLane=new Int8Array(E).fill(-1);
this._evDecorative=new Uint8Array(E);
this._evAttnUntil=new Float64Array(E);
this._evGen=new Uint32Array(E).fill(1);
this._evLive=new Uint8Array(E);
this._evLiveSlots=new Int32Array(E);
this._evLivePos=new Int32Array(E).fill(-1);
this._evLiveCount=0;


this._laneCenters={
single:Float32Array.from(n.laneCenters.single),
pair:Float32Array.from(n.laneCenters.pair),
triple:Float32Array.from(n.laneCenters.triple),
};

this._laneTables=[n.laneCenters.single,n.laneCenters.pair,n.laneCenters.triple];
this._laneWidths=[n.laneWidth.single,n.laneWidth.pair,n.laneWidth.triple];


this._tintRGB=new Float32Array(k.length*3);
this._tintHex=new Int32Array(k.length);
for(let i=0;i<k.length;i++){
const a=e.colors[k[i]].tint;
this._tintHex[i]=a;
f.setHex(a);
this._tintRGB[i*3]=f.r;this._tintRGB[i*3+1]=f.g;this._tintRGB[i*3+2]=f.b;
}
f.setHex(e.colors.max);
this._maxRGB=new Float32Array([f.r,f.g,f.b]);
f.setHex(P.glyph.fill);
this._glyphRGB=new Float32Array([f.r,f.g,f.b]);


this._glyphUV=new Float32Array(v*4);
this._glyphAdv=new Float32Array(v);
this._glyphAspect=new Float32Array(v);
this._buildGlyphCache();


this._buildMeshes();

this._fx=a.fx||null;
this._inited=true;
this._primeRender();
return this;
}









_primeRender(){
const i=this.ctx.time;
const k=i&&i.elapsed>0?i.elapsed:0;
const a=[
this.spawnEvent({layout:'pair',z:-30.37,decorative:true,lanes:[{op:'+',value:12,cap:48},{op:'x',value:2,step:13.5}]}),
this.spawnEvent({layout:'triple',z:-20.61,decorative:true,lanes:[{op:'-',value:7},{op:'/',value:3,step:8.5},{op:'item',item:'weapon.shotgun'}]}),
this.spawnEvent({layout:'single',z:-11.13,decorative:true,lanes:[{op:'max',value:640,cap:670}]}),
];
if(a[0]<0||a[1]<0||a[2]<0){this.reset();return;}
const m=e.div.ladder.length-1;
const r=i&&typeof i.theatre==='number'?i.theatre:0;
for(let n=0;n<3;n++){


for(let i=0;i<a.length;i++)this._evAttnUntil[a[i]&0xFFF]=n<2?r+6e4:0;
for(let i=0;i<this._liveCount;i++){
const g=this._liveSlots[i];
const t=this._op[g];
this._rate[g]=n<2?37.5:0.25;
this._state[g]=n===0?x:(n===1?K:(i%2===0?J:A));
const a=n<2?1:0;
this._flashTime[g]=a?k-0.031:I;
this._popTime[g]=a?k-0.023:I;
this._flipTime[g]=a?k-0.057:I;
this._stepTime[g]=a?k-0.071:I;
this._maxTime[g]=a?k-0.049:I;
this._rampStart[g]=n===0?k-0.13:(n===1?k-0.31:I);
this._rampFromType[g]=n===0?o:d;
this._recentHits[g]=2.37;
this._hits[g]=3.71;
if(t===B&&n>0){this._maxed[g]=1;this._valueF[g]=this._cap[g];this._textDirty[g]=1;}
if(t===C&&n===1){this._mult[g]=this._cap[g]>0?this._cap[g]:this._mult[g];this._textDirty[g]=1;}
if(t===s){this._divStage[g]=n===0?0:m;if(n===2){this._flipped[g]=1;this._mult[g]=2;}this._textDirty[g]=1;}
if(t===h&&n>0){this._flipped[g]=1;this._valueF[g]=3.5;this._textDirty[g]=1;}
this._updateTint(g);
}


for(let i=0;i<4;i++){this.render(0.37);this.render(0.81);}
}

const t=$,j={gate:null,t:0.5,x:0.5,y:0.5,z:0.5};
for(let i=0;i<this._liveCount;i++){const g=this._liveSlots[i];this._decorative[g]=0;this._state[g]=x;}
for(let i=0;i<12;i++){
t[0]=-2.03;t[1]=-0.5;t[2]=-1.91;t[3]=-45.5;this.hitTestSeg(t,j);
t[0]=0.07;t[1]=-0.5;t[2]=0.07;t[3]=-45.5;this.hitTestSeg(t,j);
t[0]=7.5;t[1]=-0.5;t[2]=7.9;t[3]=-45.5;this.hitTestSeg(t,j);
}
j.gate=null;
this.reset();
}


_buildGlyphCache(){
const t=this.ctx.render&&this.ctx.render.textures;
const n=p.textures.digitAtlas[0],I=p.textures.digitAtlas[1];
const i=p.atlas.cell[0],s=p.atlas.cell[1],r=p.atlas.insetPx;
for(let g=0;g<v;g++){
const e=ew[g];
let c=false;
if(t&&typeof t.glyphUV==='function'){
try{
t.glyphUV(e,a);
c=Number.isFinite(a.u0)&&Number.isFinite(a.advance)&&a.advance>0&&a.u1>a.u0;
}catch(_){c=false;}
}
if(!c){

const c=g<10?0:1,l=g<10?g:g-10;
a.u0=(l*i+r)/n;
a.u1=((l+1)*i-r)/n;
a.v1=1-(c*s+r)/I;
a.v0=1-((c+1)*s-r)/I;
const t=p.atlas.advance;
a.advance=g<10?t.digit:(t[e]!==undefined?t[e]:t.digit);
}
this._glyphUV[g*4]=a.u0;this._glyphUV[g*4+1]=a.v0;
this._glyphUV[g*4+2]=a.u1;this._glyphUV[g*4+3]=a.v1;
this._glyphAdv[g]=a.advance;
const d=Math.abs(a.u1-a.u0)*n,o=Math.abs(a.v1-a.v0)*I;
this._glyphAspect[g]=o>0?d/o:(i-2*r)/(s-2*r);
}
}


_buildMeshes(){
const z=this.ctx;
const m=z.render||null;
const A=z.models||null;
const i=m&&m.materials?m.materials:null;
const t=m&&m.textures?m.textures:null;
const n=A&&A.geo?A.geo:null;
const N=Q;
this._ownGeos=[];
this._ownMats=[];


const s=n&&n.gateFrame?n.gateFrame.clone():this._fallbackFrameGeo();
this._ownGeos.push(s);
this._iFrame=w(new _(new Float32Array(N*4),4).setUsage(g));
s.setAttribute('iFrame',this._iFrame);
let r=null;
if(i&&typeof i.gateFrame==='function'){try{r=i.gateFrame();}catch(_){r=null;}}
if(!r){
r=new MeshStandardMaterial({
color:e.colors.plus.frame,emissive:e.colors.plus.frame,emissiveIntensity:p.gateFrameEmissive*ep,
roughness:P.material.metal.roughness,metalness:P.material.metal.metalness,
});
this._ownMats.push(r);
}
this.frames=this._makeInstanced(s,r,N,0);


const f=n&&n.gatePanel?n.gatePanel.clone():new X(e.panel.w,e.panel.h);
this._ownGeos.push(f);
this._iPanel=w(new _(new Float32Array(N*4),4).setUsage(g));
this._iScale=w(new _(new Float32Array(N).fill(1),1).setUsage(g));
f.setAttribute('iPanel',this._iPanel);
f.setAttribute('iScale',this._iScale);
let k=null;
if(i&&typeof i.gatePanel==='function'){try{k=i.gatePanel();}catch(_){k=null;}}

if(!k){
k=new MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:e.panel.opacity,side:ee,depthWrite:false});
this._ownMats.push(k);
this._panelFallbackColor=w(new _(new Float32Array(N*3),3).setUsage(g));
}else{
this._panelFallbackColor=null;
}
this.panels=this._makeInstanced(f,k,N,2);
if(this._panelFallbackColor)this.panels.instanceColor=this._panelFallbackColor;


const d=new X(1,1);
this._ownGeos.push(d);
const o=new MeshBasicMaterial({
color:0xFFFFFF,transparent:true,blending:AdditiveBlending,depthWrite:false,toneMapped:false,side:ee,fog:false,
});


o.forceSinglePass=true;
if(t&&t.glow)o.map=t.glow;
this._ownMats.push(o);
this.glows=this._makeInstanced(d,o,N,1);
this.glows.instanceColor=w(new _(new Float32Array(N*3),3).setUsage(g));


const b=new X(1,1);
this._ownGeos.push(b);
this._iGlyph=w(new _(new Float32Array(E*4),4).setUsage(g));
this._iPopTime=new _(new Float32Array(E).fill(eT),1);
this._iColor=w(new _(new Float32Array(E*3),3).setUsage(g));
b.setAttribute('iGlyph',this._iGlyph);
b.setAttribute('iPopTime',this._iPopTime);
b.setAttribute('iColor',this._iColor);
let c=null;
if(i&&typeof i.glyph==='function'){
try{
const t=i.glyph(false);
if(t&&t.isShaderMaterial&&t.uniforms){



c=t.clone();
const k=Object.keys(t.uniforms);
for(let i=0;i<k.length;i++){
const a=k[i];
c.uniforms[a]=a==='uBillboard'?{value:0}:t.uniforms[a];
}
this._ownMats.push(c);
}else if(t){
c=t;
}
}catch(_){c=null;}
}
if(!c){
c=ez(t&&t.digitAtlas?t.digitAtlas:null,'iGlyph');
this._ownMats.push(c);
}
this.glyphs=this._makeInstanced(b,c,E,3);


const u=new X(1,1);
this._ownGeos.push(u);
this._iIconUV=w(new _(new Float32Array(N*4),4).setUsage(g));
this._iIconColor=w(new _(new Float32Array(N*3),3).setUsage(g));
u.setAttribute('iUv',this._iIconUV);
u.setAttribute('iColor',this._iIconColor);
const h=ez(t&&t.icons?t.icons:null,'iUv',true);
this._ownMats.push(h);
this.icons=this._makeInstanced(u,h,N,3);
this._iconUVOk=!!(t&&typeof t.iconUV==='function');

const a=m&&m.scene?m.scene:null;
this._scene=a;
if(a){a.add(this.frames);a.add(this.glows);a.add(this.panels);a.add(this.glyphs);a.add(this.icons);}
}

_makeInstanced(a,c,s,r){
const t=new InstancedMesh(a,c,s);
w(t.instanceMatrix.setUsage(g));
t.count=0;
t.visible=false;
t.frustumCulled=false;
t.castShadow=false;
t.receiveShadow=false;
t.matrixAutoUpdate=false;
t.renderOrder=r;
t.name='gates';
return t;
}


_fallbackFrameGeo(){
const n=e.frame;
const t=new y(n.postW,n.postH,n.postW).translate(-(n.barW/2-n.postW/2),n.postH/2,0);
const a=new y(n.postW,n.postH,n.postW).translate(n.barW/2-n.postW/2,n.postH/2,0);
const f=new y(n.barW,n.postW,n.postW).translate(0,n.postH+n.postW/2,0);
const i=mergeGeometries([t,a,f],false);
if(i){t.dispose();a.dispose();f.dispose();return i;}
a.dispose();f.dispose();
return t;
}




_gateId(e){return((this._generation[e]<<12)|e)>>>0;}
_eventId(e){return((this._evGen[e]<<12)|e)>>>0;}


_gateSlot(t){
if(t!==null&&typeof t==='object')t=t.id;
if(typeof t!=='number'||t<0)return-1;
const g=t&0xFFF;
if(g>=Q||!this._live[g])return-1;
if((t>>>12)!==this._generation[g])return-1;
return g;
}



_stepNeed(g){
if(this._op[g]===C||this._op[g]===l){
const e=this._baseMult[g]>0?this._baseMult[g]:1;
return Math.max(1,Math.round(this._stepCost[g]*this._mult[g]/e));
}
const a=e.div.ladder.length-1;
const k=this._stepCost[g]>0?this._stepCost[g]:1;
return this._divStage[g]>=a?k*e.div.flipStepMult:k;
}


_stepNeedTo(g){
if(this._op[g]===C||this._op[g]===l){
const e=this._baseMult[g]>0?this._baseMult[g]:1;
S[0]=Math.max(1,Math.round(this._stepCost[g]*this._mult[g]/e));
return;
}
const k=this._stepCost[g]>0?this._stepCost[g]:1;
S[0]=this._divStage[g]>=e.div.ladder.length-1?k*e.div.flipStepMult:k;
}


_displayValue(g){
const t=this._op[g];
if(t===B||t===h||t===D||t===R)return es(this._valueF,g);
if(t===C||t===l)return this._mult[g];
if(t===s)return this._flipped[g]?this._mult[g]:e.div.ladder[this._divStage[g]];
return 0;
}


_typeIdx(g){
const t=this._op[g];
if(t===R)return c;
if(t===F)return eW;
if(t===D)return eK;
if(t===l)return eX;
if(t===B)return eu;
if(t===C)return eh;
if(t===h){
if(!this._flipped[g])return o;
return es(this._valueF,g)<=0?c:eu;
}
if(this._flipped[g])return eh;
return e.div.ladder[this._divStage[g]]<=1?c:d;
}


_updateTint(g){
const t=this._typeIdx(g);
if(t===this._curType[g])return;
this._rampFromType[g]=this._curType[g];
this._curType[g]=t;
this._rampStart[g]=this.ctx.time?this.ctx.time.elapsed:0;
}





_currentRGB(g){
const e=TU[0];
const a=this._tintRGB;
const i=this._curType[g]*3;
const t=c*3;


const n=e>0.5?1:0;
const s=e<=0?i:(n===1?t:this._rampFromType[g]*3);
const b=e<=0?i:(n===1?i:t);
const m=e*2-n;
q[0]=a[s]+(a[b]-a[s])*m;
q[1]=a[s+1]+(a[b+1]-a[s+1])*m;
q[2]=a[s+2]+(a[b+2]-a[s+2])*m;
return q;
}


_syncView(g){
const t=this._views[g];
t.id=this._gateId(g);
t.op=Y[this._op[g]];
t.value=this._displayValue(g);
t.base=this._base[g];
t.mult=this._op[g]===C||(this._op[g]===s&&this._flipped[g])?this._mult[g]:1;
t.x=this._x[g];
t.z=this._z[g];
t.lane=this._lane[g];
t.layout=M[this._layout[g]];
t.state=eB[this._state[g]];
t.maxed=this._maxed[g]===1;
t.flipped=this._flipped[g]===1;
t.item=this._item[g];
t.hintOnHit=this._hintOnHit[g];
t.hintOnPass=this._hintOnPass[g];
t.hintIfOtherBetter=this._hintIfOtherBetter[g];
return t;
}





laneCenters(g){
const a=this._laneCenters[g];
return a||this._laneCenters.pair;
}








pulseEvent(a,g){
if(!this._inited)return false;
const t=a!==null&&typeof a==='object'?a.eventId:a;
if(typeof t!=='number'||!(t>=0))return false;
const e=t&0xFFF;
if(e>=O||!this._evLive[e]||(t>>>12)!==this._evGen[e]||this._evResolved[e]||this._evDecorative[e])return false;
const i=this.ctx.time;
const r=i&&typeof i.theatre==='number'?i.theatre:0;
this._evAttnUntil[e]=Number.isFinite(g)&&g>0?r+g*1000:0;
return true;
}






get activeEvent(){
let g=-1,t=-Infinity;
for(let i=0;i<this._evLiveCount;i++){
const e=this._evLiveSlots[i];
if(this._evResolved[e]||this._evDecorative[e])continue;
const z=this._evGates[e*3];
if(z<0)continue;
const k=this._z[z];
if(k>t){t=k;g=e;}
}
if(g<0)return null;
const r=this._evLaneCount[g];
const c=ek[r];
i.id=this._eventId(g);
i.layout=M[this._evLayout[g]];
i.z=t;
for(let l=0;l<r;l++)c[l]=this._syncView(this._evGates[g*3+l]);
i.lanes=c;
return i;
}



liveEvents(a,w){
let o=0;
for(let i=0;i<this._evLiveCount;i++){
const e=this._evLiveSlots[i];
if(this._evResolved[e]||this._evDecorative[e])continue;
const z=this._evGates[e*3];
if(z<0)continue;
const s=this._z[z];
let g=o;
if(o<w)o++;
else if(!(w>0)||a[w-1].z>=s)continue;
else g=w-1;
const t=ex[i];
const r=this._evLaneCount[e];
const c=t._byCount[r];
for(let l=0;l<r;l++)c[l]=this._syncView(this._evGates[e*3+l]);
t.id=this._eventId(e);t.layout=M[this._evLayout[e]];t.z=s;t.lanes=c;
for(;g>0&&a[g-1].z<s;g--)a[g]=a[g-1];
a[g]=t;
}
return o;
}









hitTestSegment(t,a,O,I,g){
$[0]=t;$[1]=a;$[2]=O;$[3]=I;
return this.hitTestSeg($,g);
}





hitTestSeg(O,N){
if(this._liveCount===0)return false;
const p=O[0],d=O[1],h=O[2],m=O[3];
let t=Infinity,a=-1;
const b=h-p,l=m-d;
const Q=e.panel.depth*0.5;
for(let i=0;i<this._liveCount;i++){
const g=this._liveSlots[i];
const A=this._state[g];
if(A!==x&&A!==K)continue;
if(this._decorative[g]||this._op[g]===F)continue;
const e=this._z[g];
if(e>=n.gateStopZ)continue;
const m=(this._laneWidths[this._layout[g]]-eE)*0.5;
const z=this._x[g]-m,y=this._x[g]+m;
const s=e-Q,o=e+Q;

let k=0,w=1;
if(b>-r&&b<r){
if(p<z||p>y)continue;
}else{
const r=1/b;
let t=(z-p)*r,n=(y-p)*r;
if(t>n){const s=t;t=n;n=s;}
if(t>k)k=t;
if(n<w)w=n;
if(k>w)continue;
}
if(l>-r&&l<r){
if(d<s||d>o)continue;
}else{
const r=1/l;
let t=(s-d)*r,n=(o-d)*r;
if(t>n){const s=t;t=n;n=s;}
if(t>k)k=t;
if(n<w)w=n;
if(k>w)continue;
}
if(k<t){t=k;a=g;}
}
if(a<0)return false;
N.gate=this._syncView(a);
N.t=t;
N.x=p+b*t;
N.y=FIRE.bullet.y;
N.z=d+l*t;
return true;
}









spawnEvent(t){
const f=t&&t.lanes;
const r=f?f.length:0;
const w=t&&t.layout==='single'?0:(t&&t.layout==='triple'?2:1);
if(r<1||r>3||this._evLiveCount>=O||this._liveCount+r>Q){
this._drop('gates');
return-1;
}
let a=-1;
for(let i=0;i<O;i++)if(!this._evLive[i]){a=i;break;}
if(a<0){this._drop('gates');return-1;}
const d=t.z!==undefined&&t.z!==null?t.z:n.spawnZ;
const c=t.decorative===true;
const k=this._laneTables[w];
const z=this.ctx.rngFx,p=this.ctx.hard;

this._evLive[a]=1;
this._evLayout[a]=w;
this._evLaneCount[a]=r;
this._evResolved[a]=0;
this._evDecal[a]=-1;
this._evDecalLane[a]=-1;
this._evDecalType[a]=-1;
this._evLockedLane[a]=-1;
this._evDecorative[a]=c?1:0;
this._evAttnUntil[a]=0;
this._evLivePos[a]=this._evLiveCount;
this._evLiveSlots[this._evLiveCount++]=a;

for(let i=0;i<r;i++){
const n=f[i];
let g=-1;
for(let i=0;i<Q;i++)if(!this._live[i]){g=i;break;}

this._live[g]=1;
this._livePos[g]=this._liveCount;
this._liveSlots[this._liveCount++]=g;
this._evGates[a*3+i]=g;

const m=n.op;
const H=m==='+'?B:m==='-'?h:m==='x'?C:m==='/'?s
:m==='sprint'?D:m==='wall'?l:m==='max'?R:F;
const r=n.value!==undefined&&n.value!==null?+n.value:0;
const t=Math.abs(Math.round(r));
this._op[g]=H;
this._base[g]=t;
this._state[g]=A;
this._x[g]=k[i<k.length?i:k.length-1];
this._z[g]=d;
this._lane[g]=i;
this._layout[g]=w;
this._eventSlot[g]=a;
this._item[g]=H===F?(n.item||null):null;
this._maxed[g]=0;
this._flipped[g]=0;
this._hits[g]=0;
this._intake[g]=et;
this._popTime[g]=I;
this._flashTime[g]=I;
this._recentHits[g]=0;
this._wAcc[g]=0;
this._rate[g]=0;
this._stepTime[g]=I;
this._flipTime[g]=I;
this._maxTime[g]=I;
this._armTime[g]=I;
this._rampStart[g]=I;
this._decorative[g]=c?1:0;
this._maxCoinAcc[g]=0;
this._maxCoinPaid[g]=0;
this._glowPhase[g]=z?z.range(0,Math.PI*2):0;
this._hintOnHit[g]=n.hintOnHit||null;
this._hintOnPass[g]=n.hintOnPass||null;
this._hintIfOtherBetter[g]=n.hintIfOtherBetter||null;
this._textDirty[g]=1;
this._textFade[g]=1;
this._hasIcon[g]=0;



if(H===B||H===R){
this._valueF[g]=t;
this._cap[g]=n.cap>0?n.cap:Math.max(e.plus.capMin,e.plus.capMult*t);
if(H===B&&p&&p.fill>1)this._cap[g]=Math.min(this._cap[g],Math.max(e.plus.capMin,Math.round(p.fill*t)));
this._flipCap[g]=0;this._stepCost[g]=0;this._mult[g]=1;this._baseMult[g]=1;this._divStage[g]=0;
}else if(H===h){
this._valueF[g]=-t;
this._flipCap[g]=n.flipCap>0?n.flipCap:t;
this._cap[g]=this._flipCap[g];this._stepCost[g]=0;this._mult[g]=1;this._baseMult[g]=1;this._divStage[g]=0;
}else if(H===C){
const m=t>=1?t:e.mult.base;
this._mult[g]=m;this._baseMult[g]=m;this._base[g]=m;
this._cap[g]=n.cap>0?n.cap:e.mult.cap;
this._stepCost[g]=n.step>0?n.step:e.mult.stepMin*m;
if(p&&p.step>1)this._stepCost[g]=Math.round(this._stepCost[g]*p.step);
this._valueF[g]=m;this._flipCap[g]=0;this._divStage[g]=0;
}else if(H===s){
const a=e.div.ladder;
let r=0;
for(let i=0;i<a.length;i++)if(a[i]===t){r=i;break;}
this._divStage[g]=r;
this._base[g]=a[r];
this._mult[g]=1;this._baseMult[g]=1;
this._cap[g]=n.cap>0?n.cap:e.div.flipTo;
this._stepCost[g]=n.step>0?n.step:e.div.stepMin;
this._valueF[g]=a[r];this._flipCap[g]=0;
}else if(H===D){

this._valueF[g]=t;this._cap[g]=n.cap>t?n.cap:2*t;this._stepCost[g]=n.step>0?n.step:10;
this._flipCap[g]=0;this._mult[g]=1;this._baseMult[g]=1;this._divStage[g]=0;
}else if(H===l){

const m=t>=1?t:1;
this._mult[g]=m;this._baseMult[g]=m;this._base[g]=m;this._cap[g]=n.cap>m?n.cap:m+1;
this._stepCost[g]=n.step>0?n.step:20;this._valueF[g]=m;this._flipCap[g]=0;this._divStage[g]=0;
}else{
this._valueF[g]=0;this._cap[g]=0;this._flipCap[g]=0;this._stepCost[g]=0;this._mult[g]=1;this._baseMult[g]=1;this._divStage[g]=0;
}

this._curType[g]=this._typeIdx(g);
this._rampFromType[g]=this._curType[g];
}

const g=this._eventId(a);
if(!c){
const p=this.ctx;
const i=p.events;

if(t.hint&&p.level&&typeof p.level.showHint==='function')p.level.showHint(t.hint);
if(i){
L.eventId=g;L.layout=M[w];L.z=d;L.hint=t.hint||null;
i.emit('gate:event',L);
for(let l=0;l<r;l++){
H.gate=this._syncView(this._evGates[a*3+l]);H.eventId=g;H.laneIndex=l;H.laneCount=r;
i.emit('gate:spawn',H);
}
}
}
return g;
}

_drop(g){
const t=this.ctx.debug;
if(t&&t.dropped)t.dropped[g]=(t.dropped[g]|0)+1;
}











applyHit(u,N,c,O,b){
const g=this._gateSlot(u);
if(g<0)return;
const A=this._state[g];
if(A!==x&&A!==K)return;
if(this._z[g]>=n.gateStopZ)return;
if(this._decorative[g]||this._op[g]===F)return;
if(!(N>0))return;
const I=this.ctx.time?this.ctx.time.elapsed:0;


const d=Math.min(N,this._intake[g]);
if(d<=r){

this._popTime[g]=I;
this._recentHits[g]+=1;
if(I-this._flashTime[g]>=e.fx.flashRetrigger)this._flashTime[g]=I;
return;
}
this._intake[g]-=d;
this._wAcc[g]+=d;

const a=this._displayValue(g);
const t=this._op[g];
const m=e.plus.coinPerHit;
let z=false,f=false,w=0;

if(t===B||t===D||t===R){
if(this._maxed[g]){
this._maxCoinAcc[g]+=d*m;
}else{
this._valueF[g]+=t===D?d/this._stepCost[g]:d;
const a=this._cap[g];
if(this._valueF[g]>=a-r){
if(t!==R){
this._maxCoinAcc[g]+=(this._valueF[g]-a)*m;
z=true;
}
this._valueF[g]=a;
}
}
}else if(t===h){


this._valueF[g]+=d;
if(!this._flipped[g]&&this._valueF[g]>=-r){
if(this._valueF[g]<0)this._valueF[g]=0;
f=true;
}
const t=this._flipCap[g];
if((this._flipped[g]||f)&&this._valueF[g]>t)this._valueF[g]=t;
}else if(t===C||t===l){
if(this._mult[g]<this._cap[g]){
this._hits[g]+=d;
let a=this._stepNeed(g);
while(this._hits[g]>=a-r&&this._mult[g]<this._cap[g]){
this._hits[g]-=a;
this._mult[g]+=1;
w++;
a=this._stepNeed(g);
}
if(this._mult[g]>=this._cap[g]){this._hits[g]=0;if(t===l&&!this._maxed[g])z=true;}
}
}else if(t===s){
if(!this._flipped[g]){
const a=e.div.ladder.length-1;
this._hits[g]+=d;
for(;;){
const t=this._stepNeed(g);
if(this._hits[g]<t-r)break;
this._hits[g]-=t;
if(this._divStage[g]<a){
this._divStage[g]+=1;
w++;
}else{
this._mult[g]=this._cap[g]>0?this._cap[g]:e.div.flipTo;
this._hits[g]=0;
f=true;
break;
}
}
}
}

if(f){this._flipped[g]=1;this._flipTime[g]=I;}
if(z){this._maxed[g]=1;this._maxTime[g]=I;}
if(w>0)this._stepTime[g]=I;
this._popTime[g]=I;
this._recentHits[g]+=1;


if(I-this._flashTime[g]>=e.fx.flashRetrigger)this._flashTime[g]=I;
this._updateTint(g);

const p=this._displayValue(g);
if(p!==a||f||z||w>0)this._textDirty[g]=1;

const i=this.ctx.events;
if(!i)return;
const k=this._syncView(g);
U.gate=k;U.value=p;U.prev=a;U.weight=d;U.x=c;U.y=O;U.z=b;
i.emit('gate:hit',U);
if(w>0){


er.gate=k;
er.mult=t===C||t===l?this._mult[g]:e.div.ladder[this._divStage[g]];
i.emit('gate:step',er);
}
if(f){j.gate=k;i.emit('gate:flip',j);}
if(z){j.gate=k;i.emit('gate:max',j);}

if(this._maxCoinAcc[g]>=1-r&&this._maxCoinPaid[g]<e.plus.maxCoins){
let t=Math.floor(this._maxCoinAcc[g]+r);
const n=e.plus.maxCoins-this._maxCoinPaid[g];
if(t>n)t=n;
this._maxCoinAcc[g]-=t;
this._maxCoinPaid[g]+=t;
if(t>0){
Z.amount=t;Z.x=c;Z.y=O;Z.z=b;Z.source='max';
i.emit('coin:pickup',Z);
}
}
}




step(M){
const a=this.ctx;
const p=a.world;
const g=p?p.roadSpeed:0;
const s=g*M;
const f=p&&p.despawnZ>0?p.despawnZ:n.despawnZ;
const t=a.squad||null;




const c=a.input||null;
ej[0]=c?c.targetX:(t?t.x:(p?p.squadX:0));
const z=this._fx||(this._fx=a.fx||null);
const i=a.events;
const I=a.time?a.time.elapsed:0;
const m=e.intakePerSec*M;
const d=Math.exp(-M/eo);

const r=M>0?1-Math.exp(-M/eA):0;
const v=M>0?1/M:0;


for(let i=0;i<this._liveCount;i++){
const g=this._liveSlots[i];
this._z[g]+=s;
const t=this._intake[g]+m;
this._intake[g]=t>et?et:t;
this._recentHits[g]*=d;
this._rate[g]+=(this._wAcc[g]*v-this._rate[g])*r;
this._wAcc[g]=0;
}


for(let k=this._evLiveCount-1;k>=0;k--){
const e=this._evLiveSlots[k];
const r=this._evLaneCount[e];
const g=this._evGates[e*3];
const a=this._z[g];
const s=this._laneTables[this._evLayout[e]];

if(a>f){this._freeEvent(e);continue;}

if(this._evDecorative[e]){


if(a>=0&&this._state[g]===A)for(let l=0;l<r;l++)this._state[this._evGates[e*3+l]]=ea;
if(a>=(p?p.squadDepth:0)+ed+eY/eV)this._freeEvent(e);
continue;
}
if(this._evResolved[e])continue;


if(this._state[g]===A&&a>=n.gateArmZ){
for(let l=0;l<r;l++){const g=this._evGates[e*3+l];this._state[g]=x;this._armTime[g]=I;}
}


if(a>=n.laneDecalZ&&z){
const n=this._evLockedLane[e]>=0?this._evLockedLane[e]:this._nearestLane(s,r);
const t=this._typeIdx(this._evGates[e*3+n]);
if(this._evDecal[e]<0||n!==this._evDecalLane[e]||t!==this._evDecalType[e]){
this._removeEventDecal(e);
this._createEventDecal(e,n,s[n],a);
}else if(typeof z.moveDecal==='function'){
z.moveDecal(this._evDecal[e],s[n],a);
}
}


if(this._state[g]===x&&a>=n.gateCommitZ){
const n=this._nearestLane(s,r);
this._evLockedLane[e]=n;
for(let l=0;l<r;l++)this._state[this._evGates[e*3+l]]=K;
if(t&&typeof t.lockLane==='function')t.lockLane(s[n]);
if(i){
ei.gate=this._syncView(this._evGates[e*3+n]);ei.lane=n;
i.emit('gate:commit',ei);
}
}



if(a>=0){
if(this._squadGone())this._resolveMissAll(e);
else this._resolvePass(e,this._evLockedLane[e]>=0?this._evLockedLane[e]:this._nearestLane(s,r));
}
}
}


_squadGone(){
const p=this.ctx;
const t=p.squad;
if(t&&t.count===0)return true;
const i=p.level;
return!!(i&&i.phase==='lost');
}





_resolveMissAll(e){
const r=this._evLaneCount[e];
const i=this.ctx.events;
for(let l=0;l<r;l++)this._state[this._evGates[e*3+l]]=ea;
if(i){
for(let l=0;l<r;l++){
j.gate=this._syncView(this._evGates[e*3+l]);
i.emit('gate:miss',j);
}
}
const t=this.ctx.squad;
if(t&&typeof t.lockLane==='function')t.lockLane(null);
this._removeEventDecal(e);
this._evResolved[e]=1;
this._evLockedLane[e]=-1;
this._evAttnUntil[e]=0;
}


_nearestLane(s,r){
const a=ej[0];
let g=0,t=Infinity;
for(let l=0;l<r;l++){
const d=Math.abs(s[l]-a);
if(d<t){t=d;g=l;}
}
return g;
}

_createEventDecal(e,n,s,r){
const t=this._fx;
if(!t||typeof t.decal!=='function')return;
const g=this._evGates[e*3+n];
const i=this._typeIdx(g);

const a=t.decal('lane',s,r,this._laneWidths[this._evLayout[e]],Infinity,this._tintHex[i]);
this._evDecal[e]=typeof a==='number'&&a>=0?a:-1;
this._evDecalLane[e]=n;
this._evDecalType[e]=i;
}

_removeEventDecal(e){
if(this._evDecal[e]>=0){
const t=this._fx;
if(t&&typeof t.removeDecal==='function')t.removeDecal(this._evDecal[e]);
}
this._evDecal[e]=-1;
this._evDecalLane[e]=-1;
this._evDecalType[e]=-1;
}


_effectiveOp(g){
const t=this._op[g];
if(t===h)return this._flipped[g]?B:h;
if(t===s)return this._flipped[g]?C:s;
return t;
}


_effectiveValue(g){
const t=this._op[g];
if(t===B||t===h||t===D||t===R)return Math.abs(es(this._valueF,g));
if(t===C||t===l)return this._mult[g];
if(t===s)return this._flipped[g]?this._mult[g]:e.div.ladder[this._divStage[g]];
return 0;
}


_wouldBe(g,r){
const t=this._effectiveOp(g),a=this._effectiveValue(g);
let o=r;
if(t===B)o=r+a;
else if(t===h)o=r-a;
else if(t===C)o=r*a;
else if(t===s)o=a>0?Math.ceil(r/a):r;
else if(t===R)o=Math.min(r,a);
if(o<1)o=1;
if(o>V.countCap)o=V.countCap;
return o;
}


_passOpStr(g){
const t=this._op[g];
if(t===F||t===D||t===l)return Y[t];
if(t===s)return'/';
return Y[this._effectiveOp(g)];
}

_resolvePass(a,s){
const p=this.ctx;
const i=p.events;
const t=p.squad||null;
const r=this._evLaneCount[a];
const g=this._evGates[a*3+s];
const c=this._x[g],b=this._z[g];
const n=e.panel.bottom+e.panel.h*0.5;
let m=t?t.count:0,w=m;
const H=this._op[g];

if(H===F){
if(p.pickups&&typeof p.pickups.grantItem==='function'&&this._item[g])p.pickups.grantItem(this._item[g],c,0);
if(t&&typeof t.setInvulnerable==='function')t.setInvulnerable(V.invulnOnPass);
}else if(H===D||H===l){
if(t&&typeof t.setInvulnerable==='function')t.setInvulnerable(V.invulnOnPass);
}else if(t&&typeof t.applyGate==='function'){
const z=t.applyGate(Y[this._effectiveOp(g)],this._effectiveValue(g),c,b);
if(z){m=z.before;w=z.after;}
}
this._state[g]=J;


let k=null;
if(r>1){
let g=-1,t=-Infinity;
for(let l=0;l<r;l++){
if(l===s)continue;
const e=this._evGates[a*3+l];
const k=this._wouldBe(e,m);
if(k>t){t=k;g=e;}
}
if(g>=0){
N.op=this._passOpStr(g);
N.value=this._op[g]===F?0:this._effectiveValue(g);
N.wouldBe=t;
k=N;
}
}
for(let l=0;l<r;l++)if(l!==s)this._state[this._evGates[a*3+l]]=ea;

if(i){
z.gate=this._syncView(g);
z.op=this._passOpStr(g);
z.value=H===F?0:this._effectiveValue(g);
z.before=m;z.after=w;z.x=c;z.z=b;z.other=k;
i.emit('gate:pass',z);
Z.amount=this._maxed[g]?e.coins.max:e.coins.pass;
Z.x=c;Z.y=n;Z.z=b;Z.source='gate';
i.emit('coin:pickup',Z);
for(let l=0;l<r;l++){
if(l===s)continue;
j.gate=this._syncView(this._evGates[a*3+l]);
i.emit('gate:miss',j);
}
}

if(t&&typeof t.lockLane==='function')t.lockLane(null);
this._removeEventDecal(a);
this._evResolved[a]=1;
this._evLockedLane[a]=-1;
this._evAttnUntil[a]=0;
}

_freeGate(g){
this._live[g]=0;
this._generation[g]=(this._generation[g]+1)&0xFFFFF;
if(this._generation[g]===0)this._generation[g]=1;
this._item[g]=null;
this._hintOnHit[g]=null;this._hintOnPass[g]=null;this._hintIfOtherBetter[g]=null;
const t=this._livePos[g];
const a=this._liveCount-1;
if(t>=0){
if(t!==a){
const g=this._liveSlots[a];
this._liveSlots[t]=g;
this._livePos[g]=t;
}
this._liveCount=a;
}
this._livePos[g]=-1;
}

_freeEvent(e){
const r=this._evLaneCount[e];
if(!this._evResolved[e]&&!this._evDecorative[e]&&this._evLockedLane[e]>=0){

const t=this.ctx.squad;
if(t&&typeof t.lockLane==='function')t.lockLane(null);
}
this._removeEventDecal(e);
for(let l=0;l<r;l++){
const g=this._evGates[e*3+l];
if(g>=0&&this._live[g])this._freeGate(g);
this._evGates[e*3+l]=-1;
}
this._evLive[e]=0;
this._evLockedLane[e]=-1;
this._evAttnUntil[e]=0;
this._evGen[e]=(this._evGen[e]+1)&0xFFFFF;
if(this._evGen[e]===0)this._evGen[e]=1;
const t=this._evLivePos[e];
const a=this._evLiveCount-1;
if(t>=0){
if(t!==a){
const g=this._evLiveSlots[a];
this._evLiveSlots[t]=g;
this._evLivePos[g]=t;
}
this._evLiveCount=a;
}
this._evLivePos[e]=-1;
}









_rebuildText(g){
const s=g*ef;
const f=this._glyphIdx;
const t=this._op[g];
let r=0;
this._hasIcon[g]=0;this._hasBadge[g]=0;this._hasOp[g]=0;this._textDx[g]=0;this._iconDx[g]=0;

if(t===D||t===l){

if(this._iconUVOk){
try{
this.ctx.render.textures.iconUV(t===D?'sprint':'planks',a);
if(a.u1>a.u0){
this._iconUV[g*4]=a.u0;this._iconUV[g*4+1]=a.v0;this._iconUV[g*4+2]=a.u1;this._iconUV[g*4+3]=a.v1;
this._hasIcon[g]=1;
}
}catch(_){this._hasIcon[g]=0;}
}
let o=this._displayValue(g);
if(o>99)o=99;
const d=o>=10?2:1;
for(let k=d-1;k>=0;k--){f[s+k]=o%10;o=(o/10)|0;}
r=d;
this._textCount[g]=r;
let m=e.glyph.h3*this._glyphScale,l=this._hasIcon[g]?m*eF:0,w=0;
for(let k=0;k<r;k++)w+=this._glyphAdv[f[s+k]]*m;
const n=e.panel.w*(this._layout[g]===2?e.panel.wTriple/e.panel.w:1)*ec;
if(w+l>n&&w+l>0){const i=n/(w+l);m*=i;l*=i;w*=i;}
this._digitH[g]=m;this._opH[g]=m;this._textW[g]=w;
this._iconDx[g]=-(w+l)*0.5+l*0.5;this._textDx[g]=l*0.5;
if(this._maxed[g]){f[s+r++]=W;f[s+r++]=ev;f[s+r++]=ey;this._hasBadge[g]=1;}
}else if(t===F){

const r=this._item[g];
if(this._iconUVOk&&r){
try{
this.ctx.render.textures.iconUV(r,a);
if(a.u1>a.u0){
this._iconUV[g*4]=a.u0;this._iconUV[g*4+1]=a.v0;
this._iconUV[g*4+2]=a.u1;this._iconUV[g*4+3]=a.v1;
this._hasIcon[g]=1;
}
}catch(_){this._hasIcon[g]=0;}
}
this._textCount[g]=0;
this._digitH[g]=0;this._opH[g]=0;this._textW[g]=0;
}else{
const k=this._displayValue(g);


let a=-1;
if(t===B)a=em;
else if(t===h)a=!this._flipped[g]?eJ:(k>0?em:-1);
else if(t===C)a=en;
else if(t!==R)a=this._flipped[g]||k<=1?en:eb;
if(a>=0){f[s+r++]=a;this._hasOp[g]=1;}

let o=k<0?-k:k;
if(o>V.countCap)o=V.countCap;
const d=o>=1000?4:o>=100?3:o>=10?2:1;
for(let k=d-1;k>=0;k--){f[s+r+k]=o%10;o=(o/10)|0;}
r+=d;
this._textCount[g]=r;
let m=(d<=3||t===R?e.glyph.h3:e.glyph.h4)*this._glyphScale;


let l=(a===en||a===eb?e.glyph.opMultDiv:e.glyph.icon)*this._glyphScale;
let w=0;
for(let k=0;k<r;k++)w+=this._glyphAdv[f[s+k]]*(k===0&&this._hasOp[g]?l:m);

const n=e.panel.w*(this._layout[g]===2?e.panel.wTriple/e.panel.w:1)*(t===R?1:ec);
if(w>n&&w>0){const i=n/w;m*=i;l*=i;w=n;}
this._digitH[g]=m;this._opH[g]=l;this._textW[g]=w;
if(this._maxed[g]){f[s+r++]=W;f[s+r++]=ev;f[s+r++]=ey;this._hasBadge[g]=1;}
}
this._glyphCountOf[g]=r;
this._textDirty[g]=0;
}











render(F){
const a=this.ctx;
const v=a.time?a.time.elapsed:0;
const I=a.world?a.world.roadSpeed:0;
const tj=I*F*n.step;
const eY=(a.world?a.world.squadDepth:0)+ed;
const A=a.quality?a.quality.params:null;
const tq=A&&A.bloom==='off'?eI:eR;
const g=n.fog.near,eB=A&&A.fogFar>g?A.fogFar:n.fog.far;
const tz=1/(eB-g);
const eW=e.panel.w,eb=e.panel.h;
const Q=e.panel.bottom+eb*0.5;
const tE=e.minus.recolor;


const eK=e.panel.bottom+eb+e.glyph.badgeLift;
const m=e.glyph.pill,tT=eK-e.glyph.badgeLift+e.glyph.pillLift;
const tA=e.panel.wTriple/eW-1;
const tN=e.panel.hitFlash,tR=e.fx.emissiveFlash;
const eX=e.minus.flipFlash,tI=eC-1;
const tS=e.fx.stepPunchTime,tO=e.mult.punch-1;
const tC=e.glyph.popTime,tL=e.glyph.pop,tD=e.fx.stepGlyphPop-1;
const tU=e.fx.maxBadge.time,tH=e.fx.maxBadge.scaleFrom-1;
const tM=eN-ep,tF=1-eU;
const M=P.glyph.emissive;
const i=this._maxRGB,O=this._glyphRGB;
const gr=O[0]*M,gg=O[1]*M,gb=O[2]*M;
const mr=i[0]*M,mg=i[1]*M,mb=i[2]*M;
const V=this._glyphIdx,Y=this._glyphUV,y=this._glyphAdv,ew=this._glyphAspect;
const eJ=Math.PI*2*eS;

const tP=a.time&&typeof a.time.theatre==='number'?a.time.theatre:0;
const tG=eL*(0.5+0.5*Math.sin(v*eD));

const tV=1/Math.max(I,0.1);

const fm=this.frames.instanceMatrix.array,pm=this.panels.instanceMatrix.array,gm=this.glows.instanceMatrix.array;
const qm=this.glyphs.instanceMatrix.array,im=this.icons.instanceMatrix.array;
const Z=this._iFrame.array,q=this._iPanel.array,tY=this._iScale.array;
const ek=this.glows.instanceColor.array;
const z=this._panelFallbackColor?this._panelFallbackColor.array:null;
const f=this._iGlyph.array,$=this._iColor.array;
const X=this._iIconUV.array,ex=this._iIconColor.array;
let U=0,L=0,N=0,w=0;



let k=v-this._fadeT;
this._fadeT=v;
k=k>0&&k<0.1?k/eO:0;
let ej=false,eq=0,ez=0,eE=0,eT=0;
let _=0,j=0,ee=0,et=0,ea=0,en=0,er=0,ei=0,es=0,eo=0,ec=0,el=0;
const p=a.fx?a.fx.label:null;
const H=a.state?a.state.current:'';
if(k>0&&p&&p.hasPos&&p.width>0&&(H==='playing'||H==='paused')){
const z=this._camera();
if(z){
const O=z.matrixWorld.elements;
_=O[0];j=O[1];ee=O[2];et=O[4];ea=O[5];en=O[6];er=-O[8];ei=-O[9];es=-O[10];
eo=O[12];ec=O[13];el=O[14];
const e=p.x-eo,t=p.y-ec,a=p.z-el;
const d=e*er+t*ei+a*es;
if(d>r){
eq=(e*_+t*j+a*ee)/d;
ez=(e*et+t*ea+a*en)/d;
eE=p.width*0.5/d;
eT=p.plateH*0.5/d;
ej=true;
}
}
}

let eA=0;
for(let i=0;i<this._liveCount;i++){const g=this._liveSlots[i];if(this._op[g]===R&&this._state[g]!==J)eA+=3;}
for(let eN=0;eN<this._liveCount;eN++){
const g=this._liveSlots[eN];
const b=this._x[g];
const A=this._z[g]+tj;
const sx=1+tA*(this._layout[g]===2?1:0);
const a=this._state[g];
const H=this._op[g];

const eQ=a===x||a===K||(this._decorative[g]===1&&A>=n.gateArmZ)?1:0;

const p=this._decorative[g]===1&&A>eY?(eY-A)*eV:0;
const eZ=a===J;
const ed=this._maxed[g]===1;
if(this._textDirty[g])this._rebuildText(g);
const e$=H===R&&this._textCount[g]>3;


const ru=(v-this._rampStart[g])/tE;
const I=ru*(ru>0&&ru<1?1:0);
const eu=this._curType[g];




const eR=(v-this._flashTime[g])/tN;
const tB=eR>=0&&eR<1?1:0;
const e_=Math.min(tm,tR*tB*(1-eR)/(1+this._recentHits[g]/tf));


const eI=v-this._flipTime[g];
const te=(eI>=0&&eI<eX?1:0)*(1+tI*(1-eI/eX));
const eS=Math.max(te,e_);

const tt=tG*(this._evAttnUntil[this._eventSlot[g]]>tP?1:0);


t[0]=b;t[1]=p;t[2]=A;t[3]=sx;t[4]=1;t[5]=1;
T(fm,U);
const fo=U*4;
Z[fo]=eu;
Z[fo+1]=I;
Z[fo+2]=ed?1:e$?-1:0;
Z[fo+3]=ep+tM*eQ+e_+te+tt;


TU[0]=I;
const O=ed?i:this._currentRGB(g);
const tW=Math.min(1,Math.max(0,(eB-(tw-A))*tz));
const eO=(eZ?0:1)*tq*(eU+tF*eQ)*tW
*(1+eM*Math.sin(v*eJ+this._glowPhase[g])+eS*0.5+tt*0.5);
t[0]=b;t[1]=Q+p;t[2]=A+th;t[3]=eW*sx*eH;t[4]=eb*eH;t[5]=1;
T(gm,U);
const go=U*3;
ek[go]=O[0]*eO;ek[go+1]=O[1]*eO;ek[go+2]=O[2]*eO;
U++;

if(eZ)continue;


const M=(v-this._stepTime[g])/tS;
const sq=1-M;
const ta=sq*sq*(M>=0&&M<1?1:0);
const tn=1+tO*ta;
t[0]=b;t[1]=Q+p;t[2]=A;t[3]=sx*tn;t[4]=tn;t[5]=1;
T(pm,L);
const po=L*4;
const tK=I>0&&I<0.5?c:eu;

const tr=this._rampFromType[g];
const tX=eu===o||eu===d?1:0;
const tJ=I>0&&(tr===o||tr===d)?1:0;
const tQ=Math.max(tX,tJ*Math.max(0,1-I*2));




const eC=H===C||H===s||H===l?1:0;
const ti=H===B||H===D||H===R?1:0;
const ts=H===h?1:0;
const tZ=H===s&&this._divStage[g]>=eg&&(tb||this._cap[g]<=1)?1:0;
const to=((H===C||H===l)&&this._mult[g]>=this._cap[g])||(H===s&&this._flipped[g]===1)||tZ===1?1:0;
if(eC===1)this._stepNeedTo(g);else S[0]=1;
const vF=this._valueF[g],eL=this._hits[g];
const eD=this._base[g];
const t$=Math.min(1,Math.max(to,eL/S[0]));
const t_=ed?1:Math.min(1,Math.max(0,(vF-eD)/Math.max(1,this._cap[g]-eD)));
const ae=Math.min(1,Math.max(0,1+vF/Math.max(1,eD)));
const at=eC===1&&M>=0&&M<tg?1:0;
const aa=Math.max(at,eC*t$+ti*t_+ts*ae);



const tc=(a===x||a===K)&&this._rate[g]>tv&&to===0?1:0;
const eh=tc*Math.min(this._rate[g],ty)*Math.max(0,(n.gateStopZ-A)*tV);
const tl=H===s&&this._divStage[g]<eg?1:0;
const an=tl*(eg-this._divStage[g])*Math.max(1,this._stepCost[g])+(1-tl)*S[0];
const ar=tc*(
ts*(this._flipped[g]===0&&vF+eh>=-r?1:0)
+ti*(vF+eh>=this._cap[g]-r?1:0)
+(H===C||H===l?1:0)*(eL+eh>=S[0]-r?1:0)
+(H===s&&this._flipped[g]===0?1:0)*(eL+eh>=an-r?1:0));
const em=H===R?3:0;
q[po]=tK+(ed||e$?tk:0)+(em>0?tx:0);
q[po+1]=tQ;
q[po+2]=eS;
q[po+3]=aa+(ar>0?tp:0);
tY[L]=sx;
if(z){
const c=L*3;
const M=1+eS;
z[c]=O[0]*M;z[c+1]=O[1]*M;z[c+2]=O[2]*M;
}
L++;


let F=this._glyphCountOf[g];
const P=this._textCount[g];
eA-=em;
const td=E-eA-em;
if(N+F>td){
if(N+P<=td)F=P;
else{F=0;this._drop('gateGlyphs');}
}
if(F>0){
const s=g*ef;
const z=this._digitH[g],o=this._opH[g]-z;
const i=this._hasOp[g];
const M=(v-this._popTime[g])/tC;

const d=Math.max(1+tL*(1-M)*(M>=0&&M<1?1:0),1+tD*ta);
G[0]=b+this._textDx[g]-this._textW[g]*0.5;
const h=A+eP;





let a=this._textFade[g];
if(k>0){
let i=false;
if(ej&&this._decorative[g]===0){
const e=this._eventSlot[g];
const t=this._evLockedLane[e];
const a=t>=0?t:this._nearestLane(this._laneTables[this._evLayout[e]],this._evLaneCount[e]);
if(this._lane[g]===a||this._z[g]>=n.gateCommitZ){
const e=b-eo,t=Q-ec,a=h-el;
const d=e*er+t*ei+a*es;
if(d>r){
const r=(e*_+t*j+a*ee)/d,I=(e*et+t*ea+a*en)/d;
const c=(o>0?z+o:z)*0.5/d,l=this._textW[g]*0.5/d;
i=Math.abs(r-eq)<(l+eE)*u&&Math.abs(I-ez)<(c+eT)*u;
}
}
}
a+=i?-k:k;
a=a<0?0:(a>1?1:a);
this._textFade[g]=a;
}


const m=a*a*a;
const O=gr*m,w=gg*m,I=gb*m;
for(let n=0;n<P;n++){
const r=V[s+n];
const m=z+o*(n===0?i:0);
const l=y[r]*m;
const b=G[0];
t[0]=b+l*0.5;t[1]=Q+p;t[2]=h;t[3]=ew[r]*m*d;t[4]=m*d;t[5]=1;
T(qm,N);
G[0]=b+l;
const e=r*4,a=N*4,c=N*3;
f[a]=Y[e];f[a+1]=Y[e+1];f[a+2]=Y[e+2];f[a+3]=Y[e+3];
$[c]=O;$[c+1]=w;$[c+2]=I;
N++;
}
if(this._hasBadge[g]&&P+3<=F){



const M=(v-this._maxTime[g])/tU;
const r=1-M;
const m=e.glyph.icon*(1+tH*r*r*r*(M>=0&&M<1?1:0));
const a=s+P;
G[0]=b-(y[V[a]]+y[V[a+1]]+y[V[a+2]])*m*0.5;
const h=A+eG;
for(let n=0;n<3;n++){
const r=V[a+n];
const l=y[r]*m;
const b=G[0];
t[0]=b+l*0.5;t[1]=eK+p;t[2]=h;t[3]=ew[r]*m;t[4]=m;t[5]=1;
T(qm,N);
G[0]=b+l;
const e=r*4,s=N*4,c=N*3;
f[s]=Y[e];f[s+1]=Y[e+1];f[s+2]=Y[e+2];f[s+3]=Y[e+3];
$[c]=mr;$[c+1]=mg;$[c+2]=mb;
N++;
}
}
}
if(em>0){
G[0]=b-(y[W]+y[ev]+y[ey])*m*0.5;
for(let n=0;n<3;n++){
const r=W+n;
const l=y[r]*m;
const b=G[0];
t[0]=b+l*0.5;t[1]=tT+p;t[2]=A+eG;t[3]=ew[r]*m;t[4]=m;t[5]=1;
T(qm,N);
G[0]=b+l;
const e=r*4,s=N*4,c=N*3;
f[s]=Y[e];f[s+1]=Y[e+1];f[s+2]=Y[e+2];f[s+3]=Y[e+3];
$[c]=gr;$[c+1]=gg;$[c+2]=gb;
N++;
}
}


if(this._hasIcon[g]){
const M=H===D||H===l?1:0;
const m=(1-M)*tu*this._glyphScale*(1+eM*0.5*Math.sin(v*eJ*2+this._glowPhase[g]))+M*this._digitH[g]*eF;
const h=A+eP;



let a=this._textFade[g];
if(k>0){
let i=false;
if(ej&&this._decorative[g]===0){
const e=this._eventSlot[g];
const t=this._evLockedLane[e];
const a=t>=0?t:this._nearestLane(this._laneTables[this._evLayout[e]],this._evLaneCount[e]);
if(this._lane[g]===a||this._z[g]>=n.gateCommitZ){
const e=b-eo,t=Q-ec,a=h-el;
const d=e*er+t*ei+a*es;
if(d>r){
const r=(e*_+t*j+a*ee)/d,I=(e*et+t*ea+a*en)/d;
const c=m*0.5/d;
i=Math.abs(r-eq)<(c+eE)*u&&Math.abs(I-ez)<(c+eT)*u;
}
}
}
a+=i?-k:k;
a=a<0?0:(a>1?1:a);
this._textFade[g]=a;
}
t[0]=b+this._iconDx[g];t[1]=Q+p;t[2]=h;t[3]=m;t[4]=m;t[5]=1;
T(im,w);
const s=g*4,c=w*4,e=w*3;
X[c]=this._iconUV[s];X[c+1]=this._iconUV[s+1];X[c+2]=this._iconUV[s+2];X[c+3]=this._iconUV[s+3];
ex[e]=a;ex[e+1]=a;ex[e+2]=a;
w++;
}
}


this._commit(this.frames,U);
this._commit(this.glows,U);
if(U>0){
b(this._iFrame,U*4);
b(this.glows.instanceColor,U*3);
}
this._commit(this.panels,L);
if(L>0){
b(this._iPanel,L*4);
b(this._iScale,L);
if(z)b(this._panelFallbackColor,L*3);
}
this._commit(this.glyphs,N);
if(N>0){
b(this._iGlyph,N*4);
b(this._iColor,N*3);
}
this._commit(this.icons,w);
if(w>0){
b(this._iIconUV,w*4);
b(this._iIconColor,w*3);
}
}

_commit(t,r){
t.count=r;
t.visible=r>0;
if(r>0)b(t.instanceMatrix,r*16);
}


_camera(){
let t=this._cam;
if(t===null){
const n=this.ctx.render;
t=n&&n.camera?n.camera:null;
this._cam=t;
}
return t;
}





reset(){
if(!this._inited)return;
this._fx=this.ctx.fx||null;
this._glyphScale=1;
for(let k=this._evLiveCount-1;k>=0;k--)this._freeEvent(this._evLiveSlots[k]);
this._evLiveCount=0;
for(let g=0;g<Q;g++){
if(this._live[g])this._freeGate(g);
this._livePos[g]=-1;this._state[g]=A;this._item[g]=null;
}
this._liveCount=0;
for(let e=0;e<O;e++){
this._evLive[e]=0;this._evLivePos[e]=-1;this._evDecal[e]=-1;this._evDecalLane[e]=-1;
this._evDecalType[e]=-1;this._evLockedLane[e]=-1;this._evResolved[e]=0;this._evAttnUntil[e]=0;
this._evGates[e*3]=-1;this._evGates[e*3+1]=-1;this._evGates[e*3+2]=-1;
}
const t=this.ctx.squad;
if(t&&typeof t.lockLane==='function')t.lockLane(null);
this.frames.count=0;this.frames.visible=false;
this.panels.count=0;this.panels.visible=false;
this.glows.count=0;this.glows.visible=false;
this.glyphs.count=0;this.glyphs.visible=false;
this.icons.count=0;this.icons.visible=false;
}


setGlyphScale(g){
const t=g>0?g:1;
if(t===this._glyphScale)return;
this._glyphScale=t;
for(let i=0;i<this._liveCount;i++)this._textDirty[this._liveSlots[i]]=1;
}


dispose(){
if(!this._inited)return;
this.reset();
const t=this._scene;
const k=[this.frames,this.glows,this.panels,this.glyphs,this.icons];
for(let i=0;i<k.length;i++){
const a=k[i];
if(!a)continue;
if(t)t.remove(a);
a.dispose();
}
for(let i=0;i<this._ownGeos.length;i++)this._ownGeos[i].dispose();
for(let i=0;i<this._ownMats.length;i++)this._ownMats[i].dispose();
this._ownGeos.length=0;
this._ownMats.length=0;
this._scene=null;
this._fx=null;
this._inited=false;
}
}
