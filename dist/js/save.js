/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */












import{UPGRADES as O,LEVEL_TYPES as y,HARD as C}from'./data.js';
import{storage as n,warnOnce as m,clamp as p}from'./util.js';






const f='gaterush.v1';

const _=2;

const v=250;

const u=9999;


const c=Object.freeze({squad:'startSquad',fireRate:'fireRate',damage:'damage',coinMult:'coinMult',bossDamage:'bossDamage'});

const I=Object.freeze(Object.keys(O));


const o=Object.freeze(Object.keys(y).filter((e)=>y[e]&&typeof y[e].base==='string'));

const q=Object.freeze(['runs','clears','kills','bestKills','metAtFrontier']);
const N=Object.freeze(['bestSurvivors','bestScore','bestCoins','metric']);
const R=()=>q.reduce((t,n)=>{t[n]=0;return t;},{});

const g=(1<<C.mods.length)-1;
const b=(e)=>{let t=0;for(let i=e&g;i;i>>=1)t+=i&1;return t;};
const S=(t)=>(t?b(t.m)*4e6+t.s*1e6+Math.min(t.b,1e6-1):-1);
const j=(t)=>{t.s=p(l(t.s,0),0,3);t.m=l(t.m,0);t.b=l(t.b,0);};


const i=Object.freeze(['auto','low','med','high']);


const k=Object.freeze(['level:complete','level:failed','endless:end','shop:buy','settings:change','hint:show']);


const d={reason:''};






export function defaultSave(v){
const e=Number.isFinite(v)?v:0;
const t={};
for(let i=0;i<I.length;i++)t[I[i]]=0;
const n={};
for(let i=0;i<o.length;i++)n[o[i]]=R();
return{
v:_,
createdAt:e,
updatedAt:e,
coins:0,
upgrades:t,
highestUnlocked:1,
levels:{},
modes:n,
endless:{bestDistance:0,bestScore:0,runs:0},
hints:{},


settings:{sound:100,music:70,haptics:true,quality:'auto',reducedMotion:null,hcGates:false,largeText:false,sensitivity:1,
nightBright:false,leftHanded:false,hardMods:g},
stats:{runs:0,kills:0,gatesPassed:0,coinsEarned:0,playSeconds:0},
lastRunIncome:0,
};
}

function a(e){
return e!==null&&typeof e==='object'&&!Array.isArray(e);
}


function w(e,t,v){
const n=typeof e==='number'?e:(typeof e==='string'?parseFloat(e):NaN);
if(!Number.isFinite(n))return t;
return v!==undefined&&n<v?v:n;
}


function l(e,n){
const v=w(e,NaN,0);
return Number.isFinite(v)?Math.floor(v):n;
}






function z(t,n){
const k=Object.keys(n);
for(let i=0;i<k.length;i++){
const s=k[i];
const v=n[s];
const e=t[s];
if(a(v)){
if(!a(e))t[s]=L(v);
else z(e,v);
}else if(e===undefined){
t[s]=v;
}
}
return t;
}

function L(e){
if(!a(e))return e;
const t={};
const k=Object.keys(e);
for(let i=0;i<k.length;i++)t[k[i]]=L(e[k[i]]);
return t;
}





const s=[
function h(d,n){
z(d,n);
},

function h(d,n){
z(d,n);
let c=0;
const k=Object.keys(d.levels);
for(let i=0;i<k.length;i++){
const t=d.levels[k[i]];
if(!a(t))continue;
if(typeof t.t!=='string')t.t='standard';
if(!Number.isFinite(t.metric))t.metric=l(t.bestSurvivors,0);
c+=l(t.clears,0);
}
const t=d.modes.standard;
if(a(t)&&!(t.metAtFrontier>0)){t.clears=c;t.runs=Math.max(l(t.runs,0),c);t.metAtFrontier=1;}
},
];





export function migrate(r,v){
const n=defaultSave(v);
const t=a(r)?r:{};
let i=l(t.v,0);
while(i<_){
const e=s[i];
if(typeof e==='function')e(t,n);
i++;
t.v=i;
}

z(t,n);
E(t,n,v);
return t;
}


function E(d,n,r){
d.v=Math.max(_,l(d.v,_));
d.createdAt=w(d.createdAt,n.createdAt,0);
d.updatedAt=w(d.updatedAt,n.updatedAt,0);
if(d.createdAt===0&&Number.isFinite(r))d.createdAt=r;
d.coins=Math.round(w(d.coins,0,0));
d.lastRunIncome=Math.round(w(d.lastRunIncome,0,0));


const s=a(d.upgrades)?d.upgrades:(d.upgrades={});
for(let i=0;i<I.length;i++){
const e=I[i];
s[e]=p(l(s[e],0),0,O[e].ranks);
}


if(!a(d.levels))d.levels={};
const e=Object.keys(d.levels);
let c=0;
for(let i=0;i<e.length;i++){
const n=e[i];
const s=l(n,0);
const t=d.levels[n];
if(s<1||s>u||!a(t)){delete d.levels[n];continue;}
t.stars=p(l(t.stars,0),0,3);
t.bestSurvivors=l(t.bestSurvivors,0);
t.bestScore=l(t.bestScore,0);
t.bestCoins=l(t.bestCoins,0);
t.clears=l(t.clears,0);

if(typeof t.t!=='string'||!t.t)t.t='standard';
t.metric=l(t.metric,t.bestSurvivors);
if(t.prev!==undefined&&!a(t.prev))delete t.prev;
else if(t.prev){
if(typeof t.prev.t!=='string'||!t.prev.t)t.prev.t='standard';
for(let b=0;b<N.length;b++)t.prev[N[b]]=l(t.prev[N[b]],0);
}
if(t.h!==undefined){if(a(t.h))j(t.h);else delete t.h;}
if((t.stars>=1||t.clears>=1)&&s>c)c=s;
}


if(!a(d.modes))d.modes=L(n.modes);
for(let i=0;i<o.length;i++){
const t=a(d.modes[o[i]])?d.modes[o[i]]:(d.modes[o[i]]={});
for(let i=0;i<q.length;i++)t[q[i]]=l(t[q[i]],0);
}




d.highestUnlocked=p(l(d.highestUnlocked,1),1,Math.min(u,c+1));


if(!a(d.endless))d.endless=L(n.endless);
d.endless.bestDistance=l(d.endless.bestDistance,0);
d.endless.bestScore=l(d.endless.bestScore,0);
d.endless.runs=l(d.endless.runs,0);


if(!a(d.hints))d.hints={};
const b=Object.keys(d.hints);
for(let i=0;i<b.length;i++){
if(d.hints[b[i]])d.hints[b[i]]=true;
else delete d.hints[b[i]];
}


if(!a(d.settings))d.settings=L(n.settings);
const t=d.settings;
t.sound=p(Math.round(w(t.sound,n.settings.sound)),0,100);
t.music=p(Math.round(w(t.music,n.settings.music)),0,100);
t.haptics=t.haptics===undefined?n.settings.haptics:!!t.haptics;
t.quality=i.indexOf(t.quality)===-1?n.settings.quality:t.quality;
t.reducedMotion=(t.reducedMotion===null||t.reducedMotion===undefined)?null:!!t.reducedMotion;
t.hcGates=!!t.hcGates;
t.largeText=!!t.largeText;
t.nightBright=!!t.nightBright;
t.leftHanded=!!t.leftHanded;
t.hardMods=T('hardMods',t.hardMods,n.settings);
const v=w(t.sensitivity,n.settings.sensitivity);
t.sensitivity=v>0?v:n.settings.sensitivity;


if(!a(d.stats))d.stats=L(n.stats);
const k=Object.keys(n.stats);
for(let i=0;i<k.length;i++){
const s=k[i];
d.stats[s]=w(d.stats[s],0,0);
}
}


function T(n,e,t){
switch(n){
case'sound':
case'music':
return p(Math.round(w(e,t[n])),0,100);
case'haptics':
case'hcGates':
case'largeText':
case'nightBright':
case'leftHanded':
return!!e;
case'reducedMotion':
return(e===null||e===undefined)?null:!!e;
case'quality':{
const n=String(e).toLowerCase();
return i.indexOf(n)===-1?t.quality:n;
}
case'hardMods':return(l(e,0)&g)||t.hardMods;
case'sensitivity':{
const v=w(e,t.sensitivity);
return v>0?v:t.sensitivity;
}
default:
return e;
}
}

function x(){
try{return Date.now();}catch(_){return 0;}
}


const A=f+'.corrupt';


const e=Object.freeze(defaultSave(0).settings);


function t(d,v){
try{
if(typeof setTimeout==='function')return setTimeout(d,v);
}catch(_){}
return null;
}

function h(e){
if(e===null)return;
try{if(typeof clearTimeout==='function')clearTimeout(e);}catch(_){}
}





export class SaveStore{
constructor(e){
this.ctx=e;
this._data=defaultSave(x());
this._loaded=false;
this._fresh=false;
this._dirty=false;
this._timer=null;
this._volatile=!!n.volatile;
this._unsubs=[];
this._domBound=false;
this._onTimer=()=>{this._timer=null;this._write();};
this._onFlushEvent=()=>{this.flush();};
this._onVisibility=()=>{
let c=false;
try{c=typeof document!=='undefined'&&document.visibilityState==='hidden';}catch(_){c=false;}
if(c)this.flushNow();
};
this._onPageHide=()=>{this.flushNow();};
}


init(){
this._bind();
return this;
}






load(){
const v=x();
let e=null;
try{e=n.get(f);}catch(_){e=null;}
let r=null;
let t=false;
if(e===null||e===undefined||e===''){
t=true;
}else{
try{
r=JSON.parse(e);
}catch(_){
r=null;
m('save.corrupt','Save data was unreadable; starting a fresh profile (backup kept under '+A+')');
try{n.set(A,e);}catch(_){}
}
if(!a(r))t=true;
}
let i;
try{
i=t?defaultSave(v):migrate(r,v);
}catch(_){
i=defaultSave(v);
t=true;
}
this._data=i;
this._loaded=true;
this._fresh=t;
this._volatile=this._volatile||!!n.volatile;
this._bind();
this._syncProfile();

let c=false;
if(!t){
try{c=e===JSON.stringify(i);}catch(_){c=false;}
}
if(!c)this.flush();
this._changed('load');
}


flush(){
this._dirty=true;
if(this._timer!==null)return;
this._timer=t(this._onTimer,v);
if(this._timer===null)this._write();
}


flushNow(){
h(this._timer);
this._timer=null;
if(this._dirty)this._write();
}


get data(){return this._data;}


get settings(){return this._data.settings;}


get volatile(){return this._volatile||!!n.volatile;}


get loaded(){return this._loaded;}


get fresh(){return this._fresh;}






profile(){
const d=this._data.upgrades||{};
const n={};
const t={startSquad:0,fireRate:0,damage:0,coinMult:0,bossDamage:0,ranks:n};
for(let i=0;i<I.length;i++){
const e=I[i];
const a=O[e];
const v=p(l(d[e],0),0,a.ranks);
n[e]=v;
t[c[e]]=a.effect(v);
}
return t;
}






addCoins(n){
const v=Math.round(w(n,0));
if(v<=0)return;
this._data.coins=Math.max(0,l(this._data.coins,0)+v);
this._commit('coins');
}


spend(e){
const v=Math.round(w(e,NaN));
if(!Number.isFinite(v)||v<0)return false;
const s=l(this._data.coins,0);
if(s<v)return false;
if(v===0)return true;
this._data.coins=s-v;
this._commit('coins');
return true;
}


setUpgrade(t,n){
const a=O[t];
if(!a||c[t]===undefined){
m('save.upgrade.'+t,'SaveStore.setUpgrade: unknown upgrade id "'+t+'"');
return;
}
const v=p(l(n,0),0,a.ranks);
this._data.upgrades[t]=v;
this._syncProfile();
this._commit('upgrade');
}





recordLevel(m,r){
const s=l(m,0);
if(s<1||s>u)return;
const d=a(r)?r:{};
const v=p(l(d.stars,0),0,3);
const e=typeof d.typeKey==='string'&&d.typeKey?d.typeKey:'standard';
const n=this._data.levels;
const i=String(s);
let t=n[i];
if(!a(t)){
t={stars:0,bestSurvivors:0,bestScore:0,bestCoins:0,clears:0,t:e,metric:0};
n[i]=t;
}
if(v>=1&&t.t!==e){
t.prev={t:t.t};
for(let b=0;b<N.length;b++){t.prev[N[b]]=l(t[N[b]],0);t[N[b]]=0;}
if(t.h){t.prev.h=t.h;delete t.h;}
t.t=e;
}
t.stars=Math.max(l(t.stars,0),v);
if(t.t===e){
t.bestSurvivors=Math.max(l(t.bestSurvivors,0),l(d.survivors,0));
t.bestScore=Math.max(l(t.bestScore,0),l(d.score,0));
t.bestCoins=Math.max(l(t.bestCoins,0),l(d.coins,0));
t.metric=Math.max(l(t.metric,0),l(d.metric!==undefined?d.metric:d.survivors,0));
}
if(v>=1){
t.clears=l(t.clears,0)+1;
const v=Math.min(u,s+1);
if(v>this._data.highestUnlocked)this._data.highestUnlocked=v;
const d=this._modeOf(e);
if(d)d.clears=l(d.clears,0)+1;
}
this._commit('level');
}



isReplay(n,r,v){
const s=l(n,0);
const t=this._data.levels[String(s)];
if(!a(t)||!(l(t.clears,0)>0))return false;
return t.t===(r||'standard')||(Array.isArray(v)?v:y.retypeRewardSkip).indexOf(s)!==-1;
}


hardOpen(n){
const d=this._data,r=d.levels[n],u=d.levels[C.unlock];
return!!u&&u.stars>0&&n>=C.from&&n<=d.highestUnlocked&&(n===d.highestUnlocked||(!!r&&r.stars>0));
}

hardOf(n){const t=this._data.levels[n];return t&&a(t.h)?t.h:null;}

markOf(_){return b(_);}


recordHard(n,d,m,v){
const t=this.hardOf(n),e={s:p(l(d,0),0,3),m:l(m,0),b:l(v,0)};
if(S(e)>S(t))this._data.levels[n].h=e;
this._commit('level');
return!t||b(m)>b(t.m);
}


meetType(e){
const t=this._modeOf(e);
if(t&&!(t.metAtFrontier>0)){
t.metAtFrontier=Math.max(1,l(this._data.highestUnlocked,1));
this._commit('mode');
}
return t;
}


recordModeRun(e,n){
const t=this._modeOf(e);
if(!t)return;
const v=l(n,0);
t.runs=l(t.runs,0)+1;
t.kills=l(t.kills,0)+v;
t.bestKills=Math.max(l(t.bestKills,0),v);
this._commit('mode');
}


recordEndless(r){
const d=a(r)?r:{};
const t=this._data.endless;
t.bestDistance=Math.max(l(t.bestDistance,0),Math.round(w(d.distance,0,0)));
t.bestScore=Math.max(l(t.bestScore,0),Math.round(w(d.score,0,0)));
t.runs=l(t.runs,0)+1;
this._commit('endless');
}


addStats(e){
if(!a(e))return;
const n=this._data.stats;
let t=false;
const k=Object.keys(n);
for(let i=0;i<k.length;i++){
const s=k[i];
const v=w(e[s],NaN);
if(!Number.isFinite(v)||v<=0)continue;
n[s]=w(n[s],0,0)+v;
t=true;
}
if(t)this._commit('stats');
}


markHint(e){
if(typeof e!=='string'||e==='')return;
if(this._data.hints[e]===true)return;
this._data.hints[e]=true;
this._commit('hint');
}


hintDone(e){
return typeof e==='string'&&this._data.hints[e]===true;
}


setSetting(t,n){
if(!Object.prototype.hasOwnProperty.call(e,t)){
m('save.setting.'+t,'SaveStore.setSetting: unknown setting "'+t+'"');
return;
}
const d=this._data.settings;
const v=T(t,n,e);
if(d[t]===v)return;
d[t]=v;
this._commit('settings');
}


setLastIncome(n){
const v=Math.max(0,Math.round(w(n,0)));
if(v===this._data.lastRunIncome)return;
this._data.lastRunIncome=v;
this._commit('income');
}


reset(){
h(this._timer);
this._timer=null;
this._data=defaultSave(x());
this._syncProfile();
this._dirty=true;
this._write();
this._changed('reset');
}


dispose(){
this.flushNow();
for(let i=0;i<this._unsubs.length;i++){
try{this._unsubs[i]();}catch(_){}
}
this._unsubs.length=0;
if(this._domBound){
try{
if(typeof document!=='undefined'){
document.removeEventListener('visibilitychange',this._onVisibility);
document.removeEventListener('freeze',this._onPageHide);
}
}catch(_){}
try{
if(typeof window!=='undefined')window.removeEventListener('pagehide',this._onPageHide);
}catch(_){}
this._domBound=false;
}
}






_bind(){
const d=this.ctx&&this.ctx.events;
if(this._unsubs.length===0&&d&&typeof d.on==='function'){
for(let i=0;i<k.length;i++){
const e=d.on(k[i],this._onFlushEvent);
if(typeof e==='function')this._unsubs.push(e);
}
}
if(this._domBound)return;
let t=false;
try{
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
document.addEventListener('visibilitychange',this._onVisibility);
document.addEventListener('freeze',this._onPageHide);
t=true;
}
}catch(_){}
try{
if(typeof window!=='undefined'&&typeof window.addEventListener==='function'){
window.addEventListener('pagehide',this._onPageHide);
t=true;
}
}catch(_){}
this._domBound=t;
}

_syncProfile(){
if(this.ctx)this.ctx.profile=this.profile();
}


_modeOf(n){
if(o.indexOf(n)===-1)return null;
const t=a(this._data.modes)?this._data.modes:(this._data.modes={});
if(!a(t[n]))t[n]=R();
return t[n];
}


_commit(e){
this.flush();
this._changed(e);
}

_changed(e){
const t=this.ctx&&this.ctx.events;
if(!t||typeof t.emit!=='function')return;
d.reason=e;
t.emit('save:change',d);
}


_write(){
this._dirty=false;
const d=this._data;
d.updatedAt=x();
let e=null;
try{
e=JSON.stringify(d);
}catch(_){
e=null;
}
if(e===null){
m('save.serialise','SaveStore: the save could not be serialised; keeping it in memory');
this._volatile=true;
return;
}
let c=false;
try{c=n.set(f,e);}catch(_){c=false;}
if(!c)this._volatile=true;
}
}
