/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */



import{Group,Mesh as q,InstancedMesh,MeshStandardMaterial,BufferGeometry,BufferAttribute as f,BoxGeometry,Matrix4,Color,DynamicDrawUsage}from'three';
import{OBSTACLES as a,WORLD,PALETTE}from'./data.js';

const t=a.pool;
const v=t,b=t*2,w=t*4+a.barricades*5,y=a.barricades*4;
const j=0,h=1,m=2,s=3;
const r={carL:j,carR:h,rubble:m,narrows:s};
const d=['carL','carR','rubble','narrows'];
const z=4.1,n=4.6,p=6.4,i=2.05,c=0.35;
const k=0xF2C230,x=0x2A2C30,E=0x6B7480,g=0xA4A39C,l=0xFFF2C8;
const e=new Matrix4();
const u=new Color();


function T(z){
const c=[],t=[],a=[];
for(const n of z){
const e=new BoxGeometry(n[0],n[1],n[2]).toNonIndexed();
e.translate(n[3],n[4],n[5]);
u.setHex(n[6]);
const r=e.attributes.position.array,p=e.attributes.normal.array;
for(let i=0;i<r.length;i+=3){c.push(r[i],r[i+1],r[i+2]);t.push(p[i],p[i+1],p[i+2]);a.push(u.r,u.g,u.b);}
e.dispose();
}
const e=new BufferGeometry();
e.setAttribute('position',new f(new Float32Array(c),3));
e.setAttribute('normal',new f(new Float32Array(t),3));
e.setAttribute('color',new f(new Float32Array(a),3));
return e;
}


function o(){
const e=[[z,n,0.5,0,n/2,0,E]];
for(let i=0;i<4;i++)e.push([z*0.98,0.32,0.52,0,0.5+i*1.1,0,i%2?k:x]);
e.push([0.08,n*0.96,0.54,z*0.5-0.06,n/2,0,x]);
return T(e);
}


function A(){
const e=[];
for(const n of[-1,1]){
e.push([2.2,7.2,2.6,n*5.6,3.6,0,g],[2.4,0.4,2.8,n*5.6,7.3,0,x]);
for(let i=0;i<3;i++)e.push([2.24,0.3,2.64,n*5.6,1+i*2.1,0,i%2?x:k]);
e.push([3.2,1.0,1.0,n*8.2,0.5,0.6,PALETTE.props.sandbag[0]],[2.6,0.8,0.9,n*8.0,1.4,0.6,PALETTE.props.sandbag[1]]);
}
e.push([13.6,1.2,1.6,0,6.4,0,g],[13.6,0.24,1.64,0,5.9,0,k],[9.0,0.3,0.5,0,7.2,0.7,x]);
for(let i=0;i<5;i++)e.push([0.7,0.35,0.4,-3.6+i*1.8,7.0,1.0,l]);
return T(e);
}

export class Obstacles{
constructor(z){
this.ctx=z;this._built=false;this.group=null;
this._kind=new Int8Array(t);this._z=new Float32Array(t);this._live=new Uint8Array(t);this._tested=new Uint8Array(t);
this._bz=new Float32Array(a.barricades);this._blive=new Uint8Array(a.barricades);
this._gz=0.5;this._gz=0;this._gOn=false;this._doorT=0.5;this._doorT=-1;
this._dirty=true;
}


build(){
if(this._built)return this.group;
const r=this.ctx.render,s=this.ctx.models;
if(!r||!r.scene||!s||!s.geo)return null;
const z=this._mat=new MeshStandardMaterial({name:'chase.obstacles',vertexColors:true,roughness:0.82,metalness:0.05});
const j=(t,n,a)=>{
const e=new InstancedMesh(t,z,n);
e.instanceMatrix.setUsage(DynamicDrawUsage);e.count=0;e.frustumCulled=false;e.name=a;
return e;
};
const e=this.group=new Group();
e.name='chase.obstacles';e.visible=false;
this._cars=j(s.geo.car,v,'chase.cars');
this._rubble=j(s.geo.rubble,b,'chase.rubble');
this._jersey=j(s.geo.barricade,w,'chase.jersey');
this._bags=j(s.geo.sandbags,y,'chase.bags');
this._gate=new q(A(),z);this._gate.name='chase.gatehouse';this._gate.visible=false;
const t=o();
this._doorL=new q(t,z);this._doorR=new q(t,z);this._doorR.rotation.y=Math.PI;
this._doorL.visible=false;this._doorR.visible=false;
e.add(this._cars,this._rubble,this._jersey,this._bags,this._gate,this._doorL,this._doorR);
r.scene.add(e);
this._built=true;
return e;
}


reset(){
this._live.fill(0);this._blive.fill(0);this._gOn=false;this._doorT=-1;this._dirty=true;
if(!this._built)return;
this.group.visible=false;this._gate.visible=false;this._doorL.visible=false;this._doorR.visible=false;
this._cars.count=0;this._rubble.count=0;this._jersey.count=0;this._bags.count=0;
}

show(z){if(this._built)this.group.visible=z;}


spawn(i,z){
const d=r[i];
if(d===undefined)return-1;
for(let i=0;i<t;i++){
if(this._live[i])continue;
this._live[i]=1;this._kind[i]=d;this._z[i]=z;this._tested[i]=0;this._dirty=true;
return i;
}
return-1;
}


dropBarricade(z){
let e=0;
for(let i=0;i<this._blive.length;i++)if(!this._blive[i]){e=i;break;}
this._blive[e]=1;this._bz[e]=z;this._dirty=true;
return e;
}


splinter(){
let j=-1,e=-1e9;
for(let i=0;i<this._blive.length;i++)if(this._blive[i]&&this._bz[i]>e){e=this._bz[i];j=i;}
if(j>=0){this._blive[j]=0;this._dirty=true;}
return e;
}


showGatehouse(z){this._gOn=true;this._gz=z;this._doorT=-1;this._dirty=true;}
get gatehouseZ(){return this._gz;}
doorsShut(){if(this._doorT<0)this._doorT=0;}


get size(){return t;}
isLive(i){return this._live[i]===1;}
wreckZ(i){return this._z[i];}
wreckKind(i){return d[this._kind[i]];}
tested(i){return this._tested[i]===1;}
markTested(i){this._tested[i]=1;}


step(z,n,e){
for(let i=0;i<t;i++){
if(!this._live[i])continue;
this._z[i]+=z;
if(this._z[i]>e)this._live[i]=0;
}
for(let i=0;i<this._blive.length;i++)if(this._blive[i]){this._bz[i]+=z;if(this._bz[i]>e+20)this._blive[i]=0;}
if(this._gOn)this._gz+=z;
if(this._doorT>=0&&this._doorT<c)this._doorT+=n;
this._dirty=true;
}


render(){
if(!this._built||!this.group.visible||!this._dirty)return;
this._dirty=false;
let n=0,l=0,o=0,a=0;
const r=this._cars,u=this._rubble,s=this._jersey,d=this._bags;
for(let i=0;i<t;i++){
if(!this._live[i])continue;
const z=this._z[i],d=this._kind[i];
if(d===j||d===h){
const t=d===j?-1:1;
e.makeRotationY(t*(Math.PI/2-0.12));e.setPosition(t*1.9,0,z);
r.setMatrixAt(n++,e);
}else if(d===m){
e.makeRotationY(0.7);e.setPosition(-0.45,0,z);u.setMatrixAt(l++,e);
e.makeRotationY(2.1);e.setPosition(0.45,0,z+0.6);u.setMatrixAt(l++,e);
}else{
for(let j=0;j<4;j++){e.makeRotationY(j&1?0.08:-0.08);e.setPosition((j<2?-1:1)*(2.35+(j&1)*1.6),0,z);s.setMatrixAt(o++,e);}
}
}
for(let i=0;i<this._blive.length;i++){
if(!this._blive[i])continue;
const z=this._bz[i];
for(let i=0;i<5;i++){e.makeRotationY((i-2)*0.05);e.setPosition(-3.2+i*1.6,0,z);s.setMatrixAt(o++,e);}
for(let j=0;j<4;j++){e.makeRotationY(0);e.setPosition(-3.3+j*2.2,0.8,z+0.25);d.setMatrixAt(a++,e);}
}
r.count=n;u.count=l;s.count=o;d.count=a;
r.instanceMatrix.needsUpdate=n>0;u.instanceMatrix.needsUpdate=l>0;s.instanceMatrix.needsUpdate=o>0;d.instanceMatrix.needsUpdate=a>0;
const z=this._gOn&&this._gz>WORLD.spawnZ-30;
this._gate.visible=z;this._doorL.visible=z;this._doorR.visible=z;
if(z){
const z=this._doorT<0?0:Math.min(1,this._doorT/c),t=p+(i-p)*z*z;
this._gate.position.z=this._gz;this._doorL.position.set(-t,0,this._gz+0.2);this._doorR.position.set(t,0,this._gz+0.2);
}
}

dispose(){
this.reset();
if(!this._built)return;
const r=this.ctx.render;
if(r&&r.scene)r.scene.remove(this.group);
this._gate.geometry.dispose();this._doorL.geometry.dispose();this._mat.dispose();
this._built=false;this.group=null;
}
}
