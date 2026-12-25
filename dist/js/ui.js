/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */











































import{clamp as Y,ease,fmtCoins as s,fmtCompact,storage,hasHaptics}from'./util.js';
import{
STRINGS as e,HINTS as g,JUICE as F,LEVELS as w,BOSSES as B,ZOMBIES,UPGRADES as X,upgradeCost as G,PALETTE as r,RENDER as j,WEAPONS as C,GEAR,PICKUPS,SQUAD,
DISTRICTS as Z,DISTRICT_RULES as A,districtForLevel as er,
starNeed as N,isFinale,
CODEX as U,GATE_RULES,
LEVEL_TYPES as o,levelTypeOf as W,eTargetOf,starThreeOf as ei,nextLevelOfType,HORDE_GEN,NIGHT,
HARD as T,hardPay,hardHp,
}from'./data.js';





const t=F.ui;
const h=t.refBox[0];
const es=t.refBox[1];
const tA=t.uiScaleClamp[0];
const tN=t.uiScaleClamp[1];
const q=1/t.hudHz;
const tR=t.screenFadeMs;
const eR=t.coinTweenMs/1000;



const H=t.hintSeconds;
const tI=t.hintBaseSeconds>0?t.hintBaseSeconds:0;
const tS=t.hintPerWordSeconds>0?t.hintPerWordSeconds:0;
const eI=t.hintMaxSeconds>H?t.hintMaxSeconds:H;
const tO=t.hintMarkSeconds>0?t.hintMarkSeconds:0;
const tC=t.hintIdleS>0?t.hintIdleS:Infinity;
const tL=t.hintHoldMaxSeconds>0?t.hintHoldMaxSeconds:eI;
const tD=t.hintCutSeconds>=0?t.hintCutSeconds:0.15;
const tU=/\s+/;


const tH=Object.freeze({red:'warn',single:'warn',bite:'warn',brute:'warn',spitter:'warn',runner:'warn',
crawler:'warn',lesser:'warn',toll:'warn','boss.stomp':'warn',more:'gain',x2:'gain',div:'gain',tryx2:'gain'});

const tM=Object.freeze({red:true,single:true,div:true,toll:true});
const c={hold:0,until:null,event:-1};


const _=Object.freeze(U.sections.reduce((o,e)=>o.concat(e.ids),[]));
const L=Object.freeze(_.reduce((o,e)=>{o[e]='seen:'+e;return o;},{}));
const V=Object.freeze(_.reduce((o,e)=>{o[e]='read:'+e;return o;},{}));
const eS='codex:v1';




const tF=Object.freeze({k:'key',t:'?'});
const tP=(()=>{
const r={
'ctl.steer':{k:'key',t:'← →'},'ctl.fire':{k:'key',t:'SPACE'},'ctl.pause':{k:'key',t:'ESC'},'ctl.mute':{k:'key',t:'M'},
'gate.plus':{k:'gate',g:'plus',t:'+5'},'gate.max':{k:'gate',g:'max',t:'MAX'},'gate.minus':{k:'gate',g:'minus',t:'−8'},
'gate.mult':{k:'gate',g:'mult',t:'×2'},'gate.div':{k:'gate',g:'div',t:'÷2'},'gate.zero':{k:'gate',g:'zero',t:'×1'},
'gate.item':{k:'gate',g:'item',t:''},'gate.single':{k:'gate',g:'minus',t:'−N',wide:true},'gate.toll':{k:'gate',g:'zero',t:'MAX'},
'gate.guards':{k:'zombie',z:'walker'},
'pickup.crate':{k:'crate'},'pickup.coins':{k:'item',id:'coins'},coins:{k:'item',id:'coins'},
'pickup.duplicate':{k:'item',id:'coins'},
'hud.progress':{k:'bar'},'hud.bossbar':{k:'bossbar'},'hud.stars':{k:'stars',t:'★★★'},'hud.fire':{k:'fire',t:'FIRE'},
'hud.shield':{k:'item',id:'gear.armor'},'hud.pills':{k:'pill'},
'hold.supply':{k:'crate'},'hold.surges':{k:'bar'},
};
for(let i=0;i<U.sections.length;i++){
const e=U.sections[i];
for(const t of e.ids){
if(r[t])continue;
if(e.id==='weapons'||e.id==='gear'||e.id==='troops')r[t]={k:'item'};
else if(e.id==='zombies')r[t]={k:'zombie',z:t.slice(t.indexOf('.')+1)};
else if(e.id==='bosses'){const a=t.slice(5);r[t]={k:'boss',src:B.archetypes[a]?`icons/boss-${a}.webp`:''};}
else if(t.indexOf('type.')===0)r[t]={k:'type',key:t.slice(5)};

else if(e.id==='hold')r[t]={k:'type',key:'horde'};
else if(e.id==='night')r[t]={k:'type',key:'night'};
}
}
return Object.freeze(r);
})();

const tG=t.newCardSeconds>0?t.newCardSeconds:3.5;
const tV=t.newCardQueueMax>0?t.newCardQueueMax:2;
const tY=t.bossPhaseLabelSeconds>0?t.bossPhaseLabelSeconds:1.5;
const eo=t.starStagger;
const tB=t.starScaleFrom;
const tW=t.countUpPerSec;
const tK=t.confirmResetSeconds;
const tX=t.confirmMinS;
const tJ=t.hintBottomPx;
const tQ=t.hintMaxWidthPct;
const tZ=t.hintAlpha;
const a=t.hintQueueMax;



const ec=t.hintMinSeconds>0?Math.min(t.hintMinSeconds,H):H;
const el=t.hintQueueMaxAgeS>0?t.hintQueueMaxAgeS:10;


const t$=Object.freeze({steer:true,shoot:true});

const t_=128;
const eO=0.6;
const eC=0;
const ae=Object.freeze([C.shotgun.id,C.minigun.id,C.rocket.id,C.railgun.id,C.laser.id]);
const at=t.errorAutoHideSeconds*1000;
const aa=t.bossBarInMs;
const an=t.bossBarOutMs/1000;
const ed=B.intro.nameCard;
const eL=1000/t.skullPulseHz;
const ar=F.powerup.pillBlinkLast;
const ai=F.powerup.pillBlinkHz;
const eu=j.letterboxPct;
const ao=450,ac=[{opacity:0},{opacity:1}],al={duration:900,easing:'ease-out'};
const m=3;
const k=m+2;
const f=PICKUPS.perLevel.cap*3;
const ad=64;
const au=96;
const ah=1.5;
const D=1000;
const R=100;
const v=72;
const M=100;

const am=Object.freeze([50,2,62.5,34,97,36,70,58,79.5,93,50,73.5,20.5,93,30,58,3,36,37.5,34]);
const eh=[1,1.12,1.26];
const af=0.75;
const eD=5;
const ap=900;
const ag=0.3;
const av=Math.round(ag*R);
const eU=[64,36];
const ay=82;
const eH=[{volume:1,pitch:eh[0]},{volume:1,pitch:eh[1]},{volume:1,pitch:eh[2]}];


const eM=SQUAD.label.px+2*SQUAD.label.outlinePx;
const ab=j.atlas.advance.digit;
const aw=12;
const eF=4;
const y=512;



const eP=[0.05,0.30,0.39,0.43,0.63,0.90];





const eG=12;
const ak=4;
const ax=3;
const aj=6;
const eV=7;
const aq=20;
const az=100;
const aE=Object.freeze({willReadFrequently:true});
const eY=8;
const E=[12,8,16,8];
const J=4096;
const eB=B.phaseThresholds[0];
const eW=B.phaseThresholds[1];
const aT=w.endless.chunk;
const aA=w.endless.miniBossEvery;
const aN={navigationUI:'hide'};
const b=()=>{};






const eK=Object.freeze({title:'scr-title',levels:'level-grid',shop:'shop-list',endless:'endless-stats',
guide:'guide-list'});





const eX=Object.freeze(['level-grid','shop-list','guide-list']);

const aR='input:not([type]), input[type="text"], input[type="search"], input[type="number"], input[type="email"], input[type="password"], input[type="tel"], input[type="url"], textarea, select, [contenteditable]:not([contenteditable="false"])';
const em=40;
const aI=0.85;
const aS=4;


const aO=t.pendingScreenFallbackMs>0?t.pendingScreenFallbackMs:250;



const eJ=t.staleClickMaxMs>0?t.staleClickMaxMs:2000;



const aC=t.hudArmMs>0?t.hudArmMs:1000;

const aL=t.realDtMax>0?t.realDtMax:0.25;

const eQ=Object.freeze(['kills','gates','piles','boss','bonus']);

const aD=Object.freeze({hold:'barricade',chase:'safe',escort:'flag'});



const aU=/( · |\u00A0— )/;
const aH='\u00A0·';
const aM='\u00A0—';
const aF=' · ';



const p=A&&A.banner?A.banner:{seconds:1.6,inSeconds:0.22,outSeconds:0.3,risePx:6};
const O=p.seconds>0?p.seconds:1.6;
const eZ=Y(p.inSeconds/O,0,0.5);
const e$=Y(p.outSeconds/O,0,0.5);
const aP=[
{opacity:0,transform:'translateY(-'+p.risePx+'px)',easing:'ease-out'},
{opacity:1,transform:'translateY(0)',offset:eZ},
{opacity:1,transform:'translateY(0)',offset:1-e$,easing:'ease-in'},
{opacity:0,transform:'translateY(0)'},
];
const aG=[
{opacity:0,easing:'ease-out'},{opacity:1,offset:eZ},{opacity:1,offset:1-e$,easing:'ease-in'},{opacity:0},
];
const aV={duration:O*1000,fill:'both'};



const $=p.newSeconds>O?p.newSeconds:O;
const e_=Y(p.inSeconds/$,0,0.5);
const te=Y(p.outSeconds/$,0,0.5);
const tt=[
{opacity:0,transform:'translateY(-'+p.risePx+'px) scale(0.96)',easing:'ease-out'},
{opacity:1,transform:'translateY(0) scale(1)',offset:e_},
{opacity:1,transform:'translateY(0) scale(1)',offset:1-te,easing:'ease-in'},
{opacity:0,transform:'translateY(0) scale(1)'},
];
const aY=[
{opacity:0,easing:'ease-out'},{opacity:1,offset:e_},{opacity:1,offset:1-te,easing:'ease-in'},{opacity:0},
];
const ta={duration:$*1000,fill:'both'};
const ef=0.32;

const Q=A.levelsPerDistrict;
const ep=6;
const z=ep*Q;
const aB=8;
const tn=48;
const aW=0.25;
const tr=30;
const aK=0.2;



const aX=1800000;
const aJ=600000;
const aQ=60000;
const aZ=2500;
const a$=4000;
const a_=Object.freeze({type:'SKIP_WAITING'});


const ne=Object.freeze({type:'GET_BUILD'});
const nt=3000;
const ti=0,ts=1;


const na=Object.freeze({horde:true,night:true});
const to='mode.';
const I='type.';
const nn=8;
const nr=6;
const ni=5;
const eg='boss.enrage';
const ns=Object.freeze({priority:true});
const tc=Object.freeze({repair:'anchor an-repair',rebuild:'anchor an-repair',gap:'anchor an-gap',busy:'anchor an-gap',nokits:'anchor an-nokits',info:'anchor an-info'});
const tl={id:''};
const td={id:''};
const tu={brief:''};




const th=Object.freeze({
boot:'scr-boot',title:'scr-title',levels:'scr-levels',shop:'scr-shop',settings:'scr-settings',
pause:'scr-pause',complete:'scr-complete',gameover:'scr-gameover',endless:'scr-endless',guide:'scr-guide',brief:'scr-brief',
hard:'scr-hard',hardnew:'scr-hardnew',
});
const P=Object.freeze(['boot','title','levels','shop','settings','pause','complete','gameover','endless','guide','brief','hard','hardnew']);
const K=Object.freeze({settings:true,guide:true,hard:true,hardnew:true});

const no=Object.freeze({pause:true,complete:true,gameover:true,endless:true,brief:true});

const nc=Object.freeze(['title','complete','gameover']);
const S=Object.freeze(Object.keys(X));
const nl=Object.freeze(['auto','low','med','high']);


const ev={id:null,prev:null};
const i={id:''};
const ey={key:'',value:null};
const ee={id:'',rank:0,cost:0};


const tm=[{transform:'translateY(-140%)',opacity:0},{transform:'translateY(0)',opacity:1}];
const d=[{transform:'scale(0.6)',opacity:0},{transform:'scale(1.08)',opacity:1,offset:0.7},{transform:'scale(1)',opacity:1}];
const tf=[{transform:'scale('+tB+') rotate(-25deg)',opacity:0},{transform:'scale(0.9) rotate(4deg)',opacity:1,offset:0.75},{transform:'scale(1) rotate(0deg)',opacity:1}];
const eb=[{transform:'scale(1)'},{transform:'scale('+F.coinFlight.punch+')'},{transform:'scale(1)'}];
const nd=[{transform:'scale(1)',opacity:0.85},{transform:'scale(1.35)',opacity:1},{transform:'scale(1)',opacity:0.85}];
const tp=[{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(-4px)'},{transform:'translateX(0)'}];
const nu=[{filter:'brightness(1.8)'},{filter:'brightness(1)'}];
const tg=[{transform:'translateY(-100%)'},{transform:'translateY(0)'}];
const tv=[{transform:'translateY(100%)'},{transform:'translateY(0)'}];
const nh=[{transform:'translateX(-'+eD+'px)'},{transform:'translateX('+eD+'px)'}];
const ew=[{opacity:1},{opacity:0.55},{opacity:1}];
const ty={duration:aa,easing:'cubic-bezier(0.2, 0.9, 0.3, 1.2)',fill:'backwards'};
const x={duration:t.bossBarInMs,easing:'ease-out',fill:'backwards'};
const tb={duration:eo*1000,easing:'ease-out',fill:'backwards'};
const ek={duration:F.coinFlight.seconds*500,easing:'ease-out'};
const nm={duration:eL,iterations:Infinity,easing:'ease-in-out'};
const tw={duration:t.purchaseFlashMs,easing:'ease-out'};
const nf={duration:t.purchaseFlashMs,easing:'ease-out'};
const et={duration:t.bossBarInMs,easing:'ease-out',fill:'backwards'};
const np={duration:ap,iterations:Infinity,direction:'alternate',easing:'ease-in-out'};
const ng={duration:180,easing:'cubic-bezier(0.2, 0.8, 0.2, 1)'};
const ex={duration:eL*0.6,iterations:Infinity,easing:'ease-in-out'};

const tk=[{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}];
const tx={duration:260,easing:'ease-out'};


const tj=(t.fireEmptyMs>0?t.fireEmptyMs:900)/1000;
const nv=[
{opacity:0,transform:'scale(0.9)'},{opacity:1,transform:'translateX(-5px)',offset:0.12},{transform:'translateX(5px)',offset:0.24},
{transform:'translateX(-3px)',offset:0.36},{opacity:1,transform:'translateX(0)',offset:0.75},{opacity:0,transform:'scale(0.96)'},
];
const ny={duration:tj*1000,easing:'ease-out'};





function n(t){
return'#'+(((t>>>0)&0xFFFFFF).toString(16).padStart(6,'0'));
}

function u(t,a){
const i=(t>>>0)&0xFFFFFF;
return'rgba('+((i>>16)&255)+','+((i>>8)&255)+','+(i&255)+','+a+')';
}


function ej(e){
if(typeof e!=='string')return null;
const p=e.indexOf('.');
if(p<0)return null;
const a=e.slice(0,p),t=e.slice(p+1);
if(a==='weapon')return C[t]||null;
if(a==='gear')return GEAR[t]||null;
return null;
}

function ea(e){return typeof e==='string'&&e.indexOf('weapon.')===0;}



function tq(e){return typeof e==='string'&&(e.indexOf('boss')===0||e.indexOf('dodge.')===0);}


function eq(a,e){return!!e&&e.night===true&&NIGHT.blackout.districts.indexOf(er(a).id)!==-1;}


const tz=Object.freeze(['horde','night','chase','escort']);


function tE(t,a){
const p=o[t];
if(!p||!p.badge)return'';
if(p.badge==='crescent')return a?'tt tt-blackout':'tt tt-crescent';
return p.night?'tt tt-'+p.badge+' tt-chip':'tt tt-'+p.badge;
}


function en(t,a){return a?e.types.blackout:e.modes[t];}


function ez(t,e,i){
if(!t)return;
const a=tE(e,i);
const r=t.dataset.keep||'';
t.className=a?(r?r+' '+a:a):r;
if(a)t.style.setProperty('--tt-color',n(o[e].color));
if(t.hidden===!!a)t.hidden=!a;
}

function nb(){
try{
if(typeof window!=='undefined'&&typeof window.matchMedia==='function'){
const e=window.matchMedia('(prefers-reduced-motion: reduce)');
return!!(e&&e.matches);
}
}catch(_){}
return false;
}


function eE(){
try{
const t=typeof window!=='undefined'&&typeof window.matchMedia==='function'&&!!window.matchMedia('(pointer: fine)').matches;
const e=typeof navigator!=='undefined'&&!!navigator&&navigator.maxTouchPoints===0;
return t||e;
}catch(_){
return false;
}
}


function nw(){
try{
return new URLSearchParams(location.search).get('typesPreview')==='1';
}catch(_){
return false;
}
}


function tT(t){
return String(t).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00A0')+'\u00A0m';
}

function nk(e,a){
try{return e.getElementById(a);}catch(_){return null;}
}


function eT(e,i){
try{
if(typeof document==='undefined')return'';
const t=document.createElement('canvas');
t.width=e;t.height=e;
const a=t.getContext('2d');
if(!a)return'';
a.scale(e/64,e/64);
i(a);
return t.toDataURL('image/png');
}catch(_){
return'';
}
}





function nx(e,T,[a,c,x,d,h]){
return eT(T.px,(t)=>{
const{position:r,normal:b,color:f,aPart:C,aPivot:U}=e.attributes,P=e.index.array,n=T.px,E=T.light,p=Math;
const i=t.createImageData(n,n),S=new Uint32Array(i.data.buffer),Z=new Float32Array(n*n).fill(-9),X=[],g=[9,9],L=[-9,-9];
const s=(o,a,e)=>[o*p.cos(e)-a*p.sin(e),o*p.sin(e)+a*p.cos(e)];

const u=(t,i,k)=>{
const e=U.getY(i)*k,r=U.getZ(i)*k,[x,z]=s(t.getY(i)-e,t.getZ(i)-r,C.getX(i)<7?0:-h),[n,b]=s(t.getX(i),z+r,a);
return[-n,...s(x+e,-b,c)];
};
for(let i=0;i<r.count;i++){
const a=X[i]=u(r,i,1);
if(C.getX(i)>=5)for(const e of[0,1]){g[e]=p.min(g[e],a[e]);L[e]=p.max(L[e],a[e]);}
}
const k=n/x,y=(e)=>n/2+(e[0]-(g[0]+L[0])/2)*k,Y=(e)=>n/2-(e[1]-(g[1]+L[1])/2+d)*k;
for(let i=0;i<P.length;i+=3){
const t=P[i],g=X[t],m=X[P[i+1]],v=X[P[i+2]],L=u(b,t,0);
const e=y(g),x=Y(g),J=y(m),r=Y(m),c=y(v),a=Y(v),O=(J-e)*(a-x)-(r-x)*(c-e);
const k=p.max(0,p.ceil(p.min(e,J,c))),q=p.min(n-1,p.max(e,J,c)),R=p.min(n-1,p.max(x,r,a));
if(L[2]<=0||k>q)continue;

const d=C.getX(t),D=d%1===0.5?1.2:(E[0]+E[1]*p.max(0,E[2]*L[0]+E[3]*L[1]+E[4]*L[2]))*(d<5?T.behind:1);
const s=[2,1,0].reduce((o,e)=>o<<8|255*p.min(1,f.getComponent(t,e)*D)**0.4545,255);
const o=(r-a)/O,l=(a-x)/O,z=o*(g[2]-v[2])+l*(m[2]-v[2]);
for(let i=p.max(0,p.ceil(p.min(x,r,a)));i<=R;i++){
let t=((J-k)*(a-i)-(r-i)*(c-k))/O,p=((c-k)*(x-i)-(a-i)*(e-k))/O,h=t*g[2]+p*m[2]+(1-t-p)*v[2];
for(let e=i*n+k,a=i*n+q;e<=a;e++,t+=o,p+=l,h+=z)if(t>=0&&p>=0&&t+p<=1&&h>Z[e]){Z[e]=h;S[e]=s;}
}
}
for(let i=n;i<n*n-n;i++){const e=Z[i]+T.ink;if(Z[i-1]>e||Z[i+1]>e||Z[i-n]>e||Z[i+n]>e)S[i]=0xFF14100C;}
t.putImageData(i,0,0);
});
}

function eA(g,x,e,r,w,h){
g.beginPath();
g.moveTo(x+h,e);
g.lineTo(x+r-h,e);g.quadraticCurveTo(x+r,e,x+r,e+h);
g.lineTo(x+r,e+w-h);g.quadraticCurveTo(x+r,e+w,x+r-h,e+w);
g.lineTo(x+h,e+w);g.quadraticCurveTo(x,e+w,x,e+w-h);
g.lineTo(x,e+h);g.quadraticCurveTo(x,e,x+h,e);
g.closePath();
}

const l=n(r.glyph.outline);


const nj={
squad(g){
const a=[[20,38],[44,38],[32,28]];
for(let i=0;i<a.length;i++){
const e=a[i][0],p=a[i][1];
g.fillStyle=n(r.soldier.uniform);
eA(g,e-11,p+8,22,18,7);g.fill();g.lineWidth=3;g.strokeStyle=l;g.stroke();
g.beginPath();g.arc(e,p+2,8,0,Math.PI*2);g.fillStyle=n(r.soldier.skin);g.fill();g.stroke();
g.beginPath();g.arc(e,p,10,Math.PI,0);g.closePath();g.fillStyle=n(r.soldier.helmet);g.fill();g.stroke();
}
},
fireRate(g){
g.lineWidth=3;g.strokeStyle=l;
for(let i=0;i<3;i++){
const e=16+i*14,x=18+i*6;
g.fillStyle=n(r.gate.max);
g.beginPath();g.moveTo(x,e-5);g.lineTo(x+22,e-5);g.quadraticCurveTo(x+34,e,x+22,e+5);g.lineTo(x,e+5);g.closePath();g.fill();g.stroke();
g.strokeStyle=u(r.ui.text,0.75);g.beginPath();g.moveTo(x-14,e);g.lineTo(x-4,e);g.stroke();g.strokeStyle=l;
}
},
damage(g){
const a=8;
g.beginPath();
for(let i=0;i<a*2;i++){
const e=(i/(a*2))*Math.PI*2-Math.PI/2,n=i%2===0?28:13;
const x=32+Math.cos(e)*n,y=32+Math.sin(e)*n;
if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
}
g.closePath();g.fillStyle=n(r.ui.danger);g.fill();g.lineWidth=3;g.strokeStyle=l;g.stroke();
g.beginPath();g.arc(32,32,9,0,Math.PI*2);g.fillStyle=n(r.ui.primary);g.fill();
},


coinMult(g){
g.beginPath();g.arc(26,38,21,0,Math.PI*2);g.fillStyle=n(r.ui.coin);g.fill();g.lineWidth=3;g.strokeStyle=l;g.stroke();
g.beginPath();g.arc(26,38,14,0,Math.PI*2);g.strokeStyle=n(r.ui.primaryBorder);g.lineWidth=2.5;g.stroke();
g.fillStyle=u(0xFFFFFF,0.55);g.beginPath();g.arc(19,31,5,0,Math.PI*2);g.fill();
eA(g,30,4,32,24,11);g.fillStyle=n(r.ui.primary);g.fill();g.lineWidth=3;g.strokeStyle=l;g.stroke();
g.fillStyle=n(r.ui.primaryText);g.lineWidth=2;g.lineJoin='round';
g.beginPath();g.moveTo(46,7.5);g.lineTo(55,16.5);g.lineTo(50,16.5);g.lineTo(50,24.5);g.lineTo(42,24.5);g.lineTo(42,16.5);g.lineTo(37,16.5);
g.closePath();g.fill();g.stroke();
},
bossDamage(g){
g.lineWidth=3;g.strokeStyle=l;
g.fillStyle=n(r.ui.text);
g.beginPath();g.arc(32,28,20,Math.PI*0.9,Math.PI*2.1);g.lineTo(46,46);g.lineTo(18,46);g.closePath();g.fill();g.stroke();
eA(g,22,42,20,12,3);g.fill();g.stroke();
g.fillStyle=n(r.ui.danger);
g.beginPath();g.arc(24,30,6,0,Math.PI*2);g.fill();
g.beginPath();g.arc(40,30,6,0,Math.PI*2);g.fill();
g.fillStyle=l;g.beginPath();g.moveTo(32,36);g.lineTo(29,42);g.lineTo(35,42);g.closePath();g.fill();
},
};


function nq(g){
g.lineWidth=4;g.strokeStyle=l;g.lineJoin='round';
g.fillStyle=n(r.ui.text);
for(let i=-1;i<=1;i+=2){
g.beginPath();g.moveTo(32+i*30,32);g.lineTo(32+i*19,22);g.lineTo(32+i*19,42);g.closePath();g.fill();g.stroke();
}
g.beginPath();g.arc(32,32,13,0,Math.PI*2);g.fillStyle=u(r.ui.text,0.35);g.fill();
g.beginPath();g.arc(32,32,8,0,Math.PI*2);g.fillStyle=n(r.ui.text);g.fill();g.stroke();
}


const eN=Object.freeze({sound:100,music:70,haptics:true,quality:'auto',reducedMotion:null,hcGates:false,largeText:false,sensitivity:1,
nightBright:false,leftHanded:false});






export class UI{
constructor(e){
this.ctx=e;

this.debugPanel=null;

this._doc=null;
this._el=null;
this._screens=null;
this._unsubs=[];
this._domOff=[];
this._mq=null;
this._mqReduced=false;


this._pct=null;
this._opa=null;
this._secs=null;
this._ringCache=new Map();
this._iconCache=new Map();


this._clock=0.5;this._clock=0;
this._tclock=0.5;this._tclock=0;
this._hudAcc=0.5;this._hudAcc=0;
this._reduced=false;
this._blur=false;
this._htmlDirty=false;
this._uiScale=1;
this._uiScaleStr='';


this._current='boot';
this._beforeSettings=null;
this._pendingSet=false;
this._pendingId=null;
this._pendingTimer=0;
this._onPendingTimer=()=>{this._pendingTimer=0;if(this._pendingSet)this._flushPendingScreen();};




this._downStamp=0;
this._shownStamp=0;
this._shownWait=0;
this._shownAt=0;
this._paintArmed=false;
this._inUpdate=false;
this._hudArm=false;


this._paintRaf=0;
this._onPaintFrame=()=>{this._paintRaf=0;if(this._shownWait>0){this._shownWait=0;this._armPaintMark();}};
this._onPaintMark=()=>{
if(!this._paintArmed)return;
this._paintArmed=false;
this._shownStamp=Math.min(this._perfMs(),this._shownAt+eJ);
};
this._lastReal=0.5;this._lastReal=0;
this._ncTagText='';
this._ncTagGaps=[];
this._ncTagCheck=false;
this._bootHiding=false;
this._bootProgress=0.5;this._bootProgress=0;
this._bootPct=-1;
this._bootStep=-1;
this._bootCaptionSet=false;
this._pq=null;
this.runReady=true;
this._runWait=null;
this._prewarmAnims=[];
this._bootHold=false;
this._bootHideReq=false;
this._film=0;
this._filmLines=null;this._filmTimer=0;this._filmHeld=false;


this._fireShown=false;
this._fireId='';
this._fireBusy=-1;
this._fireCount=-1;
this._fireRingId='';
this._fireRingStr=null;
this._fireRing=-1;
this._fireDur=0.5;this._fireDur=0;
this._fireClickUntil=0;
this._fireEmptyUntil=0;
this._fireAnim=null;
this._fireIcons=new Map();
this._gpSeen=false;
this._gpOk=true;
this._gpA=false;
this._startingBtn=null;
this._hudVisible=false;
this._lastCompleteEndless=false;
this._saveDirty=false;
this._shopBadge=false;
this._prevBest=-1;
this._volatileShown=false;
this._fsAvailable=false;
this._iconsReady=false;


this._hudResetPending=false;
this._runLevel=1;
this._runEndless=false;
this._tickFrac=new Float32Array(f);
this._tickCount=0;
this._ticksDirty=false;
this._tickEls=null;
this._txPct=null;



this._progFrac=0.5;this._progFrac=0;
this._progDirty=false;
this._progIdx=-1;
this._skullPulse=false;
this._skullDirty=false;
this._skullAnim=null;


this._coinShown=-1;
this._coinValue=0.5;this._coinValue=0;
this._coinFrom=0.5;this._coinFrom=0;
this._coinTo=0.5;this._coinTo=0;
this._coinT=0.5;this._coinT=0;
this._coinTween=false;
this._coinTotal=0.5;this._coinTotal=0;
this._coinHold=false;


this._puId=['','',''];
this._puDur=new Float64Array(m);
this._puStart=new Float64Array(m);
this._puLeft=new Float64Array(m);
this._puFlash=new Uint8Array(m);
this._puCount=0;
this._puEls=null;
this._puShownId=['','',''];
this._puRing=new Int16Array(m);
this._puSec=new Int16Array(m);
this._puOpa=new Int16Array(m);
this._puRings=[null,null,null];

this._puIcon=['','',''];
this._puColor=new Int32Array(m).fill(-1);
this._puHud=new Uint8Array(m);


this._plates=0;
this._platesShown=-1;
this._shieldAnchorOk=false;
this._shieldW=0;
this._shieldH=0;
this._shieldX=-0.5;this._shieldX=-1;
this._shieldY=-0.5;this._shieldY=-1;


this._lx=0.5;this._lx=0;this._ly=0.5;this._ly=0;this._lhw=0.5;this._lhw=0;this._lhh=0.5;this._lhh=0;
this._appW=0;this._appH=0;
this._px=null;


this._progDist=0.5;this._progDist=0;
this._progLen=0.5;this._progLen=0;
this._skullShown=true;
this._metresShown=-1;


this._pointerMode=false;


this._bossShowPending=false;
this._bossOn=false;
this._bossName='';
this._bossMini=false;
this._bossHold=false;
this._bossTwins=false;
this._bossFrac=0.5;this._bossFrac=1;
this._bossPhase=1;
this._bossShieldUp=false;
this._bossDirty=false;
this._bossHideAt=0.5;this._bossHideAt=0;
this._bossIdx=-1;
this._bossColor='';
this._bossRage=null;
this._bossColors=null;
this._lbOn=false;
this._lbShown=false;
this._ncPending=false;
this._ncLow=false;
this._ncUntil=0.5;this._ncUntil=0;
this._ncShown=false;





this._hintId='';
this._hintText='';
this._hintHideReq=false;
this._hintShown=false;
this._hintUntil=0.5;this._hintUntil=0;
this._hintAt=0.5;this._hintAt=0;
this._hintHold=0.5;this._hintHold=0;
this._hintKey=null;
this._hintPri=false;
this._hintEv=-1;
this._hintMarked=false;
this._hintCut=false;
this._hintTone='';
this._handAnim=null;
this._hqId=new Array(a).fill('');
this._hqText=new Array(a).fill('');
this._hqAt=new Float64Array(a);
this._hqHold=new Float64Array(a);
this._hqKey=new Array(a).fill(null);
this._hqPri=new Uint8Array(a);
this._hqEv=new Float64Array(a).fill(-1);
this._hqBack=new Uint8Array(a);
this._hqLen=0;
this._slowedRun=[];

this._ncdQ=[];
this._ncdShown=false;
this._ncOn=false;
this._ncdUntil=0.5;this._ncdUntil=0;
this._ncdHideReq=false;

this._guideBuilt=false;
this._guideRows=null;
this._guideSeen=[];
this._guideScrollTo=null;
this._guideNew=-1;
this._guideHeads=null;
this._codexMigrated=false;

this._bossArch='';
this._bossPhaseLabel='';
this._bossPhaseUntil=0.5;this._bossPhaseUntil=0;
this._bossPhaseReq=false;
this._lbDock=false;
this._lbDockN=-1;

this._ro=null;
this._hintBoxOk=false;
this._hintBL=0;this._hintBT=0;this._hintBW=0;this._hintBH=0;
this._hintEdgeL=E[3];this._hintEdgeR=E[1];
this._hintShift=0;
this._shiftStr=null;


this._flashHex=-1;
this._flashCss='';
this._flashCssDirty=false;
this._flashA0=0.5;this._flashA0=0;
this._flashDur=0.5;this._flashDur=0;
this._flashT=0.5;this._flashT=0;
this._flashOn=false;
this._flashOpa=-1;
this._vigHex=-1;
this._vigCss='';
this._vigCssDirty=false;
this._vigDur=0.5;this._vigDur=0;
this._vigT=0.5;this._vigT=0;
this._vigA0=0.5;this._vigA0=1;
this._vigOn=false;
this._vigOpa=-1;


this._coinPosDirty=true;
this._coinX=0.5;this._coinX=0;this._coinY=0.5;this._coinY=0;
this._mx=0.5;this._mx=0;this._my=0.5;this._my=0;
this._puPosDirty=true;
this._puPos=new Float32Array(m*2+6);
this._puPosOk=new Uint8Array(m+3);


this._cmp={level:1,stars:0,coins:0,survivors:0,eBoss:0,score:0,kills:0,gates:0,piles:0,boss:0,bonus:0,
bonusStars:0,bonusSurv:0,split:false,
typeKey:'standard',eTarget:0,metric:0,modeKills:0,bonusMode:0,hard:null};
this._cmpFresh=false;
this._cmpAnimating=false;
this._cmpT=0.5;this._cmpT=0;
this._cmpStarsShown=0;
this._cmpCoinShown=-1;


this._cmpDrive=false;
this._cmpBase=0;
this._cmpWalletFrom=0;
this._fail={level:1,fraction:0,coinsKept:0,idle:false,cause:'',base:'',counted:true,hold:false,holdActions:0,surgesCleared:0,kills:0,total:0,hard:null};
this._end={distance:0,score:0,best:0,coins:0,chunks:0,newBest:false};


this._cards=null;
this._cardIconsDone=false;
this._shopNoteText='';


this._confirmArmed=false;
this._confirmUntil=0;
this._confirmArmedAt=0;


this._lvRows=null;
this._lvPage=0;this._lvPages=1;
this._lvSwipe={id:-1,on:false,x:0,y:0,t:0,dx:0};
this._lvWheel={t:0,sum:0};
this._lvAnim=null;
this._hardMode=false;
this._hardL=0;
this._hardMods=0;
this._lvScrollPending=false;


this._fatalShown=false;
this._fatalMsg='';
this._errorTimer=0;
this._pendingErr='';
this._debugText='';


this._onClickDom=(e)=>this._click(e);
this._onInputDom=(e)=>this._input(e,false);
this._onChangeDom=(e)=>this._input(e,true);
this._onKeyDom=(e)=>this._key(e);
this._onWheelDom=(e)=>this._wheel(e);
this._onFirePointer=(e)=>this._firePointer(e);
this._onActionPointer=(e)=>this._actionPointer(e);
this._onGamepad=()=>{this._gpSeen=true;};


this._onPointerDom=(e)=>{
if(this._paintArmed)this._onPaintMark();
if(e&&e.isTrusted&&e.timeStamp>0)this._downStamp=e.timeStamp;
if(!this._pointerMode)this._setPointerMode(true);
};
this._onFsChange=()=>this._fsChanged();
this._onFsRefused=()=>this._syncFullscreenButton();
this._scrollLists=null;
this._fadeLists=[];
this._fadeCss=[];
this._bnRoom=-1;
this._onListScroll=(e)=>{if(e&&e.currentTarget)this._listFade(e.currentTarget);};
this._onSwipe=(e)=>this._swipe(e);
this._onMqChange=()=>this._mediaChanged();
this._onErrorTimeout=()=>this._hideErrorToast();
this._onResize=(e)=>this._observed(e);
this._bitmapsReq=0;
this._blobUrls=[];
this._shieldWaiting=false;
this._focusPending=null;


this._dbLabel='';
this._dbAccent=-1;
this._dbShownLabel='';
this._dbShownAccent=-1;
this._dbReq=false;
this._dbHideReq=false;
this._dbShown=false;
this._dbUntil=0.5;this._dbUntil=0;
this._dbAnim=null;
this._dbAnimPaused=false;

this._dbNew=false;
this._dbKicker='';
this._dbShownKicker=null;
this._dbShownNew=false;
this._dbShownAt=0.5;this._dbShownAt=0;
this._dbDur=0.5;this._dbDur=0;
this._dbAnimMs=-1;
this._puOn=false;
this._runDistrict='';
this._dbKickColor=-1;
this._dbShownKickColor=-2;



this._typesOn=null;
this._runETarget=0;
this._briefKey='';
this._briefReq=false;
this._clockAt=0;
this._clockFor=0;
this._clockShown=-1;
this._clockWarn=false;
this._clockReq=-1;
this._clockMode=0;

this._hkSegs=0;
this._hkFilled=0;
this._hkEnd='skull';
this._hkLabel='';
this._hkProgDirty=false;
this._hkSegsShown=-1;this._hkEndShown='';this._hkLabelShown=null;
this._hcText='';this._hcRed=false;this._hcDirty=false;this._hcShownOn=false;this._hcShownText='';
this._anN=0;
this._anId=[];this._anX=[];this._anY=[];this._anState=[];this._anLabel=[];
this._anDirty=false;
this._anEls=null;
this._tapSeq=0;
this._ac={on:false,id:'',icon:'',label:'',badge:-1,disabled:false};
this._acDirty=false;
this._acShown={on:false,icon:'',label:'',badge:-2,disabled:false};
this._acClickUntil=0;
this._acAnim=null;
this._hb={text:'',kicker:'',color:-1,seconds:0,top:false};
this._hbReq=false;this._hbShown=false;this._hbUntil=0;this._hbTop=false;
this._hbShownKicker=null;this._hbShownColor=-2;
this._hlb=[];this._hlbNext=0;this._hlbOn=false;


this._swReg=null;
this._swHadController=false;
this._swWaiting=null;
this._swUpdate=false;
this._swShown=false;
this._swDirty=false;
this._swReloading=false;
this._swCheckedAt=0.5;this._swCheckedAt=0;
this._swFailed=false;
this._swCheckTimer=0;

this._swPageSw='';
this._swPageKnown=false;
this._swCand=null;
this._swCandInfo=null;
this._swCandDone=false;
this._swAskTimer=[0,0];
this._swAskPort=[null,null];
this._swAskGen=[0,0];
this._onSwCheck=()=>this._swCheckNow();


this._onSwReturn=(e)=>{
if(this._doc.hidden){clearTimeout(this._swCheckTimer);this._swCheckTimer=0;}else if(e.persisted!==false)this._swMaybeCheck(true);
};
this._onSwController=()=>this._swControllerChanged();
this._onSwUpdateFound=()=>{const e=this._swReg;if(e&&e.installing)this._swTrack(e.installing);};
}






init(){
const e=typeof document!=='undefined'?document:null;
this._doc=e;
if(!e)return this;
this._buildTables();
this._typesOn=nw()?na:null;
this._cacheDom(e);
this._buildPills(e);
this._buildTicks(e);
this._buildShopCards(e);
this._buildSegments(e);
this._applyStaticText(e);
this._buildTypeUi(e);
this._hideUnsupported();
this._wireDom(e);
this._subscribe();
this._probeMedia();
this._applyHtmlClasses();
const t=this._el;
this.debugPanel=t.debug||null;
if(t.debug)t.debug.hidden=!(this.ctx.config&&this.ctx.config.debug);
this._fsAvailable=this._probeFullscreen();


if(t.rowFullscreen&&t.rowFullscreen.hidden===this._fsAvailable)t.rowFullscreen.hidden=!this._fsAvailable;
try{
const r=e.documentElement.style;
r.setProperty('--screen-fade',tR+'ms');
r.setProperty('--hint-bottom',String(tJ));
r.setProperty('--hint-maxw',tQ+'%');
r.setProperty('--hint-alpha',String(tZ));
}catch(_){}


for(let i=0;i<P.length;i++){
const t=this._screens[P[i]];
if(t){try{t.classList.add('enter');}catch(_){}}
}
if(t.hud){try{t.hud.classList.add('enter');}catch(_){}}
this._observe();
this._swInit();
this.showScreen('boot');
this.refit();
this._pq=this._prewarmSteps();
this.runReady=false;
return this;
}


dispose(){
for(let i=0;i<this._unsubs.length;i++){
try{this._unsubs[i]();}catch(_){}
}
this._unsubs.length=0;
for(let i=0;i<this._domOff.length;i++){
const r=this._domOff[i];
try{r[0].removeEventListener(r[1],r[2],r[3]);}catch(_){}
}
this._domOff.length=0;
if(this._mq){
try{
if(typeof this._mq.removeEventListener==='function')this._mq.removeEventListener('change',this._onMqChange);
else if(typeof this._mq.removeListener==='function')this._mq.removeListener(this._onMqChange);
}catch(_){}
this._mq=null;
}
if(this._errorTimer){try{clearTimeout(this._errorTimer);}catch(_){}this._errorTimer=0;}
if(this._pendingTimer){try{clearTimeout(this._pendingTimer);}catch(_){}this._pendingTimer=0;}
if(this._paintRaf){try{cancelAnimationFrame(this._paintRaf);}catch(_){}this._paintRaf=0;}
this._cancelAnim(this._skullAnim);this._skullAnim=null;
this._cancelAnim(this._bossRage);this._bossRage=null;
this._cancelAnim(this._handAnim);this._handAnim=null;
this._cancelAnim(this._dbAnim);this._dbAnim=null;
this._cancelAnim(this._acAnim);this._acAnim=null;
this._swReg=null;this._swWaiting=null;
if(this._swCheckTimer){try{clearTimeout(this._swCheckTimer);}catch(_){}this._swCheckTimer=0;}
this._swAskEnd(ti);this._swAskEnd(ts);this._swCand=null;
if(this._ro){try{this._ro.disconnect();}catch(_){}this._ro=null;}
for(let i=0;i<this._blobUrls.length;i++){try{URL.revokeObjectURL(this._blobUrls[i]);}catch(_){}}
this._blobUrls.length=0;
this._bitmapsReq=0;
}





_buildTables(){
const o=new Array(D+1);
for(let i=0;i<=D;i++)o[i]=(i/(D/100))+'%';
this._pct=o;
const p=new Array(R+1);
for(let i=0;i<=R;i++)p[i]=String(i/R);
this._opa=p;
const s=new Array(M);
for(let i=0;i<M;i++)s[i]=e.hud.seconds(i);
this._secs=s;
const k=new Array(J);
for(let i=0;i<J;i++)k[i]=i+'px';
this._px=k;


const h=new Array(D+1),a=new Array(D+1);
for(let i=0;i<=D;i++){
const e=i/(D/100);
h[i]='translateX('+(e-100)+'%)';
a[i]='translateX('+e+'%)';
}
this._txFill=h;
this._txPct=a;
const d=new Array(y*2+1);
for(let i=-y;i<=y;i++)d[i+y]=(i*eF)+'px 0px';
this._shiftStr=d;
const t=r.ui;
this._bossColors={base:n(t.bossBar),p2:n(t.bossBarPhase2),p3:n(t.bossBarPhase3),shield:n(t.bossBarShield)};
}

_cacheDom(r){
const n=(e)=>nk(r,e);
const t={
app:this.ctx.app||n('app'),ui:n('ui'),hud:n('hud'),
btnPause:n('btn-pause'),progressLabel:n('progress-label'),progressFill:n('progress-fill'),progressSquad:n('progress-squad'),
progressSkull:n('progress-skull'),progressTicks:n('progress-ticks'),
coins:n('coins'),coinsValue:n('coins-value'),coinIcon:null,
powerups:n('powerups'),shield:n('shield'),shieldValue:n('shield-value'),shieldIcon:null,
bossbar:n('bossbar'),bossName:n('boss-name'),bossTrack:n('boss-track'),bossFill:n('boss-fill'),
letterbox:n('letterbox'),letterboxBottom:n('letterbox-bottom'),
hint:n('hint'),hintHand:n('hint-hand'),hintText:n('hint-text'),namecard:n('namecard'),ncLabel:null,ncName:null,
flash:n('flash'),vignette:n('vignette'),
scene:n('scene'),btnScene:n('btn-scene'),sceneText:n('scene-text'),sceneSkip:n('scene-skip'),
bootBar:n('boot-bar'),bootFill:n('boot-fill'),bootText:n('boot-text'),
btnSettings:n('btn-settings'),titleCoins:n('title-coins'),titleCoinsValue:null,btnPlay:n('btn-play'),titleCaption:n('title-caption'),
btnShop:n('btn-shop'),btnLevels:n('btn-levels'),btnEndless:n('btn-endless'),btnFullscreen:n('btn-fullscreen'),version:n('version'),
levelGrid:n('level-grid'),levelsPage:n('levels-page'),levelsRange:n('levels-range'),btnLevelsPrev:n('btn-levels-prev'),btnLevelsNext:n('btn-levels-next'),btnLevelsEndless:n('btn-levels-endless'),shopCoins:n('shop-coins'),shopCoinsValue:null,shopList:n('shop-list'),
setSound:n('set-sound'),setMusic:n('set-music'),setHaptics:n('set-haptics'),setQuality:n('set-quality'),
setReduced:n('set-reduced'),setHc:n('set-hc'),setLarge:n('set-large'),setSens:n('set-sens'),btnResetSave:n('btn-reset-save'),
setFullscreen:n('set-fullscreen'),rowFullscreen:n('row-fullscreen'),
qualityNote:n('quality-note'),shopNote:n('shop-note'),pauseControls:n('pause-controls'),retryNote:n('retry-note'),
btnResume:n('btn-resume'),btnRestart:n('btn-restart'),btnPauseSettings:n('btn-pause-settings'),btnQuit:n('btn-quit'),
completeTitle:n('complete-title'),stars:null,completeCoins:n('complete-coins'),completeBreakdown:n('complete-breakdown'),
completeBest:n('complete-best'),btnNext:n('btn-next'),btnReplay:n('btn-replay'),btnCompleteShop:n('btn-complete-shop'),btnCompleteHome:n('btn-complete-home'),
gameoverLevel:n('gameover-level'),gameoverInfo:n('gameover-info'),btnRetry:n('btn-retry'),btnGameoverShop:n('btn-gameover-shop'),btnHome:n('btn-home'),
endlessStats:n('endless-stats'),btnEndlessRetry:n('btn-endless-retry'),btnEndlessHome:n('btn-endless-home'),
overlayMsg:n('overlay-msg'),overlayText:n('overlay-text'),
errorBox:n('error-box'),errorText:n('error-text'),btnReload:n('btn-reload'),
debug:n('debug'),
btnFire:n('btn-fire'),fireRing:null,fireIcon:null,fireBadge:null,fireLabel:null,fireKey:null,
districtBanner:n('district-banner'),dbText:null,titleDistrict:null,btnUpdate:n('btn-update'),updText:null,
dbKicker:null,ncTag:null,lbCount:null,bnName:null,bnPhase:null,

newcard:n('newcard'),ncdIcon:null,ncdKicker:null,ncdName:null,ncdLine:null,
guideList:n('guide-list'),btnGuide:n('btn-guide'),btnPauseGuide:n('btn-pause-guide'),levelsLegend:n('levels-legend'),

briefBadge:n('brief-badge'),briefName:n('brief-name'),briefTagline:n('brief-tagline'),briefRows:n('brief-rows'),briefGoal:n('brief-goal'),
hudCounter:n('hud-counter'),hudAnchors:n('hud-anchors'),btnAction:n('btn-action'),actIcon:null,actLabel:null,actBadge:null,
hudBanner:n('hud-banner'),hbKicker:null,hbText:null,progressSegs:n('progress-segs'),bossClock:n('boss-clock'),
levelsLegend2:n('levels-legend2'),completeKicker:n('complete-kicker'),completeLine:n('complete-line'),
gameoverTitle:n('gameover-title'),gameoverTip:n('gameover-tip'),
setLeft:n('set-lefthand'),setNight:n('set-night'),rowNight:n('row-night'),playType:null,nextType:null,
btnHard:n('btn-hard'),btnHardMode:n('btn-hard-mode'),hardKicker:n('hard-kicker'),hardMark:n('hard-mark'),
hardChips:n('hard-chips'),hardBest:n('hard-best'),btnHardGo:n('btn-hard-go'),completeHard:n('complete-hard'),btnNormal:n('btn-normal'),
};
try{if(t.districtBanner)t.dbText=t.districtBanner.querySelector('.db-text');}catch(_){t.dbText=null;}

if(t.districtBanner&&t.dbText){
try{
t.dbKicker=t.districtBanner.querySelector('.db-kicker');
if(!t.dbKicker){
t.dbKicker=r.createElement('span');t.dbKicker.className='db-kicker';t.dbKicker.hidden=true;
t.districtBanner.insertBefore(t.dbKicker,t.dbText);
}
}catch(_){t.dbKicker=null;}
}
if(t.newcard){
try{
t.ncdIcon=t.newcard.querySelector('.ncd-icon');t.ncdKicker=t.newcard.querySelector('.ncd-kicker');
t.ncdName=t.newcard.querySelector('.ncd-name');t.ncdLine=t.newcard.querySelector('.ncd-line');
}catch(_){t.ncdIcon=null;}
if(t.ncdKicker)t.ncdKicker.textContent=e.codex.kicker;
}


if(t.bossName){
t.bossName.textContent='';
t.bnName=r.createElement('span');t.bnName.className='bn-name';
t.bnPhase=r.createElement('span');t.bnPhase.className='bn-phase';t.bnPhase.hidden=true;
t.bossName.appendChild(t.bnName);t.bossName.appendChild(t.bnPhase);
}

if(t.letterboxBottom){
t.lbCount=r.createElement('span');t.lbCount.className='lb-count';t.lbCount.hidden=true;
t.letterboxBottom.appendChild(t.lbCount);
}
try{if(t.btnUpdate)t.updText=t.btnUpdate.querySelector('.upd-text');}catch(_){t.updText=null;}
if(t.btnFire){
try{
t.fireRing=t.btnFire.querySelector('.fire-ring');
t.fireIcon=t.btnFire.querySelector('.fire-icon');
t.fireBadge=t.btnFire.querySelector('.fire-badge');
t.fireLabel=t.btnFire.querySelector('.fire-label');
t.fireKey=t.btnFire.querySelector('.fire-key');
}catch(_){t.fireRing=null;t.fireIcon=null;t.fireBadge=null;t.fireLabel=null;t.fireKey=null;}
if(t.fireLabel)t.fireLabel.textContent=e.fire.label;
if(t.fireKey)t.fireKey.textContent=e.fire.key;
t.btnFire.setAttribute('aria-label',e.fire.label);
}

if(t.titleCaption){
t.titleDistrict=r.createElement('span');
t.titleDistrict.className='caption-district';
}
try{if(t.coins)t.coinIcon=t.coins.querySelector('.coin-icon');}catch(_){t.coinIcon=null;}
try{if(t.shield)t.shieldIcon=t.shield.querySelector('.shield-icon');}catch(_){t.shieldIcon=null;}
try{const e=n('stars');t.stars=e?e.querySelectorAll('i'):null;}catch(_){t.stars=null;}

t.titleCoinsValue=this._fillCoinPill(r,t.titleCoins);
t.shopCoinsValue=this._fillCoinPill(r,t.shopCoins);

if(t.namecard){
t.namecard.textContent='';
t.ncLabel=r.createElement('span');t.ncLabel.className='nc-label';t.ncLabel.textContent=e.boss.label;
t.ncName=r.createElement('span');t.ncName.className='nc-name';

t.ncTag=r.createElement('span');t.ncTag.className='nc-tag';
t.namecard.appendChild(t.ncLabel);t.namecard.appendChild(t.ncName);t.namecard.appendChild(t.ncTag);
}

if(t.progressFill&&t.progressFill.parentNode&&t.progressFill.parentNode.id!=='progress-clip'){
try{
const n=r.createElement('div');
n.id='progress-clip';
t.progressFill.parentNode.insertBefore(n,t.progressFill);
n.appendChild(t.progressFill);
}catch(_){}
}

if(t.letterbox)t.letterbox.style.height=eu+'%';
if(t.letterboxBottom)t.letterboxBottom.style.height=eu+'%';

if(t.bossTrack){
try{
const r=t.bossTrack.querySelectorAll('.tick');
for(let i=0;i<r.length&&i<B.phaseThresholds.length;i++)r[i].style.left=(B.phaseThresholds[i]*100)+'%';
}catch(_){}
}
this._el=t;
const o={};
for(let i=0;i<P.length;i++)o[P[i]]=n(th[P[i]]);
this._screens=o;

const s={};
const S=Object.keys(eK);
for(let i=0;i<S.length;i++)s[S[i]]=n(eK[S[i]]);
this._scrollLists=s;
for(let i=0;i<eX.length;i++){const e=n(eX[i]);if(e)this._fadeLists.push(e);}
}


_fillCoinPill(r,a){
if(!a)return null;
let t=null;
try{t=a.querySelector('.pill-value');}catch(_){t=null;}
if(t)return t;
a.textContent='';
const n=r.createElement('span');n.className='coin-icon';n.setAttribute('aria-hidden','true');
t=r.createElement('span');t.className='pill-value';
a.appendChild(n);a.appendChild(t);
a.setAttribute('aria-label',e.aria.coins);
return t;
}

_buildPills(t){
const a=this._el.powerups;
const s=[];
if(a)a.textContent='';
for(let i=0;i<m;i++){
const e=t.createElement('div');e.className='pill pu';e.hidden=true;
const i=t.createElement('div');i.className='ring';
const r=t.createElement('span');r.className='pu-icon';r.setAttribute('aria-hidden','true');
const n=t.createElement('span');n.className='pu-time';
e.appendChild(i);e.appendChild(r);e.appendChild(n);
if(a)a.appendChild(e);
s.push({root:e,ring:i,icon:r,time:n});
}
this._puEls=s;
}

_buildTicks(r){
const t=this._el.progressTicks;
const s=[];
if(t)t.textContent='';
for(let i=0;i<f;i++){
const n=r.createElement('i');n.className='tick';n.hidden=true;
if(t)t.appendChild(n);
s.push(n);
}
this._tickEls=s;
}

_buildShopCards(t){
const u=this._el.shopList;
const h={};
if(u)u.textContent='';
for(let s=0;s<S.length;s++){
const o=S[s];
const p=X[o];
const a=t.createElement('div');a.className='card';a.dataset.id=o;
const r=t.createElement('span');r.className='card-icon';r.setAttribute('aria-hidden','true');
const n=t.createElement('div');n.className='card-body';
const d=t.createElement('div');d.className='card-name';d.textContent=p.name;


const g=t.createElement('div');g.className='card-what';g.textContent=p.desc||'';
const l=t.createElement('div');l.className='pips';
const f=[];
for(let i=0;i<p.ranks;i++){const a=t.createElement('i');l.appendChild(a);f.push(a);}
const w=t.createElement('div');w.className='card-effect';
const b=t.createElement('div');b.className='card-estimate';
n.appendChild(d);n.appendChild(g);n.appendChild(l);n.appendChild(w);



const e=t.createElement('div');e.className='card-act';
const i=t.createElement('button');i.className='btn primary buy';i.dataset.id=o;i.type='button';
const c=t.createElement('span');c.className='coin-icon';c.setAttribute('aria-hidden','true');
const m=t.createElement('span');m.className='price';
i.appendChild(c);i.appendChild(m);
const k=t.createElement('div');k.className='card-then';
e.appendChild(i);e.appendChild(k);e.appendChild(b);
a.appendChild(r);a.appendChild(n);a.appendChild(e);
if(u)u.appendChild(a);
h[o]={card:a,icon:r,name:d,what:g,pips:f,pipsHost:l,effect:w,estimate:b,buy:i,bIcon:c,price:m,then:k,iconDone:false,tip:''};
}
this._cards=h;
}


_buildSegments(r){
const a=[[this._el.setQuality,e.settings.qualityOptions],[this._el.setSens,e.settings.sensitivityOptions],
[this._el.setNight,e.types.nightBright]];
for(let i=0;i<a.length;i++){
const t=a[i][0],p=a[i][1];
if(!t)continue;
const e=String(t.getAttribute('data-options')||'').split(',');
t.textContent='';
t.setAttribute('role','group');
for(let i=0;i<e.length;i++){
const a=e[i].trim();
if(!a)continue;
const n=r.createElement('button');
n.type='button';
n.dataset.value=a;
n.textContent=p&&p[a]!==undefined?p[a]:a;
n.setAttribute('aria-pressed','false');
t.appendChild(n);
}
}
}


_applyStaticText(g){
const t=this._el;
const s=(e,t)=>{if(e&&typeof t==='string')e.textContent=t;};
s(t.btnPlay,e.title.play);s(t.btnShop,e.title.shop);s(t.btnLevels,e.title.levels);s(t.btnEndless,e.title.endless);
s(t.btnResume,e.pause.resume);s(t.btnRestart,e.pause.restart);s(t.btnPauseSettings,e.pause.settings);s(t.btnQuit,e.pause.quit);
s(t.btnNext,e.complete.next);s(t.btnReplay,e.complete.replay);s(t.btnCompleteShop,e.complete.shop);
s(t.btnRetry,e.gameover.retry);s(t.btnGameoverShop,e.gameover.shop);
s(t.btnEndlessRetry,e.endless.retry);
s(t.btnResetSave,e.settings.resetSave);s(t.btnReload,e.errors.reload);
s(t.bootText,e.boot.text);


s(t.qualityNote,e.settings.qualityNote);s(t.retryNote,e.gameover.retryNote);
const n=(e,t)=>{if(e&&typeof t==='string')e.setAttribute('aria-label',t);};
n(t.btnPause,e.aria.pause);n(t.btnSettings,e.aria.settings);n(t.btnFullscreen,e.aria.fullscreen);


const i=e.aria.home||e.gameover.home;
n(t.btnCompleteHome,i);n(t.btnHome,i);n(t.btnEndlessHome,i);
n(t.coins,e.aria.coins);

const p=e.update||null;
s(t.updText,p&&typeof p.ready==='string'?p.ready:'Update — tap to reload');
n(t.btnUpdate,p&&typeof p.aria==='string'?p.aria:'Update ready. Reload to update the game');

n(t.btnGuide,e.aria.guide);n(t.btnPauseGuide,e.aria.guide);
if(t.levelsLegend){
try{const a=t.levelsLegend.querySelector('.legend-text');if(a)a.textContent=e.levels.legend;}catch(_){}
}
const o={levels:e.levels.title,shop:e.shop.title,settings:e.settings.title,pause:e.pause.title,gameover:e.gameover.title,endless:e.endless.title,
guide:e.codex.title};
const P=Object.keys(o);
for(let i=0;i<P.length;i++){
const e=this._screens?this._screens[P[i]]:null;
if(!e)continue;
try{const a=e.querySelector('h1');if(a)a.textContent=o[P[i]];}catch(_){}
}
try{
const r=g.querySelectorAll('#ui .logo');
for(let i=0;i<r.length;i++)r[i].textContent=e.boot.logo;
const a=g.querySelectorAll('#ui [data-back]:not([data-keep])');
for(let i=0;i<a.length;i++){a[i].textContent=e.common.back;a[i].setAttribute('aria-label',e.aria.back);}
}catch(_){}



const a=[[t.setSound,e.settings.sound],[t.setMusic,e.settings.music],[t.setHaptics,e.settings.haptics],
[t.setQuality,e.settings.quality],[t.setReduced,e.settings.reducedMotion],[t.setHc,e.settings.hcGates],
[t.setLarge,e.settings.largeText],[t.setSens,e.settings.sensitivity],[t.setFullscreen,e.settings.fullscreen]];
for(let i=0;i<a.length;i++){
const t=a[i][0];
if(!t||!t.parentNode)continue;
const e=t.parentNode.firstChild;
if(e&&e.nodeType===1&&e.classList&&e.classList.contains('row-label'))e.textContent=a[i][1];
else if(e&&e.nodeType===3)e.nodeValue=a[i][1];
t.setAttribute('aria-label',a[i][1]);
}
}





_buildTypeUi(r){
const t=this._el;
const i=(e)=>{
if(!e)return null;
const n=r.createElement('span');n.dataset.keep='btn-tt';n.className='btn-tt';n.hidden=true;n.setAttribute('aria-hidden','true');
e.appendChild(n);
return n;
};
t.playType=i(t.btnPlay);
t.nextType=i(t.btnNext);
const s=(e,t)=>(e?e.querySelector(t):null);
t.actIcon=s(t.btnAction,'.act-icon');t.actLabel=s(t.btnAction,'.act-label');t.actBadge=s(t.btnAction,'.act-badge');
t.hbKicker=s(t.hudBanner,'.hb-kicker');t.hbText=s(t.hudBanner,'.hb-text');
if(t.hudAnchors){
this._anEls=[];
for(const e of t.hudAnchors.children)this._anEls.push({root:e,label:e.lastChild,x:-1,y:-1,cls:'',text:null});
}
for(const e of r.querySelectorAll('.hud-label'))this._hlb.push({node:e,id:'',text:'',x:0,y:0,seconds:0,until:0,req:false});

for(const e of tz){
const a=s(t.levelsLegend2,'.lg-'+e+' .tt');
if(a)a.style.setProperty('--tt-color',n(o[e].color));
}
}


_hideUnsupported(){
const p=this._el.setHaptics;
if(p&&!hasHaptics){
try{const t=p.closest('.row');if(t)t.hidden=true;}catch(_){}
}
}



_observe(){
if(typeof ResizeObserver!=='function')return;
const e=this._el;
try{
const t=new ResizeObserver(this._onResize);
if(e.hint)t.observe(e.hint);
if(e.shield)t.observe(e.shield);
if(e.app)t.observe(e.app);

if(e.coins)t.observe(e.coins);
if(e.bossTrack)t.observe(e.bossTrack);
this._ro=t;
}catch(_){this._ro=null;}
for(let i=0;i<this._fadeLists.length;i++)this._observeList(this._fadeLists[i]);
}



_observeList(p){
const t=this._ro;
if(!t||!p)return;
try{
t.observe(p);
for(let i=p.firstElementChild;i;i=i.nextElementSibling)t.observe(i);
}catch(_){}
}







_listFade(e){
const t=e.scrollHeight-e.clientHeight;
const p=e.scrollTop;
let n=false,r=false;
if(t>1){
const a=this._fadeStyle(e);
const b=a?parseFloat(a.paddingTop)||0:0;
const s=a?parseFloat(a.paddingBottom)||0:0;
n=p>b+1;
r=p<t-s-1;
}
try{
const t=e.classList;
if(t.contains('fade-t')!==n)t.toggle('fade-t',n);
if(t.contains('fade-b')!==r)t.toggle('fade-b',r);
}catch(_){}
}



_fadeStyle(a){
const r=this._fadeLists;
for(let i=0;i<r.length;i++){
if(r[i]!==a)continue;
let e=this._fadeCss[i];
if(e===undefined){
const t=this._doc?this._doc.defaultView:null;
try{e=t&&typeof t.getComputedStyle==='function'?t.getComputedStyle(a):null;}catch(_){e=null;}
this._fadeCss[i]=e;
}
return e;
}
return null;
}

_observed(r){
const p=this._el;
if(!p)return;
let n=false;
let e=false;
let s=0;
const a=this._fadeLists;
for(let i=0;i<r.length;i++){
const o=r[i].target;
let t=-1;
for(let i=0;i<a.length;i++)if(o===a[i]||o.parentElement===a[i]){t=i;break;}
if(t>=0){
s|=1<<t;
}else if(o===p.coins||o===p.bossTrack){
e=true;
}else if(o===p.shield){
const a=p.shield.offsetWidth,i=p.shield.offsetHeight;
if(a>0&&i>0){this._shieldW=a;this._shieldH=i;}
}else{
n=true;
}
}
if(n&&p.hint){
const t=p.hint;
const n=t.offsetWidth,s=t.offsetHeight;
if(this._hintShown&&n>0&&s>0){
this._hintBL=t.offsetLeft;this._hintBT=t.offsetTop;this._hintBW=n;this._hintBH=s;
this._hintBoxOk=true;

const a=p.hud&&p.hud.classList.contains('action-on')?getComputedStyle(t):null;
this._hintEdgeL=a?Math.max(E[3],parseFloat(a.left)||0):E[3];
this._hintEdgeR=a?Math.max(E[1],parseFloat(a.right)||0):E[1];
}else{
this._hintBoxOk=false;
}
}
for(let i=0;i<a.length;i++)if(s&(1<<i))this._listFade(a[i]);
if(e)this._bossNameRoom();
}






_bossNameRoom(){
const t=this._el;
const a=t.bossbar,r=t.bossTrack,p=t.coins;
if(!a||!r||!p)return;
const n=r.offsetWidth,s=p.offsetWidth;
if(!(n>0)||!(s>0)||r.offsetParent!==a||p.offsetParent!==a.offsetParent)return;
let e=Math.floor(p.offsetLeft-(a.offsetLeft+r.offsetLeft+n)+aS-1);
if(e<0)e=0;
if(e===this._bnRoom)return;
this._bnRoom=e;
try{a.style.setProperty('--bn-room',e+'px');}catch(_){}
}

_listen(e,a,r,i){
if(!e||typeof e.addEventListener!=='function')return;
try{
e.addEventListener(a,r,i);
this._domOff.push([e,a,r,i]);
}catch(_){}
}

_wireDom(a){
const e=this._el;
this._listen(e.ui,'click',this._onClickDom,false);
const t=this._screens.settings;
this._listen(t,'input',this._onInputDom,false);
this._listen(t,'change',this._onChangeDom,false);
if(typeof window!=='undefined'){
this._listen(window,'keydown',this._onKeyDom,true);
this._listen(window,'pointerdown',this._onPointerDom,true);
this._listen(window,'gamepadconnected',this._onGamepad,false);
}


this._setPointerMode(true);


this._listen(e.btnFire,'pointerdown',this._onFirePointer,false);
this._listen(e.btnAction,'pointerdown',this._onActionPointer,false);

this._listen(e.app,'wheel',this._onWheelDom,{passive:true});

for(let i=0;i<this._fadeLists.length;i++)this._listen(this._fadeLists[i],'scroll',this._onListScroll,{passive:true});
for(const t of['pointerdown','pointermove','pointerup','pointercancel'])this._listen(e.levelGrid,t,this._onSwipe,{passive:true});
this._listen(a,'fullscreenchange',this._onFsChange,false);
this._listen(a,'webkitfullscreenchange',this._onFsChange,false);
this._listen(a,'fullscreenerror',this._onFsRefused,false);
this._listen(a,'webkitfullscreenerror',this._onFsRefused,false);


if(e.btnReload&&e.btnReload.dataset)e.btnReload.dataset.wired='1';
}

_subscribe(){
const p=this.ctx.events;
if(!p)return;
const n=(e,t)=>{this._unsubs.push(p.on(e,t));};
n('state:change',(p)=>this._onState(p));

n('coins:change',(p)=>{if(p&&Number.isFinite(p.total)){this._coinTotal=p.total;this._coinHold=true;}});
n('save:change',()=>{this._saveDirty=true;});
n('level:start',(p)=>this._onLevelStart(p));
n('district:change',(p)=>this._onDistrictChange(p));
n('level:progress',(p)=>{if(p){this._progFrac=p.fraction;this._progDist=p.distance;this._progLen=p.length;this._progDirty=true;}});
n('level:runup',()=>{this._skullPulse=true;this._skullDirty=true;});

n('weapon:start',(p)=>{if(p){this._pillAdd(p.id,p.duration);this._hintActed('fire');}});
n('weapon:end',(p)=>{if(p)this._pillRemove(p.id);});
n('gear:start',(p)=>{if(p&&Number.isFinite(p.duration))this._pillAdd(p.id,p.duration);});
n('gear:end',(p)=>{if(p)this._pillRemove(p.id);});
n('armor:change',(p)=>{if(p)this._plates=p.plates|0;});
n('boss:spawn',(p)=>this._onBossSpawn(p));
n('boss:intro',(p)=>this._onBossIntro(p));
n('boss:hp',(p)=>{if(p){this._bossFrac=p.fraction;this._bossDirty=true;}});
n('boss:phase',(p)=>this._onBossPhase(p));
n('boss:shield',(p)=>{if(p){this._bossShieldUp=!!p.up;this._bossDirty=true;}});
n('boss:dead',()=>this._onBossDead());
n('hint:show',(p)=>{if(p)this.showHint(p.id,p.text,p);});
n('hint:release',(p)=>{if(p)this._releaseHint(p.key);});
n('codex:new',(p)=>this._onCodexNew(p));
n('boss:fight',(p)=>this._onBossFight(p));
n('boss:enrage',()=>this._onBossEnrage());

n('hud:progress',(p)=>this._onHudProgress(p));
n('hud:counter',(t)=>{this._hcText=t.on?t.text:'';this._hcRed=!!t.red;this._hcDirty=true;});
n('hud:anchors',(p)=>this._onHudAnchors(p));
n('hud:action',(t)=>{Object.assign(this._ac,t);this._acDirty=true;});
n('hud:banner',(t)=>{this._hb.kicker='';this._hb.color=-1;this._hb.top=false;Object.assign(this._hb,t);this._hbReq=true;});
n('hud:pill',(p)=>this._onHudPill(p));
n('level:complete',(p)=>this._copyComplete(p));
n('level:failed',(p)=>this._copyFailed(p));
n('endless:end',(p)=>this._copyEndless(p));
n('quality:change',(t)=>{
const n=!!(t&&t.params&&t.params.blur);
if(n!==this._blur){this._blur=n;this._htmlDirty=true;}
});
n('scene:start',(p)=>this._onScene(p));
n('scene:line',(p)=>this._onSceneLine(p.n));
n('scene:end',(p)=>this._onSceneEnd(p));
n('settings:change',(t)=>{
if(t&&(t.key==='largeText'||t.key==='reducedMotion'||t.key==='hcGates'||t.key==='leftHanded'))this._htmlDirty=true;
});
n('error',(p)=>{
if(!p)return;
if(p.fatal)this.showError(p.message,true);
else this._pendingErr=typeof p.message==='string'&&p.message?p.message:e.errors.generic;
});
}

_probeMedia(){
try{
if(typeof window!=='undefined'&&typeof window.matchMedia==='function'){
const e=window.matchMedia('(prefers-reduced-motion: reduce)');
if(e){
this._mq=e;
this._mqReduced=!!e.matches;
if(typeof e.addEventListener==='function')e.addEventListener('change',this._onMqChange);
else if(typeof e.addListener==='function')e.addListener(this._onMqChange);
}
}
}catch(_){this._mq=null;this._mqReduced=false;}
}

_mediaChanged(){
this._mqReduced=this._mq?!!this._mq.matches:nb();
this._htmlDirty=true;
}

_settings(){
const e=this.ctx.save;
let t=null;
try{t=e?e.settings:null;}catch(_){t=null;}
return t||eN;
}


_applyHtmlClasses(){
this._htmlDirty=false;
const t=this._doc;
if(!t||!t.documentElement)return;
const e=this._settings();
const p=e.reducedMotion===null||e.reducedMotion===undefined?this._mqReduced:!!e.reducedMotion;
this._reduced=p;
const a=t.documentElement.classList;
try{
a.toggle('reduced-motion',p);
a.toggle('large-text',!!e.largeText);
a.toggle('hc-gates',!!e.hcGates);
a.toggle('left-handed',!!e.leftHanded);
a.toggle('blur',this._blur);
}catch(_){}
this._coinPosDirty=true;
this._puPosDirty=true;
}

_probeFullscreen(){
if(this.ctx.config&&this.ctx.config.isArtifact)return false;
try{
const t=this._doc;
const e=t.documentElement;
const p=!!(t.fullscreenEnabled||t.webkitFullscreenEnabled);
const a=e.requestFullscreen||e.webkitRequestFullscreen;
if(!p||typeof a!=='function')return false;
if(typeof window!=='undefined'&&typeof window.matchMedia==='function'){
const e=window.matchMedia('(display-mode: fullscreen)');
if(e&&e.matches)return false;
}
return true;
}catch(_){
return false;
}
}











setBootProgress(i){
if(!this._el||!this._txFill)return;
const a=Number.isFinite(i)?Y(i,0,1):0;
if(a<this._bootProgress)return;
this._bootProgress=a;
const t=this._el.bootFill;
if(t){

try{if(t.classList.contains('creep'))t.classList.remove('creep');}catch(_){}
t.style.transform=this._txFill[Math.round(a*D)];
}
const n=this._el.bootBar;
const e=Math.round(a*100);
if(n&&e!==this._bootPct){
this._bootPct=e;
try{n.setAttribute('aria-valuenow',String(e));}catch(_){}
}
if(!this._bootCaptionSet){
let t=0;
while(t<eP.length&&a>=eP[t])t++;
this._writeBootCaption(t);
}
}



setBootCaption(e){
this._bootCaptionSet=true;
this._writeBootCaption(Number.isFinite(e)?e|0:0);
}

_writeBootCaption(t){
const p=e.boot.steps;
const n=this._el?this._el.bootText:null;
if(!p||p.length===0||!n)return;
const a=Y(t,0,p.length-1);
if(a===this._bootStep)return;
this._bootStep=a;
n.textContent=p[a];
}



hideBoot(){
this.setBootProgress(1);
this._setupIcons();
if(this._pq)this._pq.last=this._pq.frame+aq-eV;
if(this._bootHold)this._bootHideReq=true;else this._bootHiding=true;
}











prewarm(e,t){
const p=this._pq;
if(!p)return Promise.resolve();
if(e)p.all=true;
if(t)p.onProgress=t;
if(p.boot)return p.boot;
this._bootHold=true;
p.boot=new Promise((t)=>{
let e=0;

const i=()=>{
const a=++e,t=()=>{if(a===e){e++;b();}};
if(typeof requestAnimationFrame==='function')requestAnimationFrame(t);
setTimeout(t,az);
};
const b=()=>{
if(this._pq===p)this._prewarmFrame(p,eG,1);
if(p.onProgress)p.onProgress(p.next/(p.all?p.steps.length:p.runEnd));
if(this._pq===p&&(p.all||!this.runReady)){i();return;}
this._bootHold=false;
if(this._bootHideReq){this._bootHideReq=false;this._bootHiding=true;}
t();
};
i();
});
return p.boot;
}




_prewarmFrame(p,r,i){
const a=p.shown;
p.frame++;
while(a.length>0&&p.frame-a[1]>=ax){
const t=a.splice(0,2)[0];
if(a.indexOf(t)<0)this._prePaint(t,false);
}
if(p.frame===p.last)this._prewarmStill();
const e=this.runReady?p.steps.length:p.runEnd;
if(p.next===e){
if(a.length>0)return;
if(this.runReady)this._pq=null;else this._prewarmRestore();
return;
}
if(i>0&&p.frame<p.last+i)return;
const t=this._realNow();
do{
let t=null;
this._prewarmStill();
try{t=p.steps[p.next]();}catch(_){t=null;}
p.next++;
if(!t)continue;
p.last=p.frame+(this._prewarmAnims.length>0?aj:0);
for(const e of t)if(e){this._prePaint(e,true);a.push(e,p.last);}
return;
}while(p.next<e&&(this._realNow()-t)*1000<r);
}

_prePaint(t,a){t.classList.toggle('prewarm',a);t.inert=a;}

_prewarmStill(){
for(const e of this._prewarmAnims)this._cancelAnim(e);
this._prewarmAnims.length=0;
}




_prewarmIdle(){
const p=this._pq,a=this.ctx.state.current;
if(this._film||(a!=='title'&&a!=='levels'&&a!=='shop')||(this.runReady&&this.ctx.level.starting))this._prewarmHide(p);
else if(this.runReady||!this._runWait)this._prewarmFrame(p,ak,eV);
else if(p.spin)p.spin=false;
else this._prewarmFrame(p,eG,0);
}

_prewarmHide(e){
for(let i=0;i<e.shown.length;i+=2)this._prePaint(e.shown[i],false);
e.shown.length=0;
}


prepareRun(){
if(this.runReady)return Promise.resolve();
if(!this._runWait){
const r=this._runWait={promise:null,done:null};
r.promise=new Promise((t)=>{r.done=t;});
this._pq.spin=true;
}
return this._runWait.promise;
}


dropPrewarm(){
const e=this._pq;
if(!e)return;
this._prewarmHide(e);
this._pq=null;
if(!this.runReady)this._prewarmRestore();
}







_prewarmSteps(){
const t=this._el,p=this._screens,r=[];
const o=(i)=>{r.push(()=>{i();return null;});};

const s=(a,r,p)=>{const e=this._animate(a,r,p);if(e){e.currentTime=p.duration/2;e.playbackRate=1e-3;}this._prewarmAnims.push(e);};
const a=t.bossbar,c=this._bossColors;

for(let i=0;i<3;i++)o(()=>this._buildResultBitmap(i));
o(()=>{if(this._htmlDirty)this._applyHtmlClasses();this._setupIcons();});
r.push(()=>(p.title.hidden?[p.title]:null));

for(const e of Object.keys(j.icons.ofItem).concat(j.icons.row2))o(()=>this._iconUrl(e));
for(const e of ae)o(()=>this._fireIconUrl(e));
for(const e of PICKUPS.items)o(()=>this.ctx.fx.flightIcon(e));
for(let i=0;i<4;i++)o(()=>this.ctx.fx.prime());

r.push(()=>{
if(t.bnName)t.bnName.textContent=e.boss.label;
if(t.ncName)t.ncName.textContent=e.boss.label;



s(a,tm,ty);s(t.letterbox,tg,et);
s(t.letterboxBottom,tv,et);s(t.namecard,d,x);
this._setClock(1);
if(t.bossClock){t.bossClock.textContent=this._secs[4];t.bossClock.classList.add('warn');}
return[t.hud,a,t.namecard,t.letterbox,t.letterboxBottom];
});

for(const i of[2,3])r.push(()=>{
t.bnPhase.textContent=e.boss.phase(i);t.bnPhase.hidden=false;
a.classList.remove('phase2');a.classList.add('phase'+i,'phase-flash');
t.bossFill.style.background=i===2?c.p2:c.p3;
t.bossFill.style.transform=this._txFill[Math.round((i===2?eB:eW)*D)-1];
if(i===3)s(t.bossFill,ew,ex);
t.flash.style.opacity=this._opa[R>>1];
return[t.hud,a];
});
r.push(()=>this._prewarmHudKit());
r.push(()=>{
if(t.hintText)t.hintText.textContent=g.shoot||'';
if(t.hintHand)t.hintHand.hidden=false;
if(t.shieldValue)t.shieldValue.textContent=e.hud.shield(3);
const p=this._puEls?this._puEls[0]:null;
if(p){
const e='weapon.minigun';
this._applyIcon(p.icon,this._iconUrl(e));
const t=this._ringStrings(e);
p.ring.style.background=t[v>>1];
p.time.textContent=this._secs[9];




s(p.root,d,x);
}



const a=t.districtBanner;
if(a){
let p=Z[0];
for(let i=1;i<Z.length;i++)if(Z[i].name.length>p.name.length)p=Z[i];
if(t.dbText)t.dbText.textContent=p.name;
if(t.dbKicker&&e.district){t.dbKicker.textContent=e.district.kicker(p.index);t.dbKicker.hidden=false;}
a.classList.add('db-new');
a.style.setProperty('--db-accent',n(Z[0].accent));a.style.setProperty('--db-glow',u(Z[0].accent,ef));
s(a,tt,ta);
}

if(t.newcard)this._prewarmNewCard();
if(t.hint)t.hint.setAttribute('data-tone','warn');

if(t.btnFire){
this._applyIcon(t.fireIcon,this._fireIconUrl(C.rocket.id));
if(t.fireRing)t.fireRing.style.background=this._ringStrings(C.rocket.id)[v];
if(t.fireBadge){t.fireBadge.textContent=e.fire.badge(2);t.fireBadge.hidden=false;}
t.btnFire.classList.add('ready');
s(t.btnFire,d,x);
}
this.ctx.fx.sampleFlights(0);
return[t.hud,t.hint,t.shield,p?p.root:null,a,t.btnFire,t.newcard];
});


r.push(()=>{
t.vignette.style.opacity=this._opa[R>>1];
t.btnFire.classList.replace('ready','busy');
this.ctx.fx.sampleFlights(1);
return[t.hud,t.btnFire];
});
for(const e of[2,3])r.push(()=>{
s(t.fireIcon,ew,ex);
if(e===3)s(t.btnFire,eb,ek);
this.ctx.fx.sampleFlights(e);
return[t.hud,t.btnFire];
});
r.push(()=>{this._briefKey='horde';this._fillBrief();return[p.brief];});
r.push(()=>{
const e=this._cmp;


e.level=1;e.stars=1;e.coins=1340;e.survivors=20;e.eBoss=140;e.kills=120;e.gates=60;e.piles=30;e.boss=40;e.bonus=20;
e.bonusStars=15;e.bonusSurv=5;e.split=true;
e.typeKey='horde';e.eTarget=140;e.metric=20;e.modeKills=11642;e.bonusMode=10;e.score=48210;
this._cmpFresh=false;
this._enterComplete();
this._cmpAnimating=false;


s(t.stars[0],tf,tb);
return[p.complete];
});


r.push(()=>{this._fail.level=2;this._fail.coinsKept=1234;this._fail.counted=false;this._fillGameover();return[p.gameover];});
r.push(()=>{this._fillEndless();return[p.endless];});
const m=r.length;



const i=(e,t)=>o(()=>{if(p[e].hidden)t();});
const T=(e,t)=>{i(e,t);r.push(()=>(p[e].hidden?[p[e]]:null));};
for(const e of S)o(()=>this._drawCardIcon(e));
T('shop',()=>this._fillShop());
i('levels',()=>this._fillLevels(true));
T('settings',()=>this._syncSettings());
T('pause',()=>this._fillPauseControls());
for(const e of ZOMBIES.common.types)o(()=>this._faceUrl(e));
i('guide',()=>this._fillGuide(false));
if(this._hardUnlocked())T('hard',()=>{this._hardL=this._highestUnlocked();this._hardMods=this.ctx.save.settings.hardMods;this._fillHard();});
return{steps:r,runEnd:m,next:0,frame:0,last:0,spin:false,shown:[],all:false,boot:null,onProgress:null};
}


_prewarmHudKit(){
const a=this._appW,l=this._appH*0.7,n='NO KITS';
this._onHudProgress({variant:'segments',segments:3,filled:1,endIcon:'barricade',label:''});
this._hcText='1,240';
this._onHudAnchors({n:3,list:[{id:0,x:a*0.25,y:l,state:'repair',label:n},{id:1,x:a*0.5,y:l,state:'gap',label:n},{id:2,x:a*0.75,y:l,state:'nokits',label:n}]});
Object.assign(this._ac,{on:true,icon:'kit',label:n,badge:3});
Object.assign(this._hb,{text:n,kicker:n,seconds:9});
this._hbReq=true;
this._onHudPill({id:'l',text:n,x:a/2,y:l,seconds:9});
this._syncHudProgress();this._syncCounter();this._syncAnchors();this._syncAction();this._updateHudBanner(this._tclock);this._updateHudLabels(this._tclock);
return[this._el.hud];
}


_prewarmNewCard(){
const t=this._el;
const p=e.codex.entries;
let n='troop.medic',s=0;
for(const e of U.cards){const a=p[e]?(p[e].card||''):'';if(a.length>s){s=a.length;n=e;}}
if(t.ncdName)t.ncdName.textContent=p[n].name;
if(t.ncdLine)t.ncdLine.textContent=p[n].card||p[n].line;
this._fillCodexIcon(t.ncdIcon,n);
try{t.newcard.style.setProperty('--ncd-accent',this._codexAccent(n));}catch(_){}
}



_prewarmRestore(){
const t=this._el;
this._cmp.stars=0;this._cmp.coins=0;

this._cmp.eBoss=0;this._cmp.bonusStars=0;this._cmp.bonusSurv=0;this._cmp.split=false;
Object.assign(this._cmp,{typeKey:'standard',eTarget:0,metric:0,modeKills:0,bonusMode:0,score:0});
this._fail.level=1;this._fail.coinsKept=0;this._fail.counted=true;
if(t.bnName)t.bnName.textContent=this._bossName;

t.bnPhase.hidden=true;
t.bossbar.classList.remove('phase2','phase3','phase-flash');
t.bossFill.style.background=t.bossFill.style.transform='';
this._bossColor='';
t.flash.style.opacity=t.vignette.style.opacity=this._opa[0];
this.ctx.fx.sampleFlights(-1);
if(t.hintText)t.hintText.textContent='';
if(t.shieldValue)t.shieldValue.textContent='';
this._platesShown=-1;
this._puShownId[0]='';
this._puRing[0]=-1;
this._puSec[0]=-1;

this._fireId='';this._fireRingId='';this._fireRing=-1;this._fireCount=-1;this._fireBusy=-1;
if(t.btnFire)t.btnFire.classList.remove('ready','busy');
this._prewarmStill();
this._dbShownLabel='';
this._dbShownAccent=-1;

this._dbShownKicker=null;
this._dbShownNew=true;
if(t.hint)t.hint.removeAttribute('data-tone');
this._hintTone='';
if(t.ncdIcon)t.ncdIcon.dataset.id='';

this._setClock(0);
this._hkSegs=0;this._hkEnd='skull';this._hcText='';this._anN=0;this._ac.on=false;
this._syncHudProgress();this._syncCounter();this._syncAnchors();this._syncAction();this._hideHudBanner();this._updateHudLabels(1e9);
this.runReady=true;
if(this._runWait)this._runWait.done();
}










_buildResultBitmap(e){
const t=1<<e;
if((this._bitmapsReq&t)!==0||!this._doc)return;
const a=this._screens?this._screens.complete:null;
if(!a)return;
this._bitmapsReq|=t;
if(e===0)this._bitmapVar(a,'--rays',512,(g,k)=>{
const e=k/2,m=20;
g.fillStyle=u(r.ui.coin,0.13);
for(let i=0;i<m;i++){
const r=(i/m)*Math.PI*2,a=r+Math.PI/m;
g.beginPath();g.moveTo(e,e);g.arc(e,e,e,r,a);g.closePath();g.fill();
}
g.globalCompositeOperation='destination-in';
const t=g.createRadialGradient(e,e,0,e,e,e);
t.addColorStop(0,'rgba(0,0,0,1)');t.addColorStop(0.15,'rgba(0,0,0,1)');t.addColorStop(1,'rgba(0,0,0,0)');
g.fillStyle=t;
g.fillRect(0,0,k,k);
});
const i=(e)=>(g,k)=>{
const P=am;
const i=(t)=>{
const n=(1-2*t)*k/100,a=t*k;
g.beginPath();
for(let i=0;i<P.length;i+=2){const x=a+P[i]*n,y=a+P[i+1]*n;if(i===0)g.moveTo(x,y);else g.lineTo(x,y);}
g.closePath();
};
g.lineJoin='round';
i(0);g.fillStyle=l;g.fill();
const t=g.createLinearGradient(0,0.11*k,0,0.89*k);
if(e){t.addColorStop(0,n(r.ui.coinHi!==undefined?r.ui.coinHi:0xFFF3B0));t.addColorStop(0.45,n(r.ui.coin));t.addColorStop(1,'#FF9A1F');}
else{t.addColorStop(0,'#3B4560');t.addColorStop(1,'#232A3C');}
i(0.11);g.fillStyle=t;g.fill();
if(e){
const t=g.createLinearGradient(0.2*k,0.1*k,0.5*k,0.6*k);
t.addColorStop(0,'rgba(255,255,255,0.75)');t.addColorStop(0.55,'rgba(255,255,255,0)');
g.fillStyle=t;g.fill();
}
};
if(e===1)this._bitmapVar(a,'--star-empty',256,i(false));
else if(e===2)this._bitmapVar(a,'--star-on',256,i(true));
}



_bitmapVar(a,r,e,i){
let t=null;
try{
t=this._doc.createElement('canvas');
t.width=e;t.height=e;


const a=t.getContext('2d',aE);
if(!a)return;
i(a,e);
}catch(_){return;}
const n=(e)=>{
if(!e||!this._screens)return;
if(e.indexOf('blob:')===0)this._blobUrls.push(e);
try{a.style.setProperty(r,'url("'+e+'")');}catch(_){}
};
try{
if(typeof t.toBlob==='function'&&typeof URL!=='undefined'&&typeof URL.createObjectURL==='function'){
t.toBlob((p)=>{if(p){try{n(URL.createObjectURL(p));}catch(_){}}},'image/png');
}else{
n(t.toDataURL('image/png'));
}
}catch(_){}
}







showScreen(o,p){
if(!this._el)return;
const e=o===undefined||o===null?null:o;
if(e!==null&&th[e]===undefined)return;
const a=this._current;
if(p){
if(e==='complete'){this._copyComplete(p);this._cmpFresh=true;}
else if(e==='gameover')this._copyFailed(p);
else if(e==='endless')this._copyEndless(p);
}


const r=e!==null&&K[e]===true;
if(r&&K[a]!==true)this._beforeSettings=a;
if(a==='guide'&&e!=='guide')this._closeGuide();


if(a==='complete'&&e!=='complete'&&!r&&this._cmpAnimating)this._finishCompleteAnim(false);
const s=r?this._beforeSettings:e;
const d=this._screens;
for(let i=0;i<P.length;i++){
const o=P[i];
const t=d[o];
if(!t)continue;
let a=o===e;
let n=false;
if(!a&&r&&o===s&&o!=='pause'&&o!=='boot'){a=true;n=true;}
if(!a&&o==='boot'&&this._bootHold)a=true;
if(a&&t.inert)this._prePaint(t,false);
if(t.hidden===a)t.hidden=!a;

try{if(t.classList.contains('under')!==n)t.classList.toggle('under',n);}catch(_){}
}
this._bootHiding=false;
const l=s===null||no[s]===true;
const t=this._el.hud;
if(t&&t.hidden===l)t.hidden=!l;
this._hudVisible=l;

const m=s==='complete'||s==='gameover'||s==='endless';
if(t){try{if(t.classList.contains('results')!==m)t.classList.toggle('results',m);}catch(_){}}
if(this._el.btnPause)this._el.btnPause.hidden=e!==null;


if(this.debugPanel){try{this.debugPanel.classList.toggle('menu',e!==null);}catch(_){}}
if(e===null&&this._el.overlayMsg)this._el.overlayMsg.hidden=true;
if(e!=='settings'&&this._confirmArmed)this._disarmReset();
this._current=e;



if(e!==a){
this._shownStamp=Infinity;
this._shownAt=this._perfMs();
this._paintArmed=false;
this._shownWait=1;
if(this._inUpdate){this._shownWait=0;this._armPaintMark();}
else if(!this._paintRaf&&typeof requestAnimationFrame==='function'){
try{this._paintRaf=requestAnimationFrame(this._onPaintFrame);}catch(_){this._paintRaf=0;}
}

if(e===null)this._hudArm=a!=='pause';
}

switch(e){
case'title':this._fillTitle();break;
case'levels':this._fillLevels(K[a]!==true);break;
case'shop':this._fillShop();break;
case'settings':this._syncSettings();break;
case'guide':this._fillGuide(true);break;
case'pause':this._fillPauseControls();this._syncGuideBadge();break;
case'complete':this._enterComplete();break;
case'gameover':this._fillGameover();break;
case'endless':this._fillEndless();break;
case'brief':this._fillBrief();break;
case'hard':this._fillHard();break;
default:break;
}
if(e==='complete'||e==='gameover'||e==='endless'){



const e=this.ctx.save;
if(e&&e.data){
if(this._cmpDrive){this._coinTotal=e.data.coins;this._coinHold=false;this._coinTween=false;}
else this._walletSync(e.data.coins,true);
}
}



const i=e===null?this._el.hud:d[e];
if(e!==a)this._focusPending=e===null?this._el.app:(i||null);

if(e!==null&&e!=='pause'&&e!=='brief'&&!r)this._hintQueueClear(true);

this._coinPosDirty=true;
this._puPosDirty=true;
ev.id=e;
ev.prev=a;
const c=this.ctx.events;
if(c)c.emit('ui:screen',ev);
const n=this.ctx.render;
if(n)n.dirty=true;

if((e==='title'||e==='levels')&&this._hardUnlocked()&&!this.ctx.save.hintDone('hard.unlock')){
this._markHint('hard.unlock');
this._markHint('seen:mode.hard');
this.showScreen('hardnew');
}
}


refit(){
const t=this._doc;
if(!t||!t.documentElement)return;
const e=this._el?this._el.app:null;
let a=e?e.clientWidth:0,i=e?e.clientHeight:0;
if(!(a>0&&i>0)){
try{a=window.innerWidth;i=window.innerHeight;}catch(_){a=h;i=es;}
if(!(a>0&&i>0)){a=h;i=es;}
}
const r=Y(Math.min(a/h,i/es),tA,tN);
const n=r.toFixed(3);
if(n!==this._uiScaleStr){
this._uiScaleStr=n;
try{t.documentElement.style.setProperty('--ui',n);}catch(_){}
}
this._uiScale=r;
this._appW=a;
this._appH=i;
this._coinPosDirty=true;
this._puPosDirty=true;
if(!this._ro)this._shieldW=0;
}


showError(i,p){
const t=this._el;
const a=typeof i==='string'&&i.length>0?i:(p?e.errors.fatal:e.errors.generic);
if(!t||!t.errorBox)return;
if(p){
if(this._fatalShown&&a===this._fatalMsg)return;
this._fatalShown=true;
this._fatalMsg=a;
if(this._errorTimer){try{clearTimeout(this._errorTimer);}catch(_){}this._errorTimer=0;}
if(t.errorText)t.errorText.textContent=a;
if(t.btnReload)t.btnReload.hidden=false;
try{t.errorBox.classList.add('fatal');t.errorBox.classList.remove('toast');}catch(_){}
t.errorBox.hidden=false;



if(t.overlayText)t.overlayText.hidden=true;
if(t.btnReload){try{t.btnReload.focus({preventScroll:true});}catch(_){}}
return;
}
if(this._fatalShown)return;
if(t.errorText)t.errorText.textContent=a;
if(t.btnReload)t.btnReload.hidden=true;
try{t.errorBox.classList.add('toast');t.errorBox.classList.remove('fatal');}catch(_){}
t.errorBox.hidden=false;
if(this._errorTimer){try{clearTimeout(this._errorTimer);}catch(_){}}
try{this._errorTimer=setTimeout(this._onErrorTimeout,at);}catch(_){this._errorTimer=0;}
}


flash(a,e,i){
const t=Number.isFinite(a)?a>>>0:r.flash.white;
if(t!==this._flashHex){this._flashHex=t;this._flashCss=n(t);this._flashCssDirty=true;}
this._flashA0=Number.isFinite(i)?Y(i,0,1):1;
this._flashDur=Number.isFinite(e)&&e>0?e:F.flashes.bossPhase;
this._flashT=0;
this._flashOn=true;
}





vignette(a,e,i){
const t=Number.isFinite(a)?a>>>0:r.flash.red;
if(t!==this._vigHex){
this._vigHex=t;
this._vigCss='radial-gradient(ellipse at center, '+u(t,0)+' 45%, '+u(t,af)+' 100%)';
this._vigCssDirty=true;
}
this._vigDur=Number.isFinite(e)&&e>0?e:F.flashes.negVignette;
this._vigA0=Number.isFinite(i)?Y(i,0,1):1;
this._vigT=0;
this._vigOn=true;
}













showHint(i,o,r){
const e=typeof i==='string'?i:'';
let a=typeof o==='string'?o:(g[e]||'');
if(typeof a==='function')a=a();


if(e==='steer'&&g.steerDesktop&&eE())a=g.steerDesktop;
else if(e==='fire'&&g.fireDesktop&&eE())a=g.fireDesktop;
if(!a)return;
const n=!!(r&&r.priority);
if(e){
if(this._hintShown&&this._hintId===e)return;
for(let i=0;i<this._hqLen;i++){
if(this._hqId[i]!==e)continue;
if(!n||i===0)return;
this._hintQueueRemove(i);
break;
}



const i=e.lastIndexOf('.');
const a=i>0?e.charCodeAt(i+1):0;
if(i>0&&a>=48&&a<=57&&e.indexOf('boss.')===0){
const a=e.slice(0,i+1);
for(let i=this._hqLen-1;i>=0;i--){
const t=this._hqId[i];
if(t!==e&&t.length>a.length&&t.indexOf(a)===0)this._hintQueueRemove(i);
}
}
}
const p=this._hqId.length;
if(p<=0)return;

let t=0;
while(t<this._hqLen&&this._hqPri[t]===1)t++;
if(this._hqLen>=p){

this._hintQueueRemove(t<this._hqLen?t:0);
if(t>this._hqLen)t=this._hqLen;
}
const s=n?Math.min(t,this._hqLen):this._hqLen;
this._hintQueueInsert(s,e,a,r,n,false);

if(n&&this._hintShown&&!this._hintPri){
const e=this._tclock+tD;
if(this._hintUntil>e)this._hintUntil=e;
this._hintCut=true;
}
}


_hintQueueInsert(t,e,a,p,r,i){
const n=this._hqLen;
for(let i=n;i>t;i--){
this._hqId[i]=this._hqId[i-1];this._hqText[i]=this._hqText[i-1];this._hqAt[i]=this._hqAt[i-1];
this._hqHold[i]=this._hqHold[i-1];this._hqKey[i]=this._hqKey[i-1];this._hqPri[i]=this._hqPri[i-1];
this._hqEv[i]=this._hqEv[i-1];this._hqBack[i]=this._hqBack[i-1];
}
this._hqId[t]=e;
this._hqText[t]=a;
this._hqAt[t]=this._tclock;
this._hqHold[t]=p&&p.hold>0?p.hold:0;
this._hqKey[t]=p&&p.until!==undefined?p.until:null;
this._hqPri[t]=r?1:0;
this._hqEv[t]=p&&p.event>=0?p.event:-1;
this._hqBack[t]=i?1:0;
this._hqLen=n+1;
}


_hintQueueRemove(e){
const t=this._hqLen;
if(e<0||e>=t)return;
for(let i=e+1;i<t;i++){
this._hqId[i-1]=this._hqId[i];this._hqText[i-1]=this._hqText[i];this._hqAt[i-1]=this._hqAt[i];
this._hqHold[i-1]=this._hqHold[i];this._hqKey[i-1]=this._hqKey[i];this._hqPri[i-1]=this._hqPri[i];
this._hqEv[i-1]=this._hqEv[i];this._hqBack[i-1]=this._hqBack[i];
}
this._hqLen=t-1;
this._hqId[t-1]='';this._hqText[t-1]='';this._hqKey[t-1]=null;this._hqPri[t-1]=0;this._hqEv[t-1]=-1;this._hqBack[t-1]=0;
}


_releaseHint(e){
if(e===null||e===undefined)return;
for(let i=this._hqLen-1;i>=0;i--)if(this._hqKey[i]===e)this._hintQueueRemove(i);
if(this._hintShown&&this._hintKey===e){this._hintKey=null;this._hintCut=false;this._hintHideReq=true;}
}




_hintActed(e){
let n=false;
for(let i=this._hqLen-1;i>=0;i--)if(this._hqId[i]===e){this._hintQueueRemove(i);n=true;}
if(this._hintShown&&this._hintId===e){this._hintMarked=true;this._hintCut=false;this._hintHideReq=true;n=true;}
if(n)this._markHint(e);
}


hideHint(){
this._hintQueueClear(true);
}


coinIconScreenPos(e){
if(!e)return e;
if(this._coinPosDirty)this._measureCoin();
e.x=this._coinX;
e.y=this._coinY;
return e;
}







powerupIconScreenPos(a,e){
if(!e)return e;
if(a==='coins')return this.coinIconScreenPos(e);
if(this._puPosDirty){this._puPosOk.fill(0);this._puPosDirty=false;}
if(ea(a)&&this._el&&this._el.btnFire){
this._updateFire();
if(this._fireShown){
if(!this._puPosOk[k])this._measureInto(this._el.fireIcon||this._el.btnFire,k);
if(this._puPosOk[k]){e.x=this._puPos[k*2];e.y=this._puPos[k*2+1];return e;}
}
}
let t=-1;
for(let i=0;i<this._puCount;i++)if(this._puId[i]===a){t=i;break;}
if(t>=0){
this._syncPills();
if(!this._puPosOk[t])this._measureInto(this._puEls[t].icon,t);
if(this._puPosOk[t]){e.x=this._puPos[t*2];e.y=this._puPos[t*2+1];return e;}
}else if(a==='gear.armor'){
this._placeShield();
this._syncShield();
const t=m;
if(!this._puPosOk[t])this._measureInto(this._el.shieldIcon||this._el.shield,t);
if(this._puPosOk[t]){e.x=this._puPos[t*2];e.y=this._puPos[t*2+1];return e;}
}
const i=m+1;
if(!this._puPosOk[i])this._measureInto(this._el.powerups,i);
if(this._puPosOk[i]){e.x=this._puPos[i*2];e.y=this._puPos[i*2+1];return e;}
this._fallbackTop(e);
return e;
}


setDebugText(e){
const t=this.debugPanel;
if(!t)return;
let a=typeof e==='string'?e:String(e);
const n=this.ctx.crowd;
if(n&&n.active)a+=this._crowdDebugLine(n);
if(a===this._debugText)return;
this._debugText=a;
if(t.hidden&&this.ctx.config&&this.ctx.config.debug)t.hidden=false;
t.textContent=a;
}





_crowdDebugLine(t){
const e=t.stats(),r=e.drawn,a=this.ctx.hold,p=a&&a.active?a.botView:null;
const i=(t)=>(p.eased[t]?HORDE_GEN.firstMeet.threat:1);
return`crowd alive ${e.alive} | wait ${e.waiting}+${e.queued} | cap ${e.governorCap} | lod ${r[0]}/${r[1]}/${r[2]} | carpet ${e.carpetFront.toFixed(1)} | tick ${e.tickA.toFixed(2)}+${e.tickB.toFixed(2)} ms`
+(p?` | focus ${p.focusLevel} | threat ${i(0)}/${i(1)}/${i(2)} | acts ${p.holdActions}`:'')+'\n';
}



confirmReset(){
const t=this._el?this._el.btnResetSave:null;
const r=this._realNow();
if(!this._confirmArmed){
this._confirmArmed=true;
this._confirmArmedAt=r;
this._confirmUntil=this._clock+tK;
if(t){
t.textContent=e.settings.confirmReset;
try{t.classList.add('confirm');}catch(_){}
this._animate(t,tp,tw);
}
return;
}
if(r-this._confirmArmedAt<tX)return;
this._disarmReset();
const a=this.ctx;
const p=a.save;
if(p&&typeof p.reset==='function'){
try{p.reset();}catch(_){}
}

const d=this._settings();
const S=Object.keys(eN);
for(let i=0;i<S.length;i++)this._emitSetting(S[i],d[S[i]]!==undefined?d[S[i]]:eN[S[i]]);
this._applyHtmlClasses();
this._syncSettings();
this._saveDirty=true;
try{if(typeof location!=='undefined'&&location&&typeof location.reload==='function')location.reload();}catch(_){}
}


showOverlay(a){
const t=this._el;
if(!t||!t.overlayMsg)return;
if(t.overlayText)t.overlayText.textContent=typeof a==='string'&&a?a:e.reloadingGfx;
t.overlayMsg.hidden=false;
const n=this.ctx.render;
if(n)n.dirty=true;
}

hideOverlay(){
const t=this._el;
if(!t||!t.overlayMsg)return;
t.overlayMsg.hidden=true;
}





_mapState(e,p){
switch(e){
case'boot':return'boot';
case'title':return'title';
case'levels':return'levels';
case'shop':return'shop';
case'playing':return null;
case'paused':return p&&p.brief?'brief':'pause';
case'complete':return(p?!!p.endless:this._lastCompleteEndless)?'endless':'complete';
case'gameover':return'gameover';
default:return this._current;
}
}

_onState(t){
if(!t)return;
const e=t.to,p=t.data;
if(e!=='playing'&&e!=='paused'){
this._hintQueueClear(false);
this._dbReq=false;
this._dbHideReq=true;
this._ncdQ.length=0;
this._ncdHideReq=true;
}
if(e==='complete'&&p){
if(p.endless)this._copyEndless(p);
else{this._copyComplete(p);this._cmpFresh=true;}
}else if(e==='gameover'&&p){
this._copyFailed(p);
}
this._pendingId=this._mapState(e,p);
this._pendingSet=true;


if(!this._pendingTimer){
try{this._pendingTimer=setTimeout(this._onPendingTimer,aO);}catch(_){this._pendingTimer=0;}
}
}



_flushPendingScreen(){
this._pendingSet=false;
if(this._pendingTimer){try{clearTimeout(this._pendingTimer);}catch(_){}this._pendingTimer=0;}
this._clearStarting();
this.showScreen(this._pendingId);
}


_clearStarting(){
const t=this._startingBtn;
if(!t)return;
this._startingBtn=null;
try{t.classList.remove('starting');t.removeAttribute('aria-busy');}catch(_){}
}

_copyComplete(p){
if(!p)return;
const e=this._cmp;
if(Number.isFinite(p.level))e.level=p.level;
if(Number.isFinite(p.stars))e.stars=Y(p.stars|0,0,3);
if(Number.isFinite(p.coins))e.coins=p.coins;
if(Number.isFinite(p.survivors))e.survivors=p.survivors;
if(Number.isFinite(p.eBoss))e.eBoss=p.eBoss;
if(Number.isFinite(p.score))e.score=p.score;
const t=p.breakdown;
if(t){
e.kills=t.kills|0;e.gates=t.gates|0;e.piles=t.piles|0;e.boss=t.boss|0;e.bonus=t.bonus|0;

e.split=Number.isFinite(t.bonusStars)&&Number.isFinite(t.bonusSurvivors);
e.bonusStars=e.split?t.bonusStars|0:0;
e.bonusSurv=e.split?t.bonusSurvivors|0:0;
e.bonusMode=t.bonusMode|0;
}

e.typeKey=p.typeKey||'standard';
e.eTarget=p.eTarget>0?p.eTarget:e.eBoss;
e.metric=Number.isFinite(p.metric)?p.metric:e.survivors;
e.modeKills=p.stat?p.stat.kills|0:0;
e.hard=p.hard||null;
this._lastCompleteEndless=false;
}

_copyFailed(p){
if(!p)return;
const e=this._fail;
if(Number.isFinite(p.level))e.level=p.level;
if(Number.isFinite(p.fraction))e.fraction=p.fraction;
if(Number.isFinite(p.coinsKept))e.coinsKept=p.coinsKept;
e.idle=!!p.idle;

const t=p.stat;
e.cause=p.cause||'';
e.base=p.base||'';
e.counted=p.counted!==false;
e.hold=!!t&&p.base==='horde';
e.holdActions=t?t.holdActions|0:0;
e.surgesCleared=t?t.surgesCleared|0:0;
e.kills=t?t.kills|0:0;
e.total=t?t.total|0:0;
e.hard=p.hard||null;
}

_copyEndless(p){
if(!p)return;
const e=this._end;
if(Number.isFinite(p.distance))e.distance=p.distance;
if(Number.isFinite(p.score))e.score=p.score;
if(Number.isFinite(p.best))e.best=p.best;
if(Number.isFinite(p.coins))e.coins=p.coins;
if(Number.isFinite(p.chunks))e.chunks=p.chunks;
e.newBest=!!p.newBest;
this._lastCompleteEndless=true;
}

_tweenCoins(e){
this._coinFrom=this._coinValue;
this._coinTo=e;
this._coinT=0;
this._coinTween=true;
}









_walletSync(e,t){
if(!Number.isFinite(e)||this._cmpDrive)return;
this._coinTotal=e;
this._coinHold=false;
if(t){
if(this._coinTween&&e===this._coinTo)return;
if(!this._coinTween&&this._coinValue===e&&Math.round(e)===this._coinShown)return;
this._tweenCoins(e);
return;
}
this._coinFrom=this._coinTo=this._coinValue=e;
this._coinT=0;
this._coinTween=false;
this._writeWallet(Math.round(e));
}


_writeWallet(e){
if(e===this._coinShown)return;
this._coinShown=e;
const t=this._el;
const a=s(e);
if(t.coinsValue)t.coinsValue.textContent=a;
if(t.titleCoinsValue)t.titleCoinsValue.textContent=a;
if(t.shopCoinsValue)t.shopCoinsValue.textContent=a;
}

_onLevelStart(p){
if(!p)return;
this._runLevel=Number.isFinite(p.level)?p.level:1;
this._runEndless=!!p.endless;

this._runDistrict=typeof p.district==='string'?p.district:'';
this._dbReq=false;
this._dbHideReq=true;

const d=this._saveData();
const r=!this._runEndless&&d&&d.levels?d.levels[this._runLevel]:null;

const k=p.typeKey||'standard';
this._prevBest=r&&Number.isFinite(r.bestSurvivors)&&(typeof r.t==='string'&&r.t?r.t:'standard')===k?r.bestSurvivors:-1;

let s=0;
const a=p.script;
if(!this._runEndless&&a&&Array.isArray(a.events)&&a.length>0){
const e=a.events;
for(let i=0;i<e.length&&s<f;i++){
const t=e[i];
let n=t.type==='crate';
if(!n&&t.type==='gates'&&Array.isArray(t.lanes)){
for(let i=0;i<t.lanes.length;i++)if(t.lanes[i]&&t.lanes[i].op==='item'){n=true;break;}
}
if(n)this._tickFrac[s++]=Y(t.at/a.length,0,1);
}
}
this._tickCount=s;
this._ticksDirty=true;
this._progFrac=0;
this._progDirty=true;
this._skullPulse=false;
this._skullDirty=true;
this._puCount=0;
this._plates=0;
this._bossShowPending=false;
this._bossHideAt=0;
this._bossShieldUp=false;
this._bossPhase=1;
this._bossFrac=1;
this._lbOn=false;
this._ncPending=false;
this._ncUntil=0;
this._hintQueueClear(true);

this._slowedRun.length=0;
this._ncdQ.length=0;
this._ncdHideReq=true;
this._bossArch='';
this._bossPhaseReq=false;
this._bossPhaseUntil=0;
this._bossPhaseLabel='';
this._flashOn=false;
this._vigOn=false;
this._hudResetPending=true;
const t=this.ctx.save;



const i=p.typeKey||'standard',c=this.ctx.config;
this._runETarget=p.eTarget>0?p.eTarget:0;
this._hkSegs=0;this._hkFilled=0;this._hkLabel='';
this._hkEnd=aD[p.finale]||'skull';
this._hkProgDirty=true;
this._hcText='';this._hcDirty=true;
this._anN=0;this._anDirty=true;
this._ac.on=false;this._acDirty=true;
this._hbReq=false;this._hbUntil=0;
for(let i=0;i<this._hlb.length;i++){const e=this._hlb[i];e.req=false;e.node.hidden=true;}
this._hlbOn=false;
this._clockReq=0;
this._briefReq=!this._runEndless&&!!e.types.brief[i]&&W(this._runLevel,null,this._typesOn).key===i
&&!(c&&c.debug&&!this._typesOn)&&!!t&&!t.hintDone(to+i);
if(this._briefReq)this._briefKey=i;
const m=L[I+i];
if(!this._runEndless&&m&&t&&!t.hintDone(m))this._markHint(m);
const n=t&&t.data?t.data.coins:0;
this._cmpDrive=false;
this._coinFrom=n;this._coinTo=n;this._coinValue=n;this._coinT=0;this._coinTween=true;
this._coinTotal=n;this._coinHold=false;
}



_pillAdd(e,a,s,p,r){
if(typeof e!=='string'||!(a>0)||!Number.isFinite(a))return;
let t=-1;
const n=ea(e);
for(let i=0;i<this._puCount;i++){
const a=this._puId[i];
if(a===e||(n&&ea(a))){t=i;break;}
}
if(t<0){
if(this._puCount>=m){

let t=0;
for(let i=1;i<m;i++)if(this._puLeft[i]<this._puLeft[t])t=i;
this._pillRemoveAt(t);
}
t=this._puCount++;
}
this._puId[t]=e;
this._puDur[t]=a;
this._puHud[t]=r?1:0;
this._puIcon[t]=s||e;
this._puColor[t]=p>=0?p:-1;
this._puStart[t]=r?this._tclock:this._clock;
this._puLeft[t]=a;
this._puFlash[t]=1;
this._puShownId[t]='';
this._puPosDirty=true;
}

_pillRemove(e){
for(let i=0;i<this._puCount;i++){
if(this._puId[i]===e){this._pillRemoveAt(i);return;}
}
}

_pillRemoveAt(e){
for(let i=e;i<this._puCount-1;i++){
this._puId[i]=this._puId[i+1];
this._puDur[i]=this._puDur[i+1];
this._puStart[i]=this._puStart[i+1];
this._puLeft[i]=this._puLeft[i+1];
this._puFlash[i]=this._puFlash[i+1];
this._puHud[i]=this._puHud[i+1];this._puIcon[i]=this._puIcon[i+1];this._puColor[i]=this._puColor[i+1];
}
this._puCount--;
this._puId[this._puCount]='';
this._puFlash[this._puCount]=0;
this._puPosDirty=true;
}

_onBossSpawn(p){
if(!p)return;
this._bossName=typeof p.name==='string'?p.name:'';
this._bossArch=typeof p.archetype==='string'?p.archetype:'';
this._bossMini=!!p.mini;
this._bossHold=!!p.hold;
this._bossTwins=!!p.twins;
this._bossFrac=1;
this._bossPhase=1;
this._bossShieldUp=false;
this._bossHideAt=0;
this._bossShowPending=true;
this._bossDirty=true;
}

_onBossIntro(p){
if(this._bossMini)return;
if(p&&typeof p.name==='string'&&p.name)this._bossName=p.name;
this._lbOn=!this._bossHold;
this._ncPending=true;
this._ncLow=!this._bossHold;
}



_onBossDead(){
this._bossHideAt=this._tclock+an;
this._lbOn=!this._bossMini&&!this._bossHold&&!this._runEndless;
this._ncUntil=0;
this._ncPending=false;
this._clockReq=0;


for(let i=this._hqLen-1;i>=0;i--)if(tq(this._hqId[i]))this._hintQueueRemove(i);
if(this._hintShown&&tq(this._hintId)){this._hintCut=false;this._hintHideReq=true;}
}



_onBossPhase(p){
if(!p)return;
const a=p.phase|0;
this._bossPhase=a;
this._bossDirty=true;
if(a<2)return;
this._bossPhaseLabel=e.boss.phase(a);
this._bossPhaseReq=true;
}



_onBossFight(p){
if(this._bossMini)return;
this._lbOn=false;
if(this._runEndless||!(p&&p.enrageAt>0))return;
this._clockAt=this.ctx.time.levelTime;
this._clockFor=p.enrageAt;
this._clockReq=1;
}


_onBossEnrage(){
if(this._bossMini||this._runEndless)return;
this._clockReq=2;
const t=this.ctx.save,p=this.ctx.weapons;
if(t&&!t.hintDone(eg))this.showHint(eg,g[eg](p?p.storedCount:0),ns);
}











_onHudProgress(p){
this._hkSegs=p.variant==='segments'?Y(p.segments|0,1,nr):0;
this._hkFilled=p.filled||0;
if(p.endIcon)this._hkEnd=p.endIcon;
this._hkLabel=p.label||'';
this._hkProgDirty=true;
this._progDirty=true;
}

_onHudAnchors(p){
const a=p.list,m=Math.min(a.length,p.n>=0?p.n:a.length,this._anEls?this._anEls.length:0);
for(let i=0;i<m;i++){
const t=a[i];
this._anId[i]=t.id;this._anX[i]=t.x;this._anY[i]=t.y;this._anState[i]=t.state||'';this._anLabel[i]=t.label||'';
}
this._anN=m;
this._anDirty=true;
}

_onHudPill(p){
if(p.text){
let e=this._hlb[this._hlbNext];
for(let i=0;p.merge&&i<this._hlb.length;i++)if(this._hlb[i].id===p.id&&!this._hlb[i].node.hidden)e=this._hlb[i];
if(e===this._hlb[this._hlbNext])this._hlbNext=(this._hlbNext+1)%this._hlb.length;
e.id=p.id;e.text=p.text;e.x=p.x;e.y=p.y;e.seconds=p.seconds;e.req=true;
this._hlbOn=true;
}else if(p.seconds>0)this._pillAdd(p.id,p.seconds,p.icon,p.color,true);
else this._pillRemove(p.id);
}


_updateHudLabels(a){
let n=false;
for(let i=0;i<this._hlb.length;i++){
const e=this._hlb[i];
if(e.req){
e.req=false;
e.node.textContent=e.text;
e.node.style.left=this._px[Y(Math.round(e.x),0,J-1)];
e.node.style.top=this._px[Y(Math.round(e.y),0,J-1)];
e.until=a+e.seconds;
e.node.hidden=false;
this._animate(e.node,d,x);
}
if(e.node.hidden)continue;
if(a>=e.until)e.node.hidden=true;else n=true;
}
this._hlbOn=n;
}



_syncHudProgress(){
this._hkProgDirty=false;
const t=this._el;
const r=this._runEndless?this._hkLabelShown:this._hkLabel||e.hud.level(this._runLevel);
if(r!==this._hkLabelShown){this._hkLabelShown=r;if(t.progressLabel)t.progressLabel.textContent=r;}
const a=this._hkSegs;
if(a!==this._hkSegsShown&&t.progressSegs){
this._hkSegsShown=a;
const r=t.progressSegs.children;
for(let i=0;i<r.length;i++){
r[i].hidden=i>=a-1;
if(!r[i].hidden)r[i].style.left=this._pct[Math.round((i+1)/a*D)];
}
t.progressSegs.hidden=a<=1;
t.progressLabel.parentNode.classList.toggle('segments',a>0);
}
const n=t.progressSkull;
if(this._hkEnd!==this._hkEndShown&&n){
this._hkEndShown=this._hkEnd;
n.classList.toggle('barricade',this._hkEnd==='barricade');
n.classList.toggle('safe',this._hkEnd==='safe');
n.classList.toggle('flag',this._hkEnd==='flag');
if(!this._runEndless){this._skullShown=this._hkEnd!=='none';n.hidden=!this._skullShown;}
}
}


_syncCounter(){
this._hcDirty=false;
const t=this._el,e=t.hudCounter,a=!!this._hcText;
if(!e)return;
if(a&&this._hcText!==this._hcShownText){this._hcShownText=this._hcText;e.textContent=this._hcText;e.classList.toggle('red',!!this._hcRed);}
if(a===this._hcShownOn)return;
this._hcShownOn=a;
e.hidden=!a;
t.hud.classList.toggle('counter-on',a);
this._puPosDirty=true;
}


_syncAnchors(){
this._anDirty=false;
const e=this._anEls;
if(!e)return;
for(let i=0;i<e.length;i++){
const t=e[i];
const p=i<this._anN?this._anState[i]:'';
if(!p){t.root.hidden=true;continue;}
const r=tc[p]||tc.info;
if(r!==t.cls){t.cls=r;t.root.className=r;}
const a=this._anLabel[i];
if(a!==t.text){t.text=a;t.label.textContent=a;}
const n=Y(Math.round(this._anX[i]),0,J-1),s=Y(Math.round(this._anY[i]),0,J-1);
if(n!==t.x){t.x=n;t.root.style.left=this._px[n];}
if(s!==t.y){t.y=s;t.root.style.top=this._px[s];}
t.root.hidden=false;
}
}



_anchorTap(e){
if(e.seq===this._tapSeq)return;
this._tapSeq=e.seq;
const p=this._el.app.getBoundingClientRect();
const r=this._el.hudAnchors.querySelector('.anchor:not([hidden])');
const k=r?r.offsetWidth*0.5+nn:0;
const a=e.x-p.left,T=e.y-p.top;
let t=-1,n=k*k;
for(let i=0;i<this._anN;i++){
if(!this._anState[i])continue;
const e=a-this._anX[i],k=T-this._anY[i],p=e*e+k*k;
if(p<=n){n=p;t=i;}
}
if(t<0)return;
tl.id=this._anId[t];
this.ctx.events.emit('ui:anchorTap',tl);
}


_syncAction(){
this._acDirty=false;
const t=this._el,n=t.btnAction,a=this._acShown,p=this._ac;
if(!n)return;
if(p.on!==a.on){
a.on=p.on;
n.hidden=!p.on;
t.hud.classList.toggle('action-on',p.on);
if(p.on){this._cancelAnim(this._acAnim);this._acAnim=this._animate(n,d,x);}
}
if(!p.on)return;
if(p.icon!==a.icon){a.icon=p.icon;this._applyIcon(t.actIcon,this._iconUrl(p.icon));}
if(p.label!==a.label||p.badge!==a.badge){
a.label=p.label;a.badge=p.badge;
t.actLabel.textContent=p.label;
t.actBadge.textContent=p.badge;
t.actBadge.hidden=!(p.badge>=0);
n.setAttribute('aria-label',e.types.action(p.label,p.badge));
}
if(!!p.disabled!==a.disabled){
a.disabled=!!p.disabled;
n.classList.toggle('disabled',a.disabled);
n.setAttribute('aria-disabled',String(a.disabled));
}
}


_actionPointer(e){
if(e.button>0)return;
e.preventDefault();
if(e.isTrusted&&e.timeStamp>0&&this._staleAt(e.timeStamp,'btn-action'))return;
this._actionTap();
}


_actionTap(){
this._acClickUntil=this._realNow()+eO;
const n=this._el.btnAction;
if(!this._ac.on||!this.ctx.state.is('playing'))return;
this._cancelAnim(this._acAnim);
if(this._ac.disabled){this._acAnim=this._animate(n,tk,tx);return;}
td.id=this._ac.id;
this.ctx.events.emit('ui:action',td);
this._acAnim=this._animate(n,eb,ek);
}



_updateHudBanner(a){
const t=this._el,e=t.hudBanner,p=this._hb;
if(!e)return;
if(this._hbReq){
this._hbReq=false;
if(!(p.seconds>0)||!p.text)this._hideHudBanner();
else{
const s=p.color>=0?p.color:r.ui.primary;
const c=this._hbShown&&p.kicker===this._hbShownKicker&&s===this._hbShownColor;
t.hbText.textContent=p.text;
if(p.kicker!==this._hbShownKicker){this._hbShownKicker=p.kicker;t.hbKicker.textContent=p.kicker;t.hbKicker.hidden=!p.kicker;}
if(s!==this._hbShownColor){
this._hbShownColor=s;
e.style.setProperty('--hb-color',n(s));e.style.setProperty('--hb-glow',u(s,ef));
}
this._hbUntil=a+p.seconds;
if(p.top!==this._hbTop){this._hbTop=p.top;e.classList.toggle('top',p.top);}
if(!c){e.hidden=false;this._animate(e,d,x);}
this._hbShown=true;
}
}
if(this._hbShown&&a>=this._hbUntil)this._hideHudBanner();
}

_hideHudBanner(){
this._hbShown=false;
if(this._el.hudBanner)this._el.hudBanner.hidden=true;
}


_updateClock(){
if(this._clockReq>=0){this._setClock(this._clockReq);this._clockReq=-1;this._clockShown=-1;}
if(this._clockMode!==1)return;
const a=this._clockFor-(this.ctx.time.levelTime-this._clockAt);
const s=Math.min(M-1,Math.max(0,Math.ceil(a-1e-6)));
if(s===this._clockShown)return;
this._clockShown=s;
const t=this._el.bossClock;
t.textContent=this._secs[s];
const n=s<=ni;
if(n!==this._clockWarn){this._clockWarn=n;t.classList.toggle('warn',n);}
t.setAttribute('aria-label',e.types.enrage.aria(s));
}


_setClock(a){
this._clockMode=a;
const t=this._el?this._el.bossClock:null;
if(!t)return;
const p=e.types.enrage;
this._clockWarn=false;
t.classList.remove('warn');
t.classList.toggle('tag',a===2);
this._el.bossbar.classList.toggle('has-clock',a!==0);
t.textContent=a===2?p.tag:'';
if(a===2)t.setAttribute('aria-label',p.ariaTag);
t.hidden=a===0;
}






_onDistrictChange(p){
if(!p||p.banner!==true)return;
let n=true;
try{const e=this.ctx.state;n=!e||e.current==='playing';}catch(_){n=true;}
if(!n)return;
let a=typeof p.label==='string'?p.label:'';
let s=Number.isFinite(p.accent)?p.accent:-1;
if(!a||s<0){
const e=typeof p.id==='string'&&p.id?p.id:this._runDistrict;
for(let i=0;i<Z.length;i++){
const p=Z[i];
if(p&&p.id===e){if(!a)a=p.label;if(s<0)s=p.accent;break;}
}
}
if(!a)return;



const d=e.district;
let t=typeof p.name==='string'&&p.name?p.name:'';
let k=p.index|0;
if(!t){
for(let i=0;i<Z.length;i++){const p=Z[i];if(p&&p.label===a){t=p.name;k=p.index;break;}}
}
this._dbNew=p.first===true&&!!t;
this._dbKickColor=-1;
if(this._dbNew&&d){
this._dbKicker=p.reason==='start'&&this._runEndless?d.endless:d.kicker(k);
this._dbLabel=t;
}else{


const e=!this._runEndless&&typeof p.modeKey==='string'&&o[p.modeKey]&&p.modeKey!=='standard'?p.modeKey:'';
this._dbKicker=e?en(e,eq(this._runLevel,o[e])):'';
if(this._dbKicker)this._dbKickColor=Number.isFinite(p.modeColor)&&p.modeColor>0?p.modeColor:o[e].color;
const s=p.step|0,i=p.steps|0;


if(d&&t)this._dbLabel=s>0&&i>0?(s>=i?d.finale(t):d.tag(t,s,i)):t;
else this._dbLabel=a;
}
this._dbAccent=s>=0?s:r.ui.primary;
this._dbReq=true;
}



_fillNameCard(){
const t=this._el;
const r=!this._runEndless&&isFinale(this._runLevel);
const l=r&&e.boss.finale?e.boss.finale:e.boss.label;
if(t.ncLabel&&t.ncLabel.textContent!==l)t.ncLabel.textContent=l;
if(t.ncName)t.ncName.textContent=this._bossName;
const p=this._bossHold?e.hold.cards:e.boss.tagline;
const a=p&&typeof p[this._bossArch]==='string'?p[this._bossArch]:'';
if(t.ncTag){
if(a!==this._ncTagText){this._ncTagText=a;this._buildTagline(t.ncTag,a);}
else this._unbreakTagline();
if(t.ncTag.hidden===!!a)t.ncTag.hidden=!a;
this._ncTagCheck=this._ncTagGaps.length>0;
}
}






_buildTagline(t,a){
const r=this._doc;
this._ncTagGaps.length=0;
t.textContent='';
if(!a||!r){t.textContent=a||'';return;}
const e=a.split(aU);
for(let i=0;i<e.length;i+=2){
const n=r.createElement('span');
n.className='nc-ph';
n.textContent=e[i];
if(i+2<e.length){
const t=r.createElement('span');
t.className='nc-dot';
t.textContent=e[i+1]===aF?aH:aM;
n.appendChild(t);
}
t.appendChild(n);
if(i+2<e.length){
const n=r.createElement('span');
n.className='nc-gap';
n.textContent=' ';
t.appendChild(n);
this._ncTagGaps.push(n);
}
}
}





_breakTagline(){
const e=this._ncTagGaps;
let s=0;
for(let i=0;i<e.length&&i<30;i++){
const a=e[i].previousSibling,t=e[i].nextSibling;
if(a&&t&&t.offsetTop>a.offsetTop+1)s|=1<<i;
}
for(let i=0;i<e.length&&i<30;i++){
if((s&(1<<i))===0)continue;
e[i].classList.add('nc-br');
const a=e[i].previousSibling;
if(a&&a.lastChild&&a.lastChild.classList)a.lastChild.classList.add('nc-br');
}
}


_unbreakTagline(){
const e=this._ncTagGaps;
for(let i=0;i<e.length;i++){
const t=e[i];
if(!t.classList.contains('nc-br'))continue;
t.classList.remove('nc-br');
const a=t.previousSibling;
if(a&&a.lastChild&&a.lastChild.classList)a.lastChild.classList.remove('nc-br');
}
}



_nameCardSeconds(){
const t=this.ctx.save;
const e=this._bossArch?'bosscard.'+this._bossArch:'';
if(!e||!t||typeof t.hintDone!=='function'||t.hintDone(e))return ed;
if(this._attended())this._markHint(e);
const r=B.intro.fightAfter;
return r>ed?r:ed;
}





_updateBanner(e,t){
if(this._dbHideReq){this._dbHideReq=false;if(this._dbShown)this._hideBanner();}

if(this._dbReq&&!t){this._dbReq=false;if(!this._bossOn)this._showBanner(e);}
if(!this._dbShown)return;
if(this._bossOn||e>=this._dbUntil){this._hideBanner();return;}
const r=this._dbAnim;
if(r){
const t=Math.round(Math.min(this._dbDur,Math.max(0,e-this._dbShownAt))*1000);
if(t!==this._dbAnimMs){this._dbAnimMs=t;try{r.currentTime=t;}catch(_){}}
}
}

_showBanner(a){
const t=this._el;
const e=t.districtBanner;
if(!e)return;
if(this._dbShownLabel!==this._dbLabel){
this._dbShownLabel=this._dbLabel;
if(t.dbText)t.dbText.textContent=this._dbLabel;else e.textContent=this._dbLabel;
}
if(this._dbShownKicker!==this._dbKicker&&t.dbKicker){
this._dbShownKicker=this._dbKicker;
t.dbKicker.textContent=this._dbKicker;
t.dbKicker.hidden=!this._dbKicker;
}
if(this._dbShownNew!==this._dbNew){
this._dbShownNew=this._dbNew;
try{e.classList.toggle('db-new',this._dbNew);}catch(_){}
}
if(this._dbShownKickColor!==this._dbKickColor){
this._dbShownKickColor=this._dbKickColor;
try{
if(this._dbKickColor>=0)e.style.setProperty('--db-kick','color-mix(in srgb,'+n(this._dbKickColor)+' 62%,#fff)');
else e.style.removeProperty('--db-kick');
}catch(_){}
}
if(this._dbShownAccent!==this._dbAccent){
this._dbShownAccent=this._dbAccent;
try{
e.style.setProperty('--db-accent',n(this._dbAccent));
e.style.setProperty('--db-glow',u(this._dbAccent,ef));
}catch(_){}
}
this._cancelAnim(this._dbAnim);
this._dbAnim=null;
e.hidden=false;
const r=this._dbNew;
const s=r?$:O;

if(typeof e.animate==='function'){
try{
this._dbAnim=e.animate(this._reduced?(r?aY:aG):(r?tt:aP),r?ta:aV);
this._dbAnim.pause();
this._dbAnim.currentTime=0;
}catch(_){this._dbAnim=null;}
}
this._dbAnimMs=0;
this._dbAnimPaused=true;
this._dbShown=true;
this._dbShownAt=a;
this._dbDur=s;
this._dbUntil=a+s;
}

_hideBanner(){
this._dbShown=false;
this._cancelAnim(this._dbAnim);
this._dbAnim=null;
this._dbAnimPaused=false;
if(this._el.districtBanner)this._el.districtBanner.hidden=true;
}









_onCodexNew(p){
if(!p||typeof p.id!=='string')return;
const t=e.codex&&e.codex.entries?e.codex.entries[p.id]:null;
if(!t||this._ncdQ.indexOf(p.id)!==-1)return;
if(this._ncdQ.length>=tV)this._ncdQ.shift();
this._ncdQ.push(p.id);
}



_updateNewCard(e,t){
if(this._ncdHideReq){this._ncdHideReq=false;if(this._ncdShown)this._hideNewCard();}
if(this._ncdShown){
if(this._bossOn||e>=this._ncdUntil)this._hideNewCard();
return;
}
if(t||this._current!==null||this._ncdQ.length===0)return;
if(this._bossOn||this._dbShown||this._dbReq)return;
this._showNewCard(this._ncdQ.shift(),e);
}

_showNewCard(n,r){
const t=this._el;
const a=t.newcard;
const p=e.codex.entries[n];
if(!a||!p)return;
if(t.ncdName)t.ncdName.textContent=p.name;
if(t.ncdLine)t.ncdLine.textContent=p.card||p.line;
this._fillCodexIcon(t.ncdIcon,n);
try{a.style.setProperty('--ncd-accent',this._codexAccent(n));}catch(_){}
a.hidden=false;
this._animate(a,d,x);
this._ncdShown=true;
this._setNcOn(true);
this._ncdUntil=r+tG;
}

_hideNewCard(){
this._ncdShown=false;
if(this._el.newcard)this._el.newcard.hidden=true;
this._setNcOn(false);
}




_setNcOn(e){
if(e===this._ncOn)return;
this._ncOn=e;
const t=this._el?this._el.hud:null;
if(t){try{t.classList.toggle('nc-on',e);}catch(_){}}
this._puPosDirty=true;
}



_codexAccent(e){
const o=GATE_RULES.colors;
if(e==='gate.max')return n(o.max);
if(e==='gate.zero')return n(o.zero.tint);
const p=ej(e);
return n(p&&Number.isFinite(p.color)?p.color:o.item.tint);
}



_codexName(p){return this._fsAvailable&&typeof p.nameFs==='string'?p.nameFs:p.name;}
_codexLine(p){return this._fsAvailable&&typeof p.lineFs==='string'?p.lineFs:p.line;}






_fillCodexIcon(t,p){
if(!t||t.dataset.id===p)return;
t.dataset.id=p;
const e=tP[p]||tF;
const r=t.style;
r.backgroundImage='';
t.textContent='';
let l='ci ci-'+e.k;
if(e.k==='item'){
const a=this._iconUrl(e.id||p);
if(a)this._applyIcon(t,a);
}else if(e.k==='gate'){
const o=GATE_RULES.colors;
const p=e.g==='max'?{tint:o.max,frame:o.max}:(o[e.g]||o.plus);
try{r.setProperty('--ci-tint',u(p.tint,0.62));r.setProperty('--ci-frame',n(p.frame));}catch(_){}
t.textContent=e.t||'';
if(e.wide)l+=' ci-wide';
if(e.t&&e.t.length>2)l+=' ci-long';
}else if(e.k==='zombie'){
this._applyIcon(t,this._faceUrl(e.z));
}else if(e.src){


l+=' ci-face';
t.appendChild(this._doc.createElement('i')).style.backgroundImage=`url("${e.src}")`;
}else if(e.k==='type'&&o[e.key]){
l+=' '+tE(e.key,false);
try{r.setProperty('--tt-color',n(o[e.key].color));}catch(_){}
}else if(e.t){
t.textContent=e.t;
if(e.k==='key'&&e.t.length>3)l+=' ci-long';
}
if(t.className!==l)t.className=l;
}




_codexMigrate(){
if(this._codexMigrated)return;
this._codexMigrated=true;
const t=this.ctx.save;
if(!t||typeof t.hintDone!=='function'||t.hintDone(eS))return;
const p=this._highestUnlocked();
for(let i=0;i<_.length;i++){
const e=_[i];
if(e.indexOf(I)===0)continue;
const s=U.unlock[e];
let n=s>0?p>s:p>1;
const a=U.legacy[e];
if(!n&&a)for(let i=0;i<a.length;i++)if(t.hintDone(a[i])){n=true;break;}
if(!n)continue;
this._markHint(L[e]);
this._markHint(V[e]);
}
this._markHint(eS);
}


_syncGuideBadge(){
this._codexMigrate();
const t=this.ctx.save;
let n=false;
if(t&&typeof t.hintDone==='function'){
for(let i=0;i<_.length&&!n;i++){const e=_[i];if(t.hintDone(L[e])&&!t.hintDone(V[e]))n=true;}
}
const s=n?1:0;
if(s===this._guideNew)return;
this._guideNew=s;
const r=this._el;
const a=n?e.aria.guideNew:e.aria.guide;
const i=(t)=>{if(!t)return;try{t.classList.toggle('has-new',n);t.setAttribute('aria-label',a);}catch(_){}};
i(r.btnGuide);i(r.btnPauseGuide);
}


_buildGuide(){
if(this._guideBuilt||!this._doc||!this._el.guideList)return;
this._guideBuilt=true;
const t=this._doc;
const n=this._el.guideList;
n.textContent='';
const h={};
const p=e.codex;
this._guideHeads=[];
for(let i=0;i<U.sections.length;i++){
const e=U.sections[i];
const a=t.createElement('div');a.className='gd-head';a.setAttribute('role','heading');a.setAttribute('aria-level','2');
a.textContent=p.sections[e.id]||e.id.toUpperCase();
n.appendChild(a);
this._guideHeads.push(a);
if(p.notes&&p.notes[e.id]){const a=t.createElement('p');a.className='gd-note';a.textContent=p.notes[e.id];n.appendChild(a);}
for(let s=0;s<e.ids.length;s++){
const o=e.ids[s];
const c=p.entries[o];
if(!c)continue;
const a=t.createElement('div');a.className='gd-row';a.setAttribute('role','listitem');
const r=t.createElement('span');r.setAttribute('aria-hidden','true');
const i=t.createElement('div');i.className='gd-body';
const l=t.createElement('div');l.className='gd-name';
const m=t.createElement('span');m.className='gd-title';
const d=t.createElement('span');d.className='gd-new';d.textContent=p.kicker;d.hidden=true;
const b=t.createElement('div');b.className='gd-line';
l.appendChild(m);l.appendChild(d);
i.appendChild(l);i.appendChild(b);
a.appendChild(r);a.appendChild(i);
n.appendChild(a);
h[o]={row:a,icon:r,name:m,tag:d,line:b,state:''};
}
}
this._guideRows=h;
this._observeList(n);
}





_fillGuide(p){
this._buildGuide();
const d=this._guideRows;
if(!d)return;
if(p)this._codexMigrate();
const t=this.ctx.save;
const u=(e)=>!!(t&&typeof t.hintDone==='function'&&t.hintDone(e));
const c=this._highestUnlocked();
const T=e.codex;
if(p)this._guideSeen.length=0;
let l=null;
for(let i=0;i<_.length;i++){
const e=_[i];
const t=d[e];
if(!t)continue;
const r=u(L[e]);
let s=U.unlock[e];
let m=!r&&s>0&&c<s;
let n=false;



if(e.indexOf(I)===0){
s=nextLevelOfType(e.slice(I.length),c,this._typesOn);
m=!r;
n=!r&&!(s>0);
}
const a=r&&!u(V[e]);
const o=n?'X':(m?'L'+s:(a?'N':'O'));
if(p&&r)this._guideSeen.push(e);
if(a&&!l)l=t.row;
if(o===t.state)continue;
const k=T.entries[e];
t.state=o;
if(t.row.hidden!==n)t.row.hidden=n;
if(n)continue;
if(m){
t.name.textContent=T.lockedName;
t.line.textContent=T.locked(s);
t.icon.dataset.id='';
t.icon.className='ci ci-locked';
t.icon.textContent='';
t.icon.style.backgroundImage='';
}else{
t.name.textContent=this._codexName(k);
t.line.textContent=this._codexLine(k);
this._fillCodexIcon(t.icon,e);
}
t.tag.hidden=!a;
try{t.row.classList.toggle('locked',m);t.row.classList.toggle('new',a);}catch(_){}
}

const r=this._guideHeads;
for(let i=0;r&&i<U.sections.length&&i<r.length;i++){
const e=U.sections[i].ids;
let n=false;
for(let i=0;i<e.length&&!n;i++){const t=d[e[i]];if(t&&!t.row.hidden)n=true;}
if(r[i].hidden===n)r[i].hidden=!n;
}
if(p)this._guideScrollTo=l;
}


_closeGuide(){
const a=this._guideSeen;
const t=this.ctx.save;
for(let i=0;i<a.length;i++){const e=V[a[i]];if(e&&t&&typeof t.hintDone==='function'&&!t.hintDone(e))this._markHint(e);}
a.length=0;
this._guideScrollTo=null;
this._syncGuideBadge();
}


_scrollGuide(){
const e=this._el.guideList;
const t=this._guideScrollTo;
this._guideScrollTo=null;
if(!e||!t||this._current!=='guide')return;
try{
const s=t.offsetTop;
if(s+t.offsetHeight>e.scrollTop+e.clientHeight||s<e.scrollTop)e.scrollTop=Math.max(0,s-e.clientHeight*0.25);
}catch(_){}
}







_swContainer(){
if(this.ctx.config&&this.ctx.config.isArtifact)return null;
try{
const t=typeof navigator!=='undefined'?navigator.serviceWorker:null;
return t&&typeof t.getRegistration==='function'?t:null;
}catch(_){return null;}
}

_swInit(){
const e=this._swContainer();
if(!e)return;
let t=null;
try{t=e.controller||null;}catch(_){t=null;}
this._swHadController=!!t;



if(t)this._swAsk(ti,t,(e)=>this._swPageBuild(e));
else this._swPageKnown=true;
this._listen(e,'controllerchange',this._onSwController,false);
this._listen(this._doc,'visibilitychange',this._onSwReturn,false);
this._listen(window,'pageshow',this._onSwReturn,false);


try{e.getRegistration().then((p)=>{if(p)this._swWatch(p);else e.ready.then((p)=>this._swWatch(p),b);},b);}catch(_){}
}

_swWatch(e){
if(!e||this._swReg===e)return;
this._swReg=e;
this._listen(e,'updatefound',this._onSwUpdateFound,false);
try{
if(e.waiting&&e.active)this._swReady(e.waiting);
else if(e.installing)this._swTrack(e.installing);
}catch(_){}
}


_swTrack(a){
if(!a)return;
const i=()=>{
let e='';
try{e=a.state;}catch(_){e='';}
if(e==='redundant')this._swFailed=true;
if(e!=='installed')return;
let t=null;
try{t=this._swReg?this._swReg.active:null;}catch(_){t=null;}
if(t)this._swReady(a);
};
this._listen(a,'statechange',i,false);
i();
}


_swReady(e){
if(!e||e===this._swWaiting)return;
this._swWaiting=e;
this._swConsider(e);
}



_swControllerChanged(){
if(this._swReloading){this._reload();return;}
if(this._swHadController){
this._swWaiting=null;
let t=null;
try{const e=this._swContainer();t=e?e.controller:null;}catch(_){t=null;}
this._swConsider(t);
}
this._swHadController=true;
}


_swConsider(e){
if(this._swUpdate)return;
this._swCand=e;
this._swCandInfo=null;
this._swCandDone=false;
this._swAsk(ts,e,(t)=>{this._swCandInfo=t;this._swCandDone=true;this._swDecide();});
}


_swPageBuild(e){

if(e&&e.app&&e.app===(this.ctx.version||'')&&typeof e.version==='string')this._swPageSw=e.version;
this._swPageKnown=true;
this._swDecide();
}

_swDecide(){
if(!this._swPageKnown||!this._swCandDone||!this._swCand)return;
this._swCand=null;
if(this._swUpdate||!this._swOtherBuild(this._swCandInfo))return;
this._swUpdate=true;
this._swDirty=true;
}


_swOtherBuild(e){
if(!e)return true;
const t=this.ctx.version||'';
if(e.app&&e.app!==t)return true;
if(this._swPageSw)return e.version!==this._swPageSw;
return!e.app;
}


_swAsk(e,t,n){
this._swAskEnd(e);
const a=++this._swAskGen[e];
const i=(t)=>{
if(a!==this._swAskGen[e])return;
this._swAskEnd(e);
n(t&&typeof t==='object'&&t.type==='BUILD'?t:null);
};
if(!t||typeof MessageChannel!=='function'){i(null);return;}
try{
const p=new MessageChannel();
this._swAskPort[e]=p.port1;
p.port1.onmessage=(e)=>i(e?e.data:null);
this._swAskTimer[e]=setTimeout(()=>i(null),nt);
t.postMessage(ne,[p.port2]);
}catch(_){i(null);}
}


_swAskEnd(e){
this._swAskGen[e]++;
const a=this._swAskTimer[e];
if(a){try{clearTimeout(a);}catch(_){}this._swAskTimer[e]=0;}
const t=this._swAskPort[e];
if(t){try{t.onmessage=null;t.close();}catch(_){}this._swAskPort[e]=null;}
}


_applyUpdate(){
if(this._swReloading)return;
this._swReloading=true;
const e=this._swWaiting;
let t=false;
if(e){try{e.postMessage(a_);t=true;}catch(_){t=false;}}
if(!t){this._reload();return;}
try{setTimeout(()=>this._reload(),a$);}catch(_){this._reload();}
}

_syncUpdatePill(){
this._swDirty=false;
const a=this._swUpdate;
if(a===this._swShown)return;
this._swShown=a;
const t=this._el.btnUpdate;
if(t)t.hidden=!a;
const e=this._screens?this._screens.title:null;
if(e){try{e.classList.toggle('has-update',a);}catch(_){}}
}








_swMaybeCheck(e){
const i=Date.now()-this._swCheckedAt,a=this._swFailed?aQ:e?aJ:aX;
if(!this._swReg||this._swUpdate||this._swCheckTimer||(i>=0&&i<a))return;



try{this._swCheckTimer=setTimeout(this._onSwCheck,e||!this._swCheckedAt?aZ:0);}catch(_){this._swCheckNow();}
}

_swCheckNow(){
this._swCheckTimer=0;
const e=this._swReg;
if(!e||this._swUpdate)return;
this._swCheckedAt=Date.now();
this._swFailed=false;
try{const p=e.update();if(p&&typeof p.then==='function')p.then(b,()=>{this._swFailed=true;});}catch(_){}
}






update(i){
if(!this._el)return;
const a=i>0&&i<1?i:0;
this._clock+=a;
const s=this._clock;



const c=this._realNow();
const n=this._lastReal>0?Y(c-this._lastReal,0,aL):a;
this._lastReal=c;

this._inUpdate=true;
if(this._shownWait>0&&--this._shownWait===0)this._armPaintMark();

let t=false,r=false;
try{const e=this.ctx.state;const a=e?e.current:'';t=a==='paused';r=a==='playing';}catch(_){t=false;r=false;}
if(!t)this._tclock+=a;
const e=this._tclock;


if(this._lvScrollPending){this._lvScrollPending=false;this._scrollLevels();}
if(this._guideScrollTo)this._scrollGuide();
if(this._ncTagCheck){this._ncTagCheck=false;this._breakTagline();}
if(this._focusPending){const e=this._focusPending;this._focusPending=null;this._focusFirst(e===this._el.app?null:e);}

const p=this.ctx.input;
if(p&&p.tap){if(this._anN>0&&r)this._anchorTap(p.tap);else this._tapSeq=p.tap.seq;}
if(this._briefReq&&r){
this._briefReq=false;
tu.brief=this._briefKey;
this.ctx.engine.pause(tu);
}

if(this._pendingSet){
this._flushPendingScreen();
}else if(this._bootHiding){
this._bootHiding=false;
if(this._screens.boot&&!this._bootHold)this._screens.boot.hidden=true;
}
if(this._htmlDirty)this._applyHtmlClasses();
if(this._pendingErr){const e=this._pendingErr;this._pendingErr='';this.showError(e,false);}
if(this._saveDirty){this._saveDirty=false;this._refreshSaveViews();}
if(this._hudResetPending){this._hudResetPending=false;this._applyHudReset();}

this._updateCoins(n);
this._updateFlash(a);
this._updateVignette(a);
this._updateTheatre(e);

if(this._clockMode===1||this._clockReq>=0)this._updateClock();
if(this._hkProgDirty)this._syncHudProgress();
if(this._hcDirty)this._syncCounter();
if(this._anDirty)this._syncAnchors();
if(this._acDirty)this._syncAction();
if(this._hbReq||this._hbShown)this._updateHudBanner(e);
if(this._hlbOn)this._updateHudLabels(e);
if(this._dbShown||this._dbReq||this._dbHideReq)this._updateBanner(e,t);
if(this._ncdShown||this._ncdHideReq||this._ncdQ.length>0)this._updateNewCard(e,t);
if(this._swDirty)this._syncUpdatePill();
this._updateBlink(s);
this._updateFire();


if(this._gpSeen&&(this._fireShown||r))this._pollGamepadFire();
if(this._plates>0||this._platesShown>0){this._placeShield();this._syncShield();}

this._hudAcc+=a;
if(this._hudAcc>=q){
this._hudAcc-=q;
if(this._hudAcc>=q)this._hudAcc=0;
this._updateHudBlock(s);
}

if(this._cmpAnimating&&this._current==='complete')this._updateComplete(n);
if(this._confirmArmed&&s>=this._confirmUntil)this._disarmReset();
if(this._pq!==null&&!this._bootHold)this._prewarmIdle();
this._inUpdate=false;
}




_armPaintMark(){
this._paintArmed=true;
try{setTimeout(this._onPaintMark,0);}catch(_){this._onPaintMark();}
}

_applyHudReset(){
const t=this._el;
if(t.progressLabel)t.progressLabel.textContent=this._runEndless?tT(0):e.hud.level(this._runLevel);
this._metresShown=0;

const n=t.progressLabel?t.progressLabel.parentNode:null;
if(n&&n.classList){try{n.classList.toggle('endless',this._runEndless);}catch(_){}}
this._skullShown=!this._runEndless;
if(t.progressSkull)t.progressSkull.hidden=!this._skullShown;

this._hkLabelShown=null;this._hkSegsShown=-1;this._hkEndShown='';
this._hideBossBar();
this._bossShowPending=false;
if(t.letterbox)t.letterbox.hidden=true;
if(t.letterboxBottom)t.letterboxBottom.hidden=true;
this._lbShown=false;
this._lbOn=false;
if(t.lbCount&&!t.lbCount.hidden)t.lbCount.hidden=true;
this._lbDock=false;
this._lbDockN=-1;
if(t.namecard)t.namecard.hidden=true;
this._ncShown=false;
this._hideHintDom();
this._hintHideReq=false;
if(t.flash){t.flash.style.opacity=this._opa[0];this._flashOpa=0;}
if(t.vignette){t.vignette.style.opacity=this._opa[0];this._vigOpa=0;}
if(t.overlayMsg)t.overlayMsg.hidden=true;
this._cancelAnim(this._skullAnim);this._skullAnim=null;
this._platesShown=-1;
this._syncShield();
this._syncPills();
this._hudAcc=q;
}

_updateCoins(e){
if(this._film===1)return;
if(this._coinHold){

const p=this.ctx.fx;
const i=p&&typeof p.coinsInFlight==='number'?p.coinsInFlight:0;
let t=i>0?Math.floor(this._coinTotal-i+1e-6):this._coinTotal;
if(t<this._coinTo)t=this._coinTo;
if(t>this._coinTotal)t=this._coinTotal;
this._coinHold=i>0;
if(t!==this._coinTo)this._tweenCoins(t);
}
if(!this._coinTween)return;
this._coinT+=e;
const n=eR>0?Math.min(1,this._coinT/eR):1;
this._coinValue=this._coinFrom+(this._coinTo-this._coinFrom)*ease.outCubic(n);
if(n>=1){this._coinValue=this._coinTo;this._coinTween=false;}
this._writeWallet(Math.round(this._coinValue));
}

_updateFlash(a){
if(!this._flashOn)return;
const e=this._el.flash;
if(this._flashCssDirty&&e){e.style.background=this._flashCss;this._flashCssDirty=false;}
this._flashT+=a;
const k=Math.min(1,this._flashT/this._flashDur);
const t=Math.round(this._flashA0*(1-k)*R);
if(t!==this._flashOpa&&e){this._flashOpa=t;e.style.opacity=this._opa[t];}
if(k>=1)this._flashOn=false;
}

_updateVignette(a){
if(!this._vigOn)return;
const e=this._el.vignette;
if(this._vigCssDirty&&e){e.style.background=this._vigCss;this._vigCssDirty=false;}
this._vigT+=a;
const n=Math.min(1,this._vigT/this._vigDur);
const i=1-n;
const t=Math.round(this._vigA0*i*i*R);
if(t!==this._vigOpa&&e){this._vigOpa=t;e.style.opacity=this._opa[t];}
if(n>=1)this._vigOn=false;
}


_updateTheatre(a){
const t=this._el;
if(this._bossShowPending){
this._bossShowPending=false;
if(t.bnName)t.bnName.textContent=this._bossName;
this._bossPhaseUntil=0;
if(t.bnPhase&&!t.bnPhase.hidden)t.bnPhase.hidden=true;
if(t.bossbar){
t.bossbar.hidden=false;
try{t.bossbar.classList.remove('shielded','phase2','phase3','phase-flash');}catch(_){}
this._animate(t.bossbar,tm,ty);
}

if(t.hud){try{t.hud.classList.add('boss-on');}catch(_){}}
this._puPosDirty=true;
this._bossOn=true;
this._bossIdx=-1;
this._bossColor='';
this._bossDirty=true;
this._hudAcc=q;
}
if(this._bossOn&&this._bossHideAt>0&&a>=this._bossHideAt)this._hideBossBar();

if(this._bossPhaseReq&&this._bossOn){
this._bossPhaseReq=false;
if(t.bnPhase){t.bnPhase.textContent=this._bossPhaseLabel;t.bnPhase.hidden=false;}
if(t.bossbar){try{t.bossbar.classList.add('phase-flash');}catch(_){}}
this._bossPhaseUntil=a+tY;
}
if(this._bossPhaseUntil>0&&a>=this._bossPhaseUntil){
this._bossPhaseUntil=0;
if(t.bnPhase)t.bnPhase.hidden=true;
if(t.bossbar){try{t.bossbar.classList.remove('phase-flash');}catch(_){}}
}

if(this._lbOn!==this._lbShown){
this._lbShown=this._lbOn;
if(t.letterbox)t.letterbox.hidden=!this._lbOn;
if(t.letterboxBottom)t.letterboxBottom.hidden=!this._lbOn;
if(this._lbOn){
this._animate(t.letterbox,tg,et);
this._animate(t.letterboxBottom,tv,et);
}
}



const r=this.ctx.render;
const n=this._lbShown&&!!r&&r.dollying===true;
if(n!==this._lbDock){
this._lbDock=n;
if(t.lbCount)t.lbCount.hidden=!n;
this._lbDockN=-1;
}
if(n&&t.lbCount){
const r=this.ctx.squad;
const n=r?r.count|0:0;
if(n!==this._lbDockN){this._lbDockN=n;t.lbCount.textContent=e.boss.squad(n);}
}

if(this._ncPending){
this._ncPending=false;
this._fillNameCard();
if(t.namecard)t.namecard.classList.toggle('low',this._ncLow);
if(t.namecard){t.namecard.hidden=false;this._animate(t.namecard,d,x);}
this._ncShown=true;
this._ncUntil=a+this._nameCardSeconds();
}
if(this._ncShown&&a>=this._ncUntil){
this._ncShown=false;
if(t.namecard)t.namecard.hidden=true;
}

if(this._hintHideReq){this._hintHideReq=false;if(this._hintShown)this._hideHintDom();}

while(this._hqLen>0&&a-this._hqAt[0]>el)this._hintQueueRemove(0);
if(this._hintShown){
const t=this.ctx.input;
const e=a-this._hintAt;



if(!this._hintMarked&&e>=tO){this._hintMarked=true;if(this._attended())this._markHint(this._hintId);}


const p=this._hintHold>ec?this._hintHold:ec;
if(a>=this._hintUntil||(this._hintId==='steer'&&t&&t.hasSteered)
||(this._hqLen>0&&!this._hintPri&&e>=p&&a-this._hqAt[0]<=el))this._hideHintDom();
}
if(!this._hintShown&&this._hqLen>0&&this._current===null)this._nextHint(a);
}



_nextHint(r){
const t=this.ctx.input;
while(this._hqLen>0){
const e=this._hqId[0],p=this._hqText[0],i=this._hqAt[0];
const s=this._hqHold[0],n=this._hqKey[0],d=this._hqPri[0]===1,c=this._hqEv[0],a=this._hqBack[0]===1;
this._hintQueueRemove(0);
if(r-i>el)continue;
if(e==='steer'&&t&&t.hasSteered){this._markHint(e);continue;}



if(n!==null&&s>0&&!a&&s-(r-i)<ec)continue;
this._showHintDom(e,p,r,s,n,d,c,a);
return;
}
}


_hintQueueClear(e){
for(let i=0;i<this._hqLen;i++){this._hqId[i]='';this._hqText[i]='';this._hqKey[i]=null;this._hqPri[i]=0;this._hqEv[i]=-1;this._hqBack[i]=0;}
this._hqLen=0;
if(e){this._hintHideReq=true;this._hintCut=false;}
}

_markHint(e){
const t=this.ctx.save;
if(!e||!t||typeof t.markHint!=='function')return;
try{t.markHint(e);}catch(_){}
}



_attended(){
const e=this.ctx.engine;
return!e||typeof e.inputIdleS!=='function'||e.inputIdleS()<=tC;
}


_realNow(){
try{
if(typeof performance!=='undefined'&&performance&&typeof performance.now==='function')return performance.now()/1000;
}catch(_){}
return this._clock;
}






_projectLabel(){
const t=this.ctx.fx;
const d=this.ctx.render;
const p=t?t.label:null;
const e=d?d.camera:null;
if(!p||!p.hasPos||!e||!e.matrixWorldInverse||!e.projectionMatrix)return false;
const n=t.labelMesh;
if(n&&n.count===0)return false;
const a=this._appW,i=this._appH;
if(!(a>0&&i>0))return false;
const L=e.matrixWorldInverse.elements,E=e.projectionMatrix.elements;
const y=p.x,z=p.y,c=p.z;
const l=L[0]*y+L[4]*z+L[8]*c+L[12];
const h=L[1]*y+L[5]*z+L[9]*c+L[13];
const b=L[2]*y+L[6]*z+L[10]*c+L[14];
const r=E[3]*l+E[7]*h+E[11]*b+E[15];
if(!(r>1e-4))return false;
const s=(E[0]*l+E[4]*h+E[8]*b+E[12])/r;
const o=(E[1]*l+E[5]*h+E[9]*b+E[13])/r;
if(!(s===s&&o===o))return false;
this._lx=(s+1)*0.5*a;
this._ly=(1-o)*0.5*i;
const k=p.nDigits>0?p.nDigits:1;
this._lhw=k*ab*eM*0.5;
this._lhh=eM*0.5;
return true;
}





_labelOnScreen(){
const a=this._appH;
const n=this._lbShown?a*eu*0.01:0;
return this._ly+this._lhh>n&&this._ly-this._lhh<a-n;
}








_placeHint(){
const t=this._el?this._el.hint:null;
if(!t||!this._hintShown||!this._shiftStr)return;
let s=0;
if(this._hintBoxOk&&this._projectLabel()){
const e=aw;
const n=this._hintBL,p=this._hintBT,d=this._hintBW,c=this._hintBH;
const t=this._ly-this._lhh-e,i=this._ly+this._lhh+e;
const a=this._lx-this._lhw-e,r=this._lx+this._lhw+e;
if(p<i&&p+c>t&&n<r&&n+d>a){
const e=a-(n+d);
const t=r-n;
const k=n+e>=this._hintEdgeL;
const o=n+d+t<=this._appW-this._hintEdgeR;
let i=0;
if(k&&o)i=-e<t?e:t;
else if(k)i=e;
else if(o)i=t;
else if(this._hintEdgeL+this._hintEdgeR>E[3]+E[1]){
const e=this._hintEdgeL-n,a=this._appW-this._hintEdgeR-n-d;
i=-e>a?e:a;
}
s=Y(Math.round(i/eF),-y,y);
}
}
if(s===this._hintShift)return;
this._hintShift=s;
t.style.translate=s===0?'':this._shiftStr[s+y];
}







_placeShield(){
const t=this._el?this._el.shield:null;
if(!t||!this._px)return;


const r=this.ctx.render;
this._shieldAnchorOk=this._plates>0&&this._hudVisible&&!(r&&r.dollying===true)&&this._projectLabel()&&this._labelOnScreen();
if(!this._shieldAnchorOk)return;
if(!(this._shieldW>0)){
if(t.hidden)t.hidden=false;
if(this._ro){

if(!this._shieldWaiting){this._shieldWaiting=true;t.style.visibility='hidden';}
return;
}
this._shieldW=t.offsetWidth;
this._shieldH=t.offsetHeight;
if(!(this._shieldW>0)){this._shieldAnchorOk=false;return;}
}
if(this._shieldWaiting){this._shieldWaiting=false;t.style.visibility='';}
const d=this._appW,a=this._appH;
let e=this._lx+this._lhw+eY;
let i=this._ly-this._shieldH*0.5;

if(e>d-E[1]-this._shieldW){
const n=this._lx-this._lhw-eY-this._shieldW;
if(n>=E[3])e=n;
}
e=Y(e,E[3],Math.max(E[3],d-E[1]-this._shieldW));
i=Y(i,E[0],Math.max(E[0],a-E[2]-this._shieldH));
const n=Y(Math.round(e),0,J-1),s=Y(Math.round(i),0,J-1);
if(n!==this._shieldX){this._shieldX=n;t.style.left=this._px[n];this._puPosOk[m]=0;}
if(s!==this._shieldY){this._shieldY=s;t.style.top=this._px[s];this._puPosOk[m]=0;}
}





_showHintDom(e,a,r,i,o,m,p,b){
const t=this._el;
this._hintId=e;
this._hintText=a;
const l=t$[e]===true;
if(t.hintText)t.hintText.textContent=a;
if(t.hintHand)t.hintHand.hidden=!l;
this._hintShown=true;
this._hintAt=r;
this._hintHold=i>0?i:0;
this._hintKey=o===undefined?null:o;
this._hintPri=!!m;
this._hintEv=p>=0?p:-1;
this._hintMarked=false;
this._hintCut=false;

const k=typeof a==='string'?a.split(tU).length:0;
let s=Math.min(eI,Math.max(H,tI+tS*k));
if(this._hintHold>s)s=Math.min(tL,this._hintHold);
this._hintUntil=r+s;
this._hintBoxOk=false;
if(t.hint){
if(this._hintShift!==0){this._hintShift=0;t.hint.style.translate='';}

const n=tH[e]||(e.indexOf('dodge.')===0||(e.indexOf('boss.')===0&&e!=='boss')?'warn':'info');
if(n!==this._hintTone){this._hintTone=n;t.hint.setAttribute('data-tone',n);}
t.hint.hidden=false;
this._animate(t.hint,d,x);
}
this._cancelAnim(this._handAnim);
this._handAnim=!l?null:this._animate(t.hintHand,nh,np);

const n=this.ctx.audio;
if(!b&&n&&typeof n.play==='function'){try{n.play('ui_tap');}catch(_){}}

this._pulseGates(this._hintEv,s);

this._lessonSlowmo(e);
}

_hideHintDom(){
const e=this._hintId;


if(this._hintCut&&!this._hintMarked&&e){
let t=0;
while(t<this._hqLen&&this._hqPri[t]===1)t++;
if(this._hqLen>=this._hqId.length)this._hintQueueRemove(this._hqLen-1);
c.hold=this._hintHold;c.until=this._hintKey;c.event=this._hintEv;
this._hintQueueInsert(Math.min(t,this._hqLen),e,this._hintText,c,false,true);
}else if(!this._hintMarked&&e==='steer'){
const t=this.ctx.input;
if(t&&t.hasSteered){this._hintMarked=true;this._markHint(e);}
}
if(this._hintEv>=0)this._pulseGates(this._hintEv,0);


if(this._hintPri){
const a=this._tclock-this._hintAt;
if(a>0)for(let i=0;i<this._hqLen;i++)if(this._hqPri[i]!==1)this._hqAt[i]+=a;
}
this._hintShown=false;
this._hintCut=false;
this._hintKey=null;
this._hintEv=-1;
this._hintBoxOk=false;
this._cancelAnim(this._handAnim);
this._handAnim=null;
if(this._el.hint)this._el.hint.hidden=true;
}



_pulseGates(e,a){
if(!(e>=0))return;
const t=this.ctx.gates;
if(t){try{t.pulseEvent(e,a);}catch(_){}}
}



_lessonSlowmo(a){
if(tM[a]!==true||this._slowedRun.indexOf(a)!==-1)return;
const r=F.slowmo?F.slowmo.lesson:null;
const t=this.ctx.save,p=this.ctx.fx,e=this.ctx.state;
if(!r||!p||typeof p.slowmo!=='function'||(t&&typeof t.hintDone==='function'&&t.hintDone(a)))return;
if(!e||typeof e.is!=='function'||!e.is('playing'))return;
this._slowedRun.push(a);
try{p.slowmo(r[0],r[1]);}catch(_){}
}

_hideBossBar(){
this._bossOn=false;
this._bossHideAt=0;
this._bossPhaseReq=false;
this._bossPhaseUntil=0;
if(this._el.bnPhase&&!this._el.bnPhase.hidden)this._el.bnPhase.hidden=true;
if(this._el.bossbar){try{this._el.bossbar.classList.remove('phase-flash');}catch(_){}}
this._cancelAnim(this._bossRage);
this._bossRage=null;
this._setClock(0);
if(this._el.bossbar)this._el.bossbar.hidden=true;
if(this._el.hud){try{this._el.hud.classList.remove('boss-on');}catch(_){}}
this._puPosDirty=true;
}


_updateBlink(e){
const r=this._puEls;
for(let i=0;i<this._puCount;i++){
const a=this._puLeft[i];
let t=R;
if(a>0&&a<=ar&&(Math.floor(e*ai*2)&1)===1)t=av;
if(t!==this._puOpa[i]){this._puOpa[i]=t;r[i].root.style.opacity=this._opa[t];}
}
}


_updateHudBlock(a){
const e=this._el;
const p=this._pct;
if(this._progDirty){
this._progDirty=false;

const a=this._hkSegs>0?this._hkFilled/this._hkSegs:this._progFrac;
const t=Math.round(Y(Number.isFinite(a)?a:0,0,1)*D);
if(t!==this._progIdx){
this._progIdx=t;
if(e.progressFill)e.progressFill.style.transform=this._txFill[t];
if(e.progressSquad)e.progressSquad.style.transform=this._txPct[t];
}
if(this._runEndless){

const k=Math.max(1,Math.round((Number.isFinite(this._progLen)?this._progLen:0)/aT));
const a=k%aA===0;
if(a!==this._skullShown){this._skullShown=a;if(e.progressSkull)e.progressSkull.hidden=!a;}
const t=Math.max(0,Math.floor(Number.isFinite(this._progDist)?this._progDist:0));
if(t!==this._metresShown){this._metresShown=t;if(e.progressLabel)e.progressLabel.textContent=tT(t);}
}
}
if(this._ticksDirty){
this._ticksDirty=false;
const e=this._tickEls;
for(let i=0;i<f;i++){
const t=e[i];
const a=i<this._tickCount;
if(a)t.style.left=p[Math.round(this._tickFrac[i]*D)];
if(t.hidden===a)t.hidden=!a;
}
}
if(this._skullDirty){
this._skullDirty=false;
const t=e.progressSkull;
if(t){
try{t.classList.toggle('pulse',this._skullPulse);}catch(_){}
this._cancelAnim(this._skullAnim);
this._skullAnim=this._skullPulse?this._animate(t,nd,nm):null;
}
}
this._syncPills();
this._updatePillTimes(a);
this._syncShield();
if(this._hintShown)this._placeHint();
if(this._bossOn&&this._bossDirty){
this._bossDirty=false;
const a=Y(Number.isFinite(this._bossFrac)?this._bossFrac:0,0,1);
const t=Math.round(a*D);
if(t!==this._bossIdx&&e.bossFill){this._bossIdx=t;e.bossFill.style.transform=this._txFill[t];}
const p=this._bossColors;
const n=this._bossShieldUp;


const i=this._bossTwins?(a<=eW+1e-6?3:(a<=eB+1e-6?2:1)):this._bossPhase;
const s=n?p.shield:(i>=3?p.p3:(i===2?p.p2:p.base));
if(s!==this._bossColor){
this._bossColor=s;
if(e.bossFill)e.bossFill.style.background=s;
if(e.bossbar){
try{
e.bossbar.classList.toggle('shielded',n);
e.bossbar.classList.toggle('phase2',i===2);
e.bossbar.classList.toggle('phase3',i>=3);
}catch(_){}
}
const a=i>=3&&!n;
if(a&&!this._bossRage)this._bossRage=this._animate(e.bossFill,ew,ex);
else if(!a&&this._bossRage){this._cancelAnim(this._bossRage);this._bossRage=null;}
}
}
}


_syncPills(){
const e=this._puEls;
if(!e)return;
for(let i=0;i<m;i++){
const t=e[i];
if(i>=this._puCount){
if(!t.root.hidden){t.root.hidden=true;this._puPosDirty=true;}
this._puShownId[i]='';
continue;
}
const a=this._puId[i];
if(this._puShownId[i]!==a){
this._puShownId[i]=a;
t.root.dataset.id=a;
this._applyIcon(t.icon,this._iconUrl(this._puIcon[i]||a));
this._puRings[i]=this._ringStrings(a,this._puColor[i]);
this._puRing[i]=-1;
this._puSec[i]=-1;
this._puOpa[i]=-1;
if(t.root.hidden)t.root.hidden=false;
this._puPosDirty=true;
}
if(this._puFlash[i]){
this._puFlash[i]=0;
this._animate(t.root,d,x);
}
}

const n=this._puCount>0;
if(n!==this._puOn){
this._puOn=n;
const e=this._el.hud;
if(e){try{e.classList.toggle('pu-on',n);}catch(_){}}
}
}


_updatePillTimes(g){
const t=this.ctx.weapons;
const r=this._puEls;
for(let i=0;i<this._puCount;i++){
const a=this._puId[i];
let e=-1;
if(t){
try{
if(ea(a)){if(t.weapon===a)e=t.weaponTimeLeft;}
else{const r=t.gear;if(r){const t=r[a];if(typeof t==='number')e=t;}}
}catch(_){e=-1;}
}
if(!(e>=0)||!Number.isFinite(e))e=Math.max(0,this._puDur[i]-((this._puHud[i]?this._tclock:g)-this._puStart[i]));
if(e<=0){this._pillRemoveAt(i);i--;continue;}
this._puLeft[i]=e;
const p=r[i];
const c=this._puDur[i];
const n=Math.round(Y(c>0?e/c:0,0,1)*v);
if(n!==this._puRing[i]){
this._puRing[i]=n;
const t=this._puRings[i];
if(t)p.ring.style.background=t[n];
}
const s=Math.min(M-1,Math.ceil(e));
if(s!==this._puSec[i]){this._puSec[i]=s;p.time.textContent=this._secs[s];}
}
if(this._puCount<m)this._syncPills();
}

_syncShield(){
const a=this._plates;
const t=this._el;
if(a!==this._platesShown){
this._platesShown=a;
if(a>0&&t.shieldValue){t.shieldValue.textContent=e.hud.shield(a);if(!this._ro)this._shieldW=0;}
}
if(t.shield){
const n=a<=0||!this._shieldAnchorOk;
if(t.shield.hidden!==n){t.shield.hidden=n;this._puPosDirty=true;}
}
}





_saveData(){
const t=this.ctx.save;
try{return t&&t.data?t.data:null;}catch(_){return null;}
}

_highestUnlocked(){
const a=this._saveData();
return a?Math.max(1,a.highestUnlocked|0):1;
}

_fillTitle(){
const t=this._el;
const d=this._saveData();
const s=d?d.coins:0;
this._walletSync(s,false);
const a=this._highestUnlocked();
const r=d&&d.levels?d.levels[a]:null;
const k=r?r.stars|0:0;
if(t.titleCaption){

const w=W(a,null,this._typesOn).key;
t.titleCaption.textContent=e.title.caption(a,k,N(eTargetOf(a,null,this._typesOn),3,a,ei(a,w)));


const r=t.titleDistrict;
if(r){
const p=er(a);
if(r.textContent!==p.label)r.textContent=p.label;
try{r.style.setProperty('--d-accent',n(p.accent));}catch(_){}
t.titleCaption.appendChild(r);
}
const p=this.ctx.save;
let s=storage.volatile;
try{s=s||!!(p&&p.volatile);}catch(_){}
if(s&&!this._volatileShown&&this._doc){
this._volatileShown=true;
t.titleCaption.appendChild(this._doc.createElement('br'));
const n=this._doc.createElement('span');
n.className='caption-warn';
n.textContent=e.volatileSave;
t.titleCaption.appendChild(n);
}
}
if(t.btnEndless)t.btnEndless.hidden=!(a>w.endlessUnlock);
if(t.btnHard)t.btnHard.hidden=!this.ctx.save.hardOpen(a);
this._paintStartBadge(t.btnPlay,t.playType,a,e.types.aria.play);
this._syncShopBadges();
this._syncGuideBadge();
if(t.btnFullscreen)t.btnFullscreen.hidden=!this._fsAvailable;

const p=this._screens?this._screens.title:null;
if(p){try{p.classList.toggle('has-fs',this._fsAvailable);}catch(_){}}
this._syncFullscreenButton();
if(t.version)t.version.textContent=e.title.version(this.ctx.version||'');
this._swMaybeCheck(false);
}








_fillLevels(g){
const t=this._el,n=t.levelGrid;
if(!n)return;
this._buildLevelGrid();
const p=this._saveData(),d=p.levels,c=this._highestUnlocked(),T=e.levels;
const r=t.btnHardMode,i=this._hardUnlocked();
this._hardMode=this._hardMode&&i;
r.hidden=!i;
r.setAttribute('aria-pressed',this._hardMode);
let k=0,l=0,s=false;
for(const e in d){
s=s||this._retyped(+e,d[e]);
const p=this._hardMode?this._markOf(+e):null;
if(p){k++;if(p.iron)l++;}
}
r.lastChild.textContent=this._hardMode?e.hard.view(k,l):'HARD';
n.classList.toggle('hard-on',this._hardMode);
n.classList.toggle('marks',i);
this._syncLegend2(s);
const a=t.btnLevelsEndless,m=c>w.endlessUnlock,o=p.endless.bestScore|0;
a.disabled=!m;
a.setAttribute('aria-label',T.endless+(m?'':e.common.separator+T.locked));
a.lastChild.textContent=m&&o>0?e.endless.best(fmtCompact(o)):'';
if(g){this._lvPage=Math.floor((c-1)/z);this._lvScrollPending=true;t.levelsPage.style.transform='';}
this._fillPage(p,c);
}


_fillPage(x,a){
const t=this._el,T=e.levels,d=Math.max(w.map,Math.ceil(a/Q)*Q),r=this._lvPages=Math.ceil(d/z);
const n=this._lvPage=Y(this._lvPage,0,r-1),p=n*z+1,s=(i)=>Math.min((i+1)*z,d);
for(let i=0;i<ep;i++)this._setPlace(this._lvRows[i],p+i*Q,a,d,x);
t.levelsRange.textContent=T.range(p,s(n));
t.levelsRange.setAttribute('aria-label',T.page(p,s(n)));
for(const i of[-1,1]){
const a=i<0?t.btnLevelsPrev:t.btnLevelsNext,p=n+i,e=p>=0&&p<r;
a.setAttribute('aria-disabled',!e);
a.setAttribute('aria-label',e?T.page(p*z+1,s(p)):i<0?T.prev:T.next);
}
}


_typeOn(e){
const a=this._typesOn;
return a?!!a[e]:o[e].enabled;
}


_syncLegend2(a){
const e=this._el.levelsLegend2;
if(!e)return;
this._el.levelsLegend.lastChild.hidden=!a;
const r=e.children;
let n=false;
for(let i=0;i<4;i++){const e=this._typeOn(tz[i]);r[i].hidden=!e;n=n||e;}
e.hidden=!n;
}

_buildLevelGrid(){
if(this._lvRows||!this._doc)return;
const t=this._doc,n=this._el.levelsPage,s=(e,a,r,k)=>{
const n=t.createElement(a);n.className=r;
if(k)n.setAttribute('aria-hidden','true');
e.appendChild(n);
return n;
};
this._lvRows=[];
for(let i=0;i<ep;i++){
const t=s(n,'div','place'),r=[];
t.setAttribute('role','group');
const d=s(t,'span','place-name',true);
for(let i=0;i<Q;i++){
const n=s(t,'button','tile');n.type='button';
const l=s(n,'span','tile-num'),o=s(n,'span','tile-stars',true);
const c=s(o,'span','on'),e=s(o,'span','off');
if(i===Q-1)s(n,'span','skull',true);
const a=s(n,'span','tile-type',true);a.dataset.keep='tile-type';
const d=s(n,'span','tile-hard',true);
a.hidden=d.hidden=true;
r.push({btn:n,num:l,on:c,off:e,tt:a,hm:d,n:0,key:''});
}
this._lvRows.push({root:t,name:d,tiles:r});
}
this._observeList(this._el.levelGrid);
}



_setPlace(t,s,d,o,r){
const p=er(s),n=s>o,l=n?'place off':s>d?'place locked':'place',i=p.accent;
const a=!n?p.name:s===o+1?e.levels.more:'';
if(t.root.className!==l)t.root.className=l;
if(t.name.textContent!==a){
t.name.textContent=a;
t.root.setAttribute('aria-label',a);
t.root.style.setProperty('--d-rgb',`${i>>16}, ${i>>8&255}, ${i&255}`);
}
t.root.setAttribute('aria-hidden',n);
for(let i=0;i<Q;i++)this._setTile(t.tiles[i],n?0:s+i,d,r,a);
}


_retyped(a,r,i){
return!!r&&(r.clears|0)>0&&(typeof r.t==='string'&&r.t?r.t:'standard')!==(i||W(a,null,this._typesOn).key)
&&o.retypeRewardSkip.indexOf(a)===-1;
}



_setTile(t,a,s,d,x){
if(!a){
if(t.key==='0')return;
t.key='0';t.n=0;
t.btn.className='tile off';t.btn.disabled=true;
t.btn.removeAttribute('data-level');t.btn.removeAttribute('aria-current');
return;
}
const m=a>s;
const v=a===s;
const r=d&&d.levels?d.levels[a]:null;
const k=r?Y(r.stars|0,0,3):0;
const u=isFinale(a);
const b=m||(v&&!r);
const w=W(a,null,this._typesOn);
const i=w.key;
const h=eq(a,w);
const c=this._retyped(a,r,i);
const p=r?this._markOf(a):null,g=this._hardMode&&!m&&!this.ctx.save.hardOpen(a);
const f=a+(m?'L':'')+(v?'C':'')+(b?'b':k)+i+(h?'B':'')+(c?'R':'')
+(p?'h'+p.k+(p.iron?'I':''):'')+(g?'X':'');
if(t.key===f)return;
t.key=f;
if(t.n!==a){
t.n=a;
t.btn.dataset.level=String(a);
t.num.textContent=e.levels.tile(a);
t.num.className=a>99?'tile-num long':'tile-num';
}
let l='tile';
if(m)l+=' locked';
if(v)l+=' current';
if(u)l+=' milestone';
if(w.night)l+=' night';
if(c)l+=' retype';
if(g)l+=' nohard';
if(t.btn.className!==l)t.btn.className=l;
t.hm.hidden=!p;
if(p){t.hm.className=p.iron?'tile-hard iron':'tile-hard';t.hm.textContent=p.k;}
ez(t.tt,i,h);
if(c)t.btn.style.setProperty('--tt-color',n(o[i].color));
t.btn.disabled=m||g;
if(v)t.btn.setAttribute('aria-current','true');else t.btn.removeAttribute('aria-current');
const R=e.common.separator;

const E=i!=='standard'?en(i,h):'';
t.btn.setAttribute('aria-label',(m?e.aria.level(a)+R+e.levels.locked
:(u?e.aria.level(a)+R+e.levels.finale:e.aria.level(a)))
+(E?R+E:'')+(c?R+e.types.aria.retype:'')+(p?R+'HARD '+p.k+(p.iron?' IRON':''):'')+R+x);
const T=e.common.star,z=m?'':b?e.title.play:T.repeat(k),q=b?'':T.repeat(3-k);
if(t.on.textContent!==z)t.on.textContent=z;
if(t.off.textContent!==q)t.off.textContent=q;
}



_scrollLevels(){
const e=this._el.levelGrid;
if(K[this._current])this._lvScrollPending=true;
if(!e||this._current!=='levels')return;
const a=e.querySelector('.current'),p=a&&a.getBoundingClientRect(),r=e.getBoundingClientRect().top-e.scrollTop,i=e.clientHeight;
e.scrollTop=p&&p.bottom-r>i?(p.top+p.bottom-i)/2-r:0;
}


_showPage(t){
const r=this._lvPage,a=this._doc.activeElement;
this._lvPage=t;
this._fillPage(this._saveData(),this._highestUnlocked());
const e=this._lvPage!==r;
this._slidePage((t<r?-1:1)*(e?40:-12),e?0.2:1);
if(!e)return false;
this._shownStamp=this._perfMs();
this._lvScrollPending=true;
if(a&&a.disabled)this._focusFirst(this._screens.levels);
return true;
}


_slidePage(t,n){
this._cancelAnim(this._lvAnim);
this._lvAnim=this._animate(this._el.levelsPage,[{transform:`translateX(${t}px)`,opacity:n},{transform:'none',opacity:1}],ng);
}



_swipe(e){
const t=this._lvSwipe,r=this._el.levelsPage,a=e.type;
if(a==='pointerdown'){
if(e.pointerType!=='mouse'&&e.isPrimary){t.id=e.pointerId;t.on=false;t.x=e.clientX;t.y=e.clientY;t.t=e.timeStamp;}
return;
}
if(e.pointerId!==t.id)return;
const p=e.clientX-t.x,n=Math.abs(p),i=this._lvPage+(p<0?1:-1);
if(a==='pointermove'){
if(!t.on){
if(n<aB)return;
if(n<Math.abs(e.clientY-t.y)){t.id=-1;return;}
t.on=true;
this._cancelAnim(this._lvAnim);
}
t.dx=p*(i>=0&&i<this._lvPages?0.6:0.2);
if(!this._reduced)r.style.transform=`translateX(${t.dx}px)`;
return;
}
t.id=-1;
if(!t.on)return;
r.style.transform='';
if(a==='pointerup'&&n>=(n>=aW*(e.timeStamp-t.t)?tn/2:tn)&&i>=0&&i<this._lvPages)this._showPage(i);
else this._slidePage(t.dx,1);
}



_hardUnlocked(){const d=this._saveData(),r=d&&d.levels[T.unlock];return!!r&&r.stars>0;}


_hardAll(a){return T.noBoss.indexOf(W(a,null,this._typesOn).base)>=0?7:15;}


_markOf(a){
const e=this.ctx.save,t=e.hardOf(a),p=this._hardAll(a);
return t&&{k:e.markOf(t.m),iron:t.s===3&&(t.m&p)===p,h:t};
}

_openHard(e){
this._hardL=e;
this._hardMods=this.ctx.save.settings.hardMods;
this.showScreen('hard');
}

_toggleMod(a){
if(!(this._hardAll(this._hardL)&(1<<a)))return;
this._hardMods^=1<<a;
if(this._hardMods)this.ctx.save.setSetting('hardMods',this._hardMods);
this._fillHard();
}


_fillHard(){
const t=this._el,a=this._hardL,c=this._hardAll(a),n=this._hardMods&c,p=this._markOf(a),r=t.hardChips.children;
t.hardKicker.textContent=e.hud.level(a);
t.hardMark.lastChild.textContent=e.hard.pay(this.ctx.save.markOf(n),hardPay(n));
const w=W(a,null,this._typesOn).base;

const o=[e.hard.glass(w),e.hard.tight,e.hard.thick(Math.round((hardHp(a,w)-1)*100)),e.hard.fuse];
for(let i=0;i<r.length;i++){
const t=(c>>i)&1,e=t&&(n>>i)&1;
r[i].children[1].textContent=T.mods[i];r[i].lastChild.textContent=o[i];
r[i].disabled=!t;
r[i].setAttribute('aria-pressed',!!e);
r[i].classList.toggle('on',!!e);
}
t.hardBest.hidden=!p;
if(p){t.hardBest.classList.toggle('iron',p.iron);t.hardBest.lastChild.textContent=p.k+' '+T.mods.filter((e,i)=>(p.h.m>>i)&1).join(' ')+' '+e.common.star.repeat(p.h.s);}
t.btnHardGo.disabled=!n;
}

_fillShop(){
const d=this._saveData();
const s=d?d.coins:0;
this._walletSync(s,false);
if(!this._cardIconsDone){
this._cardIconsDone=true;
for(let i=0;i<S.length;i++)this._drawCardIcon(S[i]);
}
this._refreshCards(s);
}



_drawCardIcon(i){
const t=this._cards?this._cards[i]:null;
if(!t||t.iconDone)return;
t.iconDone=true;
const e=nj[i];
const n=e?eT(au,e):'';
if(n)this._applyIcon(t.icon,'url("'+n+'")');
}

_refreshCards(t){
const d=this._saveData();
const p=d?d.lastRunIncome|0:0;
let n=false;

const r=p>0?e.shop.note(s(p)):'';
for(let i=0;i<S.length;i++)if(this._refreshCard(S[i],d,t,p,r))n=true;
const a=n?r:(d&&S.every((i)=>d.upgrades[i]>=X[i].ranks)?e.hard.shop:'');
if(a!==this._shopNoteText){
this._shopNoteText=a;
if(this._el.shopNote)this._el.shopNote.textContent=a;
}
}







_syncShopBadges(){
const d=this._saveData();
const s=d?d.coins:0;
let e=false;
for(let i=0;i<S.length&&!e;i++){
const o=S[i];
const p=X[o];
const n=Y(d&&d.upgrades?d.upgrades[o]|0:0,0,p.ranks);
if(n<p.ranks&&s>=G(o,n+1))e=true;
}
if(e===this._shopBadge)return;
this._shopBadge=e;
const t=this._el;
this._badgeButton(t.btnShop,e);
this._badgeButton(t.btnCompleteShop,e);
this._badgeButton(t.btnGameoverShop,e);
}

_badgeButton(t,a){
if(!t)return;
try{t.classList.toggle('has-upgrade',a);}catch(_){}
if(a)t.setAttribute('aria-label',(t.textContent||e.title.shop)+e.common.separator+(e.shop.available||''));
else t.removeAttribute('aria-label');
}



_refreshCard(o,d,x,r,i){
const t=this._cards?this._cards[o]:null;
if(!t)return false;
const p=X[o];
const n=Y(d&&d.upgrades?d.upgrades[o]|0:0,0,p.ranks);
for(let i=0;i<t.pips.length;i++){
try{t.pips[i].classList.toggle('on',i<n);}catch(_){}
}
t.pipsHost.setAttribute('aria-label',e.shop.rank(n,p.ranks));
const k=p.effect(n);
const m=n>=p.ranks;
try{t.card.classList.toggle('maxed',m);}catch(_){}
if(m){
t.effect.textContent=p.fmt(k);
t.price.textContent=e.shop.max;
t.bIcon.hidden=true;
t.buy.disabled=true;
t.buy.removeAttribute('aria-disabled');
try{t.buy.classList.remove('cant');t.buy.classList.add('max');}catch(_){}
t.buy.setAttribute('aria-label',p.name+e.common.separator+e.shop.max);

t.estimate.textContent=e.shop.maxed;
t.estimate.hidden=false;
this._estimateTip(t,'');
if(t.then)t.then.textContent='';
return false;
}
const c=G(o,n+1);
const a=x>=c;

t.effect.textContent=typeof p.fmtDelta==='function'?p.fmtDelta(k,p.effect(n+1))
:e.shop.delta('',p.fmt(k),p.fmt(p.effect(n+1))).trim();
const l=s(c);
t.price.textContent=l;
t.bIcon.hidden=false;
t.buy.disabled=false;
try{t.buy.classList.remove('max');t.buy.classList.toggle('cant',!a);}catch(_){}
if(a)t.buy.removeAttribute('aria-disabled');else t.buy.setAttribute('aria-disabled','true');
t.buy.setAttribute('aria-label',e.shop.buy+' '+p.name+e.common.separator+l+' '+e.common.coins);


if(t.then)t.then.textContent=n+2<=p.ranks?e.shop.then(s(G(o,n+2))):'';
if(!a&&r>0){
t.estimate.textContent=e.shop.estimate(Math.ceil((c-x)/r));
t.estimate.hidden=false;
this._estimateTip(t,i||'');
return true;
}
t.estimate.textContent='';
t.estimate.hidden=true;
this._estimateTip(t,'');
return false;
}








_estimateTip(e,a){
if(e.tip===a)return;
e.tip=a;
const t=e.estimate;
try{
if(a){t.title=a;t.setAttribute('aria-describedby','shop-note');}
else{t.removeAttribute('title');t.removeAttribute('aria-describedby');}
}catch(_){}
}

_buy(o,b){
const a=this.ctx.save;
const r=this._saveData();
const p=X[o];
if(!a||!r||!p)return;
const n=Y(r.upgrades?r.upgrades[o]|0:0,0,p.ranks);
if(n>=p.ranks)return;
const i=G(o,n+1);
const m=r.coins;
let t=false;
try{t=!!a.spend(i);}catch(_){t=false;}
if(!t){this._animate(b,tp,tw);return;}
try{a.setUpgrade(o,n+1);}catch(_){}
ee.id=o;
ee.rank=n+1;
ee.cost=i;
const c=this.ctx.events;
if(c)c.emit('shop:buy',ee);
const s=this._saveData()?this._saveData().coins:m-i;

this._walletSync(s,true);
this._refreshCards(s);
const e=this._cards[o];
if(e){
this._animate(e.card,nu,nf);
const a=e.pips[n];
if(a)this._animate(a,d,x);
}
}




_refreshSaveViews(){
const e=K[this._current]===true?this._beforeSettings:this._current;
if(e==='title'||e==='pause')this._syncGuideBadge();
const d=this._saveData();
const s=d?d.coins:0;
let t=false;
try{const e=this.ctx.state;t=!!e&&(e.current==='playing'||e.current==='paused');}catch(_){t=false;}
if(!t)this._walletSync(s,true);
if(e==='title'||e==='complete'||e==='gameover')this._syncShopBadges();
if(e==='shop')this._refreshCards(s);
}

_syncSettings(){
const t=this._el;
const e=this._settings();
if(t.setSound){t.setSound.value=String(e.sound);this._sliderFill(t.setSound,e.sound);}
if(t.setMusic){t.setMusic.value=String(e.music);this._sliderFill(t.setMusic,e.music);}
if(t.setHaptics)t.setHaptics.checked=!!e.haptics;
if(t.setReduced)t.setReduced.checked=this._reduced;
if(t.setHc)t.setHc.checked=!!e.hcGates;
if(t.setLarge)t.setLarge.checked=!!e.largeText;
this._syncSeg(t.setQuality,String(e.quality));
this._syncSeg(t.setSens,String(e.sensitivity));

if(t.setLeft)t.setLeft.checked=!!e.leftHanded;
this._syncSeg(t.setNight,e.nightBright?'bright':'normal');
if(t.rowNight)t.rowNight.hidden=!(this._typeOn('night')&&this._highestUnlocked()>=o.night.debut);
if(t.rowFullscreen&&t.rowFullscreen.hidden===this._fsAvailable)t.rowFullscreen.hidden=!this._fsAvailable;
this._syncFullscreenButton();
if(this._confirmArmed)this._disarmReset();
}



_sliderFill(e,a){
if(!e||!e.style||!this._opa)return;
const n=Y(Math.round(Number(a)||0),0,R);
try{e.style.setProperty('--f',this._opa[n]);}catch(_){}
}

_syncSeg(e,p){
if(!e)return;
const r=e.children;
const n=parseFloat(p);
for(let i=0;i<r.length;i++){
const t=r[i];
const a=t.dataset?t.dataset.value:'';
const e=a===p||(Number.isFinite(n)&&parseFloat(a)===n);
t.setAttribute('aria-pressed',e?'true':'false');
try{t.classList.toggle('on',e);}catch(_){}
}
}

_enterComplete(){
const t=this._el;
const p=this._cmp;
const c=this._cmpFresh;
this._cmpFresh=false;

const E=e.types.results;
const a=E[p.typeKey]||E[o[p.typeKey].base]||null;
if(t.completeTitle)t.completeTitle.textContent=a?a.title:e.complete.title(p.level);
if(t.completeKicker){t.completeKicker.textContent=a?e.hud.level(p.level):'';t.completeKicker.hidden=!a;}
const m=o[p.typeKey].base==='escort';
const l=a&&a.kills&&p.modeKills>0?a.kills(s(p.modeKills))
:(m?e.escort.delivered(p.metric,p.eTarget):'');
if(t.completeLine){t.completeLine.textContent=l;t.completeLine.hidden=!l;t.completeLine.classList.toggle('long',m);}
const i=p.hard,d=this._hardAll(p.level);
t.completeHard.hidden=!i;
if(i){t.completeHard.classList.toggle('iron',p.stars===3&&(i.mask&d)===d);t.completeHard.lastChild.textContent=this.ctx.save.markOf(i.mask)+(i.newMark?e.hard.newMark:'');}
this._paintStartBadge(t.btnNext,t.nextType,(p.level|0)+1,e.types.aria.next);
const r=t.stars;
if(r){
for(let i=0;i<r.length;i++){
const a=!c&&i<p.stars;
r[i].textContent=a?e.common.star:e.common.starEmpty;
try{r[i].classList.toggle('on',a);}catch(_){}
}
const t=r.length>0?r[0].parentNode:null;
if(t&&t.setAttribute)t.setAttribute('aria-label',e.common.star.repeat(p.stars)+e.common.starEmpty.repeat(3-p.stars));
}
this._cmpCoinShown=c?0:p.coins;

if(t.completeCoins)t.completeCoins.textContent=e.complete.coins(s(this._cmpCoinShown));
const n=t.completeBreakdown;
if(n&&this._doc){
n.textContent='';
const r=e.complete.breakdown;
for(let i=0;i<eQ.length;i++){
const t=eQ[i];


if(t==='bonus'&&p.split){
const m=o[p.typeKey].bonusMult;
const i=a&&a.bonus&&m>1?Y(Math.round(p.bonusStars-p.bonusStars/m),0,p.bonusStars):0;
this._chip(n,'bd-bonus bd-stars',e.common.star.repeat(p.stars),p.bonusStars-i);
if(i>0)this._chip(n,'bd-bonus bd-type',a.bonus,i);
this._chip(n,'bd-bonus bd-survivors',r.survivors,p.bonusSurv);
if(p.bonusMode>0)this._chip(n,'bd-bonus bd-type',(a&&a.bonusMode)||E.horde.lineHeld,p.bonusMode);
continue;
}
this._chip(n,'bd-'+t,r[t],p[t]|0);
}
if(p.hard){const t=this._doc.createElement('li');t.className='bd-hard';t.textContent=e.hard.chip(p.hard.pct);n.appendChild(t);}
}
if(t.completeBest){
const d=this._saveData();
const r=d&&d.levels?d.levels[p.level]:null;
const n=r&&Number.isFinite(r.bestSurvivors)?r.bestSurvivors:p.survivors;
const R=e.common.separator;


const i=p.level===this._runLevel?this._prevBest:-2;

const k=p.metric;
let l=e.complete.survivors(k);


if(p.eTarget>0){
const a=e.complete.goal(3,N(p.eTarget,3,p.level,ei(p.level,p.typeKey)));
l+=R+(p.stars<2?e.complete.goal(2,N(p.eTarget,2,p.level))+R+a:a);
}
if(i>=0&&k>i&&e.complete.newBest)l+=R+e.complete.newBest;
else if(i!==-1&&n>k)l+=R+e.complete.best(n);
if(a&&a.score&&p.score>0)l+=R+a.score(s(p.score));
t.completeBest.textContent=l;
}
this._cmpT=0;
this._cmpStarsShown=c?0:p.stars;
this._cmpAnimating=c;
if(c){


const d=this._saveData();
const s=d?d.coins:0;
this._cmpBase=Math.max(0,s-p.coins);
this._cmpWalletFrom=Math.round(this._coinValue);
this._cmpDrive=true;
}
this._syncShopBadges();
}


_chip(n,r,p,a){
if(!(a>0)||!this._doc)return;
const t=this._doc.createElement('li');
t.className=r;
t.textContent=e.complete.breakdownLine(p,s(a));
n.appendChild(t);
}





_updateComplete(a){
this._cmpT+=a;
const n=this._cmpT;
const p=this._cmp;
while(this._cmpStarsShown<p.stars&&n>=eo*(this._cmpStarsShown+1))this._revealStar(this._cmpStarsShown++,true);
const r=eo;
if(n<r)return;
const i=p.coins>0?Math.min(ah,p.coins/tW):0;
const k=i>0?Math.min(1,(n-r)/i):1;
const t=Math.round(p.coins*ease.outQuad(k));
if(t!==this._cmpCoinShown){
this._cmpCoinShown=t;
if(this._el.completeCoins)this._el.completeCoins.textContent=e.complete.coins(s(t));
if(this._cmpDrive)this._driveWallet(t);
}
if(k>=1&&this._cmpStarsShown>=p.stars)this._endCompleteTheatre();
}


_driveWallet(t){
const e=Math.max(this._cmpWalletFrom,this._cmpBase+t);
if(!(e>this._coinValue))return;
this._coinTween=false;
this._coinHold=false;
this._coinFrom=this._coinTo=this._coinValue=e;
this._writeWallet(Math.round(e));
}



_endCompleteTheatre(){
this._cmpAnimating=false;
if(!this._cmpDrive)return;
this._cmpDrive=false;
const e=this._saveData();
if(e)this._walletSync(e.coins,false);
}

_revealStar(i,p){
const r=this._el.stars;
const t=r&&i<r.length?r[i]:null;
if(t){
t.textContent=e.common.star;
try{t.classList.add('on');}catch(_){}
this._animate(t,tf,tb);
}
const n=this.ctx.audio;
if(p&&n&&typeof n.play==='function'){
try{n.play('ui_star',eH[Math.min(i,eH.length-1)]);}catch(_){}
}
}



_finishCompleteAnim(t){
const p=this._cmp;
const n=t!==false;
while(this._cmpStarsShown<p.stars)this._revealStar(this._cmpStarsShown++,n&&this._cmpStarsShown===p.stars);
this._cmpCoinShown=p.coins;
if(this._el.completeCoins)this._el.completeCoins.textContent=e.complete.coins(s(p.coins));
this._endCompleteTheatre();
}

_fillGameover(){
const p=this._fail;
const r=this._el;

const n=r.gameoverLevel;
if(n)n.textContent=(e.gameover.level||e.hud.level)(p.level)+(p.hard?' · HARD':'');
r.btnNormal.hidden=!p.hard;


const o=e.types.results,d=o.horde,c=p.hold;
const a=!c&&p.base&&o[p.base]&&o[p.base].causes?o[p.base]:null;
const u=c?(p.cause==='overrun'?d.overrun:d.lost):(a&&a.causes[p.cause]?a.causes[p.cause]:e.gameover.title);
if(r.gameoverTitle){r.gameoverTitle.textContent=u;r.gameoverTitle.classList.toggle('long',u.length>e.gameover.title.length);}
const i=HORDE_GEN.surges.count;
if(r.gameoverInfo){
if(c)this._fillParts(r.gameoverInfo,d.surge(Math.min(i,p.surgesCleared+1),i),p.total>0?d.of(s(p.kills),s(p.total)):d.down(s(p.kills)),p.idle?d.idle:d.kept(s(p.coinsKept)));
else{
const t=Math.round(Y(p.fraction,0,1)*100);
r.gameoverInfo.textContent=p.idle?e.gameover.idle(t):e.gameover.info(t,s(p.coinsKept));
}
}

const l=c?(p.holdActions<w.curve.assist.holdActions?d.tip:'')
:a&&a.tip?(p.idle?o.steer:a.tip):(p.counted?'':o.steer);
if(r.gameoverTip){r.gameoverTip.textContent=l;r.gameoverTip.hidden=!l;}


const t=this._el.retryNote;
if(t){const a=!w.authored[p.level];if(t.hidden===a)t.hidden=!a;}
this._syncShopBadges();
}



_fillParts(t,...a){
const r=this._doc;
t.textContent='';
for(let i=0;i<a.length;i++){
if(i>0){const n=r.createElement('span');n.className='part-gap';n.textContent=' ';t.appendChild(n);}
t.appendChild(r.createTextNode(a[i].replace(/ /g,'\u00A0')));
}
}

_fillEndless(){
const a=this._el.endlessStats;
const r=this._doc;
if(!a||!r)return;
const p=this._end;
a.textContent='';
const n=(e,t)=>{const n=r.createElement('div');n.className=e;n.textContent=t;a.appendChild(n);};
if(p.newBest)n('new-best',e.endless.newBest);
n('es-distance',e.endless.distance(p.distance));

n('es-score',e.endless.score(s(p.score)));
n('es-best',e.endless.best(s(p.best)));
n('es-coins',e.endless.coins(s(p.coins)));
}








_fillPauseControls(){
const n=this._el?this._el.pauseControls:null;
const r=this._doc;
if(!n||!r)return;
const m=eE();
const p=!!(this.ctx.hold&&this.ctx.hold.active),d=e.pause;
const t=m?(p?d.controlsKeysHold:d.controlsKeys)(this._fsAvailable):(p?d.controlsTouchHold:d.controlsTouch);
if(n.dataset.text===t)return;
n.dataset.text=t;
n.textContent='';
try{n.classList.toggle('keys',m);}catch(_){}
const a=t.split(' · ');
for(let i=0;i<a.length;i++){
const t=r.createElement('span');
t.className='pc-item';
const e=a[i].split(/[  ]+/);
if(!m||e.length<2)t.textContent=a[i];
else{
for(let i=0;i<e.length-1;i++){
const n=r.createElement(e[i]==='/'?'span':'kbd');
if(e[i]==='/')n.className='pc-or';
n.textContent=e[i];
t.appendChild(n);
}
const n=r.createElement('span');
n.className='pc-act';
n.textContent=e[e.length-1];
t.appendChild(n);
}
n.appendChild(t);
}
}





_fillBrief(){
const t=this._el,i=this._briefKey,p=e.types.brief[i],a=this._runLevel,s=o[i].color;
ez(t.briefBadge,i,false);
const r=this._screens.brief;
if(r){r.style.setProperty('--tt-color',n(s));r.style.setProperty('--tt-glow',u(s,0.35));}
if(t.briefName)t.briefName.textContent=en(i,false);
if(t.briefTagline)t.briefTagline.textContent=p.tagline;
if(t.briefRows){const r=t.briefRows.children;for(let i=0;i<r.length;i++)r[i].textContent=p.rows[i];}
const k=N(this._runETarget>0?this._runETarget:eTargetOf(a,null,this._typesOn),3,a,ei(a,i));
if(t.briefGoal)t.briefGoal.textContent=e.types.brief.goal(k);
}



_briefOk(p){
if(this._current!=='brief')return;
if(p)this._markHint(to+this._briefKey);
this.ctx.engine.resume();
if(this._pendingSet)this._flushPendingScreen();
}


_paintStartBadge(t,i,a,p){
if(!t)return;
const e=W(a,null,this._typesOn),r=eq(a,e);
ez(i,e.key,r);
if(e.key!=='standard')t.setAttribute('aria-label',p(en(e.key,r)));else t.removeAttribute('aria-label');
}





_click(e){
const p=e?e.target:null;
if(!p||typeof p.closest!=='function')return;
let a=null;
try{a=p.closest('button');}catch(_){a=null;}
if(!a||(this._el.ui&&!this._el.ui.contains(a))){

if(this._cmpAnimating&&this._current==='complete'){
let t=false;
try{t=!!p.closest('#scr-complete');}catch(_){t=false;}
if(t)this._finishCompleteAnim();
}
return;
}
if(a.disabled)return;





const t=a.id||'';
if(e.isTrusted&&e.detail>0&&this._downStamp>0&&this._staleAt(this._downStamp,t))return;


if(t==='btn-fire'){if(this._realNow()>=this._fireClickUntil)this._fireTap();return;}


if(t==='btn-action'){if(e.detail===0&&this._realNow()>=this._acClickUntil)this._actionTap();return;}
if(t==='btn-scene'){this.ctx.scenes.skip();if(this._pendingSet)this._flushPendingScreen();return;}
i.id=t||this._buttonKind(a);
const c=this.ctx.events;
if(c)c.emit('ui:button',i);
if(t==='btn-brief-ok')this._briefOk(e.isTrusted===true);
else this._route(a,t);


if(this._pendingSet)this._flushPendingScreen();
}




_staleAt(e,t){
if(t==='btn-reload')return false;
const a=this._paintedStamp();
if(e<a)return true;
return this._hudArm&&this._current===null&&(t==='btn-pause'||t==='btn-fire'||t==='btn-action')&&e<a+aC;
}



_paintedStamp(){
const e=this._shownStamp;
return e===Infinity?this._shownAt+eJ:e;
}


_perfMs(){
try{
if(typeof performance!=='undefined'&&performance&&typeof performance.now==='function')return performance.now();
}catch(_){}
return NaN;
}

_buttonKind(e){
if(e.hasAttribute('data-back'))return'back';
const t=e.dataset||{};
if(t.level!==undefined)return'level';
if(t.endless!==undefined)return'endless';
if(e.classList.contains('buy'))return'buy';
const p=e.parentNode;
if(p&&p.classList&&p.classList.contains('seg'))return'seg';
return'button';
}

_route(e,i){
const r=this.ctx;
const c=r.level,a=r.engine,n=r.state;
switch(i){
case'btn-pause':if(a)a.pause();return;
case'btn-settings':
case'btn-pause-settings':this.showScreen('settings');return;
case'btn-guide':
case'btn-pause-guide':this.showScreen('guide');return;
case'btn-play':this._startLevel(this._highestUnlocked(),e);return;
case'btn-shop':
case'btn-complete-shop':
case'btn-gameover-shop':if(n)n.set('shop');return;
case'btn-levels':if(n)n.set('levels');return;
case'btn-endless':
case'btn-endless-retry':this._startEndless(e);return;
case'btn-fullscreen':this._toggleFullscreen();return;
case'btn-resume':if(a)a.resume();return;
case'btn-restart':
case'btn-replay':
case'btn-retry':this._restartLevel(e);return;
case'btn-quit':
case'btn-complete-home':
case'btn-home':
case'btn-endless-home':if(c)c.quitToTitle();return;
case'btn-next':this._startLevel((this._cmp.level|0)+1,e);return;
case'btn-reset-save':this.confirmReset();return;
case'btn-reload':this._reload();return;
case'btn-update':this._applyUpdate();return;
case'btn-hard':this._openHard(this._highestUnlocked());return;
case'btn-hard-mode':this._hardMode=!this._hardMode;this._fillLevels(false);return;
case'btn-levels-prev':
case'btn-levels-next':this._showPage(this._lvPage+(i==='btn-levels-prev'?-1:1));return;
case'btn-hard-go':this._startLevel(this._hardL,e,this._hardMods&this._hardAll(this._hardL));return;
case'btn-normal':this._startLevel(this._fail.level,e);return;
default:break;
}
if(e.hasAttribute('data-back')){this._back();return;}
const t=e.dataset||{};
if(t.mod!==undefined){this._toggleMod(t.mod|0);return;}
if(t.level!==undefined){
const n=parseInt(t.level,10);
if(n>=1){if(this._hardMode)this._openHard(n);else this._startLevel(n,e);}
return;
}
if(t.endless!==undefined){this._startEndless(e);return;}
if(e.classList.contains('buy')){this._buy(t.id,e);return;}
const p=e.parentNode;
if(p&&p.classList&&p.classList.contains('seg'))this._segPick(p,e);
}






_startLevel(p,t,a){
const e=this.ctx.level;
if(!e)return;
this._clearStarting();
e.setHard(a|0);
if(typeof e.requestStart!=='function'){e.start(p);return;}
if(e.requestStart(p))return;
this._markStarting(t);
}


_startEndless(t){
const e=this.ctx.level;
if(!e)return;
this._clearStarting();
if(!e.requestEndless())this._markStarting(t);
}



_restartLevel(t){
const e=this.ctx.level;
if(!e)return;
this._clearStarting();
if(typeof e.requestRestart!=='function'){e.restart();return;}
if(e.requestRestart())return;
this._markStarting(t);
}



_markStarting(t){
if(!t||!t.classList)return;
try{t.classList.add('starting');t.setAttribute('aria-busy','true');this._startingBtn=t;}catch(_){}
}


_back(){
const e=this.ctx.state;
if(K[this._current]===true){
this.showScreen(e?this._mapState(e.current,e.data):this._beforeSettings);
return;
}
if(!e)return;
const a=e.prev;
e.set(nc.indexOf(a)!==-1?a:'title');
}

_segPick(e,t){
const a=t.dataset?t.dataset.value:'';
if(e.id==='set-quality'){
if(nl.indexOf(a)===-1)return;
this._setSetting('quality',a);
this._syncSeg(e,a);
}else if(e.id==='set-sens'){
const n=parseFloat(a);
if(!(n>0))return;
this._setSetting('sensitivity',n);
this._syncSeg(e,a);
}else if(e.id==='set-night'){
if(a!=='normal'&&a!=='bright')return;
this._setSetting('nightBright',a==='bright');
this._syncSeg(e,a);
}
}


_input(a,t){
const e=a?a.target:null;
if(!e||!e.id)return;
switch(e.id){
case'set-sound':
case'set-music':{
if(t)return;
const a=Y(parseInt(e.value,10)||0,0,100);
this._sliderFill(e,a);
this._setSetting(e.id==='set-sound'?'sound':'music',a);
return;
}
case'set-haptics':if(t)this._setSetting('haptics',!!e.checked);return;
case'set-reduced':if(t)this._setSetting('reducedMotion',!!e.checked);return;
case'set-hc':if(t)this._setSetting('hcGates',!!e.checked);return;
case'set-large':if(t)this._setSetting('largeText',!!e.checked);return;
case'set-lefthand':if(t)this._setSetting('leftHanded',!!e.checked);return;



case'set-fullscreen':if(t)this._toggleFullscreen();return;
default:return;
}
}


_setSetting(t,a){
const p=this.ctx.save;
if(p&&typeof p.setSetting==='function'){
try{p.setSetting(t,a);}catch(_){}
}
this._emitSetting(t,a);
if(t==='largeText'||t==='reducedMotion'||t==='hcGates'||t==='leftHanded'){
this._applyHtmlClasses();
if(t==='reducedMotion'&&this._el.setReduced)this._el.setReduced.checked=this._reduced;
}
}

_emitSetting(t,a){
const e=this.ctx.events;
if(!e)return;
ey.key=t;
ey.value=a;
e.emit('settings:change',ey);
}



_key(e){
if(!e)return;
if(this._pointerMode)this._setPointerMode(false);
const t=e.code||e.key;
if((this._film||this._filmHeld)&&this._filmKey(e,t))return;
if(t==='Space'||t===' '){this._fireKey(e);return;}
if(t==='KeyF'){this._fullscreenKey(e);return;}

if(e.repeat&&t==='Enter'&&e.target===this._el.btnAction){e.preventDefault();return;}
if(t==='PageDown'||t==='PageUp'||t==='Home'||t==='End'){this._pageKey(e,t);return;}
if(this._current==='levels'&&(t==='ArrowLeft'||t==='ArrowRight')){this._turnKey(e,this._lvPage+(t==='ArrowLeft'?-1:1));return;}

if(this._current==='brief'&&(t==='Escape'||t==='KeyP')){
e.preventDefault();e.stopPropagation();
if(!e.repeat)this._briefOk(e.isTrusted===true);
return;
}
if(t!=='Escape'||e.repeat)return;
const a=this._current;
if(!K[a]&&a!=='levels'&&a!=='shop')return;
try{e.preventDefault();e.stopPropagation();}catch(_){}
i.id='back';
const c=this.ctx.events;
if(c)c.emit('ui:button',i);
this._back();
if(this._pendingSet)this._flushPendingScreen();
}


_onScene(p){
const t=this._el,T=e.scene;
clearTimeout(this._filmTimer);
this._film=p.title?2:1;this._filmLines=p.lines;
for(const e of t.sceneText.children){e.textContent='';e.className='';}
t.sceneSkip.textContent=T.skip;t.btnScene.setAttribute('aria-label',T.aria);
t.ui.classList.remove('film-out');t.ui.classList.add('film');t.ui.classList.toggle('film-title',p.title);
t.scene.hidden=false;
}


_onSceneLine(i){
const e=this._el.sceneText.children,t=e[i];
if(t){t.textContent=this._filmLines[i];t.className='on';}else for(const t of e)t.className='';
}


_onSceneEnd(p){
const t=this._el,a=this._screens.title;
this._film=0;
t.ui.classList.remove('film','film-title');t.ui.classList.add('film-out');
if(p.title){this._focusPending=this._screens[this._current]||a;this._animate(a,ac,al);}
this._filmTimer=setTimeout(()=>{t.scene.hidden=true;t.ui.classList.remove('film-out');},ao);
}


_filmKey(e,a){
if(a!=='Enter'&&a!=='NumpadEnter'&&a!=='Space'&&a!==' ')return false;
if(!e.repeat)this._filmHeld=false;
if(this._film&&!this.ctx.state.is('paused')){
if(!e.repeat&&this.ctx.scenes.skip()){this._filmHeld=true;if(this._pendingSet)this._flushPendingScreen();}
}else if(!this._filmHeld)return false;
e.preventDefault();e.stopPropagation();
return true;
}



_setPointerMode(a){
this._pointerMode=a;
const t=this._doc;
if(!t||!t.documentElement)return;
try{t.documentElement.classList.toggle('pointer-input',a);}catch(_){}
}



_toggleFullscreen(){
const t=this._doc;
if(!t||!this._fsAvailable)return;
try{
if(this._fsActive()){
const a=t.exitFullscreen||t.webkitExitFullscreen;
if(typeof a==='function'){
const p=a.call(t);
if(p&&typeof p.catch==='function')p.catch(this._onFsRefused);
}
return;
}
const e=t.documentElement;
const a=e.requestFullscreen||e.webkitRequestFullscreen;
if(typeof a!=='function'){this._syncFullscreenButton();return;}
const p=a.call(e,aN);
if(p&&typeof p.then==='function')p.then(nz,this._onFsRefused);
}catch(_){this._syncFullscreenButton();}
}


_fsActive(){
const t=this._doc;
if(!t)return false;
try{return!!(t.fullscreenElement||t.webkitFullscreenElement);}catch(_){return false;}
}


_syncFullscreenButton(){
const t=this._el;
if(!t||!this._doc)return;
const e=this._fsActive();
if(t.btnFullscreen)t.btnFullscreen.setAttribute('aria-pressed',e?'true':'false');
if(t.setFullscreen&&t.setFullscreen.checked!==e)t.setFullscreen.checked=e;
this._coinPosDirty=true;
this._puPosDirty=true;
}




_fsChanged(){
this._syncFullscreenButton();
if(this._fsActive())return;
const e=this.ctx.state,p=this.ctx.engine;
if(e&&typeof e.is==='function'&&e.is('playing')&&p&&typeof p.pause==='function')p.pause();
}



_fullscreenKey(e){
if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!this._fsAvailable)return;
const p=e.target;
let t=false;
try{t=!!(p&&typeof p.closest==='function'&&p.closest(aR));}catch(_){t=false;}
if(t)return;
try{e.preventDefault();}catch(_){}
this._toggleFullscreen();
}







_scrollList(){
const e=this._scrollLists;
const t=this._current;
if(!e||!t||!Object.prototype.hasOwnProperty.call(e,t))return null;
return e[t]||null;
}




_nativeScroll(p){
const e=this._el?this._el.app:null;
const t=this._doc?this._doc.defaultView:null;
for(let a=p;a&&a!==e&&a.nodeType===1;a=a.parentElement){
if(!(a.scrollHeight>a.clientHeight+1))continue;
let e='';
try{e=t&&typeof t.getComputedStyle==='function'?t.getComputedStyle(a).overflowY:'';}catch(_){e='';}
if(e==='auto'||e==='scroll')return true;
}
return false;
}



_wheel(t){
if(!t||t.ctrlKey)return;
const e=this._scrollList();
if(!e)return;
if(this._current==='levels'&&e.scrollHeight-e.clientHeight<2){this._wheelPage(t);return;}
let a=t.deltaY;
if(!(a>0||a<0))return;
if(this._nativeScroll(t.target))return;
const r=e.scrollHeight-e.clientHeight;
if(!(r>1))return;
if(t.deltaMode===1)a*=em;
else if(t.deltaMode===2)a*=e.clientHeight;
const p=e.scrollTop;
const n=Y(p+a,0,r);
if(n!==p)e.scrollTop=n;
}


_wheelPage(t){
const e=this._lvWheel,n=Math.abs(t.deltaX)>Math.abs(t.deltaY)?t.deltaX:t.deltaY;
if(this._clock-e.t>aK)e.sum=0;
e.t=this._clock;
if(Math.abs(e.sum)>=tr)return;
e.sum+=t.deltaMode?n*em:n;
if(Math.abs(e.sum)>=tr)this._showPage(this._lvPage+(e.sum>0?1:-1));
}


_turnKey(e,t){
if(e.ctrlKey||e.metaKey||e.altKey)return;
e.preventDefault();
if(e.repeat||!this._showPage(t))return;
i.id='page';
this.ctx.events.emit('ui:button',i);
}




_pageKey(e,t){
if(e.ctrlKey||e.metaKey||e.altKey)return;
const a=this._scrollList();
if(!a)return;
const r=a.scrollHeight-a.clientHeight;
const p=a.scrollTop;

if(this._current==='levels'&&(t==='PageDown'||t==='End'?p>r-2:p<2)){
this._turnKey(e,t==='Home'?0:t==='End'?1e3:this._lvPage+(t==='PageDown'?1:-1));
return;
}
let n=false;
try{const e=this._doc?this._doc.activeElement:null;n=!!e&&a.contains(e);}catch(_){n=false;}
if(n)return;
if(!(r>1))return;
const k=Math.max(em,a.clientHeight*aI);
const s=t==='Home'?0:t==='End'?r:Y(p+(t==='PageDown'?k:-k),0,r);
if(s!==p)a.scrollTop=s;
try{e.preventDefault();}catch(_){}
}

_reload(){
try{if(typeof location!=='undefined'&&location)location.reload();}catch(_){}
}

_hideErrorToast(){
this._errorTimer=0;
if(!this._fatalShown&&this._el&&this._el.errorBox)this._el.errorBox.hidden=true;
}

_disarmReset(){
this._confirmArmed=false;
const t=this._el?this._el.btnResetSave:null;
if(!t)return;
t.textContent=e.settings.resetSave;
try{t.classList.remove('confirm');}catch(_){}
}






_measureRaw(e){
const t=this._el?this._el.app:null;
if(!e||!t||typeof e.getBoundingClientRect!=='function')return false;
try{
const p=e.getBoundingClientRect();
if(!(p.width>0&&p.height>0))return false;
const a=t.getBoundingClientRect();
this._mx=p.left-a.left+p.width*0.5;
this._my=p.top-a.top+p.height*0.5;
return true;
}catch(_){
return false;
}
}

_measureCoin(){
if(this._measureRaw(this._el.coinIcon)||this._measureRaw(this._el.coins)){
this._coinX=this._mx;
this._coinY=this._my;
this._coinPosDirty=false;
return;
}

const e=this._el.app;
const w=e&&e.clientWidth>0?e.clientWidth:h;
this._coinX=w-eU[0]*this._uiScale;
this._coinY=eU[1]*this._uiScale;
}

_measureInto(e,t){
if(this._measureRaw(e)){
this._puPos[t*2]=this._mx;
this._puPos[t*2+1]=this._my;
this._puPosOk[t]=1;
}
}

_fallbackTop(t){
const e=this._el?this._el.app:null;
const w=e&&e.clientWidth>0?e.clientWidth:h;
t.x=w*0.5;
t.y=ay*this._uiScale;
}






_setupIcons(){
if(this._iconsReady||!this._doc)return;
const e=this._iconUrl('coins');
if(e){
try{
const r=this._doc.querySelectorAll('#ui .coin-icon');
for(let i=0;i<r.length;i++)this._applyIcon(r[i],e);
}catch(_){}
}
const a=this._iconUrl('gear.armor');
if(a&&this._el.shieldIcon)this._applyIcon(this._el.shieldIcon,a);
const n=eT(t.hintHandPx,nq);
if(n&&this._el.hintHand)this._applyIcon(this._el.hintHand,'url("'+n+'")');
this._iconsReady=!!e;
}


_iconUrl(t){
const r=this._iconCache.get(t);
if(r!==undefined)return r;
const i=this.ctx.render;
const a=i?i.textures:null;
if(!a||typeof a.iconDataURL!=='function')return'';
let e='';
try{e=a.iconDataURL(t,ad)||'';}catch(_){e='';}
const n=e?'url("'+e+'")':'';
this._iconCache.set(t,n);
return n;
}


_faceUrl(i){
const t='zombie.'+i,d=j.icons.face,r=this.ctx.models?this.ctx.models.geo[i]:null;
if(!this._iconCache.has(t)&&r)this._iconCache.set(t,'url("'+nx(r,d,d[i])+'")');
return this._iconCache.get(t)||'';
}


_fireIconUrl(t){
const r=this._fireIcons.get(t);
if(r!==undefined)return r;
const i=this.ctx.render;
const a=i?i.textures:null;
if(!a||typeof a.iconDataURL!=='function')return this._iconUrl(t);
let e='';
try{e=a.iconDataURL(t,t_)||'';}catch(_){e='';}
const n=e?'url("'+e+'")':this._iconUrl(t);
if(n)this._fireIcons.set(t,n);
return n;
}











_updateFire(){
const t=this._el;
const n=t?t.btnFire:null;
if(!n)return;
const p=this.ctx.weapons;
let i=0,o=null,w=null,h=0;
if(p&&typeof p.storedId==='function'){
try{
i=p.storedCount|0;
o=p.weapon;
w=i>0?p.storedId(0):null;
h=o!==null?p.weaponTimeLeft:0;
}catch(_){i=0;o=null;w=null;h=0;}
}
const a=i>0||o!==null;
if(a!==this._fireShown){
if(this._fireEmptyUntil>0)this._endFireEmpty();
this._fireShown=a;
n.hidden=!a;
this._puPosOk[k]=0;
const e=t.hud;
if(e){try{e.classList.toggle('fire-on',a);}catch(_){}}
if(a){this._cancelAnim(this._fireAnim);this._fireAnim=this._animate(n,d,x);}

}
if(!a){
if(this._fireEmptyUntil>0&&this._realNow()>=this._fireEmptyUntil)this._endFireEmpty();
return;
}
const b=o!==null;
const r=w!==null?w:o;
if(r!==this._fireId){
this._fireId=r;
n.dataset.id=r;
this._applyIcon(t.fireIcon,this._fireIconUrl(r));
this._fireAria(b,o,r);
}
const s=b?1:0;
if(s!==this._fireBusy){
const t=this._fireBusy===1;
this._fireBusy=s;
try{n.classList.toggle('busy',b);n.classList.toggle('ready',!b);}catch(_){}
n.setAttribute('aria-disabled',b?'true':'false');
this._fireAria(b,o,r);
if(b&&!t){this._cancelAnim(this._fireAnim);this._fireAnim=this._animate(n,eb,ek);}
}
if(i!==this._fireCount){
this._fireCount=i;
if(t.fireBadge){
const a=i>=2;
if(a)t.fireBadge.textContent=e.fire.badge(i);
if(t.fireBadge.hidden===a)t.fireBadge.hidden=!a;
}
}
const m=b?o:r;
if(m!==this._fireRingId){
this._fireRingId=m;
this._fireRingStr=this._ringStrings(m);
this._fireRing=-1;
const p=ej(m);
this._fireDur=p&&p.duration>0?p.duration:0;
}
const c=this._fireDur;
const f=b&&c>0?Math.round(Y(h/c,0,1)*v):v;
if(f!==this._fireRing){
this._fireRing=f;
if(t.fireRing&&this._fireRingStr)t.fireRing.style.background=this._fireRingStr[f];
}
}


_fireAria(p,r,a){
const n=this._el.btnFire;
if(!n)return;
const t=(p?r:a)||'';
const s=t.indexOf('.')>=0?t.slice(t.indexOf('.')+1):t;
n.setAttribute('aria-label',p?e.fire.ariaBusy(s):e.fire.aria(s));
}


_firePointer(e){
if(!e||(typeof e.button==='number'&&e.button>0))return;
try{e.preventDefault();}catch(_){}


if(e.isTrusted&&e.timeStamp>0&&this._staleAt(e.timeStamp,'btn-fire'))return;
this._fireTap();
}


_fireKey(t){
const e=this.ctx.state;
if(t.repeat||!e||typeof e.is!=='function'||!e.is('playing'))return;
try{t.preventDefault();}catch(_){}
this._fireTap();
}


_pollGamepadFire(){
if(!this._gpOk||typeof navigator==='undefined'||typeof navigator.getGamepads!=='function')return;
let n=false;
try{
const e=navigator.getGamepads();
if(e){
for(let i=0;i<e.length;i++){
const t=e[i];
if(!t||!t.connected||!t.buttons||t.buttons.length<=eC)continue;
const a=t.buttons[eC];
if(a&&a.pressed){n=true;break;}
}
}
}catch(_){this._gpOk=false;return;}
if(n&&!this._gpA)this._fireTap();
this._gpA=n;
}






_fireTap(){
this._fireClickUntil=this._realNow()+eO;
const e=this.ctx.state;
if(!e||typeof e.is!=='function'||!e.is('playing'))return;
const p=this.ctx.weapons;
let t=false;
if(p&&typeof p.requestFire==='function'){try{t=p.requestFire()===true;}catch(_){t=false;}}
if(t||!this._el.btnFire)return;
if(this._fireShown){
this._cancelAnim(this._fireAnim);
this._fireAnim=this._animate(this._el.btnFire,tk,tx);
}else this._fireEmpty();
}






_fireEmpty(){
const t=this._el;
const n=t?t.btnFire:null;
if(!n)return;
const a=this._realNow();
if(a<this._fireEmptyUntil)return;
this._fireEmptyUntil=a+tj;
try{n.classList.add('empty');n.classList.remove('ready','busy');}catch(_){}
if(t.fireLabel)t.fireLabel.textContent=e.fire.empty;
if(t.fireBadge&&!t.fireBadge.hidden)t.fireBadge.hidden=true;
n.setAttribute('aria-label',e.fire.ariaEmpty);
n.hidden=false;
if(t.hud){try{t.hud.classList.add('fire-on');}catch(_){}}
this._puPosOk[k]=0;
this._cancelAnim(this._fireAnim);
this._fireAnim=this._animate(n,nv,ny);
}


_endFireEmpty(){
this._fireEmptyUntil=0;
const t=this._el;
const n=t?t.btnFire:null;
if(!n)return;
try{n.classList.remove('empty');}catch(_){}
if(t.fireLabel)t.fireLabel.textContent=e.fire.label;
if(!this._fireShown){
n.hidden=true;
if(t.hud){try{t.hud.classList.remove('fire-on');}catch(_){}}
this._cancelAnim(this._fireAnim);
this._fireAnim=null;
}
this._fireId='';this._fireBusy=-1;this._fireCount=-1;this._fireRingId='';
this._puPosOk[k]=0;
}

_applyIcon(t,p){
if(!t||!p)return;
const r=t.style;
r.backgroundImage=p;
r.backgroundSize='contain';
r.backgroundRepeat='no-repeat';
r.backgroundPosition='center';
}


_ringStrings(e,i){
const a=i>=0;
const s=a?'#'+i:e;
const t=this._ringCache.get(s);
if(t)return t;
const p=a?null:ej(e);
const k=n(a?i:(p&&Number.isFinite(p.color)?p.color:r.flash.weaponEdge));
const l=u(r.ui.bgPanel,r.ui.bgPanelAlpha);
const o=new Array(v+1);
for(let i=0;i<=v;i++){
const e=(i*360/v).toFixed(1);
o[i]='conic-gradient('+k+' 0deg '+e+'deg, '+l+' '+e+'deg 360deg)';
}
this._ringCache.set(s,o);
return o;
}


_animate(e,t,a){
if(!e||this._reduced||typeof e.animate!=='function')return null;
try{return e.animate(t,a);}catch(_){return null;}
}

_cancelAnim(t){
if(!t)return;
try{t.cancel();}catch(_){}
}



_focusFirst(e){
let t=null;
try{
if(!e)t=this._el.app;
else t=e.querySelector('.btn.primary:not(.buy):not([disabled]):not([hidden])')
||e.querySelector('.tile.current')
||e.querySelector('[data-back]')
||e.querySelector('button:not([disabled]):not([hidden]), input:not([disabled])');
}catch(_){t=null;}
if(!t||typeof t.focus!=='function')return;
try{t.focus({preventScroll:true});}catch(_){}
}
}


function nz(){
try{
if(typeof screen!=='undefined'&&screen&&screen.orientation&&typeof screen.orientation.lock==='function'){
const p=screen.orientation.lock('portrait');
if(p&&typeof p.catch==='function')p.catch(b);
}
}catch(_){}
}
