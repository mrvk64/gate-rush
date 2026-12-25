/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */

























import{Vector3 as E,MathUtils}from'three';
import{clamp as R,lerpExp as W,scratch}from'./util.js';
import{TROOPS as A,FIRE as U,SQUAD,ZOMBIES as y,BOSSES as k,RENDER}from'./data.js';





const l=0,j=1,b=2,d=3,w=4;
const L=5;

const q=['sniper','medic','flamer','drone','apc'];

const N=[A.sniper.id,A.medic.id,A.flamer.id,A.drone.id,A.apc.id];





const Y=A.sniper.hitY;
const V=A.sniper.shieldWeight;


const O=A.sniper.bossCapFrac>0?A.sniper.bossCapFrac:0;
const m=A.apc.crushDamage;
const B=A.apc.removeReason;


const e=A.anim;

const i=Math.PI*2;

const G=A.flamer.coneDeg*0.5*MathUtils.DEG2RAD;
const s=Math.cos(G);

const K=new E(0,1,0);





const M={id:''};
const C={id:'',reason:''};


const f={id:'',x:-0,y:-0,z:-0,tx:-0,ty:-0,tz:-0};
const I={id:'',x:-0,z:-0};
const S={x:-0,z:-0,radius:-0,kind:'apc'};


const u={id:-1,x:-0,y:-0,z:-0,hp:-0};
const p={id:-1,x:-0,y:-0,z:-0};
const D={id:-1,x:-0,y:-0,z:-0};
const n={id:-1,x:-0,y:-0,z:-0};
const c={id:-1,x:-0,y:-0,z:-0,hp:-0};
const h={x:-0,y:-0,z:-0,yaw:-0};


const o={vx:-0,vy:-0,vz:-0,spread:-0,size:-0,life:-0,gravity:-0};
const v={vx:-0,vy:-0,vz:-0,spread:-0,size:-0,life:-0,gravity:-0};
const g={vx:-0,vy:-0,vz:-0,spread:-0,size:-0,life:-0,gravity:-0};


const z=new E();
const r=new E();
const t=new E();






const a={
zombies:null,

flame:false,fx:0,fz:0,dx:0,dz:-1,cosHalf:1,range2:0,near2:0,burnSeconds:0,
dmg:0,hz:1,
near:0,

crush:false,cx:0,cz:0,crushR2:0,crushY:0,
crushed:0,
};





function H(r,i,g,z,o){
if(a.flame){
const n=g-a.fx;
const s=z-a.fz;
const m=n*n+s*s;

if(m<=a.near2&&m>0&&(n*a.dx+s*a.dz)>=a.cosHalf*Math.sqrt(m)){
a.near++;
if(m<=a.range2){
a.zombies.setBurning(r,a.burnSeconds);
if(a.dmg>0){

const t=y[i];
let m=o-(t?t.baseHp*a.hz*e.flamerHpFloor:0);
if(m>a.dmg)m=a.dmg;
if(m>0)a.zombies.damage(r,m,g,t?t.height*0.6:1,z,'burn');
}
}
}
}
if(a.crush&&i==='crawler'){
const n=g-a.cx;
const s=z-a.cz;
if(n*n+s*s<=a.crushR2){
if(a.zombies.damage(r,m,g,a.crushY,z,'crush'))a.crushed++;
}
}
}






function X(t){
t=t%i;
if(t>Math.PI)t-=i;
else if(t<-Math.PI)t+=i;
return t;
}


function T(o,t){
return Math.atan2(-o,-t);
}


function x(o,t){
return typeof o.name==='string'&&t.test(o.name);
}

const _=/rotor|blade|prop/i;
const F=/wheel|tyre|tire/i;
const Z=/cross/i;
const P=/led|lamp|headlight|light|lens/i;
const Q=/muzzle|nozzle|barrel/i;
const $=/tank/i;
const ee=/disc/i;
const et=/ring|lens|headlight|disc|^led/i;





export class Troops{

constructor(e){
this.ctx=e;

this._t=null;

this._list=[];
this._present=0;
this._apcPool=0;
this._apcPoolMax=1;
this._medicHealed=0;
this._flameAcc=0;
this._smokeAcc=0;
this._droneAcc=0;
this._flamerActive=false;
this._flameDmg=0;
this._flameHz=1;
this._ownedMaterials=[];
this._initialised=false;

this._refsBound=false;
this._squad=null;this._zombies=null;this._weapons=null;this._boss=null;this._level=null;this._fx=null;
this._hasForEach=false;this._hasSlotWorld=false;this._hasAimPoint=false;
this._placement=null;
this._leaned=false;
}



setPlacement(e){
this._placement=e&&typeof e.place==='function'?e:null;
this._lean(this._placement!==null&&this._placement.lean===true);
}

_lean(e){
if(e===this._leaned)return;
this._leaned=e;
for(let i=0;i<L;i++){
const a=this._t[i];
if(!a||!a.mesh)continue;
a.mesh.traverse((o)=>{
if(!o.isMesh)return;
o.castShadow=!e&&!(o.material&&o.material.transparent);
if(et.test(o.name))o.visible=!e;
});
}
}




init(){
if(this._initialised)return this;
const a=this.ctx;
const m=a.render&&a.render.scene?a.render.scene:null;
this._t=new Array(L);
for(let g=0;g<L;g++){
const a=this._buildMesh(g);
const e={
index:g,
id:N[g],
key:q[g],
mesh:a,
present:false,

x:0,y:0,z:0,yaw:0,
tx:0,ty:0,tz:0,tyaw:0,
vx:0,vz:0,
recoil:0,
flash:0,
timer:0,
aimHold:0,
phase:(g*1.37)%i,
rotorAngle:0,
wheelAngle:0,

rotor:null,
cross:null,
muzzle:null,
tank:null,
discs:null,
discBase:0,
volley:0,
wheels:[],
wheelQ:[],
glows:[],
glowBase:[],
};
this._findParts(e);
if(a){
const r=A[q[g]].scale;
if(r>0&&r!==1)a.scale.setScalar(r);
a.visible=false;
a.matrixAutoUpdate=true;
if(m)m.add(a);
}
this._t[g]=e;
}
this._initialised=true;
return this;
}







_buildMesh(g){
const a=this.ctx.models;
if(!a||typeof a.buildTroopMesh!=='function'){
throw new Error('troops: ctx.models.buildTroopMesh is required (boot order §4.1 step 6)');
}
let t=null;
let n=null;
try{t=a.buildTroopMesh(q[g]);}catch(e){n=e;}
if(!t){
try{t=a.buildTroopMesh(N[g]);}catch(e){n=e;}
}
if(!t||!t.isObject3D){
throw new Error('troops: models.buildTroopMesh failed for '+N[g]+(n?': '+(n.message||n):''));
}
t.name='troop.'+q[g];


t.traverse((o)=>{
if(o.isMesh){
o.castShadow=!(o.material&&o.material.transparent);
o.receiveShadow=false;
o.frustumCulled=true;
}
});
return t;
}





_findParts(a){
const t=a.mesh;
if(!t)return;
const i=a.index;
t.traverse((o)=>{
if(!o.isMesh)return;
if(i===d&&!a.rotor&&x(o,_))a.rotor=o;
if(i===w&&x(o,F)&&!o.userData.merged){a.wheels.push(o);a.wheelQ.push(o.quaternion.clone());}
if(i===d&&!a.discs&&x(o,ee)&&o.material&&!Array.isArray(o.material)){a.discs=o;a.discBase=o.material.opacity;}
if(i===j&&!a.cross&&x(o,Z))a.cross=o;
if(i===b&&!a.tank&&x(o,$))a.tank=o;
if(!a.muzzle&&x(o,Q))a.muzzle=o;

const m=(i===j&&x(o,Z))||
((i===d||i===w||i===l)&&x(o,P));
if(m&&o.material&&o.material.emissive!==undefined&&!Array.isArray(o.material)){
const m=o.material.clone();
o.material=m;
this._ownedMaterials.push(m);
a.glows.push(o);
a.glowBase.push(typeof m.emissiveIntensity==='number'?m.emissiveIntensity:1);
}
});

if(i===d&&!a.rotor){
t.traverse((o)=>{if(!a.rotor&&o!==t&&x(o,_))a.rotor=o;});
}
}


reset(){
if(!this._initialised)return;
for(let i=0;i<L;i++){
const a=this._t[i];
a.present=false;
a.recoil=0;a.flash=0;a.timer=0;a.aimHold=0;
a.vx=0;a.vz=0;
a.rotorAngle=0;a.wheelAngle=0;a.volley=0;
if(a.mesh)a.mesh.visible=false;
this._restoreGlow(a);
}
this._present=0;
this._list.length=0;
this._apcPool=0;
this._apcPoolMax=1;
this._medicHealed=0;
this._flameAcc=0;
this._smokeAcc=0;
this._droneAcc=0;
this._flamerActive=false;
this._placement=null;
this._lean(false);
}


dispose(){
if(!this._initialised)return;
const e=this.ctx.render&&this.ctx.render.scene?this.ctx.render.scene:null;
for(let i=0;i<L;i++){
const a=this._t[i];
if(a.mesh&&e)e.remove(a.mesh);
a.present=false;
}
for(let i=0;i<this._ownedMaterials.length;i++){
try{this._ownedMaterials[i].dispose();}catch(e){}
}
this._ownedMaterials.length=0;
this._list.length=0;
this._present=0;
this._initialised=false;
this._refsBound=false;

}








add(e){
if(!this._initialised)return false;
const i=J(e);
if(i<0)return false;
const a=this._t[i];
if(a.present)return false;
a.present=true;
a.recoil=0;a.flash=0;a.timer=0;a.aimHold=0;
a.vx=0;a.vz=0;
this._present++;
this._list.push(e);
if(i===w){

const r=this._levelNumber();
this._apcPoolMax=A.apc.poolBase+A.apc.poolPerLevel*r;
this._apcPool=this._apcPoolMax;
this._smokeAcc=0;
}else if(i===d){
this._droneAcc=0;
}else if(i===b){
this._flameAcc=0;
this._flamerActive=false;
}

this._computeTarget(a);
a.x=a.tx;a.y=a.ty;a.z=a.tz;a.yaw=a.tyaw;
if(a.mesh){
a.mesh.visible=true;
a.mesh.position.set(a.x,a.y,a.z);
a.mesh.rotation.set(0,a.yaw,0);
}
M.id=e;
this.ctx.events.emit('troop:add',M);
return true;
}


has(a){
const i=J(a);
return i>=0&&this._initialised&&this._t[i].present;
}


remove(e,t){
if(!this._initialised)return;
const i=J(e);
if(i<0)return;
const a=this._t[i];
if(!a.present)return;
a.present=false;
this._present--;
ea(this._list,e);
if(a.mesh)a.mesh.visible=false;
this._restoreGlow(a);
if(i===w)this._apcPool=0;
C.id=e;
C.reason=typeof t==='string'?t:'';
this.ctx.events.emit('troop:remove',C);
}


get list(){return this._list;}


get apcPool(){return this._present>0&&this._t[w].present?this._apcPool:0;}





apcIntersects(g,z,t){
if(!this._initialised)return false;
const a=this._t[w];
if(!a.present)return false;
const e=A.apc.width*0.5;
const i=A.apc.length*0.5;
const o=R(g,a.x-e,a.x+e);
const r=R(z,a.z-i,a.z+i);
const n=g-o;
const s=z-r;
return n*n+s*s<=t*t;
}






apcAbsorb(t){
if(!this._initialised)return 0;
const a=this._t[w];
if(!a.present||this._apcPool<=0)return 0;
const i=t>this._apcPool?this._apcPool:(t>0?t:0);
if(i<=0)return 0;
this._apcPool-=i;
a.recoil=e.apcFlinch;
a.flash=e.apcLightMax;
this._emitSparks(a.x,A.apc.length*0.25,a.z-A.apc.length*0.5,e.apcSparksAtHit,-1);
if(this._apcPool<=0)this._explodeApc(a);
return i;
}



_explodeApc(a){
const e=this.ctx;
const i=a.x;
const r=a.z;
const l=e.weapons&&typeof e.weapons.squadDps==='function'?e.weapons.squadDps():0;
const m=l*A.apc.explodeDpsSeconds;
if(e.zombies&&m>0){
e.zombies.damageInCircle(i,r,A.apc.explodeRadius,m,'explosion');
}
S.x=i;
S.z=r;
S.radius=A.apc.explodeRadius;
S.kind='apc';
e.events.emit('explosion',S);
this.remove(A.apc.id,B);
}


_levelNumber(){
const e=this.ctx.level;
const t=e&&typeof e.level==='number'&&e.level>0?e.level:1;
return Math.floor(t);
}

_restoreGlow(e){
for(let g=0;g<e.glows.length;g++){
const m=e.glows[g].material;
if(m&&typeof m.emissiveIntensity==='number')m.emissiveIntensity=e.glowBase[g];
}
}







step(t){
if(!this._initialised||this._present===0||!(t>0))return;
this._bindRefs();
const u=this._t;
for(let i=0;i<L;i++){
const a=u[i];
if(!a.present)continue;
this._computeTarget(a);
this._moveToward(a,t);
if(a.recoil!==0){a.recoil=W(a.recoil,0,e.recoilDecay,t);if(Math.abs(a.recoil)<1e-3)a.recoil=0;}
if(a.flash!==0){a.flash=W(a.flash,0,e.recoilDecay,t);if(a.flash<1e-3)a.flash=0;}
}
if(u[l].present)this._stepSniper(u[l],t);
if(u[j].present)this._stepMedic(u[j],t);
if(u[b].present)this._stepFlamer(u[b],t);
if(u[d].present)this._stepDrone(u[d],t);
if(u[w].present)this._stepApc(u[w],t);
this._scan();
}





_bindRefs(){
if(this._refsBound)return;
const e=this.ctx;
this._squad=e.squad||null;
this._zombies=e.zombies||null;
this._weapons=e.weapons||null;
this._boss=e.boss||null;
this._level=e.level||null;
this._fx=e.fx||null;
this._hasForEach=!!(this._zombies&&typeof this._zombies.forEachAlive==='function');
this._hasSlotWorld=!!(this._squad&&typeof this._squad.slotWorld==='function');
this._hasAimPoint=!!(this._boss&&typeof this._boss.aimPoint==='function');
this._refsBound=!!(this._squad&&this._zombies&&this._weapons&&this._level);
}


_waveHz(){
const u=this._level;
if(u===null)return 1;
const t=u.waveHz();
return t>0?t:1;
}


_profileDamage(){
const e=this.ctx.profile;
return e&&e.damage>0?e.damage:U.dmgBase;
}


_computeTarget(a){
const u=this._squad||this.ctx.squad;
if(!u){a.tx=0;a.ty=0;a.tz=0;a.tyaw=0;return;}
const g=u.x;
switch(a.index){
case l:

a.tx=g-(u.halfWidth+e.sniperSideMargin);
if(a.tx<e.sniperMinX)a.tx=e.sniperMinX;
a.ty=0;a.tz=u.centerZ;
if(a.aimHold<=0)a.tyaw=0;
break;
case j:{
if(this._hasSlotWorld){
u.slotWorld(0,z);
a.tx=z.x+e.medicXOffset;a.tz=z.z;
}else{
a.tx=g+e.medicXOffset;a.tz=u.centerZ;
}
a.ty=0;a.tyaw=0;
break;
}
case b:
a.tx=g;a.ty=0;a.tz=e.flamerFrontOffset;
if(a.aimHold<=0)a.tyaw=0;
break;
case d:
a.tx=g+e.droneSideX;a.ty=A.drone.hover;a.tz=u.centerZ-e.droneAhead;
if(a.tx>e.droneMaxX)a.tx=e.droneMaxX;
break;
case w:
a.tx=g;a.ty=0;a.tz=-(A.apc.ahead+A.apc.length*0.5);a.tyaw=0;
break;
default:break;
}
const i=this._placement;
if(i!==null){
h.x=a.tx;h.y=a.ty;h.z=a.tz;h.yaw=a.tyaw;
if(i.place(a.key,h)===true){
a.tx=h.x;a.ty=h.y;a.tz=h.z;
if(a.aimHold<=0)a.tyaw=h.yaw;
}
}
}


_prov(a){
const e=this._weapons,L=e!==null&&e.targetCount>0?e.targetCount:0;
for(let i=0;i<L;i++){const t=e.targetAt(i);if(t.alive!==0&&typeof t[a]==='function')return t;}
return null;
}


_moveToward(a,t){
const i=a.index===d?e.droneLagRate:e.followRate;
const m=a.tx-a.x;
const s=a.tz-a.z;
let o,r;
if(m*m+s*s>e.snapDist*e.snapDist){
o=a.tx;r=a.tz;a.y=a.ty;
}else{
o=W(a.x,a.tx,i,t);
r=W(a.z,a.tz,i,t);
a.y=W(a.y,a.ty,i,t);
}
a.vx=(o-a.x)/t;
a.vz=(r-a.z)/t;
a.x=o;a.z=r;
a.yaw+=X(a.tyaw-a.yaw)*(1-Math.exp(-e.yawRate*t));
}


_muzzleWorld(a,t){
if(a.muzzle!==null&&a.mesh.visible){
a.muzzle.getWorldPosition(t);
return t;
}
const e=U.muzzleOffset[0];
const n=U.muzzleOffset[2];
const c=Math.cos(a.yaw);
const s=Math.sin(a.yaw);
t.set(a.x+e*c+n*s,a.y+U.muzzleOffset[1],a.z-e*s+n*c);
return t;
}



_stepSniper(a,p){
a.timer+=p;
if(a.aimHold>0)a.aimHold-=p;
if(a.timer<A.sniper.every)return;
const h=this.ctx;
const d=this._zombies;
const l=A.sniper.dmg*this._waveHz()*this._profileDamage();
const m=this._bossInReach();
let g=0,i=0,j=Y,o=false;
let n=null;
if(d!==null&&d.highestHp(u)){
g=u.x;i=u.z;
d.damage(u.id,l,u.x,Y,u.z,'bullet');
o=true;
}else if((n=this._prov('highestHp'))!==null&&n.highestHp(c,this._reachZ())
&&!(m&&this._boss.hp>=c.hp)){

g=c.x;i=c.z;
n.applyHit(c.id,l,1,c.x,Y,c.z,'bullet');
o=true;
}else if(m){
if(this._hasAimPoint)this._boss.aimPoint(t);
else t.set(h.world.bossX,k.coreY,h.world.bossZ);
g=t.x;i=t.z;j=k.coreY;





let m=l*A.sniper.bossMult;
const r=O*(this._boss.capHp>0?this._boss.capHp:this._boss.maxHp);
if(r>0&&m>r)m=r;
this._boss.damage(m,V,t.x,k.coreY,t.z,true);
o=true;
}
if(!o){a.timer=A.sniper.every;return;}
a.timer=0;
this._muzzleWorld(a,r);
a.tyaw=T(g-a.x,i-a.z);
a.aimHold=e.sniperAimHold;
a.recoil=e.sniperKick;
a.flash=1;
if(this._fx!==null)this._fx.emit('muzzle',r.x,r.y,r.z,e.muzzleParticles);
f.id=A.sniper.id;f.x=r.x;f.y=r.y;f.z=r.z;f.tx=g;f.ty=j;f.tz=i;
h.events.emit('troop:fire',f);
I.id=A.sniper.id;I.x=r.x;I.z=r.z;
h.events.emit('weapon:fire',I);
}



_stepMedic(a,p){
a.timer+=p;
if(a.timer<A.medic.every)return;
a.timer-=A.medic.every;
if(this._medicHealed>=A.medic.capPerLevel)return;
const u=this._squad;
const i=this._level;
if(u===null||i===null)return;
const t=u.count;
if(t<=0||t>=i.expectedSquad())return;
let m=Math.max(A.medic.min,Math.ceil(A.medic.pct*t));
const r=A.medic.capPerLevel-this._medicHealed;
if(m>r)m=r;
if(m<=0)return;
this._medicHealed+=m;
u.addSoldiers(m,'medic',a.x,a.z);
a.flash=e.medicHealFlash;
this._emitSparks(a.x,SQUAD.label.y*0.6,a.z,e.medicHealSparks,1);
}



_stepFlamer(a,s){
const i=this._zombies;
if(a.aimHold>0)a.aimHold-=s;
a.volley+=s;
if(i!==null&&i.alive>0){
const u=this._waveHz();
const l=A.flamer.dps*u*this._profileDamage();

let m=false;
if(i.nearest(a.x,a.z,n)&&this._flameAimable(a,n,e.flamerAimRange)){
a.tyaw=R(T(n.x-a.x,n.z-a.z),-e.flamerAimMaxYaw,e.flamerAimMaxYaw);
a.aimHold=e.flamerAimHold;
m=true;
}


this._flameDmg=l*s;this._flameHz=u;
if(!this._hasForEach)i.damageInCone(a.x,a.z,-Math.sin(a.yaw),-Math.cos(a.yaw),G,A.flamer.range,l*s,'burn');

if(a.volley>=e.flamerVolleyEvery){
let o=false,t=false;
if((i.nearestOfType('spitter',a.x,a.z,n)&&this._flameAimable(a,n,e.flamerVolleyReach))||
(i.nearestOfType('brute',a.x,a.z,n)&&this._flameAimable(a,n,e.flamerVolleyReach))){
o=true;t=true;
}else if(m&&i.nearest(a.x,a.z,n)&&this._flameAimable(a,n,e.flamerAimRange)){
o=true;
}
if(o){
a.volley=0;
const o=n.x-a.x,r=n.z-a.z;
const c=Math.sqrt(o*o+r*r);
let m=l*e.flamerVolleyEvery*e.flamerVolleyShare;
if(!t){
const t=y[i.typeOf(n.id)];
const r=i.hpOf(n.id)-(t?t.baseHp*u*e.flamerHpFloor:0);
if(m>r)m=r;
}
if(m>0)i.damage(n.id,m,n.x,1,n.z,'burn');
i.setBurning(n.id,A.flamer.burnSeconds);
a.tyaw=R(T(o,r),-e.flamerAimMaxYaw,e.flamerAimMaxYaw);
a.aimHold=e.flamerAimHold;
this._flameVolleyFx(a,o/c,r/c,c);
}else{
a.volley=e.flamerVolleyEvery;
}
}
}else if(this._prov('damageInCone')!==null){
this._stepFlamerProv(a,s,this._prov('damageInCone'));
}else{
this._flamerActive=false;
}

const m=this._flamerActive?A.flamer.emitPerSec:e.flamePilotPerSec;
this._flameAcc+=m*s;
if(this._flameAcc<1)return;
const u=this._fx;
if(u===null){this._flameAcc=0;return;}
const d=this.ctx.rngFx;
this._muzzleWorld(a,r);
const c=this._flamerActive;
const l=c?this._flameRange()/e.flameLife:e.flamePilotReach/e.flameLife;
const p=-Math.sin(a.yaw);
const t=-Math.cos(a.yaw);
o.life=e.flameLife;
o.size=c?e.flameSize:e.flameSize*0.5;
o.spread=l*e.flameSpread;
o.gravity=0;
while(this._flameAcc>=1){
this._flameAcc-=1;
const h=d?d.range(-1,1):0;
o.vx=p*l+h*l*e.flameSpread;
o.vz=t*l;
o.vy=e.flameRise*(c?1:0.6);
u.emit('flame',r.x,r.y,r.z,1,o);
}
}


_stepFlamerProv(a,s,n){
const u=this._flameRange();
this._flamerActive=typeof n.nearest==='function'&&n.nearest(a.x,a.z,c)&&this._flameAimable(a,c,u+e.flamerActiveMargin);
if(!this._flamerActive)return;
a.tyaw=R(T(c.x-a.x,c.z-a.z),-e.flamerAimMaxYaw,e.flamerAimMaxYaw);
a.aimHold=e.flamerAimHold;
n.damageInCone(a.x,a.z,-Math.sin(a.yaw),-Math.cos(a.yaw),G,u,A.flamer.dps*this._waveHz()*this._profileDamage()*s,'burn');
}


_reachZ(){const e=this._placement;return e!==null&&e.reachZ<0?e.reachZ:-Infinity;}


_bossInReach(){const e=this.ctx.world;return e.bossActive&&this._boss!==null&&e.bossZ>=this._reachZ();}


_flameRange(){const e=this._placement;return e!==null&&e.flameRange>0?e.flameRange:A.flamer.range;}


_flameAimable(a,n,t){
const o=n.x-a.x,r=n.z-a.z;
if(r>-0.5)return false;
const m=o*o+r*r;
if(m>t*t)return false;
return Math.abs(Math.atan2(-o,-r))<=e.flamerAimMaxYaw+G;
}


_flameVolleyFx(a,p,n,t){
const u=this._fx;
if(u===null)return;
const d=this.ctx.rngFx;
this._muzzleWorld(a,r);
const l=t/e.flameLife;
o.life=e.flameLife;
o.size=e.flameSize*1.2;
o.spread=l*e.flameSpread*0.5;
o.gravity=0;
for(let g=0;g<e.flamerVolleyParticles;g++){
const h=d?d.range(-1,1):0;
const m=l*(0.85+0.05*g);
o.vx=p*m-n*h*l*e.flameSpread*0.4;
o.vz=n*m+p*h*l*e.flameSpread*0.4;
o.vy=e.flameRise;
u.emit('flame',r.x,r.y,r.z,1,o);
}
}



_stepDrone(a,s){
const h=this.ctx;
const d=this._zombies;
const u=this._weapons;
let o=false,g=0,i=0,n=null;
if(d!==null&&d.alive>0){
if(d.nearestOfType('runner',a.x,a.z,D)){
g=D.x;i=D.z;o=true;
}else if(d.nearest(a.x,a.z,p)){
g=p.x;i=p.z;o=true;
}
}else if((n=this._prov('nearest'))!==null
&&((typeof n.nearestOfType==='function'&&n.nearestOfType('runner',a.x,a.z,c))||n.nearest(a.x,a.z,c))){
g=c.x;i=c.z;o=true;
}
if(!o&&this._bossInReach()){
if(this._hasAimPoint)this._boss.aimPoint(t);
else t.set(h.world.bossX,k.coreY,h.world.bossZ);
g=t.x;i=t.z;o=true;
}
a.tyaw=o?T(g-a.x,i-a.z):0;
this._droneAcc+=A.drone.rate*s;
if(!o||u===null){
if(this._droneAcc>1)this._droneAcc=1;
return;
}
while(this._droneAcc>=1){
this._droneAcc-=1;

const m=this._profileDamage()*u.damageMult;
const t=u.squadDps();
if(!(m>0)||!(t>0))break;
const l=A.drone.dpsFraction*t/m;
const o=g-a.x;
const n=i-a.z;
const c=Math.sqrt(o*o+n*n);
if(c<1e-3)break;
const r=a.y-e.droneMuzzleDrop;
if(!u.spawnBullet(a.x,r,a.z,o/c,n/c,U.bullet.speed,U.bullet.life,l,'drone'))break;
a.recoil=e.droneRecoil;
a.flash=1;
if(this._fx!==null)this._fx.emit('muzzle',a.x,r,a.z,e.muzzleParticles);
f.id=A.drone.id;f.x=a.x;f.y=r;f.z=a.z;f.tx=g;f.ty=U.bullet.y;f.tz=i;
h.events.emit('troop:fire',f);
}
}



_stepApc(a,s){

const m=this._apcPoolMax>0?this._apcPool/this._apcPoolMax:0;
if(m>=e.apcSmokeFrom||this._fx===null)return;
const l=e.apcSmokeMaxPerSec*(1-m/e.apcSmokeFrom);
this._smokeAcc+=l*s;
if(this._smokeAcc<1)return;
const d=this.ctx.rngFx;
v.vx=0;v.vy=e.apcSmokeRise;v.vz=this.ctx.world.roadSpeed*0.15;
v.spread=0.6;v.size=e.apcSmokeSize;v.life=e.apcSmokeLife;v.gravity=0;
const i=A.apc.width*0.35;
while(this._smokeAcc>=1){
this._smokeAcc-=1;
const h=d?d.range(-i,i):0;
this._fx.emit('smoke',a.x+h,A.apc.width*0.6,a.z+A.apc.length*0.2,1,v);
}
}








_scan(){
const i=this._zombies;
const c=this._t[b];
const r=this._t[w];
a.flame=c.present;
a.crush=r.present;
if(i===null||!this._hasForEach||i.alive===0||(!a.flame&&!a.crush)){

if(a.flame&&i!==null&&i.alive>0)this._flamerActive=false;
return;
}
if(a.flame){
a.fx=c.x;a.fz=c.z;
a.dx=-Math.sin(c.yaw);a.dz=-Math.cos(c.yaw);
a.cosHalf=s;
a.range2=A.flamer.range*A.flamer.range;
const l=A.flamer.range+e.flamerActiveMargin;
a.near2=l*l;
a.burnSeconds=A.flamer.burnSeconds;
a.near=0;
a.dmg=this._flameDmg;a.hz=this._flameHz;
this._flameDmg=0;
}
if(a.crush){
a.cx=r.x;a.cz=r.z+A.apc.crushOffsetZ;
a.crushR2=A.apc.crushRadius*A.apc.crushRadius;
a.crushY=y.crawler.height*0.5;
a.crushed=0;
}
a.zombies=i;
i.forEachAlive(H);
a.zombies=null;
if(a.flame)this._flamerActive=a.near>0;
if(a.crush&&a.crushed>0){
r.recoil=e.apcFlinch*0.4;
this._emitSparks(r.x,0.3,r.z+A.apc.crushOffsetZ,e.apcSparksAtHit,-1);
}
}








render(o){
if(!this._initialised)return;
const a=this.ctx;
const t=a.time;
const n=t?t.elapsed:0;
const p=t&&t.dt>0?t.dt:0;
const h=a.world?a.world.roadSpeed:0;
const m=a.render;
const r=!!(m&&typeof m.blobShadowSlot==='function');
const c=RENDER.blobShadow.slots.troops;
const u=this._t;
for(let g=0;g<L;g++){
const a=u[g];
const t=a.mesh;
if(!a.present||!t){
if(r)m.blobShadowSlot(c+g,0,0,0);
continue;
}

const o=R(-a.vx*e.leanPerMs,-0.25,0.25);

const s=a.recoil*Math.sin(a.yaw);
const L=a.recoil*Math.cos(a.yaw);
let f=e.shadowScaleGround;
switch(g){
case l:{
t.position.set(a.x+s,a.y,a.z+L);
t.rotation.set(-a.recoil*0.8,a.yaw,o);
this._writeGlowMult(a,1,a.flash*2);
break;
}
case j:{
t.position.set(a.x,a.y,a.z);
t.rotation.set(0,a.yaw,o);

const r=0.5*(1+Math.sin(i*e.medicCrossHz*n+a.phase));
const l=e.medicCrossMin+(e.medicCrossMax-e.medicCrossMin)*r;
this._writeGlowMult(a,l,a.flash);
break;
}
case b:{
const u=this._flamerActive?Math.sin(i*e.flamerSwayHz*n)*e.flamerSwayAmp:0;
t.position.set(a.x+s,a.y,a.z+L);
t.rotation.set(0,a.yaw+u,o);
break;
}
case d:{
const s=Math.sin(i*e.droneBobHz*n+a.phase)*e.droneBobAmp;
t.position.set(a.x,a.y+s-a.recoil,a.z);

const r=R(a.vz*e.droneTiltPerMs,-e.droneTiltMax,e.droneTiltMax);
const o=R(-a.vx*e.droneTiltPerMs,-e.droneTiltMax,e.droneTiltMax);
t.rotation.set(r,a.yaw,o);
a.rotorAngle+=i*e.droneRotorRps*p;
if(a.rotorAngle>i)a.rotorAngle-=i;
if(a.rotor!==null)a.rotor.rotation.y=a.rotorAngle;
if(a.discs!==null)a.discs.material.opacity=a.discBase*(1+e.droneDiscFlicker*Math.sin(a.rotorAngle*3));

const l=Math.sin(i*e.droneLedHz*n)>0?1:0.25;
this._writeGlowMult(a,l,a.flash*1.5);
f=e.shadowScaleDrone;
break;
}
case w:{
const s=Math.sin(i*e.apcBobHz*n+a.phase)*e.apcBobAmp;
t.position.set(a.x,a.y+s,a.z+a.recoil);
const o=R(-a.vx*e.apcRollPerMs,-0.12,0.12);
t.rotation.set(-a.recoil*0.3,a.yaw,o);

if(a.wheels.length>0){
a.wheelAngle-=(h/e.apcWheelRadius)*p;
if(a.wheelAngle<-i)a.wheelAngle+=i;
scratch.q.setFromAxisAngle(K,a.wheelAngle);
for(let i=0;i<a.wheels.length;i++){
a.wheels[i].quaternion.copy(a.wheelQ[i]).multiply(scratch.q);
}
}

const r=0.5*(1+Math.sin(i*7.3*n)*0.5+Math.sin(i*11.1*n+1.3)*0.5);
const l=e.apcLightMin+(e.apcLightMax-e.apcLightMin)*r;
this._writeGlowMult(a,l,a.flash);
f=e.shadowScaleApc;
break;
}
default:break;
}
if(r)m.blobShadowSlot(c+g,a.x,a.z,f);
}
}


_writeGlowMult(e,n,t){
for(let g=0;g<e.glows.length;g++){
const m=e.glows[g].material;
if(m)m.emissiveIntensity=e.glowBase[g]*n+t;
}
}


_emitSparks(r,p,a,n,t){
const u=this._fx||this.ctx.fx;
if(!u)return;
g.vx=0;
g.vy=t>0?2.5:1.2;
g.vz=t>0?0:-2.0;
g.spread=1.8;g.size=0.12;g.life=0.4;g.gravity=-9;
u.emit('spark',r,p,a,n,g);
}
}


function J(t){
for(let i=0;i<L;i++){
if(N[i]===t||q[i]===t)return i;
}
return-1;
}


function ea(a,t){
const L=a.length;
for(let i=0;i<L;i++){
if(a[i]===t){
for(let g=i;g<L-1;g++)a[g]=a[g+1];
a.length=L-1;
return;
}
}
}
