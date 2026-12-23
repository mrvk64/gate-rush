/* Gate Rush 1.8.1 (c) 2026 mrvk64. All rights reserved. */




import{Vector3,Quaternion,Matrix4}from'three';










export function mulberry32(seed){
let a=seed>>>0;
return function next(){
a=(a+0x6D2B79F5)|0;
let t=Math.imul(a^(a>>>15),1|a);
t=(t+Math.imul(t^(t>>>7),61|t))^t;
return((t^(t>>>14))>>>0)/4294967296;
};
}







export class Rng{

constructor(seed){
this._seed=(Number.isFinite(seed)?seed:1)>>>0;
this._a=this._seed;
}


get seed(){return this._seed;}


reseed(seed){
this._seed=(Number.isFinite(seed)?seed:1)>>>0;
this._a=this._seed;
return this;
}


next(){
this._a=(this._a+0x6D2B79F5)|0;
let t=Math.imul(this._a^(this._a>>>15),1|this._a);
t=(t+Math.imul(t^(t>>>7),61|t))^t;
return((t^(t>>>14))>>>0)/4294967296;
}


int(min,max){
if(min>max){const s=min;min=max;max=s;}
min=Math.ceil(min);max=Math.floor(max);
return min+Math.floor(this.next()*(max-min+1));
}


range(min,max){return min+(max-min)*this.next();}


pick(arr){
const n=arr.length;
if(n===0)return undefined;
return arr[Math.floor(this.next()*n)];
}


chance(p){return this.next()<p;}


shuffle(arr){
for(let i=arr.length-1;i>0;i--){
const j=Math.floor(this.next()*(i+1));
const tmp=arr[i];arr[i]=arr[j];arr[j]=tmp;
}
return arr;
}


fork(offset){return new Rng((this._seed+(offset|0))>>>0);}
}





export const ease={
linear(t){return t;},
outQuad(t){return 1-(1-t)*(1-t);},
outCubic(t){const u=1-t;return 1-u*u*u;},
inOutCubic(t){return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;},

outBack(t,s=1.70158){const u=t-1;return 1+u*u*((s+1)*u+s);},
};


export function clamp(v,a,b){return v<a?a:(v>b?b:v);}


export function lerp(a,b,t){return a+(b-a)*t;}





export function lerpExp(cur,target,rate,dt){
return cur+(target-cur)*(1-Math.exp(-rate*dt));
}


export function smoothstep(a,b,x){
if(a===b)return x<a?0:1;
const t=clamp((x-a)/(b-a),0,1);
return t*t*(3-2*t);
}


export function round5(v){return Math.round(v/5)*5;}


export function round10(v){return Math.round(v/10)*10;}





export function roundDesign(v){
const m=Math.abs(v);
if(m<30)return Math.round(v);
if(m<100)return round5(v);
return round10(v);
}








export function shopComp(p,pExp,exp,surplusExp){
if(!(surplusExp>0)||!(p>pExp)||!(pExp>0))return Math.pow(p,exp);
return Math.pow(pExp,exp)*Math.pow(p/pExp,surplusExp);
}


export function hashString(s){
let h=0x811C9DC5;
for(let i=0;i<s.length;i++){
h^=s.charCodeAt(i);
h=Math.imul(h,0x01000193);
}
return h>>>0;
}






export function fmtCoins(n){
n=Math.round(Number.isFinite(n)?n:0);
const neg=n<0;
let s=String(Math.abs(n));
for(let i=s.length-3;i>0;i-=3)s=s.slice(0,i)+','+s.slice(i);
return neg?'-'+s:s;
}





export function fmtCompact(n){
n=Math.round(Number.isFinite(n)?n:0);
const neg=n<0;
const m=Math.abs(n);
let out;
if(m<=999)out=String(m);
else if(m<100000)out=trimZero((m/1000).toFixed(1))+'K';
else if(m<1000000)out=String(Math.round(m/1000))+'K';
else if(m<100000000)out=trimZero((m/1000000).toFixed(1))+'M';
else out=String(Math.round(m/1000000))+'M';
return neg?'-'+out:out;
}

function trimZero(str){
return str.endsWith('.0')?str.slice(0,-2):str;
}







export function holdHpScale(hz,p,pExp,exp,surplusExp){
return hz*shopComp(p,pExp,exp,surplusExp)/Math.pow(pExp,exp);
}


export function holdLiveScale(r,live){
return r<1?1:Math.min(live.cap,Math.pow(r,live.expAbove));
}


export function holdLiveHp(r,live){
return r<1?Math.pow(Math.max(live.floor,r),live.exp):Math.pow(r,live.hpExpAbove);
}







export function holdBossHp(eBoss,factor,r,p,bd,bdExp,b){
const squad=clamp(Math.pow(r,r>1?b.ratioExpAbove:b.ratioExp),b.ratioMin,b.ratioMax);
const shop=clamp(Math.pow(p>0?p:1,b.mExp*Math.min(1,r)),1,b.mMax);
return Math.round(b.hpFrac*b.hpPerE*eBoss*factor*squad*shop*Math.pow(bdExp,1-b.mExp)*Math.pow(bd,b.mExp));
}


export function holdClimbK(eHold,climb){
return clamp(climb.ref/Math.max(1,eHold),climb.lo,climb.hi);
}


export function holdFocusRate(f,from){
return from+(1-from)*(f<1?(f>0?f:0):1);
}





export const scratch={
v3a:new Vector3(),
v3b:new Vector3(),
v3c:new Vector3(),
q:new Quaternion(),
m4:new Matrix4(),
m4b:new Matrix4(),
};





const HAS_NAV=typeof navigator!=='undefined'&&navigator!==null;
const HAS_WIN=typeof window!=='undefined'&&window!==null;

function probeIOS(){
if(!HAS_NAV)return false;
try{
const platform=String(navigator.platform||'');
if(/iP(hone|od|ad)/.test(platform))return true;

return platform==='MacIntel'&&(navigator.maxTouchPoints|0)>1;
}catch(_){
return false;
}
}

function probeHaptics(){
if(!HAS_NAV)return false;
try{
return typeof navigator.vibrate==='function';
}catch(_){
return false;
}
}


export const isIOS=probeIOS();

export const hasHaptics=probeHaptics();






export function vibrate(pattern){
if(!hasHaptics)return false;
try{
return!!navigator.vibrate(pattern);
}catch(_){
return false;
}
}







let ls=null;
if(HAS_WIN){
try{
ls=window.localStorage;
ls.setItem('__t','1');
ls.removeItem('__t');
}catch(_){
ls=null;
}
}
const memStore=new Map();

export const storage={

volatile:ls===null,


get(key){
if(ls!==null){
try{
const v=ls.getItem(key);
if(v!==null)return v;
}catch(_){}
}
const m=memStore.get(key);
return m===undefined?null:m;
},


set(key,value){
const str=String(value);
memStore.set(key,str);
if(ls===null)return false;
try{
ls.setItem(key,str);
return true;
}catch(_){

storage.volatile=true;
return false;
}
},


remove(key){
memStore.delete(key);
if(ls===null)return false;
try{
ls.removeItem(key);
return true;
}catch(_){
return false;
}
},
};





const warned=new Set();





export function warnOnce(key,msg){
if(warned.has(key))return;
warned.add(key);
try{
if(typeof console!=='undefined'&&typeof console.warn==='function'){
console.warn('[gate-rush] '+msg);
}
}catch(_){}
}
