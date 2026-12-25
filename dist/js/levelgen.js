/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */










































import{Rng as eb,clamp as h,roundDesign,shopComp}from'./util.js';
import{
WORLD as l,GATE_RULES as t,ZOMBIES as n,LEAK_MODEL as r,WAVE_WEIGHTS,WAVE_PATTERNS as p,WAVE_RULES as k,LEAK_BANDS as et,
BOSSES as f,PICKUP_SCHEDULE as M,PICKUPS as y,LEVELS as i,HINTS as I,UPGRADES as m,FIRE as X,bossIdOf,isFinale as ew,expectedRanksOf as K,lateRise as ek,bossUnderT,eBossOf,enrageExtra,
LEVEL_TYPES,levelTypeOf as ea,ESCORT_GEN,starNeed,starThreeOf,
}from'./data.js';
import{holdSpec,generateHoldScript}from'./holdgen.js';
import{escortBuild}from'./escortgen.js';
import{chaseSpec,chaseCheck,chaseHarden,generateChaseScript}from'./chasegen.js';








function C(E,e){return Number.isFinite(E)?E:e;}

const H=t.generation;
const $=i.curve;
const W=$.generator||{};

const V=C($.traceTolerance,0.15);

const tB=C(H.cautiousHits,0.3);


const ex=C(H.designHits,0.75);


const LG=H.lineGuards||{};
const en={
maxTarget:C(LG.maxTarget,1.3),maxWeight:C(LG.maxWeight,5),
cautiousTarget:C(LG.cautiousTarget,0.3),cautiousWeight:C(LG.cautiousWeight,0.3),
};

let eK=[0.5,1.3];
for(let i=0;i<H.patterns.length;i++){
const e=H.patterns[i];
if(e.id==='itemPlus'&&Array.isArray(e.aScale))eK=e.aScale;
}

const FI=H.faceItem||{};
const er={mult:C(FI.mult,1.15),add:C(FI.add,2)};

const tW=C(k.introHpFrac,0.8);

const eX=C($.cautiousFloor,0.2);

const tK=C($.weakLineFail,0.02);



const E=C(W.attempts,24);
const eJ=Math.max(E,C(W.weakAttempts,E));
const eQ=C(W.specTries,8);

const tX=C(W.shrinkSteps,40);
const GB=W.gainBand||{};
function ei(t,a,e){return{lo:Math.log(C(t&&t[0],a)),hi:Math.log(C(t&&t[1],e))};}
const b={
early:ei(GB.early,1.2,1.45),
mid:ei(GB.mid,1.15,1.25),
near:ei(GB.near,1.1,1.1),
last:ei(GB.last,1.05,1.05),
};
const tJ=C(W.surviveMult,2);
const eZ=C(W.uSteps,20);

const s={};
for(const t in p)s[t]=C(p[t].weight,0);

const c=H.guards||{popFraction:1/3,min:2,max:6,costShare:0.5,plusMultChance:0.4,plusMultFromBand:1};

const tQ=C($.coinLineEveryGates,2);



const e$=i.curve.introSearchM;
const tZ=i.curve.introShiftStepM;
const t$=i.curve.introShiftMaxM;

const t_=C($.crateHintAfterM,30);

const A=C($.pickupClearM,15);

const ae=C(i.endless.crates,1);
const e_=C(i.endless.coinLines,1);

const ej=Math.max(1,C(i.endless.wavePoolShare,4));



const te=Math.max(0,C(i.endless.waves.maxPerChunk,0)|0);
const tt=Math.max(0,C(i.endless.waves.minSpacingM,0));

const ta=C(k.burstEvery,3);



const tn=t.generation.greedyProfiles;


function B(t){
return{s0:m.squad.effect(t),fire:m.fireRate.effect(t),dmg:m.damage.effect(t)};
}



const at=101;
const aa=1013;
const an=5003;
const ar=7919;
const ai=30011;


const ao=C(H.secondSlotMaxErr,0.15);

const ac=C(H.noSteerPenalty,2);

const al=1000;





const a=n.common.types;
const d=-l.spawnZ;

const tr=(()=>{let s=0;for(let i=0;i<a.length;i++)s+=Math.floor(n[a[i]].pool/ej);return s;})();
const e=t.generation;
const eq=e.patterns;
const ad={'-':true,'/':true};
const TR=e.trade;
const au={single:1,pair:2,triple:3};

function D(t){
for(let i=0;i<eq.length;i++)if(eq[i].id===t)return eq[i];
return null;
}
const es=D('plusPlus');
const ti=D('plusMult');
const F=D('minusDiv');
const ts=D('multMinus');
const ez=D('plusMinus');
const eE=D('itemPlus');


function eo(e){return Math.round(e/f.hpRound)*f.hpRound;}


function to(e){return Math.round(e/i.curve.eBoss.round)*i.curve.eBoss.round;}


function j(e,E){return e[0]+(e[1]-e[0])*E;}


function L(t){
return h(roundDesign(t),e.minValue,e.maxValue);
}


function tc(L){
for(let i=0;i<et.length;i++){
const e=et[i];
if(L>=e.L[0]&&L<=e.L[1])return e.band;
}
return et[et.length-1].band;
}


function tl(L){
for(let i=0;i<e.bands.length;i++){
if(L>=e.bands[i][0]&&L<=e.bands[i][1])return i;
}
return e.bands.length-1;
}


function td(L){
let e=a[0];
for(let i=0;i<a.length;i++){
const t=a[i];
if(n[t].unlock<=L&&n[t].unlock>=n[e].unlock)e=t;
}
return e;
}


function eT(i){
const t=f.archetypes[i];
if(!t)return null;
if(!t.base)return t;
const n=eT(t.base);
const e={};
for(const t in n)e[t]=n[t];
for(const k in t)if(k!=='base')e[k]=t[k];
return e;
}


function eA(v){
const r=eT(v);
const e={walker:f.minionBurst.count};
if(!r||!r.phases)return e;
for(let i=0;i<r.phases.length;i++){
const t=r.phases[i].onEnter;
if(!t)continue;
for(let i=0;i<t.length;i++){
const n=t[i].spawn;
if(!n)continue;
for(const t in n)e[t]=(e[t]||0)+n[t];
}
}
return e;
}







function ah(v){
const o=i.endless.miniMinions;
if(!o||!o.sharedSolve)return eA(v);
const t=f.endlessRotation;
const e={};
for(let i=0;i<t.length;i++){
const u=eA(t[i]);
for(const t in u)if(!(e[t]>=u[t]))e[t]=u[t];
}
return e;
}








export function endlessPoolReserve(L){
const s=L||{};
const o=i.endless.poolReserve;
let e=null;
if(!o){
e={};
const t=f.endlessRotation;
for(let i=0;i<t.length;i++){
const u=eA(t[i]);
for(const t in u)if(!(e[t]>=u[t]))e[t]=u[t];
}
}
for(let i=0;i<a.length;i++){
const t=a[i];
const L=o?o[t]:e[t];
s[t]=Math.max(0,Math.min(n[t].pool-1,Number.isFinite(L)?Math.floor(L):0));
}
return s;
}
const am=endlessPoolReserve({});


function T(r,e){
let o=0,G=0,g=0,s=0;
for(let i=0;i<a.length;i++){
const t=a[i];
const c=r[t]|0;
if(c<=0)continue;
const e=n[t];
o+=c;G+=c*e.speed;g+=c*e.bite;s+=c*e.baseHp;
}
e.n=o;
e.sBar=o>0?G/o:0;
e.bites=g;
e.sumBase=s;
return e;
}
const x={n:0,sBar:0,bites:0,sumBase:0};


function Z(n,a){
let s=0;
for(let i=0;i<a.length;i++)if(a[i]>0)s+=a[i];
if(s<=0)return-1;
let r=n.next()*s;
for(let i=0;i<a.length;i++){
if(a[i]<=0)continue;
r-=a[i];
if(r<0)return i;
}
for(let i=a.length-1;i>=0;i--)if(a[i]>0)return i;
return-1;
}


function eN(L){
const e=WAVE_WEIGHTS;
let t=e[0],b=e[0],o=0;
if(L>=e[e.length-1].L){t=b=e[e.length-1];}
else{
for(let i=0;i<e.length-1;i++){
if(L>=e[i].L&&L<e[i+1].L){
t=e[i];b=e[i+1];
o=(L-t.L)/(b.L-t.L);
break;
}
}
}
const r=new Array(a.length);
let s=0;
for(let i=0;i<a.length;i++){
const E=t.w[i]+(b.w[i]-t.w[i])*o;
const p=n[a[i]].unlock<=L;
r[i]=p?Math.max(0,E):0;
s+=r[i];
}
if(s<=0){r[0]=1;s=1;}
for(let i=0;i<a.length;i++)r[i]/=s;
return r;
}









export function curve(L){
const n=i.curve;
const a=Math.max(1,Math.floor(Number.isFinite(L)?L:1));
const t=n.post,o=t&&a>t.from?a-t.from:0;
const e=Math.min(n.len.cap,n.len.base+n.len.per*(a-1));
let s=Math.min(l.speed.cap,l.speed.base+l.speed.perLevel*(a-1));
if(t&&a>t.speedFrom)s=Math.min(t.speedCap,s+t.speedPer*(a-t.speedFrom));
const c=Math.round(e/n.gatesPer);
const H=a>=n.wavesEqualGatesFrom?c:c-1;
const b=o>0?Math.min(t.popCap,Math.round(n.pop.cap+t.popPer*o))+Math.floor(ek(a,'pop')):Math.min(n.pop.cap,n.pop.base+a);
const d=Math.min(n.eStart.cap,n.eStart.base+n.eStart.per4*Math.floor((a-1)/4));
const k=n.s0Assumed(a);
const E=Math.min(o>0?t.eBossCap:n.eBoss.cap,to(Math.min(n.eBoss.cap,n.eBoss.base*Math.pow(n.eBoss.growth,Math.min(a,t?t.from:a)-1))+(o>0?t.eBossPer*o:0)))+to(ek(a,'eBoss'));
const v=bossIdOf(a);
const r=eT(v);
const R=ew(a);

const w=Math.max(R?f.milestoneMult:1,(r&&r.hpMult)?r.hpMult:1);
const p=eo((f.hpPerE+(o>0?t.hpPerEPer*o:0))*E*w);
const m=tc(a);
return{
L:a,len:e,v:s,gates:c,waves:H,pop:b,eStart:d,s0Assumed:k,eBoss:E,bossHp:p,bossId:v,milestone:R,
band:m,bandMid:(m[0]+m[1])/2,
runup:o>0?Math.min(t.runupCap,Math.round(n.runup.cap+t.runupPer*o))+Math.floor(ek(a,'runup')):Math.min(n.runup.cap,n.runup.base+a),
newest:td(a),
bandIdx:tl(a),
};
}









export function expectedHits(E,v){
const e=t.hits;
const s=Math.min(e.shootersCap,Math.max(0,E)*r.fireRate*e.fraction);
return s*(e.windowM/Math.max(0.01,v));
}


function tu(e){return t.hits.windowM/Math.max(0.01,e);}





export function windowIntake(i,v,E){
const r=t.hits;
const e=Number.isFinite(E)&&E>0?E:r.fireRef;
return Math.min(t.intakePerSec,Math.max(0,i)*e*r.accuracy)*tu(v);
}





export function windowCapacity(v){
const e=Number.isFinite(t.intakeWindowS)?t.intakeWindowS:0;
return t.intakePerSec*(tu(v)+e);
}


function th(o,G){
let s=0;
for(let i=0;i<G;i++)s+=(o+i)/o;
return s;
}






function af(n,E,v){
const r=t.mult;
const e=r.stepFraction;
const o=windowCapacity(v);
const a=r.cap-n;
if(a<=0)return r.stepMin*n;
const c=e.capBlock*o/th(n,a);
const L=a>=2?Math.max(c,e.capReach*o/th(n,a-1)):c;


let s=n>r.base?L:h(e.intake*windowIntake(E,v),c,L);

if(r.openReach>0)s=Math.min(s,r.openReach*windowIntake(E,v));
return Math.max(r.stepMin*n,Math.ceil(s));
}





function ap(L,E,v){
const r=t.div;
const e=r.stepFraction;
const a=r.ladder;
let n=a.indexOf(L);
if(n<0)n=0;
const i=Math.max(0,a.length-1-n);
const s=e.perD[L]!==undefined?e.perD[L]:e.perD[a[a.length-2]];
const o=windowCapacity(v);
const c=e.flipBlock*o/(i+r.flipStepMult);
return Math.max(r.stepMin,Math.ceil(Math.max(s*windowIntake(E,v),c)));
}







export function gateDefaults(y,n,E,v){
switch(y){
case'+':
return{cap:Math.max(t.plus.capMin,t.plus.capMult*n),flipCap:0,step:0};
case'-':
return{cap:n,flipCap:n,step:0};
case'x':
return{cap:t.mult.cap,flipCap:0,step:af(n,E,v)};
case'/':
return{cap:t.div.flipTo,flipCap:0,step:ap(n,E,v)};
default:
return{cap:0,flipCap:0,step:0};
}
}





function ag(L){
const e=r.coverage;
return Math.min(e.halfWidthCap,Math.sqrt(Math.max(1,L)*e.slotArea/(Math.PI*e.aspect)));
}


function eR(E,t,a,e){return Math.max(0,Math.min(t,e)-Math.max(E,a));}








function tm(u,y,E,j,e){
const m=r.coverage;
const L=ag(e);
const w=p.line.xRange;
let s=0,o=0;
for(let i=0;i<a.length;i++){
const t=a[i];
const c=u[t]|0;
if(c<=0)continue;
s+=c;
if(m.homing.indexOf(t)!==-1){o+=c;continue;}
const b=L+n[t].radius+m.slack;
const z=j-b,v=j+b;
const e=Number.isFinite(E)?E:0;
let r;
switch(y){
case'column':r=Math.abs(e-j)<=b?1:0;break;
case'flank':{
const e=p.flank.x;
r=((Math.abs(e-j)<=b?1:0)+(Math.abs(-e-j)<=b?1:0))/2;
break;
}
case'pincer':{
const t=p.pincer.centreHalfWidth;
r=eR(z,v,e-t,e+t)/(2*t);
break;
}
case'horde':{
const t=p.horde.box[0]/2;
r=eR(z,v,e-t,e+t)/(2*t);
break;
}
default:{
const t=Number.isFinite(E)?p.line.guardHalfWidth:w;
r=eR(z,v,e-t,e+t)/(2*t);
break;
}
}
o+=c*h(r,0,1);
}
return s>0?Math.max(m.min,o/s):1;
}







function tf(i,v,E){
const t=n[i];
const s=Math.max(0.01,v);
let a=r.usable*r.reach/(s+t.speed);
if(Number.isFinite(E)&&E>=0)a=Math.min(a,r.usable*E/s);
if(i==='crawler'&&t.lunge){
const c=Math.max(0,-t.hittableZ-t.lunge.dist);
a=Math.min(a,c/(s+t.speed)+t.lunge.dist/(s+t.lunge.speed));
}
const e=r.windowScale;
if(e&&e[i]>0)a*=e[i];
return Math.max(0.05,a);
}





export function waveContext(l,r,v,L,E,t,s){
const e=s||{};
e.exposureM=Number.isFinite(t)?t:Infinity;
e.laneX=Number.isFinite(L)?L:0;
e.coverage=tm(l,r,v,e.laneX,E);
return e;
}






function tp(E,e,L){
const s=Math.max(1,E)*r.fireRate*r.damage*r.accuracy*leakCalib(L);

return s*(e&&Number.isFinite(e.coverage)?e.coverage:1)*(e&&e.calib>0?e.calib:1);
}







function tg(c,L){
const s=r.earlyRamp;
if(!(s>0))return 1;
const d=leakCalib(L);
const e=r.calib>0?r.calib:1;
const t=Math.min(1,e/Math.max(1e-6,d));
return t+(1-t)*h(c/s,0,1);
}







export function levelCalib(t){
const e=r.calibByLevel;
if(!e||!e.length||!Number.isFinite(t))return 1;
if(t<=e[0][0])return e[0][1];
for(let i=1;i<e.length;i++){
if(t<=e[i][0]){
const a=e[i-1],b=e[i];
return a[1]+(b[1]-a[1])*(t-a[0])/Math.max(1e-9,b[0]-a[0]);
}
}
return e[e.length-1][1];
}







export function leakCalib(t){
const s=r.calib>0?r.calib:1;
const e=r.calibByLeak;
if(!e||!e.length||!Number.isFinite(t))return s;
if(t<=e[0][0])return s*e[0][1];
for(let i=1;i<e.length;i++){
if(t<=e[i][0]){
const a=e[i-1],b=e[i];
return s*(a[1]+(b[1]-a[1])*(t-a[0])/Math.max(1e-9,b[0]-a[0]));
}
}
return s*e[e.length-1][1];
}






function ec(t){
const a=r.leakExp>0?r.leakExp:1;
return Math.pow(h(1-t,0.05,1),a);
}


function tv(L){
const a=r.leakExp>0?r.leakExp:1;
return h(1-Math.pow(h(L,0,1),1/a),0,1);
}














export function solveWaveHp(E,v,o,L,s,t){
const e=s||{};
if(s)for(let i=0;i<a.length;i++)s[a[i]]=0;
const k=T(o,x);
if(k.n===0||k.sumBase<=0)return e;
const c=h(L,0,0.95);
const p=tp(E,t,c);
const m=t?t.exposureM:Infinity;
const w=k.sumBase;
for(let i=0;i<a.length;i++){
const t=a[i];
if((o[t]|0)<=0)continue;
const E=p*tf(t,v,m)/(ec(c)*w);
e[t]=Math.max(r.minHp,Math.round(n[t].baseHp*E));
}
return e;
}






function U(E,v,r,e,L,t,c){
const k=T(r,x);
if(k.n===0||k.sumBase<=0)return 0;
const w=k.sumBase;
const b=(L&&L>0)?L:1;
const p=tp(E,t,c);
const m=t?t.exposureM:Infinity;
let s=0,g=0,o=0,G=0;
for(let i=0;i<a.length;i++){
const t=a[i];
const c=r[t]|0;
if(c<=0)continue;
const E=(e&&Number.isFinite(e[t])?e[t]:n[t].baseHp)*b;
const k=E>0?tv(p*tf(t,v,m)*n[t].baseHp/(E*w)):0;
const L=c*n[t].bite;
s+=L;g+=L*k;
o+=c;G+=c*k;
}
return s>0?g/s:(o>0?G/o:0);
}


function av(r,L,d,o,E,v,c){
if(!o)return 0;
const t=U(r,L,d,o,E,v,c);
if(t<=0||t>=1)return 0;
const e={},s={};
for(let i=0;i<a.length;i++){
const t=a[i];
if(!Number.isFinite(o[t]))continue;
e[t]=o[t]+0.5;
s[t]=Math.max(0.01,o[t]-0.5);
}
return Math.max(Math.abs(U(r,L,d,e,E,v,c)-t),Math.abs(t-U(r,L,d,s,E,v,c)));
}











export function laneOutcome(r,e,L){
const i=L>0?L:0;
switch(r.op){
case'+':
return e+Math.min(r.cap,r.value+i);
case'-':{
const t=r.value-i;
if(t<=0)return e+Math.min(r.flipCap,-t);
return Math.max(1,e-t);
}
case'x':{

const a=r.value;
let o=a,s=i;
if(r.step>0){
while(o<r.cap){
const t=Math.max(1,Math.round(r.step*o/a));
if(s<t)break;
s-=t;
o++;
}
}
return e*o;
}
case'/':{
const a=t.div.ladder;
let n=a.indexOf(r.value);
if(n<0)n=0;
let s=i;
const o=r.step>0?r.step:Infinity;
while(n<a.length-1&&s>=o){s-=o;n++;}
if(n===a.length-1){
if(s>=t.div.flipStepMult*o)return e*r.cap;
return e;
}
return Math.ceil(e/a[n]);
}
case'max':
return Math.min(e,r.cap,r.value+i);
default:
return e;
}
}


function el(e){return ad[e.op]===true;}






function ed(t,E,c,L,a,e){
const R=t.lanes;
if(w&&a==='reader'&&t.toll){
const r=R[0].op==='max'?0:1,i=typeof w==='function'?w(t,r):w==='face'?r:w==='minh'?1-r:-1;
if(i>=0){e.idx=i;e.after=laneOutcome(R[i],E,c);e.guardLoss=0;return i;}
}
let k=-1,o=-Infinity,h=0;
let f=-1,p=-Infinity,m=0;
let u=-1,g=-Infinity,l=0,s=0;
for(let i=0;i<R.length;i++){
const r=R[i];
let e=0;
if(t.guards){
for(let g=0;g<t.guards.length;g++){
if(t.guards[g].lane!==i)continue;
const k=T(t.guards[g].units,x);
e+=L*k.bites;
}
}
const w=Math.max(1,E-e);
const n=laneOutcome(r,w,c);
if(n>o){o=n;k=i;h=e;}
if(r.op==='+'&&n>p){p=n;f=i;m=e;}

const a=r.op==='item'?E*er.mult+er.add:laneOutcome(r,w,0);
if(a>g){g=a;u=i;l=n;s=e;}
}
if(a==='nosteer'||a==='fixL'||a==='fixR'){


const i=a==='fixL'?0:a==='fixR'?R.length-1:(R.length===3?1:0);
let s=0;
if(t.guards)for(let g=0;g<t.guards.length;g++)if(t.guards[g].lane===i)s+=L*T(t.guards[g].units,x).bites;
e.idx=i;e.after=laneOutcome(R[i],Math.max(1,E-s),c);e.guardLoss=s;
}else if(a==='cautious'&&f!==-1){
e.idx=f;e.after=p;e.guardLoss=m;
}else if(a==='face'){
e.idx=u;e.after=l;e.guardLoss=s;
}else{
e.idx=k;e.after=o;e.guardLoss=h;
}
return e.idx;
}
const v={idx:0,after:0,guardLoss:0};
let w=null;







function ay(e,v){
const $=i.curve.runup;
const t=Math.max(1,e.bursts!==undefined?e.bursts|0:$.bursts);
const c=e.burstGap!==undefined?e.burstGap:$.burstGap;
const a=r.usable*r.reach/(Math.max(0.01,v)+n.walker.speed);
return h(a/((t-1)*c+a),r.runupShareMin>0?r.runupShareMin:1,1);
}


function N(e,v){
if(!e.lag){
const a=T(e.units,x);
return e.at+d*v/(v+a.sBar);
}

let E=-Infinity;
for(let i=0;i<a.length;i++){
const t=a[i];
if((e.units[t]|0)<=0||t==='spitter')continue;
E=Math.max(E,e.at+(e.lag[t]||0)+d*v/(v+n[t].speed));
}
return Number.isFinite(E)?E:e.at+d*v/(v+n.spitter.speed);
}






function J(e,r,v,L){
const o=e.units;
let t=Infinity;
for(let i=0;i<a.length;i++){
const k=a[i];
if((o[k]|0)>0&&k!=='spitter')t=Math.min(t,n[k].speed);
}
if(!Number.isFinite(t))t=n.spitter.speed;
e.at=Math.max(Number.isFinite(L)?L:0,Math.round(r-d*v/(v+t)));
let s=null;
for(let i=0;i<a.length;i++){
const t=a[i];
if((o[t]|0)<=0||t==='spitter')continue;
const E=Math.round(r-d*v/(v+n[t].speed)-e.at);
if(E>=k.stagger.minLagM){if(!s)s={};s[t]=E;}
}
if(s)e.lag=s;
else delete e.lag;
return e;
}


function ab(r,t,a){
for(const k of r.values())if(k===t)return a;
return null;
}










function aw(e,E,L,t,v){
const m=k.small;
if(!m||!e.units)return;
const r=e.units;
let o=false;
if(E<m.heavyMinE){
for(const e of['brute','spitter']){
const c=r[e]|0;
if(c<=0||e===t)continue;
r.walker=(r.walker|0)+c*(e==='brute'?m.bruteAsWalkers:1);
delete r[e];
o=true;
}
}

const i=Math.max(m.runnerMin|0,Math.round((m.runnerPerE>0?m.runnerPerE:Infinity)*E));
if((r.runner|0)>i&&t!=='runner'){
r.walker=(r.walker|0)+(r.runner-i);
if(i>0)r.runner=i;else delete r.runner;
o=true;
}
let s=0;
for(let i=0;i<a.length;i++)s+=r[a[i]]|0;
const n=Math.max(m.min,Math.round(m.perE*E));
const c=E<m.heavyMinE&&(t==='brute'||t==='spitter')&&(r[t]|0)>0&&m.keepWeight>1?m.keepWeight:0;
if(c>0){
const E=s-r[t];
if(r[t]>1||E+c>n){
const $=E>0?Math.max(0,n-c)/E:0;
for(let i=0;i<a.length;i++){
const e=a[i];
const c=r[e]|0;
if(c<=0)continue;
const s=e===t?1:Math.floor(c*$+0.5);
if(s>0)r[e]=s;else delete r[e];
}
o=true;
}
}else if(s>n){
const $=n/s;
for(let i=0;i<a.length;i++){
const e=a[i];
const c=r[e]|0;
if(c<=0)continue;
const s=Math.max(e===t?1:0,Math.floor(c*$+0.5));
if(s>0)r[e]=s;else delete r[e];
}
o=true;
}
if(o)J(e,v,L,e.at);
}


function eI(e,E,v){
const a=T(E,x);
return e+(d-l.guardOffset)*v/(v+a.sBar);
}





function O(a,v){
const s=[];
for(let i=0;i<a.length;i++){
const e=a[i];
if(e.type==='gates')s.push({d:e.at+d,kind:'gate',ev:e,idx:i,spec:null});
else if(e.type==='wave')s.push({d:N(e,v),kind:'wave',ev:e,idx:i,spec:null});
else if(e.type==='runup')s.push({d:N(e,v),kind:'runup',ev:e,idx:i,spec:null});
else if(e.type==='boss')s.push({d:e.at,kind:'boss',ev:e,idx:i,spec:null});
}
s.sort((a,b)=>(a.d-b.d)||(a.idx-b.idx));
return s;
}





function eu(a,V,E,v){
const n=Math.max(1,Math.round(E));
const t=Math.round(V*10)/10;
const e=a[a.length-1];
if(t<=e.at){if(v||n!==e.e)e.e=n;return;}
if(n===e.e&&!v)return;
if(n!==e.e&&t-e.at>1)a.push({at:Math.round((t-1)*10)/10,e:e.e});
a.push({at:t,e:n});
}









function q(a,E,L,c){
const n=ty(a,E,L,c);
for(;;){const r=n.next();if(r.done)return r.value;}
}


function*ty(e,p,a,t){
const r=[{at:0,e:Math.max(1,Math.round(p.E0))}];
const s=[];
let E=p.E0;
let n=E;
let o=false;

let S=-Infinity,Z=0;
for(let i=0;i<e.length;i++){
const m=e[i];


if(p.declared&&(m.kind==='gate'||m.kind==='wave'||m.kind==='runup'))E=Math.max(1,ak(p.declared,m.d));
if(m.kind==='gate'){
if(t&&t.gate)t.gate(m,E);
const e=m.ev;
const b=expectedHits(E,p.v);

const n=eS(a,E,p.v,p.fire);
w=p.pol||null;
ed(e,E,n,p.bandMid,tb(a),v);
w=null;
const c=E;
if(v.guardLoss>0&&e.guards){

let s=m.d;
for(let g=0;g<e.guards.length;g++){
if(e.guards[g].lane===v.idx){s=eI(e.at,e.guards[g].units,p.v);break;}
}
eu(r,Math.min(s,m.d-1),Math.max(1,E-v.guardLoss),false);
}
E=Math.max(1,v.after);
eu(r,m.d,E,false);
s.push({kind:'gate',at:e.at,d:m.d,eBefore:c,eAfter:E,H:b,hits:n,lane:v.idx,guardLoss:v.guardLoss,ev:e,spec:m.spec});
S=m.d;
const u=l.laneCenters[e.layout]||l.laneCenters.pair;
Z=u[h(v.idx,0,u.length-1)];
}else if(m.kind==='wave'||m.kind==='runup'){
const e=m.ev;

const n=p.waveModel?waveContext(e.units,e.pattern,e.x,Z,E,m.d>=S?m.d-S:Infinity,{}):null;
if(n&&p.calibL>0)n.calib=p.calibL*tg(m.d/Math.max(1,p.len),p.bandMid);


if(n&&m.kind==='runup')n.coverage/=ay(e,p.v);
if(t&&t.wave)t.wave(m,E,n);
const k=T(e.units,x);
let i;

const w=(a==='max'||a==='nosteer'||a==='fixL'||a==='fixR')&&p.dpsMult>0?E*p.dpsMult:E;
if(e.hp)i=U(w,p.v,e.units,e.hp,e.hpMult,n,p.bandMid);
else if(e.hpMult&&e.hpMult>0)i=tv(ec(p.bandMid)/e.hpMult);
else i=p.bandMid;
const d=i*k.bites*(a==='reader'?TR.bite:1);
const c=E;
E=Math.max(1,E-d);
eu(r,m.d+1,E,false);
s.push({kind:m.kind,at:e.at,d:m.d,eBefore:c,eAfter:E,leak:i,bites:d,n:k.n,ev:e,wc:n});
}else if(m.kind==='boss'){
if(!m.ev.mini){n=E;o=true;}
s.push({kind:'boss',at:m.ev.at,d:m.d,eBefore:E,eAfter:E,ev:m.ev});
}
if(t&&t.slice)yield i;
}
if(!o)n=E;
eu(r,p.len,n,true);
return{samples:r,final:n,rows:s};
}







const R=['plusPlus','plusMult','minusDiv','multMinus','plusMinus'];
const eO=['+','x','-'];


function eC(y,L,E,v){
switch(y){
case'plusPlus':
case'plusMult':
return true;
case'minusDiv':
if(P!==null&&(P.noDiv||P.noLesser))return false;
return L>=e.rules.lesserEvilFrom&&E>=e.noRedBelowE
&&!(L<=e.rules.noDivLevels&&v<e.rules.noDivBeforeM);
case'multMinus':
case'plusMinus':
return E>=e.noRedBelowE;
default:
return false;
}
}

function eL(a,L,E){
if(a==='+')return true;
if(L<=e.single.plusOnlyThrough)return false;
if(a==='-')return E>=e.noRedBelowE;
return true;
}

function eD(L,E){
return L>=e.layoutWeights.tripleFromLevel&&E>=e.noRedBelowE;
}


function eU(a,L,E){
if(a.pat==='itemPlus')return a;
if(a.kind==='triple'&&!eD(L,E)){a.kind='pair';a.pat='plusPlus';}
if(a.kind==='pair'&&!eC(a.pat,L,E,a.arrival))a.pat='plusPlus';
if(a.kind==='single'&&!eL(a.pat,L,E))a.pat='+';
if(a.M===3&&L<e.mult3.fromLevel)a.M=t.mult.base;
if(a.D===3&&L<F.divThreeFrom)a.D=t.div.ladder[1];
return a;
}





function _(n,a,L,E,j,v){
a.u1=n.next();
a.u2=n.next();
a.u3=n.next();
a.guardRoll=n.next();
a.M=(L>=e.mult3.fromLevel&&n.chance(e.mult3.chance))?t.mult.base+1:t.mult.base;

const V=L>=F.divThreeFrom?t.div.ladder.slice(0,-1):t.div.ladder.slice(1,-1);
a.D=n.pick(V);
a.item=v||null;
if(v){a.kind='pair';a.pat='itemPlus';return a;}
if(a.idx===0){

a.kind='pair';
a.pat=Z(n,[es.w[j],ti.w[j]])===1?'plusMult':'plusPlus';
return a;
}

const m=eh?i.endless.layoutWeights:e.layoutWeights;
const l=j===0?m.early:m.mid;
let s=l.pair,u=l.single,o=l.triple;
if(!eD(L,E)){s+=o;o=0;}
const k=Z(n,[s,u,o]);
if(k===2){a.kind='triple';a.pat='triple';return a;}
if(k===1){
a.kind='single';
if(L<=e.single.plusOnlyThrough){a.pat='+';return a;}
const t=e.single.w;
const d=[t.plus,t.mult,eL('-',L,E)?t.minus:0];
a.pat=eO[Math.max(0,Z(n,d))];
return a;
}
a.kind='pair';
const r=new Array(R.length);
for(let i=0;i<R.length;i++){
const t=D(R[i]);
r[i]=eC(R[i],L,E,a.arrival)?t.w[j]:0;
}
const g=Z(n,r);
a.pat=g>=0?R[g]:'plusPlus';
return a;
}

function Q(y,n){
switch(y){
case'+':return{op:'+',value:n,cap:0};
case'-':return{op:'-',value:n,flipCap:0};
case'x':return{op:'x',value:n,cap:0,step:0};
case'/':return{op:'/',value:n,cap:0,step:0};
default:return{op:'item',item:n,cap:0};
}
}


function ax(t,v,c){
for(let i=0;i<t.length;i++){
const r=t[i];
const a=gateDefaults(r.op,r.op==='item'?0:r.value,v,c);
if(r.op==='+')r.cap=a.cap;
else if(r.op==='-')r.flipCap=a.flipCap;
else if(r.op==='x'||r.op==='/'){r.cap=a.cap;r.step=a.step;}
else r.cap=0;
}
return t;
}





function aj(y,j,v){
const a=Math.min(c.max,Math.max(c.min,Math.round(y*c.popFraction)));
const i=Math.floor(c.costShare*Math.max(0,j)/Math.max(0.05,v));
const E=Math.min(a,i);
return E>=c.min?{walker:E}:null;
}








export function gapLimit(L){
const r=t.generation.gap;
if(!r||!r.max||L<r.fromLevel)return 0;
const e=r.max;
if(L<=e[0][0])return e[0][1];
for(let i=1;i<e.length;i++)if(L<=e[i][0]){const a=e[i-1],b=e[i];return a[1]+(b[1]-a[1])*(L-a[0])/(b[0]-a[0]);}
return e[e.length-1][1];
}
function z(v){const g=v<30?1:v<100?5:10;return Math.max(1,Math.floor(v/g)*g);}
function eH(v){const g=v<30?1:v<100?5:10;return Math.max(1,Math.ceil(v/g)*g);}




function S(a,n,E,v,c){
if(eh||!(c>0)||a.length<2)return 0;
for(let i=0;i<a.length;i++)if(a[i].op==='item')return 0;
const r=t.generation.gap;
const m=!!(r&&r.minE>0&&E<r.minE);
if(r&&r.lesserFrom>0&&(S.L<r.lesserFrom||(r.lesserSkip&&r.lesserSkip.indexOf(S.L)!==-1))){let n=0;for(let i=0;i<a.length;i++)if(a[i].op==='-'||a[i].op==='/')n++;if(n===a.length)return 0;}
const k=t.intakePerSec*(Number.isFinite(t.intakeWindowS)?t.intakeWindowS:0);
const s=Math.min(windowCapacity(v),windowIntake(E,v)+k);
const L=c*laneOutcome(a[n],E,s);
let o=0;
for(let i=0;i<a.length;i++){
if(i===n)continue;
let r=a[i];
if(laneOutcome(r,E,s)<=L+0.5)continue;
o++;
if(r.op==='x'){
let t=r.cap;
while(t>r.value&&E*t>L)t--;
if(E*t<=L){r.cap=t;continue;}
const c=Math.floor(L-E);
r=a[i]={op:'+',value:Math.max(1,z(Math.max(e.minValue,c/2))),cap:0};
r.cap=Math.max(r.value,c);
if(laneOutcome(r,E,s)<=L+0.5)continue;
}
if(r.op==='+'){
const s=Math.floor(L-E);
if(s>=e.minValue){r.cap=Math.max(1,s);if(r.value>r.cap)r.value=z(r.cap);if(r.cap<r.value)r.cap=r.value;continue;}
if(m){r.cap=r.value;continue;}
if(P!==null&&P.noTwoRed){
let s=0;
for(let k=0;k<a.length;k++)if(k!==i&&el(a[k]))s++;
if(s>0){r.cap=r.value;continue;}
}
r=a[i]={op:'-',value:e.minValue,flipCap:1};
}
if(m&&(r.op==='-'||r.op==='/'))continue;
if(r.op==='-'){
if(L>=E){r.flipCap=Math.max(1,Math.min(r.flipCap||r.value,Math.floor(L-E)));continue;}
r.flipCap=1;
r.value=Math.min(e.maxValue,z(0.85*E),eH(Math.max(r.value,s+(E-L))));
continue;
}
if(r.op==='/'){
if(L>=E){r.step=Math.max(r.step,Math.ceil(s/2)+1);continue;}
if(S.L<F.divThreeFrom){

const c=Math.ceil(s)+1;
if(c<=expectedHits(E,v)/t.hits.fraction&&Math.ceil(E/r.value)<=L+0.5){r.step=Math.max(r.step,c);continue;}
r=a[i]={op:'-',value:e.minValue,flipCap:1};
r.value=Math.min(e.maxValue,z(0.85*E),eH(Math.max(r.value,s+(E-L))));
continue;
}
r.value=t.div.ladder[0];
r.step=Math.max(r.step,Math.ceil(s/2)+1);
}
}
return o;
}

function em(a,E,d,p,z,C,U){
if(a.sizeE>0)E=a.sizeE;
eU(a,d,E);
const b=expectedHits(E,p);
let t;
let u=-1;
const i=a.M,x=a.D;
if(a.kind==='single'){
if(a.pat==='x')t=[Q('x',i)];
else if(a.pat==='-'){

t=[Q('-',L(Math.min(e.single.minusMaxH*b,E*j(ts.a,a.u1))))];
}else t=[Q('+',L(E*e.single.aOfE))];
}else if(a.kind==='triple'){

const A=L(E*j(es.a,a.u1));
const s=L(E*e.triple.bOfE);
t=[Q('+',A),Q('x',i),Q('-',s)];
}else{
switch(a.pat){
case'plusMult':{
const A=L(E*(i-1)*j(ti.aOfE,a.u1));
t=[Q('+',A),Q('x',i)];
if(C>=c.plusMultFromBand&&a.guardRoll<c.plusMultChance)u=1;
break;
}
case'minusDiv':{
const A=L(Math.min(E*(1-1/x)*j(F.aOfE,a.u1),F.aMaxH*b));
t=[Q('-',A),Q('/',x)];
break;
}
case'multMinus':{
const A=L(E*j(ts.a,a.u1));
t=[Q('x',i),Q('-',A)];
break;
}
case'plusMinus':{
const A=L(Math.min(ez.bMaxH*b,E*ez.bOfE));
const i=Math.max(e.minValue,Math.floor(A/2)+ez.aPlus);
t=[Q('+',i),Q('-',A)];
break;
}
case'itemPlus':{

const A=L(E*eE.aOfE*j(eK,a.u1));
t=[Q('item',a.item),Q('+',A)];
break;
}
default:{
let i=L(E*j(es.a,a.u1));
let s=L(i*j(es.bOfA,a.u2));
if(s>=i){if(i>e.minValue)s=i-1;else i=s+1;}
t=[Q('+',i),Q('+',s)];
u=0;
break;
}
}
}
ax(t,E,p);


const l={lanes:t,guards:null};
ed(l,E,ex*b,U,'face',v);
const n=v.idx;
S.L=d;S(t,n,E,p,gapLimit(d));

const R=e.openerGapShops;
if(a.idx===0&&a.og&&R&&R.length){
for(let i=0;i<R.length;i++){
const s=Math.max(E,m.squad.effect(R[i]==='max'?m.squad.ranks:K(d)[0]));
if(s>E)S(t,n,s,p,gapLimit(d));
}
}

let r,o,k=-1;
const w=(a.side|0)%2;
if(a.kind==='pair'){
const j=1-n;
r=w===0?[t[n],t[j]]:[t[j],t[n]];
o=w===0?0:1;
if(u!==-1)k=u===n?o:1-o;
}else if(a.kind==='triple'){
const i=t[0],s=t[1],n=t[2];
const e=a.u3<0.5?[s,n]:[n,s];
r=w===0?[i,e[0],e[1]]:[e[1],e[0],i];
o=w===0?0:2;
}else{
r=t;
o=0;
}

const s={at:a.at,type:'gates',layout:a.kind,lanes:r};
if(k!==-1){

const t=e.hitsAssumed*b;
const a=r[k],L=r[1-k];
const n=aj(z,laneOutcome(a,E,t)-laneOutcome(L,E,t),U);
if(n)s.guards=[{lane:k,units:n}];
}
a.best=o;
return s;
}


function aq(t){
for(let i=0;i<t.lanes.length;i++)if(el(t.lanes[i]))return true;
return false;
}











function tw(m,j,v){
const E=m.L,l=m.P,t=m.shares;
v.pack=false;v.swarm=false;
const e={};
if(j===0){e.walker=l;return e;}

const y=E>=k.runnerPackFrom&&(j%ta===1)&&t[1]>0;
const D=E>=k.crawlerSwarmFrom&&(j%ta===2)&&t[2]>0;
let s=0,r=0;
if(t[2]>0){
if(D){s=Math.min(k.crawlerSwarm,n.crawler.pool);m.crawlerDebt=0;}
else{
m.crawlerDebt+=l*t[2];
if(m.crawlerDebt>=n.crawler.pack[0]){
s=Math.min(n.crawler.pack[1],Math.floor(m.crawlerDebt));
m.crawlerDebt-=s;
}
}
}
if(t[3]>0){
m.bruteDebt+=l*t[3];
if(E>=k.brutePairFrom){
if(m.bruteDebt>=2){r=2*Math.floor(m.bruteDebt/2);m.bruteDebt-=r;}
}else if(m.bruteDebt>=1){r=Math.floor(m.bruteDebt);m.bruteDebt-=r;}
r=Math.min(r,n.brute.pool);
}
const c=Math.max(0,l-s-r);


const L=t[0]+t[1]+t[4];
let a=0,o=0,i=0;
if(L>0&&c>0){
const l=c*t[0]/L,r=c*t[1]/L,e=c*t[4]/L;
a=Math.floor(l);o=Math.floor(r);i=Math.floor(e);
let s=c-a-o-i;
const R=[l-a,r-o,e-i];
while(s>0){
let k=0;
for(let i=1;i<3;i++)if(R[i]>R[k])k=i;
if(k===0)a++;else if(k===1)o++;else i++;
R[k]=-1;
s--;
}
}else a=c;

if(y){
const e=k.runnerPack-o;
if(e>0){o=k.runnerPack;a=Math.max(0,a-e);}
v.pack=true;
}
if(D)v.swarm=true;

if(j===m.W-1){
const t=m.newest;
const e=t==='walker'?a:t==='runner'?o:t==='crawler'?s:t==='brute'?r:i;
if(e===0&&k.newestTypeInLastWave){
let e=1;
if(t==='crawler')e=Math.min(n.crawler.pack[0],Math.max(1,Math.floor(l/2)));
else if(t==='brute'&&E>=k.brutePairFrom)e=2;
if(t==='runner')o+=e;else if(t==='crawler')s+=e;else if(t==='brute')r+=e;else if(t==='spitter')i+=e;
a=Math.max(0,a-e);
}
}
if(a>0)e.walker=Math.min(a,n.walker.pool);
if(o>0)e.runner=Math.min(o,n.runner.pool);
if(s>0)e.crawler=Math.min(s,n.crawler.pool);
if(r>0)e.brute=Math.min(r,n.brute.pool);
if(i>0)e.spitter=Math.min(i,n.spitter.pool);
if(e.walker===undefined&&e.runner===undefined&&e.crawler===undefined&&e.brute===undefined&&e.spitter===undefined)e.walker=1;
return e;
}

const az=['line','column','horde','flank','pincer','wall'];


function tk(a,E,m,e,o,t){
if(e===0)return n.common.firstWavePattern;
if(o)return E>=p.pincer.minLevel?'pincer':'flank';
if(t)return((m.brute|0)>0&&E>=p.wall.minLevel)?'wall':'horde';
const d=[
s.line,s.column,s.horde,s.flank,
(E>=p.pincer.minLevel&&(m.runner|0)>=2)?s.pincer:0,
(E>=p.wall.minLevel&&(m.brute|0)>=1&&(m.crawler|0)>=1)?s.wall:0,
];
return az[Math.max(0,Z(a,d))];
}


function tx(e,v){
switch(e.pattern){
case'horde':e.spread=p.horde.box[1];break;
case'flank':e.spread=p.flank.spread;break;
case'pincer':e.spread=p.pincer.spread;break;
case'column':e.x=v.pick(l.laneCenters.pair);break;
default:break;
}
return e;
}


function aE(L,E){
const r=eN(L);
const c=r[0],t=r[1];
const i=(t>0&&c+t>0)?Math.round(E*t/(c+t)):0;
const e={walker:Math.max(0,E-i)};
if(i>0)e.runner=i;
if(e.walker===0)delete e.walker;
return e;
}






function tj(a){
const s=[];
for(let i=0;i<a.length;i++)s.push(a[i].op==='item'?'item':a[i].op+a[i].value);
return s.sort().join('|');
}

const tq=new Map();






function tz(L,v){
const l=e.opener;
if(!l||L<2)return null;
const r=L+'|'+v;
const n=tq.get(r);
if(n)return{pat:n.pat,u1:n.u1,u2:n.u2,M:n.M,sizeE:n.sizeE,key:n.key};
let E=null;
if(L===2){
const e=i.authored[1];
const t=e&&e.events?e.events.find((e)=>e.type==='gates'):null;
if(t)E=tj(t.lanes);
}else{
const t=tz(L-1,((v>>>0)-1)>>>0);
if(t)E=t.key;
}
const c=curve(L);
const s=c.eStart;
const R=['plusMult','plusPlus','itemPlus'];
const d=[l.w.plusMult||0,l.w.plusPlus||0,l.w.itemPlus||0];
const m=new eb((v>>>0)||1).fork(ai);
let a=null;
for(let k=0;k<=(l.redraws|0);k++){
const n=m.fork(k+1);
const e=R[Math.max(0,Z(n,d))];
const o={pat:e,u1:n.next(),u2:n.next(),M:t.mult.base,sizeE:s,key:''};
const r=ef(0,0);
r.og=true;
r.kind='pair';r.pat=e;r.u1=o.u1;r.u2=o.u2;r.M=o.M;r.sizeE=s;
if(e==='itemPlus')r.item='coins';
o.key=tj(em(r,s,L,c.v,c.pop,c.bandIdx,c.bandMid).lanes);
a=o;
if(o.key!==E)break;
}
tq.set(r,a);
return{pat:a.pat,u1:a.u1,u2:a.u2,M:a.M,sizeE:a.sizeE,key:a.key};
}



function aT(e,L){
const s=Math.min(y.perLevel.cap,y.perLevel.base+Math.floor(L/y.perLevel.perLevels));
const a=[];
for(let i=0;i<M.length&&i<L;i++)if(M[i])a.push(M[i]);
const n=L<=M.length?M[L-1]:null;
const r=[];
if(n)r.push(n);
const t=[];
for(let i=0;i<a.length;i++)if(a[i]!==n)t.push(a[i]);
e.shuffle(t);
let i=0;
while(r.length<s){
if(t.length===0)r.push(e.pick(a));
else{r.push(t[i%t.length]);i++;}
}
return r;
}


function eM(E,t,a,e){
let r=E;
for(let i=0;i<12;i++){
let o=false;
for(let i=0;i<t.length;i++){
if(Math.abs(t[i]-r)<A){o=true;break;}
}
if(!o)break;
r+=A;
if(r>e){r=a+(r-e);}
}
return h(r,a,e);
}





function tE(a){
return{idx:a.idx,at:a.at,arrival:a.arrival,kind:a.kind,pat:a.pat,u1:a.u1,u2:a.u2,u3:a.u3,
guardRoll:a.guardRoll,M:a.M,D:a.D,item:a.item,best:a.best,rolled:a.rolled};
}

function tT(a,o){
a.kind=o.kind;a.pat=o.pat;a.u1=o.u1;a.u2=o.u2;a.u3=o.u3;
a.guardRoll=o.guardRoll;a.M=o.M;a.D=o.D;a.item=o.item;a.best=o.best;a.rolled=o.rolled;
}


function ef(a,e){
return{idx:a,at:e,arrival:e+d,kind:'pair',pat:'plusPlus',u1:0.5,u2:0.5,u3:0.5,guardRoll:1,
M:t.mult.base,D:t.div.ladder[1],item:null,best:0,rolled:false,side:0};
}





function tA(e,t){
if(e.kind==='pair'||e.kind==='triple')e.side=(t.multi++)%2;
else e.side=0;
return e.side;
}






function tb(a){
if(a==='cautious'||a==='reader')return a;
if(a==='nosteer'||a==='fixL'||a==='fixR')return a;
return a==='max'?'greedy':'face';
}


function eS(a,E,v,c){
if(a==='max'||a==='nosteer'||a==='fixL'||a==='fixR'||a==='reader'){
const k=t.intakePerSec*(Number.isFinite(t.intakeWindowS)?t.intakeWindowS:0);
return Math.min(windowCapacity(v),windowIntake(E,v,c)+k);
}
return(a==='cautious'||a==='weak'?tB:ex)*expectedHits(E,v);
}


function Y(e,E,L,r,a){
ed(e,E,eS(a,E,L),r,tb(a),v);
return Math.max(1,v.after);
}






const u={active:false,Emax:1,Ecaut:1,lnMaxAllow:0,lnCautReq:0};





const o={design:1,max:1,caut:1};
function aA(a,L,c){
const e=em(a,L,c.L,c.v,c.pop,c.bandIdx,c.bandMid);
o.design=Y(e,L,c.v,c.bandMid,'greedy')/Math.max(1,L);
if(u.active){
o.max=Y(e,u.Emax,c.v,c.bandMid,'max')/Math.max(1,u.Emax);
o.caut=Y(e,u.Ecaut,c.v,c.bandMid,'weak')/Math.max(1,u.Ecaut);
}
return o.design;
}





function tN(a,E,d,t,c){
const i=Math.log(aA(a,E,c))-d;
let s=0;
if(i>t.hi)s=i-t.hi;
else if(i<-t.lo)s=-t.lo-i;
if(u.active){
const a=Math.log(o.max)-u.lnMaxAllow;
if(a>0)s+=en.maxWeight*a;
const k=u.lnCautReq-Math.log(o.caut);
if(k>0)s+=en.cautiousWeight*k;
}
return s;
}






function ep(a,L,E,v,c){
const i=a.u1;
const t=tN(a,L,E,v,c);
if(t<=0)return 0;
let s=i,r=t,n=-1,o=Infinity,Z=Infinity;
for(let k=0;k<=eZ;k++){
const e=k/eZ;
a.u1=e;
const t=tN(a,L,E,v,c);
if(t<r-1e-12){r=t;s=e;}
const w=Math.abs(e-i);
if(t<=0&&w<Z){Z=w;n=e;o=t;}
}
if(n>=0){a.u1=n;return o;}
a.u1=s;
return r;
}


function aN(a,E,c){
const L=c.L;
const r=L>=e.mult3.fromLevel?[t.mult.base,t.mult.base+1]:[t.mult.base];
const n=L>=F.divThreeFrom?t.div.ladder.slice(0,-1):t.div.ladder.slice(1,-1);
const s=[];
for(let i=0;i<R.length;i++){
const e=R[i];
if(!eC(e,L,E,a.arrival))continue;
if(e==='plusMult'||e==='multMinus'){for(let m=0;m<r.length;m++)s.push({kind:'pair',pat:e,M:r[m],D:a.D});}
else if(e==='minusDiv'){for(let i=0;i<n.length;i++)s.push({kind:'pair',pat:e,M:a.M,D:n[i]});}
else s.push({kind:'pair',pat:e,M:a.M,D:a.D});
}
if(a.idx>0){
for(let i=0;i<eO.length;i++){
const e=eO[i];
if(!eL(e,L,E))continue;
if(e==='x'){for(let m=0;m<r.length;m++)s.push({kind:'single',pat:e,M:r[m],D:a.D});}
else s.push({kind:'single',pat:e,M:a.M,D:a.D});
}
if(eD(L,E))for(let m=0;m<r.length;m++)s.push({kind:'triple',pat:'triple',M:r[m],D:a.D});
}
return s;
}






function eF(a,e){
return(a==='single'&&e==='-')||(a==='pair'&&e==='minusDiv');
}

function eP(a,e){
if(a.idx===0)return!(a.kind==='pair'&&(a.pat==='plusPlus'||a.pat==='plusMult'));
if(e.last&&a.kind==='single'&&a.pat==='-')return true;
const n=e.prev,t=e.prev2;

if(n&&eF(a.kind,a.pat)&&eF(n.kind,n.pat))return true;
if(n&&a.kind==='single'&&n.kind==='single')return true;
if(n&&a.kind==='triple'&&n.kind==='triple')return true;
if(n&&t&&a.kind==='pair'&&n.pat===a.pat&&t.pat===a.pat)return true;
return false;
}







function tR(p,a,L,d,e){
const c=e.g;


const E=Math.log(Math.max(1e-6,d));
const v=e.tol;
if(a.item){
_(p,a,c.L,L,c.bandIdx,a.item);
a.rolled=true;
ep(a,L,E,v,c);
return;
}
if(a.idx===0&&a.opener){
const o=a.opener;
a.kind='pair';a.pat=o.pat;a.u1=o.u1;a.u2=o.u2;a.M=o.M;a.sizeE=o.sizeE;
if(o.pat==='itemPlus')a.item=o.item;
a.rolled=true;
return;
}
if(a.idx===0){_(p,a,c.L,L,c.bandIdx,null);a.rolled=true;return;}
if(a.feature){
_(p,a,c.L,L,c.bandIdx,null);
if(a.feature==='triple'){a.kind='triple';a.pat='triple';}

else if(a.feature==='mult3'){a.kind='pair';a.pat='plusMult';a.M=t.mult.base+1;}
else{a.kind='pair';a.pat='minusDiv';a.D=t.div.ladder[0];}
a.rolled=true;
ep(a,L,E,v,c);
return;
}
let k=null,r=Infinity;
for(let t=0;t<eQ;t++){
_(p,a,c.L,L,c.bandIdx,null);
a.rolled=true;
eU(a,c.L,L);
if(eP(a,e))continue;
const t=ep(a,L,E,v,c);
if(t<=0)return;
if(t<r){r=t;k=tE(a);}
}


if(a.idx===1&&k!==null&&r<ao){tT(a,k);return;}

const R=aN(a,L,c);
const s=a.u1;
for(let i=0;i<R.length;i++){
const o=R[i];
a.kind=o.kind;a.pat=o.pat;a.M=o.M;a.D=o.D;a.u1=s;
if(eP(a,e))continue;
const t=ep(a,L,E,v,c);
if(t<r-1e-9){r=t;k=tE(a);}
}
if(k!==null)tT(a,k);
else{a.kind='pair';a.pat='plusPlus';}
}


function eG(r,a){
r.prev2=r.prev;
r.prev={kind:a.kind,pat:a.pat};
}


function tI(t){
if(t<=1)return b.last;
if(t===2)return b.near;
if(t<=4)return b.mid;
return b.early;
}





function tS(m,E,v){
const s=Math.max(1,E);
let e=Math.pow(Math.max(1,v+m.lossAfter)/s,1/Math.max(1,m.gatesLeft));
if(m.gatesLeft>2)e=Math.max(e,(s+tJ*m.nextBites)/s);
return e;
}





function tO(a,L){
let s=0,o=0,G=0;
for(let i=a.length-1;i>=0;i--){
const m=a[i];
if(m.kind==='gate'&&!(m.spec&&m.spec.toll)){o++;m.nextBites=G;G=0;}
m.gatesLeft=o;
m.lossAfter=s;
if((m.kind==='wave'||m.kind==='runup')&&m.ev&&m.ev.units){
const r=L*T(m.ev.units,x).bites;
s+=r;
G+=r;
}
}
}



let P=null;

let eh=false;





export function fixedLines(z,v,i){
const l=O(z,v);
const r=q(l,i,'nosteer',null).final;
const a=q(l,i,'fixL',null).final;
const t=q(l,i,'fixR',null).final;
return{C:r,L:a,R:t,max:Math.max(r,a,t)};
}




export function modeLines(e,t){
const L=e.id,v=e.roadSpeed,c=e.run?runCurve(L,e.run):curve(L),w=e.length;
const j=profileExpOf(L),p=shopOf(K(L)).p,m=shopOf(t),l=O(e.events,v);
const a=e.line==='greedy',b=a?levelCalib(L):0,E=e.expected[0].e;
const i={v,bandMid:c.bandMid,E0:Math.max(E,m.s0),len:w,waveModel:a,calibL:b,fire:m.fire,dpsMult:eV(m.p,p,j)};
const H=q(l,{v,bandMid:c.bandMid,E0:E,len:w,waveModel:a,calibL:b},'greedy',null);
return{nosteer:q(l,i,'nosteer',null),fixL:q(l,i,'fixL',null),fixR:q(l,i,'fixR',null),
greedy:H,max:q(l,i,'max',null)};
}

export function profileExpOf(L){
const e=r.profileExpByLevel;
if(!e||!e.length)return r.profileExp;
if(L<=e[0][0])return e[0][1];
for(let i=1;i<e.length;i++)if(L<=e[i][0])return e[i-1][1]+(e[i][1]-e[i-1][1])*(L-e[i-1][0])/(e[i][0]-e[i-1][0]);
return e[e.length-1][1];
}

export function shopOf(t){
const e=m.fireRate.effect(t[1]),n=m.damage.effect(t[2]),r=m.bossDamage.effect(t[4]);
return{s0:m.squad.effect(t[0]),fire:e,dmg:n,bd:r,p:(e/X.rateBase)*n,m:(e/X.rateBase)*n*r};
}





export function bossOutcome(y,i,o,u,c){
if(!(i>0)||!(o>0))return{win:false,ttk:Infinity,R:0};
const n=e.fixedLines||{};
const t=f.ttkBand,g=f.squadScale,j=f.shopScale;
const w=i/o;
const x=c&&c.bossHp>0?c.bossHp:eo(f.hpPerE*o);
const W=x/(f.hpPerE*o);
let a=x*h(Math.pow(w,g?g.exp:0.6),1,g?g.maxMult:2)*h(Math.pow(u.m,j?j.exp:0.9),1,j?j.maxMult:10);
const H=t?t.acc:0.8;
const r=t&&t.under;

if(r&&bossUnderT(y)>0&&w<1)a=Math.max(a,o*u.fire*u.dmg*u.bd*H*bossUnderT(y)*W*Math.pow(1/Math.max(r.minRatio||0.25,w),(r.k||2)-1)*(r.effStatic>1?r.effStatic:1));
const p=u.fire*u.dmg*u.bd*H;
if(t&&t.weakMin>0)a=Math.max(a,i*p*t.weakMin*Math.pow(u.m,-t.shopExp));
if(t&&w>=t.fromRatio)a=Math.max(a,i*p*(ew(y)?t.milestoneMin:t.min)*Math.pow(u.m,-t.shopExp));
const b=n.bossEff>0?n.bossEff:1.4;
const m=f.valve&&f.valve.campaign;
const T=c&&c.bossId?enrageExtra(m,c.bossId,w):0;
const l=(m?(ew(y)&&m.afterMilestone>0?m.afterMilestone:m.after)+T:f.valve.after)+(n.bossWalkS>=0?n.bossWalkS:1.5);
const d=i*p*b;
const E=Math.max(f.valve.perSec,Math.round((m?m.perSecFrac:0)*o));
const v=m&&m.rampPerSec>0?m.rampPerSec:0;
const L=aR(a,i,p*TR.effR,l,E,v,aI(c,o)),F=L>0?L:0;
if(a<=d*l)return{win:true,ttk:a/d,R:F};
let s=a-d*l,R=i,k=0;
while(k<60){
R-=Math.round(E*(1+v*k));k++;
if(R<=0)return{win:false,ttk:Infinity,R:F};
s-=R*p*b;
if(s<=0)return{win:true,ttk:l+k,R:F};
}
return{win:false,ttk:Infinity,R:F};
}
function aR(a,i,b,l,E,v,c){
const d=i*b;
if(a<=d*l)return i-c*a/d;
let s=a-d*l,R=i,k=0;
while(k<60){
R-=Math.round(E*(1+v*k));k++;
if(R<=0)break;
s-=R*b;
if(s<=0)return R-c*(l+k);
}
return 0;
}
function aI(c,E){
const o=TR.loss,t=c&&c.bossId;
return t?(o[t]!==undefined?o[t]:o.def)*E:0;
}

export function lineR(e,E,v){
const L=e.id,c=e.run?runCurve(L,e.run):curve(L),w=K(L),m=shopOf(v||w),a=e.line==='greedy';
const p={v:e.roadSpeed,bandMid:c.bandMid,E0:Math.max(e.expected[0].e,m.s0),len:e.length,waveModel:a,calibL:a?levelCalib(L):0,
fire:m.fire,pol:E};
const H=q(O(e.events,p.v),p,'reader',null);
return{R:bossOutcome(L,H.final,c.eBoss,m,c).R,final:H.final,r:H,need3:starNeed(c.eBoss,3,L,starThreeOf(L,ea(L).key)),eBoss:c.eBoss};
}

function eV(E,L,t){
const s=r.surplusExp;
return s>0&&E>L&&L>0?E/shopComp(E,L,t,s):Math.pow(E,1-t);
}
const eg=new Map();

export function bossWinRatio(L,m,c){
const r=L+'|'+c.eBoss+'|'+m.fire+'|'+m.dmg+'|'+m.bd;
let a=eg.get(r);
if(a!==undefined)return a;
const E=c.eBoss;
let s=0.05,e=3;
if(!bossOutcome(L,e*E,E,m,c).win)a=e;
else{for(let i=0;i<20;i++){const i=(s+e)/2;if(bossOutcome(L,i*E,E,m,c).win)e=i;else s=i;}a=e;}
if(eg.size>512)eg.clear();
eg.set(r,a);
return a;
}






export function fixedCheck(L,z,C,c,E,w,Q,b,m){
const n=e.fixedLines;
const t=m&&m.fixed?m.fixed:null;
const k=t&&m.ref>0?m.ref:c.eBoss;
const o=t&&t.shops?t.shops:n.shops;
const r={shops:[],max:0,excess:-Infinity,win:false,limitFrac:0,excessSum:0,winCount:0};
const a=[K(L)];
if(o&&o.indexOf('max')!==-1&&L>=(t&&t.from>=0?t.from:(n.maxFrom||0))){const t=a[0];if(t[0]+t[1]+t[2]+t[4]<40)a.push([10,10,10,10,10]);}
const j=profileExpOf(L);
const p=shopOf(a[0]).p;
const A=n.margin>=0?n.margin:0.05;
for(let i=0;i<a.length;i++){
const m=shopOf(a[i]);
const x={v:C,bandMid:c.bandMid,E0:Math.max(E,m.s0),len:w,waveModel:Q,calibL:b,fire:m.fire,dpsMult:eV(m.p,p,j)};
const e=fixedLines(z,C,x);
const l=t?t.win:bossWinRatio(L,m,c);
const o=t?t.lim:Math.min(n.cap>0?n.cap:9,l-A);
const s=e.max/k-o;
const v=e.max>=l*k;
r.shops.push({ranks:a[i],C:e.C,L:e.L,R:e.R,max:e.max,rWin:l,lim:o,win:v});
if(e.max>r.max)r.max=e.max;
if(s>r.excess){r.excess=s;r.limitFrac=o;}
const d=i===0?1:(n.maxWeight>=0?n.maxWeight:1);
if(s>0)r.excessSum+=d*s;
if(v){r.win=true;r.winCount+=d;}
}
return r;
}


const g=e.toll;
const ee=[];
function tC(e){return!e.run&&e.L>=g.from&&!(e.L>g.to)?2:0;}
function tL(e,L){
let i=0;
while(i<e.length-1&&L>e[i+1][0])i++;
const a=e[i],b=e[Math.min(i+1,e.length-1)];
return L<=a[0]||a===b?a[1]:a[1]+(b[1]-a[1])*(L-a[0])/(b[0]-a[0]);
}
function G(e,t,c){
const n=t?lineR(e,t):null,H=n?n.r:q(O(e.events,e.roadSpeed),c,'greedy',null);
const a=H.rows.filter((e)=>e.kind==='gate'&&e.ev.toll);
return{a:a[0],b:a[1],fin:H.final,R:n?n.R:H.final};
}
function*aS(F,m,w,f,p,D){
const v=m.v,E=m.eBoss,L=m.L,t=g,s=t.delta,c=t.maxValue;
const l={id:L,roadSpeed:v,length:w,line:'greedy',expected:[{at:0,e:Math.max(1,Math.round(m.eStart))}],events:F};
const R=F.filter((e)=>e.type==='gates'&&e.toll),N=R[0].at+d-1;
const b=starNeed(E,3,L,starThreeOf(L,ea(L).key)),J=tL(t.d,L),S=t.designFloor*E;
for(let i=ee.length;i<=L;i++)ee.push(i>t.from&&ea(i-1).base==='standard'?ee[i-1]+1:i?ee[i-1]:0);
const A=t.cycle[(ee[L]+Math.floor(Math.max(0,D-i.seedBase-L)/100))%t.cycle.length];
const V=j(t.tau,f.next()),M=f.next();
const H=[A].concat(f.shuffle([0,1,2].filter((e)=>e!==A)));
const e=Math.ceil(windowCapacity(v))+t.mSlack;
const k=G(l,'reader'),I=G(l,'face'),n=G(l,null,p);
yield;
const Y=(e)=>e.b.eBefore-e.a.eBefore,B=(e)=>e.fin-e.b.eBefore;
const a=k.a.eBefore,X=k.a.hits,Q=k.b.hits,K=Y(k),U=B(k);
const y=n.a.eBefore,x=n.a.hits,C=n.b.hits,Z=Y(n),et=B(n);
const $=(l,s,c,e)=>{const a=Math.max(0,l-s-e),t=c-e;return a<=t?[l-a,1]:[l-t,0];};
let P,u,o,W;
const _=(i)=>{P=i;u=i*b;o=u+k.fin-k.R;W=Math.min((1-J)*u,b-0.02*E)-t.faceMargin*b+I.fin-I.R;};
const en=(k)=>{
const H=[],L=12,t=W-I.b.hits-B(I);
const d=(P-0.97)*b;
const T=(L,t,a,n,E)=>{
if(t<e||n<e||t>c||n>c)return;
const[s,o]=$(y,L,t,x),[K,u]=$(s+Z,a,n,C);
H.push({NA:L,MA:t,NB:a,MB:n,steer:E,fd:K+et,t4:(k===0?0:o)+(k===1?0:u)});
};
if(k===0){
if(o-t-Q-U<0.8*s*o)return null;
const c=e+o-X-K-Q-U,n=a-X-0.5*s*a;
for(let i=0;i<=L+1;i++){
const r=i>L?Math.max(a,c):c+(n-c)*i/L;
if(i<=L&&r>n)continue;
T(r,Math.max(e,Math.max(0,a-r-X)+X+Math.max(s*a*(1+0.5*M),d)),t,Math.min(a,r+X)+K+Q+U-o,1);
}
}else if(k===1){
const t=o-Q-U,E=W-I.a.hits-Y(I)-B(I),r=Math.min(a-E-s*a,a+X+K-t-Q-s*o);
for(let i=0;i<=L&&r>=e;i++){
const c=e+(r-e)*i/L,n=a-c+X+K;
T(E,c,t,Math.max(e,n-t+Math.max(s*n*(1+0.5*M),d)),0);
}
}else{
const r=a+X+Q+K+U-o;
for(let i=0;i<=L&&r>=2*e;i++){
const c=e+(r-2*e)*i/L,n=a-c+X+K,k=t+0.02*E,o=a-c-s*a;
if(n-t-(r-c)<s*n)continue;
for(let i=0;i<=L/2&&k<=o;i++)T(k+(o-k)*i/(L/2),c,t,r-c,1);
}
}
const F=H.filter((q)=>q.fd>=S),i=Math.max(...F.map((q)=>q.t4));
let r=F.filter((q)=>q.t4===i&&q.fd>=S+0.015*E);
if(!r.length)r=F.filter((q)=>q.t4===i);
r.sort((a,e)=>Math.min(e.MA,e.MB)-Math.min(a.MA,a.MB));
return r.length?r[0]:null;
};
const T=(m,k)=>{
let r,a;
for(let i=0;i<4;i++){
for(let i=0;i<2;i++){
const l=R[i],k=l.lanes[0].op==='max'?0:1,r=l.lanes[k],a=l.lanes[1-k];
r.value=h(z(i?m.NB:m.NA),1,c);r.cap=r.value+Math.ceil(windowCapacity(v));
a.value=a.flipCap=h(eH(i?m.MB:m.MA),1,c);
}
q(O(F,v),p,'greedy',{wave(m,E,a){if(m.d>N&&m.ev.hp)m.ev.hp=solveWaveHp(E,v,m.ev.units,p.bandMid,null,a);}});
r=G(l,'reader');a=G(l,'face');
const t=r.R-u,L=a.R-Math.min((1-J)*r.R,b-0.02*E);
const s=k===2?0:G(l,'minh').R-0.98*b;
if(Math.abs(t)<0.01*b&&L<=0&&s<=0)break;
if(s>0){if(k)m.MB+=1.5*s;else m.MA+=1.5*s;}
if(m.steer)m.MB=h(m.MB+t,e,c);else m.NB-=t;
if(L>0){if(k===1)m.NA-=L+0.005*b;else m.NB-=L+0.005*b;}
}
const t=G(l,null,p).fin;
const s=Math.max(0,b-r.R,r.R-1.18*b),i=Math.max(0,a.R-Math.min((1-J)*r.R,b-0.02*E));
return{combo:k,pl:Object.assign({},m),tau:P,reader:r.R,face:a.R,design:t,score:6*(s+i+Math.max(0,S-t))/E};
};
let r=null;
for(let i=0;i<3&&!(r&&r.score===0);i++){
for(const k of[V,t.tau[H[i]===1?0:1],1.02]){
_(k);
const c=en(H[i]),e=c&&T(c,H[i]);
if(e&&(!r||e.score<r.score))r=e;
yield;
if(e&&e.score===0)break;
}
}
if(!r){_(V);r=T({NA:c-e,MA:e,NB:c-e,MB:e,steer:1},A);r.score+=3;r.dead=true;}
else{_(r.tau);T(r.pl,r.combo);}
if(r.combo!==A)r.score+=0.5;
return Object.assign(r,{drawn:A,need3:b});
}


function*aO(eA,C,c,E){
let w=c.len,G=c.gates;
const v=c.v,ep=c.waves,Z=c.pop,L=c.bandMid,ei=c.bandIdx;
const $=i.curve;
const eR={L:c.L,v,pop:Z,bandIdx:ei,bandMid:L};


const eg=$.gateStartM;
const ev=w-$.runup.metres-$.waveAfterGateM;
const eI=G>1?(ev-eg)/(G-1):0;
const t=[];
for(let i=0;i<G;i++)t.push(ef(i,Math.max(0,Math.round(eg+i*eI-d))));
const ey=tC(c);
if(ey){
for(const k of[g.extend[0],g.extend[0]+g.extend[1]])t.push(ef(t.length,Math.round(ev+k-d)));
w+=g.extend[0]+g.extend[1];G=t.length;
t[G-1].toll=2;t[G-2].toll=1;
}



const F={L:c.L,P:Z,W:ep,shares:eN(c.L),newest:c.newest,crawlerDebt:0,bruteDebt:0};

if(k.unlockPack&&c.L===n.crawler.unlock&&F.shares[2]>0){
F.crawlerDebt=Math.max(0,n.crawler.pack[0]-Z*F.shares[2])+1e-6;
}
const es={pack:false,swarm:false};
const a=[];
const Q=[];
for(let i=0;i<ep&&i<G;i++){
const e=t[i];
const n=tw(F,i,es);
const s=tx({at:0,type:'wave',pattern:tk(E,c.L,n,i,es.pack,es.swarm),units:n},E);
const r=e.arrival+$.waveAfterGateM;
J(s,r,v,e.at+1);
a.push(s);
Q.push(r);
}







const z=[];
const _=new Map();
if(c.newest!=='walker'&&n[c.newest].unlock===c.L&&a.length>1){
const k=c.newest;
const p=n[k].speed;
const Y=-l.gateArmZ;
const b=(s,i)=>{
for(let i=0;i<G;i++){
const r=t[i].arrival;
if(s>r-Y-A/3&&s<r+$.waveAfterGateM)return false;
}
for(let k=0;k<a.length;k++)if(k!==i&&Math.abs(N(a[k],v)-s)<A)return false;
return s>0;
};
let o=false;
for(let j=1;j<a.length&&!o;j++){
const e=a[j];
if(j===a.length-1&&(e.units[k]|0)===0){
e.units[k]=1;
if((e.units.walker|0)>1)e.units.walker-=1;
J(e,Q[j],v,t[j].at+1);
}
if((e.units[k]|0)===0)continue;
const E=j+1<G?t[j+1].arrival-Y-A:Infinity;
for(let s=0;s<=t$&&!o;s+=tZ){
if(s>0){
if(Q[j]+s>E)break;
J(e,Q[j]+s,v,t[j].at+1);
}
const r=e.at-i.curve.introAheadM;
let a=-1,Z=Infinity;
for(let k=-e$;k<=e$;k++){
const t=Math.round(r+k);
if(t<0)continue;
if(!b(t+d*v/(v+p),j))continue;
if(Math.abs(k)<Z){Z=Math.abs(k);a=t;}
}
if(a>=0){
const r={};
r[k]=1;
const t={at:a,type:'wave',pattern:n.common.firstWavePattern,units:r};
if(I[k])t.hint=k;
z.push(t);
_.set(t,e);
o=true;
Q[j]+=s;
}
}
if(!o){
J(e,Q[j],v,t[j].at+1);
if(j<a.length-1){
e.units.walker=(e.units.walker|0)+(e.units[k]|0);
delete e.units[k];
J(e,Q[j],v,t[j].at+1);
}
}
}
}


const eo=w-$.runup.metres;
const ec={at:eo,type:'runup',units:aE(c.L,c.runup),bursts:$.runup.bursts,burstGap:$.runup.burstGap,pattern:$.runup.pattern};
const eb={at:w,type:'boss',id:'boss.'+c.bossId,archetype:c.bossId,hp:c.bossHp};


const H=aT(E,c.L);

const m=c.rules||null;
if(m&&m.crate)H.unshift(m.crate);


const D=tz(c.L,C);
if(D){
if(D.pat==='itemPlus'&&H.length>=2){D.item=H.pop();}
else if(D.pat==='itemPlus')D.pat='plusMult';
t[0].opener=D;
t[0].og=true;
}
const ee=$.pickupRange[0]*w,el=Math.min($.pickupRange[1]*w,eo-A);
const W=[];
for(let i=1;i<G;i++)if(t[i].arrival>=ee&&t[i].arrival<=el&&!t[i].toll)W.push(i);
let et=eE.w[ei]>0?Math.round(H.length*y.gateShare):0;
et=Math.min(et,W.length);
const S=E.shuffle(W.slice()).slice(0,et).sort((a,e)=>a-e);
const ew=H.length-et;
const ea=[];
for(let i=0;i<G;i++)ea.push(t[i].arrival);
for(let i=0;i<a.length;i++)ea.push(N(a[i],v));
const R=[];
for(let i=0;i<S.length;i++)R.push({kind:'lane',at:t[S[i]].arrival,slot:S[i]});
for(let k=0;k<ew;k++){
const t=eM(ee+(k+1)*(el-ee)/(ew+1),ea,ee,el);
ea.push(t);
R.push({kind:'crate',at:t,slot:-1});
}
R.sort((a,b)=>a.at-b.at);



const ed=m&&m.crate?m.crate:(c.L<=M.length?M[c.L-1]:null);
if(ed&&H[0]===ed){
let k=-1;
for(let i=0;i<R.length;i++)if(R[i].kind==='crate'){k=i;break;}
if(k>0){const e=R.splice(k,1)[0];R.unshift(e);}
}
const X=[];
let er=null;
let ek=false;
for(let i=0;i<R.length;i++){
const e=R[i];
const a=H[i];
if(e.kind==='lane')t[e.slot].item=a;
else{
X.push({at:Math.max(0,Math.round(e.at-d)),type:'crate',item:a,x:E.pick(l.laneCenters.pair)});
if(i===0&&a===ed)er=X[X.length-1];

if(!ek){X.push({at:X[X.length-1].at+t_,type:'hint',id:'crate'});ek=true;}
}
}

if(m&&m.kitsLane&&m.kitsLaneFrom>0&&c.L>=m.kitsLaneFrom){
if(S.length>0)t[S[0]].item=m.kitsLane;
else if(W.length>0)t[W[0]].item=m.kitsLane;
}


const eu=[];
for(let i=1;i<G;i+=tQ){
const r=t[i].arrival+$.waveAfterGateM+2*A;
if(r>=eo)break;
const a=Math.round(r-d);
if(a<=0)continue;
eu.push({at:a,type:'coins',x:E.pick(l.laneCenters.pair),count:y.coinLine.count});
}


const s=[];
let K=0;
for(let i=0;i<G;i++)s.push({d:t[i].arrival,kind:'gate',ev:null,idx:K++,spec:t[i]});
for(let i=0;i<a.length;i++)s.push({d:N(a[i],v),kind:'wave',ev:a[i],idx:K++,spec:null});
for(let i=0;i<z.length;i++)s.push({d:N(z[i],v),kind:'wave',ev:z[i],idx:K++,spec:null});
s.push({d:N(ec,v),kind:'runup',ev:ec,idx:K++,spec:null});
s.push({d:w,kind:'boss',ev:eb,idx:K++,spec:null});
s.sort((a,b)=>(a.d-b.d)||(a.idx-b.idx));
tO(s,L);

const p={v,bandMid:L,E0:c.eStart,len:w,waveModel:true,calibL:levelCalib(c.L)};
const ex={exposureM:Infinity,coverage:1,laneX:0,calib:p.calibL};

const o={g:eR,tol:b.early,last:false,prev:null,prev2:null,multi:((C>>>0)+1)&1};


const f={Emax:Math.max(c.eStart,B(0).s0),Ecaut:c.eStart};

const nf=e.newFeature;
const V=[];
if(nf.mult3===c.L)V.push('mult3');
if(nf.triple===c.L)V.push('triple');
if(nf.div3===c.L)V.push('div3');
const ej={
gate(m,t){
const a=m.spec;
if(a.toll){
const n=g.maxValue,e=[{op:'max',value:n,cap:10*n,step:1},{op:'-',value:n,flipCap:n}];
a.kind='pair';a.pat='toll';a.rolled=true;
a.side=E.next()<0.5?1:0;
m.ev={at:a.at,type:'gates',layout:'pair',lanes:a.side?[e[1],e[0]]:e,toll:a.toll};
eG(o,a);
return;
}
const r=tS(m,t,c.eBoss);
o.tol=tI(m.gatesLeft);
o.last=m.gatesLeft===1;
const n=V.length>0?V[0]:null;
if(n&&a.idx>=1&&!a.item){
const r=n==='mult3'||t>=e.noRedBelowE;
const i=(!(n==='div3'&&o.prev&&eF(o.prev.kind,o.prev.pat))
&&!(n==='mult3'&&o.prev&&o.prev.kind==='single'))||m.gatesLeft<=2;
if(r&&i){a.feature=n;V.shift();}
}
const s=Math.max(1,m.gatesLeft);
u.active=true;
u.Emax=f.Emax;
u.Ecaut=f.Ecaut;
u.lnMaxAllow=Math.log(Math.max(1,en.maxTarget*c.eBoss)/Math.max(1,f.Emax))/s;
u.lnCautReq=Math.log(Math.max(1,en.cautiousTarget*c.eBoss+m.lossAfter)/Math.max(1,f.Ecaut))/s;
P=c.rules||null;
try{
tR(E,a,t,r,o);
u.active=false;
tA(a,o);
m.ev=em(a,t,c.L,v,Z,ei,L);
}finally{P=null;}
ex.calib=p.calibL*tg(m.d/Math.max(1,w),L);
if(m.ev.guards)for(let g=0;g<m.ev.guards.length;g++)m.ev.guards[g].hp=solveWaveHp(t,v,m.ev.guards[g].units,L,null,ex);
f.Emax=Y(m.ev,f.Emax,v,L,'max');
f.Ecaut=Y(m.ev,f.Ecaut,v,L,'weak');
eG(o,a);
},
wave(m,E,a){
const e=m.ev;

if(e.type==='wave'&&!_.has(e))aw(e,E,v,ab(_,e,c.newest),m.d);


const t=_.get(e);

if(e.type==='wave'&&e.pattern==='line'&&e.x===undefined&&a&&(t||(e.units.crawler|0)>1)){
e.x=a.laneX;
a.coverage=tm(e.units,e.pattern,e.x,a.laneX,E);
}
if(t){


const o=solveWaveHp(E,v,t.units,L,null,a);
const m=solveWaveHp(E,v,e.units,0,null,a);
const s={};
for(const t in e.units){
const a=o[t]!==undefined?o[t]:n[t].baseHp;
s[t]=Math.max(r.minHp,Math.min(a,Math.round(tW*(m[t]||a))));
}
e.hp=s;
}else e.hp=solveWaveHp(E,v,e.units,L,null,a);
const k=T(m.ev.units,x).bites;
f.Emax=Math.max(1,f.Emax-U(f.Emax,v,m.ev.units,m.ev.hp,m.ev.hpMult,a,L)*k);
f.Ecaut=Math.max(1,f.Ecaut-U(f.Ecaut,v,m.ev.units,m.ev.hp,m.ev.hpMult,a,L)*k);
},
};
ej.slice=true;
yield*ty(s,p,'greedy',ej);
u.active=false;




if(er){
const c=er.at+d;
let e=null;
for(let i=0;i<G;i++)if(t[i].arrival>=c){e=t[i];break;}
if(e&&e.arrival-c>-l.gateArmZ+A){
let s=null;
for(let i=0;i<G;i++)if(t[i].arrival<c)s=t[i];
if(s)e=s;
}
if(!e)e=t[G-1];
const u=l.laneCenters[e.kind]||l.laneCenters.pair;
const r=u[h(e.best|0,0,u.length-1)];
er.x=r>0.5?l.laneCenters.pair[1]:r<-0.5?l.laneCenters.pair[0]:0;
}


const j=[];
let eq=false,ez=false;
for(let i=0;i<s.length;i++){
const m=s[i];
if(m.kind!=='gate')continue;
const e=m.ev;
if(aq(e)){
if(e.layout==='single'&&!ez){e.hint='single';ez=true;}
else if(!eq){e.hint='red';eq=true;}
}
j.push(e);
}



if(a.length>0&&$.biteHintLevels&&$.biteHintLevels.indexOf(c.L)!==-1&&I.bite)a[0].hintOnLoss='bite';
for(let i=0;i<a.length;i++)j.push(a[i]);
for(let i=0;i<z.length;i++)j.push(z[i]);
for(let i=0;i<X.length;i++)j.push(X[i]);
for(let i=0;i<eu.length;i++)j.push(eu[i]);
j.push(ec);
j.push(eb);
j.sort((a,b)=>a.at-b.at);
const eT=ey?yield*aS(j,c,w,E,p,C):null;


const eS=q(O(j,v),p,'greedy',null);
const eh={
id:c.L,name:'Level '+eA,seed:C,length:w,roadSpeed:v,eBoss:c.eBoss,line:'greedy',
expected:eS.samples,events:j,
};
if(c.run)eh.run=c.run;
if(eT)Object.defineProperty(eh,'toll',{value:eT,enumerable:false});
return eh;
}





function tD(e,c){
const r=t.generation.fixedLines;
const a=e.designFinal>0?e.designFinal/c.eBoss:1e-6;
let o=0;
if(e.noSteerHigh&&r){
const t=e.fixedExcessSum!==undefined?e.fixedExcessSum:(e.fixedExcess!==undefined?e.fixedExcess:e.noSteerFinal/c.eBoss-e.fixedLimit);
o=t*(r.penaltyPerExcess||10)+(e.fixedWinCount!==undefined?e.fixedWinCount:(e.fixedWin?1:0))*(r.winPenalty||0);
}
return e.errors.length*100+e.warnings.length*0.05+(e.weakLow?1:0)+(e.noSteerHigh?ac+o:0)+Math.abs(Math.log(a))
+(e.weakEx>0?e.weakEx*r.penaltyPerExcess:0)+(e.weakWin?r.winPenalty:0);
}


function tU(e){
const a=e.lanes.length;
e.lanes.reverse();
if(e.guards)for(let g=0;g<e.guards.length;g++)e.guards[g].lane=a-1-e.guards[g].lane;
}






function*aC(e,c,r,G){
const a=[];
for(let i=0;i<e.events.length;i++){const t=e.events[i];if(t&&t.type==='gates'&&t.lanes&&t.lanes.length>=2)a.push(t);}
let s=null;
for(let i=0;i<G;i++){
let o=false;
for(let i=a.length-1;i>=0;i--){
const t=e.expected;
tU(a[i]);
tH(e,c);
yield 0;
const n=yield*ev(e);
const k=tD(n,c);
if(n.ok&&k<r-1e-9){r=k;s=n;o=true;}else{tU(a[i]);e.expected=t;}
yield 0;
}
if(!o||(s&&!s.fixedWin))break;
}
return{score:r,res:s};
}


function tH(e,c){
const v=e.roadSpeed;
e.expected=q(O(e.events,v),{v,bandMid:c.bandMid,E0:c.eStart,len:e.length,waveModel:true,calibL:levelCalib(c.L)},'greedy',null).samples;
}






export function generateLevel(a,E,c){
const n=levelGenerator(a,E,c);
let e=null;
while(e===null)e=n.step();
return e;
}





export function levelGenerator(a,L,c){
const n=levelSteps(a,L,c);
let o=false,e=null;
return{
get done(){return o;},
step(){
if(o)return e;
const r=n.next();
if(!r.done)return null;
o=true;e=r.value;
return e;
},
};
}







export function*levelSteps(L,t,c){
const e=Math.max(1,Math.floor(Number.isFinite(L)?L:1));
const o=(Number.isFinite(t)?t:i.seedBase+e)>>>0;
const n=aL[c||ea(e).base];
if(n)return yield*n(e,o);
const a=yield*tM(e,o,curve(e));
return ey(a,'standard',a.eBoss,'boss');
}


function*aD(a,n){
const t=holdSpec(a,n,{debut:a===LEVEL_TYPES.horde.debut});
return ey(generateHoldScript(yield*generateRunSteps(a,n,t.run),t),'horde',t.eTarget,'hold');
}





function*aU(L,E){
const l=curve(L),v={gates:l.gates,fixed:ESCORT_GEN.run.fixed},c=runCurve(L,v);
const a=yield*generateRunSteps(L,E,v,function*j(a){
yield;
return escortBuild(a,L,E,escortAux(a,L,c)).ok;
});
const t=escortBuild(a,L,E,escortAux(a,L,c)).script;
return Object.assign(ey(t,'escort',t.eTarget,'escort'),{starMetric:'delivered'});
}



export function escortAux(e,L,c){
const v=e.roadSpeed,l=O(e.events,v);
const i={v,bandMid:c.bandMid,E0:c.eStart,len:e.length,waveModel:true,calibL:levelCalib(L)};
const s=[];
for(const m of q(l,i,e.line||'greedy',null).rows)if(m.kind==='gate')s.push({at:m.at,lane:m.lane});
const a=[K(L),[10,10,10,10,10]],p=shopOf(a[0]).p,j=profileExpOf(L),r=[];
for(const k of a){
const m=shopOf(k),v=Object.assign({},i,{E0:Math.max(c.eStart,m.s0),fire:m.fire,dpsMult:eV(m.p,p,j)});
for(const k of['nosteer','fixL','fixR'])r.push({mode:k,samples:q(l,v,k,null).samples});
}
return{picks:s,lines:r};
}



function*aH(a,n){
const t=chaseSpec(a,n,{debut:a===LEVEL_TYPES.chase.debut});
const c=function*(e){return yield*chaseCheck(e,t.chase,modeLines);};
const e=yield*generateRunSteps(a,n,t.run,c);
if(e.chase&&e.chase.idle.some((t)=>!t.ok))yield*chaseHarden(e,e.chase,modeLines);
return ey(generateChaseScript(e,t),'chase',t.eTarget,'chase');
}


const aL=Object.freeze({horde:aD,chase:aH,escort:aU});


function ey(r,E,a,e){
return Object.assign(r,{base:E,eTarget:a,finale:e,starMetric:'survivors'});
}









export function*generateRunSteps(L,t,E,a){
const e=Math.max(1,Math.floor(Number.isFinite(L)?L:1));
const o=(Number.isFinite(t)?t:i.seedBase+e)>>>0;
return yield*tM(e,o,runCurve(e,E),typeof a==='function'?a:null);
}


export function generateRun(a,L,c){
const n=generateRunSteps(a,L,c);
for(;;){const r=n.next();if(r.done)return r.value;}
}





export function runCurve(L,s){
const l=curve(L);
const m=s||{};
const n=i.curve.runPhase;
const a=n.fixed||{},t=m.fixed||{};
const c=Math.max(1,Math.floor(Number(m.gates))||1);
const E=m.eEnd>0?m.eEnd:l.eBoss;
const b={lim:t.lim>0?t.lim:a.lim,win:t.win>0?t.win:a.win,
shops:Array.isArray(t.shops)?t.shops.slice():(e.fixedLines.shops||['expected']).slice(),
from:t.from>=0?t.from:a.from,repairFrom:t.repairFrom>=0?t.repairFrom:a.repairFrom};
const r={gates:c,eEnd:E,ref:m.ref>0?m.ref:E,fixed:b};
for(const k of['noDiv','noTwoRed','noLesser'])if(m[k])r[k]=true;
if(typeof m.crate==='string')r.crate=m.crate;
if(typeof m.kitsLane==='string'&&m.kitsLaneFrom>0){r.kitsLane=m.kitsLane;r.kitsLaneFrom=m.kitsLaneFrom;}
return Object.assign({},l,{
len:n.lenBase+n.lenPerGate*(c-1),gates:c,waves:l.L>=i.curve.wavesEqualGatesFrom?c:c-1,
eBoss:E,bossHp:eo(f.hpPerE*E),runup:n.runup,run:r,rules:r,
});
}





function*tM(z,v,c,L){
const p=new eb(v);
const a=t.generation.fixedLines;
const y=c.run?c.run.fixed.repairFrom:(a&&a.repairFrom)||0;
let e=null,k=null;
for(let s=0;;){
const f=aO(z,v,c,p.fork(at+s*aa));
let r=f.next();
while(!r.done){yield;r=f.next();}
const t=r.value;
yield;
const m=ev(t);
let i=m.next();
while(!i.done){yield;i=m.next();}
const o=i.value;

let X=false;
if(L){
yield;
const n=L(t);
let r=n.next();
while(!r.done){yield;r=n.next();}
X=r.value!==true;
}

const l=tD(o,c)+(X?al:0)+(t.toll?t.toll.score:0),b=!!(t.toll&&t.toll.dead);
if(e===null||l<e.score)e={script:t,score:l,ok:o.ok,noSteerHigh:!!o.noSteerHigh,weakLow:!!(o.weakLow||o.weakEx>0||o.weakWin)||b,fixedWin:!!o.fixedWin,modeFail:X,dead:b};
if(!o.ok&&aM(o)&&(k===null||l<k.score))k={script:t,score:l};
let n=false;
if(o.ok&&o.warnings.length===0&&!e.dead)n=true;
else if(o.ok&&!(e.noSteerHigh)&&!(e.weakLow)&&s>=E/4-1)n=true;
else if(a&&a.shops&&e.ok&&!e.fixedWin&&!e.weakLow&&s>=(a.softStopAt>0?a.softStopAt:E)-1)n=true;
s++;

if(s>=((e.weakLow||e.fixedWin||!e.ok)?eJ:E))n=true;
if(L&&e.modeFail)n=s>=eJ;
if(!n){yield;continue;}
if(!L&&e.ok&&e.fixedWin&&a&&a.repairPasses>0&&z>=y){

yield;
const n=aC(e.script,c,e.score,a.repairPasses);
let r=n.next();
while(!r.done){yield;r=n.next();}
if(r.value.res){e.score=r.value.score;e.fixedWin=!!r.value.res.fixedWin;}
}else if(!e.ok&&k!==null){

yield;
if(yield*aF(k.script,c))return k.script;
}
return e.script;
}
}





function*aF(e,c){
for(let i=0;i<tX;i++){
const n=ev(e);
let r=n.next();
while(!r.done){yield;r=n.next();}
const a=r.value;
if(a.ok)return true;
let t=null,s=0;
for(let i=0;i<a.maxLines.length;i++){
const e=a.maxLines[i];
if(e.ratio-e.limit>s){s=e.ratio-e.limit;t=e.rows;}
}
if(t===null)return false;
let k=null,o=0;
for(let i=0;i<t.length;i++){
const e=t[i];
if(e.kind!=='gate')continue;
const r=e.ev.lanes[e.lane];
if(e.eAfter-e.eBefore>o&&aP(r)){o=e.eAfter-e.eBefore;k=r;}
}
if(k===null)return false;
aG(k);
tH(e,c);
yield;
}
return false;
}

function aM(a){
let s=0;
for(let i=0;i<a.maxLines.length;i++)if(a.maxLines[i].ratio>a.maxLines[i].limit)s++;
return s>0&&s===a.errors.length;
}

function aP(r){
if(r.op==='+')return r.cap>r.value||r.value>e.minValue;
if(r.op==='x')return r.cap>r.value;
if(r.op==='-')return(r.flipCap|0)>1;
return false;
}

function aG(r){
if(r.op==='+'){
if(r.cap>r.value)r.cap=Math.max(r.value,z(r.cap-1));
else{r.value=Math.max(e.minValue,z(r.value-1));r.cap=r.value;}
}else if(r.op==='x')r.cap=r.cap-1;
else if(r.op==='-')r.flipCap=Math.max(1,z(r.flipCap-1));
}






function tF(L){
const n=i.endless;
return L<=n.gatesSwitch?n.gates[0]:n.gates[1];
}






export function endlessParams(D){
const n=i.endless;
const a=Math.max(1,Math.floor(Number.isFinite(D)?D:1));
const w=Math.min(n.speed.cap,n.speed.base+n.speed.per*a);
const E=Math.min(n.e.cap,n.e.base*Math.pow(n.e.growth,a));


const k=n.gateEMaxD>0?Math.min(a,n.gateEMaxD):a;
const s=Math.min(n.e.cap,n.e.base*Math.pow(n.e.growth,k));
const c=tF(a);


const r=n.waves;
const H=(r.extraFromD>0&&a>=r.extraFromD)?Math.min(r.extraCap>0?r.extraCap:Infinity,1+Math.floor((a-r.extraFromD)/Math.max(1,r.extraEveryD|0))):0;
const d=Math.min(r.cap>0?r.cap:Infinity,r.base+r.per4*Math.floor(a/4))+H;

const W=Math.min(n.pop.cap,n.pop.base+n.pop.per*a);



const A=n.pressure&&n.pressure.popShare>=0?n.pressure.popShare:1;
const b=Math.max(1,Math.round(W*Math.pow(endlessPressure(a),A)));
const p=a%n.miniBossEvery===0;

const t=p?Math.max(0,d-C(n.miniBossWaveCut,0)):d;
const L=a>1&&(a-1)%n.miniBossEvery===0;






const v=b*t;
let l=t;
if(te>0&&t>0&&v>tr*t){
const e=tP(p,L,tG);
const c=tt>0?Math.floor((e.hi-e.lo)/tt):Infinity;
l=h(Math.ceil(v/tr),t,Math.max(t,Math.min(te,c)));
}
const $=l>0?Math.max(1,Math.ceil(v/l)):b;
const o=Math.min(i.count,i.endlessUnlock+a);
const m=tc(Math.min(i.endlessUnlock+a,i.endless.bandMaxLevel||Infinity));
const R=f.endlessRotation;
return{
D:a,v:w,e:E,eGate:s,gates:c,waves:l,pop:b,popBase:W,miniBoss:p,afterMiniBoss:L,Leq:o,band:m,bandMid:(m[0]+m[1])/2,bandIdx:tl(o),chunk:n.chunk,

wavesBase:t,need:v,popWave:$,
hpCap:endlessHpCap(E,1,{}),


gainCap:n.gainCapFrac>0?Math.max(e.minValue,Math.round(n.gainCapFrac*s/Math.pow(endlessPressure(a),n.pressure&&n.pressure.gainShare>0?n.pressure.gainShare:0))):Infinity,
miniBossArchetype:p?R[(a/n.miniBossEvery-1)%R.length]:null,
miniBossHp:p?eo(n.miniBossHpPerE*E):0,
newest:td(o),
};
}







function tP(t,v,e){
const n=i.endless,$=i.curve;
const a=d;
const o=t?n.chunk-d-$.waveAfterGateM:n.chunk-$.waveAfterGateM;
const E=t?C(n.miniBossLeadM,0):0;
e.spanLo=a;
e.spanHi=o;
e.lo=a+(v?C(n.miniBossTailM,0):0);
e.hi=Math.max(e.lo+1,o-E);
e.limit=E>0?n.chunk-d-E:Infinity;
return e;
}
const tG={spanLo:0,spanHi:0,lo:0,hi:0,limit:0};





export function endlessPressure(D){
const e=i.endless.pressure;
if(!e||!(e.perD>0))return 1;
return Math.pow(1+e.perD,Math.max(0,(Number.isFinite(D)?D:1)-(e.fromD|0)));
}





export function endlessDesignMult(D){
const e=i.endless;
const c=e.designMult>0?e.designMult:1;
const a=e.designRampD>1?e.designRampD:1;
const t=Number.isFinite(D)?D:1;
return 1+(c-1)*h((t-1)/Math.max(1e-6,a-1),0,1);
}









export function endlessHpCap(L,E,s){
const e=s||{};
const n=i.endless.hpCapSeconds;
const t=i.endless.profileExp>=0?i.endless.profileExp:0;
const o=(Number.isFinite(E)&&E>0&&t>0)?Math.pow(E,t):1;
const w=Math.max(1,Number.isFinite(L)?L:1)*X.rateBase*X.dmgBase*X.accuracy*o;
for(let i=0;i<a.length;i++){
const t=a[i];
const E=n?n[t]:undefined;
e[t]=(Number.isFinite(E)&&E>0)?Math.max(r.minHp,Math.round(E*w)):Infinity;
}
return e;
}
const aV={walker:Infinity,runner:Infinity,crawler:Infinity,brute:Infinity,spitter:Infinity};


function aY(e){
const a=r.minionScale>0?r.minionScale:1;
for(const t in e)e[t]=Math.max(r.minHp,Math.round(e[t]*a));
return e;
}


function aB(G){
let s=0;
for(let i=1;i<G;i++)s+=tF(i);
return s;
}









export function generateChunk(t,e,c){
eh=true;
try{return aW(t,e,c);}finally{eh=false;}
}


function aW(I,B,D){
const c=endlessParams(I);
const q=(Number.isFinite(B)?B:1)>>>0;
const p=new eb(q).fork(an+c.D*ar);
const e=Number.isFinite(D)?D:0;
const ee=e+c.chunk;
const $=i.curve;
const L=c.Leq,w=c.v;
const t=c.D===1;
const et={L,v:w,pop:c.pop,bandIdx:c.bandIdx,bandMid:c.bandMid};
const j=[];



const m=tP(c.miniBoss,c.afterMiniBoss,tG);
const X=e+m.spanLo;
const g=e+m.spanHi;
const ea=Math.max(1,g-X);


const G=c.gates;
const F=aB(c.D);
const H=[];
const R=[];
for(let i=0;i<G;i++){
const s=Math.max(e,Math.round(X+(i+0.5)*ea/G-d));
H.push(ef(F+i,s));
R.push(s+d);
}




const O=e+m.lo;
const en=e+m.hi;
const er=en-O;
const P=e+m.limit;


const W=c.waves;

const r=eN(L);
const k=1+(i.endless.heavyPerD>0?i.endless.heavyPerD:0)*c.D;
if(k!==1){
r[3]*=k;r[4]*=k;
let s=0;
for(let i=0;i<r.length;i++)s+=r[i];
for(let i=0;i<r.length;i++)r[i]/=s;
}

const ei={L,P:c.popWave,W:W+2,shares:r,newest:c.newest,crawlerDebt:0,bruteDebt:0};
const u={pack:false,swarm:false};
const z=[];
for(let j=0;j<W;j++){
const E=t?j:j+1;
const n=tw(ei,E,u);




aK(n);
const s=tx({at:0,type:'wave',pattern:tk(p,L,n,E,u.pack,u.swarm),units:n},p);
let r=O+$.waveAfterGateM+(j+0.5)*er/W;
for(let i=0;i<R.length;i++){
if(Math.abs(r-R[i])<$.waveAfterGateM){r=R[i]+$.waveAfterGateM;break;}
}
if(r>P)r=P;
J(s,r,w,e);
z.push(s);
}



const V=[];
const n=i.endless.pickups||M;
for(let i=0;i<n.length&&i<L;i++)if(n[i])V.push(n[i]);
const a=[];
for(let i=0;i<ae;i++){
const t=p.pick(V);
if(G>1&&eE.w[c.bandIdx]>0&&p.chance(y.gateShare)){
let k=-1;
for(let i=1+p.int(0,G-2);i<G&&k<0;i++)if(!H[i].item)k=i;
for(let i=1;i<G&&k<0;i++)if(!H[i].item)k=i;
if(k>0){H[k].item=t;continue;}
}
a.push(t);
}


const s=[];
let K=0;
for(let i=0;i<G;i++)s.push({d:R[i],kind:'gate',ev:null,idx:K++,spec:H[i],E:0,laneX:0,gap:0,n0:0});
for(let j=0;j<W;j++)s.push({d:N(z[j],w),kind:'wave',ev:z[j],idx:K++,spec:null,E:0,laneX:0,gap:0,n0:T(z[j].units,x).n});
s.sort((a,b)=>(a.d-b.d)||(a.idx-b.idx));
tO(s,c.bandMid);
const o={g:et,tol:b.early,last:false,prev:null,prev2:null,multi:F};
let E=t?curve(L).eStart:c.e;
const C=t?E:c.eGate;
let S=-Infinity,Z=0;
for(let i=0;i<s.length;i++){
const m=s[i];
if(m.kind==='gate'){
const a=m.spec;
if(t){
const r=tS(m,E,c.e);
o.tol=tI(m.gatesLeft);
tR(p,a,E,r,o);
}else{
for(let t=0;t<eQ;t++){
_(p,a,L,C,c.bandIdx,a.item);
a.rolled=true;
eU(a,L,C);
if(a.item||!eP(a,o))break;
}
}
tA(a,o);
const e=em(a,t?E:C,L,w,c.pop,c.bandIdx,c.bandMid);
if(e.guards)for(let g=0;g<e.guards.length;g++)e.guards[g].hp=solveWaveHp(E,w,e.guards[g].units,c.bandMid);
m.ev=e;
eG(o,a);
j.push(e);
const s=Y(e,E,w,c.bandMid,'greedy');
const u=l.laneCenters[e.layout]||l.laneCenters.pair;
Z=u[h(v.idx,0,u.length-1)];
S=m.d;
if(t)E=s;
}else{
const a=m.d>=S?m.d-S:Infinity;
const e=waveContext(m.ev.units,m.ev.pattern,m.ev.x,Z,E,a,{});
m.ev.hp=solveWaveHp(E,w,m.ev.units,c.bandMid,null,e);
m.E=E;m.laneX=Z;m.gap=a;
j.push(m.ev);
if(t)E=Math.max(1,E-c.bandMid*T(m.ev.units,x).bites);
}
}




if(aX(z,j,w)>0){
for(let i=0;i<s.length;i++){
const m=s[i];
if(m.kind!=='wave'||T(m.ev.units,x).n===m.n0)continue;
const e=waveContext(m.ev.units,m.ev.pattern,m.ev.x,m.laneX,m.E,m.gap,{});
m.ev.hp=solveWaveHp(m.E,w,m.ev.units,c.bandMid,null,e);
}
}


const Q=R.slice();
for(let j=0;j<W;j++)Q.push(N(z[j],w));
const f=e+d,U=g;
for(let k=0;k<a.length;k++){
const r=eM(e+(k+1)*c.chunk/(a.length+1),Q,f,U);
Q.push(r);
j.push({at:Math.max(e,Math.round(r-d)),type:'crate',item:a[k],x:p.pick(l.laneCenters.pair)});
}
for(let k=0;k<e_;k++){
const r=eM(e+(k+1)*c.chunk/(e_+1)+$.waveAfterGateM+A,Q,f,U);
Q.push(r);
j.push({at:Math.max(e,Math.round(r-d)),type:'coins',x:p.pick(l.laneCenters.pair),count:y.coinLine.count});
}


if(c.miniBoss){
const s=c.miniBossArchetype;
j.push({
at:Math.max(e,ee-d),type:'boss',id:'boss.'+s,archetype:s,hp:c.miniBossHp,mini:true,
minionHp:aY(solveWaveHp(c.e,w,ah(s),c.bandMid)),
});
}

j.sort((a,b)=>a.at-b.at);
return j;
}






function aK(r){
let s=0;
for(let i=0;i<a.length;i++){
const t=a[i];
const e=Math.floor(n[t].pool/ej);
const c=r[t]|0;
if(c>e){r[t]=e;s+=c-e;}
}
while(s>0){
let k=-1,o=0;
for(let i=0;i<a.length;i++){
const t=Math.floor(n[a[i]].pool/ej)-(r[a[i]]|0);
if(t>o){o=t;k=i;}
}
if(k<0)break;
const t=Math.min(o,s);
r[a[k]]=(r[a[k]]|0)+t;
s-=t;
}
return s;
}













function aX(z,t,v){
const G=z.length;
if(G===0)return 0;
const R=[],m=[],r=[];
for(let j=0;j<G;j++){R.push(z[j].at);m.push(N(z[j],v));r.push(z[j].units);}
for(let i=0;i<t.length;i++){
const e=t[i];
if(e.type!=='gates'||!e.guards)continue;
for(let g=0;g<e.guards.length;g++){R.push(e.at);m.push(eI(e.at,e.guards[g].units,v));r.push(e.guards[g].units);}
}
const W=R.length;
const s=[];
for(let j=0;j<G;j++)s.push(j);
s.sort((a,e)=>(R[a]-R[e])||(a-e));
let e=0;
for(let i=0;i<a.length;i++){
const t=a[i];
const l=n[t].pool-am[t];

for(let i=0;i<8;i++){
let s=0,n=0;
for(let i=0;i<W;i++){
let o=0;
for(let k=0;k<W;k++)if(R[k]<=R[i]&&m[k]>=R[i])o+=r[k][t]|0;
if(o>s){s=o;n=R[i];}
}
if(s<=l)break;
let o=0,i=0;
for(let k=0;k<W;k++){
if(R[k]>n||m[k]<n)continue;
if(k<G)o+=r[k][t]|0;else i+=r[k][t]|0;
}
if(o<=0)break;
const E=Math.max(0,l-i)/o;
for(let k=0;k<G;k++){
if(R[k]>n||m[k]<n)continue;
const a=r[k][t]|0;
if(a<=0)continue;
const i=Math.floor(a*E);
e+=a-i;
if(i>0)r[k][t]=i;else delete r[k][t];
}
}



for(let i=0;i<G;i++){
const k=s[i];
const a=r[k][t]|0;
if(a<=0)continue;
let n=0;
for(let j=G-1;j<W;j++){
const L=j===G-1?R[k]:R[j];
if(L<R[k]||L>m[k])continue;
let o=0;
for(let j=0;j<i;j++){const k=s[j];if(R[k]<=L&&m[k]>=L)o+=r[k][t]|0;}
for(let k=G;k<W;k++)if(R[k]<=L&&m[k]>=L)o+=r[k][t]|0;
if(o>n)n=o;
}
const E=l-n;
if(a>E){
const i=Math.max(0,E);
e+=a-i;
if(i>0)r[k][t]=i;else delete r[k][t];
}
}
}

for(let j=0;j<G;j++)if(T(r[j],x).n===0){r[j].walker=1;e--;}
return e;
}





export function eventWorstCase(e,a,v){
if(!e||!e.lanes)return a;
const o=windowCapacity(v);
let s=a;
for(let i=0;i<e.lanes.length;i++){
const t=laneOutcome(e.lanes[i],a,o);
if(t>s)s=t;
}
return s;
}












export function endlessGateGuard(l,w,s,a,E,j,v,c){
if(!l||l.type!=='gates'||!Array.isArray(l.lanes)||Object.isFrozen(l))return null;
const n=i.endless;
const k=n.rubber;



let r=null;
const m=c>0?c:(n.gainCapFrac>0?Math.max(e.minValue,Math.round(n.gainCapFrac*a)):Infinity);
if(Number.isFinite(m)&&w>0){


const v=Number.isFinite(E)&&E>0?E:n.speed.base;
const o=windowCapacity(v);
let s=0;
const R=aJ;
for(let i=0;i<l.lanes.length;i++){
const r=l.lanes[i];
R[i]=r.op==='item'?0:Math.max(0,laneOutcome(r,w,o)-w);
if(R[i]>s)s=R[i];
}
if(s>m){
const E=m/s;
r=[];
for(let i=0;i<l.lanes.length;i++){
const n=l.lanes[i];
if(n.op==='+'){
const a=Math.max(e.minValue,Math.round(n.value*E));
r.push({op:'+',value:a,cap:Math.max(a,Math.round(Math.min(n.cap,R[i])*E))});
}else if(n.op==='-'){
r.push({op:'-',value:n.value,flipCap:Math.max(1,Math.round(Math.min(n.flipCap,R[i])*E))});
}else if(n.op==='x'&&R[i]>0){

const c=Math.max(e.minValue,Math.round(R[i]*E));
const a=L(Math.max(e.minValue,c/t.plus.capMult));
r.push({op:'+',value:Math.min(a,c),cap:c});
}else if(n.op==='/'&&n.cap>1){
r.push({op:'/',value:n.value,cap:1,step:n.step});
}else r.push(n);
}
l.lanes=r;
}
}
if(s>n.keepMult*a){

const E=Number.isFinite(v)?k.highMult*a-v:n.plusCapFrac*a;
const c=Math.max(e.minValue,Math.round(Math.min(n.plusCapFrac*a,E,m)));
const s=[];
let o=false;
for(let i=0;i<l.lanes.length;i++){
const n=l.lanes[i];
if(n.op==='x'){

const a=L(Math.max(e.minValue,c/t.plus.capMult));
s.push({op:'+',value:a,cap:Math.min(c,Math.max(t.plus.capMin,t.plus.capMult*a))});
o=true;
}else if(n.op==='+'&&n.cap>c){
const a=Math.min(n.value,c);
s.push({op:'+',value:a,cap:Math.max(a,c)});
o=true;
}else if(n.op==='/'&&n.cap>1){

s.push({op:'/',value:n.value,cap:1,step:n.step});
o=true;
}else if(n.op==='-'&&n.flipCap>c){

s.push({op:'-',value:n.value,flipCap:c});
o=true;
}else s.push(n);
}
if(!o)return r?'cap':null;
l.lanes=s;
return'keep';
}
return r?'cap':null;
}









export function simulateEndless(y,j,v){
const e=i.endless;
const u=B(v|0);
const b=B(0);
const w=(u.fire*u.dmg)/(b.fire*b.dmg);
const l=e.profileExp>=0?e.profileExp:r.profileExp;
const $=l>0?Math.pow(w,l):1;
const L=e.liveExp>=0?e.liveExp:1;
const s=[];
for(let i=1;i<=j;i++){
const a=generateChunk(i,y,(i-1)*e.chunk);
const n=endlessParams(i);
for(let i=0;i<a.length;i++){
const e=a[i];
if(e.type==='gates'){
s.push({d:e.at,k:0,kind:'gspawn',ev:e,p:n});
s.push({d:e.at+d,k:1,kind:'gpass',ev:e,p:n});
}else if(e.type==='wave'){
s.push({d:e.at,k:0,kind:'wspawn',ev:e,p:n});
s.push({d:N(e,n.v),k:1,kind:'wcontact',ev:e,p:n});
}
}
}
for(let i=2;i<=j+1;i++)s.push({d:(i-1)*e.chunk,k:-1,kind:'boundary',D:i});
s.sort((a,b)=>(a.d-b.d)||(a.k-b.k));
let E=Math.max(u.s0,1);
const a=[];
const H=[];
const R=[];
const F={high:0,keep:0,cap:0};
let k=-1;
const _=new Map();
for(let i=0;i<s.length&&k<0;i++){
const m=s[i];
if(m.kind==='boundary'){
const n=endlessParams(m.D).e;
H.push({D:m.D,C:Math.round(E),E:Math.round(n),ratio:E/n});
continue;
}
const c=m.p;
if(m.kind==='gspawn'){
for(let i=a.length-1;i>=0;i--)if(a[i].at+d<=m.d)a.splice(i,1);
let r=E;
for(let i=0;i<a.length;i++)r=eventWorstCase(a[i],r,c.v);
const t=r;
r=eventWorstCase(m.ev,r,c.v);
const n=endlessGateGuard(m.ev,E,r,c.e,c.v,u.fire,t,c.gainCap);
if(n)F[n]++;
a.push(m.ev);
}else if(m.kind==='gpass'){
const n=eS('max',E,c.v,u.fire);
let o=-Infinity,k='';
for(let i=0;i<m.ev.lanes.length;i++){
const t=laneOutcome(m.ev.lanes[i],E,n);
if(t>o){o=t;k=laneLabel(m.ev.lanes[i]);}
}
R.push(m.ev.lanes.map(laneLabel).join(' | ')+' → '+k);
E=Math.max(1,Math.min(t.generation.maxValue*100,o));
}else if(m.kind==='wspawn'){
const a=Math.max(c.bandMid,Math.min(e.bandMax>0?e.bandMax:c.bandMid,c.bandMid+(e.bandPerD>0?e.bandPerD:0)*c.D));
const t=e.pressure;
const n=endlessPressure(c.D);
const k=$*(E>c.e&&L>0?Math.pow(E/c.e,L):1)*endlessDesignMult(c.D)
*(ec(c.bandMid)/ec(a))*(leakCalib(a)/leakCalib(c.bandMid))
*Math.pow(n,t&&t.hpShare>=0?t.hpShare:1);
const s={};

const o=endlessHpCap(c.e,w,aV);
for(const t in m.ev.hp)s[t]=Math.min(o[t]!==undefined?o[t]:Infinity,Math.max(r.minHp,Math.round(m.ev.hp[t]*k)));


const b=(E>c.e&&e.crowdMax>1?Math.min(e.crowdMax,Math.sqrt(E/c.e)):1);
_.set(m.ev,{hp:s,leak:a,crowd:b});
}else if(m.kind==='wcontact'){
const a=T(m.ev.units,x);
const s=a.bites;
const e=_.get(m.ev);
const t=U(E*w,c.v,m.ev.units,e?e.hp:m.ev.hp,1,null,e?e.leak:c.bandMid);
E-=t*s*(e&&e.crowd>0?e.crowd:1);
if(E<1)k=m.d;
}
}
return{boundaries:H,diedAt:k,gateLabels:R,guards:F};
}





const aJ=[0,0,0];


export function laneLabel(a){
if(!a||typeof a!=='object')return'?';
switch(a.op){
case'+':return`+${a.value} (cap ${a.cap})`;
case'-':return`−${a.value} (flip ${a.flipCap})`;
case'x':return`x${a.value} (step ${a.step}, cap x${a.cap})`;
case'/':return`÷${a.value} (step ${a.step})`;
case'item':return`item ${a.item}`;
case'max':return`MAX ${a.value} (cap ${a.cap})`;
default:return`?${a.op}`;
}
}


function eY(e){
const r=[];
for(let i=0;i<a.length;i++){
const t=a[i];
if((e[t]|0)>0)r.push(`${e[t]} ${t}`);
}
return r.join(' + ');
}


function ak(a,L){
let e=a.length?a[0].e:1;
for(let i=0;i<a.length;i++){if(a[i].at<L-0.5)e=a[i].e;else break;}
return e;
}


function tV(e,t){
if(e.length===0)return 1;
if(t<=e[0].at)return e[0].e;
for(let i=1;i<e.length;i++){
const a=e[i-1],b=e[i];
if(t<=b.at){
if(b.at===a.at)return b.e;
return a.e+(b.e-a.e)*(t-a.at)/(b.at-a.at);
}
}
return e[e.length-1].e;
}

function eB(e,L,r,c){
if(!e||typeof e!=='object'){r.push(`${L}: units missing`);return 0;}
let s=0;
for(const t in e){
if(a.indexOf(t)===-1){r.push(`${L}: unknown zombie type '${t}'`);continue;}
const k=e[t];
if(!Number.isInteger(k)||k<0){r.push(`${L}: units.${t} must be a non-negative integer`);continue;}
if(k>n[t].pool)r.push(`${L}: units.${t} = ${k} exceeds the ${t} pool (${n[t].pool})`);
s+=k;
}
if(s<1)r.push(`${L}: units are empty`);
if(s>n.common.maxLive)r.push(`${L}: ${s} zombies exceed maxLive ${n.common.maxLive}`);
return s;
}

function eW(e,o,L,a,t){
if(e===undefined)return;
if(!e||typeof e!=='object'){a.push(`${L}: hp must be a record`);return;}
for(const k in o){
if((o[k]|0)>0&&!(Number.isFinite(e[k])&&e[k]>=r.minHp))t.push(`${L}: hp.${k} missing or < ${r.minHp}`);
}
}

function aQ(a,L,r,j,U,s){
if(!a||typeof a!=='object'){r.push(`${L}: lane is not an object`);return;}
const k=a.op;
if(k==='item'){
if(typeof a.item!=='string'||y.items.indexOf(a.item)===-1)r.push(`${L}: item lane has an unknown item '${a.item}'`);
return;
}
if(k==='max'){
if(!(a.value>=1&&a.cap>=a.value&&a.step>=1&&a.value<=s))r.push(`${L}: MAX lane needs 1 <= value <= cap, value <= ${s}, step >= 1`);
return;
}
if(k!=='+'&&k!=='-'&&k!=='x'&&k!=='/'){r.push(`${L}: unknown op '${k}'`);return;}
if(!Number.isFinite(a.value)){r.push(`${L}: ${k} lane has no value`);return;}
if(k==='+'||k==='-'){
if(a.value<1)r.push(`${L}: ${k}${a.value} value must be ≥ 1`);
else if(a.value<e.minValue&&!U)j.push(`${L}: ${k}${a.value} below minValue ${e.minValue}`);
if(a.value>s)r.push(`${L}: ${k}${a.value} above maxValue ${s}`);
}
if(k==='+'){
if(!Number.isFinite(a.cap))r.push(`${L}: +${a.value} lane has no cap (mandatory, D19)`);
else if(a.cap<a.value)r.push(`${L}: +${a.value} cap ${a.cap} below its value`);
}else if(k==='-'){
if(!Number.isFinite(a.flipCap))r.push(`${L}: −${a.value} lane has no flipCap (mandatory, D19)`);
else if(a.flipCap<1)r.push(`${L}: −${a.value} flipCap must be ≥ 1`);
}else if(k==='x'){
if(a.value<t.mult.base)r.push(`${L}: x${a.value} multiplier below ${t.mult.base}`);
if(!Number.isFinite(a.cap))r.push(`${L}: x${a.value} lane has no cap (mandatory, D19)`);
else if(a.cap<a.value)r.push(`${L}: x${a.value} cap x${a.cap} below its base`);
if(!(Number.isFinite(a.step)&&a.step>=1))r.push(`${L}: x${a.value} lane needs step ≥ 1 (mandatory, D19)`);
}else{
const e=t.div.ladder;
if(e.indexOf(a.value)===-1||a.value===e[e.length-1])r.push(`${L}: ÷${a.value} is not on the ladder ${e.join('→')}`);
if(!(Number.isFinite(a.cap)&&a.cap>=1))r.push(`${L}: ÷${a.value} lane has no cap (mandatory, D19)`);
if(!(Number.isFinite(a.step)&&a.step>=1))r.push(`${L}: ÷${a.value} lane needs step ≥ 1 (mandatory, D19)`);
}
}

function aZ(t,L,r,j,v){
const n=au[t.layout];
if(n===undefined){r.push(`${L}: unknown layout '${t.layout}'`);return;}
if(!Array.isArray(t.lanes)){r.push(`${L}: lanes missing`);return;}
if(t.lanes.length!==n)r.push(`${L}: layout '${t.layout}' needs ${n} lanes, found ${t.lanes.length}`);
for(let i=0;i<t.lanes.length;i++){
aQ(t.lanes[i],`${L} lane ${i}`,r,j,v,t.toll?g.maxValue:e.maxValue);
const a=t.lanes[i];
if(a&&a.hintOnHit!==undefined&&!I[a.hintOnHit])r.push(`${L} lane ${i}: unknown hintOnHit '${a.hintOnHit}'`);
if(a&&a.hintOnPass!==undefined&&!(a.hintOnPass&&I[a.hintOnPass.id]))r.push(`${L} lane ${i}: unknown hintOnPass`);
if(a&&a.hintIfOtherBetter!==undefined&&!I[a.hintIfOtherBetter])r.push(`${L} lane ${i}: unknown hintIfOtherBetter '${a.hintIfOtherBetter}'`);
}
if(t.hint!==undefined&&!I[t.hint])r.push(`${L}: unknown hint '${t.hint}'`);
if(t.guards!==undefined){
if(!Array.isArray(t.guards)){r.push(`${L}: guards must be an array`);return;}
for(let i=0;i<t.guards.length;i++){
const e=t.guards[i];
const a=`${L} guard ${i}`;
if(!e||!Number.isInteger(e.lane)||e.lane<0||e.lane>=t.lanes.length){r.push(`${a}: lane index out of range`);continue;}
eB(e.units,a,r,j);
eW(e.hp,e.units||{},a,r,j);
}
}
}

function a$(e,a,L,E,r,j,U){
if(!p[e.pattern])r.push(`${a}: unknown pattern '${e.pattern}'`);
else if(!E&&L>0&&p[e.pattern].minLevel!==undefined&&L<p[e.pattern].minLevel){
j.push(`${a}: pattern '${e.pattern}' unlocks at L${p[e.pattern].minLevel}`);
}
const s=eB(e.units,a,r,j);
eW(e.hp,e.units||{},a,r,j);
if(e.hpMult!==undefined&&!(e.hpMult>0))r.push(`${a}: hpMult must be > 0`);
if(e.hint!==undefined&&!I[e.hint])r.push(`${a}: unknown hint '${e.hint}'`);
if(e.hintOnLoss!==undefined&&!I[e.hintOnLoss])r.push(`${a}: unknown hintOnLoss '${e.hintOnLoss}'`);
if(e.x!==undefined&&!(Math.abs(e.x)<=l.roadWidth/2))r.push(`${a}: x off the road`);
if(!E&&!U&&L>0&&e.units){
for(const t in e.units)if((e.units[t]|0)>0&&n[t]&&n[t].unlock>L)j.push(`${a}: ${t} unlocks at L${n[t].unlock}`);
}
return s;
}






function tY(a,v){
const s=[];
for(let i=0;i<a.length;i++){
const e=a[i];
if(!e||!Number.isFinite(e.at))continue;
if((e.type==='wave'||e.type==='runup')&&e.units&&typeof e.units==='object'){
s.push({a:e.at,b:N(e,v),units:e.units,tag:`${e.type} @${e.at}`});
}else if(e.type==='gates'&&Array.isArray(e.guards)){
for(let i=0;i<e.guards.length;i++){
const t=e.guards[i];
if(t&&t.units&&typeof t.units==='object')s.push({a:e.at,b:eI(e.at,t.units,v),units:t.units,tag:`guards @${e.at}`});
}
}
}
return s;
}





export function endlessPoolPeaks(z,v,e){
const t=tY(z,v);
const r=e.per||(e.per=[0,0,0,0,0]);
for(let k=0;k<a.length;k++)r[k]=0;
e.total=0;
for(let i=0;i<t.length;i++){
let s=0;
const L=t[i].a;
for(let k=0;k<a.length;k++){
let o=0;
for(let i=0;i<t.length;i++){const e=t[i];if(e.a<=L&&e.b>=L)o+=e.units[a[k]]|0;}
if(o>r[k])r[k]=o;
s+=o;
}
if(s>e.total)e.total=s;
}
return e;
}

function a_(z,v,r,c){
const e=tY(z,v);
for(let i=0;i<e.length;i++){
let s=0;
const R=[0,0,0,0,0];
const t=e[i].a;
for(let i=0;i<e.length;i++){
const m=e[i];
if(m.a>t||m.b<t)continue;
for(let k=0;k<a.length;k++){const e=m.units[a[k]]|0;R[k]+=e;s+=e;}
}
for(let k=0;k<a.length;k++){
if(R[k]>n[a[k]].pool){r.push(`${e[i].tag}: ${R[k]} ${a[k]}s alive at once exceed the pool (${n[a[k]].pool})`);return;}
}
if(s>n.common.maxLive){r.push(`${e[i].tag}: ${s} zombies alive at once exceed maxLive ${n.common.maxLive}`);return;}
}
}










export function validateLevel(e){
const n=ev(e);
for(;;){const r=n.next();if(r.done)return r.value;}
}


function*ev(m){
const r=[],j=[],Q=[];
const o={ok:false,errors:r,warnings:j,trace:Q,cautiousFinal:0,greedyFinal:0,designFinal:0,designMode:'cautious',declaredFinal:0,maxLines:[],gates:[],waves:[]};
if(!m||typeof m!=='object'){r.push('script is not an object');return o;}
const E=m.endless===true;
const L=Number.isFinite(m.id)?Math.floor(m.id):0;
const w=m.length,C=m.roadSpeed,s=m.eBoss;
if(!(w>0))r.push('length must be > 0');
if(!(C>0))r.push('roadSpeed must be > 0');
if(!(s>0))r.push('eBoss must be > 0');
if(!Number.isFinite(m.seed))j.push('seed is missing');
if(typeof m.name!=='string')j.push('name is missing');

const $=!E&&m.run&&typeof m.run==='object'?m.run:null;
const c=$?runCurve(Math.max(1,L||1),$):curve(Math.max(1,L||1));

const U=!E&&m.line!=='greedy'&&!!i.authored[L];

if(!E&&!U&&!$&&L>=1&&eBossOf(L)!==c.eBoss)r.push(`eBossOf(${L}) = ${eBossOf(L)} differs from curve(${L}).eBoss = ${c.eBoss}`);


if(!Array.isArray(m.expected)||m.expected.length===0)r.push('expected[] is empty');
else{
for(let i=0;i<m.expected.length;i++){
const e=m.expected[i];
if(!e||!Number.isFinite(e.at)||!Number.isFinite(e.e)){r.push(`expected[${i}] is malformed`);continue;}
if(e.e<1)r.push(`expected[${i}].e must be ≥ 1`);
if(i>0&&m.expected[i-1]&&e.at<m.expected[i-1].at)r.push(`expected[${i}] is out of order`);
if(i>0&&m.expected[i-1]&&e.at===m.expected[i-1].at)j.push(`expected[${i}] duplicates the previous distance`);
}
}
if(!Array.isArray(m.events)){r.push('events[] is missing');return o;}
const z=m.events;


let P=0,u=-1,Z=-1,G=-1;
const H=[];
const R=[];
for(let k=0;k<z.length;k++){
const e=z[k];
const a=`event ${k}`+(e&&typeof e==='object'?` (${e.type} @${e.at})`:'');
if(!e||typeof e!=='object'){r.push(`${a}: not an object`);continue;}
if(!Number.isFinite(e.at)||e.at<0)r.push(`${a}: invalid at`);
if(k>0&&z[k-1]&&Number.isFinite(z[k-1].at)&&e.at<z[k-1].at)r.push(`${a}: events are not sorted by at`);
if(!E&&Number.isFinite(e.at)&&w>0&&e.at>w)r.push(`${a}: at beyond the level length ${w}`);
switch(e.type){
case'gates':
aZ(e,a,r,j,U);
H.push({ev:e,arrival:e.at+d,idx:k});
break;
case'wave':
a$(e,a,L,E,r,j,U);
R.push(e);
break;
case'crate':
if(y.items.indexOf(e.item)===-1)r.push(`${a}: unknown item '${e.item}'`);
if(!(Math.abs(e.x)<=l.roadWidth/2))r.push(`${a}: x off the road`);
break;
case'coins':
if(!(Math.abs(e.x)<=l.roadWidth/2))r.push(`${a}: x off the road`);
if(e.count!==undefined&&!(Number.isInteger(e.count)&&e.count>=1&&e.count<=y.coinPool))r.push(`${a}: count must be 1..${y.coinPool}`);
break;
case'hint':
if(!I[e.id])r.push(`${a}: unknown hint '${e.id}'`);
break;
case'runup':{
const t=eB(e.units,a,r,j);
if(e.units)for(const k in e.units)if((e.units[k]|0)>0&&k!=='walker'&&k!=='runner')j.push(`${a}: run-up hordes are walkers and runners only (${k})`);
const s=Math.max(i.curve.runup.cap,E?0:c.runup);
if(t>s)j.push(`${a}: run-up has ${t} zombies (cap ${s})`);
if(e.bursts!==undefined&&!(Number.isInteger(e.bursts)&&e.bursts>=1))r.push(`${a}: bursts must be ≥ 1`);
if(e.burstGap!==undefined&&!(e.burstGap>0))r.push(`${a}: burstGap must be > 0`);
if(e.pattern!==undefined&&!p[e.pattern])r.push(`${a}: unknown pattern '${e.pattern}'`);
eW(e.hp,e.units||{},a,r,j);
Z=e.at;G=k;
break;
}
case'boss':
if(!f.archetypes[e.archetype])r.push(`${a}: unknown archetype '${e.archetype}'`);
if(!(e.hp>0))r.push(`${a}: boss hp must be > 0`);
if(typeof e.id!=='string')r.push(`${a}: boss id must be a string`);
if(e.minionHp!==undefined&&(!e.minionHp||typeof e.minionHp!=='object'))r.push(`${a}: minionHp must be a record`);
if(!e.mini){P++;u=e.at;}
break;
default:
r.push(`${a}: unknown event type '${e.type}'`);
}
}


if(!E&&L>0&&e.newFeature){
const a=e.newFeature;
let o=false,s=false,n=false;
for(let i=0;i<z.length;i++){
const e=z[i];
if(!e||e.type!=='gates'||!Array.isArray(e.lanes))continue;
if(e.layout==='triple')s=true;
for(let i=0;i<e.lanes.length;i++){
const a=e.lanes[i];
if(a&&a.op==='x'&&a.value===t.mult.base+1)o=true;
if(a&&a.op==='/'&&a.value===t.div.ladder[0])n=true;
}
}
if(L===a.mult3&&!o)r.push(`L${L} introduces x${t.mult.base+1} gates but has no x${t.mult.base+1} lane`);
if(L===a.triple&&!s)r.push(`L${L} introduces triple gates but has no triple event`);
if(L===a.div3&&!n)r.push(`L${L} introduces ÷${t.div.ladder[0]} gates but has no ÷${t.div.ladder[0]} lane`);
}


if(!E){
if(P!==1)r.push(`expected exactly one boss event, found ${P}`);
else{
if(u!==w)j.push(`boss spawns at ${u}, level length is ${w}`);
for(let i=0;i<z.length;i++){
const e=z[i];
if(!e||!Number.isFinite(e.at))continue;
if((e.type==='gates'||e.type==='wave'||e.type==='crate'||e.type==='coins')&&e.at>=u)r.push(`event ${i} (${e.type} @${e.at}) spawns at/after the boss`);
if(e.type==='runup'&&e.at>=u)r.push(`run-up @${e.at} is not before the boss @${u}`);
}
const e=z.find(e=>e&&e.type==='boss'&&!e.mini);
if(e&&e.archetype!==c.bossId)j.push(`boss archetype '${e.archetype}' differs from the rotation ('${c.bossId}')`);
if(e&&e.hp!==c.bossHp)j.push(`boss hp ${e.hp} differs from the curve (${c.bossHp})`);
}
if(G===-1)j.push('no runup event');
if(s>0&&c.eBoss!==s)j.push(`eBoss ${s} differs from the curve (${c.eBoss})`);
}



if(C>0)a_(z,C,r,j);


H.sort((a,b)=>a.arrival-b.arrival);
const Y=-l.gateArmZ;
for(let i=1;i<H.length;i++){
const a=H[i].arrival-H[i-1].arrival;
if(a<Y)r.push(`gate events ${H[i-1].idx} and ${H[i].idx} arrive ${Math.round(a)} m apart (< armed window ${Y} m)`);
}
if(!E&&C>0){

for(let i=0;i+1<H.length;i++){
const a=H[i].arrival,n=H[i+1].arrival;
let s=0;
for(let i=0;i<R.length;i++){
const e=R[i];
if(!e.units)continue;
const k=T(e.units,x);
if(k.n<=1)continue;
const L=N(e,C);
if(L>a&&L<=n)s++;
}
if(s>1)j.push(`${s} waves make contact between gate events ${H[i].idx} and ${H[i+1].idx} (GDD §1: one wave per gate)`);
}
if(R.length>0){
const e=R[0];
let o=true;
if(e.units)for(const k in e.units)if(k!=='walker'&&(e.units[k]|0)>0)o=false;
if(!o||e.pattern!==n.common.firstWavePattern)j.push(`first wave should be walkers only in a '${n.common.firstWavePattern}'`);
if(k.newestTypeInLastWave&&L>=2){
let e=null;
for(let i=R.length-1;i>=0;i--){
const k=T(R[i].units||{},x);
if(k.n>1&&(Z<0||R[i].at<Z)){e=R[i];break;}
}
if(e&&(e.units[c.newest]|0)===0)j.push(`last wave lacks the level's newest type (${c.newest})`);
}
}
}


if(!E&&r.length===0){
yield 0;
const F=O(z,C);
const E=m.expected[0].e;
const p={v:C,bandMid:c.bandMid,E0:E,len:w,waveModel:m.line==='greedy',calibL:m.line==='greedy'?levelCalib(L):0};


const n=m.line==='greedy'?'greedy':'cautious';
const i=q(F,U?{v:C,bandMid:c.bandMid,E0:E,len:w,waveModel:false,declared:m.expected}:p,n==='greedy'?'weak':'cautious',null);
yield 1;
const b=q(F,p,'greedy',null);
yield 2;
const H=n==='greedy'?b:i;
o.designMode=n;
o.cautiousFinal=i.final;
o.cautiousRows=i.rows;

const R=tV(m.expected,u>=0?u:w);
o.declaredFinal=R;
const G=R/s;
if(G<1-V||(G>1+V&&n==='cautious')){
r.push(`declared E-trace (script.expected) ends at ${Math.round(R)} = ${Math.round(G*100)} % of E_boss ${s} (window ±${Math.round(V*100)} %)`);
}
o.greedyFinal=b.final;

const f=U?R:H.final;
o.designFinal=f;
const W=f/s;


if(W<1-V||(W>1+V&&n==='cautious')){
r.push(`${n} (design) E-trace ends at ${Math.round(f)} = ${Math.round(W*100)} % of E_boss ${s} (window ±${Math.round(V*100)} %)`);
}else if(W>1+V){
j.push(`${n} (design) E-trace ends at ${Math.round(H.final)} = ${Math.round(W*100)} % of E_boss ${s} (above the ±${Math.round(V*100)} % window; the full-intake line is the ceiling)`);
}


if(n!=='cautious'&&i.final<eX*s){

const e=`weak-shooter line (0.3·H) ends at ${Math.round(i.final)} = ${Math.round(i.final/s*100)} % of E_boss ${s} (below ${Math.round(eX*100)} %)`;
if(i.final<tK*s)r.push(e);
else j.push(e);
o.weakLow=true;
}
const D=tC(c),I=D?g.evFraction:e.evFraction;
if(D){
const V=tL(g.weakCap,L);
o.weakEx=i.final/s-V;
o.weakWin=bossOutcome(L,i.final,s,shopOf(K(L)),c).win;
if(o.weakEx>0||o.weakWin)j.push(`weak-shooter line (0.3·H) ends at ${Math.round(i.final/s*100)} % of E_boss (soft limit ${Math.round(V*100)} %${o.weakWin?', a model win':''})`);
}
if(b.final<I*s){
r.push(`Σ EV: the greedy line ends at ${Math.round(b.final)} < ${I}·E_boss (${Math.round(I*s)})`);
}

o.maxLines=[];
for(let k=0;k<tn.length;k++){
const a=tn[k];
const m=B(a.rank);
const b=B(0);
const i={v:C,bandMid:c.bandMid,E0:Math.max(E,m.s0),len:w,waveModel:p.waveModel,calibL:p.calibL,fire:m.fire,dpsMult:(m.fire*m.dmg)/(b.fire*b.dmg)};
const H=q(F,i,'max',null);
yield 3;
o.maxLines.push({id:a.id,final:H.final,ratio:H.final/s,limit:a.maxRatio,rows:H.rows});
if(L>=2&&H.final>a.maxRatio*s){
r.push(`full-intake greedy line (${a.id}) reaches the boss with ${Math.round(H.final)} = ${Math.round(H.final/s*100)} % of E_boss ${s} (limit ${Math.round(a.maxRatio*100)} %)`);
}

for(let i=0;i<H.rows.length;i++){
const e=H.rows[i];
if(e.kind!=='gate')continue;
const t=e.ev.lanes[e.lane];
if(t&&t.op==='/'&&e.eAfter>e.eBefore+0.5){
r.push(`gate @${e.ev.at}: the full-intake line (${a.id}) gains on ÷${t.value} (step ${t.step}): ${Math.round(e.eBefore)} → ${Math.round(e.eAfter)}`);
}
}
}


if(!U&&L>=2&&e.noSteerMax>0){
const m=B(0);
const i={v:C,bandMid:c.bandMid,E0:Math.max(E,m.s0),len:w,waveModel:p.waveModel,calibL:p.calibL,fire:m.fire,dpsMult:1};
const t=e.fixedLines&&e.fixedLines.shops&&L>=e.fixedLines.fromLevel?fixedCheck(L,z,C,c,E,w,p.waveModel,p.calibL,$):null;
yield 4;
const n=t?null:(e.fixedLines?fixedLines(z,C,i):null);
const H=t?{final:t.max}:n?{final:n.max}:q(F,i,'nosteer',null);
o.noSteerFinal=H.final;
o.fixed=t||n;
o.fixedLimit=t?t.limitFrac:e.noSteerMax;
if(t){o.fixedExcess=t.excess;o.fixedWin=t.win;o.fixedExcessSum=t.excessSum;o.fixedWinCount=t.winCount;}
if(t?t.excess>0:H.final>e.noSteerMax*s){
o.noSteerHigh=true;
j.push(`no-steer line (centre lane, full intake) reaches the boss with ${Math.round(H.final)} = ${Math.round(H.final/s*100)} % of E_boss ${s} (limit ${Math.round((t?t.limitFrac:e.noSteerMax)*100)} %${t?` at shop ${t.shops.map((q)=>q.ranks.join("")).join("/")}${t.win?", a fixed line CLEARS the boss in the model":""}`:""}: steering must matter)`);
}
}
let k=0,Z=0;
for(let i=0;i<H.samples.length;i++){
const e=H.samples[i];
const R=tV(m.expected,e.at);
const t=Math.abs(R/Math.max(1,e.e)-1);
if(t>V){k++;if(t>Z)Z=t;}
}
if(k>0&&!U)j.push(`script.expected deviates from the re-simulated ${n} line at ${k} sample(s) (worst ${Math.round(Z*100)} %)`);



let P=0,x=0;
for(let i=0;i<H.rows.length;i++){
const e=H.rows[i];
if(e.kind!=='gate'||!e.ev.lanes||e.ev.lanes.length<2||e.ev.toll)continue;
ed({lanes:e.ev.lanes,guards:null},e.eBefore,ex*e.H,c.bandMid,'face',v);

let E=-Infinity,o=-Infinity;
for(let i=0;i<e.ev.lanes.length;i++){
const r=e.ev.lanes[i];
const a=r.op==='item'?e.eBefore*er.mult+er.add:laneOutcome(r,e.eBefore,0);
if(i===v.idx)o=a;
else if(a>E)E=a;
}
if(o-E<0.5)continue;
const u=l.laneCenters[e.ev.layout]||l.laneCenters.pair;
const r=u[h(v.idx,0,u.length-1)];
if(r<-0.01)P++;
else if(r>0.01)x++;
}
o.sides={left:P,right:x};




const y=!U&&L>=2&&L<=M.length?M[L-1]:null;
if(y){
const a=H.rows.filter((e)=>e.kind==='gate');
let o=false,s='not delivered';
for(let i=0;i<a.length&&!o;i++){
const t=a[i].ev.lanes[a[i].lane];
if(t&&t.op==='item'&&t.item===y)o=true;
else if(a[i].ev.lanes.some((t)=>t.op==='item'&&t.item===y))s=`item lane @${a[i].ev.at} not taken`;
}
for(let i=0;i<z.length&&!o;i++){
const e=z[i];
if(e.type!=='crate'||e.item!==y)continue;
const c=e.at+d;
let t=null,k=null;
for(let i=0;i<a.length;i++){if(a[i].d>=c){t=a[i];break;}k=a[i];}
if(t&&t.d-c>-l.gateArmZ+A&&k)t=k;
if(!t)t=a[a.length-1];
if(!t)break;
const u=l.laneCenters[t.ev.layout]||l.laneCenters.pair;
const r=u[h(t.lane,0,u.length-1)];
const n=(r>0.5&&e.x>0.5)||(r<-0.5&&e.x<-0.5)||(Math.abs(r)<=0.5&&Math.abs(e.x)<=0.5);
if(n)o=true;
else s=`crate @${e.at} at x ${e.x} vs the design lane x ${r}`;
}
if(!o)r.push(`guaranteed special ${y} is not collected by the design line (${s})`);
}
const Y=P+x;
if(Y>=2&&(P<0.4*Y-1||P>0.6*Y+1)){
r.push(`better option of pairs / triples on the left ${P} of ${Y} times (GDD §1 alternation: 40–60 % ±1 event)`);
}

let X=false;
for(let i=0;i<H.rows.length;i++){
const m=H.rows[i];
const l=m.ev;
if(m.kind==='gate'){
const R=[];
let s=0,n=false,A=null,$=null;
for(let i=0;i<l.lanes.length;i++){
const a=l.lanes[i];
R.push(laneLabel(a));
if(el(a))s++;
if(a.op==='/')n=true;
if(a.op==='+'&&A===null)A=a;
if(a.op==='x'&&$===null)$=a;
if(el(a)&&m.eBefore<e.noRedBelowE)j.push(`gate @${l.at}: red lane while E = ${Math.round(m.eBefore)} < ${e.noRedBelowE}`);
if(a.op==='-'&&a.value>=m.eBefore&&l.lanes.length>1)j.push(`gate @${l.at}: −${a.value} ≥ E ${Math.round(m.eBefore)} would reduce the squad to 1`);

if((a.op==='x'||a.op==='/')&&a.step>m.H/t.hits.fraction)r.push(`gate @${l.at}: ${a.op}${a.value} step ${a.step} exceeds the ${Math.round(m.H/t.hits.fraction)} hits a full squad can land (no step reachable in the window)`);
}
const a=`gate @${l.at} (${l.layout} ${R.join(' | ')})`;
if(s>=2&&L<e.rules.twoRedsFrom&&!(L>=e.rules.lesserEvilFrom&&n))j.push(`${a}: two red lanes before L${e.rules.twoRedsFrom}`);
if(n&&L<=e.rules.noDivLevels&&m.d<e.rules.noDivBeforeM)j.push(`${a}: ÷ gate in the first ${e.rules.noDivBeforeM} m of L1–${e.rules.noDivLevels}`);
if(A&&$&&l.layout==='pair'&&!U){

const k=A.value;
const t=(Math.abs(k)<30?1:Math.abs(k)<100?5:10)/2;
const i=Math.max(1,m.eBefore);
const R=k/($.value-1);
const c=h(i*($.value-1),k-t,k+t)/($.value-1);
const s=Math.abs(c/i-1);
if(s>e.rules.breakevenBand)j.push(`${a}: breakeven ${Math.round(R)} is ${Math.round(s*100)} % off E ${Math.round(m.eBefore)} (band ±${Math.round(e.rules.breakevenBand*100)} %)`);
}
if(s>0&&!X)X=true;
const u=l.guards?` guards[${l.guards.map(l=>`lane ${l.lane}: ${eY(l.units)}`).join('; ')}]`:'';
Q.push({at:m.d,e:Math.round(m.eAfter),note:`gate ${l.layout} ${R.join(' | ')} → lane ${m.lane} (hits ${Math.round(m.hits)}): ${Math.round(m.eBefore)} → ${Math.round(m.eAfter)}${u}`});
o.gates.push({at:l.at,arrival:m.d,layout:l.layout,lanes:l.lanes,labels:R,eBefore:m.eBefore,eAfter:m.eAfter,lane:m.lane,H:m.H,guards:l.guards||null,hint:l.hint||null});
}else if(m.kind==='wave'||m.kind==='runup'){
const e=c.band;

const t=av(m.eBefore,C,l.units,l.hp,l.hpMult,m.wc,c.bandMid);
const E=m.leak+t>=e[0]-0.005&&m.leak-t<=e[1]+0.005;
if(!E&&m.n>1)j.push(`${m.kind} @${l.at} (${eY(l.units)}): expected leak ${Math.round(m.leak*1000)/10} % outside the band ${Math.round(e[0]*100)}–${Math.round(e[1]*100)} % at E ${Math.round(m.eBefore)}`);
const n=l.hp?` hp ${a.filter(k=>(l.units[k]|0)>0).map(L=>`${L} ${l.hp[L]}`).join(', ')}`:' hp solved live';
Q.push({at:m.d,e:Math.round(m.eAfter),note:`${m.kind} ${l.pattern} ${eY(l.units)}${n} leak ${Math.round(m.leak*1000)/10} % bites ${Math.round(m.bites*10)/10}: ${Math.round(m.eBefore)} → ${Math.round(m.eAfter)}`});
o.waves.push({kind:m.kind,at:l.at,contact:m.d,pattern:l.pattern,units:l.units,hp:l.hp||null,eBefore:m.eBefore,eAfter:m.eAfter,leak:m.leak,bites:m.bites,n:m.n,hint:l.hint||null});
}else if(m.kind==='boss'){
Q.push({at:m.d,e:Math.round(m.eAfter),note:`boss ${l.archetype} hp ${l.hp}${l.mini?' (mini)':''}: E ${Math.round(m.eAfter)} vs E_boss ${s} (${Math.round(m.eAfter/s*100)} %)`});
}
}
}

o.ok=r.length===0;
return o;
}
