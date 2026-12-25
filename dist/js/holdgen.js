/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */




import{mulberry32,round5,holdClimbK}from'./util.js';
import{HORDE_GEN as y,FIRE as E,UPGRADES as g,LEAK_MODEL as c,BOSSES,eBossOf,expectedRanksOf,bossIdOf}from'./data.js';


function d(t,L){
if(L<=t[0][0])return t[0][1];
for(let i=1;i<t.length;i++){
if(L<=t[i][0])return t[i-1][1]+(t[i][1]-t[i-1][1])*(L-t[i-1][0])/(t[i][0]-t[i-1][0]);
}
return t[t.length-1][1];
}


function u(t,L){
let e=t[0][1];
for(let i=1;i<t.length&&t[i][0]<=L;i++)e=t[i][1];
return e;
}


function B(L){
const e=[],S=y.patterns.bag,n=Math.max(L,S[0][0]);
for(const a of S)if(a[0]<=n)e.push(...a[1]);
return e;
}


function W(L,a){
const h=y.coins,S=h.n1;
const n=(L)=>Math.round(S.mult*(S.base+S.per*Math.min(L,S.to)+S.perLate*Math.max(0,Math.min(L,S.toLate)-S.to))/S.round)*S.round;
const t=h.scale[h.scale.length-1];
const e=L<=t[0]?d(h.scale,L):t[1]*n(h.lateRef)/n(L);
return e*n(L)/Math.max(1,a);
}









export function holdSpec(L,O,a){
const h=y,l=h.surges;
const C=a||{};
const D=eBossOf(L),H=round5(h.eHoldShare*D);
const i=C.debut!=null?!!C.debut:L===h.debut.level;
const k=mulberry32((O*7919+L)>>>0);


const b=h.run.fixed;
const X={
gates:u(h.run.gates,L),eEnd:H,ref:H,
noDiv:i&&h.run.debut.noDiv,noTwoRed:i&&h.run.debut.noTwoRed,noLesser:i&&h.run.debut.noLesser,
crate:h.run.crate,kitsLane:h.run.kitsLane,kitsLaneFrom:h.run.kitsLaneFrom,
fixed:{lim:b.lim,win:b.win,shops:b.shops.slice(),from:b.from,repairFrom:b.repairFrom},
};


const N=expectedRanksOf(L);
const U=g.fireRate.effect(N[1])/E.rateBase,x=g.damage.effect(N[2]),J=g.bossDamage.effect(N[4]);
const Q=U*x;
const Z=c.profileExpByLevel?d(c.profileExpByLevel,L):c.profileExp;
const M=H*E.rateBase*U*x*E.accuracy;


const j=C.variant||(L<h.variants.from?'standard':h.variants.list[(L*7+(O>>>3))%h.variants.list.length]);
const K=u(h.mix,L).slice();
if(j==='stampede'){K[1]+=h.variants.stampedeRunners;K[0]-=h.variants.stampedeRunners;}
const m=j==='swarm'?h.variants.swarm:1;


const v=l.count;
const t=[l.firstAt];
let F=0;
for(let i=1;i<v;i++){
let L;
do{L=l.gap+(k()*2-1)*l.jitter;}while(Math.abs(L-F)<l.antiRhythm);
F=L;
t.push(t[i-1]+L);
}
const w=t[v-1]+l.window[1];



const $=B(L);
const s=d(l.ns,L);
const ee=i?['center']:h.patterns.opener.filter((q)=>$.includes(q));
const et=i?['flankL','flankR']:h.patterns.second.filter((q)=>$.includes(q));
const q=j==='stampede'?'runnerRush':(j==='siege'?'brutePush':'');
const p=l.double;
const Y=[];
let z='';
for(let i=0;i<v;i++){
const S=i===0?ee:(i===1?et:$);
let A,n=0;
do{A=S[Math.floor(k()*S.length)];n++;}while((A===z||(i>1&&j==='pincer'&&n<3&&!/pincer|split|sweep/.test(A)))&&n<20);
if(i===v-1&&q!==z&&$.includes(q))A=q;
z=A;
const e=L>=p.from&&i>=1&&k()<(L>=p.lateFrom?p.lateChance:p.chance)&&A!=='pincer';
Y.push({
t:t[i],pattern:A,n:Math.round(s*m*l.shares[i]),
window:l.window[0]+k()*(l.window[1]-l.window[0]),double:e,lag:p.lag[0]+k()*(p.lag[1]-p.lag[0]),
});
}


let _=0;
for(let i=0;i<v;i++)_+=Y[i].n;
const P=Math.round(_*l.trickle/(1-l.trickle));
const V=j==='siege'?h.variants.siege:1;
const T=h.counts.brutes,n=h.counts.spitters;
const A=i||L<T.from?0:Math.round(Math.round(Math.min(T.cap,T.per*L))*V);
const I=i||L<n.from?0:Math.round((L<n.lateFrom?n.early:Math.round(Math.min(n.cap,n.at13+n.per*(L-n.lateFrom))))*V);
const r=_+P;
const S=h.baseHp;
let f=r*K[0]*S.walker;
f+=r*K[1]*S.runner;
f+=r*K[2]*S.crawler;
f+=A*S.brute+I*S.spitter;
const hz=d(h.rho,L)*M*w/f;


const R=C.boss||bossIdOf(L);
const G=BOSSES.archetypes[R]||{};
const ea=(h.boss.factor[R]||1)*(G.hpMult>0?G.hpMult:1);
const en=i?0:u(h.supply.count,L),o=h.supply.x;
const e=[];
for(let i=0;i<en;i++)e.push({t:h.supply.at[i]*w,x:(k()<0.5?-1:1)*(o[0]+k()*(o[1]-o[0]))});

const er={
L,seed:O,eBoss:D,eHold:H,debut:i,variant:j,
pExp:Q,profileExp:Z,surplusExp:h.surplusExp,design:M,hz,
surges:Y,trickle:P,spawnEnd:w,mix:K,brutes:A,spitters:I,
spitKills:u(h.counts.spitKills,L),climbK:holdClimbK(H,h.climb),
boss:{
id:R,factor:ea,bdExp:J,split:G.twins?G.hpSplit:1,at:t[v-1]+h.boss.spawnAfter,
enrageS:i?h.debut.enrageS:null,attacks:!i,
},
supply:e,airstrike:L>=h.supply.airstrikeFrom,
coinPerKill:W(L,r+A+I),
firstMeet:{threat:h.firstMeet.threat,surge1NeedsDecisions:h.firstMeet.surge1NeedsDecisions,laterNeedsAction:h.firstMeet.laterNeedsAction},
assist:{kitsPerStep:h.assist.kitsPerStep,capPerStep:h.assist.capPerStep},
};
return{run:X,hold:er,eTarget:H};
}






export function generateHoldScript(L,a){
const Y=[];
let e=L.length;
for(const a of L.events){
if(a.type==='boss'){e=a.at;continue;}
Y.push(a);
}
Y.push({type:'hold',at:e,spec:a.hold});
return Object.assign({},L,{events:Y});
}
