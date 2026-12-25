/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */














import{clamp as j,lerpExp,isIOS,warnOnce as E}from'./util.js';
import{WORLD as J,SQUAD,QUALITY_TIERS as t,MUSIC,JUICE as H,STRINGS as M}from'./data.js';





const p=J.step;
const m=J.maxSubSteps;
const k=J.dtClamp;


const K=J.dtClampMax;
const C=J.dtFollow;
const _=J.dtEmaRate;
const W=J.dtEmaCapMs;
const x=J.timeScaleMin;
const B=J.steerRange;
const T=SQUAD.steer;


const f=T.maxSpeed/T.smoothRate;
const e=t.scaler;
const d=t.renderScale;
const u=t.squadFill;
const r=t.order;
const D=1000/t.pauseFps;


const X=2*D;


const P=Object.freeze({complete:true,gameover:true,shop:true,levels:true});
const Q=t.menuLiteFrameMs;
const U=t.menuSettleMs;
const Z=t.menuSettleMaxFrameMs;
const a='quality.swAuto';
const s=t.restoreGiveUpMs;
const l=t.diag;
const g=t.budget;
const F=H.ui.debugHz;
const $=H.ui.refBox[0];
const L=H.ui.refBox[1];

const ee=H.ui.resizeDebounceMs;
const c=e.hitchIgnoreMs;
const i=e.targetMinMs;
const et=240;
const ea=8;
const en=8000;


const er='button, input, .seg, .card, [data-ui]';

const ei=Object.freeze(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyA','KeyD','KeyP','Escape']);


const es='input, select, textarea, button, [contenteditable]';


const eo='input:not([type]), input[type="text"], input[type="search"], input[type="number"], input[type="email"], input[type="password"], input[type="tel"], input[type="url"], textarea, select, [contenteditable]:not([contenteditable="false"])';

const N=9;
const R=2;
const n=SQUAD.aim;
const v=4;




const S=Object.freeze({gateRush:'back-guard'});
const ec=1000;





const el=600;

const o=Object.freeze({complete:'btn-complete-home',gameover:'btn-home',endless:'btn-endless-home'});

const ed=Object.freeze(['boot','title','levels','shop','playing','paused','complete','gameover']);


const y={from:'boot',to:'boot',data:null};
const z={w:0,h:0,dpr:1,portrait:true};
const q={tier:'med',params:null,reason:'init'};
const w={scale:0.5,reason:'init',meanInt:0.5};
const G={};
const h={message:'',fatal:false};

function Y(){
if(typeof performance!=='undefined'&&performance!==null&&typeof performance.now==='function')return performance.now();
return Date.now();
}

function I(e){
return e!==null&&typeof e==='object'&&e.gateRush===S.gateRush;
}

function b(a){
const i=r.indexOf(a);
return i<0?0:i;
}


function eu(a){
const t=d.ladder;
let s=0;
for(let i=1;i<t.length;i++)if(Math.abs(t[i]-a)<Math.abs(t[s]-a))s=i;
return s;
}



function A(e){
const q=/([\w.-]+\.js)(?:\?[^:\s]*)?:(\d+)/.exec((e&&e.stack)||'');
return q?' @ '+q[1]+':'+q[2]:'';
}


function O(e){
if(!e||typeof e!=='object')return'?';
let s=typeof e.tagName==='string'?e.tagName.toLowerCase():String(e.nodeName||'window');
try{
if(e.id)s+='#'+e.id;
const a=typeof e.getAttribute==='function'?e.getAttribute('class'):null;
if(a)s+='.'+a.trim().split(/\s+/).slice(0,2).join('.');
}catch(_){}
return s;
}











export class EventBus{
constructor(){

this._lists=new Map();
this.debug=false;

this.onListenerError=null;
this._reported=new Set();
}


on(t,a){
if(typeof a!=='function')return()=>{};
let e=this._lists.get(t);
if(e===undefined){
e={fns:[],depth:0};
this._lists.set(t,e);
}
if(e.depth>0){

e.fns=e.fns.slice();
}
e.fns.push(a);
return()=>this.off(t,a);
}


once(t,a){
if(typeof a!=='function')return()=>{};
const q=this;
const n=function I(e){
q.off(t,n);
a(e);
};
return this.on(t,n);
}


off(t,a){
const e=this._lists.get(t);
if(e===undefined)return;
const i=e.fns.indexOf(a);
if(i<0)return;
if(e.depth>0){

const t=e.fns.slice();
t.splice(i,1);
e.fns=t;
}else{
e.fns.splice(i,1);
}
}






emit(a,h){
const e=this._lists.get(a);
if(e===undefined)return;
const t=e.fns;
const n=t.length;
if(n===0)return;
if(e.depth>=ea){
if(this.debug)throw new Error('EventBus: re-entrant emit depth exceeded for "'+a+'"');
E('events.depth.'+a,'EventBus: re-entrant emit depth exceeded for "'+a+'" (dropped)');
return;
}
e.depth++;
for(let i=0;i<n;i++){
try{
t[i](h);
}catch(e){
this._listenerError(a,e);
}
}
e.depth--;
}


count(a){
const e=this._lists.get(a);
return e===undefined?0:e.fns.length;
}


clear(){
this._lists.clear();
this._reported.clear();
}

_listenerError(a,e){
const n=(e&&e.message)?e.message:String(e);
E('events.listener.'+a+':'+n,'listener error in "'+a+'": '+n);
if(this._reported.has(a))return;
this._reported.add(a);
if(typeof this.onListenerError==='function'){
try{this.onListenerError(a,e);}catch(_){}
}
}
}





function V(a){
const e=t.heuristics;
for(let i=0;i<e.length;i++){
const s=e[i];
if(s.re.test(a))return s;
}
return null;
}











export function detectTier(a,e,i){
if(typeof i==='string'&&r.indexOf(i)!==-1)return i;
let s;
if(typeof a!=='string'||a.length===0){
s=t.fallbackTier;
}else{
const q=V(a);
s=q!==null?q.tier:t.unknownGpuTier;
}
if(typeof e==='number'&&Number.isFinite(e)&&e>0&&e<=t.lowMemoryGB){
s=r[0];
}
return s;
}









export function maxAutoTierFor(e,i){
let a=i;
if(typeof e==='string'&&e.length>0){
const q=V(e);
a=q!==null?(q.maxAuto||q.tier):t.unknownMaxAuto;
}
if(r.indexOf(a)===-1)a=i;
return b(a)>=b(i)?a:i;
}








export function isSoftwareGpu(a){
if(typeof a!=='string'||a.length===0)return false;
const q=V(a);
return!!(q&&q.software);
}










export class StateMachine{
constructor(t){
this._ctx=t;
this._current='boot';
this._prev='boot';
this._data=null;
}

get current(){return this._current;}
get prev(){return this._prev;}
get data(){return this._data;}


is(_){return this._current===_;}





set(a,i){
if(ed.indexOf(a)===-1){
E('state.unknown.'+a,'StateMachine: unknown state "'+a+'"');
}
const e=this._current;
if(a!==e)this._prev=e;
this._current=a;
this._data=i===undefined?null:i;
y.from=e;
y.to=a;
y.data=this._data;
const q=this._ctx&&this._ctx.events;
if(q)q.emit('state:change',y);
y.data=null;
}
}











export class Engine{
constructor(t){
this._ctx=t;


this._running=false;
this._raf=0;


this._lastNow=-0.5;this._lastNow=-1;
this._lastInterval=0.5;this._lastInterval=0;
this._acc=0.5;this._acc=0;


this._ivEma=0.5;this._ivEma=0;
this._drewFrame=false;
this._pauseEma=0.5;this._pauseEma=0;
this._beginMs=0.5;this._beginMs=0;
this._frameFailed=false;
this._contextLost=false;
this._gfxWarming=false;
this._restoreGen=0;
this._hideOverlayAfterDraw=false;
this._restoreTimer=0;
this._lastPausedDraw=0;

this._giveUpTimer=0;
this._onGiveUp=()=>this._giveUp();



this._menuSince=0.5;this._menuSince=-1;
this._menuLite=false;
this._menuSettle=0.5;this._menuSettle=U;
this._menuDrawDue=false;


this._pointerId=-1;
this._lastX=0;
this._gestureAbs=0;


this._kbDir=0;
this._kbLastDir=0;
this._kbTap=0;
this._gamepadOk=false;
this._gamepadSeen=false;
this._gpStartDown=false;
this._gpXDown=false;
this._muted=false;


this._aiming=false;
this._aim={range:n.range,k:n.k/T.k,follow:n.follow,maxSpeed:n.maxSpeed,keySpeed:n.keySpeed,dragTop:n.dragTop};
this._tapId=new Int32Array(v).fill(-1);
this._tap=new Float64Array(v*4);
this._actX=0.5;this._actX=0;

this.scalerGuard={exemptMs:0.5,dropOk:true};
this.scalerGuard.exemptMs=0;


this._sensitivity=1;


this._guardOk=false;
this._guardOn=false;
this._guardDropping=false;
this._guardTimer=0;
this._guardForwarding=false;
this._guardFwdTimer=0;
this._screen='boot';



this._hasFocus=false;
this._polledFocus=false;
this._userInput=false;
this._visible=true;
this._visibleSince=0.5;this._visibleSince=0;


this._dprQuery=null;


this._diagT=new Float64Array(l.entries);
this._diagTxt=new Array(l.entries).fill('');
this._diagHead=0;
this._diagN=0;
this._diagWatch=0;
this._diagScreenTimer=0;
this._diagStall=false;
this._diagFn=null;


this._onFrame=(e)=>this._frameSafe(e);
this._onPointerDown=(e)=>this._pointerDown(e);
this._onPointerMove=(e)=>this._pointerMove(e);
this._onPointerUp=(e)=>this._pointerUp(e);


this._onLostCapture=(e)=>{if(e&&e.pointerId===this._pointerId)this._releasePointer();};
this._onContextMenu=(e)=>{try{e.preventDefault();}catch(_){}};
this._onKeyDown=(e)=>this._keyDown(e);
this._onKeyUp=(e)=>this._keyUp(e);
this._onBlur=()=>this._blur();
this._onFocus=()=>this._focus();
this._onVisibility=()=>this._visibilityChange();
this._onDprChange=()=>this._dprChange();

this._onDiagPointer=(e)=>this._diagPointer(e);
this._onDiagError=(e)=>this._diag(e&&e.message
?'error '+e.message+(e.filename?' @ '+String(e.filename).replace(/^.*\//,'')+':'+(e.lineno|0):'')
:'load error on '+O(e?e.target:null));
this._onDiagRejection=(t)=>{const e=t?t.reason:null;this._diag('rejection '+(e&&e.message?e.message:String(e))+A(e));};
this._onDiagWatch=()=>{this._diagWatchdog();this._pollFocus();};
this._onDiagScreen=()=>{this._diagScreenTimer=0;this._diag('screens '+this._visibleScreens()+' (state '+this._ctx.state.current+')');};
this._onDiagState=(e)=>this._diagState(e);
this._onDiagBusError=(e)=>{if(e)this._diag((e.fatal?'fatal ':'error ')+String(e.message));};
this._onGamepadConnected=()=>{this._gamepadSeen=true;};
this._onResizeAny=()=>this._scheduleResize();
this._onResizeTrailing=()=>{this._resizeTimer=0;this._doResize();this.measureRefresh();};
this._onProbe=(e)=>this._probeFrame(e);
this._onContextLost=(e)=>this._contextLostHandler(e);
this._onContextRestored=()=>this._contextRestoredHandler();
this._onUnlockGesture=()=>this._unlockGesture();
this._onSettingsChange=(e)=>this._settingsChange(e);
this._onAudioUnlocked=()=>this._removeUnlockListeners();
this._onDebugHistogram=(e)=>this._histogram(e);
this._onPopState=(e)=>this._popState(e);
this._onUiScreen=(e)=>this._uiScreen(e);
this._onGuardResync=()=>this._guardResync();
this._onGuardForwardTimeout=()=>this._guardForwardTimeout();
this._unsubs=[];
this._unlockArmed=false;
this._resizeTimer=0;
this._resizeObserver=null;
this._orientationTarget=null;


this._refreshSamples=new Float64Array(e.refreshSamples);
this._refreshCount=0;


this._probeOn=false;
this._probeRaf=0;
this._probeLast=-1;
this._probeDeadline=0;
this._probeDrawMark=-1;
this._probeDrewPrev=true;
this._draws=0;
this._winInt=new Float64Array(e.window);
this._winJs=new Float64Array(e.window);
this._winIdx=0;
this._winCount=0;
this._sumInt=0;
this._sumJs=0;
this._slowSince=-1;
this._fastSince=-1;
this._lastChangeAt=-Infinity;
this._fpsSmooth=0.5;this._fpsSmooth=0;
this._autoDrops=new Uint8Array(r.length);

this._rsChangedAt=-Infinity;
this._rsFastSince=-1;
this._rsDrops=new Uint8Array(d.ladder.length);

this._fillRung=0;
this._fillChangedAt=-Infinity;
this._fillFastSince=-1;
this._fillSlowSince=-1;
this._fillDrops=new Uint8Array(u.ladder.length);
this._fillBefore=0.5;this._fillBefore=0;
this._fillOff=false;



this.lastInputMs=-Infinity;


this._debugAccum=0.5;this._debugAccum=0;
}






init(){
const t=this._ctx;
const s=Y();





const i={
now:0.5,unscaledDt:0.5,dt:0.5,step:p,alpha:0.5,scale:0.5,
elapsed:0.5,levelTime:0.5,frame:0,slowmoLeft:0.5,


theatre:0.5,
refreshMs:e.refreshSnap[e.refreshSnap.length-1],
};
i.now=s;i.unscaledDt=0;i.dt=0;i.alpha=0;i.scale=1;
i.elapsed=0;i.levelTime=0;i.slowmoLeft=0;i.theatre=s;
t.time=i;
t.state=new StateMachine(t);


const r={steerDx:0.5,targetX:0.5,pointerDown:false,keyLeft:false,keyRight:false,gamepadX:0.5,hasSteered:false,locked:false,
aimTargetX:0.5,aimX:0.5,aiming:false,activityM:0.5,action:{seq:0,name:'',arg:0},tap:{seq:0,x:0.5,y:0.5,t:0.5}};
r.steerDx=0;r.targetX=0;r.gamepadX=0;
r.aimTargetX=0;r.aimX=0;r.activityM=0;r.tap.x=0;r.tap.y=0;r.tap.t=0;
t.input=r;
const a=!!(t.config&&t.config.debug);




t.debug={
enabled:a,calls:0,jsMs:0.5,dropped:{},
histograms:{hitsPerGate:[],finalVsBase:[],lostPerWave:[],bossTtk:[],countAtBoss:[]},
shotsPerSec:-1,laserBeams:0,levelGenMs:0.5,levelGenHits:0,levelGenMisses:0,
};
t.debug.jsMs=0;
t.debug.levelGenMs=0;

if(t.events){
t.events.debug=a;
t.events.onListenerError=(a,e)=>this._reportListenerError(a,e);
}

this._adoptQuality();
this._sensitivity=this._readSensitivity();
this._installListeners();
this._subscribe();
this._installDiag();
this._emitQuality('init');
this._doResize();
this.measureRefresh();
return this;
}


start(){
if(this._running)return;
if(typeof requestAnimationFrame!=='function'){
E('engine.noRaf','requestAnimationFrame is not available; the game loop cannot start');
return;
}
this._running=true;
this._lastNow=-1;
this._raf=requestAnimationFrame(this._onFrame);
}


stop(){
this._running=false;
if(this._raf&&typeof cancelAnimationFrame==='function'){
try{cancelAnimationFrame(this._raf);}catch(_){}
}
this._raf=0;
this._stopProbe();
}


dispose(){
this.stop();
const t=this._ctx;
const e=t.app;
this._removeUnlockListeners();
if(e){
try{
e.removeEventListener('pointerdown',this._onPointerDown);
e.removeEventListener('pointermove',this._onPointerMove);
e.removeEventListener('pointerup',this._onPointerUp);
e.removeEventListener('pointercancel',this._onPointerUp);
e.removeEventListener('lostpointercapture',this._onLostCapture);
e.removeEventListener('contextmenu',this._onContextMenu);
}catch(_){}
}
if(typeof window!=='undefined'){
try{
window.removeEventListener('keydown',this._onKeyDown);
window.removeEventListener('keyup',this._onKeyUp);
window.removeEventListener('blur',this._onBlur);
window.removeEventListener('focus',this._onFocus);
window.removeEventListener('gamepadconnected',this._onGamepadConnected);
window.removeEventListener('resize',this._onResizeAny);
window.removeEventListener('orientationchange',this._onResizeAny);
window.removeEventListener('popstate',this._onPopState);
window.removeEventListener('pointerdown',this._onDiagPointer,true);
window.removeEventListener('error',this._onDiagError,true);
window.removeEventListener('unhandledrejection',this._onDiagRejection);
if(this._diagFn!==null&&window.__gateRushDiag===this._diagFn)delete window.__gateRushDiag;
}catch(_){}
}
this._diagFn=null;
this._unwatchDpr();
if(this._diagWatch){try{clearInterval(this._diagWatch);}catch(_){}this._diagWatch=0;}
if(this._diagScreenTimer){try{clearTimeout(this._diagScreenTimer);}catch(_){}this._diagScreenTimer=0;}
this._clearGiveUp();
if(this._guardTimer){
try{clearTimeout(this._guardTimer);}catch(_){}
this._guardTimer=0;
}
if(this._guardFwdTimer){
try{clearTimeout(this._guardFwdTimer);}catch(_){}
this._guardFwdTimer=0;
}
this._guardForwarding=false;
this._guardOk=false;
if(typeof document!=='undefined'){
try{document.removeEventListener('visibilitychange',this._onVisibility);}catch(_){}
}
if(this._orientationTarget){
try{this._orientationTarget.removeEventListener('change',this._onResizeAny);}catch(_){}
this._orientationTarget=null;
}
if(this._resizeObserver){
try{this._resizeObserver.disconnect();}catch(_){}
this._resizeObserver=null;
}
if(t.canvas){
try{
t.canvas.removeEventListener('webglcontextlost',this._onContextLost);
t.canvas.removeEventListener('webglcontextrestored',this._onContextRestored);
}catch(_){}
}
if(this._resizeTimer){
try{clearTimeout(this._resizeTimer);}catch(_){}
this._resizeTimer=0;
}
this._clearRestoreTimer();
for(let i=0;i<this._unsubs.length;i++)this._unsubs[i]();
this._unsubs.length=0;
if(t.events)t.events.onListenerError=null;
}





_adoptQuality(){
const e=this._ctx;
const n=e.config?e.config.quality:null;
if(!e.quality){

const a=detectTier(null,null,n);

e.quality={tier:a,initialTier:a,maxAutoTier:maxAutoTierFor(null,a),auto:n==null,params:t[a],dpr:0.5,frozenUntil:0,
renderScale:0.5,software:false,squadFill:u.ladder[0]};
e.quality.dpr=1;
e.quality.renderScale=1;
E('engine.qualityStub','ctx.quality was missing at Engine.init(); created a fallback (render stubbed?)');
}
const q=e.quality;
if(r.indexOf(q.tier)===-1)q.tier=t.fallbackTier;
if(!q.params)q.params=t[q.tier];
if(r.indexOf(q.maxAutoTier)===-1)q.maxAutoTier=q.tier;
if(typeof q.frozenUntil!=='number')q.frozenUntil=0;
if(!(q.renderScale>0))q.renderScale=1;
if(typeof q.software!=='boolean')q.software=false;

let a=this._savedQuality();
if(n==null&&q.software)a=this._softwareAutoOnce(a);
if(n==null&&a!==null&&a!=='auto'){
q.auto=false;
if(a!==q.tier){q.tier=a;q.params=t[a];}
}else if(n!=null){
q.auto=false;
}


if(!q.auto)q.renderScale=1;
this._applyFill();
}







_softwareAutoOnce(s){
const e=this._ctx.save;
if(!e||typeof e.hintDone!=='function'||typeof e.markHint!=='function')return s;
try{
if(e.hintDone(a))return s;
e.markHint(a);
if(s!=='low'||typeof e.setSetting!=='function')return s;
e.setSetting('quality','auto');
}catch(_){return s;}
this._diag('quality: the saved Low is Auto now (software GL, once)');
return'auto';
}

_savedQuality(){
const e=this._ctx.save;
if(!e)return null;
try{
const t=e.settings;
if(!t)return null;
const i=t.quality;
if(i==='auto'||r.indexOf(i)!==-1)return i;
}catch(_){}
return null;
}

_readSensitivity(){
const e=this._ctx.save;
if(!e)return 1;
try{
const t=e.settings;
const v=t?parseFloat(t.sensitivity):NaN;
return Number.isFinite(v)&&v>0?v:1;
}catch(_){
return 1;
}
}

_settingsChange(e){
if(!e)return;
if(e.key==='quality'){
this.setQuality(e.value);
}else if(e.key==='sensitivity'){
const v=parseFloat(e.value);
this._sensitivity=Number.isFinite(v)&&v>0?v:1;
}
}

_subscribe(){
const t=this._ctx.events;
if(!t)return;
this._unsubs.push(t.on('settings:change',this._onSettingsChange));
this._unsubs.push(t.on('audio:unlocked',this._onAudioUnlocked));
if(this._ctx.debug.enabled)this._unsubs.push(t.on('debug:histogram',this._onDebugHistogram));
this._unsubs.push(t.on('state:change',this._onDiagState));
this._unsubs.push(t.on('error',this._onDiagBusError));
}

_histogram(e){
if(!e||typeof e.key!=='string')return;
const a=this._ctx.debug.histograms;
let t=a[e.key];
if(!t){t=[];a[e.key]=t;}
if(t.length>=et)t.shift();
t.push(+e.value);
}

_reportListenerError(n,e){
const t=this._ctx;
if(!t.debug||!t.debug.enabled)return;
const a=t.ui;
if(a&&typeof a.showError==='function'){
const t=M.errors.listener(n)+': '+((e&&e.message)?e.message:String(e));
try{a.showError(t,false);}catch(_){}
}
}





_installListeners(){
const t=this._ctx;
const e=t.app;
const a=typeof window!=='undefined'&&window!==null;
const s=typeof document!=='undefined'&&document!==null;

if(e){
e.addEventListener('pointerdown',this._onPointerDown);
e.addEventListener('pointermove',this._onPointerMove);
e.addEventListener('pointerup',this._onPointerUp);
e.addEventListener('pointercancel',this._onPointerUp);
e.addEventListener('lostpointercapture',this._onLostCapture);
e.addEventListener('contextmenu',this._onContextMenu);
}
if(a){


window.addEventListener('keydown',this._onKeyDown);
window.addEventListener('keyup',this._onKeyUp);
window.addEventListener('blur',this._onBlur);
window.addEventListener('focus',this._onFocus);
try{window.addEventListener('gamepadconnected',this._onGamepadConnected);}catch(_){}
}
if(s){
document.addEventListener('visibilitychange',this._onVisibility);


try{this._hasFocus=typeof document.hasFocus==='function'?document.hasFocus()===true:false;}catch(_){this._hasFocus=false;}
this._polledFocus=this._hasFocus;
try{this._visible=document.visibilityState!=='hidden';}catch(_){this._visible=true;}
}


try{
if(typeof navigator!=='undefined'&&typeof navigator.getGamepads==='function'){
navigator.getGamepads();
this._gamepadOk=true;
}
}catch(_){
this._gamepadOk=false;
}


let n=false;
if(e&&a&&typeof window.ResizeObserver==='function'){
try{
this._resizeObserver=new window.ResizeObserver(this._onResizeAny);
this._resizeObserver.observe(e);
n=true;
}catch(_){
this._resizeObserver=null;
}
}
if(a){
if(!n)window.addEventListener('resize',this._onResizeAny);
let u=false;
try{
if(typeof screen!=='undefined'&&screen&&screen.orientation&&typeof screen.orientation.addEventListener==='function'){
screen.orientation.addEventListener('change',this._onResizeAny);
this._orientationTarget=screen.orientation;
u=true;
}
}catch(_){}
if(!u)window.addEventListener('orientationchange',this._onResizeAny);
this._watchDpr();
}


if(t.canvas){
t.canvas.addEventListener('webglcontextlost',this._onContextLost,false);
t.canvas.addEventListener('webglcontextrestored',this._onContextRestored,false);
}

this._armUnlockListeners();
}

_armUnlockListeners(){
if(this._unlockArmed)return;
const e=this._ctx.app;
if(!e)return;
const t={capture:true,passive:true};
e.addEventListener('pointerdown',this._onUnlockGesture,t);
e.addEventListener('pointerup',this._onUnlockGesture,t);
e.addEventListener('touchend',this._onUnlockGesture,t);
e.addEventListener('click',this._onUnlockGesture,t);
e.addEventListener('keydown',this._onUnlockGesture,t);
if(typeof window!=='undefined')window.addEventListener('keydown',this._onUnlockGesture,t);
this._unlockArmed=true;
}

_removeUnlockListeners(){
if(!this._unlockArmed)return;
const e=this._ctx.app;
const t={capture:true};
if(e){
e.removeEventListener('pointerdown',this._onUnlockGesture,t);
e.removeEventListener('pointerup',this._onUnlockGesture,t);
e.removeEventListener('touchend',this._onUnlockGesture,t);
e.removeEventListener('click',this._onUnlockGesture,t);
e.removeEventListener('keydown',this._onUnlockGesture,t);
}
if(typeof window!=='undefined')window.removeEventListener('keydown',this._onUnlockGesture,t);
this._unlockArmed=false;
}

_unlockGesture(){
const e=this._ctx.audio;
if(!e||typeof e.unlock!=='function')return;
try{e.unlock();}catch(_){}
}





_pointerDown(e){
const t=this._ctx;
const a=e.target;
if(a&&typeof a.closest==='function'){
let e=null;
try{e=a.closest(er);}catch(_){e=null;}
if(e!==null)return;
}
if(isIOS&&e.clientX<T.iosEdgePx)return;


if(!t.state.is('playing'))return;
this._tapDown(e);
if(this._pointerId!==-1)return;
const q=t.render&&t.render.size;
if(this._aiming&&q&&e.clientY<this._aim.dragTop*q.h)return;
this._pointerId=e.pointerId;
this._lastX=e.clientX;
this._gestureAbs=0;
t.input.pointerDown=true;
const n=t.app;
if(n){
try{n.setPointerCapture(e.pointerId);}catch(_){}
try{n.focus({preventScroll:true});}catch(_){try{n.focus();}catch(_){}}
}
}

_pointerMove(t){
this._tapMove(t);
if(t.pointerId!==this._pointerId)return;
if(t.isTrusted)this.lastInputMs=Y();
let e=null;
if(typeof t.getCoalescedEvents==='function'){
try{e=t.getCoalescedEvents();}catch(_){e=null;}
if(e!==null&&e.length===0)e=null;
}
if(e===null){
this._acceptDelta(t.clientX);
}else{
for(let i=0;i<e.length;i++)this._acceptDelta(e[i].clientX);
}
}

_acceptDelta(t){
const e=this._ctx.input;
const a=t-this._lastX;
this._lastX=t;
if(a===0)return;
this._gestureAbs+=a<0?-a:a;
if(this._gestureAbs<=T.deadZonePx)return;
e.steerDx+=a;
if(!e.locked&&this._ctx.state.is('playing'))e.hasSteered=true;
}

_pointerUp(e){
this._tapUp(e);
if(e.pointerId!==this._pointerId)return;
this._releasePointer();
}



_tapDown(e){
const t=this._tapId,h=this._tap;
let i=-1;
for(let a=v-1;a>=0;a--){if(t[a]===e.pointerId)t[a]=-1;if(t[a]===-1)i=a;}
if(i<0)return;
t[i]=e.pointerId;h[i*4]=e.clientX;h[i*4+1]=e.clientY;h[i*4+2]=Y();h[i*4+3]=0;
}


_tapMove(e){
const i=this._tapId.indexOf(e.pointerId),h=this._tap;
if(i<0)return-1;
const s=e.clientX-h[i*4],a=e.clientY-h[i*4+1];
if(s*s+a*a>h[i*4+3])h[i*4+3]=s*s+a*a;
return i;
}

_tapUp(e){
const i=this._tapMove(e),h=this._tap,s=Y();
if(i<0)return;
this._tapId[i]=-1;
if(e.type==='pointercancel'||!this._ctx.state.is('playing')||h[i*4+3]>=T.tapMaxPx*T.tapMaxPx||s-h[i*4+2]>=T.tapMaxMs)return;
const a=this._ctx.input.tap;
a.seq++;a.x=e.clientX;a.y=e.clientY;a.t=s;
}


_action(t,i){
if(!this._ctx.state.is('playing'))return;
const a=this._ctx.input.action;
a.seq++;a.name=t;a.arg=i;
}

_releasePointer(){
if(this._pointerId!==-1){
const t=this._ctx.app;
if(t&&typeof t.releasePointerCapture==='function'){
try{if(t.hasPointerCapture&&t.hasPointerCapture(this._pointerId))t.releasePointerCapture(this._pointerId);}catch(_){}
}
}
this._pointerId=-1;
this._ctx.input.pointerDown=false;
}





_keyDown(t){
const q=this._ctx;
const i=t.code||'';
const d=q.state;
const r=d.is('playing')||d.is('paused');
const a=t.target;
let e=false;
let n=false;
if(a&&typeof a.closest==='function'){
try{e=a.closest(es)!==null;}catch(_){e=false;}
if(e){
try{n=a.closest(eo)!==null;}catch(_){n=false;}
}
}
const p=i==='KeyP'||i==='Escape';
if(t.isTrusted){this._userInput=true;this.lastInputMs=Y();}
if(r&&(p?!n:!e)&&ei.indexOf(i)!==-1){
try{t.preventDefault();}catch(_){}
}
switch(i){



case'KeyA':case'ArrowLeft':
if(!e){
q.input.keyLeft=true;
if(!t.repeat){this._kbLastDir=-1;this._kbTap|=1;}
}
break;
case'KeyD':case'ArrowRight':
if(!e){
q.input.keyRight=true;
if(!t.repeat){this._kbLastDir=1;this._kbTap|=2;}
}
break;
case'KeyP':case'Escape':
if(!t.repeat&&!n)this._togglePause();
break;
case'KeyM':
if(!t.repeat&&!n)this._toggleMute();
break;
case'Digit1':case'Digit2':case'Digit3':case'Digit4':
if(!e&&!t.repeat)this._action(t.shiftKey?'repair':'snap',i.charCodeAt(5)-49);
break;
case'KeyR':
if(!e&&!t.repeat)this._action('repair',-1);
break;
default:
break;
}
}

_keyUp(t){
const a=t.code||'';
if(a==='KeyA'||a==='ArrowLeft')this._ctx.input.keyLeft=false;
else if(a==='KeyD'||a==='ArrowRight')this._ctx.input.keyRight=false;
}

_togglePause(){
const e=this._ctx.state;
if(e.is('playing'))this.pause();
else if(e.is('paused'))this.resume();
}

_toggleMute(){
const e=this._ctx.audio;
if(!e||typeof e.setMuted!=='function')return;
this._muted=!this._muted;
try{e.setMuted(this._muted);}catch(_){}
}

_pollGamepad(){
if(!this._gamepadOk||!this._gamepadSeen)return;
const t=this._ctx.input;
try{
const e=navigator.getGamepads();
if(!e)return;
let u=false;
for(let i=0;i<e.length;i++){
const q=e[i];
if(!q||!q.connected)continue;
const s=q.axes;
let a=s&&s.length>0?s[0]:0;
const f=T.gamepadDeadZone;
const p=a<0?-a:a;
a=p<f?0:(a<0?-1:1)*(p-f)/(1-f);
t.gamepadX=j(a,-1,1);
const r=q.buttons;
const m=!!(r&&r.length>N&&r[N]&&r[N].pressed);

let n=m;
if(r)for(let i=0;i<r.length&&!n;i++)if(r[i]&&r[i].pressed)n=true;
if(a!==0||n)this.lastInputMs=Y();
if(a!==0||m)this._userInput=true;
if(m&&!this._gpStartDown)this._togglePause();
this._gpStartDown=m;
const c=!!(r&&r.length>R&&r[R]&&r[R].pressed);
if(c&&!this._gpXDown)this._action('repair',-1);
this._gpXDown=c;
u=true;
break;
}
if(!u){t.gamepadX=0;this._gpStartDown=false;this._gpXDown=false;}
}catch(_){
this._gamepadOk=false;
t.gamepadX=0;
}
}

_clearTransientInput(){
const e=this._ctx.input;
e.keyLeft=false;
e.keyRight=false;
e.gamepadX=0;
e.steerDx=0;
this._tapId.fill(-1);
this._kbRelease();
this._releasePointer();
}






_kbRelease(){
if(this._kbDir!==0&&!this._aiming){
const e=this._ctx.world;
if(e)this._ctx.input.targetX=e.squadX;
}
this._kbDir=0;
this._kbTap=0;
}











_blur(){
this._focusLost('blur');
}

_focus(){
this._hasFocus=true;
this._diag('focus (state '+this._ctx.state.current+')');
}


_focusLost(_){
this._clearTransientInput();
const t=this._ctx.state;
const e=this._running&&this._hasFocus&&this._userInput&&!!t&&t.is('playing');
this._diag(_+' (state '+(t?t.current:'?')+(e?', pausing':'')+')');
this._hasFocus=false;
if(e)this.pause();
}







_pollFocus(){
if(typeof document==='undefined'||document===null||typeof document.hasFocus!=='function')return;
let e=false;
try{e=document.hasFocus()===true;}catch(_){return;}
const a=this._polledFocus;
this._polledFocus=e;
if(a&&!e&&this._hasFocus)this._focusLost('focus lost (poll)');
else if(!a&&e&&!this._hasFocus){this._hasFocus=true;this._diag('focus (poll, state '+this._ctx.state.current+')');}
}

_visibilityChange(){
let e=false;
try{e=typeof document!=='undefined'&&document.visibilityState==='hidden';}catch(_){e=false;}
this._visible=!e;
this._diag(e?'hidden (state '+this._ctx.state.current+')':'visible (state '+this._ctx.state.current+')');
if(e){
this._clearTransientInput();
if(this._ctx.state.is('playing'))this.pause();
this._clearGiveUp();
}else{
this._visibleSince=Y();
this._resetScalerWindow();
this.requestRedraw();
this.measureRefresh();
if(this._contextLost)this._armGiveUp();
}
}


_watchDpr(){
this._unwatchDpr();
try{
if(typeof window==='undefined'||typeof window.matchMedia!=='function')return;
const a=window.devicePixelRatio>0?window.devicePixelRatio:1;
const e=window.matchMedia('(resolution: '+a+'dppx)');
if(!e)return;
if(typeof e.addEventListener==='function')e.addEventListener('change',this._onDprChange);
else if(typeof e.addListener==='function')e.addListener(this._onDprChange);
else return;
this._dprQuery=e;
}catch(_){this._dprQuery=null;}
}

_unwatchDpr(){
const e=this._dprQuery;
this._dprQuery=null;
if(!e)return;
try{
if(typeof e.removeEventListener==='function')e.removeEventListener('change',this._onDprChange);
else if(typeof e.removeListener==='function')e.removeListener(this._onDprChange);
}catch(_){}
}


_dprChange(){
this._watchDpr();
this._scheduleResize();
}
















armBackGuard(){
if(this._guardOk)return;
const t=this._ctx;
if(t.config&&t.config.isArtifact)return;
try{
if(typeof window==='undefined'||window===null||typeof history==='undefined'||history===null)return;
if(typeof history.pushState!=='function'||typeof history.back!=='function')return;
if(window.top!==window.self)return;
this._guardOn=I(history.state);
window.addEventListener('popstate',this._onPopState);
}catch(_){
return;
}
this._guardOk=true;
const e=t.state;
if(e)this._screen=e.is('playing')?null:(e.is('paused')?'pause':e.current);
if(t.events)this._unsubs.push(t.events.on('ui:screen',this._onUiScreen));
this._syncGuard();
}


_wantsGuard(){
if(this._screen==='settings'||this._screen==='guide')return true;
const e=this._ctx.state;
return!!e&&!e.is('title')&&!e.is('boot');
}

_syncGuard(){
if(!this._guardOk||this._guardDropping||this._guardForwarding)return;
const a=this._wantsGuard();
if(a&&!this._guardOn)this._pushGuard();
else if(!a&&this._guardOn)this._dropGuard();
}

_pushGuard(){
try{
history.pushState(S,'');
this._guardOn=true;
}catch(e){

E('engine.backGuard','back guard: pushState failed: '+((e&&e.message)?e.message:String(e)));
}
}


_dropGuard(){
this._guardOn=false;
try{
if(!I(history.state))return;
this._guardDropping=true;
history.back();
}catch(_){
this._guardDropping=false;
return;
}
if(this._guardTimer)clearTimeout(this._guardTimer);
this._guardTimer=setTimeout(this._onGuardResync,ec);
}


_guardResync(){
this._guardTimer=0;
if(!this._guardDropping)return;
this._guardDropping=false;
try{this._guardOn=I(history.state);}catch(_){this._guardOn=false;}
this._syncGuard();
}







_rearmGuard(){
try{
history.forward();
}catch(_){
this._guardForwarding=false;
this._syncGuard();
return;
}
if(this._guardFwdTimer)clearTimeout(this._guardFwdTimer);
this._guardFwdTimer=setTimeout(this._onGuardForwardTimeout,el);
}


_guardForwardTimeout(){
this._guardFwdTimer=0;
if(!this._guardForwarding)return;
this._guardForwarding=false;
try{this._guardOn=I(history.state);}catch(_){this._guardOn=false;}
this._syncGuard();
}

_uiScreen(e){
this._screen=e?e.id:null;
this._syncGuard();
}

_popState(t){
let e=false;
try{e=I(t&&t.state!==undefined?t.state:history.state);}catch(_){e=false;}
if(this._guardDropping){

this._guardDropping=false;
if(this._guardTimer){clearTimeout(this._guardTimer);this._guardTimer=0;}
this._guardOn=e;
this._syncGuard();
return;
}
if(this._guardForwarding){

this._guardForwarding=false;
if(this._guardFwdTimer){clearTimeout(this._guardFwdTimer);this._guardFwdTimer=0;}
this._guardOn=e;
this._syncGuard();
return;
}
if(e){
this._guardOn=true;
this._syncGuard();
return;
}



this._guardOn=false;
this._guardForwarding=true;
try{this._backAction();}catch(e){E('engine.backAction','back guard: back action failed: '+((e&&e.message)?e.message:String(e)));}
if(this._wantsGuard())this._rearmGuard();
else{this._guardForwarding=false;this._syncGuard();}
}







_backAction(){
const t=this._ctx;
const e=t.state;
if(!e)return;
if(this._screen==='settings'&&this._clickIn('scr-settings','[data-back]'))return;
if(this._screen==='guide'&&this._clickIn('scr-guide','[data-back]'))return;
if(e.is('playing')){this.pause();return;}
if(e.is('paused'))return;
if(e.is('levels')){this._clickIn('scr-levels','[data-back]');return;}
if(e.is('shop')){this._clickIn('scr-shop','[data-back]');return;}
if(e.is('complete')||e.is('gameover')){
let a=o[this._screen];
if(a===undefined)a=e.is('gameover')?o.gameover:o.complete;
if(!this._clickId(a)&&t.level&&typeof t.level.quitToTitle==='function')t.level.quitToTitle();
}
}


_clickIn(a,n){
try{
const t=document.getElementById(a);
const e=t?t.querySelector(n):null;
if(!e||typeof e.click!=='function')return false;
e.click();
return true;
}catch(_){
return false;
}
}

_clickId(a){
try{
const e=document.getElementById(a);
if(!e||typeof e.click!=='function')return false;
e.click();
return true;
}catch(_){
return false;
}
}








_scheduleResize(){
const e=this._resizeTimer===0;
if(!e){
try{clearTimeout(this._resizeTimer);}catch(_){}
}
this._resizeTimer=setTimeout(this._onResizeTrailing,ee);
if(e||this._orientationMismatch())this._doResize();
}


_orientationMismatch(){
const t=this._ctx;
const q=t.render&&t.render.size;
const e=t.app;
if(!q||!e||!(q.w>0)||!(q.h>0))return false;
const s=e.clientWidth,h=e.clientHeight;
if(!(s>0)||!(h>0))return false;
const a=(s/h)<J.camera.portraitBelow;
const i=(q.w/q.h)<J.camera.portraitBelow;
return a!==i;
}








_doResize(){
const e=this._ctx;
const t=e.render;
let n=false;
let a=true;
if(t&&typeof t.resize==='function'){
try{t.resize();}catch(e){this._reportError('render.resize',e);}
if(typeof t._sizeDirty==='boolean')a=t._sizeDirty;
if(a&&this._running&&!this._contextLost&&!this._gfxWarming&&typeof t.draw==='function'){
try{
t.draw();
this._draws++;
n=true;
if(this._hideOverlayAfterDraw)this._hideRestoreOverlay();
}catch(e){this._reportError('render.draw',e);}
}
}
let s=0,h=0,v=1;
if(t&&t.size){
s=t.size.w;h=t.size.h;v=t.size.dpr;
}else if(e.app){
s=e.app.clientWidth;h=e.app.clientHeight;
}
if(!(s>0))s=$;
if(!(h>0))h=H.ui.refBox[1];
z.w=s;
z.h=h;
z.dpr=v>0?v:1;
z.portrait=(t&&t.size&&typeof t.size.portrait==='boolean')?t.size.portrait:(s/h)<J.camera.portraitBelow;

if(a&&!n)this.requestRedraw();
if(e.events)e.events.emit('resize',z);
}

_contextLostHandler(e){
try{e.preventDefault();}catch(_){}
this._contextLost=true;
this._restoreGen++;
this._gfxWarming=false;
this._hideOverlayAfterDraw=false;
this._clearRestoreTimer();
const t=this._ctx;
this._diag('context lost (state '+t.state.current+')');
if(t.ui&&typeof t.ui.showOverlay==='function'){
try{t.ui.showOverlay(M.reloadingGfx);}catch(_){}
}
if(t.state.is('playing'))this.pause();
this._armGiveUp();
}


_armGiveUp(){
this._clearGiveUp();
if(!this._contextLost||!this._visible||typeof setTimeout!=='function')return;
try{this._giveUpTimer=setTimeout(this._onGiveUp,s);}catch(_){this._giveUpTimer=0;}
}

_clearGiveUp(){
if(this._giveUpTimer){
try{clearTimeout(this._giveUpTimer);}catch(_){}
this._giveUpTimer=0;
}
}






_giveUp(){
this._giveUpTimer=0;
if(!this._contextLost)return;
this._diag('context not restored after '+s+' ms: showing RELOAD');
const a=this._ctx.ui;
if(a&&typeof a.showError==='function'){
try{a.showError(M.errors.gpuGone,true);}catch(_){}
}
}







_contextRestoredHandler(){
const e=this._ctx;
this._contextLost=false;
this._clearGiveUp();
this._diag('context restored (state '+e.state.current+')');
const s=++this._restoreGen;
this._hideOverlayAfterDraw=false;
this._clearRestoreTimer();
const t=e.render;
if(t&&typeof t.rebuild==='function'){
try{t.rebuild();}catch(e){this._reportError('render.rebuild',e);}
}
let a=null;
if(t&&typeof t.warmup==='function'){
try{a=t.warmup();}catch(e){E('engine.restoreWarmup','render.warmup after context restore failed: '+((e&&e.message)?e.message:String(e)));a=null;}
}
if(a&&typeof a.then==='function'){
this._gfxWarming=true;
const t=()=>this._restoreWarmDone(s);
try{
a.then(t,(e)=>{
E('engine.restoreWarmup','render.warmup after context restore failed: '+((e&&e.message)?e.message:String(e)));
t();
});
}catch(_){t();}
if(this._gfxWarming&&typeof setTimeout==='function')this._restoreTimer=setTimeout(t,en);
}else{
this._hideOverlayAfterDraw=true;
}
this.requestRedraw();
}


_restoreWarmDone(a){
if(a!==this._restoreGen||this._contextLost||!this._gfxWarming)return;
this._clearRestoreTimer();
this._gfxWarming=false;
this._hideOverlayAfterDraw=true;
this.requestRedraw();
}

_clearRestoreTimer(){
if(this._restoreTimer){
try{clearTimeout(this._restoreTimer);}catch(_){}
this._restoreTimer=0;
}
}

_hideRestoreOverlay(){
this._hideOverlayAfterDraw=false;
const a=this._ctx.ui;
if(a&&typeof a.hideOverlay==='function'){
try{a.hideOverlay();}catch(_){}
}
}

_reportError(n,e){
const t=n+': '+((e&&e.message)?e.message:String(e));
E('engine.error.'+n,t);
const a=this._ctx.ui;
if(a&&typeof a.showError==='function'){
try{a.showError(t,false);}catch(_){}
}
if(this._ctx.events){
h.message=t;
h.fatal=false;
this._ctx.events.emit('error',h);
}
}





_frameSafe(e){
if(!this._running)return;
this._raf=requestAnimationFrame(this._onFrame);
try{
this.frame(e);
}catch(e){

if(!this._frameFailed){
this._frameFailed=true;
const a=((e&&e.message)?e.message:String(e))+A(e);
E('engine.frameError','frame error: '+a+(e&&e.stack?'\n'+e.stack:''));
this._diag('frame error, loop stopped: '+a);
const t=this._ctx;
if(t.events){
h.message=a;
h.fatal=true;
try{t.events.emit('error',h);}catch(_){}
}
if(t.ui&&typeof t.ui.showError==='function'){
try{t.ui.showError(a,true);}catch(_){}
}
}
this.stop();
}
}


frame(s){
const e=this._ctx;
const t=e.time;
const d=e.state;


this.beginFrame(s);


if(d.is('playing')){
this._acc+=t.dt;
let n=0;
while(this._acc>=p&&n<m&&d.is('playing')){
this._stepAll(p);
this._acc-=p;
n++;
}
if(n===m)this._acc=0;
t.alpha=this._acc/p;


if(n>0)this._kbTap=0;
}else if(d.is('title')){
const a=e.level;
this._acc+=t.dt;
let n=0;
while(this._acc>=p&&n<m){
if(a&&typeof a.idleStep==='function')a.idleStep(p);
this._acc-=p;
n++;
}
if(n===m)this._acc=0;
t.alpha=this._acc/p;
}else{
this._acc=0;
t.alpha=0;
}

const i=d.is('paused');






const u=!i&&P[d.current]===true;
if(!u){
this._menuSince=-1;
this._menuLite=false;
this._menuDrawDue=false;
}else if(this._menuSince<0){
this._menuSince=s;
const q=e.quality;
this._menuLite=!!(q&&q.software)||this._ivEma>Q;
this._menuSettle=this._ivEma>Z?0:U;
if(this._menuLite)this._diag('lite menu ('+d.current+', sustained '+this._ivEma.toFixed(1)+' ms'+(q&&q.software?', software':'')+(this._menuSettle>0?'':', no settle')+')');
}
const c=!i&&(!this._menuLite||s-this._menuSince<this._menuSettle);


const r=e.fx;
if(r)r.update(i?0:t.dt,t.unscaledDt);

if(c||this._menuDrawDue){

const a=t.alpha;
const f=e.squad;if(f)f.render(a);
const m=e.zombies;if(m)m.render(a);
const u=e.crowd;if(u)u.render(a);
const i=e.boss;if(i)i.render(a);
const q=e.escort;if(q)q.render(a);
const n=e.gates;if(n)n.render(a);
const l=e.pickups;if(l)l.render(a);
const c=e.weapons;if(c)c.render(a);
const d=e.troops;if(d)d.render(a);
const h=e.hold;if(h)h.render(a);
const s=e.chase;if(s)s.render(a);

const r=e.render;
if(r)r.update(t.dt);
}


const f=e.ui;
if(f)f.update(t.unscaledDt);


const q=e.audio;
if(q)q.update(t.unscaledDt);


const a=e.render;
let n=false;
if(a&&!this._contextLost&&!this._gfxWarming){
if(c){
a.draw();
n=true;
}else if(i){


const q=e.quality;
const c=!!(q&&q.params&&q.params.blur)&&!(q&&q.software)&&this._pauseEma<=X;
if((c&&s-this._lastPausedDraw>=D)||a.dirty){
a.draw();
n=true;
this._lastPausedDraw=s;
}
}else if(a.dirty){


if(this._menuDrawDue){
a.draw();
n=true;
this._menuDrawDue=false;
}else{
this._menuDrawDue=true;
}
}
if(n){
this._draws++;
if(this._hideOverlayAfterDraw)this._hideRestoreOverlay();
}
}
this._drewFrame=n;


this.endFrame();
}

_stepAll(a){
const t=this._ctx;

const e=t.input;
if(this._aiming){
const t=this._aim,r=e.aimX,n=t.maxSpeed*a;
const i=lerpExp(r,e.aimTargetX,t.follow,a)-r;
e.aimX=r+(i>n?n:(i<-n?-n:i));
}
const q=this._aiming?e.aimTargetX:e.targetX;
const n=q-this._actX;
if(n!==0){e.activityM+=n<0?-n:n;this._actX=q;}
const r=t.level;if(r)r.step(a);
const u=t.squad;if(u)u.step(a);
const d=t.troops;if(d)d.step(a);
const c=t.weapons;if(c)c.step(a);
const m=t.zombies;if(m)m.step(a);
const g=t.crowd;if(g)g.step(a);
const i=t.boss;if(i)i.step(a);
const l=t.gates;if(l)l.step(a);
const s=t.pickups;if(s)s.step(a);
const h=t.hold;if(h)h.step(a);
const f=t.escort;if(f)f.step(a);
const p=t.chase;if(p)p.step(a);
}






beginFrame(s){
const d=this._ctx;
const t=d.time;
const e=d.input;

this._beginMs=Y();
const r=d.render;
if(r&&r.renderer&&r.renderer.info&&typeof r.renderer.info.reset==='function'){
r.renderer.info.reset();
}

const a=this._lastNow<0?0:s-this._lastNow;
this._lastInterval=a;
t.now=s;


const n=this._ivEma;
let i=n*C*0.001;
if(i<k)i=k;else if(i>K)i=K;
const p=a>0?Math.min(i,a/1000):0;
t.unscaledDt=p;


if(this._drewFrame&&a>0&&a<W){
this._ivEma=n>0?n+(a-n)*_:a;
}

if(a>l.gapMs&&this._visible&&this._visibleSince<this._lastNow){
this._diag('frame gap '+Math.round(a)+' ms (state '+d.state.current+')');
}
this._diagStall=false;



const q=d.state.is('paused')||this._contextLost;
if(!q)t.theatre+=p*1000;


if(t.slowmoLeft>0&&!q){
t.slowmoLeft-=p;
if(t.slowmoLeft<=0){
t.slowmoLeft=0;
this.setTimeScale(1,0);
}
}

t.dt=p*t.scale;
t.elapsed+=t.dt;

const c=d.state.is('playing');
if(c)t.levelTime+=t.dt;

this._pollGamepad();

if(c&&!e.locked){






const t=e.keyLeft||(this._kbTap&1)!==0;
const q=e.keyRight||(this._kbTap&2)!==0;
const n=t&&q?this._kbLastDir:(q?1:(t?-1:0));
if(this._aiming){

const a=this._aim,r=n*a.keySpeed+e.gamepadX*T.gamepadSpeed;
e.aimTargetX=j(e.aimTargetX+e.steerDx*this.getSteerK()*a.k+r*p,-a.range,a.range);
this._kbDir=n;
}else{
let a=e.targetX;
if(n!==this._kbDir){
const t=d.world?d.world.squadX:a;
if(n>0){if(a<t+f)a=t+f;}
else if(n<0){if(a>t-f)a=t-f;}
else a=t;
this._kbDir=n;
}
if(n!==0||e.gamepadX!==0)e.hasSteered=true;
const c=n*T.keyboardSpeed+e.gamepadX*T.gamepadSpeed;
e.targetX=j(a+e.steerDx*this.getSteerK()+c*p,-B,B);
}
}else{
this._kbRelease();
}
e.steerDx=0;
}


endFrame(){
const e=this._ctx;
const t=e.time;
const s=Y()-this._beginMs;
e.debug.jsMs=s;

const r=e.render;
const n=r&&r.renderer?r.renderer.info:null;
e.debug.calls=n&&n.render?n.render.calls:0;

this._sampleScaler(t.now,this._lastInterval,s);

if(e.debug.enabled){
this._debugAccum+=t.unscaledDt;
if(this._debugAccum>=1/F){
this._debugAccum=0;
this._writeDebugText(n);
}
}


const a=e.audio;
if(a&&!this._unlockArmed&&a.needsGesture===true)this._armUnlockListeners();

t.frame++;
this._lastNow=t.now;
}





_resetScalerWindow(){
this._winIdx=0;
this._winCount=0;
this._sumInt=0;
this._sumJs=0;
this._slowSince=-1;
this._fastSince=-1;
this._fillFastSince=-1;
this._fillSlowSince=-1;
}











measureRefresh(){
if(typeof requestAnimationFrame!=='function')return;
this._probeDeadline=Y()+e.refreshProbeMs;
if(this._probeOn)return;
this._probeOn=true;
this._refreshCount=0;
this._probeLast=-1;
this._probeDrawMark=-1;
this._probeDrewPrev=true;
try{this._probeRaf=requestAnimationFrame(this._onProbe);}catch(_){this._probeOn=false;}
}

_stopProbe(){
if(this._probeRaf&&typeof cancelAnimationFrame==='function'){
try{cancelAnimationFrame(this._probeRaf);}catch(_){}
}
this._probeRaf=0;
this._probeOn=false;
}


_drawMark(){
const t=this._ctx.render;
const e=t?t.renderer:null;
if(e&&e.info&&e.info.render&&typeof e.info.render.frame==='number')return e.info.render.frame+this._draws;
return this._draws;
}

_probeFrame(t){
this._probeRaf=0;
if(!this._probeOn)return;
const a=this._drawMark();
const m=a!==this._probeDrawMark;
this._probeDrawMark=a;
if(this._probeLast>=0&&!m&&!this._probeDrewPrev&&!this._contextLost){
const a=t-this._probeLast;
if(a>0&&a<c&&this._refreshCount<e.refreshSamples)this._refreshSamples[this._refreshCount++]=a;
}
this._probeDrewPrev=m;
this._probeLast=t;
if(this._refreshCount>=e.refreshSamples||Y()>=this._probeDeadline){
this._probeOn=false;
if(this._refreshCount>=e.refreshMinSamples)this._finishRefresh();
return;
}
try{this._probeRaf=requestAnimationFrame(this._onProbe);}catch(_){this._probeOn=false;}
}

_finishRefresh(){

const a=this._refreshCount;
if(a<=0)return;
const q=this._refreshSamples.subarray(0,a);
q.sort();
const p=a%2===1?q[(a-1)>>1]:0.5*(q[(a>>1)-1]+q[a>>1]);
const t=e.refreshSnap;
let s=t[t.length-1];
let n=Infinity;
for(let i=0;i<t.length;i++){
const a=Math.abs(t[i]-p);
if(a<n){n=a;s=t[i];}
}
this._ctx.time.refreshMs=s;
}


get frameTargetMs(){
const a=this._ctx.time?this._ctx.time.refreshMs:i;
return a>i?a:i;
}

_sampleScaler(t,a,_){
const d=this._ctx;


let s=e.hitchFactor*this._ivEma;
if(s>e.hitchMaxMs)s=e.hitchMaxMs;
if(s<c)s=c;
const u=a>0&&a<s;
if(u){
this._fpsSmooth=this._fpsSmooth===0?a:this._fpsSmooth+(a-this._fpsSmooth)*0.1;
}

const q=d.quality;
if(!d.state.is('playing')||!q){this._resetScalerWindow();return;}
if(!q.auto||d.time.theatre<q.frozenUntil){this._resetScalerWindow();return;}
if(!u)return;

const m=e.window;
const o=this._winIdx;
if(this._winCount===m){
this._sumInt-=this._winInt[o];
this._sumJs-=this._winJs[o];
}else{
this._winCount++;
}
const U=_-this.scalerGuard.exemptMs;
this._winInt[o]=a;
this._winJs[o]=U;
this._sumInt+=a;
this._sumJs+=U;
this._winIdx=o+1===m?0:o+1;


let i=Math.ceil(e.windowSec*1000*this._winCount/this._sumInt);
if(i<e.windowMin)i=e.windowMin;
if(i>m)i=m;
while(this._winCount>i){
let o=this._winIdx-this._winCount;
if(o<0)o+=m;
this._sumInt-=this._winInt[o];
this._sumJs-=this._winJs[o];
this._winCount--;
}
if(this._winCount<i)return;

const n=this._sumInt/this._winCount;
const w=this._sumJs/this._winCount;
const h=this.frameTargetMs;
const k=b(q.tier);

if(n>e.dropFactor*h){
if(this._slowSince<0)this._slowSince=t;
}else{
this._slowSince=-1;
}
const f=n<=e.raiseFactor*h&&w<e.raiseJsMs&&k<b(q.maxAutoTier);
if(f){
if(this._fastSince<0)this._fastSince=t;
}else{
this._fastSince=-1;
}




if(k===0&&q.software&&this._sampleRenderScale(t,n,h))return;
if(q.renderScale<1)return;
if(k===0&&!q.software)this._sampleSquadFill(t,n,h);

const p=this._slowSince>=0&&t-this._slowSince>=e.dropAfter*1000&&k>0&&this.scalerGuard.dropOk;

const v=p&&n>e.emergencyFactor*h?e.emergencyHysteresis:e.hysteresis;
if(t-this._lastChangeAt<v*1000)return;
if(p){
if(this._autoDrops[k]<255)this._autoDrops[k]++;
this._applyTier(r[k-1],'auto');
this._fillBefore=n;this._fillChangedAt=t;
}else if(this._fastSince>=0&&k<r.length-1
&&t-this._fastSince>=e.raiseAfter*1000*Math.pow(e.raiseBackoff,this._autoDrops[k+1])){
this._applyTier(r[k+1],'auto');
}
}
















_sampleRenderScale(t,n,h){
const q=this._ctx.quality;
const r=d.ladder;
const a=q.renderScale>0?q.renderScale:1;
const k=eu(a);
if(t-this._rsChangedAt<d.hysteresis*1000)return false;
if(this._slowSince>=0&&t-this._slowSince>=d.dropAfter*1000&&k<r.length-1&&this.scalerGuard.dropOk){
if(this._rsDrops[k]<255)this._rsDrops[k]++;
this._setRenderScale(r[k+1],'auto',n);
return true;
}
if(k>0){
const s=r[k-1];
const q=s/a;
const c=n*q*q<=d.raiseMargin*e.dropFactor*h||n<=e.raiseFactor*h;
if(c){if(this._rsFastSince<0)this._rsFastSince=t;}else this._rsFastSince=-1;
if(this._rsFastSince>=0&&t-this._rsFastSince>=d.raiseAfter*1000*Math.pow(e.raiseBackoff,this._rsDrops[k-1])){
this._setRenderScale(s,'auto',n);
return true;
}
}else{
this._rsFastSince=-1;
}
return false;
}



_setRenderScale(s,a,n){
const e=this._ctx;
const q=e.quality;
if(!q||!(s>0))return;
this._rsChangedAt=e.time?e.time.now:0;
this._rsFastSince=-1;
this._resetScalerWindow();
if(q.renderScale===s)return;
q.renderScale=s;
const t=e.render;
if(t&&typeof t.setRenderScale==='function'){
try{t.setRenderScale(s);}catch(e){this._reportError('render.setRenderScale',e);}
}else{
this.requestRedraw();
}
this._diag('render scale '+s+' ('+a+(n>0?', mean '+n.toFixed(1)+' ms':'')+')');
w.scale=s;
w.reason=a;
w.meanInt=n>0?n:0;
if(e.events)e.events.emit('quality:scale',w);
}









_sampleSquadFill(t,n,h){
const k=this._fillRung,i=this._fillBefore,o=t-this._fillChangedAt,q=this._ctx.squad;
if(n>e.raiseFactor*h)this._fillFastSince=-1;
else if(this._fillFastSince<0)this._fillFastSince=t;
if(this._slowSince<0||!q||q.drawn<u.ladder[k])this._fillSlowSince=-1;
else if(this._fillSlowSince<0)this._fillSlowSince=t;
if(o<(i>0?u.judgeAfter:u.hysteresis)*1000)return;
let a=k;
if(i>0){
this._fillBefore=0;
if(n<=(1-u.minGain)*i)return;
a=0;
this._fillOff=true;
this._diag('squad fill off until the tier changes (auto, mean '+i.toFixed(1)+' → '+n.toFixed(1)+' ms)');
}else if(!this._fillOff&&k<u.ladder.length-1&&this._fillSlowSince>=0
&&t-this._fillSlowSince>=u.dropAfter*1000&&this.scalerGuard.dropOk){
a=k+1;
this._fillBefore=n;
if(this._fillDrops[k]<255)this._fillDrops[k]++;
}else if(k>0&&this._fillFastSince>=0
&&t-this._fillFastSince>=u.raiseAfter*1000*Math.pow(e.raiseBackoff,this._fillDrops[k-1]))a=k-1;
if(a===k)return;
this._fillRung=a;
this._fillChangedAt=t;
this._fillFastSince=-1;
this._applyFill();
this._diag('squad fill '+u.ladder[a]+' (auto, mean '+n.toFixed(1)+' ms)');
}


_applyFill(){
const q=this._ctx.quality;
q.squadFill=q.software?0:u.ladder[q.auto&&q.tier===r[0]?this._fillRung:0];
}

_applyTier(a,e){
const q=this._ctx.quality;
if(r.indexOf(a)===-1)return;
q.tier=a;
q.params=t[a];
this._fillBefore=0;this._fillOff=false;
this._applyFill();
this._lastChangeAt=this._ctx.time.now;
this._resetScalerWindow();
this._emitQuality(e);
this.requestRedraw();
}

_emitQuality(a){
const e=this._ctx;
const t=e.quality;
q.tier=t.tier;
q.params=t.params;
q.reason=a;
this._diag('quality '+t.tier+' ('+a+(t.auto?', auto':', manual')+')');
if(e.events)e.events.emit('quality:change',q);
}





_writeDebugText(n){
const e=this._ctx;
const a=e.ui;
if(!a||typeof a.setDebugText!=='function')return;
const d=e.time;
const q=e.quality;
const r=e.render;
const E=this._fpsSmooth>0?1000/this._fpsSmooth:0;
const w=this._winCount>0?this._sumJs/this._winCount:e.debug.jsMs;
const c=n&&n.render?n.render.calls:0;
const T=n&&n.render?n.render.triangles:0;



const t=this._drewFrame&&r&&r.callStats?r.callStats:null;
const N=t?t.main:c;
const v=t?t.shadow:0;
const A=t?t.post:0;

const y=t?N>g.mainCalls:c>g.mainCalls+g.shadowCalls+g.postCalls;
const p=w>g.jsMs;

let s='fps '+E.toFixed(1)+' | refresh '+d.refreshMs.toFixed(2)+' ms (target '+this.frameTargetMs.toFixed(2)+') | js '+w.toFixed(2)+' ms'+(p?' !!':'')+'\n';
s+='calls '+c+(t?' (main '+N+' / shadow '+v+' / post '+A+')':(this._drewFrame?'':' (no draw)'))+(y?' !!':'')+' | tris '+T
+(t&&typeof t.materials==='number'?' | mats '+t.materials:'')+'\n';


const R=this._ivEma;
let i=R*C;
if(i<k*1000)i=k*1000;else if(i>K*1000)i=K*1000;
s+='tier '+(q?q.tier+(q.software?' sw':''):'?')+(q?' (max '+q.maxAutoTier+(q.auto?', auto':', manual')+')':'')
+' | dpr '+(r&&r.size&&typeof r.size.dpr==='number'?r.size.dpr.toFixed(2):(q?String(q.dpr):'?'))
+' | rscale '+(q&&q.renderScale>0?q.renderScale.toFixed(2):'1.00')
+' | scale '+d.scale.toFixed(2)+' | state '+e.state.current+(this._menuLite?' lite':'')+' | frame '+d.frame+'\n';
s+='sustained '+R.toFixed(1)+' ms | dt clamp '+i.toFixed(0)+' ms\n';

const f=e.squad,z=e.zombies,b=e.weapons,j=e.fx;
s+='squad '+(f?f.count+'/'+f.drawn:'-')
+' | zombies '+(z?z.alive:'-')
+' | bullets '+(b?b.liveBullets:'-')

+' | shots/s '+(e.debug.shotsPerSec>=0?e.debug.shotsPerSec:'-')+(e.debug.laserBeams>0?' | beams '+e.debug.laserBeams:'')
+' | particles '+(j&&typeof j.particleCount==='number'?j.particleCount:'-')
+' | x '+(e.world&&typeof e.world.squadX==='number'?e.world.squadX.toFixed(2):'-')+' target '+e.input.targetX.toFixed(2)+'\n';

const m=e.debug.dropped;
let u='';
for(const t in m){
if(Object.prototype.hasOwnProperty.call(m,t)&&m[t]>0)u+=(u?', ':'')+t+' '+m[t];
}
if(u)s+='dropped: '+u+'\n';

const h=e.debug.histograms;
for(const t in h){
if(!Object.prototype.hasOwnProperty.call(h,t))continue;
const e=h[t];
if(!e||e.length===0)continue;
const n=e[e.length-1];
let u=0;
for(let i=0;i<e.length;i++)u+=e[i];
s+=t+' n='+e.length+' mean '+(u/e.length).toFixed(1)+' last '+(Number.isInteger(n)?String(n):n.toFixed(2))+'\n';
}


const o=this._diagN<l.overlayLines?this._diagN:l.overlayLines;
for(let a=o;a>=1;a--)s+='diag '+this._diagLine(a)+'\n';

try{
a.setDebugText(s);
const e=a.debugPanel;
if(e&&e.classList)e.classList.toggle('red',y||p);
}catch(_){}
}






_installDiag(){
if(typeof window==='undefined'||window===null)return;
try{
window.addEventListener('pointerdown',this._onDiagPointer,true);
window.addEventListener('error',this._onDiagError,true);
window.addEventListener('unhandledrejection',this._onDiagRejection);
}catch(_){}
try{if(typeof setInterval==='function')this._diagWatch=setInterval(this._onDiagWatch,l.watchdogMs);}catch(_){this._diagWatch=0;}
const t=()=>this.diagText(true);
try{window.__gateRushDiag=t;this._diagFn=t;}catch(_){this._diagFn=null;}
const q=this._ctx.quality;
this._diag('engine init (tier '+(q?q.tier+(q.software?' sw':'')+(q.auto?' auto':' manual'):'?')
+', focus '+(this._hasFocus?'yes':'no')+', visible '+(this._visible?'yes':'no')+')');
}


_diag(a){
const o=this._diagHead;
this._diagT[o]=Y();
this._diagTxt[o]=a;
this._diagHead=o+1===l.entries?0:o+1;
if(this._diagN<l.entries)this._diagN++;
}


_diagLine(a){
let o=this._diagHead-a;
if(o<0)o+=l.entries;
return(this._diagT[o]/1000).toFixed(2).padStart(8)+' s  '+this._diagTxt[o];
}


_diagPointer(e){
if(!e)return;
if(e.isTrusted){this._userInput=true;this.lastInputMs=Y();}
const t=this._ctx.state;
this._diag('down '+O(e.target)+' '+(e.pointerType||'')+' (state '+(t?t.current:'?')+')');
}


_diagState(e){
if(!e)return;
this._diag('state '+e.from+' → '+e.to);
if(e.to==='title')this._userInput=false;
if(typeof setTimeout!=='function')return;
if(this._diagScreenTimer){try{clearTimeout(this._diagScreenTimer);}catch(_){}}
try{this._diagScreenTimer=setTimeout(this._onDiagScreen,l.screenDelayMs);}catch(_){this._diagScreenTimer=0;}
}


_diagWatchdog(){
if(this._diagStall||!this._visible||this._beginMs<=0)return;
const a=Y()-this._beginMs;
if(a<=l.stallMs)return;
this._diagStall=true;
this._diag('no frame for '+Math.round(a)+' ms while visible (state '+this._ctx.state.current+', loop '
+(this._running?'running':'stopped')+', screens '+this._visibleScreens()+')');
}


_visibleScreens(){
try{
if(typeof document==='undefined')return'?';
const e=document.querySelectorAll('#ui .screen:not([hidden])');
let u='';
for(let i=0;i<e.length;i++)u+=(i?',':'')+(e[i].id||'?');
return u||'none';
}catch(_){return'?';}
}









diagText(a){
const e=this._ctx;
const q=e.quality;
const r=e.render;
let u='?';
try{const t=e.canvas;if(t)u=t.width+'x'+t.height+' (css '+t.clientWidth+'x'+t.clientHeight+')';}catch(_){}
let n='?';
try{n=typeof document!=='undefined'&&typeof document.hasFocus==='function'?(document.hasFocus()?'yes':'no'):'?';}catch(_){}
const t=[];
t.push('Gate Rush diagnostics — v'+e.version+' · page time '+(Y()/1000).toFixed(2)+' s');
t.push('state '+e.state.current+' · screens '+this._visibleScreens()+' · visible '+(this._visible?'yes':'no')+' · focus '+n
+' · loop '+(this._running?'running':'stopped')+(this._frameFailed?' (frame error)':'')
+' · context '+(this._contextLost?'LOST':(this._gfxWarming?'warming':'ok'))+' · frames '+(e.time?e.time.frame:0)+' · draws '+this._draws);
t.push('quality '+(q?q.tier+(q.software?' (software GL)':'')+' · '+(q.auto?'auto':'manual')+' · max '+q.maxAutoTier+' · detected '+q.initialTier
+' · render scale '+q.renderScale+' · dpr '+(r&&r.size?r.size.dpr.toFixed(3):String(q.dpr)):'?')
+' · canvas '+u+' · sustained frame '+this._ivEma.toFixed(1)+' ms'+(this._menuLite?' · lite menu':''));
t.push('gpu '+(r&&r.gpu?r.gpu:'unknown'));
t.push('--- last '+this._diagN+' events (seconds since page load) ---');
for(let a=this._diagN;a>=1;a--)t.push(this._diagLine(a));
const s=t.join('\n');
if(a&&typeof console!=='undefined'&&typeof console.info==='function')console.info(s);
return s;
}









setTimeScale(n,e){
const t=this._ctx.time;
const s=j(Number.isFinite(n)?n:1,x,1);
t.scale=s;
t.slowmoLeft=s<1&&Number.isFinite(e)&&e>0?e:0;
const a=this._ctx.audio;
if(a&&typeof a.setTimeScale==='function'){
try{a.setTimeScale(s);}catch(_){}
}
}



pause(a){
const e=this._ctx;
if(!e.state.is('playing'))return;
this._clearTransientInput();
this._pauseEma=this._ivEma;
this._diag('pause');
e.state.set('paused',a);
const t=e.audio;
if(t&&typeof t.duck==='function'){
try{t.duck(MUSIC.duck.pause,0);}catch(_){}
}
this._lastPausedDraw=0;
this.requestRedraw();
this.measureRefresh();
if(e.events)e.events.emit('pause',a!=null?a:G);
}


resume(){
const e=this._ctx;
if(!e.state.is('paused'))return;
if(this._contextLost||this._gfxWarming)return;
this._clearTransientInput();
this._diag('resume');
e.state.set('playing');
const t=e.audio;
if(t&&typeof t.duck==='function'){
try{t.duck(0,0);}catch(_){}
}
this._resetScalerWindow();
this.requestRedraw();
if(e.events)e.events.emit('resume',G);
}


requestRedraw(){
const e=this._ctx.render;
if(e)e.dirty=true;
}


resetLevelClock(){
this._ctx.time.levelTime=0;
}







inputIdleS(){
return(Y()-this.lastInputMs)/1000;
}







setQuality(a){
const q=this._ctx.quality;
if(!q)return;
if(a==='auto'){
if(q.auto)return;
q.auto=true;
this._autoDrops.fill(0);
this._rsDrops.fill(0);
this._fillDrops.fill(0);
this._fillRung=0;
this._fillBefore=0;this._fillOff=false;
this._applyFill();
this._diag('quality auto (from '+q.tier+', detected '+q.initialTier+')');
if(b(q.tier)>b(q.initialTier))this._applyTier(q.initialTier,'auto');
this._setRenderScale(q.software?d.softwareStart:1,'auto',0);
this._resetScalerWindow();
return;
}
if(r.indexOf(a)===-1){
E('engine.badTier.'+a,'setQuality: unknown tier "'+a+'"');
return;
}
q.auto=false;
this._setRenderScale(1,'manual',0);
this._applyFill();
if(a===q.tier)return;
this._applyTier(a,'manual');
}


freezeQuality(a){
const q=this._ctx.quality;
if(!q||!Number.isFinite(a))return;
const e=this._ctx.time.theatre+a*1000;
if(e>q.frozenUntil)q.frozenUntil=e;
this._resetScalerWindow();
}


lockInput(e){
this._ctx.input.locked=!!e;
if(e)this._kbRelease();
}



resetSteering(){
const e=this._ctx.input;
e.targetX=0;
e.steerDx=0;
this._kbDir=0;
this._kbTap=0;
this._aiming=e.aiming=false;
e.aimTargetX=e.aimX=this._actX=0;
this.scalerGuard.exemptMs=0;this.scalerGuard.dropOk=true;
}






setInputMode(a,h){
const e=this._ctx.input;
const t=a==='aim';
if(a!=='steer'&&!t){E('engine.inputMode.'+a,'setInputMode: unknown mode '+a);return;}
this._kbRelease();
e.steerDx=0;
this._aiming=e.aiming=t;
if(t){
const t=h||n,a=this._aim;
a.range=t.range>0?t.range:n.range;a.k=(t.k>0?t.k:n.k)/T.k;a.follow=t.follow>0?t.follow:n.follow;
a.maxSpeed=t.maxSpeed>0?t.maxSpeed:n.maxSpeed;a.keySpeed=t.keySpeed>0?t.keySpeed:n.keySpeed;
a.dragTop=t.dragTop>=0?t.dragTop:n.dragTop;
e.aimTargetX=e.aimX=j(Number.isFinite(t.x)?t.x:e.aimTargetX,-a.range,a.range);
}
this._actX=t?e.aimTargetX:e.targetX;
}


get inputMode(){return this._aiming?'aim':'steer';}






get sustainedFrameMs(){return this._ivEma;}


get frameMs(){return Y()-this._beginMs;}






getSteerK(){
const e=this._ctx;
let s=0,h=0;
const t=e.render;
if(t&&t.size&&t.size.w>0&&t.size.h>0){s=t.size.w;h=t.size.h;}
else if(e.app&&e.app.clientWidth>0&&e.app.clientHeight>0){s=e.app.clientWidth;h=e.app.clientHeight;}
else{s=$;h=L;}
if(s/h>=J.camera.portraitBelow){
const a=T.landscapeWidthFactor*h;
if(a>0&&a<s)s=a;
}
return T.k/(T.kFraction*s)*this._sensitivity;
}


get contextLost(){return this._contextLost;}


get running(){return this._running;}
}
