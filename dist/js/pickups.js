/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */




















import{
InstancedMesh,InstancedBufferAttribute,BoxGeometry as p,CylinderGeometry,MeshStandardMaterial,Color,
DynamicDrawUsage,Float32BufferAttribute as C,MeshDepthMaterial,RGBADepthPacking,
}from'three';
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
import{WORLD as z,FIRE,GEAR as j,PICKUPS as e,PALETTE as f}from'./data.js';
import{warnOnce}from'./util.js';




const l=e.crate.pool;
const J=e.coinPool;
const g=e.crate.size;
const i=e.crate,t=e.coin;
const u=i.bodyFrac;
const H=i.lidOverhang;
const W=i.seamWidth;
const U=i.yawJitter;
const A=i.lidPopSeconds;
const P=i.lidAngle;
const B=i.lidLift;
const D=i.hitFlash;
const Y=i.hitFlashGain;
const d=i.hitFlashRetrigger;
const V=i.seamEmissive;
const G=i.seamPulseHz;
const T=i.hitPunch;
const F=i.seamHitGain;
const R=i.vanishDelay;
const I=i.vanishTime;
const o=f.crate.body;
const r=f.crate.lid;
const K=f.crate.seam;
const _=t.radius;
const S=t.thickness;
const x=t.y;
const Q=t.bobAmp;
const Z=t.bobHz;
const $=t.spinHz;
const X=t.targetY;
const ee=t.segments;
const N=1e-6;

const q=0,b=1,O=2;
const et=1,w=2;


const M={item:null,x:-0,z:-0};
const k={item:null,x:-0,z:-0,duplicate:false};
const a={id:'',x:-0,z:-0};
const m={amount:-0,x:-0,y:-0,z:-0,source:'pile'};
const c=new Color();
const s=new Float64Array(4);
const n=new Float64Array(2);
const y=1.70158;
const ea={instanced:true,instanceColor:false,map:false};





const h=new Float64Array(5);





function en(){}


function L(e){
const k={start:0,count:0};
e._grRange=k;
e.updateRanges.length=0;
e.updateRanges.push(k);
e.clearUpdateRanges=en;
return e;
}


function v(i,t){
const e=i._grRange;
e.start=0;
e.count=t;
i.version++;
}


function E(s,t){
const k=h[4];
const e=Math.cos(h[3])*k,r=Math.sin(h[3])*k;
const o=t*16;
s[o]=e;s[o+1]=0;s[o+2]=-r;s[o+3]=0;
s[o+4]=0;s[o+5]=k;s[o+6]=0;s[o+7]=0;
s[o+8]=r;s[o+9]=0;s[o+10]=e;s[o+11]=0;
s[o+12]=h[0];s[o+13]=h[1];s[o+14]=h[2];s[o+15]=1;
}




const er=`
attribute float aPart; attribute float aSeam; attribute vec4 iCrate;
uniform float uTime;
varying float vSeam; varying float vFlash; varying float vHits;
float crateAng = 0.0;
`;
const ei=`
vec3 objectNormal = vec3( normal );
crateAng = (aPart > 0.5) ? -iCrate.x * ${P.toFixed(4)} : 0.0;
if (crateAng < 0.0) {
float cN = cos(crateAng), sN = sin(crateAng);
objectNormal = vec3(objectNormal.x, objectNormal.y * cN - objectNormal.z * sN, objectNormal.y * sN + objectNormal.z * cN);
}
#ifdef USE_TANGENT
vec3 objectTangent = vec3( tangent.xyz );
#endif
`;
const es=`
vec3 transformed = vec3( position );
if (crateAng < 0.0) {

vec3 hinge = vec3(0.0, ${(g*u).toFixed(4)}, ${(-g*0.5).toFixed(4)});
vec3 p = transformed - hinge;
float cR = cos(crateAng), sR = sin(crateAng);
p = vec3(p.x, p.y * cR - p.z * sR, p.y * sR + p.z * cR);
transformed = p + hinge + vec3(0.0, iCrate.x * ${B.toFixed(4)} * (1.0 - iCrate.x), 0.0);
}
vSeam = aSeam;
float crateAge = uTime - iCrate.y;
vFlash = crateAge >= 0.0 ? max(0.0, 1.0 - crateAge * ${(1/D).toFixed(4)}) : 0.0;
vHits = iCrate.z;
`;
const eo=`
uniform vec3 uSeamColor; uniform float uTime;
varying float vSeam; varying float vFlash; varying float vHits;
`;
const ec=`
#include <emissivemap_fragment>
totalEmissiveRadiance += uSeamColor * vSeam * (0.8 + 0.2 * sin(uTime * ${(Math.PI*2*G).toFixed(4)})) * (1.0 + ${F.toFixed(4)} * vHits);

totalEmissiveRadiance += uSeamColor * (vFlash * ${Y.toFixed(4)});
`;

export class Pickups{
constructor(k){
this.ctx=k;
this._inited=false;
}




init(){
const i=this.ctx;
const e=i.render||null;
const N=l,M=J;


this._cx=new Float64Array(N);
this._cz=new Float64Array(N);
this._cyaw=new Float32Array(N);
this._cstate=new Uint8Array(N);
this._chits=new Int32Array(N);
this._copenTime=new Float32Array(N);
this._chitTime=new Float32Array(N);
this._cspawnTime=new Float32Array(N);
this._citem=new Array(N).fill(null);
this._cgen=new Uint32Array(N).fill(1);
this._cliveSlots=new Int32Array(N);
this._clivePos=new Int32Array(N).fill(-1);
this._cliveCount=0;


this._kx=new Float32Array(M);
this._kz=new Float32Array(M);
this._ky=new Float32Array(M);
this._kstate=new Uint8Array(M);
this._kphase=new Float32Array(M);
this._kliveSlots=new Int32Array(M);
this._klivePos=new Int32Array(M).fill(-1);
this._kliveCount=0;

this._magnetRadius=j.magnet.baseRadius;
this._uTime=e&&e.uniforms&&e.uniforms.uTime?e.uniforms.uTime:{value:0};
this._ownTime=this._uTime!==(e&&e.uniforms?e.uniforms.uTime:null);


this._crateGeo=this._buildCrateGeometry();
this._iCrate=L(new InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(DynamicDrawUsage));
this._crateGeo.setAttribute('iCrate',this._iCrate);
this._crateMat=this._buildCrateMaterial();
this.crates=new InstancedMesh(this._crateGeo,this._crateMat,N);
this._setupMesh(this.crates,0);
this.crates.castShadow=true;
this.crates.receiveShadow=true;


this._ownDepthMat=null;
this.crates.customDepthMaterial=this._depthMaterial(e);

this._coinGeo=new CylinderGeometry(_,_,S,ee);
this._coinGeo.rotateX(Math.PI/2);
this._coinMat=new MeshStandardMaterial({
color:f.props.coin,roughness:f.material.coin.roughness,metalness:f.material.coin.metalness,
emissive:f.props.coinEmissive,emissiveIntensity:f.props.coinEmissiveIntensity,
});
this.coins=new InstancedMesh(this._coinGeo,this._coinMat,M);
this._setupMesh(this.coins,0);

const t=e&&e.scene?e.scene:null;
this._scene=t;
if(t){t.add(this.crates);t.add(this.coins);}
this._inited=true;
this._primeRender();
return this;
}







_primeRender(){
const e=this.ctx.time;
const t=e&&e.elapsed>0?e.elapsed:0;
this.spawnCrate('coins',-1.37,-20.71);
this.spawnCrate('coins',1.73,-15.29);
this.spawnCoinLine(0.71,3,-25.33);
if(this._cliveCount===2&&this._kliveCount===3){
const e=this._cliveSlots[0],k=this._cliveSlots[1],i=this._kliveSlots[0];
this._chits[e]=2;
this._kstate[i]=w;this._ky[i]=0.73;
for(let n=0;n<3;n++){
this._chitTime[e]=n<2?t-0.031:-1e3;
this._cstate[k]=O;
this._copenTime[k]=n===0?t-0.17:(n===1?t-0.61:t-0.53);
for(let i=0;i<4;i++){this.render(0.37);this.render(0.81);}
}


const h=s,M={id:0,t:0.5,x:0.5,y:0.5,z:0.5};
for(let n=0;n<12;n++){
h[0]=-1.31;h[1]=-0.5;h[2]=-1.43;h[3]=-40.5;this.hitTestSeg(h,M);
h[0]=3.31;h[1]=-0.5;h[2]=3.43;h[3]=-40.5;this.hitTestSeg(h,M);
}
this._cstate[k]=b;
for(let n=0;n<12;n++)this.step(0);
}
this.reset();
}

_setupMesh(e,t){
L(e.instanceMatrix.setUsage(DynamicDrawUsage));
e.count=0;
e.visible=false;
e.frustumCulled=false;
e.castShadow=false;
e.receiveShadow=false;
e.matrixAutoUpdate=false;
e.renderOrder=t;
e.name='pickups';
}


_tagPart(e,K,r,t){
const N=e.attributes.position.count;
c.setHex(K);
const s=new Float32Array(N*3),o=new Float32Array(N),a=new Float32Array(N);
for(let i=0;i<N;i++){s[i*3]=c.r;s[i*3+1]=c.g;s[i*3+2]=c.b;o[i]=r;a[i]=t;}
e.setAttribute('color',new C(s,3));
e.setAttribute('aPart',new C(o,1));
e.setAttribute('aSeam',new C(a,1));
return e;
}


_buildCrateGeometry(){
const i=g,a=i*u,s=i-a,t=W;
const e=[];
e.push(this._tagPart(new p(i,a,i).translate(0,a/2,0),o,0,0));
const n=i*H;
e.push(this._tagPart(new p(n,s,n).translate(0,a+s/2,0),r,1,0));

const x=a-t*0.5;
e.push(this._tagPart(new p(i+t,t,t).translate(0,x,i/2),K,0,1));
e.push(this._tagPart(new p(i+t,t,t).translate(0,x,-i/2),K,0,1));
e.push(this._tagPart(new p(t,t,i+t).translate(i/2,x,0),K,0,1));
e.push(this._tagPart(new p(t,t,i+t).translate(-i/2,x,0),K,0,1));

const c=a-t;
e.push(this._tagPart(new p(t,c,t).translate(i/2,c/2,i/2),K,0,1));
e.push(this._tagPart(new p(t,c,t).translate(-i/2,c/2,i/2),K,0,1));
e.push(this._tagPart(new p(t,c,t).translate(i/2,c/2,-i/2),K,0,1));
e.push(this._tagPart(new p(t,c,t).translate(-i/2,c/2,-i/2),K,0,1));

e.push(this._tagPart(new p(t,t,n+t).translate(0,a+s,0),K,1,1));
const k=mergeGeometries(e,false);
for(let i=0;i<e.length;i++)e[i].dispose();
return k||e[0];
}

_buildCrateMaterial(){
c.setHex(K);
const k={value:new Color(c.r*V,c.g*V,c.b*V)};
const t=this._uTime;
const e=new MeshStandardMaterial({vertexColors:true,roughness:f.material.metal.roughness,metalness:f.material.metal.metalness});
e.onBeforeCompile=(e)=>{
e.uniforms.uTime=t;
e.uniforms.uSeamColor=k;
e.vertexShader=er+e.vertexShader
.replace('#include <beginnormal_vertex>',ei)
.replace('#include <begin_vertex>',es);
e.fragmentShader=eo+e.fragmentShader
.replace('#include <emissivemap_fragment>',ec);
};
e.customProgramCacheKey=()=>'gr:crate';
return e;
}







_depthMaterial(e){
const t=e&&e.materials?e.materials:null;
if(t&&typeof t.depthFor==='function'){
try{
const e=t.depthFor(ea);
if(e)return e;
}catch(k){}
}
this._ownDepthMat=new MeshDepthMaterial({depthPacking:RGBADepthPacking});
return this._ownDepthMat;
}


_squadGone(){
const i=this.ctx;
const t=i.squad;
if(t&&t.count===0)return true;
const e=i.level;
return!!(e&&e.phase==='lost');
}




_crateId(k){return((this._cgen[k]<<12)|k)>>>0;}

_crateSlot(a){
const k=a&0xFFF;
if(k>=l||this._cstate[k]===q)return-1;
if((a>>>12)!==this._cgen[k])return-1;
return k;
}

_drop(k){
const t=this.ctx.debug;
if(t&&t.dropped)t.dropped[k]=(t.dropped[k]|0)+1;
}





spawnCrate(n,x,O=z.spawnZ){
let k=-1;
for(let i=0;i<l;i++)if(this._cstate[i]===q){k=i;break;}
if(k<0){this._drop('crates');return;}
const t=this.ctx.rngFx;
this._cstate[k]=b;
this._cx[k]=x;
this._cz[k]=O;
this._cyaw[k]=t?t.range(-U,U):0;
this._chits[k]=0;
this._copenTime[k]=-1e3;
this._chitTime[k]=-1e3;
this._cspawnTime[k]=this.ctx.time?this.ctx.time.elapsed:0;
this._citem[k]=n||'coins';
this._clivePos[k]=this._cliveCount;
this._cliveSlots[this._cliveCount++]=k;
}




hasClosedCrateAhead(){
for(let i=0;i<this._cliveCount;i++){
const k=this._cliveSlots[i];
if(this._cstate[k]===b&&this._cz[k]<0)return true;
}
return false;
}


spawnCoinLine(O,N=e.coinLine.count,t=z.spawnZ){
const l=e.coinLine.gap;
for(let i=0;i<N;i++){
let k=-1;
for(let i=0;i<J;i++)if(this._kstate[i]===0){k=i;break;}
if(k<0){this._drop('coins');return;}
this._kstate[k]=et;
this._kx[k]=O;
this._kz[k]=t-i*l;
this._ky[k]=x;
this._kphase[k]=i*0.7;
this._klivePos[k]=this._kliveCount;
this._kliveSlots[this._kliveCount++]=k;
}
}


setMagnet(k){
this._magnetRadius=k>0?k:j.magnet.baseRadius;
}









grantItem(n,x,O){
const i=this.ctx;
const c=i.events;
let y=false;
const s=g;
if(typeof n!=='string'||n.length===0)return;
if(this._squadGone())return;
if(n==='coins'){
if(c){
m.amount=e.crateCoins;m.x=x;m.y=s;m.z=O;m.source='crate';
c.emit('coin:pickup',m);
}
}else if(n.startsWith('weapon.')){

const t=i.weapons;
if(t&&typeof t.storeWeapon==='function')y=t.storeWeapon(n)!==true;
else if(t&&typeof t.startWeapon==='function')t.startWeapon(n);
}else if(n.startsWith('gear.')){
const t=i.weapons;
if(t){
if(n===j.magnet.id){


const e=t.gear;
y=!!(e&&e[n]>0);
}
if(typeof t.startGear==='function')t.startGear(n);
}
}else if(n.startsWith('item.')&&e.eventItems[n]&&e.eventItems[n].kind==='event'){
if(c){a.id=n;a.x=x;a.z=O;c.emit('item:grant',a);}
}else if(n.startsWith('troop.')){
const t=i.troops;
let o=false;
if(t&&typeof t.add==='function')o=t.add(n)===true;
if(!o){
y=true;
if(c){
m.amount=e.duplicateCoins;m.x=x;m.y=s;m.z=O;m.source='duplicate';
c.emit('coin:pickup',m);
}
}
}else{
warnOnce('pickups.item.'+n,'pickups: unknown item id "'+n+'" (granted nothing)');
}
if(c){
k.item=n;k.x=x;k.z=O;k.duplicate=y;
c.emit('item:pickup',k);
}
}




hitTestSegment(e,x,r,t,a){
s[0]=e;s[1]=x;s[2]=r;s[3]=t;
return this.hitTestSeg(s,a);
}





hitTestSeg(n,e){
if(this._cliveCount===0)return false;
const h=n[0],o=n[1],i=n[2],s=n[3];
let y=Infinity,a=-1;
const t=i-h,c=s-o;
const l=g*0.5;
for(let i=0;i<this._cliveCount;i++){
const k=this._cliveSlots[i];
if(this._cstate[k]!==b)continue;
const e=this._cx[k]-l,u=this._cx[k]+l,p=this._cz[k]-l,f=this._cz[k]+l;
let n=0,m=1;
if(t>-N&&t<N){
if(h<e||h>u)continue;
}else{
const i=1/t;
let a=(e-h)*i,r=(u-h)*i;
if(a>r){const s=a;a=r;r=s;}
if(a>n)n=a;
if(r<m)m=r;
if(n>m)continue;
}
if(c>-N&&c<N){
if(o<p||o>f)continue;
}else{
const i=1/c;
let a=(p-o)*i,r=(f-o)*i;
if(a>r){const s=a;a=r;r=s;}
if(a>n)n=a;
if(r<m)m=r;
if(n>m)continue;
}
if(n<y){y=n;a=k;}
}
if(a<0)return false;
e.id=this._crateId(a);
e.t=y;
e.x=h+t*y;
e.y=FIRE.bullet.y<g?FIRE.bullet.y:g;
e.z=o+c*y;
return true;
}


hit(a){
const k=this._crateSlot(a);
if(k<0||this._cstate[k]!==b)return;
if(this._squadGone())return;
this._chits[k]+=1;

const t=this.ctx.time?this.ctx.time.elapsed:0;
if(t-this._chitTime[k]>=d)this._chitTime[k]=t;
if(this._chits[k]>=e.crate.hitsToOpen)this._open(k);
}

_open(k){
const c=this.ctx.events;
const t=this._cx[k],a=this._cz[k];
const e=this._citem[k];
this._cstate[k]=O;
this._copenTime[k]=this.ctx.time?this.ctx.time.elapsed:0;
if(c){
M.item=e;M.x=t;M.z=a;
c.emit('crate:open',M);
}
this.grantItem(e,t,a);
}




step(k){
const i=this.ctx;
const g=i.world;
const s=g?g.roadSpeed:0;
const a=s*k;
const n=g&&g.despawnZ>0?g.despawnZ:z.despawnZ;
const t=i.squad||null;
const c=i.events;


const y=this._squadGone();
const u=!y&&t!==null&&typeof t.intersectsCircle==='function';
const o=t?t.x:(g?g.squadX:0);
const D=t&&typeof t.centerZ==='number'?t.centerZ:0;
const h=this._magnetRadius;
const N=e.magnetPull*k;
const l=e.coinCollect;

const W=i.time?i.time.elapsed:0;
const d=R+I;


for(let i=this._cliveCount-1;i>=0;i--){
const k=this._cliveSlots[i];
this._cz[k]+=a;
if(this._cz[k]>n){this._freeCrate(k);continue;}
if(this._cstate[k]===O&&W-this._copenTime[k]>=d){this._freeCrate(k);continue;}

if(this._cstate[k]===b&&e.crate.openOnContact&&u&&this._cz[k]>=-e.collectRadius
&&t.intersectsCircle(this._cx[k],this._cz[k],e.collectRadius)){
this._open(k);
}
}


for(let i=this._kliveCount-1;i>=0;i--){
const k=this._kliveSlots[i];
if(this._kstate[k]===w){

const n=o-this._kx[k],s=X-this._ky[k],r=D-this._kz[k];
const t=Math.sqrt(n*n+s*s+r*r);
if(t<=l||t<=N){
if(c&&!y){
m.amount=e.coinLine.value;m.x=this._kx[k];m.y=this._ky[k];m.z=this._kz[k];m.source='pile';
c.emit('coin:pickup',m);
}
this._freeCoin(k);
continue;
}
const a=N/t;
this._kx[k]+=n*a;this._ky[k]+=s*a;this._kz[k]+=r*a;
}else{
this._kz[k]+=a;
if(this._kz[k]>n){this._freeCoin(k);continue;}
if(u&&this._kz[k]>=-h&&t.intersectsCircle(this._kx[k],this._kz[k],h))this._kstate[k]=w;
}
}
}

_freeCrate(k){
this._cstate[k]=q;
this._citem[k]=null;
this._cgen[k]=(this._cgen[k]+1)>>>0;
if(this._cgen[k]===0)this._cgen[k]=1;
const e=this._clivePos[k],t=this._cliveCount-1;
if(e!==t){const a=this._cliveSlots[t];this._cliveSlots[e]=a;this._clivePos[a]=e;}
this._clivePos[k]=-1;
this._cliveCount=t;
}

_freeCoin(k){
this._kstate[k]=0;
const e=this._klivePos[k],t=this._kliveCount-1;
if(e!==t){const a=this._kliveSlots[t];this._kliveSlots[e]=a;this._klivePos[a]=e;}
this._klivePos[k]=-1;
this._kliveCount=t;
}




render(k){
const i=this.ctx;
const W=i.time?i.time.elapsed:0;
if(this._ownTime)this._uTime.value=W;
const g=i.world?i.world.roadSpeed:0;
const l=g*k*z.step;
const c=this.crates.instanceMatrix.array,u=this.coins.instanceMatrix.array;
const s=this._iCrate.array;

let t=0;
for(let i=0;i<this._cliveCount;i++){
const k=this._cliveSlots[i];

if(this._cstate[k]===O){
const c=W-this._copenTime[k];
const a=(c-R)/I;
if(a>=1)continue;

const t=Math.min(1,Math.max(0,c/A))-1;
n[0]=Math.min(1.15,1+t*t*((y+1)*t+y));

const e=Math.min(1,Math.max(0,a));
const N=e<0.5?1:0;
const i=2-2*e;
n[1]=1-(N*4*e*e*e+(1-N)*(1-i*i*i*0.5));
}else{

const N=(W-this._chitTime[k])/D;
n[0]=0;
n[1]=1+T*(1-N)*(N>=0&&N<1?1:0);
}
h[0]=this._cx[k];h[1]=0;h[2]=this._cz[k]+l;h[3]=this._cyaw[k];h[4]=n[1];
E(c,t);
const o=t*4;
s[o]=n[0];
s[o+1]=this._chitTime[k];
s[o+2]=this._chits[k]/e.crate.hitsToOpen;
s[o+3]=0;
t++;
}
this.crates.count=t;
this.crates.visible=t>0;
if(t>0){
v(this.crates.instanceMatrix,t*16);
v(this._iCrate,t*4);
}

let a=0;
const m=W*Math.PI*2*$;
const p=W*Math.PI*2*Z;
for(let i=0;i<this._kliveCount;i++){
const k=this._kliveSlots[i];
const t=this._kstate[k]===w?0:1;
h[0]=this._kx[k];h[1]=this._ky[k]+t*Q*Math.sin(p+this._kphase[k]);h[2]=this._kz[k]+t*l;h[3]=m+this._kphase[k];h[4]=1;
E(u,a);
a++;
}
this.coins.count=a;
this.coins.visible=a>0;
if(a>0)v(this.coins.instanceMatrix,a*16);
}





reset(){
for(let i=this._cliveCount-1;i>=0;i--)this._freeCrate(this._cliveSlots[i]);
for(let i=this._kliveCount-1;i>=0;i--)this._freeCoin(this._kliveSlots[i]);
this._cliveCount=0;
this._kliveCount=0;
for(let k=0;k<l;k++){this._cstate[k]=q;this._clivePos[k]=-1;this._citem[k]=null;}
for(let k=0;k<J;k++){this._kstate[k]=0;this._klivePos[k]=-1;}
this._magnetRadius=j.magnet.baseRadius;
this.crates.count=0;this.crates.visible=false;
this.coins.count=0;this.coins.visible=false;
}

dispose(){
if(!this._inited)return;
this.reset();
const t=this._scene;
if(t){t.remove(this.crates);t.remove(this.coins);}
this.crates.dispose();
this.coins.dispose();
this._crateGeo.dispose();
this._coinGeo.dispose();
this._crateMat.dispose();
this._coinMat.dispose();
if(this._ownDepthMat){this._ownDepthMat.dispose();this._ownDepthMat=null;}
this.crates.customDepthMaterial=undefined;
this._scene=null;
this._inited=false;
}
}
