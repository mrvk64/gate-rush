/* Gate Rush 1.8.0 (c) 2026 mrvk64. All rights reserved. */


















































import{SQUAD,WORLD,FIRE,GEAR,RENDER,QUALITY_TIERS,UPGRADES,CHASE,ZOMBIES}from'./data.js';
import{clamp,lerp,lerpExp,ease,warnOnce}from'./util.js';
import{CharacterInstances}from'./models.js';





const STEP=WORLD.step;
const CAP=SQUAD.slotCapacity;
const REC=SQUAD.recordCapacity;
const HALF_PI=Math.PI/2;
const DEG2RAD=Math.PI/180;
const DEATH_TOTAL=SQUAD.death.topple+SQUAD.death.sink;
const DISSOLVE_WINDOW=0.1;


const DISSOLVE_SECONDS=SQUAD.dissolveAnim.time;
const SPAWN_RISE_FRACTION=SQUAD.spawnAnim.riseFraction;
const TINT_JITTER=SQUAD.tintJitter;
const YAW_JITTER=SQUAD.yawJitter;
const BURST_JITTER=SQUAD.slotSpacing;
const EDGE_MAX=10;
const WALL=SQUAD.formations.wall;
const FORM_RUN=0,FORM_WALL=1;
const REAR_EASE_S=0.4;


const REC_FREE=0;
const REC_ALIVE=1;
const REC_DYING=2;
const REC_DISSOLVE=3;
const REC_THROWN=4;




const THROWN=SQUAD.thrown,PAST=THROWN.past;
const H_VX=0,H_VY=1,H_VZ=2,H_LAND=3,H_END=4,H_LEAN=5,H_TURN=6,H_Y=7,H_COUNT=8;
const BODY_MID=0.66,BODY_LIE=0.14;
const TOPPLE_FRAC=SQUAD.death.topple/DEATH_TOTAL;


const DETAILED=1,LIGHT=2;






const _tmpVacant=new Int32Array(CAP);
const _tmpDisplaced=new Int32Array(CAP);
const _edgeL=new Int32Array(CAP),_edgeR=new Int32Array(CAP);



const S_T=0,S_X=1,S_VX=2,S_ROLL=3,S_INV=4,S_LANE_X=5,S_COAST=6,S_SETTLE_AT=7;

const S_AZ=8,S_SY=9,S_SY0=10,S_SY1=11,S_SZ=12,S_FT0=13,S_FDUR=14,S_PAST=15,S_COUNT=16;
const _tmpFree=new Int32Array(REC);
const _flown=new Int32Array([0,11]);

const _evCount={count:0,prev:0,delta:0,reason:'start'};
const _evSpawn={count:0,x:-0,z:-0};
const _evLoss={count:0,x:-0,z:-0,cause:'bite',vx:-0,vy:-0,vz:-0,wait:-0};
const _evDead={distance:0,fraction:0};
const _evInvuln={on:false};
const _evArmor={plates:0,delta:0};
const _gateResult={before:0,after:0};








function spawnScale(u){
const t=u/SQUAD.spawnAnim.time;
const ov=SQUAD.spawnAnim.overshoot;
if(t<SPAWN_RISE_FRACTION)return ov*ease.outQuad(t/SPAWN_RISE_FRACTION);
const s=(t-SPAWN_RISE_FRACTION)/(1-SPAWN_RISE_FRACTION);
return 1+(ov-1)*(1-s*s*(3-2*s));
}

const STEP_FREE_MASK=0xffff;
const STEP_INVULN_ENDED=0x10000;
const STEP_SETTLE_DUE=0x20000;







function stepCore(s,dt,targetX,laneLocked,roadSpeed,settlePending,L,count,frontOffset,halfWidthAt,depthAt,w,
list,n,rState,rSlot,rx,rz,rSpawnT,rDeathT,slotX,slotZ,freeOut,rFx,rFz,rThrow){
const t=s[S_T]+dt;
s[S_T]=t;


let target=clamp(targetX,-WORLD.steerRange,WORLD.steerRange);
if(laneLocked){


const lx=s[S_LANE_X];
target=clamp(target,lx-SQUAD.steer.laneLockHalfWidth,lx+SQUAD.steer.laneLockHalfWidth);
target=clamp(target,-WORLD.steerRange,WORLD.steerRange);
}
const x0=s[S_X];
const maxD=SQUAD.steer.maxSpeed*dt;
let d=lerpExp(x0,target,SQUAD.steer.smoothRate,dt)-x0;
if(d>maxD)d=maxD;else if(d<-maxD)d=-maxD;
const x=x0+d;
s[S_X]=x;
const vx=dt>0?d/dt:0;
s[S_VX]=vx;

const leanTarget=-clamp(vx/SQUAD.steer.maxSpeed,-1,1)*SQUAD.steer.leanDeg*DEG2RAD;
s[S_ROLL]=lerpExp(s[S_ROLL],leanTarget,SQUAD.steer.smoothRate,dt);


let flags=0;
let inv=s[S_INV];
if(inv>0){
inv-=dt;
if(inv<=0){inv=0;flags|=STEP_INVULN_ENDED;}
s[S_INV]=inv;
}
const due=t>=s[S_SETTLE_AT];
if(settlePending&&due)flags|=STEP_SETTLE_DUE;


const fo=frontOffset[L];
const az=s[S_AZ];
const k=1-Math.exp(-SQUAD.slotLerpRate*dt);
const roadDz=roadSpeed*dt;
const fd=s[S_FDUR];
let ek=-1;
if(fd>0){
const u=(t-s[S_FT0])/fd;
if(u<1)ek=u>0?u*u*(3-2*u):0;
else s[S_FDUR]=0;
}
s[S_SY]=ek<0?s[S_SY1]:s[S_SY0]+(s[S_SY1]-s[S_SY0])*ek;
let nFree=0;
for(let i=0;i<n;i++){
const rec=list[i];
const st=rState[rec];
if(st===REC_ALIVE){
if(t>=rSpawnT[rec]){
const sl=rSlot[rec];
if(ek<0){
rx[rec]+=(slotX[sl]-rx[rec])*k;
rz[rec]+=(slotZ[sl]-fo+az-rz[rec])*k;
}else{
rx[rec]=rFx[rec]+(slotX[sl]-rFx[rec])*ek;
rz[rec]=rFz[rec]+(slotZ[sl]-fo+az-rFz[rec])*ek;
}
}
}else if(st===REC_DYING){
rz[rec]+=roadDz;
if(t-rDeathT[rec]>=SQUAD.death.free)freeOut[nFree++]=rec;
}else if(st===REC_DISSOLVE){
rz[rec]+=(rFz[rec]-rz[rec])*k;
if(t>=rDeathT[rec]+DISSOLVE_SECONDS)freeOut[nFree++]=rec;
}else if(st===REC_THROWN){
const u=t-rDeathT[rec],h=rec*H_COUNT;
if(u>=rThrow[h+H_LAND])rz[rec]+=roadDz;
if(u>=rThrow[h+H_END]+THROWN.restS+SQUAD.death.sink)freeOut[nFree++]=rec;
}
}


w.squadX=x;
w.squadHalfWidth=halfWidthAt[L];
w.squadDepth=depthAt[L];
w.squadCount=count;
w.invulnerable=inv>0;
return nFree|flags;
}









function writeInstances(s,alpha,instRec,n,rState,rx,rz,rs,rCos,rSin,rSpawnT,rDeathT,ma,stateArr,rearZ,rearYaw,rThrow,rFx,rFz,animArr){
const tR=s[S_T]+alpha*STEP+s[S_COAST];
const sx=s[S_X],cRoll=Math.cos(s[S_ROLL]),sRoll=Math.sin(s[S_ROLL]);
const cRear=Math.cos(rearYaw),sRear=Math.sin(rearYaw);
const stepH=s[S_SY],stepZ=s[S_SZ];
const spawnTime=SQUAD.spawnAnim.time;
const topple=SQUAD.death.topple;
for(let ii=0;ii<n;ii++){
const rec=instRec[ii];
const state=rState[rec];
let wx=rx[rec],wz=rz[rec],scale=1,ca=1,sa=0,cr=cRoll,sr=sRoll,cy=rCos[rec],sy=rSin[rec],mid=0;
if(state===REC_ALIVE){
wx=sx+wx;
const u=tR-rSpawnT[rec];
scale=u<=0?0:(u>=spawnTime?1:spawnScale(u));
if(wz>=rearZ){const c=cy*cRear-sy*sRear;sy=sy*cRear+cy*sRear;cy=c;}
}else if(state===REC_DYING){
const u=tR-rDeathT[rec];
const p=u>=topple?1:(u<=0?0:u/topple);
const pitch=ease.outBack(p)*HALF_PI;
ca=Math.cos(pitch);sa=Math.sin(pitch);cr=1;sr=0;
stateArr[ii*4]=u<=0?0:(u>=DEATH_TOTAL?1:u/DEATH_TOTAL);
}else if(state===REC_THROWN){
const u=tR>rDeathT[rec]?tR-rDeathT[rec]:0,h=rec*H_COUNT,land=rThrow[h+H_LAND],end=rThrow[h+H_END],g=THROWN.gravity;
const p=u<land?u/land:1,roll=rThrow[h+H_TURN]*(p+THROWN.hang*Math.sin(2*Math.PI*p)/(2*Math.PI));
let far=u*(1.9-0.9*p),pitch=rThrow[h+H_LEAN]*p;
scale=1+THROWN.grow*4*p*(1-p);
mid=rThrow[h+H_Y];
if(end<land){
const v=p*p,q=v*(1+PAST.zoom)/(1+PAST.zoom*v);
mid+=rThrow[h+H_VY]*q;wz+=rThrow[h+H_VZ]*q;
wx+=rThrow[h+H_VX]*q*(2-q)-5*rThrow[h+H_TURN]*p**10;
scale=1;far=0;
}else if(u<land)mid+=(land-u)*(0.5*g*(land+u)-rThrow[h+H_VY]);
else{
const w=u<end?u-land:end-land,rest=u-end-THROWN.restS;
far=land+0.3*w;
pitch*=1+0.32*Math.sin(Math.PI*w/(end-land));
mid+=0.5*g*w*(end-land-w);
const q=(u-land)/(end-land+THROWN.restS);
stateArr[ii*4]=rest<=0?TOPPLE_FRAC*q:(rest>=SQUAD.death.sink?1:TOPPLE_FRAC+(1-TOPPLE_FRAC)*rest/SQUAD.death.sink);
}

animArr[ii*4+1]=u<=0?1:end<land?THROWN.limbs+0.5:u<land?THROWN.limbs:-THROWN.limbs;
ca=Math.cos(pitch);sa=Math.sin(pitch);cr=Math.cos(roll);sr=Math.sin(roll);
wx+=rThrow[h+H_VX]*far;
rFx[rec]=wx;rFz[rec]=wz+rThrow[h+H_VZ]*far;
}else{
wx=sx+wx;
const u=tR-rDeathT[rec];
if(u>0){
const q=u>=DISSOLVE_SECONDS?1:u/DISSOLVE_SECONDS;
scale=1-ease.outQuad(q);
stateArr[ii*4]=q;
cr=1;sr=0;
}
}
rs[rec]=scale;
const cyr=cy*cr,cysr=cy*sr,sycr=sy*cr,sysr=sy*sr;
const o=ii*16;
ma[o]=(cyr+sysr*sa)*scale;ma[o+1]=ca*sr*scale;ma[o+2]=(cysr*sa-sycr)*scale;ma[o+3]=0;
ma[o+4]=(sycr*sa-cysr)*scale;ma[o+5]=ca*cr*scale;ma[o+6]=(sysr+cyr*sa)*scale;ma[o+7]=0;
ma[o+8]=ca*sy*scale;ma[o+9]=-sa*scale;ma[o+10]=ca*cy*scale;ma[o+11]=0;
ma[o+12]=wx;ma[o+13]=stepH>0&&wz<=stepZ?stepH:0;ma[o+14]=wz;ma[o+15]=1;
if(state===REC_THROWN){
ma[o+12]=wx-BODY_MID*ma[o+4];ma[o+13]=mid-BODY_MID*ma[o+5];ma[o+14]=rFz[rec]-BODY_MID*ma[o+6];
rs[rec]=stateArr[ii*4]<TOPPLE_FRAC?1-0.13*(mid<5?mid:5):0;
}
}
}


function pickEnds(list,n,x,lim,sign,e,want){
let k=0;
for(let i=0;i<n;i++)if(sign*x[list[i]]>=lim)k++;
const a=k<e?k:e,b=e-a<n-k?e-a:n-k;
for(let i=0,c=0,d=0,ja=0,jb=0;i<n;i++){
const s=list[i];
if(sign*x[s]>=lim){if(ja<a&&c++===Math.floor((ja+0.5)*k/a)){want[s]=1;ja++;}}
else if(jb<b&&d++===Math.floor((jb+0.5)*(n-k)/b)){want[s]=1;jb++;}
}
return a+b;
}


function bitReversed(zo){
const bits=Math.ceil(Math.log2(CAP)),pr=new Int16Array(CAP);
for(let i=0,n=0;i<1<<bits;i++){
let r=0;
for(let b=0;b<bits;b++)r|=((i>>b)&1)<<(bits-1-b);
if(r<CAP)pr[n++]=zo[r];
}
return pr;
}








function warmHotPaths(w){
const N=12;
const s=new Float64Array(S_COUNT);
const list=new Int32Array(N),rSlot=new Int32Array(N),freeOut=new Int32Array(N);
const rState=new Uint8Array(N);
const rx=new Float32Array(N),rz=new Float32Array(N),rs=new Float32Array(N),rCos=new Float64Array(N),rSin=new Float64Array(N);
const rSpawnT=new Float32Array(N),rDeathT=new Float32Array(N),slotX=new Float32Array(N),slotZ=new Float32Array(N);
const fo=new Float32Array(N+1),hw=new Float32Array(N+1),dp=new Float32Array(N+1);
const rFx=new Float32Array(N),rFz=new Float32Array(N);
const ma=new Float32Array(N*16),stateArr=new Float32Array(N*4),animArr=new Float32Array(N*4),rThrow=new Float32Array(N*H_COUNT);
const saved=w?[w.squadX,w.squadHalfWidth,w.squadDepth,w.squadCount,w.invulnerable]:null;
const ww=w||{squadX:0,squadHalfWidth:0,squadDepth:0,squadCount:0,invulnerable:false};
for(let it=0;it<240;it++){
for(let i=0;i<N;i++){
list[i]=i;rSlot[i]=i;
rState[i]=i%4===0?REC_DYING:(i%4===1?REC_DISSOLVE:(i%4===2&&i>4?REC_THROWN:REC_ALIVE));
rx[i]=(i-6)*0.3+it*1e-3;rz[i]=i*0.29;rCos[i]=Math.cos(0.05*(i-6));rSin[i]=Math.sin(0.05*(i-6));
slotX[i]=(i-6)*0.34;slotZ[i]=(i%3)*0.294;
rSpawnT[i]=s[S_T]+((i+it)%3-1)*SQUAD.spawnAnim.time*0.5;
rDeathT[i]=s[S_T]-((i+it)%5)*0.4+0.1;
const h=i*H_COUNT;
rThrow[h+H_VX]=1.5;rThrow[h+H_VY]=4.5;rThrow[h+H_VZ]=0.5;rThrow[h+H_LAND]=0.7;rThrow[h+H_END]=i>8?0.2:0.95;rThrow[h+H_LEAN]=1.5;rThrow[h+H_TURN]=1;rThrow[h+H_Y]=0.14;
}
s[S_INV]=it%7===0?0.01:(it%7===1?0:1);
s[S_LANE_X]=(it%3-1)*1.8;
s[S_SETTLE_AT]=s[S_T]+(it%2===0?-0.01:0.5);
s[S_COAST]=(it%4)*0.01;

s[S_FDUR]=it%3===0?0:WALL.easeS;s[S_FT0]=s[S_T]-(it%5)*0.4;
s[S_AZ]=it%2===0?0:WALL.frontZ;s[S_SY0]=0;s[S_SY1]=it%2===0?0:WALL.stepY;s[S_SZ]=WALL.stepBackZ;
stepCore(s,WORLD.step,(it%5-2)*1.3,it%2===0,9.5+it*0.01,it%3!==0,N-(it%3),N-1,
fo,hw,dp,ww,list,N,rState,rSlot,rx,rz,rSpawnT,rDeathT,slotX,slotZ,freeOut,rFx,rFz,rThrow);
writeInstances(s,(it%10)*0.1,list,N,rState,rx,rz,rs,rCos,rSin,rSpawnT,rDeathT,ma,stateArr,it%2===0?1e9:1.2,Math.PI*(it%3)/2,
rThrow,rFx,rFz,animArr);
}
if(saved){
w.squadX=saved[0];w.squadHalfWidth=saved[1];w.squadDepth=saved[2];w.squadCount=saved[3];w.invulnerable=saved[4];
}
}





export class Squad{
constructor(ctx){
this._ctx=ctx;

this._s=new Float64Array(S_COUNT);


this.pools=[];


this._count=0;
this._vmax=QUALITY_TIERS.high.vmax;
this._cap=QUALITY_TIERS.high.drawn;
this._laneLocked=false;
this._plates=0;


this._dead=false;




this._settlePending=false;
this._shooterCount=0;
this._blobCount=0;


this._label=null;
this._uTime=null;
this._absorbs=null;
this._blobFn=false;


this._magnetOn=false;
this._gearGlowFn=false;
this._unsub=null;


this._slotX=null;this._slotZ=null;this._frontOffset=null;this._halfWidthAt=null;this._depthAt=null;
this._zOrder=null;this._shooterSlots=null;this._slotRec=null;
this._slotRow=null;this._prio=null;this._want=null;this._wantL=-1;this._wantD=-1;this._wantV=-1;this._shooterL=-1;
this._rx=null;this._rz=null;this._rs=null;this._rSpawnT=null;this._rDeathT=null;
this._rCos=null;this._rSin=null;this._rRear=null;
this._rearOn=false;this._rearN=0;this._rearT0=0.5;this._rearT0=0;
this._rState=null;this._rSlot=null;this._rPool=null;this._rInst=null;this._instRec=null;

this._form=FORM_RUN;
this._run=null;this._wall=null;
this._rFx=null;this._rFz=null;
this._rThrow=null;this._felled=null;this._felledN=0;
this.pastSide=-1;this._past=-1;
this._recList=null;this._recPos=null;this._recCount=0;
this._freeRec=null;this._freeCount=0;
}





init(){
const ctx=this._ctx;

this._buildSlotTable();
this._run=this._tables();
this._buildWallTable();
this._useTables(this._run);
this._s[S_SZ]=WALL.stepBackZ;


this._slotRec=new Int32Array(CAP).fill(-1);
this._want=new Uint8Array(CAP);
this._shooterSlots=new Int32Array(FIRE.shooters);
this._rx=new Float32Array(REC);
this._rz=new Float32Array(REC);
this._rs=new Float32Array(REC);
this._rSpawnT=new Float32Array(REC);
this._rDeathT=new Float32Array(REC);
this._rCos=new Float64Array(REC);
this._rSin=new Float64Array(REC);
this._rRear=new Uint8Array(REC);
this._rState=new Uint8Array(REC);
this._rSlot=new Int32Array(REC).fill(-1);
this._rPool=new Uint8Array(REC);
this._rInst=new Int32Array(REC).fill(-1);
this._instRec=[new Int32Array(REC),new Int32Array(REC)];
this._rFx=new Float32Array(REC);
this._rFz=new Float32Array(REC);
this._rThrow=new Float32Array(REC*H_COUNT);
this._felled=new Int32Array(ZOMBIES.brute.bite);
this._recList=new Int32Array(REC);
this._recPos=new Int32Array(REC);
this._freeRec=new Int32Array(REC);
this._resetRecordPool();




this.pools=[
new CharacterInstances(ctx,'soldier',REC,{castShadow:true,receiveShadow:false}),
new CharacterInstances(ctx,'soldier',REC,{castShadow:true,receiveShadow:false,geo:'soldierLight'}),
];
const scene=ctx.render?ctx.render.scene:null;
for(let p=0;p<this.pools.length;p++){
if(scene)scene.add(this.pools[p].mesh);
const ir=this._instRec[p],rInst=this._rInst;
this.pools[p].onMove=(from,to)=>{ir[to]=ir[from];rInst[ir[to]]=to;};
}

this._uTime=ctx.render&&ctx.render.uniforms?ctx.render.uniforms.uTime:{value:0};
this._label=ctx.fx&&ctx.fx.label?ctx.fx.label:null;
this._blobFn=!!(ctx.render&&typeof ctx.render.blobShadowSlot==='function');
this._syncCaps();


const absorbs={};
for(let i=0;i<GEAR.armor.absorbs.length;i++)absorbs[GEAR.armor.absorbs[i]]=true;
this._absorbs=absorbs;


this._gearGlowFn=!!(ctx.models&&typeof ctx.models.setGearGlow==='function');
const ev=ctx.events;
if(ev&&typeof ev.on==='function'){
this._unsub=[
ev.on('gear:start',(p)=>{if(p&&p.id===GEAR.magnet.id){this._magnetOn=true;this._applyGearGlow();}}),
ev.on('gear:end',(p)=>{if(p&&p.id===GEAR.magnet.id){this._magnetOn=false;this._applyGearGlow();}}),
ev.on('armor:change',()=>{this._applyGearGlow();}),
ev.on('level:start',()=>{this._magnetOn=false;this._applyGearGlow();}),
ev.on('zombie:bite',(p)=>{if(p&&p.type==='brute')this._throwFelled(p.x);}),
];
}
this._applyGearGlow();

warmHotPaths(ctx.world||null);
return this;
}


_applyGearGlow(){
if(!this._gearGlowFn)return;
this._ctx.models.setGearGlow(this._magnetOn?1:0,this._plates>0?1:0);
}


reset(){
const ctx=this._ctx;
for(let i=this._recCount-1;i>=0;i--)this._freeRecord(this._recList[i]);
this._slotRec.fill(-1);
this._s[S_T]=0;this._s[S_PAST]=0;
this._s[S_COAST]=0;
this._s[S_X]=0;
this._s[S_VX]=0;
this._s[S_ROLL]=0;
this._laneLocked=false;
this._s[S_LANE_X]=0;
this._settlePending=false;
this._s[S_SETTLE_AT]=0;
this._shooterCount=0;
this._shooterL=-1;this._wantL=-1;
if(this._form!==FORM_RUN){this._form=FORM_RUN;this._useTables(this._run);}
this._setRear(false);
this._s[S_AZ]=0;this._s[S_SY]=0;this._s[S_SY0]=0;this._s[S_SY1]=0;this._s[S_FDUR]=0;
if(this._s[S_INV]>0){
this._s[S_INV]=0;
_evInvuln.on=false;
ctx.events.emit('squad:invuln',_evInvuln);
}
if(this._plates>0){
_evArmor.delta=-this._plates;
this._plates=0;
_evArmor.plates=0;
ctx.events.emit('armor:change',_evArmor);
}
const w=ctx.world;
if(w){w.squadX=0;w.squadHalfWidth=0;w.squadDepth=0;w.squadCount=0;w.invulnerable=false;}
this._syncCaps();
this._count=0;
this._dead=false;
const start=ctx.profile?ctx.profile.startSquad:UPGRADES.squad.effect(0);
this.setCount(start,'start');
}


dispose(){
for(let p=0;p<this.pools.length;p++)this.pools[p].dispose();
this._label=null;
if(this._unsub!==null){for(let i=0;i<this._unsub.length;i++)this._unsub[i]();this._unsub=null;}
this._magnetOn=false;
this._applyGearGlow();
}





_buildSlotTable(){
const sp=SQUAD.slotSpacing,rp=SQUAD.rowPitch,off=SQUAD.rowOffset;
const hw=SQUAD.halfWidthCap,ez=SQUAD.ellipseZ;
const colsHalf=Math.ceil(hw/sp)+1;
const rowsHalf=Math.ceil(CAP/(2*colsHalf)/2)+6;
const cx=[],cz=[],key=[];
for(let r=-rowsHalf;r<=rowsHalf;r++){
const z=r*rp;
const odd=(Math.abs(r)%2)===1;
for(let c=-colsHalf;c<=colsHalf;c++){
const x=c*sp+(odd?off:0);
if(Math.abs(x)>hw+1e-6)continue;
cx.push(x);cz.push(z);
key.push(Math.round(Math.sqrt(x*x+(z/ez)*(z/ez))*1e6)/1e6);
}
}
const order=[];
for(let i=0;i<cx.length;i++)order.push(i);

order.sort((a,b)=>(key[a]-key[b])||(cz[a]-cz[b])||(Math.abs(cx[a])-Math.abs(cx[b]))||(cx[a]-cx[b]));

const slotX=new Float32Array(CAP),slotZ=new Float32Array(CAP),row=new Int16Array(CAP);
for(let i=0;i<CAP;i++){slotX[i]=cx[order[i]];slotZ[i]=cz[order[i]];row[i]=Math.round(cz[order[i]]/rp);}
this._slotX=slotX;this._slotZ=slotZ;this._slotRow=row;


const fo=new Float32Array(CAP+1),hwAt=new Float32Array(CAP+1),dAt=new Float32Array(CAP+1);
let minZ=Infinity,maxZ=-Infinity,maxAbsX=0;
for(let n=1;n<=CAP;n++){
const x=slotX[n-1],z=slotZ[n-1];
if(z<minZ)minZ=z;
if(z>maxZ)maxZ=z;
if(Math.abs(x)>maxAbsX)maxAbsX=Math.abs(x);
fo[n]=minZ;hwAt[n]=maxAbsX;dAt[n]=maxZ-minZ;
}
fo[0]=0;hwAt[0]=0;dAt[0]=0;
this._frontOffset=fo;this._halfWidthAt=hwAt;this._depthAt=dAt;


const zo=[];
for(let i=0;i<CAP;i++)zo.push(i);
zo.sort((a,b)=>(slotZ[a]-slotZ[b])||(Math.abs(slotX[a])-Math.abs(slotX[b]))||(a-b));
this._zOrder=Int32Array.from(zo);

this._prio=bitReversed(this._zOrder);
}


_tables(){
return{slotX:this._slotX,slotZ:this._slotZ,frontOffset:this._frontOffset,halfWidthAt:this._halfWidthAt,depthAt:this._depthAt,
zOrder:this._zOrder,slotRow:this._slotRow,prio:this._prio};
}


_useTables(t){
this._slotX=t.slotX;this._slotZ=t.slotZ;this._frontOffset=t.frontOffset;this._halfWidthAt=t.halfWidthAt;
this._depthAt=t.depthAt;this._zOrder=t.zOrder;this._slotRow=t.slotRow;this._prio=t.prio;
this._shooterL=-1;this._wantL=-1;
}


_buildWallTable(){
const cols=WALL.cols,sp=WALL.spacing,rp=WALL.rowPitch;
const col=[];
for(let c=0;c<cols;c++)col.push((c-(cols-1)/2)*sp);
col.sort((a,b)=>(Math.abs(a)-Math.abs(b))||(a-b));
const slotX=new Float32Array(CAP),slotZ=new Float32Array(CAP),row=new Int16Array(CAP);
const fo=new Float32Array(CAP+1),hwAt=new Float32Array(CAP+1),dAt=new Float32Array(CAP+1),zo=new Int32Array(CAP);
let maxAbsX=0;
for(let i=0;i<CAP;i++){
const r=(i/cols)|0;
slotX[i]=col[i%cols];slotZ[i]=r*rp;row[i]=r;zo[i]=i;
if(Math.abs(slotX[i])>maxAbsX)maxAbsX=Math.abs(slotX[i]);
hwAt[i+1]=maxAbsX;dAt[i+1]=slotZ[i];
}
this._wall={slotX,slotZ,frontOffset:fo,halfWidthAt:hwAt,depthAt:dAt,zOrder:zo,slotRow:row,prio:bitReversed(zo)};
}






get count(){return this._count;}

get visible(){return this._count<this._vmax?this._count:this._vmax;}

get drawn(){const L=this.logicalCount;return L<this._cap?L:this._cap;}

get x(){return this._s[S_X];}

get logicalCount(){return this._count<CAP?this._count:CAP;}
get halfWidth(){return this._halfWidthAt[this.logicalCount];}
get depth(){return this._depthAt[this.logicalCount];}

get centerZ(){return this._s[S_AZ]+this._depthAt[this.logicalCount]*0.5;}

get backZ(){return this._s[S_AZ]+this._depthAt[this.logicalCount];}

get formation(){return this._form===FORM_WALL?'wall':(this._rearOn?'chase':'run');}
get invulnerable(){return this._s[S_INV]>0;}
get armor(){return this._plates;}





step(dt){
const ctx=this._ctx;
if(this._syncCaps())this._requestSettle(0);
const L=this._count<CAP?this._count:CAP;



const wall=this._form===FORM_WALL;
const r=stepCore(this._s,dt,wall?0:ctx.input.targetX,this._laneLocked&&!wall,ctx.world.roadSpeed,this._settlePending,L,this._count,
this._frontOffset,this._halfWidthAt,this._depthAt,ctx.world,this._recList,this._recCount,this._rState,this._rSlot,
this._rx,this._rz,this._rSpawnT,this._rDeathT,this._slotX,this._slotZ,_tmpFree,this._rFx,this._rFz,this._rThrow);
const nFree=r&STEP_FREE_MASK;
for(let j=0;j<nFree;j++)this._freeRecord(_tmpFree[j]);
if((r&STEP_INVULN_ENDED)!==0){
_evInvuln.on=false;
ctx.events.emit('squad:invuln',_evInvuln);
}


if((r&STEP_SETTLE_DUE)!==0)this._settle();
}





render(alpha){
const ctx=this._ctx;

const st=ctx.state;
if(st&&(st.is('complete')||st.is('gameover')))this._s[S_COAST]+=ctx.time.dt;
if(this._past>=0&&this._rState[this._past]===REC_THROWN)this._rDeathT[this._past]-=ctx.time.unscaledDt-ctx.time.dt;else this._past=-1;


let rearZ=1e9,rearYaw=0;
if(this._rearOn&&this._form===FORM_RUN){
const L=this.logicalCount,tier=ctx.quality?ctx.quality.tier:'high',rows=CHASE.rearRows[tier]||CHASE.rearRows.low;
const perRow=Math.max(1,Math.floor(2*this._halfWidthAt[L]/SQUAD.slotSpacing)+1);
rearZ=this.backZ-Math.max(1,Math.min(Math.ceil(rows/perRow),Math.round(CHASE.rearDepth/SQUAD.rowPitch)))*SQUAD.rowPitch+0.05;
const u=(this._s[S_T]-this._rearT0)/REAR_EASE_S;
rearYaw=Math.PI*(u>=1?1:(u<=0?0:u*u*(3-2*u)));
}
if(this._rearOn||this._rearN>0)this._rearGait(rearZ);

for(let p=0;p<this.pools.length;p++){
const pool=this.pools[p];
writeInstances(this._s,alpha,this._instRec[p],pool.count,this._rState,this._rx,this._rz,this._rs,this._rCos,this._rSin,
this._rSpawnT,this._rDeathT,pool.mesh.instanceMatrix.array,pool.attrs.iState.array,rearZ,rearYaw,
this._rThrow,this._rFx,this._rFz,pool.attrs.iAnim.array);
pool.commit();
}
this._blobDiscs(this._blobFn&&!!ctx.quality&&!!ctx.quality.params&&ctx.quality.params.shadows===false);


if(this._label!==null){
if(this._form===FORM_WALL)this._label.setWorldPos(WALL.label[0],WALL.label[1],WALL.label[2]);
else this._label.setWorldPos(this._s[S_X],SQUAD.label.y+SQUAD.label.yPerSqrt*Math.sqrt(this.visible),SQUAD.label.z);
}
}


_blobDiscs(on){
if(!on&&this._blobCount===0)return;
const render=this._ctx.render,base=RENDER.blobShadow.slots.squad;
const list=this._recList,rState=this._rState,rx=this._rx,rz=this._rz,rs=this._rs,sx=this._s[S_X];
let k=0;
if(on){
for(let i=0;i<this._recCount;i++){
const rec=list[i];
if(rState[rec]===REC_ALIVE)render.blobShadowSlot(base+k++,sx+rx[rec],rz[rec],rs[rec]);
}
for(let i=0;i<this._recCount&&k<CAP;i++){
const rec=list[i],st=rState[rec];
if(st===REC_THROWN)render.blobShadowSlot(base+k++,this._rFx[rec],this._rFz[rec],rs[rec]);
else if(st!==REC_ALIVE)render.blobShadowSlot(base+k++,st===REC_DYING?rx[rec]:sx+rx[rec],rz[rec],rs[rec]);
}
}
for(let i=k;i<this._blobCount;i++)render.blobShadowSlot(base+i,0,0,0);
this._blobCount=k;
}









setCount(n,reason){
n=clamp(Math.round(n),0,SQUAD.countCap);
const prev=this._count;
this._count=n;
if(n>0)this._dead=false;
if(n>prev)this._spawnVisible(this._s[S_X],this.centerZ,reason!=='start',prev);
else if(n<prev)this._requestSettle(0);
this._emitCount(prev,reason);
if(n===0&&prev>0)this._emitDead();
}





addSoldiers(n,reason,originX=this._s[S_X],originZ=-2){
n=Math.round(n);
if(!(n>0)||this._dead)return;
const prev=this._count;
this._count=clamp(prev+n,0,SQUAD.countCap);
if(this._count===prev)return;
this._spawnVisible(originX,originZ,true,prev);
_evSpawn.count=this._count-prev;_evSpawn.x=originX;_evSpawn.z=originZ;
this._ctx.events.emit('squad:spawn',_evSpawn);
this._emitCount(prev,reason);
}










removeSoldiers(n,reason,x=this._s[S_X],z=this._s[S_AZ]){
n=Math.round(n);
this._felledN=0;
if(!(n>0)||this._count<=0)return;
if(this._s[S_INV]>0)return;
const events=this._ctx.events;
if(this._plates>0&&this._absorbs[reason]===true){
let a;
if(reason==='spit'){

a=GEAR.armor.costSpit<this._plates?GEAR.armor.costSpit:this._plates;
n=0;
}else{
a=n<this._plates?n:this._plates;
n-=a;
}
this._plates-=a;
_evArmor.plates=this._plates;_evArmor.delta=-a;
events.emit('armor:change',_evArmor);
if(n<=0)return;
}
if(n>this._count)n=this._count;
const prev=this._count;
const bodies=this._bodyRoom(prev-n),fly=THROWN.by.indexOf(reason)>=0?this._throwRoom():0;
const R=this._ctx.render;
let past=-1,out=n>=PAST.kills&&this._ctx.world.bossActive&&this._s[S_T]>=this._s[S_PAST]&&R&&R.camera&&!R.reducedMotion?-1:Infinity;
for(let k=0;k<n;k++){
this._count--;
const slot=k<bodies?this.nearestSoldierIndex(x,z):-1;
_evLoss.vx=0;_evLoss.vy=0;_evLoss.vz=0;
if(slot>=0){
const rec=this._slotRec[slot];
this._killRecord(rec,x,z);
if(k<fly){
this._throwRecord(rec,x,k);
const d=Math.abs(this._rx[rec]-this._s[S_X]);
if(d>out){out=d;past=rec;}
}else if(this._felledN<this._felled.length)this._felled[this._felledN++]=rec;
}else{_evLoss.x=x;_evLoss.z=z;}
_evLoss.count=this._count;_evLoss.cause=reason;
events.emit('squad:loss',_evLoss);
}
if(past>=0)this._throwPast(past,R.camera);
this._requestSettle(SQUAD.reflowDelay);
this._emitCount(prev,reason);
if(this._count===0)this._emitDead();
}












applyGate(op,value,originX,originZ){
if(this._dead){
_gateResult.before=0;_gateResult.after=0;
return _gateResult;
}
const before=this._count;
let after=before;
if(op==='+')after=before+value;
else if(op==='-')after=before-Math.abs(value);
else if(op==='x')after=before*value;
else if(op==='/'){if(value>0)after=Math.ceil(before/value);}
else if(op==='max')after=Math.min(before,value);
after=clamp(Math.round(after),1,SQUAD.countCap);
if(after>before)this.addSoldiers(after-before,'gate',originX,originZ);
else this.setCount(after,'gate');
this.setInvulnerable(SQUAD.invulnOnPass);
_gateResult.before=before;_gateResult.after=after;
return _gateResult;
}


setArmor(plates){
const next=clamp(Math.round(plates),0,GEAR.armor.platesCap);
const delta=next-this._plates;
this._plates=next;
_evArmor.plates=next;_evArmor.delta=delta;
this._ctx.events.emit('armor:change',_evArmor);
}


lockLane(laneX){
if(laneX===null||laneX===undefined||laneX!==laneX){this._laneLocked=false;this._s[S_LANE_X]=0;}
else{this._laneLocked=true;this._s[S_LANE_X]=laneX;}
}






setFormation(name,opts){
const wall=name==='wall';
if(!wall&&name!=='run'&&name!=='chase'){warnOnce('squad.formation.'+name,'squad.setFormation: unknown formation "'+name+'"');return;}
this._setRear(name==='chase');
if((this._form===FORM_WALL)===wall)return;
const o=opts||WALL;
const s=this._s;
const sx=wall?s[S_X]:0;
for(let i=0;i<this._recCount;i++){
const rec=this._recList[i];
if(this._rState[rec]!==REC_DYING&&this._rState[rec]!==REC_THROWN)this._rx[rec]+=sx;
this._rFx[rec]=this._rx[rec];this._rFz[rec]=this._rz[rec];
}
if(wall){s[S_X]=0;s[S_VX]=0;}
this._laneLocked=false;s[S_LANE_X]=0;
s[S_FT0]=s[S_T];
s[S_FDUR]=o.easeS>=0?o.easeS:WALL.easeS;
s[S_SY0]=s[S_SY];
s[S_SY1]=wall?(o.stepY>=0?o.stepY:WALL.stepY):0;
s[S_AZ]=wall?WALL.frontZ:0;
if(!(s[S_FDUR]>0)){s[S_FDUR]=0;s[S_SY]=s[S_SY1];}
this._form=wall?FORM_WALL:FORM_RUN;
this._useTables(wall?this._wall:this._run);
this._syncShooters();
this._requestSettle(0);
}


_setRear(on){
if(on===this._rearOn)return;
this._rearOn=on;
this._rearT0=this._s[S_T];
if(!on)this._rearGait(1e9);
}


_rearGait(rearZ){
const list=this._recList,rState=this._rState,rz=this._rz,flag=this._rRear;
let n=0;
for(let i=0;i<this._recCount;i++){
const rec=list[i];
const want=rState[rec]===REC_ALIVE&&rz[rec]>=rearZ?1:0;
if(want!==flag[rec]&&rState[rec]===REC_ALIVE){flag[rec]=want;this.pools[this._rPool[rec]].setSpeed(this._rInst[rec],want?-1:1);}
n+=flag[rec];
}
this._rearN=n;
}





setInvulnerable(seconds){
const was=this._s[S_INV]>0;
if(!(seconds>0))this._s[S_INV]=0;
else if(seconds>this._s[S_INV])this._s[S_INV]=seconds;
const on=this._s[S_INV]>0;
const w=this._ctx.world;
if(w)w.invulnerable=on;
if(on!==was){_evInvuln.on=on;this._ctx.events.emit('squad:invuln',_evInvuln);}
}






shooterPosition(k,out){
const mo=FIRE.muzzleOffset;
if(k>=0&&k<this._shooterCount){
const s=this._shooterSlots[k];
const z=this._slotZ[s]-this._frontOffset[this.logicalCount]+this._s[S_AZ];
out.set(this._s[S_X]+this._slotX[s]+mo[0],z<=this._s[S_SZ]?mo[1]+this._s[S_SY]:mo[1],z+mo[2]);
return out;
}
out.set(this._s[S_X]+mo[0],mo[1],mo[2]);
return out;
}


shootersX(n,out){
const m=FIRE.muzzleOffset[0],sx=this._s[S_X],slots=this._shooterSlots,X=this._slotX,sc=this._shooterCount;
for(let k=0;k<n;k++)out[k]=(k<sc?sx+X[slots[k]]+m:sx+m)-m;
}


slotWorld(i,out){
const s=i<0?0:(i>=CAP?CAP-1:i|0);
out.set(this._s[S_X]+this._slotX[s],0,this._slotZ[s]-this._frontOffset[this.logicalCount]+this._s[S_AZ]);
return out;
}


nearestSoldierIndex(x,z){
const lx=x-this._s[S_X];
const rState=this._rState,rx=this._rx,rz=this._rz,rSlot=this._rSlot,list=this._recList;
let best=-1,bestD=Infinity;
for(let i=0;i<this._recCount;i++){
const rec=list[i];
if(rState[rec]!==REC_ALIVE)continue;
const dx=rx[rec]-lx,dz=rz[rec]-z;
const d=dx*dx+dz*dz;
const s=rSlot[rec];
if(d<bestD-1e-6||(d<bestD+1e-6&&s>best)){bestD=d;best=s;}
}
return best;
}


intersectsCircle(x,z,r){
const L=this.logicalCount;
if(L<=0)return false;
const hw=this._halfWidthAt[L]+r;
const az=this._s[S_AZ];
return x>=this._s[S_X]-hw&&x<=this._s[S_X]+hw&&z>=az-r&&z<=az+this._depthAt[L]+r;
}


bounds(out){
const L=this.logicalCount;
const hw=this._halfWidthAt[L];
out.minX=this._s[S_X]-hw;out.maxX=this._s[S_X]+hw;out.minZ=this._s[S_AZ];out.maxZ=this._s[S_AZ]+this._depthAt[L];
return out;
}


setFireVisual(k){
if(k<0||k>=this._shooterCount)return;
const rec=this._slotRec[this._shooterSlots[k]];
if(rec>=0&&this._rState[rec]===REC_ALIVE)this.pools[this._rPool[rec]].setFire(this._rInst[rec],this._uTime.value);
}





_emitCount(prev,reason){
this._syncShooters();
_evCount.count=this._count;_evCount.prev=prev;_evCount.delta=this._count-prev;_evCount.reason=reason;
this._ctx.events.emit('squad:count',_evCount);
}

_emitDead(){
const ctx=this._ctx;
this._dead=true;
const dist=ctx.world?ctx.world.distance:0;
const len=ctx.run&&ctx.run.length>0?ctx.run.length:0;
_evDead.distance=dist;
_evDead.fraction=len>0?clamp(dist/len,0,1):0;
ctx.events.emit('squad:dead',_evDead);
}





_requestSettle(delay){
const at=this._s[S_T]+delay;
if(!this._settlePending||at<this._s[S_SETTLE_AT])this._s[S_SETTLE_AT]=at;
this._settlePending=true;
}

_settle(){
this._settlePending=false;
const L=this.logicalCount;
const nv=this._relocate(this._frontOffset[L],true);


if(nv>0){
const rearZ=this._s[S_AZ]+this._depthAt[L]+SQUAD.rowPitch;
for(let j=0;j<nv;j++){
const v=_tmpVacant[j];
const spawnT=this._s[S_T]+(j<SQUAD.spawnAnim.maxVisible?j*SQUAD.spawnAnim.stagger:0);
this._spawnRecord(v,this._slotX[v],rearZ,spawnT,true);
}
}
}






_relocate(fo,dissolve){
this._syncWant();
const want=this._want,slotRec=this._slotRec,slotX=this._slotX,slotZ=this._slotZ,rx=this._rx,rz=this._rz,rSlot=this._rSlot;
fo-=this._s[S_AZ];
let nv=0;
for(let s=0;s<CAP;s++)if(want[s]!==0&&slotRec[s]<0)_tmpVacant[nv++]=s;
let nd=0;
for(let s=CAP-1;s>=0;s--)if(want[s]===0&&slotRec[s]>=0)_tmpDisplaced[nd++]=s;
const per=Math.max(SQUAD.dissolvePer100ms,Math.ceil((nd-nv)*DISSOLVE_WINDOW/SQUAD.dissolveWithin));
let dissolveK=0;
for(let i=0;i<nd;i++){
const s=_tmpDisplaced[i];
const rec=slotRec[s];
if(nv>0){
const px=rx[rec],pz=rz[rec];
let best=0,bestD=Infinity;
for(let j=0;j<nv;j++){
const v=_tmpVacant[j];
const dx=slotX[v]-px,dz=slotZ[v]-fo-pz;
const dd=dx*dx+dz*dz;
if(dd<bestD){bestD=dd;best=j;}
}
const v=_tmpVacant[best];
_tmpVacant[best]=_tmpVacant[--nv];
slotRec[s]=-1;slotRec[v]=rec;rSlot[rec]=v;
}else if(dissolve){
this._dissolveRecord(rec,this._s[S_T]+Math.floor(dissolveK/per)*DISSOLVE_WINDOW,slotZ[s]-fo);
dissolveK++;
}
}
for(let s=0;s<CAP;s++)if(want[s]!==0&&slotRec[s]>=0)this._setModel(slotRec[s],want[s]-1);
return nv;
}







_spawnVisible(ox,oz,fromOrigin,prev){
const L=this.logicalCount,T=this._s[S_T],fo=this._frontOffset[L]-this._s[S_AZ];
const foPrev=prev>0&&prev<L?this._frontOffset[prev]-this._s[S_AZ]:fo;
const maxVis=SQUAD.spawnAnim.maxVisible,stagger=SQUAD.spawnAnim.stagger;
let k=Math.min(0,maxVis-this._relocate(this._frontOffset[L],false));
const want=this._want,slotRec=this._slotRec,slotX=this._slotX,slotZ=this._slotZ;
const rng=this._ctx.rngFx;
const lox=ox-this._s[S_X];
for(let s=0;s<CAP;s++){
if(want[s]===0||slotRec[s]>=0)continue;
let lx=slotX[s],lz=slotZ[s]-(k<0?foPrev:fo);
if(k>=0&&fromOrigin){
lx=lox+(rng.next()*2-1)*BURST_JITTER;
lz=oz+(rng.next()*2-1)*BURST_JITTER;
}
this._spawnRecord(s,lx,lz,k<0?T-SQUAD.spawnAnim.time:T+k*stagger,k>=0);
k++;
}
}


_syncShooters(){
const L=this.logicalCount;
if(L===this._shooterL)return;
this._shooterL=L;
const n=L<FIRE.shooters?L:FIRE.shooters;
const zo=this._zOrder,out=this._shooterSlots;
let c=0;
for(let i=0;i<CAP&&c<n;i++){const s=zo[i];if(s<L)out[c++]=s;}
this._shooterCount=c;
}


_syncCaps(){
const q=this._ctx.quality,p=q?q.params:null;
if(!p)return false;
const cap=Math.max(p.vmax,Math.min(p.drawn,q.squadFill));
if(p.vmax===this._vmax&&cap===this._cap)return false;
this._vmax=p.vmax;this._cap=cap;
return true;
}





_syncWant(){
const L=this.logicalCount,D=this.drawn,V=this._vmax;
if(L===this._wantL&&D===this._wantD&&V===this._wantV)return;
this._wantL=L;this._wantD=D;this._wantV=V;
this._syncShooters();
const want=this._want,zo=this._zOrder;
want.fill(0);
if(D>=L)want.fill(DETAILED,0,L);
else this._thinOut(L,D);
for(let i=CAP-1,n=0;i>=0;i--)if(want[zo[i]]!==0&&++n>V)want[zo[i]]=LIGHT;
}





_thinOut(L,D){
const want=this._want,zo=this._zOrder,x=this._slotX,row=this._slotRow,pr=this._prio;
let n=this._shooterCount;
for(let k=0;k<n;k++)want[this._shooterSlots[k]]=1;
let nl=0,nr=0,r=-1e9,lo=-1,hi=-1,xl=0,xr=0;
for(let i=0;i<=CAP;i++){
const s=i<CAP?zo[i]:-1;
if(s>=L)continue;
if(s<0||row[s]!==r){
if(lo>=0){
if(want[lo]===0)_edgeL[nl++]=lo;
if(want[hi]===0&&hi!==lo)_edgeR[nr++]=hi;
if(x[lo]<xl)xl=x[lo];
if(x[hi]>xr)xr=x[hi];
}
if(s<0)break;
r=row[s];lo=hi=s;
}else{if(x[s]<x[lo])lo=s;if(x[s]>x[hi])hi=s;}
}
let e=Math.floor((D-n)/6);
if(e>EDGE_MAX)e=EDGE_MAX;
n+=pickEnds(_edgeL,nl,x,-xl-1e-3,-1,e,want)+pickEnds(_edgeR,nr,x,xr-1e-3,1,e,want);
for(let i=0;i<CAP&&n<D;i++){const s=pr[i];if(s<L&&want[s]===0){want[s]=1;n++;}}
}





_resetRecordPool(){
this._recCount=0;
this._freeCount=REC;
for(let i=0;i<REC;i++)this._freeRec[i]=REC-1-i;
}


_allocRecord(p){
if(this._freeCount===0)this._reclaim();
const rec=this._freeRec[--this._freeCount],ii=this.pools[p].alloc();
this._rPool[rec]=p;this._rInst[rec]=ii;this._instRec[p][ii]=rec;
this._recPos[rec]=this._recCount;this._recList[this._recCount++]=rec;
return rec;
}

_freeRecord(rec){
const slot=this._rSlot[rec];
if(slot>=0){if(this._slotRec[slot]===rec)this._slotRec[slot]=-1;this._rSlot[rec]=-1;}
const p=this._recPos[rec],last=--this._recCount;
const moved=this._recList[last];
this._recList[p]=moved;this._recPos[moved]=p;
this._rState[rec]=REC_FREE;
this._freeRec[this._freeCount++]=rec;
this.pools[this._rPool[rec]].free(this._rInst[rec]);
this._rInst[rec]=-1;
}


_sightLeft(rec){
const st=this._rState[rec];
return this._rDeathT[rec]-this._s[S_T]+(st===REC_DYING?DEATH_TOTAL
:(st===REC_THROWN?this._rThrow[rec*H_COUNT+H_END]+THROWN.restS+SQUAD.death.sink:DISSOLVE_SECONDS));
}


_reclaim(){
let best=-1,bestT=Infinity;
for(let i=0;i<this._recCount;i++){
const rec=this._recList[i];
if(this._rState[rec]===REC_ALIVE)continue;
const left=this._sightLeft(rec);
if(left<bestT){bestT=left;best=rec;}
}
this._freeRecord(best);
}


_bodyRoom(count){
let n=REC-Math.min(count,this._cap);
for(let i=0;i<this._recCount;i++){
const rec=this._recList[i];
if(this._rState[rec]!==REC_ALIVE&&this._sightLeft(rec)>0)n--;
}
return n;
}


_spawnRecord(slot,lx,lz,spawnT,animated){
const rec=this._allocRecord(this._want[slot]-1);
const rng=this._ctx.rngFx;
this._rState[rec]=REC_ALIVE;
this._rSlot[rec]=slot;this._slotRec[slot]=rec;
this._rx[rec]=lx;this._rz[rec]=lz;
this._rFx[rec]=lx;this._rFz[rec]=lz;
this._rs[rec]=animated?0:1;
this._rSpawnT[rec]=spawnT;
this._rDeathT[rec]=0;
this._rRear[rec]=0;
const pool=this.pools[this._rPool[rec]],ii=this._rInst[rec];
pool.setPhase(ii,rng.next());
this._setYaw(rec,(rng.next()*2-1)*YAW_JITTER);
const t=1+(rng.next()*2-1)*TINT_JITTER;
pool.setTint(ii,t,t,t);
}

_setYaw(rec,yaw){this._rCos[rec]=Math.cos(yaw);this._rSin[rec]=Math.sin(yaw);}


_setModel(rec,p){
const from=this._rPool[rec];
if(from===p)return;
const ii=this.pools[from].moveTo(this._rInst[rec],this.pools[p]);
this._rPool[rec]=p;this._rInst[rec]=ii;this._instRec[p][ii]=rec;
}


_killRecord(rec,ax,az){
const slot=this._rSlot[rec];
if(slot>=0){this._slotRec[slot]=-1;this._rSlot[rec]=-1;}
const wx=this._s[S_X]+this._rx[rec],wz=this._rz[rec];
this._rx[rec]=wx;this._rz[rec]=wz;
const dx=ax-wx,dz=az-wz;
this._setYaw(rec,(dx*dx+dz*dz)>1e-6?Math.atan2(-dx,-dz):0);
this._rState[rec]=REC_DYING;
this._rDeathT[rec]=this._s[S_T];
const pool=this.pools[this._rPool[rec]],ii=this._rInst[rec];
pool.setSpeed(ii,-THROWN.limbs);
pool.setHit(ii,this._uTime.value);
_evLoss.x=wx;_evLoss.z=wz;
}


_throwRoom(){
let n=THROWN.max;
for(let i=0;i<this._recCount;i++){
const rec=this._recList[i];
if(this._rState[rec]===REC_THROWN&&this._s[S_T]-this._rDeathT[rec]<this._rThrow[rec*H_COUNT+H_LAND])n--;
}
return n;
}






_throwRecord(rec,ax,k){
const s=this._s,w=this._ctx.world,rng=this._ctx.rngFx,H=this._rThrow,h=rec*H_COUNT,g=THROWN.gravity;
const wx=this._rx[rec],wz=this._rz[rec],sx=s[S_X],clear=w.squadHalfWidth+THROWN.beside;
let side=wx+(k&1?0.3:-0.3)<ax?-1:1;
if(side*sx>Math.max(0,THROWN.out[1]-clear))side=-side;
const m=_flown[side<0?0:1]++&1023,a=(m*0.2336+0.13)%1,b=(m*0.7682+0.66)%1;
const out=lerp(w.bossActive?THROWN.out[0]:clear,THROWN.out[1]-side*sx,a);
const tz=out<clear?s[S_AZ]-lerp(THROWN.front[0],THROWN.front[1],b):0.4*wz-2*b;
const vy=lerp(THROWN.up[0],THROWN.up[1],b);
const land=(vy+Math.sqrt(vy*vy+2*g*(this._stepUnder(wz)+BODY_MID-BODY_LIE)))/g;
H[h+H_VX]=(sx+side*out-wx)/land;H[h+H_VY]=vy;H[h+H_VZ]=(tz-wz)/land;
H[h+H_LAND]=land;
H[h+H_END]=land+2*THROWN.bounce*(g*land-vy)/g;
const back=k&1;
H[h+H_LEAN]=back?HALF_PI:-HALF_PI;
H[h+H_TURN]=(rng.next()<0.5?-1:1)*Math.PI*THROWN.turn*(1+rng.next());
H[h+H_Y]=BODY_LIE;
this._setYaw(rec,back*Math.PI+rng.next()-0.5);
this._setModel(rec,0);
const tint=this.pools[0].attrs.iState.array,o=this._rInst[rec]*4;
for(let i=1;i<4;i++)tint[o+i]*=THROWN.tint;
this._rState[rec]=REC_THROWN;
this._rDeathT[rec]+=k*THROWN.gap;
_evLoss.vx=H[h+H_VX];_evLoss.vy=vy;_evLoss.vz=H[h+H_VZ];_evLoss.wait=k*THROWN.gap;
}


_stepUnder(z){return z<=this._s[S_SZ]?this._s[S_SY]:0;}


_throwPast(rec,cam){
const H=this._rThrow,h=rec*H_COUNT,e=cam.matrixWorld.elements,d=PAST.near,y=BODY_MID+this._stepUnder(this._rz[rec]);
const x=(this._rx[rec]<e[12]?-1:1)*(d*cam.aspect*Math.tan(cam.fov*DEG2RAD/2)+PAST.side);
H[h+H_VX]=e[12]+x*e[0]-d*e[8]-this._rx[rec];
H[h+H_VY]=e[13]+x*e[1]-d*e[9]-y;
H[h+H_VZ]=e[14]+x*e[2]-d*e[10]-this._rz[rec];
H[h+H_LAND]=PAST.s;H[h+H_END]=PAST.s-THROWN.restS-SQUAD.death.sink;
H[h+H_LEAN]=0.45;H[h+H_TURN]=x<0?0.7:-0.7;H[h+H_Y]=y;
this._setYaw(rec,Math.PI);
this._rDeathT[rec]=this._s[S_T];
this._s[S_PAST]=this._s[S_T]+PAST.every;this.pastSide=x<0?-1:1;this._past=rec;
}


_throwFelled(x){
const room=this._throwRoom();
for(let i=0;i<this._felledN&&i<room;i++)this._throwRecord(this._felled[i],x,i);
this._felledN=0;
}





_dissolveRecord(rec,startT,z){
const slot=this._rSlot[rec];
if(slot>=0){this._slotRec[slot]=-1;this._rSlot[rec]=-1;}
this._rState[rec]=REC_DISSOLVE;
this._rDeathT[rec]=startT;
this._rFz[rec]=z;
}

}
