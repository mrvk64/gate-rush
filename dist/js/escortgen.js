/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */





import{mulberry32}from'./util.js';
import{ESCORT as B,ESCORT_GEN,WORLD as _,ZOMBIES as s,LEAK_MODEL,LEVEL_TYPES}from'./data.js';

const M=B.truck,e=ESCORT_GEN,N=e.check;
const r=-_.spawnZ;
const a=M.rearZ-M.length;
const eo=r+a;
const V=LEAK_MODEL.coverage;
const l=1.5;


function t(e,d){
if(d<=e[0][0])return e[0][1];
for(let i=1;i<e.length;i++)if(d<=e[i][0])return e[i-1][1]+(e[i][1]-e[i-1][1])*(d-e[i-1][0])/(e[i][0]-e[i-1][0]);
return e[e.length-1][1];
}

function o(e,d){let t=e[0];for(let i=1;i<e.length&&e[i][0]<=d;i++)t=e[i];return t;}


export function escortParams(d){
const r=o(B.survivors,d),g=o(e.gauntlet,d);
const a=d===LEVEL_TYPES.escort.debut;
return{
grab:t(B.grab,d),share:t(e.climberShare,d),split:t(e.splitShare,d),
changes:Math.round(t(e.laneChanges,d)),plateHp:o(B.plates.hp,d)[1],
start:r[1],board:r[2],T:r[1]+r[2],plates:a?B.plates.debutStart:B.plates.start,
gLen:g[1],gBursts:g[2],brutes:d>=B.brute.from,zig:d>=e.zigFrom,debut:a,
};
}


function X(i){return Math.min(V.halfWidthCap,Math.sqrt(Math.max(1,i)*V.slotArea/(Math.PI*V.aspect)));}


function I(e,d){
const a=e.length;
if(d<=e[0].at)return e[0].e;
for(let i=1;i<a;i++){
const t=e[i];
if(d<=t.at){const b=e[i-1],n=t.at-b.at;return n>0?b.e+(t.e-b.e)*(d-b.at)/n:t.e;}
}
return e[a-1].e;
}


function ec(i,d){
const a=e.climberHpE*Math.max(1,i)/s.walker.baseHp;
const t={};
for(const e in d)t[e]=Math.max(1,Math.round(a*s[e].baseHp));
return t;
}


export function escortRunPart(u){
const x=u.events.find((p)=>p.type==='escort');
const e=x.spec.run;
const o=u.events.filter((p)=>p!==x&&p.truck!==true&&p.type!=='runup');
if(e.runup)o.push(e.runup);
if(e.boss)o.push(e.boss);
o.sort((a,b)=>a.at-b.at);
const t=Object.assign({},u,{length:e.length,events:o,expected:u.expected.filter((p)=>p.at<=e.length)});
for(const e of['base','eTarget','finale','starMetric'])delete t[e];
return t;
}





export function escortBuild(u,K,el,T){
const V=escortParams(K);
const q=u.roadSpeed;
const Y=mulberry32(((el>>>0)*2654435761+K*40503+0xE5C0)>>>0);
const vw=q+s.walker.speed;
const t=(a)=>a+eo*q/vw;
const Z=[],U=[],j=[];
let G=null,Q=u.length,J=null;
for(const e of u.events){
if(e.type==='boss'){Q=e.at;J=e;continue;}
if(e.type==='runup'){G=e;continue;}
if(e.type==='gates')Z.push(e);
else if(e.type==='wave')U.push(e);
j.push(e);
}
const ed=T&&T.picks?T.picks:[];
const C=Z.map((g)=>{
const a=ed.find((p)=>p.at===g.at);
if(!a||g.layout==='single')return 0;
const e=_.laneCenters[g.layout]||_.laneCenters.pair;
const t=e[Math.max(0,Math.min(e.length-1,a.lane))];
return t<-0.5?-1:(t>0.5?1:0);
});
const H=Z.map((g)=>g.at+r+M.rearZ);
const y=Z.map((g)=>g.at+r-36);



const E=U.length?U[U.length-1].at:0;
const eu=Z.length?Z[Z.length-1].at:0;
const D=Math.max(E+20,eu+30,G?Math.min(G.at,Q-60):Q-60);
const L=Math.max(20,V.gLen-e.tailS*q);
const b=Math.round(t(D+L)+e.tailS*q);
const g=Math.max(1,V.gBursts);
const F=Math.min(e.gauntletCap,Math.round((15+K)*e.gauntletMult));
const d=G&&G.units?G.units:{walker:1,runner:1};
let i=0;
for(const e in d)i+=d[e]|0;
const A={};
let ee=F;
const W=Object.keys(d).filter((p)=>(d[p]|0)>0);
for(let k=0;k<W.length;k++){
const e=W[k];
const a=k===W.length-1?ee:Math.round(F*(d[e]|0)/Math.max(1,i));
A[e]=Math.max(0,a);ee-=A[e];
}
const eh={at:D,type:'runup',units:A,bursts:g,burstGap:+(L/Math.max(1,g-1)/q).toFixed(2),pattern:'horde'};


const R=[];
let em=0;
for(const t of U){
let i=0;
for(const e in t.units)i+=t.units[e]|0;
const n=V.brutes&&(t.units.brute|0)>0&&em++%e.bruteEvery===e.bruteEvery-1;
R.push({at:t.at,pop:i,share:V.share,gauntlet:false,brute:n});
}
for(let k=0;k<g;k++)R.push({at:Math.round(D+L*(g>1?k/(g-1):0)),pop:F/g,share:e.gauntletShare,gauntlet:true,brute:false});
for(const a of R)a.contact=t(a.at);
const f=(t)=>Math.max(e.climberMin,Math.round(t.pop*t.share));



const w=e.route;
const et=M.changeS*q;
const x=[];
for(let k=0;k<Z.length;k++){
const a=k+1<Z.length?y[k+1]:R.length?t(D)-4:b-60;
let e=H[k]+w.gapM;
for(const t of R)if(t.contact>H[k]-4&&t.contact<a)e=Math.max(e,t.contact+w.waveM);
if(k+1>=Z.length)e=Math.max(e,t(E)+w.waveM);
const n=e+et;
let i=n<=a-w.armedM;
for(const t of R)if(t.contact>e-3&&t.contact<n+3)i=false;
if(i)x.push({k,at:Math.round(e),end:n,room:a-w.armedM-n});
}
const ef=Math.min(V.changes,x.length);
const ea=C.findIndex((p)=>p!==0);
const z=ea>=0?C[ea]:(Y()<0.5?-1:1);
const en=(R)=>{
const t=(a)=>{let e=z;for(const t of R)if(x[t].at<a)e=-e;return e;};
return t;
};
const ep=(g)=>{
const o=en(g);
let e=0,t=0,l=0,M=0,c=0,i=0;
for(let k=0;k<Z.length;k++){
const x=C[k];
if(x===0)continue;
const e=o(H[k]-1);
if(i<w.aligned){if(e!==x)c++;i++;continue;}
M++;
if(e!==x)l++;
}
for(const a of R){if(o(a.contact)<0)e+=f(a);else t+=f(a);}
const n=e+t;
const a=n>0?Math.min(e,t)/n:0;
const x=M>0?l/M:0;
return{cost:(c>0?10:0)+2*Math.abs(e-t)/Math.max(1,n)+Math.abs(x-V.split)+(a<N.uncoveredMin?5:0),minSide:a,split:x,splits:l};
};
let c=null;
for(let k=0;k<w.candidates;k++){
const e=x.map((a,b)=>b);
const o=[];
for(let k=0;k<ef;k++)o.push(e.splice(Math.floor(Y()*e.length),1)[0]);
o.sort((a,b)=>a-b);
const t=ep(o);
if(c===null||t.cost<c.e.cost)c={flips:o,e:t};
}
const P=c?c.flips:[];
const k=en(P);
const v=[];
let S=z;
for(const t of P){S=-S;v.push({at:x[t].at,to:S,s:M.changeS});}

if(V.zig){
const a=M.zigS*q,K=0.4*q;
const e=x.filter((u,d)=>P.indexOf(d)<0&&u.room+et>=2*a+K);
if(e.length){
const t=e[Math.floor(Y()*e.length)];
const r=k(t.at+1);
v.push({at:t.at,to:-r,s:M.zigS},{at:Math.round(t.at+a+K),to:r,s:M.zigS});
v.sort((a,b)=>a.at-b.at);
}
}


let m=null;
for(let k=0;k+1<Z.length;k++){
const x=(H[k]+y[k+1])/2;
if(x<e.checkpoint.lo*b||x>e.checkpoint.hi*b)continue;
if(m===null||Math.abs(x-b/2)<Math.abs(m-b/2))m=x;
}
if(m===null)m=b/2;
m=Math.round(m);


const O=T&&T.lines?T.lines:[];
const er=(d)=>(d==='fixL'?N.lines[1]:(d==='fixR'?N.lines[2]:N.lines[0]));
const ei=(V.plates+B.plates.checkpoint+3*B.plates.perStep)*(V.plateHp+1);
const eg=(V.grab+B.slideS)*q;
const es=(a)=>{


const o=er(a.mode);
const Z=[[0,0,0],[0,0,0]];
let c=0;
for(const t of R){
const n=f(t);
const r=k(t.contact)*M.x;
const W=X(I(a.samples,t.contact))+N.slack;
for(let i=0;i<n;i++){
const e=r-l+2*l*(i+0.5)/n;
const a=(e-r)*r>0;
const x=r+(a?1:-1)*Math.sign(r)*1.25;
if(Math.abs(e-o)<=W||Math.abs(x-o)<=W)continue;
const H=Z[a?1:0];
let k=0;
for(let i=1;i<3;i++)if(H[i]<H[k])k=i;
const g=Math.max(H[k],t.contact)+eg;
if(g>b)continue;
H[k]=g;
c++;
}
}
return c-ei;
};
const ev=()=>{
let e=0,t=0;
for(const a of R){if(k(a.contact)<0)e+=f(a);else t+=f(a);}
return{mL:e,mR:t,min:Math.min(e,t)/Math.max(1,e+t)};
};
let p=O.map(es);
let h=p.length?Math.min(...p):Infinity;
const a=N.margin*V.T;
for(let i=0;i<N.passes&&h<a;i++){
const t=p.indexOf(h),a=O[t],o=er(a.mode);
let i=false;
for(const t of R){
const r=k(t.contact)*M.x;
const x=r+Math.sign(r)*1.25;
const W=X(I(a.samples,t.contact))+N.slack;
if(Math.abs(x-o)<=W||t.share>=e.check.shareMax)continue;
t.share=Math.min(e.check.shareMax,t.share+N.shareStep);
i=true;
}
if(!i)break;
p=O.map(es);
h=Math.min(...p);
}
const n=ev();
const ok=h>=a&&n.min>=N.uncoveredMin;


const ey=u.expected&&u.expected.length?u.expected:[{at:0,e:u.eBoss||1}];
const o=j.slice();
for(const t of R){
const n=f(t);
const a={walker:n};
if(t.brute)a.brute=1;
const e={at:t.at,type:'wave',pattern:'line',x:k(t.contact)*M.x,spread:4,units:a,hp:ec(I(ey,t.contact),a),truck:true};
o.push(e);
}
o.push(eh);
const eb={
L:K,T:V.T,start:V.start,board:V.board,plates:V.plates,plateHp:V.plateHp,grab:+V.grab.toFixed(3),
side0:z,changes:v,checkpoint:m,gauntlet:Math.round(t(D)),safeZone:b,brutes:V.brutes,debut:V.debut,
run:{length:u.length,runup:G,boss:J},
};
o.push({at:1,type:'escort',spec:eb});
o.sort((a,b)=>a.at-b.at);
const $=(u.expected||[]).filter((p)=>p.at<=b);
if($.length)$.push({at:b,e:$[$.length-1].e});
const ew=Object.assign({},u,{length:b,events:o,expected:$,eTarget:V.T});
return{
script:ew,ok,
stats:{losses:p,need:+a.toFixed(1),minSide:+n.min.toFixed(3),mL:n.mL,mR:n.mR,split:+c.e.split.toFixed(2),splits:c.e.splits,
changes:v.length,gaps:x.length,cp:+(m/b).toFixed(2),plateSave:ei,sz:b},
};
}
