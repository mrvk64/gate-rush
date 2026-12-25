/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */



















import{Rng,clamp as H,lerpExp,warnOnce as A,roundDesign,shopComp}from'./util.js';
import{
WORLD as a,SQUAD,ZOMBIES as j,LEAK_MODEL as F,LEAK_BANDS as L,BOSSES as n,LEVELS as e,ECONOMY as i,SCORE as s,
QUALITY_TIERS,RENDER,JUICE as K,HINTS as T,GATE_RULES as I,PICKUPS,WAVE_PATTERNS,STRINGS as Q,FIRE as X,
DISTRICTS,DISTRICT_RULES as p,districtForLevel as G,districtForChunk,bossIdOf as W,isFinale,bossUnderT,enrageExtra,expectedRanksOf,
starNeed,
CODEX as D,
LEVEL_TYPES as N,HORDE_GEN as C,levelTypeOf,starThreeOf,
HARD as g,hardPay,hardHp,BOSS_LOOK,
}from'./data.js';
import{generateLevel,levelGenerator,generateChunk,solveWaveHp as R,gateDefaults,endlessGateGuard,eventWorstCase,leakCalib,endlessPressure as O,endlessParams,endlessDesignMult,endlessHpCap,endlessPoolReserve,profileExpOf,shopOf}from'./levelgen.js';






const ew=7;

const ek=13;

const u=0xFFF;

const J=16;
const M=16;

const ex=0xFFFF;


const ej=WAVE_PATTERNS.horde.box[1];

const eq=1;


const ez=RENDER.gameOver.seconds*1000;



const et=17;
const eE=9999;

const q=16;

const z=8;

const f=['kills','gates','piles','boss','bonus'];


const eT=['gate','max','crate','pile','duplicate','refund'];



const eA=e.count+10;

const eN=1000;
const eR=50;



const eI=6;
const eS=8;



const ea=8;


const en=Object.freeze({horde:'hold',chase:'chase',escort:'escort'});

const er=Object.freeze({horde:['crowd','hold'],chase:['crowd','chase'],escort:['escort']});

const b=Object.freeze(['crowd','hold','chase','escort']);

const eO=3;

const eC=3;

const d=levelTypeOf(1);

const ei=20;

const v=1.5;

const eL=0.3;



const es=45;


function Z(t){
if(t===null||typeof t!=='object'||Object.isFrozen(t))return t;
Object.freeze(t);
const e=Object.keys(t);
for(let i=0;i<e.length;i++)Z(t[e[i]]);
return t;
}


function P(){
return(typeof performance!=='undefined'&&performance&&typeof performance.now==='function')?performance.now():Date.now();
}



function eo(t){return e.endlessUnlock+t;}


function ec(t,a){
const e=t.lanes;
let r=0,p=Infinity;
for(let i=0;i<e.length;i++){
const n=e[i]?Math.abs(e[i].x-a):Infinity;
if(n<p){p=n;r=i;}
}
return r;
}






const y={level:0,seed:0,endless:false,script:null,district:'',typeKey:'',base:'',night:false,finale:'',eTarget:0,stat:null,cause:'',firstMeet:false,retypeReward:false,assistK:0};

const w={id:'',name:'',index:0,label:'',accent:0,seconds:-0,reason:'',banner:false,first:false,step:0,steps:0,modeKey:'',modeName:'',modeColor:0};
const o={distance:-0,length:-0,fraction:-0};
const el={secondsToBoss:-0};
const ed={level:0,stars:0,survivors:0,eBoss:0,coins:0,breakdown:null,typeKey:'',base:'',night:false,finale:'',eTarget:0,metric:0,stat:null,cause:'',firstMeet:false,retypeReward:false,assistK:0,hard:null};
const eu={level:0,fraction:-0,coinsKept:-0,typeKey:'',base:'',night:false,finale:'',eTarget:0,stat:null,cause:'',firstMeet:false,retypeReward:false,assistK:0,counted:false,idle:false,hard:null};


const k={threat:1.5,assistK:0,firstMeet:false,seed:0,runDecisions:0,event:null};
const eD={holdActions:0,holdSurgeWindows:0,eased:[false,false,false],staggers:0,lineHeld:false,kits:0,kills:0,total:0,surgesCleared:0,
presses:0,score:0,bonus:0};
const _={index:0,difficulty:-0};
const m={distance:-0,score:0,best:0,coins:0,chunks:0,newBest:false};



const c={id:'',text:'',hold:-0,until:null,priority:false,event:-1};
const eh={key:null};
const em={id:''};
const r={hold:-0,until:null,priority:false,event:-1};
const E={total:-0,runTotal:-0,delta:-0,source:''};
const x={amount:-0,x:-0,y:-0,z:-0,source:'bonus'};
const $={key:'',value:0};

const S={guardEventId:0,guardLane:0,lunge:false};


const eU={
layout:'pair',
lanes:[
{op:'+',value:et,cap:Math.max(I.plus.capMin,I.plus.capMult*et)},
{op:'x',value:I.mult.base,cap:I.mult.cap,step:eE},
],
decorative:true,
};


const ef=['fx','weapons','zombies','crowd','hold','chase','escort','boss','gates','pickups','troops','squad'];

const t=j.common.types;

const eH={gates:true,wave:true,crate:true,coins:true};



const eM=Object.freeze({slam:'dodge.slam',charge:'dodge.charge',lane:'dodge.charge',car:'dodge.car',
spit3:'dodge.acid',rain:'dodge.acid',stomp:'boss.stomp'});

const eF=Object.freeze({
hulk:[null,null,'boss.hulk.2','boss.hulk.3'],spitterQueen:[null,null,'boss.spitterQueen.2','boss.spitterQueen.3'],
juggernaut:[null,null,'boss.juggernaut.2','boss.juggernaut.3'],colossus:[null,null,'boss.colossus.2','boss.colossus.3'],
});

const eP=(()=>{
const r={};
for(let i=0;i<D.sections.length;i++)for(const a of D.sections[i].ids)r[a]='seen:'+a;
return Object.freeze(r);
})();
const eG=Object.freeze(D.cards.reduce((a,e)=>{a[e]=true;return a;},{}));

const eV=Object.freeze({'+':'gate.plus','-':'gate.minus',x:'gate.mult','/':'gate.div',item:'gate.item',max:'gate.toll'});
const eY=t.map((t)=>'zombie.'+t);
const l='crate';

const eB=Object.freeze({red:true,single:true});






function Y(a){
for(let i=0;i<L.length;i++){
const t=L[i];
if(a>=t.L[0]&&a<=t.L[1])return(t.band[0]+t.band[1])/2;
}
const t=L[L.length-1];
return(t.band[0]+t.band[1])/2;
}


function ee(e){
let r=0,p=0;
for(let i=0;i<t.length;i++){
const a=t[i];
const n=e[a]|0;
if(n>0){r+=n;p+=n*j[a].speed;}
}
return r>0?p/r:0;
}


function eW(e){
let a=0;
for(let i=0;i<t.length;i++)a+=e[t[i]]|0;
return a;
}


function ep(e,n){
for(let i=0;i<t.length;i++){
const a=t[i];
if((n[a]|0)>0&&e[a]>0)return e[a]/j[a].baseHp;
}
return 1;
}


function U(e,n){
if(n===1)return e;
const r={};
for(let i=0;i<t.length;i++){
const a=t[i];
if(e[a]!==undefined)r[a]=Math.max(F.minHp,Math.round(e[a]*n));
}
return r;
}


function B(t){
const s=e.endless.e;
return Math.min(s.cap,s.base*Math.pow(s.growth,t));
}





function eK(n,a){
const t=e.endless;
const c=t.bandPerD>0?t.bandPerD:0;
const s=t.bandMax>0?t.bandMax:a;
return Math.max(a,Math.min(s,a+c*n));
}


function V(a){
const s=e.endless.speed;
return Math.min(s.cap,s.base+s.per*a);
}


function eg(i){
let t=n.archetypes[i];
let r=0;
while(t&&!t.phases&&t.base&&r<8){t=n.archetypes[t.base];r++;}
return t&&t.phases?t.phases:null;
}


function ev(e){
const r={};
if(e){
for(let i=0;i<e.length;i++){
const s=e[i].onEnter;
if(!s)continue;
for(let i=0;i<s.length;i++){
const e=s[i].spawn;
if(!e)continue;
for(let i=0;i<t.length;i++){
const a=t[i];
const n=e[a]|0;
if(n>0)r[a]=(r[a]|0)+n;
}
}
}
}
r.walker=(r.walker|0)+n.minionBurst.count;
return r;
}





function ey(t,n){
if(!t)return t;
const g=(e)=>{
const r={};
for(const i in e)r[i]=e[i];
if(e.kills>0)r.kills=Math.max(1,Math.round(e.kills*n));
if(e.killsPct>0)r.killsPct=e.killsPct*n;
if(e.min>0)r.min=Math.max(1,Math.round(e.min*n));
return r;
};
const a=[];
for(let i=0;i<t.length;i++){
const e=g(t[i]);
if(t[i].onEnter){
e.onEnter=[];
for(let a=0;a<t[i].onEnter.length;a++)e.onEnter.push(t[i].onEnter[a].attack?g(t[i].onEnter[a]):t[i].onEnter[a]);
}
a.push(e);
}
return a;
}


function h(t){return Math.round(t/n.hpRound)*n.hpRound;}


function eb(L,s,u,a,t){



const e={
level:L,seed:s,endless:u,phase:'run',
distance:0.5,length:a.length,roadSpeedBase:a.roadSpeed,elapsed:0.5,
coins:0.5,breakdown:{kills:0.5,gates:0.5,piles:0.5,boss:0.5,bonus:0.5},
kills:0,killsByType:{walker:0,runner:0,crawler:0,brute:0,spitter:0},
gatesPassed:0,gatesMaxed:0,gatesFlipped:0,peakSquad:0,soldiersLost:0,
lostToRed:0,bossStartTime:-0.5,bossSeconds:0.5,survivors:0,stars:0,score:0.5,replay:t,waveHz:0.5,chunks:1,
hitsPerGate:[],finalVsBase:[],lostPerWave:[],hintsShown:[],

killCoins:0.5,
miniBossKills:0,
streakMult:0.5,
streakSeconds:0.5,
countAtBoss:0,
bossHpScale:0.5,
assist:0,
assistK:0,
kits:0,
rubberEvents:0,
redCapped:0,
bossTtkBand:0,
eBoss:a.eBoss,
newBest:false,
};
e.distance=0;e.elapsed=0;e.coins=0;
const r=e.breakdown;r.kills=0;r.gates=0;r.piles=0;r.boss=0;r.bonus=0;
e.bossStartTime=-1;e.bossSeconds=0;e.score=0;e.waveHz=1;
e.killCoins=0;e.streakMult=1;e.streakSeconds=0;e.bossHpScale=1;
return e;
}


function eX(s){
return{
id:0,name:Q.hud.endless,seed:s,
length:e.endless.chunk,
roadSpeed:V(1),eBoss:B(1),
expected:[],events:[],
};
}





export class LevelRunner{
constructor(n){
this.ctx=n;


this._level=0;
this._seed=0;
this._endless=false;
this._script=null;
this._phase='idle';
this._finished=false;
this._finishing=false;


this._committed=false;
this._committing=false;
this._resultData=null;




this._theatreMs=0.5;this._theatreMs=0;

this._scriptCache=new Map();
this._prefetchQueue=[];
this._prefetchPending=false;
this._lastGenMs=0.5;this._lastGenMs=0;
this._genWarmPending=false;


this._reqOn=false;
this._reqKey='';
this._reqLevel=0;
this._reqSeed=0;
this._reqState='';
this._reqTries=0;
this._reqHandle=0;
this._reqRaf=false;
this._reqTick=()=>this._runRequest();

this._bossWarmAt=-0.5;this._bossWarmAt=-1;
this._bossWarmEv=null;

this._failStreak=new Map();

this._assistStreak=new Map();
this._assistSoldiers=0;

this._hardSet=0;
this._hardPay=1.5;
this._hardNew=false;
n.hard={on:false,mask:0,fuseS:0};
for(const i in g.bit)n.hard[i]=1.5;

this._type=d;
this._applyHard(0);
this._mode=null;
this._modeOn=false;
this._cause='';
this._firstMeet=false;
this._retype=false;
this._assistK=0;
this._reqType=d;
this._reqParts=null;

this.activity={decisions:0,eventsReached:0};

this._fires=0;
this._actM0=0.5;this._actM0=0;
this._pExp=0.5;this._pExp=1;this._pExpLevel=-1;
this._actEv=-1;
this._actTravel=0.5;this._actTravel=0;
this._actPrevX=0.5;this._actPrevX=0;
this._actLane=-1;
this._actMoved=false;
this._actDone=false;


this._cursor=0;
this._roadTarget=0.5;this._roadTarget=a.idleRoadSpeed;
this._progressAcc=0.5;this._progressAcc=0;
this._finishAt=0.5;this._finishAt=0;
this._bossAt=0;
this._bossReached=false;
this._bandMid=Y(1);
this._pendingEvent=null;


this._runupActive=false;
this._runupBursts=0;
this._runupIndex=0;
this._runupTimer=0;
this._runupGap=0;
this._runupUnits=null;
this._runupWave=null;
this._runupHp=null;


this._waveHz=0.5;this._waveHz=1;
this._lossHint=null;
this._waveCount=0;
this._lossesThisWave=0;




this._spawningEv=null;
this._spawnTaught=false;


this._lesserEv=-1;



this._crateHintUp=false;
this._gateEv=new Float64Array(J).fill(-1);
this._bossArch='';
this._zSeenRun=new Uint8Array(t.length);
this._runCards=[];


this._difficulty=1;
this._chunkEnd=0;
this._aheadGates=new Array(z).fill(null);
this._aheadCount=0;




this._holdOn=false;
this._holdShiftM=0.5;this._holdShiftM=0;
this._hpCap=endlessHpCap(1,1,{});
this._poolReserve=endlessPoolReserve({});



this._district=G(1);
this._lastRunKey=0;
this._lastGatesAt=-0.5;this._lastGatesAt=-1e9;


this._idleDist=0.5;this._idleDist=0;
this._idleNextGate=0;


this._partAt=new Float64Array(q);
this._partWave=new Array(q).fill(null);
this._partHp=new Array(q).fill(null);
this._partCount=0;


this._coinRaw=new Float64Array(f.length);
this._coinPaid=new Float64Array(f.length);


this._roadTweenT=-0.5;this._roadTweenT=-1;
this._roadTweenDur=0.5;this._roadTweenDur=1;
this._roadTweenFrom=0.5;this._roadTweenFrom=0;
this._roadTweenTo=0.5;this._roadTweenTo=0;


this._deathDistance=-1;

this._lastDistance=-0.5;this._lastDistance=-1;


this._evIds=new Int32Array(M).fill(-1);
this._evScript=new Array(M).fill(null);
this._gateIds=new Int32Array(J).fill(-1);
this._gateLane=new Array(J).fill(null);
this._gateHits=new Float64Array(J);

this._offs=[];
this._filming=false;
}






init(){
const r=this.ctx.events;
const e=this._offs;
e.push(r.on('coin:pickup',(p)=>this._onCoinPickup(p)));
e.push(r.on('zombie:die',(p)=>this._onZombieDie(p)));
e.push(r.on('gate:event',(p)=>this._onGateEvent(p)));
e.push(r.on('gate:spawn',(p)=>this._onGateSpawn(p)));
e.push(r.on('gate:hit',(p)=>this._onGateHit(p)));
e.push(r.on('gate:max',(p)=>this._onGateMax(p)));
e.push(r.on('gate:flip',(p)=>this._onGateFlip(p)));
e.push(r.on('gate:pass',(p)=>this._onGatePass(p)));
e.push(r.on('gate:miss',(p)=>this._onGateMiss(p)));
e.push(r.on('gate:commit',()=>this._onGateCommit()));
e.push(r.on('crowd:kills',(p)=>this._onCrowdKills(p)));
e.push(r.on('item:grant',(p)=>this._onItemGrant(p)));
e.push(r.on('boss:fight',(p)=>this._onBossFight(p)));
e.push(r.on('boss:attack',(p)=>this._onBossAttack(p)));
e.push(r.on('item:pickup',(p)=>this._onItemPickup(p)));
e.push(r.on('weapon:stored',()=>this._onWeaponStored()));



e.push(r.on('weapon:start',(p)=>this._onWeaponStart(p)));
e.push(r.on('crate:open',()=>{this._crateHintUp=false;this._release(l);}));



e.push(r.on('weapon:end',(e)=>{if(e&&typeof e.id==='string')this._release(e.id);}));
e.push(r.on('boss:phase',(p)=>this._onBossPhase(p)));
e.push(r.on('zombie:telegraph',(p)=>this._onZombieTelegraph(p)));
e.push(r.on('zombie:spawn',(p)=>this._onZombieSpawn(p)));
e.push(r.on('gate:step',(p)=>this._onGateStep(p)));
e.push(r.on('armor:change',(p)=>{if(p&&p.plates>0)this._codexSeen('hud.shield',false);}));
e.push(r.on('gear:start',(p)=>{if(p&&Number.isFinite(p.duration))this._codexSeen('hud.pills',false);}));
e.push(r.on('boss:dead',(p)=>this._onBossDead(p)));
e.push(r.on('squad:loss',(p)=>this._onSquadLoss(p)));
e.push(r.on('squad:dead',(p)=>this._onSquadDead(p)));
e.push(r.on('squad:count',(p)=>this._onSquadCount(p)));
e.push(r.on('state:change',(p)=>this._onStateChange(p)));

if(!this.ctx.run){
this.ctx.run=eb(0,0,false,{length:0,roadSpeed:a.idleRoadSpeed,eBoss:0},false);
this.ctx.run.phase='idle';
}
this._phase='idle';
this._genWarmPending=true;
return this;
}


get initSteps(){return this._genWarmPending?1:0;}








initStep(){
if(!this._genWarmPending)return 0;
this._genWarmPending=false;
let a=2;
while(e.authored[a]&&a<e.count)a++;
try{
levelGenerator(a,e.seedBase+a).step();
}catch(e){
A('level.warmup','level generator warm-up failed: '+(e&&e.message?e.message:e));
}
return 0;
}


reset(){
this._setPhase('idle');
this._finished=false;
this._cursor=0;
this._progressAcc=0;
this._finishAt=0;
this._bossReached=false;
this._pendingEvent=null;
this._runupActive=false;
this._runupIndex=0;
this._runupTimer=0;
this._lossHint=null;
this._waveCount=0;
this._lossesThisWave=0;
this._idleDist=0;
this._idleNextGate=0;
this._clearGateTables();
this._clearRunState();
}


_clearRunState(){
for(let i=0;i<z;i++)this._aheadGates[i]=null;
this._aheadCount=0;
for(let i=0;i<q;i++){this._partWave[i]=null;this._partHp[i]=null;}
this._partCount=0;
this._coinRaw.fill(0);
this._coinPaid.fill(0);
this._roadTweenT=-1;
this._deathDistance=-1;
this._lastDistance=-1;
this._holdOn=false;
this._holdShiftM=0;
}





_onDistanceJump(){
const e=this.ctx;
if(e.zombies)e.zombies.killAll('cleanup');
if(e.gates&&typeof e.gates.reset==='function')e.gates.reset();
if(e.pickups&&typeof e.pickups.reset==='function')e.pickups.reset();
this._clearGateTables();
for(let i=0;i<q;i++){this._partWave[i]=null;this._partHp[i]=null;}
this._partCount=0;
}


dispose(){
this._cancelRequest();
for(let i=0;i<this._offs.length;i++){
const a=this._offs[i];
if(typeof a==='function')a();
}
this._offs.length=0;
}





get level(){return this._level;}

get district(){return this._district;}
get endless(){return this._endless;}

get type(){return this._type;}
get firstMeet(){return this._firstMeet;}
get script(){return this._script;}
get phase(){return this._phase;}
get run(){return this.ctx.run;}





expectedSquad(t=0){
return this._expectedAt(this.ctx.world.distance-t);
}





waveHz(){return this._waveHz;}







showHint(t,L,e){
if(!t)return false;
const a=T[t];
if(a===undefined){A('level.hint.'+t,'unknown hint id '+t);return false;}


if(!e&&this._spawningEv&&this._spawningEv.hint===t)return false;
const r=this.ctx.save;
if(r&&r.hintDone(t))return false;
const n=this.ctx.run;
if(n&&n.hintsShown){
if(n.hintsShown.indexOf(t)!==-1)return false;
n.hintsShown.push(t);
}
c.id=t;
c.text=typeof a==='function'?a(L):a;
c.hold=e&&e.hold>0?e.hold:0;
c.until=e&&e.until!==undefined?e.until:null;
c.priority=!!(e&&e.priority);
c.event=e&&e.event>=0?e.event:-1;
this.ctx.events.emit('hint:show',c);
if(this._spawningEv)this._spawnTaught=true;
return true;
}



_release(t){
if(t===null||t===undefined)return;
eh.key=t;
this.ctx.events.emit('hint:release',eh);
}



_gateHold(t){
const i=Math.max(1,this.ctx.world.roadSpeed);
r.hold=-a.spawnZ/i;
r.until=t>=0?t:null;
r.priority=false;
r.event=t>=0?t:-1;
return r;
}







_codexSeen(a,i){
const t=eP[a];
const e=this.ctx.save;
if(!t||!e||e.hintDone(t))return false;
e.markHint(t);
if(!i||!eG[a]||this._phase==='idle')return false;
this._runCards.push(a);
em.id=a;
this.ctx.events.emit('codex:new',em);
return true;
}









start(t,n){
this._cancelRequest();
this._dropPrewarm();
this._commitPending();
t=Math.max(1,Math.floor(Number(t)||1));
const a=this._typeOf(t);
const p=a.base==='standard'?e.authored[t]:null;
const i=this._seedOf(t,n);
if(!this._partsReady(a))A('level.unprepared','level started before level.prepareFor');
const s=p||this._generatedScript(t,i,a.base);
this._level=t;
this._type=a;
this._endless=false;
this._difficulty=1;
this._bandMid=Y(t);
this._beginRun(s,i);
this._applyAssist();
}









requestStart(n,i){
const L=Math.max(1,Math.floor(Number(n)||1));
const s=this._seedOf(L,i);
const e=this._typeOf(L);
this._cancelRequest();
const t=L+'|'+s+'|'+e.base;
const a=this._hasScript(L,t,e);
if(a&&this._partsReady(e)){this.start(L,s);return true;}
if(!a)this._jobFor(t,L,s,e.base,true);
return this._request(L,s,e,t);
}


requestEndless(t){
this._cancelRequest();
if(this._partsReady(d)){this.startEndless(t);return true;}
return this._request(0,t,d,'');
}


_request(e,t,d,n){
this._reqOn=true;
this._reqKey=n;
this._reqLevel=e;
this._reqSeed=t;
this._reqType=d;
this._reqTries=0;
this._reqState=this.ctx.state?this.ctx.state.current:'';
const a=[];
this._reqParts=this._partsReady(d,a)?null:Promise.all(a);
this._scheduleRequest();
return false;
}


_startRequested(){
this._reqOn=false;
if(this._reqLevel>0)this.start(this._reqLevel,this._reqSeed);else this.startEndless(this._reqSeed);
}


_dropPrewarm(){const e=this.ctx.ui;if(e&&e.runReady===false)e.dropPrewarm();}


_typeOf(t){
const e=this.ctx.config;
return levelTypeOf(t,e&&e.debug&&typeof e.type==='string'?e.type:null);
}


_seedOf(t,n){
return(n!==undefined&&n!==null&&Number.isFinite(n))?(n>>>0):this._defaultSeed(t);
}


_hasScript(L,t,n){
return(n.base==='standard'&&!!e.authored[L])||this._scriptCache.has(t);
}


_jobFor(t,L,s,u,e){
let a=null;
for(let i=0;i<this._prefetchQueue.length;i++){
if(this._prefetchQueue[i].key===t){a=this._prefetchQueue[i];if(e)this._prefetchQueue.splice(i,1);break;}
}
if(!a){a={key:t,level:L,seed:s,base:u,gen:null,max:0,done:false};if(!e)this._prefetchQueue.push(a);}
if(e)this._prefetchQueue.unshift(a);
return a;
}


_stepJob(t,s){
try{
if(!t.gen)t.gen=levelGenerator(t.level,t.seed,t.base);
const o=P();
const c=t.gen.step();
const a=P()-o;
if(!(t.max>=a))t.max=a;
if(c!==null){t.done=true;this._cacheScript(t.key,Z(c));}
return Math.max(a,eL*t.max);
}catch(e){
t.done=true;
A('level.'+s,'level '+s+' failed: '+(e&&e.message?e.message:e));
return 0;
}
}


ready(n,i){
const L=Math.max(1,Math.floor(Number(n)||1));
const e=this._typeOf(L);
return this._hasScript(L,L+'|'+this._seedOf(L,i)+'|'+e.base,e)&&this._partsReady(e);
}


prepareFor(n,i){
const L=Math.max(1,Math.floor(Number(n)||1));
const s=this._seedOf(L,i);
const e=this._typeOf(L);
const t=L+'|'+s+'|'+e.base;
const a=[];
if(!this._hasScript(L,t,e)){
const r=this._jobFor(t,L,s,e.base,true);
a.push(new Promise((p)=>this._genSlices(r,p)));
}
this._partsReady(e,a);
const g=()=>this.ready(L,s);
return Promise.all(a).then(g,g);
}


_genSlices(t,a){
const e=typeof setTimeout==='function';
const g=()=>{
const o=P();
let r=0;
while(!t.done&&!this._scriptCache.has(t.key)){
r=this._stepJob(t,'prepare');
if(e&&P()-o+r+v>=ea)break;
}
if(!t.done&&!this._scriptCache.has(t.key)){setTimeout(g,0);return;}
const i=this._prefetchQueue.indexOf(t);
if(i>=0)this._prefetchQueue.splice(i,1);
a();
};
g();
}



_partsReady(a,e){
const n=this.ctx,m=n.render,r=n.ui;
let t=true;
if(r&&r.runReady===false){t=false;if(e)e.push(r.prepareRun());}
if(m&&typeof m.programsReady==='function'){
const d=typeof m.variantForLevel==='function'?m.variantForLevel(a.night):a.night;
if(!m.programsReady(d)){t=false;if(e&&typeof m.preparePrograms==='function')e.push(m.preparePrograms(d));}
}
const s=er[a.base];
if(s)for(let i=0;i<s.length;i++){
const m=n[s[i]];
if(m&&!m.programsReady){t=false;if(e&&typeof m.prepare==='function')e.push(m.prepare());}
}
return t;
}




get starting(){return this._reqOn;}



requestRestart(){
if(this._endless)return this.requestEndless(this._seed);
return this.requestStart(this._level,this._fails(this._level)?undefined:this._seed);
}








_scheduleRequest(p){
const e=typeof globalThis!=='undefined'?globalThis:null;
const g=!!(e&&typeof e.requestAnimationFrame==='function');
const t=!!(e&&typeof e.setTimeout==='function');
if(g&&(p||!t)){this._reqRaf=true;this._reqHandle=e.requestAnimationFrame(this._reqTick);}
else if(t){this._reqRaf=false;this._reqHandle=e.setTimeout(this._reqTick,0);}
else this._startRequested();
}

_cancelRequest(){
if(!this._reqOn)return;
this._reqOn=false;
const e=typeof globalThis!=='undefined'?globalThis:null;
if(this._reqHandle&&e){
try{
if(this._reqRaf&&typeof e.cancelAnimationFrame==='function')e.cancelAnimationFrame(this._reqHandle);
else if(!this._reqRaf&&typeof e.clearTimeout==='function')e.clearTimeout(this._reqHandle);
}catch(e){}
}
this._reqHandle=0;
}



_runRequest(){
this._reqHandle=0;
if(!this._reqOn)return;
const n=this.ctx.state;
if(n&&n.current!==this._reqState){this._reqOn=false;return;}
let t=false;
try{t=typeof document!=='undefined'&&!!document&&document.visibilityState==='hidden';}catch(e){t=false;}
if(t&&typeof globalThis!=='undefined'&&typeof globalThis.requestAnimationFrame==='function'){this._scheduleRequest(true);return;}
const e=this._reqKey;
const o=P();
let s=this._reqLevel===0||this._hasScript(this._reqLevel,e,this._reqType);
let r=0;
while(!s){
const t=this._prefetchQueue.length>0?this._prefetchQueue[0]:null;
if(!t||t.key!==e){s=true;break;}
r=this._stepJob(t,'request');
if(t.done){this._prefetchQueue.shift();s=true;}
if(!s&&P()-o+r+v>=ea)break;
}
if(!s){this._scheduleRequest();return;}
if(this._reqParts){
const r=this._reqParts,a=()=>{if(this._reqOn&&this._reqKey===e)this._scheduleRequest();};
this._reqParts=null;
r.then(a,a);
return;
}

const a=[];
if(this._reqTries<eC&&!this._partsReady(this._reqType,a)){
this._reqTries++;
this._reqParts=Promise.all(a);
this._scheduleRequest();
return;
}
this._startRequested();
}










_defaultSeed(t){
const s=e.authored[t];
if(s)return s.seed;
const n=e.curve.retrySeedStep|0;
return e.seedBase+t+n*this._fails(t);
}


_fails(t){return this._failStreak.get(this._hardSet?t+1e4:t)|0;}


setHard(t){this._hardSet=(t|0)&((1<<g.mods.length)-1);}


_applyHard(t){
const e=this.ctx.hard,a=this._type.base;
if(g.noBoss.indexOf(a)>=0)t&=7;
e.on=t>0;e.mask=t;
for(const i in g.bit)e[i]=t&g.bit[i]?g[i]:1;
if(e.hp>1)e.hp=a==='chase'?1:hardHp(this._level,a);
e.fuseS=t&8?g.fuseS:0;
this._hardPay=hardPay(t);
}





_generatedScript(L,s,i){
const e=L+'|'+s+'|'+i;
const n=this._scriptCache.get(e);
if(n){this._noteGen(0,true);return n;}
const o=P();

let a=null;
for(let i=0;i<this._prefetchQueue.length;i++){
if(this._prefetchQueue[i].key===e&&this._prefetchQueue[i].gen){a=this._prefetchQueue[i].gen;this._prefetchQueue.splice(i,1);break;}
}
let t=null;
if(a){while(t===null)t=a.step();}else t=generateLevel(L,s,i);
const r=Z(t);
this._noteGen(P()-o,false);
this._cacheScript(e,r);
return r;
}

_cacheScript(e,t){
if(this._scriptCache.size>=eA){
const t=this._scriptCache.keys().next().value;
this._scriptCache.delete(t);
}
this._scriptCache.set(e,t);
}


_noteGen(t,n){
this._lastGenMs=t;
const a=this.ctx.debug;
if(!a)return;
a.levelGenMs=Math.round(t*10)/10;
a.levelGenHits=(a.levelGenHits|0)+(n?1:0);
a.levelGenMisses=(a.levelGenMisses|0)+(n?0:1);
}





prefetch(n,i){
const L=Math.max(1,Math.floor(Number(n)||0));
if(!L)return;
const e=this._typeOf(L);
const s=this._seedOf(L,i);
const t=L+'|'+s+'|'+e.base;
if(this._hasScript(L,t,e))return;
this._jobFor(t,L,s,e.base,false);
this._schedulePrefetch();
}

_schedulePrefetch(){
if(this._filming)return;
if(this._prefetchPending||(this._prefetchQueue.length===0&&!(this.ctx.boss&&this.ctx.boss.working)))return;
this._prefetchPending=true;
const g=(e)=>{this._prefetchPending=false;this._runPrefetch(e);};
const e=typeof globalThis!=='undefined'?globalThis:null;
if(e&&typeof e.requestIdleCallback==='function')e.requestIdleCallback(g,{timeout:eN});
else if(e&&typeof e.setTimeout==='function')e.setTimeout(g,eR);
else this._prefetchPending=false;
}




_runPrefetch(e){
const t=this.ctx.state;
if(t&&(t.is('playing')||t.is('paused'))){this._prefetchQueue.length=0;return;}
const o=P();
const g=!!(e&&typeof e.timeRemaining==='function');
let s=true,r=0;
while(this._prefetchQueue.length>0){
const t=this._prefetchQueue[0];
if(this._scriptCache.has(t.key)){this._prefetchQueue.shift();continue;}
if(!s&&(g?e.timeRemaining()<Math.max(eI,r+v):P()-o+r+v>=eS))break;
s=false;
r=this._stepJob(t,'prefetch');
if(t.done)this._prefetchQueue.shift();
}
const n=this.ctx.boss,a=this.ctx.ui,p=BOSS_LOOK.build.idleMs;
if(this._prefetchQueue.length===0&&n&&n.working&&(!a||a.runReady!==false))n.work(g?Math.min(p,e.timeRemaining()):p/2);
this._schedulePrefetch();
}


_wantBoss(d,t){
const e=this.ctx.boss;
if(e&&e.want&&g.noBoss.indexOf(this._typeOf(d).base)<0)e.want(W(d),t);
}


_wantEndless(t){
const e=this.ctx.boss,a=n.endlessRotation;
if(!e||!e.want)return;
if(t===null){e.want(a[0],true);return;}
for(let i=0;i<t.length;i++){
if(t[i].type==='boss'){e.want(a[(a.indexOf(t[i].archetype)+1)%a.length]);e.want(t[i].archetype);}
}
}


_onStateChange(p){
if(!p)return;
if(this._reqOn&&p.to!==this._reqState)this._cancelRequest();
const n=this.ctx.save;
const t=n&&n.data?Math.max(1,n.data.highestUnlocked|0):1;
switch(p.to){
case'complete':
if(!this._endless&&this._level>0){this.prefetch(this._level+1);this._wantBoss(this._level+1);}
break;
case'gameover':
if(!this._endless&&this._level>0){this.prefetch(this._level,this._defaultSeed(this._level));this._wantBoss(this._level);}
break;
case'title':
case'levels':
this.prefetch(t);
this._wantBoss(t);
if(!this._endless&&this._level>0)this.prefetch(this._level);


if(p.to==='levels')for(let i=t-1,a=0;i>=2&&a<e.count;i--,a++)this.prefetch(i);
break;
default:
break;
}
this._schedulePrefetch();
}


startEndless(n){
this._cancelRequest();
this._dropPrewarm();
this._commitPending();
const r=this.ctx.config;
let i;
if(n!==undefined&&n!==null&&Number.isFinite(n))i=n>>>0;
else if(r&&r.seed!==undefined&&r.seed!==null&&Number.isFinite(r.seed))i=r.seed>>>0;
else i=Date.now()&ex;
const a=eX(i);
const t=generateChunk(1,i,0);
for(let i=0;i<t.length;i++)a.events.push(t[i]);
this._type=d;
this._level=eo(1);
this._endless=true;
this._difficulty=1;
this._chunkEnd=e.endless.chunk;
this._bandMid=Y(Math.min(this._level,e.endless.bandMaxLevel||Infinity));
this._beginRun(a,i);
}





restart(){
if(this._endless)this.startEndless(this._seed);
else this.start(this._level,this._fails(this._level)?undefined:this._seed);
}


quitToTitle(){
const e=this.ctx;
this._cancelRequest();
this._commitPending();

const n=e.save;
const r=n&&n.data?Math.max(1,n.data.highestUnlocked|0):1;
const t=e.scenes?e.scenes.next(r,true):null;
this._district=t?DISTRICTS[t.place]:G(r);
this._undoRuntimeState(a.idleRoadSpeed);
this._applyHard(0);
this._applyDistrict(0,false);
if(e.zombies)e.zombies.killAll('cleanup');
this._resetSystems();
this._mode=null;
this._modeOn=false;
this._setPhase('idle');
this._finished=false;
this._committed=false;
this._resultData=null;
this._cursor=0;
this._finishAt=0;
this._runupActive=false;
this._lossHint=null;
this._pendingEvent=null;
this._clearGateTables();
this._clearRunState();
this._idleDist=0;
this._idleNextGate=0;
this._roadTarget=a.idleRoadSpeed;
if(t)this._filming=e.scenes.play(t,true);
e.state.set('title');
if(e.render)e.render.idleCamera(true);
if(e.audio)e.audio.setMusic(this._filming?'none':'menu');
this._emitDistrict(0,'title',false);
}


arrive(t){
this._district=t;
this._filming=false;
if(this.ctx.audio)this.ctx.audio.setMusic('menu');
this._schedulePrefetch();
}



_film(){
const e=this.ctx,s=e.scenes;
if(!s)return false;
if(s.on){s.end();return false;}
const t=s.next(this._level,false);
if(!t)return false;
if(e.save)e.save.flushNow();
this._finishing=false;
this._finishAt=this._theatreNow()+t.seconds*1000;
this._roadTweenT=-1;this._roadTarget=t.road;
if(e.engine){e.engine.lockInput(true);e.engine.freezeQuality(t.seconds+1);}
return s.play(t,false);
}







_applyDistrict(t,a){
const e=this.ctx.render;
if(e&&typeof e.setDistrict==='function')e.setDistrict(this._district,t);
if(e&&typeof e.setNight==='function')e.setNight(!!a,t);
}




_emitDistrict(n,L,s,i){
const t=this._district;
if(!t)return;
const a=p.levelsPerDistrict>0?p.levelsPerDistrict:5;
w.id=t.id;
w.name=t.name;
w.index=t.index;
w.label=t.label;
w.accent=t.accent;
w.seconds=n;
w.reason=L;
w.banner=!!s;
w.first=!!i;
w.step=this._endless||L==='title'?0:((Math.max(1,this._level)-1)%a)+1;
w.steps=a;
const e=L==='title'?'':this._type.key;
w.modeKey=e;
w.modeName=e&&Q.modes&&typeof Q.modes[e]==='string'?Q.modes[e]:'';
w.modeColor=e?N[e].color:0;
this.ctx.events.emit('district:change',w);
}


_districtFogNear(s){
const t=this._district?this._district.fog:null;
if(s)return t&&t.runupNear>0?t.runupNear:a.fog.runupNear;
return t&&t.near>0?t.near:a.fog.near;
}


_districtFogFar(){
const t=this._district?this._district.fog:null;
return this._fogFar()*(t&&t.farScale>0?t.farScale:1);
}








_stepDistrictRotation(){
const t=districtForChunk(this._difficulty);
if(!t||t===this._district)return;
const w=this.ctx.world;
const s=p;
const i=s.endlessChunksPerDistrict>0?s.endlessChunksPerDistrict:1;
const c=Math.floor((this._difficulty-1)/i)*i*e.endless.chunk;
const q=w.distance-c>=s.fadeDeferMaxM;
if(!q){
if(w.bossActive)return;
if(w.distance-this._lastGatesAt<-a.spawnZ+s.fadeGateClearZ)return;
const t=this._script.events;
for(let i=this._cursor;i<t.length;i++){
const e=t[i];
if(e.type!=='gates')continue;
if(e.at-w.distance<s.fadeNextGateFrac*s.fadeSeconds*w.roadSpeed)return;
break;
}
}
this._district=t;
this._applyDistrict(s.fadeSeconds,false);
this._emitDistrict(s.fadeSeconds,'rotate',true,true);
}









_undoRuntimeState(t){
const e=this.ctx;
const n=e.engine;
this._filming=false;
if(e.scenes)e.scenes.cancel();
if(n){
if(e.state&&e.state.is('paused'))n.resume();
n.setTimeScale(1,0);
n.lockInput(false);
n.resetLevelClock();
n.resetSteering();
}
const w=e.world;
w.roadSpeedBase=t;
w.roadSpeed=t;
w.distance=0;
w.squadX=0;
w.squadHalfWidth=0;
w.squadDepth=0;
w.squadCount=0;
w.invulnerable=false;
w.bossActive=false;
w.bossZ=0;
w.bossX=0;
w.despawnZ=a.despawnZ;
const r=e.render;
if(r){
r.cancelDolly();
r.setBloomStrength();
r.setDesaturate(0);
r.gameOverCamera(false);
r.idleCamera(false);
if(r.env)r.env.setFog(this._districtFogNear(false),this._districtFogFar(),0);
}
if(e.audio)e.audio.duck(0,0);
if(e.weapons)e.weapons.pauseTimers(false);
}


_resetSystems(){
const t=this.ctx;
for(let i=0;i<ef.length;i++){
const e=t[ef[i]];
if(e&&typeof e.reset==='function')e.reset();
}
}

_fogFar(){
const q=this.ctx.quality;
return q&&q.params?q.params.fogFar:a.fog.far;
}

_propDensity(){
const q=this.ctx.quality;
return q&&q.params?q.params.propDensity:QUALITY_TIERS.high.propDensity;
}


_beginRun(t,e){
const r=this.ctx;
this._script=t;
this._seed=e;
this.activity.decisions=0;this.activity.eventsReached=0;
this._fires=0;this._actM0=r.input?r.input.activityM:0;
this._actEv=-1;this._actTravel=0;this._actLane=-1;this._actMoved=false;this._actDone=false;




this._district=this._endless?districtForChunk(1):G(this._level);
const c=this._endless?-1:this._level;
const k=p.levelsPerDistrict>0?p.levelsPerDistrict:5;
const d=c!==this._lastRunKey&&(this._endless||(this._level-1)%k===0);
this._lastRunKey=c;
this._spawningEv=null;
this._gateEv.fill(-1);
this._lesserEv=-1;
this._crateHintUp=false;
this._bossArch='';
this._zSeenRun.fill(0);
this._runCards.length=0;
this._lastGatesAt=-1e9;
this._undoRuntimeState(t.roadSpeed);
const a=this._type;
this._applyDistrict(0,a.night);


const g=er[a.base];
for(let i=0;i<b.length;i++){
if(g&&g.indexOf(b[i])>=0)continue;
const e=r[b[i]];
if(e&&typeof e.cancelPrepare==='function')e.cancelPrepare();
}

r.rng=new Rng(e);
r.rngFx=r.rng.fork(ew);
r.rngShot=r.rng.fork(ek);



const i=this._endless?null:en[a.base];
this._mode=i&&r[i]?r[i]:null;
this._modeOn=false;
this._cause='';
const n=r.save;
const o=(!this._endless&&n&&n.data&&n.data.levels)?n.data.levels[this._level]:null;
this._applyHard(this._endless?0:this._hardSet);
const s=r.hard,w=s.on&&n?n.hardOf(this._level):null;
this._hardNew=s.on&&(!w||n.markOf(s.mask)>n.markOf(w.m));
const u=!!o&&n.isReplay(this._level,a.key),S=u&&!this._hardNew;
this._retype=!!o&&o.clears>0&&!u;
const f=this._endless||!n?null:n.meetType(a.key);
this._firstMeet=!!f&&f.clears===0&&f.metAtFrontier>=N[a.key].debut+N.meetAfter;
this._assistK=s.on?0:this._assistSteps();
r.run=eb(this._level,e,this._endless,t,S);
r.run.assistK=this._assistK;

if(r.render&&r.render.env)r.render.env.setLevel(e,this._propDensity());
this._resetSystems();


this._cursor=0;
this._finished=false;
this._committed=false;
this._resultData=null;
this._progressAcc=0;
this._finishAt=0;
this._bossReached=false;
this._pendingEvent=null;
this._roadTarget=t.roadSpeed;
this._runupActive=false;
this._runupIndex=0;
this._runupTimer=0;
this._runupUnits=null;
this._runupWave=null;
this._runupHp=null;
this._waveHz=1;
this._lossHint=null;
this._waveCount=0;
this._lossesThisWave=0;
this._clearGateTables();
this._clearRunState();
this._bossAt=this._findBossAt(t);


this._bossWarmEv=null;
this._bossWarmAt=-1;
if(!this._endless){this._armBossWarm(t.events,0);this._wantBoss(this._level,true);}else this._wantEndless(null);
this._setPhase('run');

if(r.engine)r.engine.freezeQuality(QUALITY_TIERS.scaler.freezeLevelStart);
r.state.set('playing');

y.level=this._level;
y.seed=e;
y.endless=this._endless;
y.script=t;
y.district=this._district.id;
this._typeData(y,null);
r.events.emit('level:start',y);
this._emitDistrict(0,'start',true,d);

this._codexSeen('ctl.steer',false);this._codexSeen('ctl.pause',false);this._codexSeen('ctl.mute',false);
if(!this._endless)this._codexSeen('hud.progress',false);
}


_findBossAt(a){
const t=a.events,e=a.finale||'boss';
for(let i=0;i<t.length;i++)if(t[i].type===e)return t[i].at;
return a.length;
}

_clearGateTables(){
this._evIds.fill(-1);
this._evScript.fill(null);
this._gateIds.fill(-1);
this._gateLane.fill(null);
this._gateHits.fill(0);
this._gateEv.fill(-1);
}

_setPhase(t){
this._phase=t;
const e=this.ctx.run;
if(e)e.phase=t;
}






_expectedAt(p){
if(this._endless){



const i=Math.max(1,Math.floor((p-this._holdShiftM)/e.endless.chunk)+1);
return B(i);
}
const s=this._script;
if(!s)return 1;
const t=s.expected;
const q=t?t.length:0;
if(q===0)return s.eBoss||1;
if(p<=t[0].at)return t[0].e;
const a=t[q-1];
if(p>=a.at)return a.e;
for(let i=1;i<q;i++){
const a=t[i];
if(p<=a.at){
const e=t[i-1];
const r=a.at-e.at;
if(r<=0)return a.e;
return e.e+(a.e-e.e)*((p-e.at)/r);
}
}
return a.e;
}


_baseSpeed(){return this.ctx.world.roadSpeedBase;}





step(t){
const r=this.ctx;
const w=r.world;
const o=r.run;
const a=this._script;
if(!a)return;
this._trackActivity();



if(this._roadTweenT>=0){
this._roadTweenT+=t;
const e=this._roadTweenDur;
const a=this._roadTweenT>=e?1:this._roadTweenT/e;
w.roadSpeed=this._roadTweenFrom+(this._roadTweenTo-this._roadTweenFrom)*a;
if(a>=1)this._roadTweenT=-1;
}else{
w.roadSpeed=lerpExp(w.roadSpeed,this._roadTarget,e.curve.roadLerpRate,t);
}
w.distance+=w.roadSpeed*t;
o.distance=w.distance;
o.elapsed+=t;

const n=r.time&&r.time.scale>0?r.time.scale:1;
this._theatreMs+=(t/n)*1000;

const s=this._phase!=='won'&&this._phase!=='lost';
if(s&&this._lastDistance>=0&&w.distance-this._lastDistance>e.curve.staleEventSkipM)this._onDistanceJump();
this._lastDistance=w.distance;

if(s){

if(this._endless)this._stepEndless(t);




const s=a.events;
const n=e.curve.staleEventSkipM;
while(this._cursor<s.length&&s[this._cursor].at<=w.distance){
const e=s[this._cursor];



if(this._holdOn&&eH[e.type]===true)break;
this._cursor++;
if(w.distance-e.at>n&&e.type!=='runup'&&e.type!=='boss'&&e.type!==a.finale)continue;
this._fireEvent(e);
}


if(this._partCount>0)this._stepParts(w.distance,n);


if(this._runupActive)this._stepRunup(t);



if(this._crateHintUp){
const e=r.pickups;
if(!e||!e.hasClosedCrateAhead()){this._crateHintUp=false;this._release(l);}
}


if(this._bossWarmAt>=0&&w.distance>=this._bossWarmAt)this._warmBossPath();
}


this._progressAcc+=t;
if(this._progressAcc>=1/K.ui.hudHz){
this._progressAcc-=1/K.ui.hudHz;
this._emitProgress();
}


if(!this._finished&&this._finishAt>0&&this._theatreNow()>=this._finishAt){
this._finishAt=0;
this.finish(this._phase==='won');
}
}





_theatreNow(){
const r=this.ctx.time;
return(r&&Number.isFinite(r.theatre))?r.theatre:this._theatreMs;
}

_emitProgress(){
const w=this.ctx.world;
const f=this._script;


const a=(this._phase==='lost'&&this._deathDistance>=0)?Math.round(this._deathDistance):w.distance;
if(this._endless){

const t=e.endless.chunk;
const g=(this._difficulty-1)*t;
o.distance=a;
o.length=this._difficulty*t;
o.fraction=H((a-g)/t,0,1);
}else{
o.distance=a;
o.length=f.length;
o.fraction=f.length>0?H(a/f.length,0,1):0;
}
this.ctx.events.emit('level:progress',o);
}


_stepEndless(t){
const r=this.ctx;
const w=r.world;
const a=r.run;
const n=e.endless.chunk;


const c=Math.floor(w.distance/n)+1;
if(c!==this._difficulty){
this._difficulty=c;
this._level=eo(c);
a.level=this._level;
this._bandMid=Y(Math.min(this._level,e.endless.bandMaxLevel||Infinity));
w.roadSpeedBase=V(c);
a.roadSpeedBase=w.roadSpeedBase;
this._script.roadSpeed=w.roadSpeedBase;
this._script.eBoss=B(c);
a.eBoss=this._script.eBoss;
if(this._phase==='run')this._roadTarget=w.roadSpeedBase;
}


if(w.distance>=this._chunkEnd-e.endless.bufferM)this._appendChunk();


this._stepDistrictRotation();


const i=s.endless;
a.streakSeconds+=t;
while(a.streakSeconds>=i.streakSeconds){
a.streakSeconds-=i.streakSeconds;
a.streakMult*=i.streakMult;
}

a.score+=w.roadSpeed*t*i.metre*a.streakMult*this._scorePressure();
}


_scorePressure(){
return s.endless.pressure?O(this._difficulty):1;
}


_appendChunk(){
const r=this.ctx;
const o=r.run;
const c=Math.floor(this._chunkEnd/e.endless.chunk)+1;

const t=generateChunk(c,this._seed,this._chunkEnd+this._holdShiftM);
this._applyRubberBand(t,c);
const a=this._script.events;
for(let i=0;i<t.length;i++)a.push(t[i]);
if(this._bossWarmAt<0)this._armBossWarm(t,0);
this._wantEndless(t);
this._chunkEnd+=e.endless.chunk;
this._script.length=this._chunkEnd;
o.length=this._chunkEnd;
o.chunks++;
_.index=c-1;
_.difficulty=c;
r.events.emit('endless:chunk',_);
}








_applyRubberBand(t,i){
const s=this.ctx.squad;
if(!s)return;
const n=e.endless.rubber;
if(!(s.count<n.low))return;
let a=null;
for(let i=0;i<t.length;i++){
if(t[i].type==='gates'){a=t[i];break;}
}
if(!a||Object.isFrozen(a))return;
const d=B(i);
const c=V(i);
const L=Math.max(n.lowBase,Math.round(n.lowFrac*d));
const p=gateDefaults('+',L,d,c);
a.layout='pair';
a.lanes=[{op:'+',value:L,cap:p.cap},{op:'+',value:L,cap:p.cap}];
a.guards=undefined;
}










_releaseHold(){
if(!this._holdOn)return;
this._holdOn=false;
const n=e.endless.miniBossHold;
const r=n&&n.releaseM>=0?n.releaseM:0;
const t=this._script?this._script.events:null;
const a=this._cursor;
if(!t||a>=t.length||Object.isFrozen(t[a]))return;
const s=this.ctx.world.distance+r-t[a].at;
if(!(s>0))return;
for(let i=a;i<t.length;i++)t[i].at+=s;
this._holdShiftM+=s;

if(this._bossWarmEv&&this._bossWarmAt>=0)this._bossWarmAt=Math.max(0,this._bossWarmEv.at-es);
const i=this.ctx.debug;
if(i)i.holdShiftM=Math.round(this._holdShiftM);
}


_stepParts(a,t){
const s=this.ctx.zombies;
let e=0;
while(e<this._partCount){
if(this._partAt[e]>a){e++;continue;}
if(s&&a-this._partAt[e]<=t)s.spawnWave(this._partWave[e],this._partHp[e]);
const i=this._partCount-1;
this._partAt[e]=this._partAt[i];
this._partWave[e]=this._partWave[i];
this._partHp[e]=this._partHp[i];
this._partWave[i]=null;
this._partHp[i]=null;
this._partCount=i;
}
}


_stepRunup(t){
this._runupTimer-=t;
while(this._runupActive&&this._runupTimer<=0){
this._spawnRunupBurst(this._runupIndex);
this._runupIndex++;
this._runupTimer+=this._runupGap;
if(this._runupIndex>=this._runupBursts)this._runupActive=false;
}
}


_spawnRunupBurst(p){
const s=this.ctx.zombies;
const r=this._runupWave;
const e=this._runupUnits;
const a=this._runupBursts;
if(!s||!r||!e)return;
let n=0;
for(let i=0;i<t.length;i++){
const b=t[i];
const z=e[b]|0;
if(r.units[b]===undefined)continue;
const c=Math.floor((z*(p+1))/a)-Math.floor((z*p)/a);
r.units[b]=c;
n+=c;
}
if(n>0)s.spawnWave(r,this._runupHp);
}






idleStep(t){
const e=this.ctx;
const w=e.world;
w.roadSpeed=a.idleRoadSpeed;
w.roadSpeedBase=a.idleRoadSpeed;
this._idleDist+=w.roadSpeed*t;
w.distance=this._idleDist;
if(this._filming)this._idleNextGate=this._idleDist;
else if(this._idleDist>=this._idleNextGate){
this._idleNextGate+=a.idleGateEveryM;
if(e.gates)e.gates.spawnEvent(eU);
}
if(e.squad)e.squad.step(t);
if(e.gates)e.gates.step(t);
}





_fireEvent(e){
switch(e.type){
case'gates':this._fireGates(e);break;
case'wave':this._fireWave(e);break;
case'crate':this._fireCrate(e);break;
case'coins':this._fireCoins(e);break;
case'hint':this._fireHint(e);break;
case'runup':this._fireRunup(e);break;
case'boss':this._fireBoss(e);break;
default:

if(this._mode&&e.type===this._script.finale)this._beginMode(e);
else if(!(this._mode&&this._mode.fireEvent(e)))A('level.event.'+e.type,'unknown script event type '+e.type);
break;
}
}




_beginMode(t){
this._modeOn=true;
if(this._mode.keepsRun!==true){
this._bossReached=true;
this._runupActive=false;
this._setPhase(en[this._type.base]);
}
k.threat=this.ctx.hard.surge;
k.assistK=this._assistK;k.firstMeet=this._firstMeet;k.seed=this._seed;
k.runDecisions=this.activity.decisions;k.event=t;
this._mode.begin(this._script,k);
k.event=null;
}


stopRoad(t,a){
const w=this.ctx.world;
const i=a>w.distance&&w.roadSpeed>0?2*(a-w.distance)/w.roadSpeed:t;
this._roadTarget=0;
this._roadTween(0,i);
}


_roadTween(t,n){
this._roadTweenFrom=this.ctx.world.roadSpeed;
this._roadTweenTo=t;
this._roadTweenDur=n>0?n:1e-6;
this._roadTweenT=0;
}


debugSkip(p){
const t=p||'run';
const w=this.ctx.world;
if(t==='run'&&this._script&&!this._endless&&(this._phase==='run'||this._phase==='runup')&&this._bossAt-ei>w.distance){
w.distance=this._bossAt-ei;
return true;
}
return!!(this._mode&&this._modeOn&&this._mode.debugSkip(t));
}







_fireHint(e){
if(e.id!=='crate'){this.showHint(e.id);return;}
const t=this.ctx.pickups;
if(t&&!t.hasClosedCrateAhead())return;
r.hold=K.ui.crateHintHoldSeconds>0?K.ui.crateHintHoldSeconds:0;
r.until=l;
r.priority=false;
r.event=-1;
if(this.showHint(e.id,undefined,r))this._crateHintUp=true;
}








_guardEndlessGate(t){
const r=this.ctx;
const s=r.squad;
if(!s||Object.isFrozen(t))return;
const w=r.world;

const i=Math.max(1,Math.floor((t.at-this._holdShiftM)/e.endless.chunk)+1);
const d=B(i);
const c=V(i);

const v=-a.spawnZ;
let u=0;
for(let i=0;i<this._aheadCount;i++){
const e=this._aheadGates[i];
if(e&&e.at+v>=w.distance)this._aheadGates[u++]=e;
}
for(let i=u;i<this._aheadCount;i++)this._aheadGates[i]=null;
this._aheadCount=u;
const n=s.count;
let L=n;
for(let i=0;i<this._aheadCount;i++)L=eventWorstCase(this._aheadGates[i],L,c);
const y=L;
L=eventWorstCase(t,L,c);
const o=r.profile&&r.profile.fireRate>0?r.profile.fireRate:F.fireRate;
const l=endlessGateGuard(t,n,L,d,c,o,y,endlessParams(i).gainCap);
if(l)this.ctx.run.rubberEvents=(this.ctx.run.rubberEvents|0)+1;
if(this._aheadCount<z)this._aheadGates[this._aheadCount++]=t;
}










_capRedLanes(t){
const n=e.curve.redCap;
const r=this.ctx.squad;
if(!n||!r||e.authored[this._level]||!t.lanes)return t;
const s=t.layout==='single'?n.single:n.multi;
if(!(s>0))return t;
if(n.scope==='single'&&t.layout!=='single')return t;
const L=Math.max(I.generation.minValue,roundDesign(s*r.count));
let a=null;
for(let i=0;i<t.lanes.length;i++){
const e=t.lanes[i];
if(e.op!=='-'||!(e.value>L))continue;
if(!a)a=t.lanes.slice();
const s=e.flipCap>0?e.flipCap:e.value;
a[i]=Object.assign({},e,{value:L,flipCap:n.keepFlipCap?s:Math.min(s,L)});
}
if(!a)return t;
this.ctx.run.redCapped++;
return Object.assign({},t,{lanes:a});
}


_fireGates(e){
const r=this.ctx;
if(this._bossReached&&!this._endless)return;
const s=r.gates;
if(!s)return;
this._lastGatesAt=e.at;
if(this._endless)this._guardEndlessGate(e);
else e=this._capRedLanes(e);
this._pendingEvent=e;
this._spawningEv=e;
this._spawnTaught=false;
const n=s.spawnEvent(e);
this._spawningEv=null;
this._pendingEvent=null;
const z=n!==undefined&&n!==null&&n>=0;
if(z)this._bindEvent(n,e);





const c=z?n:-1;
let i=this._spawnTaught;
if(e.hint)i=this.showHint(e.hint,undefined,eB[e.hint]?this._gateHold(c):undefined)||i;
if(!i&&this._lesserEvil(e)&&this.showHint('lesser',undefined,this._gateHold(c)))this._lesserEv=c;


if(this._hasItemLane(e))this._specialsHint();
if(e.layout==='single')this._codexSeen('gate.single',false);
if(e.guards&&e.guards.length>0)this._codexSeen('gate.guards',false);

const f=e.guards;
if(!f||f.length===0||!r.zombies)return;
const w=r.world;
const v=this._baseSpeed();
const p=a.laneCenters[e.layout]||a.laneCenters.pair;
const y=a.laneWidth[e.layout]||a.laneWidth.pair;
const L=a.spawnZ+a.guardOffset;
const g=this._lowSideMult(this._expectedAt(w.distance));
for(let i=0;i<f.length;i++){
const s=f[i];
const e=s.units;
if(!e)continue;
if(this._endless)this._clampEndlessUnits(e);
const x=H(s.lane|0,0,p.length-1);
const k=p[x];
const l=ee(e);
const q=w.distance+((-a.spawnZ-a.guardOffset)*v)/(v+l);


const c=this._expectedAt(q);
let d=U(s.hp||R(c,v,e,this._bandMid),this._liveHpMult(s.hp?c:0)*g*r.hard.hp);
if(this._endless)d=this._capEndlessHp(d,e,c);
S.guardEventId=z?n:-1;
S.guardLane=x;
S.lunge=false;
const o=eW(e);
let u=0;
for(let i=0;i<t.length;i++){
const b=t[i];
const z=e[b]|0;
for(let i=0;i<z;i++){

const i=Math.max(0,y-2*j[b].radius);
const s=o>1?k-i/2+(i*(u+0.5))/o:k;
const e=L+r.rng.range(-a.guardOffset*0.1,a.guardOffset*0.1);
const t=d[b]!==undefined?d[b]:j[b].baseHp;
r.zombies.spawn(b,s,e,t,S);
u++;
}
}
}
}


_fireWave(s){
const r=this.ctx;
const e=r.zombies;
const t=s.units;
if(!e||!t)return;
if(this._endless)this._crowdEndlessWave(t);
if(this._endless)this._clampEndlessUnits(t);
const v=this._baseSpeed();
const l=ee(t);
const i=r.world.distance+(-a.spawnZ*v)/(v+l);





const c=this._expectedAt(i);
const n=s.hp?s.hp:R(c,v,t,this._bandMid);
let d=U(n,(s.hpMult||1)*this._liveHpMult(s.hp?c:0)*this._lowSideMult(this._expectedAt(r.world.distance))*r.hard.hp);
if(this._endless)d=this._capEndlessHp(d,t,c);
if(s.lag)this._spawnStaggered(s,d);
else e.spawnWave(s,d);
this._noteWaveSpawned(ep(d,t));
if(s.hint)this.showHint(s.hint);


if(s.hintOnLoss)this._lossHint=s.hintOnLoss;
}








_crowdEndlessWave(a){
const r=this.ctx.squad;
const d=B(this._difficulty);
const i=r?r.count:0;
const s=e.endless.crowdMax>1?e.endless.crowdMax:1;
const p=i>d&&s>1?Math.min(s,Math.sqrt(i/d)):1;
if(Object.isFrozen(a)||!(p>1))return;
const n=e.endless.wavePoolShare>0?e.endless.wavePoolShare:4;
for(let i=0;i<t.length;i++){
const e=t[i];
const r=a[e]|0;
if(r<=0)continue;
a[e]=Math.max(r,Math.min(Math.floor(j[e].pool/n),Math.round(r*p)));
}
}










_clampEndlessUnits(a){
const w=this.ctx.zombies;
if(!w||Object.isFrozen(a))return;
let n=0;
for(let i=0;i<t.length;i++){
const e=t[i];
const r=a[e]|0;
if(r<=0)continue;
const s=j[e].pool-w.aliveOfType(e)-this._poolReserve[e];
if(r>s){
const d=s>0?s:0;
n+=r-d;
a[e]=d;
}
}
if(n>0){
const e=this.ctx.debug;
if(e&&e.dropped)e.dropped['level.waveClamp']=(e.dropped['level.waveClamp']|0)+n;
}
}










_capEndlessHp(e,n,a){
const i=this.ctx.profile;
const z=i&&i.fireRate>0?(i.fireRate/X.rateBase)*i.damage:1;
const l=endlessHpCap(a,z,this._hpCap);
let s=false;
for(let i=0;i<t.length;i++){
const a=t[i];
if((n[a]|0)>0&&e[a]>l[a]){s=true;break;}
}
if(!s)return e;
const r={};
for(let i=0;i<t.length;i++){
const a=t[i];
if(e[a]!==undefined)r[a]=Math.min(e[a],l[a]);
}
return r;
}






_spawnStaggered(s,d){
const e=this.ctx.zombies;
const n=s.units;
const L=s.lag;
let a=null;
for(let i=0;i<t.length;i++){
const b=t[i];
const p=n[b]|0;
if(p<=0)continue;
const r=L[b]>0?L[b]:0;
if(r<=0||this._partCount>=q){
if(!a)a={};
a[b]=p;
continue;
}
const c={pattern:s.pattern,units:{},spread:s.spread,x:s.x};
c.units[b]=p;
const e=this._partCount++;
this._partAt[e]=s.at+r;
this._partWave[e]=c;
this._partHp[e]=d;
}
if(a)e.spawnWave({pattern:s.pattern,units:a,spread:s.spread,x:s.x},d);
}


_noteWaveSpawned(t){
const n=this.ctx.run;
this._waveHz=t;
n.waveHz=t;
if(this._waveCount>0){
n.lostPerWave.push(this._lossesThisWave);
this._histogram('lostPerWave',this._lossesThisWave);
}
this._lossesThisWave=0;
this._waveCount++;
}

_fireCrate(e){
if(this._bossReached&&!this._endless)return;
const t=this.ctx.pickups;
if(t)t.spawnCrate(e.item,e.x);
this._codexSeen('pickup.crate',false);
this._specialsHint();
}

_fireCoins(e){
if(this._bossReached&&!this._endless)return;
const t=this.ctx.pickups;
if(t)t.spawnCoinLine(e.x,e.count!==undefined?e.count:PICKUPS.coinLine.count);
this._codexSeen('pickup.coins',false);
}


_lesserEvil(t){
const e=t.lanes;
if(!e||e.length<2)return false;
for(let i=0;i<e.length;i++){const n=e[i]?e[i].op:'';if(n!=='-'&&n!=='/')return false;}
return true;
}

_hasItemLane(t){
const e=t.lanes;
if(!e)return false;
for(let i=0;i<e.length;i++)if(e[i]&&e[i].op==='item')return true;
return false;
}




_specialsHint(){
if(this._endless||e.authored[this._level])return;
this.showHint('specials');
}


_fireRunup(s){
const r=this.ctx;
const n=s.units;
if(this._phase==='run')this._setPhase('runup');
if(r.render&&r.render.env)r.render.env.setFog(this._districtFogNear(true),this._districtFogFar(),eq);
const v=this._baseSpeed();
el.secondsToBoss=Math.max(0,(this._bossAt-r.world.distance)/Math.max(v,1e-6));
r.events.emit('level:runup',el);
if(!n||!r.zombies)return;

const w=e.curve.runup;
const l=ee(n);
const i=r.world.distance+(-a.spawnZ*v)/(v+l);
const d=U(s.hp||R(this._expectedAt(i),v,n,this._bandMid),
(s.hpMult||1)*this._liveHpMult(s.hp?this._expectedAt(i):0)*this._lowSideMult(this._expectedAt(r.world.distance))*r.hard.hp);

const c={};
for(let i=0;i<t.length;i++){
const a=t[i];
if((n[a]|0)>0)c[a]=0;
}
this._runupUnits=n;
this._runupHp=d;
this._runupWave={pattern:s.pattern||w.pattern,units:c,spread:ej};
this._runupBursts=Math.max(1,s.bursts!==undefined?s.bursts|0:w.bursts);
this._runupGap=s.burstGap!==undefined?s.burstGap:w.burstGap;
this._runupIndex=0;
this._runupTimer=0;
this._runupActive=true;
this._noteWaveSpawned(ep(d,n));
this._lossHint=s.hintOnLoss||this._lossHint;
}


_fireBoss(t){
const r=this.ctx;
if(this._bossWarmEv===t){this._bossWarmAt=-1;this._bossWarmEv=null;}
const L=r.boss;
const w=r.world;
const o=r.run;
const s=this._endless||!!t.mini;
if(!s){
this._setPhase('bossIntro');
this._roadTarget=w.roadSpeedBase*a.bossRoadFactor;
this._roadTweenFrom=w.roadSpeed;
this._roadTweenTo=this._roadTarget;
this._roadTweenDur=n.intro.roadLerp>0?n.intro.roadLerp:1e-6;
this._roadTweenT=0;
this._bossReached=true;
}else if(this._phase==='run'||this._phase==='runup'){
this._setPhase('boss');
}
if(!L)return;
const c=t.archetype||W(this._level);
const l=t.phases||eg(c);
const i=this._endless?B(this._difficulty):this._script.eBoss;
const z=ev(l);



const b=U(t.minionHp||R(i,w.roadSpeedBase,z,this._bandMid),
(this._endless?this._miniMinionMult():this._liveHpMult(i)*this._lowSideMult(i))*(t.minionHp?1:(F.minionScale>0?F.minionScale:1)));
let u=t.hp;
if(!(u>0))u=h((this._endless?e.endless.miniBossHpPerE:n.hpPerE)*i);




const d=this._bossHpScale(i);
const g=n.squadScale;
u=(g&&g.minMult>0&&g.minMult<1&&!this._endless)?h(u*d):Math.max(u,h(u*d));
const f=t.hp>0?t.hp:h(n.hpPerE*i);
u=this._bossUnderFloor(u,f,s,i);
const v=this._bossTtkBand(u,s,i);
o.bossTtkBand=v>u?1:0;
u=v;
o.bossHpScale=d;
this._histogram('bossHpScale',d);


let y=t.phases;
if(this._endless){
const n=e.endless;
const s=O(this._difficulty);
const a=Math.pow(s,n.miniBossHpShare>=0?n.miniBossHpShare:1);
const i=Math.pow(s,n.miniBossKillsShare>=0?n.miniBossKillsShare:1);
if(a>1)u=h(u*a);
if(i>1)y=ey(t.phases||l,i);
}

this._bossArch=c;
this._codexSeen('boss.'+c,false);
this._codexSeen('hud.bossbar',false);

const m={id:t.id||('boss.'+c),archetype:c,hp:u,phases:y,minionHp:b,mini:s};
const p=n.valve&&n.valve.campaign;
if(p&&!s){
const s=isFinale(this._level);
m.enrageExtra=enrageExtra(p,c,(this.ctx.squad?this.ctx.squad.count:0)/(i*(this._script.toll?n.tollRef:1)));
m.valveAfter=(s&&p.afterMilestone>0?p.afterMilestone:p.after)+m.enrageExtra-r.hard.fuseS;
m.chew=Math.max(n.valve.perSec,Math.round((p.perSecFrac||0)*i));
m.chewRamp=p.rampPerSec>0?p.rampPerSec:0;
}


const k=(r.squad?r.squad.count:0)/i;
if(!s)m.capHp=Math.max(1,f*this._bossHpScale(i,Math.max(1,k))*Math.min(1,k));
if(t.x!==undefined)m.x=t.x;
if(t.z!==undefined)m.z=t.z;
L.spawn(m);

if(s&&this._endless&&e.endless.miniBossHold&&e.endless.miniBossHold.releaseM>=0)this._holdOn=true;
const q=r.squad;
o.countAtBoss=q?q.count:0;
this._histogram('countAtBoss',o.countAtBoss);
}


_armBossWarm(t,a){
for(let i=a;i<t.length;i++){
const e=t[i];
if(e.type!=='boss')continue;
this._bossWarmEv=e;
this._bossWarmAt=Math.max(0,e.at-es);
return;
}
}








_warmBossPath(){
const t=this._bossWarmEv;
this._bossWarmAt=-1;
this._bossWarmEv=null;
if(!t||!this.ctx.boss)return;
try{
const w=this.ctx.world;
const c=t.archetype||W(this._level);
const l=t.phases||eg(c);
const i=this._endless?B(this._difficulty):this._script.eBoss;
const z=ev(l);
U(t.minionHp||R(i,w.roadSpeedBase,z,this._bandMid),this._endless?this._miniMinionMult():this._liveHpMult(i)*this._lowSideMult(i));
const e=t.hp>0?t.hp:h(n.hpPerE*i);
this._bossTtkBand(this._bossUnderFloor(h(e*this._bossHpScale(i)),e,this._endless||!!t.mini,i),this._endless||!!t.mini,i);
if(this._endless)ey(l,2);
}catch(e){
A('level.bossWarm','boss warm-up failed: '+(e&&e.message?e.message:e));
}
}












_bossHpScale(c,i){
const r=this.ctx;
const e=n.squadScale,t=n.shopScale;
let a=1;
const s=i>0?i:Math.max(0,r.squad?r.squad.count:0)/Math.max(1,c);
if(e)a*=H(Math.pow(s,e.exp),(e.minMult>0&&!this._endless)?e.minMult:1,e.maxMult);
if(t){
const i=r.profile;
const p=i?(i.fireRate/X.rateBase)*i.damage*i.bossDamage:1;



a*=H(Math.pow(p>0?p:1,t.exp*(t.fade===false&&!this._endless?1:Math.min(1,s))),1,t.maxMult);
}
return a;
}


_bossUnderFloor(t,p,f,a){
const e=n.ttkBand;
const r=e&&e.under;
if(!r||!(bossUnderT(this._level)>0)||f||this._endless)return t;
const i=this.ctx.profile;
const s=this.ctx.squad?this.ctx.squad.count:0;
const d=a*(this._script.toll?n.tollRef:1);
if(!i||!(s>0)||!(a>0)||s>=d)return t;
const L=Math.max(r.minRatio>0?r.minRatio:0.25,s/d);
const o=p>0?p/(n.hpPerE*a):1;
const u=d*i.fireRate*i.damage*i.bossDamage*e.acc;

const l=r.effStatic>1&&!this._runCounted()?r.effStatic:1;
const c=h(u*bossUnderT(this._level)*o*Math.pow(1/L,(r.k>0?r.k:2)-1)*l);
return c>t?c:t;
}
















_bossTtkBand(t,f,d){
const e=n.ttkBand;
if(!e||f||this._endless)return t;
const r=this.ctx;
const i=r.profile;
const s=r.squad?r.squad.count:0;
if(!i||!(s>0))return t;
const p=(i.fireRate/X.rateBase)*i.damage*i.bossDamage;
const L=Math.pow(p>0?p:1,-e.shopExp);
const u=s*i.fireRate*i.damage*i.bossDamage*e.acc;






let a=t;
if(e.weakMin>0){
const c=h(u*e.weakMin*L);
if(c>a)a=c;
}
if(s<e.fromRatio*d)return a;
const o=(isFinale(this._level)?e.milestoneMin:e.min)*L;
const c=h(u*o);
if(!(c>a))return a;
const w=e.fadeWidth>0?(s/d-e.fromRatio)/e.fadeWidth:1;
return w>=1?c:h(a+(c-a)*w);
}








_miniMinionMult(){
const t=e.endless.miniMinions;
if(!t)return this._liveHpMult(B(this._difficulty));
let a=t.hpMult>0?t.hpMult:1;
if(t.pressureShare>0)a*=Math.pow(O(this._difficulty),t.pressureShare);
const i=this.ctx.profile;
if(i&&t.profileExp>0){
const e=(i.fireRate/X.rateBase)*i.damage;
if(e>0)a*=Math.pow(e,t.profileExp);
}
return a;
}








_liveHpMult(p){
const r=this.ctx;
const t=e.endless;
let a=1;


let d=this._endless&&t.profileExp>=0?t.profileExp:F.profileExp;
if(!this._endless)d=profileExpOf(this._level);
const i=r.profile;
if(i&&d>0){
const e=(i.fireRate/X.rateBase)*i.damage;

if(e>0&&this._endless)a*=Math.pow(e,d);
else if(e>0){
if(this._pExpLevel!==this._level){this._pExpLevel=this._level;this._pExp=shopOf(expectedRanksOf(this._level)).p;}
a*=shopComp(e,this._pExp,d,F.surplusExp);
}
}
if(this._endless){
const o=p>0?p:B(this._difficulty);
const i=r.squad?r.squad.count:0;

const s=t.liveExp>=0?t.liveExp:1;
if(i>o&&s>0)a*=Math.pow(i/o,s);
a*=endlessDesignMult(this._difficulty);
const n=eK(this._difficulty,this._bandMid);

const c=F.leakExp>0?F.leakExp:1;
a*=Math.pow((1-this._bandMid)/Math.max(0.05,1-n),c)*leakCalib(n)/leakCalib(this._bandMid);

const e=t.pressure;
a*=Math.pow(O(this._difficulty),e&&e.hpShare>=0?e.hpShare:1);
}
return a;
}








_lowSideMult(a){
const t=F.lowSide;
if(!t||this._endless||e.authored[this._level]||!(a>0))return 1;
const s=this.ctx.squad?this.ctx.squad.count:0;
if(!(s<a))return 1;
return Math.pow(Math.max(t.floor,s/a),t.exp);
}





_bindEvent(t,a){
const e=t&u;
if(e>=M)return;
this._evIds[e]=t;
this._evScript[e]=a;
}


_scriptEventFor(t){
const e=t&u;
if(e<M&&this._evIds[e]===t)return this._evScript[e];
return this._pendingEvent;
}


_gateSlot(e){
if(!e)return-1;
const t=e.id&u;
if(t>=J||this._gateIds[t]!==e.id)return-1;
return t;
}


_closeGate(t){
const e=this._gateHits[t];
const r=this.ctx.run;
r.hitsPerGate.push(e);
this._histogram('hitsPerGate',e);
this._gateIds[t]=-1;
this._gateLane[t]=null;
this._gateHits[t]=0;
this._gateEv[t]=-1;
}






_onGateEvent(p){
if(this._phase==='idle')return;
const t=this._pendingEvent;
if(t)this._bindEvent(p.eventId,t);
}

_onGateSpawn(p){
if(this._phase==='idle')return;
const e=p.gate;
if(!e)return;
const t=e.id&u;
if(t>=J)return;
const r=this._scriptEventFor(p.eventId);
const s=r?r.lanes:null;
this._gateIds[t]=e.id;
this._gateLane[t]=(s&&p.laneIndex>=0&&p.laneIndex<s.length)?s[p.laneIndex]:null;
this._gateHits[t]=0;
this._gateEv[t]=p.eventId>=0?p.eventId:-1;




if(e.op==='/'){
const s=this._gateLane[t];
if(!s||!(s.cap<=1))this.showHint('div',e.base,this._gateHold(p.eventId));
}
if(e.op==='max')this.showHint('toll',undefined,this._gateHold(p.eventId));


const a=eV[e.op];
if(a)this._codexSeen(a,false);
if(e.op==='item'&&e.item)this._codexSeen(e.item,true);
}


_onGateStep(p){
if(this._phase==='idle'||!p||!p.gate)return;
if(p.gate.op==='/'&&p.mult===1){
this._codexSeen('gate.zero',true);
this._lesserResolved(p.gate);
}
}





_lesserResolved(e){
if(this._lesserEv<0)return;
const t=this._gateSlot(e);
if(t<0||this._gateEv[t]!==this._lesserEv)return;
this._release(this._lesserEv);
this._lesserEv=-1;
}


_onGateHit(p){
const t=this._gateSlot(p.gate);
if(t<0)return;
this._gateHits[t]+=p.weight>0?p.weight:1;
const e=this._gateLane[t];
if(e&&e.hintOnHit)this.showHint(e.hintOnHit);
}

_onGateMax(){
if(this._phase==='idle')return;
this.ctx.run.gatesMaxed++;
this._codexSeen('gate.max',true);
}

_onGateFlip(p){
if(this._phase==='idle')return;
this.ctx.run.gatesFlipped++;
if(p&&p.gate&&p.gate.op==='-')this._lesserResolved(p.gate);
}


_onGatePass(p){
if(this._phase==='idle')return;
if(this._phase==='lost'||this._phase==='won')return;
const a=this.ctx.run;
a.gatesPassed++;

if((p.op==='-'||p.op==='/')&&p.after<p.before&&!(p.other&&p.other.op==='max'))a.lostToRed+=p.before-p.after;
const e=p.gate;
if(e){

const i=Math.abs(e.base);
let t=1;
if(i>0)t=(e.op==='x'||e.op==='/')?Math.abs(e.mult)/i:Math.abs(e.value)/i;
a.finalVsBase.push(t);
this._histogram('finalVsBase',t);
}
const t=this._gateSlot(e);
if(t>=0){
this._release(this._gateEv[t]>=0?this._gateEv[t]:null);
if(this._gateEv[t]===this._lesserEv)this._lesserEv=-1;
const s=this._gateLane[t];
if(s){
const t=s.hintOnPass;

if(t&&t.id&&p.after>=(t.ifCountAtLeast!==undefined?t.ifCountAtLeast:0))this.showHint(t.id,e?e.mult:undefined);
if(s.hintIfOtherBetter&&p.other&&p.other.wouldBe>p.after)this.showHint(s.hintIfOtherBetter);
}
this._closeGate(t);
}
if(this._endless)a.score+=s.endless.gate*a.streakMult*this._scorePressure();
}

_onGateMiss(p){
const t=this._gateSlot(p.gate);
if(t<0)return;
if(this._phase!=='idle')this._release(this._gateEv[t]>=0?this._gateEv[t]:null);
if(this._gateEv[t]===this._lesserEv)this._lesserEv=-1;
this._closeGate(t);
}


_onZombieDie(p){
if(this._phase==='idle')return;
if(p.cause==='cleanup'||p.cause==='bite')return;
const e=this.ctx.run;
e.kills++;
if(e.killsByType[p.type]!==undefined)e.killsByType[p.type]++;
if(this._endless)e.score+=s.endless.kill*e.streakMult*this._scorePressure();
}


_onCoinPickup(p){
if(this._phase==='idle'||this._finished)return;
if(this._committed&&!this._committing)return;

if(this._phase==='lost'&&eT.indexOf(p.source)!==-1)return;
if(p.source==='kill')this.ctx.run.killCoins+=p.amount;
this._addCoins(p.amount,p.source);
}


_onCrowdKills(p){
if(this._phase==='idle'||this._finished||!p)return;
if(this._committed&&!this._committing)return;
const e=this.ctx.run;
e.kills+=p.n|0;
if(p.coins>0){e.killCoins+=p.coins;this._addCoins(p.coins,'kill');}
}


_onItemGrant(p){
if(this._phase==='idle'||!p)return;
const e=PICKUPS.eventItems[p.id];
if(e&&e.kits>0)this.ctx.run.kits+=e.kits;
}








_addCoins(d,t){
const r=this.ctx;
const n=r.run;
let a=1;
const s=i.coinMultSources;
for(let i=0;i<s.length;i++){
if(s[i]===t){a*=r.profile?r.profile.coinMult:1;break;}
}
if(this._endless)a*=i.endlessPayout;
else if(n.replay)a*=i.replayPayout;
a*=this._hardPay;

if(!this._endless&&t==='kill'&&(this._phase==='boss'||this._phase==='bossIntro')&&i.bossFightKillMult>=0)a*=i.bossFightKillMult;
const u=d*a;
if(!(u>0))return;
const b=i.breakdownOf[t];
let e=f.indexOf(b!==undefined&&n.breakdown[b]!==undefined?b:'bonus');
if(e<0)e=f.length-1;
this._coinRaw[e]+=u;
const c=Math.floor(this._coinRaw[e]+1e-9);
const p=c-this._coinPaid[e];
if(p<=0)return;
this._coinPaid[e]=c;
this._creditCoins(e,p,t);
}


_creditCoins(d,t,a){
const r=this.ctx;
const e=r.run;
e.coins+=t;
e.breakdown[f[d]]+=t;
const n=r.save;
E.total=(n&&n.data?n.data.coins:0)+e.coins;
E.runTotal=e.coins;
E.delta=t;
E.source=a;
r.events.emit('coins:change',E);
}


_settleCoins(){
let r=0,p=0;
for(let i=0;i<f.length;i++){r+=this._coinRaw[i];p+=this._coinPaid[i];}
let a=Math.round(r)-p;
while(a>0){
let e=-1,p=0;
for(let i=0;i<f.length;i++){
const a=this._coinRaw[i]-this._coinPaid[i];
if(a>p+1e-9){p=a;e=i;}
}
if(e<0)break;
this._coinPaid[e]+=1;
this._creditCoins(e,1,f[e]==='bonus'?'bonus':'settle');
a--;
}
}

_onBossFight(){
if(this._phase==='idle'||this._finished)return;
const e=this.ctx.run;
if(this._phase==='bossIntro'||this._phase==='run'||this._phase==='runup')this._setPhase('boss');
e.bossStartTime=e.elapsed;



if(this._endless||this._modeOn)return;
this.showHint('boss');
if(this._storedCount()>0)this.showHint('bossFire');
}


_storedCount(){
const e=this.ctx.weapons;
let t=0;
try{t=e?e.storedCount|0:0;}catch(e){t=0;}
return t;
}










_onBossAttack(e){
if(this._phase==='idle'||this._finished||!e||this._modeOn)return;
if(e.kind==='chew'){this._codexSeen('boss.valve',false);return;}
this._attackLesson(eM[e.kind],e.delay);
}


_onZombieTelegraph(e){
if(this._phase==='idle'||this._finished||!e||e.kind!=='spit')return;
this._attackLesson('dodge.acid',e.duration);
}


_attackLesson(t,s){
if(!t)return;
const a=this.ctx;
const p=a.save,n=a.run,e=a.fx;
const d=s>0?s:0;
const f=K.slowmo.bossTutorial;
const u=!!(p&&!p.hintDone(t)&&n&&n.hintsShown&&n.hintsShown.indexOf(t)===-1);
const z=u&&!!f&&f[0]>0&&f[0]<1&&d>0&&!!e&&typeof e.slowmo==='function';
const L=z?d/f[0]+f[1]:d;
r.hold=L+(K.ui.hintHoldPadSeconds>0?K.ui.hintHoldPadSeconds:0);
r.until=null;
r.priority=true;
r.event=-1;

if(this.showHint(t,this._storedCount(),r)&&z)e.slowmo(f[0],d/f[0]+f[1]);
}


_onBossPhase(p){
if(this._phase==='idle'||this._finished||!p)return;
let i=this._bossArch;
const e=n.archetypes[i];
if(e&&e.base)i=e.base;
const r=eF[i];
const t=r?r[p.phase|0]:null;
if(t&&T[t]!==undefined)this.showHint(t);
}


_onZombieSpawn(p){
if(this._phase==='idle'||!p)return;
const e=t.indexOf(p.type);
if(e<0||this._zSeenRun[e])return;
this._zSeenRun[e]=1;
this._codexSeen(eY[e],false);
}








_onItemPickup(p){
if(this._phase==='idle'||!p)return;
this._crateHintUp=false;
this._release(l);
if(p.duplicate){this._codexSeen('pickup.duplicate',false);return;}
const t=p.item;
if(typeof t!=='string')return;
this._codexSeen(t,true);
if(t.indexOf('weapon.')===0||T[t]===undefined)return;
if(this._runCards.indexOf(t)!==-1){
const e=this.ctx.save,n=this.ctx.engine;

if(e&&typeof e.markHint==='function'&&!(n&&typeof n.inputIdleS==='function'&&n.inputIdleS()>K.ui.hintIdleS))e.markHint(t);
return;
}
this.showHint(t);
}






_onWeaponStored(){
if(this._phase==='idle')return;
this.showHint('fire');
this._codexSeen('ctl.fire',false);
this._codexSeen('hud.fire',false);
}


_onWeaponStart(e){
if(this._phase==='idle'||!e||typeof e.id!=='string')return;
this._fires++;
this._codexSeen('hud.pills',false);
if(T[e.id]===undefined)return;

r.hold=0;
r.until=e.id;
r.priority=false;
r.event=-1;
this.showHint(e.id,undefined,r);
}






_onBossDead(){
if(this._phase==='idle'||this._finished)return;
const r=this.ctx;
const e=r.run;
if(e.bossStartTime>=0){
e.bossSeconds=e.elapsed-e.bossStartTime;
this._histogram('bossTtk',e.bossSeconds);
}
if(this._endless){
e.miniBossKills++;
e.score+=s.endless.miniBoss*e.streakMult*this._scorePressure();
if(this._phase==='boss')this._setPhase('run');
this._roadTarget=r.world.roadSpeedBase;
this._releaseHold();
return;
}
if(this._phase==='won'||this._phase==='lost')return;
this._setPhase('won');
if(!this._cause)this._cause='boss';
const i=r.squad;
e.survivors=i?i.count:0;
if(i)i.setInvulnerable(Infinity);
if(r.zombies)r.zombies.killAll('cleanup');
this._finishAt=this._theatreNow()+n.death.resultsAfterMs;
}


_onSquadLoss(p){
if(this._phase==='idle')return;
const e=this.ctx.run;
e.soldiersLost++;
this._lossesThisWave++;
if(this._endless){e.streakMult=1;e.streakSeconds=0;}
if(p.cause==='bite'&&this._lossHint){
const t=this._lossHint;
this._lossHint=null;
this.showHint(t);
}
}


_onSquadDead(){
if(this._phase==='idle'||this._finished)return;
if(this._phase==='won'||this._phase==='lost')return;
const e=this.ctx;
this._setPhase('lost');
if(!this._cause)this._cause='squad';
this._deathDistance=e.world.distance;
if(e.fx)e.fx.slowmo(K.slowmo.squadDead[0],K.slowmo.squadDead[1]);
this._finishAt=this._theatreNow()+ez;
}

_onSquadCount(p){
if(this._phase==='idle')return;
const e=this.ctx.run;
if(p.count>e.peakSquad)e.peakSquad=p.count;
}


_histogram(t,a){
const e=this.ctx.debug;
if(!e||!e.enabled)return;
$.key=t;
$.value=a;
this.ctx.events.emit('debug:histogram',$);
}












finish(e,t){
if(this._finished||this._finishing)return;
if(t)this._cause=t;
if(this._phase!=='won'&&this._phase!=='lost'&&this._phase!=='idle'){
if(e)this._onBossDead();else this._onSquadDead();
return;
}
this._finishing=true;
this._finishAt=0;
this._runupActive=false;
this._lossHint=null;
this._partCount=0;
this._commit(e);
if(e&&!this._endless&&this._film())return;
if(this._endless)this._presentEndless();
else if(e)this._presentWon();
else this._presentLost();
this._finished=true;
this._finishing=false;
}


_commitPending(){
if(this._committed||this._finished)return;
if(this._phase!=='won'&&this._phase!=='lost')return;
this._commit(this._phase==='won');
}


_commit(e){
if(this._committed)return;
const n=this.ctx.run;

if(this._waveCount>0){
n.lostPerWave.push(this._lossesThisWave);
this._histogram('lostPerWave',this._lossesThisWave);
this._lossesThisWave=0;
this._waveCount=0;
}
this._committing=true;
try{
if(this._endless)this._commitEndless();
else if(e)this._commitWon();
else this._commitLost();
}finally{
this._committing=false;
this._committed=true;
if(this._modeOn)this._mode.end();
}
}


_modeStat(){
const r=eD;
r.holdActions=0;r.holdSurgeWindows=0;r.staggers=0;r.lineHeld=false;r.kits=0;r.kills=0;r.total=0;r.surgesCleared=0;
r.presses=0;r.score=0;r.bonus=0;
r.eased.fill(false);
this._mode.stat(r);
return r;
}


_modeScore(e,n){
return e?(n&&e.lineHeld?s.hold.lineHeld:0)+s.hold.stagger*(e.staggers|0)+Math.round(e.score>0?e.score:0):0;
}


_typeData(r,t){
const e=this._type,a=this._script;
r.typeKey=e.key;r.base=e.base;r.night=e.night;r.finale=a.finale||'boss';r.eTarget=a.eTarget>0?a.eTarget:a.eBoss;
r.stat=t?Object.assign({},t,{eased:t.eased.slice()}):null;
r.cause=this._cause;r.firstMeet=this._firstMeet;r.retypeReward=this._retype;r.assistK=this._assistK;
return r;
}

_statsPartial(t){
const w=this.ctx.run;
return{runs:1,kills:w.kills,gatesPassed:w.gatesPassed,coinsEarned:t,playSeconds:w.elapsed};
}


_emitBonus(t,a){
const e=this.ctx.squad;
x.source=a||'bonus';
x.amount=t;
x.x=e?e.x:0;
x.y=SQUAD.label.y;
x.z=0;
this.ctx.events.emit('coin:pickup',x);
}

_commitWon(){
const r=this.ctx;
const e=r.run;
const n=r.save;
const t=this._level;
const f=this._script.eBoss;
const a=this._type;

const d=this._script.eTarget>0?this._script.eTarget:f;
const y=e.survivors;
const g=this._modeOn?this._modeStat():null;
const c=this._modeOn?Math.round(this._mode.metric()):y;


let u=1;
if(c>=starNeed(d,2,t))u=2;
if(c>=starNeed(d,3,t,starThreeOf(t,a.key)))u=3;
e.stars=u;



const L=Math.max(0,y-(i.survivorFrom>0?i.survivorFrom:0)*d);
const b=i.levelBonus(t)*(1+i.starBonus[u])*N[a.key].bonusMult;
const v=L*(i.survivorCoins>0?i.survivorCoins:0);
this._emitBonus(Math.round(b+v));

const z=g?(g.lineHeld?C.coins.lineHeldPerL*t:0)+(g.bonus>0?g.bonus:0):0;
if(z>0)this._emitBonus(Math.round(z));
if(g&&g.kits>0)this._emitBonus(Math.round(g.kits*C.coins.kitRefund),'refund');
this._settleCoins();

e.score=s.kill*e.killCoins+s.peak*e.peakSquad+s.survivor*y
+s.flipped*e.gatesFlipped+(e.lostToRed===0?s.noRedLoss:0)+this._modeScore(g,true);
const l=e.coins;
if(n){
n.addCoins(l);
n.recordLevel(t,{stars:u,survivors:y,score:e.score,coins:l,typeKey:a.key,metric:c});
n.recordModeRun(a.key,e.kills);
n.setLastIncome(l);
n.addStats(this._statsPartial(l));
}
const p=r.hard;
const k=p.on&&!!n&&n.recordHard(t,u,p.mask,c);
this._failStreak.delete(p.on?t+1e4:t);
if(!p.on)this._assistStreak.delete(t);
const w=e.breakdown;




const o=(e.replay?i.replayPayout:1)*this._hardPay;
const x=H(Math.round(b*o),0,w.bonus);
const q=H(Math.round(z*o),0,w.bonus-x);

this._resultData=this._typeData({
level:t,stars:u,coins:l,survivors:y,eBoss:f,score:e.score,endless:false,metric:c,
breakdown:{kills:w.kills,gates:w.gates,piles:w.piles,boss:w.boss,bonus:w.bonus,bonusStars:x,bonusSurvivors:w.bonus-x-q,bonusMode:q},
hard:p.on?{mask:p.mask,pct:Math.round(this._hardPay*100-100),newMark:k}:null,
},g);
}

_presentWon(){
const e=this._resultData;
if(!e)return;
this._codexSeen('hud.stars',false);
this.ctx.state.set('complete',e);
Object.assign(ed,e);
this.ctx.events.emit('level:complete',ed);
}







_commitLost(){
const r=this.ctx;
const e=r.run;
const n=r.save;
const f=this._script;
const t=this._level;
const a=this._type;
this._settleCoins();
const w=this._deathDistance>=0?this._deathDistance:r.world.distance;
const d=f.length>0?H(w/f.length,0,1):0;


const u=N[a.key].runShare>0?N[a.key].runShare:1;
const v=!this._mode||this._mode.keepsRun===true?d
:(this._modeOn?u+(1-u)*H(this._mode.fraction(),0,1):u*d);
const c=this._modeOn?this._modeStat():null;
const y=!this._runTouched();
const q=y?0:Math.round(i.levelBonus(t)*i.failBonusFrac*v*N[a.key].bonusMult);
if(q>0){
this._emitBonus(q);
this._settleCoins();
}
const l=y?0:Math.floor(e.coins*i.gameOverKeep+1e-9);
e.score=s.kill*e.killCoins+s.peak*e.peakSquad+s.flipped*e.gatesFlipped
+(e.lostToRed===0?s.noRedLoss:0)+this._modeScore(c,false);
if(n){
n.addCoins(l);
n.recordModeRun(a.key,e.kills);
n.addStats(this._statsPartial(l));
}


const g=this._runCounted();
const o=r.hard.on,p=o?t+1e4:t;
this._failStreak.set(p,(this._failStreak.get(p)|0)+1);
if(g&&!o)this._assistStreak.set(t,(this._assistStreak.get(t)|0)+1);
this._resultData=this._typeData({level:t,fraction:v,coinsKept:l,idle:y,endless:false,counted:g,hard:o},c);
}


_runTouched(){
const a=this.activity,t=this.ctx.input,n=e.curve.assist;
if(a.decisions>0||this._fires>0)return true;
if(t&&t.activityM-this._actM0>=(n&&n.minTravelM>0?n.minTravelM:1))return true;
const r=this._modeOn?this._modeStat():null;
return!!r&&(r.holdActions>0||r.presses>0);
}

_presentLost(){
const e=this._resultData;
if(!e)return;
this.ctx.state.set('gameover',e);
Object.assign(eu,e);
this.ctx.events.emit('level:failed',eu);
}

_commitEndless(){
const r=this.ctx;
const e=r.run;
const n=r.save;
this._settleCoins();

const c=Math.round(this._deathDistance>=0?this._deathDistance:r.world.distance);
const a=Math.round(e.score);
e.score=a;
const l=e.coins;
const t=(n&&n.data&&n.data.endless)?n.data.endless.bestScore|0:0;
const i=a>t;
const L=Math.max(t,a);
e.newBest=i;
if(n){
n.addCoins(l);
n.recordEndless({distance:c,score:a});
n.addStats(this._statsPartial(l));
}
this._resultData={endless:true,distance:c,score:a,best:L,coins:l,chunks:e.chunks,newBest:i};
}

_presentEndless(){
const e=this._resultData;
if(!e)return;
this.ctx.state.set('complete',e);
m.distance=e.distance;
m.score=e.score;
m.best=e.best;
m.coins=e.coins;
m.chunks=e.chunks;
m.newBest=e.newBest;
this.ctx.events.emit('endless:end',m);
}





_trackActivity(){
const r=this.ctx;
const i=r.gates,p=r.input;
if(!i||!p)return;
const a=p.targetX||0;
const t=i.activeEvent;
if(!t){this._actEv=-1;this._actPrevX=a;return;}
if(t.id!==this._actEv){
this._actEv=t.id;this._actTravel=0;this._actMoved=false;this._actDone=false;
this._actLane=ec(t,a);this._actPrevX=a;
return;
}
if(this._actDone||this._actMoved){this._actPrevX=a;return;}
this._actTravel+=Math.abs(a-this._actPrevX);
this._actPrevX=a;
const n=e.curve.assist;
if(this._actTravel>=(n&&n.minTravelM>0?n.minTravelM:2)||ec(t,a)!==this._actLane)this._actMoved=true;
}


_onGateCommit(){
if(this._actDone||this._actEv<0)return;
this._actDone=true;
this.activity.eventsReached++;
if(this._actMoved)this.activity.decisions++;
}


addActivity(e,t){
if(e>0)this.activity.decisions+=e;
if(t>0)this.activity.eventsReached+=t;
}



_runCounted(){
const t=e.curve.assist;
if(!t)return true;
const a=this.activity;
if(a.decisions>=Math.max(t.minDecisions|0,Math.ceil((t.minShare>0?t.minShare:0)*a.eventsReached-1e-9)))return true;
const r=this._modeOn?this._modeStat():null;
return!!r&&r.holdActions>=Math.max(1,t.holdActions|0)&&r.holdSurgeWindows>=Math.max(1,t.holdSurges|0);
}



_assistSteps(){
if(this._endless)return 0;
const t=e.curve;
const i=this._assistStreak.get(this._level)|0;
if(!(t.assistAfterFails>0)||i<t.assistAfterFails)return 0;
const a=N[this._type.key].assist;
const p=a==='kits'?C.assist.maxSteps:(a==='soldiers'?t.assistMaxSteps:eO);
return Math.min(p>0?p:1,i-t.assistAfterFails+1);
}







_applyAssist(){
this._assistSoldiers=0;
const t=e.curve;


const s=this._assistK;
if(!(s>0)||N[this._type.key].assist!=='soldiers')return;
const a=Math.ceil(t.assistStartFrac*this._script.eBoss*s);
const n=this.ctx.squad;
if(!n||!(a>0))return;
n.addSoldiers(a,'assist');
this._assistSoldiers=a;
this.ctx.run.assist=a;


if(typeof t.assistHint==='function'){
c.id='assist';
c.text=t.assistHint(a);
c.hold=0;c.until=null;c.priority=false;c.event=-1;
this.ctx.events.emit('hint:show',c);
}
}
}
