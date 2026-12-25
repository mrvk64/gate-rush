/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */
import{BufferGeometry,Float32BufferAttribute,Vector3 as s}from'three';
import{Sculpt}from'./bosskit.js';
import{mats,SKIN as a,PALE as f,MUSCLE,BONE as H,CLOTH as u,DARK as l,GOO,PAINT as d,RUST as C,STEEL as e,THREAD as o}from'./bossforms.js';
import{C as n}from'./bossacts.js';

const h=13,m=14;






function p(h,p,o,u,n,a,t=1.06,m=0.06,e=0){
const k=(i,j)=>{const k=(i+u)/o*Math.PI*2,x=p[j][1]*(1+Math.cos(k*3+j*2)*0.03);return new s(Math.sin(k)*x,Math.min(5,Math.max(-1,p[j][0]+i*e)),Math.cos(k)*x);};
for(let j=0;j<p.length-1;j++)for(let i=0;i<n;i++){
const p=[k(i,j),k(i+1,j),k(i+1,j+1),k(i,j+1)],x=p[0].clone().lerp(p[2],0.5),r=new BufferGeometry(),e=a(i,j);
r.setFromPoints([...p,...p.map((r)=>r.clone().lerp(x,m).multiply(new s(t,1,t)))]);
r.setIndex([4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7,0,2,1,0,3,2]);r.computeVertexNormals();
if(t>1)r.setAttribute('aRoot',new Float32BufferAttribute([-0.7,-0.7,-0.7,-0.7,1,1,1,1],1));
if(e)h.piece(r,0,0,0,{mat:e});
}
}

export function*juggernaut(){
const r=new Sculpt(mats({
[a]:{c:0x6E7F68,c2:0x98A984},[f]:{c:0x9AA98A,c2:0xBFCBA4},[u]:{c:0x545D7C,c2:0x3C424E},[H]:{c:0xF2EAD0,c2:0xD0C3A0},
[e]:{c:0xA4B1C3,c2:0x758092,m:0.1,f:1},[d]:{c:0xF0B31E,c2:0xB5821A,m:0,f:1},[C]:{c:0x9A5228,c2:0xB8703A,f:1},
},{c:0x6E5A48,c2:0x54443A},{c:0x545D6C,c2:0x3C424E,r:0.5,f:1}));
r.bone('torso',null,0,2.3,-0.2).bone('chest','torso',0,3.2,-0.1).bone('head','chest',0,5.4,0.9).bone('jaw','head',0,5.4,1).bone('core','chest',0,3.8,1);
r.both((x,n)=>{
r.bone('arm'+n,'chest',2.2*x,5,0).bone('delt'+n,'chest',2.2*x,5,0,'arm'+n).bone('fore'+n,'arm'+n,3*x,3.4,0).bone('hand'+n,'fore'+n,3*x,2,0.7);
r.bone('leg'+n,null,0.9*x,2.1,-0.2).bone('shin'+n,'leg'+n,1.4*x,1.3,0.1);
});
r.bone('plate1','deltL',2.6,6,0.6).bone('plate2','deltR',-2.5,6,0).bone('plate3','chest',0,4,0.6).bone('plate4','shinR',-1.4,1.2,0.6).bone('door','plate3',0.8,3.7,1.8);
r.bone('visor','plate3',0,5.4,0.9);


r.on({bone:'torso',mat:u,k:0.26,g:0}).ell(0,2,-0.2,1.3,0.48,1);
r.on({mat:a,k:0.27}).cone(0,3,0,0,3.8,0,1.2,1);
r.on({bone:'chest'}).ell(0,4.6,0,1.5,0.9,1).ell(0,5.1,-0.48,1.6,0.82,0.9).both((x)=>r.cone(1.6*x,5.2,-0.1,0.5*x,5.5,0.42,0.6,0.5));
r.on({mat:f,k:0.09}).ell(0,2.4,0.1,1.7,0.48,1.5);
r.on({mat:MUSCLE}).ell(0,4,1,1.4,2,0.9,{mat:f,k:0.28}).paint().both((x)=>r.ell(2*x,5.7,0.32,0.9,0.42,0.9,{rag:0.28}).paint()).ell(0,3.8,1,1.2,1.2,1,{rag:0.28}).paint();
r.on({mat:l}).ell(0,3.8,1.3,0.7,0.7,0.8).cut().ell(0,3.8,1,0.9,0.9,0.9,{rag:0.1}).paint();
r.on({bone:'core'}).glow('core',0,3.75,1,0.55,0.55,0.48,{seg:14});

yield;

r.both((x,n)=>{
const i=1+x*0.06;
r.on({bone:'delt'+n,mat:a,k:0.27,g:0}).ell(2.3*x,5,0,0.9*i,0.82*i,0.9*i);
r.on({bone:'arm'+n}).cone(2.5*x,4.7,0,3*x,3.5,0,0.72*i,0.62*i).ell(2.6*x,4.1,0.48,0.42*i,0.62,0.42*i,{k:0.09,rot:[0,0,0.42*x]});
});
r.on({bone:'foreR'}).ell(-3,3.3,0,0.785,0.42,0.8,{rot:[-0.4,0,0]});
r.on({bone:'foreL',k:0.07,g:3});
r.at(3,3.3,0,[1,0,0],()=>{for(let i=0;i<4;i++)r.ell(0,0,i*0.48+0.19,0.84-i*0.07,0.84-i*0.07,0.36).ring(0,0,i*0.48,0.8-i*0.07,0.09,{mat:m});});
r.on({bone:'handL'}).at(2.9,1.4,1,[0.1,-0.2,0],()=>{
r.box(0,0,0,0.62,0.42,0.48,0.2).on({k:0.05});
for(let i=-1.5;i<2;i++)r.cone(i*0.32,0,0.48,i*0.32,-0.48,0.42,0.19,0.2);
r.cone(-0.62,0,0.19,0,-0.27,0.72,0.19,0.14);
},1.1);

yield;

r.both((x,n)=>{
r.on({bone:'leg'+n,mat:u,k:0.26,g:0}).cone(0.9*x,2,-0.2,1.4*x,1.4,0.1,0.9,0.8);
r.on({bone:'shin'+n,mat:h,k:0.12}).at(1.5*x,0,0.1,[0,0.19*x,0],()=>r.cone(0,1.1,-0.2,0,0.62,-0.2,0.72,0.6).ell(0,0.62,0.6,0.82,0.62,1).cyl(0,0.2,0.8,0.9,1,0.42,8,{mat:e}));
});

yield;

const k=(i)=>r.at(0,5.4,0.95,0,i);
r.on({bone:'chest',mat:a,k:0.27}).cone(0,5.2,0.32,0,5.6,0.82,0.72,0.6);
k(()=>{
r.on({bone:'head',mat:f,k:0.15,g:2}).ell(0,0.5,0,0.6,0.62,0.66).cone(0,0,0,0,0.2,0.42,0.48,0.5);
r.on({k:0.09}).both((x)=>r.cone(0.13*x,0.14,0.82,0.62*x,-0.32,0.6,0.19,0.27)).ell(0,0.2,0.9,0.25,0.14,0.13);
r.ell(-0.4,0.95,0.1,0.62,0.4,0.6,{mat:MUSCLE,rag:0.2}).paint();
r.both((x)=>{
const e=[0,0,0.42*x];
r.on({mat:f,k:0.06}).cone(0.48*x,0.74,0.5,0,0.42,0.86,0.12,0.16);
r.on({mat:l,k:0.04}).ell(0.3*x,0.35,0.86,0.25,0.14,0.25,{rot:e}).cut().ell(0.4*x,0.32,0.6,0.46,0.25,0.6,{rot:e,rag:0.03}).paint().ell(0.13*x,0.15,1,0.07,0.06,0.1).paint();
r.glow('eyes',0.3*x,0.35,0.72,0.19,0.1+0.02*x,0.1,{rot:e}).cyl(0.27*x,0.34,0.82,0.05,0.05,0.03,8,{mat:o,rot:[1.57,0,0]});
});
r.on({bone:'jaw',mat:f,k:0.1,g:1}).both((x)=>r.cone(0.48*x,0.19,0,0.62*x,-0.4,0.72,0.15,0.27)).box(0,-0.48,0.82,0.7,0.19,0.27,0.15).ell(0,-0.48,0.5,0.6,0.19,0.6);
r.ell(0,-0.2,0.5,0.5,0.15,0.5,{mat:l,k:0.04}).paint();
[0.55,0.32,0.48,0.25].forEach((h,i)=>r.plate(i*0.35-0.5,h/2-0.32,1.1,0.32,h,0.18,{mat:i===2?e:H,rot:[0,0,0.1-i*0.07]}));
});
r.on({mat:GOO}).drip(0.15,5.1,2.2,0.5,0.08).drip(-0.48,5.1,2.2,0.3,0.06);
r.on({bone:'chest',g:0}).drip(0.4,2.6,1.6,0.6,0.1).both((x,n)=>r.on({bone:'delt'+n}).drip(2.4*x,5.2,1,0.72,0.1));

yield;

r.on({bone:'chest',mat:m}).ring(0,3.8,1.06,0.7,0.13);
for(let i=0;i<8;i++)r.at(0,3.8,1.06,[0,0,i*0.785],()=>r.horn([[0,0.72,0,0.13],[0,1.1,0,0.13],[0,1.2,-0.6,0.02]],{sides:4,root:0}));
for(const[u,n,a,o,m]of[[2.7,4.3,1,0.48,'armL'],[-0.48,2.4,1.8,0.19,'chest']]){
r.on({bone:m}).box(u,n,0.82,0.7,0.12,1,0.1,{mat:l,rot:[0,0,o]}).paint();
for(let i=-1;i<2;i++){const p=r.snap(u+i*0.42,n+i*o*0.42,a);r.plate(p[0],p[1],p[2],0.15,0.48,0.25,{mat:e,rot:[0,0,o]});}
}
r.on({bone:'chest'}).both((x)=>r.cyl(1.2*x,5.5-0.2*x,-1.2,0.4,0.25,1.4,8,{mat:e,rot:[-0.2,0,0]}).glow('sacs',1.2*x,6.3-0.2*x,-1.33,0.25,0.6,0.25,{seg:6}));
for(let i=-2;i<3;i++)r.rock(i*0.2,3.3+i*i*0.05,1.33,0.2,0.2,0.2,i,{mat:o});

yield;

r.on({bone:'plate3'}).at(0,0,-0.2,0,()=>{
p(r,[[2.6,1.6],[3,2.1],[4.45,2.1],[4.95,1.8],[5.15,1.3]],8,-0.48,8,(i,j)=>(j===1&&!i?0:(i*3+j)%7===5?C:e));
for(const a of[3,4.5]){
r.ring(0,a,0,2.25,0.16,{sides:4,seg:8,rot:[1.57,0,0.39]});
for(let i=-1.5;i<2;i++)r.at(0,a,0,[0,i*0.785,0],()=>r.rock(0,0,2.35,0.16,0.16,0.16,i,{mat:e}));
}
r.both((x)=>r.plate(0.82*x,3.8,1.95,0.2,1.33,0.26));
for(let i=-1;i<2;i++)r.cyl(i*0.35,3.8,1.95,0.07,0.09,1.33,6,{rot:[0,0,i?0:0.15]});
r.on({bone:'door'}).at(0.84,3.7,1.95,[0,-0.48,0.14],()=>{r.plate(0.65,0,0,1.2,1.33,0.18,{mat:e});for(let i=-1;i<2;i++)r.plate(0.65,i*0.3,0.1,0.8,0.1,0.1);});
r.on({bone:'plate3'}).both((x)=>{
const i=0.14-x*0.2;
r.cyl(1.2*x,5.5+i,-1.1,0.48,0.48,1.9,8).horn([[1.2*x,4.3,-1.1,0.3],[1.2*x,6.7+i,-1.1,0.3],[1.3*x,7+i,-1.1,0.3],[1.9*x,7.5+i,-0.72,0.4]],{sides:8,root:0,mat:e});
r.glow('sacs',1.85*x,7.45+i,-0.72,0.3,0.26,0.25,{seg:8});
});
r.at(-1.4,3.8,1.45,[0,-0.785,0],()=>r.cyl(0,0,0,0.42,0.42,0.2,10,{mat:H,rot:[1.57,0,0]}).ring(0,0,0.08,0.42,0.08,{mat:C}).plate(0.08,0.08,0.12,0.5,0.08,0.05,{mat:o,rot:[0,0,0.7]}));
});

yield;

k(()=>{
r.on({bone:'visor'});
p(r,[[0.05,0.9],[0.25,1],[0.5,1],[1,0.8],[1.25,0.4],[1.35,0]],10,-0.2,10,(i,j)=>((j<3&&!i)||(j<2&&i===1)||(j===1&&i===9)?0:e));
});

yield;

r.on({bone:'plate1'}).at(1.6,6.3,1.85,[0,0,-1.4],()=>p(r,[...Array(12)].map((h,i)=>[i-1,2.2+i*0.07]),-20,7,6,(i,j)=>(i>4?e:j&1?d:m),0.95,0,-0.8),0.5);
r.on({bone:'plate2'}).at(-2.4,5.95,0,[1.4,-0.32,0],()=>{
p(r,[[-1,1.2],[0.8,1.2],[1,0.9],[1,0]],8,-0.48,8,(i,j)=>(j===1?m:e));
r.ring(0,1.25,0,0.55,0.08,{mat:C,rot:[1.57,0,0]});
for(let i=0;i<3;i++)r.plate(0,1.2,0,1.1,0.1,0.13,{mat:C,rot:[0,i*1.06,0]});
});

yield;

r.on({bone:'foreR'}).at(-3,2.3,0.6,[-0.4,0,0],()=>{
r.plate(0,0,0,1.4,1.8,1.4,{bevel:0.2}).both((x)=>r.plate(0.48*x,0.1,0.7,0.5,1.5,0.4,{mat:e,bevel:0.09,rot:[0,0.62*x,0]}));
[1.2,1.4,1.33,1.1].forEach((h,i)=>{
const k=i*0.35-0.55;
r.cyl(k,-h,0.18,0.12,0.12,0.8,6,{mat:e}).cyl(k,-h-0.32,0.2,0.2,0.2,0.32,8,{mat:e}).glow('sacs',0,0.6-i*0.32,0.7,0.27,0.06,0.1,{seg:8});
r.horn([[-0.6,0.6-i*0.32,0.1,0.13],[-1.1,1-i*0.32,0,0.13],[-0.62,1.8-i*0.2,-0.28,0.14]],{mat:C,root:0});
});
});

r.on({bone:'plate4'}).at(-1.33,1.5,0,[-0.28,-0.2,-0.4],()=>p(r,[[-0.5,1],[0.5,1.1]],14,-2.5,5,(j)=>(j&1?m:d),1.1,0));
return{sc:r,cells:{0:0.18,1:0.09,2:0.08,3:0.12},look:{eyes:0xFFA02A,sacs:0xFF8A2A},anim:g};
}





function g(r,a,p){
if(a.loose)return;
const k=p[n.o1],e=r.plate1,g=e.userData.at;
r.armR.rotation.y+=p[n.o2];r.armL.rotation.y-=p[n.o3];
r.door.rotation.y=Math.sin(a.t*4)*0.1-a.raise*0.5-p[n.o4];
if(e.parent===r.deltL){e.position.set(g.x+(2.4-5*k)*k,g.y,g.z+3.2*k);e.rotation.set(-1.15*k,0,0.17*k);e.scale.setScalar(1+0.35*k);}
if(r.plate3.parent===r.chest){r.plate3.scale.setScalar(1+p[n.o5]);i(r);}
}


function i(r){
const e=r.head,t=r.visor,x=Math.max(0,r.jaw.rotation.x);
e.position.y+=0.6*x;e.rotation.x-=0.5*x;
t.position.subVectors(e.position,r.plate3.position);t.quaternion.copy(e.quaternion);t.scale.copy(e.scale);
}

export const FORMS={juggernaut};

const r=new s(),t={};


function c(e,i,g,u,n,a,l,s,c,j){
t.vx=u;t.vy=n;t.vz=a;t.size=l;t.spread=s;t.life=c;t.colorIdx=j;
e.emit(i,r.x,r.y,r.z,g,t);
}


const k=[['nightFlare','plate3',1.8,-1.2,1,11,-3,4],['nightFlare','plate3',1.9,3.7,-1.5,2,9,0],['splat','chest',1.2,3.1,-1.2,2,11,1],['kettle','chest',1.2,3.1,-1.2,2,11,1]];

export const ACTS={
juggernaut:{

enter:{
from:-45,z:'0 0 .84 17.5d',feet:'0 0 .84 17.5d',gait:'0 1 .46 1 .5 0 1.8 0 1.9 1',o1:'0 1 .5 1 .6 0',roarAt:1.38,
tip:'0 .1 .46 .1 .6 -.7d .84 -.6 .95 .3 1.04 -.08 1.15 0a',down:'0 .4 .6 .2a .95 .4 1.04 .15 2.4 0a',twist:'0 0 .95 0a 1.04 -.25 1.1 .15a 1.2 -.25 1.28 .2a 1.4 0',
lean:'0 .5 .46 .6 .6 .1d .82 .1 .95 .3 1.04 -.08 1.3 0 1.36 -.12 1.44 .3o 2.4 0',chest:'0 .2 .95 .15 1.04 -.12 1.3 0 1.36 -.2 1.44 .1o 2.4 0',
nod:'0 -.55 .46 -.55 .6 1.15 .84 1.15 .95 .3 1.04 -.2 1.1 .15a 1.2 0 1.28 .2a 1.36 -.3 1.44 .2o 2.4 0',neck:'0 .35 1.3 -.2 1.44 .6 1.95 .1a',jaw:'0 1 .84 1.1 1.3 0o 1.76 1.15o 1.9 0',
armL:'0 -1 .46 -1 .7 2.7 .95 -.4a 1.36 -1o 1.4 .8 2.4 0',armR:'0 -1 .46 -1 .58 2.6 .7 2 .82 2.5a .95 -.4 1.04 .2 1.1 -.4a 1.2 .2 1.26 -.36a 1.36 -.3 1.44 .7o 1.76 .6 2.4 0',
outL:'0 .5 .46 .5 .6 0 1.28 .4 1.44 .8 2.4 .1',outR:'0 .5 .46 .5 .6 0 1.1 .8a 2.4 0a',bend:'0 .8 .5 .8 .6 .5 .95 .3 1.04 1.6 1.1 1.36 1.26 1.6 1.44 .7o 1.76 .6 2.4 0',
o2:'0 0 .95 0 1.1 .89a 1.2 .3 1.28 .89a 1.4 0',o4:'0 2.5 1.1 2.5 1.15 2 1.28 2.5 1.36 -.6 1.5 0',shake:'0 .4 1.1 0 1.15 1 1.9 0',core:'0 .3 1.3 2h 2.4 0o',
ch:'0 17 .46 13.6 1.76 11a 2.36 15',cl:'0 5 .46 2.6 1.44 3.4 2.36 3',home:'0 0 1.76 0 2.36 1',
marks:[[.1,'plough',4],[.2,'plough',4],[.3,'plough',4],[.4,'plough',4],[.5,'plough',4],[.52,'step',1,3],[.52,'step',-1,3],[.6,'plough',1],[.7,'plough',1],[.8,'plough',1],[.98,'jet',0],[.98,'jet',1],[1.04,'jet',0],[1.04,'jet',1],[1.1,'clang'],[1.28,'clang',12],[1.38,'roar'],[1.46,'spew',2],[1.62,'spew',1]],
},

armour:{
o5:'0 0 .04 .1o .1 .05 .14 .2o .2 .16 .24 .34o',o4:'0 0 .04 1 .1 0 .14 1 .2 .2 .24 2 .3 .6',core:'0 0 .3 1.5 .8 0o .9 2a 1.4 0',shake:'0 .5 .3 2 .4 0 .9 1h 1.4 0',
lean:'0 0 .24 .3 .4 -.3 .8 0o .9 -.3 1.4 0',chest:'0 0 .24 .3d .4 -.3 .8 0o .9 -.3 1.4 0',nod:'0 0 .24 .2 .4 -.5a .56 .5o .8 0o .9 -.4 1.4 0',
bend:'0 0 .3 1d .4 .3 .52 1.2 .8 1.2 .9 .7 1.4 0',o2:'0 0 .4 0 .8 1o .9 0',o3:'0 0 .4 0 .8 1o .9 0',look:'0 0 .56 0 .62 .5 .72 -.5 .8 0',
marks:[[.04,'jet',0],[.14,'jet',1],[.24,'jet',0],[.24,'jet',1],[.3,'tear'],[.3,'beat'],[.48,'step',-1,2],[.92,'jet',2],[.92,'spew',2]],
},

fury:'armL .35 10 1.57 armR .35 10 -1.57 roll .05 10 1.57 down .1 20 -1.57 core .8 20 1.57 shake .45 0 1.57',
furyMarks:[[.314,'jet',2]],steam:false,

die:{
lean:'0 0 .1 -.3 .3 .1 .65 -.2',chest:'0 0 .1 -.3 .3 .1 .65 -.2',nod:'0 0 .1 -.5 .3 .6 .6 .4',look:'0 0 .6 0 .75 .3 .87 -.3 .95 0',
armL:'0 0 .1 1.5 .44 0',armR:'0 0 .1 1 .55 -.3 .95 0',outL:'0 0 .1 1 .48 .2 .95 .8',outR:'0 0 .1 1 .5 .4 1.15 .7',
bend:'0 0 .48 1.2 .95 .5',o2:'0 0 .3 -.2 .5 1.1 .95 1.6',o3:'0 0 .3 -.2 .5 1.1 .95 1.6',
puff:'0 0 .5 0 .6 .08o .75 .14o .87 .2o',shake:'0 .2 .95 2a 1 0h',still:'0 0 1 1h',core:'0 0 1.15 2 1.16 0',glow:'0 0 .3 0 1.15 .6 1.16 0',sunk:'0 0 1.15 .2',
keep:'visor',hk:'1.15 1 1.32 1.1d 1.62 0a 1.7 .07d 1.78 0',ky:'1.15 -.1 1.32 0 1.62 -1a 1.7 -.93d 1.78 -1a',
kx:'1.15 0 1.62 .95 1.9 1.05',hx:'1.15 0 1.62 .95 1.9 1.05',kz:'1.15 0 1.32 .4 1.62 -2.5',hz:'1.15 0 1.32 .4 1.62 -2.5 2.33 -2.5 2.7 -1.75o 2.8 -2.5',
hy:'1.35 0 1.62 -.85a 2.34 -.85a 2.46 -.55o 2.72 -.55 2.8 -1a',htip:'2.34 0 2.7 -.4d 2.8 0a',hroll:'0 0',hturn:'1.15 0 1.62 12.57a 2.44 12.57 2.5 13 2.58 12.1 2.7 12.57',
kturn:'1.15 0 1.62 11a 2.34 47.1d',ktip:'1.15 0 1.4 .3 1.78 0 1.9 .1 2.02 -.13 2.12 .1 2.2 -.1 2.27 .1 2.36 0 2.44 -.95o 2.7 -.95 2.8 0a',kroll:'1.15 0 1.32 .3 1.7 .1 1.9 -.1 2.02 .1 2.12 -.1 2.2 .1 2.36 0',
marks:[[.16,'step',1,1.8],[.38,'step',-1,2],[.4,'jet',3,1],[.6,'jet',2,-1],[.6,'spew',2],[.74,'jet',2,1],[.74,'spew',2],[.85,'jet',2],[1.15,'burst'],[1.62,'bonk',.9,1],[1.78,'bonk',.6,1],[2.8,'bonk',.5,1]],
},
marks:{

plough(e,g,u,j){
for(let i=-2;i<3;i+=4){
r.set(g.x+i,0.2,g.z+j);
c(e,'spark',20,3*j*i,7,16,0.14,9);
if(j<4){c(e,'dust',8,2*i,1,3,1);c(e,'chip',8,2*i,6,5,0.42,3);}
}
e.sound(j<4?'screech':'hold_breach',g.x,g.z,2/j,1.5);e.addTrauma(0.05);
},

jet(e,g,u,n,a,o,j){
const p=k[n];
if(j)a=j&1?1:-1;
for(let i=-1;i<2;i+=2)if(a!==-i){
u.rig.sculpt.by[p[1]].localToWorld(r.set(p[2]*i,p[3],p[4]));
for(let x=0.2;x<1.1;x+=0.2)c(e,'smoke',3,p[5]*i*x,p[6]*x,p[7]*x,0.2+0.8*x,1.2,0.7,9);
}
e.sound(p[0],g.x,g.z);
},

clang(e,g,u,j){
u.rig.sculpt.by.plate3.localToWorld(r.set(-0.4,0,2.2));
c(e,'muzzle',1,0,0,0,1.5);c(e,'spark',16,0,2,8,0.16,9);c(e,'flame',j,0,1,5,0.5,5,0.25);
e.sound('hold_stagger',g.x,g.z,2);e.addTrauma(0.2);
},
},
},
};
