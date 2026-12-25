/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */
















import{Vector3}from'three';
import{BOSS_LOOK,JUICE as A,PALETTE as E,SQUAD}from'./data.js';
import{clamp as d}from'./util.js';


























const S='x y z turn tip squash down sway lean roll chest twist crane nod look tilt neck sunk jaw armL armR outL outR bend hand footL footR liftL liftR offL offR gait shake eyes core glow heat belly puff home cam cx cy ch cl hy hk hx hz htip hturn hroll stray hub still stone dark dim kx ky kz ktip kturn kroll o1 o2 o3 o4 o5 o6'.split(' ');
const n=S.length,W={arms:'arm',out:'out',feet:'foot',lift:'lift'};

export const C=Object.freeze(Object.fromEntries(S.map((n,i)=>[n,i])));


function N(e){
const p=[];
e.split(' ').forEach((e,i)=>{p.push(parseFloat(e));if(i&1)p.push('adoh'.indexOf(e.slice(-1))+1);});
return Float32Array.from(p);
}







function c(...u){
const p={marks:[],plant:0,tracks:[],has:new Uint8Array(n)};
for(const S of u)for(const k in S)if(W[k])p[W[k]+'L']=p[W[k]+'R']=S[k];else p[k]=S[k];
for(const k of S)if(p[k]){p.tracks.push(C[k],N(p[k]));p.has[C[k]]=1;}
p.beat=(p.marks.find((e)=>e[1]==='beat')||[0])[0];
return p;
}

const b=(e)=>e*e*(3-2*e);


function o(p,r){
const S=p.length;
if(r<=p[0])return p[1];
if(r>=p[S-3])return p[S-2];
let i=3;
while(p[i]<r)i+=3;
const k=p[i-2],a=p[i+2];
let w=(r-p[i-3])/(p[i]-p[i-3]);
if(a===0)w=b(w);
else if(a===1)w*=w;
else if(a===2)w*=2-w;
else if(a===3){w-=1;w=1+w*w*(2.7*w+1.7);}
else w=0;
return k+(p[i+1]-k)*w;
}


function q(A,t,w,p){for(let i=0,W=A.tracks;i<W.length;i+=2)p[W[i]]+=w*o(W[i+1],t);}


const a=(e)=>e.split(' ').map((n,i)=>(i&3?+n:C[n]));
function v(W,t,w,p){for(let i=0;i<W.length;i+=4)p[W[i]]+=w*W[i+1]*Math.sin(W[i+2]*t+W[i+3]);}






const t={
cam:'0 0 .6 1 1.7 1 2.4 0',cx:'0 1 .6 2.1 1.7 1.5 2.4 .5',cy:'0 3.4 .6 1.7 1.7 1.9 2.4 4',
ch:'0 17 .6 13.4 1 11.5 1.65 10.2 2.4 15',cl:'0 5 .6 2.5 1 2.9 1.5 2.75 2.4 3',
};

const p={

enter:{
len:2.4,real:true,from:-33,
z:'0 0 .1 .3 .4 2.6 .5 2.9 .84 5.4 1.75 5.6',footL:'0 -.9 .06 -.9 .4 3.6 1.75 3.6',footR:'0 .5 .46 .5 .8 5.9 1.75 5.9',liftL:'0 0 .06 0 .24 .8 .38 0a',liftR:'0 0 .46 0 .64 .9 .8 0a',
down:'0 .15 .3 0 .38 .1a .46 .4d .66 .05 .8 .15a .9 .5d 1.05 .1 1.8 .15 2.4 0',sway:'0 0 .2 -.2 .5 .25 .6 .25 .95 0',
lean:'0 .25 .4 .15 .5 .3 .8 .15 .9 .35 1.02 -.1 1.12 .3o 1.6 .26 1.9 .1 2.4 0',chest:'0 .15 .8 .1 .9 .25 1.04 -.2 1.14 .16o 2.4 0',twist:'0 .15 .4 -.2 .8 .2 1 0',
nod:'0 .35 .9 .5a 1.05 -.35 1.15 .1o 1.5 .04 2 .1 2.4 0',neck:'0 0 1.04 -.1 1.14 .5o 1.65 .5 1.9 0',jaw:'0 .1 .9 .1 1.02 .3 1.1 .85d 1.6 .8 1.8 .1 2.4 0',
armL:'0 .4 .4 -.3 .5 -.3 .8 .5 1.02 -.3 1.14 .7o 1.6 .6 2.4 0',armR:'0 -.3 .4 .5 .5 .5 .8 -.3 1.02 -.3 1.14 .7o 1.6 .6 2.4 0',out:'0 .1 .9 .1 1.02 .3 1.1 .75o 1.6 .7 2.4 0',
bend:'0 .3 1 .5 1.1 .7o 1.6 .6 2.4 0',hand:'0 0 1.04 .2 1.14 -.4 2.4 0a',shake:'0 0 1.1 0 1.16 1 1.55 .8 1.75 0',eyes:'0 0 .95 0 1.1 1.4 2 0a',core:'0 0 .9 0 1 .8 1.15 0 2 0d',
gait:'0 0 1.75 0 1.85 1',home:'0 0 1.7 0 2.34 1',
marks:[[.38,'step',1,2.4],[.8,'step',-1,2.8],[1.02,'roar'],[1.13,'spew',2],[1.3,'spew',1]],
},

armour:{
len:1.45,
heat:'0 .1 .3 1a .34 .5 .6 0',down:'0 0 .28 .4d .36 -.05d .5 .3 1 .1 1.45 0',lean:'0 0 .28 .3d .4 -.3d .6 .1 .8 -.1 .9 .25o 1.2 .15 1.45 0',chest:'0 0 .28 .25 .4 -.35d .6 .25 .82 -.25 .9 .1o 1.45 0',
arms:'0 0 .3 .6d .37 .2d .6 .1 .8 -.2 .92 .6 1.45 0a',out:'0 0 .28 -.1 .4 1d .6 .35 .8 .3 .92 .75 1.2 .6 1.45 0',bend:'0 0 .3 .9d .4 .3 1 .6 1.45 0',
nod:'0 0 .2 .3 .3 .1 .4 -.4d .5 .5 .7 .6 .82 -.25 .9 .05o 1.45 0',neck:'0 0 .82 -.1 .9 .4o 1.2 .3 1.45 0',jaw:'0 0 .15 .3 .3 .1 .4 .7d .55 .1 .8 .2 .9 .8d 1.2 .7 1.4 0',
shake:'0 .4 .3 1.2 .36 .3 .9 0d .95 .8 1.4 0a',z:'0 0 .32 0 .5 -.7d .8 -.7 1.45 0',liftR:'0 0 .3 0 .4 .3 .48 0a',eyes:'0 0 .3 .5 .5 0 .85 0 .95 1 1.4 0',
marks:[[.02,'chip'],[.16,'chip'],[.3,'tear'],[.3,'beat'],[.48,'step',-1,2],[.92,'spew',2]],
},

rage:{
len:1.3,
down:'0 0 .14 .45d .3 -.1 .45 0 .5 .35a .6 .05 .72 .35a .9 .1 1.3 0',lean:'0 0 .14 .3 .3 -.3d .6 -.15 .7 .2 1.3 0',chest:'0 0 .14 .3 .3 -.4d .7 -.25 .85 .1 1.3 0',
arms:'0 0 .14 .4 .3 -.3d .75 -.3 .95 .3 1.3 0',out:'0 0 .14 .1 .3 1d .8 .9 1.3 0',bend:'0 0 .14 .9 .3 .8 .8 .9 1.3 0',nod:'0 0 .14 .4 .3 -.45d .7 -.3 .9 .2 1.3 0',jaw:'0 0 .14 .1 .3 .85d .75 .8 .95 .2 1.3 0',
liftL:'0 0 .34 0 .4 .6 .5 0a',liftR:'0 0 .56 0 .64 .7 .72 0a',shake:'0 0 .25 0 .3 1 .8 .8 1.3 0d',eyes:'0 0 .3 1.5 1.3 .4',core:'0 0 .3 1.5 1.3 .3',
marks:[[.28,'beat'],[.28,'steam',6],[.5,'step',1,2.2],[.72,'step',-1,2.4]],
},

die:{
len:3,real:true,x:'0 0 .03 0 .18 .5d .24 .5 .42 1d',
z:'0 0 .2 -.55d .3 -.6 .46 -1.2d',footL:'0 0 .04 0 .16 -.9 .85 -1.1',liftL:'0 0 .1 .4a .16 0a',footR:'0 0 .24 0 .38 -1.5',liftR:'0 0 .24 0 .3 .5 .38 0a',
lean:'0 0 .1 -.35d .24 -.1 .36 -.36 .5 -.05 .85 -.15',roll:'0 0 .1 .14 .3 -.16 .46 0',chest:'0 0 .1 -.3d .24 .05 .36 -.25 .5 .15 .85 -.3',down:'0 0 .16 .25 .26 0 .4 .4 .85 .25',
armL:'0 0 .1 1.9d .2 .3 .34 2.2 .46 .5 .85 .4',armR:'0 0 .1 .4 .22 2.3 .36 .5 .46 1.6 .55 .5 .85 .4',out:'0 0 .1 .9 .2 .3 .3 1 .46 .4 .6 .8 .84 1.25a',bend:'0 0 .24 1 .4 .5 .85 .3',
nod:'0 0 .1 -.5d .24 .1 .36 -.45 .5 .25 .85 -.1',tilt:'0 0 .15 .25 .3 -.3 .5 .1 .85 0',jaw:'0 0 .1 .8d .3 .4 .4 .8 .55 .2 .8 .8 2.1 .4a 2.26 .75 2.33 0a 2.43 .8 2.5 0a 2.7 0 2.9 .3',
sunk:'0 0 .5 0 .84 .9a',belly:'0 0 .46 0 .6 .14o .66 .1 .74 .26 .8 .24 .85 .42a',puff:'0 0 .48 0 .6 .1o .7 .08 .85 .34a',shake:'0 0 .06 .6 .5 .5 .6 .7 .85 1.8',
core:'0 0 .05 .4h .1 -.8h .17 .2h .23 -.7h .3 .1h .38 -.8h .46 -.4h .7 -.2 .85 .8a .86 0h',glow:'0 0 .5 0 .6 .3 .66 .2 .74 .45 .78 .3 .85 .9a .86 0h',eyes:'0 0 .06 -.6h .12 .8h .2 -.4h .28 .6h .46 0h .85 1.5a 1.4 .6 2.5 .6 2.58 -.6h 2.63 .5h 2.7 -.7h 2.74 .2h 2.79 -1h',
hk:'0 1 1.2 1 1.7 0a',hy:'.85 0 1.2 1d 1.7 0a 1.85 1.1d 2 0a 2.1 .3d 2.15 0a',hz:'.85 0 1.2 .6 1.7 -2.4 2 -1.7 2.32 -1.2d',hx:'.85 0 1.7 .96 2.32 1d',htip:'.85 0 1.7 8.6 2.15 12d 2.32 12.4d',hroll:'.85 0 1.4 .8 2 -.3 2.32 .1',
marks:[[.16,'step',1,1.8],[.38,'step',-1,2],[.5,'spew',2],[.66,'spew',2],[.85,'burst'],[1.7,'bonk',.9],[2,'bonk',.7]],
},
};


export const BLOWS={
slam:c({
wind:.8,own:.5,len:.6,
down:'-.8 0 -.66 .35 -.5 .25 -.1 .35 .1 .85 .3 .4 .6 0',lean:'-.8 0 -.66 .14 -.5 -.1d -.1 -.15 0 .5a .1 .55d .35 .2 .6 0',chest:'-.8 0 -.64 .15 -.4 -.1d -.1 -.17 0 .3a .1 .36 .4 .1 .6 0',
arms:'-.8 0 -.64 -.3 -.4 2.4d -.1 2.5 0 1a .35 .5 .6 0',out:'-.8 0 -.64 .3 -.38 -.3 -.1 -.4 .3 -.1 .6 0',bend:'-.8 0 -.6 .5 -.1 .7d 0 0a .3 .3 .6 0',hand:'-.8 0 -.4 .1 -.1 -.1 0 .3a .4 0',
nod:'-.8 0 -.6 .25 -.1 .35 0 -.25a .3 .1d .6 0',jaw:'-.8 0 -.4 .5a -.1 .5 0 .8a .2 .4 .5 0',shake:'-.4 0 -.14 .7 -.04 0',z:'-.8 0 -.7 -.2 -.1 -.3 0 .5a .2 .6 .6 0',squash:'-.03 0 .05 .07 .2 -.02 .32 0',
marks:[[0,'pound',2.4]],
}),
stomp:c({
wind:.6,own:.4,len:.6,
liftR:'-.6 0 -.3 1.1d -.1 1.3 0 0a',footR:'-.6 0 -.3 .6 -.1 .7 0 .5a .3 .5 .6 0',sway:'-.6 0 -.3 .35 -.1 .4 0 .05a .6 0',roll:'-.6 0 -.1 .16d 0 -.06a .6 0',lean:'-.6 0 -.1 -.24d 0 .3a .1 .34 .6 0',
down:'-.6 0 -.5 .15 -.2 -.05 0 .4a .1 .6d .3 .2 .6 0',chest:'-.6 0 -.1 -.2d 0 .2a .1 .26 .6 0',arms:'-.6 0 -.3 .8d -.1 1 0 .1a .6 0a',out:'-.6 0 -.3 .6 -.1 .7 0 .3a .6 0',bend:'-.6 0 -.3 .6 0 .2 .6 0',
nod:'-.6 0 -.1 .35d 0 .1a .6 0',jaw:'-.6 0 -.2 .3 0 .8a .25 .4 .5 0',squash:'-.03 0 .05 .06 .2 -.02 .35 0',
marks:[[0,'pound',3]],
}),
charge:c({
wind:1.2,own:.34,len:1.6,
down:'-1.2 0 -.95 .7d -.2 .8 -.04 .6 .1 .3a .9 .25 1 .5a 1.1 .6d 1.6 0',lean:'-1.2 0 -1.08 -.1 -.9 .5d -.2 .56 -.05 .34 .1 .6a .9 .5 1 .75a 1.2 .3 1.6 0',chest:'-1.2 0 -1 .1 -.1 .16 .1 .05 .9 -.1 1 .3a 1.6 0d',footR:'-1.2 0 -1 .7 -.78 -.8a -.6 .7 -.4 -.9a -.2 -.5 0 0',liftR:'-1.12 0 -1 .4 -.94 0 -.76 0 -.7 .4 -.56 0 -.4 0',
arms:'-1.2 0 -.9 -.75 .1 -1.1a .86 -.8 1 1.2a 1.2 .8 1.6 0',out:'-1.2 0 -.9 .8 -.1 .8 .15 .4 1 .1 1.6 0',bend:'-1.2 0 -.9 .8 .9 .6 1 .2a 1.6 0',nod:'-1.2 0 -1.05 .3 -.8 -.5d -.1 -.55 .1 -.45 .9 -.3 1 .2a 1.6 0',neck:'-1.2 0 -.8 .25 -.05 .1 .1 .4 1 .5 1.3 0',
jaw:'-1.2 0 -.8 .3 -.2 .3 .05 .8 .9 .8 1.04 .1a 1.6 0',shake:'-1 0 -.3 .3 1 0d',squash:'-.12 .04 .05 -.05 .3 0',
marks:[[-.88,'scrape'],[-.5,'scrape'],[.02,'scrape'],[1,'pound',2]],
}),
car:c({
wind:1.2,own:1.2,len:.3,
arms:'-1.2 .2 -1 2.4 -.92 2.7 -.82 1.1a -.6 .5 -.2 0',lean:'-1.2 .25 -1 -.2d -.9 -.34 -.82 .34a -.5 .25 -.2 0',chest:'-1.2 .2 -1 -.25 -.9 -.34 -.82 .3a -.5 .15 -.2 0',down:'-1.2 .5 -1 0 -.82 .4a -.2 0a',nod:'-1.2 .3 -1 .1 -.8 -.15a -.3 0',
jaw:'-1.2 .1 -.9 .3 -.82 .8a -.5 .5 -.2 0',neck:'-.9 0 -.8 .3a -.4 0',
}),

spit:c({
wind:.34,own:.34,len:.6,
lean:'-.34 0 -.1 -.24d .06 .12a .3 .06 .6 0',chest:'-.34 0 -.1 -.25d .06 .04a .6 0',neck:'-.34 0 -.1 -.35 .06 .7a .14 .8 .34 .4 .6 0',sunk:'-.34 0 -.1 .2 .06 -.1a .6 0',nod:'-.34 0 -.1 .34d 0 .24 .06 -.66a .3 -.5 .6 0',
jaw:'-.34 0 -.03 0 .04 1a .28 .9 .5 0a',arms:'-.34 0 -.1 -.35 .08 .45a .6 0',out:'-.34 0 -.1 .45 .1 .5 .6 0',puff:'-.34 0 -.1 .09 .06 -.03a .4 0',squash:'-.34 0 -.1 .04 .05 -.05a .24 0',
marks:[[.05,'spew',2]],
}),

rain:c({
wind:0,own:3,len:3.6,
lean:'0 0 .2 -.14d 3 -.1 3.6 0',chest:'0 0 .2 -.2d 3 -.16 3.6 0',nod:'0 0 .2 -.34d 3 -.3 3.3 .1 3.6 0',core:'0 0 .2 -.3 3 -.3 3.4 0',jaw:'0 0 .1 .85d 3 .8 3.2 .1',arms:'0 0 .3 1.4d 3 1.5 3.6 0',out:'0 0 .3 .8d 3 .9 3.6 0',bend:'0 0 .3 .5 3 .6 3.6 0',shake:'0 0 .15 .7 3 .7 3.2 0',puff:'0 .05 .4 .02 3 .02 3.4 0',
}),

bite:c({own:.5,len:.5,lean:'0 0 .13 .5a .2 .46 .5 0',chest:'0 0 .13 .3a .2 .3 .5 0',nod:'0 0 .07 -.35 .13 -.5 .17 -.1a .24 -.2 .5 0',jaw:'0 0 .08 1d .13 1 .17 0a .25 .45 .32 0a .4 .3 .47 0a',neck:'0 0 .13 .6a .2 .4 .5 0',arms:'0 0 .14 .9 .5 .5'}),

reel:c({
own:1,len:1,lean:'0 0 .1 -.4d .4 -.3 .7 -.1 1 0',chest:'0 0 .1 -.3d .5 -.15 1 0',nod:'0 0 .1 -.45d .35 .3 1 0d',tilt:'0 0 .15 .25 .4 -.2 .8 0',jaw:'0 0 .1 .8d .5 .3 1 0',armL:'0 .8 .1 1.7d .4 .3 1 0',armR:'0 .8 .1 1.1d .5 .5 1 0',
out:'0 0 .1 .9d .5 .5 1 0',down:'0 0 .2 .3 1 0',roll:'0 0 .15 .12 .4 -.08 1 0',shake:'0 .8 .5 0',
}),

hammer:c({own:1,len:1,armL:'0 2.3 .12 -.3a .3 -.3 .56 2.4 1 2.3',armR:'0 1.4 .06 2.4 .5 2.3 .62 -.3a .8 -.3 1 1.4',bend:'0 .3 .1 .1a .5 .3 .6 .1a 1 .3',twist:'0 0 .1 -.2a .5 0 .6 .2a 1 0',lean:'0 -.05 .1 .14a .4 -.05 .6 .14a 1 -.05',down:'0 0 .14 .3a .4 .05 .64 .3a 1 0',z:'0 -.4 1 -.4',jaw:'0 .5 .5 .8 1 .5',nod:'0 .2 1 .2'}),
};


const k={};

export function learn(A,u){
const S=k[A]={marks:{},furyMarks:[],steam:true,when:null,...u,fury:u.fury?a(u.fury):[]};
for(const k in p)S[k]=c(p[k],k==='enter'?t:null,u[k]);
S.calm=u.calm?c(p.enter,t,u.enter,u.calm):S.enter;
}

export const showOf=(p,i)=>k[p][i];




const z=BOSS_LOOK.show,g=BOSS_LOOK.life,e=new Vector3(),i={...z.steam,vx:0};


function f(a,u,r){
const S=u.rig.sculpt.by[r>0?'deltL':'deltR'];
if(!S)return;
S.getWorldPosition(e);
i.vx=r*z.steam.vx;
a.emit('smoke',e.x+r*0.3,e.y+0.8,e.z,1,i);
}

export const MARKS={

land(e,g,u,r){
e.shock(g.x,g.z+1.5,r);e.addTrauma(A.trauma.bossLand);e.haptic(A.haptics.bossIntro);
e.shards(g.x,0.3,g.z+2,12,E.road.asphalt);e.goo(g.x,0.8,g.z+1.5,14,6);
},

step(e,g,u,F,r){e.shock(g.x+F*u.rig.sculpt.hip*1.3,g.z+u.show.p[F>0?C.footL:C.footR]+0.4,r);e.addTrauma(z.step*r);},

roar(e){e.addTrauma(z.roar);e.haptic(A.haptics.bossIntro);},

spew(a,g,u,r){
u.rig.sculpt.mouth(e);
for(let i=-1;i<2;i+=2)a.goo(e.x+i*0.5,e.y-0.3,e.z,r,z.spew,i*0.9,0.42);
},

chip(a,g,u){
const S=u.rig;
for(let i=0;i<S.plates.length;i++)if(!S.plateDetached[i]){S.plates[i].getWorldPosition(e);a.emit('spark',e.x,e.y,e.z,5);a.goo(e.x,e.y,e.z,2,3);}
},
tear(e,g,u,F,b,p){p._tearPlates(u);},

beat(e){e.flash(E.flash.white,A.flashes.bossPhase,A.flashes.bossBeat);e.addTrauma(A.trauma.bossPhase);e.haptic(A.haptics.bossPhase);},
steam(e,g,u,n){for(let i=0;i<n;i++)f(e,u,i&1?1:-1);},

pound(e,g,u,r){e.shock(g.x,g.z+2,r);},
scrape(a,g,u){a.emit('dust',g.x-u.rig.sculpt.hip,0.15,g.z,6);},

behead(e,g,u,F,b,t){
const S=u.rig.sculpt,p=u.show.p,A=u.show.side||x(t,u);
S.keep(u.show.act.keep);
t._tearPlates(u);
S.behead(A,p,p[C.turn]+(F?0:u.yaw),!F);
},

burst(e,g,u,p=1,b,t){
const S=u.rig.sculpt,F=Math.max(0,u.show.p[C.y])+S.tall*0.5,r=g.z+u.show.p[C.z];
MARKS.behead(e,g,u,1,b,t);
e.bossBurst(g.x,F,r,S.tall/7*p,t._mini?0:2);e.shards(g.x,F,r,10,E.boss.bone);e.addTrauma(A.trauma.bossDeath);
},

bonk(a,g,u,p,r){
const S=u.rig.sculpt;
if(!r)S.skullAt(e);else if(S.kept.b!==null)S.keptAt(e);else return;
a.shock(e.x,e.z,p);
},
};





function x(A,u){
const a=A._squad,S=A.ctx.input;
let w=a?-a.x:1;
if(a&&S)w-=(S.targetX-a.x)*SQUAD.steer.smoothRate*z.ahead;
if(A._twins&&(!A._dead||u.show.began-A._units[1-u.idx].show.began<1000*z.pair))w=u.homeX;
return w<0?-1:1;
}


const w=(t,u,A,p,i)=>(A.marks[p[1]]||MARKS[p[1]])(t._fx,u.rig.group.position,u,p[2],p[3],t,i);


function l(t,u,F,A,e,p){
if(A!==null)for(;p<A.marks.length&&e>=A.marks[p][0];p++)w(t,u,F,A.marks[p],0);
return p;
}




const m=g.stance,y=0.12,j=0.14,L=0.25,B=a(g.walk),R=a(g.stand),T=a(g.idle),I=a(g.breathing);


export class Show{
constructor(){
this.p=new Float32Array(n);this.from=new Float32Array(n);
this.made=new Float32Array(n);this.left=new Float32Array(n);
this.trail=new Float32Array(4);
this.busy=new Float32Array(n);
this.clear();
}


clear(){
this.p.fill(0);this.from.fill(0);this.made.fill(0);this.trail.fill(0);this.busy.fill(0);
this.act=null;this.blow=null;this.next=0;this.bnext=0;this.plants=0;this.vents=0;
this.t=0;this.bt=0;this.began=0;this.last=-1;this.fade=0;this.ease=0;this.cut=false;this.dz=0;this.z=NaN;this.v=0;this.road=NaN;this.aside=0;this.side=0;
this.breath=0;this.shift=0;this.walk=0;this.pace=0;this.look=0;this.vent=0;this.fury=0;this.mad=0;
}


play(A,p){
if(A!==null&&!A.real)this.cut=true;else{this.from.set(this.p);this.fade=this.last<0?0:1;this.ease=0;this.made.fill(0);}
this.act=A;this.began=p;this.t=0;this.next=0;this.road=NaN;this.side=0;
}


strike(A,w,p){
if(A!==null&&w<-y&&p>y)w=-y+(w+y)*(A.wind-y)/(p-y);
if(A!==this.blow||w<this.bt-0.2)this.bnext=0;
if(A!==this.blow||(A!==null&&A!==BLOWS.hammer&&w<this.bt-0.02))this.cut=true;
this.blow=A;this.bt=w;
}





frame(z,e,a,S,y,u,F,r){
const p=this.p.fill(0),A=this.act,B=this.blow,s=A!==null&&A.real,W=this.last<0?0:Math.min(0.1,(z-this.last)/1000);
this.last=z;this.dz=0;
let w=1;
if(A!==null){
this.t=A.real?(z-this.began)/1000:this.t+e;
if(B!==null)w=1-b(d((this.bt+B.own+0.2)/0.3,0,1))*(B.wind>0?b(d((B.len-this.bt-0.2)/0.3,0,1)):1);
if(A.first)w=Math.max(w,1-b(d((this.t-A.first)/0.2,0,1)));
if(B!==null)w=Math.min(w,b(d((A.len-this.t)/0.3,0,1)));
q(A,this.t,w,p);
w=1-w;
if(!A.real&&this.t>=A.len)this.act=null;
}
if(B!==null)q(B,this.bt,w,p);

if(this.cut&&!s){this.ease=1;for(let i=0;i<n;i++)this.left[i]=this.made[i]-p[i];}
this.cut=A!==null&&this.act===null&&B===null;
if(this.ease>0){this.ease=Math.max(0,this.ease-e/L);w=b(this.ease);for(let i=0;i<n;i++)p[i]+=this.left[i]*w;}
this.made.set(p);
if(!s)this._furious(k[S.root].fury,A,B,e,p);
if(A!==null&&(A.from||A.stray)){
if(this.t<A.plant||this.road!==this.road)this.road=a;
this.dz=A.from?(A.from+p[C.z]+a-this.road-y)*(1-p[C.home]):p[C.z];
p[C.footL]-=p[C.z];p[C.footR]-=p[C.z];p[C.z]=0;
}
this._life(p,e,S,y+this.dz-a,u,F,s,r+p[C.turn]);
if(this.fade>0){
this.fade=Math.max(0,this.fade-W/j);w=b(this.fade);
for(let i=0;i<n;i++)p[i]+=(this.from[i]-p[i])*w;
}
const t=this.trail,h=1-Math.exp(-g.trail[0]*e),o=1-Math.exp(-g.trail[1]*e);
for(let i=0;i<2;i++){t[i]+=(p[C.armL+i]-t[i])*h;t[i+2]+=(p[C.armL+i]-t[i+2])*o;}
return p;
}


_furious(W,B,A,g,r){
const w=1-Math.exp(-10*g),p=this.busy;
for(let i=0;i<W.length;i+=4){
const k=W[i];
p[k]+=(((B!==null&&B.has[k])||(A!==null&&A.has[k])?1:0)-p[k])*w;
r[k]+=this.mad*(1-p[k])*W[i+1]*Math.sin(W[i+2]*this.fury+W[i+3]);
}
}


_life(p,e,S,z,F,r,s,u){

if(e>0){const t=this.z===this.z?(z-this.z)/e:0;this.v+=(d(t,-14,14)-this.v)*(1-Math.exp(-14*e));this.z=z;}
const a=s?3:14*e;
if(this.pace<0.01&&!s)this.walk=m/2;
this.pace+=d(Math.min(2.8,Math.abs(this.v))-this.pace,-a,a);
const w=((s?0:1)+p[C.gait])*d(this.pace/0.9,0,1),n=S.stride*(0.45+0.55*this.pace/2.8),A=this.walk;
this.plants=0;
if(w>0.01){
const a=s&&this.v<0?-1:1,F=A+a*e*this.v*m/(2*n);
this.walk=F-Math.floor(F);
for(let i=0;i<2;i++){
const S=(this.walk+i*0.5)%1,F=Math.max(0,(S-m)/(1-m)),e=(S<m?1-2*S/m:2*b(F)-1)*a*w;
if(S<m&&(A+i*0.5)%1>=m)this.plants=1-2*i;
p[C.footL+i]+=e*n*Math.cos(u);p[C.offL+i]-=e*n*Math.sin(u);p[C.armL+i]-=e*g.arms;p[C.twist]+=e*(0.05-0.1*i);
p[C.liftL+i]+=Math.sin(Math.PI*F)*(g.lift+g.liftRage*r)*w;
}
p[C.down]+=0.06*w;
v(B,this.walk*Math.PI*2,w,p);
}
this.breath+=e*(g.breath+g.breathRage*r);this.shift+=e*1.3;this.look+=(F*g.look-this.look)*(1-Math.exp(-g.lookRate*e));
const t=this.shift,h=1-p[C.still];
v(I,this.breath,(1+0.6*r)*h,p);v(R,t,(1-w)*h,p);v(T,t,h,p);
p[C.look]+=this.look*h;p[C.shake]+=g.tremble*r*h;
if(!s)p[C.jaw]+=Math.max(0,0.05+0.05*Math.sin(t*1.9)+0.9*(Math.sin(t*1.13)*Math.sin(t*0.71+2)-0.62));
}


marks(t,u,p,r){
const a=t._fx,g=u.rig.group.position,S=u.rig.sculpt,F=k[S.root],A=this.act,B=this.fury;
if(a===null)return;
if(A!==null&&A.stray&&this.side===0)this.side=x(t,u);
this.next=l(t,u,F,A,this.t,this.next);
this.bnext=l(t,u,F,this.blow,this.bt,this.bnext);
this.fury+=p;
if(A!==null&&A.real)this.mad=0;else if(F.when===null)this.mad=r;else this.mad+=((F.when(u,t)?1:0)-this.mad)*(1-Math.exp(-3*p));
if(this.mad>0.5)for(let i=0;i<F.furyMarks.length;i++){
const p=F.furyMarks[i],A=p[0]>0?Math.floor(this.fury/p[0]):this.plants;
if(A!==(p[0]>0?Math.floor(B/p[0]):0))w(t,u,F,p,A);
}
if(r<=0.5)return;
if(this.plants!==0)a.emit('dust',g.x+this.plants*S.hip*1.3,0.1,g.z+0.6,3);
if(F.steam&&(this.vent+=p)>=z.ventEvery){
this.vent=0;
f(a,u,++this.vents&1?1:-1);
if(this.vents%3===0){S.mouth(e);a.goo(e.x,e.y,e.z,1,0.8);}
}
}
}
