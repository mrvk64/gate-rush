/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */





























import{
InstancedMesh,InstancedBufferAttribute,DynamicDrawUsage as ea,PlaneGeometry,
MeshStandardMaterial,MeshBasicMaterial,Color,
}from'three';
import{clamp,warnOnce}from'./util.js';
import{WORLD as m,ZOMBIES as e,WAVE_PATTERNS as s,ECONOMY,TROOPS as en,FIRE as er,PALETTE as S,RENDER,JUICE}from'./data.js';
import{CharacterInstances,BALL_AT as w,writeBall}from'./models.js';






const T=e.common.types;
const a=T.length;

const B=new Array(a);

const p={};

const O=new Int32Array(a);
const ei=new Int32Array(a);

let g=0;
for(let t=0;t<a;t++){
const a=e[T[t]];
B[t]=a;
p[T[t]]=t;
O[t]=a.slotBase;
ei[t]=a.slotBase+a.pool;
if(a.radius>g)g=a.radius;
}
const eg=p.walker;
const $=p.runner;
const k=p.crawler;
const Y=p.brute;
const es=p.spitter;


const t=e.common.maxLive;


const o=0;
const i=1;
const eo=2;


const ev=1;
const ec=2;
const J=4;
const h=8;
const x=16;
const K=32;
const ey=64;
const eb=128;
const W=256;
const el=512;
const ew=1024;
const D=2048;
const U=4096;
const y=8192;
const q=16384;

export const C_NONE=0,C_ATTACH=1,C_CRUSH=2,C_HOLD=3,C_BRUTE=4,C_BUMPER=5;



const Q=12;
const ek=(1<<Q)-1;
const C=0x7FFFF;


const A=e.common.binSize;
const H=e.common.binRange[0];
const eL=e.common.binRange[1];
const u=Math.ceil((eL-H)/A);


const eD=m.roadWidth/2;


const X=RENDER.blobShadow.slots.zombies;


const r=e.common.globPool;


const eU=-g;

const eH=-(en.apc.ahead+en.apc.length)-g;

const v=Math.PI*2;
const eM=Math.PI/180;

const eF=Math.PI/2;





const eP=e.spitter.spit.arcHeight;
const eG=e.spitter.spit.mouthY;
const ex=e.spitter.spit.firstDelay;
const M=e.brute.charge.lateral;
const _=e.crawler.lunge.lateral;
const eV=e.crawler.dustEvery;
const eY=e.runner.zigzag.lateralRate;
const eB=e.runner.screechLean;
const eW=e.runner.leanRate;
const eK=s.line.guardHalfWidth;
const ej=s.pincer.centreHalfWidth;
const eq=s.flank.jitter;
const eX=e.common.coinYFraction;
const ed=e.brute.stagger.pitch;
const eJ=e.common.yawRate;
const ez=e.crawler.lunge.animSpeed;
const eE=e.brute.charge.animSpeed;
const j=e.common.hitYFraction;
const eQ=e.spitter.spit.leadSmoothing;
const n=-1000;
const eZ=e.common.hitFlashRetrigger;
const I=e.brute.contactHoming;

const e$=e.brute.maxContactZ;
const eT=e.brute.contactHomingZ;
const eu=e.brute.maxSwings;
const e_=e.brute.backoffM;


const F=new Float32Array(a);
const eA=new Float32Array(a);
const z=new Float32Array(a);
const d=new Uint8Array(a);
const eN=new Float32Array(a);
for(let t=0;t<a;t++){
F[t]=B[t].radius;eA[t]=B[t].height;z[t]=B[t].speed;d[t]=B[t].bite;
eN[t]=m.roadWidth/2-B[t].radius;
}
const te=e.crawler.hittableZ;
const eR=er.bullet.y;

const N=new Float64Array(4);

const eI=1.70158;


const eS=new Float32Array(a);

const eO=new Float32Array(a);
for(let t=0;t<a;t++){
eS[t]=B[t].radius/e.walker.radius;
eO[t]=B[t].radius/RENDER.blobShadow.radius;
}



const tt=S.fx.brute;
const eC=JUICE.telegraph.bruteReachM;
const ta=S.fx.acid;



const eh=new Color(S.zombie.burning);
const tn=0.5+eh.r;
const tr=0.5+eh.g;
const ti=0.5+eh.b;





const G={id:-1,type:'',x:-0,z:-0,hp:-0};
const L={id:-1,type:'',x:-0,y:-0,z:-0,damage:-0,hp:-0,maxHp:-0,killed:false};
const P={id:-1,type:'',x:-0,z:-0,cause:''};
const E={id:-1,type:'',x:-0,z:-0,kills:0};
const c={id:-1,kind:'',x:-0,z:-0,radius:-0,duration:-0};
const f={id:-1,x:-0,z:-0};
const b={x:-0,z:-0,radius:-0,kills:-0};
const R={amount:-0,x:-0,y:-0,z:-0,source:'kill'};


const Z=new Uint8Array(t);






function V(s){
const k=Math.floor((s-H)/A);
return k<0?0:(k>=u?u-1:k);
}


function l(e,o){
return((o&C)<<Q)|e;
}


function ee(T,Z,r){
for(let s=r-1;s>0;s--){
const k=Math.floor(T.next()*(s+1));
const o=Z[s];Z[s]=Z[k];Z[k]=o;
}
}


function et(s,t){
const e=s.debug;
if(!e||!e.dropped)return;
e.dropped[t]=(e.dropped[t]|0)+1;
}







function ts(){}


function em(a,t){
a.updateRanges.length=0;
a.updateRanges.push(t);
a.clearUpdateRanges=ts;
}





function ef(a,o,t){
if(o<=0)return;
t.start=0;
t.count=o*a.itemSize;
const e=a.updateRanges;
if(e.length!==1||e[0]!==t){e.length=0;e.push(t);}
a.needsUpdate=true;
}


const to={guardEventId:-1,guardLane:-1,lunge:false,climb:false};

const ep={x:-0,z:-0};






export class Zombies{
constructor(s){
this.ctx=s;

this._inst=null;this._instCount=null;this._instToSlot=null;this._slotToInst=null;
this._freeStack=null;this._freeTop=null;
this._x=null;this._z=null;this._vx=null;this._vz=null;this._hp=null;this._maxHp=null;
this._phase=null;this._timer=null;this._timer2=null;this._aux=null;this._hitTime=null;this._flashT=null;
this._deathTime=null;this._burnUntil=null;this._homeX=null;this._targetX=null;
this._yaw=null;this._pitch=null;this._lean=null;this._staggerNext=null;this._dust=null;
this._tintR=null;this._tintG=null;this._tintB=null;
this._swings=null;this._backZ=null;
this._state=null;this._type=null;this._flags=null;this._gen=null;this._guardEvent=null;this._guardLane=null;this._ringDecal=null;
this._binHead=null;this._binNext=null;this._cand=null;
this._alive=0;this._aliveByType=null;
this._hpGeo=null;this._hpAttr=null;this._hpMesh=null;this._hpMatDisposable=false;
this._hpMatRange=null;this._hpAttrRange=null;this._globMatRange=null;
this._globMesh=null;
this._gActive=null;this._gX0=null;this._gY0=null;this._gZ0=null;this._gTx=null;this._gTz=null;
this._gT=null;this._gDur=null;this._gKills=null;this._gDecal=null;this._gPreview=null;this._gOwner=null;this._gCount=0;
this._t=0;this._prevSquadX=0;this._squadVx=0;this._dt=m.step;this._road=0;this._sx=0;this._scz=0;
this._despawnZ=0.5;this._despawnZ=m.despawnZ;
this._contactP=null;this._y=null;this._slotOf=null;this._climb=null;this._attX=null;this._attZ=null;this._attT=null;
this._offQuality=null;
this._onMoveFns=null;
this._hasBlob=false;
}






init(){
const o=this.ctx;
const i=o.quality?o.quality.params:null;
const k=!!(i&&i.shadows);
const F=o.render?o.render.scene:null;
this._hasBlob=!!(o.render&&typeof o.render.blobShadowSlot==='function');


this._inst=new Array(a);
this._instCount=new Int32Array(a);
this._instToSlot=new Array(a);
this._slotToInst=new Int32Array(t).fill(-1);
this._onMoveFns=new Array(a);
for(let t=0;t<a;t++){
const a=B[t];
const e=new CharacterInstances(o,T[t],a.pool,{castShadow:k&&a.shadow,receiveShadow:false});
this._inst[t]=e;
this._instToSlot[t]=new Int32Array(a.pool).fill(-1);
this._onMoveFns[t]=this._makeOnMove(t);
e.onMove=this._onMoveFns[t];
if(F&&e.mesh&&e.mesh.parent===null)F.add(e.mesh);
}


this._x=new Float32Array(t);this._z=new Float32Array(t);
this._vx=new Float32Array(t);this._vz=new Float32Array(t);
this._hp=new Float32Array(t);this._maxHp=new Float32Array(t);
this._phase=new Float32Array(t);
this._timer=new Float32Array(t);
this._timer2=new Float32Array(t);
this._aux=new Float32Array(t);
this._hitTime=new Float32Array(t);
this._flashT=new Float32Array(t);
this._deathTime=new Float32Array(t);
this._burnUntil=new Float32Array(t);
this._homeX=new Float32Array(t);
this._targetX=new Float32Array(t);
this._yaw=new Float32Array(t);
this._pitch=new Float32Array(t);
this._lean=new Float32Array(t);
this._staggerNext=new Float32Array(t);
this._dust=new Float32Array(t);
this._tintR=new Float32Array(t);this._tintG=new Float32Array(t);this._tintB=new Float32Array(t);
this._swings=new Uint8Array(t);
this._backZ=new Float32Array(t);
this._y=new Float32Array(t);
this._slotOf=new Int8Array(t).fill(-1);
this._climb=new Uint8Array(t);
this._attX=new Float32Array(t);this._attZ=new Float32Array(t);this._attT=new Float32Array(t);
this._state=new Uint8Array(t);
this._type=new Uint8Array(t);
this._flags=new Uint16Array(t);
this._gen=new Int32Array(t);
this._guardEvent=new Int32Array(t).fill(-1);
this._guardLane=new Int8Array(t).fill(-1);
this._ringDecal=new Int32Array(t).fill(-1);
this._aliveByType=new Int32Array(a);


this._freeStack=new Array(a);
this._freeTop=new Int32Array(a);
for(let t=0;t<a;t++)this._freeStack[t]=new Int16Array(B[t].pool);


this._binHead=new Int16Array(u).fill(-1);
this._binNext=new Int16Array(t).fill(-1);
this._cand=new Int16Array(t);



const n=e.common.hpBar;
this._hpGeo=new PlaneGeometry(n.w,n.h);
this._hpAttr=new InstancedBufferAttribute(new Float32Array(e.common.hpBarPool),1);
this._hpAttr.setUsage(ea);
this._hpGeo.setAttribute('iHp',this._hpAttr);
let x=null;
if(o.render&&o.render.materials&&typeof o.render.materials.hpBar==='function'){
x=o.render.materials.hpBar();
}
if(!x){

x=new MeshStandardMaterial({color:S.ui.success,emissive:S.ui.success});
this._hpMatDisposable=true;
}
this._hpMesh=new InstancedMesh(this._hpGeo,x,e.common.hpBarPool);
this._hpMesh.instanceMatrix.setUsage(ea);
this._hpMesh.frustumCulled=false;
this._hpMesh.castShadow=false;
this._hpMesh.receiveShadow=false;
this._hpMesh.count=0;
this._hpMesh.name='zombies.hpBars';
if(F)F.add(this._hpMesh);
this._hpMatRange={start:0,count:0};
this._hpAttrRange={start:0,count:0};
this._globMatRange={start:0,count:0};
em(this._hpMesh.instanceMatrix,this._hpMatRange);
em(this._hpAttr,this._hpAttrRange);


this._globMesh=new InstancedMesh(o.models.geo.glob,new MeshBasicMaterial({vertexColors:true}),r);
this._globMesh.instanceMatrix.setUsage(ea);
this._globMesh.frustumCulled=false;


this._globMesh.castShadow=false;
this._globMesh.receiveShadow=false;
em(this._globMesh.instanceMatrix,this._globMatRange);
this._globMesh.count=0;
this._globMesh.name='zombies.globs';
if(F)F.add(this._globMesh);
this._gActive=new Uint8Array(r);
this._gX0=new Float32Array(r);this._gY0=new Float32Array(r);this._gZ0=new Float32Array(r);
this._gTx=new Float32Array(r);this._gTz=new Float32Array(r);
this._gT=new Float32Array(r);this._gDur=new Float32Array(r);
this._gKills=new Uint8Array(r);
this._gDecal=new Int32Array(r).fill(-1);
this._gPreview=new Uint8Array(r);
this._gOwner=new Int32Array(r).fill(-1);


if(o.events){
const r=this;
this._offQuality=o.events.on('quality:change',function l(e){r._applyQuality(e.params);});
}

this.reset();
return this;
}


reset(){
const e=this.ctx.fx;

for(let t=0;t<a;t++){
const e=this._inst[t];
for(let s=this._instCount[t]-1;s>=0;s--)e.free(s);
this._instCount[t]=0;
const r=this._instToSlot[t];
for(let s=0;s<r.length;s++)r[s]=-1;

const d=this._freeStack[t];
const c=O[t],a=B[t].pool;
for(let t=0;t<a;t++)d[t]=c+(a-1-t);
this._freeTop[t]=a;
this._aliveByType[t]=0;
if(e.mesh){e.mesh.count=0;e.mesh.visible=false;}
e.commit();
}
const i=this.ctx.render;
for(let s=0;s<t;s++){
if(this._state[s]!==o&&this._ringDecal[s]>=0&&e)e.removeDecal(this._ringDecal[s]);
this._ringDecal[s]=-1;
this._state[s]=o;
this._flags[s]=0;
this._slotToInst[s]=-1;
this._guardEvent[s]=-1;
this._guardLane[s]=-1;
this._burnUntil[s]=0;
this._binNext[s]=-1;
this._y[s]=0;this._slotOf[s]=-1;this._climb[s]=0;
if(this._hasBlob)i.blobShadowSlot(X+s,0,0,0);
}
this._contactP=null;
for(let b=0;b<u;b++)this._binHead[b]=-1;
this._alive=0;

for(let s=0;s<r;s++){
if(this._gActive[s]&&this._gDecal[s]>=0&&e)e.removeDecal(this._gDecal[s]);
this._gActive[s]=0;
this._gDecal[s]=-1;
this._gPreview[s]=0;
}
this._gCount=0;
this._globMesh.count=0;this._globMesh.visible=false;
this._hpMesh.count=0;this._hpMesh.visible=false;
this._t=0;
this._prevSquadX=this.ctx.squad?this.ctx.squad.x:0;
this._squadVx=0;
}


dispose(){
if(this._offQuality){this._offQuality();this._offQuality=null;}
const t=this.ctx.render?this.ctx.render.scene:null;
for(let s=0;s<a;s++){
const e=this._inst[s];
if(!e)continue;
if(e.mesh){if(t)t.remove(e.mesh);else if(e.mesh.parent)e.mesh.parent.remove(e.mesh);}
if(typeof e.dispose==='function')e.dispose();
e.onMove=null;
}
if(this._hpMesh){
if(t)t.remove(this._hpMesh);
this._hpMesh.dispose();
if(this._hpMatDisposable&&this._hpMesh.material)this._hpMesh.material.dispose();
}
if(this._hpGeo)this._hpGeo.dispose();
if(this._globMesh){
if(t)t.remove(this._globMesh);
this._globMesh.material.dispose();
this._globMesh.dispose();
}
}


_makeOnMove(t){
const r=this;
return function l(e,o){
if(e===o)return;
const T=r._instToSlot[t];
const s=T[e];
T[o]=s;
T[e]=-1;
if(s>=0)r._slotToInst[s]=o;
};
}


_applyQuality(i){
const k=!!(i&&i.shadows);
this._hasBlob=!!(this.ctx.render&&typeof this.ctx.render.blobShadowSlot==='function');
for(let t=0;t<a;t++){
const e=this._inst[t].mesh;
if(e)e.castShadow=k&&B[t].shadow;
}
if(this._globMesh)this._globMesh.castShadow=false;
}










spawn(Y,x,z,u,r){
const t=p[Y];
if(t===undefined)return-1;

const X=this.ctx.hold;
if(X&&X.active===true){
et(this.ctx,'zombies.spawnInHold');
warnOnce('zombies.spawnInHold','zombies.spawn() during a hold');
}
if(this._freeTop[t]<=0){et(this.ctx,'zombies.'+Y);return-1;}
const c=this._inst[t];
const a=c.alloc();
if(a<0){et(this.ctx,'zombies.'+Y);return-1;}
const s=this._freeStack[t][--this._freeTop[t]];
const b=B[t];
const o=this.ctx;
const m=o.rng;
const T=o.rngFx;

this._instToSlot[t][a]=s;
this._slotToInst[s]=a;
this._instCount[t]++;

const P=eD-b.radius;
x=clamp(x,-P,P);
this._x[s]=x;this._z[s]=z;
this._vx[s]=0;this._vz[s]=o.world.roadSpeed+b.speed;
u=u>1?u:1;
this._hp[s]=u;this._maxHp[s]=u;
this._phase[s]=m.range(0,v);
this._timer[s]=0;this._timer2[s]=0;this._aux[s]=0;
this._hitTime[s]=n;this._flashT[s]=n;this._deathTime[s]=0;this._burnUntil[s]=0;
this._homeX[s]=x;this._targetX[s]=x;
this._yaw[s]=Math.PI;
this._pitch[s]=0;this._lean[s]=0;
this._staggerNext[s]=u*(1-e.brute.staggerEvery);
this._dust[s]=0;
this._swings[s]=0;this._backZ[s]=0;
this._state[s]=i;
this._type[s]=t;
this._flags[s]=0;
this._guardEvent[s]=r&&r.guardEventId!==undefined?r.guardEventId:-1;
this._guardLane[s]=r&&r.guardLane!==undefined?r.guardLane:-1;
this._ringDecal[s]=-1;


if(t===$)this._timer[s]=m.range(0,e.runner.zigzag.retarget);
else if(t===es)this._timer[s]=m.range(ex[0],ex[1]);
if(t===k&&r&&r.lunge)this._flags[s]|=J|el;
this._y[s]=0;this._slotOf[s]=-1;this._climb[s]=r&&r.climb===true?1:0;


const j=e.common.tintJitter;
const q=1+(T.next()*2-1)*j;
const f=1+(T.next()*2-1)*j;
const y=1+(T.next()*2-1)*j;
this._tintR[s]=q;this._tintG[s]=f;this._tintB[s]=y;

c.setPhase(a,this._phase[s]);
c.setSpeed(a,(this._flags[s]&J)?ez:1);
c.setHit(a,n);
c.setFire(a,n);
c.setDeath(a,0);
c.setTint(a,q,f,y);
c.writeMatrix(a,x,0,z,Math.PI,0,1);

this._alive++;
this._aliveByType[t]++;

const d=l(s,this._gen[s]);
G.id=d;G.type=Y;G.x=x;G.z=z;G.hp=u;
o.events.emit('zombie:spawn',G);
return d;
}











spawnWave(r,y){
const i=this.ctx.rng;
const p=r.units;
if(!p)return 0;

let n=0;
for(let s=0;s<a&&n<t;s++){
const a=p[T[s]]|0;
for(let k=0;k<a&&n<t;k++)Z[n++]=s;
}
if(n===0)return 0;
const o=r.pattern||e.common.firstWavePattern;
const u=r.z!==undefined?r.z:m.spawnZ;
const j=r.x!==undefined?r.x:0;
const f=r.x!==undefined;
const c=to;
c.guardEventId=r.guardEventId!==undefined?r.guardEventId:-1;
c.guardLane=r.guardLane!==undefined?r.guardLane:-1;
c.lunge=false;
c.climb=r.truck===true;
let d=0;

if(o==='column'){
const e=s.column.gap;
ee(i,Z,n);
for(let k=0;k<n;k++){
if(this._spawnUnit(Z[k],j,u-k*e,y,c))d++;
}
}else if(o==='horde'){
const e=s.horde.box;
const t=r.spread!==undefined?r.spread:e[1];
const a=e[0]/2;
ee(i,Z,n);
for(let k=0;k<n;k++){
const x=j+i.range(-a,a);
const z=u-i.range(0,t);
if(this._spawnUnit(Z[k],x,z,y,c))d++;
}
}else if(o==='flank'){
const e=s.flank.x;
const t=r.spread!==undefined?r.spread:s.flank.spread;
ee(i,Z,n);
for(let k=0;k<n;k++){
const r=(k&1)===0?-1:1;
const x=r*e+i.range(-eq,eq);
const z=u-i.range(0,t);
if(this._spawnUnit(Z[k],x,z,y,c))d++;
}
}else if(o==='pincer'){
const e=s.line.xRange;
const t=r.spread!==undefined?r.spread:s.pincer.spread;
let a=-1;
for(let k=0;k<n;k++){
const o=Z[k];
let x;
if(o===$){x=a*e;a=-a;}
else x=j+i.range(-ej,ej);
const z=u-i.range(0,t);
if(this._spawnUnit(o,x,z,y,c))d++;
}
}else if(o==='wall'){
const e=s.line.xRange;
const a=s.wall.carpetGap;
const t=r.spread!==undefined?r.spread:s.flank.spread;
const b=p.brute|0,z=p.crawler|0;
const m=n-b-z;
let g=0,v=0;
for(let s=0;s<n;s++){
const o=Z[s];
let x,z;
if(o===Y){
x=b===1?j:j-e+(2*e)*((g+0.5)/b);
z=u;
g++;
}else if(o===k){
x=j+i.range(-e,e);
z=u-a-i.range(0,t);
}else{
x=m===1?j:j-e+(2*e)*((v+0.5)/m);
z=u-a/2;
v++;
}
if(this._spawnUnit(o,x,z,y,c))d++;
}
}else{
const e=f?eK:s.line.xRange;
const t=r.spread!==undefined?r.spread:s.line.spread;
ee(i,Z,n);
for(let k=0;k<n;k++){
const x=n===1?j:j-e+(2*e)*((k+0.5)/n);
const z=t>0?u-i.range(0,t):u;
if(this._spawnUnit(Z[k],x,z,y,c))d++;
}
}
return d;
}


_spawnUnit(t,x,z,r,i){
const s=T[t];
const u=r&&r[s]!==undefined?r[s]:B[t].baseHp;
return this.spawn(s,x,z,u,i)>=0;
}






_aliveSlot(a){
if(a<0)return-1;
const e=a&ek;
if(e>=t)return-1;
if(this._state[e]!==i)return-1;
if(((a>>>Q)&C)!==(this._gen[e]&C))return-1;
return e;
}


_knownSlot(a){
if(a<0)return-1;
const e=a&ek;
if(e>=t)return-1;
if(this._state[e]===o)return-1;
if(((a>>>Q)&C)!==(this._gen[e]&C))return-1;
return e;
}


get alive(){return this._alive;}


aliveOfType(s){
const t=p[s];
return t===undefined?0:this._aliveByType[t];
}






_belowBullets(s){
return this._type[s]===k&&this._z[s]<=e.crawler.hittableZ&&(this._flags[s]&J)===0;
}





hitTestSegment(s,o,x,t,y,r){
N[0]=s;N[1]=o;N[2]=x;N[3]=t;
return this.hitTestSeg(N,y,r);
}






hitTestSeg(O,y,t){
const c=O[0],z=O[1],S=O[2],b=O[3];
const r=S-c,n=b-z;
const E=r*r+n*n;
const s=y+g;
let a=Math.floor(((z<b?z:b)-s-H)/A);
let o=Math.floor(((z>b?z:b)+s-H)/A);
if(a<0)a=0;else if(a>=u)a=u-1;
if(o<0)o=0;else if(o>=u)o=u-1;
const d=this._binHead,l=this._binNext;
const X=this._x,Z=this._z,h=this._state,m=this._type,Y=this._flags;
let x=2,e=-1;
for(let b=a;b<=o;b++){
for(let s=d[b];s>=0;s=l[s]){
if(h[s]!==i)continue;
const t=m[s];
const o=Z[s];
if(t===k&&o<=te&&(Y[s]&J)===0)continue;
const d=X[s]-c,I=o-z;
let u=0;
if(E>0){
u=(d*r+I*n)/E;
if(u<0)u=0;else if(u>1)u=1;
}
const g=c+r*u-X[s],v=z+n*u-o;
const a=F[t]+y;
if(g*g+v*v<=a*a&&u<x){x=u;e=s;}
}
}
if(e<0)return false;
const j=eA[m[e]];
t.id=((this._gen[e]&C)<<Q)|e;
t.t=x;
t.x=c+r*x;
t.z=z+n*x;
t.y=eR<j?eR:j;
return true;
}






damage(a,p,t,x,z,r){
const s=this._aliveSlot(a);
if(s<0)return false;
return this._damageSlot(s,p,t,x,z,r);
}


_damageSlot(s,z,y,x,u,r){
const t=this.ctx;
const n=this._type[s];
if(r==='bullet'&&this._burnUntil[s]>this._t)z*=1+en.flamer.burnBonus;
let o=this._hp[s]-z;
const d=o<=0;
if(o<0)o=0;
this._hp[s]=o;
this._flags[s]|=ev;
this._hitTime[s]=this._t;
const c=this._inst[n];
const i=this._slotToInst[s];

if(this._t-this._flashT[s]>=eZ){
this._flashT[s]=this._t;
c.setHit(i,t.render.uniforms.uTime.value);
}


if(!d&&n===Y&&o<=this._staggerNext[s]){
const a=e.brute.staggerEvery*this._maxHp[s];
while(this._staggerNext[s]>=o&&this._staggerNext[s]>0)this._staggerNext[s]-=a;
this._timer2[s]=e.brute.stagger.freeze;
c.setSpeed(i,0);
if(this._flashT[s]!==this._t){this._flashT[s]=this._t;c.setHit(i,t.render.uniforms.uTime.value);}
f.id=l(s,this._gen[s]);f.x=this._x[s];f.z=this._z[s];
t.events.emit('zombie:stagger',f);
}

L.id=l(s,this._gen[s]);L.type=T[n];
L.x=y;L.y=x;L.z=u;L.damage=z;L.hp=o;L.maxHp=this._maxHp[s];L.killed=d;
t.events.emit('zombie:hit',L);

if(d)this._die(s,r);
return d;
}


damageInCircle(x,z,y,p,t){
const s=y+g;
const c=V(z-s),k=V(z+s);
const r=this._binHead,l=this._binNext;
const X=this._x,Z=this._z,h=this._state,m=this._type;
let d=0;
for(let b=c;b<=k;b++){
for(let s=r[b];s>=0;s=l[s]){
if(h[s]!==i)continue;
const e=B[m[s]];
const g=X[s]-x,n=Z[s]-z;
const f=y+e.radius;
if(g*g+n*n>f*f)continue;
if(this._damageSlot(s,p,X[s],e.height*j,Z[s],t))d++;
}
}
return d;
}





damageInCone(x,z,u,v,r,y,p,t){
const T=r>Math.PI?r*eM:r;
let o=Math.sqrt(u*u+v*v);
if(o===0){u=0;v=-1;o=1;}
u/=o;v/=o;
const s=y+g;
const c=V(z-s),k=V(z+s);
const d=this._binHead,l=this._binNext;
const X=this._x,Z=this._z,h=this._state,m=this._type;
let a=0;
for(let b=c;b<=k;b++){
for(let s=d[b];s>=0;s=l[s]){
if(h[s]!==i)continue;
const e=B[m[s]];
const d=X[s]-x,n=Z[s]-z;
const r=d*d+n*n;
const f=y+e.radius;
if(r>f*f)continue;
const o=Math.sqrt(r);
let c;
if(o<=e.radius)c=true;
else{
const t=(d*u+n*v)/o;
const r=T+Math.asin(e.radius/o<1?e.radius/o:1);
c=t>=Math.cos(r<Math.PI?r:Math.PI);
}
if(!c)continue;
if(this._damageSlot(s,p,X[s],e.height*j,Z[s],t))a++;
}
}
return a;
}






damageInLine(x,z,y,p,t,o=Infinity,a=m.spawnZ){
if(a>z)return 0;
const c=V(a-g),k=V(z+g);
const r=this._binHead,l=this._binNext;
const X=this._x,Z=this._z,h=this._state,m=this._type;
const T=this._cand;
let n=0;
for(let b=c;b<=k;b++){
for(let s=r[b];s>=0;s=l[s]){
if(h[s]!==i)continue;
const o=Z[s];
if(o<a||o>z)continue;
if(this._belowBullets(s))continue;
const f=y+B[m[s]].radius;
const d=X[s]-x;
if(d>f||d<-f)continue;
T[n++]=s;
}
}
if(n===0)return 0;
if(o<n){

const t=o|0;
for(let s=0;s<t;s++){
let t=s;
for(let k=s+1;k<n;k++)if(Z[T[k]]>Z[T[t]])t=k;
if(t!==s){const a=T[s];T[s]=T[t];T[t]=a;}
}
n=t;
}
let d=0;
for(let k=0;k<n;k++){
const s=T[k];
if(h[s]!==i)continue;
const e=B[m[s]];
if(this._damageSlot(s,p,X[s],er.bullet.y<e.height?er.bullet.y:e.height,Z[s],t))d++;
}
return d;
}


setBurning(a,t){
const s=this._aliveSlot(a);
if(s<0)return;
const o=this._t+t;
if(o>this._burnUntil[s])this._burnUntil[s]=o;
}


highestHp(c){
const X=this._x,Z=this._z,a=this._hp,h=this._state;
let e=-1,r=-1;
for(let s=0;s<t;s++){
if(h[s]!==i||Z[s]>=0)continue;
if(a[s]>r){r=a[s];e=s;}
}
if(e<0)return false;
c.id=l(e,this._gen[e]);
c.x=X[e];c.z=Z[e];c.y=B[this._type[e]].height*j;c.hp=r;
return true;
}


_nearestIn(a,t,x,z,c){
const X=this._x,Z=this._z,h=this._state;
let e=-1,r=Infinity;
for(let s=a;s<t;s++){
if(h[s]!==i)continue;
const d=X[s]-x,n=Z[s]-z;
const u=d*d+n*n;
if(u<r){r=u;e=s;}
}
if(e<0)return false;
c.id=l(e,this._gen[e]);
c.x=X[e];c.z=Z[e];c.y=B[this._type[e]].height*j;
return true;
}


nearest(x,z,r){return this._nearestIn(0,t,x,z,r);}


nearestOfType(s,x,z,r){
const t=p[s];
if(t===undefined)return false;
return this._nearestIn(O[t],ei[t],x,z,r);
}


position(a,t){
const s=this._knownSlot(a);
if(s>=0)t.set(this._x[s],0,this._z[s]);
return t;
}


typeOf(t){
const e=this._knownSlot(t);
return e<0?'':T[this._type[e]];
}


hpOf(t){
const e=this._aliveSlot(t);
return e<0?0:this._hp[e];
}


killAll(r='cleanup'){
for(let s=0;s<t;s++){
if(this._state[s]===i)this._die(s,r);
}
}



forEachAlive(c){
const X=this._x,Z=this._z,a=this._hp,h=this._state,m=this._type,Y=this._yaw;
for(let s=0;s<t;s++){
if(h[s]!==i)continue;
c(l(s,this._gen[s]),T[m[s]],X[s],Z[s],a[s],Y[s],this._vx[s],this._vz[s],this._pitch[s]);
}
}






_die(s,i){
const t=this.ctx;
const n=this._type[s];
const o=T[n];
const x=this._x[s],z=this._z[s];
this._state[s]=eo;
this._deathTime[s]=this._t;
this._alive--;
this._aliveByType[n]--;
if(this._ringDecal[s]>=0){t.fx.removeDecal(this._ringDecal[s]);this._ringDecal[s]=-1;}
const c=this._inst[n];
const e=this._slotToInst[s];
c.setSpeed(e,0);

this._vx[s]=0;
this._vz[s]=t.world.roadSpeed;
this._pitch[s]=0;

P.id=l(s,this._gen[s]);P.type=o;P.x=x;P.z=z;P.cause=i;
t.events.emit('zombie:die',P);
this._y[s]=0;
if(i!=='bite'&&i!=='cleanup'&&i!=='grab'&&i!=='bumper'){
R.amount=ECONOMY.kill[o];R.x=x;R.y=B[n].height*eX;R.z=z;R.source='kill';
t.events.emit('coin:pickup',R);
}
}


_recycle(s){
this._die(s,'cleanup');
this._free(s);
}


_free(s){
const t=this._type[s];
const e=this._slotToInst[s];
this._slotToInst[s]=-1;
if(e>=0){


this._instToSlot[t][e]=-1;
this._inst[t].free(e);
this._instCount[t]--;
}
this._state[s]=o;
this._flags[s]=0;
this._gen[s]=(this._gen[s]+1)&C;
this._burnUntil[s]=0;
this._guardEvent[s]=-1;
this._guardLane[s]=-1;
if(this._ringDecal[s]>=0){this.ctx.fx.removeDecal(this._ringDecal[s]);this._ringDecal[s]=-1;}
this._freeStack[t][this._freeTop[t]++]=s;
if(this._hasBlob)this.ctx.render.blobShadowSlot(X+s,0,0,0);
}






step(x){
const t=this.ctx;
const c=t.squad;
this._t+=x;
this._dt=x;
this._road=t.world.roadSpeed;
this._despawnZ=t.world.despawnZ>0?t.world.despawnZ:m.despawnZ;
const u=c.x;

this._squadVx+=((u-this._prevSquadX)/x-this._squadVx)*(1-Math.exp(-eQ*x));
this._prevSquadX=u;
this._sx=u;
this._scz=c.centerZ;

const T=this._state,Z=this._z;
const n=e.common.death.free;
const r=this._road,l=this._t;
for(let t=0;t<a;t++){
const c=O[t],a=ei[t];
for(let s=c;s<a;s++){
const o=T[s];
if(o===eo){

Z[s]+=r*x;
if(l-this._deathTime[s]>=n||Z[s]>this._despawnZ)this._free(s);
continue;
}
if(o!==i)continue;
this._stepAlive(s,t);
}
}
this._stepGlobs();
this._rebuildBins();
}









_stepAlive(s,t){
if((this._flags[s]&q)!==0){this._stepAttached(s);return;}
if(t===eg)this._aiWalker(s);
else if(t===$)this._aiRunner(s);
else if(t===k)this._aiCrawler(s);
else if(t===Y)this._aiBrute(s);
else this._aiSpitter(s);
if(this._contact(s,t))return;
this._integrate(s,t);
}


_aiWalker(s){
const a=e.walker.drift;
const x=this._homeX[s]+a.amp*Math.sin(a.freq*this._t+this._phase[s]);
this._vx[s]=(x-this._x[s])/this._dt;
this._vz[s]=this._road+z[eg];
}


_aiRunner(s){
const i=this._dt;
const d=this._z[s];
let t=this._flags[s];
const a=e.runner.zigzag;
let o=this._timer[s]-i;
if(o<=0){this._targetX[s]=this._sx;o+=a.retarget;}
this._timer[s]=o;
const c=this._homeX[s];
const r=c+(this._targetX[s]-c)*(1-Math.exp(-eY*i));
this._homeX[s]=r;
const x=r+a.amp*Math.sin(v*this._t/a.period+this._phase[s]);
this._vx[s]=(x-this._x[s])/i;
this._vz[s]=this._road+z[$];
if((t&ec)===0&&d>=e.runner.screechZ){
t|=ec;
this._flags[s]=t;
this._emitTelegraphAt(s,'screech',0,0);
}

const n=this._lean[s];
const u=n+(((t&ec)?eB:0)-n)*(1-Math.exp(-eW*i));
this._lean[s]=u;
this._pitch[s]=-u;
}


_aiCrawler(s){
const i=this._dt,r=this._road;
const d=this._z[s];
let t=this._flags[s];
const n=e.crawler.lunge;
if((t&J)===0&&d>=-n.dist){
t|=J;
this._inst[k].setSpeed(this._slotToInst[s],ez);
}
if((t&J)!==0&&(t&el)===0){
t|=el;
this._flags[s]=t;
this._emitTelegraphAt(s,'lunge',n.dist,n.dist/(n.speed+r));
}
this._flags[s]=t;
let a=0,c=r+z[k];
if(t&J){
c=r+n.speed;
a=(this._sx-this._x[s])/i;
if(a<-_)a=-_;else if(a>_)a=_;
}
this._vx[s]=a;
this._vz[s]=c;

let o=this._dust[s]-i;
if(o<=0){this._emitDust(s);o+=eV;}
this._dust[s]=o;
}


_aiBrute(s){
const i=this._dt,r=this._road;
const d=this._z[s];
let t=this._flags[s]&~y;
const n=e.brute;
let a=0,c=r+z[Y];
if(this._timer2[s]>0){

let o=this._timer2[s]-i;
t|=y;
c=r;
let u=o/n.stagger.freeze;
if(u<0)u=0;else if(u>1)u=1;
this._pitch[s]=ed*Math.sin(Math.PI*(1-u));
if(o<=0){
o=0;
this._pitch[s]=(t&U)?ed:0;
this._inst[Y].setSpeed(this._slotToInst[s],(t&h)?eE:1);
}
this._timer2[s]=o;
}else{

if((t&x)===0&&d>=n.swing.ringZ){
t|=x;
this._aux[s]=0;
this._startRing(s);
}
if((t&x)!==0&&(t&K)===0){
const e=this._aux[s]+i;
this._aux[s]=e;
if(e>=n.swing.telegraph)t|=K;
}

if((t&h)===0&&d>=-n.charge.dist){
t|=h;
this._inst[Y].setSpeed(this._slotToInst[s],eE);
}
if((t&h)!==0&&(t&ew)===0){
t|=ew;
this._flags[s]=t;
this._emitTelegraphAt(s,'charge',n.charge.dist,n.charge.dist/(n.charge.speed+r));
}
if(t&h){
c=r+n.charge.speed;
a=(this._sx-this._x[s])/i;
if(a<-M)a=-M;else if(a>M)a=M;
}
if(t&U){


c=-eT;
a=0;
this._pitch[s]=ed;
if(d<=this._backZ[s]){t&=~U;this._pitch[s]=0;}
}
if(this._timer[s]>0)this._timer[s]-=i;
}
this._flags[s]=t;
this._vx[s]=a;
this._vz[s]=c;
}


_aiSpitter(s){
const i=this._dt;
const d=this._z[s];
let t=this._flags[s];
const a=e.spitter;
let o=this._road+z[es];
if((t&ey)===0&&d>=a.hold.z){
t|=eb;
const e=this._aux[s]+i;
this._aux[s]=e;
if(e>=a.hold.max)t=(t|ey)&~eb;
o=0;
}
this._flags[s]=t;
this._vx[s]=0;
this._vz[s]=o;
if(d>=a.hold.z){
let o=this._timer[s]-i;
if(o<=0){this._spit(s);o+=a.spit.every;}
this._timer[s]=o;
}
}









_contact(s,t){
const o=this._z[s];
const i=this._contactP;
if(i!==null&&o>i.zMin&&o<i.zMax&&i.touches(this._x[s],o,F[t])){
const e=this._providerContact(s,t,i);
if(e>=0)return e===1;
}
if(o>eH&&this._touchesApc(s)){
const i=this.ctx.troops;
if(t===Y){
let t=this._flags[s];
if((t&U)===0){
this._vx[s]=0;this._vz[s]=0;
if((t&y)===0&&this._timer[s]<=0&&(t&K)!==0){
if(this._swings[s]>=eu)t=this._beginBackoff(s,t);
else{
i.apcAbsorb(d[Y]);
this._swings[s]++;
this._timer[s]=e.brute.swing.cooldown;
this._emitBite(s,d[Y]);
}
}
this._flags[s]=t;
}
return false;
}
const r=d[t];
if(r>0){i.apcAbsorb(r);this._emitBite(s,r);}
this._die(s,'bite');
return true;
}
if(!(o>eU)||!this._touchesSquad(s))return false;
const c=this.ctx.squad;
if(t===Y){
let t=this._flags[s];
if((t&U)!==0)return false;
const d=(t&y)!==0;

let a=0;
if(!d){
a=(this._sx-this._x[s])/this._dt;
if(a<-I)a=-I;else if(a>I)a=I;
}
this._vx[s]=a;
if((t&x)===0){t|=x;this._aux[s]=0;this._startRing(s);}
if(o>e$){


this._vz[s]=-eT;
t|=D;
}else{
this._vz[s]=0;
if(t&D){

t&=~(D|K);
this._aux[s]=0;
}
if(!d&&!c.invulnerable&&this._timer[s]<=0&&(t&K)!==0){
if(this._swings[s]>=eu)t=this._beginBackoff(s,t);
else{
const r=this._bruteKills(c.count);
this._removeSoldiersAt(s,r);
this._swings[s]++;
this._timer[s]=e.brute.swing.cooldown;
this._emitBite(s,r);
}
}
}
this._flags[s]=t;
return false;
}
if(c.invulnerable)return false;
const r=d[t];
if(r>0){this._removeSoldiersAt(s,r);this._emitBite(s,r);}
this._die(s,'bite');
return true;
}



_providerContact(s,r,i){
const o=i.onContact(l(s,this._gen[s]),T[r],this._climb[s]===1);
if(o===C_ATTACH)return(this._flags[s]&q)!==0?0:-1;
if(o===C_CRUSH||o===C_BUMPER){this._die(s,o===C_CRUSH?'crush':'bumper');return 1;}
if(o===C_HOLD){this._vx[s]=0;this._vz[s]=0;return 0;}
if(o!==C_BRUTE||r!==Y)return-1;

let t=this._flags[s];
if((t&U)!==0)return 0;
this._vx[s]=0;this._vz[s]=0;
if((t&x)===0){t|=x;this._aux[s]=0;this._startRing(s);}
if((t&y)===0&&this._timer[s]<=0&&(t&K)!==0){
if(this._swings[s]>=eu)t=this._beginBackoff(s,t);
else{
i.onSwing(l(s,this._gen[s]));
this._swings[s]++;
this._timer[s]=e.brute.swing.cooldown;
this._emitBite(s,0);
}
}
this._flags[s]=t;
return 0;
}



_stepAttached(s){
const e=this._contactP,i=this._dt;
if(e===null){this.detach(l(s,this._gen[s]),'');return;}
e.slotPos(this._slotOf[s],ep);
const r=this._attT[s]+i;
this._attT[s]=r;
let u=r/e.slideS;
if(u>1)u=1;
const j=u*u*(3-2*u);
const d=this._x[s],z=this._z[s];
const x=this._attX[s]+(ep.x-this._attX[s])*j,a=this._attZ[s]+(ep.z-this._attZ[s])*j;
this._vx[s]=(x-d)/i;this._vz[s]=(a-z)/i;
this._x[s]=x;this._z[s]=a;
this._y[s]=e.climbY*j;
this._pitch[s]=e.climbPitch*j;
this._yaw[s]=Math.atan2(x-e.cx,a-e.cz);
const f=this._burnUntil[s]>this._t;
if(f!==((this._flags[s]&W)!==0))this._applyBurnTint(s,f);
}



setContactProvider(o){this._contactP=o&&typeof o.onContact==='function'?o:null;}


attach(a,t){
const s=this._aliveSlot(a);
if(s<0)return false;
this._flags[s]|=q;
this._slotOf[s]=t;
this._attX[s]=this._x[s];this._attZ[s]=this._z[s];this._attT[s]=0;
this._inst[this._type[s]].setSpeed(this._slotToInst[s],0.4);
return true;
}



detach(a,t){
const s=this._aliveSlot(a);
if(s<0||(this._flags[s]&q)===0)return false;
this._flags[s]&=~q;
this._slotOf[s]=-1;this._y[s]=0;this._pitch[s]=0;
if(t)this._die(s,t);
else this._inst[this._type[s]].setSpeed(this._slotToInst[s],1);
return true;
}







_bruteKills(t){
const n=e.brute.swing.killsFrac;
const o=d[Y];
if(!(n>0))return o;
const k=Math.round(n*t);
return k<1?1:(k>o?o:k);
}


_integrate(s,t){
const i=this._dt,r=this._road;
const d=this._x[s],Z=this._z[s];
const n=this._vz[s];
const M=eN[t];
let a=d+this._vx[s]*i;
if(a<-M)a=-M;else if(a>M)a=M;
const o=Z+n*i;
const u=(a-d)/i;
this._vx[s]=u;
this._x[s]=a;this._z[s]=o;
if(o>this._despawnZ){this._recycle(s);return;}



const j=z[t];
const m=n-r>j?n-r:j;
const c=this._yaw[s];


const k=Math.atan(u/m)+(u>0?-Math.PI:Math.PI);
let x=k-c;
while(x>Math.PI)x-=v;
while(x<-Math.PI)x+=v;
let e=c+x*(1-Math.exp(-eJ*i));
if(e>Math.PI)e-=v;else if(e<-Math.PI)e+=v;
this._yaw[s]=e;


const f=this._burnUntil[s]>this._t;
if(f!==((this._flags[s]&W)!==0))this._applyBurnTint(s,f);


if(t===Y&&this._ringDecal[s]>=0)this._ringSync(s);
}


_removeSoldiersAt(s,r){
this.ctx.squad.removeSoldiers(r,'bite',this._x[s],this._z[s]);
}


_emitTelegraphAt(s,x,z,r){
this._emitTelegraph(s,x,this._x[s],this._z[s],z,r);
}






_startRing(s){
const n=e.brute.swing;
const x=this._x[s],z=this._z[s];
if(this._ringDecal[s]<0){
const n=this.ctx.fx.decal('swipe',x,z,eC*2,Infinity,tt,true);
this._ringDecal[s]=(typeof n==='number'&&n>=0)?n:-1;
}
this._emitTelegraph(s,'ring',x,z,eC,n.telegraph);
}


_ringSync(s){
const t=this.ctx.fx;
const i=this._ringDecal[s];
const n=e.brute.swing;
let u=1;
if((this._flags[s]&K)===0){u=this._aux[s]/n.telegraph;if(u>1)u=1;}
else if(this._timer[s]>0)u=1-this._timer[s]/n.cooldown;
t.decalProgress(i,u);
t.moveDecal(i,this._x[s],this._z[s]);
}






_beginBackoff(s,t){
this._backZ[s]=this._z[s]-e_;
this._aux[s]=0;
const i=this._slotToInst[s];
if(this._flashT[s]!==this._t){this._flashT[s]=this._t;this._inst[Y].setHit(i,this.ctx.render.uniforms.uTime.value);}
f.id=l(s,this._gen[s]);f.x=this._x[s];f.z=this._z[s];
this.ctx.events.emit('zombie:stagger',f);
return(t|U)&~(K|D);
}


_touchesSquad(s){
return this.ctx.squad.intersectsCircle(this._x[s],this._z[s],F[this._type[s]]);
}



_touchesApc(s){
const i=this.ctx.troops;
return i!==null&&i!==undefined&&i.apcPool>0&&i.apcIntersects(this._x[s],this._z[s],F[this._type[s]]);
}


_emitDust(s){
this.ctx.fx.emit('dust',this._x[s],0,this._z[s],1);
}


_applyBurnTint(s,t){
const c=this._inst[this._type[s]];
const i=this._slotToInst[s];
if(t){this._flags[s]|=W;c.setTint(i,this._tintR[s]*tn,this._tintG[s]*tr,this._tintB[s]*ti);}
else{this._flags[s]&=~W;c.setTint(i,this._tintR[s],this._tintG[s],this._tintB[s]);}
}


_emitTelegraph(s,t,x,z,r,i){
c.id=l(s,this._gen[s]);c.kind=t;c.x=x;c.z=z;c.radius=r;c.duration=i;
this.ctx.events.emit('zombie:telegraph',c);
}


_emitBite(s,t){
E.id=l(s,this._gen[s]);E.type=T[this._type[s]];E.x=this._x[s];E.z=this._z[s];E.kills=t;
this.ctx.events.emit('zombie:bite',E);
}


_rebuildBins(){
const r=this._binHead,l=this._binNext,h=this._state,Z=this._z;
for(let b=0;b<u;b++)r[b]=-1;
for(let s=0;s<t;s++){
if(h[s]!==i)continue;
let o=Math.floor((Z[s]-H)/A);
if(o<0)o=0;else if(o>=u)o=u-1;
l[s]=r[o];
r[o]=s;
}
}






_spit($){
let s=-1;
for(let k=0;k<r;k++)if(!this._gActive[k]){s=k;break;}
if(s<0){et(this.ctx,'zombies.globs');return;}
const a=e.spitter.spit;
const x=this._x[$],z=this._z[$];
const f=e.spitter.height*eG;
const t=this._scz;

let d=this._sx-x,n=t-z;
let o=Math.sqrt(d*d+n*n)/a.speed;
const u=clamp(this._sx+this._squadVx*o,-m.steerRange,m.steerRange);
d=u-x;
o=Math.sqrt(d*d+n*n)/a.speed;
if(o<this._dt)o=this._dt;
const i=this.ctx.level?this.ctx.level.level:1;
this._gActive[s]=1;
this._gX0[s]=x;this._gY0[s]=f;this._gZ0[s]=z;
this._gTx[s]=u;this._gTz[s]=t;
this._gT[s]=0;this._gDur[s]=o;
this._gKills[s]=Math.round((i>=a.kills2FromLevel?a.kills+1:a.kills)*(this.ctx.hard?this.ctx.hard.kill:1));
this._gDecal[s]=-1;
this._gPreview[s]=0;
this._gOwner[s]=l($,this._gen[$]);
this._gCount++;

this._inst[es].setFire(this._slotToInst[$],this.ctx.render.uniforms.uTime.value);
}


_stepGlobs(){
if(this._gCount===0)return;
const t=this.ctx;
const i=this._dt;
const a=e.spitter.spit;
for(let s=0;s<r;s++){
if(!this._gActive[s])continue;
const o=this._gT[s]+i;
this._gT[s]=o;
const r=this._gDur[s]-o;
if(!this._gPreview[s]&&r<=a.preview){
this._gPreview[s]=1;


const n=t.fx.decal('arc',this._gTx[s],this._gTz[s],a.splash*2,a.preview,ta,true);
this._gDecal[s]=(typeof n==='number'&&n>=0)?n:-1;
c.id=this._gOwner[s];c.kind='spit';c.x=this._gTx[s];c.z=this._gTz[s];
c.radius=a.splash;c.duration=r>0?(r<a.preview?r:a.preview):0;
t.events.emit('zombie:telegraph',c);
}
if(this._gPreview[s]&&this._gDecal[s]>=0){
let u=1-r/a.preview;
if(u<0)u=0;else if(u>1)u=1;
t.fx.decalProgress(this._gDecal[s],u);
}
if(o>=this._gDur[s])this._impact(s);
}
}


_impact(s){
const t=this.ctx;
const a=e.spitter.spit;
const x=this._gTx[s],z=this._gTz[s];
const r=this._gKills[s];
const i=t.troops;
const c=t.squad;
let d=0;
if(i!==null&&i!==undefined&&i.apcIntersects(x,z,a.splash)){
i.apcAbsorb(r);
}else if(!c.invulnerable){

const g=c.x-x,n=c.centerZ-z;
if(g*g+n*n<a.splash*a.splash){
c.removeSoldiers(r,'spit',x,z);
d=r;
}
}
b.x=x;b.z=z;b.radius=a.splash;b.kills=d;
t.events.emit('spit:impact',b);
if(this._gDecal[s]>=0){t.fx.removeDecal(this._gDecal[s]);this._gDecal[s]=-1;}
this._gActive[s]=0;
this._gPreview[s]=0;
this._gCount--;
}












render(s){
const o=this.ctx;
const F=o.render;
const u=o.quality.params;
const k=!u.shadows&&this._hasBlob;
const P=u.hpBars==='all';
const y=s*m.step;
const n=e.common.death;
const b=n.topple,E=n.sink;
const M=e.common.hpBar;
const j=e.common.hpBarPool;
const T=this._hpMesh.instanceMatrix.array;
const c=this._hpAttr.array;
const d=this._x,Z=this._z,R=this._vx,D=this._vz,l=this._state,I=this._flags;
const O=this._hp,h=this._maxHp,S=this._yaw,N=this._pitch,C=this._deathTime,Y=this._y;
const f=this._t,L=this._road;
let t=0;

for(let s=0;s<a;s++){
const e=this._inst[s];
const a=B[s];
const p=this._instToSlot[s];
const r=this._instCount[s];
const w=e.mesh.instanceMatrix.array;
const A=e.attrs.iState.array;
const q=eS[s];
const n=eO[s];
const g=k&&a.shadow;
const U=a.height+M.above;
const H=a.hpBar==='never',G=a.hpBar==='always';
for(let k=0;k<r;k++){
const s=p[k];
if(s<0)continue;
const o=l[s];
let x,z,a;
if(o===i){
x=d[s]+R[s]*y;
z=Z[s]+D[s]*y;
a=N[s];
}else if(o===eo){

const e=f-C[s];
const r=(e<b?e/b:1)-1;
a=eF*(1+r*r*((eI+1)*r+eI));
let u=(e-b)/E;
if(u<0)u=0;else if(u>1)u=1;
A[k*4]=u;
x=d[s];
z=Z[s]+L*y;
if(g)F.blobShadowSlot(X+s,x,z,n*(1-u));
}else continue;

const r=S[s];
const u=Math.cos(r),M=Math.sin(r),v=Math.cos(a),m=Math.sin(a);
const e=k*16;
w[e]=u;w[e+1]=0;w[e+2]=-M;w[e+3]=0;
w[e+4]=M*m;w[e+5]=v;w[e+6]=u*m;w[e+7]=0;
w[e+8]=M*v;w[e+9]=-m;w[e+10]=u*v;w[e+11]=0;
w[e+12]=x;w[e+13]=Y[s];w[e+14]=z;w[e+15]=1;
if(o!==i)continue;
if(g)F.blobShadowSlot(X+s,x,z,n);
if(!H&&t<j){
const r=P?(G||(I[s]&ev)!==0):O[s]<h[s];
if(r){

const e=t*16;
T[e]=q;T[e+1]=0;T[e+2]=0;T[e+3]=0;
T[e+4]=0;T[e+5]=1;T[e+6]=0;T[e+7]=0;
T[e+8]=0;T[e+9]=0;T[e+10]=1;T[e+11]=0;
T[e+12]=x;T[e+13]=U+Y[s];T[e+14]=z;T[e+15]=1;
c[t]=O[s]/h[s];
t++;
}
}
}
e.commit();
e.mesh.visible=e.mesh.count>0;
}

this._hpMesh.count=t;
this._hpMesh.visible=t>0;
ef(this._hpMesh.instanceMatrix,t,this._hpMatRange);
ef(this._hpAttr,t,this._hpAttrRange);


let x=0;
if(this._gCount>0){
for(let s=0;s<r;s++){
if(!this._gActive[s])continue;
const o=this._gDur[s],v=Math.min(1,(this._gT[s]+y)/o),u=this._gX0[s],z=this._gY0[s],a=this._gZ0[s],n=4*eP;
w[0]=u+(this._gTx[s]-u)*v;w[1]=(z+n*v)*(1-v);w[2]=a+(this._gTz[s]-a)*v;
w[3]=(this._gTx[s]-u)/o;w[4]=(n*(1-2*v)-z)/o;w[5]=(this._gTz[s]-a)/o;w[6]=1;
writeBall(this._globMesh.instanceMatrix.array,x++*16);
}
}
this._globMesh.count=x;
this._globMesh.visible=x>0;
ef(this._globMesh.instanceMatrix,x,this._globMatRange);
}
}
