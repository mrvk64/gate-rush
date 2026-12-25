/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */


















































import{SQUAD as e,WORLD as E,FIRE as Q,GEAR as R,RENDER,QUALITY_TIERS,UPGRADES,CHASE as S,ZOMBIES}from'./data.js';
import{clamp as h,lerp as J,lerpExp,ease as Z,warnOnce}from'./util.js';
import{CharacterInstances}from'./models.js';





const ew=E.step;
const t=e.slotCapacity;
const n=e.recordCapacity;
const $=Math.PI/2;
const er=Math.PI/180;
const W=e.death.topple+e.death.sink;
const ei=0.1;


const G=e.dissolveAnim.time;
const V=e.spawnAnim.riseFraction;
const ek=e.tintJitter;
const ex=e.yawJitter;
const es=e.slotSpacing;
const eo=10;
const o=e.formations.wall;
const p=0,A=1;
const ej=0.4;


const eq=0;
const l=1;
const v=2;
const d=3;
const u=4;




const a=e.thrown,P=a.past;
const O=0,Y=1,x=2,q=3,z=4,j=5,B=6,C=7,m=8;
const L=0.66,ec=0.14;
const g=e.death.topple/W;


const ez=1,eE=2;






const I=new Int32Array(t);
const el=new Int32Array(t);
const ed=new Int32Array(t),eu=new Int32Array(t);



const b=0,D=1,ee=2,r=3,_=4,s=5,K=6,k=7;

const U=8,y=9,T=10,i=11,M=12,et=13,H=14,ea=15,eh=16;
const em=new Int32Array(n);
const eT=new Int32Array([0,11]);

const X={count:0,prev:0,delta:0,reason:'start'};
const w={count:0,x:-0,z:-0};
const F={count:0,x:-0,z:-0,cause:'bite',vx:-0,vy:-0,vz:-0,wait:-0};
const en={distance:0,fraction:0};
const N={on:false};
const f={plates:0,delta:0};
const c={before:0,after:0};








function eA(n){
const t=n/e.spawnAnim.time;
const a=e.spawnAnim.overshoot;
if(t<V)return a*Z.outQuad(t/V);
const u=(t-V)/(1-V);
return 1+(a-1)*(1-u*u*(3-2*u));
}

const eN=0xffff;
const ef=0x10000;
const ep=0x20000;







function eg(n,A,j,P,ea,en,K,ei,es,eo,ec,w,
el,ed,eu,eh,N,S,em,Y,Q,W,I,C,B,J){
const p=n[b]+A;
n[b]=p;


let M=h(j,-E.steerRange,E.steerRange);
if(P){


const f=n[s];
M=h(M,f-e.steer.laneLockHalfWidth,f+e.steer.laneLockHalfWidth);
M=h(M,-E.steerRange,E.steerRange);
}
const f=n[D];
const o=e.steer.maxSpeed*A;
let x=lerpExp(f,M,e.steer.smoothRate,A)-f;
if(x>o)x=o;else if(x<-o)x=-o;
const X=f+x;
n[D]=X;
const O=A>0?x/A:0;
n[ee]=O;

const eg=-h(O/e.steer.maxSpeed,-1,1)*e.steer.leanDeg*er;
n[r]=lerpExp(n[r],eg,e.steer.smoothRate,A);


let Z=0;
let t=n[_];
if(t>0){
t-=A;
if(t<=0){t=0;Z|=ef;}
n[_]=t;
}
const ev=p>=n[k];
if(en&&ev)Z|=ep;


const V=es[K];
const L=n[U];
const $=1-Math.exp(-e.slotLerpRate*A);
const g=ea*A;
const F=n[H];
let R=-1;
if(F>0){
const u=(p-n[et])/F;
if(u<1)R=u>0?u*u*(3-2*u):0;
else n[H]=0;
}
n[y]=R<0?n[i]:n[T]+(n[i]-n[T])*R;
let c=0;
for(let s=0;s<ed;s++){
const i=el[s];
const t=eu[i];
if(t===l){
if(p>=em[i]){
const t=eh[i];
if(R<0){
N[i]+=(Q[t]-N[i])*$;
S[i]+=(W[t]-V+L-S[i])*$;
}else{
N[i]=C[i]+(Q[t]-C[i])*R;
S[i]=B[i]+(W[t]-V+L-B[i])*R;
}
}
}else if(t===v){
S[i]+=g;
if(p-Y[i]>=e.death.free)I[c++]=i;
}else if(t===d){
S[i]+=(B[i]-S[i])*$;
if(p>=Y[i]+G)I[c++]=i;
}else if(t===u){
const t=p-Y[i],h=i*m;
if(t>=J[h+q])S[i]+=g;
if(t>=J[h+z]+a.restS+e.death.sink)I[c++]=i;
}
}


w.squadX=X;
w.squadHalfWidth=eo[K];
w.squadDepth=ec[K];
w.squadCount=ei;
w.invulnerable=t>0;
return c|Z;
}









function ev(n,A,I,c,T,H,rz,N,ee,et,ea,S,p,Q,en,t,J,er,_,ei){
const F=n[b]+A*ew+n[K];
const f=n[D],es=Math.cos(n[r]),eo=Math.sin(n[r]);
const w=Math.cos(t),R=Math.sin(t);
const s=n[y],ec=n[M];
const el=e.spawnAnim.time;
const V=e.death.topple;
for(let i=0;i<c;i++){
const U=I[i];
const t=T[U];
let c=H[U],r=rz[U],A=1,n=1,E=0,d=es,y=eo,o=ee[U],b=et[U],k=0;
if(t===l){
c=f+c;
const u=F-ea[U];
A=u<=0?0:(u>=el?1:eA(u));
if(r>=en){const e=o*w-b*R;b=b*w+o*R;o=e;}
}else if(t===v){
const u=F-S[U];
const t=u>=V?1:(u<=0?0:u/V);
const R=Z.outBack(t)*$;
n=Math.cos(R);E=Math.sin(R);d=1;y=0;
Q[i*4]=u<=0?0:(u>=W?1:u/W);
}else if(t===u){
const u=F>S[U]?F-S[U]:0,h=U*m,v=J[h+q],p=J[h+z],b=a.gravity;
const o=u<v?u/v:1,t=J[h+B]*(o+a.hang*Math.sin(2*Math.PI*o)/(2*Math.PI));
let s=u*(1.9-0.9*o),R=J[h+j]*o;
A=1+a.grow*4*o*(1-o);
k=J[h+C];
if(p<v){
const e=o*o,y=e*(1+P.zoom)/(1+P.zoom*e);
k+=J[h+Y]*y;r+=J[h+x]*y;
c+=J[h+O]*y*(2-y)-5*J[h+B]*o**10;
A=1;s=0;
}else if(u<v)k+=(v-u)*(0.5*b*(v+u)-J[h+Y]);
else{
const o=u<p?u-v:p-v,n=u-p-a.restS;
s=v+0.3*o;
R*=1+0.32*Math.sin(Math.PI*o/(p-v));
k+=0.5*b*o*(p-v-o);
const t=(u-v)/(p-v+a.restS);
Q[i*4]=n<=0?g*t:(n>=e.death.sink?1:g+(1-g)*n/e.death.sink);
}

ei[i*4+1]=u<=0?1:p<v?a.limbs+0.5:u<v?a.limbs:-a.limbs;
n=Math.cos(R);E=Math.sin(R);d=Math.cos(t);y=Math.sin(t);
c+=J[h+O]*s;
er[U]=c;_[U]=r+J[h+x]*s;
}else{
c=f+c;
const u=F-S[U];
if(u>0){
const t=u>=G?1:u/G;
A=1-Z.outQuad(t);
Q[i*4]=t;
d=1;y=0;
}
}
N[U]=A;
const X=o*d,K=o*y,M=b*d,D=b*y;
const h=i*16;
p[h]=(X+D*E)*A;p[h+1]=n*y*A;p[h+2]=(K*E-M)*A;p[h+3]=0;
p[h+4]=(M*E-K)*A;p[h+5]=n*d*A;p[h+6]=(D+X*E)*A;p[h+7]=0;
p[h+8]=n*b*A;p[h+9]=-E*A;p[h+10]=n*o*A;p[h+11]=0;
p[h+12]=c;p[h+13]=s>0&&r<=ec?s:0;p[h+14]=r;p[h+15]=1;
if(t===u){
p[h+12]=c-L*p[h+4];p[h+13]=k-L*p[h+5];p[h+14]=_[U]-L*p[h+6];
N[U]=Q[i*4]<g?1-0.13*(k<5?k:5):0;
}
}
}


function ey(f,t,r,s,c,i,a){
let k=0;
for(let i=0;i<t;i++)if(c*r[f[i]]>=s)k++;
const l=k<i?k:i,o=i-l<t-k?i-l:t-k;
for(let i=0,d=0,u=0,b=0,n=0;i<t;i++){
const e=f[i];
if(c*r[e]>=s){if(b<l&&d++===Math.floor((b+0.5)*k/l)){a[e]=1;b++;}}
else if(n<o&&u++===Math.floor((n+0.5)*(t-k)/o)){a[e]=1;n++;}
}
return l+o;
}


function eb(s){
const n=Math.ceil(Math.log2(t)),a=new Int16Array(t);
for(let i=0,c=0;i<1<<n;i++){
let k=0;
for(let s=0;s<n;s++)k|=((i>>s)&1)<<(n-1-s);
if(k<t)a[c++]=s[k];
}
return a;
}








function eR(w){
const n=12;
const a=new Float64Array(eh);
const g=new Int32Array(n),D=new Int32Array(n),c=new Int32Array(n);
const f=new Uint8Array(n);
const I=new Float32Array(n),W=new Float32Array(n),J=new Float32Array(n),r=new Float64Array(n),A=new Float64Array(n);
const X=new Float32Array(n),Q=new Float32Array(n),S=new Float32Array(n),y=new Float32Array(n);
const G=new Float32Array(n+1),Z=new Float32Array(n+1),F=new Float32Array(n+1);
const V=new Float32Array(n),P=new Float32Array(n);
const h=new Float32Array(n*16),R=new Float32Array(n*4),N=new Float32Array(n*4),p=new Float32Array(n*m);
const t=w?[w.squadX,w.squadHalfWidth,w.squadDepth,w.squadCount,w.invulnerable]:null;
const L=w||{squadX:0,squadHalfWidth:0,squadDepth:0,squadCount:0,invulnerable:false};
for(let t=0;t<240;t++){
for(let i=0;i<n;i++){
g[i]=i;D[i]=i;
f[i]=i%4===0?v:(i%4===1?d:(i%4===2&&i>4?u:l));
I[i]=(i-6)*0.3+t*1e-3;W[i]=i*0.29;r[i]=Math.cos(0.05*(i-6));A[i]=Math.sin(0.05*(i-6));
S[i]=(i-6)*0.34;y[i]=(i%3)*0.294;
X[i]=a[b]+((i+t)%3-1)*e.spawnAnim.time*0.5;
Q[i]=a[b]-((i+t)%5)*0.4+0.1;
const h=i*m;
p[h+O]=1.5;p[h+Y]=4.5;p[h+x]=0.5;p[h+q]=0.7;p[h+z]=i>8?0.2:0.95;p[h+j]=1.5;p[h+B]=1;p[h+C]=0.14;
}
a[_]=t%7===0?0.01:(t%7===1?0:1);
a[s]=(t%3-1)*1.8;
a[k]=a[b]+(t%2===0?-0.01:0.5);
a[K]=(t%4)*0.01;

a[H]=t%3===0?0:o.easeS;a[et]=a[b]-(t%5)*0.4;
a[U]=t%2===0?0:o.frontZ;a[T]=0;a[i]=t%2===0?0:o.stepY;a[M]=o.stepBackZ;
eg(a,E.step,(t%5-2)*1.3,t%2===0,9.5+t*0.01,t%3!==0,n-(t%3),n-1,
G,Z,F,L,g,n,f,D,I,W,X,Q,S,y,c,V,P,p);
ev(a,(t%10)*0.1,g,n,f,I,W,J,r,A,X,Q,h,R,t%2===0?1e9:1.2,Math.PI*(t%3)/2,
p,V,P,N);
}
if(t){
w.squadX=t[0];w.squadHalfWidth=t[1];w.squadDepth=t[2];w.squadCount=t[3];w.invulnerable=t[4];
}
}





export class Squad{
constructor(e){
this._ctx=e;

this._s=new Float64Array(eh);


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

this._form=p;
this._run=null;this._wall=null;
this._rFx=null;this._rFz=null;
this._rThrow=null;this._felled=null;this._felledN=0;
this.pastSide=-1;this._past=-1;
this._recList=null;this._recPos=null;this._recCount=0;
this._freeRec=null;this._freeCount=0;
}





init(){
const e=this._ctx;

this._buildSlotTable();
this._run=this._tables();
this._buildWallTable();
this._useTables(this._run);
this._s[M]=o.stepBackZ;


this._slotRec=new Int32Array(t).fill(-1);
this._want=new Uint8Array(t);
this._shooterSlots=new Int32Array(Q.shooters);
this._rx=new Float32Array(n);
this._rz=new Float32Array(n);
this._rs=new Float32Array(n);
this._rSpawnT=new Float32Array(n);
this._rDeathT=new Float32Array(n);
this._rCos=new Float64Array(n);
this._rSin=new Float64Array(n);
this._rRear=new Uint8Array(n);
this._rState=new Uint8Array(n);
this._rSlot=new Int32Array(n).fill(-1);
this._rPool=new Uint8Array(n);
this._rInst=new Int32Array(n).fill(-1);
this._instRec=[new Int32Array(n),new Int32Array(n)];
this._rFx=new Float32Array(n);
this._rFz=new Float32Array(n);
this._rThrow=new Float32Array(n*m);
this._felled=new Int32Array(ZOMBIES.brute.bite);
this._recList=new Int32Array(n);
this._recPos=new Int32Array(n);
this._freeRec=new Int32Array(n);
this._resetRecordPool();




this.pools=[
new CharacterInstances(e,'soldier',n,{castShadow:true,receiveShadow:false}),
new CharacterInstances(e,'soldier',n,{castShadow:true,receiveShadow:false,geo:'soldierLight'}),
];
const V=e.render?e.render.scene:null;
for(let p=0;p<this.pools.length;p++){
if(V)V.add(this.pools[p].mesh);
const a=this._instRec[p],r=this._rInst;
this.pools[p].onMove=(e,i)=>{a[i]=a[e];r[a[i]]=i;};
}

this._uTime=e.render&&e.render.uniforms?e.render.uniforms.uTime:{value:0};
this._label=e.fx&&e.fx.label?e.fx.label:null;
this._blobFn=!!(e.render&&typeof e.render.blobShadowSlot==='function');
this._syncCaps();


const s={};
for(let i=0;i<R.armor.absorbs.length;i++)s[R.armor.absorbs[i]]=true;
this._absorbs=s;


this._gearGlowFn=!!(e.models&&typeof e.models.setGearGlow==='function');
const a=e.events;
if(a&&typeof a.on==='function'){
this._unsub=[
a.on('gear:start',(e)=>{if(e&&e.id===R.magnet.id){this._magnetOn=true;this._applyGearGlow();}}),
a.on('gear:end',(e)=>{if(e&&e.id===R.magnet.id){this._magnetOn=false;this._applyGearGlow();}}),
a.on('armor:change',()=>{this._applyGearGlow();}),
a.on('level:start',()=>{this._magnetOn=false;this._applyGearGlow();}),
a.on('zombie:bite',(e)=>{if(e&&e.type==='brute')this._throwFelled(e.x);}),
];
}
this._applyGearGlow();

eR(e.world||null);
return this;
}


_applyGearGlow(){
if(!this._gearGlowFn)return;
this._ctx.models.setGearGlow(this._magnetOn?1:0,this._plates>0?1:0);
}


reset(){
const e=this._ctx;
for(let i=this._recCount-1;i>=0;i--)this._freeRecord(this._recList[i]);
this._slotRec.fill(-1);
this._s[b]=0;this._s[ea]=0;
this._s[K]=0;
this._s[D]=0;
this._s[ee]=0;
this._s[r]=0;
this._laneLocked=false;
this._s[s]=0;
this._settlePending=false;
this._s[k]=0;
this._shooterCount=0;
this._shooterL=-1;this._wantL=-1;
if(this._form!==p){this._form=p;this._useTables(this._run);}
this._setRear(false);
this._s[U]=0;this._s[y]=0;this._s[T]=0;this._s[i]=0;this._s[H]=0;
if(this._s[_]>0){
this._s[_]=0;
N.on=false;
e.events.emit('squad:invuln',N);
}
if(this._plates>0){
f.delta=-this._plates;
this._plates=0;
f.plates=0;
e.events.emit('armor:change',f);
}
const w=e.world;
if(w){w.squadX=0;w.squadHalfWidth=0;w.squadDepth=0;w.squadCount=0;w.invulnerable=false;}
this._syncCaps();
this._count=0;
this._dead=false;
const t=e.profile?e.profile.startSquad:UPGRADES.squad.effect(0);
this.setCount(t,'start');
}


stand(){this._s[b]+=e.spawnAnim.time+e.spawnAnim.maxVisible*e.spawnAnim.stagger;}


dispose(){
for(let i=0;i<this.pools.length;i++)this.pools[i].dispose();
this._label=null;
if(this._unsub!==null){for(let i=0;i<this._unsub.length;i++)this._unsub[i]();this._unsub=null;}
this._magnetOn=false;
this._applyGearGlow();
}





_buildSlotTable(){
const V=e.slotSpacing,A=e.rowPitch,v=e.rowOffset;
const G=e.halfWidthCap,o=e.ellipseZ;
const w=Math.ceil(G/V)+1;
const g=Math.ceil(t/(2*w)/2)+6;
const n=[],N=[],f=[];
for(let i=-g;i<=g;i++){
const s=i*A;
const t=(Math.abs(i)%2)===1;
for(let i=-w;i<=w;i++){
const e=i*V+(t?v:0);
if(Math.abs(e)>G+1e-6)continue;
n.push(e);N.push(s);
f.push(Math.round(Math.sqrt(e*e+(s/o)*(s/o))*1e6)/1e6);
}
}
const s=[];
for(let i=0;i<n.length;i++)s.push(i);

s.sort((i,b)=>(f[i]-f[b])||(N[i]-N[b])||(Math.abs(n[i])-Math.abs(n[b]))||(n[i]-n[b]));

const a=new Float32Array(t),r=new Float32Array(t),l=new Int16Array(t);
for(let i=0;i<t;i++){a[i]=n[s[i]];r[i]=N[s[i]];l[i]=Math.round(N[s[i]]/A);}
this._slotX=a;this._slotZ=r;this._slotRow=l;


const X=new Float32Array(t+1),u=new Float32Array(t+1),y=new Float32Array(t+1);
let i=Infinity,d=-Infinity,c=0;
for(let s=1;s<=t;s++){
const e=a[s-1],t=r[s-1];
if(t<i)i=t;
if(t>d)d=t;
if(Math.abs(e)>c)c=Math.abs(e);
X[s]=i;u[s]=c;y[s]=d-i;
}
X[0]=0;u[0]=0;y[0]=0;
this._frontOffset=X;this._halfWidthAt=u;this._depthAt=y;


const p=[];
for(let i=0;i<t;i++)p.push(i);
p.sort((i,b)=>(r[i]-r[b])||(Math.abs(a[i])-Math.abs(a[b]))||(i-b));
this._zOrder=Int32Array.from(p);

this._prio=eb(this._zOrder);
}


_tables(){
return{slotX:this._slotX,slotZ:this._slotZ,frontOffset:this._frontOffset,halfWidthAt:this._halfWidthAt,depthAt:this._depthAt,
zOrder:this._zOrder,slotRow:this._slotRow,prio:this._prio};
}


_useTables(e){
this._slotX=e.slotX;this._slotZ=e.slotZ;this._frontOffset=e.frontOffset;this._halfWidthAt=e.halfWidthAt;
this._depthAt=e.depthAt;this._zOrder=e.zOrder;this._slotRow=e.slotRow;this._prio=e.prio;
this._shooterL=-1;this._wantL=-1;
}


_buildWallTable(){
const n=o.cols,e=o.spacing,A=o.rowPitch;
const p=[];
for(let i=0;i<n;i++)p.push((i-(n-1)/2)*e);
p.sort((i,b)=>(Math.abs(i)-Math.abs(b))||(i-b));
const a=new Float32Array(t),r=new Float32Array(t),l=new Int16Array(t);
const X=new Float32Array(t+1),u=new Float32Array(t+1),y=new Float32Array(t+1),D=new Int32Array(t);
let c=0;
for(let i=0;i<t;i++){
const t=(i/n)|0;
a[i]=p[i%n];r[i]=t*A;l[i]=t;D[i]=i;
if(Math.abs(a[i])>c)c=Math.abs(a[i]);
u[i+1]=c;y[i+1]=r[i];
}
this._wall={slotX:a,slotZ:r,frontOffset:X,halfWidthAt:u,depthAt:y,zOrder:D,slotRow:l,prio:eb(D)};
}






get count(){return this._count;}

get visible(){return this._count<this._vmax?this._count:this._vmax;}

get drawn(){const e=this.logicalCount;return e<this._cap?e:this._cap;}

get x(){return this._s[D];}

get logicalCount(){return this._count<t?this._count:t;}
get halfWidth(){return this._halfWidthAt[this.logicalCount];}
get depth(){return this._depthAt[this.logicalCount];}

get centerZ(){return this._s[U]+this._depthAt[this.logicalCount]*0.5;}

get backZ(){return this._s[U]+this._depthAt[this.logicalCount];}

get formation(){return this._form===A?'wall':(this._rearOn?'chase':'run');}
get invulnerable(){return this._s[_]>0;}
get armor(){return this._plates;}





step(c){
const e=this._ctx;
if(this._syncCaps())this._requestSettle(0);
const p=this._count<t?this._count:t;



const i=this._form===A;
const a=eg(this._s,c,i?0:e.input.targetX,this._laneLocked&&!i,e.world.roadSpeed,this._settlePending,p,this._count,
this._frontOffset,this._halfWidthAt,this._depthAt,e.world,this._recList,this._recCount,this._rState,this._rSlot,
this._rx,this._rz,this._rSpawnT,this._rDeathT,this._slotX,this._slotZ,em,this._rFx,this._rFz,this._rThrow);
const n=a&eN;
for(let i=0;i<n;i++)this._freeRecord(em[i]);
if((a&ef)!==0){
N.on=false;
e.events.emit('squad:invuln',N);
}


if((a&ep)!==0)this._settle();
}





render(c){
const a=this._ctx;

const t=a.state;
if(t&&(t.is('complete')||t.is('gameover')))this._s[K]+=a.time.dt;
if(this._past>=0&&this._rState[this._past]===u)this._rDeathT[this._past]-=a.time.unscaledDt-a.time.dt;else this._past=-1;


let s=1e9,n=0;
if(this._rearOn&&this._form===p){
const L=this.logicalCount,p=a.quality?a.quality.tier:'high',t=S.rearRows[p]||S.rearRows.low;
const g=Math.max(1,Math.floor(2*this._halfWidthAt[L]/e.slotSpacing)+1);
s=this.backZ-Math.max(1,Math.min(Math.ceil(t/g),Math.round(S.rearDepth/e.rowPitch)))*e.rowPitch+0.05;
const u=(this._s[b]-this._rearT0)/ej;
n=Math.PI*(u>=1?1:(u<=0?0:u*u*(3-2*u)));
}
if(this._rearOn||this._rearN>0)this._rearGait(s);

for(let i=0;i<this.pools.length;i++){
const e=this.pools[i];
ev(this._s,c,this._instRec[i],e.count,this._rState,this._rx,this._rz,this._rs,this._rCos,this._rSin,
this._rSpawnT,this._rDeathT,e.mesh.instanceMatrix.array,e.attrs.iState.array,s,n,
this._rThrow,this._rFx,this._rFz,e.attrs.iAnim.array);
e.commit();
}
this._blobDiscs(this._blobFn&&!!a.quality&&!!a.quality.params&&a.quality.params.shadows===false);


if(this._label!==null){
if(this._form===A)this._label.setWorldPos(o.label[0],o.label[1],o.label[2]);
else this._label.setWorldPos(this._s[D],e.label.y+e.label.yPerSqrt*Math.sqrt(this.visible),e.label.z);
}
}


_blobDiscs(e){
if(!e&&this._blobCount===0)return;
const s=this._ctx.render,b=RENDER.blobShadow.slots.squad;
const f=this._recList,a=this._rState,o=this._rx,d=this._rz,p=this._rs,r=this._s[D];
let n=0;
if(e){
for(let i=0;i<this._recCount;i++){
const e=f[i];
if(a[e]===l)s.blobShadowSlot(b+n++,r+o[e],d[e],p[e]);
}
for(let i=0;i<this._recCount&&n<t;i++){
const e=f[i],t=a[e];
if(t===u)s.blobShadowSlot(b+n++,this._rFx[e],this._rFz[e],p[e]);
else if(t!==l)s.blobShadowSlot(b+n++,t===v?o[e]:r+o[e],d[e],p[e]);
}
}
for(let i=n;i<this._blobCount;i++)s.blobShadowSlot(b+i,0,0,0);
this._blobCount=n;
}









setCount(n,s){
n=h(Math.round(n),0,e.countCap);
const t=this._count;
this._count=n;
if(n>0)this._dead=false;
if(n>t)this._spawnVisible(this._s[D],this.centerZ,s!=='start',t);
else if(n<t)this._requestSettle(0);
this._emitCount(t,s);
if(n===0&&t>0)this._emitDead();
}





addSoldiers(n,s,a=this._s[D],i=-2){
n=Math.round(n);
if(!(n>0)||this._dead)return;
const t=this._count;
this._count=h(t+n,0,e.countCap);
if(this._count===t)return;
this._spawnVisible(a,i,true,t);
w.count=this._count-t;w.x=a;w.z=i;
this._ctx.events.emit('squad:spawn',w);
this._emitCount(t,s);
}










removeSoldiers(n,s,h=this._s[D],r=this._s[U]){
n=Math.round(n);
this._felledN=0;
if(!(n>0)||this._count<=0)return;
if(this._s[_]>0)return;
const p=this._ctx.events;
if(this._plates>0&&this._absorbs[s]===true){
let c;
if(s==='spit'){

c=R.armor.costSpit<this._plates?R.armor.costSpit:this._plates;
n=0;
}else{
c=n<this._plates?n:this._plates;
n-=c;
}
this._plates-=c;
f.plates=this._plates;f.delta=-c;
p.emit('armor:change',f);
if(n<=0)return;
}
if(n>this._count)n=this._count;
const t=this._count;
const L=this._bodyRoom(t-n),v=a.by.indexOf(s)>=0?this._throwRoom():0;
const i=this._ctx.render;
let x=-1,V=n>=P.kills&&this._ctx.world.bossActive&&this._s[b]>=this._s[ea]&&i&&i.camera&&!i.reducedMotion?-1:Infinity;
for(let i=0;i<n;i++){
this._count--;
const t=i<L?this.nearestSoldierIndex(h,r):-1;
F.vx=0;F.vy=0;F.vz=0;
if(t>=0){
const e=this._slotRec[t];
this._killRecord(e,h,r);
if(i<v){
this._throwRecord(e,h,i);
const n=Math.abs(this._rx[e]-this._s[D]);
if(n>V){V=n;x=e;}
}else if(this._felledN<this._felled.length)this._felled[this._felledN++]=e;
}else{F.x=h;F.z=r;}
F.count=this._count;F.cause=s;
p.emit('squad:loss',F);
}
if(x>=0)this._throwPast(x,i.camera);
this._requestSettle(e.reflowDelay);
this._emitCount(t,s);
if(this._count===0)this._emitDead();
}












applyGate(t,s,f,a){
if(this._dead){
c.before=0;c.after=0;
return c;
}
const i=this._count;
let n=i;
if(t==='+')n=i+s;
else if(t==='-')n=i-Math.abs(s);
else if(t==='x')n=i*s;
else if(t==='/'){if(s>0)n=Math.ceil(i/s);}
else if(t==='max')n=Math.min(i,s);
n=h(Math.round(n),1,e.countCap);
if(n>i)this.addSoldiers(n-i,'gate',f,a);
else this.setCount(n,'gate');
this.setInvulnerable(e.invulnOnPass);
c.before=i;c.after=n;
return c;
}


setArmor(n){
const t=h(Math.round(n),0,R.armor.platesCap);
const i=t-this._plates;
this._plates=t;
f.plates=t;f.delta=i;
this._ctx.events.emit('armor:change',f);
}


lockLane(e){
if(e===null||e===undefined||e!==e){this._laneLocked=false;this._s[s]=0;}
else{this._laneLocked=true;this._s[s]=e;}
}






setFormation(e,w){
const t=e==='wall';
if(!t&&e!=='run'&&e!=='chase'){warnOnce('squad.formation.'+e,'squad.setFormation: unknown formation "'+e+'"');return;}
this._setRear(e==='chase');
if((this._form===A)===t)return;
const R=w||o;
const a=this._s;
const n=t?a[D]:0;
for(let i=0;i<this._recCount;i++){
const e=this._recList[i];
if(this._rState[e]!==v&&this._rState[e]!==u)this._rx[e]+=n;
this._rFx[e]=this._rx[e];this._rFz[e]=this._rz[e];
}
if(t){a[D]=0;a[ee]=0;}
this._laneLocked=false;a[s]=0;
a[et]=a[b];
a[H]=R.easeS>=0?R.easeS:o.easeS;
a[T]=a[y];
a[i]=t?(R.stepY>=0?R.stepY:o.stepY):0;
a[U]=t?o.frontZ:0;
if(!(a[H]>0)){a[H]=0;a[y]=a[i];}
this._form=t?A:p;
this._useTables(t?this._wall:this._run);
this._syncShooters();
this._requestSettle(0);
}


_setRear(e){
if(e===this._rearOn)return;
this._rearOn=e;
this._rearT0=this._s[b];
if(!e)this._rearGait(1e9);
}


_rearGait(s){
const f=this._recList,a=this._rState,o=this._rz,p=this._rRear;
let n=0;
for(let i=0;i<this._recCount;i++){
const e=f[i];
const t=a[e]===l&&o[e]>=s?1:0;
if(t!==p[e]&&a[e]===l){p[e]=t;this.pools[this._rPool[e]].setSpeed(this._rInst[e],t?-1:1);}
n+=p[e];
}
this._rearN=n;
}





setInvulnerable(n){
const p=this._s[_]>0;
if(!(n>0))this._s[_]=0;
else if(n>this._s[_])this._s[_]=n;
const t=this._s[_]>0;
const e=this._ctx.world;
if(e)e.invulnerable=t;
if(t!==p){N.on=t;this._ctx.events.emit('squad:invuln',N);}
}






shooterPosition(i,a){
const t=Q.muzzleOffset;
if(i>=0&&i<this._shooterCount){
const s=this._shooterSlots[i];
const e=this._slotZ[s]-this._frontOffset[this.logicalCount]+this._s[U];
a.set(this._s[D]+this._slotX[s]+t[0],e<=this._s[M]?t[1]+this._s[y]:t[1],e+t[2]);
return a;
}
a.set(this._s[D]+t[0],t[1],t[2]);
return a;
}


shootersX(n,s){
const t=Q.muzzleOffset[0],a=this._s[D],r=this._shooterSlots,p=this._slotX,v=this._shooterCount;
for(let i=0;i<n;i++)s[i]=(i<v?a+p[r[i]]+t:a+t)-t;
}


slotWorld(i,a){
const s=i<0?0:(i>=t?t-1:i|0);
a.set(this._s[D]+this._slotX[s],0,this._slotZ[s]-this._frontOffset[this.logicalCount]+this._s[U]);
return a;
}


nearestSoldierIndex(F,c){
const g=F-this._s[D];
const r=this._rState,o=this._rx,d=this._rz,p=this._rSlot,f=this._recList;
let n=-1,V=Infinity;
for(let i=0;i<this._recCount;i++){
const s=f[i];
if(r[s]!==l)continue;
const e=o[s]-g,A=d[s]-c;
const t=e*e+A*A;
const a=p[s];
if(t<V-1e-6||(t<V+1e-6&&a>n)){V=t;n=a;}
}
return n;
}


intersectsCircle(e,i,c){
const L=this.logicalCount;
if(L<=0)return false;
const t=this._halfWidthAt[L]+c;
const p=this._s[U];
return e>=this._s[D]-t&&e<=this._s[D]+t&&i>=p-c&&i<=p+this._depthAt[L]+c;
}


bounds(c){
const e=this.logicalCount;
const t=this._halfWidthAt[e];
c.minX=this._s[D]-t;c.maxX=this._s[D]+t;c.minZ=this._s[U];c.maxZ=this._s[U]+this._depthAt[e];
return c;
}


setFireVisual(i){
if(i<0||i>=this._shooterCount)return;
const e=this._slotRec[this._shooterSlots[i]];
if(e>=0&&this._rState[e]===l)this.pools[this._rPool[e]].setFire(this._rInst[e],this._uTime.value);
}





_emitCount(t,e){
this._syncShooters();
X.count=this._count;X.prev=t;X.delta=this._count-t;X.reason=e;
this._ctx.events.emit('squad:count',X);
}

_emitDead(){
const e=this._ctx;
this._dead=true;
const t=e.world?e.world.distance:0;
const V=e.run&&e.run.length>0?e.run.length:0;
en.distance=t;
en.fraction=V>0?h(t/V,0,1):0;
e.events.emit('squad:dead',en);
}





_requestSettle(c){
const e=this._s[b]+c;
if(!this._settlePending||e<this._s[k])this._s[k]=e;
this._settlePending=true;
}

_settle(){
this._settlePending=false;
const L=this.logicalCount;
const t=this._relocate(this._frontOffset[L],true);


if(t>0){
const r=this._s[U]+this._depthAt[L]+e.rowPitch;
for(let i=0;i<t;i++){
const s=I[i];
const t=this._s[b]+(i<e.spawnAnim.maxVisible?i*e.spawnAnim.stagger:0);
this._spawnRecord(s,this._slotX[s],r,t,true);
}
}
}






_relocate(f,s){
this._syncWant();
const r=this._want,a=this._slotRec,l=this._slotX,v=this._slotZ,o=this._rx,d=this._rz,p=this._rSlot;
f-=this._s[U];
let n=0;
for(let s=0;s<t;s++)if(r[s]!==0&&a[s]<0)I[n++]=s;
let c=0;
for(let i=t-1;i>=0;i--)if(r[i]===0&&a[i]>=0)el[c++]=i;
const g=Math.max(e.dissolvePer100ms,Math.ceil((c-n)*ei/e.dissolveWithin));
let k=0;
for(let i=0;i<c;i++){
const U=el[i];
const e=a[U];
if(n>0){
const g=o[e],c=d[e];
let k=0,V=Infinity;
for(let i=0;i<n;i++){
const s=I[i];
const e=l[s]-g,A=v[s]-f-c;
const t=e*e+A*A;
if(t<V){V=t;k=i;}
}
const s=I[k];
I[k]=I[--n];
a[U]=-1;a[s]=e;p[e]=s;
}else if(s){
this._dissolveRecord(e,this._s[b]+Math.floor(k/g)*ei,v[U]-f);
k++;
}
}
for(let s=0;s<t;s++)if(r[s]!==0&&a[s]>=0)this._setModel(a[s],r[s]-1);
return n;
}







_spawnVisible(F,f,h,s){
const L=this.logicalCount,p=this._s[b],i=this._frontOffset[L]-this._s[U];
const u=s>0&&s<L?this._frontOffset[s]-this._s[U]:i;
const V=e.spawnAnim.maxVisible,d=e.spawnAnim.stagger;
let n=Math.min(0,V-this._relocate(this._frontOffset[L],false));
const r=this._want,a=this._slotRec,l=this._slotX,v=this._slotZ;
const o=this._ctx.rngFx;
const g=F-this._s[D];
for(let s=0;s<t;s++){
if(r[s]===0||a[s]>=0)continue;
let c=l[s],A=v[s]-(n<0?u:i);
if(n>=0&&h){
c=g+(o.next()*2-1)*es;
A=f+(o.next()*2-1)*es;
}
this._spawnRecord(s,c,A,n<0?p-e.spawnAnim.time:p+n*d,n>=0);
n++;
}
}


_syncShooters(){
const e=this.logicalCount;
if(e===this._shooterL)return;
this._shooterL=e;
const s=e<Q.shooters?e:Q.shooters;
const f=this._zOrder,r=this._shooterSlots;
let n=0;
for(let i=0;i<t&&n<s;i++){const s=f[i];if(s<e)r[n++]=s;}
this._shooterCount=n;
}


_syncCaps(){
const a=this._ctx.quality,e=a?a.params:null;
if(!e)return false;
const n=Math.max(e.vmax,Math.min(e.drawn,a.squadFill));
if(e.vmax===this._vmax&&n===this._cap)return false;
this._vmax=e.vmax;this._cap=n;
return true;
}





_syncWant(){
const e=this.logicalCount,p=this.drawn,n=this._vmax;
if(e===this._wantL&&p===this._wantD&&n===this._wantV)return;
this._wantL=e;this._wantD=p;this._wantV=n;
this._syncShooters();
const r=this._want,a=this._zOrder;
r.fill(0);
if(p>=e)r.fill(ez,0,e);
else this._thinOut(e,p);
for(let i=t-1,d=0;i>=0;i--)if(r[a[i]]!==0&&++d>n)r[a[i]]=eE;
}





_thinOut(h,s){
const a=this._want,p=this._zOrder,r=this._slotX,v=this._slotRow,f=this._prio;
let n=this._shooterCount;
for(let i=0;i<n;i++)a[this._shooterSlots[i]]=1;
let k=0,V=0,l=-1e9,x=-1,e=-1,d=0,c=0;
for(let i=0;i<=t;i++){
const s=i<t?p[i]:-1;
if(s>=h)continue;
if(s<0||v[s]!==l){
if(x>=0){
if(a[x]===0)ed[k++]=x;
if(a[e]===0&&e!==x)eu[V++]=e;
if(r[x]<d)d=r[x];
if(r[e]>c)c=r[e];
}
if(s<0)break;
l=v[s];x=e=s;
}else{if(r[s]<r[x])x=s;if(r[s]>r[e])e=s;}
}
let i=Math.floor((s-n)/6);
if(i>eo)i=eo;
n+=ey(ed,k,r,-d-1e-3,-1,i,a)+ey(eu,V,r,c-1e-3,1,i,a);
for(let i=0;i<t&&n<s;i++){const e=f[i];if(e<h&&a[e]===0){a[e]=1;n++;}}
}





_resetRecordPool(){
this._recCount=0;
this._freeCount=n;
for(let i=0;i<n;i++)this._freeRec[i]=n-1-i;
}


_allocRecord(t){
if(this._freeCount===0)this._reclaim();
const e=this._freeRec[--this._freeCount],a=this.pools[t].alloc();
this._rPool[e]=t;this._rInst[e]=a;this._instRec[t][a]=e;
this._recPos[e]=this._recCount;this._recList[this._recCount++]=e;
return e;
}

_freeRecord(e){
const t=this._rSlot[e];
if(t>=0){if(this._slotRec[t]===e)this._slotRec[t]=-1;this._rSlot[e]=-1;}
const i=this._recPos[e],b=--this._recCount;
const a=this._recList[b];
this._recList[i]=a;this._recPos[a]=i;
this._rState[e]=eq;
this._freeRec[this._freeCount++]=e;
this.pools[this._rPool[e]].free(this._rInst[e]);
this._rInst[e]=-1;
}


_sightLeft(s){
const t=this._rState[s];
return this._rDeathT[s]-this._s[b]+(t===v?W
:(t===u?this._rThrow[s*m+z]+a.restS+e.death.sink:G));
}


_reclaim(){
let n=-1,V=Infinity;
for(let i=0;i<this._recCount;i++){
const e=this._recList[i];
if(this._rState[e]===l)continue;
const t=this._sightLeft(e);
if(t<V){V=t;n=e;}
}
this._freeRecord(n);
}


_bodyRoom(e){
let a=n-Math.min(e,this._cap);
for(let i=0;i<this._recCount;i++){
const e=this._recList[i];
if(this._rState[e]!==l&&this._sightLeft(e)>0)a--;
}
return a;
}


_spawnRecord(t,p,i,h,s){
const e=this._allocRecord(this._want[t]-1);
const o=this._ctx.rngFx;
this._rState[e]=l;
this._rSlot[e]=t;this._slotRec[t]=e;
this._rx[e]=p;this._rz[e]=i;
this._rFx[e]=p;this._rFz[e]=i;
this._rs[e]=s?0:1;
this._rSpawnT[e]=h;
this._rDeathT[e]=0;
this._rRear[e]=0;
const a=this.pools[this._rPool[e]],n=this._rInst[e];
a.setPhase(n,o.next());
this._setYaw(e,(o.next()*2-1)*ex);
const f=1+(o.next()*2-1)*ek;
a.setTint(n,f,f,f);
}

_setYaw(i,t){this._rCos[i]=Math.cos(t);this._rSin[i]=Math.sin(t);}


_setModel(e,t){
const p=this._rPool[e];
if(p===t)return;
const a=this.pools[p].moveTo(this._rInst[e],this.pools[t]);
this._rPool[e]=t;this._rInst[e]=a;this._instRec[t][a]=e;
}


_killRecord(e,h,s){
const t=this._rSlot[e];
if(t>=0){this._slotRec[t]=-1;this._rSlot[e]=-1;}
const p=this._s[D]+this._rx[e],i=this._rz[e];
this._rx[e]=p;this._rz[e]=i;
const V=h-p,u=s-i;
this._setYaw(e,(V*V+u*u)>1e-6?Math.atan2(-V,-u):0);
this._rState[e]=v;
this._rDeathT[e]=this._s[b];
const f=this.pools[this._rPool[e]],n=this._rInst[e];
f.setSpeed(n,-a.limbs);
f.setHit(n,this._uTime.value);
F.x=p;F.z=i;
}


_throwRoom(){
let n=a.max;
for(let i=0;i<this._recCount;i++){
const e=this._recList[i];
if(this._rState[e]===u&&this._s[b]-this._rDeathT[e]<this._rThrow[e*m+q])n--;
}
return n;
}






_throwRecord(e,l,s){
const r=this._s,d=this._ctx.world,o=this._ctx.rngFx,p=this._rThrow,h=e*m,b=a.gravity;
const f=this._rx[e],i=this._rz[e],K=r[D],v=d.squadHalfWidth+a.beside;
let c=f+(s&1?0.3:-0.3)<l?-1:1;
if(c*K>Math.max(0,a.out[1]-v))c=-c;
const V=eT[c<0?0:1]++&1023,N=(V*0.2336+0.13)%1,A=(V*0.7682+0.66)%1;
const w=J(d.bossActive?a.out[0]:v,a.out[1]-c*K,N);
const X=w<v?r[U]-J(a.front[0],a.front[1],A):0.4*i-2*A;
const R=J(a.up[0],a.up[1],A);
const g=(R+Math.sqrt(R*R+2*b*(this._stepUnder(i)+L-ec)))/b;
p[h+O]=(K+c*w-f)/g;p[h+Y]=R;p[h+x]=(X-i)/g;
p[h+q]=g;
p[h+z]=g+2*a.bounce*(b*g-R)/b;
const I=s&1;
p[h+j]=I?$:-$;
p[h+B]=(o.next()<0.5?-1:1)*Math.PI*a.turn*(1+o.next());
p[h+C]=ec;
this._setYaw(e,I*Math.PI+o.next()-0.5);
this._setModel(e,0);
const t=this.pools[0].attrs.iState.array,n=this._rInst[e]*4;
for(let s=1;s<4;s++)t[n+s]*=a.tint;
this._rState[e]=u;
this._rDeathT[e]+=s*a.gap;
F.vx=p[h+O];F.vy=R;F.vz=p[h+x];F.wait=s*a.gap;
}


_stepUnder(e){return e<=this._s[M]?this._s[y]:0;}


_throwPast(i,s){
const p=this._rThrow,h=i*m,r=s.matrixWorld.elements,c=P.near,n=L+this._stepUnder(this._rz[i]);
const u=(this._rx[i]<r[12]?-1:1)*(c*s.aspect*Math.tan(s.fov*er/2)+P.side);
p[h+O]=r[12]+u*r[0]-c*r[8]-this._rx[i];
p[h+Y]=r[13]+u*r[1]-c*r[9]-n;
p[h+x]=r[14]+u*r[2]-c*r[10]-this._rz[i];
p[h+q]=P.s;p[h+z]=P.s-a.restS-e.death.sink;
p[h+j]=0.45;p[h+B]=u<0?0.7:-0.7;p[h+C]=n;
this._setYaw(i,Math.PI);
this._rDeathT[i]=this._s[b];
this._s[ea]=this._s[b]+P.every;this.pastSide=u<0?-1:1;this._past=i;
}


_throwFelled(n){
const t=this._throwRoom();
for(let i=0;i<this._felledN&&i<t;i++)this._throwRecord(this._felled[i],n,i);
this._felledN=0;
}





_dissolveRecord(e,h,s){
const t=this._rSlot[e];
if(t>=0){this._slotRec[t]=-1;this._rSlot[e]=-1;}
this._rState[e]=d;
this._rDeathT[e]=h;
this._rFz[e]=s;
}

}
