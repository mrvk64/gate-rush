/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */



























































import{MUSIC as e,AUDIO_CUES as F,JUICE,WEAPONS as i,GEAR,TROOPS,FIRE}from'./data.js';
import{clamp as R,warnOnce as v,mulberry32}from'./util.js';







const P=12;

const ea=F.roar.bossIntroPitch;
const en=F.roar.bossDeathPitch;
const er=F.roar.bossDeathStretch;
const n=F.roar.bossVolume;
const ei=F.thud.bossStompPitch;
const es=F.thip.bossPitch;

const eo=e.pan.attenRefM;
const ec=e.pan.attenMaxRatio;


const K=e.queue.capacity;
const el=e.queue.startsPerUpdate;
const C=e.queue.liveCapacity;


const ed=e.queue.maxPerFrame;
const eu=e.queue.dupOffsetMs[0];
const eh=e.queue.dupOffsetMs[1]-e.queue.dupOffsetMs[0];
const em=e.queue.dupJitter;

const H=16;


const c=0xFFF;


const ef=-6;


const y=18;



const ep=Math.SQRT2;

const eg=e.visibilityResumeMs;


const ev=e.scheduler.catchUpS;
const ey=e.scheduler.maxStepsPerTick;

const D=e.startDelayS;

const a=e.paramSmoothS;

const k=e.duck.attackS;
const eb=e.duck.releaseS;

const X=e.modeSwitch.beatSteps;
const ew=e.modeSwitch.crossfadeMs/1000;




const p=e.queue;
const w=e.warm||{};


const ek=(p.deferMinMs>0?p.deferMinMs:200)/1000;
const L=(p.deferLeadMs>0?p.deferLeadMs:150)/1000;
const m=p.deferCapacity>0?p.deferCapacity:8;

const S=p.shaperPool>0?p.shaperPool:8;


const h=e.prerender||{};
const T=h.pitchTol>0?h.pitchTol:0.1;
const Q=(h.tailMs>0?h.tailMs:30)/1000;


const ex=Math.pow(10,((e.rewardLift&&e.rewardLift.maxDb>0)?e.rewardLift.maxDb:0)/20);


const ej=w.idleMinMs>0?w.idleMinMs:2;
const eq=w.timeoutMs>0?w.timeoutMs:200;
const ez=w.timerMs>0?w.timerMs:16;

const o=['sine','square','sawtooth','triangle'];
const eE={timeout:eq};

const U=0,I=1,Z=2;

const J=0.001;

const q=1;
const $=4;

const g=e.instruments.brass;
const eT=g?Object.freeze({...g,attackMs:g.swellMs}):null;

const B=2;

const u=0.005;

const eA=0.05;


const V=0x5EED0A0D;


const eN={1:0,5:7,8:12};


const d=e.stepsPerBar;
const O=e.bars*d;
const j=60/e.bpm/(d/4);
const l=e.fadeMs/1000;


const eR=F.ticktock.repeatMs/1000;
const eI=JUICE.powerup.pillBlinkLast;
const eS=GEAR.chip.id;
const eO=GEAR.booster.id;


const eC={title:true,shop:true,levels:true};


const eL={};




const r={volume:0.5,pitch:0.5,pos:null,detune:0.5,count:0,value:0.5,key:0,keyed:false,delayMs:0.5,stretch:0.5};
const s={x:-0,z:-0};

function t(){
r.volume=1;r.pitch=1;r.pos=null;r.detune=0;
r.count=0;r.value=0;r.key=0;r.keyed=false;r.delayMs=0;r.stretch=1;
return r;
}

t();

function M(t,a){
s.x=t;s.z=a;
r.pos=s;
return r;
}

function _(){}






function z(e){return Math.pow(10,e/20);}


function A(e){return 440*Math.pow(2,(e-69)/12);}





function N(t){
return R((t|0)/100,0,1);
}







function ee(n,a,p){
const r=N(n);
const e=p?N(a):0;
if(!(e>r)||r<=0)return r;
const t=r*ex;
return t<e?t:e;
}


function eD(){
try{
if(typeof performance!=='undefined'&&typeof performance.now==='function')return performance.now();
}catch(_){}
return Date.now();
}


function G(t,e){return typeof t==='number'&&t===t?t:e;}


const f=0,Y=1,E=-1,et=2;




function eU(a,t,p,r){
if(a==='item')return et;
if(a==='max')return r?E:f;
if(a==='+')return t>0?Y:f;
if(a==='-')return t>0?E:f;
if(a==='x')return t>1?Y:t<1?E:f;
if(a==='/'){
if(p)return t>1?Y:f;
return t>1?E:f;
}
return f;
}







function eH(i){
const r=i.sampleRate;
const n=Math.max(1,Math.floor(r*e.noise.seconds));
const h=i.createBuffer(1,n,r);
const c=i.createBuffer(1,n,r);
const l=i.createBuffer(1,n,r);
const o=h.getChannelData(0);
const C=c.getChannelData(0);
const w=l.getChannelData(0);
const g=mulberry32(V);


for(let i=0;i<n;i++)o[i]=g()*2-1;


let d=0;
let t=0;
for(let i=0;i<n;i++){
d=(d+0.02*o[i])/1.02;
C[i]=d;
const n=Math.abs(d);
if(n>t)t=n;
}
const y=t>0?0.9/t:1;
for(let i=0;i<n;i++)C[i]*=y;


const p=e.noise.band.f;
const F=e.noise.band.q;
const v=2*Math.PI*p/r;
const a=Math.sin(v)/(2*F);
const f=a,E=0,T=-a;
const m=1+a,j=-2*Math.cos(v),x=1-a;
const s=f/m,R=E/m,N=T/m,S=j/m,I=x/m;
let k=0,b=0,u=0,q=0;
t=0;
for(let i=0;i<n;i++){
const p=o[i];
const d=s*p+R*k+N*b-S*u-I*q;
b=k;k=p;q=u;u=d;
w[i]=d;
const n=Math.abs(d);
if(n>t)t=n;
}
const O=t>0?0.9/t:1;
for(let i=0;i<n;i++)w[i]*=O;


for(let i=0;i<n;i++)o[i]*=0.9;

return{noise:h,brown:c,band:l};
}






function eM(d){
const n=1024;
const t=new Float32Array(n);
const m=1+d*40;
const r=Math.tanh(m);
for(let i=0;i<n;i++){
const k=(i/(n-1))*2-1;
t[i]=d<=0?k:Math.tanh(m*k)/r;
}
return t;
}


function eF(){
try{
if(typeof window!=='undefined')return window.OfflineAudioContext||window.webkitOfflineAudioContext||null;
}catch(_){}
return null;
}






function eP(e){
const p=e.prerender;
if(!p||!e.layers||e.layers.length===0)return null;
const o=Array.isArray(p.at)&&p.at.length>0?p.at:[[1,1]];
const n=o.length;
const a=e.voices?Math.max(1,e.voices.max|0):1;
const r=Math.max(1,p.variants|0);
let s=false;
for(let i=0;i<e.layers.length;i++){
const a=e.layers[i].src;
if(a==='noise'||a==='brown'||a==='band')s=true;
}
const t={
atN:n,nMax:a,variants:r,noisy:s,
pitch:new Float64Array(n),stretch:new Float64Array(n),lead:new Float64Array(n),span:new Float64Array(n),
varN:new Uint8Array(a),
channels:e.voices&&e.voices.spread>0&&a>1?2:1,
bufs:new Array(n*a*r),
};
for(let i=0;i<t.bufs.length;i++)t.bufs[i]=null;
for(let n=1;n<=a;n++)t.varN[n-1]=(n>1||s||e.rateJitter)?r:1;
for(let i=0;i<n;i++){
const c=o[i][0]>0?o[i][0]:1,s=o[i][1]>0?o[i][1]:1;
let n=Infinity,d=0;
for(let i=0;i<e.layers.length;i++){
const p=e.layers[i];
const c=(p.delayMs||0)*s/1000;
if(c<n)n=c;
const a=c+Math.max(0.005,(p.ms*s)/1000)+0.02;
if(a>d)d=a;
}
t.pitch[i]=c;t.stretch[i]=s;t.lead[i]=n;
t.span[i]=d-n+(a>1?y/1000:0)+Q;
}
return t;
}


function eG(i){
const t={
name:i,
recipe:F[i],
lastLimitMs:-1e9,
lastPlayMs:-1e9,
ladderStep:0,
frameMs:-0.5,
frameCount:0,
pendingEntry:null,
liveGain:null,
liveGainBase:0.5,
liveStack:0,
pre:null,
};
t.frameMs=-1;t.liveGainBase=0;
return t;
}


function W(){

const e={name:'',st:null,volume:0.5,pitch:0.5,hasPos:false,x:0.5,z:0.5,detune:0.5,count:0,value:0.5,
delayMs:0.5,stretch:0.5,stack:0,at:0.5,voice:null};
e.volume=1;e.pitch=1;e.x=0;e.z=0;e.detune=0;e.value=0;e.delayMs=0;e.stretch=1;e.at=0;
return e;
}


function eV(S,n){
const a=new Array(S);
for(let i=0;i<S;i++)a[i]=null;
const o=new Array(n);
for(let i=0;i<n;i++)o[i]=null;
return{
active:false,
endTime:0,
startTime:0,
kind:U,
fixedRate:false,
env:null,
nodeCount:0,nodes:a,
nodeDrive:new Float64Array(S),
srcCount:0,srcs:o,
srcBuf:new Uint8Array(n),
srcBase:new Float32Array(n),
srcStart:new Float64Array(n),
cueGain:null,
cueState:null,
};
}



function eY(e,a){
const n=4097;
const t=new Float32Array(n);
const r=Math.max(1e-3,a-e);
for(let i=0;i<n;i++){
const d=(i/(n-1))*2-1;
const a=Math.abs(d);
const f=a<=e?a:e+r*Math.tanh((a-e)/r);
t[i]=d<0?-f:f;
}
return t;
}


function eB(){
let L=1;
let t=6;
for(const a in F){
const e=F[a];
const o=e.voices?e.voices.max:1;
const p=e.layers.length*o;
if(p>L)L=p;

const n=p*4+(o>1?o:0)+2;
if(n>t)t=n;
}
return{maxSrcs:L,maxNodes:t};
}


function b(p,t){
if(typeof p.cancelAndHoldAtTime==='function'){
try{p.cancelAndHoldAtTime(t);return;}catch(_){}
}
const r=p.value;
p.cancelScheduledValues(t);
p.setValueAtTime(r,t);
}


function x(p,r,t,a){
b(p,t);
p.setTargetAtTime(r,t,a);
}





export class AudioSystem{

constructor(p){
this._ctx=p;


this._ac=null;
this._failed=false;
this._disposed=false;
this._master=null;
this._comp=null;
this._limiter=null;
this._clip=null;
this._sfxBus=null;
this._gunBus=null;
this._gunDuck=null;
this._rewardBus=null;
this._bedDuck=null;
this._musicBus=null;
this._duckHold=null;
this._duckTr=null;
this._musicFade=null;
this._buffers=null;
this._silent=null;
this._curves=null;
this._shaperPools=null;
this._hasPanner=false;


this._warmSink=null;
this._warmNames=null;
this._warmIdx=0;
this._warmLeft=0;
this._warming=false;
this._warmHandle=0;
this._warmIdle=false;
this._warmEntry=null;
this._onWarm=null;


this._preJobs=null;
this._preReady=0;
this._padBufs=null;
this._rendering=false;
this._renderDest=null;
this._layerShiftS=0;


this._deferred=null;
this._deferCount=0;


this._needsGesture=false;
this._unlockedEmitted=false;
this._hiddenSuspend=false;
this._visTimer=0;
this._interval=0;
this._visListening=false;


this._muted=false;
this._sound=100;
this._music=70;


this._holdDb=0.5;this._holdDb=0;
this._timeScale=0.5;this._timeScale=1;
this._rate=0.5;this._rate=1;
this._rateCents=0.5;this._rateCents=0;
this._nomusic=false;


this._cueStates=null;
this._queue=null;
this._qHead=0;
this._qCount=0;
this._voices=null;
this._voiceCursor=0;
this._gunLastMs=-1e9;
this._rewardLastMs=-1e9;
this._keyIds=null;
this._keyMs=null;
this._keyUsed=null;
this._gateHits=null;
this._stings=null;
this._tickSlot=-1;
this._rand=null;


this._wantMode='none';
this._activeMode='none';
this._musicOn=false;
this._fadingOut=false;
this._stopAt=0;
this._step=0;
this._nextT=0;
this._restartReq=false;
this._pendingStopT=0.5;this._pendingStopT=0;
this._pendingRunT=0.5;this._pendingRunT=0;
this._duckStuck=false;
this._droneVoice=null;

this._loops=[];
for(let i=0;i<$;i++)this._loops.push({id:'',gain:1,every:0,next:0});
this._swellNext=false;
this._droneGain=null;
this._droneOsc=null;
this._droneLfo=null;
this._droneLfoGain=null;


this._unsubs=null;
this._onAcState=null;
this._onResumeOk=null;
this._onVisibility=null;
this._onVisibleCheck=null;
this._onSchedulerTick=null;
}



init(){
const t=this._ctx;


const a=t.save;
let v=null;
try{v=a?(a.settings||(a.data&&a.data.settings)||null):null;}catch(_){v=null;}
if(v){
this._sound=R(G(v.sound,100),0,100);
this._music=R(G(v.music,70),0,100);
}
this._nomusic=!!(t.config&&t.config.nomusic);


this._cueStates={};
for(const a in F)this._cueStates[a]=eG(a);
this._preJobs=[];
for(const a in F){
const t=this._cueStates[a];
const e=eP(t.recipe);
if(e===null)continue;
t.pre=e;
const r=t.recipe.voices;
for(let i=0;i<e.atN;i++){
for(let n=1;n<=e.nMax;n++){
for(let k=0;k<e.varN[n-1];k++){
this._preJobs.push({st:t,pad:null,bars:null,a:i,n,count:r?n*r.perN:0,slot:(i*e.nMax+n-1)*e.variants+k,
span:e.span[i],lead:e.lead[i],channels:e.channels});
}
}
}
}

const p=e.instruments.pad;
if(p&&p.prerender){
const o=e.chords;
this._padBufs=new Array(o.length);
const t={};
for(let i=0;i<o.length;i++){
this._padBufs[i]=null;
const c=o[i].join(',');
if(t[c]!==undefined){t[c].bars.push(i);continue;}
const v={st:null,pad:o[i],bars:[i],a:0,n:1,count:0,slot:0,
span:d*j+(p.releaseMs||B)/1000+Q,lead:0,channels:1};
t[c]=v;
this._preJobs.push(v);
}
}


this._queue=new Array(K);
for(let i=0;i<K;i++)this._queue[i]=W();
this._deferred=new Array(m);
for(let i=0;i<m;i++)this._deferred[i]=W();
this._warmEntry=W();
this._warmNames=Object.keys(F);
const r=eB();
this._voices=new Array(C);
for(let i=0;i<C;i++)this._voices[i]=eV(r.maxNodes,r.maxSrcs);


this._keyIds=new Float64Array(H);
this._keyMs=new Float64Array(H);
this._keyUsed=new Uint8Array(H);

this._gateHits=new Float32Array(c+1);


this._stings={};
for(const a in i){
const e=i[a];
if(e&&e.id&&e.sting&&F[e.sting])this._stings[e.id]=e.sting;
}


this._rand=mulberry32(V^0x2545F491);


this._onAcState=()=>this._acStateChanged();
this._onResumeOk=()=>this._checkRunning();
this._onVisibility=()=>this._visibilityChanged();
this._onVisibleCheck=()=>this._visibleCheck();
this._onSchedulerTick=()=>this._schedulerTick();
this._onWarm=(e)=>this._warmTick(e);

this._subscribe();


this._createContext(false);
return this;
}



reset(){
this._clearQueue();
this._resetRunState();
}



_resetRunState(){
this._stopLoops();
this._holdDeferred(true);
if(this._keyUsed)this._keyUsed.fill(0);
if(this._gateHits)this._gateHits.fill(0);
this._tickSlot=-1;
this._gunLastMs=-1e9;
this._rewardLastMs=-1e9;
const i=this._cueStates;
if(i){
for(const a in i){
const t=i[a];
t.lastLimitMs=-1e9;t.lastPlayMs=-1e9;t.ladderStep=0;
t.frameMs=-1;t.frameCount=0;
t.liveGain=null;t.liveGainBase=0;t.liveStack=0;
}
}
}



dispose(){
this._disposed=true;
const t=this._unsubs;
if(t){
for(let i=0;i<t.length;i++){try{t[i]();}catch(_){}}
t.length=0;
}
if(this._interval){try{clearInterval(this._interval);}catch(_){}this._interval=0;}
if(this._visTimer){try{clearTimeout(this._visTimer);}catch(_){}this._visTimer=0;}
this._cancelWarm();
if(this._visListening){
try{document.removeEventListener('visibilitychange',this._onVisibility,false);}catch(_){}
this._visListening=false;
}
const e=this._ac;
if(e){
try{
if(typeof e.removeEventListener==='function')e.removeEventListener('statechange',this._onAcState);
else e.onstatechange=null;
}catch(_){}
this._stopDroneNow();
if(this._voices)for(let i=0;i<this._voices.length;i++)if(this._voices[i].active)this._releaseVoice(this._voices[i]);
try{const p=e.close();if(p&&typeof p.catch==='function')p.catch(_);}catch(_){}
}
this._clearQueue();
this._ac=null;
this._musicOn=false;
this._fadingOut=false;
}






get unlocked(){return this._ac!==null&&this._ac.state==='running';}



get needsGesture(){return this._needsGesture;}


get musicMode(){return this._wantMode;}





unlock(){
if(this._disposed)return;
if(this._ac===null){
if(this._failed)return;
this._createContext(true);
if(this._ac===null)return;
}
const e=this._ac;
if(e.state==='closed')return;
if(e.state!=='running')this._primeSilent();
try{
const p=e.resume();
if(p&&typeof p.then==='function')p.then(this._onResumeOk,_);
}catch(_){}
this._checkRunning();
}



_createContext(p){
let n=null;
try{
if(typeof window!=='undefined')n=window.AudioContext||window.webkitAudioContext||null;
}catch(_){n=null;}
if(!n){
this._failed=true;
v('audio.noContext','WebAudio is unavailable; the game runs silent.');
return;
}
let e=null;
try{e=new n({latencyHint:'interactive'});}catch(_){
try{e=new n();}catch(_){e=null;}
}
if(!e){
if(p){
this._failed=true;
v('audio.noContext','AudioContext could not be created; the game runs silent.');
}
return;
}
try{
this._buildGraph(e);
}catch(t){
if(p){
this._failed=true;
v('audio.graph','Audio graph setup failed: '+(t&&t.message?t.message:t));
}
try{const p=e.close();if(p&&typeof p.catch==='function')p.catch(_);}catch(_){}
return;
}
this._ac=e;

try{
if(typeof e.addEventListener==='function')e.addEventListener('statechange',this._onAcState);
else e.onstatechange=this._onAcState;
}catch(_){}

try{
if(typeof document!=='undefined'&&document&&typeof document.addEventListener==='function'){
document.addEventListener('visibilitychange',this._onVisibility,false);
this._visListening=true;
}
}catch(_){this._visListening=false;}



this._warmIdx=0;
this._warmLeft=o.length+this._warmNames.length+this._preJobs.length;
this._scheduleWarm();


}


_buildGraph(i){
const t=i.currentTime;

const u=i.createGain();
u.gain.setValueAtTime(this._muted?0:1,t);
u.connect(i.destination);


const L=e.limiter;
const v=i.createWaveShaper();
v.curve=eY(L.clip.linear,L.clip.ceiling);
v.oversample='none';
v.connect(u);
const a=i.createDynamicsCompressor();
a.threshold.setValueAtTime(L.threshold,t);
a.knee.setValueAtTime(L.knee,t);
a.ratio.setValueAtTime(L.ratio,t);
a.attack.setValueAtTime(L.attack,t);
a.release.setValueAtTime(L.release,t);
a.connect(v);



const c=i.createGain();
c.gain.setValueAtTime(z(e.buses.reward)*ee(this._sound,this._music,!this._nomusic),t);
c.connect(a);



const y=i.createGain();
y.gain.setValueAtTime(1,t);
y.connect(a);


const C=e.compressor;
const n=i.createDynamicsCompressor();
n.threshold.setValueAtTime(C.threshold,t);
n.knee.setValueAtTime(C.knee,t);
n.ratio.setValueAtTime(C.ratio,t);
n.attack.setValueAtTime(C.attack,t);
n.release.setValueAtTime(C.release,t);
n.connect(y);

const o=i.createGain();
o.gain.setValueAtTime(z(e.buses.sfx)*N(this._sound),t);
o.connect(n);

const g=i.createGain();
g.gain.setValueAtTime(1,t);
g.connect(n);
const f=i.createGain();
f.gain.setValueAtTime(z(e.buses.gun)*N(this._sound),t);
f.connect(g);

const r=i.createGain();
r.gain.setValueAtTime(0,t);
r.connect(n);
const d=i.createGain();
d.gain.setValueAtTime(1,t);
d.connect(r);
const l=i.createGain();
l.gain.setValueAtTime(z(this._holdDb),t);
l.connect(d);
const m=i.createGain();
m.gain.setValueAtTime(z(e.buses.music)*N(this._music),t);
m.connect(l);

this._buffers=eH(i);
this._silent=i.createBuffer(1,1,i.sampleRate);


this._curves=new Map();
this._shaperPools=new Map();
for(const a in F){
const e=F[a].layers;
for(let i=0;i<e.length;i++){
const t=e[i].shaper;
if(typeof t==='number'&&t>0&&!this._curves.has(t)){
this._curves.set(t,eM(t));
const a=new Array(S);
for(let i=0;i<S;i++)a[i]=null;
this._shaperPools.set(t,{n:0,nodes:a});
}
}
}


this._warmSink=i.createGain();

this._hasPanner=typeof i.createStereoPanner==='function';

this._master=u;
this._comp=n;
this._limiter=a;
this._clip=v;
this._sfxBus=o;
this._gunBus=f;
this._gunDuck=g;
this._rewardBus=c;
this._bedDuck=y;
this._musicBus=m;
this._duckHold=l;
this._duckTr=d;
this._musicFade=r;
}


_primeSilent(){
const e=this._ac;
if(!e||!this._silent)return;
try{
const o=e.createBufferSource();
o.buffer=this._silent;
o.connect(e.destination);
o.start(0);
}catch(_){}
}






_scheduleWarm(){
if(this._warmHandle||this._warmLeft<=0||this._disposed)return;
try{
if(typeof window!=='undefined'&&typeof window.requestIdleCallback==='function'){
this._warmHandle=window.requestIdleCallback(this._onWarm,eE);
this._warmIdle=true;
return;
}
}catch(_){}
try{
this._warmHandle=setTimeout(this._onWarm,ez);
this._warmIdle=false;
}catch(_){
this._warmHandle=0;
this._warmLeft=0;
}
}

_cancelWarm(){
const e=this._warmHandle;
this._warmHandle=0;
this._warmLeft=0;
if(!e)return;
try{
if(this._warmIdle)window.cancelIdleCallback(e);
else clearTimeout(e);
}catch(_){}
}


_warmTick(p){
this._warmHandle=0;
if(this._disposed||this._ac===null)return;
let n=0;
while(this._warmLeft>0){
if(n>0&&!(p&&typeof p.timeRemaining==='function'&&p.timeRemaining()>ej))break;
this._warmItem();
n++;
}
if(this._warmLeft>0)this._scheduleWarm();
}




_warmItem(){
const i=this._ac;
const a=this._warmIdx++;
this._warmLeft--;
if(i===null)return;
const n=o.length;
if(a<n){
try{const e=i.createOscillator();e.type=o[a];}catch(_){}
return;
}
const K=n+this._warmNames.length;
if(a>=K){this._renderJob(this._preJobs[a-K]);return;}
const t=this._cueStates[this._warmNames[a-n]];
if(t===undefined)return;
const r=t.recipe.voices;
const e=this._warmEntry;
e.name=t.name;e.st=t;e.volume=1;e.pitch=1;e.hasPos=true;e.x=0;e.z=0;e.detune=0;
e.count=r?r.max*r.perN:0;e.value=0;e.delayMs=0;e.stretch=1;e.stack=0;e.at=0;
this._warming=true;
let v=null;
try{v=this._startCue(e,t,i.currentTime+u);}catch(_){v=null;}
this._warming=false;
e.st=null;
if(v!==null)this._releaseVoice(v);
}








_renderJob(t){
const i=this._ac;
const a=eF();
if(i===null||a===null||t===undefined||this._disposed)return;
const n=i.sampleRate;
let v=null;
try{v=new a(t.channels,Math.max(1,Math.ceil(t.span*n)),n);}catch(_){v=null;}
if(v===null)return;
const p=this._musicBus,l=this._rate,o=this._rateCents;
let s=false;
this._ac=v;this._rate=1;this._rateCents=0;
this._rendering=true;this._renderDest=v.destination;this._layerShiftS=t.lead;
try{
if(t.pad!==null){
const g=e.instruments.pad;
const i=g.voices||1;
this._musicBus=v.destination;
for(let c=0;c<t.pad.length;c++){
const f=A(t.pad[c]);
for(let k=0;k<i;k++){
const a=i>1?g.detuneCents*((2*k)/(i-1)-1):0;
const v=this._musicNote(g,f,0,d*j,1,1/i,a);
if(v!==null){s=true;this._forgetVoice(v);}
}
}
}else{
const r=t.st;
const e=this._warmEntry;
e.name=r.name;e.st=r;e.volume=1;e.pitch=r.pre.pitch[t.a];e.hasPos=false;e.x=0;e.z=0;e.detune=0;
e.count=t.count;e.value=0;e.delayMs=0;e.stretch=r.pre.stretch[t.a];e.stack=0;e.at=0;
const v=this._startCue(e,r,0);
e.st=null;
if(v!==null){s=true;this._forgetVoice(v);}
}
}catch(_){
s=false;
}finally{
this._ac=i;this._musicBus=p;this._rate=l;this._rateCents=o;
this._rendering=false;this._renderDest=null;this._layerShiftS=0;
}
if(!s)return;
const r=(e)=>{
if(this._disposed||!e)return;
if(t.pad!==null){
if(this._padBufs[t.bars[0]]!==null)return;
for(let i=0;i<t.bars.length;i++)this._padBufs[t.bars[i]]=e;
}else if(t.st.pre.bufs[t.slot]===null){
t.st.pre.bufs[t.slot]=e;
}else return;
this._preReady++;
};
try{
v.oncomplete=(e)=>r(e?e.renderedBuffer:null);
const p=v.startRendering();
if(p&&typeof p.then==='function')p.then(r,_);
}catch(_){}
}


_forgetVoice(v){
for(let i=0;i<v.nodeCount;i++){v.nodes[i]=null;v.nodeDrive[i]=0;}
for(let i=0;i<v.srcCount;i++)v.srcs[i]=null;
v.nodeCount=0;v.srcCount=0;v.cueGain=null;v.cueState=null;v.env=null;v.fixedRate=false;v.active=false;
}


_checkRunning(){
const r=this._ac;
if(!r||r.state!=='running')return;
this._needsGesture=false;
if(!this._interval&&!this._disposed){
try{this._interval=setInterval(this._onSchedulerTick,e.schedulerMs);}catch(_){this._interval=0;}
}
if(!this._unlockedEmitted){
this._unlockedEmitted=true;
const t=this._ctx.events;
if(t)t.emit('audio:unlocked',eL);
this._schedulerTick();
}
}

_acStateChanged(){
const e=this._ac;
if(!e)return;
const a=e.state;
if(a==='running'){
this._checkRunning();
}else if(a==='suspended'||a==='interrupted'){
if(this._hiddenSuspend)return;
if(this._unlockedEmitted){
this._unlockedEmitted=false;
this._needsGesture=true;
}
this._clearQueue(true);
}
}

_visibilityChanged(){
const e=this._ac;
if(!e)return;
let v=false;
try{v=document.visibilityState==='hidden';}catch(_){v=false;}
if(v){
if(this._visTimer){try{clearTimeout(this._visTimer);}catch(_){}this._visTimer=0;}
if(e.state==='running'){
this._hiddenSuspend=true;
try{const p=e.suspend();if(p&&typeof p.catch==='function')p.catch(_);}catch(_){}
}
this._clearQueue(true);
return;
}
if(!this._hiddenSuspend)return;
try{
const p=e.resume();
if(p&&typeof p.then==='function')p.then(this._onResumeOk,_);
}catch(_){}
if(this._visTimer){try{clearTimeout(this._visTimer);}catch(_){}}
try{this._visTimer=setTimeout(this._onVisibleCheck,eg);}catch(_){this._visTimer=0;this._visibleCheck();}
}


_visibleCheck(){
this._visTimer=0;
this._hiddenSuspend=false;
const e=this._ac;
if(!e)return;
if(e.state==='running'){
this._checkRunning();
}else if(e.state!=='closed'){
this._unlockedEmitted=false;
this._needsGesture=true;
}
}










play(c,p){
const i=this._ac;
if(i===null||i.state!=='running'||this._muted)return;
const l=this._cueStates;
const t=l?l[c]:undefined;
if(t===undefined){
v('audio.cue.'+c,'unknown audio cue '+c);
return;
}
const r=t.recipe;
if(this._sound<=0)return;


let n=1,z=1,x=0,f=0,u=0,b=0,d=1;
let s=false,k=0,w=0,F=false,q=0;
if(p){
n=G(p.volume,1);
z=G(p.pitch,1);
x=G(p.detune,0);
f=G(p.count,0);
u=G(p.value,0);
b=G(p.delayMs,0);
d=G(p.stretch,1);
const t=p.pos;
if(t){s=true;k=G(t.x,0);w=G(t.z,0);}
if(p.keyed===true){F=true;q=G(p.key,0);}
}
if(n<=0||z<=0)return;
if(d<=0)d=1;

const a=this._nowMs();


const m=r.coalesceMs;
if(m){
if(F){
if(!this._admitKey(q,a,m))return;
}else if(a-t.lastPlayMs<m){
if(r.stackDb)this._stack(t,r.stackDb);
return;
}
}


if(r.maxPerSec&&a-t.lastLimitMs<1000/r.maxPerSec)return;

const g=r.bus==='gun';
if(g&&a-this._gunLastMs<1000/e.gunVoices)return;



if(!m&&!r.maxPerSec){
if(t.frameMs===a){
if(t.frameCount>=ed)return;
t.frameCount++;
b+=eu*(t.frameCount-1)+this._rnd()*eh;
z*=1+em*(this._rnd()*2-1);
}else{
t.frameMs=a;
t.frameCount=1;
}
}


if(this._qCount>=K){this._dropped();return;}


if(r.maxPerSec)t.lastLimitMs=a;
if(g)this._gunLastMs=a;
if(r.ladder){
if(a-t.lastPlayMs<=r.ladder.windowMs){
t.ladderStep=t.ladderStep<P?t.ladderStep+1:P;
}else{
t.ladderStep=0;
}
if(t.ladderStep>0)z*=Math.pow(2,t.ladderStep*r.ladder.semitones/12);
}
t.lastPlayMs=a;

const o=this._queue[(this._qHead+this._qCount)%K];
this._qCount++;
o.name=c;
o.st=t;
o.volume=n;
o.pitch=z;
o.hasPos=s;
o.x=k;
o.z=w;
o.detune=x;
o.count=f;
o.value=u;
o.delayMs=b>0?b:0;
o.stretch=d;
o.stack=0;
if(r.stackDb){
t.pendingEntry=o;
t.liveStack=0;
}
}


_stack(t,p){
const c=p.per>0?Math.floor(p.cap/p.per):0;
const v=t.pendingEntry;
if(v!==null){
if(v.stack<c)v.stack++;
return;
}
const e=t.liveGain;
const i=this._ac;
if(e===null||i===null||t.liveStack>=c)return;
t.liveStack++;
try{
x(e.gain,t.liveGainBase*z(Math.min(p.cap,t.liveStack*p.per)),i.currentTime,a*0.25);
}catch(_){}
}


_admitKey(e,a,p){
const v=this._keyIds,t=this._keyMs,o=this._keyUsed;
let k=0;
let n=Infinity;
for(let i=0;i<H;i++){
if(o[i]===1&&v[i]===e){
if(a-t[i]<p)return false;
t[i]=a;
return true;
}
const c=o[i]===1?t[i]:-Infinity;
if(c<n){n=c;k=i;}
}
o[k]=1;
v[k]=e;
t[k]=a;
return true;
}

_nowMs(){
const r=this._ctx.time;
return r&&typeof r.now==='number'?r.now:eD();
}

_rnd(){
if(this._warming||this._rendering)return this._rand();
const r=this._ctx.rngFx;
return r&&typeof r.next==='function'?r.next():this._rand();
}

_dropped(){
const e=this._ctx.debug;
if(e&&e.dropped)e.dropped.audio=(e.dropped.audio|0)+1;
}


_clearQueue(p){
const t=this._queue;
if(t){
for(let i=0;i<this._qCount;i++){
const e=t[(this._qHead+i)%K];
if(e.st!==null&&e.st.pendingEntry===e)e.st.pendingEntry=null;
e.st=null;
}
}
this._qHead=0;
this._qCount=0;
this._holdDeferred(!p);
}








update(i){
const e=this._ac;
if(e===null||i<0)return;
if(e.state!=='running'){
if(this._qCount>0)this._clearQueue(true);
return;
}

if(!this._unlockedEmitted&&!this._hiddenSuspend)this._checkRunning();
const p=e.currentTime;
const c=p+u;
const v=this._ctx.time.theatre;
let n=0;
const o=this._queue,d=this._deferred;
while(this._qCount>0&&n<el){
const i=this._qHead,e=o[i];
this._qHead=(i+1)%K;
this._qCount--;
const t=e.st;
e.st=null;
if(t===null)continue;
const a=e.delayMs/1000;



if(a>=ek&&this._deferCount<m){
o[i]=d[this._deferCount];
d[this._deferCount++]=e;
e.st=t;
e.at=v+e.delayMs;
e.voice=null;
continue;
}
if(t.pendingEntry===e)t.pendingEntry=null;
this._startCue(e,t,c+a);
n++;
}
const a=this._ctx.state,g=!!a&&a.is('playing'),l=this._nowMs();
if(this._deferCount>0&&!(a&&a.is('paused')))this._startDeferred(p,c,v);
this._pollTicktock();
this._sweepVoices(p);
for(let i=0;i<$;i++){
const e=this._loops[i];
if(e.id==='')continue;
if(!g){e.next=0;continue;}
if(l<e.next)continue;
e.next=l+e.every;
t().volume=e.gain;
this.play(e.id,r);
}
}


_onLoop(p){
const c=p&&typeof p.id==='string'?p.id:'';
const t=this._cueStates?this._cueStates[c]:undefined;
if(t===undefined){v('audio.loop.'+c,'audio:loop: unknown cue '+c);return;}
let a=null;
for(let i=0;i<$;i++){const e=this._loops[i];if(e.id===c||(a===null&&e.id===''))a=e;}
if(a===null)return;
if(p.on===false){if(a.id===c)a.id='';return;}
if(a.id!==c){
const e=t.recipe;
let n=0;
for(let i=0;i<e.layers.length;i++)n=Math.max(n,(e.layers[i].delayMs||0)+e.layers[i].ms);
a.id=c;a.every=e.repeatMs>0?e.repeatMs:n;a.next=0;
}
a.gain=p.gain>=0?p.gain:1;
}

_stopLoops(){
for(let i=0;i<$;i++)this._loops[i].id='';
}


loopActive(t){
for(let i=0;i<$;i++)if(this._loops[i].id===t)return true;
return false;
}



_startDeferred(n,c,a){
for(let i=this._deferCount-1;i>=0;i--){
const e=this._deferred[i],v=(e.at-a)/1000;
if(v>L)continue;
if(e.voice===null&&v>-L){
if(e.st.pendingEntry===e)e.st.pendingEntry=null;
e.voice=this._startCue(e,e.st,c+Math.max(0,v));
}
if(e.voice===null||e.voice.startTime<=n)this._dropDeferred(i);
}
}


_holdDeferred(t){
for(let i=this._deferCount-1;i>=0;i--){
const e=this._deferred[i],v=e.voice,g=v!==null&&v.startTime<=this._ac.currentTime;
if(v!==null&&!g)this._releaseVoice(v);
e.voice=null;
if(t||g)this._dropDeferred(i);
}
}


_dropDeferred(i){
const t=this._deferred,e=t[i];
if(e.st.pendingEntry===e)e.st.pendingEntry=null;
t[i]=t[--this._deferCount];
t[this._deferCount]=e;
}



_pollTicktock(){
const e=this._ctx;
const r=e.state;
const p=e.weapons;
if(!r||!p||!r.is('playing')){this._tickSlot=-1;return;}
let n=Infinity;
const c=p.weaponTimeLeft;
if(c>0&&c<n)n=c;
const i=p.gear;
if(i){
const c=i[eS];
if(c>0&&c<n)n=c;
const e=i[eO];
if(e>0&&e<n)n=e;
}
if(n>0&&n<=eI){
const a=Math.ceil(n/eR);
if(a!==this._tickSlot){
this._tickSlot=a;
this.play('ticktock',t());
}
}else{
this._tickSlot=-1;
}
}






_startCue(p,t,n){
const i=this._ac;
const r=t.recipe;
const v=this._allocVoice();
if(v===null){this._dropped();return null;}


let s=p.volume;
const d=r.countDb;
if(d&&p.count>0&&d.per>0)s*=z(Math.min(d.cap,Math.floor(p.count/d.per)*d.db));
const m=r.stackDb;
if(m&&p.stack>0)s*=z(Math.min(m.cap,p.stack*m.per));
let k=0;
if(p.hasPos){
k=R(p.x*e.pan.perX,-e.pan.maxPan,e.pan.maxPan);

if(r.noAtten!==true)s*=z(e.pan.attenDbAt40m*Math.min(ec,Math.abs(p.z)/eo));
}
const a=this._warming;

let o=null;
try{
o=i.createGain();
o.gain.setValueAtTime(s,n);
v.nodes[v.nodeCount++]=o;
const e=this._rendering?this._renderDest:a?this._warmSink:r.bus==='gun'?this._gunBus:r.bus==='reward'?this._rewardBus:this._sfxBus;


if(p.hasPos&&this._hasPanner){
const a=i.createStereoPanner();
a.pan.setValueAtTime(k,n);
v.nodes[v.nodeCount++]=a;
o.connect(a);
a.connect(e);
}else{
o.connect(e);
}
}catch(_){
this._releaseVoice(v);
return null;
}
v.cueGain=o;
v.cueState=t;
v.kind=U;
v.startTime=n;

const l=r.noTimeScale===true;
v.fixedRate=l;




let c=-1;
if(t.pre!==null&&!a&&!this._rendering&&(l||this._rate===1))c=this._startPre(v,t,p,n,o);
if(c<0)c=this._startLayers(v,r,p,n,o,l);
v.endTime=c;


if(m&&!a&&!this._rendering){
t.liveGain=o;
t.liveGainBase=s;
t.liveStack=0;
}
return v;
}


_startLayers(v,e,r,d,u,a){
const i=this._ac;

let m=r.pitch;
if(e.rateJitter)m*=1+e.rateJitter*(this._rnd()*2-1);


let s=0;
const t=e.pitchRule;
if(t)s=R(t.base+t.perUnit*r.value,t.min,t.max);


let n=1;
const p=e.voices;
if(p)n=Math.min(p.max,Math.max(1,Math.ceil(r.count/p.perN)));


const g=n>1&&this._hasPanner&&typeof p.spread==='number'?p.spread:0;


const F=n>1?(g>0?ep:1)/Math.pow(n,typeof p.gainExp==='number'?p.gainExp:0.35):1;

let f=d;
const o=e.layers;
const l=r.stretch;
for(let k=0;k<n;k++){
let L=1;
let c=0;
let t=u;
if(n>1){
L=1+p.detune*((2*k)/(n-1)-1)+p.detune*0.25*(this._rnd()*2-1);
if(k>0)c=this._rnd()*y/1000;
if(g>0){


const r=(k&1)===0?k>>1:n-1-(k>>1);
try{
const a=i.createStereoPanner();
a.pan.setValueAtTime(g*((2*r)/(n-1)-1),d);
a.connect(u);
v.nodes[v.nodeCount++]=a;
t=a;
}catch(_){t=u;}
}
}
for(let i=0;i<o.length;i++){
const p=o[i];

const n=d+c+Math.max(0,(p.delayMs?p.delayMs*l/1000:0)-this._layerShiftS);
const e=this._startLayer(v,p,n,m*L,s,r.detune,F,l,t,a);
if(e>f)f=e;
}
}
return f;
}






_startPre(v,i,p,u,l){
const e=i.pre;
let k=-1,s=1;
for(let i=0;i<e.atN;i++){
if(Math.abs(p.stretch-e.stretch[i])>1e-6)continue;
const c=p.pitch/e.pitch[i];
if(c>=1-T&&c<=1+T){k=i;s=c;break;}
}
if(k<0)return-1;
if(p.detune!==0)s*=Math.pow(2,p.detune/1200);
let n=1;
const d=i.recipe.voices;
if(d)n=Math.min(d.max,Math.max(1,Math.ceil(p.count/d.perN)));
if(n>e.nMax)n=e.nMax;
const F=e.varN[n-1];
const c=F>1?Math.min(F-1,(this._rnd()*F)|0):0;
const a=e.bufs[(k*e.nMax+n-1)*e.variants+c];
if(a===null)return-1;
const t=u+e.lead[k];
const g=v.fixedRate?1:this._rate;
let o=null;
try{
o=this._ac.createBufferSource();
o.buffer=a;
o.playbackRate.setValueAtTime(s*g,t);
o.connect(l);
o.start(t);
}catch(_){
if(o!==null){try{o.disconnect();}catch(_){}}
return-1;
}
v.nodes[v.nodeCount++]=o;
if(v.srcCount<v.srcs.length){
v.srcs[v.srcCount]=o;v.srcBuf[v.srcCount]=1;v.srcBase[v.srcCount]=s;v.srcStart[v.srcCount]=t;v.srcCount++;
}
return t+a.duration/(s*g)+0.02;
}





_startLayer(v,e,t,k,a,Q,d,s,u,p){
const i=this._ac;
const r=Math.max(0.005,(e.ms*s)/1000);
const g=p?1:this._rate;
const c=p?0:this._rateCents;
const F=e.src==='noise'||e.src==='brown'||e.src==='band';
let n=null;
try{
if(F){
const a=this._buffers[e.src];
const o=i.createBufferSource();
n=o;
o.buffer=a;
o.loop=true;
const s=k*Math.pow(2,((e.detune||0)+Q)/1200);
o.playbackRate.setValueAtTime(s*g,t);
v.nodes[v.nodeCount++]=o;
if(v.srcCount<v.srcs.length){
v.srcs[v.srcCount]=o;v.srcBuf[v.srcCount]=1;v.srcBase[v.srcCount]=s;v.srcStart[v.srcCount]=t;v.srcCount++;
}
this._chain(v,e,t,r,o,u,d);
const p=this._rnd()*a.duration*0.9;
if(!this._warming){
o.start(t,p);
o.stop(t+r+0.01);
}
}else{
const o=i.createOscillator();
n=o;
o.type=e.src;
const m=a>0?a:e.f;
o.frequency.setValueAtTime(Math.max(q,m*k),t);
if(e.fEnd){
const m=a>0?e.fEnd*(a/e.f):e.fEnd;
const l=e.fMs?(e.fMs*s)/1000:r;
o.frequency.exponentialRampToValueAtTime(Math.max(q,m*k),t+l);
}
const l=(e.detune||0)+Q;
o.detune.setValueAtTime(l+c,t);
v.nodes[v.nodeCount++]=o;
if(v.srcCount<v.srcs.length){
v.srcs[v.srcCount]=o;v.srcBuf[v.srcCount]=0;v.srcBase[v.srcCount]=l;v.srcStart[v.srcCount]=t;v.srcCount++;
}
this._chain(v,e,t,r,o,u,d);
if(!this._warming){
o.start(t);
o.stop(t+r+0.01);
}
}
}catch(_){
if(n){try{n.disconnect();}catch(_){}}
return t;
}
return t+r+0.02;
}


_chain(v,p,t,a,f,u,d){
const i=this._ac;
let o=f;
if(p.shaper&&this._curves){
const t=this._rendering;
const e=t?this._newShaper(p.shaper):this._takeShaper(p.shaper);
if(e!==null){
if(!t)v.nodeDrive[v.nodeCount]=p.shaper;
v.nodes[v.nodeCount++]=e;
o.connect(e);
o=e;
}
}
const F=p.filter;
if(F){
const e=i.createBiquadFilter();
e.type=F.type;
e.frequency.setValueAtTime(F.f,t);
if(F.fEnd)e.frequency.exponentialRampToValueAtTime(Math.max(q,F.fEnd),t+a);
e.Q.setValueAtTime(F.q!==undefined?F.q:1,t);
v.nodes[v.nodeCount++]=e;
o.connect(e);
o=e;
}

const e=i.createGain();
v.nodes[v.nodeCount++]=e;
const r=(p.gain!==undefined?p.gain:1)*d;
const s=a/Math.max(0.005,p.ms/1000);
const c=p.attack!==undefined?p.attack:B;
const l=Math.min(a*0.9,Math.max(0.0005,(c*s)/1000));
const m=p.decay!==undefined?p.decay:c;
const n=Math.min(a*0.95,Math.max(l,(m*s)/1000));
const g=e.gain;
g.setValueAtTime(0,t);
g.linearRampToValueAtTime(r,t+l);
if(n>l)g.setValueAtTime(r,t+n);
g.exponentialRampToValueAtTime(Math.max(r*J,1e-6),t+a);
g.setValueAtTime(0,t+a+0.005);
o.connect(e);
e.connect(u);
}





_allocVoice(){
const o=this._voices;
const n=o.length;
for(let i=0;i<2;i++){
for(let i=0;i<n;i++){
const c=(this._voiceCursor+i)%n;
const v=o[c];
if(!v.active){
this._voiceCursor=(c+1)%n;
v.active=true;
v.endTime=Infinity;
v.startTime=0;
v.kind=U;
v.fixedRate=false;
v.env=null;
v.nodeCount=0;
v.srcCount=0;
v.cueGain=null;
v.cueState=null;
return v;
}
}

if(i===0&&this._ac)this._sweepVoices(this._ac.currentTime);
}
return null;
}

_sweepVoices(t){
const e=this._voices;
if(!e)return;
for(let i=0;i<e.length;i++){
const v=e[i];
if(v.active&&v.endTime+eA<t)this._releaseVoice(v);
}
}



_takeShaper(d){
const e=this._shaperPools?this._shaperPools.get(d):undefined;
if(e!==undefined&&e.n>0){
const t=e.nodes[--e.n];
e.nodes[e.n]=null;
return t;
}
return this._newShaper(d);
}


_newShaper(d){
const e=this._curves.get(d);
if(!e)return null;
const v=this._ac.createWaveShaper();
v.curve=e;
v.oversample='2x';
return v;
}


_giveShaper(d,a){
const e=this._shaperPools?this._shaperPools.get(d):undefined;
if(e!==undefined&&e.n<S)e.nodes[e.n++]=a;
}



_releaseVoice(v){
const t=v.nodes;
const o=v.nodeDrive;
for(let i=0;i<v.nodeCount;i++){
const v=t[i];
if(v!==null){
try{v.disconnect();}catch(_){}
if(o[i]>0)this._giveShaper(o[i],v);
}
o[i]=0;
t[i]=null;
}
const a=v.srcs;
for(let i=0;i<v.srcCount;i++)a[i]=null;
const e=v.cueState;
if(e!==null&&e.liveGain===v.cueGain)e.liveGain=null;
v.nodeCount=0;
v.srcCount=0;
v.cueGain=null;
v.cueState=null;
v.env=null;
v.fixedRate=false;
v.active=false;
}







setMusic(p){
this._requestMusic(p,false);
}



_requestMusic(a,p){
if(e.modes[a]===undefined){
v('audio.music.'+a,'unknown music mode '+a);
return;
}
this._pendingStopT=0;
this._pendingRunT=0;
if(a!=='none')this._releaseStuckDuck();
this._wantMode=a;
if(p&&a!=='none')this._restartReq=true;
this._schedulerTick();
}


_releaseStuckDuck(t=0,n=a){
if(!this._duckStuck)return;
this._duckStuck=false;
const e=this._ac;
if(!e||!this._duckTr)return;
try{x(this._duckTr.gain,1,t||e.currentTime,n);}catch(_){}
}


_dipGain(e,u,a){
const r=this._ac;
if(!r||!e||r.state!=='running')return;
try{
const t=r.currentTime;
const p=e.gain;
b(p,t);
p.setTargetAtTime(z(u),t,k);
p.setTargetAtTime(1,t+a,eb);
}catch(_){}
}


_duckGun(){
const d=e.duck.gunOnReward;
this._dipGain(this._gunDuck,d[0],d[1]);
}



_duckBed(){
const d=e.duck.bedOnReward;
this._dipGain(this._bedDuck,d[0],d[1]);
}




_duckBossDeath(){
const d=e.duck.bossDead,a=this._ctx.level,g=!!a&&a.endless;
if(g)this._pendingRunT=this._ctx.time.theatre+e.duck.endless[0]*1000;
const r=this._ac;
if(!r||!this._duckTr||r.state!=='running')return;
try{
const t=r.currentTime;
const p=this._duckTr.gain;
b(p,t);
p.setTargetAtTime(z(d[0]),t,k);
this._duckStuck=true;
if(!g)this._pendingStopT=t+d[1];
}catch(_){}
}




duck(t,p){
const i=G(t,0);
const d=G(p,0);
const r=this._ac;
if(d<=0){
this._holdDb=i;
if(!r||!this._duckHold)return;
try{
const t=r.currentTime;
x(this._duckHold.gain,z(i),t,a);
if(i===0&&!this._duckStuck)x(this._duckTr.gain,1,t,a);
}catch(_){}
return;
}
if(!this._duckStuck)this._dipGain(this._duckTr,i,d);
}


setVolumes(t){
if(!t)return;
this._applyVolumes(t.sound,t.music);
}

_applyVolumes(t,n){
if(typeof t==='number'&&t===t)this._sound=R(t,0,100);
if(typeof n==='number'&&n===n)this._music=R(n,0,100);
const r=this._ac;
if(!r||!this._sfxBus)return;
try{
const t=r.currentTime;
const p=N(this._sound);
x(this._sfxBus.gain,z(e.buses.sfx)*p,t,a);
x(this._gunBus.gain,z(e.buses.gun)*p,t,a);
x(this._rewardBus.gain,z(e.buses.reward)*ee(this._sound,this._music,!this._nomusic),t,a);
x(this._musicBus.gain,z(e.buses.music)*N(this._music),t,a);
}catch(_){}
if(this._sound<=0)this._clearQueue();
this._schedulerTick();
}


setMuted(p){
this._muted=!!p;
if(this._muted)this._clearQueue();
const e=this._ac;
if(!e||!this._master)return;
try{x(this._master.gain,this._muted?0:1,e.currentTime,a);}catch(_){}
}







setTimeScale(p){
const c=R(G(p,1),0,1);
this._timeScale=c;
const n=c>=1?1:e.rate.base+e.rate.perScale*c;
this._rate=n;
this._rateCents=n===1?0:1200*Math.log2(n);
const r=this._ac;
const t=this._voices;
if(!r||!t)return;
const l=r.currentTime;
const o=this._rateCents;
for(let i=0;i<t.length;i++){
const v=t[i];
if(!v.active||v.fixedRate)continue;
for(let i=0;i<v.srcCount;i++){
const e=v.srcs[i];
if(e===null)continue;
try{
const g=v.srcBuf[i]===1;
const p=g?e.playbackRate:e.detune;
const r=g?v.srcBase[i]*n:v.srcBase[i]+o;
const t=v.srcStart[i];
if(t>l){
p.cancelScheduledValues(t);
p.setValueAtTime(r,t);
}else{
x(p,r,l,a);
}
}catch(_){}
}
}
}





_effectiveMode(){
if(this._nomusic||this._music<=0)return'none';
return this._wantMode;
}

_schedulerTick(){
const i=this._ac;
if(i===null||i.state!=='running'||this._musicFade===null)return;
const t=i.currentTime;

if(this._pendingStopT>0&&t>=this._pendingStopT){
this._pendingStopT=0;
this._wantMode='none';
}

if(this._pendingRunT>0&&this._ctx.time.theatre>=this._pendingRunT){
this._pendingRunT=0;
this._wantMode='level';
this._releaseStuckDuck(this._nextT+(O-this._step)%X*j/this._rate,e.duck.endless[1]);
}
const a=this._effectiveMode();

if(!this._musicOn){
if(a==='none')return;

this._musicOn=true;
this._fadingOut=false;
this._restartReq=false;
this._releaseStuckDuck();
this._releaseOldMusic();
this._activeMode=a;
this._step=0;
this._nextT=t+D;
try{
const p=this._musicFade.gain;
b(p,t);
p.setValueAtTime(0,t);
p.linearRampToValueAtTime(1,t+l);
}catch(_){}
this._applyDrone(this._nextT);
}else if(a==='none'){
if(!this._fadingOut){
this._fadingOut=true;
this._stopAt=t+l;
try{
const p=this._musicFade.gain;
b(p,t);
p.linearRampToValueAtTime(0,this._stopAt);
}catch(_){}
}
}else if(this._fadingOut){

this._fadingOut=false;
try{
const p=this._musicFade.gain;
b(p,t);
p.linearRampToValueAtTime(1,t+l);
}catch(_){}
}

if(this._fadingOut&&t>=this._stopAt){
this._musicOn=false;
this._fadingOut=false;
this._restartReq=false;
this._stopDrone(t);
return;
}


if(this._restartReq){
this._restartReq=false;
if(!this._fadingOut&&a!=='none')this._restartLoop(t,a);
}


if(this._nextT<t-ev)this._nextT=t+u;

const o=t+e.lookaheadMs/1000;
let n=0;
while(this._nextT<o&&n<ey){
if(this._step%X===0&&a!=='none'&&a!==this._activeMode){
this._activeMode=a;
this._applyDrone(this._nextT);
}
this._scheduleStep(this._step,this._nextT);
this._nextT+=j/this._rate;
this._step=(this._step+1)%O;
n++;
}
this._sweepVoices(t);
}



_restartLoop(t,a){
const e=this._voices;
const n=t+ew;
for(let i=0;i<e.length;i++){
const v=e[i];
if(!v.active||v.kind!==I)continue;
if(v.startTime>t+u){this._releaseVoice(v);continue;}
const a=v.env;
if(a===null||v.endTime<=n)continue;
try{
b(a.gain,t);
a.gain.linearRampToValueAtTime(0,n);
}catch(_){}
v.endTime=n;
}
this._activeMode=a;
this._step=0;
this._nextT=t+D;
this._applyDrone(this._nextT);
}




_releaseOldMusic(){
const e=this._voices;
if(!e)return;
for(let i=0;i<e.length;i++){
const v=e[i];
if(v.active&&(v.kind===I||(v.kind===Z&&v!==this._droneVoice)))this._releaseVoice(v);
}
}


_scheduleStep(i,n){
if(this._muted)return;
const t=e.modes[this._activeMode];
if(!t)return;
const k=(i/d)|0;
const a=i%d;
const J=j/this._rate;
const v=e.patterns;
const p=e.instruments;

if(t.drums){
const c=t.drums;
const e=v.barMap[c];
const r=e?e[k]|0:0;
const i=v.kick[c],o=v.snare[c],d=v.hat[c];
if(i){
const e=i[Math.min(r,i.length-1)][a];
if(e>0){
this._musicNote(p.kick,p.kick.f,n,0,e,1,0);
if(p.kick.click)this._musicNote(p.kick.click,0,n,0,e,1,0);
}
}
if(o){
const e=o[Math.min(r,o.length-1)][a];
if(e>0){
this._musicNote(p.snare,0,n,0,e,1,0);
if(p.snare.tone)this._musicNote(p.snare.tone,p.snare.tone.f,n,0,e,1,0);
}
}
if(d){
const e=d[Math.min(r,d.length-1)][a];
if(e>0)this._musicNote(p.hat,0,n,0,e,1,0);
}
}

if(t.bass){
const i=v.bass.steps;
const o=i[Math.min(v.bass.barMap[k]|0,i.length-1)];
const c=o[a];
if(c>0){
const a=eN[c]||0;
const o=e.bassRoots[k]+a+(t.bassOctave||0);
this._musicNote(p.bass,A(o),n,(p.bass.gateSteps||1)*J,1,1,0);
}
}

if(t.lead){
const e=v.lead;
const r=(k/2)|0;
const o=e.steps[Math.min(e.groupMap[r%e.groupMap.length]|0,e.steps.length-1)];
const c=o[(k%2)*d+a];
if(c>0)this._musicNote(p.lead,A(c),n,e.gateSteps*J,1,1,0);
}


if(t.brass&&a===0&&g){
const p=this._swellNext;
this._swellNext=false;
const c=p?eT:g;
const o=e.chords[k][0]+g.octave;
const i=g.voices||1;
const l=t.brass*(p?g.swell:1)/i;
for(let k=0;k<2;k++){
const f=A(k===0?o:o+7);
for(let k=0;k<i;k++)this._musicNote(c,f,n,d*J,1,l,i>1?g.detuneCents*((2*k)/(i-1)-1):0);
}
}



if(t.pad&&a===0&&!(this._padBufs!==null&&this._padChord(this._padBufs[k],n,t.pad))){
const o=e.chords[k];
const g=p.pad;
const i=g.voices||1;
const l=t.pad/i;
for(let c=0;c<o.length;c++){
const f=A(o[c]);
for(let k=0;k<i;k++){
const a=i>1?g.detuneCents*((2*k)/(i-1)-1):0;
this._musicNote(g,f,n,d*J,1,l,a);
}
}
}
}





_musicNote(e,k,t,c,f,u,l){
const i=this._ac;
const v=this._allocVoice();
if(v===null){this._dropped();return null;}
v.kind=I;
v.startTime=t;
try{
const p=e.src==='noise'||e.src==='brown'||e.src==='band';
let a;
if(p){
const o=i.createBufferSource();
const r=this._buffers[e.src];
o.buffer=r;
o.loop=true;
o.playbackRate.setValueAtTime(this._rate,t);
v.srcs[v.srcCount]=o;v.srcBuf[v.srcCount]=1;v.srcBase[v.srcCount]=1;v.srcStart[v.srcCount]=t;v.srcCount++;
a=o;
}else{
const o=i.createOscillator();
o.type=e.src;
if(e.fStart){
o.frequency.setValueAtTime(e.fStart,t);
o.frequency.exponentialRampToValueAtTime(Math.max(q,k),t+(e.pitchMs||1)/1000);
}else{
o.frequency.setValueAtTime(Math.max(q,k),t);
}
o.detune.setValueAtTime(l+this._rateCents,t);
v.srcs[v.srcCount]=o;v.srcBuf[v.srcCount]=0;v.srcBase[v.srcCount]=l;v.srcStart[v.srcCount]=t;v.srcCount++;
a=o;
}
v.nodes[v.nodeCount++]=a;
let o=a;
const F=e.filter;
if(F){
const e=i.createBiquadFilter();
e.type=F.type;
e.frequency.setValueAtTime(F.f,t);
e.Q.setValueAtTime(F.q!==undefined?F.q:1,t);
o.connect(e);
o=e;
v.nodes[v.nodeCount++]=e;
}
const n=i.createGain();
const g=n.gain;
const r=(e.gain!==undefined?e.gain:1)*f*u;
let d;
if(e.ms){
const a=e.ms/1000;
const n=Math.min(a*0.5,(e.attack!==undefined?e.attack:B)/1000);
g.setValueAtTime(0,t);
g.linearRampToValueAtTime(r,t+n);
g.exponentialRampToValueAtTime(Math.max(r*J,1e-6),t+a);
g.setValueAtTime(0,t+a+0.005);
d=t+a;
}else{
const n=Math.max(0.001,(e.attackMs||B)/1000);
const a=Math.max(0.005,(e.releaseMs||B)/1000);
const l=Math.max(c,n);
g.setValueAtTime(0,t);
g.linearRampToValueAtTime(r,t+n);
g.setValueAtTime(r,t+l);
g.exponentialRampToValueAtTime(Math.max(r*J,1e-6),t+l+a);
g.setValueAtTime(0,t+l+a+0.005);
d=t+l+a;
}
o.connect(n);
n.connect(this._musicBus);
v.nodes[v.nodeCount++]=n;
v.env=n;
if(p)a.start(t,this._rnd()*a.buffer.duration*0.9);
else a.start(t);
a.stop(d+0.01);
v.endTime=d+0.02;
}catch(_){
this._releaseVoice(v);
return null;
}
return v;
}






_padChord(a,t,r){
if(a===null||a===undefined)return false;
const i=this._ac;
const v=this._allocVoice();
if(v===null){this._dropped();return true;}
v.kind=I;
v.startTime=t;
try{
const o=i.createBufferSource();
o.buffer=a;
o.playbackRate.setValueAtTime(this._rate,t);
v.nodes[v.nodeCount++]=o;
v.srcs[v.srcCount]=o;v.srcBuf[v.srcCount]=1;v.srcBase[v.srcCount]=1;v.srcStart[v.srcCount]=t;v.srcCount++;
const n=i.createGain();
n.gain.setValueAtTime(r,t);
v.nodes[v.nodeCount++]=n;
o.connect(n);
n.connect(this._musicBus);
v.env=n;
o.start(t);
v.endTime=t+a.duration/this._rate+0.02;
}catch(_){
this._releaseVoice(v);
return false;
}
return true;
}


_applyDrone(t){
const a=e.modes[this._activeMode];
const p=!!(a&&a.drone);
if(p&&this._droneVoice===null)this._startDrone(t);
else if(!p&&this._droneVoice!==null)this._stopDrone(t);
}


_startDrone(t){
const i=this._ac;
const F=e.instruments.drone;
const v=this._allocVoice();
if(v===null){this._dropped();return;}
v.kind=Z;
v.startTime=t;
try{
const o=i.createOscillator();
o.type=F.src;
o.frequency.setValueAtTime(A(F.note),t);
o.detune.setValueAtTime(this._rateCents,t);
v.srcs[v.srcCount]=o;v.srcBuf[v.srcCount]=0;v.srcBase[v.srcCount]=0;v.srcStart[v.srcCount]=t;v.srcCount++;
v.nodes[v.nodeCount++]=o;
let g=o;
if(F.filter){
const e=i.createBiquadFilter();
e.type=F.filter.type;
e.frequency.setValueAtTime(F.filter.f,t);
e.Q.setValueAtTime(F.filter.q!==undefined?F.filter.q:1,t);
g.connect(e);
g=e;
v.nodes[v.nodeCount++]=e;
}
const a=i.createGain();
a.gain.setValueAtTime(0,t);
a.gain.linearRampToValueAtTime(F.gain,t+l);
g.connect(a);
a.connect(this._musicBus);
v.nodes[v.nodeCount++]=a;
let e=null;
let n=null;
if(F.lfo){
e=i.createOscillator();
e.type='sine';
e.frequency.setValueAtTime(F.lfo.f,t);
n=i.createGain();
n.gain.setValueAtTime(F.gain*F.lfo.depth,t);
e.connect(n);
n.connect(a.gain);
v.nodes[v.nodeCount++]=e;
v.nodes[v.nodeCount++]=n;
e.start(t);
}
o.start(t);
v.endTime=Infinity;
this._droneVoice=v;
this._droneGain=a;
this._droneOsc=o;
this._droneLfo=e;
this._droneLfoGain=n;
}catch(_){
this._releaseVoice(v);
}
}

_stopDrone(n){
const v=this._droneVoice;
if(v===null)return;
const e=this._ac;
const t=e?Math.max(n,e.currentTime):n;
try{
const p=this._droneGain.gain;
b(p,t);
p.linearRampToValueAtTime(0,t+l);


if(this._droneLfoGain){
const p=this._droneLfoGain.gain;
b(p,t);
p.linearRampToValueAtTime(0,t+l);
}
this._droneOsc.stop(t+l+0.02);
if(this._droneLfo)this._droneLfo.stop(t+l+0.02);
}catch(_){}
v.endTime=t+l+0.05;
this._droneVoice=null;
this._droneGain=null;
this._droneOsc=null;
this._droneLfo=null;
this._droneLfoGain=null;
}

_stopDroneNow(){
const v=this._droneVoice;
if(v===null)return;
try{this._droneOsc.stop();}catch(_){}
try{if(this._droneLfo)this._droneLfo.stop();}catch(_){}
this._releaseVoice(v);
this._droneVoice=null;
this._droneGain=null;
this._droneOsc=null;
this._droneLfo=null;
this._droneLfoGain=null;
}







_onGateFlip(p){
t().volume=this._rewardVolume();
const g=p?p.gate:null;
this.play('flip',g?M(g.x,g.z):r);
this._duckGun();
this._duckBed();
}


_onWeaponStart(p){
const e=p?this._stings[p.id]:undefined;
if(!e)return;
t().volume=this._rewardVolume();
this.play(e,r);
this._duckGun();
this._duckBed();
}




_rewardVolume(){
const a=this._nowMs();
const t=e.duck.rewardStack;
if(!t)return 1;
const r=a-this._rewardLastMs<t[1]*1000;
this._rewardLastMs=a;
return r?z(t[0]):1;
}

_subscribe(){
const p=this._ctx.events;
this._unsubs=[];
if(!p)return;
const o=this._unsubs;
const v=(r,t)=>{
const e=p.on(r,t);
o.push(typeof e==='function'?e:()=>p.off(r,t));
};




v('shot',(p)=>{
const o=t();
const e=this._ctx.squad;
const a=e?G(e.count,0):0;
o.count=a>0?Math.min(a,FIRE.shooters):G(p.count,0);
this.play('shot',M(p.x,p.z));
});

v('zombie:hit',(p)=>{
if(p.killed)return;
t();
this.play('thip',M(p.x,p.z));
});
v('boss:hit',(p)=>{
const o=t();
o.pitch=es;
this.play('thip',M(p.x,p.z));
});

v('zombie:die',(p)=>{
if(p.cause==='cleanup')return;
t();
this.play('crunch',M(p.x,p.z));
});

v('squad:loss',(p)=>{
t();
this.play('ugh',M(p.x,p.z));
});

v('squad:count',(p)=>{
if(p.reason!=='medic'||!(p.delta>0))return;
this.play('heal',t());
});

v('zombie:telegraph',(p)=>{
if(p.kind==='ring'){t();this.play('roar',M(p.x,p.z));}
else if(p.kind==='screech'){t();this.play('screech',M(p.x,p.z));}
});
v('zombie:bite',(p)=>{
if(p.type!=='brute')return;
t();
this.play('thud',M(p.x,p.z));
});

v('spit:impact',(p)=>{
t();
this.play('splat',M(p.x,p.z));
});






v('gate:spawn',(p)=>{
const g=p.gate;
if(g)this._gateHits[g.id&c]=0;
});
v('gate:hit',(p)=>{
const e=p.gate;
if(!e)return;
const o=t();
o.keyed=true;
o.key=e.id;
const a=e.op;
if(a==='+'||a==='-'){
o.value=p.value-(a==='-'?-e.base:e.base);
}else{
const a=e.id&c;
const n=this._gateHits[a]+G(p.weight,0);
this._gateHits[a]=n;
o.value=n;
}
this.play('tick',M(p.x,p.z));
});
v('gate:max',(p)=>{t();const g=p.gate;this.play('max',g?M(g.x,g.z):r);});
v('gate:flip',(p)=>{this._onGateFlip(p);});
v('gate:step',(p)=>{t();const g=p.gate;this.play('whomp',g?M(g.x,g.z):r);});



v('gate:pass',(p)=>{
const g=p.gate;
if(g)this._gateHits[g.id&c]=0;
const a=eU(p.op,G(p.value,0),!!(g&&g.flipped),p.after<p.before);
if(a===et){
t();
this.play('jingle',r);
}else if(a===Y){
const n=this._rewardVolume();
t().volume=n;
this.play('pass_up',r);
const o=t();
const a=p.after-p.before;
o.count=a>0?a:0;
o.volume=n;
this.play('hup',r);
this._duckBed();
}else if(a===E){
t();
this.play('pass_down',r);
}else{
const o=t();
o.volume=z(ef);
this.play('pass_down',r);
}
this.duck(e.duck.gate[0],e.duck.gate[1]);
this._duckGun();
});


v('crate:open',(p)=>{
t();
this.play('pop',M(p.x,p.z));
t();
this.play('jingle',M(p.x,p.z));
});
v('coin:pickup',()=>{
this.play('coin',t());
});
v('weapon:start',(p)=>{this._onWeaponStart(p);});
v('weapon:fire',(p)=>{
const a=p.id;
let n=null;
if(a===i.rocket.id)n='rocket';
else if(a===i.railgun.id)n='rail';
else if(a===TROOPS.sniper.id)n='crack';
if(n===null)return;
t();
this.play(n,M(p.x,p.z));
});
v('explosion',(p)=>{
if(p.kind==='rocket')return;
t();
this.play('explosion',M(p.x,p.z));
});


v('boss:intro',(p)=>{
if(G(p.roarAt,0)<0)return;
const o=t();
o.pitch=ea;
o.volume=n;
o.delayMs=G(p.roarAt,0)*1000;
this.play('roar',o);
});
v('boss:attack',(p)=>{
const a=p.kind;


if(a==='slam'||a==='stomp'||a==='charge'||a==='lane'||a==='car'){
t();
this.play('warn',M(p.x,p.z));
}
if(a!=='slam'&&a!=='stomp')return;
const o=t();
o.delayMs=Math.max(0,G(p.delay,0))*1000;
o.pitch=ei;
this.play('thud',M(p.x,p.z));
});
v('boss:phase',(p)=>{
const o=t();
o.delayMs=G(p&&p.beatAt,0)*1000;
this.play('crash',o);
});
v('boss:dead',()=>{
const o=t();
o.pitch=en;
o.stretch=er;
o.volume=n;
this.play('roar',o);
this._duckBossDeath();
});


v('level:complete',()=>{
this.play('chime3',t());
this.setMusic('none');
this._stopLoops();
});
v('level:failed',()=>{
this.play('drone_down',t());
this.setMusic('none');
this._stopLoops();
});
v('endless:end',()=>{
this.play('drone_down',t());
this.setMusic('none');
});
v('ui:button',()=>{this.play('ui_tap',t());});
v('shop:buy',()=>{this.play('ui_buy',t());});




v('level:start',()=>{
this._resetRunState();
this._requestMusic('level',true);
});
v('level:runup',()=>{this.setMusic('runup');});
v('boss:fight',()=>{this._requestMusic('boss',true);});

v('music:mode',(e)=>{
if(!e)return;
if(e.swell===true)this._swellNext=true;
if(typeof e.mode==='string')this._requestMusic(e.mode,e.restart===true);
});
v('state:change',(p)=>{
const t=eC[p.to]===true;
if(t||p.to==='paused')this._holdDeferred(t);
if(t)this._requestMusic('menu',this._wantMode!=='menu');
});


v('audio:loop',(p)=>{this._onLoop(p);});
for(const a of Object.keys(F)){
const e=F[a].on;
if(!e)continue;
const o=typeof e==='string'?[e]:e;
for(let i=0;i<o.length;i++){
v(o[i],(p)=>{t();this.play(a,p&&typeof p.x==='number'?M(p.x,typeof p.z==='number'?p.z:0):r);});
}
}


v('settings:change',(p)=>{
if(p.key!=='sound'&&p.key!=='music')return;
const t=typeof p.value==='number'?p.value:Number(p.value);
if(p.key==='sound')this._applyVolumes(G(t,this._sound),undefined);
else this._applyVolumes(undefined,G(t,this._music));
});
}
}
