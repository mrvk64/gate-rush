/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */





































import{
Mesh,InstancedMesh,MeshBasicMaterial,Vector3 as b,Color,DynamicDrawUsage,
}from'three';
import{clamp as X,lerp as U,lerpExp as D,warnOnce as O}from'./util.js';
import{WORLD as E,ZOMBIES as H,BOSSES as t,BOSS_LOOK as w,ECONOMY,RENDER,PALETTE as Z,JUICE as M,GATE_RULES as ed,HORDE}from'./data.js';
import{BALL_AT as f,writeBall}from'./models.js';
import{BossSkin,bruteRig,sculptRig,standIn}from'./bossrig.js';
import{BLOWS as h,C as i,Show,showOf}from'./bossacts.js';




const eD=t.approachSpeed;
const eU=t.holdGain;
const ev=t.arriveM;
const ey=t.attackRangeM;
const eH=t.firstAttackDelay;
const p=t.recoverSeconds;
const eM=t.chargeDefaults.speed,eF=t.chargeDefaults.duration;
const eb=t.chargeStopZ;
const eP=t.stompRadius;
const eG=t.spit3SpreadM;
const x=t.spitJitterM;
const J=t.rainBox.halfX,eV=t.rainBox.zBack,eY=t.rainBox.zFwd;
const K=t.glob,ew=K.pool;
const ek=t.minionSpawnBehindM;
const A=t.car;
const s=t.anim;
const ex=M.ui.hudHz;
const eB=t.blobShadowScale;
const eW=H.common.hitFlashRetrigger;
const eu=ed.intakePerSec,Y=ed.intakePerSec*ed.intakeWindowS;

const eK=t.retreatSpeed;
const eX=t.gaitRefMs;
const eJ=t.phaseEntryCool;
const ej=t.targetZ;
const eQ=t.introSparkEvery;


const eq=t.coreY*t.hitYRange[0],eZ=t.coreY*t.hitYRange[1];
const e$=0.3*t.radius;
const Q=t.radius;
const ez=s.lightOffsetZ;

const a=HORDE.boss,S=HORDE.field;
const e_='slam',R='acid',te='charge';
const tt=Object.freeze({slam:'slam',acid:'spit3',charge:'charge'});


const d='slam',P='charge',q='spit3',ee='rain',et='stomp',
_='lane',eh='car',G='chew',eE='cycle';

const ta=Object.freeze({slam:'slam',charge:'charge',lane:'charge',stomp:'stomp',car:'car',chew:'chew',spit3:'spit',rain:'spit'});


const T=0,V=1,F=2,j=3;

const ea=0,N=1,en=2,er=3;

const o=0,eT=1,eA=2,em=3,ei=4;
const g=w.build,$=Infinity;
const tn=9,tr=3;

const ef=Object.freeze({slam:h.slam,stomp:h.stomp,charge:h.charge,lane:h.charge,car:h.car,spit3:h.spit,rain:h.rain});
const r=w.torn,B=w.show,eN=RENDER.bloom;




const y={id:'',name:'',hp:-0,maxHp:-0,archetype:'hulk',twins:false,mini:false,hold:false};
const z={id:'',x:-0,z:-0,twin:0};
const C={id:'',name:'',duration:-0,roarAt:0.5};
const ep={id:'',enrageAt:-0};
const c={id:'',after:-0,extra:-0};
const es={hp:-0,maxHp:-0,fraction:0.5};
const eo={phase:1,fraction:0.5,beatAt:0.5};
const I={kind:d,x:-0,z:-0,radius:-0,delay:-0,lane:-1};
const u={damage:-0,x:-0,y:-0,z:-0,crit:false};
const W={hits:0,needed:0,up:false,x:-0,z:-0};
const ec={id:'',x:-0,z:-0};
const l={amount:-0,x:-0,y:-0,z:-0,source:'boss'};
const v={x:-0,z:-0,radius:-0,kills:-0};

const m={pattern:'horde',units:{walker:0,runner:0,crawler:0,brute:0,spitter:0},spread:0.5,x:-0,z:-0.5};
m.spread=0;m.z=E.spawnZ;


const ti={walker:1,runner:1,crawler:1,brute:1,spitter:1};
const eR={id:'boss.warm',archetype:'hulk',hp:1000,phases:null,minionHp:ti,mini:false};
const ts=45;
const eI=new b();
const eS=new Color();
const n=H.common.types;

const e=new b(),el=new b(),eg={x:0.5,y:0.5};
const eO=new b(),eC=new b();
const to=new Color(Z.boss.shield);

const k=new Float64Array(4);






function tc(){}

function eL(){return typeof performance!=='undefined'?performance.now():0;}


function L(e){
if(!e)return 0;
const t=e.theatre;
return typeof t==='number'?t:e.now;
}



function tl(i){
const n=t.archetypes;
let e=n[i];
if(!e)return null;
const f=[e];
let a=i;
let u=0;
while(e.base&&n[e.base]&&u++<8){
a=e.base;
e=n[e.base];
f.push(e);
}
const k={key:i,root:a,name:e.name||i,twins:false,hpSplit:1,hpMult:1};

for(let i=f.length-1;i>=0;i--){
const t=f[i];
const n=Object.keys(t);
for(let i=0;i<n.length;i++){
if(n[i]==='base')continue;
k[n[i]]=t[n[i]];
}
}
if(!k.name)k.name=i;
return k;
}



function td(e,t){
let k=0;
const r=e.length-1;
while(k<r&&t<=e[k].until)k++;
return k;
}

export class BossSystem{
constructor(e){
this.ctx=e;

this._fx=null;this._squad=null;this._zombies=null;this._troops=null;this._weapons=null;
this._engine=null;this._render=null;this._events=null;this._level=null;

this._spawned=false;this._dead=false;this._inIntro=false;this._mini=false;
this._id='';this._name='';this._archKey='hulk';this._arch=null;this._phases=null;this._twins=false;
this._L=1;this._t=0.5;this._t=0;this._fightTime=0.5;this._fightTime=0;this._fightAt=0.5;this._fightAt=0;this._introAt=0.5;this._introAt=0;
this._maxHpTotal=0.5;this._maxHpTotal=0;this._reportedPhase=0;this._hordeDone=false;this._burstTimer=0.5;this._burstTimer=0;
this._capFrac=0.5;this._capFrac=1;
this._valveAfter=0.5;this._valveAfter=0;this._enrageExtra=0.5;this._enrageExtra=0;this._chewRamp=0.5;this._chewRamp=0;this._chewKills=0;this._chewN=0;
this._valve=false;this._chewAcc=0.5;this._chewAcc=0;this._hpEmitAcc=0;this._hpDirty=false;
this._mirrorX=0.5;this._mirrorX=0;this._mirrorZ=0.5;this._mirrorZ=0;this._mirrorUnit=null;
this._minionHp={walker:0,runner:0,crawler:0,brute:0,spitter:0};
this._shield={up:false,hits:0,needed:0,pool:0,regenPerSec:0,unit:null,everUp:false,upAt:0,tokens:0};
this._introSparkT=-0.5;this._introSparkT=-10;
this._platesOffGoverned=false;
this._archetypes={};


this._skins=[];this._stand=[];this._jobs={};this._todo=[];this._skips=0;this._pair=[];
this._units=null;this._unitCount=0;

this._glob=null;this._globMesh=null;
this._car=null;
this._ownMats=[];
this._light=null;this._scene=null;
this._disposed=false;


this._warmKeys=null;this._warmAt=0;this.initSteps=1;this._warmCountdown=-1;this._warmingRig=false;

this._shooting=false;this._bar=0.5;this._bar=0;
this._hold=null;this._holdArriveAt=-0.5;this._holdArriveAt=-1;this._holdEnraged=false;
}





init(){
const e=this.ctx;
this._fx=e.fx||null;this._squad=e.squad||null;this._zombies=e.zombies||null;
this._engine=e.engine||null;this._render=e.render||null;this._events=e.events||null;
this._scene=(this._render&&this._render.scene)||null;
this._light=(this._render&&this._render.lights&&this._render.lights.bossCore)||null;
if(this._light){this._light.intensity=0;this._light.distance=s.lightDistance;this._light.decay=s.lightDecay;}


this._initSkins();
const n=Object.keys(t.archetypes);
for(let i=0;i<n.length;i++){
const e=tl(n[i]);
if(e)this._archetypes[n[i]]=e;
}
this._warmKeys=Object.keys(this._archetypes);


this._units=[this._newUnit(0),this._newUnit(1)];
this._unitCount=0;

this._initGlobs();
this._initCar();
return this;
}



initStep(){
this.initSteps=0;
this._warmArchetype(this._warmKeys[0]);
}






_initSkins(){
for(let i=0;i<2;i++){
const e=new BossSkin(i,this._render&&this._render.uniforms,this.ctx.models.bossGlowMaterial());
this._skins.push(e);this._ownMats.push(e.body,e.glow,e.shield);
this._stand.push(this._sculptRecord(standIn(e)));
}
}







want(u,t){
const f=w.forms[u];
if(!f||this._disposed)return;
if(t){this._todo.length=0;this._skips=-g.startFrames;}
for(let i=f.length-1;i>=0;i--){
const e=this._jobs[f[i]]||(this._jobs[f[i]]={root:f[i],slot:i,key:u,stage:o,cells:1,least:0,gen:null,rec:null});
if(e.stage===ei){if(e.cells>this._cells(e))e.stage=o;else continue;}
const t=this._todo.indexOf(e);
if(t>=0)this._todo.splice(t,1);
this._todo.unshift(e);
}
}


get working(){return!this.active&&this._todo.length>0;}


work(i){
if(this.active||this._disposed||this._warmingRig)return;
if(this._todo.length===0)return;
const e=this._todo[0];
if(this._spawned&&(e.stage===em||e.rec!==null&&e.stage===o))return;
if(e.stage===o){
const t=eL();
while(!this._slice(e)&&eL()-t<i);
}else if(e.stage===eT){
const r=this.ctx.render,t=()=>{if(e.stage===eA)e.stage=em;};
e.stage=eA;
if(r&&r.loadBuffers)r.loadBuffers(e.rec.group).then(t,t);else t();
}else if(e.stage===em){
this._todo.shift();
e.stage=ei;
const f=w.forms[e.key];
let t=true;
for(let i=0;i<f.length;i++)if(!this._jobs[f[i]]||this._jobs[f[i]].rec===null)t=false;
if(t&&!this._warmArchetype(e.key)){
for(let i=0;i<f.length;i++){
const t=this._jobs[f[i]];
if(t.least<$){this._dropRig(t.rec);t.rec=null;t.least=$;t.stage=o;}
}
this.want(e.key);
}
}
}


_workFrame(){
const e=this.ctx,t=e.engine;
if(!e.state||!e.state.is('playing'))return;
if(this._skips<0||(t&&t.frameMs>g.longMs&&this._skips<g.maxSkips)){this._skips++;return;}
this._skips=0;
this.work(g.runMs);
}


_cells(t){const e=this.ctx.quality;return Math.max(t.least,e&&e.tier==='low'?g.lowCells:1);}





_slice(t){
const a=this._skins[t.slot];
try{
if(t.gen===null){t.cells=this._cells(t);t.gen=t.least===$?bruteRig(this.ctx.models.geo.brute,a):sculptRig(t.root,t.cells,a);}
const e=t.gen.next();
if(!e.done)return false;
if(t.rec!==null)this._dropRig(t.rec);
t.gen=null;t.rec=this._sculptRecord(e.value);t.stage=eT;
}catch(e){
if(t.least===$)throw e;
O('boss.form.'+t.root+t.least,'the boss form '+t.root+' failed (cells '+t.cells+'): '+(e&&e.message));
t.gen=null;
if(t.rec===null){t.least=t.least<g.coarse?g.coarse:$;return false;}
t.least=t.cells=t.rec.sculpt.cells;t.stage=ei;
this._todo.splice(this._todo.indexOf(t),1);
}
return true;
}

_dropRig(t){if(t.group.parent)t.group.parent.remove(t.group);t.sculpt.dispose();}


_rigsFor(e){
const f=w.forms[e.key],k=this._pair;
k.length=f.length;
for(let i=0;i<f.length;i++){
let t=this._jobs[f[i]];
if(t===undefined||t.rec===null){
if(this._warmingRig)return this._stand;
if(t===undefined||this._todo.indexOf(t)<0){this.want(e.key);t=this._jobs[f[i]];}
while(!this._slice(t));
t.stage=ei;this._todo.splice(this._todo.indexOf(t),1);
}
k[i]=t.rec;
}
return k;
}


_sculptRecord(e){
const r=e.userData.sculpt,n=r.by,f=[],a=[];
for(let i=1;i<=t.plates;i++)if(n['plate'+i])f.push(n['plate'+i]);
for(let i=1;n['chain'+i];i++)a.push(n['chain'+i]);
e.visible=false;
if(this._scene)this._scene.add(e);
const i=f.length;
return{
group:e,sculpt:r,plates:f,chains:a,shield:e.getObjectByName('shield')||null,
plateFly:new Float32Array(i*7),plateDetached:new Uint8Array(i),platesGone:false,
};
}









_warmArchetype(i){
if(this._spawned||this._disposed||!this._archetypes[i])return true;
const r=this.ctx,e=r.world,a=this._light;
const m=this._events,A=this._engine,o=this._squad,c=this._weapons,V=this._render;
const g=this._fx,f=this._zombies,u=this._troops,l=this._level,d=this._hold;
const s=e?e.bossActive:false,b=e?e.bossX:0,w=e?e.bossZ:0;
let n=0,k=true;
if(a){n=a.intensity;eI.copy(a.position);eS.copy(a.color);}
this._events=null;this._engine=null;this._squad=null;this._weapons=null;this._render=null;
this._fx=null;this._zombies=null;this._troops=null;this._level=null;this._hold=null;
this._warmingRig=true;
try{
eR.archetype=i;
this.spawn(eR);
const a=E.step;
this.step(a);
this.step(a);
this.render(0.5);
this._beginFight();
this.step(a);
this.render(0.5);
const e=this._units[0];
this.damage(1,1,e.x,t.coreY,e.z,false);
this.aimPoint(eC);
this.intersectsSquad();
this._tearPlates(e);this._act(e,'die');e.rig.sculpt.behead(1,e.show.p,0);
this.render(0.5);
}catch(e){
k=false;
O('boss.warm','boss warm-up failed: '+(e&&e.message));
}finally{
this.reset();
this._warmingRig=false;
this._events=m;this._engine=A;this._squad=o;this._weapons=c;this._render=V;
this._fx=g;this._zombies=f;this._troops=u;this._level=l;this._hold=d;
if(e){e.bossActive=s;e.bossX=b;e.bossZ=w;}
if(a){a.intensity=n;a.position.copy(eI);a.color.copy(eS);}
}
return k;
}



reset(){
const e=this.ctx;
if(this._inIntro){

if(this._engine&&this._engine.lockInput)this._engine.lockInput(false);
if(this._weapons&&this._weapons.pauseTimers)this._weapons.pauseTimers(false);
}
for(let i=0;i<2;i++)this._releaseUnit(this._units[i]);
this._unitCount=0;
this._clearGlobs();
this._hideCar();
if(this._shield.up)this._shield.up=false;
this._shield.hits=0;this._shield.needed=0;this._shield.pool=0;this._shield.regenPerSec=0;this._shield.unit=null;this._shield.everUp=false;
this._shield.upAt=0;this._shield.tokens=0;this._introSparkT=-10;
this._spawned=false;this._dead=false;this._inIntro=false;this._mini=false;
this._t=0;this._fightTime=0;this._fightAt=0;this._introAt=0;
this._maxHpTotal=0;this._reportedPhase=0;this._hordeDone=false;this._burstTimer=0;this._capFrac=1;
this._valve=false;this._chewAcc=0;this._hpEmitAcc=0;this._hpDirty=false;
this._mirrorX=0;this._mirrorZ=0;this._mirrorUnit=null;
this._platesOffGoverned=false;
if(!this._warmingRig)this._hold=null;
this._holdArriveAt=-1;this._holdEnraged=false;
if(this._light)this._light.intensity=0;
if(this._render&&this._render.shareBloom)this._render.shareBloom(1);
if(this._shooting){
this._shooting=false;
if(this._render.cancelDolly)this._render.cancelDolly();
if(this._weapons&&this._weapons.setTracerClip)this._weapons.setTracerClip(NaN,NaN,NaN);
}
if(e.world){e.world.bossActive=false;e.world.bossX=0;e.world.bossZ=0;}


if(!this._warmingRig&&this._warmKeys!==null){this._warmCountdown=ts;this._warmAt=0;}
}

dispose(){
if(this._disposed)return;
this._disposed=true;
this.reset();
if(this._globMesh&&this._globMesh.parent)this._globMesh.parent.remove(this._globMesh);
if(this._car&&this._car.mesh&&this._car.mesh.parent)this._car.mesh.parent.remove(this._car.mesh);
for(let i=0;i<this._ownMats.length;i++)this._ownMats[i].dispose();
this._ownMats.length=0;
for(const u in this._jobs)if(this._jobs[u].rec!==null)this._dropRig(this._jobs[u].rec);
for(let i=0;i<this._stand.length;i++)this._dropRig(this._stand[i]);
this._todo.length=0;
}





_newUnit(i){



const e={
idx:i,state:ea,hp:0.5,maxHp:0.5,phaseIdx:0,x:0.5,z:0.5,vz:0.5,homeX:0.5,zOff:0.5,
targetZ:0.5,arrived:false,yaw:0.5,rig:null,cool:0.5,pendingAttack:null,cycleIdx:0,
dmgMult:0.5,hitT:0.5,chewT:0.5,
atk:{state:T,kind:d,params:null,timer:0.5,dur:0.5,exec:0.5,ax:0.5,az:0.5,radius:0.5,laneX:0.5,lane:-1,decal:-1,speed:0.5,launched:0,total:0},


hcool:0.5,hwind:-0.5,hwindLen:0.5,hwindDmg:0.5,hkind:e_,htarget:0,hstag:0.5,hcyc:0,hdecal:-1,
hbroken:false,hchewAcc:0.5,hchewAt:-0.5,hchewSec:-1,hpose:0.5,
show:new Show(),
};
e.hp=0;e.maxHp=0;e.x=0;e.z=t.approachZ;e.vz=0;e.homeX=0;e.zOff=0;
e.targetZ=t.holdZ[0];e.yaw=0;e.cool=0;e.dmgMult=1;e.hitT=-10;e.chewT=-10;
e.hcool=0;e.hwind=-1;e.hwindLen=0;e.hwindDmg=0;e.hstag=0;e.hchewAcc=0;e.hchewAt=-1;e.hpose=0;
const a=e.atk;a.timer=0;a.dur=0;a.exec=0;a.ax=0;a.az=0;a.radius=0;a.laneX=0;a.speed=0;
return e;
}

_initGlobs(){
const i=ew;
this._glob={
count:0,unit:new Array(i).fill(null),x0:new Float32Array(i),y0:new Float32Array(i),z0:new Float32Array(i),tx:new Float32Array(i),tz:new Float32Array(i),
t0:new Float32Array(i),T:new Float32Array(i),kills:new Float32Array(i),decal:new Int32Array(i),arc:new Float32Array(i),out:new Float32Array(i),
};
const n=new MeshBasicMaterial({vertexColors:true}),e=new InstancedMesh(this.ctx.models.geo.glob,n,i);
this._ownMats.push(n);
e.count=0;e.visible=false;e.frustumCulled=false;e.castShadow=false;e.receiveShadow=false;
e.instanceMatrix.setUsage(DynamicDrawUsage);

const t=e.instanceMatrix;
t._grRange={start:0,count:0};
t.updateRanges.length=0;
t.updateRanges.push(t._grRange);
t.clearUpdateRanges=tc;
e.name='boss.globs';
this._globMesh=e;
if(this._scene)this._scene.add(e);
}

_initCar(){
const t=this.ctx.models;
const r=this._render;
const n=t.geo.thrownCar,h=r.materials.standard(0xffffff,{vertexColors:true,roughness:Z.material.car.roughness,metalness:0});
const e=new Mesh(n,h);
e.name='boss.car';e.visible=false;e.castShadow=true;e.frustumCulled=false;
if(this._scene)this._scene.add(e);
this._car={mesh:e,state:0,x0:0,y0:0,z0:0,tx:0,tz:0,t0:0,T:1,hold:0.5,unit:null,side:1};
}










spawn(r){
const e=this.ctx;
if(this._spawned)this.reset();

if(!this._warmingRig){
this._fx=e.fx||null;this._squad=e.squad||null;this._zombies=e.zombies||null;
this._troops=e.troops||null;this._weapons=e.weapons||null;this._engine=e.engine||null;
this._render=e.render||null;this._events=e.events||null;this._level=e.level||null;
}

const i=this._archetypes[r.archetype]||this._archetypes.hulk;
if(!this._archetypes[r.archetype])O('boss.arch.'+r.archetype,'unknown boss archetype '+r.archetype+', using hulk');
this._arch=i;this._archKey=r.archetype in this._archetypes?r.archetype:'hulk';
this._phases=(r.phases&&r.phases.length)?r.phases:i.phases;
this._twins=!!i.twins;
this._mini=!!r.mini;
this._valveAfter=r.valveAfter>0?r.valveAfter:0;
this._chewKills=r.chew>0?r.chew:0;
this._chewRamp=r.chewRamp>0?r.chewRamp:0;this._chewN=0;
this._enrageExtra=r.enrageExtra>0?r.enrageExtra:0;
this._id=r.id||('boss.'+this._archKey);
this._name=i.name;
this._L=Math.max(1,((this._level&&this._level.level)|0));
this._platesOffGoverned=this._hasPlatesOffAction(this._phases);


for(let i=0;i<n.length;i++){
const e=n[i];
const t=r.minionHp?r.minionHp[e]:undefined;
this._minionHp[e]=(typeof t==='number'&&t>0)?t:H[e].baseHp;
}
if(!r.minionHp)O('boss.minionHp','boss.spawn without minionHp — minions use base HP');

const T=Math.max(1,+r.hp||1);

this._capFrac=r.capHp>0?Math.min(1,r.capHp/T):1;
const g=this._twins?T*(i.hpSplit||0.5):T;
const k=this._twins?2:1;
const m=this._rigsFor(i);
const d=this._hold;
const o=(typeof r.z==='number')?r.z:(d?a.spawnZ:t.approachZ);
const l=(typeof r.x==='number')?r.x:0;
this._maxHpTotal=0;
const c=E.roadWidth/2-t.radius*0.5;
const f=d?a.twinX:t.twinOffsetX,h=d?a.twinBack:t.twinStaggerZ;
for(let u=0;u<k;u++){
const e=this._units[u];
const i=m[u];
e.state=N;e.hp=g;e.maxHp=g;e.phaseIdx=0;
e.homeX=this._twins?X(l+(u===0?-f:f),-c,c):l;
e.zOff=(this._twins&&u===1)?-h:0;
e.x=e.homeX;e.z=o+e.zOff;e.vz=0;e.arrived=false;e.yaw=0;
e.targetZ=(d?d.holdZ:t.holdZ[0])+e.zOff;
e.cool=eH;e.pendingAttack=null;e.cycleIdx=0;e.dmgMult=1;e.hitT=-10;e.chewT=-10;

e.hcool=a.firstWindup+(this._twins?u*a.twinOffset:0);e.hwind=-1;e.hwindDmg=0;e.hstag=0;
e.hcyc=0;e.hdecal=-1;e.hbroken=false;e.hchewAcc=0;e.hchewAt=-1;e.hchewSec=-1;e.hpose=0;
this._resetAttack(e);
e.rig=i;
e.show.clear();
this._restoreRig(i);
i.group.visible=true;
i.group.position.set(e.x,0,e.z);
i.group.rotation.set(0,0,0);
this._maxHpTotal+=g;
}
this._unitCount=k;
this._spawned=true;this._dead=false;this._t=0;this._fightTime=0;
this._reportedPhase=1;this._hordeDone=false;this._burstTimer=0;this._valve=false;this._chewAcc=0;
this._hpEmitAcc=0;this._hpDirty=false;
this._shield.up=false;this._shield.hits=0;this._shield.needed=i.shieldHits||0;this._shield.pool=0;
this._shield.regenPerSec=i.shieldRegenPerSec||0;this._shield.unit=null;this._shield.everUp=false;
this._shield.upAt=0;this._shield.tokens=0;this._introSparkT=-10;
this._mirrorUnit=this._units[0];this._mirrorX=this._units[0].x;this._mirrorZ=this._units[0].z;
if(e.world){e.world.bossActive=true;e.world.bossX=this._mirrorX;e.world.bossZ=this._mirrorZ;}
if(this._light){this._light.color.copy(this._coreTint(this._units[0],false));this._light.intensity=s.lightIntensity;}


y.id=this._id;y.name=this._name;y.hp=this._maxHpTotal;y.maxHp=this._maxHpTotal;
y.archetype=this._archKey;y.twins=this._twins;y.mini=this._mini;y.hold=!!d;
this._emit('boss:spawn',y);


const p=L(e.time);
this._introAt=p;
if(d){


this._holdArriveAt=-1;this._holdEnraged=false;
C.id=this._id;C.name=this._name;C.duration=0;
this._emit('boss:intro',C);
this._inIntro=true;
this._fightAt=p;
this._beginFight();
}else if(!this._mini){
const e=t.intro;
this._inIntro=true;
this._fightAt=p+e.fightAfter*1000;
if(this._engine){
if(this._engine.lockInput)this._engine.lockInput(true);
if(this._engine.freezeQuality)this._engine.freezeQuality(e.fightAfter);
}
if(this._squad&&this._squad.setInvulnerable)this._squad.setInvulnerable(e.invuln);
if(this._weapons&&this._weapons.pauseTimers)this._weapons.pauseTimers(true);
const r=this._render&&this._render.reducedMotion?'calm':'enter';
for(let u=0;u<k;u++)this._units[u].show.play(showOf(this._units[u].rig.sculpt.root,r),p);
C.id=this._id;C.name=this._name;C.duration=e.fightAfter;C.roarAt=this._units[0].show.act.roarAt||e.roarAt;
this._emit('boss:intro',C);
C.roarAt=0;
}else{


C.id=this._id;C.name=this._name;C.duration=0;
this._emit('boss:intro',C);
this._inIntro=true;
this._fightAt=p;
this._beginFight();
}
}

_beginFight(){
if(!this._inIntro)return;
this._inIntro=false;
this._fightTime=0;
if(!this._mini){
if(this._engine&&this._engine.lockInput)this._engine.lockInput(false);
if(this._weapons&&this._weapons.pauseTimers)this._weapons.pauseTimers(false);
}
for(let u=0;u<this._unitCount;u++)if(this._units[u].show.act!==null)this._units[u].show.play(null,L(this.ctx.time));
ep.id=this._id;
const e=this._hold;
ep.enrageAt=e?Math.max(0,e.holdZ-a.spawnZ)/a.walk+e.enrageS:(this._valveAfter>0?this._valveAfter:t.valve.after);
this._emit('boss:fight',ep);
}


skipIntro(){
if(!this._spawned||!this._inIntro)return;
this._fightAt=L(this.ctx.time);
if(this._render&&this._render.cancelDolly)this._render.cancelDolly();
this._beginFight();
}

_hasPlatesOffAction(n){
for(let i=0;i<n.length;i++){
const e=n[i].onEnter;
if(!e)continue;
for(let i=0;i<e.length;i++)if(e[i].platesOff)return true;
}
return false;
}

_emit(i,h){
if(this._events)this._events.emit(i,h);
}






get active(){return this._spawned&&!this._dead;}
get hp(){
let k=0;
for(let u=0;u<this._unitCount;u++)if(this._units[u].state===N)k+=this._units[u].hp;
return k;
}
get maxHp(){return this._maxHpTotal;}

get capHp(){return this._maxHpTotal*this._capFrac;}

get phase(){return this._spawned?this._reportedPhase:0;}
get x(){return this._mirrorX;}
get z(){return this._mirrorZ;}
get inIntro(){return this._inIntro;}


hitTestSegment(e,t,a,n,i,h){
k[0]=e;k[1]=t;k[2]=a;k[3]=n;
return this.hitTestSeg(k,i,h);
}








hitTestSeg(f,T,m){
if(!this._spawned||this._dead)return false;
const o=f[0],z=f[1],c=f[2],K=f[3];
const k=Q+T;
const r=c-o,i=K-z;
const a=r*r+i*i;
let n=2,l=0;
for(let u=0;u<this._unitCount;u++){
const e=this._units[u];
if(e.state!==N)continue;
const g=e.x,s=e.z;
let t=0;
if(a>1e-12){
t=((g-o)*r+(s-z)*i)/a;
if(t<0)t=0;else if(t>1)t=1;
}
const d=o+r*t-g,c=z+i*t-s;
if(d*d+c*c<=k*k&&t<n){n=t;l=g;}
}
if(n>1)return false;
const e=this.ctx.rngShot;
const s=e?e.next():0.5,d=e?e.next():0.5;
let t=o+r*n+(d*2-1)*e$;
if(t<l-Q)t=l-Q;else if(t>l+Q)t=l+Q;
m.x=t;m.z=z+i*n;m.y=eq+(eZ-eq)*s;m.t=n;
return true;
}


aimPoint(e){
const a=this._nearestAlive(this.ctx.world?this.ctx.world.squadX:0,0)||this._mirrorUnit||this._units[0];
e.set(a.x,t.coreY,a.z);
return e;
}

intersectsSquad(){
if(!this._spawned||this._dead||!this._squad||!this._squad.intersectsCircle)return false;
for(let u=0;u<this._unitCount;u++){
const e=this._units[u];
if(e.state===N&&this._squad.intersectsCircle(e.x,e.z,t.radius))return true;
}
return false;
}

_nearestAlive(x,z){
let k=null,l=Infinity;
for(let u=0;u<this._unitCount;u++){
const e=this._units[u];
if(e.state!==N)continue;
const r=e.x-x,i=e.z-z;
const a=r*r+i*i;
if(a<l){l=a;k=e;}
}
return k;
}










damage(i,n,x,l,z,d=false){
if(!this._spawned||this._dead)return false;
if(this._inIntro){


if(this._t-this._introSparkT>=eQ){
this._introSparkT=this._t;
const e=this._nearestAlive(x,z),t=e&&e.rig?e.rig.group.position:null;

if(this._fx&&this._fx.emit&&t!==null&&t.y<1)this._fx.emit('spark',x+t.x-e.x,l,z+t.z-e.z,1);
}
return false;
}
const t=this._shield;
if(t.up){
if(n>0){

const a=n<t.tokens?n:t.tokens;
if(a>0){
t.tokens-=a;
t.hits+=a;
if(t.hits>t.needed)t.hits=t.needed;
if(!this._tryDropShield())this._emitShield();
}
}
return false;
}
const e=this._nearestAlive(x,z);
if(!e)return false;
const r=this.ctx.profile;
const s=(r&&r.bossDamage)||1;
let a=i*s*e.dmgMult;
if(!(a>0))return false;
if(a>e.hp)a=e.hp;
e.hp-=a;
if(e.hwind>=0)e.hwindDmg+=a;
if(this._t-e.hitT>=eW){
e.hitT=this._t;
e.rig.sculpt.skin.hit.set(x-e.x,l);
}
u.damage=a;u.x=x;u.y=l;u.z=z;u.crit=!!d;
this._emit('boss:hit',u);
this._emitHp();
if(e.hp<=0){
e.hp=0;
this._killUnit(e);
return this._dead;
}
this._checkPhase(e);
return false;
}

_emitHp(){
const e=this.hp,g=this._maxHpTotal||1;
const s=X(e/g,0,1);

const a=t.hpChunk;
let k=Math.ceil(s/a-1e-6)*a;
if(e<=0)k=0;
es.hp=e;es.maxHp=g;es.fraction=X(k,0,1);
this._emit('boss:hp',es);
this._hpDirty=false;
}

_emitShield(){
const e=this._shield;
const i=e.unit||this._mirrorUnit||this._units[0];
W.hits=e.hits;W.needed=e.needed;W.up=e.up;W.x=i.x;W.z=i.z;
this._emit('boss:shield',W);
}


_raiseShield(a,n){
const e=this._shield;
if(!(e.needed>0))e.needed=t.archetypes.colossus.shieldHits;
e.up=true;e.everUp=true;e.hits=0;e.unit=a;
e.upAt=this._t;e.tokens=0;
e.pool=(n||this._arch.shieldPct||0)*this._maxHpTotal;
e.regenPerSec=(this._arch.shieldRegenPerSec||0)*this._maxHpTotal;
if(a.rig.shield!==null)a.rig.shield.visible=true;
if(this._light)this._light.color.copy(to);
this._emitShield();
}


_tryDropShield(){
const e=this._shield;
if(!e.up||e.hits<e.needed)return false;
if(this._t-e.upAt<e.needed/eu-1e-6)return false;
this._dropShield();
return true;
}

_dropShield(){
const e=this._shield;
if(!e.up)return;
e.up=false;e.hits=e.needed;
const a=e.unit;
if(a.rig.shield!==null)a.rig.shield.visible=false;
if(this._light)this._light.color.copy(this._coreTint(a,this._reportedPhase>=3));
if(this._fx&&this._fx.emit)this._fx.emit('spark',a.x,t.coreY,a.z,M.bursts.flip);
this._emitShield();
e.unit=null;
}


_coreTint(e,u){return u?e.rig.sculpt.hot:e.rig.sculpt.core;}


_checkPhase(e){
const n=td(this._phases,e.maxHp>0?e.hp/e.maxHp:0);
while(e.phaseIdx<n)this._enterPhase(e,e.phaseIdx+1);
}

_enterPhase(e,i){
e.phaseIdx=i;
const r=this._phases[i];
const k=this._hold!==null;
if(!k)e.targetZ=t.holdZ[Math.min(i,t.holdZ.length-1)]+e.zOff;
e.cool=Math.min(e.cool,eJ);

if(i===1&&!this._platesOffGoverned)this._armourOff(e);
else if(i>=2&&!(r.onEnter&&this._platesOffGoverned))this._act(e,'rage');

if(i>=2&&!this._hordeDone){
this._hordeDone=true;
this._spawnMinions(e,'walker',t.lastHorde);
if(this._light&&!this._shield.up)this._light.color.copy(this._coreTint(e,true));
}
const n=r.onEnter;
if(n){
for(let i=0;i<n.length;i++){
const t=n[i];
if(t.spawn)this._spawnUnits(e,t.spawn);
else if(t.attack){if(!k)e.pendingAttack=t;}
else if(typeof t.shield==='number')this._raiseShield(e,t.shield);
else if(t.platesOff){e.dmgMult=t.damageMult||1;this._armourOff(e);}
}
}
const a=i+1;
if(a>this._reportedPhase){
this._reportedPhase=a;
eo.phase=a;eo.fraction=X(e.hp/(e.maxHp||1),0,1);
eo.beatAt=e.show.act!==null?e.show.act.beat:0;
this._emit('boss:phase',eo);
}
}


_spawnUnits(e,t){
if(this._hold!==null){for(let i=0;i<n.length;i++)this._holdBurst(e,n[i],t[n[i]]|0);return;}
if(!this._zombies||!this._zombies.spawnWave)return;
for(let i=0;i<n.length;i++)m.units[n[i]]=t[n[i]]|0;
m.x=e.x;
m.z=Math.max(E.spawnZ,e.z-ek);
m.spread=0;
this._zombies.spawnWave(m,this._minionHp);
}

_spawnMinions(e,i,h){
if(this._hold!==null){this._holdBurst(e,i,h);return;}
if(!this._zombies||!this._zombies.spawnWave)return;
for(let i=0;i<n.length;i++)m.units[n[i]]=0;
m.units[i]=h|0;
m.x=e.x;
m.z=Math.max(E.spawnZ,e.z-ek);
m.spread=0;
this._zombies.spawnWave(m,this._minionHp);
}


_killUnit(e){
if(e.state!==N)return;
e.state=en;
e.vz=0;
this._cancelAttack(e);
this._act(e,'die');
if(this._twins)this._stepAside(e,this._units[1-e.idx]);
if(this._shield.up&&this._shield.unit===e)this._dropShield();
let k=false;
for(let u=0;u<this._unitCount;u++)if(this._units[u].state===N)k=true;
if(!k)this._die(e);
else if(this._mirrorUnit===e)this._mirrorUnit=this._nearestAlive(e.x,e.z);
}


_stepAside(e,t){
const r=e.homeX<0?-1:1,[s,h,c]=B.apart;
if(t.rig.sculpt.loose||t.state===er)return;
e.show.aside=r*X((X(t.x+t.show.aside+r*s,-c,c)-e.x)*r,0,h);
}


_die(e){
this._dead=true;
this._inIntro=false;
if(this._shield.up)this._dropShield();
this._clearGlobs();
if(this.ctx.world)this.ctx.world.bossActive=false;
if(this._fx&&this._fx.slowmo)this._fx.slowmo(t.death.slowmo,t.death.slowmoTime);
ec.id=this._id;ec.x=e.x;ec.z=e.z;
if(this._fx&&this._fx.addTrauma)this._fx.addTrauma(M.trauma.bossDeath*0.5);
this._emit('boss:dead',ec);
l.amount=ECONOMY.bossCoins(this._L);l.x=e.x;l.y=t.coreY;l.z=e.z;l.source='boss';
this._emit('coin:pickup',l);
this._emitHp();
}





_restoreRig(t){
t.sculpt.whole();t.sculpt.calm();
for(let i=0;i<t.plates.length;i++)t.plates[i].visible=true;
t.plateDetached.fill(0);t.platesGone=false;
if(t.shield!==null){t.shield.visible=false;t.shield.scale.setScalar(1);}
t.group.position.y=0;
t.group.rotation.set(0,0,0);
t.group.scale.setScalar(1);
}

_releaseUnit(e){
if(e.state===ea)return;
this._cancelAttack(e);
const t=e.rig;
if(t){this._restoreRig(t);t.group.visible=false;}
e.rig=null;e.state=ea;e.hp=0;e.maxHp=0;e.pendingAttack=null;
}


_act(e,t){
if(t==='rage')this._tearPlates(e);
e.show.play(showOf(e.rig.sculpt.root,t),L(this.ctx.time));
}


_armourOff(e){if(!e.rig.platesGone)this._act(e,'armour');}


_tearPlates(i){
const t=i.rig,c=this._fx,f=this._render,a=t.group.position,h=r.flight,d=i.state===N&&!this._mini,g=d&&f&&!f.reducedMotion&&f.camera;
const X=(e,t)=>(this._warmingRig?t:this.ctx.rngFx.range(e,t));
if(t.platesGone||!this._scene)return;
t.platesGone=true;
for(let i=0;i<t.plates.length;i++){
const n=t.plates[i],f=t.plateFly,o=i*7;
if(t.plateDetached[i]||!n.visible)continue;
n.getWorldPosition(e);
this._scene.attach(n);
t.plateDetached[i]=1;
const s=X(0.85,1.15),k=Math.abs(e.x-a.x)>0.5?Math.sign(e.x-a.x):(i&1?1:-1);
f[o]=0;f[o+6]=0;
if(i===r.toUs&&g){
const n=r.near*Math.tan(g.fov*Math.PI/360);
el.set(k*(n*g.aspect+r.reach),n*0.5,-r.near).applyMatrix4(g.matrixWorld);
f[o+1]=(el.x-e.x)/h;f[o+2]=(el.y-e.y)/h+r.gravity*h/2;f[o+3]=(el.z-e.z)/h;
}else{f[o+1]=k*r.side*s;f[o+2]=r.up*(1.15-0.12*i)*s;f[o+3]=d?(e.z-a.z)*2+(i&1?r.back:r.front)*s:-r.away*s;}
f[o+4]=X(0.5,1)*r.spin;f[o+5]=-k*X(0.3,1)*r.spin;
if(c){c.emit('spark',e.x,e.y,e.z,r.sparks);c.goo(e.x,e.y,e.z,5,4);c.shards(e.x,e.y,e.z,3,Z.boss.plates);}
}
}


_flyPlates(t,a){
for(let i=0;i<t.plates.length;i++){
const e=t.plates[i],c=e.position,f=t.plateFly,o=i*7;
if(!t.plateDetached[i]||!e.visible)continue;
f[o]+=a;f[o+2]-=r.gravity*a;
c.x+=f[o+1]*a;c.y+=f[o+2]*a;c.z+=f[o+3]*a;
e.rotation.x+=f[o+4]*a;e.rotation.z+=f[o+5]*a;
const n=Math.min(1,r.reach/t.sculpt.plateR[i]);
if(e.scale.x>n)e.scale.setScalar(Math.max(n,e.scale.x-r.shrink*a/this.ctx.time.scale));
if(c.y<r.rest&&f[o+2]<0){
c.y=r.rest;f[o+6]++;
f[o+1]*=0.55;f[o+2]*=-r.bounce;f[o+3]=0.5*(f[o+3]+this.ctx.world.roadSpeed);f[o+4]*=-0.7;f[o+5]*=0.6;
if(this._fx)this._fx.emit('dust',c.x,0.1,c.z,4);
}
if(f[o+6]>1||f[o]>r.seconds){
const n=Math.max(0,e.scale.x-a*7);
e.scale.setScalar(n);e.visible=n>0;
}
}
}





step(a){
const r=this.ctx;
const e=r.world;
if(!this._spawned){
if(e)e.bossActive=false;

if(this._warmCountdown>=0){
if(this._warmCountdown>0)this._warmCountdown--;
else if(this._warmAt<this._warmKeys.length)this._warmArchetype(this._warmKeys[this._warmAt++]);
else this._warmCountdown=-1;
}
return;
}
this._t+=a;
if(this._hold!==null){this._holdStep(a);return;}
if(this._inIntro&&L(r.time)>=this._fightAt)this._beginFight();
const n=!this._inIntro&&!this._dead;
const s=e?e.roadSpeed:0;

if(n){
this._fightTime+=a;
if(!this._valve&&this._fightTime>=(this._valveAfter>0?this._valveAfter:t.valve.after)){
this._valve=true;
if(this._valveAfter>0){
c.id=this._id;c.after=this._valveAfter;c.extra=this._enrageExtra;
this._emit('boss:enrage',c);
}
}

if(this._reportedPhase<=1){
this._burstTimer+=a;
if(this._burstTimer>=t.minionBurst.every){
this._burstTimer-=t.minionBurst.every;
this._spawnMinions(this._mirrorUnit||this._units[0],'walker',t.minionBurst.count);
}
}

const e=this._shield;
if(e.up){
e.tokens+=eu*a;
if(e.tokens>Y)e.tokens=Y;
this._tryDropShield();
}
if(e.up&&e.pool>0&&e.unit&&e.unit.state===N){
let t=e.regenPerSec*a;
if(t>e.pool)t=e.pool;
const n=e.unit.maxHp-e.unit.hp;
if(t>n)t=n;
if(t>0){e.unit.hp+=t;e.pool-=t;this._hpDirty=true;}
}
}

for(let u=0;u<this._unitCount;u++){
const e=this._units[u];
if(e.state===N){
this._moveUnit(e,a,s);
if(n)this._attackStep(e,a);
}else if(e.state===en){
e.z+=s*a;
}
}
if(n&&this._valve)this._valveStep(a);
this._globStep(a);

if(this._hpDirty){
this._hpEmitAcc+=a;
if(this._hpEmitAcc>=1/ex){this._hpEmitAcc=0;this._emitHp();}
}


const i=this._nearestAlive(e?e.squadX:0,0);
if(i){this._mirrorUnit=i;this._mirrorX=i.x;this._mirrorZ=i.z;}
if(e){e.bossActive=this._spawned&&!this._dead;e.bossX=this._mirrorX;e.bossZ=this._mirrorZ;}
}




_moveUnit(e,h,c){
const r=e.atk;
const g=this._valve?t.valve.z:e.targetZ;
let k;
if(r.state===F&&(r.kind===P||r.kind===_)){
k=r.speed;
if(e.z+k*h>eb)k=Math.max(0,(eb-e.z)/h);
e.x=D(e.x,r.laneX,s.chargeXRate,h);
}else{
k=X((g-e.z)*eU,-eK,c+eD);
e.x=D(e.x,e.homeX,s.homeXRate,h);
}
e.z+=k*h;
e.vz=k;
e.arrived=Math.abs(g-e.z)<=ev;

const a=this._squad;
const o=a?a.x:(this.ctx.world?this.ctx.world.squadX:0);
const l=a?a.centerZ:0;
const n=Math.atan2(o-e.x,l-e.z);
e.yaw=D(e.yaw,n,s.yawRate,h);
}




_attackStep(i,a){
const e=i.atk;
if(!this._valve)i.cool-=a;
switch(e.state){
case T:{
if(this._valve)return;
if(i.pendingAttack){
const e=i.pendingAttack;
i.pendingAttack=null;
this._startAttack(i,e.attack,e);
return;
}
if(i.cool<=0&&i.z>=-ey){
const r=this._phases[i.phaseIdx];
let n=r.attack,a=r;
if(n===eE){
const t=this._arch.cycle;
if(t&&t.length){
n=t[i.cycleIdx%t.length];
i.cycleIdx++;
a=this._arch[n]||r;
}else n=d;
}
i.cool=r.interval||t.archetypes.hulk.phases[0].interval;
this._startAttack(i,n,a);
}
break;
}
case V:{
e.timer+=a;
if(e.decal>=0&&this._fx&&this._fx.decalProgress)this._fx.decalProgress(e.decal,X(e.timer/e.dur,0,1));
if(e.timer>=e.dur)this._telegraphDone(i);
break;
}
case F:{
e.timer+=a;
if(e.kind===P||e.kind===_){
if(e.timer>=e.exec)this._resolveCharge(i);
}else if(e.kind===ee){

while(e.launched<e.total&&e.timer>=e.launched*e.exec/e.total){
this._launchRainGlob(i,e.params);
e.launched++;
}
if(e.launched>=e.total){e.state=j;e.timer=0;}
}
break;
}
case j:{
e.timer+=a;
if(e.timer>=p){e.state=T;e.timer=0;}
break;
}
default:break;
}
}


_startAttack(i,n,a){
const e=i.atk;
const r=this._squad,c=this.ctx.world;
const s=r?r.x:(c?c.squadX:0);


const l=ej;
e.kind=n;e.params=a;e.timer=0;e.launched=0;e.lane=-1;e.decal=-1;e.exec=0;e.total=0;
const k=t.archetypes.hulk.phases[0];
switch(n){
case d:{
e.ax=s;e.az=l;
e.radius=a.radius||k.radius;
e.dur=a.telegraph||k.telegraph;
e.decal=this._decal('ring',e.ax,e.az,e.radius*2,e.dur,Z.boss.rage,true);
e.state=V;
this._emitAttack(n,e.ax,e.az,e.radius,e.dur,-1);
break;
}
case et:{
e.ax=i.x;e.az=i.z;e.radius=eP;
e.dur=a.telegraph||t.archetypes.juggernaut.phases[0].telegraph;
e.decal=this._decal('ring',e.ax,e.az,e.radius*2,e.dur,Z.boss.rage);
e.state=V;
this._emitAttack(n,e.ax,e.az,e.radius,e.dur,-1);
break;
}
case P:
case _:{
const o=a.width||t.archetypes.hulk.phases[1].onEnter[0].width;
const r=o/2;
if(n===_){
const a=E.laneCenters.pair;
e.laneX=s<0?a[0]:a[1];
}else{
e.laneX=X(s,-(E.roadWidth/2-r),E.roadWidth/2-r);
}
e.lane=e.laneX<0?0:1;
e.radius=r;
e.speed=a.speed||eM;
e.exec=a.duration||eF;
e.dur=a.telegraph||t.archetypes.hulk.phases[1].onEnter[0].telegraph;
e.ax=e.laneX;e.az=(i.z+l)/2;
e.decal=this._decal('lane',e.laneX,e.az,o,e.dur+e.exec,Z.boss.rage,true);
e.state=V;
this._emitAttack(n,e.laneX,i.z,r,e.dur,e.lane);
break;
}
case eh:{
const o=a.band||t.archetypes.juggernaut.phases[1].onEnter[0].band;
e.ax=s;e.az=l;e.radius=o/2;
e.dur=a.telegraph||t.archetypes.juggernaut.phases[1].onEnter[0].telegraph;
e.decal=this._decal('xband',e.ax,e.az,o,e.dur,Z.boss.rage,true);
this._throwCar(i,e.ax,e.az,e.dur);
e.state=V;
this._emitAttack(n,e.ax,e.az,e.radius,e.dur,-1);
break;
}
case q:{
const r=this._spitKills(a);
const o=a.preview||H.spitter.spit.preview;
const t=this.ctx.rng;
const g=l-i.z,d=s-i.x;
const T=Math.max(o,Math.sqrt(d*d+g*g)/H.spitter.spit.speed);
for(let u=-1;u<=1;u++){
const n=t?t.range(-x,x):0,d=t?t.range(-x,x):0;
this._launchGlob(i,X(s+u*eG+n,-E.roadWidth/2,E.roadWidth/2),l+d,r,T,K.flat[u&1]);
}
e.ax=s;e.az=l;e.radius=H.spitter.spit.splash;e.dur=T;
e.state=j;
this._emitAttack(n,s,l,e.radius,T,-1);
break;
}
case ee:{
e.total=a.splashes||t.archetypes.spitterQueen.phases[1].onEnter[0].splashes;
e.exec=a.duration||t.archetypes.spitterQueen.phases[1].onEnter[0].duration;
e.ax=s;e.az=l;e.radius=J;e.dur=e.exec;
e.state=F;
this._emitAttack(n,s,l,J,e.exec,-1);
break;
}
default:{
O('boss.attack.'+n,'unknown boss attack kind '+n);
e.state=T;
break;
}
}
}

_emitAttack(n,l,i,r,a,V){
I.kind=n;I.x=l;I.z=i;I.radius=r;I.delay=a;I.lane=V;
this._emit('boss:attack',I);
}


_telegraphDone(t){
const e=t.atk;
const a=this._squad;
const n=a?a.x:(this.ctx.world?this.ctx.world.squadX:0);
switch(e.kind){
case d:{
this._removeDecal(e);
if(Math.abs(n-e.ax)<=e.radius){
this._applyKills(t,this._killsFor(e.params),d,e.ax,e.az,e.radius);
}
this._impactJuice(e.ax,e.az,M.bursts.splat);
e.state=j;e.timer=0;
break;
}
case et:{
this._removeDecal(e);

this._applyKills(t,this._killsFor(e.params),et,t.x,t.z,e.radius);
this._impactJuice(t.x,t.z,M.bursts.rocket);
e.state=j;e.timer=0;
break;
}
case P:
case _:{
e.state=F;e.timer=0;
break;
}
case eh:{
this._removeDecal(e);
this._landCar();
if(Math.abs(n-e.ax)<=e.radius){
this._applyKills(t,this._killsFor(e.params),eh,e.ax,e.az,e.radius);
}
this._car.side=-this._squad.pastSide;
this._impactJuice(e.ax,e.az,M.bursts.rocket);
e.state=j;e.timer=0;
break;
}
default:{e.state=j;e.timer=0;break;}
}
}

_resolveCharge(t){
const e=t.atk;
const a=this._squad;
const n=a?a.x:(this.ctx.world?this.ctx.world.squadX:0);
this._removeDecal(e);
if(Math.abs(n-e.laneX)<=e.radius){
this._applyKills(t,this._killsFor(e.params),e.kind,e.laneX,t.z,e.radius);
}
this._impactJuice(t.x,t.z,M.bursts.splat);
t.arrived=false;
e.state=j;e.timer=0;
}



_killsFor(e){
const t=this._squad?this._squad.count:(this.ctx.world?this.ctx.world.squadCount:0);
const a=e.killsPct||(!this._mini&&e.campaignKillsPct)||0;
let k=a?Math.max(e.min|0,Math.round(a*t)):(e.kills|0);
k+=Math.floor(this._L*(e.killsPerLevel||0));
return k;
}


_spitKills(e){
const i=(e.kills!=null)?e.kills:H.spitter.spit.kills;
const n=(e.kills2FromLevel!=null)?e.kills2FromLevel:H.spitter.spit.kills2FromLevel;
const k=this._L>=n?i+1:i;
const a=this._mini?0:e.campaignKillsPct;
if(!(a>0))return k;
const t=this._squad?this._squad.count:0;
return Math.max(k,Math.round(a*t));
}



_applyKills(a,n,l,s,i,h){
if(!(n>0))return 0;
const r=this.ctx.hard;
if(r&&l!==et&&l!==G)n=Math.round(n*r.kill);
let k=n;
const t=this._troops;
if(t&&t.apcAbsorb){
const a=(!t.apcIntersects||t.apcIntersects(s,i,h))?t.apcAbsorb(n)|0:0;
k-=a;
}
const e=this._squad;
if(k>0&&e&&e.removeSoldiers&&!e.invulnerable){
e.removeSoldiers(k,ta[l]||'slam',s,i);
return k;
}
return 0;
}

_impactJuice(s,i,h){
const e=this._fx;
if(!e)return;
if(e.addTrauma)e.addTrauma(M.trauma.bossSlam);
if(e.emit)e.emit('dust',s,0.1,i,h);
}






_decal(r,T,K,n,s,i,h){
const e=this._fx;
if(!e||!e.decal)return-1;
const t=e.decal(r,T,K,n,s,i,h===true);
return(typeof t==='number')?t:-1;
}

_removeDecal(e){
if(e.decal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(e.decal);
e.decal=-1;
}

_resetAttack(i){
const e=i.atk;
e.state=T;e.timer=0;e.dur=0;e.exec=0;e.decal=-1;e.launched=0;e.total=0;e.params=null;e.lane=-1;
}

_cancelAttack(e){
const t=e.atk;
this._removeDecal(t);
if(e.hdecal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(e.hdecal);
e.hdecal=-1;e.hwind=-1;
if(this._car&&this._car.state===1&&this._car.unit===e)this._hideCar();
this._resetAttack(e);
}



_valveStep(a){
const e=this._mirrorUnit&&this._mirrorUnit.state===N?this._mirrorUnit:this._nearestAlive(0,0);
if(!e)return;
if(e.z<t.valve.z-ev*0.5)return;
this._chewAcc+=a;
if(this._chewAcc>=1){
this._chewAcc-=1;
this._chew(e);
}
}

_chew(e){
e.chewT=this._t;
this._emitAttack(G,e.x,e.z,0,0,-1);
const r=this._chewKills>0?1+(this._chewRamp||0)*(this._chewN++|0):1;
this._applyKills(e,this._chewKills>0?Math.round(this._chewKills*r):t.valve.perSec,G,e.x,e.z,t.radius);
if(this._fx&&this._fx.vignette)this._fx.vignette(Z.flash.red,M.flashes.chewVignette);
}




_launchGlob(a,t,T,n,s,l=K.flat[0]){
const e=this._glob;
if(e.count>=ew){
const e=this.ctx.debug;
if(e&&e.enabled&&e.dropped)e.dropped['boss.globs']=(e.dropped['boss.globs']|0)+1;
return;
}
const i=e.count++;
e.unit[i]=a;e.tx[i]=t;e.tz[i]=T;e.t0[i]=this._t;e.T[i]=s;e.kills[i]=n;e.arc[i]=l;e.out[i]=-1;
e.decal[i]=this._decal('arc',t,T,H.spitter.spit.splash*2,s,Z.fx.acid,true);
}

_launchRainGlob(e,a){
const t=this.ctx.rng;
const n=t?t.range(-J,J):0;
const l=ej+(t?t.range(eV,eY):0);
const r=n-e.x,i=l-e.z;
const o=H.spitter.spit.preview;
const T=Math.max(o,Math.sqrt(r*r+i*i)/H.spitter.spit.speed);
this._launchGlob(e,n,l,this._spitKills(a),T,K.rain);
}

_globStep(a){
const e=this._glob;
const t=this._fx;
for(let i=0;i<e.count;i++){
const n=(this._t-e.t0[i])/e.T[i];
if(n>=1){
this._globImpact(i);
this._globFree(i);
i--;
}else if(e.decal[i]>=0&&t&&t.decalProgress){
t.decalProgress(e.decal[i],n);
}
}
}




_globImpact(i){
const a=this._glob;
const r=a.tx[i],h=a.tz[i];
const n=H.spitter.spit.splash;
const t=this._squad;
let k=0;
if(t){
const e=this.ctx.world;
const o=(typeof t.halfWidth==='number')?t.halfWidth:(e?e.squadHalfWidth:0);
if(Math.abs(t.x-r)<=o+n*0.5){
k=this._applyKills(this._mirrorUnit||this._units[0],a.kills[i],q,r,h,n);
}
}
v.x=r;v.z=h;v.radius=n;v.kills=k;
this._emit('spit:impact',v);
}

_globFree(i){
const e=this._glob;
if(e.decal[i]>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(e.decal[i]);
const n=e.count-1;
if(i!==n){
e.unit[i]=e.unit[n];e.x0[i]=e.x0[n];e.y0[i]=e.y0[n];e.z0[i]=e.z0[n];e.tx[i]=e.tx[n];e.tz[i]=e.tz[n];
e.t0[i]=e.t0[n];e.T[i]=e.T[n];e.kills[i]=e.kills[n];e.decal[i]=e.decal[n];e.arc[i]=e.arc[n];e.out[i]=e.out[n];
}
e.count=n;
if(this._globMesh)this._globMesh.count=n;
}

_clearGlobs(){
const e=this._glob;
if(!e)return;
for(let i=0;i<e.count;i++)if(e.decal[i]>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(e.decal[i]);
e.count=0;
if(this._globMesh){this._globMesh.count=0;this._globMesh.visible=false;}
}



_throwCar(i,s,n,h){
const e=this._car;
if(!e)return;
e.state=1;e.unit=i;
e.x0=i.x;e.y0=A.launchY;e.z0=i.z;e.tx=s;e.tz=n;e.t0=this._t;e.T=h;
e.hold=w.car.hold*h;
e.mesh.visible=true;
}

_landCar(){
const e=this._car;
if(!e||e.state!==1)return;
e.state=2;e.t0=this._t;
if(this._fx)this._fx.shards(e.tx,1,e.tz,8,Z.props.barricade);
}

_hideCar(){
const e=this._car;
if(!e)return;
e.state=0;e.unit=null;
e.mesh.visible=false;
}

















setHoldMode(i){this._hold=i||null;}


get holdMode(){return this._hold!==null;}


get shieldUp(){return this._shield.up;}


get holdEnraged(){return this._holdEnraged;}


holdWindup(u){const e=this._units[u];return e&&e.state===N&&e.hwind>=0?e.hwind:-1;}


unitAlive(u){return u<this._unitCount&&this._units[u].state===N;}
unitX(u){return this._units[u].x;}
unitZ(u){return this._units[u].z;}
unitHp(u){return this._units[u].hp;}


_holdStep(a){
const e=this.ctx.world,t=this._hold;
if(!this._dead){
this._fightTime+=a;
const e=this._shield;
if(e.up){
e.tokens+=eu*a;
if(e.tokens>Y)e.tokens=Y;
this._tryDropShield();
}
if(e.up&&e.pool>0&&e.unit&&e.unit.state===N){
let t=e.regenPerSec*a;
if(t>e.pool)t=e.pool;
const n=e.unit.maxHp-e.unit.hp;
if(t>n)t=n;
if(t>0){e.unit.hp+=t;e.pool-=t;this._hpDirty=true;}
}
for(let u=0;u<this._unitCount;u++)if(this._units[u].state===N)this._holdUnit(this._units[u],a,t);
if(this._holdArriveAt>=0&&!this._holdEnraged&&this._t-this._holdArriveAt>=t.enrageS)this._holdEnrage(t);
}
this._globStep(a);
if(this._hpDirty){
this._hpEmitAcc+=a;
if(this._hpEmitAcc>=1/ex){this._hpEmitAcc=0;this._emitHp();}
}
const i=this._nearestAlive(0,0);
if(i){this._mirrorUnit=i;this._mirrorX=i.x;this._mirrorZ=i.z;}
if(e){e.bossActive=this._spawned&&!this._dead;e.bossX=this._mirrorX;e.bossZ=this._mirrorZ;}
}


_holdUnit(e,h,t){
const r=e.z;
if(this._holdEnraged){
const n=S.wallZ-a.enrageStop;
if(e.z<n)e.z=Math.min(n,e.z+a.enrageWalk*h);
else if(t.breakSection(this._holdSection(e.x),h)===true)this._holdChew(e,h,t);
}else if(e.z<e.targetZ){
e.z=Math.min(e.targetZ,e.z+a.walk*h);
}else{
if(this._holdArriveAt<0)this._holdArriveAt=this._t;
if(e.hstag>0)e.hstag-=h;
else if(e.hwind<0){
e.hcool-=h;
if(e.hcool<=0&&t.attacks)this._holdWindup(e,t);
}else{
e.hwind-=h;
if(e.hdecal>=0&&this._fx&&this._fx.decalProgress)this._fx.decalProgress(e.hdecal,X(1-e.hwind/e.hwindLen,0,1));
const n=(this._archKey==='juggernaut'?a.staggerJug:a.stagger)*e.maxHp;
if(e.hwindDmg>=n)this._holdStagger(e,t);
else if(e.hwind<0)this._holdAttack(e,t);
}
}
if(e.hpose>0)e.hpose-=h;
e.vz=(e.z-r)/h;
e.yaw=D(e.yaw,Math.atan2(-e.x,S.frontZ-e.z),s.yawRate,h);
if(t.pushCrowd)t.pushCrowd(e.x,e.z,a.push);
}


_holdSection(e){
const n=Math.floor((e+S.wallHalf)/S.segW);
return n<0?0:(n>=S.sections?S.sections-1:n);
}


_holdWindup(e,h){
const r=a.archetypes[this._archKey]||a.archetypes.hulk;
const n=r.attacks[e.hcyc++%r.attacks.length];
const l=h.pickSection(n,e.x)|0;
e.hkind=n;e.htarget=l;e.hwind=e.hwindLen=a.windup[n];e.hwindDmg=0;

const t=n===te,k=l<S.sections-1?l+1:l-1;
const s=-S.wallHalf+S.segW*((t?(l+k)*0.5:l)+0.5),i=S.segW*(t?2.1:1.1);
if(e.hdecal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(e.hdecal);
e.hdecal=this._decal('ring',s,S.wallZ-S.depth*0.5,i,e.hwind,n===R?Z.fx.acid:Z.boss.rage,true);
if(n===R)for(let u=0;u<a.acidGlobs;u++)this._launchGlob(e,s+(u-1)*S.segW*0.3,S.wallZ+0.6,0,e.hwind);
e.hpose=0;
this._emitAttack(tt[n],s,S.wallZ,i*0.5,e.hwind,l);
if(h.onWindup)h.onWindup(n,l,e.hwind);
}


_holdStagger(e,h){
const r=a.archetypes[this._archKey]||a.archetypes.hulk;
if(e.hkind===R)this._clearGlobs();
e.hwind=-1;e.hstag=a.staggerS;e.hcool=r.interval[Math.min(e.phaseIdx,r.interval.length-1)];
if(e.hdecal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(e.hdecal);
e.hdecal=-1;
e.hpose=a.staggerS;
e.hitT=this._t;
if(this._fx){
if(this._fx.emit)this._fx.emit('spark',e.x,t.coreY,e.z,M.bursts.flip);
if(this._fx.addTrauma)this._fx.addTrauma(M.trauma.bossSlam*0.5);
}
z.id=this._id;z.x=e.x;z.z=e.z;z.twin=e.idx;
this._emit('boss:stagger',z);
if(h.onStagger)h.onStagger(e.x,e.z);
}


_holdAttack(e,t){
const r=a.archetypes[this._archKey]||a.archetypes.hulk;
const n=e.hkind,l=e.htarget;
e.hcool=r.interval[Math.min(e.phaseIdx,r.interval.length-1)];
if(e.hdecal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(e.hdecal);
e.hdecal=-1;
const s=-S.wallHalf+S.segW*(l+0.5);
t.segmentAttack(n,l,e.x,e.z);
this._impactJuice(s,S.wallZ,n===R?M.bursts.splat:M.bursts.rocket);
e.hpose=p;
}


_holdEnrage(e){
this._holdEnraged=true;
for(let u=0;u<this._unitCount;u++){
const e=this._units[u];
if(e.state!==N)continue;
if(e.hdecal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(e.hdecal);
e.hdecal=-1;e.hwind=-1;e.hstag=0;e.hpose=0;
}
if(this._light&&!this._shield.up)this._light.color.copy(this._coreTint(this._units[0],true));
c.id=this._id;c.after=e.enrageS;c.extra=0;
this._emit('boss:enrage',c);
}


_holdChew(e,i,h){
if(e.hchewAt<0){e.hchewAt=this._t;e.hchewSec=-1;}
const n=Math.floor(this._t-e.hchewAt);
e.hchewAcc+=i*h.chew*(1+n);
if(n!==e.hchewSec){
e.hchewSec=n;e.chewT=this._t;
this._emitAttack(G,e.x,e.z,0,0,-1);
if(this._fx&&this._fx.vignette)this._fx.vignette(Z.flash.red,M.flashes.chewVignette);
}
if(e.hchewAcc>=1){
const n=Math.floor(e.hchewAcc);
e.hchewAcc-=n;
this._applyKills(e,n,G,e.x,e.z,t.radius);
}
}


_holdBurst(e,i,n){
const t=this._hold;
if(!(n>0)||!t.spawnBurst)return;
const r=i==='brute';
if(r&&t.debut)return;
t.spawnBurst(i,n*(r?a.bruteMinionScale:a.minionScale),e.x,e.z-a.minionBack);
}





render(i){
if(!this._spawned){if(this.working)this._workFrame();return;}
const r=this.ctx;
const a=r.time;
const p=L(a);
const o=a?a.dt:0;
const e=this._render;
const n=(e&&e.uniforms&&e.uniforms.uTime)?e.uniforms.uTime.value:this._t;

let k=false,d=false;
let t=null,l=0;
for(let u=0;u<this._unitCount;u++){
const e=this._units[u];
if(e.state===ea||e.state===er)continue;
const g=this._renderShow(e,i,p,o,n);
if(e.state!==er)k=true;
if(!e.rig.sculpt.loose)d=true;

if(e.state===N){
if(!t||t.state!==N||e===this._mirrorUnit){t=e;l=1;}
}else if(!t||(t.state!==N&&g>l)){t=e;l=g;}
}
const g=this._shoot();
if(e&&e.shareBloom)e.shareBloom(d?U(eN.boss,eN.bossNear,g):1);
this._renderLight(t,l,n);
this._renderGlobs(i);
this._renderCar();

if(this._dead&&!k){

for(let u=0;u<this._unitCount;u++)this._releaseUnit(this._units[u]);
this._unitCount=0;
this._spawned=false;
if(this._light)this._light.intensity=0;
}
}


_renderChains(i,e,n,a){
for(let i=0;i<e.chains.length;i++){
const m=e.chains[i];
const t=n*s.chainHz*Math.PI*2+i*1.7;
m.rotation.z=Math.sin(t)*s.chainAmp*(0.6+a);
m.rotation.x=Math.cos(t*0.8)*s.chainAmp*0.5;
}
const t=this._shield,m=e.shield;
if(m!==null&&m.visible){
const T=Math.sin(n*Math.PI*2*s.shieldPulseHz);
m.scale.setScalar(1+0.04*T);
const k=t.needed>0?X(t.hits/t.needed,0,1):0;
e.sculpt.skin.shield.opacity=s.shieldOpacity+s.shieldOpacityPulse*T+0.25*k*Math.max(0,1-(this._t-i.hitT)/H.common.hitFlash);
}
}


_renderShow(t,u,G,l,n){
const K=t.rig,r=K.sculpt,M=t.show,m=K.group,A=this.ctx.world,a=this._squad,c=this._fx,f=this._render;
const C=u*E.step,o=t.z+(t.state===N?t.vz:A.roadSpeed)*C,k=t.phaseIdx>=2||this._holdEnraged?1:0,d=this._hold!==null?S.frontZ:0;
this._strike(t,C);
const p=M.frame(G,l,A.distance+A.roadSpeed*C,r,o,Math.atan2((a?a.x:0)-t.x,(d||(a?a.centerZ:0))-t.z)-t.yaw,r.rage,t.yaw),x=t.x+p[i.x]*(t.state===en?M.aside:1)+p[i.stray]*M.side,z=o+M.dz,h=Math.min(1,Math.abs(M.v)/eX);
if(r.loose){m.position.set(x,0,z);m.rotation.set(0,0,0);m.scale.setScalar(1);}
else{
m.position.set(x,p[i.y]+p[i.hub]*(1-Math.cos(p[i.tip])),z-p[i.hub]*Math.sin(p[i.tip]));
m.rotation.set(p[i.tip],t.yaw+p[i.turn],0);
m.scale.set(1+0.5*p[i.squash],1-p[i.squash],1+0.5*p[i.squash]);
}
if(r.loose&&p[i.hx]<1)r.lies=this._beside(r,z+p[i.hz])-x;
r.pose(p,M.trail,h,n);
const T=0.5+0.5*Math.sin(n*Math.PI*2*s.corePulseHz*(1+k));
const g=r.loose?r.skullAt(e):m.position;
if(r.loose){
const r=M.t>M.act.len+B.stay||(a&&e.z>d-B.boots[0]&&Math.abs(e.x-a.x)<a.halfWidth+B.boots[1]);
if(r&&c){c.goo(e.x,e.y,e.z,16,5);c.splat(e.x,e.z,1.3);}
if(r||e.z>B.gone){t.state=er;m.visible=false;return 0;}
}else{
r.by.core.scale.setScalar(1+s.coreScale*(T*2-1));
this._renderChains(t,K,n,h);
}
if(f&&f.blobShadowSlot)f.blobShadowSlot(RENDER.blobShadow.slots.boss+t.idx,g.x,g.z,eB*(r.loose?0.35:X(1+p[i.y]/5,0,1)/(1+0.12*Math.max(0,p[i.y]))));
this._flyPlates(K,l);
this._sculptMood(t,r,n,T,k,l,p);
M.marks(this,t,l,t.state===en||this._inIntro?0:r.rage);
return r.loose?0:1+Math.max(0,p[i.core])*0.4+p[i.glow];
}





_beside(i,h){
const r=this._render,t=this._fx&&this._fx.label,k=i.side,z=i.skullR.x,a=E.roadWidth/2;
if(!t||!t.hasPos)return k*(a-z);
const s=r.worldToScreen(e.set(0,z,h),eg).x,l=(r.worldToScreen(e.set(k*a,z,h),eg).x-s)*k/a;
const o=((r.worldToScreen(e.set(t.x,t.y,t.z),eg).x-s)*k+t.width/t.mPerPx/2)/l+z,n=Math.min(a,((k>0?r.size.w:0)-s)*k/l-B.rim)-z;
return k*(n>o?o+(n-o)*B.lane:n);
}


_strike(e,n){
const t=e.atk,i=t.kind,s=t.timer+n,g=this._t+n-e.chewT,r=this._hold!==null;
let k=null,l=0,c=0;
if(e.state!==N||this._inIntro)k=null;
else if(r&&e.hstag>0){k=h.reel;l=1-(e.hstag-n)/a.staggerS;}
else if(t.state===V){k=ef[i];l=s-t.dur;c=t.dur;}
else if(t.state===F){k=ef[i];l=s*(i===ee?3:1)/t.exec;}
else if(t.state===j){k=ef[i];l=s+(i===ee?3:(i===P||i===_?1:0));}
else if(g<h.bite.len){k=h.bite;l=g;}
else if(!r){if(this._spitsNext(e))k=h.spit;l=n-e.cool;}
else if(this._holdEnraged){if(e.z>=S.wallZ-a.enrageStop)k=h.hammer;l=(this._t+n)%1;}
else if(e.hwind>=0){if(e.hkind===R){k=h.spit;l=e.hwindLen-e.hwind+n;}else{k=h.slam;l=n-e.hwind;c=e.hwindLen;}}
else if(e.hpose>0&&e.hkind!==R){k=h.slam;l=p-e.hpose+n;}
e.show.strike(k,l,c);
}


_spitsNext(i){
const r=this._phases[i.phaseIdx],t=this._arch.cycle;
return!this._valve&&!i.pendingAttack&&i.cool<h.spit.wind&&i.z>=-ey&&(r.attack===eE&&t?t[i.cycleIdx%t.length]:r.attack)===q;
}


_shoot(){
const e=this._render,r=this._weapons,t=this._units[0],a=this._inIntro&&t.rig!==null&&t.show.act!==null;
if(!e||!e.shot||(!a&&!this._shooting))return 0;
if(!this._shooting)this._bar=0;
this._shooting=a;
if(!(this._bar>0))this._bar=e.barShare||0;
const p=t.show.p,n=t.rig.group.position.z+p[i.hub]*Math.sin(p[i.tip]),E=B.view,k=t.rig.sculpt.top/E.top*E.room/(E.room-Math.max(0,this._bar-E.bar));
eO.set(p[i.cx],p[i.cy],n+p[i.ch]*k/(2*Math.tan(e.camera.fov*Math.PI/360)));
e.shot(eO,eC.set(0,p[i.cl]*k+Math.max(0,p[i.y]),n),a?p[i.cam]:0,a?p[i.dim]:0);
if(r&&r.setTracerClip){if(a&&e.dollying)r.setTracerClip(-99,99,e.camera.position.z-B.clip*(1+4*p[i.cam]));else r.setTracerClip(NaN,NaN,NaN);}
return a&&e.dollying?p[i.cam]:0;
}


_sculptMood(e,a,n,l,K,h,c){
const t=e.atk;
let k=0;
if(e.hwind>=0)k=1-e.hwind/e.hwindLen;
else if(t.state===V)k=t.dur>0?t.timer/t.dur:1;
else if(t.state===F)k=1;
else if(t.state===j&&t.kind===q)k=1-t.timer/p;
k=X(k,0,1);
a.wind=k>a.wind?k:a.wind+(k-a.wind)*(1-Math.exp(-tn*h));
a.rage+=(K-a.rage)*(1-Math.exp(-tr*h));
const r=X(1-(this._t-e.hitT)/H.common.hitFlash,0,1);
a.mood(r,a.wind*a.wind,a.rage,l,0.5+0.5*Math.sin(n*Math.PI*2*s.sacPulseHz+e.idx*1.3),c);
}

_renderLight(t,l,n){
const r=this._light;
if(!r)return;
if(!t){r.intensity=0;return;}
t.rig.sculpt.by.core.getWorldPosition(e);




e.x+=Math.sin(t.yaw)*ez;
e.z+=Math.cos(t.yaw)*ez;
r.position.copy(e);
const k=t.phaseIdx>=2?1:0;
const T=0.5+0.5*Math.sin(n*Math.PI*2*s.corePulseHz*(1+k));
r.intensity=s.lightIntensity*(0.8+0.2*T)*(this._shield.up?1.3:1)*l*t.rig.sculpt.alive;
}


_renderGlobs(i){
const r=this._globMesh,t=this._glob;
if(!r)return;
const a=this._t+(this.ctx.time?this.ctx.time.step:E.step)*i;
let n=0;
for(let i=0;i<t.count;i++){
if(a<t.t0[i]+K.leaveS)continue;
if(t.out[i]<0){t.unit[i].rig.sculpt.mouth(e);t.x0[i]=e.x;t.y0[i]=e.y;t.z0[i]=e.z;t.out[i]=a;}
const k=a-t.out[i],h=t.t0[i]+t.T[i]-t.out[i],s=Math.min(1,k/h),z=t.x0[i],l=t.y0[i],o=t.z0[i],c=4*t.arc[i];
f[0]=z+(t.tx[i]-z)*s*(2-s);f[1]=l+(0.2-l+c*(1-s))*s;f[2]=o+(t.tz[i]-o)*s;
f[3]=(t.tx[i]-z)*(2-2*s)/h;f[4]=(0.2-l+c*(1-2*s))/h;f[5]=(t.tz[i]-o)/h;f[6]=K.scale*Math.min(1,K.small+k/K.growS);
writeBall(r.instanceMatrix.array,n++*16);
}
r.count=n;
r.visible=n>0;
if(n>0){
const e=r.instanceMatrix;
const t=e._grRange;
t.start=0;t.count=n*16;
e.needsUpdate=true;
}
}






_renderCar(){
const t=this._car;
if(!t||t.state===0)return;
const m=t.mesh,a=this._t-t.t0,r=A.bounce;
let k=0;
if(t.state===1){
const s=X((a-t.hold)/(t.T-t.hold),0,1);
if(a<t.hold){t.unit.rig.sculpt.hands(e);t.x0=e.x;t.y0=e.y;t.z0=e.z;}
m.position.set(U(t.x0,t.tx,s),U(t.y0,A.restY,s)+A.arcHeight*4*s*(1-s),U(t.z0,t.tz,s));
m.rotation.set(-2*Math.PI*s,Math.PI/2*(1-s),0);
}else{
const s=X((a-r.flatS)/r.s,0,1);
if(a<r.flatS)k=r.flat*Math.sin(Math.PI*a/r.flatS);
m.position.set(U(t.tx,t.side*r.side,s),A.restY*(1-k)+r.up*4*s*(1-s),U(t.tz,r.z,s));
m.rotation.set(0,t.side*s,-2*Math.PI*t.side*s);
if(s===1)this._hideCar();
}
m.scale.set(1+k/3,1-k,1+k/3);
}
}
