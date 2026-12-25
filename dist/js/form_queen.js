/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */
import{SphereGeometry}from'three';
import{Sculpt}from'./bosskit.js';
import{mats,foot,SKIN as o,PALE as n,MUSCLE as C,BONE as h,CLOTH as l,DARK as i,GOO as v,THREAD as t}from'./bossforms.js';
import{C as u}from'./bossacts.js';
import{clamp as c}from'./util.js';

const r=13,g=14;

const m=(n,m,r)=>new SphereGeometry(1,n,m,0,6.3,0,r);

function f(n,m,t){
const e=new SphereGeometry(1,n,m,0,1,1,1),g=e.attributes.position;
for(let i=0;i<g.count;i++)g.setXYZ(i,...t(i%(n+1),i/(n+1)|0));
e.computeVertexNormals();
return e;
}


const y=[4,2,2,2,3,1,1,1,3,2,2];

const E=(e,x,a,y,n)=>{const g=e.rotation;g.set(g.x+(a-g.x)*x,y*x,g.z+(n-g.z)*x);};

export function*queen(){
const e=new Sculpt(mats({[n]:{c2:0xC2C67C},[l]:{c:0x8A6E86,f:0.6}},{c:0x6E8C30,r:0.1,g:0.2,edge:0},{c:0xA8CC44,r:0.1,g:0.4,edge:0}));
const b=(i,...x)=>e.horn(x,{mat:i,root:0});
const d=(a,n,m,r)=>e.at(a,n,m,null,()=>b(v,[0,0,0,0.1],[0,-0.6,0,0.05],[0,-0.8,0,0.1],[0,-0.9,0,0.1],[0,-1,0,0.01]),r);
e.bone('torso',null,0,3,0).bone('chest','torso',0,3.5,0).bone('head','chest',0,5.8,0.2).bone('jaw','head',0,6,0.7).bone('core','chest',0,4.1,0.9).bone('skirt','torso',0,3,0).bone('hair','head',-0.3,7,-0.2);
e.both((x,n)=>{
e.bone('arm'+n,'chest',x,4.8,0).bone('delt'+n,'chest',x,4.8,0,'arm'+n).bone('fore'+n,'arm'+n,2.4*x,5.2,-0.3).bone('hand'+n,'fore'+n,3.1*x,3.6,0.5);
e.bone('leg'+n,null,0.8*x,2,0).bone('shin'+n,'leg'+n,0.8*x,1.1,0).bone('foot'+n,'shin'+n,0.9*x,0.4,0);
e.bone('low'+n,'chest',0.8*x,4,0.3).bone('mand'+n,'jaw',0.5*x,6.1,0.5).bone('lid'+n,'head',0.35*x,6.4,0.95).bone(x>0?'plate2':'plate3','arm'+n,1.5*x,5,0);
});
e.bone('plate1','head',0.4,7,0.3).bone('plate4','torso',0,3.2,0.2).bone('crown','head',0,6.9,0.2);


const L=[],x=(a,n)=>(1-Math.cos(a)**2/5)*Math.sqrt(Math.max(0,1-((n-0.8)/2.3)**2));
for(let i=0;i<11;i++)L.push(i>8?[i*1.5,2.2,0.5]:[i*0.7+0.3,1.4-i%3*0.15,i?0.64:0.9]);
e.on({bone:'skirt',mat:o,k:0.3,g:4}).ell(0,0.8,-0.15,2.1,2.2,1.7);

L.forEach(([a,y,t],n)=>{
const L=2.1*x(a,y),s=[Math.sin(a)*L,y,Math.cos(a)*L-0.15];
e.bone('egg'+n,'skirt',...s);
e.at(0,y,-0.15,[0,a,0],()=>e.at(0,0,L,[0.4-y/2,0,0],()=>{
e.ell(0,0,-0.3,1.1,1.1,1,{mat:C,k:0.3}).ell(0,0,0,0.94,0.94,0.94,{mat:r,k:0.1,bone:'egg'+n}).ell(0,0,1,1,1,1,{mat:g,k:0.4}).paint();
e.on({bone:'egg'+n}).glow('sacs',0,0,0,1,1,1,{g:m(n?10:24,2,n?n%3*0.1+0.35:0.95),rot:[1.57,0,0]});
for(let i=0;i<3&&n&&n<9;i++)e.at(0,0,0,[0,0,i*2+n],()=>b(C,[1,0,0,0.1],[0.9,0.1,0.4,0.07],[0.6,0,0.8,0.05],[0.3,0.1,0.95,0.01]));
if(!n){

e.cyl(0,0.2,1,0.3,0.3,0.1,11,{mat:i,rot:[1.57,0,0]});
b(i,[0,0,0.9,0.2],[0,-0.3,0.8,0.25],[-0.1,-0.5,0.8,0.2],[-0.5,-0.6,0.6,0.01]);
e.both((x,n)=>{
e.glow('eyes',0.12*x,0.2,1,0.07,0.07,0.1,{seg:6}).bone('claw'+n,'egg0',...s).on({bone:'claw'+n});
b(i,[0.1*x,-0.1,0.9,0.2],[0.5*x,-0.2,0.8,0.1],[0.6*x,0.2,0.8,0.1],[0.4*x,0.6,0.7,0.01]);e.on({bone:'egg0'});
});
}
e.on({bone:'skirt'});
},t));
});
e.box(0,-1.4,0,3.5,2.1,3.5,0.1).cut();
yield;

e.on({mat:l}).piece(f(60,7,(i,n)=>{
const a=i*Math.PI/30,R=n/5;
let d=1;
for(const[u,n,i]of L){const r=Math.sin((a-u)/2)*3.5/i;if(i>0.5&&r*r<1)d=Math.max(d,1+(n+i*1.2-1)*Math.sqrt(1-r*r));}
const y=[1,0.4+i*7%12*0.04][n-6]||3.2+(d-3.2)*R,r=x(a,y)*2+(n>5?(n-6)*(0.2+i%2*0.1):0.5+(i%2-0.5)*R*0.1);
return[Math.sin(a)*r,y,Math.cos(a)*r-0.15];
}),0,0,0);
yield;

e.on({bone:'chest',mat:o,k:0.2,g:0}).at(0,4.1,0,null,()=>{
e.cone(0,-1.2,0,0,-0.7,0,0.4,0.4,{bone:'torso'}).ell(0,0,0,0.95,0.8,0.65).cone(-0.8,0.6,0,0.8,0.6,0,0.3,0.3).cone(0,0.7,0,0,1.9,0.2,0.3,0.2).ell(0,0.9,0.6,0.7,1,0.5,{mat:n}).paint();
e.on({mat:i,k:0.08}).ell(0,0,1.15,0.65,0.75,0.85).cut().ell(0,0,0.75,0.85,0.95,0.6,{mat:C,rag:0.2}).paint().ell(0,0,0.6,0.65,0.75,0.6).paint();
for(let i=0;i<4;i++){
e.both((x)=>{const a=0.5+i*0.6;b(h,...[[0.8,0.2,0.1],[0.9,0.6,0.1],[0.9,1.15,0.1],[0.55,1.4,0.01]].map(([r,y,t])=>[Math.sin(a)*r*x,Math.cos(a)*r,y,t]));});
b(h,[0,1-i*0.5,-0.4-i*0.1,0.2],[0,1.4-i*0.5,-1-i*0.1,0.01]);
}
d(-0.3,0,0.6,1);
e.on({bone:'core'}).glow('core',0,0,0.7,0.5,0.5,0.4).glow('core',0.3,0.3,0.7,0.25,0.25,0.25,{seg:7}).glow('core',-0.3,-0.2,0.7,0.3,0.25,0.25,{seg:7});
});
yield;

e.both((x,n)=>{
const r=x<0?0.9:1.1;
e.on({bone:'delt'+n,mat:o,k:0.2,g:0}).ell(1.2*x,4.8,0,0.4,0.4,0.4).ell(1.2*x,4.9,0,0.5,0.5,0.5,{mat:C,rag:0.2}).paint();
d(1.3*x,4.5,0.2,0.7+x*0.2);
e.on({bone:'arm'+n,k:0.1}).cone(1.2*x,4.8,0,2.4*x,5.2,-0.3,0.27,0.2);
e.on({bone:'fore'+n}).ell(2.45*x,5.2,-0.3,0.27,0.27,0.27).on({mat:x<0?l:o}).cone(2.5*x,5.1,-0.3,3.1*x,3.7,0.4,0.25*r,0.2).ell(2.6*x,4.7,0,0.3*r,0.6,0.3*r,{rot:[-0.4,0,0.4*x]});
b(h,[2.45*x,5.3,-0.4,0.2],[2.65*x,5.6,-0.7,0.1],[2.95*x,5.8,-0.85,0.01]);
e.on({bone:'hand'+n,g:3}).at(3.1*x,3.6,0.5,null,()=>{
e.cone(0,0.2,-0.1,0,-0.1,0,0.18,0.2).ell(0,-0.3,0.2,0.4,0.4,0.2);
for(let i=0;i<5;i++){
const a=i>3,s=a?-0.36*x:(i-1.5)*0.2,g=a*0.35,r=1.1-Math.abs(i-1.5)*0.1;
b(x<0?l:o,[s,g-0.35,0.2,0.13],[s*1.6,g-0.55*r-0.15,0.55,0.15],[s*2,g-1.2*r,0.55,0.1]);
b(h,[s*2,g-1.1*r,0.55,0.1],[s*2,g-1.5*r,0.55,0.1],[s*2,g-1.95*r,0.3,0.01]);
}
},r);

e.on({bone:'low'+n,mat:o,g:0}).cone(0.8*x,4,0.2,1.5*x,3.5,0.5,0.2,0.15).cone(1.5*x,3.5,0.5,1.6*x,4,1.1,0.15,0.1);
for(let i=-1;i<2;i++)b(h,[(1.6+i*0.1)*x,4,1.1,0.1],[(1.6+i*0.2)*x,3.9,1.4,0.08],[(1.6+i*0.2)*x,3.4,1.5,0.01]);

e.on({bone:'leg'+n,k:0.2}).cone(0.8*x,2,0,0.8*x,1.1,0,0.5,0.4).on({bone:'shin'+n}).cone(0.8*x,1.1,0,0.9*x,0.4,0,0.4,0.35);
e.on({bone:'foot'+n,g:3}).at(0.9*x,0,0.4,null,()=>foot(e));
});
e.on({bone:'foreL',mat:C,g:0}).boil(3.1,4.7,0.1,0.25).boil(2.75,4.4,0.5,0.18);
yield;

e.on({bone:'head',mat:o,k:0.16,g:2}).at(0,6.4,0.7,null,()=>{
e.ell(0,0.2,-0.5,0.7,0.6,0.7).ell(0,0.3,-1,0.45,0.45,0.65);
e.on({mat:n,k:0.1}).ell(0,0,0,0.65,0.45,0.4).box(0,-0.3,0.1,0.4,0.15,0.3,0.1);
e.both((x,r)=>{
const C=[0,0.3*x,0.4*x];
e.on({mat:n}).ell(0.5*x,-0.2,0,0.25,0.13,0.3,{rot:C}).cone(0.65*x,0.3,0,0.1*x,0.1,0.3,0.1,0.12,{mat:o});
e.on({mat:i,k:0.05}).ell(0.35*x,0,0.25,0.35,0.25,0.3,{rot:C,rag:0.03}).paint().ell(0.07*x,-0.2,0.4,0.04,0.1,0.1,{rot:C}).cut();
e.at(0.35*x,0,0.25,C,()=>{
e.glow('eyes',0,0,0,0.27,0.2,0.18).piece(m(10,4,x>0?1.35:1.5).scale(0.3,0.24,0.22),0,0,0,{mat:l,rot:[0.5,0,0],bone:'lid'+r});
b(t,[0,-0.02,0.15,0.05],[0,-0.15,0.15,0.02]);
for(let i=0;i<3;i++)b(t,[0.25*x,0.12-i*0.06,0.08,0.04],[0.45*x,0.24-i*0.12,0.08,0.01]);
});
e.glow('eyes',0.65*x,0.15,0,0.1,0.1,0.1,{seg:6});
});
e.ell(0,-0.45,0.1,0.4,0.1,0.5,{mat:i,rag:0.02}).paint().ell(0.5,0.7,-0.6,0.5,0.3,0.6,{mat:C}).paint();
for(let i=-3;i<4;i++)b(h,[i*0.12,-0.35,0.4-i*i*0.02,0.06],[i*0.11,i%2*0.05-i*i*0.02-0.55,0.4-i*i*0.02,0.01]);

e.on({bone:'jaw',g:1,k:0.1}).ell(0,-0.45,0,0.35,0.12,0.3,{mat:C}).glow('sacs',0,-0.4,0,0.3,0.13,0.25,{seg:8});
d(0.2,-0.5,0.4,0.8);d(-0.12,-0.5,0.4,0.5);
e.both((x,r)=>{
e.on({bone:'mand'+r,mat:o}).cone(0.5*x,-0.2,-0.2,0.35*x,-0.6,0.2,0.17,0.15).cone(0.35*x,-0.6,0.2,0.2*x,-0.65,0.5,0.15,0.1,{mat:n});
b(h,[0.2*x,-0.7,0.4,0.16],[0.1*x,-0.5,0.7,0.1],[0.1*x,-0.2,0.7,0.01]);
});

for(let i=-4;i<5;i++)e.on({bone:i>0?'plate1':'crown',mat:h}).at(0,0.5,-0.5,[0,i*0.4,0],()=>{
const a=[0.8,1.1,1.27,0.6,1][i/2+2],n=i*i*0.03;
e.plate(0,0,0.6,0.3,0.25,0.13,{rot:[-0.3,0,0]});
if(a)b(h,[0,0,0.5,0.2],[0,a/2,0.5+n/2,0.14],[0,a,0.5+n,i===2?0.1:0.01]);
});
e.on({bone:'crown'}).glow('sacs',0,0.55,0.15,0.1,0.15,0.1,{seg:6}).on({bone:'hair'});
for(let i=0;i<3;i++)b(C,[-0.3,0.6,-0.8,0.2],[-0.85,0.8-i*0.1,-0.8,0.2],[-1.2-i*0.1,0.3,-0.8,0.2],[-1.1-i*0.2,-0.4,-0.7,0.2],[-1.3-i*0.25,i*0.25-1,-0.6,0.01]);
});
yield;

for(const i of[1,-1])e.both((x)=>e.at(1.4*x,4.9,0,[0.1,0,-0.4*x],()=>e.piece(f(18,4,(x,n)=>{
const a=i*x*Math.PI/9,r=Math.sin(n*0.38)*(x%2?0.66:0.8);
return[Math.sin(a)*r,0.85+i*0.02-n*0.3+(n>3&&x%2?0.2:0),Math.cos(a)*r];
}),0,0,0,{mat:i>0?h:C,bone:x>0?'plate2':'plate3'})));

e.on({bone:'plate4',mat:h});
for(let i=-3.5;i<4;i++)e.at(0,3.2,0,[0,i*0.4,0],()=>e.plate(0,Math.abs(i)*0.1,0.5,0.2,0.9,0.1,{rot:[0.1,0,0]}));
for(let i=0;i<2;i++)e.both((x)=>b(t,[-0.12*x,3.2+i*0.2,0.58,0.03],[0.12*x,3.35+i*0.2,0.58,0.02]));

e.bone('propStrand',null,0,20,-0.5).on({bone:'propStrand'});
e.horn([[0,20,-0.5,0.2],[0,14,-0.5,0.12],[0,11,-0.5,0.22],[0,9.6,-0.5,0.14],[0,7,-0.7,0.3],[0,5.8,-0.6,0.45],[0,5,-0.4,0.01]],{mat:v,sides:7,root:0});
e.both((x)=>b(v,[0,9.4,-0.5,0.12],[0.35*x,7.6,-0.6,0.08],[0.7*x,6,-0.5,0.12],[0.85*x,5,-0.3,0.01]));




const a=(e,g,n)=>{
const a=g.jaw/2,s=Math.sin(g.t*1.9)*0.1,t=g.raise*0.4,x=n[u.o1],i=n[u.o3],l=n[u.o6],R=g.loose?x:0;
e.mandL.rotation.set(0,a,a);e.mandR.rotation.set(0,-a,-a);e.hair.rotation.z=s/2;e.lidL.rotation.x=e.lidR.rotation.x=n[u.o5];
e.jaw.position.y=0.2+Math.min(0,x)*0.7;
e.crown.position.set(0,1.1-R*0.55,R*0.4);e.crown.rotation.set(R*0.2,R*0.3,R*0.55);
if(g.loose)return;
const L=c((x-2.4)/1.6,0,1),f=c((x-2)/1.6,0,1),j=1-Math.min(0,n[u.o5])*0.4;
E(e.armL,L,-0.4,-0.33,-1.35);E(e.foreL,L,-0.7,-0.3,-0.6);e.handL.rotation.z=-L/2;e.handL.scale.x=j-L*0.4;
E(e.armR,f,-0.34,0.17,1.34);E(e.foreR,f,-0.5,0.33,0.8);e.handR.rotation.z=f/2;e.handR.scale.x=j-f*0.4;
if(x<0){e.armL.rotation.y=x;e.armR.rotation.y=-x;}
e.lowL.rotation.set(s-t,c(x-1,0,1)*-1.2,0);e.lowR.rotation.set(-s-t,c(x,0,1)*1.2,0);
for(let i=0;i<11;i++){
const a=n[u.o2]-y[i];
e.skirt.children[i].scale.setScalar(a>0?0.2:1+Math.max(0,a+1)**3*0.4+l*0.1*(1+Math.sin(g.t*(3+i%3)+i*2)));
}
e.clawL.rotation.z=l*0.5*Math.sin(g.t*16);e.clawR.rotation.z=l*0.5*Math.sin(g.t*16+2);

const d=1+i*(i>0?0.5:2.4),r=Math.min(1,n[u.o2])*i*1.4;
e.torso.position.y-=3*i+r;e.skirt.position.y=r;e.skirt.scale.set(d,1-i,d);e.skirt.rotation.z=g.swing*0.1+l*0.09*Math.sin(g.t*2.3);
e.legR.scale.copy(e.legL.scale.setScalar(c(1-Math.abs(i)*3-n[u.y]*1.6,0.01,1)));
e.propStrand.scale.setScalar(n[u.o4]);
};
return{sc:e,cells:{0:0.17,1:0.09,2:0.08,3:0.12,4:0.17},anim:a};
}

export const FORMS={queen};


const a=(e,g,n)=>(x)=>`0 0 ${e} 0 ${e+0.12} ${x}o ${g} ${x*0.9} ${n} 0`;
const d=a(1.4,1.74,2.1),s=a(0.24,0.8,1.3);

export const ACTS={
queen:{
marks:{

sit(e,g,n,t){
for(let a=0;a<6;a+=0.9)e.goo(g.x+Math.sin(a)*2,0.3,g.z+Math.cos(a)*2,4,6,Math.sin(a),Math.cos(a));
e.splat(g.x,g.z,t);e.shock(g.x,g.z,2.4);e.addTrauma(0.3);
},
say(e,g,u,n,t){e.sound(n,g.x,g.z,t?0.4:1,t);},

pop(e,g,u,n,t){
e.goo(g.x+n,1.4,g.z+1,8,16);e.goo(g.x+n,1.4,g.z+1,5,18,n/2,0.3);e.sound('pop',g.x,g.z,1,t);e.addTrauma(0.2);
},

drip(e,g,u,n,m,y,a){e.goo(g.x+Math.sin(a)*2,g.y+0.3,g.z+1,1,0.5);},
},
enter:{
roarAt:-1,from:-27.4,plant:0.66,z:'0 0',feet:'0 0',gait:'0 0',down:'0 0',out:'0 0',ch:'0 17 .6 13.4 1 11.8 1.7 11.8 2.4 15',
y:'0 5.6 .66 0',turn:'0 -2.6 .8 0d',o4:'0 1 .78 1 .9 0a',o3:'0 -.07 .66 0 .76 .4d .9 -.06 1.02 .04 1.14 0',o1:'0 4 .9 4 1.22 0 1.4 0 1.52 -.5 1.74 -.5 2.1 0',
arms:d(1.15),bend:d(0.65),hand:d(-0.35),lean:d(0.15),neck:d(0.6),jaw:d(1.25),shake:d(0.8),o6:d(1),
nod:'0 .5 .92 .5 1.06 0 1.4 0 1.52 -.25o 1.74 -.2 2.1 0',tilt:'0 0 .98 0 1.26 .5 1.4 .54 1.5 0o',o5:'0 .9 .96 .9 1.08 0 1.4 .1 1.52 -.7o 1.74 -.6 2.1 0',
marks:[[0.67,'sit',4],[0.78,'say','goo',1.7],[0.94,'say','armour',1.1],[1.03,'say','armour',1.25],[1.1,'say','armour',1.4],[1.18,'say','armour',1.6],[1.48,'roar'],[1.48,'say','hiss'],[1.52,'spew',2]],
},
calm:{from:-22.2,home:'0 0 2.28 0 2.38 1'},
rage:{
first:0.8,down:'0 0',lean:'0 0',o1:'0 0 .04 2 .2 4 .25 4 .34 2 .36 0',o3:'0 0 .2 .3d .33 -.15a .55 .08 .8 0',o5:s(-0.7),
arms:s(1.7),out:s(0.9),bend:s(0.4),hand:s(-0.5),nod:'0 0 .2 .6 .34 -.2d .8 -.1 1.3 0',
marks:[[0.3,'beat'],[0.3,'say','hiss'],[0.32,'sit'],[0.36,'spew',2]],
},
fury:'y .7 0 1.57 y .14 2.4 0 gait -1 0 1.57 o6 1 0 1.57',steam:false,furyMarks:[[0.3,'drip']],
die:{
down:'0 0',lean:'0 0',belly:'0 0',puff:'0 0',sunk:'0 0',shake:'0 0 .06 .6 .8 0 1.05 0 1.27 2',glow:'0 0 1.05 0 1.27 .8a 1.29 0h',
o2:'0 0 .15 1 .33 2 .5 3 .6 4.1',o3:'0 0 .15 0 .2 .15 .33 .12 .38 .3 .5 .25 .62 .5 1.05 .55 1.1 .65 1.18 -.18a',out:'0 0 .1 .9 .3 .6 .6 1.25 1.05 1.25 1.18 -.8a',o5:'0 0 .1 -.8 1.9 -.8 2.2 .2 2.3 -1a',o1:'2.2 0 2.3 1a',
roll:'0 0 .1 0 .2 .22 .33 .16 .42 -.24 .5 -.2 .65 0',look:'0 0 .1 0 .2 -.6 .33 -.5 .42 .6 .5 .5 .65 0',
hy:'1.27 0 1.45 .3d 1.7 0a 1.85 1.1d 2 0a 2.1 .3d 2.15 0a',hx:'1.27 0 1.7 .96 2.32 1d',htip:'1.27 0 1.7 8.6 2.15 12d 2.32 12.4d',
marks:[[0.15,'pop',-1.8,1],[0.33,'pop',1.6,1.12],[0.5,'pop',-0.6,1.26],[0.58,'pop',0.6,0.8],[1.27,'burst'],[1.7,'bonk',0.9],[2,'bonk',0.7],[2.3,'say','bonk',2]],
},
},
};
