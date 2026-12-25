/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */




import{Vector3 as r,Quaternion,Matrix4}from'three';










export function mulberry32(s){
let e=s>>>0;
return function t(){
e=(e+0x6D2B79F5)|0;
let t=Math.imul(e^(e>>>15),1|e);
t=(t+Math.imul(t^(t>>>7),61|t))^t;
return((t^(t>>>14))>>>0)/4294967296;
};
}







export class Rng{

constructor(e){
this._seed=(Number.isFinite(e)?e:1)>>>0;
this._a=this._seed;
}


get seed(){return this._seed;}


reseed(e){
this._seed=(Number.isFinite(e)?e:1)>>>0;
this._a=this._seed;
return this;
}


next(){
this._a=(this._a+0x6D2B79F5)|0;
let t=Math.imul(this._a^(this._a>>>15),1|this._a);
t=(t+Math.imul(t^(t>>>7),61|t))^t;
return((t^(t>>>14))>>>0)/4294967296;
}


int(e,t){
if(e>t){const s=e;e=t;t=s;}
e=Math.ceil(e);t=Math.floor(t);
return e+Math.floor(this.next()*(t-e+1));
}


range(e,t){return e+(t-e)*this.next();}


pick(s){
const t=s.length;
if(t===0)return undefined;
return s[Math.floor(this.next()*t)];
}


chance(t){return this.next()<t;}


shuffle(s){
for(let t=s.length-1;t>0;t--){
const v=Math.floor(this.next()*(t+1));
const i=s[t];s[t]=s[v];s[v]=i;
}
return s;
}


fork(t){return new Rng((this._seed+(t|0))>>>0);}
}





export const ease={
linear(t){return t;},
outQuad(t){return 1-(1-t)*(1-t);},
outCubic(t){const s=1-t;return 1-s*s*s;},
inOutCubic(t){return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;},

outBack(e,t=1.70158){const s=e-1;return 1+s*s*((t+1)*s+t);},
};


export function clamp(t,e,r){return t<e?e:(t>r?r:t);}


export function lerp(e,t,r){return e+(t-e)*r;}





export function lerpExp(e,t,r,n){
return e+(t-e)*(1-Math.exp(-r*n));
}


export function smoothstep(e,n,t){
if(e===n)return t<e?0:1;
const s=clamp((t-e)/(n-e),0,1);
return s*s*(3-2*s);
}


export function round5(t){return Math.round(t/5)*5;}


export function round10(t){return Math.round(t/10)*10;}





export function roundDesign(t){
const v=Math.abs(t);
if(v<30)return Math.round(t);
if(v<100)return round5(t);
return round10(t);
}








export function shopComp(p,e,t,n){
if(!(n>0)||!(p>e)||!(e>0))return Math.pow(p,t);
return Math.pow(e,t)*Math.pow(p/e,n);
}


export function hashString(s){
let e=0x811C9DC5;
for(let t=0;t<s.length;t++){
e^=s.charCodeAt(t);
e=Math.imul(e,0x01000193);
}
return e>>>0;
}






export function fmtCoins(n){
n=Math.round(Number.isFinite(n)?n:0);
const t=n<0;
let s=String(Math.abs(n));
for(let t=s.length-3;t>0;t-=3)s=s.slice(0,t)+','+s.slice(t);
return t?'-'+s:s;
}





export function fmtCompact(n){
n=Math.round(Number.isFinite(n)?n:0);
const t=n<0;
const v=Math.abs(n);
let s;
if(v<=999)s=String(v);
else if(v<100000)s=o((v/1000).toFixed(1))+'K';
else if(v<1000000)s=String(Math.round(v/1000))+'K';
else if(v<100000000)s=o((v/1000000).toFixed(1))+'M';
else s=String(Math.round(v/1000000))+'M';
return t?'-'+s:s;
}

function o(s){
return s.endsWith('.0')?s.slice(0,-2):s;
}







export function holdHpScale(r,p,e,t,n){
return r*shopComp(p,e,t,n)/Math.pow(e,t);
}


export function holdLiveScale(r,e){
return r<1?1:Math.min(e.cap,Math.pow(r,e.expAbove));
}


export function holdLiveHp(r,e){
return r<1?Math.pow(Math.max(e.floor,r),e.exp):Math.pow(r,e.hpExpAbove);
}







export function holdBossHp(b,a,t,n,r,p,e){
const i=clamp(Math.pow(t,t>1?e.ratioExpAbove:e.ratioExp),e.ratioMin,e.ratioMax);
const s=clamp(Math.pow(n>0?n:1,e.mExp*Math.min(1,t)),1,e.mMax);
return Math.round(e.hpFrac*e.hpPerE*b*a*i*s*Math.pow(p,1-e.mExp)*Math.pow(r,e.mExp));
}


export function holdClimbK(r,e){
return clamp(e.ref/Math.max(1,r),e.lo,e.hi);
}


export function holdFocusRate(r,e){
return e+(1-e)*(r<1?(r>0?r:0):1);
}





export const scratch={
v3a:new r(),
v3b:new r(),
v3c:new r(),
q:new Quaternion(),
m4:new Matrix4(),
m4b:new Matrix4(),
};





const n=typeof navigator!=='undefined'&&navigator!==null;
const s=typeof window!=='undefined'&&window!==null;

function t(){
if(!n)return false;
try{
const s=String(navigator.platform||'');
if(/iP(hone|od|ad)/.test(s))return true;

return s==='MacIntel'&&(navigator.maxTouchPoints|0)>1;
}catch(_){
return false;
}
}

function c(){
if(!n)return false;
try{
return typeof navigator.vibrate==='function';
}catch(_){
return false;
}
}


export const isIOS=t();

export const hasHaptics=c();






export function vibrate(t){
if(!hasHaptics)return false;
try{
return!!navigator.vibrate(t);
}catch(_){
return false;
}
}







let e=null;
if(s){
try{
e=window.localStorage;
e.setItem('__t','1');
e.removeItem('__t');
}catch(_){
e=null;
}
}
const i=new Map();

export const storage={

volatile:e===null,


get(t){
if(e!==null){
try{
const s=e.getItem(t);
if(s!==null)return s;
}catch(_){}
}
const s=i.get(t);
return s===undefined?null:s;
},


set(t,n){
const s=String(n);
i.set(t,s);
if(e===null)return false;
try{
e.setItem(t,s);
return true;
}catch(_){

storage.volatile=true;
return false;
}
},


remove(t){
i.delete(t);
if(e===null)return false;
try{
e.removeItem(t);
return true;
}catch(_){
return false;
}
},
};





const v=new Set();





export function warnOnce(e,t){
if(v.has(e))return;
v.add(e);
try{
if(typeof console!=='undefined'&&typeof console.warn==='function'){
console.warn('[gate-rush] '+t);
}
}catch(_){}
}
