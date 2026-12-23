/* Gate Rush 1.8.0 (c) 2026 mrvk64. All rights reserved. */





































import{
Mesh,InstancedMesh,MeshBasicMaterial,Vector3,Color,DynamicDrawUsage,
}from'three';
import{clamp,lerp,lerpExp,warnOnce}from'./util.js';
import{WORLD,ZOMBIES,BOSSES,BOSS_LOOK,ECONOMY,RENDER,PALETTE,JUICE,GATE_RULES,HORDE}from'./data.js';
import{BALL_AT,writeBall}from'./models.js';
import{BossSkin,bruteRig,sculptRig,standIn}from'./bossrig.js';
import{BLOWS,C,Show,showOf}from'./bossacts.js';




const APPROACH_SPEED=BOSSES.approachSpeed;
const HOLD_GAIN=BOSSES.holdGain;
const ARRIVE_M=BOSSES.arriveM;
const ATTACK_RANGE_M=BOSSES.attackRangeM;
const FIRST_ATTACK_DELAY=BOSSES.firstAttackDelay;
const RECOVER_SECONDS=BOSSES.recoverSeconds;
const CHARGE_SPEED=BOSSES.chargeDefaults.speed,CHARGE_DURATION=BOSSES.chargeDefaults.duration;
const CHARGE_STOP_Z=BOSSES.chargeStopZ;
const STOMP_RADIUS=BOSSES.stompRadius;
const SPIT3_SPREAD=BOSSES.spit3SpreadM;
const SPIT_JITTER=BOSSES.spitJitterM;
const RAIN_HALF_X=BOSSES.rainBox.halfX,RAIN_Z_BACK=BOSSES.rainBox.zBack,RAIN_Z_FWD=BOSSES.rainBox.zFwd;
const GLOB=BOSSES.glob,GLOB_POOL=GLOB.pool;
const MINION_BEHIND_M=BOSSES.minionSpawnBehindM;
const CAR=BOSSES.car;
const ANIM=BOSSES.anim;
const HP_EMIT_HZ=JUICE.ui.hudHz;
const BLOB_SCALE=BOSSES.blobShadowScale;
const FLASH_RETRIGGER=ZOMBIES.common.hitFlashRetrigger;
const SHIELD_RATE=GATE_RULES.intakePerSec,SHIELD_BURST=GATE_RULES.intakePerSec*GATE_RULES.intakeWindowS;

const RETREAT_SPEED=BOSSES.retreatSpeed;
const GAIT_REF_MS=BOSSES.gaitRefMs;
const PHASE_ENTRY_COOL=BOSSES.phaseEntryCool;
const TARGET_Z=BOSSES.targetZ;
const INTRO_SPARK_EVERY=BOSSES.introSparkEvery;


const HIT_Y0=BOSSES.coreY*BOSSES.hitYRange[0],HIT_Y1=BOSSES.coreY*BOSSES.hitYRange[1];
const HIT_X_SPREAD=0.3*BOSSES.radius;
const BOSS_R=BOSSES.radius;
const LIGHT_OFFSET_Z=ANIM.lightOffsetZ;

const HB=HORDE.boss,HF=HORDE.field;
const H_SLAM='slam',H_ACID='acid',H_CHARGE='charge';
const H_REPORT=Object.freeze({slam:'slam',acid:'spit3',charge:'charge'});


const K_SLAM='slam',K_CHARGE='charge',K_SPIT3='spit3',K_RAIN='rain',K_STOMP='stomp',
K_LANE='lane',K_CAR='car',K_CHEW='chew',K_CYCLE='cycle';

const REASON_OF=Object.freeze({slam:'slam',charge:'charge',lane:'charge',stomp:'stomp',car:'car',chew:'chew',spit3:'spit',rain:'spit'});


const A_IDLE=0,A_TELEGRAPH=1,A_EXECUTE=2,A_RECOVER=3;

const U_FREE=0,U_ALIVE=1,U_DYING=2,U_GONE=3;

const J_BUILD=0,J_LOAD=1,J_LOADING=2,J_REHEARSE=3,J_READY=4;
const BUILD=BOSS_LOOK.build,BRUTE=Infinity;
const WIND_FALL=9,RAGE_RISE=3;

const BLOW_OF=Object.freeze({slam:BLOWS.slam,stomp:BLOWS.stomp,charge:BLOWS.charge,lane:BLOWS.charge,car:BLOWS.car,spit3:BLOWS.spit,rain:BLOWS.rain});
const TORN=BOSS_LOOK.torn,SHOW=BOSS_LOOK.show,BLOOM=RENDER.bloom;




const P_SPAWN={id:'',name:'',hp:-0,maxHp:-0,archetype:'hulk',twins:false,mini:false,hold:false};
const P_STAGGER={id:'',x:-0,z:-0,twin:0};
const P_INTRO={id:'',name:'',duration:-0,roarAt:0.5};
const P_FIGHT={id:'',enrageAt:-0};
const P_ENRAGE={id:'',after:-0,extra:-0};
const P_HP={hp:-0,maxHp:-0,fraction:0.5};
const P_PHASE={phase:1,fraction:0.5,beatAt:0.5};
const P_ATTACK={kind:K_SLAM,x:-0,z:-0,radius:-0,delay:-0,lane:-1};
const P_HIT={damage:-0,x:-0,y:-0,z:-0,crit:false};
const EV_SHIELD={hits:0,needed:0,up:false,x:-0,z:-0};
const P_DEAD={id:'',x:-0,z:-0};
const P_COIN={amount:-0,x:-0,y:-0,z:-0,source:'boss'};
const P_SPIT={x:-0,z:-0,radius:-0,kills:-0};

const WAVE={pattern:'horde',units:{walker:0,runner:0,crawler:0,brute:0,spitter:0},spread:0.5,x:-0,z:-0.5};
WAVE.spread=0;WAVE.z=WORLD.spawnZ;


const WARM_MINION_HP={walker:1,runner:1,crawler:1,brute:1,spitter:1};
const WARM_SPEC={id:'boss.warm',archetype:'hulk',hp:1000,phases:null,minionHp:WARM_MINION_HP,mini:false};
const WARM_AFTER_RESET_STEPS=45;
const WARM_POS=new Vector3();
const WARM_COLOR=new Color();
const TYPES=ZOMBIES.common.types;

const _v=new Vector3(),_v2=new Vector3(),SCR={x:0.5,y:0.5};
const _dollyPos=new Vector3(),_dollyLook=new Vector3();
const _shieldColor=new Color(PALETTE.boss.shield);

const SEG_B=new Float64Array(4);






function keepUpdateRanges(){}

function nowMs(){return typeof performance!=='undefined'?performance.now():0;}


function theatreNow(time){
if(!time)return 0;
const th=time.theatre;
return typeof th==='number'?th:time.now;
}



function resolveArchetype(key){
const table=BOSSES.archetypes;
let node=table[key];
if(!node)return null;
const chain=[node];
let rootKey=key;
let guard=0;
while(node.base&&table[node.base]&&guard++<8){
rootKey=node.base;
node=table[node.base];
chain.push(node);
}
const out={key,root:rootKey,name:node.name||key,twins:false,hpSplit:1,hpMult:1};

for(let i=chain.length-1;i>=0;i--){
const src=chain[i];
const ks=Object.keys(src);
for(let k=0;k<ks.length;k++){
if(ks[k]==='base')continue;
out[ks[k]]=src[ks[k]];
}
}
if(!out.name)out.name=key;
return out;
}



function phaseIndexFor(phases,fraction){
let i=0;
const last=phases.length-1;
while(i<last&&fraction<=phases[i].until)i++;
return i;
}

export class BossSystem{
constructor(ctx){
this.ctx=ctx;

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
const ctx=this.ctx;
this._fx=ctx.fx||null;this._squad=ctx.squad||null;this._zombies=ctx.zombies||null;
this._engine=ctx.engine||null;this._render=ctx.render||null;this._events=ctx.events||null;
this._scene=(this._render&&this._render.scene)||null;
this._light=(this._render&&this._render.lights&&this._render.lights.bossCore)||null;
if(this._light){this._light.intensity=0;this._light.distance=ANIM.lightDistance;this._light.decay=ANIM.lightDecay;}


this._initSkins();
const keys=Object.keys(BOSSES.archetypes);
for(let i=0;i<keys.length;i++){
const a=resolveArchetype(keys[i]);
if(a)this._archetypes[keys[i]]=a;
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
const s=new BossSkin(i,this._render&&this._render.uniforms,this.ctx.models.bossGlowMaterial());
this._skins.push(s);this._ownMats.push(s.body,s.glow,s.shield);
this._stand.push(this._sculptRecord(standIn(s)));
}
}







want(key,only){
const f=BOSS_LOOK.forms[key];
if(!f||this._disposed)return;
if(only){this._todo.length=0;this._skips=-BUILD.startFrames;}
for(let i=f.length-1;i>=0;i--){
const j=this._jobs[f[i]]||(this._jobs[f[i]]={root:f[i],slot:i,key,stage:J_BUILD,cells:1,least:0,gen:null,rec:null});
if(j.stage===J_READY){if(j.cells>this._cells(j))j.stage=J_BUILD;else continue;}
const at=this._todo.indexOf(j);
if(at>=0)this._todo.splice(at,1);
this._todo.unshift(j);
}
}


get working(){return!this.active&&this._todo.length>0;}


work(ms){
if(this.active||this._disposed||this._warmingRig)return;
if(this._todo.length===0)return;
const j=this._todo[0];
if(this._spawned&&(j.stage===J_REHEARSE||j.rec!==null&&j.stage===J_BUILD))return;
if(j.stage===J_BUILD){
const t0=nowMs();
while(!this._slice(j)&&nowMs()-t0<ms);
}else if(j.stage===J_LOAD){
const r=this.ctx.render,done=()=>{if(j.stage===J_LOADING)j.stage=J_REHEARSE;};
j.stage=J_LOADING;
if(r&&r.loadBuffers)r.loadBuffers(j.rec.group).then(done,done);else done();
}else if(j.stage===J_REHEARSE){
this._todo.shift();
j.stage=J_READY;
const f=BOSS_LOOK.forms[j.key];
let all=true;
for(let i=0;i<f.length;i++)if(!this._jobs[f[i]]||this._jobs[f[i]].rec===null)all=false;
if(all&&!this._warmArchetype(j.key)){
for(let i=0;i<f.length;i++){
const k=this._jobs[f[i]];
if(k.least<BRUTE){this._dropRig(k.rec);k.rec=null;k.least=BRUTE;k.stage=J_BUILD;}
}
this.want(j.key);
}
}
}


_workFrame(){
const ctx=this.ctx,e=ctx.engine;
if(!ctx.state||!ctx.state.is('playing'))return;
if(this._skips<0||(e&&e.frameMs>BUILD.longMs&&this._skips<BUILD.maxSkips)){this._skips++;return;}
this._skips=0;
this.work(BUILD.runMs);
}


_cells(j){const q=this.ctx.quality;return Math.max(j.least,q&&q.tier==='low'?BUILD.lowCells:1);}





_slice(j){
const skin=this._skins[j.slot];
try{
if(j.gen===null){j.cells=this._cells(j);j.gen=j.least===BRUTE?bruteRig(this.ctx.models.geo.brute,skin):sculptRig(j.root,j.cells,skin);}
const r=j.gen.next();
if(!r.done)return false;
if(j.rec!==null)this._dropRig(j.rec);
j.gen=null;j.rec=this._sculptRecord(r.value);j.stage=J_LOAD;
}catch(e){
if(j.least===BRUTE)throw e;
warnOnce('boss.form.'+j.root+j.least,'the boss form '+j.root+' failed (cells '+j.cells+'): '+(e&&e.message));
j.gen=null;
if(j.rec===null){j.least=j.least<BUILD.coarse?BUILD.coarse:BRUTE;return false;}
j.least=j.cells=j.rec.sculpt.cells;j.stage=J_READY;
this._todo.splice(this._todo.indexOf(j),1);
}
return true;
}

_dropRig(rec){if(rec.group.parent)rec.group.parent.remove(rec.group);rec.sculpt.dispose();}


_rigsFor(arch){
const f=BOSS_LOOK.forms[arch.key],out=this._pair;
out.length=f.length;
for(let i=0;i<f.length;i++){
let j=this._jobs[f[i]];
if(j===undefined||j.rec===null){
if(this._warmingRig)return this._stand;
if(j===undefined||this._todo.indexOf(j)<0){this.want(arch.key);j=this._jobs[f[i]];}
while(!this._slice(j));
j.stage=J_READY;this._todo.splice(this._todo.indexOf(j),1);
}
out[i]=j.rec;
}
return out;
}


_sculptRecord(group){
const S=group.userData.sculpt,by=S.by,plates=[],chains=[];
for(let i=1;i<=BOSSES.plates;i++)if(by['plate'+i])plates.push(by['plate'+i]);
for(let i=1;by['chain'+i];i++)chains.push(by['chain'+i]);
group.visible=false;
if(this._scene)this._scene.add(group);
const n=plates.length;
return{
group,sculpt:S,plates,chains,shield:group.getObjectByName('shield')||null,
plateFly:new Float32Array(n*7),plateDetached:new Uint8Array(n),platesGone:false,
};
}









_warmArchetype(key){
if(this._spawned||this._disposed||!this._archetypes[key])return true;
const ctx=this.ctx,world=ctx.world,light=this._light;
const sEvents=this._events,sEngine=this._engine,sSquad=this._squad,sWeapons=this._weapons,sRender=this._render;
const sFx=this._fx,sZombies=this._zombies,sTroops=this._troops,sLevel=this._level,sHold=this._hold;
const wActive=world?world.bossActive:false,wX=world?world.bossX:0,wZ=world?world.bossZ:0;
let lI=0,ok=true;
if(light){lI=light.intensity;WARM_POS.copy(light.position);WARM_COLOR.copy(light.color);}
this._events=null;this._engine=null;this._squad=null;this._weapons=null;this._render=null;
this._fx=null;this._zombies=null;this._troops=null;this._level=null;this._hold=null;
this._warmingRig=true;
try{
WARM_SPEC.archetype=key;
this.spawn(WARM_SPEC);
const dt=WORLD.step;
this.step(dt);
this.step(dt);
this.render(0.5);
this._beginFight();
this.step(dt);
this.render(0.5);
const u=this._units[0];
this.damage(1,1,u.x,BOSSES.coreY,u.z,false);
this.aimPoint(_dollyLook);
this.intersectsSquad();
this._tearPlates(u);this._act(u,'die');u.rig.sculpt.behead(1,u.show.p,0);
this.render(0.5);
}catch(e){
ok=false;
warnOnce('boss.warm','boss warm-up failed: '+(e&&e.message));
}finally{
this.reset();
this._warmingRig=false;
this._events=sEvents;this._engine=sEngine;this._squad=sSquad;this._weapons=sWeapons;this._render=sRender;
this._fx=sFx;this._zombies=sZombies;this._troops=sTroops;this._level=sLevel;this._hold=sHold;
if(world){world.bossActive=wActive;world.bossX=wX;world.bossZ=wZ;}
if(light){light.intensity=lI;light.position.copy(WARM_POS);light.color.copy(WARM_COLOR);}
}
return ok;
}



reset(){
const ctx=this.ctx;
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
if(ctx.world){ctx.world.bossActive=false;ctx.world.bossX=0;ctx.world.bossZ=0;}


if(!this._warmingRig&&this._warmKeys!==null){this._warmCountdown=WARM_AFTER_RESET_STEPS;this._warmAt=0;}
}

dispose(){
if(this._disposed)return;
this._disposed=true;
this.reset();
if(this._globMesh&&this._globMesh.parent)this._globMesh.parent.remove(this._globMesh);
if(this._car&&this._car.mesh&&this._car.mesh.parent)this._car.mesh.parent.remove(this._car.mesh);
for(let i=0;i<this._ownMats.length;i++)this._ownMats[i].dispose();
this._ownMats.length=0;
for(const k in this._jobs)if(this._jobs[k].rec!==null)this._dropRig(this._jobs[k].rec);
for(let i=0;i<this._stand.length;i++)this._dropRig(this._stand[i]);
this._todo.length=0;
}





_newUnit(idx){



const u={
idx,state:U_FREE,hp:0.5,maxHp:0.5,phaseIdx:0,x:0.5,z:0.5,vz:0.5,homeX:0.5,zOff:0.5,
targetZ:0.5,arrived:false,yaw:0.5,rig:null,cool:0.5,pendingAttack:null,cycleIdx:0,
dmgMult:0.5,hitT:0.5,chewT:0.5,
atk:{state:A_IDLE,kind:K_SLAM,params:null,timer:0.5,dur:0.5,exec:0.5,ax:0.5,az:0.5,radius:0.5,laneX:0.5,lane:-1,decal:-1,speed:0.5,launched:0,total:0},


hcool:0.5,hwind:-0.5,hwindLen:0.5,hwindDmg:0.5,hkind:H_SLAM,htarget:0,hstag:0.5,hcyc:0,hdecal:-1,
hbroken:false,hchewAcc:0.5,hchewAt:-0.5,hchewSec:-1,hpose:0.5,
show:new Show(),
};
u.hp=0;u.maxHp=0;u.x=0;u.z=BOSSES.approachZ;u.vz=0;u.homeX=0;u.zOff=0;
u.targetZ=BOSSES.holdZ[0];u.yaw=0;u.cool=0;u.dmgMult=1;u.hitT=-10;u.chewT=-10;
u.hcool=0;u.hwind=-1;u.hwindLen=0;u.hwindDmg=0;u.hstag=0;u.hchewAcc=0;u.hchewAt=-1;u.hpose=0;
const a=u.atk;a.timer=0;a.dur=0;a.exec=0;a.ax=0;a.az=0;a.radius=0;a.laneX=0;a.speed=0;
return u;
}

_initGlobs(){
const n=GLOB_POOL;
this._glob={
count:0,unit:new Array(n).fill(null),x0:new Float32Array(n),y0:new Float32Array(n),z0:new Float32Array(n),tx:new Float32Array(n),tz:new Float32Array(n),
t0:new Float32Array(n),T:new Float32Array(n),kills:new Float32Array(n),decal:new Int32Array(n),arc:new Float32Array(n),out:new Float32Array(n),
};
const mat=new MeshBasicMaterial({vertexColors:true}),mesh=new InstancedMesh(this.ctx.models.geo.glob,mat,n);
this._ownMats.push(mat);
mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;
mesh.instanceMatrix.setUsage(DynamicDrawUsage);

const attr=mesh.instanceMatrix;
attr._grRange={start:0,count:0};
attr.updateRanges.length=0;
attr.updateRanges.push(attr._grRange);
attr.clearUpdateRanges=keepUpdateRanges;
mesh.name='boss.globs';
this._globMesh=mesh;
if(this._scene)this._scene.add(mesh);
}

_initCar(){
const models=this.ctx.models;
const render=this._render;
const geo=models.geo.thrownCar,mat=render.materials.standard(0xffffff,{vertexColors:true,roughness:PALETTE.material.car.roughness,metalness:0});
const mesh=new Mesh(geo,mat);
mesh.name='boss.car';mesh.visible=false;mesh.castShadow=true;mesh.frustumCulled=false;
if(this._scene)this._scene.add(mesh);
this._car={mesh,state:0,x0:0,y0:0,z0:0,tx:0,tz:0,t0:0,T:1,hold:0.5,unit:null,side:1};
}










spawn(spec){
const ctx=this.ctx;
if(this._spawned)this.reset();

if(!this._warmingRig){
this._fx=ctx.fx||null;this._squad=ctx.squad||null;this._zombies=ctx.zombies||null;
this._troops=ctx.troops||null;this._weapons=ctx.weapons||null;this._engine=ctx.engine||null;
this._render=ctx.render||null;this._events=ctx.events||null;this._level=ctx.level||null;
}

const arch=this._archetypes[spec.archetype]||this._archetypes.hulk;
if(!this._archetypes[spec.archetype])warnOnce('boss.arch.'+spec.archetype,'unknown boss archetype '+spec.archetype+', using hulk');
this._arch=arch;this._archKey=spec.archetype in this._archetypes?spec.archetype:'hulk';
this._phases=(spec.phases&&spec.phases.length)?spec.phases:arch.phases;
this._twins=!!arch.twins;
this._mini=!!spec.mini;
this._valveAfter=spec.valveAfter>0?spec.valveAfter:0;
this._chewKills=spec.chew>0?spec.chew:0;
this._chewRamp=spec.chewRamp>0?spec.chewRamp:0;this._chewN=0;
this._enrageExtra=spec.enrageExtra>0?spec.enrageExtra:0;
this._id=spec.id||('boss.'+this._archKey);
this._name=arch.name;
this._L=Math.max(1,((this._level&&this._level.level)|0));
this._platesOffGoverned=this._hasPlatesOffAction(this._phases);


for(let i=0;i<TYPES.length;i++){
const t=TYPES[i];
const v=spec.minionHp?spec.minionHp[t]:undefined;
this._minionHp[t]=(typeof v==='number'&&v>0)?v:ZOMBIES[t].baseHp;
}
if(!spec.minionHp)warnOnce('boss.minionHp','boss.spawn without minionHp — minions use base HP');

const total=Math.max(1,+spec.hp||1);

this._capFrac=spec.capHp>0?Math.min(1,spec.capHp/total):1;
const unitHp=this._twins?total*(arch.hpSplit||0.5):total;
const n=this._twins?2:1;
const rigs=this._rigsFor(arch);
const hold=this._hold;
const z0=(typeof spec.z==='number')?spec.z:(hold?HB.spawnZ:BOSSES.approachZ);
const x0=(typeof spec.x==='number')?spec.x:0;
this._maxHpTotal=0;
const twinMaxX=WORLD.roadWidth/2-BOSSES.radius*0.5;
const twinX=hold?HB.twinX:BOSSES.twinOffsetX,twinZ=hold?HB.twinBack:BOSSES.twinStaggerZ;
for(let u=0;u<n;u++){
const unit=this._units[u];
const rig=rigs[u];
unit.state=U_ALIVE;unit.hp=unitHp;unit.maxHp=unitHp;unit.phaseIdx=0;
unit.homeX=this._twins?clamp(x0+(u===0?-twinX:twinX),-twinMaxX,twinMaxX):x0;
unit.zOff=(this._twins&&u===1)?-twinZ:0;
unit.x=unit.homeX;unit.z=z0+unit.zOff;unit.vz=0;unit.arrived=false;unit.yaw=0;
unit.targetZ=(hold?hold.holdZ:BOSSES.holdZ[0])+unit.zOff;
unit.cool=FIRST_ATTACK_DELAY;unit.pendingAttack=null;unit.cycleIdx=0;unit.dmgMult=1;unit.hitT=-10;unit.chewT=-10;

unit.hcool=HB.firstWindup+(this._twins?u*HB.twinOffset:0);unit.hwind=-1;unit.hwindDmg=0;unit.hstag=0;
unit.hcyc=0;unit.hdecal=-1;unit.hbroken=false;unit.hchewAcc=0;unit.hchewAt=-1;unit.hchewSec=-1;unit.hpose=0;
this._resetAttack(unit);
unit.rig=rig;
unit.show.clear();
this._restoreRig(rig);
rig.group.visible=true;
rig.group.position.set(unit.x,0,unit.z);
rig.group.rotation.set(0,0,0);
this._maxHpTotal+=unitHp;
}
this._unitCount=n;
this._spawned=true;this._dead=false;this._t=0;this._fightTime=0;
this._reportedPhase=1;this._hordeDone=false;this._burstTimer=0;this._valve=false;this._chewAcc=0;
this._hpEmitAcc=0;this._hpDirty=false;
this._shield.up=false;this._shield.hits=0;this._shield.needed=arch.shieldHits||0;this._shield.pool=0;
this._shield.regenPerSec=arch.shieldRegenPerSec||0;this._shield.unit=null;this._shield.everUp=false;
this._shield.upAt=0;this._shield.tokens=0;this._introSparkT=-10;
this._mirrorUnit=this._units[0];this._mirrorX=this._units[0].x;this._mirrorZ=this._units[0].z;
if(ctx.world){ctx.world.bossActive=true;ctx.world.bossX=this._mirrorX;ctx.world.bossZ=this._mirrorZ;}
if(this._light){this._light.color.copy(this._coreTint(this._units[0],false));this._light.intensity=ANIM.lightIntensity;}


P_SPAWN.id=this._id;P_SPAWN.name=this._name;P_SPAWN.hp=this._maxHpTotal;P_SPAWN.maxHp=this._maxHpTotal;
P_SPAWN.archetype=this._archKey;P_SPAWN.twins=this._twins;P_SPAWN.mini=this._mini;P_SPAWN.hold=!!hold;
this._emit('boss:spawn',P_SPAWN);


const now=theatreNow(ctx.time);
this._introAt=now;
if(hold){


this._holdArriveAt=-1;this._holdEnraged=false;
P_INTRO.id=this._id;P_INTRO.name=this._name;P_INTRO.duration=0;
this._emit('boss:intro',P_INTRO);
this._inIntro=true;
this._fightAt=now;
this._beginFight();
}else if(!this._mini){
const intro=BOSSES.intro;
this._inIntro=true;
this._fightAt=now+intro.fightAfter*1000;
if(this._engine){
if(this._engine.lockInput)this._engine.lockInput(true);
if(this._engine.freezeQuality)this._engine.freezeQuality(intro.fightAfter);
}
if(this._squad&&this._squad.setInvulnerable)this._squad.setInvulnerable(intro.invuln);
if(this._weapons&&this._weapons.pauseTimers)this._weapons.pauseTimers(true);
const enter=this._render&&this._render.reducedMotion?'calm':'enter';
for(let u=0;u<n;u++)this._units[u].show.play(showOf(this._units[u].rig.sculpt.root,enter),now);
P_INTRO.id=this._id;P_INTRO.name=this._name;P_INTRO.duration=intro.fightAfter;P_INTRO.roarAt=this._units[0].show.act.roarAt||intro.roarAt;
this._emit('boss:intro',P_INTRO);
P_INTRO.roarAt=0;
}else{


P_INTRO.id=this._id;P_INTRO.name=this._name;P_INTRO.duration=0;
this._emit('boss:intro',P_INTRO);
this._inIntro=true;
this._fightAt=now;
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
for(let u=0;u<this._unitCount;u++)if(this._units[u].show.act!==null)this._units[u].show.play(null,theatreNow(this.ctx.time));
P_FIGHT.id=this._id;
const h=this._hold;
P_FIGHT.enrageAt=h?Math.max(0,h.holdZ-HB.spawnZ)/HB.walk+h.enrageS:(this._valveAfter>0?this._valveAfter:BOSSES.valve.after);
this._emit('boss:fight',P_FIGHT);
}


skipIntro(){
if(!this._spawned||!this._inIntro)return;
this._fightAt=theatreNow(this.ctx.time);
if(this._render&&this._render.cancelDolly)this._render.cancelDolly();
this._beginFight();
}

_hasPlatesOffAction(phases){
for(let i=0;i<phases.length;i++){
const acts=phases[i].onEnter;
if(!acts)continue;
for(let k=0;k<acts.length;k++)if(acts[k].platesOff)return true;
}
return false;
}

_emit(name,payload){
if(this._events)this._events.emit(name,payload);
}






get active(){return this._spawned&&!this._dead;}
get hp(){
let s=0;
for(let u=0;u<this._unitCount;u++)if(this._units[u].state===U_ALIVE)s+=this._units[u].hp;
return s;
}
get maxHp(){return this._maxHpTotal;}

get capHp(){return this._maxHpTotal*this._capFrac;}

get phase(){return this._spawned?this._reportedPhase:0;}
get x(){return this._mirrorX;}
get z(){return this._mirrorZ;}
get inIntro(){return this._inIntro;}


hitTestSegment(x0,z0,x1,z1,radius,out){
SEG_B[0]=x0;SEG_B[1]=z0;SEG_B[2]=x1;SEG_B[3]=z1;
return this.hitTestSeg(SEG_B,radius,out);
}








hitTestSeg(seg,radius,out){
if(!this._spawned||this._dead)return false;
const x0=seg[0],z0=seg[1],x1=seg[2],z1=seg[3];
const R=BOSS_R+radius;
const dx=x1-x0,dz=z1-z0;
const len2=dx*dx+dz*dz;
let bestT=2,bestX=0;
for(let u=0;u<this._unitCount;u++){
const unit=this._units[u];
if(unit.state!==U_ALIVE)continue;
const ux=unit.x,uz=unit.z;
let t=0;
if(len2>1e-12){
t=((ux-x0)*dx+(uz-z0)*dz)/len2;
if(t<0)t=0;else if(t>1)t=1;
}
const px=x0+dx*t-ux,pz=z0+dz*t-uz;
if(px*px+pz*pz<=R*R&&t<bestT){bestT=t;bestX=ux;}
}
if(bestT>1)return false;
const rf=this.ctx.rngShot;
const ry=rf?rf.next():0.5,rx=rf?rf.next():0.5;
let hx=x0+dx*bestT+(rx*2-1)*HIT_X_SPREAD;
if(hx<bestX-BOSS_R)hx=bestX-BOSS_R;else if(hx>bestX+BOSS_R)hx=bestX+BOSS_R;
out.x=hx;out.z=z0+dz*bestT;out.y=HIT_Y0+(HIT_Y1-HIT_Y0)*ry;out.t=bestT;
return true;
}


aimPoint(out){
const unit=this._nearestAlive(this.ctx.world?this.ctx.world.squadX:0,0)||this._mirrorUnit||this._units[0];
out.set(unit.x,BOSSES.coreY,unit.z);
return out;
}

intersectsSquad(){
if(!this._spawned||this._dead||!this._squad||!this._squad.intersectsCircle)return false;
for(let u=0;u<this._unitCount;u++){
const unit=this._units[u];
if(unit.state===U_ALIVE&&this._squad.intersectsCircle(unit.x,unit.z,BOSSES.radius))return true;
}
return false;
}

_nearestAlive(x,z){
let best=null,bestD=Infinity;
for(let u=0;u<this._unitCount;u++){
const unit=this._units[u];
if(unit.state!==U_ALIVE)continue;
const dx=unit.x-x,dz=unit.z-z;
const d=dx*dx+dz*dz;
if(d<bestD){bestD=d;best=unit;}
}
return best;
}










damage(amount,weight,x,y,z,crit=false){
if(!this._spawned||this._dead)return false;
if(this._inIntro){


if(this._t-this._introSparkT>=INTRO_SPARK_EVERY){
this._introSparkT=this._t;
const unit=this._nearestAlive(x,z),g=unit&&unit.rig?unit.rig.group.position:null;

if(this._fx&&this._fx.emit&&g!==null&&g.y<1)this._fx.emit('spark',x+g.x-unit.x,y,z+g.z-unit.z,1);
}
return false;
}
const sh=this._shield;
if(sh.up){
if(weight>0){

const w=weight<sh.tokens?weight:sh.tokens;
if(w>0){
sh.tokens-=w;
sh.hits+=w;
if(sh.hits>sh.needed)sh.hits=sh.needed;
if(!this._tryDropShield())this._emitShield();
}
}
return false;
}
const unit=this._nearestAlive(x,z);
if(!unit)return false;
const prof=this.ctx.profile;
const mult=(prof&&prof.bossDamage)||1;
let dmg=amount*mult*unit.dmgMult;
if(!(dmg>0))return false;
if(dmg>unit.hp)dmg=unit.hp;
unit.hp-=dmg;
if(unit.hwind>=0)unit.hwindDmg+=dmg;
if(this._t-unit.hitT>=FLASH_RETRIGGER){
unit.hitT=this._t;
unit.rig.sculpt.skin.hit.set(x-unit.x,y);
}
P_HIT.damage=dmg;P_HIT.x=x;P_HIT.y=y;P_HIT.z=z;P_HIT.crit=!!crit;
this._emit('boss:hit',P_HIT);
this._emitHp();
if(unit.hp<=0){
unit.hp=0;
this._killUnit(unit);
return this._dead;
}
this._checkPhase(unit);
return false;
}

_emitHp(){
const hp=this.hp,max=this._maxHpTotal||1;
const raw=clamp(hp/max,0,1);

const chunk=BOSSES.hpChunk;
let frac=Math.ceil(raw/chunk-1e-6)*chunk;
if(hp<=0)frac=0;
P_HP.hp=hp;P_HP.maxHp=max;P_HP.fraction=clamp(frac,0,1);
this._emit('boss:hp',P_HP);
this._hpDirty=false;
}

_emitShield(){
const sh=this._shield;
const unit=sh.unit||this._mirrorUnit||this._units[0];
EV_SHIELD.hits=sh.hits;EV_SHIELD.needed=sh.needed;EV_SHIELD.up=sh.up;EV_SHIELD.x=unit.x;EV_SHIELD.z=unit.z;
this._emit('boss:shield',EV_SHIELD);
}


_raiseShield(unit,fraction){
const sh=this._shield;
if(!(sh.needed>0))sh.needed=BOSSES.archetypes.colossus.shieldHits;
sh.up=true;sh.everUp=true;sh.hits=0;sh.unit=unit;
sh.upAt=this._t;sh.tokens=0;
sh.pool=(fraction||this._arch.shieldPct||0)*this._maxHpTotal;
sh.regenPerSec=(this._arch.shieldRegenPerSec||0)*this._maxHpTotal;
if(unit.rig.shield!==null)unit.rig.shield.visible=true;
if(this._light)this._light.color.copy(_shieldColor);
this._emitShield();
}


_tryDropShield(){
const sh=this._shield;
if(!sh.up||sh.hits<sh.needed)return false;
if(this._t-sh.upAt<sh.needed/SHIELD_RATE-1e-6)return false;
this._dropShield();
return true;
}

_dropShield(){
const sh=this._shield;
if(!sh.up)return;
sh.up=false;sh.hits=sh.needed;
const unit=sh.unit;
if(unit.rig.shield!==null)unit.rig.shield.visible=false;
if(this._light)this._light.color.copy(this._coreTint(unit,this._reportedPhase>=3));
if(this._fx&&this._fx.emit)this._fx.emit('spark',unit.x,BOSSES.coreY,unit.z,JUICE.bursts.flip);
this._emitShield();
sh.unit=null;
}


_coreTint(unit,rage){return rage?unit.rig.sculpt.hot:unit.rig.sculpt.core;}


_checkPhase(unit){
const idx=phaseIndexFor(this._phases,unit.maxHp>0?unit.hp/unit.maxHp:0);
while(unit.phaseIdx<idx)this._enterPhase(unit,unit.phaseIdx+1);
}

_enterPhase(unit,idx){
unit.phaseIdx=idx;
const phase=this._phases[idx];
const hold=this._hold!==null;
if(!hold)unit.targetZ=BOSSES.holdZ[Math.min(idx,BOSSES.holdZ.length-1)]+unit.zOff;
unit.cool=Math.min(unit.cool,PHASE_ENTRY_COOL);

if(idx===1&&!this._platesOffGoverned)this._armourOff(unit);
else if(idx>=2&&!(phase.onEnter&&this._platesOffGoverned))this._act(unit,'rage');

if(idx>=2&&!this._hordeDone){
this._hordeDone=true;
this._spawnMinions(unit,'walker',BOSSES.lastHorde);
if(this._light&&!this._shield.up)this._light.color.copy(this._coreTint(unit,true));
}
const acts=phase.onEnter;
if(acts){
for(let k=0;k<acts.length;k++){
const a=acts[k];
if(a.spawn)this._spawnUnits(unit,a.spawn);
else if(a.attack){if(!hold)unit.pendingAttack=a;}
else if(typeof a.shield==='number')this._raiseShield(unit,a.shield);
else if(a.platesOff){unit.dmgMult=a.damageMult||1;this._armourOff(unit);}
}
}
const phaseNo=idx+1;
if(phaseNo>this._reportedPhase){
this._reportedPhase=phaseNo;
P_PHASE.phase=phaseNo;P_PHASE.fraction=clamp(unit.hp/(unit.maxHp||1),0,1);
P_PHASE.beatAt=unit.show.act!==null?unit.show.act.beat:0;
this._emit('boss:phase',P_PHASE);
}
}


_spawnUnits(unit,counts){
if(this._hold!==null){for(let i=0;i<TYPES.length;i++)this._holdBurst(unit,TYPES[i],counts[TYPES[i]]|0);return;}
if(!this._zombies||!this._zombies.spawnWave)return;
for(let i=0;i<TYPES.length;i++)WAVE.units[TYPES[i]]=counts[TYPES[i]]|0;
WAVE.x=unit.x;
WAVE.z=Math.max(WORLD.spawnZ,unit.z-MINION_BEHIND_M);
WAVE.spread=0;
this._zombies.spawnWave(WAVE,this._minionHp);
}

_spawnMinions(unit,type,count){
if(this._hold!==null){this._holdBurst(unit,type,count);return;}
if(!this._zombies||!this._zombies.spawnWave)return;
for(let i=0;i<TYPES.length;i++)WAVE.units[TYPES[i]]=0;
WAVE.units[type]=count|0;
WAVE.x=unit.x;
WAVE.z=Math.max(WORLD.spawnZ,unit.z-MINION_BEHIND_M);
WAVE.spread=0;
this._zombies.spawnWave(WAVE,this._minionHp);
}


_killUnit(unit){
if(unit.state!==U_ALIVE)return;
unit.state=U_DYING;
unit.vz=0;
this._cancelAttack(unit);
this._act(unit,'die');
if(this._twins)this._stepAside(unit,this._units[1-unit.idx]);
if(this._shield.up&&this._shield.unit===unit)this._dropShield();
let anyAlive=false;
for(let u=0;u<this._unitCount;u++)if(this._units[u].state===U_ALIVE)anyAlive=true;
if(!anyAlive)this._die(unit);
else if(this._mirrorUnit===unit)this._mirrorUnit=this._nearestAlive(unit.x,unit.z);
}


_stepAside(unit,o){
const side=unit.homeX<0?-1:1,[gap,most,edge]=SHOW.apart;
if(o.rig.sculpt.loose||o.state===U_GONE)return;
unit.show.aside=side*clamp((clamp(o.x+o.show.aside+side*gap,-edge,edge)-unit.x)*side,0,most);
}


_die(unit){
this._dead=true;
this._inIntro=false;
if(this._shield.up)this._dropShield();
this._clearGlobs();
if(this.ctx.world)this.ctx.world.bossActive=false;
if(this._fx&&this._fx.slowmo)this._fx.slowmo(BOSSES.death.slowmo,BOSSES.death.slowmoTime);
P_DEAD.id=this._id;P_DEAD.x=unit.x;P_DEAD.z=unit.z;
if(this._fx&&this._fx.addTrauma)this._fx.addTrauma(JUICE.trauma.bossDeath*0.5);
this._emit('boss:dead',P_DEAD);
P_COIN.amount=ECONOMY.bossCoins(this._L);P_COIN.x=unit.x;P_COIN.y=BOSSES.coreY;P_COIN.z=unit.z;P_COIN.source='boss';
this._emit('coin:pickup',P_COIN);
this._emitHp();
}





_restoreRig(rig){
rig.sculpt.whole();rig.sculpt.calm();
for(let i=0;i<rig.plates.length;i++)rig.plates[i].visible=true;
rig.plateDetached.fill(0);rig.platesGone=false;
if(rig.shield!==null){rig.shield.visible=false;rig.shield.scale.setScalar(1);}
rig.group.position.y=0;
rig.group.rotation.set(0,0,0);
rig.group.scale.setScalar(1);
}

_releaseUnit(unit){
if(unit.state===U_FREE)return;
this._cancelAttack(unit);
const rig=unit.rig;
if(rig){this._restoreRig(rig);rig.group.visible=false;}
unit.rig=null;unit.state=U_FREE;unit.hp=0;unit.maxHp=0;unit.pendingAttack=null;
}


_act(unit,name){
if(name==='rage')this._tearPlates(unit);
unit.show.play(showOf(unit.rig.sculpt.root,name),theatreNow(this.ctx.time));
}


_armourOff(unit){if(!unit.rig.platesGone)this._act(unit,'armour');}


_tearPlates(unit){
const rig=unit.rig,fx=this._fx,r=this._render,at=rig.group.position,T=TORN.flight,stays=unit.state===U_ALIVE&&!this._mini,cam=stays&&r&&!r.reducedMotion&&r.camera;
const between=(a,b)=>(this._warmingRig?b:this.ctx.rngFx.range(a,b));
if(rig.platesGone||!this._scene)return;
rig.platesGone=true;
for(let i=0;i<rig.plates.length;i++){
const plate=rig.plates[i],f=rig.plateFly,o=i*7;
if(rig.plateDetached[i]||!plate.visible)continue;
plate.getWorldPosition(_v);
this._scene.attach(plate);
rig.plateDetached[i]=1;
const j=between(0.85,1.15),side=Math.abs(_v.x-at.x)>0.5?Math.sign(_v.x-at.x):(i&1?1:-1);
f[o]=0;f[o+6]=0;
if(i===TORN.toUs&&cam){
const h=TORN.near*Math.tan(cam.fov*Math.PI/360);
_v2.set(side*(h*cam.aspect+TORN.reach),h*0.5,-TORN.near).applyMatrix4(cam.matrixWorld);
f[o+1]=(_v2.x-_v.x)/T;f[o+2]=(_v2.y-_v.y)/T+TORN.gravity*T/2;f[o+3]=(_v2.z-_v.z)/T;
}else{f[o+1]=side*TORN.side*j;f[o+2]=TORN.up*(1.15-0.12*i)*j;f[o+3]=stays?(_v.z-at.z)*2+(i&1?TORN.back:TORN.front)*j:-TORN.away*j;}
f[o+4]=between(0.5,1)*TORN.spin;f[o+5]=-side*between(0.3,1)*TORN.spin;
if(fx){fx.emit('spark',_v.x,_v.y,_v.z,TORN.sparks);fx.goo(_v.x,_v.y,_v.z,5,4);fx.shards(_v.x,_v.y,_v.z,3,PALETTE.boss.plates);}
}
}


_flyPlates(rig,dt){
for(let i=0;i<rig.plates.length;i++){
const plate=rig.plates[i],at=plate.position,f=rig.plateFly,o=i*7;
if(!rig.plateDetached[i]||!plate.visible)continue;
f[o]+=dt;f[o+2]-=TORN.gravity*dt;
at.x+=f[o+1]*dt;at.y+=f[o+2]*dt;at.z+=f[o+3]*dt;
plate.rotation.x+=f[o+4]*dt;plate.rotation.z+=f[o+5]*dt;
const fit=Math.min(1,TORN.reach/rig.sculpt.plateR[i]);
if(plate.scale.x>fit)plate.scale.setScalar(Math.max(fit,plate.scale.x-TORN.shrink*dt/this.ctx.time.scale));
if(at.y<TORN.rest&&f[o+2]<0){
at.y=TORN.rest;f[o+6]++;
f[o+1]*=0.55;f[o+2]*=-TORN.bounce;f[o+3]=0.5*(f[o+3]+this.ctx.world.roadSpeed);f[o+4]*=-0.7;f[o+5]*=0.6;
if(this._fx)this._fx.emit('dust',at.x,0.1,at.z,4);
}
if(f[o+6]>1||f[o]>TORN.seconds){
const k=Math.max(0,plate.scale.x-dt*7);
plate.scale.setScalar(k);plate.visible=k>0;
}
}
}





step(dt){
const ctx=this.ctx;
const world=ctx.world;
if(!this._spawned){
if(world)world.bossActive=false;

if(this._warmCountdown>=0){
if(this._warmCountdown>0)this._warmCountdown--;
else if(this._warmAt<this._warmKeys.length)this._warmArchetype(this._warmKeys[this._warmAt++]);
else this._warmCountdown=-1;
}
return;
}
this._t+=dt;
if(this._hold!==null){this._holdStep(dt);return;}
if(this._inIntro&&theatreNow(ctx.time)>=this._fightAt)this._beginFight();
const fighting=!this._inIntro&&!this._dead;
const roadSpeed=world?world.roadSpeed:0;

if(fighting){
this._fightTime+=dt;
if(!this._valve&&this._fightTime>=(this._valveAfter>0?this._valveAfter:BOSSES.valve.after)){
this._valve=true;
if(this._valveAfter>0){
P_ENRAGE.id=this._id;P_ENRAGE.after=this._valveAfter;P_ENRAGE.extra=this._enrageExtra;
this._emit('boss:enrage',P_ENRAGE);
}
}

if(this._reportedPhase<=1){
this._burstTimer+=dt;
if(this._burstTimer>=BOSSES.minionBurst.every){
this._burstTimer-=BOSSES.minionBurst.every;
this._spawnMinions(this._mirrorUnit||this._units[0],'walker',BOSSES.minionBurst.count);
}
}

const sh=this._shield;
if(sh.up){
sh.tokens+=SHIELD_RATE*dt;
if(sh.tokens>SHIELD_BURST)sh.tokens=SHIELD_BURST;
this._tryDropShield();
}
if(sh.up&&sh.pool>0&&sh.unit&&sh.unit.state===U_ALIVE){
let heal=sh.regenPerSec*dt;
if(heal>sh.pool)heal=sh.pool;
const room=sh.unit.maxHp-sh.unit.hp;
if(heal>room)heal=room;
if(heal>0){sh.unit.hp+=heal;sh.pool-=heal;this._hpDirty=true;}
}
}

for(let u=0;u<this._unitCount;u++){
const unit=this._units[u];
if(unit.state===U_ALIVE){
this._moveUnit(unit,dt,roadSpeed);
if(fighting)this._attackStep(unit,dt);
}else if(unit.state===U_DYING){
unit.z+=roadSpeed*dt;
}
}
if(fighting&&this._valve)this._valveStep(dt);
this._globStep(dt);

if(this._hpDirty){
this._hpEmitAcc+=dt;
if(this._hpEmitAcc>=1/HP_EMIT_HZ){this._hpEmitAcc=0;this._emitHp();}
}


const near=this._nearestAlive(world?world.squadX:0,0);
if(near){this._mirrorUnit=near;this._mirrorX=near.x;this._mirrorZ=near.z;}
if(world){world.bossActive=this._spawned&&!this._dead;world.bossX=this._mirrorX;world.bossZ=this._mirrorZ;}
}




_moveUnit(unit,dt,roadSpeed){
const atk=unit.atk;
const target=this._valve?BOSSES.valve.z:unit.targetZ;
let vz;
if(atk.state===A_EXECUTE&&(atk.kind===K_CHARGE||atk.kind===K_LANE)){
vz=atk.speed;
if(unit.z+vz*dt>CHARGE_STOP_Z)vz=Math.max(0,(CHARGE_STOP_Z-unit.z)/dt);
unit.x=lerpExp(unit.x,atk.laneX,ANIM.chargeXRate,dt);
}else{
vz=clamp((target-unit.z)*HOLD_GAIN,-RETREAT_SPEED,roadSpeed+APPROACH_SPEED);
unit.x=lerpExp(unit.x,unit.homeX,ANIM.homeXRate,dt);
}
unit.z+=vz*dt;
unit.vz=vz;
unit.arrived=Math.abs(target-unit.z)<=ARRIVE_M;

const squad=this._squad;
const sx=squad?squad.x:(this.ctx.world?this.ctx.world.squadX:0);
const sz=squad?squad.centerZ:0;
const yawT=Math.atan2(sx-unit.x,sz-unit.z);
unit.yaw=lerpExp(unit.yaw,yawT,ANIM.yawRate,dt);
}




_attackStep(unit,dt){
const atk=unit.atk;
if(!this._valve)unit.cool-=dt;
switch(atk.state){
case A_IDLE:{
if(this._valve)return;
if(unit.pendingAttack){
const a=unit.pendingAttack;
unit.pendingAttack=null;
this._startAttack(unit,a.attack,a);
return;
}
if(unit.cool<=0&&unit.z>=-ATTACK_RANGE_M){
const phase=this._phases[unit.phaseIdx];
let kind=phase.attack,params=phase;
if(kind===K_CYCLE){
const cyc=this._arch.cycle;
if(cyc&&cyc.length){
kind=cyc[unit.cycleIdx%cyc.length];
unit.cycleIdx++;
params=this._arch[kind]||phase;
}else kind=K_SLAM;
}
unit.cool=phase.interval||BOSSES.archetypes.hulk.phases[0].interval;
this._startAttack(unit,kind,params);
}
break;
}
case A_TELEGRAPH:{
atk.timer+=dt;
if(atk.decal>=0&&this._fx&&this._fx.decalProgress)this._fx.decalProgress(atk.decal,clamp(atk.timer/atk.dur,0,1));
if(atk.timer>=atk.dur)this._telegraphDone(unit);
break;
}
case A_EXECUTE:{
atk.timer+=dt;
if(atk.kind===K_CHARGE||atk.kind===K_LANE){
if(atk.timer>=atk.exec)this._resolveCharge(unit);
}else if(atk.kind===K_RAIN){

while(atk.launched<atk.total&&atk.timer>=atk.launched*atk.exec/atk.total){
this._launchRainGlob(unit,atk.params);
atk.launched++;
}
if(atk.launched>=atk.total){atk.state=A_RECOVER;atk.timer=0;}
}
break;
}
case A_RECOVER:{
atk.timer+=dt;
if(atk.timer>=RECOVER_SECONDS){atk.state=A_IDLE;atk.timer=0;}
break;
}
default:break;
}
}


_startAttack(unit,kind,params){
const atk=unit.atk;
const squad=this._squad,world=this.ctx.world;
const cx=squad?squad.x:(world?world.squadX:0);


const cz=TARGET_Z;
atk.kind=kind;atk.params=params;atk.timer=0;atk.launched=0;atk.lane=-1;atk.decal=-1;atk.exec=0;atk.total=0;
const hulkSlam=BOSSES.archetypes.hulk.phases[0];
switch(kind){
case K_SLAM:{
atk.ax=cx;atk.az=cz;
atk.radius=params.radius||hulkSlam.radius;
atk.dur=params.telegraph||hulkSlam.telegraph;
atk.decal=this._decal('ring',atk.ax,atk.az,atk.radius*2,atk.dur,PALETTE.boss.rage,true);
atk.state=A_TELEGRAPH;
this._emitAttack(kind,atk.ax,atk.az,atk.radius,atk.dur,-1);
break;
}
case K_STOMP:{
atk.ax=unit.x;atk.az=unit.z;atk.radius=STOMP_RADIUS;
atk.dur=params.telegraph||BOSSES.archetypes.juggernaut.phases[0].telegraph;
atk.decal=this._decal('ring',atk.ax,atk.az,atk.radius*2,atk.dur,PALETTE.boss.rage);
atk.state=A_TELEGRAPH;
this._emitAttack(kind,atk.ax,atk.az,atk.radius,atk.dur,-1);
break;
}
case K_CHARGE:
case K_LANE:{
const width=params.width||BOSSES.archetypes.hulk.phases[1].onEnter[0].width;
const half=width/2;
if(kind===K_LANE){
const pair=WORLD.laneCenters.pair;
atk.laneX=cx<0?pair[0]:pair[1];
}else{
atk.laneX=clamp(cx,-(WORLD.roadWidth/2-half),WORLD.roadWidth/2-half);
}
atk.lane=atk.laneX<0?0:1;
atk.radius=half;
atk.speed=params.speed||CHARGE_SPEED;
atk.exec=params.duration||CHARGE_DURATION;
atk.dur=params.telegraph||BOSSES.archetypes.hulk.phases[1].onEnter[0].telegraph;
atk.ax=atk.laneX;atk.az=(unit.z+cz)/2;
atk.decal=this._decal('lane',atk.laneX,atk.az,width,atk.dur+atk.exec,PALETTE.boss.rage,true);
atk.state=A_TELEGRAPH;
this._emitAttack(kind,atk.laneX,unit.z,half,atk.dur,atk.lane);
break;
}
case K_CAR:{
const band=params.band||BOSSES.archetypes.juggernaut.phases[1].onEnter[0].band;
atk.ax=cx;atk.az=cz;atk.radius=band/2;
atk.dur=params.telegraph||BOSSES.archetypes.juggernaut.phases[1].onEnter[0].telegraph;
atk.decal=this._decal('xband',atk.ax,atk.az,band,atk.dur,PALETTE.boss.rage,true);
this._throwCar(unit,atk.ax,atk.az,atk.dur);
atk.state=A_TELEGRAPH;
this._emitAttack(kind,atk.ax,atk.az,atk.radius,atk.dur,-1);
break;
}
case K_SPIT3:{
const kills=this._spitKills(params);
const preview=params.preview||ZOMBIES.spitter.spit.preview;
const rng=this.ctx.rng;
const dz=cz-unit.z,dx=cx-unit.x;
const T=Math.max(preview,Math.sqrt(dx*dx+dz*dz)/ZOMBIES.spitter.spit.speed);
for(let i=-1;i<=1;i++){
const jx=rng?rng.range(-SPIT_JITTER,SPIT_JITTER):0,jz=rng?rng.range(-SPIT_JITTER,SPIT_JITTER):0;
this._launchGlob(unit,clamp(cx+i*SPIT3_SPREAD+jx,-WORLD.roadWidth/2,WORLD.roadWidth/2),cz+jz,kills,T,GLOB.flat[i&1]);
}
atk.ax=cx;atk.az=cz;atk.radius=ZOMBIES.spitter.spit.splash;atk.dur=T;
atk.state=A_RECOVER;
this._emitAttack(kind,cx,cz,atk.radius,T,-1);
break;
}
case K_RAIN:{
atk.total=params.splashes||BOSSES.archetypes.spitterQueen.phases[1].onEnter[0].splashes;
atk.exec=params.duration||BOSSES.archetypes.spitterQueen.phases[1].onEnter[0].duration;
atk.ax=cx;atk.az=cz;atk.radius=RAIN_HALF_X;atk.dur=atk.exec;
atk.state=A_EXECUTE;
this._emitAttack(kind,cx,cz,RAIN_HALF_X,atk.exec,-1);
break;
}
default:{
warnOnce('boss.attack.'+kind,'unknown boss attack kind '+kind);
atk.state=A_IDLE;
break;
}
}
}

_emitAttack(kind,x,z,radius,delay,lane){
P_ATTACK.kind=kind;P_ATTACK.x=x;P_ATTACK.z=z;P_ATTACK.radius=radius;P_ATTACK.delay=delay;P_ATTACK.lane=lane;
this._emit('boss:attack',P_ATTACK);
}


_telegraphDone(unit){
const atk=unit.atk;
const squad=this._squad;
const cx=squad?squad.x:(this.ctx.world?this.ctx.world.squadX:0);
switch(atk.kind){
case K_SLAM:{
this._removeDecal(atk);
if(Math.abs(cx-atk.ax)<=atk.radius){
this._applyKills(unit,this._killsFor(atk.params),K_SLAM,atk.ax,atk.az,atk.radius);
}
this._impactJuice(atk.ax,atk.az,JUICE.bursts.splat);
atk.state=A_RECOVER;atk.timer=0;
break;
}
case K_STOMP:{
this._removeDecal(atk);

this._applyKills(unit,this._killsFor(atk.params),K_STOMP,unit.x,unit.z,atk.radius);
this._impactJuice(unit.x,unit.z,JUICE.bursts.rocket);
atk.state=A_RECOVER;atk.timer=0;
break;
}
case K_CHARGE:
case K_LANE:{
atk.state=A_EXECUTE;atk.timer=0;
break;
}
case K_CAR:{
this._removeDecal(atk);
this._landCar();
if(Math.abs(cx-atk.ax)<=atk.radius){
this._applyKills(unit,this._killsFor(atk.params),K_CAR,atk.ax,atk.az,atk.radius);
}
this._car.side=-this._squad.pastSide;
this._impactJuice(atk.ax,atk.az,JUICE.bursts.rocket);
atk.state=A_RECOVER;atk.timer=0;
break;
}
default:{atk.state=A_RECOVER;atk.timer=0;break;}
}
}

_resolveCharge(unit){
const atk=unit.atk;
const squad=this._squad;
const cx=squad?squad.x:(this.ctx.world?this.ctx.world.squadX:0);
this._removeDecal(atk);
if(Math.abs(cx-atk.laneX)<=atk.radius){
this._applyKills(unit,this._killsFor(atk.params),atk.kind,atk.laneX,unit.z,atk.radius);
}
this._impactJuice(unit.x,unit.z,JUICE.bursts.splat);
unit.arrived=false;
atk.state=A_RECOVER;atk.timer=0;
}



_killsFor(params){
const C=this._squad?this._squad.count:(this.ctx.world?this.ctx.world.squadCount:0);
const pct=params.killsPct||(!this._mini&&params.campaignKillsPct)||0;
let k=pct?Math.max(params.min|0,Math.round(pct*C)):(params.kills|0);
k+=Math.floor(this._L*(params.killsPerLevel||0));
return k;
}


_spitKills(params){
const base=(params.kills!=null)?params.kills:ZOMBIES.spitter.spit.kills;
const from=(params.kills2FromLevel!=null)?params.kills2FromLevel:ZOMBIES.spitter.spit.kills2FromLevel;
const k=this._L>=from?base+1:base;
const pct=this._mini?0:params.campaignKillsPct;
if(!(pct>0))return k;
const C=this._squad?this._squad.count:0;
return Math.max(k,Math.round(pct*C));
}



_applyKills(unit,n,kind,x,z,radius){
if(!(n>0))return 0;
const hd=this.ctx.hard;
if(hd&&kind!==K_STOMP&&kind!==K_CHEW)n=Math.round(n*hd.kill);
let remaining=n;
const troops=this._troops;
if(troops&&troops.apcAbsorb){
const hits=(!troops.apcIntersects||troops.apcIntersects(x,z,radius))?troops.apcAbsorb(n)|0:0;
remaining-=hits;
}
const squad=this._squad;
if(remaining>0&&squad&&squad.removeSoldiers&&!squad.invulnerable){
squad.removeSoldiers(remaining,REASON_OF[kind]||'slam',x,z);
return remaining;
}
return 0;
}

_impactJuice(x,z,dust){
const fx=this._fx;
if(!fx)return;
if(fx.addTrauma)fx.addTrauma(JUICE.trauma.bossSlam);
if(fx.emit)fx.emit('dust',x,0.1,z,dust);
}






_decal(kind,x,z,size,seconds,color,onTop){
const fx=this._fx;
if(!fx||!fx.decal)return-1;
const id=fx.decal(kind,x,z,size,seconds,color,onTop===true);
return(typeof id==='number')?id:-1;
}

_removeDecal(atk){
if(atk.decal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(atk.decal);
atk.decal=-1;
}

_resetAttack(unit){
const atk=unit.atk;
atk.state=A_IDLE;atk.timer=0;atk.dur=0;atk.exec=0;atk.decal=-1;atk.launched=0;atk.total=0;atk.params=null;atk.lane=-1;
}

_cancelAttack(unit){
const atk=unit.atk;
this._removeDecal(atk);
if(unit.hdecal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(unit.hdecal);
unit.hdecal=-1;unit.hwind=-1;
if(this._car&&this._car.state===1&&this._car.unit===unit)this._hideCar();
this._resetAttack(unit);
}



_valveStep(dt){
const unit=this._mirrorUnit&&this._mirrorUnit.state===U_ALIVE?this._mirrorUnit:this._nearestAlive(0,0);
if(!unit)return;
if(unit.z<BOSSES.valve.z-ARRIVE_M*0.5)return;
this._chewAcc+=dt;
if(this._chewAcc>=1){
this._chewAcc-=1;
this._chew(unit);
}
}

_chew(unit){
unit.chewT=this._t;
this._emitAttack(K_CHEW,unit.x,unit.z,0,0,-1);
const ramp=this._chewKills>0?1+(this._chewRamp||0)*(this._chewN++|0):1;
this._applyKills(unit,this._chewKills>0?Math.round(this._chewKills*ramp):BOSSES.valve.perSec,K_CHEW,unit.x,unit.z,BOSSES.radius);
if(this._fx&&this._fx.vignette)this._fx.vignette(PALETTE.flash.red,JUICE.flashes.chewVignette);
}




_launchGlob(unit,tx,tz,kills,T,arc=GLOB.flat[0]){
const g=this._glob;
if(g.count>=GLOB_POOL){
const dbg=this.ctx.debug;
if(dbg&&dbg.enabled&&dbg.dropped)dbg.dropped['boss.globs']=(dbg.dropped['boss.globs']|0)+1;
return;
}
const i=g.count++;
g.unit[i]=unit;g.tx[i]=tx;g.tz[i]=tz;g.t0[i]=this._t;g.T[i]=T;g.kills[i]=kills;g.arc[i]=arc;g.out[i]=-1;
g.decal[i]=this._decal('arc',tx,tz,ZOMBIES.spitter.spit.splash*2,T,PALETTE.fx.acid,true);
}

_launchRainGlob(unit,params){
const rng=this.ctx.rng;
const tx=rng?rng.range(-RAIN_HALF_X,RAIN_HALF_X):0;
const tz=TARGET_Z+(rng?rng.range(RAIN_Z_BACK,RAIN_Z_FWD):0);
const dx=tx-unit.x,dz=tz-unit.z;
const preview=ZOMBIES.spitter.spit.preview;
const T=Math.max(preview,Math.sqrt(dx*dx+dz*dz)/ZOMBIES.spitter.spit.speed);
this._launchGlob(unit,tx,tz,this._spitKills(params),T,GLOB.rain);
}

_globStep(dt){
const g=this._glob;
const fx=this._fx;
for(let i=0;i<g.count;i++){
const s=(this._t-g.t0[i])/g.T[i];
if(s>=1){
this._globImpact(i);
this._globFree(i);
i--;
}else if(g.decal[i]>=0&&fx&&fx.decalProgress){
fx.decalProgress(g.decal[i],s);
}
}
}




_globImpact(i){
const g=this._glob;
const x=g.tx[i],z=g.tz[i];
const splash=ZOMBIES.spitter.spit.splash;
const squad=this._squad;
let applied=0;
if(squad){
const world=this.ctx.world;
const hw=(typeof squad.halfWidth==='number')?squad.halfWidth:(world?world.squadHalfWidth:0);
if(Math.abs(squad.x-x)<=hw+splash*0.5){
applied=this._applyKills(this._mirrorUnit||this._units[0],g.kills[i],K_SPIT3,x,z,splash);
}
}
P_SPIT.x=x;P_SPIT.z=z;P_SPIT.radius=splash;P_SPIT.kills=applied;
this._emit('spit:impact',P_SPIT);
}

_globFree(i){
const g=this._glob;
if(g.decal[i]>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(g.decal[i]);
const last=g.count-1;
if(i!==last){
g.unit[i]=g.unit[last];g.x0[i]=g.x0[last];g.y0[i]=g.y0[last];g.z0[i]=g.z0[last];g.tx[i]=g.tx[last];g.tz[i]=g.tz[last];
g.t0[i]=g.t0[last];g.T[i]=g.T[last];g.kills[i]=g.kills[last];g.decal[i]=g.decal[last];g.arc[i]=g.arc[last];g.out[i]=g.out[last];
}
g.count=last;
if(this._globMesh)this._globMesh.count=last;
}

_clearGlobs(){
const g=this._glob;
if(!g)return;
for(let i=0;i<g.count;i++)if(g.decal[i]>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(g.decal[i]);
g.count=0;
if(this._globMesh){this._globMesh.count=0;this._globMesh.visible=false;}
}



_throwCar(unit,tx,tz,T){
const car=this._car;
if(!car)return;
car.state=1;car.unit=unit;
car.x0=unit.x;car.y0=CAR.launchY;car.z0=unit.z;car.tx=tx;car.tz=tz;car.t0=this._t;car.T=T;
car.hold=BOSS_LOOK.car.hold*T;
car.mesh.visible=true;
}

_landCar(){
const car=this._car;
if(!car||car.state!==1)return;
car.state=2;car.t0=this._t;
if(this._fx)this._fx.shards(car.tx,1,car.tz,8,PALETTE.props.barricade);
}

_hideCar(){
const car=this._car;
if(!car)return;
car.state=0;car.unit=null;
car.mesh.visible=false;
}

















setHoldMode(o){this._hold=o||null;}


get holdMode(){return this._hold!==null;}


get shieldUp(){return this._shield.up;}


get holdEnraged(){return this._holdEnraged;}


holdWindup(u){const unit=this._units[u];return unit&&unit.state===U_ALIVE&&unit.hwind>=0?unit.hwind:-1;}


unitAlive(u){return u<this._unitCount&&this._units[u].state===U_ALIVE;}
unitX(u){return this._units[u].x;}
unitZ(u){return this._units[u].z;}
unitHp(u){return this._units[u].hp;}


_holdStep(dt){
const world=this.ctx.world,h=this._hold;
if(!this._dead){
this._fightTime+=dt;
const sh=this._shield;
if(sh.up){
sh.tokens+=SHIELD_RATE*dt;
if(sh.tokens>SHIELD_BURST)sh.tokens=SHIELD_BURST;
this._tryDropShield();
}
if(sh.up&&sh.pool>0&&sh.unit&&sh.unit.state===U_ALIVE){
let heal=sh.regenPerSec*dt;
if(heal>sh.pool)heal=sh.pool;
const room=sh.unit.maxHp-sh.unit.hp;
if(heal>room)heal=room;
if(heal>0){sh.unit.hp+=heal;sh.pool-=heal;this._hpDirty=true;}
}
for(let u=0;u<this._unitCount;u++)if(this._units[u].state===U_ALIVE)this._holdUnit(this._units[u],dt,h);
if(this._holdArriveAt>=0&&!this._holdEnraged&&this._t-this._holdArriveAt>=h.enrageS)this._holdEnrage(h);
}
this._globStep(dt);
if(this._hpDirty){
this._hpEmitAcc+=dt;
if(this._hpEmitAcc>=1/HP_EMIT_HZ){this._hpEmitAcc=0;this._emitHp();}
}
const near=this._nearestAlive(0,0);
if(near){this._mirrorUnit=near;this._mirrorX=near.x;this._mirrorZ=near.z;}
if(world){world.bossActive=this._spawned&&!this._dead;world.bossX=this._mirrorX;world.bossZ=this._mirrorZ;}
}


_holdUnit(unit,dt,h){
const z0=unit.z;
if(this._holdEnraged){
const stopZ=HF.wallZ-HB.enrageStop;
if(unit.z<stopZ)unit.z=Math.min(stopZ,unit.z+HB.enrageWalk*dt);
else if(h.breakSection(this._holdSection(unit.x),dt)===true)this._holdChew(unit,dt,h);
}else if(unit.z<unit.targetZ){
unit.z=Math.min(unit.targetZ,unit.z+HB.walk*dt);
}else{
if(this._holdArriveAt<0)this._holdArriveAt=this._t;
if(unit.hstag>0)unit.hstag-=dt;
else if(unit.hwind<0){
unit.hcool-=dt;
if(unit.hcool<=0&&h.attacks)this._holdWindup(unit,h);
}else{
unit.hwind-=dt;
if(unit.hdecal>=0&&this._fx&&this._fx.decalProgress)this._fx.decalProgress(unit.hdecal,clamp(1-unit.hwind/unit.hwindLen,0,1));
const need=(this._archKey==='juggernaut'?HB.staggerJug:HB.stagger)*unit.maxHp;
if(unit.hwindDmg>=need)this._holdStagger(unit,h);
else if(unit.hwind<0)this._holdAttack(unit,h);
}
}
if(unit.hpose>0)unit.hpose-=dt;
unit.vz=(unit.z-z0)/dt;
unit.yaw=lerpExp(unit.yaw,Math.atan2(-unit.x,HF.frontZ-unit.z),ANIM.yawRate,dt);
if(h.pushCrowd)h.pushCrowd(unit.x,unit.z,HB.push);
}


_holdSection(x){
const s=Math.floor((x+HF.wallHalf)/HF.segW);
return s<0?0:(s>=HF.sections?HF.sections-1:s);
}


_holdWindup(unit,h){
const cyc=HB.archetypes[this._archKey]||HB.archetypes.hulk;
const kind=cyc.attacks[unit.hcyc++%cyc.attacks.length];
const sec=h.pickSection(kind,unit.x)|0;
unit.hkind=kind;unit.htarget=sec;unit.hwind=unit.hwindLen=HB.windup[kind];unit.hwindDmg=0;

const two=kind===H_CHARGE,sec2=sec<HF.sections-1?sec+1:sec-1;
const cx=-HF.wallHalf+HF.segW*((two?(sec+sec2)*0.5:sec)+0.5),size=HF.segW*(two?2.1:1.1);
if(unit.hdecal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(unit.hdecal);
unit.hdecal=this._decal('ring',cx,HF.wallZ-HF.depth*0.5,size,unit.hwind,kind===H_ACID?PALETTE.fx.acid:PALETTE.boss.rage,true);
if(kind===H_ACID)for(let g=0;g<HB.acidGlobs;g++)this._launchGlob(unit,cx+(g-1)*HF.segW*0.3,HF.wallZ+0.6,0,unit.hwind);
unit.hpose=0;
this._emitAttack(H_REPORT[kind],cx,HF.wallZ,size*0.5,unit.hwind,sec);
if(h.onWindup)h.onWindup(kind,sec,unit.hwind);
}


_holdStagger(unit,h){
const cyc=HB.archetypes[this._archKey]||HB.archetypes.hulk;
if(unit.hkind===H_ACID)this._clearGlobs();
unit.hwind=-1;unit.hstag=HB.staggerS;unit.hcool=cyc.interval[Math.min(unit.phaseIdx,cyc.interval.length-1)];
if(unit.hdecal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(unit.hdecal);
unit.hdecal=-1;
unit.hpose=HB.staggerS;
unit.hitT=this._t;
if(this._fx){
if(this._fx.emit)this._fx.emit('spark',unit.x,BOSSES.coreY,unit.z,JUICE.bursts.flip);
if(this._fx.addTrauma)this._fx.addTrauma(JUICE.trauma.bossSlam*0.5);
}
P_STAGGER.id=this._id;P_STAGGER.x=unit.x;P_STAGGER.z=unit.z;P_STAGGER.twin=unit.idx;
this._emit('boss:stagger',P_STAGGER);
if(h.onStagger)h.onStagger(unit.x,unit.z);
}


_holdAttack(unit,h){
const cyc=HB.archetypes[this._archKey]||HB.archetypes.hulk;
const kind=unit.hkind,sec=unit.htarget;
unit.hcool=cyc.interval[Math.min(unit.phaseIdx,cyc.interval.length-1)];
if(unit.hdecal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(unit.hdecal);
unit.hdecal=-1;
const cx=-HF.wallHalf+HF.segW*(sec+0.5);
h.segmentAttack(kind,sec,unit.x,unit.z);
this._impactJuice(cx,HF.wallZ,kind===H_ACID?JUICE.bursts.splat:JUICE.bursts.rocket);
unit.hpose=RECOVER_SECONDS;
}


_holdEnrage(h){
this._holdEnraged=true;
for(let u=0;u<this._unitCount;u++){
const unit=this._units[u];
if(unit.state!==U_ALIVE)continue;
if(unit.hdecal>=0&&this._fx&&this._fx.removeDecal)this._fx.removeDecal(unit.hdecal);
unit.hdecal=-1;unit.hwind=-1;unit.hstag=0;unit.hpose=0;
}
if(this._light&&!this._shield.up)this._light.color.copy(this._coreTint(this._units[0],true));
P_ENRAGE.id=this._id;P_ENRAGE.after=h.enrageS;P_ENRAGE.extra=0;
this._emit('boss:enrage',P_ENRAGE);
}


_holdChew(unit,dt,h){
if(unit.hchewAt<0){unit.hchewAt=this._t;unit.hchewSec=-1;}
const n=Math.floor(this._t-unit.hchewAt);
unit.hchewAcc+=dt*h.chew*(1+n);
if(n!==unit.hchewSec){
unit.hchewSec=n;unit.chewT=this._t;
this._emitAttack(K_CHEW,unit.x,unit.z,0,0,-1);
if(this._fx&&this._fx.vignette)this._fx.vignette(PALETTE.flash.red,JUICE.flashes.chewVignette);
}
if(unit.hchewAcc>=1){
const k=Math.floor(unit.hchewAcc);
unit.hchewAcc-=k;
this._applyKills(unit,k,K_CHEW,unit.x,unit.z,BOSSES.radius);
}
}


_holdBurst(unit,type,count){
const h=this._hold;
if(!(count>0)||!h.spawnBurst)return;
const brute=type==='brute';
if(brute&&h.debut)return;
h.spawnBurst(type,count*(brute?HB.bruteMinionScale:HB.minionScale),unit.x,unit.z-HB.minionBack);
}





render(alpha){
if(!this._spawned){if(this.working)this._workFrame();return;}
const ctx=this.ctx;
const time=ctx.time;
const now=theatreNow(time);
const dt=time?time.dt:0;
const render=this._render;
const uT=(render&&render.uniforms&&render.uniforms.uTime)?render.uniforms.uTime.value:this._t;

let anyVisible=false,body=false;
let lightUnit=null,lightFade=0;
for(let u=0;u<this._unitCount;u++){
const unit=this._units[u];
if(unit.state===U_FREE||unit.state===U_GONE)continue;
const fade=this._renderShow(unit,alpha,now,dt,uT);
if(unit.state!==U_GONE)anyVisible=true;
if(!unit.rig.sculpt.loose)body=true;

if(unit.state===U_ALIVE){
if(!lightUnit||lightUnit.state!==U_ALIVE||unit===this._mirrorUnit){lightUnit=unit;lightFade=1;}
}else if(!lightUnit||(lightUnit.state!==U_ALIVE&&fade>lightFade)){lightUnit=unit;lightFade=fade;}
}
const near=this._shoot();
if(render&&render.shareBloom)render.shareBloom(body?lerp(BLOOM.boss,BLOOM.bossNear,near):1);
this._renderLight(lightUnit,lightFade,uT);
this._renderGlobs(alpha);
this._renderCar();

if(this._dead&&!anyVisible){

for(let u=0;u<this._unitCount;u++)this._releaseUnit(this._units[u]);
this._unitCount=0;
this._spawned=false;
if(this._light)this._light.intensity=0;
}
}


_renderChains(unit,rig,uT,gait){
for(let i=0;i<rig.chains.length;i++){
const c=rig.chains[i];
const ph=uT*ANIM.chainHz*Math.PI*2+i*1.7;
c.rotation.z=Math.sin(ph)*ANIM.chainAmp*(0.6+gait);
c.rotation.x=Math.cos(ph*0.8)*ANIM.chainAmp*0.5;
}
const sh=this._shield,p=rig.shield;
if(p!==null&&p.visible){
const sp=Math.sin(uT*Math.PI*2*ANIM.shieldPulseHz);
p.scale.setScalar(1+0.04*sp);
const gaugeT=sh.needed>0?clamp(sh.hits/sh.needed,0,1):0;
rig.sculpt.skin.shield.opacity=ANIM.shieldOpacity+ANIM.shieldOpacityPulse*sp+0.25*gaugeT*Math.max(0,1-(this._t-unit.hitT)/ZOMBIES.common.hitFlash);
}
}


_renderShow(unit,alpha,now,dt,uT){
const rig=unit.rig,S=rig.sculpt,show=unit.show,g=rig.group,w=this.ctx.world,sq=this._squad,fx=this._fx,r=this._render;
const step=alpha*WORLD.step,z=unit.z+(unit.state===U_ALIVE?unit.vz:w.roadSpeed)*step,rage=unit.phaseIdx>=2||this._holdEnraged?1:0,front=this._hold!==null?HF.frontZ:0;
this._strike(unit,step);
const p=show.frame(now,dt,w.distance+w.roadSpeed*step,S,z,Math.atan2((sq?sq.x:0)-unit.x,(front||(sq?sq.centerZ:0))-unit.z)-unit.yaw,S.rage,unit.yaw),xr=unit.x+p[C.x]*(unit.state===U_DYING?show.aside:1)+p[C.stray]*show.side,zr=z+show.dz,gait=Math.min(1,Math.abs(show.v)/GAIT_REF_MS);
if(S.loose){g.position.set(xr,0,zr);g.rotation.set(0,0,0);g.scale.setScalar(1);}
else{
g.position.set(xr,p[C.y]+p[C.hub]*(1-Math.cos(p[C.tip])),zr-p[C.hub]*Math.sin(p[C.tip]));
g.rotation.set(p[C.tip],unit.yaw+p[C.turn],0);
g.scale.set(1+0.5*p[C.squash],1-p[C.squash],1+0.5*p[C.squash]);
}
if(S.loose&&p[C.hx]<1)S.lies=this._beside(S,zr+p[C.hz])-xr;
S.pose(p,show.trail,gait,uT);
const pulse=0.5+0.5*Math.sin(uT*Math.PI*2*ANIM.corePulseHz*(1+rage));
const at=S.loose?S.skullAt(_v):g.position;
if(S.loose){
const pop=show.t>show.act.len+SHOW.stay||(sq&&_v.z>front-SHOW.boots[0]&&Math.abs(_v.x-sq.x)<sq.halfWidth+SHOW.boots[1]);
if(pop&&fx){fx.goo(_v.x,_v.y,_v.z,16,5);fx.splat(_v.x,_v.z,1.3);}
if(pop||_v.z>SHOW.gone){unit.state=U_GONE;g.visible=false;return 0;}
}else{
S.by.core.scale.setScalar(1+ANIM.coreScale*(pulse*2-1));
this._renderChains(unit,rig,uT,gait);
}
if(r&&r.blobShadowSlot)r.blobShadowSlot(RENDER.blobShadow.slots.boss+unit.idx,at.x,at.z,BLOB_SCALE*(S.loose?0.35:clamp(1+p[C.y]/5,0,1)/(1+0.12*Math.max(0,p[C.y]))));
this._flyPlates(rig,dt);
this._sculptMood(unit,S,uT,pulse,rage,dt,p);
show.marks(this,unit,dt,unit.state===U_DYING||this._inIntro?0:S.rage);
return S.loose?0:1+Math.max(0,p[C.core])*0.4+p[C.glow];
}





_beside(S,z){
const r=this._render,L=this._fx&&this._fx.label,k=S.side,R=S.skullR.x,kerb=WORLD.roadWidth/2;
if(!L||!L.hasPos)return k*(kerb-R);
const mid=r.worldToScreen(_v.set(0,R,z),SCR).x,m=(r.worldToScreen(_v.set(k*kerb,R,z),SCR).x-mid)*k/kerb;
const near=((r.worldToScreen(_v.set(L.x,L.y,L.z),SCR).x-mid)*k+L.width/L.mPerPx/2)/m+R,far=Math.min(kerb,((k>0?r.size.w:0)-mid)*k/m-SHOW.rim)-R;
return k*(far>near?near+(far-near)*SHOW.lane:far);
}


_strike(unit,step){
const a=unit.atk,k=a.kind,t=a.timer+step,bite=this._t+step-unit.chewT,hold=this._hold!==null;
let B=null,at=0,wind=0;
if(unit.state!==U_ALIVE||this._inIntro)B=null;
else if(hold&&unit.hstag>0){B=BLOWS.reel;at=1-(unit.hstag-step)/HB.staggerS;}
else if(a.state===A_TELEGRAPH){B=BLOW_OF[k];at=t-a.dur;wind=a.dur;}
else if(a.state===A_EXECUTE){B=BLOW_OF[k];at=t*(k===K_RAIN?3:1)/a.exec;}
else if(a.state===A_RECOVER){B=BLOW_OF[k];at=t+(k===K_RAIN?3:(k===K_CHARGE||k===K_LANE?1:0));}
else if(bite<BLOWS.bite.len){B=BLOWS.bite;at=bite;}
else if(!hold){if(this._spitsNext(unit))B=BLOWS.spit;at=step-unit.cool;}
else if(this._holdEnraged){if(unit.z>=HF.wallZ-HB.enrageStop)B=BLOWS.hammer;at=(this._t+step)%1;}
else if(unit.hwind>=0){if(unit.hkind===H_ACID){B=BLOWS.spit;at=unit.hwindLen-unit.hwind+step;}else{B=BLOWS.slam;at=step-unit.hwind;wind=unit.hwindLen;}}
else if(unit.hpose>0&&unit.hkind!==H_ACID){B=BLOWS.slam;at=RECOVER_SECONDS-unit.hpose+step;}
unit.show.strike(B,at,wind);
}


_spitsNext(unit){
const ph=this._phases[unit.phaseIdx],cyc=this._arch.cycle;
return!this._valve&&!unit.pendingAttack&&unit.cool<BLOWS.spit.wind&&unit.z>=-ATTACK_RANGE_M&&(ph.attack===K_CYCLE&&cyc?cyc[unit.cycleIdx%cyc.length]:ph.attack)===K_SPIT3;
}


_shoot(){
const r=this._render,w=this._weapons,u=this._units[0],on=this._inIntro&&u.rig!==null&&u.show.act!==null;
if(!r||!r.shot||(!on&&!this._shooting))return 0;
if(!this._shooting)this._bar=0;
this._shooting=on;
if(!(this._bar>0))this._bar=r.barShare||0;
const p=u.show.p,z=u.rig.group.position.z+p[C.hub]*Math.sin(p[C.tip]),V=SHOW.view,k=u.rig.sculpt.top/V.top*V.room/(V.room-Math.max(0,this._bar-V.bar));
_dollyPos.set(p[C.cx],p[C.cy],z+p[C.ch]*k/(2*Math.tan(r.camera.fov*Math.PI/360)));
r.shot(_dollyPos,_dollyLook.set(0,p[C.cl]*k+Math.max(0,p[C.y]),z),on?p[C.cam]:0,on?p[C.dim]:0);
if(w&&w.setTracerClip){if(on&&r.dollying)w.setTracerClip(-99,99,r.camera.position.z-SHOW.clip*(1+4*p[C.cam]));else w.setTracerClip(NaN,NaN,NaN);}
return on&&r.dollying?p[C.cam]:0;
}


_sculptMood(unit,S,uT,pulse,rage,dt,p){
const a=unit.atk;
let w=0;
if(unit.hwind>=0)w=1-unit.hwind/unit.hwindLen;
else if(a.state===A_TELEGRAPH)w=a.dur>0?a.timer/a.dur:1;
else if(a.state===A_EXECUTE)w=1;
else if(a.state===A_RECOVER&&a.kind===K_SPIT3)w=1-a.timer/RECOVER_SECONDS;
w=clamp(w,0,1);
S.wind=w>S.wind?w:S.wind+(w-S.wind)*(1-Math.exp(-WIND_FALL*dt));
S.rage+=(rage-S.rage)*(1-Math.exp(-RAGE_RISE*dt));
const flash=clamp(1-(this._t-unit.hitT)/ZOMBIES.common.hitFlash,0,1);
S.mood(flash,S.wind*S.wind,S.rage,pulse,0.5+0.5*Math.sin(uT*Math.PI*2*ANIM.sacPulseHz+unit.idx*1.3),p);
}

_renderLight(unit,fade,uT){
const light=this._light;
if(!light)return;
if(!unit){light.intensity=0;return;}
unit.rig.sculpt.by.core.getWorldPosition(_v);




_v.x+=Math.sin(unit.yaw)*LIGHT_OFFSET_Z;
_v.z+=Math.cos(unit.yaw)*LIGHT_OFFSET_Z;
light.position.copy(_v);
const rage=unit.phaseIdx>=2?1:0;
const pulse=0.5+0.5*Math.sin(uT*Math.PI*2*ANIM.corePulseHz*(1+rage));
light.intensity=ANIM.lightIntensity*(0.8+0.2*pulse)*(this._shield.up?1.3:1)*fade*unit.rig.sculpt.alive;
}


_renderGlobs(alpha){
const mesh=this._globMesh,g=this._glob;
if(!mesh)return;
const now=this._t+(this.ctx.time?this.ctx.time.step:WORLD.step)*alpha;
let n=0;
for(let i=0;i<g.count;i++){
if(now<g.t0[i]+GLOB.leaveS)continue;
if(g.out[i]<0){g.unit[i].rig.sculpt.mouth(_v);g.x0[i]=_v.x;g.y0[i]=_v.y;g.z0[i]=_v.z;g.out[i]=now;}
const t=now-g.out[i],T=g.t0[i]+g.T[i]-g.out[i],s=Math.min(1,t/T),x0=g.x0[i],y0=g.y0[i],z0=g.z0[i],up=4*g.arc[i];
BALL_AT[0]=x0+(g.tx[i]-x0)*s*(2-s);BALL_AT[1]=y0+(0.2-y0+up*(1-s))*s;BALL_AT[2]=z0+(g.tz[i]-z0)*s;
BALL_AT[3]=(g.tx[i]-x0)*(2-2*s)/T;BALL_AT[4]=(0.2-y0+up*(1-2*s))/T;BALL_AT[5]=(g.tz[i]-z0)/T;BALL_AT[6]=GLOB.scale*Math.min(1,GLOB.small+t/GLOB.growS);
writeBall(mesh.instanceMatrix.array,n++*16);
}
mesh.count=n;
mesh.visible=n>0;
if(n>0){
const attr=mesh.instanceMatrix;
const r=attr._grRange;
r.start=0;r.count=n*16;
attr.needsUpdate=true;
}
}






_renderCar(){
const car=this._car;
if(!car||car.state===0)return;
const m=car.mesh,t=this._t-car.t0,B=CAR.bounce;
let k=0;
if(car.state===1){
const s=clamp((t-car.hold)/(car.T-car.hold),0,1);
if(t<car.hold){car.unit.rig.sculpt.hands(_v);car.x0=_v.x;car.y0=_v.y;car.z0=_v.z;}
m.position.set(lerp(car.x0,car.tx,s),lerp(car.y0,CAR.restY,s)+CAR.arcHeight*4*s*(1-s),lerp(car.z0,car.tz,s));
m.rotation.set(-2*Math.PI*s,Math.PI/2*(1-s),0);
}else{
const s=clamp((t-B.flatS)/B.s,0,1);
if(t<B.flatS)k=B.flat*Math.sin(Math.PI*t/B.flatS);
m.position.set(lerp(car.tx,car.side*B.side,s),CAR.restY*(1-k)+B.up*4*s*(1-s),lerp(car.tz,B.z,s));
m.rotation.set(0,car.side*s,-2*Math.PI*car.side*s);
if(s===1)this._hideCar();
}
m.scale.set(1+k/3,1-k,1+k/3);
}
}
