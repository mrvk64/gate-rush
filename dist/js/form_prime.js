/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */
import{IcosahedronGeometry,Quaternion,SphereGeometry,Vector3}from'three';
import{C as l}from'./bossacts.js';
import{Sculpt,tube as c}from'./bosskit.js';
import{mats,foot,SKIN as i,PALE as v,MUSCLE,BONE as o,DARK as e,GOO,STEEL as a}from'./bossforms.js';

const C=13,r=14,p=15,d=16;
const t=(i)=>Math.abs(Math.sin(i*78.3)*9%1);


const P=(x,h)=>c([[0,-0.2,0,x],[0,h*0.7,0,x],[0.1,h,0,0.01]],4).scale(1,1,0.4);


function g(s,u,y,z,p,k,h){
const P=[],H=[];
for(let i=0;i<=k;i++){
const[e,q,o,w,n,c]=s.snap(u,y,z),x=h*(1-i/k)+0.01,a=p+t(i+u)*2-1;
P.push([e,q,o,x]);H.push([e+w*x*0.7,q+n*x*0.7,o+c*x*0.7,x*0.4]);
s.ell(e,q,o,0.2,0.2,0.2,{mat:d,k:0.2}).paint();
if(i===2&&k>4)g(s,u,y,z,p-1.2,3,h*0.7);
u=e+Math.sin(a)*0.27;y=q+Math.cos(a)*0.27;z=o;
}
s.glow('sacs',0,0,0,1,1,1,{g:c(P,3)}).glow('eyes',0,0,0,1,1,1,{g:c(H,3)});
}


export function*prime(){
const s=new Sculpt(mats({[i]:{c:0x575870,c2:0x767796,edge:2},[v]:{c:0x80809C,c2:0xA2A3BE},[o]:{c:0xFFFAE6,g:0.1},[a]:{c:0xE4E6EE,m:0}},
{c:0x763D84},{c:0xFFE080,c2:0xD0A040,r:0.4,g:0.1,f:1},{c:0xA893DA,r:0.1,g:0.15,f:1},{c:0x5E3A8C,g:0.25,edge:0}));
s.bone('torso',null,0,2.9,-0.3).bone('chest','torso',0,3.9,-0.15).bone('head','chest',0,5.9,0.7).bone('jaw','head',0,5.9,1).bone('core','chest',0,4,1).bone('cape','chest',0,6,-1.1).bone('plate3','chest',1,5.3,1.2).bone('plate4','head',0.6,7,0.9).bone('crown','head',0,7,0.9);


s.ell(0,2.8,-0.3,1.05,0.6,0.85).ell(0,3.37,0.05,1,0.82,0.85,{mat:v});
s.both((x)=>s.cone(0.7*x,3.2,-0.13,1.2*x,4.4,-0.05,0.5,0.64));
s.on({bone:'chest',k:0.4}).ell(0,4.7,0.05,1.65,1.15,1.1).ell(0,5.4,-0.34,1.9,0.84,1).cone(0,5.4,0.05,0,6,0.6,0.8,0.6);
s.both((x)=>{
s.cone(1.7*x,5.9,-0.1,0.47*x,6.1,0.1,0.5,0.46).cone(1.7*x,5,-0.41,0.95*x,3.44,-0.35,0.6,0.33,{k:0.14});
s.ell(0.9*x,5.1,0.82,0.9,0.5,0.46,{mat:v,k:0.1,rot:[0.2,0.39*x,0.25*x]});
s.cone(1.5*x,5.9,0.5,0,6.2,-0.9,0.3,0.32,{mat:C,k:0.05});
});

s.on({mat:e,k:0.1}).ell(0,4,1.4,0.74,0.78,0.85).cut().on({k:0.05}).ell(0,4,1.1,0.96,1,0.8,{mat:MUSCLE,rag:0.2}).paint().ell(0,4,0.95,0.76,0.8,0.62).paint();
s.on({bone:'core'}).glow('core',0,4,1,0.6,0.64,0.5,{g:new IcosahedronGeometry(1)}).glow('eyes',0,4,1.45,0.25,0.3,0.2,{g:new IcosahedronGeometry(1)});
s.on({bone:'chest',mat:o});
for(let i=0;i<3;i++)s.both((x)=>{const y=4.8-i*0.45;s.horn([[1.1*x,y,0.8,0.16],[x,y-0.1,1.4,0.15],[0.7*x,y-0.3,1.7,0.12],[0.3*x+0.1,y-0.5,1.7,0.03]]);});

yield;

s.both((x,n)=>{
const e=x>0?1.1:0.95,y=x>0?1:2;
s.bone('arm'+n,'chest',2.1*x,5.4,0).bone('delt'+n,'chest',2.1*x,5.4,0,'arm'+n).bone('fore'+n,'arm'+n,3*x,4.2,-0.25).bone('hand'+n,'fore'+n,3.2*x,3.5,0.7).bone('plate'+y,'delt'+n,2.4*x,6,0).bone('chain'+y,'fore'+n,3.3*x,3.4,0.2);
s.on({bone:'delt'+n,mat:i,k:0.24}).ell(2.2*x,5.4,0,0.95*e,0.9*e,0.95*e);
s.on({bone:'arm'+n}).cone(2.4*x,5,0,3*x,4.2,-0.25,0.64*e,0.5*e).ell(2.5*x,4.6,0.4,0.4*e,0.6,0.4*e,{k:0.1,rot:[0,0,0.45*x]});
s.on({bone:'fore'+n}).cone(3*x,4.2,-0.25,3.2*x,3.5,0.72,0.64*e,0.45*e).cyl(3.14*x,3.6,0.5,0.67*e,0.7*e,0.35,9,{mat:a,rot:[0.95,0,0.2*x]});
s.on({bone:'chain'+y,mat:a});
for(let i=0;i<4;i++)s.ring(3.3*x,3.1-i*0.26,0.2,0.17,0.06,{sides:4,seg:7,rot:[0,i%2*1.45,0]});
s.on({bone:'plate'+y,mat:r}).at(2.3*x,5.45,0,[0.1,0,-0.55*x],()=>{
s.piece(new SphereGeometry(1.25,9,4,1.86,5.7,0,1.6),0,0,0).cyl(0,0,0,1.3,1.36,0.2,9);
for(let i=0;i<5;i++){const a=i*0.3-0.7;s.piece(P(0.22,1.4+0.7*t(i+5*x)),0.5*a*x,0.4,0.3*(i%2),{mat:x>0||i%2?p:o,rot:[0.3*(i%2),0,-a*x]});}
});
});

yield;

s.on({bone:'handL',g:3,mat:i,k:0.06}).at(3.1,3.4,1.25,[-0.25,0.1,0.1],()=>{
s.cone(0,-0.1,-0.6,0,-0.1,0.1,0.4,0.45);
for(let i=0;i<5;i++){
const x=(i-1.5)*0.4,y=i>3?0.1:0.8;
s.cone(x*0.7,-0.1,y-0.4,x,-0.1,y,0.2,0.17).cone(x,-0.1,y,x,0.31,y+0.2,0.18,0.17).horn([[x,0.2,y+0.2,0.1],[x,0.61,y+0.2,0.09],[x,0.95,y,0.01]],{mat:o});
}
});

s.on({bone:'handR'}).cone(-3.2,3.6,0.6,-3.5,3.7,1,0.4,0.45);
for(let i=0;i<4;i++)s.cone(-3.9,4.1-i*0.27,1.1,-3.2,4.1-i*0.27,1.5,0.2,0.18);

yield;

s.both((x,n)=>{
const y=0.25*x;
s.bone('leg'+n,null,0.9*x,2.9,-0.3).bone('shin'+n,'leg'+n,1.2*x,1.65,0.2+y);
s.on({bone:'leg'+n,k:0.26,g:0}).cone(0.85*x,2.7,-0.25,1.2*x,1.65,0.2+y,0.75,0.5);
s.on({bone:'shin'+n,k:0.14}).cone(1.3*x,1.65,0.2+y,1.4*x,0.5,y-0.1,0.5,0.35).cyl(1.3*x,1.2,0.1+y,0.66,0.5,0.75,8,{mat:r,rot:[0.2,0.3,0]}).at(1.4*x,0,0.2+y,null,()=>foot(s));
});
s.on({bone:'torso',mat:C}).fringe([[1.2,2.8,0.1],[0,2.8,0.75],[-1.2,2.8,0.3],[0,2.8,-1.4]],1.3,16,{closed:1,out:0.25,r:0.26,sides:4});
s.on({mat:r}).both((x)=>s.plate(0.7*x,2.85,0.85,1,0.36,0.16,{rot:[0.1,0.4*x,0]})).cyl(0,2.85,1.05,0.36,0.42,0.18,8,{rot:[1.5,0.2,0]});

yield;

s.on({bone:'head',mat:i,k:0.16,g:2}).ell(0,6.64,0.9,0.9,0.64,0.9).cone(0,6,0.8,0,6.2,1,0.6,0.6);
s.on({mat:v,k:0.07}).box(0,6,1.5,0.56,0.2,0.36,0.2);
s.both((x)=>s.ell(0.7*x,6.1,1.4,0.3,0.2,0.35).cone(0.9*x,6.8,1.4,0.1*x,6.6,1.88,0.14,0.18,{mat:i}).cone(0.6*x,6,1.75,0,6,1.93,0.12,0.13));
s.ell(-0.9,6.3,1,0.96,1.3,1.3,{mat:MUSCLE}).paint().ell(-0.9,6.3,1,0.86,1.3,1.3,{mat:o,k:0.03}).paint();
s.on({mat:e,k:0.04}).ell(0,6.1,1.98,0.12,0.15,0.2).cut().ell(0,6.1,1.92,0.15,0.18,0.2).paint().ell(0,5.74,1.45,0.62,0.13,0.5).paint();
s.both((x,n)=>{
const y=x>0?0.2:0.29;
s.bone('eye'+n,'head',0.4*x,6.36,1.72).on({mat:e}).ell(0.4*x,6.34,1.9,0.29,y,0.28).cut().ell(0.4*x,6.34,1.8,0.33,y+0.03,0.32,{rag:0.03}).paint();
s.glow('eyes',0.4*x,6.36,1.72,x>0?0.25:0.2,0.18,0.13,{g:new SphereGeometry(1,8,4,0,6.283,1.2,1.94),rot:[0,0,0.4*x],bone:'eye'+n}).cyl(0.37*x,6.32,1.855,0.06,0.06,0.03,8,{mat:e,rot:[1.57,0,0]});
});

s.on({bone:'jaw',mat:i,k:0.1,g:1}).both((x)=>s.cone(0.8*x,6,0.95,0.76*x,5.5,1.15,0.14,0.18).cone(0.76*x,5.5,1.15,0.36*x,5.28,1.8,0.2,0.16));
s.ell(0,5.28,1.6,0.52,0.17,0.45).box(0,5.28,1.9,0.36,0.16,0.18,0.13,{mat:v}).ell(0,5.5,1.6,0.5,0.14,0.44,{mat:e,k:0.04}).paint().ell(-0.85,5.5,1.42,0.8,0.8,1,{mat:o,k:0.03}).paint();
s.horn([[0.4,5.4,1.9,0.07],[0.4,5.1,2,0.05],[0.4,4.9,2,0.08],[0.4,4.8,2,0.01]],{mat:GOO,root:0});
s.glow('sacs',0,5.64,1.3,0.5,0.13,0.4,{seg:8});
for(let i=0;i<13;i++){
const e=i<7,x=(e?i-3:i-9.5)*0.18,h=0.29+0.1*t(i);
s.on({bone:e?'head':'jaw'}).at(x,(e?5.98:5.28)+0.2*x*x,1.94-1.2*x*x,[3.14*e,0,0],()=>s.horn([[0,0,0,0.07],[0,h*0.6,0,0.1],[0,h,0,0.06]],{sides:4,root:0,mat:i===2?r:o}));
}

yield;

s.on({bone:'crown',g:2,mat:r}).ring(0,7,0.9,0.95,0.14,{sides:4,seg:9,rot:[1.57,0,0]});
for(let i=0;i<9;i++)s.on({bone:i>3?'plate4':'crown'}).at(0,7,0.9,[0,(i-4)*0.7,0],()=>s.piece(P(0.24,i===4?1.2:0.7+0.4*t(i)),0,0,0.92,{rot:[0.2,0,0.4*t(i)-0.2]}));
s.on({mat:a}).ring(0,7.35,0.9,1.1,0.07,{sides:4,seg:9,rot:[1.7,0.1,0]}).horn([[0.8,7.4,1.6,0.07],[1.4,7.4,1.2,0.07],[1.7,7.8,1.2,0.06]],{root:0});
s.on({bone:'plate3',mat:r}).cyl(1.05,5.3,1.25,0.6,0.7,0.2,9,{rot:[1.3,0,0]}).cyl(1.05,5.33,1.36,0.2,0.3,0.2,6,{mat:p,rot:[1.3,0,0]});

yield;

s.bone('mace','handR',-3.5,0.1,1.2).bone('lamp','mace',-2.1,7.9,1.2).on({bone:'mace',mat:a}).horn([[-3.5,0.6,1.2,0.17],[-3.5,7.3,1.2,0.14],[-3.1,7.9,1.2,0.12],[-2,8,1.2,0.1]],{sides:6,root:0});
s.plate(-2.1,8,1.2,1.1,0.26,0.6).glow('eyes',-2.1,7.82,1.2,0.42,0.2,0.25,{seg:8,bone:'lamp'}).rock(-3.5,0.7,1.2,0.72,0.62,0.7,3);
for(let i=0;i<4;i++)s.piece(P(0.1,0.9),-3.5,0.7,1.2,{rot:[0,0,i*1.6+0.7]});


s.on({bone:'cape'});
for(let i=0;i<15;i++){
const x=i*0.24-1.6,y=Math.abs(i-5)<2?1.9:0.15+0.5*t(i);
s.horn([[x,6.3,-1,0.2],[x*0.9,4.8,-1.5-0.3*(i%2),0.24],[x*1.2,2.9,-1.8,0.27],[x*1.9+0.4,y+0.6,-2.2,0.33],[x*1.95+0.4,y,-2.3,0.01]],{mat:i%14?C:r,sides:4,root:0});
}


for(const[e,u,y,z,p,k,h]of[['chest',0.75,4.8,1.3,0.8,6,0.12],['delt',2,5,1,2.4,5,0.12],['delt',2.65,6,0.6,3.5,4,0.16],['fore',2.8,4.1,0.3,2.6,4,0.1]]){
yield;
s.both((x,n)=>g(s.on({bone:e[4]?e:e+n,g:0}),u*x,y,z,p*x,k,h));
}
g(s.on({bone:'legL'}),1.2,2.3,0.6,2.8,5,0.12);
s.on({bone:'head',g:2,mat:GOO}).drip(0.78,6.8,1.6,0.7,0.08);

yield;

y.forEach((x,n)=>{const a=(n-2.5)*0.5,u=3.7*Math.sin(a),y=5.6+3.2*Math.cos(a);s.bone(x,null,u,y,-1).on({bone:x,mat:p}).piece(P(0.4,1.9),u,y-0.8,-1,{rot:[0,0,-a],root:0});});
s.bone('propRays','chest',0,4.4,-0.7).on({bone:'propRays'});
for(let i=0;i<7;i++){const a=i*0.9+t(i)*0.4,y=8+4*t(i+3),x=Math.sin(a)*y,h=Math.cos(a)*y;s.glow('core',0,4.4,-0.7,1,1,1,{g:c([[0,0,0,0.05],[x*0.45,h*0.45,0,0.42],[x,h,0,0.01]],4)});}
return{
sc:s,cells:{0:0.17,1:0.09,2:0.085,3:0.12},look:{sacs:0xB45CFF,eyes:0xDDB8FF,core:0xB03CFF,coreK:3},
anim:b,
};
}

const h=0xC77DFF,y=[0,1,2,3,4,5].map((x)=>'propShard'+x),u=new Quaternion(),f=new Vector3(),n=new Vector3();


function b(s,a,n){
s.cape.rotation.set(0.1*(Math.sin(a.t*1.3)*0.5+a.gait+a.raise),0,0.1*a.swing);
s.eyeL.scale.y=Math.abs(1-n[l.o6]);s.eyeR.scale.y=Math.max(0,1-n[l.o6]);
s.lamp.scale.setScalar(1+n[l.o3]);
const P=s.handR,H=s.propRays,h=s.mace,r=h.userData,f=r.from,x=Math.sqrt(2-n[l.o2]),e=1-x;
if(h.parent!==P){h.position.set(f.x*x+r.to*e,f.y+e*(0.6+24*x),f.z-22*e);h.rotation.set(-1.65*e,0,5.8*e);}
if(a.loose)return;
P.rotation.set(P.rotation.x,0,0);
P.quaternion.slerp(s.foreR.getWorldQuaternion(u).invert(),n[l.o2]);
H.scale.setScalar(n[l.o4]);H.rotation.z=a.t*1.4;
for(let i=0;i<6;i++){const h=s[y[i]],x=n[l.o1];h.scale.setScalar(x);h.position.y=h.userData.at.y-2*(1-x)+0.16*Math.sin(a.t*2.3+i*1.9);h.rotation.y=Math.sin(a.t+i)*0.7;}
}

export const FORMS={prime};


const x=(s,a,h)=>s.rig.sculpt.by[a].getWorldPosition(h);

export const ACTS={
prime:{
marks:{

sound(x,f,u,a,e){x.sound(a,f.x,f.z,e/2,e);},

arc(s,g,u,r,b,a,e){x(u,r||y[e%5],f);x(u,b||y[e%5+1],n);s.bolt(f.x,f.y,f.z,n.x,n.y,n.z,h);},

star(s,g,u,e,a){
x(u,a?'core':'mace',f);
if(a)s.decal('wave',f.x,f.z,16,0.6,h);
for(let i=0;i<5;i++){const n=Math.sin(i*1.26+0.3),x=Math.cos(i*1.26+0.3),y=x*(1-a);s.bolt(f.x+n*e,f.y+x*a*e,f.z+y*e,f.x+n*(e+5),f.y+x*a*(e+5),f.z+y*(e+5),h);}
},

quake(s,g,u,a,e){x(u,a,f);s.shock(f.x,f.z,e);s.decal('crack',f.x,f.z,3*e,3,h);s.shards(f.x,1,f.z,6*e,h);s.addTrauma(0.5);s.haptic(80);s.sound('rail',f.x,f.z,1,0.7);},

plant(x,e,a){const s=a.rig.sculpt.by,h=s.mace;s.torso.parent.attach(h);h.position.y=0.1;h.userData.from=h.position.clone();h.userData.to=-2-e.x;},
},

enter:{
roarAt:-1,
z:'0 0 .6 4.8d',feet:'0 0 .6 4.8d',lift:'0 0',gait:'0 1 .6 1 .7 0 1.9 0 2 1',home:'0 0 1.9 0 2.3 1',
down:'0 .1 .84 -.1 1.2 .45a 1.6 .05 2.4 0',lean:'0 .2 .6 .2 .84 -.16 1.2 .3a 1.6 0',chest:'0 .15 .6 .2 .84 -.2 1.2 .15a 1.6 0',twist:'0 0 .6 0 .84 .3 1.2 .3 1.6 0',
nod:'0 .25 .6 .25 .84 -.2 1.2 -.15a 1.6 .15 1.9 .2 2.4 0',look:'0 0 .6 0 .84 -.35 1.2 -.3 1.6 0',tilt:'0 0 1.6 0 1.9 -.15 2.2 0',jaw:'0 0 1.1 0 1.2 .5a 1.4 0 1.6 .2 2.2 0',
armR:'0 .3 .6 .4 .84 1.1o 1.1 1.1 1.2 .5a 1.9 .4 2.4 0',armL:'0 0 .6 0 .84 -.4 1.2 .3a 1.6 0',outL:'0 .2 .6 .2 .84 .6 1.2 .9a 1.6 .3 2.4 0',outR:'0 -.3 .6 -.6 .84 -1 1.2 -1 1.6 -.6 1.9 -.6 2.4 0',bend:'0 .1 1.1 .1 1.2 .5a 1.6 -.3 1.9 -.3 2.4 0',
eyes:'0 .3 .84 .3 .86 2d 1.2 .4 1.4 .4 1.6 2.2 2.4 0',dark:'0 1 .84 1 1.1 .3 1.9 .3 2.2 0',dim:'0 0 .1 .5 .84 .5 1.1 .2 1.9 .2 2.2 0',glow:'0 0 1.2 .4h 1.5 0d',
o2:'0 1 1.9 1 2.3 0',o3:'0 -.5 .64 .2h .69 -1h .74 .4h .78 -1h .86 .9h 1.1 .2 2.4 0',
cam:'0 0 .6 1 1.9 1 2.4 0',cy:'0 3.4 .6 1.5 1.1 1.5 1.3 4d 1.6 2.4 2.4 4',ch:'0 20 .6 15 .84 16 1.1 15 1.3 16.5d 1.6 11.4 1.9 9.4 2.4 17',cl:'0 5.7 .6 3.8 .84 4.5 1.1 4 1.3 2.1d 1.6 4 2.4 3.4',
marks:[[.26,'step',1,1.6],[.54,'step',-1,2],[.64,'arc','crown','lamp'],[.74,'arc','crown','lamp'],[.86,'arc','crown','lamp'],[.86,'sound','crack',1],[1.2,'quake','mace',3],[1.21,'star',0,0],[1.28,'star',3,0],[1.35,'star',6,0],[1.6,'sound','roar',.6]],
},

rage:{
down:'0 0 .14 .5d .3 -.1 .9 -.1 1 .5a 1.3 0',y:'0 0 .26 0 .5 .5d .84 .6 1 0a',lift:'0 0',glow:'0 0 .28 .8h .6 .4 1.3 .2',o2:'0 0 .15 1 1 1 1.3 0',
marks:[[.28,'beat'],[.28,'sound','rail',.8],[1,'step',1,3]],
},
fury:'o1 1 0 1.57 glow .16 0 1.57 glow .08 4 0',furyMarks:[[.24,'arc']],steam:false,

die:{
keep:'crown',o1:'0 1',
armL:'0 0 .1 1.5d .3 .55',armR:'0 0 .14 .3 .34 .45',outL:'0 0 .1 1d .3 -1.1',outR:'0 0 .14 -.3 .34 -1.1',bend:'0 0 .3 -.35',shake:'0 0 .06 .6 .8 1.6 .92 0',
core:'0 0 .1 .5h .8 .6 .92 -.6 1.2 0h',glow:'0 0 .1 .4h .28 .2 .3 .5h .5 .3 .52 .6h .8 .6 .92 .05a 1.2 0h',dark:'0 0 .84 0 .94 .7 1.2 0h',eyes:'0 0 .06 1 .9 .4 .96 2 1.7 .8 2.5 .8 2.52 2.5h 2.8 -1h',
o2:'0 1 1.2 1 2 2d',o3:'0 0 .9 -1h',o4:'0 0 .09 .4h .3 .7h .52 1h .8 1 .92 0a',o6:'0 0 2.1 0 2.2 1 2.5 1 2.56 2.5o 2.72 2.5 2.78 1',
ky:'1.2 0 1.35 .2d 1.7 -1a',kx:'1.2 0 1.7 1',kz:'1.2 0 1.7 1.8',ktip:'1.2 0 1.6 1.57 2 1.5 2.42 0a',kturn:'1.2 0 1.7 9 2.1 15 2.42 18d',
marks:[[.08,'sound','rail',1],[.14,'plant'],[.3,'sound','rail',1.2],[.52,'sound','rail',1.5],[1.2,'star',1,1],[1.2,'quake','core',4],[1.2,'burst',1.3],[1.68,'bonk',.6,1],[1.7,'bonk',.9],[2,'bonk',.7],[2.42,'bonk',.5,1]],
},
},
};
