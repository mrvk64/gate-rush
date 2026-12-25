/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */




































import{
BufferGeometry,BufferAttribute as Y,Mesh as Z,Group,MeshStandardMaterial,InstancedBufferGeometry,InstancedBufferAttribute as ed,
PlaneGeometry,ShaderMaterial,Color as eu,Vector3,DynamicDrawUsage as G,DoubleSide,
}from'three';
import{Rng,mulberry32,clamp as j,warnOnce,holdHpScale,holdLiveScale,holdLiveHp,holdBossHp,holdFocusRate}from'./util.js';
import{HORDE as r,HORDE_GEN as B,CROWD,FIRE as U,LEVELS,ZOMBIES,WEAPONS as i,TROOPS,JUICE as eh,STRINGS as N,PALETTE,districtForLevel}from'./data.js';




const e=r.field,w=r.wall,p=r.kits,O=r.fire,M=r.boss,d=r.supply;
const a=r.airstrike,l=r.spit,g=r.bruteSwing,HL=r.lessons,_=r.hud,H=r.marks;
const t=e.sections;
const o=ZOMBIES.common.types;
const eH=o.indexOf('runner'),E=o.indexOf('brute'),T=o.indexOf('spitter');
const W_=0,R_=1,C_=2,B_=3,S_=4;
const em=[B.baseHp.walker,B.baseHp.runner,B.baseHp.crawler,B.baseHp.brute,B.baseHp.spitter];
const eM=17;
const eF=0x51ED;
const eP=1e6;
const eG=0.6180339887;
const eV=0.5;
const eY=e.wallZ-w.pileZone;
const u=CROWD.radius;
const eB=r.runner.retargetZ;
const ee=e.wallZ-u,eW=ee-w.slotReach;
const eq=0,F=1,W=2,m=3,et=4;
const eK=['idle','stop','hold','won','lost'];
const b=U.shooters;
const eX=['','lane','repair','crate'];
const eJ=['intact','damaged','critical','breached'];
const eQ=['','repair','gap','rebuild','nokits','busy'];
const ea=0,ef=1,ep=2,en=3,er=4,ei=5;

const eZ=0.4;


function D(x){const a=Math.floor((x+e.wallHalf)/e.segW);return a<0?0:(a>=t?t-1:a);}

function V(i){return-e.wallHalf+e.segW*(i+0.5);}

function ez(t){return t==='flankL'||t==='sweepLR'?-1:(t==='flankR'||t==='sweepRL'?1:0);}

function A(i){let a=Math.imul(i^0x9E3779B9,0x85EBCA6B);a^=a>>>13;a=Math.imul(a,0xC2B2AE35);a^=a>>>16;return(a>>>0)/4294967296;}




const v={level:0,eHold:0,kits:0,cap:0,assistK:0,surges:0,variant:'',boss:'',firstMeet:false,eased:false};
const c={i:0,n:0,pattern:'',side:0,double:false,eased:false,source:''};
const es={i:0,hp:-0,state:''};
const eo={i:0,x:-0,z:-0};
const P={i:0,kits:0,rebuild:false,x:-0,z:-0};
const I={kits:0,cap:0,delta:0,source:''};
const K={i:0,x:-0,z:-0,kind:'',kits:0};
const eg={x:-0,z:-0};
const ec={x:-0,z:-0,staggers:0};
const ev={level:0};
const L={left:0,alive:0,queued:0};
const eE={left:0};
const eT={level:0};
const X={won:false,cause:'',kills:0,survivors:0};
const y={variant:'segments',segments:3,filled:-0,endIcon:'skull',label:'',boss:false};
const x={on:false,text:'',value:0};
const e$=[0,1,2,3].map((p)=>({id:p,x:-0,y:-0,state:'',label:''}));
const ey={list:[],n:0};
const k={on:false,icon:'kit',badge:0,disabled:false,label:''};
const h={text:'',kicker:'',color:0,seconds:-0};
const S={id:'',icon:'',text:'',seconds:-0,x:-0,y:-0};
const eA={key:''};
const R={id:'hold_roar',on:false,gain:-0};
const C={mode:'hold',restart:false,swell:false};
const n={kind:'',x:-0,y:-0,z:-0,n:0};
const s={kind:'',x:-0,z:-0,size:-0,seconds:-0,color:0,top:false,id:-1};
const Q={hold:-0,until:null,priority:false,event:-1};
const eN={walker:1,runner:1,crawler:1,brute:1,spitter:1};
const J={id:'',archetype:'hulk',hp:1,capHp:1,minionHp:eN,x:0,z:-0};
const f=new Vector3();
const q={x:-0,y:-0};
const eb={x:-0,z:-0,n:0};




const e_=`
attribute vec4 aPos;
attribute vec4 aSize;
attribute vec4 aCol;
uniform float uTime;
varying vec2 vUv;
varying vec4 vCol;
varying vec4 vSize;
varying float vKind;
void main() {
vUv = position.xy * 2.0;
vCol = aCol; vSize = aSize; vKind = aPos.w;
vec3 p = aPos.xyz;
if (aPos.w < 0.5) {

vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
p += right * (position.x * 2.0 * aSize.x) + up * (position.y * 2.0 * aSize.y);
} else {
p += vec3(position.x * 2.0 * aSize.x, 0.0, -position.y * 2.0 * aSize.y);
}
gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const te=`
uniform float uTime;
varying vec2 vUv;
varying vec4 vCol;
varying vec4 vSize;
varying float vKind;
void main() {
float a = vCol.a;
vec3 c = vCol.rgb;
if (vKind < 0.5) {

float fx = vUv.x * 0.5 + 0.5;
float edge = step(0.86, max(abs(vUv.x) * (1.0 + 0.02 / max(vSize.x, 0.01)), abs(vUv.y)));
float fill = step(fx, vSize.z);
float pulse = 1.0 + vSize.w * 0.6 * (0.5 + 0.5 * sin(uTime * 12.566));
c = mix(vec3(0.04), c * pulse, fill * (1.0 - edge));
a *= mix(0.78, 1.0, fill);
} else if (vKind < 1.5) {

float side = 1.0 - smoothstep(0.55, 1.0, abs(vUv.x));
float along = vUv.y * vSize.y;
float chev = step(0.5, fract(along * 0.6 - abs(vUv.x) * 0.5 - uTime * 0.8));
float fade = smoothstep(-1.0, -0.6, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y));
a *= side * fade * (0.55 + 0.45 * chev) * (0.45 + 0.55 * vSize.w);
c *= 1.0 + vSize.w * 0.8;
} else if (vKind < 2.5) {

float r = length(vUv);
float ring = smoothstep(0.72, 0.8, r) * (1.0 - smoothstep(0.92, 1.0, r));
float ang = atan(vUv.x, vUv.y) / 6.2831853 + 0.5;
float arc = step(ang, vSize.z) * smoothstep(0.55, 0.62, r) * (1.0 - smoothstep(0.7, 0.76, r));
a *= max(ring * (0.6 + 0.4 * sin(uTime * 6.0)), arc);
} else {

float d = min(abs(vUv.x - vUv.y), abs(vUv.x + vUv.y));
a *= (1.0 - smoothstep(0.12, 0.2, d)) * step(max(abs(vUv.x), abs(vUv.y)), 0.9);
}
if (a < 0.01) discard;
gl_FragColor = vec4(c, a);
}`;
const el=16;
const tt=0,ta=1,tn=2,tr=3;
const eR=[H.ok,H.warn,H.bad,H.lane,H.crate],ew=2,ti=3,ts=4;




const ek=0,$=1,eI=2,eS=3,z=4,to=5,eO=6,eC=7,eL=8,ex=9,ej=10;
const tc=0x8C8A84,eD=0x7A5A34,eU=0xE8E2D0,tl=0xF0762A;


class BoxBuilder{
constructor(){this.pos=[];this.nor=[];this.idx=[];this.slot=[];this.shade=[];this.pieces=[];}

box(x,$,f,A,y,d,w,E,z,b,r,i,l,t){
const c=this.pos.length/3;
const C=Math.cos(w||0),T=Math.sin(w||0),p=Math.cos(E||0),g=Math.sin(E||0);
const k=Math.cos(z||0),m=Math.sin(z||0);
const e=(z,o,t,n)=>{
let i=z*k-o*m,r=z*m+o*k,s=t;
const x=r*p-s*g,e=r*g+s*p;r=x;s=e;
const c=i*C+s*T,a=-i*T+s*C;i=c;s=a;
n[0]=i;n[1]=r;n[2]=s;
};
const u=A/2,s=y/2,h=d/2,v=[0,0,0],n=[0,0,0];
const o=[[[1,0,0],[[u,-s,h],[u,-s,-h],[u,s,-h],[u,s,h]]],
[[-1,0,0],[[-u,-s,-h],[-u,-s,h],[-u,s,h],[-u,s,-h]]],
[[0,1,0],[[-u,s,h],[u,s,h],[u,s,-h],[-u,s,-h]]],
[[0,-1,0],[[-u,-s,-h],[u,-s,-h],[u,-s,h],[-u,-s,h]]],
[[0,0,1],[[-u,-s,h],[u,-s,h],[u,s,h],[-u,s,h]]],
[[0,0,-1],[[u,-s,-h],[-u,-s,-h],[-u,s,-h],[u,s,-h]]]];
for(let k=0;k<6;k++){
const u=o[k][0],c=o[k][1],s=this.pos.length/3;
e(u[0],u[1],u[2],n);

const a=r*(u[1]>0.5?1.08:(u[1]<-0.5?0.6:1));
for(let k=0;k<4;k++){
e(c[k][0],c[k][1],c[k][2],v);
this.pos.push(x+v[0],$+v[1],f+v[2]);this.nor.push(n[0],n[1],n[2]);
this.slot.push(b);this.shade.push(a);
}
this.idx.push(s,s+1,s+2,s,s+2,s+3);
}
const a={start:c,count:24,cx:x,cy:$,cz:f,sec:i===undefined?-1:i,thr:l||0,fallen:!!t};
this.pieces.push(a);
return a;
}
}




export class HoldSystem{
constructor(t){

this.ctx=t;this.active=false;this.programsReady=false;this.botView=null;
this._state=eq;this._t=0.5;this._t=0;this._stopT=0.5;this._stopT=0;
this._built=false;this._prep=null;this._prepRun=null;this._group=null;this._armed=false;this._anchorD=0.5;this._anchorD=0;
this._dtTick=0.5;this._dtTick=1/30;this._laneAcc=0.5;this._laneAcc=0;
}


init(){
const a=this.ctx;
this._rng=new Rng(1);


this._hp=new Float32Array(t);this._repLeft=new Float32Array(t);this._cool=new Float32Array(t);
this._climbT=new Float32Array(t);this._tok=new Float32Array(t);this._breachT=new Float32Array(t);
this._claw=new Int32Array(t);this._clawPrev=new Int32Array(t);this._clawNew=new Int32Array(t);
this._pile=new Int32Array(t);this._gapN=new Int32Array(t);this._gapClear=new Float32Array(t);
this._contact=new Float32Array(t);this._clawBeg=new Int32Array(t);this._press=new Uint8Array(t);
this._secState=new Int8Array(t);this._secLevel=new Int8Array(t);
this._spitCol=new Int32Array(8);

this._focus=new Float32Array(b);this._accBoss=new Float32Array(b);
this._shD=new Float64Array(b);this._shX=new Float32Array(b);this._shIn=new Uint8Array(b);
this._colWalk=new Float32Array(b);this._shList=new Uint8Array(b);
this._ringN=Math.max(1,Math.round((LEVELS.curve.assist.windowS||3)/(1/60)));
this._ring=new Float32Array(this._ringN);

this._eased=new Uint8Array(4);this._easedBy=new Uint8Array(4);this._winCounted=new Uint8Array(4);this._surgeSeen=new Uint8Array(4);

this._cap=0;this._n=0;this._ptr=0;this._minions=0;
this._sT=null;this._sType=null;this._sX=null;this._sTx=null;this._sS=null;this._ord=null;

this._sup=[0,1].map(()=>({t:0.5,x:0.5,seen:0.5,state:0,idx:0,landT:0.5,mesh:null,chute:null}));
for(const s of this._sup){s.t=0;s.x=0;s.seen=0;s.landT=0;}
this._air={on:false,t:0.5,x:0.5,done:0,dmg:0.5};this._air.t=0;this._air.x=0;this._air.dmg=0;
this._reset();

const c=this;
this._policy={
pierce:O.pierce,tracerY:O.tracerY,crowdOnly:true,
weaponAdd:r.weapons.add,
rate(i){return c._rate(i);},
shot(j,s){return c._shot(j,s);},
weaponFrame(s,t){return c._weaponFrame(s,t);},
};
this._placement={flameRange:r.troops.flameReach,reachZ:e.rangeZ,lean:true,place(t,s){return c._place(t,s);}};
this._rules={
reachZ:e.frontZ-u,spitZ:l.holdZ-l.spread,
begin(i){c._rBegin(i);},end(i){c._rEnd(i);},
onWall(i){c._rWall(i);},onHold(i){c._rHold(i);},onBreach(i){c._rBreach(i);},
onReach(i){c._rReach(i);},spitHold(i){c._rSpit(i);},
};
this._bossOpts={
holdZ:M.holdZ,enrageS:M.enrageS,attacks:true,debut:false,chew:M.chewMin,
pickSection(s,t){return c._bossTarget(s,t);},
onWindup(a,s,z){c._bossWindup(a,s,z);},
segmentAttack(a,s,x,z){c._bossAttack(a,s,x,z);},
onStagger(x,z){c._bossStagger(x,z);},
breakSection(s,t){return c._bossBreak(s,t);},
spawnBurst(a,n,x,z){c._bossBurst(a,n,x,z);},
pushCrowd(i,s,t){const n=c.ctx.crowd;if(n&&n.active)n.pushCircle(i,s,t);},
};
this.botView={
t:0.5,active:false,state:'',sections:new Float32Array(t),gapClear:new Uint8Array(t),cool:new Float32Array(t),
repairing:new Float32Array(t),kits:0,kitsCap:0,laneX:0.5,laneTarget:0.5,focusLevel:0,surgeIndex:0,surges:0,
surgeAt:new Float32Array(4),nextSurgeAt:0.5,alive:0,waiting:0,queued:0,worstSection:0,
threat:new Float32Array(t),near:0.5,dps:0.5,overrunT:0.5,
boss:{spawned:false,alive:false,x:0.5,z:0.5,hp:0.5,maxHp:0.5,windup:-0.5,twin:false,x2:0.5,z2:0.5,alive2:false,windup2:-0.5,
enraged:false,inRange:false,shield:false,arrived:false,arrivedAt:-0.5,enrageS:0.5},
supply:[{live:false,x:0.5,seen:0.5},{live:false,x:0.5,seen:0.5}],
eased:new Uint8Array(4),holdActions:0,holdSurgeWindows:0,stored:0,holdSeed:0,C:0,C0:0,eHold:0,staggers:0,
};

const s=a.events;
if(s){
s.on('ui:anchorTap',(s)=>{if(s&&s.id>=0)this._tapQ|=1<<(s.id&3);});
s.on('ui:action',()=>{this._actionQ++;});
s.on('boss:dead',()=>this._onBossDead());
s.on('squad:dead',()=>this._onSquadDead());
s.on('level:start',(s)=>this._onLevelStart(s));
}
return this;
}


_reset(){
this._state=eq;this._t=0;this._stopT=0;this._spec=null;
this._hp.fill(w.segHp);this._repLeft.fill(0);this._cool.fill(0);this._climbT.fill(0);this._tok.fill(0);this._breachT.fill(0);
this._claw.fill(0);this._clawPrev.fill(0);this._clawNew.fill(0);this._pile.fill(0);this._gapN.fill(0);this._gapClear.fill(0);
this._contact.fill(0);this._clawBeg.fill(0);this._press.fill(0);
this._secState.fill(0);this._secLevel.fill(-1);this._spitCol.fill(-1);
this._focus.fill(0);this._accBoss.fill(0);this._shIn.fill(0);this._colWalk.fill(0);
this._nSh=0;this._nIn=0;this._laneAcc=0;this._inNext=0;this._outNext=0;
this._ring.fill(0);this._ringI=0;this._ringSum=0;this._lastTarget=0;
this._eased.fill(0);this._easedBy.fill(0);this._winCounted.fill(0);this._surgeSeen.fill(0);this._surgeAt=1;
this._n=0;this._ptr=0;this._minions=0;
this._kits=0;this._kitsCap=p.cap;this._everBreached=false;this._overrunT=0;this._overrunSec=-1;
this._lastRepairT=-1e9;this._lastSupplyT=-1e9;this._holdActions=0;this._holdSurgeWindows=0;this._apcSide=0;this._scaleCut=false;
this._staggers=0;this._bossSpawned=false;this._bossHp=0;this._survivors=0;this._C0=0;this._hzShop=1;this._hpLive=1;
this._countMult=1;this._threat=1;this._firstMeet=false;this._runDecisions=0;this._assistK=0;this._eHold=1;
this._holdSeed=0;this._cause='';this._ended=false;this._kills0=0;
this._tapQ=0;this._actionQ=0;this._actionSeq=-1;
this._presses=0;this._busyT=-1e9;this._bossR=O.bossR;
this._hudAcc=0;this._focusLevel=0;this._lastLeft=-1;this._lastKitsShown=-1;this._loopAcc=0;
this._lessonSlow=false;this._lessonSweep=false;this._sweepM=0;this._focusSeen=false;this._flankSeen=false;
this._repairSeen=false;this._windupSeen=false;this._bruteSeen=false;this._bruteNear=false;this._climbSeen=false;
this._breachSeen=false;this._supplySeen=false;
this._air.on=false;this._air.t=0;this._air.done=0;this._air.dmg=0;
for(const s of this._sup){s.state=0;s.seen=0;}
}






prepare(){
if(this._prep)return this._prep;
const r=this.ctx.render;
if(!r||!r.scene||!r.renderer){this.programsReady=true;return(this._prep=Promise.resolve());}
this._build();
const t=this._prepRun={dead:false};
return(this._prep=Promise.resolve(r.addWarmable(this._group,t)).then(()=>{if(!t.dead){this.programsReady=true;this._prepRun=null;}}));
}


cancelPrepare(){
if(!this._prepRun)return;
this._prepRun.dead=true;
this._prepRun=null;
this._prep=null;
}


reset(){
if(this.active)this._hudOff();
this.active=false;
this._armed=false;
this._cutScale(false);
this._reset();
if(this._group){this._group.visible=false;this._group.position.z=0;}
this._hideCrates();
if(this.botView)this.botView.active=false;
}

dispose(){
this.reset();
const s=this.ctx.render,r=this._group;
if(!r)return;
if(s){s.removeWarmable(r);if(s.scene)s.scene.remove(r);}
r.traverse((s)=>{if(s.geometry)s.geometry.dispose();if(s.material)s.material.dispose();});
this._group=null;this._built=false;this._prep=null;this.programsReady=false;
}


_onLevelStart(s){
const e=this.ctx.level;
this._armed=false;
if(!s||s.endless||s.base!=='horde'||!e||!e.script)return;
const o=e.script.events;
for(let i=0;i<o.length;i++){
if(o[i].type!=='hold')continue;
this._anchorD=o[i].at+Math.max(1,e.script.roadSpeed)*r.stop.stopS*0.5;
this._armed=true;
if(!this._built&&this.ctx.render&&this.ctx.render.scene)this._build();
this._applyLook(s.level);
this._resetBarricade();
break;
}
}






begin(l,z){
const t=this.ctx;
const a=z||{};
const s=a.event||(l&&l.events?l.events.find((p)=>p.type==='hold'):null);
if(!s||!s.spec){warnOnce('hold.noSpec','hold.begin without a hold spec');return;}
this._reset();
this._spec=s.spec;
const e=s.spec;
this._threat=a.threat>0?a.threat:1;
this._assistK=a.assistK>0?a.assistK|0:0;
this._firstMeet=!!a.firstMeet;
this._runDecisions=a.runDecisions>0?a.runDecisions|0:0;
this._eHold=e.eHold>0?e.eHold:1;
this._holdSeed=(((a.seed>>>0)||1)+eM)>>>0;
this._rng.reseed((this._holdSeed^0xA511E9B3)>>>0);
this.active=true;this._state=F;this._stopT=0;

const n=t.level;
this._anchorD=s.at+Math.max(1,l.roadSpeed)*r.stop.stopS*0.5;
if(n&&n.stopRoad)n.stopRoad(r.stop.stopS,this._anchorD);
if(!this._built&&t.render&&t.render.scene)this._build();
if(!this._armed){this._applyLook(e.L);this._resetBarricade();}
this._armed=true;
if(this._group)this._group.visible=true;
if(t.zombies&&t.zombies.killAll)t.zombies.killAll('cleanup');
if(t.squad&&t.squad.setFormation)t.squad.setFormation('wall');
if(t.render&&t.render.setRig)t.render.setRig('hold',r.stop.stopS*0.6);
if(t.engine&&t.engine.setInputMode)t.engine.setInputMode('aim',null);
if(t.weapons&&t.weapons.setPolicy)t.weapons.setPolicy(this._policy);
if(t.troops&&t.troops.setPlacement)t.troops.setPlacement(this._placement);

const i=e.assist||B.assist,k=this._assistK;
const x=t.run&&t.run.kits>0?t.run.kits|0:0;
this._kitsCap=p.cap+k*(i.capPerStep|0);
this._kits=Math.min(this._kitsCap,p.start+x+k*(i.kitsPerStep|0));

const c=this._bossOpts;
c.holdZ=M.holdZ;c.enrageS=(e.boss.enrageS!=null?e.boss.enrageS:M.enrageS)-(t.hard?t.hard.fuseS:0);c.attacks=e.boss.attacks!==false;
c.debut=!!e.debut;c.chew=Math.max(M.chewMin,Math.round(M.chewPerE*this._eHold));
if(this.botView){this.botView.boss.arrivedAt=-1;this.botView.boss.enrageS=c.enrageS;this.botView.wantThreat=false;}
if(t.boss&&t.boss.setHoldMode)t.boss.setHoldMode(c);
this._banner(N.hold.start,N.hold.variants[e.variant]||'',_.banner,r.stop.bannerS);
this._emitAction(true);
}


_startHold(){
const t=this.ctx,e=this._spec,n=t.crowd;
this._state=W;this._t=0;
const s=t.squad?t.squad.count:0;
this._C0=s;
const i=s/this._eHold;
const a=t.profile;
const f=a&&a.fireRate>0?a.fireRate:U.rateBase,m=a&&a.damage>0?a.damage:U.dmgBase;
const c=a&&a.bossDamage>0?a.bossDamage:1;
const x=(f/U.rateBase)*m;

this._countMult=holdLiveScale(i,B.live);
this._hpLive=holdLiveHp(i,B.live);
this._hzShop=holdHpScale(e.hz,x,e.pExp,e.profileExp,e.surplusExp);
this._bossHp=holdBossHp(e.eBoss,e.boss.factor,i,x,c,e.boss.bdExp,B.boss);
for(let i=0;i<o.length;i++)eN[o[i]]=Math.max(1,em[i]*this._hzShop);

const l=e.firstMeet||B.firstMeet;
this._eased[0]=this._firstMeet&&this._runDecisions>=l.surge1NeedsDecisions?1:0;
this._buildSpawns(e,this._countMult,mulberry32(this._holdSeed));
for(let i=0;i<this._sup.length;i++){
const s=this._sup[i],n=e.supply[i];
s.state=n?1:0;s.t=n?n.t:0;s.x=n?n.x:0;s.seen=0;s.idx=i;
}
if(n){
n.begin({seed:(this._holdSeed^eF)>>>0,coin:e.coinPerKill>0?e.coinPerKill:0,rules:this._rules});
this._kills0=n.kills;
}
if(t.engine&&t.engine.freezeQuality)t.engine.freezeQuality(r.stop.freezeS);
this._cutScale(true);
C.mode='hold';C.restart=true;C.swell=false;
this._emit('music:mode',C);
R.on=true;R.gain=0.4;
this._emit('audio:loop',R);

this._seen('hold.barricade');this._seen('hold.lane');this._seen('hold.surges');
this._lesson('hold.sweep',null,30,'hold.sweep');
this._lessonSweep=true;
if(t.weapons&&(t.weapons.storedCount>0||t.weapons.weapon))this._lesson('hold.weapons');
if(this._assistK>0){
const i=e.assist||B.assist,t=this._assistK*(i.kitsPerStep|0);
this._banner(N.hold.reinforcements(t),'',_.good,3);
I.kits=this._kits;I.cap=this._kitsCap;I.delta=t;I.source='assist';
this._emit('horde:kits',I);
}
v.level=e.L;v.eHold=this._eHold;v.kits=this._kits;v.cap=this._kitsCap;v.assistK=this._assistK;
v.surges=e.surges.length;v.variant=e.variant;v.boss=e.boss.id;v.firstMeet=this._firstMeet;
v.eased=!!this._eased[0];
this._emit('horde:start',v);
this._emitCounter(true);
}





_buildSpawns(l,e,A){
const o=l.surges,u=l.mix,s=o.length,m=B.patterns.flank;
let t=Math.round(l.trickle*e)+8;
for(let i=0;i<s;i++)t+=Math.round(o[i].n*e)+Math.round(l.brutes*e)+Math.round(l.spitters*e)+4;
if(t>this._cap){
this._cap=t;
this._sT=new Float64Array(t);this._sType=new Uint8Array(t);this._sX=new Float32Array(t);this._sTx=new Float32Array(t);
this._sS=new Int8Array(t);this._ord=new Int32Array(t);
}
const r=this._sT,w=this._sType,X=this._sX,T=this._sTx,S=this._sS;
let n=0;
const x=()=>{const c=A();return c<u[0]?W_:(c<u[0]+u[1]?R_:C_);};
const D=(s)=>V(s)+(A()*2-1)*0.85;
const v=o.map((s)=>(s.pattern==='brutePush'?4:1)),d=o.map((s)=>(s.pattern==='spitterBattery'?5:1));
const k=v.reduce((a,b)=>a+b,0),b=d.reduce((a,b)=>a+b,0);
const f=new Int32Array(s).fill(-1);
for(let i=0;i<s;i++){
const s=o[i];
const a=e;
const t=Math.round(s.n*a);
const C=Math.round(l.brutes*a*v[i]/k),g=Math.round(l.spitters*a*d[i]/b);
const u=s.double?Math.round(t*B.surges.double.split):t;
const R=s.double?[[s.t,u,0],[s.t+s.lag,t-u,1]]:[[s.t,t,0]];
const c=A()<0.5;
const q=s.window;
for(const[y,b,l]of R){
for(let k=0;k<b+(l===0?C+g:0);k++){
const o=A();
const u=y+o*q;
let a=k<b?x():(k<b+C?B_:S_);
let e,z;
let t=s.pattern;
if(l===1)t=(/L$/.test(t)?t.replace(/L$/,'R'):/R$/.test(t)?t.replace(/R$/,'L'):(c?'flankL':'flankR'));
switch(t){
case'flankL':e=-10.7+14*A();z=D(A()<m?0:1);break;
case'flankR':e=-3.3+14*A();z=D(A()<m?3:2);break;
case'center':e=-9+18*A();z=D(A()<0.5?1:2);break;
case'pincer':if(A()<0.5){e=-10.7+10*A();z=D(0);}else{e=0.7+10*A();z=D(3);}break;
case'sweepLR':{const a=Math.min(3,Math.floor(o*4));e=-9+18*o+(A()-0.5)*3;z=D(a);break;}
case'sweepRL':{const a=3-Math.min(3,Math.floor(o*4));e=9-18*o+(A()-0.5)*3;z=D(a);break;}
case'split':{const t=Math.floor(o*4)%2===0;e=t?-10.7+10*A():0.7+10*A();z=D(t?(A()<0.6?0:1):(A()<0.6?3:2));break;}
case'brutePush':{if(f[i]<0)f[i]=Math.floor(A()*4);const s=f[i];e=V(s)*2+(A()-0.5)*12;z=D(s);break;}
case'runnerRush':e=-10+20*A();z=D(Math.floor(A()*4));if(a===W_&&A()<0.45)a=R_;break;
case'crawlerCarpet':{if(f[i]<0)f[i]=Math.floor(A()*4);const s=f[i];e=V(s)*2+(A()-0.5)*12;z=D(A()<0.7?s:Math.floor(A()*4));if(a===W_&&A()<0.4)a=C_;break;}
case'spitterBattery':{if(f[i]<0)f[i]=A()<0.5?0:3;const s=f[i];e=V(s)*2+(A()-0.5)*6;z=D(A()<0.7?s:Math.floor(A()*4));break;}
default:e=-10+20*A();z=D(Math.floor(A()*4));
}
if(a===S_){e=-8+16*A();z=-3.5+7*A();}
r[n]=u;w[n]=a;X[n]=Math.max(-10.7,Math.min(10.7,e));T[n]=z;S[n]=i;n++;
}
}
}

const a=Math.round(l.trickle*e);
for(let k=0;k<a;k++){
const u=A()*l.spawnEnd;
let i=0;
while(i+1<s&&o[i+1].t<=u)i++;
const a=x();
r[n]=u;w[n]=a;X[n]=-10+20*A();T[n]=-3.6+7.2*A();S[n]=i;n++;
}

const c=this._ord;
for(let k=0;k<n;k++)c[k]=k;
c.subarray(0,n).sort((t,s)=>(r[t]-r[s])||(t-s));
this._n=n;this._ptr=0;
}


_feed(e){
const r=this.ctx.crowd;
if(!r||this._state!==W)return;
const l=this._sT,o=this._sType,X=this._sX,T=this._sTx,S=this._sS,c=this._ord;
const s=this._spec.firstMeet?this._spec.firstMeet.threat:B.firstMeet.threat;
while(this._ptr<this._n){
const i=c[this._ptr];
if(l[i]>e+eV||S[i]>=this._surgeAt)break;
const t=o[i];
const k=Math.max(1,em[t]*this._hzShop)*this._hpLive*(this._eased[S[i]]?s:1)*this._threat;
if(!r.queue(l[i],t,X[i],T[i],k))break;
this._ptr++;
}
}


_left(){
const n=this.ctx.crowd;
return(this._n-this._ptr)+(n?n.queued+n.alive:0);
}





step(a){
if(!this.active)return;
const t=this.ctx;
if(this._state===F){
this._stopT+=a;
this._sampleLane();
const n=t.world;
if((n&&n.roadSpeed<=1e-3)||this._stopT>=r.stop.stopS+0.5)this._startHold();
this._updateView();
return;
}
if(this._state!==W){this._updateView();return;}
const n=t.crowd;
const e=n&&n.active?n.t:this._t+a;
this._t=e;
const l=this._spec;
this._sampleLane();

const o=l.surges,s=o.length,c=l.firstMeet||B.firstMeet;
while(this._surgeAt<s&&e>=o[this._surgeAt].t){
const t=this._windowSource(e);
if(this._firstMeet&&c.laterNeedsAction&&t){this._eased[this._surgeAt]=1;this._easedBy[this._surgeAt]=t;}
this._surgeAt++;
}
for(let i=0;i<s;i++){
if(this._winCounted[i]||e<o[i].t)continue;
this._winCounted[i]=1;
const t=this._windowSource(e);
if(t){this._holdActions++;this._holdSurgeWindows++;}
this._onSurge(i,t);
}

for(let i=0;i<s;i++)if(!this._surgeSeen[i]&&e>=o[i].t-2){this._surgeSeen[i]=1;this._surgeArrow(i);}
this._feed(e);

if(!this._bossSpawned&&e>=l.boss.at)this._spawnBoss();

this._fire(a);

this._input();

this._supply(a,e);
if(this._air.on)this._airStep(a);

this._lessons();

this._hudAcc+=a;
if(this._hudAcc>=1/_.hz){this._hudAcc-=1/_.hz;this._hud(e);}
this._updateView();
}


_sampleLane(){
const r=this.ctx.input;
const t=r?r.aimTargetX:0;
const a=Math.abs(t-this._lastTarget);
this._lastTarget=t;
this._ringSum+=a-this._ring[this._ringI];
this._ring[this._ringI]=a;
this._ringI=this._ringI+1<this._ringN?this._ringI+1:0;
if(this._ringSum<0)this._ringSum=0;
if(this._lessonSweep&&this._state===W){
this._sweepM+=a;

if(this._sweepM>=HL.sweepM){this._lessonSweep=false;this._done('hold.sweep');this._release('hold.sweep');}
}
}


_windowSource(t){
const n=LEVELS.curve.assist.windowS||3;
return this._ringSum>=r.actions.laneM-1e-6?1:(t-this._lastRepairT<=n?2:(t-this._lastSupplyT<=n?3:0));
}

_onSurge(i,t){
const s=this._spec.surges[i],n=ez(s.pattern);
c.i=i;c.n=this._spec.surges.length;c.pattern=s.pattern;c.side=n;c.double=!!s.double;
c.eased=!!this._eased[i];c.source=eX[this._easedBy[i]]||(i===0&&this._eased[0]?'run':'');
this._emit('horde:surge',c);
if(s.double)this._banner(N.hold.double,'',_.danger,1.6);

if(!this._flankSeen&&/^flank|^pincer/.test(s.pattern)){this._flankSeen=true;this._lesson('hold.flank',n||(V(this._weakest())<0?-1:1));}
}

_surgeArrow(i){
const a=ez(this._spec.surges[i].pattern),x=a*4.5;
s.kind='arrow';s.x=x;s.z=-34;s.size=a?4:7;s.seconds=3;s.color=_.danger;
s.top=false;s.id=-1;
this._emit('fx:decal',s);
n.kind='breach';n.x=x;n.y=0.4;n.z=-44;n.n=18;
this._emit('fx:burst',n);
}

_spawnBoss(){
const t=this.ctx,e=this._spec;
this._bossSpawned=true;
if(!t.boss||!t.boss.spawn)return;
J.id='boss.'+e.boss.id;J.archetype=e.boss.id;J.hp=Math.max(1,this._bossHp);

const a=t.profile,n=a&&a.bossDamage>0?a.bossDamage:1;
J.capHp=J.hp*M.sniperShot/(TROOPS.sniper.bossCapFrac*n);
J.x=0;J.z=M.spawnZ;
this._bossR=e.boss.split!==1?O.twinR:O.bossR;
t.boss.spawn(J);
C.mode='hold';C.restart=false;C.swell=true;
this._emit('music:mode',C);
}






_fire(v){
const r=this.ctx,c=r.squad,w=r.input;
const x=w?w.aimX:0;
const k=c?c.count:0;
const n=k<b?k:b;
let t=0,$=0;
c.shootersX(n,this._shD);
for(let k=0;k<n;k++){
const s=this._shD[k];
this._shX[k]=s;
const e=s-x<=O.laneHalf&&s-x>=-O.laneHalf;
this._shIn[k]=e?1:0;
if(e){t++;const c=this._focus[k]+v/O.focusT;this._focus[k]=c<1?c:1;$+=this._focus[k];}
else this._focus[k]=0;
}

for(let k=0,a=0,b=t;k<n;k++){if(this._shIn[k])this._shList[a++]=k;else this._shList[b++]=k;}
if(this._inNext>=t)this._inNext=0;
if(this._outNext>=n-t)this._outNext=0;
this._nSh=n;this._nIn=t;
const i=t>0?$/t:0;
this._focusLevel=i>=O.focusSteps[2]-1e-6?3:(i>=O.focusSteps[1]?2:(i>=O.focusSteps[0]?1:0));
if(this._focusLevel===3&&!this._focusSeen){this._focusSeen=true;this._seen('hold.focus');this._lesson('hold.focus');}

const s=r.crowd,a=r.weapons;
if(!s||!s.active||t===0||!a)return;
const f=a.squadDps();
const o=O.laneShare/t;
for(let k=0;k<n;k++){
if(!this._shIn[k])continue;
const t=Math.floor(this._shX[k]+e.wallHalf);
const i=t>=0&&t<8?this._spitCol[t]:-1;
if(i<0||s.state[i]!==1||this._bossColumn(this._shX[k],true)>=0)continue;
const x=f*o*holdFocusRate(this._focus[k],O.focusFrom)*O.spitBeta*v;
s.applyHit(s.idOf(i),x,1,s.x[i],1,s.z[i],'bullet');
}
}


_bossColumn(s,t){
const r=this.ctx.boss;
if(!r||!r.active||!r.holdMode)return-1;
const c=this._bossR;
let a=-1,n=1e9;
for(let i=0;i<2;i++){
if(!r.unitAlive(i))continue;
const x=r.unitZ(i);
if(t&&x<e.rangeZ)continue;
const k=Math.abs(s-r.unitX(i));
if(k<=c&&k<n){n=k;a=i;}
}
return a;
}


_rate(i){
const a=this.ctx.profile,n=this.ctx.weapons;
const s=(a&&a.fireRate>0?a.fireRate:U.rateBase)*(n?n.fireRateMult:1);
const c=i*s;
return c<O.rateCap?c:O.rateCap;
}




_shot(j,s){
if(this._state!==W&&this._state!==F)return true;
const r=this._nSh,o=this._nIn,l=r-o;
if(j>=r)return true;
const a=this._laneAcc+O.laneShare,n=s.lane||a>=1;
if(!s.lane)this._laneAcc=n?a-1:a;
if(n?o===0:l===0)return false;
let k;
if(n){k=this._shList[this._inNext];this._inNext=this._inNext+1<o?this._inNext+1:0;}
else{k=this._shList[o+this._outNext];this._outNext=this._outNext+1<l?this._outNext+1:0;}
this.ctx.squad.shooterPosition(k,f);
s.ox=f.x;s.oy=f.y;s.oz=f.z;
s.weight=(n?holdFocusRate(this._focus[k],O.focusFrom):1)*U.accuracy;
const x=this._shX[k];

const i=this._bossColumn(x,true);
if(i>=0){
const r=this.ctx.boss;
const e=r.unitX(i)-(this.ctx.input?this.ctx.input.aimX:0),t=this._spec.boss.split!==1?O.twinLane:1e9;
const a=n?(e>t||-e>t?0:(r.holdWindup(i)>=0?O.betaWind:O.beta)):O.betaOut;
this._accBoss[k]+=a;
if(this._accBoss[k]>=1){
this._accBoss[k]-=1;
const e=r.unitX(i)-s.ox,x=r.unitZ(i)-s.oz;
s.dirX=e;s.dirZ=x;s.bossOnly=true;s.tracerY=O.bossY;
return true;
}
}
const t=Math.floor(x+e.wallHalf);

if(n&&t>=0&&t<8&&this._spitCol[t]>=0&&i<0)s.weight*=1-O.spitBeta;


const c=this._colWalk[k]+eG,z=c<1?c:c-1;
this._colWalk[k]=z;
s.ox+=t-e.wallHalf+z-x;
s.tracerY=this._colPile(x)?O.pileY:O.tracerY;
return true;
}


_colPile(i){return this._pile[D(i)]>w.slots;}


_weaponFrame(a,s){
const x=this.ctx.input?this.ctx.input.aimX:0;
if(a===i.shotgun.id){s.x=x;s.halfWidth=r.weapons.shotgun;return true;}
if(a===i.minigun.id){s.x=x;s.halfWidth=r.weapons.minigun;s.z1=e.rangeZ;return true;}
if(a===i.laser.id){s.x=x;s.halfWidth=r.weapons.laser;s.z1=e.rangeZ;return true;}
if(a===i.railgun.id){s.x=x;s.halfWidth=r.weapons.railgun;s.z1=e.rangeZ;return true;}
if(a===i.rocket.id){
const a=this.ctx.crowd,t=this.ctx.squad;
const n=(t?t.centerZ:0)-r.weapons.rocketReach;
s.x=x;s.z1=Math.max(n,e.rangeZ);s.radius=r.weapons.rocketSplash;
if(a&&a.active&&a.densestCell(x-O.laneHalf,x+O.laneHalf,n+0.5,r.weapons.rocketZ,eb)){s.tx=eb.x;s.tz=eb.z;}
return true;
}
return false;
}


_place(t,n){
const s=r.troops,a=this.ctx.input;
switch(t){
case'sniper':n.x=s.sniper[0];n.y=e.stepY;n.z=s.sniper[1];return true;
case'medic':n.x=s.medic[0];n.y=e.stepY;n.z=s.medic[1];return true;
case'flamer':n.x=s.flamer[0];n.y=0;n.z=s.flamer[1];n.yaw=0;return true;
case'drone':n.x=a?a.aimX:0;n.y=s.droneY;n.z=s.droneZ;return true;
case'apc':
if(this._apcSide===0)this._apcSide=V(this._weakest())<0?-1:1;
n.x=this._apcSide*(e.wallHalf+1.7);n.y=0;n.z=s.apcZ-2.2;n.yaw=0;
return true;
default:return false;
}
}







_rBegin(i){
const c=this.ctx.crowd;
this._dtTick=i;
for(let s=0;s<t;s++){
this._clawPrev[s]=this._claw[s]+this._clawNew[s];
this._claw[s]=0;this._clawNew[s]=0;this._clawBeg[s]=0;this._pile[s]=0;this._gapN[s]=0;
}
this._spitCol.fill(-1);


const a=this.ctx.input?this.ctx.input.aimX:0;
for(let s=0;s<t;s++){
const x=V(s)-e.segW*0.5,o=x+e.segW,t=a-O.laneHalf,c=a+O.laneHalf;
this._press[s]=(c<o?c:o)-(t>x?t:x)<e.segW*0.5?1:0;
}
let n=0;
for(let s=1;s<t;s++)if(this._hp[s]<this._hp[n])n=s;
const s=this._hp[n]<w.segHp*r.runner.weakBelow,g=V(n);
const f=c.x,o=c.z,X=c.mode,S=c.type,l=c.state,p=c.live,M=c.MODE;
let u=false;
for(let k=0,a=c.nLive;k<a;k++){
const i=p[k];
if(l[i]!==1)continue;
const a=o[i],t=X[i],r=S[i];
if(a<eB){
if(s&&r===eH&&t===M.WALK)c.tx[i]=g+(c.tx[i]-V(D(c.tx[i])));
continue;
}
if(t===M.FLEE)continue;
const x=f[i];
if(a>e.gapZ&&x<e.wallHalf&&x>-e.wallHalf)this._gapN[D(x)]++;
if(t===M.HOLD&&r===T){
if(a>=e.rangeZ&&x<e.wallHalf&&x>-e.wallHalf){
const t=Math.floor(x+e.wallHalf),k=this._spitCol[t];
if(k<0||a>o[k])this._spitCol[t]=i;
}
continue;
}
if(t===M.CLIMB||t===M.PASS||(t===M.HOLD&&a>e.wallZ))continue;
if(a>=eY&&a<=e.wallZ){
const s=D(x);
this._pile[s]++;

if(this._press[s]&&t!==M.HOLD&&a>=eW&&r!==T&&this._hp[s]>0&&this._clawPrev[s]+this._clawBeg[s]+this._clawNew[s]<w.slots){
this._clawBeg[s]++;
X[i]=M.HOLD;
}
}
if(r===E&&a>e.wallZ-HL.bruteNear)u=true;
}
this._bruteNear=u;
}


_rWall(i){
const c=this.ctx.crowd,s=D(c.x[i]);
if(this._hp[s]>0){
if(this._clawPrev[s]+this._clawNew[s]<w.slots){
this._clawNew[s]++;
c.mode[i]=c.MODE.HOLD;
this._claws(i,s,this._dtTick);
}
}else if(this._tok[s]>=1){
this._tok[s]-=1;
c.mode[i]=c.MODE.PASS;c.z[i]=e.wallZ+w.passZ;
if(c.type[i]!==E){
c.spd[i]=w.passSpeed;c.vz[i]=w.passSpeed;
if(this._press[s])c.hp[i]=eP;
}
}
}


_rHold(i){
const c=this.ctx.crowd,r=c.type[i],t=this._dtTick;
if(r===T){this._spitLob(i,t);return;}
if(c.z[i]>e.wallZ){this._bruteLine(i,t);return;}
const s=D(c.x[i]);
if(this._hp[s]<=0){c.mode[i]=c.MODE.WALK;return;}
if(c.z[i]<ee){const a=c.z[i]+w.lurch*t;c.z[i]=a<ee?a:ee;}
this._claw[s]++;
this._claws(i,s,t);
}


_claws(i,s,z){
const c=this.ctx.crowd,r=c.type[i];
c.aw[i]+=z;
const a=r!==E&&this._press[s]&&this._pile[s]>=w.pile&&this._contact[s]>=w.clawDelay;
if(a||c.aw[i]>=(r===E?w.bruteClawDelay:w.clawDelay)){
const t=this._hp[s]-w.claw[r]*z;
this._hp[s]=t>0?t:0;
}
if(this._hp[s]<=0){this._breach(s);c.mode[i]=c.MODE.WALK;return;}
if(this._climbT[s]<=0&&r!==E&&r!==T&&this._pile[s]-(this._claw[s]+this._clawNew[s])>w.pile){
const t=this._spec;
this._climbT[s]=t.climbK*Math.max(w.climbMin,w.climbEvery*w.pile/Math.max(1,this._pile[s]-w.slots));
c.mode[i]=c.MODE.CLIMB;c.z[i]=e.wallZ+w.climbLift;
if(!this._climbSeen){this._climbSeen=true;this._seen('hold.climb');this._lesson('hold.climb');}
n.kind='climb';n.x=c.x[i];n.y=e.height;n.z=e.wallZ;n.n=0;
this._emit('fx:burst',n);
}
}


_rBreach(i){
const c=this.ctx.crowd;
if(c.type[i]===E&&c.z[i]>=e.frontZ-u-e.brute){
c.z[i]=e.frontZ-u-e.brute;c.mode[i]=c.MODE.HOLD;c.tm[i]=g.first;
}
}


_rReach(i){
const c=this.ctx.crowd;
if(c.type[i]===E){c.mode[i]=c.MODE.HOLD;c.tm[i]=g.first;return;}
const s=c.x[i],t=c.z[i];
c.kill(i,'bite');
this._bite(1,s,t);
}


_rSpit(i){
const c=this.ctx.crowd;
const t=l.holdZ+(i%5)*l.step-l.spread;
if(c.z[i]<t)return;
c.z[i]=t;c.vz[i]=0;
const a=c.x[i];
if(a<=l.colX&&a>=-l.colX){c.mode[i]=c.MODE.HOLD;c.tm[i]=l.first[0]+l.first[1]*A(i+this._holdSeed);c.aw[i]=0;}
else c.x[i]=a+(a>0?-1:1)*l.side*this._dtTick;
}


_spitLob(i,t){
const c=this.ctx.crowd;
c.tm[i]-=t;
if(c.aw[i]===0&&c.tm[i]<=l.telegraph){
c.aw[i]=1;
s.kind='arc';s.x=j(c.x[i],-3,3);s.z=-1.2;s.size=1.4;s.seconds=l.telegraph;
s.color=PALETTE.fx.acid;s.top=true;s.id=-1;
this._emit('fx:decal',s);
}
if(c.tm[i]<=0){
c.tm[i]=l.every;c.aw[i]=0;
const a=this.ctx.squad;
if(a&&a.count>0&&this._live())a.removeSoldiers(this._spec.spitKills|0||1,'spit',j(c.x[i],-3,3),e.frontZ);
}
}


_bruteLine(i,t){
const c=this.ctx.crowd;
c.tm[i]-=t;
if(c.tm[i]>0)return;
c.tm[i]=g.every;
const a=this.ctx.squad;
if(!a||a.count<=0||!this._live())return;
const k=Math.max(g.min,Math.min(g.max,Math.round(g.frac*a.count)));
a.removeSoldiers(k,'bite',c.x[i],c.z[i]);
}


_bite(i,s,z){
if(!this._live())return;
const e=this.ctx.troops,a=this.ctx.squad;
let k=i;
if(e&&e.apcAbsorb)k-=e.apcAbsorb(i)|0;
if(k>0&&a&&a.count>0)a.removeSoldiers(k,'bite',s,z);
}


_breach(s){
if(this._secState[s]===3)return;
this._everBreached=true;
this._breachT[s]=0;
this._setSecState(s,3);
eo.i=s;eo.x=V(s);eo.z=e.wallZ;
this._emit('horde:breach',eo);
n.kind='breach';n.x=V(s);n.y=0.6;n.z=e.wallZ;n.n=0;
this._emit('fx:burst',n);
this._pill('breach',N.hold.breach,V(s),e.height+0.6,e.wallZ,1.4);
if(!this._breachSeen){this._breachSeen=true;this._seen('hold.breach');this._lesson('hold.breach');}
const t=this.ctx.fx;
if(t&&t.addTrauma)t.addTrauma(eh.trauma.bossSlam*0.4);
}


_rEnd(e){
let i=0;
for(let s=0;s<t;s++){
this._climbT[s]-=e;
this._cool[s]=this._cool[s]>e?this._cool[s]-e:0;
this._contact[s]=this._claw[s]+this._clawNew[s]>0?this._contact[s]+e:0;
if(this._hp[s]<=0){
this._breachT[s]+=e;
const t=Math.min(w.breachMax,w.breachRate+w.breachWiden*this._breachT[s]);
this._tok[s]=Math.min(w.breachBank,this._tok[s]+t*e);
this._repLeft[s]=0;
}else{this._tok[s]=0;this._breachT[s]=0;}
if(this._repLeft[s]>0){
const t=Math.min(this._repLeft[s],p.repairWp/p.repairTime*e);
this._hp[s]=Math.min(w.segHp,this._hp[s]+t);
this._repLeft[s]-=t;
}
this._gapClear[s]=this._gapN[s]===0?this._gapClear[s]+e:0;
if(this._hp[s]<=0)i++;
const t=this._hp[s]/w.segHp;
this._setSecState(s,t<=0?3:(t<w.critical?2:(t<w.damaged?1:0)));
this._updatePlanks(s,t);
}
if(!this._live())return;
if(i===t){
this._overrunT+=e;
const t=Math.ceil(w.overrunS-this._overrunT-1e-6);
if(t!==this._overrunSec&&t>0){
this._overrunSec=t;
eE.left=t;
this._emit('horde:collapse',eE);
this._banner(N.hold.collapsing(t),'',_.danger,1.05);
this._seen('hold.overrun');
}
if(this._overrunT>=w.overrunS)this._overrun();
}else{this._overrunT=0;this._overrunSec=-1;}
}

_setSecState(s,t){
if(this._secState[s]===t)return;
this._secState[s]=t;
es.i=s;es.hp=this._hp[s];es.state=eJ[t];
this._emit('horde:segment',es);
}


_overrun(){
this._state=et;this._cause='overrun';
eT.level=this._spec?this._spec.L:0;
this._emit('horde:overrun',eT);
this._endEvents(false,'overrun');
const e=this.ctx.level;
if(e&&e.finish)e.finish(false,'overrun');
}






_live(){return this._state===W&&!this._ended;}


_weakest(){
let n=0;
for(let s=1;s<t;s++)if(this._hp[s]<this._hp[n])n=s;
return n;
}


_actionOf(s){
if(this._hp[s]<=0)return this._gapClear[s]<p.rebuildClearS?ep:(this._kits<=0?er:(this._cool[s]>0?ei:en));
if(this._hp[s]+this._repLeft[s]>=w.segHp-0.5)return ea;
return this._kits<=0?er:(this._cool[s]>0?ei:ef);
}


_repair(s){
if(!this._live())return false;
const i=this._actionOf(s);
const x=V(s);
if(i===ef){
this._kits--;this._repLeft[s]+=p.repairWp;this._cool[s]=p.cool;
}else if(i===en){
this._kits--;this._hp[s]=0.01;this._repLeft[s]+=p.rebuildWp;this._cool[s]=p.cool;
this._tok[s]=0;this._breachT[s]=0;
}else{
if(i===ep)this._pill('gap',N.hold.clearGap,x,e.height+0.6,e.wallZ,1.1);
else if(i===er)this._pill('nokits',N.hold.noKits,x,e.height+0.6,e.wallZ,1.1);
else if(i===ei&&this._t-this._busyT>=eZ){
this._busyT=this._t;
this._pill('busy',N.hold.repairing,x,e.height+0.6,e.wallZ,0.8);
}
return false;
}
this._lastRepairT=this._t;
P.i=s;P.kits=this._kits;P.rebuild=i===en;P.x=x;P.z=e.wallZ;
this._emit('horde:repair',P);
n.kind='repair';n.x=x;n.y=e.height;n.z=e.wallZ;n.n=0;
this._emit('fx:burst',n);
this._emitAction(false);
return true;
}


_repairWeakest(){
let i=-1,e=1e9,a=-1,n=1e9;
for(let s=0;s<t;s++){
const t=this._actionOf(s),k=this._hp[s]+this._repLeft[s];
if(t!==ea&&k<n){n=k;a=s;}
if((t===ef||t===en)&&k<e){e=k;i=s;}
}
if(i>=0)return this._repair(i);
if(a>=0)this._repair(a);
return false;
}


_input(){
const r=this.ctx.input;
if(this._tapQ){
for(let s=0;s<t;s++)if(this._tapQ&(1<<s)){this._presses++;this._repair(s);}
this._tapQ=0;
}
while(this._actionQ>0){this._actionQ--;this._presses++;this._repairWeakest();}
if(!r)return;
const s=r.action;
if(s&&s.seq!==this._actionSeq){
if(this._actionSeq>=0){
if(s.name==='repair'){this._presses++;if(s.arg>=0&&s.arg<t)this._repair(s.arg|0);else this._repairWeakest();}
else if(s.name==='snap'&&s.arg>=0&&s.arg<t)r.aimTargetX=V(s.arg|0);
}
this._actionSeq=s.seq;
}
}





_supply(a,e){
const c=this.ctx.input?this.ctx.input.aimX:0;
for(let i=0;i<this._sup.length;i++){
const s=this._sup[i];
if(s.state===1&&e>=s.t){
s.state=2;s.landT=e;s.seen=0;
this._showCrate(i);
if(!this._supplySeen){this._supplySeen=true;this._seen('hold.supply');this._lesson('hold.supply');}
}
if(s.state!==2)continue;
if(e>=s.t+d.life){s.state=3;this._hideCrate(i);continue;}
if(Math.abs(s.x-c)<=O.laneHalf){
s.seen+=a;
if(s.seen>=d.openS)this._openCrate(i);
}
}
}


_openCrate(i){
const s=this._sup[i],n=this._spec;
s.state=3;
this._hideCrate(i);
if(!this._live())return;
this._lastSupplyT=this._t;
const t=i===1&&n.airstrike&&this._kits>=B.supply.airstrikeKits;
K.i=i;K.x=s.x;K.z=e.wallZ-1;K.kind=t?'airstrike':'kit';
if(t)this._startAirstrike();
else{
const t=this._kits;
this._kits=Math.min(this._kitsCap,this._kits+1);
I.kits=this._kits;I.cap=this._kitsCap;I.delta=this._kits-t;I.source='supply';
this._emit('horde:kits',I);
this._pill('kit',N.hold.kit(1),s.x,1.2,e.wallZ-1,1.2);
this._emitAction(false);
}
K.kits=this._kits;
this._emit('horde:supply',K);
}


_startAirstrike(){
const t=this.ctx.weapons,s=this._air;
s.on=true;s.t=0;s.done=0;s.x=this.ctx.input?this.ctx.input.aimX:0;
s.dmg=(t?t.squadDps():0)*a.dpsS;
eg.x=s.x;eg.z=a.z0;
this._emit('horde:airstrike',eg);
this._seen('hold.supply');this._lesson('hold.airstrike');
this._banner(N.hold.airstrike,'',_.banner,1.4);
}

_airStep(i){
const c=this._air,e=this.ctx.crowd;
c.t+=i;
while(c.done<a.bombs&&c.t>=a.warnS+(c.done/Math.max(1,a.bombs-1))*a.seconds){
const i=a.z0+(a.z1-a.z0)*(c.done/Math.max(1,a.bombs-1));
if(e&&e.active&&this._live())e.damageInCircle(c.x,i,a.splash,c.dmg/a.bombs,'explosion');
n.kind='blast';n.x=c.x;n.y=0.6;n.z=i;n.n=0;
this._emit('fx:burst',n);
s.kind='ring';s.x=c.x;s.z=i;s.size=a.splash*2;s.seconds=0.6;s.color=0xFFB040;
s.top=false;s.id=-1;
this._emit('fx:decal',s);
const t=this.ctx.fx;
if(t&&t.addTrauma)t.addTrauma(eh.trauma.bossSlam*0.35);
c.done++;
}
if(c.done>=a.bombs)c.on=false;
}





_bossTarget(s,t){
if(s==='acid')return D(t+(this._rng.next()*2-1)*M.acidX);
return this._weakest();
}


_bossWindup(a,s,z){
if(!this._live())return;
const t=this._windowSource(this._t);
if(t)this._holdActions++;
if(!this._windupSeen){
this._windupSeen=true;
const c=this.ctx.fx,u=eh.slowmo.bossTutorial,e=this.ctx.save;
const s=!!(e&&!e.hintDone('hold.stagger'));
const t=s&&!this._lessonSlow&&u&&u[0]>0&&u[0]<1&&c&&typeof c.slowmo==='function';
const a=this._lesson('hold.stagger',null,t?z/u[0]+u[1]+1:z+1,null,true);
if(a&&t){this._lessonSlow=true;c.slowmo(u[0],z/u[0]+u[1]);}
}
}


_bossAttack(i,s,x,z){
if(!this._live())return;
const a=this.ctx.squad,n=M.wp[i];
if(i==='slam'){
if(this._hp[s]>n)this._hp[s]-=n;
else{
this._hp[s]=0;this._breach(s);
if(a&&a.count>0)a.removeSoldiers(Math.round(Math.max(M.slamKills.min,Math.round(M.slamKills.frac*a.count))*this._glass()),'slam',V(s),e.frontZ);
}
}else if(i==='acid'){
this._hp[s]=Math.max(0,this._hp[s]-n);
if(this._hp[s]<=0)this._breach(s);
const k=Math.round((this._spec.spitKills|0||1)*this._glass());
for(let i=0;i<M.acidGlobs&&a&&a.count>0;i++)a.removeSoldiers(k,'spit',V(s)+(i-1)*0.6,e.frontZ);
}else{
const a=s<t-1?s+1:s-1;
for(let k=0;k<2;k++){
const i=k===0?s:a;
this._hp[i]=Math.max(0,this._hp[i]-n);
if(this._hp[i]<=0)this._breach(i);
}
}
}


_glass(){const c=this.ctx.hard;return c?c.kill:1;}

_bossStagger(x,z){
this._staggers++;
ec.x=x;ec.z=z;ec.staggers=this._staggers;
this._emit('horde:stagger',ec);
this._pill('stagger',N.hold.stagger,x,2.6,z,1.2);
}


_bossBreak(s,t){
if(this._hp[s]>0){
this._hp[s]=Math.max(0,this._hp[s]-M.enrageBreak*t);
if(this._hp[s]<=0)this._breach(s);
return false;
}
return true;
}


_bossBurst(a,n,x,z){
const s=this.ctx.crowd;
if(!s||!s.active||!this._live())return;
const i=s.typeIndex(a);
if(i<0)return;
s.spawnBurst(x,z,n|0,i,Math.max(1,em[i]*this._hzShop),M.minionX);
this._minions+=n|0;
}






_onBossDead(){
if(!this.active||(this._state!==W&&this._state!==F))return;
const t=this.ctx;
this._state=m;this._cause='boss';
this._survivors=t.squad?t.squad.count:0;
if(t.crowd&&t.crowd.active)t.crowd.flee();
for(let i=0;i<this._sup.length;i++)if(this._sup[i].state===2){this._sup[i].state=3;this._hideCrate(i);}
this._endEvents(true,'boss');
}


_onSquadDead(){
if(!this.active||this._state===m||this._state===et)return;
this._state=et;this._cause='squad';
this._endEvents(false,'squad');
}

_endEvents(t,s){
X.won=t;X.cause=s;X.kills=this._kills();X.survivors=t?this._survivors:0;
this._emit('horde:end',X);
this._hudOff();
}


_hudOff(){
R.on=false;
this._emit('audio:loop',R);
this._emitAnchors(0);
x.on=false;
this._emit('hud:counter',x);
k.on=false;
this._emit('hud:action',k);
}


end(){
if(!this.active)return;
this._cutScale(false);
if(this._state===W||this._state===F)this._state=et;
if(!this._ended){
this._ended=true;
R.on=false;
this._emit('audio:loop',R);
}
}

fireEvent(i){return false;}


metric(){return this._state===m?this._survivors:(this.ctx.squad?this.ctx.squad.count:0);}


fraction(){return this._surgesCleared()/3;}

_surgesCleared(){
const l=this._spec;
if(!l||this._state===F)return 0;
if(this._state===m)return 3;
let n=0;
for(let i=1;i<l.surges.length;i++)if(this._t>=l.surges[i].t)n++;
if(this._bossSpawned)n++;
return n>3?3:n;
}

_kills(){const c=this.ctx.crowd;return c?c.kills-this._kills0:0;}


stat(c){
c.holdActions=this._holdActions;
c.holdSurgeWindows=this._holdSurgeWindows;
for(let i=0;i<3&&i<c.eased.length;i++)c.eased[i]=!!this._eased[i];
c.staggers=this._staggers;
c.lineHeld=this._state===m&&!this._everBreached;
c.kits=this._state===m?this._kits:0;
c.kills=this._kills();
c.total=this._n+this._minions;
c.surgesCleared=this._surgesCleared();
c.presses=this._presses;
return c;
}


debugSkip(a){
if(!this.active||this._state!==W)return false;
const e=this.ctx.boss;
if(a==='boss'){if(!this._bossSpawned)this._spawnBoss();return true;}
if(a==='win'){if(e&&e.active){e.damage(1e12,1e6,e.x,2,e.z);return true;}return false;}
if(a==='overrun'){for(let s=0;s<t;s++){this._hp[s]=0;this._breach(s);}return true;}
return false;
}





_lessons(){
if(!this._repairSeen){
for(let s=0;s<t;s++){
if(this._hp[s]<w.segHp*HL.repairBelow&&this._hp[s]>0){this._repairSeen=true;this._lesson('hold.repair',null,6);break;}
}
}
if(!this._bruteSeen&&this._bruteNear){this._bruteSeen=true;this._lesson('hold.brute');}
}


_lesson(i,n,t,x,z){
const s=this.ctx.level;
if(!s||!s.showHint)return false;
Q.hold=t>0?t:0;Q.until=x||null;Q.priority=!!z;Q.event=-1;
return s.showHint(i,n,Q);
}

_release(t){eA.key=t;this._emit('hint:release',eA);}


_done(i){const e=this.ctx.save;if(e&&e.markHint)e.markHint(i);}


_seen(t){this._done('seen:'+t);}





_hud(e){
const l=this._spec,n=this.ctx.crowd,o=l.surges,s=o.length;

let i=0;
for(let k=0;k<s;k++)if(e>=o[k].t)i=k+1;
let a;
if(this._bossSpawned)a=N.hold.boss;
else if(i>0&&e<o[i-1].t+o[i-1].window+2)a=N.hold.surge(i,s);
else if(i<s)a=N.hold.next(Math.max(1,Math.ceil(o[i].t-e)));
else a=N.hold.next(Math.max(1,Math.ceil(l.boss.at-e)));
let k=i;
if(i<s){const c=i>0?o[i-1].t:0;k+=j((e-c)/Math.max(1,o[i].t-c),0,1)-1;if(k<0)k=0;}
else k=3;
if(a!==y.label||Math.abs(k-y.filled)>0.02||y.boss!==this._bossSpawned){
y.label=a;y.filled=k;y.segments=s;y.boss=this._bossSpawned;
this._emit('hud:progress',y);
}

const t=this._left();
L.left=t;L.alive=n?n.alive:0;L.queued=t-L.alive;
this._emit('horde:left',L);
if(t!==this._lastLeft){this._lastLeft=t;this._emitCounter(false);}

if(this._focusLevel!==ev.level){ev.level=this._focusLevel;this._emit('horde:focus',ev);}

this._emitAnchors(-1);
if(this._kits!==this._lastKitsShown)this._emitAction(false);

this._loopAcc+=1/_.hz;
if(this._loopAcc>=1){
this._loopAcc=0;
R.on=true;R.gain=j(0.25+(n?n.alive:0)/2400,0.25,1);
this._emit('audio:loop',R);
}
}

_emitCounter(i){
const t=this._left();
x.on=this._state===W;x.value=t;
if(i||x.text===''||t!==this._lastLeftText){x.text=N.hold.left(t);this._lastLeftText=t;}
this._emit('hud:counter',x);
}

_emitAction(t){
this._lastKitsShown=this._kits;
k.on=this._state===W||this._state===F;k.icon='kit';k.badge=this._kits;
k.disabled=this._kits<=0;k.label=N.hold.repair;
this._emit('hud:action',k);
}


_emitAnchors(i){
const r=this.ctx.render,c=ey.list;
c.length=0;
if(i!==0&&r&&r.worldToScreen&&this._live()){
for(let s=0;s<t;s++){
const t=this._hp[s]<w.segHp*p.bubbleBelow;
const i=t?this._actionOf(s):ea;
if(i===ea)continue;
f.set(V(s),_.bubbleY,e.wallZ);
r.worldToScreen(f,q);
const n=e$[s];
n.x=q.x;n.y=q.y;n.state=eQ[i];
n.label=i===ep?N.hold.clearGap:(i===er?N.hold.noKits:(i===ei?N.hold.repairing:N.hold.repair));
c.push(n);
}
}
ey.n=c.length;
this._emit('hud:anchors',ey);
}

_banner(e,n,z,t){
h.text=e;h.kicker=n||'';h.color=z;h.seconds=t;
this._emit('hud:banner',h);
}


_pill(n,e,a,x,z,t){
const r=this.ctx.render;
S.id=n;S.icon=n;S.text=e;S.seconds=t;S.x=0;S.y=0;
if(r&&r.worldToScreen){f.set(a,x,z);r.worldToScreen(f,q);S.x=q.x;S.y=q.y;}
this._emit('hud:pill',S);
}

_emit(s,t){const c=this.ctx.events;if(c)c.emit(s,t);}





_updateView(){
const c=this.botView,r=this.ctx,n=r.crowd,a=r.boss,w=r.input,l=this._spec;
if(!r.debug||!r.debug.enabled)return;
c.active=this.active;c.state=eK[this._state];
c.t=this._t;
for(let s=0;s<t;s++){
c.sections[s]=this._hp[s];c.gapClear[s]=this._gapClear[s]>=p.rebuildClearS?1:0;c.cool[s]=this._cool[s];c.repairing[s]=this._repLeft[s];
}
c.kits=this._kits;c.kitsCap=this._kitsCap;c.laneX=w?w.aimX:0;c.laneTarget=w?w.aimTargetX:0;
c.focusLevel=this._focusLevel;c.worstSection=this._weakest();c.overrunT=this._overrunT;
c.alive=n?n.alive:0;c.waiting=n&&n.active?n.waiting:0;c.queued=this._n-this._ptr+(n?n.queued:0);
c.holdActions=this._holdActions;c.holdSurgeWindows=this._holdSurgeWindows;c.staggers=this._staggers;
for(let i=0;i<4;i++)c.eased[i]=this._eased[i];
c.C=r.squad?r.squad.count:0;c.C0=this._C0;c.eHold=this._eHold;c.holdSeed=this._holdSeed;
c.stored=r.weapons?r.weapons.storedCount|0:0;
c.dps=r.weapons&&this._state===W?r.weapons.squadDps():0;
if(l){
c.surges=l.surges.length;
let n=0;
for(let i=0;i<l.surges.length;i++){c.surgeAt[i]=l.surges[i].t;if(this._t>=l.surges[i].t)n=i+1;}
c.surgeIndex=n;c.nextSurgeAt=n<l.surges.length?l.surges[n].t:l.boss.at;
}
const s=c.boss;
s.spawned=this._bossSpawned;
s.alive=!!(a&&a.active&&a.holdMode);
if(s.alive){
s.twin=a.unitAlive(1)||(l&&l.boss.id==='hulkTwins');
const i=a.unitAlive(0)?0:1;
s.x=a.unitX(i);s.z=a.unitZ(i);s.hp=a.hp;s.maxHp=a.maxHp;s.windup=a.holdWindup(i);
s.alive2=a.unitAlive(1)&&i===0;s.x2=s.alive2?a.unitX(1):s.x;s.z2=s.alive2?a.unitZ(1):s.z;s.windup2=s.alive2?a.holdWindup(1):-1;
s.enraged=a.holdEnraged;s.inRange=s.z>=e.rangeZ;s.arrived=s.z>=M.holdZ-0.05;
if(s.arrived&&s.arrivedAt<0)s.arrivedAt=this._t;
s.shield=a.shieldUp;
}
for(let i=0;i<2;i++){const s=this._sup[i],n=c.supply[i];n.live=s.state===2;n.x=s.x;n.seen=s.seen;}

if(c.wantThreat&&n&&n.active)this._threatInto(c);
}


_threatInto(s){
const c=this.ctx.crowd,r=s.threat,M=c.MODE;
r.fill(0);
let n=0;
for(let k=0;k<c.nLive;k++){
const i=c.live[k];
if(c.state[i]!==1)continue;
const a=c.z[i],t=c.x[i];
const s=(a>e.throatZ||Math.abs(t)<e.wallHalf)?D(t):D(c.tx[i]);
const o=a>-8?1.5:(a>-16?1:(a>-30?0.5:0.15));
const f=c.type[i]===E?2:(c.mode[i]===M.HOLD&&c.type[i]===T?4:1);
r[s]+=c.hp[i]*o*f;
if(a>-16)n+=c.hp[i];
}
for(let s=0;s<t;s++)r[s]*=1+2*(1-this._hp[s]/w.segHp)+(this._hp[s]<=0?2:0);
s.near=n;
}





render(z){
if(!this._armed||!this._group)return;
const n=this.ctx.world;

const c=n?n.distance-this._anchorD:0;
const a=c<0?c:0;
this._group.position.z=a;
this._group.visible=this.active||a>r.stop.appearZ;
if(!this.active)return;

const e=this.ctx.crowd,t=this.ctx.weapons,s=!!t&&t.weapon===i.laser.id;
if(e)e.setStreaks(!s);
this._renderMarks();
this._renderCrates(s);
}





_build(){
if(this._built)return;
const r=this.ctx.render;
if(!r||!r.scene)return;
this._built=true;
const t=this._group=new Group();
t.name='hold';t.visible=false;

const b=new BoxBuilder();
this._buildBarricade(b);
const o=b.pos.length/3;
const e=new BufferGeometry();
const f=new Float32Array(b.pos);
e.setAttribute('position',new Y(f,3).setUsage(G));
e.setAttribute('normal',new Y(new Float32Array(b.nor),3));
e.setAttribute('color',new Y(new Float32Array(o*3),3));
e.setIndex(new Y(o>65535?new Uint32Array(b.idx):new Uint16Array(b.idx),1));
e.computeBoundingSphere();
e.boundingSphere.radius+=40;
this._rest=f.slice();
this._slot=Uint8Array.from(b.slot);this._shade=Float32Array.from(b.shade);
const l=b.pieces;
this._pc=l.length;
this._pStart=Int32Array.from(l.map((p)=>p.start));this._pSec=Int8Array.from(l.map((p)=>p.sec));
this._pThr=Float32Array.from(l.map((p)=>p.thr));this._pFall=Uint8Array.from(l.map((p)=>(p.fallen?1:0)));
this._pCx=Float32Array.from(l.map((p)=>p.cx));this._pCy=Float32Array.from(l.map((p)=>p.cy));this._pCz=Float32Array.from(l.map((p)=>p.cz));
this._pShown=new Uint8Array(l.length).fill(1);
this._mat=new MeshStandardMaterial({vertexColors:true,roughness:0.86,metalness:0.04});
const n=this._barricade=new Z(e,this._mat);
n.name='hold.barricade';n.castShadow=true;n.receiveShadow=true;
t.add(n);

const a=new BoxBuilder();
a.box(0,0.4,0,0.8,0.8,0.8,0,0,0,eL,1);
a.box(0,0.4,0,0.84,0.12,0.84,0,0,0,z,1);
a.box(0,0.4,0,0.12,0.84,0.84,0,0,0,z,0.95);
const v=new BoxBuilder();



v.box(0,2.66,0,0.84,0.07,0.84,0,0,0,ex,1);
v.box(0,2.72,0,0.34,0.07,0.34,0,0,0,ej,1);
for(let k=0;k<4;k++){
const x=k*Math.PI/2,s=Math.sin(x),r=Math.cos(x);
for(let k=-1;k<=1;k+=2){
const n=k>0?ej:ex,i=r*k*0.21,t=-s*k*0.21;
v.box(s*0.6+i,2.55,r*0.6+t,0.42,0.07,0.46,x,0.52,0,n,1);
v.box(s*0.88+i,2.26,r*0.88+t,0.42,0.07,0.44,x,1.08,0,n,0.92);
}
v.box(s*0.66,1.46,r*0.66,0.03,1.4,0.03,x,0.47,0,$,0.6);
}
const u=this._geoOf(a),h=this._geoOf(v);
for(let i=0;i<this._sup.length;i++){
const c=new Z(u,this._mat);c.name='hold.crate';c.castShadow=true;c.visible=false;
const n=new Z(h,this._mat);n.name='hold.chute';n.visible=false;
t.add(c);t.add(n);
this._sup[i].mesh=c;this._sup[i].chute=n;
}
this._paintStatic(u);this._paintStatic(h);

const k=new PlaneGeometry(1,1);
const C=new InstancedBufferGeometry();
C.setIndex(k.index);C.setAttribute('position',k.attributes.position);
this._mkPos=new ed(new Float32Array(el*4),4).setUsage(G);
this._mkSize=new ed(new Float32Array(el*4),4).setUsage(G);
this._mkCol=new ed(new Float32Array(el*4),4).setUsage(G);
C.setAttribute('aPos',this._mkPos);C.setAttribute('aSize',this._mkSize);C.setAttribute('aCol',this._mkCol);
C.instanceCount=0;
const x=r.uniforms&&r.uniforms.uTime?r.uniforms.uTime:{value:0};
const i=new ShaderMaterial({uniforms:{uTime:x},vertexShader:e_,fragmentShader:te,transparent:true,depthWrite:false,
side:DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
const s=this._marks=new Z(C,i);
s.name='hold.marks';s.frustumCulled=false;s.renderOrder=2;
t.add(s);
const c=new eu(),S=this._mkPal=new Float32Array(eR.length*3);
eR.forEach((a,i)=>{c.setHex(a);S[i*3]=c.r;S[i*3+1]=c.g;S[i*3+2]=c.b;});
r.scene.add(t);
this._lookId='';
this._applyLook(1);
}


_geoOf(b){
const e=new BufferGeometry(),o=b.pos.length/3;
e.setAttribute('position',new Y(new Float32Array(b.pos),3));
e.setAttribute('normal',new Y(new Float32Array(b.nor),3));
const f=new Float32Array(o*3);
e.setAttribute('color',new Y(f,3));
e.setIndex(new Y(new Uint16Array(b.idx),1));
e.userData.slot=Uint8Array.from(b.slot);e.userData.shade=Float32Array.from(b.shade);
e.computeBoundingSphere();
return e;
}

_paintStatic(e){
const n=e.attributes.color.array,o=e.userData.slot,X=e.userData.shade,c=new eu();
for(let i=0;i<o.length;i++){
const t=o[i];
c.setHex(t===eL?eD:(t===ex?eU:(t===ej?tl:(t===z?0xC8A040:0x3A3A3A))));
n[i*3]=c.r*X[i];n[i*3+1]=c.g*X[i];n[i*3+2]=c.b*X[i];
}
e.attributes.color.needsUpdate=true;
}



_buildBarricade(v){
const a=e.wallZ,W=e.depth,r=e.height,h=e.segW;
const f=[0.82,0.64,0.47,0.3,0.14];

for(let s=0;s<=t;s++){
const x=-e.wallHalf+s*h;
v.box(x,(r+0.25)/2,a+0.08,0.2,r+0.25,0.2,0,0,(A(s*7)-0.5)*0.06,$,0.9);
v.box(x,(r+0.2)/2,a+W-0.12,0.16,r+0.2,0.16,0,0,0,$,0.75);
}
for(let s=0;s<t;s++){
const x=V(s);

const c=f.slice();
for(let k=c.length-1;k>0;k--){const t=Math.floor(A(s*31+k)*(k+1));const i=c[k];c[k]=c[t];c[t]=i;}
for(let k=0;k<5;k++){
const i=0.16+k*0.215,$=0.19-A(s*13+k)*0.03;
const n=(A(s*17+k*3)-0.5)*0.09,r=h-0.14-A(s*5+k)*0.12;
const t=0.82+A(s*11+k*7)*0.3;
v.box(x+(A(k+s*3)-0.5)*0.1,i,a+0.03,r,$,0.07,0,0,n,ek,t,s,c[k],false);

const o=x+(A(s*19+k)-0.5)*1.1,e=a-0.35-A(s*23+k)*0.9;
v.box(o,0.04+k*0.012,e,r*0.9,0.07,$,(A(s*29+k)-0.5)*1.4,0,0,to,t*0.9,s,c[k],true);
}

v.box(x-0.45,r*0.5,a+W-0.18,0.1,r*1.1,0.08,0,0,0.75,$,0.7,s,0.001,false);
v.box(x+0.45,r*0.5,a+W-0.18,0.1,r*1.1,0.08,0,0,-0.75,$,0.7,s,0.001,false);
v.box(x,r-0.05,a+W*0.5,h-0.1,0.08,W-0.2,0,0,0,ek,0.75,s,0.2,false);

const o=x+(A(s*41)-0.5)*0.7;
v.box(o,0.55+A(s*43)*0.25,a-0.02,0.75,0.55,0.03,0,0,(A(s*47)-0.5)*0.25,eI,1,s,0.38,false);
v.box(x-o*0.2,0.95,a-0.04,0.9,0.09,0.03,0,0,(A(s*53)-0.5)*0.3,z,1,s,0.56,false);

for(let k=0;k<6;k++){
const o=x-h/2+0.2+k*((h-0.4)/5),n=(A(s*59+k)-0.5)*0.3;
v.box(o,0.09,a-0.2,0.34,0.18,0.3,n,0,0,eS,0.85+A(s*61+k)*0.25,s,k%2===0?0.001:0,false);
if(k%2===0)v.box(o+0.1,0.07,a-0.55-A(s*67+k)*0.4,0.34,0.14,0.3,n+0.8,0,0,eS,0.8,s,0.001,true);
}
}

for(let k=-1;k<=1;k+=2){
const x=k*(e.wallHalf+0.15),n=(a+e.throatZ)/2,t=a-e.throatZ+0.6;
for(let s=0;s<4;s++)v.box(x,0.2+s*0.3,n,0.07,0.24,t,0,(A(s*5+k)-0.5)*0.04,0,ek,0.78+s*0.05);
v.box(x+k*0.6,0.5,a-0.8,1.0,1.0,1.0,0.2*k,0,0,eI,0.85);
v.box(x+k*0.5,0.45,a-2.4,0.9,0.9,0.9,-0.3*k,0,0,z,0.8);
v.box(x,0.65,e.throatZ+0.2,0.22,1.3,0.22,0,0,0,$,0.85);
}

const i=e.throatZ,c=-25,u=e.wallHalf,d=11;
const k=Math.hypot(d-u,i-c),g=Math.atan2(d-u,i-c),m=Math.round(k/2.3);
for(let k=-1;k<=1;k+=2){
for(let s=0;s<m;s++){
const e=(s+0.5)/m,x=k*(u+0.4+(d-u)*e),$=i-(i-c)*e,n=-k*g;
const t=0.85+A(s*3+k*101)*0.25;
v.box(x,0.16,$,0.75,0.32,2.15,n,0,0,eC,t);
v.box(x,0.62,$,0.36,0.64,2.1,n,0,0,eC,t*1.04);
v.box(x,0.86,$,0.38,0.08,2.12,n,0,0,z,0.9);
}
}

const x=e.stepZ[0],o=e.stepZ[1],n=e.stepX;
v.box(0,e.stepY-0.05,(x+o)/2,n*2,0.1,o-x,0,0,0,eO,1);
for(let k=0;k<7;k++)v.box(0,e.stepY+0.005,x+0.18+k*((o-x-0.36)/6),n*2-0.04,0.02,0.2,0,0,0,eO,0.88+(k%2)*0.12);
v.box(0,e.stepY*0.5,x-0.02,n*2,e.stepY,0.06,0,0,0,$,0.7);
for(let s=-3;s<=3;s++)v.box(s*n/3,e.stepY*0.5,(x+o)/2,0.12,e.stepY-0.1,o-x-0.1,0,0,0,$,0.6);
}


_applyLook(a){
if(!this._built)return;
const s=districtForLevel(a||1);
const t=s&&s.id?s.id:'sunset';
if(t===this._lookId)return;
this._lookId=t;
const e=r.look[t]||r.look.sunset;
const S=new Float32Array(10*3),c=new eu();
const f=[e.plank,e.post,e.sheet,e.bag,e.accent,e.debris,e.plank,tc,eD,eU];
for(let i=0;i<10;i++){c.setHex(f[i]);S[i*3]=c.r;S[i*3+1]=c.g;S[i*3+2]=c.b;}
const i=this._barricade.geometry.attributes.color,n=i.array,o=this._slot,X=this._shade;
for(let i=0;i<o.length;i++){const a=o[i],t=X[i];n[i*3]=S[a*3]*t;n[i*3+1]=S[a*3+1]*t;n[i*3+2]=S[a*3+2]*t;}
i.needsUpdate=true;
}


_cutScale(t){
const s=this.ctx.quality,e=this.ctx.render;
if(t===this._scaleCut||!s||!s.software||s.auto||!e||!e.setRenderScale)return;
this._scaleCut=t;
e.setRenderScale(t?r.stop.softwareScale:1);
}


_resetBarricade(){
if(!this._built)return;
for(let s=0;s<t;s++)this._secLevel[s]=-1;
for(let s=0;s<t;s++)this._updatePlanks(s,1);
}


_updatePlanks(s,z){
if(!this._built)return;
const t=z<=0?0:Math.min(20,1+Math.floor(z*20));
if(this._secLevel[s]===t)return;
this._secLevel[s]=t;
const i=this._barricade.geometry.attributes.position,C=i.array,c=this._rest;
let n=1e9,h=-1;
for(let i=0;i<this._pc;i++){
if(this._pSec[i]!==s)continue;
const k=z>this._pThr[i];
const e=this._pFall[i]?!k:k;
if((this._pShown[i]===1)===e)continue;
this._pShown[i]=e?1:0;
const t=this._pStart[i]*3,a=t+24*3;
if(e)for(let k=t;k<a;k++)C[k]=c[k];
else{const e=this._pCx[i],n=this._pCy[i],c=this._pCz[i];for(let k=t;k<a;k+=3){C[k]=e;C[k+1]=n;C[k+2]=c;}}
if(t<n)n=t;
if(a>h)h=a;
}
if(h>n){i.addUpdateRange(n,h-n);i.needsUpdate=true;}
}



_mark(a,i,x,z,y,e,n,P,l,j,s){
if(a>=el)return a;
const r=this._mkPos.array,C=this._mkSize.array,S=this._mkCol.array,c=this._mkPal,k=a*4,t=j*3;
r[k]=x;r[k+1]=z;r[k+2]=y;r[k+3]=i;
C[k]=e;C[k+1]=n;C[k+2]=P;C[k+3]=l;
S[k]=c[t];S[k+1]=c[t+1];S[k+2]=c[t+2];S[k+3]=s;
return a+1;
}

_renderMarks(){
const r=this._marks;
if(!r)return;
let a=0;
const s=this._state===W||this._state===F;
if(s){

for(let s=0;s<t;s++){
const r=this._hp[s]/w.segHp,x=V(s),t=this._secState[s];
a=this._mark(a,tt,x,H.barY,e.wallZ+0.1,H.barW*0.5,H.barH*0.5,r,t===2?1:0,t<ew?t:ew,0.95);
if(t===3)a=this._mark(a,tr,x,H.barY+0.01,e.wallZ+0.11,0.22,0.22,1,0,ew,0.95);
}
if(this._state===W){

const t=this.ctx.input?this.ctx.input.aimX:0;
a=this._mark(a,ta,t,H.laneY,e.wallZ-H.laneLen*0.5-0.6,O.laneHalf,H.laneLen*0.5,1,this._focusLevel/3,ti,0.32);

for(let i=0;i<this._sup.length;i++){
const s=this._sup[i];
if(s.state!==2)continue;
a=this._mark(a,tn,s.x,H.crateRingY,this._crateZ(i),0.75,0.75,j(s.seen/d.openS,0,1),0,ts,0.9);
}
}
}
this._mkPos.needsUpdate=true;this._mkSize.needsUpdate=true;this._mkCol.needsUpdate=true;
r.geometry.instanceCount=a;
r.visible=a>0;
}




_crateZ(i){return e.wallZ-1.4-i*0.3;}

_showCrate(i){
const s=this._sup[i];
if(s.mesh){s.mesh.visible=true;s.mesh.position.set(s.x,d.dropY,this._crateZ(i));}
if(s.chute){s.chute.visible=true;s.chute.position.set(s.x,d.dropY,this._crateZ(i));s.chute.scale.setScalar(1);}
}

_hideCrate(i){
const s=this._sup[i];
if(s.mesh)s.mesh.visible=false;
if(s.chute)s.chute.visible=false;
if(i===0||i===1){
n.kind='repair';n.x=s.x;n.y=0.5;n.z=this._crateZ(i);n.n=s.state===3&&s.seen>=d.openS?16:0;
if(n.n>0)this._emit('fx:burst',n);
}
}

_hideCrates(){for(const s of this._sup){if(s.mesh)s.mesh.visible=false;if(s.chute)s.chute.visible=false;}}

_renderCrates(t){
for(let i=0;i<this._sup.length;i++){
const s=this._sup[i];
if(s.state!==2||!s.mesh)continue;
const c=j((this._t-s.landT)/d.fallS,0,1);
const e=d.dropY*(1-c)*(1-c);
s.mesh.position.y=e;
s.mesh.rotation.y=(1-c)*1.2;
if(s.chute){
s.chute.position.y=e;
const a=c<1?1:Math.max(0,1-(this._t-s.landT-d.fallS)*3);
s.chute.scale.set(a,a>0?a*a:0.001,a);
s.chute.visible=a>0.01&&!t;
}
}
}
}
