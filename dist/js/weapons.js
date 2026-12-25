/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */















































import{
InstancedMesh,InstancedBufferAttribute,Mesh,BoxGeometry,CylinderGeometry,ConeGeometry,PlaneGeometry,
MeshBasicMaterial as H,MeshStandardMaterial,AdditiveBlending as eS,DynamicDrawUsage as eO,Color,
}from'three';
import{clamp as eC,warnOnce as ee}from'./util.js';
import{WORLD as et,FIRE as a,WEAPONS as e,GEAR as n,PICKUPS as ea,PALETTE as A,BOSSES as E,JUICE as eL,QUALITY_TIERS,GATE_RULES,TROOPS}from'./data.js';




const ey=et.step;
const m=a.bullet.pool;
const x=a.shooters;
const en=QUALITY_TIERS.high.tracers;
const b=a.muzzleFlash.pool;
const e_=a.muzzleFlash.ms/1000;
const eb=a.muzzleFlash.frames;
const k=e.rocket.pool;
const j=e.laser.maxBeams;
const te=GATE_RULES.panel.depth;
const eD=Math.PI/180;


const tt=a.bullet.radius;
const tI=e.railgun.halfWidth;
const tS=e.laser.halfWidth;
const ta=a.bossAimRange;
const tn=a.bossAimYieldM>0?a.bossAimYieldM:6;
const tO=1;
const tC=0.5;
const tL=-tn*0.5;
const tr=a.bossAimYieldCol>0?a.bossAimYieldCol:0.9;


const ew=E.hitYRange;
const ti=Math.min(E.coreY,
E.coreY*(ew&&ew.length===2?(ew[0]+ew[1])*0.5:0.7));
const ts=E.coreY;
const tD=1;




const tU=a.muzzleFlash.gain;
const to=a.muzzleFlash.sizeJitter;
const tH=e.shotgun.flashScale;
const tM=e.minigun.flashScale;
const tc=e.rocket.flashScale;
const tl=e.minigun.spinFrom;
const tF=n.booster.tracerScale;
const tP=TROOPS.drone.tracerDropM;
const td=e.rocket.launchY;
const tu=e.rocket.radius;
const th=e.rocket.gateReach.x;
const tm=e.rocket.gateReach.z;
const tG=e.rocket.smokeEvery;
const tV=e.rocket.smoke.size;
const tY=e.rocket.smoke.life;
const tB=e.rocket.smoke.spread;
const tW=e.rocket.smoke.rise;


const tK=e.rocket.smoke.colorIdx;
const ek=e.rocket.meshScale;
const ex=e.rocket.tailM*ek;
const tX=e.rocket.flame.len;
const tf=e.rocket.flame.radius;
const tJ=e.rocket.flame.hdr;
const tp=e.rocket.spin;
const eU=e.railgun.boltSeconds;
const M=e.railgun.segments;
const ej=e.railgun.jitterM;
const tQ=e.railgun.rejitterS;
const tg=e.railgun.coreRadius;
const tZ=e.railgun.arcThickness;
const eH=e.railgun.arcGain;
const t$=e.railgun.flashAlpha;
const tv=e.laser.coreRadius;
const ty=e.laser.glowRadius;
const t_=e.laser.glowGain.bloom;
const ae=e.laser.glowGain.low;
const tb=e.laser.flicker;
const er=e.laser.aimSlabs;
const at=e.laser.sparkEvery;
const aa=e.laser.light.intensity;
const an=e.laser.light.distance;
const ar=e.laser.light.y;
const ai=e.laser.light.z;
const ao=e.minigun.tracerScale;
const ac=1.3;
const al=0.3;
const ad=0.22;
const au=1.25;
const ah=e.railgun.sparks;
const am=e.laser.sparks;
const tw=1;



const tk=ea.weaponSlots>0?ea.weaponSlots|0:2;
const af=4;
const q=1e-6;




const ei=0,es=1,U=2,eo=3;
const eq=new Float32Array([1,e.shotgun.dmgMult,e.minigun.dmgMult,1]);
const tx=new Float32Array([1,e.shotgun.gateHits,e.minigun.gateHits,0]);

const z=-1,ez=0,ec=1,tj=2,tq=3,W=4;
const ap=['shotgun','minigun','rocket','railgun','laser'];
const d=[e.shotgun.id,e.minigun.id,e.rocket.id,e.railgun.id,e.laser.id];
const ag=['rifle',e.shotgun.id,e.minigun.id];

const B=n.armor.id,el=n.magnet.id,y=n.chip.id,r=n.booster.id;

const eE=0,tz=1,tE=2,eM=3,eF=4,tT=5;







const o=-0;




const D={id:-1,x:-0,y:-0,z:-0,t:-0};
const p={x:-0,y:-0,z:-0,t:-0};
const v={gate:null,x:-0,y:-0,z:-0,t:-0};
const l={id:-1,x:-0,y:-0,z:-0,t:-0};
const N={gate:null,x:-0,y:-0,z:-0,t:-0};
const F={x:-0,y:-0,z:-0,t:-0};
const ed={id:-1,x:o,y:o,z:o};
const c={id:-1,x:o,y:o,z:o,t:o};
const C={id:-1,x:o,y:o,z:o};




const av={ox:o,oy:o,oz:o,dirX:o,dirZ:o,weight:o,tracerY:o,spread:o,bossOnly:false,lane:false};
const i={x:o,halfWidth:o,z0:o,z1:o,tx:o,tz:o,radius:o};
const T={x:-0,y:-0,z:-0,set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}};
const O={x:-0,y:-0,z:-0,set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}};
const eT=new Color();
const eA=new Float32Array(3);





const S=new Float64Array(4);
const R=new Float64Array(4);
const s=[0.5,0.5,0.5,0.5,null];

const I=new Float64Array(10);
const eP=8;
const eG=9;
const eN=new Float64Array(1);
const w=new Float64Array(4);
const GW=new Float64Array(1);
const ay=e.rocket.splash;

const RT=new Float64Array(2);
const eV=0,tA=1;


const f=new Float32Array(4*3);
const eu=new Float32Array(4);


function eR(){
s[0]=S[0];s[1]=S[1];s[2]=S[2];s[3]=S[3];
}


const eh={count:0,x:-0,z:-0,weapon:'rifle'};
const eY={id:'',duration:-0};
const eB={id:'',slots:0};
const h={id:''};
const eW={id:'',duration:-0};
const tN={id:''};
const g={id:'',x:-0,z:-0};
const em={x:-0,z:-0,radius:-0,kind:'rocket'};
const u={amount:-0,x:-0,y:-0,z:-0,source:'refund'};


const eI={vx:-0,vy:-0,vz:-0,spread:tB,size:tV,life:tY,gravity:-0,colorIdx:tK};
const L={vx:-0,vy:-0,vz:-0,spread:3,size:0.12,life:0.25,gravity:-6};


const ab=A.tracer.rifle,eK=e.shotgun.tracer,eX=e.minigun.tracer;
const eJ=A.tracer.drone,aw=n.chip.tracerTint;
const P=e.laser.tracer,G=e.railgun.tracer;






function ak(e,c){
eT.setHex(e);
eA[0]=eT.r*c;eA[1]=eT.g*c;eA[2]=eT.b*c;
return eA;
}






const t=new Float64Array(10);
const ef=0,ep=1,eg=2,X=3,Q=4,V=5,J=6,Y=7,ev=8,Z=9;





function $(m,o){
const s=t[ef],A=t[ep],F=t[eg],k=t[X];
const h=t[Q],w=t[V],g=t[J],W=t[Y],f=t[ev],z=t[Z];
const a=-s,I=-A,G=-F;
let b=G,e=-a;
let U=Math.sqrt(b*b+e*e);
if(U<q){b=1;e=0;U=1;}
b/=U;e/=U;
const c=0;
let v=I*e-G*c;
let n=G*b-a*e;
let r=a*c-I*b;
let u=b,y=c,H=e;
if(k!==0){
const l=Math.cos(k),t=Math.sin(k);
u=l*b+t*v;y=l*c+t*n;H=l*e+t*r;
const o=l*v-t*b,s=l*n-t*c,z=l*r-t*e;
v=o;n=s;r=z;
}
m[o]=u*h;m[o+1]=y*h;m[o+2]=H*h;m[o+3]=0;
m[o+4]=v*w;m[o+5]=n*w;m[o+6]=r*w;m[o+7]=0;
m[o+8]=a*g;m[o+9]=I*g;m[o+10]=G*g;m[o+11]=0;
m[o+12]=W;m[o+13]=f;m[o+14]=z;m[o+15]=1;
}






function ax(){}





function eQ(e){
const c={start:0,count:0};
e._grRange=c;
e.updateRanges.length=0;
e.updateRanges.push(c);
e.clearUpdateRanges=ax;
return e;
}





function eZ(e,t){
const g=e._grRange;
g.start=0;
g.count=t;
e.needsUpdate=true;
}


function _(e,t,a){
e.count=t;
e.visible=t>0;
if(t<=0)return;
eZ(e.instanceMatrix,t*16);
if(a&&e.instanceColor)eZ(e.instanceColor,t*3);
}


function K(r,z,t,C,a){
const e=new InstancedMesh(r,z,t);
e.instanceMatrix.setUsage(eO);
eQ(e.instanceMatrix);
if(C){
e.instanceColor=new InstancedBufferAttribute(new Float32Array(t*3),3);
e.instanceColor.setUsage(eO);
eQ(e.instanceColor);
}
e.frustumCulled=false;
e.castShadow=false;
e.receiveShadow=false;
e.matrixAutoUpdate=false;
e.count=0;
e.visible=false;
e.name=a;
return e;
}







const tR=new Float64Array([2463534]);
function e$(){
const c=(tR[0]*16807)%2147483647;
tR[0]=c;
return(c-1)/2147483646;
}


function aj(C){
const e=new CylinderGeometry(1,1,1,C,1,true);
e.rotateX(Math.PI/2);
e.translate(0,0,-0.5);
return e;
}




export class Weapons{
constructor(t){
this.ctx=t;
this._inited=false;


this._n=0;
this._bx=null;this._by=null;this._bz=null;this._bpx=null;this._bpz=null;
this._bdx=null;this._bdz=null;this._bvy=null;this._bspd=null;this._blife=null;
this._bw=null;this._bage=null;this._bkind=null;
this._bboss=null;

this._phase=null;



this._cfgS=0;this._cfgPer=o;this._cfgPellets=1;this._cfgKind=ei;
this._cfgSpread=o;this._cfgLife=o;this._cfgWeight=o;this._cfgScale=o;
this._aimOn=false;
this._hx=o;this._hz=o;
this._gateReachZ=-Infinity;
this._zombiesAlive=true;
this._aimBad=false;
this._aimYield=false;
this._yieldX=o;
this._cfgWarned=false;
this._stallWarned=false;

this._zSeg=false;this._bSeg=false;this._gSeg=false;this._pSeg=false;

this._winT=o;this._winShots=0;this._noShotT=o;


this._w=z;
this._wLeft=o;
this._paused=false;
this._spin=o;
this._rocketTimer=o;
this._railTimer=o;
this._shakeEst=o;
this._shotCount=0;
this._t=o;



this._stored=new Int8Array(tk).fill(z);
this._storedN=0;
this._fireReq=false;


this._gear={};
this._armorOn=false;
this._magnetOn=false;
this._chipLeft=o;
this._boosterLeft=o;


this._rn=0;
this._rx=null;this._ry=null;this._rz=null;this._rpx=null;this._rpz=null;
this._rdx=null;this._rdz=null;this._rdist=null;this._rsmoke=null;this._rroll=null;
this._rreach=null;this._rrad=null;this._rfly=null;


this._policy=null;this._polFrame=false;this._pierce=1;this._polAdd=0;this._addAcc=0;this._addK=0;this._addOn=false;
this._prov=[];this._provPrio=[];this._provN=0;this._hitProv=0;this._polSpread=o;
this._laneX=o;this._laneHW=o;this._laneZ=o;


this._mx=null;this._my=null;this._mz=null;this._mBirth=null;this._mScale=null;this._mRoll=null;
this._mHead=0;


this._railT=Infinity;
this._railOn=false;

this._railX=o;this._railY=o;this._railZ0=o;this._railZ1=o;
this._railJitT=o;
this._railPts=null;


this._beams=0;
this._lox=null;this._loy=null;this._loz=null;
this._ldx=null;this._ldy=null;this._ldz=null;this._llen=null;
this._laserSparkT=o;
this._laserLightOn=false;


this._muzzleRGB=null;this._flameRGB=null;this._laserGlowRGB=null;this._railArcRGB=null;


this.tracers=null;this.tracerGlow=null;this.muzzles=null;this.rockets=null;this.flames=null;
this.beams=null;this.beamGlow=null;this.railCore=null;this.railArcs=null;
this._muzzleFrame=null;
this._tracerLen=a.tracerLength;
this._clipX0=0.5;this._clipX0=NaN;this._clipX1=NaN;this._clipZ=NaN;
this._ownedGeometries=[];
this._ownedMaterials=[];
this._meshes=[];
}




init(){
if(this._inited)return this;


this._bx=new Float32Array(m);this._by=new Float32Array(m);this._bz=new Float32Array(m);
this._bpx=new Float32Array(m);this._bpz=new Float32Array(m);
this._bdx=new Float32Array(m);this._bdz=new Float32Array(m);this._bvy=new Float32Array(m);
this._bspd=new Float32Array(m);this._blife=new Float32Array(m);
this._bw=new Float32Array(m);this._bage=new Float32Array(m);
this._bkind=new Uint8Array(m);
this._bboss=new Uint8Array(m);
this._phase=new Float32Array(x);


this._rx=new Float32Array(k);this._ry=new Float32Array(k);this._rz=new Float32Array(k);
this._rpx=new Float32Array(k);this._rpz=new Float32Array(k);
this._rdx=new Float32Array(k);this._rdz=new Float32Array(k);
this._rdist=new Float32Array(k);this._rsmoke=new Float32Array(k);this._rroll=new Float32Array(k);
this._rreach=new Float32Array(k);this._rrad=new Float32Array(k);this._rfly=new Uint8Array(k);
this._mx=new Float32Array(b);this._my=new Float32Array(b);this._mz=new Float32Array(b);
this._mBirth=new Float32Array(b).fill(-1e9);
this._mScale=new Float32Array(b);this._mRoll=new Float32Array(b);
this._railPts=new Float32Array((M+1)*2);
this._lox=new Float32Array(j);this._loy=new Float32Array(j);this._loz=new Float32Array(j);
this._ldx=new Float32Array(j);this._ldy=new Float32Array(j);this._ldz=new Float32Array(j);
this._llen=new Float32Array(j);


this._muzzleRGB=new Float32Array(ak(A.fx.muzzle,tU));
this._flameRGB=new Float32Array(tJ);
this._laserGlowRGB=new Float32Array([P[0],P[1],P[2]]);
this._railArcRGB=new Float32Array([G[0]*eH,G[1]*eH,G[2]*eH]);

this._buildMeshes();
this._inited=true;
this.reset();
return this;
}

_buildMeshes(){
const t=this.ctx;
const e=t.render||null;
const p=e&&e.materials?e.materials:null;
const n=t.models&&t.models.geo?t.models.geo:null;
const q=e&&e.scene?e.scene:null;


let i=n&&n.tracer?n.tracer:null;
if(!i){i=new BoxGeometry(0.04,0.04,a.tracerLength);this._ownedGeometries.push(i);}
let h=p&&typeof p.tracer==='function'?p.tracer():null;
if(!h)h=this._own(new H({color:0xFFFFFF,toneMapped:false}));
this.tracers=K(i,h,en,true,'weapons.tracers');
this._tracerLen=i.parameters&&i.parameters.depth>0?i.parameters.depth:a.tracerLength;



this.tracerGlow=null;
const d=e&&e.textures&&e.textures.glow?e.textures.glow:null;
if(d){
const e=new PlaneGeometry(1,1);
this._ownedGeometries.push(e);
const h=this._own(new H({
color:0xFFFFFF,map:d,transparent:true,depthWrite:false,blending:eS,toneMapped:false,fog:false,
}));
this.tracerGlow=K(e,h,en,true,'weapons.tracerGlow');
this.tracerGlow.renderOrder=2;
}


const g=n&&n.muzzle?n.muzzle.clone():new PlaneGeometry(a.muzzleFlash.size,a.muzzleFlash.size);
this._ownedGeometries.push(g);
this._muzzleFrame=new InstancedBufferAttribute(new Float32Array(b),1);
this._muzzleFrame.setUsage(eO);
eQ(this._muzzleFrame);
g.setAttribute('iFrame',this._muzzleFrame);
const z=e&&e.textures&&e.textures.muzzle?e.textures.muzzle:null;
const v=this._own(new H({
color:0xFFFFFF,map:z,transparent:true,depthWrite:false,blending:eS,
toneMapped:false,fog:false,
}));
if(z){
const C=eb>0?eb:1;
const a=(1/C).toFixed(6);
v.onBeforeCompile=function _(e){
e.vertexShader=e.vertexShader
.replace('#include <common>','#include <common>\nattribute float iFrame;')
.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_MAP\n\tvMapUv.x = vMapUv.x * '+a+' + iFrame * '+a+';\n#endif');
};
v.customProgramCacheKey=function _(){return'gr:muzzle';};
}
this.muzzles=K(g,v,b,true,'weapons.muzzles');
this.muzzles.renderOrder=2;


const C=this._own(new H({
color:0xFFFFFF,transparent:true,depthWrite:false,blending:eS,toneMapped:false,fog:false,
}));


let y=n&&n.rocket?n.rocket:null;
if(!y){
y=new CylinderGeometry(0.09,0.09,0.75,8);
y.rotateX(Math.PI/2);
this._ownedGeometries.push(y);
}
const o=!!(y.attributes&&y.attributes.color);
let u=null;
if(p&&typeof p.standard==='function'){
u=p.standard(o?0xFFFFFF:A.props.barricade,{
vertexColors:o,roughness:A.material.metal.roughness,metalness:A.material.metal.metalness,
});
}
if(!u){
u=this._own(new MeshStandardMaterial({
color:o?0xFFFFFF:A.props.barricade,vertexColors:o,
roughness:A.material.metal.roughness,metalness:A.material.metal.metalness,
}));
}
this.rockets=K(y,u,k,false,'weapons.rockets');
const m=new ConeGeometry(1,1,8,1,true);
m.rotateX(Math.PI/2);
m.translate(0,0,0.5);
this._ownedGeometries.push(m);
this.flames=K(m,C,k,true,'weapons.rocketFlames');
this.flames.renderOrder=2;


const x=aj(10);
this._ownedGeometries.push(x);
let l=p&&typeof p.hdrBasic==='function'?p.hdrBasic(P[0],P[1],P[2]):null;
if(!l)l=this._own(this._hdrMaterial(P));
this.beams=K(x,l,j,false,'weapons.lasers');
this.beamGlow=K(x,C,j,true,'weapons.laserGlow');
this.beamGlow.renderOrder=2;


let r=p&&typeof p.hdrBasic==='function'?p.hdrBasic(G[0],G[1],G[2]):null;
if(!r)r=this._own(this._hdrMaterial(G));
this.railCore=new Mesh(x,r);
this.railCore.name='weapons.rail';
this.railCore.frustumCulled=false;
this.railCore.matrixAutoUpdate=false;
this.railCore.castShadow=false;
this.railCore.receiveShadow=false;
this.railCore.visible=false;
const c=new BoxGeometry(1,1,1);
c.translate(0,0,-0.5);
this._ownedGeometries.push(c);
this.railArcs=K(c,C,M,true,'weapons.railArcs');
this.railArcs.renderOrder=2;

this._meshes.push(this.tracers,this.muzzles,this.rockets,this.flames,this.beams,this.beamGlow,this.railCore,this.railArcs);
if(this.tracerGlow!==null)this._meshes.push(this.tracerGlow);
if(q)for(let i=0;i<this._meshes.length;i++)q.add(this._meshes[i]);
}


_hdrMaterial(P){
const e=new H({toneMapped:false});
e.color.setRGB(P[0],P[1],P[2]);
return e;
}

_own(e){this._ownedMaterials.push(e);return e;}


reset(){
if(!this._inited)return;
this._clipX0=NaN;this._clipX1=NaN;this._clipZ=NaN;

if(this._w!==z){
h.id=d[this._w];
this._w=z;
this._emit('weapon:end',h);
}
this._wLeft=0;


this._storedN=0;
this._stored.fill(z);
this._fireReq=false;
if(this._armorOn)this._endGear(B);
if(this._magnetOn)this._endGear(el);
if(this._chipLeft>0)this._endGear(y);
if(this._boosterLeft>0)this._endGear(r);
this._armorOn=false;this._magnetOn=false;this._chipLeft=0;this._boosterLeft=0;

this._n=0;
this._rn=0;
this._paused=false;
this._addAcc=0;this._addK=0;
this.setPolicy(null);
this._prov.length=0;this._provPrio.length=0;this._provN=0;
this._spin=0;
this._rocketTimer=0;
this._railTimer=0;
this._shakeEst=0;
this._shotCount=0;
this._aimOn=false;
this._aimBad=false;
this._aimYield=false;
this._yieldX=0;
this._winT=0;this._winShots=0;this._noShotT=0;
this._t=0;
this._mHead=0;
this._mBirth.fill(-1e9);
this._railT=Infinity;
this._railOn=false;
this._beams=0;
this._laserSparkT=0;
this._setLaserLight(false);


const e=this.ctx.rngShot;
for(let i=0;i<x;i++)this._phase[i]=e?e.next():(i+0.5)/x;

for(let i=0;i<this._meshes.length;i++){
const m=this._meshes[i];
if(m.isInstancedMesh)m.count=0;
m.visible=false;
}
}

dispose(){
if(!this._inited)return;
this.reset();
const e=this.ctx.render;
const a=e&&e.scene?e.scene:null;
for(let i=0;i<this._meshes.length;i++){
const m=this._meshes[i];
if(a)a.remove(m);else if(m.parent)m.parent.remove(m);
if(m.isInstancedMesh)m.dispose();
}
for(let i=0;i<this._ownedGeometries.length;i++)this._ownedGeometries[i].dispose();
for(let i=0;i<this._ownedMaterials.length;i++)this._ownedMaterials[i].dispose();
this._meshes.length=0;
this._ownedGeometries.length=0;
this._ownedMaterials.length=0;
this._inited=false;

}





get weapon(){return this._w===z?null:d[this._w];}

get weaponTimeLeft(){return this._w===z?0:(this._wLeft>0?this._wLeft:0);}

get storedCount(){return this._storedN;}

storedId(i){return i>=0&&i<this._storedN?d[this._stored[i]]:null;}

get canFire(){return this._storedN>0&&this._w===z;}

get gear(){return this._gear;}

get fireRateMult(){return this._chipLeft>0?1+n.chip.rateBonus:1;}

get damageMult(){return this._boosterLeft>0?1+n.booster.dmgBonus:1;}

get liveBullets(){return this._n;}


squadDps(){
const e=this.ctx.squad;
const C=e?e.count:0;
if(!(C>0))return 0;
return C*this._profileDamage()*this._profileRate()*this.fireRateMult*this.damageMult*a.accuracy;
}


bulletWeight(){
const e=this.ctx.squad;
const C=e?e.count:0;
const p=this._baseWeight();
if(!(C>0)||this._w===W)return p;
this._fireConfig(C);
return this._cfgWeight;
}






_baseWeight(){
const e=this.ctx.squad;
const C=e?e.count:0;
return C/a.weightDiv>1?C/a.weightDiv:1;
}








spawnBullet(x,y,z,e,t,i,s,o,r){
if(!this._inited)return false;
let k=ei;
if(r==='drone')k=eo;
else if(r==='shotgun')k=es;
else if(r==='minigun')k=U;
const l=Math.sqrt(e*e+t*t);
if(!(l>q)){e=0;t=-1;}else{e/=l;t/=l;}
I[0]=x;I[1]=y;I[2]=z;I[3]=e;I[4]=t;
I[5]=i>0?i:a.bullet.speed;I[6]=s>0?s:a.bullet.life;I[7]=o>0?o:1;
I[eP]=0;
return this._spawn(k);
}





setPolicy(t){
this._policy=t&&typeof t.shot==='function'?t:null;
this._polFrame=this._policy!==null&&typeof t.weaponFrame==='function';
this._pierce=this._policy!==null&&t.pierce>=1?t.pierce:1;
this._polAdd=this._policy!==null&&t.weaponAdd>0?t.weaponAdd:0;
}

get policy(){return this._policy;}


addTarget(e,t){
if(!e||typeof e.hitTestSeg!=='function'||typeof e.applyHit!=='function')return;
this.removeTarget(e);
const r=Number.isFinite(t)?t:0;
let i=this._provN;
while(i>0&&this._provPrio[i-1]>r)i--;
this._prov.splice(i,0,e);this._provPrio.splice(i,0,r);
this._provN=this._prov.length;
}

removeTarget(a){
const i=this._prov.indexOf(a);
if(i>=0){this._prov.splice(i,1);this._provPrio.splice(i,1);this._provN=this._prov.length;}
}

get targetCount(){return this._provN;}
targetAt(i){return i>=0&&i<this._provN?this._prov[i]:null;}


_frame(c){
if(!this._polFrame)return false;
i.x=0;i.halfWidth=0;i.z0=a.muzzleOffset[2];i.z1=et.spawnZ;i.tx=NaN;i.tz=NaN;i.radius=0;
return this._policy.weaponFrame(c,i)!==false;
}










storeWeapon(a){
const t=d.indexOf(a);
if(t<0){ee('weapons.unknown.'+a,'weapons.storeWeapon: unknown weapon id '+a);return false;}
if(this._storedN>=tk){
this._emitRefund();
return false;
}
this._stored[this._storedN++]=t;
eB.id=a;eB.slots=this._storedN;
this._emit('weapon:stored',eB);
return true;
}







requestFire(){
if(!this.canFire)return false;
this._fireReq=true;
return true;
}


_emitRefund(){
const e=this.ctx.squad;
u.amount=ea.replaceRefund;u.source='refund';
u.x=e?e.x:0;u.y=tw;u.z=0;
this._emit('coin:pickup',u);
}








_stepStored(){
if(this._fireReq){
this._fireReq=false;
if(this._storedN>0&&this._w===z){
const i=this._stored[0];
for(let i=1;i<this._storedN;i++)this._stored[i-1]=this._stored[i];
this._storedN--;
this._stored[this._storedN]=z;
this.startWeapon(d[i]);
}
}
if(this._storedN===0)return;
const e=this.ctx.level;
const t=e?e.phase:null;
if(t!=='won'&&t!=='lost')return;
const x=t==='won'?this._storedN:0;
this._storedN=0;
this._stored.fill(z);
for(let i=0;i<x;i++)this._emitRefund();
}






startWeapon(a){
const t=d.indexOf(a);
if(t<0){ee('weapons.unknown.'+a,'weapons.startWeapon: unknown weapon id '+a);return;}
if(this._w!==z){

this._emitRefund();
h.id=d[this._w];
const e=this._w===W;
this._w=z;
this._emit('weapon:end',h);
if(e&&t!==W){this._beams=0;this._setLaserLight(false);}
}
const n=e[ap[t]];
this._w=t;
this._wLeft=n.duration;
this._spin=0;
this._rocketTimer=0;
this._railTimer=0;
this._laserSparkT=0;
if(t===W)this._setLaserLight(true);
eY.id=a;eY.duration=n.duration;
this._emit('weapon:start',eY);
}






startGear(t){
const a=this.ctx;
const e=a.squad;
if(t===B){
const C=e?e.count:0;
if(e&&typeof e.setArmor==='function')e.setArmor(C<n.armor.platesCap?C:n.armor.platesCap);
this._armorOn=true;
this._gear[B]=n.armor.duration;
this._emitGearStart(B,n.armor.duration);
}else if(t===el){
if(this._magnetOn){
u.amount=ea.duplicateCoins;u.source='duplicate';
u.x=e?e.x:0;u.y=tw;u.z=0;
this._emit('coin:pickup',u);
return;
}
const t=a.pickups;
if(t&&typeof t.setMagnet==='function')t.setMagnet(n.magnet.radius);
this._magnetOn=true;
this._gear[el]=n.magnet.duration;
this._emitGearStart(el,n.magnet.duration);
}else if(t===y){
this._chipLeft=n.chip.duration;
this._gear[y]=this._chipLeft;
this._emitGearStart(y,n.chip.duration);
}else if(t===r){
this._boosterLeft=n.booster.duration;
this._gear[r]=this._boosterLeft;
this._emitGearStart(r,n.booster.duration);
}else{
ee('weapons.unknownGear.'+t,'weapons.startGear: unknown gear id '+t);
}
}


pauseTimers(e){this._paused=!!e;}

_emitGearStart(e,t){
eW.id=e;eW.duration=t;
this._emit('gear:start',eW);
}


_endGear(t){
if(t===B)this._armorOn=false;
else if(t===el){
this._magnetOn=false;
const t=this.ctx.pickups;
if(t&&typeof t.setMagnet==='function')t.setMagnet(n.magnet.baseRadius);
}else if(t===y)this._chipLeft=0;
else if(t===r)this._boosterLeft=0;
delete this._gear[t];
tN.id=t;
this._emit('gear:end',tN);
}

_endWeapon(){
const r=this._w;
if(r===z)return;
this._w=z;
this._wLeft=0;
this._spin=0;
if(r===W){this._beams=0;this._setLaserLight(false);}
h.id=d[r];
this._emit('weapon:end',h);
}

_emit(c,a){
const e=this.ctx.events;
if(e)e.emit(c,a);
}

_drop(r){
const e=this.ctx.debug;
if(e&&e.dropped)e.dropped[r]=(e.dropped[r]|0)+1;
}


_profileDamage(){
const p=this.ctx.profile;
return p&&p.damage>0?p.damage:a.dmgBase;
}


_profileRate(){
const p=this.ctx.profile;
return p&&p.fireRate>0?p.fireRate:a.rateBase;
}


_setLaserLight(C){
const m=this.ctx.render;
const t=m&&m.lights?m.lights.laser:null;
this._laserLightOn=C;
if(!t)return;
if(C){
if(t.color&&typeof t.color.setHex==='function')t.color.setHex(e.laser.color);
t.distance=an;
t.intensity=aa;
if(t.visible===false)t.visible=true;
}else{
t.intensity=0;
}
}




step(c){
if(!this._inited)return;
const e=this.ctx;
this._t+=c;
this._stepStored();
this._stepTimers(c);
this._detectQueries();

const a=e.squad||null;
const C=a!==null?a.count:0;
this._shotCount=0;
this._aimOn=this._computeAim(a);

if(C>0&&a!==null){
if(this._w===W){
this._stepLaser(c,C,a);
if(this._polAdd>0)this._fireRifles(c,C,a);
}else{
this._beams=0;
this._fireRifles(c,C,a);
if(this._w===tj)this._stepRocketLauncher(c,a);
else if(this._w===tq)this._stepRailgun(c,a);
}
}else{
this._beams=0;
}

this._updateBroadphase();
this._stepBullets(c);
this._stepRockets(c);
this._stepRailVisual(c);
this._stepShake(c);
this._stepDiagnostics(c,C);

if(this._shotCount>0){

eh.count=this._shotCount;
eh.x=a!==null?a.x:0;
eh.z=0;
eh.weapon=ag[this._cfgKind]||'rifle';
this._emit('shot',eh);
}
}






_stepDiagnostics(c,C){
const t=this.ctx.debug;
if(!t)return;
const r=this._w===W?this._beams:0;
this._winT+=c;
this._winShots+=this._shotCount;
if(this._winT>=1){
t.shotsPerSec=Math.round(this._winShots/this._winT);
this._winT=0;
this._winShots=0;
}
t.laserBeams=r;
if(!t.enabled)return;
const e=this.ctx.state;
const o=!!e&&typeof e.is==='function'&&e.is('playing');
if(!(C>0)||!o||this._shotCount>0||r>0){this._noShotT=0;return;}
this._noShotT+=c;
if(this._stallWarned||this._noShotT<tD)return;

if(this._cfgS*this._cfgPer*this._cfgScale*this._noShotT<2)return;
this._stallWarned=true;
ee('weapons.noShots','weapons: no shot for '+this._noShotT.toFixed(2)+' s with C = '+C
+' (shooters '+this._cfgS+', per '+this._cfgPer+', scale '+this._cfgScale+', weight '+this._cfgWeight
+', weapon '+(this.weapon||'rifle')+', aim '+this._aimOn+', bullets '+this._n+')');
}


_stepTimers(c){
if(!this._paused){
if(this._w!==z){
this._wLeft-=c;
if(this._wLeft<=0)this._endWeapon();
}
if(this._chipLeft>0){
this._chipLeft-=c;
if(this._chipLeft<=0)this._endGear(y);
else this._gear[y]=this._chipLeft;
}
if(this._boosterLeft>0){
this._boosterLeft-=c;
if(this._boosterLeft<=0)this._endGear(r);
else this._gear[r]=this._boosterLeft;
}
}
if(this._w===ec)this._spin+=c;
if(this._armorOn){

const e=this.ctx.squad;
if(e&&e.armor<=0)this._endGear(B);
}
}


_detectQueries(){
const t=this.ctx;
const e=t.zombies,b=t.boss,p=t.gates,g=t.pickups;
this._zSeg=!!e&&typeof e.hitTestSeg==='function';
this._bSeg=!!b&&typeof b.hitTestSeg==='function';
this._gSeg=!!p&&typeof p.hitTestSeg==='function';
this._pSeg=!!g&&typeof g.hitTestSeg==='function';
}










_computeAim(a){
const t=this.ctx;
const k=t.world;
const e=t.boss;
this._aimBad=false;
this._aimYield=false;
if(!k||!k.bossActive||!e||typeof e.aimPoint!=='function')return false;
e.aimPoint(O);
const n=O.x,c=O.y,r=O.z;
if(!(n-n===0&&c-c===0&&r-r===0)){this._aimBad=true;return false;}
if(!(r<0))return false;
const z=a!==null?a.x:0;
const m=n-z;
if(m*m+r*r>ta*ta)return false;
const p=t.zombies;
if(p&&typeof p.nearest==='function'&&p.nearest(z,tL,ed)
&&ed.z>=-tn&&ed.z<=tC){
const x=k.squadHalfWidth>0?k.squadHalfWidth:0;
const t=ed.x-z;
const p=x+tO;
if(t<=p&&t>=-p){this._aimYield=true;this._yieldX=ed.x;}
}
return true;
}


_inYieldColumn(c){
if(!this._aimYield)return false;
const C=c-this._yieldX;
return C<=tr&&C>=-tr;
}





_fireConfig(C){
const r=this._polAdd>0?z:this._w;
let n=1,c=1,y=ei,s=a.bullet.spreadDeg,o=a.bullet.life;
if(r===ez){
n=e.shotgun.rateMult;
c=e.shotgun.pellets;
y=es;
o=e.shotgun.range/a.bullet.speed;
}else if(r===ec){
const r=e.minigun.spinUp;
const c=r>0?eC(this._spin/r,0,1):1;
n=tl+(e.minigun.rateMult-tl)*c;
y=U;
s=e.minigun.spreadDeg;
}else if(r===tj){
n=e.rocket.rifleKeep;
}else if(r===tq){
n=e.railgun.rifleKeep;
}
const S=C<x?C:x;
const p=this._profileRate()*this.fireRateMult*n;
const t=S*p*c;
const i=t<a.spawnRateCap?t:a.spawnRateCap;
const g=C/a.weightDiv>1?C/a.weightDiv:1;
this._cfgS=S;
this._cfgPer=p;
this._cfgPellets=c;
this._cfgKind=y;
this._cfgSpread=s*eD;
this._cfgLife=o;
this._cfgScale=t>0?i/t:0;
this._cfgWeight=t>0?g*(t/i):g;
}


_cfgValid(){
const i=this._cfgPer,s=this._cfgScale,w=this._cfgWeight;
return i>0&&i<Infinity&&s>0&&s<Infinity&&w>0&&w<Infinity;
}






_baseRifleConfig(C){
if(!this._cfgWarned){
this._cfgWarned=true;
ee('weapons.fireConfig','weapons: invalid fire config (per '+this._cfgPer+', scale '+this._cfgScale
+', weight '+this._cfgWeight+', aim '+(this._aimBad?'non-finite':'ok')+') - firing the base rifle config');
}
const S=C<x?C:x;
const o=a.rateBase;
const t=S*o;
const i=t<a.spawnRateCap?t:a.spawnRateCap;
const g=C/a.weightDiv>1?C/a.weightDiv:1;
this._cfgS=S;
this._cfgPer=o;
this._cfgPellets=1;
this._cfgKind=ei;
this._cfgSpread=a.bullet.spreadDeg*eD;
this._cfgLife=a.bullet.life;
this._cfgScale=t>0?i/t:0;
this._cfgWeight=t>0?g*(t/i):g;
}


_fireRifles(c,C,a){
this._fireConfig(C);
if(this._aimBad||!this._cfgValid())this._baseRifleConfig(C);
if(this._policy!==null)this._policyConfig(C);
const x=this._cfgS;
const l=this._cfgPer*this._cfgScale*c;
if(!(l>0))return;
const p=this._phase;
for(let i=0;i<x;i++){
let o=p[i]-l;
let r=0;
while(o<=0&&r<4){
o+=1;
r++;
this._shoot(i,a);
}
p[i]=o>0?o:1;
}
if(this._polAdd>0&&(this._w===ez||this._w===ec))this._fireAdd(c,a);
}



_fireAdd(c,C){
const l=this._w===ez,y=l?es:U,r=e.minigun.spinUp;
const o=l?e.shotgun.pellets:1,s=l||!(r>0)?1:eC(this._spin/r,0,1);
const t=this._cfgS,g=t*this._cfgPer*this._cfgScale*this._polAdd*s/o;
this._cfgKind=y;this._cfgPellets=o;this._cfgWeight/=eq[y];
if(l)this._cfgLife=e.shotgun.range/a.bullet.speed;
this._addOn=true;
for(this._addAcc+=g*c;this._addAcc>=1;this._addAcc-=1){
this._shoot(this._addK,C);
this._addK=this._addK+1<t?this._addK+1:0;
}
this._addOn=false;
}



_policyConfig(C){
const p=this._policy;
const t=this._cfgS*this._cfgPer*this._cfgPellets;
let r=typeof p.rate==='function'?p.rate(C):0;
if(!(r>0))r=t<a.spawnRateCap?t:a.spawnRateCap;
if(r>a.spawnRateCap)r=a.spawnRateCap;
const g=C/a.weightDiv>1?C/a.weightDiv:1;
if(t>0){this._cfgScale=r/t;this._cfgWeight=g*(t/r);}
this._polSpread=0;this._laneHW=0;
if(this._w===ez&&this._frame(e.shotgun.id)&&i.halfWidth>0)this._polSpread=Math.atan(i.halfWidth/e.shotgun.range);
else if(this._w===ec&&this._frame(e.minigun.id)&&i.halfWidth>0){this._laneX=i.x;this._laneHW=i.halfWidth;this._laneZ=i.z1;}
}



_shoot(m,v){
const r=this.ctx.rngShot,p=this._policy;
v.shooterPosition(m,T);
let x=T.x,y=T.y,z=T.z;
const i=this._cfgKind,f=this._cfgLife,s=a.bullet.speed;
let C=this._cfgWeight,b=0,t=-1,o=0,u=this._cfgSpread,n=e.shotgun.fanDeg*eD;
let k=false;
if(p!==null){
const a=av;
a.ox=x;a.oy=y;a.oz=z;a.dirX=0;a.dirZ=-1;a.weight=1;
a.tracerY=typeof p.tracerY==='number'?p.tracerY:NaN;a.spread=0;a.bossOnly=false;a.lane=this._addOn;
if(p.shot(m,a)===false)return;
C*=a.weight;
if(!(C>0))return;
x=a.ox;y=a.oy;z=a.oz;b=a.dirX;t=a.dirZ;
const l=Math.sqrt(b*b+t*t);
if(l>q){b/=l;t/=l;}else{b=0;t=-1;}
if(a.tracerY===a.tracerY)o=(a.tracerY-y)/f;
u=a.spread>0?a.spread:0;
if(this._polSpread>0&&this._polSpread<n)n=this._polSpread;
I[eG]=a.bossOnly===true?1:0;
k=this._laneHW>0&&i===U&&a.bossOnly!==true;
}else if(this._aimOn&&!this._inYieldColumn(x)){
const e=O.x-x,r=O.z-z;
const l=Math.sqrt(e*e+r*r);
if(l>E.radius){
b=e/l;t=r/l;

const C=l-E.radius;
if(ti>y)o=(ti-y)*s/(C>1?C:1);
}
}
I[eP]=o;
const d=this._cfgPellets,c=d>1?(2*n)/(d-1):0;
for(let o=0;o<d;o++){
let m=r?r.range(-u,u):0;
if(d>1)m+=-n+o*c;
const l=Math.cos(m),e=Math.sin(m);
I[0]=x;I[1]=y;I[2]=z;I[3]=b*l-t*e;I[4]=b*e+t*l;I[5]=s;I[6]=f;I[7]=C;
if(k)this._toLane(r);
this._spawn(i);
}
I[eG]=0;
v.setFireVisual(m);
I[0]=x;I[1]=y;I[2]=z;
if(this._w!==W)this._flash(i===es?tH:(i===U?tM:1));
this._shotCount++;
}



_toLane(e){
const x=I[0],z=I[2],n=I[4],o=I[5]*I[6];
const C=z-this._laneZ<o?z-this._laneZ:o;
if(!(C>0))return;
const p=this._laneHW,y=this._laneX;
if(!this._addOn&&n<-q){const t=x+I[3]*C/-n-y;if(t<=p&&t>=-p)return;}
const t=y+(e?e.range(-p,p):0)-x,l=Math.sqrt(t*t+C*C);
I[3]=t/l;I[4]=-C/l;
}


_spawn(c){
if(this._n>=m){this._drop('weapons.bullets');return false;}
const x=I[0],y=I[1],z=I[2],n=I[3],t=I[4],o=I[5],p=I[6],j=I[7];
const r=this._n++;
this._bx[r]=x;this._by[r]=y;this._bz[r]=z;
this._bpx[r]=x;this._bpz[r]=z;
this._bdx[r]=n;this._bdz[r]=t;
this._bspd[r]=o;this._blife[r]=p;
this._bw[r]=j;this._bage[r]=0;
this._bkind[r]=c;


this._bvy[r]=c===eo&&y>a.bullet.y?-(y-a.bullet.y)*o/tP:I[eP];
this._bboss[r]=I[eG];
return true;
}


_free(r){
const e=--this._n;
if(r===e)return;
this._bx[r]=this._bx[e];this._by[r]=this._by[e];this._bz[r]=this._bz[e];
this._bpx[r]=this._bpx[e];this._bpz[r]=this._bpz[e];
this._bdx[r]=this._bdx[e];this._bdz[r]=this._bdz[e];this._bvy[r]=this._bvy[e];
this._bspd[r]=this._bspd[e];this._blife[r]=this._blife[e];
this._bw[r]=this._bw[e];this._bage[r]=this._bage[e];
this._bkind[r]=this._bkind[e];
this._bboss[r]=this._bboss[e];
}


_stepBullets(c){
if(this._n===0)return;
const t=this.ctx;
const n=t.world;
const d=n?n.roadSpeed*c:0;
const m=t.zombies||null;
const i=n&&n.bossActive&&t.boss?t.boss:null;
const C=t.gates||null;
const k=t.pickups||null;
const h=a.bullet.y;
const $=ts;
const p=this._bx,f=this._by,R=this._bz,w=this._bdx,T=this._bdz,E=this._bvy;
const e=this._bspd,u=this._blife,s=this._bage,N=this._bkind,A=this._bboss;
const v=this._policy!==null&&this._policy.crowdOnly===true;
let r=0;
while(r<this._n){
const g=e[r];
const n=p[r],y=R[r];
const x=n+w[r]*g*c;
const z=y+T[r]*g*c;
this._bpx[r]=n;this._bpz[r]=y;
p[r]=x;R[r]=z;


let U=f[r]+E[r]*c;
const a=U<h,j=U>$;
if(a)U=h;
if(j)U=$;
if(a||j)E[r]=0;
f[r]=U;
u[r]-=c;
s[r]+=c;
const l=N[r]===eo;
const B=A[r]===1;

S[0]=n;S[1]=y+d;S[2]=x;S[3]=z;
const t=B?this._sweep(null,i,null,null,tt,false)
:this._sweep(m,v&&!l?null:i,l?null:C,l?null:k,tt,true);
if(t!==eE){
this._applyBulletHit(t,r,m,i,C,k);
this._free(r);
continue;
}
if(u[r]<=0){this._free(r);continue;}
r++;
}
}









_sweep(r,u,a,i,t,W){

const o=S[1],z=S[3];
if(a!==null&&(o<z?o:z)>this._gateReachZ)a=null;
if(!this._zombiesAlive)r=null;
const x=W?this._provN:0;
if(r===null&&u===null&&a===null&&i===null&&x===0)return eE;
let k=false;
let e=eE,n=2;
if(r!==null){
let h;
if(this._zSeg)h=r.hitTestSeg(S,t,D);
else{eR();k=true;h=r.hitTestSegment(s[0],s[1],s[2],s[3],t,D);}
if(h){e=tz;n=D.t;this._hx=D.x;this._hz=D.z;}
}
for(let i=0;i<x;i++){
const r=this._prov[i];
if(r.alive===0)continue;
if(r.hitTestSeg(S,t,c)&&c.t<n){
e=tT;n=c.t;this._hx=c.x;this._hz=c.z;this._hitProv=i;
C.id=c.id;C.x=c.x;C.y=c.y;C.z=c.z;
}
}
if(u!==null){
let h;
if(this._bSeg)h=u.hitTestSeg(S,t,p);
else{if(!k){eR();k=true;}h=u.hitTestSegment(s[0],s[1],s[2],s[3],t,p);}
if(h&&p.t<n){e=tE;n=p.t;this._hx=p.x;this._hz=p.z;}
}
if(a!==null){
let h;
if(this._gSeg)h=a.hitTestSeg(S,v);
else{if(!k){eR();k=true;}h=a.hitTestSegment(s[0],s[1],s[2],s[3],v);}
if(h&&v.t<n){e=eM;n=v.t;this._hx=v.x;this._hz=v.z;}
}
if(i!==null){
let h;
if(this._pSeg)h=i.hitTestSeg(S,l);
else{if(!k){eR();k=true;}h=i.hitTestSegment(s[0],s[1],s[2],s[3],l);}
if(h&&l.t<n){e=eF;n=l.t;this._hx=l.x;this._hz=l.z;}
}
return e;
}


_bossLine(e,t,a){
if(this._bSeg)return e.hitTestSeg(R,t,a);
return e.hitTestSegment(R[0],R[1],R[2],R[3],t,a);
}






_updateBroadphase(){
const t=this.ctx;
const C=t.gates;
let o=-Infinity;
if(C){
const e=C.activeEvent;
if(e)o=e.z+te*0.5+0.05;
}
this._gateReachZ=o;
const e=t.zombies;
this._zombiesAlive=!e||typeof e.alive!=='number'||e.alive>0;
}


_applyBulletHit(t,r,d,u,e,a){
const m=this._bw[r];
const i=this._bkind[r];
if(t===tz){
d.damage(D.id,m*this._profileDamage()*this.damageMult*eq[i],D.x,D.y,D.z,'bullet');
}else if(t===tE){
u.damage(m*this._profileDamage()*this.damageMult*eq[i],m*tx[i],p.x,p.y,p.z);
}else if(t===eM){
const t=v.gate;
if(t)e.applyHit(t.id,m*tx[i],v.x,v.y,v.z);
}else if(t===eF){
a.hit(l.id);
}else if(t===tT){

this._prov[this._hitProv].applyHit(C.id,m*this._profileDamage()*this.damageMult*eq[i],i===eo?1:this._pierce,
C.x,C.y,C.z,'bullet');
}
}


_provCircle(x,z,o,t,a){
for(let i=0;i<this._provN;i++){
const e=this._prov[i];
if(e.alive!==0&&typeof e.damageInCircle==='function')e.damageInCircle(x,z,o,t,a);
}
}

_provLine(x,y,z,o,t,a){
for(let i=0;i<this._provN;i++){
const e=this._prov[i];
if(e.alive!==0&&typeof e.damageInLine==='function')e.damageInLine(x,y,z,o,t,Infinity,a);
}
}


_flash(a){
const x=I[0],y=I[1],z=I[2];
const r=this._mHead;
this._mHead=r+1<b?r+1:0;
const e=this.ctx.rngFx;
this._mx[r]=x;this._my[r]=y;this._mz[r]=z;
this._mBirth[r]=this._t;
this._mScale[r]=a*(1+(e?e.range(-to,to):0));
this._mRoll[r]=e?e.range(0,Math.PI*2):0;
}



_stepRocketLauncher(c,a){
this._rocketTimer-=c;
if(this._rocketTimer>0)return;
this._rocketTimer+=e.rocket.every;
if(this._rocketTimer<0)this._rocketTimer=0;
this._launchRocket(a);
}

_launchRocket(a){
if(this._rn>=k){this._drop('weapons.rockets');return;}
const x=a.x;
const z=a.centerZ;
let o=0,c=-1;
let n=e.rocket.maxRange,j=0,y=0;
if(this._frame(e.rocket.id)){


y=i.tx===i.tx&&i.tz===i.tz?1:0;
const e=(y?i.tx:i.x)-x,t=(y?i.tz:i.z1)-z;
const l=Math.sqrt(e*e+t*t);
if(l>q){o=e/l;c=t/l;if(l<n)n=l;}
j=i.radius;
}else if(this._aimOn&&!this._aimYield){
const e=O.x-x,t=O.z-z;
const l=Math.sqrt(e*e+t*t);
if(l>E.radius){o=e/l;c=t/l;}
}
const r=this._rn++;
this._rreach[r]=n;this._rrad[r]=j;this._rfly[r]=y;
this._rx[r]=x;this._ry[r]=td;this._rz[r]=z;
this._rpx[r]=x;this._rpz[r]=z;
this._rdx[r]=o;this._rdz[r]=c;
this._rdist[r]=0;
this._rsmoke[r]=0;
const p=this.ctx.rngFx;
this._rroll[r]=p?p.range(0,Math.PI*2):0;
I[0]=x;I[1]=td;I[2]=z;
this._flash(tc);
}

_freeRocket(r){
const e=--this._rn;
if(r===e)return;
this._rx[r]=this._rx[e];this._ry[r]=this._ry[e];this._rz[r]=this._rz[e];
this._rpx[r]=this._rpx[e];this._rpz[r]=this._rpz[e];
this._rdx[r]=this._rdx[e];this._rdz[r]=this._rdz[e];
this._rdist[r]=this._rdist[e];this._rsmoke[r]=this._rsmoke[e];this._rroll[r]=this._rroll[e];
this._rreach[r]=this._rreach[e];this._rrad[r]=this._rrad[e];this._rfly[r]=this._rfly[e];
}


_stepRockets(c){
if(this._rn===0)return;
const t=this.ctx;
const n=t.world;
const o=n?n.roadSpeed:0;
const d=o*c;
const m=t.zombies||null;
const i=n&&n.bossActive&&t.boss?t.boss:null;
const C=t.gates||null;
const k=t.pickups||null;
const p=t.fx||null;
const a=p!==null&&typeof p.emit==='function';
const g=e.rocket.speed;
let r=0;
while(r<this._rn){
const n=this._rx[r],y=this._rz[r];
const x=n+this._rdx[r]*g*c;
const z=y+this._rdz[r]*g*c;
this._rpx[r]=n;this._rpz[r]=y;
this._rx[r]=x;this._rz[r]=z;
this._rdist[r]+=g*c;
this._rroll[r]+=tp*c;

this._rsmoke[r]-=c;
if(this._rsmoke[r]<=0){
this._rsmoke[r]+=tG;
if(a){
eI.vx=0;eI.vy=tW;eI.vz=o;
p.emit('smoke',x-this._rdx[r]*ex,this._ry[r],z-this._rdz[r]*ex,1,eI);
}
}
S[0]=n;S[1]=y+d;S[2]=x;S[3]=z;
const t=this._rfly[r]===1?this._sweep(null,i,null,null,tu,false)
:this._sweep(m,i,C,k,tu,true);
eN[0]=this._rrad[r];
if(t!==eE){
const a=t===eM&&v.gate?v.gate.id:-1;
const C=t===eF?l.id:-1;
this._detonate(this._hx,this._hz,a,C);
this._freeRocket(r);
continue;
}
if(this._rdist[r]>=this._rreach[r]){
this._detonate(x,z,-1,-1);
this._freeRocket(r);
continue;
}
r++;
}
}








_detonate(x,z,U,r){
const t=this.ctx;
const n=e.rocket;
const w=this.squadDps()*n.dpsSeconds;
const y=n.gateHits*this._baseWeight();
const l=eN[0]>0;
const o=l?eN[0]:n.splash;
eN[0]=0;
const d=t.zombies;
if(d&&w>0)d.damageInCircle(x,z,o,w,'explosion');
if(this._provN>0&&w>0)this._provCircle(x,z,o,w,'explosion');
const k=t.world;
const u=t.boss;
if(u&&k&&k.bossActive){
R[0]=x;R[1]=z;R[2]=x;R[3]=z;
if(this._bossLine(u,l?o:ay,F))u.damage(w,y,x,E.coreY,z);
}
const C=t.gates;
if(C){
if(U>=0)C.applyHit(U,y,x,a.bullet.y,z);
const e=C.activeEvent;
if(e&&e.lanes){
const n=e.lanes;
for(let i=0;i<n.length;i++){
const e=n[i];
if(!e||e.id===U||e.op==='item')continue;
if(e.state!=='armed'&&e.state!=='locked')continue;
if(!(e.z<et.gateStopZ))continue;
const g=e.x-x,r=e.z-z;
if(g>th||g<-th||r>tm||r<-tm)continue;
C.applyHit(e.id,y,x,a.bullet.y,z);
}
}
}
if(r>=0){
const e=t.pickups;
if(e)for(let i=0;i<ea.crate.hitsToOpen;i++)e.hit(r);
}
em.x=x;em.z=z;em.radius=o;em.kind='rocket';
this._emit('explosion',em);
g.id=n.id;g.x=x;g.z=z;
this._emit('weapon:fire',g);
const p=t.fx;
if(p){
if(typeof p.addTrauma==='function')p.addTrauma(n.trauma);
if(typeof p.fovKick==='function')p.fovKick(n.fovKick,eL.fovKick.seconds);
}
}



_stepRailgun(c,a){
this._railTimer-=c;
if(this._railTimer>0)return;
this._railTimer+=e.railgun.every;
if(this._railTimer<0)this._railTimer=0;
this._fireRail(a);
}







_fireRail(v){
const t=this.ctx;
const n=e.railgun;
const l=this._frame(n.id);
const x=l?i.x:v.x;
const o=l?v.shooterPosition(0,T).y:a.bullet.y;
const c=l?i.z0:a.muzzleOffset[2];
const z=l?i.z1:et.spawnZ;
const C=l?c:0;
const w=this.squadDps()*n.dpsSeconds;
const y=n.gateHits*this._baseWeight();
const d=t.zombies;
if(d&&w>0)d.damageInLine(x,C,n.halfWidth,w,'bullet',Infinity,z);
if(this._provN>0&&w>0)this._provLine(x,C,l&&i.halfWidth>0?i.halfWidth:n.halfWidth,w,'bullet',z);
const k=t.world;
const u=t.boss;
R[0]=x;R[1]=C;R[2]=x;R[3]=z;
if(u&&k&&k.bossActive&&this._bossLine(u,tI,F)){
u.damage(w,y,F.x,E.coreY,F.z);
}
GW[0]=y;
this._gatesAlongLine();


this._railT=0;
this._railOn=true;
this._railX=x;this._railY=o;this._railZ0=c;this._railZ1=z;
this._railJitT=0;
this._jitterRail();
I[0]=x;I[1]=o;I[2]=c;
this._flash(tc);
v.setFireVisual(0);
const p=t.fx;
if(p){
if(typeof p.flash==='function')p.flash(A.flash.white,n.flash,t$);
if(typeof p.emit==='function'){
L.vx=0;L.vy=1;L.vz=-6;
p.emit('spark',x,o,c,ah,L);
}
}
g.id=n.id;g.x=x;g.z=c;
this._emit('weapon:fire',g);
}


_jitterRail(){
const e=this.ctx.rngFx;
const p=this._railPts;
for(let i=0;i<=M;i++){
const C=i<M-i?i:M-i;
const c=C<3?C/3:1;
p[i*2]=e?e.range(-ej,ej)*c:0;
p[i*2+1]=e?e.range(-ej,ej)*0.6*c:0;
}
}

_stepRailVisual(c){
if(!this._railOn||this._railT>=eU)return;
this._railT+=c;
this._railJitT+=c;
if(this._railJitT>=tQ){this._railJitT=0;this._jitterRail();}
}






_gatesAlongLine(){
const e=this.ctx.gates;
const C=GW[0];
if(!e||!(C>0))return;
const p=R[0],z=R[1],u=R[2],x=R[3];
const b=u-p,t=x-z;
const l=Math.sqrt(b*b+t*t);
if(!(l>q))return;
const a=b/l,o=t/l;
const i=o<0?-o:o;
const c=(te+0.02)/(i>0.1?i:0.1);
let n=p,y=z;
const r=this._gSeg;
for(let i=0;i<af;i++){
w[0]=n;w[1]=y;w[2]=u;w[3]=x;
if(!(r?e.hitTestSeg(w,N):e.hitTestSegment(w[0],w[1],w[2],w[3],N)))break;
const t=N.gate;
if(t)e.applyHit(t.id,C,N.x,N.y,N.z);
n=N.x+a*c;
y=N.z+o*c;
if((n-p)*a+(y-z)*o>=l)break;
}
}









_stepLaser(c,C,v){
const t=this.ctx;
const n=e.laser;
const S=C<x?C:x;
let U=Math.floor(S/n.perBeam);
if(U<n.minBeams)U=n.minBeams;
if(U>n.maxBeams)U=n.maxBeams;
if(U>j)U=j;
this._beams=U;
const w=(n.dpsMult*this.squadDps()/U)*c;
const y=n.gateHitsPerSec*this._baseWeight()*c;
const o=n.halfWidth;
const l=this._frame(n.id);
const a=this._aimOn&&!l;
const d=t.zombies||null;
const k=t.world;
const u=k&&k.bossActive&&t.boss?t.boss:null;
for(let r=0;r<U;r++){
const m=S>=U?Math.floor((r+0.5)*S/U):r%S;
v.shooterPosition(m,T);
let x=T.x,z=T.z;
const p=T.y;
if(l){x=i.x+i.halfWidth*(2*(r+0.5)/U-1);z=i.z0;}
const C=l?i.z1:et.spawnZ;
let b=x,e=C,j=0,c=0,n=-1,s=z-C;
let k=false;
if(a&&!this._inYieldColumn(x)){
const t=O.x-x,a=E.coreY-p,r=O.z-z;
const l=Math.sqrt(t*t+a*a+r*r);
if(l>E.radius){
b=O.x;e=O.z;
j=t/l;c=a/l;n=r/l;s=l;
k=true;
}
}
this._lox[r]=x;this._loy[r]=p;this._loz[r]=z;
this._ldx[r]=j;this._ldy[r]=c;this._ldz[r]=n;this._llen[r]=s;

if(d!==null&&w>0){
const t=b-x;
if(!k||(t<o&&t>-o)){
d.damageInLine(x,z,o,w,'bullet',Infinity,k?e:C);
}else{
for(let i=0;i<er;i++){
const C=z+(e-z)*(i/er);
const a=z+(e-z)*((i+1)/er);
const p=x+t*(i/er);
const r=x+t*((i+1)/er);
const c=(r>p?r-p:p-r)*0.5;
d.damageInLine((p+r)*0.5,C,o+c,w,'bullet',Infinity,a);
}
}
}
if(this._provN>0&&w>0)this._provLine(x,z,o,w,'bullet',e);
R[0]=x;R[1]=z;R[2]=b;R[3]=e;
if(u!==null&&this._bossLine(u,tS,F)){
u.damage(w,y,F.x,E.coreY,F.z);
}
GW[0]=y;
this._gatesAlongLine();
}


const p=t.fx;
this._laserSparkT-=c;
if(a&&this._laserSparkT<=0){
this._laserSparkT=at;
if(p&&typeof p.emit==='function'){
L.vx=0;L.vy=2;L.vz=3;
p.emit('spark',O.x,E.coreY,O.z,am*U,L);
}
}
const m=t.render;
const h=m&&m.lights?m.lights.laser:null;
if(h&&h.position)h.position.set(v.x,ar,ai);
}


_stepShake(z){
this._shakeEst-=eL.shake.decay*z;
if(this._shakeEst<0)this._shakeEst=0;
if(this._w!==ec||this._shotCount===0)return;
const p=this.ctx.fx;
if(!p||typeof p.addTrauma!=='function')return;
const r=e.minigun.spinUp;
const c=r>0?eC(this._spin/r,0,1):1;
const l=Math.sqrt(e.minigun.shake/eL.shake.x)*c;
if(this._shakeEst<l){
p.addTrauma(l-this._shakeEst);
this._shakeEst=l;
}
}




render(t){
if(!this._inited)return;
const e=this.ctx.state;
if(e&&typeof e.is==='function'&&!(e.is('playing')||e.is('paused'))){

this._hideAll();
return;
}
const l=t>0?(t<1?t:1):0;
RT[eV]=l;
RT[tA]=this._t+l*ey;
this._renderTracers();
this._renderMuzzles();
this._renderRockets();
this._renderLaser();
this._renderRail();
}

_hideAll(){
for(let i=0;i<this._meshes.length;i++){
const m=this._meshes[i];
if(!m.visible)continue;
if(m.isInstancedMesh)m.count=0;
m.visible=false;
}
}








_renderTracers(){
const l=RT[eV];
const t=this.tracers;
const r=this.tracerGlow;
const i=this.ctx.quality;
const p=i&&i.params?i.params:null;
let o=p&&p.tracers>=0?p.tracers:en;
if(o>en)o=en;
const n=this._n<o?this._n:o;
const C=r!==null&&p!==null&&p.bloom==='off';
if(n===0){
if(t.visible)_(t,0,true);
if(r!==null&&r.visible)_(r,0,true);
return;
}
const m=t.instanceMatrix.array;
const S=t.instanceColor.array;
const v=C?r.instanceMatrix.array:null;
const R=C?r.instanceColor.array:null;

let j=0,X=0,Y=1,x=1,E=0,Q=0;
if(C){
const e=this.ctx.render;
const a=e&&e.camera?e.camera:null;
if(a!==null&&a.matrixWorld){
const e=a.matrixWorld.elements;
x=e[0];E=e[1];Q=e[2];
j=e[8];X=e[9];Y=e[10];
}
}
const c=l*ey;
const e=this._boosterLeft>0?tF:1;
const d=this._chipLeft>0?aw:ab;
f[0]=d[0];f[1]=d[1];f[2]=d[2];
f[3]=eK[0];f[4]=eK[1];f[5]=eK[2];
f[6]=eX[0];f[7]=eX[1];f[8]=eX[2];
f[9]=eJ[0];f[10]=eJ[1];f[11]=eJ[2];
eu[ei]=e;eu[es]=e;eu[U]=e*ao;eu[eo]=e;
const ea=1/this._tracerLen;
const D=a.bullet.y;
const $=ts;
const er=a.tracerLength;
const K=ac*al;
const bx=this._bx,by=this._by,bz=this._bz,ec=this._bdx,el=this._bdz,ed=this._bvy;
const eh=this._bspd,em=this._bage,ef=this._bkind;
const ep=this._clipX0,eg=this._clipX1,ev=this._clipZ;
for(let r=0;r<n;r++){
const p=eh[r];
const P=ec[r],T=el[r],J=ed[r];
const O=bx[r]+P*p*c;
const hz=bz[r]+T*p*c;
let k=by[r]+J*c;
if(k<D)k=D;
else if(k>$)k=$;
let u=er;
const i=(em[r]+c)*p;
if(i<u)u=i>0.05?i:0.05;
const L=p>0?J/p:0;
let l=Math.sqrt(P*P+L*L+T*T);
if(!(l>q))l=1;
const s=P/l,A=L/l,F=T/l;
const n=u*0.5;
const cx=O-s*n,cy=k-A*n,cz=hz-F*n;
const ee=ef[r];
const et=hz>ev&&O>ep&&O<eg;
const h=et?0:eu[ee];

const a=-s,I=-A,G=-F;
let b=G,e=-a;
let U=Math.sqrt(b*b+e*e);
if(U<q){b=1;e=0;U=1;}
b/=U;e/=U;
const yx=I*e,yy=G*b-a*e,yz=-I*b;
const g=et?0:u*ea;
const o=r*16;
m[o]=b*h;m[o+1]=0;m[o+2]=e*h;m[o+3]=0;
m[o+4]=yx*h;m[o+5]=yy*h;m[o+6]=yz*h;m[o+7]=0;
m[o+8]=a*g;m[o+9]=I*g;m[o+10]=G*g;m[o+11]=0;
m[o+12]=cx;m[o+13]=cy;m[o+14]=cz;m[o+15]=1;
const M=ee*3;
const B=f[M],d=f[M+1],z=f[M+2];
const w=r*3;
if(!C){
S[w]=B;S[w+1]=d;S[w+2]=z;
continue;
}

let Z=B>d?B:d;
if(z>Z)Z=z;
const N=Z>1?1/Z:1;
S[w]=B*N;S[w+1]=d*N;S[w+2]=z*N;

let _=A*Y-F*X,y=F*j-s*Y,H=s*X-A*j;
let t=Math.sqrt(_*_+y*y+H*H);
if(t<q){_=x;y=E;H=Q;t=1;}
_/=t;y/=t;H/=t;
const nx=y*F-H*A,ny=H*s-_*F,nz=_*A-y*s;
const W=ad*h,V=u*au;
v[o]=_*W;v[o+1]=y*W;v[o+2]=H*W;v[o+3]=0;
v[o+4]=s*V;v[o+5]=A*V;v[o+6]=F*V;v[o+7]=0;
v[o+8]=nx;v[o+9]=ny;v[o+10]=nz;v[o+11]=0;
v[o+12]=cx;v[o+13]=cy;v[o+14]=cz;v[o+15]=1;
R[w]=B*K;R[w+1]=d*K;R[w+2]=z*K;
}
_(t,n,true);
if(C)_(r,n,true);
else if(r!==null&&r.visible)_(r,0,true);
}



setTracerClip(x,y,z){this._clipX0=x;this._clipX1=y;this._clipZ=z;}


_renderMuzzles(){
const l=RT[tA];
const t=this.muzzles;
const e=this.ctx.render;
const a=e&&e.camera?e.camera:null;
let x=1,E=0,Q=0,j=0,n=1,c=0,y=0,u=0,Y=1;
if(a!==null&&a.matrixWorld){
const e=a.matrixWorld.elements;
x=e[0];E=e[1];Q=e[2];
j=e[4];n=e[5];c=e[6];
y=e[8];u=e[9];Y=e[10];
}
const m=t.instanceMatrix.array;
const v=t.instanceColor.array;
const p=this._muzzleFrame.array;
const d=this._muzzleRGB;
const C=eb>0?eb:1;
let r=0;
for(let i=0;i<b;i++){
const a=l-this._mBirth[i];
if(a<0||a>=e_)continue;
const z=a/e_;
const h=this._mScale[i]*(1+0.25*z);
const g=1-z;
const k=this._mRoll[i];
const e=Math.cos(k),t=Math.sin(k);
const o=r*16;
m[o]=(e*x+t*j)*h;m[o+1]=(e*E+t*n)*h;m[o+2]=(e*Q+t*c)*h;m[o+3]=0;
m[o+4]=(e*j-t*x)*h;m[o+5]=(e*n-t*E)*h;m[o+6]=(e*c-t*Q)*h;m[o+7]=0;
m[o+8]=y*h;m[o+9]=u*h;m[o+10]=Y*h;m[o+11]=0;
m[o+12]=this._mx[i];m[o+13]=this._my[i];m[o+14]=this._mz[i];m[o+15]=1;
let U=Math.floor(z*C);
if(U>=C)U=C-1;
p[r]=U;
const w=r*3;
v[w]=d[0]*g;v[w+1]=d[1]*g;v[w+2]=d[2]*g;
r++;
}
if(r===0&&!t.visible)return;
_(t,r,true);
if(r>0)eZ(this._muzzleFrame,r);
}


_renderRockets(){
const l=RT[eV];
const n=this._rn;
if(n===0){
if(this.rockets.visible)_(this.rockets,0,false);
if(this.flames.visible)_(this.flames,0,true);
return;
}
const a=this.rockets.instanceMatrix.array;
const i=this.flames.instanceMatrix.array;
const v=this.flames.instanceColor.array;
const d=this._flameRGB;
const c=l*ey*e.rocket.speed;
for(let r=0;r<n;r++){
const n=this._rdx[r],f=this._rdz[r];
const m=this._rx[r]+n*c,y=this._ry[r],u=this._rz[r]+f*c;
const p=this._rroll[r]+tp*l*ey;
t[ef]=n;t[ep]=0;t[eg]=f;t[X]=p;
t[Q]=ek;t[V]=ek;t[J]=ek;
t[Y]=m;t[ev]=y;t[Z]=u;
$(a,r*16);
const g=0.75+0.5*e$();
t[X]=0;
t[Q]=tf*g;t[V]=tf*g;t[J]=tX*g;
t[Y]=m-n*ex;t[Z]=u-f*ex;
$(i,r*16);
const w=r*3;
v[w]=d[0]*g;v[w+1]=d[1]*g;v[w+2]=d[2]*g;
}
_(this.rockets,n,false);
_(this.flames,n,true);
}


_renderLaser(){
const n=this._w===W?this._beams:0;
if(n===0){
if(this.beams.visible)_(this.beams,0,false);
if(this.beamGlow.visible)_(this.beamGlow,0,true);
return;
}
const a=this.beams.instanceMatrix.array;
const i=this.beamGlow.instanceMatrix.array;
const v=this.beamGlow.instanceColor.array;
const d=this._laserGlowRGB;
const m=this.ctx.quality;
const h=m&&m.params&&m.params.bloom==='off'?ae:t_;
for(let r=0;r<n;r++){
const c=1+(e$()*2-1)*tb;
const b=1+(e$()*2-1)*tb;
const m=this._lox[r],y=this._loy[r],u=this._loz[r];
const n=this._ldx[r],p=this._ldy[r],f=this._ldz[r],s=this._llen[r];
t[ef]=n;t[ep]=p;t[eg]=f;t[X]=0;
t[Q]=tv*c;t[V]=tv*c;t[J]=s;
t[Y]=m;t[ev]=y;t[Z]=u;
$(a,r*16);
t[Q]=ty*b;t[V]=ty*b;
$(i,r*16);
const w=r*3;
const g=(0.75+0.25*b)*h;
v[w]=d[0]*g;v[w+1]=d[1]*g;v[w+2]=d[2]*g;
}
_(this.beams,n,false);
_(this.beamGlow,n,true);
}


_renderRail(){
const e=this.railCore;
const r=this.railArcs;
if(!this._railOn)return;
if(this._railT>=eU){
if(e.visible)e.visible=false;
if(r.visible)_(r,0,true);
this._railOn=false;
return;
}
const c=1-this._railT/eU;
const m=this._railX,y=this._railY,u=this._railZ0,f=this._railZ1;
const s=u-f;
t[ef]=0;t[ep]=0;t[eg]=-1;t[X]=0;
t[Q]=tg*c;t[V]=tg*c;t[J]=s;
t[Y]=m;t[ev]=y;t[Z]=u;
$(e.matrix.elements,0);
e.matrixWorldNeedsUpdate=true;
e.visible=true;
const o=r.instanceMatrix.array;
const v=r.instanceColor.array;
const d=this._railArcRGB;
const p=this._railPts;
const g=c*c;
const n=tZ*(0.5+0.5*c);
for(let i=0;i<M;i++){
const h=m+p[i*2],x=y+p[i*2+1],z=u-s*(i/M);
const C=m+p[i*2+2],c=y+p[i*2+3],O=u-s*((i+1)/M);
const e=C-h,a=c-x,r=O-z;
const l=Math.sqrt(e*e+a*a+r*r)||1;
t[ef]=e/l;t[ep]=a/l;t[eg]=r/l;t[X]=0;
t[Q]=n;t[V]=n;t[J]=l;
t[Y]=h;t[ev]=x;t[Z]=z;
$(o,i*16);
const w=i*3;
v[w]=d[0]*g;v[w+1]=d[1]*g;v[w+2]=d[2]*g;
}
_(r,M,true);
}
}
