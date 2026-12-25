/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */







import{Rng,warnOnce as d,storage}from'./util.js';
import{STRINGS as z,WORLD as p}from'./data.js';
import{EventBus,Engine}from'./engine.js';
import{SaveStore}from'./save.js';
import{UI}from'./ui.js';
import{RenderSystem}from'./render.js';
import{ModelLibrary}from'./models.js';
import{AudioSystem}from'./audio.js';
import{Fx}from'./fx.js';
import{Squad}from'./squad.js';
import{Zombies}from'./zombies.js';
import{CrowdSystem}from'./crowd.js';
import{BossSystem}from'./boss.js';
import{Gates}from'./gates.js';
import{Pickups}from'./pickups.js';
import{Weapons}from'./weapons.js';
import{Troops}from'./troops.js';
import{HoldSystem}from'./hold.js';
import{ChaseSystem}from'./chase.js';
import{EscortSystem}from'./escort.js';
import{Scenes}from'./scenes.js';
import{LevelRunner}from'./level.js';

const VERSION='1.9.0';
const q=1;
const j=7;
const l=999;







const x=Object.freeze({
uiReady:0.04,renderFrom:0.05,renderTo:0.30,models:0.39,audio:0.43,engine:0.44,systemsTo:0.63,
warmFrom:0.63,warmTo:0.90,prewarmTo:0.98,done:1,
});


const n=Object.freeze({page:0,textures:1,models:2,audio:3,systems:4,shaders:5,ui:6});
const w=100;
const i=8000;
const y=100;
const b=0.15;
const v=0.25;


const s=5000;



const k=16;

const t=100;





const u=Object.freeze([
['fx',Fx,136],['squad',Squad,28],['zombies',Zombies,9],['crowd',CrowdSystem,10],['boss',BossSystem,43],
['gates',Gates,33],['pickups',Pickups,16],['weapons',Weapons,8],['troops',Troops,13],['hold',HoldSystem,10],
['chase',ChaseSystem,4],['escort',EscortSystem,4],
['scenes',Scenes,1],
['level',LevelRunner,76],
]);


let e=null;
let r=false;





function c(e){
if(e===null||e===undefined)return z.errors.fatal;
if(typeof e==='string')return e;
if(typeof e.message==='string'&&e.message.length>0)return e.message;
if(e.reason)return c(e.reason);
try{return String(e);}catch(_){return z.errors.fatal;}
}





export function showFatal(t){
const i=c(t);
d('fatal:'+i,'fatal: '+i+(t&&t.stack?'\n'+t.stack:''));
let p=false;
if(e&&e.ui&&typeof e.ui.showError==='function'){
try{e.ui.showError(i,true);p=true;}catch(_){p=false;}
}
if(!p){
try{
const b=document.getElementById('error-box');
const f=document.getElementById('error-text');
if(f)f.textContent=i;
if(b)b.hidden=false;
const e=document.getElementById('btn-reload');
if(e&&!e.dataset.wired){
e.dataset.wired='1';
e.addEventListener('click',()=>{try{location.reload();}catch(_){}});
}
}catch(_){}
}
if(!r&&e&&e.events){
r=true;
try{e.events.emit('error',{message:i,fatal:true});}catch(_){}
}
r=true;
}

function f(){
if(typeof window==='undefined')return;
window.onerror=function c(e,n,a,i,t){
showFatal(t||e);
return false;
};
window.onunhandledrejection=function c(e){
showFatal(e&&e.reason!==undefined?e.reason:e);
};
}







export function parseParams(t){
const e={debug:false,level:null,seed:null,quality:null,nomusic:false,endless:false,reset:false,isArtifact:false,type:null};
let p=null;
try{p=new URLSearchParams(t||'');}catch(_){return e;}
const s=(e)=>{
const i=p.get(e);
return i!==null&&i!=='0'&&i.toLowerCase()!=='false'&&i.toLowerCase()!=='no';
};
e.debug=s('debug');
e.nomusic=s('nomusic');
e.endless=s('endless');
e.reset=s('reset');
const n=parseInt(p.get('level')||'',10);
e.level=Number.isFinite(n)&&n>=1&&n<=l?n:null;
const r=parseInt(p.get('seed')||'',10);
e.seed=Number.isFinite(r)?(r>>>0):null;
const f=(p.get('quality')||'').toLowerCase();
if(f==='low'||f==='med'||f==='high')e.quality=f;
else if(f==='medium'||f==='mid')e.quality='med';
const i=p.get('type');
if(i)e.type=i;
return e;
}





function E(t){
if(e&&e.ui&&typeof e.ui.setBootProgress==='function'){
try{e.ui.setBootProgress(t);}catch(_){}
}
}


function o(t){
if(e&&e.ui&&typeof e.ui.setBootCaption==='function'){
try{e.ui.setBootCaption(t);}catch(_){}
}
}

function T(){
try{if(typeof performance!=='undefined'&&typeof performance.now==='function')return performance.now();}catch(_){}
return Date.now();
}






function m(){
try{
if(typeof location==='undefined'||typeof history==='undefined'||typeof history.replaceState!=='function')return;
const s=new URL(location.href);
if(!s.searchParams.has('reset'))return;
s.searchParams.delete('reset');
history.replaceState(history.state,'',s.pathname+s.search+s.hash);
}catch(_){}
}


function g(p,i,t){
let e=0;
return Promise.race([
Promise.resolve(p).catch((e)=>{d('boot.capped','boot step failed: '+c(e));}),
new Promise((a)=>{e=setTimeout(()=>{if(t)t();a();},i);}),
]).finally(()=>{if(e)clearTimeout(e);});
}





function a(){
return new Promise((a)=>{
let p=false;
const e=()=>{if(!p){p=true;a();}};
try{
if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{setTimeout(e,0);});
}catch(_){}
setTimeout(e,w);
});
}









async function h(e){
const l=x.warmTo-x.warmFrom;
let r=x.warmFrom;
let n=-1;
E(r);
if(!e)return;
const s=(e)=>{
const f=Number.isFinite(e)?Math.min(1,Math.max(0,e)):0;
const i=x.warmFrom+l*f;
if(i>n)n=i;
if(i>r){r=i;E(r);}
};
let p=null;
try{
if(typeof e.warmup==='function'){
p=e.warmup(s);
}else if(e.renderer&&typeof e.renderer.compileAsync==='function'&&e.scene&&e.camera){
p=Promise.resolve(e.renderer.compileAsync(e.scene,e.camera)).then(async()=>{
s(0.6);
await a();
if(typeof e.draw==='function')e.draw();
s(1);
});
}
}catch(e){
d('boot.warmup','render warm-up failed: '+c(e));
p=null;
}
if(p&&typeof p.then==='function'){
let e=0;
try{
e=setInterval(()=>{
const i=n<0?x.warmTo:Math.min(x.warmTo,n+l*v);
if(i>r){r+=(i-r)*b;E(r);}
},y);
await g(p,i,()=>{
d('boot.warmupTimeout','render warm-up still running after '+i+' ms; continuing boot');
});
}finally{
if(e)clearInterval(e);
}
}
E(x.warmTo);
}





async function A(p,e){
const l=x.prewarmTo-x.warmTo;
await g(p.prewarm(e,(e)=>E(x.warmTo+l*e)),s,null);
}


function N(){



const e={
roadSpeed:0.5,roadSpeedBase:0.5,distance:0.5,
squadX:0.5,squadHalfWidth:0.5,squadDepth:0.5,squadCount:0,invulnerable:false,
bossActive:false,bossZ:0.5,bossX:0.5,despawnZ:0.5,
};
e.roadSpeed=p.idleRoadSpeed;e.roadSpeedBase=p.idleRoadSpeed;e.distance=0;
e.squadX=0;e.squadHalfWidth=0;e.squadDepth=0;e.bossZ=0;e.bossX=0;e.despawnZ=p.despawnZ;
return e;
}

export async function boot(){

const b=document.getElementById('app');
const f=document.getElementById('gl-canvas');
if(!b||!f)throw new Error(z.errors.loadError+': #app / #gl-canvas missing');



e={
version:VERSION,
config:parseParams(typeof location!=='undefined'?location.search:''),
app:b,canvas:f,
rng:null,rngFx:null,rngShot:null,world:null,run:null,quality:null,events:null,save:null,profile:null,
ui:null,render:null,models:null,audio:null,engine:null,
time:null,state:null,input:null,debug:null,
fx:null,squad:null,zombies:null,crowd:null,boss:null,gates:null,pickups:null,weapons:null,troops:null,hold:null,
chase:null,escort:null,scenes:null,
level:null,
};
e.config.isArtifact=b.dataset.shell==='artifact';
e.rng=new Rng(q);
e.rngFx=e.rng.fork(j);
e.world=N();
e.run=null;
e.quality=null;
if(typeof window!=='undefined')window.__game=e;


e.events=new EventBus();
e.events.on('error',(e)=>{if(e&&e.fatal&&!r)showFatal(e.message);});


e.save=new SaveStore(e);
e.save.load();
if(e.config.reset){
e.save.reset();
m();
}
e.profile=e.save.profile();
if(storage.volatile)d('save.volatile',z.volatileSave);


e.ui=new UI(e);
e.ui.init();
E(x.uiReady);
o(n.textures);
await a();


e.render=new RenderSystem(e);
const s=e.ui;
const i=typeof s.setBootProgress==='function'?s.setBootProgress:null;
if(i){
s.setBootProgress=function c(e){
const f=Number.isFinite(e)?Math.min(1,Math.max(0,e)):0;
i.call(s,x.renderFrom+(x.renderTo-x.renderFrom)*f);
};
}
try{
await e.render.init();
}finally{
if(i)s.setBootProgress=i;
}
E(x.renderTo);
o(n.models);
await a();


e.models=new ModelLibrary(e);
e.models.init();
E(x.models);
o(n.audio);
await a();




e.audio=new AudioSystem(e);
e.audio.init();
E(x.audio);
o(n.systems);
await a();


e.engine=new Engine(e);
e.engine.init();
E(x.engine);
await a();




let v=0;
for(let i=0;i<u.length;i++)v+=u[i][2];
let g=0;
let p=T();
for(let i=0;i<u.length;i++){
if(i>0&&(T()-p>=k||u[i][2]>=t)){
await a();
p=T();
}
const n=u[i][0];
const f=u[i][1];
const s=new f(e).init();
e[n]=s;



const l=s&&s.initSteps>0?s.initSteps:0;
for(let e=0;e<l&&s.initSteps>0;e++){
await a();
p=T();
s.initStep();
E(x.engine+(x.systemsTo-x.engine)*((g+u[i][2]*(e+1)/l)/v));
}
g+=u[i][2];
E(x.engine+(x.systemsTo-x.engine)*(g/v));
}
o(n.shaders);
await a();






const w=e.config.endless||e.config.level!==null||e.quality.software;
const l=w||e.save.fresh;
if(l&&!w)e.ui.prewarm();
await h(e.render);
o(n.ui);
await a();
if(l)await A(e.ui,w);



if(typeof window!=='undefined')window.__game=e;
if(e.config.endless)e.level.startEndless(e.config.seed===null?undefined:e.config.seed);
else if(e.config.level!==null){

const w=e.config.seed===null?undefined:e.config.seed;
await e.level.prepareFor(e.config.level,w);
e.level.start(e.config.level,w);
}else e.level.quitToTitle();
E(x.done);
await a();


e.ui.hideBoot();


e.engine.start();




if(typeof e.engine.armBackGuard==='function'){
try{e.engine.armBackGuard();}catch(e){d('boot.backGuard','back guard failed: '+c(e));}
}
return e;
}





f();
boot().catch((e)=>{
showFatal(e);
});
