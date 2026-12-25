/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */







import{mulberry32,clamp,round5 as m,shopComp}from'./util.js';
import{CHASE_GEN,CHASE,OBSTACLES,LEVEL_TYPES,LEVELS,WORLD as r,SQUAD as e,UPGRADES,FIRE,LEAK_MODEL as t,WEAPONS,eBossOf,expectedRanksOf as R}from'./data.js';

const j=CHASE_GEN;
const n=-r.spawnZ;
const s=1/20;
const b={nosteer:0,fixL:-r.steerRange,fixR:r.steerRange};
const l=[10,10,10,10,10];


function d(e,d){
if(d<=e[0][0])return e[0][1];
for(let i=1;i<e.length;i++)if(d<=e[i][0])return e[i-1][1]+(e[i][1]-e[i-1][1])*(d-e[i-1][0])/(e[i][0]-e[i-1][0]);
return e[e.length-1][1];
}

function v(e,d){
let r=e[0][1];
for(let i=1;i<e.length&&e[i][0]<=d;i++)r=e[i][1];
return r;
}

let a=null;

export function halfWidthOf(d){
if(!a){
const s=e.slotSpacing,c=e.rowPitch,l=e.rowOffset,k=e.halfWidthCap,b=e.ellipseZ,d=e.slotCapacity;
const C=Math.ceil(k/s)+1,o=Math.ceil(d/(2*C)/2)+6,r=[];
for(let i=-o;i<=o;i++){
const e=i*c,h=(Math.abs(i)%2)===1;
for(let i=-C;i<=C;i++){
const C=i*s+(h?l:0);
if(Math.abs(C)<=k+1e-6)r.push([C,e,Math.round(Math.sqrt(C*C+(e/b)*(e/b))*1e6)/1e6]);
}
}
r.sort((a,b)=>(a[2]-b[2])||(a[1]-b[1])||(Math.abs(a[0])-Math.abs(b[0]))||(a[0]-b[0]));
a=new Float32Array(d+1);
for(let i=1;i<=d;i++)a[i]=Math.max(a[i-1],Math.abs(r[i-1][0]));
}
return a[d<0?0:(d>e.slotCapacity?e.slotCapacity:d|0)];
}


export function wreckOverlap(i,g,n){
const e=OBSTACLES.kinds[i];
if(!e)return 0;
const b=g-n,l=g+n;
let o=0;
for(let i=0;i<e.spans.length;i++){
const a=e.spans[i],C=b>a[0]?b:a[0],d=l<a[1]?l:a[1];
if(d>C)o+=d-C;
}
return l-b>1e-6?clamp(o/(l-b),0,1):(o>0?1:0);
}



export function shopFactor(e,o,v,a){
if(!(e>0)||!(o>0))return 1;
const C=(e/o)*shopComp(o,o,v,a)/shopComp(e,o,v,a);
return e>o?C*Math.pow(o/e,j.countComp):C;
}

function w(e){return(UPGRADES.fireRate.effect(e[1])/FIRE.rateBase)*UPGRADES.damage.effect(e[2]);}






export function chaseSpec(i,g,n){
const e=n||{};
const s=m(j.eFrac*eBossOf(i)),k=m(j.runFrac*eBossOf(i));
const b=LEVELS.curve.len,o=LEVELS.curve.runPhase;
const C=Math.max(4,Math.round((j.lenFrac*Math.min(b.cap,b.base+b.per*(i-1))-o.lenBase)/o.lenPerGate)+1);
const r={gates:C,eEnd:m(j.eEndK*k),ref:k,fixed:{lim:j.fixed.lim,win:j.fixed.win,shops:['expected','max'],from:1,repairFrom:999}};
const a=v(j.lanes,i);
const l={
L:i,seed:g>>>0,debut:e.debut!=null?!!e.debut:i===LEVEL_TYPES.chase.debut,eTarget:s,eRun:k,
pExp:w(R(i)),profileExp:t.profileExpByLevel?d(t.profileExpByLevel,i):t.profileExp,
surplusExp:t.surplusExp,c0:d(j.c0,i),amp:d(j.amp,i),pd:d(j.pd,i),
holdM:d(j.dropM,i),holdS:0,biteK:Math.min(j.biteCap,1+Math.max(0,i-LEVEL_TYPES.chase.debut)/j.biteL),
sprints:a[0],planks:a[1],wrecksPer:v(j.wrecks,i),rubble:i>=j.rubbleFrom,
sprintBase:i>=j.sprint.lateFrom?j.sprint.baseLate:j.sprint.base,
breachM:j.breachM,startM:0,doorsM:0,v:0,surges:[],ref:null,wrecks:0,design:null,idle:null,
};
return{run:r,chase:l,eTarget:s};
}






export function gapState(){
return{g:0.5,push:0.5,si:0,surgeT:0.5,surgeAmp:0.5,sprintLeft:0.5,sprintRate:0.5,stumbleT:0.5,stumbleRate:0.5,barT:0.5,
charges:0,cool:0.5,lossAcc:0.5,caughtS:0.5,everCaught:false,splintered:false,surged:false};
}


export function gapReset(e,t,n){
e.g=j.g0;e.push=0;e.si=0;e.surgeT=0;e.surgeAmp=0;e.sprintLeft=0;e.sprintRate=0;e.stumbleT=0;e.stumbleRate=0;
e.barT=0;e.charges=n>0?Math.min(j.maxCharges,n|0):0;e.cool=0;e.lossAcc=0;e.caughtS=0;
e.everCaught=false;e.splintered=false;e.surged=false;
while(e.si<t.surges.length&&t.surges[e.si].d<t.startM)e.si++;
return e;
}


export function gapSprint(e,n){
e.sprintLeft+=n>0?n:0;
e.sprintRate=e.sprintLeft/j.sprint.deliverS;
}


export function gapTrip(e,o,v,a){
if(!(o>0))return 0;
e.stumbleT=j.stumble.s;e.stumbleRate=j.stumble.k*v*o;
return a>0?Math.max(1,Math.round(j.stumble.crush*o*a)):0;
}


export function gapDrop(e,d){
if(e.charges<=0||e.cool>0||e.barT>0)return false;
e.charges--;e.cool=j.dropCooldownS;e.barT=d.holdS;
return true;
}






export function gapStep(e,t,b,n){
e.splintered=false;e.surged=false;
while(e.si<t.surges.length&&b.d>=t.surges[e.si].d){e.surgeT=j.ampS;e.surgeAmp=t.surges[e.si].amp;e.si++;e.surged=true;}
const a=e.surgeT>0?e.surgeAmp:0;
if(e.surgeT>0)e.surgeT-=n;
if(e.cool>0)e.cool-=n;
let d=e.g;
if(e.barT>0){
e.push=0;
d+=b.v*n;
e.barT-=n;
if(e.barT<=0){e.barT=0;e.splintered=true;}
}else{
const i=b.C/(b.ed>1?b.ed:1);
const s=e.push=t.pd*t.c0*Math.pow(i,i<1?j.pushExp[0]:j.pushExp[1])*b.sf*b.w;
d+=(s-t.c0-a-(d>j.gRest?j.kRb*(d-j.gRest):0))*n;
}
if(e.sprintLeft>0){
const s=e.sprintRate*n<e.sprintLeft?e.sprintRate*n:e.sprintLeft;
d+=s;e.sprintLeft-=s;
}
if(e.stumbleT>0){d-=e.stumbleRate*n;e.stumbleT-=n;}
d=d<0?0:(d>j.gMax?j.gMax:d);
e.g=d;
let i=0;
if(d<=0){i=(j.bite[0]+j.bite[1]*b.C)*t.biteK;e.caughtS+=n;e.everCaught=true;}
else if(d<j.danger)i=j.claw[0]+j.claw[1]*b.C;
if(i<=0||b.C<=0)return 0;
e.lossAcc+=i*n;
const r=Math.floor(e.lossAcc);
e.lossAcc-=r;
return r;
}


export function designAt(e,d){
if(!e||e.length===0)return 1;
if(d<=e[0].at)return e[0].e;
for(let i=1;i<e.length;i++){
const a=e[i];
if(d<=a.at){const b=e[i-1];return a.at>b.at?b.e+(a.e-b.e)*(d-b.at)/(a.at-b.at):a.e;}
}
return e[e.length-1].e;
}






function u(e,i,l,t){
const b=e[i];
const C=Math.max(4,b.op==='+'?(b.cap|0)-(b.value|0):(b.op==='-'?(b.value|0)+(b.flipCap|0):b.step|0));
if(l==='sprint'){const l=t.sprintBase;e[i]={op:'sprint',value:l,cap:l*j.sprint.maxMult,step:Math.max(2,Math.round(C/(l*(j.sprint.maxMult-1)))),was:b};}
else e[i]={op:'wall',value:j.wall.value,cap:j.wall.max,step:Math.max(4,Math.round(C)),was:b};
}


function L(e,R){
const b=e.v,k=e.startM,s=e.doorsM-j.lastSurgeM,r=[];
const a=v(j.surgeGap,e.L),d=v(j.surgeJitter,e.L),t=j.double;
const l=e.L>=t.lateFrom?t.lateChance:t.chance;
for(let i=j.surgeFirstS,o=0;k+b*(i+a*0.5)<s;i+=a+(R()*2-1)*d,o++){
r.push({d:k+b*i,amp:e.amp});
if(!e.debut&&o>=1&&e.L>=t.from&&R()<l)r.push({d:k+b*(i+t.lagS),amp:e.amp*t.amp});
}
r.push({d:s,amp:e.amp});
r.sort((a,b)=>a.d-b.d);
return r;
}



function o(t,v,k,R){
const r=[],b=[],c=new Map();
for(const e of k)if(e.kind==='gate')c.set(e.ev,e.lane);
for(const e of v){
if(e.kind!=='gate')continue;
const s=e.ev,d=s.at+n;
if(d<t.breachM+25||d>t.doorsM-j.lastSurgeM+30||s.lanes.length<2)continue;
const a=[];
for(let i=0;i<s.lanes.length;i++){const l=s.lanes[i].op;if(i!==e.lane&&i!==c.get(s)&&l!=='item'&&l!=='sprint'&&l!=='wall')a.push(i);}

const l=s.lanes[e.lane].op;
if(a.length)(l==='-'||l==='/'?b:r).push({ev:s,opts:a});
}
const l=t.sprints+t.planks,a=r.slice();
for(let i=0,o=Math.min(b.length,l-r.length);i<o;i++)a.push(b[Math.floor((i+0.5)*b.length/o)]);
a.sort((a,b)=>a.ev.at-b.ev.at);
const C=Math.min(a.length,l);
if(C<=0)return;
const s=[];
for(let i=0;i<l;i++)s.push(i<t.sprints?'sprint':'wall');
for(let k=s.length-1;k>1;k--){const i=1+Math.floor(R()*k);const a=s[k];s[k]=s[i];s[i]=a;}
const e=a.length/C,h=R()*e;
for(let i=0;i<C;i++){
const b=a[Math.min(a.length-1,Math.floor(h+i*e))];
u(b.ev.lanes,b.ev.lanes.length===3&&b.opts.indexOf(1)>=0?1:b.opts[Math.floor(R()*b.opts.length)],s[i],t);
}
}


function p(i,t){
const a=[];
for(const e of i.events)if(e.type==='gates')a.push(e.at+n);
a.sort((a,b)=>a-b);
const l=t.breachM+j.quietM,s=t.doorsM-j.doorsClearM,r=[];
for(let i=0;i<a.length;i++){
const C=Math.max(a[i]+30,l),o=Math.min(i+1<a.length?a[i+1]-30:s,s);
if(o-C>=4)r.push([C,o]);
}
return r;
}



function y(i,j,R){
const a=[];
for(const e of i.events)if(e.type==='crate')a.push(e.at+n);
const e=p(i,j),o=Math.round(j.wrecksPer*e.length);
const s=j.rubble?['carL','carR','narrows','carL','carR','rubble']:['carL','carR','narrows'];
for(let k=s.length-1;k>0;k--){const i=Math.floor(R()*(k+1));const a=s[k];s[k]=s[i];s[i]=a;}
const b=new Int32Array(e.length),C=Math.min(o,e.length),h=Math.floor(R()*e.length);
for(let i=0;i<C;i++)b[Math.floor(h+i*e.length/Math.max(1,C))%e.length]++;
for(let i=C;i<o;i++)b[(h+2*i)%e.length]++;
const r=[];
for(let i=0,o=0;i<e.length;i++){
const[t,m]=e[i],C=Math.min(b[i],2);
for(let i=0;i<C;i++){
let e=C===1?t+(m-t)*(0.3+0.4*R()):(i===0?t+2:m-2);
for(let i=0;i<a.length;i++)if(Math.abs(a[i]-e)<8)e=a[i]+(e<a[i]?-8:8);
let d=s[o++%s.length];
const l=i===1?r[r.length-1].kind:'';
if(l==='carL'||l==='carR')d=l==='carL'?'carR':'carL';
r.push({type:'wreck',at:Math.round(clamp(e,t,m)-n),kind:d});
}
}
return r;
}









export function simulateLine(t,v,i){
const e=gapReset(gapState(),t,i.charges),a=[];
const g=(e)=>(e&&e.indexOf('weapon.')===0&&WEAPONS[e.slice(7)]?CHASE.rear[e]||1:0);
if(i.rows){
for(const e of i.rows){
if(e.kind!=='gate')continue;
const b=e.ev.lanes[e.lane],C=e.ev.at+n;
if(b.op==='sprint'||b.op==='wall')a.push([C,b.op==='sprint'?0:1,b.cap]);
else if(i.fire&&b.op==='item'&&g(b.item))a.push([C,3,g(b.item)]);
}
}
for(const e of v.events){
if(e.type==='wreck'&&i.mode!=='design')a.push([e.at+n,2,e.kind]);
else if(i.fire&&e.type==='crate'&&g(e.item))a.push([e.at+n,3,g(e.item)]);
}
a.sort((a,b)=>a[0]-b[0]);
const l=t.v,m=b[i.mode]||0,c=i.samples;
const r={C:0,ed:1,sf:shopFactor(i.shopP,t.pExp,t.profileExp,t.surplusExp),w:1,v:l,d:0};
let d=0,x=0,o=0,u=1,h=e.g,p=-1,k=0,w=0,y=0;
for(let n=t.startM;n<t.doorsM;n+=l*s){
while(x<a.length&&a[x][0]<=n){
const b=a[x++];
if(b[1]===0)gapSprint(e,b[2]);
else if(b[1]===1)e.charges=Math.min(j.maxCharges,e.charges+b[2]);
else if(b[1]===3){u=b[2];o=j.idle.weaponS;}
else{
const C=Math.max(0,Math.round(designAt(c,n))-d),o=wreckOverlap(b[2],m,halfWidthOf(C));
if(o>0){d+=gapTrip(e,o,l,C);k++;}
}
}
const C=Math.max(0,Math.round(designAt(c,n))-d);
if(C<=0)return{dead:true,deadD:n,caughtD:p,final:0,minG:h,caughtS:e.caughtS,hits:k,amb:y/(w||1)};
if(i.dropAt>0&&e.g<i.dropAt)gapDrop(e,t);
r.C=C;r.ed=designAt(t.ref,n);r.w=o>0?u:1;r.d=n;
if(o>0)o-=s;
d+=gapStep(e,t,r,s);
if(e.g<h)h=e.g;
w++;if(e.g>=3&&e.g<=8)y++;
if(e.g<=0&&p<0)p=n;
}
const C=Math.max(0,Math.round(designAt(c,t.doorsM))-d);
return{dead:C<=0,deadD:C<=0?t.doorsM:-1,caughtD:p,final:C,minG:h,caughtS:e.caughtS,hits:k,amb:y/(w||1)};
}



function f(t,r,s,a,v,k,R){
const C=a.has('fixL'),h=a.has('fixR'),l=v&1?'carL':'carR';
const d=C&&h?(a.has('nosteer')?l:'narrows'):(C?'carL':(h?'carR':l));
if(!R){
for(const e of s){
let r=false;
for(const i of a)if(wreckOverlap(e.kind,b[i],1.2)>=0.5)r=true;
if(!r){e.kind=d;return true;}
}
}
let e=null,u=k+1;
for(const i of p(t,r)){
let o=0;
for(const e of s){const b=e.at+n;if(b>=i[0]-1&&b<=i[1]+1)o++;}
if(o<u){u=o;e=i;}
}
if(!e||u>=k)return false;
const i={type:'wreck',at:Math.round(e[0]+(e[1]-e[0])*[0.5,1,0][u%3]-n),kind:d};
s.push(i);t.events.push(i);t.events.sort((a,b)=>a.at-b.at);r.wrecks=s.length;
return true;
}


function*h(v,t,i,g,n){
const a=i(v,g),d=w(g);
for(const i of['nosteer','fixL','fixR']){
yield;
const e=simulateLine(t,v,{mode:i,samples:a[i].samples,rows:a[i].rows,charges:3*j.assistCharges,dropAt:j.idle.dropAt,fire:true,shopP:d});
e.mode=i;e.ok=e.dead&&e.deadD<j.idle.before*t.doorsM;e.rank=g===l?10:0;
n.push(e);
}
}
const g=(e)=>e.map((e)=>({mode:e.mode,rank:e.rank,ok:e.ok,deadAt:e.deadD>0?Math.round(e.deadD):-1,caughtAt:Math.round(e.caughtD),hits:e.hits}));
const C=(e)=>(e[0]+e[1]+e[2]+e[4]<40?[e,l]:[e]);






export function*chaseCheck(t,e,n){
const l=mulberry32((e.seed*2654435761+e.L*97+t.events.length)>>>0);
t.events=t.events.filter((e)=>e.type!=='runup');
e.doorsM=t.length;e.v=t.roadSpeed;e.holdS=e.holdM/Math.max(1,e.v);e.startM=e.breachM+e.v*1.2;
e.surges=L(e,mulberry32((e.seed*7919+e.L)>>>0));
const r=R(e.L),d=C(r);


const b=n(t,r);
t.expected=b.greedy.samples;
o(e,b.greedy.rows,b.max.rows,l);
yield;
e.ref=n(t,r).greedy.samples.map((e)=>({at:e.at,e:Math.max(1,Math.round(e.e))}));
yield;
const s=y(t,e,l);
for(const e of s)t.events.push(e);
t.events.sort((a,b)=>a.at-b.at);
e.wrecks=s.length;
let a=[];
for(let i=0;;i++){
a=[];
for(const i of d){yield;yield*h(t,e,n,i,a);}
const r=new Set();
for(const e of a)if(!e.ok)r.add(e.mode);
if(!r.size||i>=j.idle.repairs)break;
if(!f(t,e,s,r,i,2))break;
}
e.idle=g(a);
yield;
const i=simulateLine(e,t,{mode:'design',samples:e.ref,rows:null,charges:0,dropAt:0,fire:false,shopP:e.pExp});
e.design={final:i.final,ratio:Math.round(i.final/e.eRun*100)/100,minG:Math.round(i.minG*10)/10,caughtS:Math.round(i.caughtS*10)/10};
t.chase=Object.assign({},e);
return a.every((e)=>e.ok);
}



export function*chaseHarden(t,e,n){
const d=C(R(e.L)),s=t.events.filter((e)=>e.type==='wreck');
for(let i=0;i<24;i++){
const a=[];
for(const i of d){yield;yield*h(t,e,n,i,a);}
e.idle=g(a);
const r=new Set();
for(const e of a)if(!e.ok)r.add(e.mode);
if(!r.size||!f(t,e,s,r,i,3,true))break;
}
t.chase=Object.assign({},e);
}


export function generateChaseScript(e,n){
const a=Object.assign({},e.chase||n.chase),r=e.events.filter((e)=>e.type!=='boss');
r.push({type:'chase',at:a.breachM,spec:a},{type:'safezone',at:e.length});
r.sort((a,b)=>a.at-b.at);
return Object.assign({},e,{events:r,chase:a});
}
