/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */




































import{
BufferGeometry as E,BufferAttribute as G,InstancedBufferAttribute,Float32BufferAttribute as W,
BoxGeometry as o,SphereGeometry as O,CylinderGeometry as S,PlaneGeometry as s,CircleGeometry as w,IcosahedronGeometry as I,RingGeometry,
MeshStandardMaterial as Y,MeshDepthMaterial,MeshBasicMaterial as B,RGBADepthPacking,
InstancedMesh,Mesh as A,Group,Color,Vector2,Vector3 as P,Vector4,Euler,Quaternion,Matrix4,DynamicDrawUsage as z,AdditiveBlending,
Shape,ExtrudeGeometry,
}from'three';
import{mergeGeometries,mergeVertices}from'three/addons/utils/BufferGeometryUtils.js';
import{Rng as v,hashString as M,clamp as b,smoothstep,warnOnce}from'./util.js';
import{
SQUAD as C,FIRE as K,GATE_RULES,ZOMBIES as g,BOSSES,TROOPS as l,PICKUPS,RENDER,PALETTE as t,DISTRICT_PROPS,
ESCORT as x,
}from'./data.js';






export const PART=Object.freeze({
TORSO:0,LEG_L:1,LEG_R:2,ARM_L:3,ARM_R:4,HEAD:5,RIFLE:6,JAW:7,
});


const n=['position','normal','color','aPart','aPivot'];
const ee=4;
const et=2;
const i=n.length+ee+et;
const ep=16;


const N=Object.freeze({soldier:true,sniper:true,flamer:true,medic:true});
const X=Object.freeze({walker:true,runner:true,crawler:true,brute:true,spitter:true});
const ea=['soldier','sniper','flamer','medic','walker','runner','crawler','brute','spitter','survivor',
'soldierLight'];




const eg=C.death.topple/(C.death.topple+C.death.sink);
const ev=0;

const ey=K.muzzleFlash.ms/1000;

const eb=0.12;
const ew=0.6;

const ek=0.15;


const ex=0.5;
const ej=0.35;

const k=Object.freeze({NONE:0,HELM_DOME:0.125,HELM_BRIM:0.25,EMISSIVE:0.5,SHOULDER:0.75});


const a=[1.0*0.3,0.82*0.3,0.6*0.3];
const eq=2.5;
const ez=0.1;


const eE=0.8;
const eT=0.6;

const y=-1e3;









export const GLSL_BITE='float grBite( float t ) { t = fract( t ); return smoothstep( 0.0, 0.6, t ) - smoothstep( 0.72, 0.84, t ); }';











const eA=`
attribute float aPart;
attribute vec3 aPivot;
attribute vec4 iAnim;
attribute vec4 iState;
uniform float uTime;
uniform float uFreq;
uniform float uLegAmp;
uniform float uArmAmp;
uniform float uArmRest;
uniform float uBobAmp;
uniform float uRecoil;
uniform float uRecoilTime;
uniform float uSinkDepth;
uniform float uToppleFrac;
uniform float uJaw;
uniform vec4 uChomp;
uniform vec3 uDress[ 8 ];
const float GR_TAU = 6.28318530718;
float grWalkT() { return ( uTime * iAnim.y + iAnim.x ) * uFreq * GR_TAU; }
float grAmpK() { return clamp( iAnim.y, 0.0, 1.5 ); }
vec3 grRotX( vec3 v, float c, float s ) { return vec3( v.x, c * v.y - s * v.z, s * v.y + c * v.z ); }
#ifndef GR_RECOIL
${GLSL_BITE}
float grJaw() { return iAnim.y > 0.0 ? mix( grBite( uTime * uChomp.x + iAnim.x ), grBite( uTime * uChomp.y + iAnim.x ), smoothstep( uChomp.z, uChomp.w, instanceMatrix[ 3 ].z ) ) : 0.9; }
vec3 grRoll( vec3 v, float sw ) {
float a = uJaw * ( 1.2 * fract( iAnim.x * 3.1 ) - 0.6 + 0.25 * sw * grAmpK() ), c = cos( a ), s = sin( a );
return vec3( c * v.x - s * v.y, s * v.x + c * v.y, v.z );
}
#else
bool grFlung() { return abs( iAnim.y ) > 1.75; }
vec3 grSpread( vec3 v, float p, float sw ) {
float a = ( 1.0 - 2.0 * mod( p, 2.0 ) ) * ( p > 2.5 ? 2.2 + 0.5 * sw * step( 0.0, iAnim.y ) : 0.5 ), c = cos( a ), s = sin( a );
return vec3( c * v.x - s * v.y, s * v.x + c * v.y, v.z );
}
#endif
float grAngle( float p, float sw ) {
float k = grAmpK();
if ( p < 0.5 ) return 0.0;
if ( p < 1.5 ) return uLegAmp * sw * k;
if ( p < 2.5 ) return - uLegAmp * sw * k;
#ifdef GR_RECOIL
if ( p < 4.5 ) return uArmRest + uArmAmp * 0.5 * sw * k;
if ( p < 5.5 ) return uLegAmp * 0.12 * sin( 2.0 * grWalkT() ) * k;
if ( p < 6.5 ) return uArmAmp * 0.5 * sw * k;
#else
if ( p < 3.5 ) return uArmRest - uArmAmp * sw * k;
if ( p < 4.5 ) return uArmRest + uArmAmp * sw * k;
float head = uLegAmp * 0.12 * sin( 2.0 * grWalkT() ) * k;
return p < 5.5 ? head : head - uJaw * grJaw();
#endif
return 0.0;
}
float grSink() { return uSinkDepth * smoothstep( uToppleFrac, 1.0, iState.x ); }
`;

const eN=`
varying vec4 vGrAnim;
varying vec4 vGrState;
varying float vGrEmis;
varying float vGrPart;
`;


const eR=`
vec3 objectNormal = vec3( normal );
{
float grP = floor( aPart + 0.01 );
float grA = grAngle( grP, sin( grWalkT() ) );
if ( grA != 0.0 ) { float c = cos( grA ); float s = sin( grA ); objectNormal = grRotX( objectNormal, c, s ); }
#ifndef GR_RECOIL
if ( grP > 4.5 ) objectNormal = grRoll( objectNormal, sin( grWalkT() ) );
#else
if ( grP > 0.5 && grP < 4.5 && grFlung() ) objectNormal = grSpread( objectNormal, grP, sin( grWalkT() ) );
#endif
}
#ifdef USE_TANGENT
vec3 objectTangent = vec3( tangent.xyz );
#endif
`;





const eI=`
vec3 transformed = vec3( position );
{
float grP = floor( aPart + 0.01 );
float grT = grWalkT();
float grA = grAngle( grP, sin( grT ) );
#ifdef GR_RECOIL
if ( grFlung() ) {
if ( grP > 5.5 || abs( fract( aPart ) - 0.19 ) < 0.1 && abs( iAnim.y ) < 2.25 ) transformed = aPivot;
if ( grP > 2.5 && grP < 4.5 && distance( transformed - aPivot, grP < 3.5 ? vec3( 0.235, - 0.271, - 0.02 ) : vec3( - 0.085, - 0.075, 0.083 ) ) < 0.085 )
transformed += grP < 3.5 ? vec3( - 0.105, - 0.106, 0.216 ) : vec3( 0.125, 0.019, 0.281 );
}
#endif
if ( grA != 0.0 ) { float c = cos( grA ); float s = sin( grA ); transformed = aPivot + grRotX( transformed - aPivot, c, s ); }
#ifndef GR_RECOIL
if ( grP > 4.5 ) transformed = aPivot + grRoll( transformed - aPivot, sin( grT ) );
#else
if ( grP > 0.5 && grP < 4.5 && grFlung() ) transformed = aPivot + grSpread( transformed - aPivot, grP, sin( grT ) );
#endif
if ( grP < 0.5 || grP > 2.5 ) transformed.y += uBobAmp * abs( sin( grT ) ) * grAmpK();
#ifdef GR_RECOIL
if ( grP > 2.5 && grP < 6.5 && abs( grP - 5.0 ) > 0.5 ) {
float grR = max( 0.0, 1.0 - ( uTime - iAnim.w ) / uRecoilTime );
transformed.z += uRecoil * grR;
}
#endif
#ifdef GR_VARYINGS
vGrAnim = iAnim;
vGrState = iState;
vGrEmis = fract( aPart );
vGrPart = grP;
#ifndef GR_RECOIL
if ( vGrEmis > 0.2 && abs( vGrEmis - 0.5 ) > 0.1 ) vGrState.yzw *= uDress[ int( fract( iAnim.x * 7.3 ) * 4.0 ) + ( vGrEmis < 0.5 ? 4 : 0 ) ];
#endif
#endif
}
#ifdef USE_ALPHAHASH
vPosition = vec3( position );
#endif
`;



const eS=`
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition.y -= grSink();
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`;


const eO=`
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
vec4 worldPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
worldPosition = batchingMatrix * worldPosition;
#endif
#ifdef USE_INSTANCING
worldPosition = instanceMatrix * worldPosition;
#endif
worldPosition.y -= grSink();
worldPosition = modelMatrix * worldPosition;
#endif
`;

const eC=`
varying vec4 vGrAnim;
varying vec4 vGrState;
varying float vGrEmis;
varying float vGrPart;
uniform float uTime;
uniform float uHitFlashInv;
uniform float uHitFlashEmissive;
uniform float uDeathDark;
uniform float uDeathDarkMix;
uniform float uEyeEmissive;
uniform float uHitFlashMix;
uniform vec2 uViewFill;
uniform vec3 uRimColor;
uniform float uRimPower;
uniform float uTopFill;
uniform float uMagnet;
uniform float uArmor;
uniform vec3 uMagnetGlow;
uniform vec3 uArmorGlow;
`;


const eL=`
#if defined( USE_COLOR_ALPHA )
diffuseColor *= vColor;
#elif defined( USE_COLOR )
diffuseColor.rgb *= vColor;
#endif
float grFlash = max( 0.0, 1.0 - ( uTime - vGrAnim.z ) * uHitFlashInv );
diffuseColor.rgb *= vGrState.yzw;
#ifdef GR_RECOIL
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0 ), uHitFlashMix * grFlash );
#endif
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( uDeathDark ), vGrState.x * uDeathDarkMix );
`;






const eD=`
#include <emissivemap_fragment>
float grTag = vGrEmis;
float grAlive = 1.0 - vGrState.x;
totalEmissiveRadiance += diffuseColor.rgb * ( step( 0.4, grTag ) * step( grTag, 0.6 ) ) * uEyeEmissive * grAlive;
#ifdef GR_RECOIL
totalEmissiveRadiance += vec3( grFlash * uHitFlashEmissive );
#else
totalEmissiveRadiance += diffuseColor.rgb * ( grFlash * uHitFlashEmissive );
#endif
#if ! defined( GR_RECOIL ) && NUM_DIR_LIGHTS > 0 && NUM_HEMI_LIGHTS > 0
totalEmissiveRadiance += diffuseColor.rgb * RECIPROCAL_PI * ( uViewFill.x * directionalLights[ 0 ].color + uViewFill.y * hemisphereLights[ 0 ].skyColor ) * saturate( dot( normal, normalize( vViewPosition ) ) );
#endif
#ifdef GR_RECOIL
{
vec3 grV = isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vViewPosition );
float grRim = pow( 1.0 - saturate( dot( normal, grV ) ), uRimPower );
float grTop = abs( vGrAnim.y ) > 1.75 ? 3.5 : saturate( dot( normal, normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) ) );
totalEmissiveRadiance += ( uRimColor * grRim + diffuseColor.rgb * ( uTopFill * grTop ) ) * grAlive;
float grHelm = step( 0.2, grTag ) * step( grTag, 0.3 ) + 0.45 * step( 0.08, grTag ) * step( grTag, 0.18 );
float grPulse = 0.72 + 0.28 * sin( uTime * 9.42478 );
totalEmissiveRadiance += uMagnetGlow * ( uMagnet * grHelm * grPulse * grAlive );
float grSh = step( 0.7, grTag ) * step( grTag, 0.8 );
float grSweep = 0.35 + 0.65 * smoothstep( 0.55, 1.0, sin( uTime * 3.2 + vViewPosition.x * 0.9 - vViewPosition.y * 0.5 ) );
totalEmissiveRadiance += uArmorGlow * ( uArmor * grSh * grSweep * grAlive );
}
#endif
`;





function f(g,i,e,m){
const n='#include <'+i+'>';
if(g.indexOf(n)<0){
if(m)return g;
throw new Error('models: shader chunk <'+i+'> not found (three.js version mismatch?)');
}
return g.replace(n,e);
}


function en(e,i,a){
let m='';
if(i)m+='#define GR_RECOIL\n';
if(a)m+='#define GR_VARYINGS\n'+eN;
let s=m+eA+e;

s=f(s,'beginnormal_vertex',eR,!a);
s=f(s,'begin_vertex',eI,false);
s=f(s,'project_vertex',eS,false);
s=f(s,'worldpos_vertex',eO,!a);
return s;
}


function eU(i,a){
let s=(a?'#define GR_RECOIL\n':'')+eC+i;
s=f(s,'color_fragment',eL,false);
s=f(s,'emissivemap_fragment',eD,false);
return s;
}







const T=Object.freeze({


soldier:{
hipY:0.64,hipHalf:0.068,legW:0.11,legD:0.13,bootH:0.085,bootW:0.125,bootD:0.2,
torsoW:0.28,torsoH:0.4,torsoD:0.18,beltH:0.05,rigH:0.15,
shoulderY:1.0,shoulderHalf:0.165,padW:0.095,padH:0.07,padD:0.15,
armW:0.075,armD:0.085,handS:0.095,
headS:0.19,neckGap:0.04,helmetR:0.128,brimR:0.142,brimH:0.025,
pack:{w:0.22,h:0.27,d:0.11},

elbowR:[0.185,0.82,0.04],handR:[0.08,0.895,-0.04],
elbowL:[-0.1,0.84,-0.14],handL:[0.07,0.92,-0.26],
},
rifle:{
x:0.08,y:0.955,recvL:0.2,recvZ:-0.1,recvH:0.075,recvW:0.05,
stockL:0.1,stockH:0.085,guardL:0.11,guardH:0.06,barrelL:0.07,barrelS:0.026,magH:0.11,
sniperExtra:0.26,scopeL:0.16,scopeS:0.045,
flamerR:0.05,flamerL:0.26,kit:{w:0.2,h:0.15,d:0.1},
},
survivor:{legLen:0.72,legW:0.15,legD:0.17,hipHalf:0.11,torsoW:0.36,torsoH:0.5,torsoD:0.24,
shoulderHalf:0.23,armLen:0.58,armW:0.11,armD:0.12,headW:0.22,headH:0.24,headD:0.24},
props:{
barricade:{w:1.6,baseH:0.3,baseD:0.5,topH:0.5,topD:0.3},
sandbag:{w:0.6,h:0.22,d:0.4},
building:{w:6,h:9,d:6,parapet:0.3,doorW:1.2,doorH:2.4},
tree:{trunkH:2.6,trunkR:0.16,branchL:1.3,branchR:0.06},
rubble:{pieces:7,min:0.25,max:0.8,spread:1.1},
smoke:{w:3,h:8},
lamppost:{h:4.5,r:0.07,armL:0.9,headW:0.5,headH:0.18,headD:0.3},
},
apc:{w:l.apc.width,l:l.apc.length,h:1.0,turretW:1.1,turretH:0.45,gunL:1.4,gunR:0.07,wheelR:0.45,wheelW:0.3},
drone:{bodyW:0.5,bodyH:0.16,bodyD:0.5,armL:0.55,rotorR:0.55,gunL:0.35},




troopExtras:{palletH:0.1,crateW:0.62,palletW:0.7,ringIn:0.42,ringOut:0.6,ringY:0.03,ringOpacity:0.5,sniperRing:1.1,ledEmissive:2.0,discOpacity:0.15,discR:0.5},
rocket:{r:0.09,bodyL:0.5,noseL:0.25,finL:0.14},
crate:{seam:0.06},
coin:{r:0.22,h:0.05,segments:14,rim:0.03},
gate:{footW:0.34,footH:0.08,capH:0.1,braceH:0.16,lampW:0.3,lampH:0.08,chevLen:0.46,chevW:0.09,chevD:0.1,chevRows:[1.3,1.95,2.6],chevAngle:0.6},
tracerThickness:0.04,
shard:{w:0.5,h:0.4,d:0.05},
marker:0.02,
});


const d=new Color();
const _q=new Quaternion();
const eH=new Matrix4();
const e=new P();
const eM=new P(0,1,0);
const eF=new v(M('models.rubble'));
const p=g.common.glob;






function V(m,i,l,x,y,z,e=0,t=0,a=0){
const g=new o(m,i,l);
if(e!==0)g.rotateX(e);
if(t!==0)g.rotateY(t);
if(a!==0)g.rotateZ(a);
g.translate(x,y,z);
return g;
}


function er(a,t,i,n,y=0){
e.set(t[0]-a[0],t[1]-a[1],t[2]-a[2]);
const s=e.length();
const g=new o(i,s+y,n);
e.multiplyScalar(1/s);
_q.setFromUnitVectors(eM,e);
g.applyMatrix4(eH.makeRotationFromQuaternion(_q));
g.translate((a[0]+t[0])/2,(a[1]+t[1])/2,(a[2]+t[2])/2);
return g;
}


function eP(g,x,y,z,e=0,t=0,a=0){
g.translate(-x,-y,-z);
if(e!==0)g.rotateX(e);
if(t!==0)g.rotateY(t);
if(a!==0)g.rotateZ(a);
g.translate(x,y,z);
return g;
}


function F(s,m,i,l,x,y,z,e=0,t=0,a=0,r=false){
const g=new S(s,m,i,l,1,r);
if(e!==0)g.rotateX(e);
if(t!==0)g.rotateY(t);
if(a!==0)g.rotateZ(a);
g.translate(x,y,z);
return g;
}


function L(m,i,l,x,y,z,a=Math.PI){
const g=new O(m,i,l,0,Math.PI*2,0,a);
g.translate(x,y,z);
return g;
}


function J(e,m){
const p=e.attributes.position.array,n=e.attributes.normal.array,t=[],a=[],r=[];
for(let i=0;i<6;i++){
if(!(m&(1<<i)))continue;
const b=t.length/3;
for(let j=i*12;j<i*12+12;j++){t.push(p[j]);a.push(n[j]);}
r.push(b,b+2,b+1,b+2,b+3,b+1);
}
const g=new E();
g.setAttribute('position',new W(t,3));
g.setAttribute('normal',new W(a,3));
g.setIndex(r);
e.dispose();
return g;
}


function R(e,i,a,n,r=false,l=k.NONE){
return{geo:e,part:i,pivot:a,hex:n,emis:r,tag:l};
}


function $(e,k){
d.setHex(e);
return new P(d.r*k,d.g*k,d.b*k);
}


function ei(t,e){
d.setHex(e);
for(let i=0;i<t.length;i+=3){t[i]=d.r;t[i+1]=d.g;t[i+2]=d.b;}
}






export function tagPart(g,y,i,e,r=false,l=k.NONE){
if(g.hasAttribute('uv'))g.deleteAttribute('uv');
if(g.hasAttribute('uv1'))g.deleteAttribute('uv1');
if(!g.hasAttribute('normal'))g.computeVertexNormals();
const n=g.attributes.position.count;
const t=new Float32Array(n*3);
ei(t,e);
const c=new Float32Array(n);
c.fill(y+(r?k.EMISSIVE:l));
const a=new Float32Array(n*3);
const m=i?i[0]:0,x=i?i[1]:0,d=i?i[2]:0;
for(let i=0;i<n;i++){a[i*3]=m;a[i*3+1]=x;a[i*3+2]=d;}
g.setAttribute('color',new W(t,3));
g.setAttribute('aPart',new W(c,1));
g.setAttribute('aPivot',new W(a,3));
return g;
}


function es(g,e){
const n=g.attributes.position.count;
const t=new Float32Array(n*3);
ei(t,e);
g.setAttribute('color',new W(t,3));
return g;
}


function eG(n,e){
const g=n[0];
const a=Object.keys(g.attributes).sort().join(',');
const r=g.index!==null;
for(let i=1;i<n.length;i++){
const g=n[i];
const t=Object.keys(g.attributes).sort().join(',');
if(t!==a)throw new Error('models: attribute mismatch in "'+e+'" part '+i+' ('+t+' vs '+a+')');
if((g.index!==null)!==r)throw new Error('models: index mismatch in "'+e+'" part '+i);
}
}


function H(t,e){
eG(t,e);
const g=mergeGeometries(t,false);
if(!g)throw new Error('models: mergeGeometries failed for "'+e+'"');
for(let i=0;i<t.length;i++)t[i].dispose();
g.computeBoundingBox();
g.computeBoundingSphere();
g.userData.tris=g.index?g.index.count/3:g.attributes.position.count/3;
g.userData.height=g.boundingBox.max.y-g.boundingBox.min.y;
g.name=e;
return g;
}


function eV(n,e){
const t=new Array(n.length);
for(let i=0;i<n.length;i++){
const d=n[i];
t[i]=tagPart(d.geo,d.part,d.pivot,d.hex,d.emis,d.tag||k.NONE);
}
return H(t,e);
}


function j(n,e){
const t=new Array(n.length);
for(let i=0;i<n.length;i++)t[i]=es(n[i].geo,n[i].hex);
return H(t,e);
}









function eY(i){
const d=T.soldier,r=T.rifle;
const l=t.troop;
const b=t.soldier.rifle;
const o=[d.shoulderHalf,d.shoulderY,0];
const c=[];
const a=r.x,y=r.y;
if(i==='medic'){
c.push(R(V(r.kit.w,r.kit.h,r.kit.d,a-0.04,y-0.02,-0.17),PART.RIFLE,o,l.medic));
c.push(R(V(r.kit.w*0.5,0.05,0.012,a-0.04,y-0.02,-0.17-r.kit.d/2-0.004),PART.RIFLE,o,l.medicCross));
c.push(R(V(0.05,r.kit.h*0.6,0.012,a-0.04,y-0.02,-0.17-r.kit.d/2-0.004),PART.RIFLE,o,l.medicCross));
return c;
}
const C=r.recvZ+r.recvL/2;
const z=r.recvZ-r.recvL/2;
c.push(R(V(r.recvW,r.recvH,r.recvL,a,y,r.recvZ),PART.RIFLE,o,b));
c.push(R(V(r.recvW*0.9,r.stockH,r.stockL,a,y-0.012,C+r.stockL/2),PART.RIFLE,o,b));
if(i==='flamer'){
c.push(R(F(r.flamerR,r.flamerR*0.8,r.flamerL,7,a,y+0.005,z-r.flamerL/2,Math.PI/2),PART.RIFLE,o,l.flamerTank));
c.push(R(V(0.035,0.035,0.24,a+0.05,y-0.04,r.recvZ+0.06),PART.RIFLE,o,b));
return c;
}
c.push(R(V(0.04,r.magH,0.055,a,y-r.recvH/2-r.magH/2+0.01,r.recvZ-0.03),PART.RIFLE,o,b));
c.push(R(V(r.recvW+0.008,r.guardH,r.guardL,a,y+0.004,z-r.guardL/2),PART.RIFLE,o,t.soldier.webbing));
const n=i==='sniper'?r.barrelL+r.sniperExtra:r.barrelL;
c.push(R(V(r.barrelS,r.barrelS,n,a,y+0.012,z-r.guardL-n/2),PART.RIFLE,o,b));
if(i==='sniper'){
c.push(R(V(r.scopeS,r.scopeS,r.scopeL,a,y+r.recvH/2+r.scopeS/2+0.01,r.recvZ-0.02),PART.RIFLE,o,b));
}
return c;
}


function eo(i,m){
const r=T.rifle;
const z=r.recvZ-r.recvL/2;
m.x=r.x;
if(i==='flamer'){m.y=r.y+0.005;m.z=z-r.flamerL;return m;}
const n=i==='sniper'?r.barrelL+r.sniperExtra:r.barrelL;
m.y=r.y+0.012;m.z=z-r.guardL-n;
return m;
}


function ec(c,s,i,t,o,e){
const d=T.soldier;
const h=s<0?PART.ARM_L:PART.ARM_R;
const a=[s*d.shoulderHalf,d.shoulderY,0];
const z=-C.limb.uArmRest;
const n=[
{g:er(a,i,d.armW,d.armD,d.armW*0.5),hex:o},
{g:er(i,t,d.armW*0.92,d.armD*0.92),hex:o},
{g:V(d.handS,d.handS,d.handS,t[0],t[1],t[2]),hex:e},
];
for(let i=0;i<n.length;i++){
eP(n[i].g,a[0],a[1],a[2],z);
c.push(R(n[i].g,h,a,n[i].hex));
}
}





function el(i){
const d=T.soldier;
const e=t.soldier;
const l=t.troop;
let b=e.uniform,q=e.uniform,h=e.helmet,m=e.backpack,r=e.webbing,w=true;
if(i==='sniper'){b=l.sniperCoat;q=l.sniperCoat;h=l.sniperCoat;m=e.webbing;}
else if(i==='flamer'){b=l.flamerSuit;q=l.flamerSuit;h=l.flamerSuit;w=false;r=e.boots;}
else if(i==='medic'){b=l.medic;q=e.uniform;h=l.medic;m=l.medic;}
const c=[];
const n=d.hipY;
for(let s=-1;s<=1;s+=2){
const a=s<0?PART.LEG_L:PART.LEG_R;
const i=[s*d.hipHalf,n,0];
c.push(R(V(d.legW,n-d.bootH+0.02,d.legD,s*d.hipHalf,d.bootH+(n-d.bootH)/2-0.01,0),a,i,q));
c.push(R(V(d.bootW,d.bootH,d.bootD,s*d.hipHalf,d.bootH/2,-0.03),a,i,e.boots));
}
const o=[0,n,0];
const y=n+d.torsoH;
c.push(R(V(d.torsoW,d.torsoH,d.torsoD,0,n+d.torsoH/2,0),PART.TORSO,o,b));
c.push(R(V(d.torsoW+0.02,d.rigH,d.torsoD+0.03,0,y-d.rigH/2-0.06,-0.004),PART.TORSO,o,r));
c.push(R(V(d.torsoW+0.02,d.beltH,d.torsoD+0.02,0,n+d.beltH/2+0.01,0),PART.TORSO,o,r));
for(let t=-1;t<=1;t+=2){

c.push(R(V(d.padW,d.padH,d.padD,t*(d.shoulderHalf-0.03),y-d.padH/2+0.02,0),PART.TORSO,o,b,false,k.SHOULDER));
c.push(R(V(0.05,0.02,d.torsoD+0.02,t*0.07,y+0.005,0),PART.TORSO,o,r,false,k.SHOULDER));
}
const a=y-d.pack.h/2-0.04,z=d.torsoD/2+d.pack.d/2-0.01;
if(w)c.push(R(V(d.pack.w,d.pack.h,d.pack.d,0,a,z),PART.TORSO,o,m));
if(i==='soldier'&&e.accent!==undefined){

c.push(R(F(0.048,0.048,d.pack.w+0.03,6,0,a+d.pack.h/2+0.04,z,0,0,Math.PI/2),PART.TORSO,o,e.accent));
}
if(i==='flamer'){

for(let e=-1;e<=1;e+=2){
c.push(R(F(0.065,0.065,0.36,8,e*0.07,y-0.2,d.torsoD/2+0.07),PART.TORSO,o,l.flamerTank));
c.push(R(L(0.065,8,3,e*0.07,y-0.02,d.torsoD/2+0.07,Math.PI/2),PART.TORSO,o,l.flamerTank));
}
c.push(R(V(0.24,0.045,0.05,0,y-0.33,d.torsoD/2+0.07),PART.TORSO,o,e.rifle));
}
const v=[0,y,0];
const s=y+d.neckGap+d.headS/2;
c.push(R(V(d.headS,d.headS,d.headS,0,s,0),PART.HEAD,v,e.skin));
c.push(R(L(d.helmetR,8,3,0,s+0.02,0.005,Math.PI/2),PART.HEAD,v,h,false,k.HELM_DOME));
c.push(R(F(d.brimR,d.brimR,d.brimH,8,0,s+0.02,0.005),PART.HEAD,v,h,false,k.HELM_BRIM));
if(i==='soldier'){
for(const[x,a,i,l]of[[-0.045,-0.02,0.035,0.05],[0.045,-0.02,0.035,0.05],[0,-0.069,0.07,0.032]]){
c.push(R(J(V(i,l,0.01,x,s+a,-d.headS/2),32),PART.HEAD,v,e.rifle));
}
}
const g=i==='medic'?l.medic:b;
ec(c,1,d.elbowR,d.handR,g,e.skin);
ec(c,-1,d.elbowL,d.handL,g,e.skin);
const p=eY(i);
for(let i=0;i<p.length;i++)c.push(p[i]);
return c;
}






function eB(){
const d=T.soldier;
const t=(e,F)=>{
e.computeBoundingBox();
const g=F(e.boundingBox.getCenter(new P()),e.boundingBox.getSize(new P()));
e.dispose();
return g;
};

const i=(g)=>{
const p=g.attributes.position;
for(let i=0;i<p.count;i++)if(p.getY(i)>d.hipY/2)p.setY(i,p.getY(i)+0.085);
return J(g,51);
};
const o=(g)=>t(g,(c,d)=>new S(d.z/2,d.z/2,d.x,3,1,false,-Math.PI/3,Math.PI)
.rotateZ(Math.PI/2).translate(c.x,c.y,c.z));
const r=(g)=>t(g,(c,i)=>{
const g=L(d.helmetR,8,2,0,0,0,Math.PI/2),p=g.attributes.position;
for(let i=9;i<18;i++)p.setXYZ(i,p.getX(i)*1.03,p.getY(i)*1.03,p.getZ(i)*1.03);
return g.translate(c.x,c.y-i.y/2,c.z);
});
const l=(g)=>t(g,(c)=>{
const g=F(d.brimR-0.02,d.brimR,d.brimH,8,c.x,c.y,c.z,0,0,0,true);
for(let i=0;i<9;i++)g.attributes.normal.setXYZ(i,0,1,0);
return g;
});

const n=[
i,54,i,53,
55,55,55,
54,4,53,4,
23,o,
55,r,l,0,0,0,
43,16,0,58,50,4,
5,0,0,5,4,
];
const c=el('soldier'),m=[];
if(c.length!==n.length)throw new Error('models: lightSoldierParts lists '+n.length+' parts, soldierParts has '+c.length);
for(let i=0;i<c.length;i++){
const g=c[i],e=n[i];
if(e===0){g.geo.dispose();continue;}
g.geo=typeof e==='function'?e(g.geo):J(g.geo,e);
m.push(g);
}
return m;
}















export const ZOMBIE_COLORS=['skin','cloth','pants','pale','eyes','hair','bone','flesh','mouth','goo','glow'];
const ed={

walker:{top:160,at:[[0,0,0],[-10,64,3],[10,64,3],[-20,109,-13,-0.5,0,-0.12],[21,107,-15,0.12,0,0.1],[2,116,-19,0.06,0.12,-0.08],[0,0,0],[0,5,-3]],rows:[

[701,2,4,0,0,5,0,9,10,-2,-28,-3,8,9,-2,-50,1,9,10],
[501,8,4,128,-2,-50,6,7,8,-2,-58,-2,8,6,-2,-59,-13,8,5],
[102,2,4,0,0,5,0,9,10,2,-27,-4,10,10],
[302,0,4,0,0,4,0,6,6,1,-56,2,5,5],
[102,0,4,128,1,-58,6,5,5,2,-61,-14,8,3],
[2,2,14,14,5,-25,-13,4,1,6,-38,-12,0,0,-8,0,0],

[300,1,4,192,0,60,4,15,10,1,99,-8,20,13,2,114,-15,13,9],
[100,1,4,13,5,64,12.6,9,0.6,8,42,14,0,0],
[0,1,24,14,-10,62,-7,5,1,-12,50,-7,0,0,10,0,0],
[100,7,4,0,-4,87,-18.4,8,8],
[0,6,24,34,-12,94,-17,1.5,1.5,4,92,-21,1.5,1.5,0,-6,1],

[103,1,4,64,0,5,0,8,8,-2,-17,0,7,8],
[703,0,4,64,0,4,0,5,5,-3,-34,1,4,4,-2,-50,-3,4,4],
[103,0,4,128,-2,-48,-3,4,3,-2,-58,-6,6,3],
[3,6,13,0,-6,-57,-6,1.6,1.6,-7,-67,-10,0,0,7,0,0],

[704,0,4,64,0,5,0,7,7,3,-33,3,5,5,2,-64,-3,5,5],
[104,0,4,128,2,-62,-3,6,4,2,-75,-7,8,3],
[104,6,23,0,-4,-74,-7,1.8,1.8,-5,-88,-12,0,0,6,0,0],

[305,0,4,128,0,0,-3,12,9,0,13,-6,15.5,13,0,27,-6,13,10],
[305,5,6,0,0,16,-2,17.5,19,1,37,3,12,0],
[105,5,13,0,-8,32,2,5,5,-16,43,0,0,0,13,3,3],
[105,0,4,2,-14,22,-17,3,3,14,24,-17,3,3],
[5,8,4,0,-7,16,-19.4,6,5],[5,8,4,0,7,17,-19.4,5,4],
[305,4,4,0,-7,16,-20,4.4,4],[305,4,4,0,7,17,-20,3.2,3],
[5,8,14,0,-6,15,-20.6,1.3,1.3,12.5,2,0],
[105,0,4,0,14,15,-1,3,4,24,20,3,0,0],
[105,8,4,0,0,3,-16,11,4],

[307,3,4,128,0,-4,3,13,5,0,-5,-19,15,5],
[107,6,14,2,-11,0,-17,2.6,1.6,-11,9,-18,1,1,13,0,0],[7,6,14,2,-4,0,-17,2.4,1.6,-4,6,-17,1,1,13,0,0],
[7,9,3,0,9,-8,-18,2,2,9,-20,-18,0,0],
]},

runner:{top:141,at:[[0,0,0],[-9,78,12],[9,78,12],[-15,108,-22],[15,108,-22],[0,112,-32,0.1,0,0.08],[0,0,0],[0,-4,-4]],rows:[

[111,2,4,0,0,4,0,8,10,-2,-26,-12,8,9],
[111,0,4,0,-2,-22,-11,4,5,-2,-50,9,4,4,-2,-72,-1,4,4],
[1011,0,3,0,0,4,0,7,9,-2,-75,0,4,4],
[11,0,4,128,-2,-73,3,4,4,-2,-76,-18,7,2],

[300,0,4,64,0,72,16,11,9,0,102,-9,13,10],
[300,1,4,128,0,98,-4,15,11,0,110,-20,19,13,0,114,-36,13,10],
[100,1,4,13,-4,108,1.5,11,0.6,-6,82,23,0,0],[100,1,4,13,10,108,1.5,5,0.6,11,95,12,0,0],
[100,3,33,0,0,84,16,3.4,5,0,89,38,0,0,0,11,-11],

[113,1,4,0,2,2,-2,7,7,-8,-4,8,6,6],
[713,0,4,0,-6,-3,6,4,4,-20,-8,24,4,4,-26,-30,40,4,3],
[113,0,4,128,-26,-28,38,4,3,-28,-38,48,6,3],
[13,6,23,0,-32,-37,47,1.7,1.7,-35,-53,59,0,0,4,0,0],

[305,1,6,162,1,20,19,6,0,0,14,4,14,12,0,7,-13,15,15],
[105,6,3,0,1,22,9,3.4,4.5,2,26,33,0,0],
[305,0,4,128,0,6,-10,12,12,0,4,-20,11,10],
[315,4,4,0,6,8,-20.6,4.4,3.6],
[115,0,4,2,12,16,-19,2.4,2.4,0,10,-22,2.4,2.4],
[105,3,4,160,0,0,-16,9,5,0,-3,-36,6,4],
[15,6,3,0,4,-5,-33,1.6,1.6,4,-13,-34,0,0],

[107,3,4,128,0,-5,0,8,3,0,-8,-29,7,3],
[107,8,4,47,0,-2,-4,6,3,0,-5,-28,5,3],
[7,6,23,0,-5,-6,-27,1.8,1.8,-5,2,-28,0,0,5,0,0],
]},

crawler:{top:66,at:[[0,0,0],[0,24,24],[0,0,0],[-14,37,-10],[14,37,-10],[0,38,-18,0.05,0,0.08],[0,0,0],[0,-4,-2]],rows:[
[300,1,4,0,0,34,-20,15,11,0,37,0,18,12,0,27,22,14,10],
[301,0,4,0,0,4,-6,11,8,0,-9,18,8,6],[301,2,4,128,0,-6,12,10,8,0,-15,38,6,6],
[101,6,4,0,0,-14,36,2.6,2.6,0,-13,50,1.6,1.6],
[100,6,34,0,0,46,-8,3,4,0,58,-4,0,0,0,-3,12],

[313,1,4,64,2,-4,0,10,9,-14,21,1,10,8],
[713,0,4,0,-12,18,1,9,7,-23,15,0,9,7,-23,-24,-6,7,8],
[113,0,4,128,-23,-25,0,8,6,-24,-32,-16,10,5],
[13,6,23,0,-31,-32,-15,2,2,-32,-36,-27,0,0,7,0,0],

[305,0,4,128,0,6,4,13,10,0,9,-12,17,11,0,5,-24,15,7],
[105,0,4,2,-15,13,-23,2.6,2.6,15,14,-23,2.6,2.6],
[305,4,4,0,-8,7,-25,4.4,3.4],[305,4,4,0,8,8,-25,3.2,2.7],[5,8,14,0,-7,6,-25.6,1.3,1.3,14,1,0],
[105,8,4,12,0,0,4,14,5,0,-1,-22,13,4],

[307,3,4,128,0,-8,4,16,4,0,-9,-30,19,5],
[107,7,4,47,0,-4,0,10,3,0,-4,-25,12,3],
[117,6,4,2,15,-5,-27,2.8,2,15,7,-28,0.4,0.4],[117,6,14,2,3,-5,-28,2.4,2,3,4,-29,0.6,0.6,6,0,0],
[7,9,3,0,-8,-12,-29,2,2,-8,-22,-29,0,0],
]},

brute:{top:280,at:[[0,0,0],[-27,88,8],[27,88,8],[-68,206,-6,-0.35,0,-0.1],[68,212,-8,-0.3,0,0.08],[-4,214,-36,0.1,0,0.1],[0,0,0],[0,2,-2]],rows:[
[11,2,4,0,0,8,0,23,23,-3,-44,-7,20,21],
[311,0,4,0,0,4,0,15,16,-4,-72,4,14,15],
[111,0,4,128,-4,-76,14,16,12,-5,-81,-24,23,7],
[11,6,23,0,-16,-82,-23,3,3,-17,-87,-37,0,0,11,0,0],
[11,2,14,14,8,-40,-29,8,1,10,-60,-26,0,0,-16,0,0],


[500,0,8,192,0,98,2,42,36,0,132,-8,54,44,0,176,-2,66,42,0,214,8,66,34,0,238,18,36,20],
[1000,0,4,0,0,98,2,42,36,0,176,-2,66,42,0,238,14,42,0],
[0,7,4,2,-18,150,-48,3,3,-2,132,-51,3,3,12,110,-41,2,2],
[0,6,24,2,-20,138,-51,1.6,1.6,-6,148,-51,1.6,1.6,10,-13,4],
[100,7,4,130,28,180,-30,30,26,26,178,-46,24,18],

[103,0,4,64,6,26,4,14,16,-6,8,0,26,25,-10,-22,0,20,20],
[503,0,4,0,-8,-16,0,15,15,-14,-58,2,17,17,-14,-92,-6,13,13],
[103,0,4,128,-14,-88,-6,15,12,-14,-112,-14,20,10],
[1003,0,3,64,0,18,0,22,22,-14,-110,-12,16,12],
[3,6,23,0,-28,-110,-13,4,4,-32,-135,-25,0,0,14,0,0],

[104,7,4,64,-8,34,6,18,20,8,14,0,34,33,14,-24,0,28,28],
[504,0,4,0,12,-18,0,20,20,18,-56,2,26,26,18,-92,-4,24,24],
[104,3,4,128,18,-86,-4,29,25,16,-108,-12,34,31,14,-138,-16,29,26],
[1004,7,3,64,0,28,2,27,27,14,-24,0,29,29],[1004,0,3,0,14,-20,0,21,21,16,-134,-14,32,28],
[104,6,23,0,4,40,4,6,7,7,68,10,0,0,15,-12,-2],

[305,0,4,130,0,-4,2,15,15,0,12,-4,17,17,0,26,2,12,12],
[105,0,4,2,-17,18,-19,4,4,17,18,-19,4,4],
[315,4,4,0,7.5,10,-23.4,4.6,3],
[105,8,4,0,0,-1,-22,14,6],
[307,3,4,128,0,-8,4,19,7,0,-10,-26,22,8],
[117,6,4,2,16,-4,-22,4,4,19,18,-25,0,0],[7,6,14,2,-6,-4,-24,3,2,-5,4,-25,2,1,11,0,0],
[7,9,3,0,-10,-15,-25,3,3,-10,-36,-25,0,0],
]},

spitter:{top:160,at:[[0,0,0],[-13,58,4],[13,58,4],[-24,104,-6,0,0,-0.3],[24,104,-6,0,0,0.3],[0,124,-12,0,0,-0.06],[0,0,0],[0,8,-14]],rows:[
[711,2,4,0,0,6,0,8,8,-6,-26,-6,6,6,-2,-49,3,6,6],
[11,0,4,128,-2,-50,7,5,6,-4,-55,-19,12,3],

[100,1000,8,64,0,46,0,12,12,0,58,-4,28,28,0,80,-8,36,35,0,102,-4,28,27,0,116,0,16,14],
[1000,0,4,0,0,50,-2,14,14,0,62,-6,32,31,0,94,-6,31,30,0,118,0,15,12],[1000,10,4,0,0,80,-38,17,17],

[100,1000,6,2,0,98,-20,8,6,0,110,-26,19,14,0,126,-22,14,10],

[10,0,4,0,17,108,6,10,10,22,119,12,7,7],[10,10,4,128,21,118,11,6,6,24,124,14,3,3],
[910,10,4,0,17,108,6,10,10,24,126,14,0,0],


[513,0,4,128,0,3,0,5,5,-6,-22,2,4,4,0,-44,-4,4,3],
[13,0,4,128,0,-43,-4,4,3,1,-53,-6,5,2],
[13,6,13,0,-3,-52,-6,1.5,1.5,-5,-61,-9,0,0,7,0,0],

[305,0,8,128,0,-4,0,13,11,0,7,-4,22,16,0,20,0,15,13,0,27,3,8,8],
[315,0,4,130,9,16,-6,7,7,11,34,-8,6.5,6.5],
[315,4,4,0,11,28,-15.4,4.6,4.4],[15,8,4,0,10,27,-16,1.6,2.4],

[107,3,6,0,0,0,0,8,7,0,-1,-14,6,5],[107,8,6,0,0,-1,-13,5,4],
[7,9,3,0,0,-5,-12,3,2,0,-25,-14,0,0],
]},
};





export function zombieFaces(e,a=0){
const{top:i,at:d,rows:n}=ed[e],m=[],z=g[e].height/i,V=(t,e)=>new P().fromArray(t,e);
const c=d.map((t)=>new Matrix4().makeRotationFromEuler(new Euler(t[3],t[4],t[5])).setPosition(...t));
c[PART.JAW].premultiply(c[PART.HEAD]);
for(const[x,y,i,N,...F]of n){
const C=x%10,e=x/100|0,p=C>0&&C<5,r=i/10|0,g=V(r?F.splice(-3):[0,0,0]),b=F.length/5-1;
if(a?!(e&a):e&8)continue;
const n=Math.min(i%10,a>1?(p?3:4):a?6:9),M=n===3?1.3:1/Math.cos(Math.PI/n),k=a&&e&(a>1?1:4)?2:1;
for(let j=0;j<=r;j++)for(let s=1;s>=(x%100>9?-1:1);s-=2){
const i=s<0&&p?C+1:C,u=c[i],o=V([0,0,0]).setFromMatrixPosition(u).multiplyScalar(z),t=[],r=[];
for(let i=0;i<=b;i=i<b?Math.min(i+k,b):b+1)t.push(V(F,i*5).addScaledVector(g,j+j*i*0.2).setX((F[i*5]+g.x*(j+j*i*0.2))*s));
const a=t.length-1,d=(i)=>(i<0||i>=a?V([0,0,0]):t[i+1].clone().sub(t[i]).normalize());
let e=V(a&&Math.abs(d(0).x)>0.8?[0,0,1]:[1,0,0]);
t.forEach((c,i)=>{
const o=Math.min(i*k,b)*5+3,g=a?d(i-1).add(d(i)).normalize():V([0,0,-1]);
e=i?e.addScaledVector(g,-e.dot(g)).normalize():g.clone().cross(e).normalize();
const s=e.clone().cross(g);
c.t=g;r[i]=[];
for(let j=0;j<n;j++){const a=(j+0.5)/n*2*Math.PI;r[i].push(c.clone().addScaledVector(s,Math.cos(a)*M*F[o]).addScaledVector(e,Math.sin(a)*M*F[o+1]));}
});
const v=(t,n)=>{
const e=t[2].clone().sub(t[0]).cross((t[3]||t[0]).clone().sub(t[1]));
if(e.dot(n)<0){e.negate();t.reverse();}
const d=e.normalize(),g=d.toArray().map(Math.abs),r=g.indexOf(Math.max(...g)),a=r>1&&d.z<0;
if(N&(a?1:r>1?2:r?(d.y>0?16:32):d.x*s<0?4:8))return;
m.push({v:t.map((t)=>t.clone().applyMatrix4(u).multiplyScalar(z)),n:d.transformDirection(u),part:i,pivot:o,c:a&&y>99?y/100:y%100});
};
const W=(e,z)=>{for(let i=1,a=r[e];i<n-1;i+=2)v([a[0],a[i],a[i+1],a[i+2]].filter((t)=>t),t[e].t.clone().multiplyScalar(z));};
for(let i=0;i<a;i++)for(let j=0;j<n;j++){
const o=(j+1)%n,a=[];
for(const m of[r[i][j],r[i][o],r[i+1][o],r[i+1][j]])if(!a.some((t)=>t.distanceToSquared(m)<1e-6))a.push(m);
if(a[2])v(a,a[0].clone().add(a[2]).sub(t[i]).sub(t[i+1]));
}
if(N&64)W(0,-1);
if(N&128||!a)W(a,1);
}
}
return m;
}


function eW(e){
const c={...t.zombie,...t.zombie[e]},a={eyes:k.EMISSIVE,glow:k.EMISSIVE,cloth:k.SHOULDER,hair:k.HELM_BRIM};
const n={position:[],normal:[],color:[],aPart:[],aPivot:[]},r=[];
for(const g of zombieFaces(e)){
const i=ZOMBIE_COLORS[g.c],b=n.aPart.length;
d.setHex(c[i]);
for(const m of g.v){
const e=n.aPart.push(g.part+(a[i]||0))*3-3;
m.toArray(n.position,e);g.n.toArray(n.normal,e);d.toArray(n.color,e);g.pivot.toArray(n.aPivot,e);
}
r.push(b,b+1,b+2);if(g.v[3])r.push(b,b+2,b+3);
}
const g=new E();
for(const e in n)g.setAttribute(e,new W(n[e],e==='aPart'?1:3));
g.setIndex(r);
return H([g],e);
}


function eK(e){
if(N[e])return el(e);
if(e==='survivor')return eX();
if(e==='soldierLight')return eB();
throw new Error('models: unknown character class "'+e+'"');
}














function eJ(){
const r=GATE_RULES.frame;
const d=T.gate;
const k=r.barW/2-r.postW/2;
const y=r.postH+r.postW/2;
const e=Math.sin(d.chevAngle)*d.chevLen*0.45;
const a=Math.cos(d.chevAngle)*d.chevLen*0.45;
const z=r.postW/2+d.chevD/2;
const t=[];
for(let s=-1;s<=1;s+=2){
t.push(V(r.postW,r.postH,r.postW,s*k,r.postH/2,0));
t.push(V(d.footW,d.footH,d.footW,s*k,d.footH/2,0));
t.push(V(r.postW*1.5,d.capH,r.postW*1.5,s*k,y+r.postW/2+d.capH/2,0));
const i=s*(k-r.postW/2-d.braceH*0.35);
t.push(V(d.braceH*1.2,r.postW*0.5,r.postW*0.7,i,r.postH-d.braceH*0.35,0,0,0,s*Math.PI/4));
for(let i=0;i<d.chevRows.length;i++){
const n=d.chevRows[i]-e;
t.push(V(d.chevLen,d.chevW,d.chevD,s*k-a,n,z,0,0,d.chevAngle));
t.push(V(d.chevLen,d.chevW,d.chevD,s*k+a,n,z,0,0,-d.chevAngle));
}
}
t.push(V(r.barW,r.postW+0.02,r.postW+0.02,0,y,0));
for(let s=-1;s<=1;s+=2){
t.push(V(d.lampW,d.lampH,r.postW*0.8,s*r.barW*0.18,y+r.postW/2+d.lampH/2,0));
}
return H(t,'gateFrame');
}


function eQ(){
const a=PICKUPS.crate.size;
const i=T.crate.seam;
const y=a/2;
const C=t.props.sandbag[1];
const o=t.ui.primary;
const r=[{geo:V(a-0.02,a-0.02,a-0.02,0,y,0),hex:C}];
for(let t=-1;t<=1;t+=2){
for(let j=-1;j<=1;j+=2){
r.push({geo:V(i,a,i,t*y,y,j*y),hex:o});
r.push({geo:V(a,i,i,0,y+t*y,j*y),hex:o});
r.push({geo:V(i,i,a,t*y,y+j*y,0),hex:o});
}
}
r.push({geo:V(a*0.5,0.02,a*0.5,0,a+0.005,0),hex:o});
return j(r,'crate');
}


function eZ(){
const d=T.coin;
const r=[
new S(d.r,d.r,d.h,d.segments),
new S(d.r-d.rim*2,d.r-d.rim*2,d.h+d.rim,d.segments),
];
const g=H(r,'coin');
g.rotateX(Math.PI/2);
g.computeBoundingBox();
g.computeBoundingSphere();
return g;
}


function e$(){
const d=T.rocket;
const r=[
{geo:F(d.r,d.r,d.bodyL,8,0,0,0,Math.PI/2),hex:t.props.barricade},
{geo:F(0.001,d.r,d.noseL,8,0,0,-d.bodyL/2-d.noseL/2,-Math.PI/2),hex:t.fx.rocket},
{geo:F(d.r*0.6,d.r*0.8,0.08,8,0,0,d.bodyL/2+0.04,Math.PI/2),hex:t.soldier.rifle},
];
for(let i=0;i<3;i++){
const a=(i/3)*Math.PI*2;
const g=V(0.02,d.finL,d.finL,0,d.r+d.finL/2-0.01,d.bodyL/2-d.finL/2);
g.rotateZ(a);
r.push({geo:g,hex:t.soldier.rifle});
}
return j(r,'rocket');
}


function e_(){
const d=T.props.barricade;
const C=t.props;
const r=[
{geo:V(d.w,d.baseH,d.baseD,0,d.baseH/2,0),hex:C.barricade},
{geo:V(d.w,d.topH,d.topD,0,d.baseH+d.topH/2,0),hex:C.barricade},
{geo:V(d.w*1.02,0.06,d.topD+0.02,0,d.baseH+d.topH-0.03,0),hex:C.barricade},
];
const n=5;
for(let i=0;i<n;i++){
const t=-d.w/2+(i+0.5)*(d.w/n);
const o=(i%2===0)?C.barricadeRed:C.barricadeWhite;
r.push({geo:V(d.w/n-0.04,d.topH*0.6,0.02,t,d.baseH+d.topH*0.45,-d.topD/2-0.01,0,0,0.35),hex:o});
r.push({geo:V(d.w/n-0.04,d.topH*0.6,0.02,t,d.baseH+d.topH*0.45,d.topD/2+0.01,0,0,-0.35),hex:o});
}
return j(r,'barricade');
}





function te(i){
const a=q(t.fx.acid,p.glow),g=eu(new I(i*(1+p.edge),2)),e=new w(i*0.27,9).translate(0,0,i*1.02).lookAt(new P(-0.34,0.75,0.57));
g.index.array.reverse();
return Q([{geo:g,hex:t.goo.dark},{geo:e,rgb:[3,3.2,2.2]},{
geo:new I(i,2),fn:(x,l,n)=>{
const m=(l*0.76-x*0.55-n*0.34)/i,k=0.3+0.7*smoothstep(-0.9,0.2,m)+0.15*smoothstep(0.15,0.95,m);
return[(a[0]+0.12)*k,a[1]*k,a[2]*k];
},
}],'glob');
}


export const BALL_AT=new Float64Array(7);

export function writeBall(s,o){
const n=BALL_AT[3],t=BALL_AT[4],r=BALL_AT[5],e=n*n+t*t+r*r,g=1+Math.min(p.stretch*Math.sqrt(e),p.longest),a=BALL_AT[6]/Math.sqrt(g),i=(BALL_AT[6]*g-a)/e;
s[o]=a+i*n*n;s[o+5]=a+i*t*t;s[o+10]=a+i*r*r;
s[o+1]=s[o+4]=i*n*t;s[o+2]=s[o+8]=i*n*r;s[o+6]=s[o+9]=i*t*r;
s[o+12]=BALL_AT[0];s[o+13]=BALL_AT[1];s[o+14]=BALL_AT[2];
}


function tt(){
const d=T.props.sandbag;
const C=t.props.sandbag;
const r=[];
const c=[3,2,1];
let k=0;
for(let j=0;j<c.length;j++){
const n=c[j];
for(let i=0;i<n;i++){
const a=(i-(n-1)/2)*(d.w*0.95);
r.push({geo:V(d.w,d.h,d.d,a,d.h/2+j*d.h*0.92,(j%2)*0.05,0,(j%2?-1:1)*0.06*(i-(n-1)/2),0),hex:C[k++%2]});
}
}
return j(r,'sandbags');
}





function eh(i,s,e){
const C=t.props,r=[];

const _=(o,m,i,l,x,y,z,t,a,n)=>{
const g=J(V(m,i,l,0,0,0),t),p=g.attributes.position;
for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setXYZ(i,p.getX(i)*a,p.getY(i),p.getZ(i)*n);
r.push({geo:g.translate(x,y,z),hex:o});
};
_(i,1.8,0.6,4.2,0,0.66,0,63,0.94,0.96);
_(i,1.6,0.56,2.3,0,1.22,-0.25,63,0.8,0.66);
_(C.glass,1.56,0.36,1.86,0,1.22,-0.25,3,0.87,0.73);
_(i,1.58,0.36,0.12,0,1.22,-0.25,3,0.87,1);
_(C.glass,1.3,0.36,2.18,0,1.22,-0.25,48,0.84,0.77);
_(s,1.92,0.18,4.5,0,0.52,0,63,1,1);
for(let s=-1;s<2;s+=2){
_(t.troop.apcLight,0.4,0.22,0.02,s*0.56,0.78,2.08,16,1,1);
_(C.barricadeRed,0.3,0.14,0.02,s*0.6,0.78,-2.08,32,1,1);
_(s<0?C.barricadeRed:C.car[1],0.44,0.15,0.3,s*0.22,1.56,-0.3,s<0?54:53,0.9,0.7);
for(let z=-1.3;z<2;z+=2.6)r.push({geo:F(0.28,0.44,0.34,8,s*0.84,0.44,z,0,0,-s*Math.PI/2).deleteAttribute('uv'),hex:C.tyre});
}
if(e){
_(C.car[2],0.9,0.06,3.4,0,0.32,0,8,1,1);
for(let z=-1.3;z<2;z+=2.6)_(C.barricade,1.4,0.16,0.18,0,0.29,z,56,1,1);
_(C.barricade,0.13,0.12,2.9,0.26,0.26,-0.75,43,1,1);
_(C.rust,0.44,0.18,0.85,0.26,0.24,-0.35,59,1,1);
}
const g=j(r,'car'),{position:p,normal:d,color:n}=g.attributes,m=e?0.06:0.12;
for(let i=0;i<p.count;i++){
if(Math.abs(p.getX(i))>1&&Math.abs(d.getX(i))>0.99)n.setXYZ(i,0.8,0.8,0.7);
if(d.getY(i)<-0.99&&p.getY(i)>0.3)n.setXYZ(i,m,m,m);
}
return g;
}


function ta(){
const d=T.props.building;
const C=t.props;
const r=[
{geo:V(d.w,d.h,d.d,0,d.h/2,0),hex:C.building},
{geo:V(d.w+0.3,d.parapet,d.d+0.3,0,d.h+d.parapet/2,0),hex:C.building},
{geo:V(d.doorW,d.doorH,0.2,0,d.doorH/2,d.d/2),hex:C.window},
{geo:V(d.w*0.4,0.4,0.3,-d.w*0.2,d.h-0.2,-d.d/2),hex:C.rust},
];
return j(r,'building');
}


function tn(){
const d=T.props.tree;
const o=t.props.tree;
const r=[{geo:F(d.trunkR*0.6,d.trunkR,d.trunkH,6,0,d.trunkH/2,0),hex:o}];
const n=[0.5,2.6,4.4];
for(let i=0;i<3;i++){
const a=0.55+i*0.12;
const y=d.trunkH*(0.55+i*0.15);
const g=F(d.branchR*0.4,d.branchR,d.branchL,5,0,d.branchL/2,0);
g.rotateZ(a);
g.rotateY(n[i]);
g.translate(0,y,0);
r.push({geo:g,hex:o});
}
return j(r,'tree');
}


function tr(){
const d=T.props.rubble;
const C=t.props;
const a=eF;
const r=[];
for(let i=0;i<d.pieces;i++){
const s=a.range(d.min,d.max),h=a.range(d.min*0.6,d.max*0.6),x=a.range(d.min,d.max);
const n=a.range(-d.spread,d.spread),l=a.range(-d.spread,d.spread);
r.push({geo:V(s,h,x,n,h*0.4,l,a.range(-0.3,0.3),a.range(0,Math.PI),a.range(-0.3,0.3)),hex:(i%3===0)?t.road.asphalt:C.building});
}
return j(r,'rubble');
}


function ti(){
const d=T.props.lamppost;
const C=t.props;
const r=[
{geo:F(d.r*0.8,d.r,d.h,6,0,d.h/2,0),hex:t.road.curb},
{geo:F(d.r*1.6,d.r*1.8,0.3,6,0,0.15,0),hex:t.road.curb},
{geo:V(d.armL,0.08,0.08,-d.armL/2+0.05,d.h-0.04,0),hex:t.road.curb},
{geo:V(d.headW,d.headH,d.headD,-d.armL+0.1,d.h-0.13,0),hex:t.road.curb},
{geo:V(d.headW*0.8,0.03,d.headD*0.8,-d.armL+0.1,d.h-0.23,0),hex:C.windowLit},
];
return j(r,'lamppost');
}







function ts(){
const d=T.apc;
const k=t.troop;
const C=t.soldier;
const s=d.wheelR-0.1;
const i=d.w*0.76,y=d.l*0.8,z=0.1;
const l=z+y/2,a=s+d.h;
const v=d.w/2-d.wheelW/2;
const o=C.boots;
const r=[
{geo:V(i,d.h,y,0,s+d.h/2,z),hex:k.apc},
{geo:V(i,d.h*0.7,d.l*0.25,0,s+d.h*0.42,-d.l*0.42,0.5),hex:k.apc},
{geo:V(i+0.02,0.1,d.l*0.2,0,s+d.h*0.62,-d.l*0.44,0.5),hex:o},
{geo:V(d.turretW,d.turretH,d.turretW*0.9,0,a+d.turretH/2,0.2),hex:k.apc},
{geo:V(d.turretW+0.06,0.05,d.turretW*0.9+0.06,0,a+d.turretH,0.2),hex:o},
{geo:F(0.2,0.2,0.08,10,0.18,a+d.turretH+0.05,0.32),hex:C.webbing},
{geo:F(d.gunR,d.gunR,d.gunL,8,0,a+d.turretH*0.6,0.2-d.turretW*0.45-d.gunL/2,Math.PI/2),hex:C.rifle},
{geo:F(d.gunR*1.8,d.gunR*1.8,0.25,8,0,a+d.turretH*0.6,0.2-d.turretW*0.45-0.1,Math.PI/2),hex:C.rifle},
{geo:V(0.06,0.9,0.06,-i*0.4,a+0.45,l-0.25),hex:C.rifle},
{geo:V(0.9,0.03,0.62,0,a+0.015,l-0.62),hex:t.ui.primary},
{geo:V(0.42,0.05,0.42,-0.42,a+0.025,-0.55),hex:C.webbing},
{geo:V(0.36,0.05,0.36,0.45,a+0.025,l-0.62),hex:C.webbing},

{geo:V(i*0.62,d.h*0.8,0.05,0,s+d.h*0.45,l+0.02),hex:C.webbing},
{geo:V(0.03,d.h*0.8,0.07,0,s+d.h*0.45,l+0.03),hex:o},
{geo:V(0.12,0.04,0.06,-0.14,s+d.h*0.45,l+0.06),hex:C.rifle},
{geo:V(0.12,0.04,0.06,0.14,s+d.h*0.45,l+0.06),hex:C.rifle},
{geo:V(0.12,0.1,0.04,-i*0.42,s+d.h*0.8,l+0.02),hex:t.props.barricadeRed},
{geo:V(0.12,0.1,0.04,i*0.42,s+d.h*0.8,l+0.02),hex:t.props.barricadeRed},
{geo:V(0.16,0.36,0.1,-i*0.42,s+d.h*0.3,l+0.06),hex:t.props.rust},
{geo:V(0.16,0.36,0.1,i*0.42,s+d.h*0.3,l+0.06),hex:t.props.rust},
];

const n=[-0.75,0.0,0.75];
for(let j=0;j<n.length;j++)r.push({geo:V(i+0.01,0.012,0.04,0,a+0.006,n[j]),hex:o});
for(let t=-1;t<=1;t+=2){
r.push({geo:V(0.012,0.04,y,t*(i/2+0.006),s+d.h*0.7,z),hex:o});
r.push({geo:V(d.wheelW+0.1,0.05,d.l*0.9,t*v,d.wheelR*2+0.05,-0.05),hex:k.apc});
r.push({geo:V(0.08,0.16,d.l*0.9,t*(i/2+0.03),s+0.05,-0.05),hex:o});
}
return j(r,'apc');
}


function to(){
const d=T.apc;
const v=d.w/2-d.wheelW/2;
const r=[];
for(let e=-1;e<=1;e+=2){
for(let s=-1;s<=1;s++){
const z=s*(d.l*0.34);
r.push({geo:F(d.wheelR,d.wheelR,d.wheelW,12,e*v,d.wheelR,z,0,0,Math.PI/2),hex:t.props.tyre});
r.push({geo:F(d.wheelR*0.5,d.wheelR*0.5,d.wheelW+0.04,6,e*v,d.wheelR,z,0,0,Math.PI/2),hex:t.troop.apc});
}
}
return j(r,'apcWheels');
}


function tc(){
const d=T.apc;
return H([
V(0.34,0.16,0.08,-d.w*0.28,0,0),
V(0.34,0.16,0.08,d.w*0.28,0,0),
V(0.3,0.1,0.1,0,d.h*0.45+d.turretH*0.85,d.l*0.5+0.2-d.turretW*0.45-0.06),
],'apcLight');
}


function tl(){
const d=T.drone;
const C=t.troop;
const r=[
{geo:V(d.bodyW,d.bodyH,d.bodyD,0,0,0),hex:C.drone},
{geo:V(d.bodyW*0.62,d.bodyH*0.7,d.bodyD*0.62,0,d.bodyH*0.62,0),hex:t.soldier.rifle},
{geo:V(d.bodyW*1.04,0.03,0.08,0,d.bodyH/2+0.01,d.bodyD/2-0.06),hex:t.ui.primary},
{geo:V(0.08,0.06,d.gunL,0,-d.bodyH/2-0.04,-d.bodyD/2-d.gunL/2+0.08),hex:t.soldier.rifle},
{geo:V(0.16,0.1,0.16,0,-d.bodyH/2-0.04,-d.bodyD/2+0.06),hex:t.soldier.rifle},
];
for(let i=0;i<4;i++){
const a=Math.PI/4+i*Math.PI/2;
r.push({geo:V(d.armL,0.06,0.09,Math.cos(a)*d.armL/2,0,Math.sin(a)*d.armL/2,0,-a,0),hex:C.drone});
r.push({geo:F(0.075,0.075,0.12,8,Math.cos(a)*d.armL,0.04,Math.sin(a)*d.armL),hex:t.soldier.rifle});
}
return j(r,'drone');
}


function td(){
const d=T.drone;
const r=[];
for(let i=0;i<4;i++){
const a=Math.PI/4+i*Math.PI/2;
r.push(new S(d.rotorR*T.troopExtras.discR,d.rotorR*T.troopExtras.discR,0.01,18).translate(Math.cos(a)*d.armL,0,Math.sin(a)*d.armL));
}
return H(r,'droneDiscs');
}


function tu(){
const y=l.sniper.crateH;
const a=T.troopExtras.palletH;
const i=T.troopExtras.crateW,s=T.troopExtras.palletW;
const C=t.props.sandbag[1];
const o=t.props.rust;
const r=[
{geo:V(s,a*0.35,s,0,a*0.825,0),hex:t.props.tree},
{geo:V(i,y,i,0,a+y/2,0),hex:C},
{geo:V(i+0.02,0.05,i+0.02,0,a+y-0.06,0),hex:o},
{geo:V(i+0.02,0.05,i+0.02,0,a+0.08,0),hex:o},
{geo:V(i*0.55,0.02,i*0.33,0,a+y+0.005,i*0.25),hex:t.ui.primary},
];
for(let i=-1;i<=1;i++)r.push({geo:V(0.1,a*0.65,s,i*s*0.41,a*0.325,0),hex:t.props.tree});
return j(r,'sniperCrate');
}


function th(){
const r=T.rifle;
const y=r.y+r.recvH/2+r.scopeS/2+0.01,z=r.recvZ-0.02;
return H([
V(r.scopeS*1.15,r.scopeS*1.15,0.012,r.x,y,z-r.scopeL/2-0.006),
V(r.scopeS*1.05,r.scopeS*1.05,0.012,r.x,y,z+r.scopeL/2+0.006),
V(r.scopeS*0.4,0.008,r.scopeL*0.8,r.x,y+r.scopeS/2+0.004,z),
],'sniperLens');
}


function tm(){
const d=T.soldier;
const n=d.hipY+d.torsoH;
const y=n+d.neckGap+d.headS/2;
const s=y+0.02+d.helmetR+0.004;
const a=n-d.pack.h/2-0.04,z=d.torsoD/2+d.pack.d/2-0.01;
const r=[
V(0.17,0.014,0.055,0,s,0.005),V(0.055,0.014,0.17,0,s,0.005),
V(0.17,0.014,0.055,0,a+d.pack.h/2+0.008,z),V(0.055,0.014,0.17,0,a+d.pack.h/2+0.008,z),
V(0.17,0.055,0.014,0,a,z+d.pack.d/2+0.008),V(0.055,0.17,0.014,0,a,z+d.pack.d/2+0.008),
];
return H(r,'medicCross');
}






function eX(){
const d=T.survivor,e=x.look.survivor;
const c=[];
const n=d.legLen;
for(let s=-1;s<=1;s+=2){
const a=s<0?PART.LEG_L:PART.LEG_R;
const i=[s*d.hipHalf,n,0];
c.push(R(V(d.legW,d.legLen,d.legD,s*d.hipHalf,d.legLen/2,0),a,i,e.legs));
c.push(R(V(d.legW+0.02,0.08,d.legD+0.08,s*d.hipHalf,0.04,-0.03),a,i,e.shoes));
}
const o=[0,n,0];
c.push(R(V(d.torsoW,d.torsoH,d.torsoD,0,n+d.torsoH/2,0),PART.TORSO,o,e.shirt));
const y=n+d.torsoH;
for(let s=-1;s<=1;s+=2){
const a=s<0?PART.ARM_L:PART.ARM_R;
const h=s*d.shoulderHalf;
const i=[h,y-0.05,0];
c.push(R(V(d.armW,d.armLen-0.1,d.armD,h,y-0.05-(d.armLen-0.1)/2,0),a,i,e.shirt));
c.push(R(V(0.1,0.1,0.1,h,y-0.05-d.armLen+0.05,0),a,i,e.skin));
}
const v=[0,y,0];
const s=y+d.headH/2+0.03;
c.push(R(V(d.headW,d.headH,d.headD,0,s,0),PART.HEAD,v,e.skin));
c.push(R(V(d.headW+0.03,0.07,d.headD+0.03,0,s+d.headH/2,0.01),PART.HEAD,v,e.hair));
return c;
}



function tf(){
const T=x.truck,C=x.look.truck;
const L=T.length,i=T.halfW*2,n=-L/2,z=n+T.cabL/2,l=L-T.cabL-0.15,o=L/2-l/2;
const y=T.bedY,a=2.0;
const r=[
{geo:V(i*0.95,0.32,L*0.96,0,0.6,0),hex:C.chassis},
{geo:V(i,a-0.75,T.cabL,0,0.75+(a-0.75)/2,z),hex:C.body},
{geo:V(i*0.9,0.5,0.06,0,a-0.42,n-0.01),hex:C.glass},
{geo:V(i+0.02,0.42,T.cabL*0.6,0,a-0.45,z+0.1),hex:C.glass},
{geo:V(i+0.03,0.12,T.cabL,0,1.05,z),hex:C.stripe},
{geo:V(0.95,0.04,0.28,0,a+0.02,z),hex:C.stripe},
{geo:V(0.28,0.04,0.95,0,a+0.02,z),hex:C.stripe},
{geo:V(i*0.8,0.3,0.06,0,0.82,n-0.04),hex:C.chassis},
{geo:V(i+0.06,0.2,0.18,0,0.5,n-0.08),hex:C.bumper},
{geo:V(i+0.06,0.2,0.18,0,0.5,L/2+0.06),hex:C.bumper},
{geo:V(i,0.1,l,0,y-0.05,o),hex:C.bed},
{geo:V(i,0.45,0.08,0,y+0.22,L/2-0.04),hex:C.body},
{geo:V(i*0.9,0.08,0.1,0,y+0.44,L/2-0.04),hex:C.stripe},
{geo:V(0.22,0.12,0.05,-i*0.38,y+0.1,L/2+0.01),hex:C.tail},
{geo:V(0.22,0.12,0.05,i*0.38,y+0.1,L/2+0.01),hex:C.tail},
];
for(let s=-1;s<=1;s+=2){
r.push({geo:V(0.08,0.45,l,s*(i/2-0.04),y+0.22,o),hex:C.body});
r.push({geo:V(0.1,0.06,l,s*(i/2-0.04),y+0.46,o),hex:C.stripe});
for(let j=0;j<3;j++)r.push({geo:V(0.1,0.5,0.08,s*(i/2-0.04),y+0.25,o-l/2+0.1+j*(l-0.2)/2),hex:C.bumper});
r.push({geo:V(0.3,0.2,1.1,s*(i/2+0.02),0.62,z+0.05),hex:C.chassis});
r.push({geo:V(0.3,0.2,1.1,s*(i/2+0.02),0.62,o+0.4),hex:C.chassis});
}
return j(r,'escortTruck');
}


function tp(){
const T=x.truck,C=x.look.truck,a=0.45,l=0.32,i=T.halfW-l/2+0.02;
const r=[];
for(let s=-1;s<=1;s+=2){
for(let j=-1;j<=1;j+=2){
const z=j<0?-T.length/2+T.cabL/2+0.05:T.length/2-T.cabL*0.75+0.4;
r.push({geo:F(a,a,l,12,s*i,a,z,0,0,Math.PI/2),hex:t.props.tyre});
r.push({geo:F(a*0.5,a*0.5,l+0.04,6,s*i,a,z,0,0,Math.PI/2),hex:C.bumper});
}
}
return j(r,'escortWheels');
}


function tg(){
const C=x.look.plate,r=[{geo:V(0.06,0.6,1.4,0,0,0),hex:C.sheet}];
for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2)r.push({geo:V(0.08,0.07,0.07,0,i*0.22,j*0.6),hex:C.rivet});
return j(r,'escortPlate');
}


function tv(){
const k=x.look.props,t=[];
for(let i=0;i<3;i++)t.push({geo:V(1.6-i*0.3,0.32,0.6,0,0.16+i*0.3,0),hex:i&1?k.bag2:k.bag});
t.push({geo:F(0.05,0.05,3.6,6,0.5,1.8,0),hex:k.pole});
t.push({geo:V(0.04,0.6,0.9,0.5,3.25,-0.45),hex:k.flag});
t.push({geo:F(0.06,0.06,2.6,6,-0.6,1.3,0.2),hex:k.pole});
t.push({geo:V(0.4,0.3,0.25,-0.6,2.7,0.1,0.4),hex:k.lamp});
return j(t,'escortCheckpoint');
}



function ty(){
const k=x.look.props,t=[];
for(let s=-1;s<=1;s+=2){
t.push({geo:V(3.2,1.6,0.5,s*6.2,0.8,0),hex:k.wall});
t.push({geo:V(3.2,0.16,0.56,s*6.2,1.6,0),hex:k.flag});
t.push({geo:V(0.5,4.6,0.5,s*4.4,2.3,0),hex:k.wall});
t.push({geo:F(0.06,0.06,3.0,6,s*5.4,1.5+1.6,0),hex:k.pole});
t.push({geo:V(0.5,0.35,0.3,s*5.4,4.6+0.2,0,0.5),hex:k.lamp});
t.push({geo:V(1.2,1.2,0.4,s*3.8,0.6,0.6),hex:k.bag});
}
t.push({geo:V(9.3,0.6,0.3,0,4.35,0),hex:k.flag});
t.push({geo:V(9.3,0.12,0.34,0,4.0,0),hex:k.wall});
return j(t,'escortSafe');
}

function tb(e){
const r=GATE_RULES.panel;
e.gateFrame=eJ();
e.gatePanel=new s(r.w,r.h);
e.crate=eQ();
e.coin=eZ();
e.rocket=e$();
e.glob=te(g.common.globRadius);
e.shard=new o(T.shard.w,T.shard.h,T.shard.d);
e.tracer=new o(T.tracerThickness,T.tracerThickness,K.tracerLength);
e.muzzle=new s(K.muzzleFlash.size,K.muzzleFlash.size);
e.quad=new s(1,1);
e.barricade=e_();
e.sandbags=tt();
e.car=eh(t.props.car[2],t.props.rust);
e.thrownCar=eh(t.props.barricadeWhite,t.props.car[1],true).translate(0,-BOSSES.car.restY,0);
e.building=ta();
e.tree=tn();
e.rubble=tr();
e.smoke=es(new s(T.props.smoke.w,T.props.smoke.h).translate(0,T.props.smoke.h/2,0),t.props.smoke[0]);
e.lamppost=ti();
e.blobDisc=new w(RENDER.blobShadow.radius,12).rotateX(-Math.PI/2);
e.apc=ts();
e.drone=tl();

e.apcWheels=to();
e.apcLight=tc();
e.droneDiscs=td();
e.droneLed=new o(0.12,0.05,0.12);
e.sniperCrate=tu();
e.escortTruck=tf();
e.escortWheels=tp();
e.escortPlate=tg();
e.escortCheckpoint=tv();
e.escortSafe=ty();
e.sniperLens=th();
e.medicCross=tm();
e.troopRing=new RingGeometry(T.troopExtras.ringIn,T.troopExtras.ringOut,28).rotateX(-Math.PI/2);
e.marker=new o(T.marker,T.marker,T.marker);
for(const k in e){
const g=e[k];
if(!g.name)g.name=k;
if(g.userData.tris===undefined)g.userData.tris=g.index?g.index.count/3:g.attributes.position.count/3;
if(!g.boundingSphere)g.computeBoundingSphere();
}
}












const r=DISTRICT_PROPS;
const h=0.95;


function q(e,k=1){
d.setHex(e);
return[d.r*k,d.g*k,d.b*k];
}


function U(e,k){
d.setHex(e);
return[1+d.r*k,1+d.g*k,1+d.b*k];
}


function Z(a,t,k){return[a[0]+(t[0]-a[0])*k,a[1]+(t[1]-a[1])*k,a[2]+(t[2]-a[2])*k];}


function eu(g){
if(g.index)return g;
const n=g.attributes.position.count;
const c=n>65535?new Uint32Array(n):new Uint16Array(n);
for(let i=0;i<n;i++)c[i]=i;
g.setIndex(new G(c,1));
return g;
}


function em(g,e){
const r=g.attributes.position,p=g.attributes.normal;
const n=r.count;
const a=new Float32Array(n*3);
for(let i=0;i<n;i++){
const t=e(r.getX(i),r.getY(i),r.getZ(i),p.getX(i),p.getY(i),p.getZ(i));
a[i*3]=t[0];a[i*3+1]=t[1];a[i*3+2]=t[2];
}
g.setAttribute('color',new W(a,3));
return g;
}


function u(i,y,n){
const e=Math.sin(i*12.9898+y*78.233+n*37.719)*43758.5453;
return e-Math.floor(e);
}


function Q(n,e){
const t=new Array(n.length);
for(let i=0;i<n.length;i++){
const d=n[i];
const g=eu(d.geo);
if(d.fn)em(g,d.fn);
else{
const n=d.rgb||q(d.hex,d.k===undefined?1:d.k);
em(g,()=>n);
}
t[i]=g;
}
return H(t,e);
}


function D(r,n,a,t,y,e){
const g=new w(1,a);
const p=g.attributes.position;
for(let i=1;i<p.count;i++){
const a=1+(e.next()*2-1)*t;
p.setXY(i,p.getX(i)*r*a,p.getY(i)*n*a);
}
g.rotateX(-Math.PI/2);
g.translate(0,y,0);
return g;
}


function tw(){
const K=r.barrier,C=K.colors;
const i=3.0;

const t=[[0.30,0],[0.30,0.075],[0.205,0.33],[0.125,1.0],[0.09,1.07]];
const e=new Shape();
e.moveTo(-t[0][0],0);
for(let i=0;i<t.length;i++)e.lineTo(t[i][0],t[i][1]);
for(let i=t.length-1;i>=1;i--)e.lineTo(-t[i][0],t[i][1]);
e.closePath();
const g=new ExtrudeGeometry(e,{depth:i,bevelEnabled:false,steps:1,curveSegments:1});
g.translate(0,0,-i/2);
g.rotateY(Math.PI/2);
const o=Math.atan2(0.095,0.255),a=Math.atan2(0.08,0.67);
const d=(i)=>(i<0.33?0.30-0.095*(i-0.075)/0.255:0.205-0.08*(i-0.33)/0.67);
const n=[
{geo:g,hex:C.concrete},
{geo:V(i+0.004,0.13,2*d(0.82)+0.012,0,0.885,0),hex:C.stripe,k:0.92},
{geo:V(0.7,0.07,0.612,-0.6,0.035,0),hex:C.stain},
{geo:V(0.55,0.05,0.612,0.9,0.03,0),hex:C.stain,k:0.9},
];
const c=[[-1.05,0.2,1,0.55],[0.35,0.16,-1,0.4],[1.15,0.24,1,0.3]];
for(let i=0;i<c.length;i++){
const a=c[i];
n.push({geo:V(a[3],0.14,0.012,a[0],a[1],a[2]*(d(a[1])+0.004),-a[2]*o),hex:C.stain});
}
const l=0.62;
for(let s=-1;s<=1;s+=2){
for(let t=-1;t<=1;t++){
n.push({geo:V(0.1,0.06,0.03,t*1.0,l,s*(d(l)+0.006),-s*a),rgb:U(C.reflector,K.emissive)});
}
}
return Q(n,'barrier');
}


function tk(){
const C=r.cones.colors;
const t=[];
const c=[[-0.42,0.28,0],[0.28,0.42,0],[0.02,-0.36,1]];
for(let i=0;i<c.length;i++){
const[x,a,z]=c[i];
const n=[
{geo:F(0.03,0.17,0.7,10,0,0.39,0,0,0,0,true),hex:C.cone},
{geo:F(0.125,0.14,0.09,10,0,0.3,0,0,0,0,true),hex:C.band},
{geo:F(0.085,0.1,0.07,10,0,0.5,0,0,0,0,true),hex:C.band},
{geo:V(0.4,0.04,0.4,0,0.02,0),hex:C.base},
];
for(let j=0;j<n.length;j++){
const g=n[j].geo;
if(z){g.translate(0,-0.2,0);g.rotateZ(Math.PI/2-0.12);g.translate(0,0.2,0);}
g.rotateY(i*1.3);
g.translate(x,0,a);
t.push(n[j]);
}
}
const s=0.46,z=-0.12;
t.push({geo:F(0.29,0.29,0.9,10,s,0.45,z),hex:C.drum});
t.push({geo:F(0.295,0.295,0.1,10,s,0.58,z,0,0,0,true),hex:C.band});
t.push({geo:F(0.295,0.295,0.1,10,s,0.78,z,0,0,0,true),hex:C.band});
return Q(t,'cones');
}


function tx(){
const k=r.billboard.colors;
const t=[];
for(let s=-1;s<=1;s+=2){
t.push({geo:V(0.08,6.3,0.3,s*2.2,3.15,-0.2),hex:k.post});
t.push({geo:V(0.32,6.3,0.06,s*2.2,3.15,-0.05),hex:k.post});
t.push({geo:V(0.32,6.3,0.06,s*2.2,3.15,-0.35),hex:k.post,k:0.85});
t.push({geo:V(0.08,0.08,1.2,s*2.2,5.2,-0.72,-0.75),hex:k.frame});
}
t.push({geo:V(6.6,0.08,0.9,0,6.2,0.55),hex:k.frame});
t.push({geo:V(6.6,0.05,0.05,0,6.95,0.98),hex:k.frame});
for(let j=-1;j<=1;j++)t.push({geo:V(0.05,0.75,0.05,j*3.2,6.58,0.98),hex:k.frame});
t.push({geo:V(6.8,3.2,0.25,0,8.0,0),hex:k.frame});
t.push({geo:V(6.6,3.0,0.02,0,8.0,0.135),hex:k.faded});
const c=[[-3.2,-1.2,0],[-1.05,1.3,1],[1.45,3.2,2]];
for(let i=0;i<c.length;i++){
const[x,a,z]=c[i];
const n=i===1?2.2:2.6;
t.push({geo:V(a-x,n,0.02,(x+a)/2,8.0+(i===1?0.25:0),0.15),hex:k.panel[z]});
}
return Q(t,'billboard');
}


function tj(){
const C=r.truck.colors;
const W=[h,h,h];
const l=0.5;
const n=[
{geo:V(2.4,2.25,2.0,0,0.55+1.125,-3.4),rgb:W},
{geo:V(2.5,2.5,6.4,0,0.7+1.25,1.2),rgb:W},
{geo:V(2.0,0.2,0.1,0,3.0,-2.4),rgb:W},
{geo:V(2.1,0.8,0.04,0,2.25,-4.41),hex:C.glass},
{geo:V(0.04,0.6,0.9,1.21,2.3,-3.6),hex:C.glass},
{geo:V(0.04,0.6,0.9,-1.21,2.3,-3.6),hex:C.glass},
{geo:V(1.7,0.45,0.04,0,1.05,-4.41),hex:C.chassis},
{geo:V(2.3,0.25,0.22,0,0.62,-4.45),hex:C.chassis},
{geo:V(0.16,0.22,8.2,0.55,0.62,0.1),hex:C.chassis},
{geo:V(0.16,0.22,8.2,-0.55,0.62,0.1),hex:C.chassis},
{geo:V(0.03,2.3,0.02,0,1.95,4.41),hex:C.chassis},
{geo:V(0.012,1.1,2.4,1.256,1.5,2.0),hex:C.rust},
{geo:V(0.012,0.7,1.4,-1.256,1.2,-0.6),hex:C.rust},
];
const t=[-3.0,2.3,3.45];
for(let i=0;i<t.length;i++){
for(let s=-1;s<=1;s+=2)n.push({geo:F(l,l,0.3,10,s*1.05,l,t[i],0,0,Math.PI/2),hex:C.tyre});
}
return Q(n,'truck');
}


function tq(){
const K=r.neon,k=K.colors;
const a=0.08,z=0.24,y=3.8;
const[u,o,h]=k.tubes;
const W=(i)=>U(i,K.emissive);
const n=[
{geo:F(0.05,0.05,5.3,6,-0.72,2.65,0,0,0,0,true),hex:k.pole},
{geo:V(0.2,0.2,0.2,-0.72,0.1,0),hex:k.pole,k:0.8},
{geo:V(0.2,0.06,0.06,-0.62,4.75,0),hex:k.pole},
{geo:V(0.2,0.06,0.06,-0.62,2.85,0),hex:k.pole},
{geo:V(1.2,2.4,0.2,0,y,0),hex:k.box},

{geo:V(1.04,a,z,0,y+1.08,0),rgb:W(u)},
{geo:V(1.04,a,z,0,y-1.08,0),rgb:W(u)},
{geo:V(a,2.16,z,0.49,y,0),rgb:W(u)},
{geo:V(a,2.16,z,-0.49,y,0),rgb:W(u)},
];
const t=[[0.62,0.72],[0.46,0.42],[0.66,0.12],[0.38,-0.18]];
for(let i=0;i<t.length;i++)n.push({geo:V(t[i][0],a,z,(i%2?-0.08:0.04),y+t[i][1],0),rgb:W(o)});
n.push({geo:V(0.34,a,z,-0.06,y-0.62,0,0,0,0.6),rgb:W(h)});
n.push({geo:V(0.34,a,z,0.18,y-0.62,0,0,0,-0.6),rgb:W(h)});
return Q(n,'neon');
}


function tz(){
const K=r.barrel,C=K.colors;
const W=U(C.ooze,K.emissive);
const a=new v(M('models.barrel'));
const t=[{geo:D(0.78,0.72,12,0.11,0.012,a),rgb:W}];
const c=[[-0.34,-0.22],[0.26,-0.34],[-0.44,0.38]];
const l=0.29,h=0.88;
for(let i=0;i<c.length;i++){
const[s,z]=c[i];
t.push({geo:F(l,l,h,10,s,h/2,z),hex:C.drum[i%C.drum.length]});
t.push({geo:F(l+0.006,l+0.006,0.05,10,s,h*0.3,z,0,0,0,true),hex:C.band});
t.push({geo:F(l+0.006,l+0.006,0.05,10,s,h*0.72,z,0,0,0,true),hex:C.band});
const a=i*2.1+0.4;
t.push({geo:V(0.2,0.2,0.02,s+Math.sin(a)*(l+0.005),h*0.5,z+Math.cos(a)*(l+0.005),0,a,0),hex:C.hazard});
}

const n=[
{geo:F(l,l,h,10,0,0,0,0,0,Math.PI/2),hex:C.drum[1]},
{geo:F(l+0.006,l+0.006,0.05,10,-0.12,0,0,0,0,Math.PI/2,true),hex:C.band,k:0.9},
{geo:V(0.03,0.2,0.16,h/2+0.01,-0.02,0),rgb:W},
];
for(let i=0;i<n.length;i++){
n[i].geo.rotateY(Math.PI/4);
n[i].geo.translate(0.3,l,0.3);
t.push(n[i]);
}
return Q(t,'barrel');
}


function tE(){
const C=r.container.colors;
const L=6.06,y=2.59,a=2.44;
const l=0.9,h=0.75;
const n=[
{geo:V(L-0.04,y-0.04,a,0,y/2,0),rgb:[l,l,l]},
{geo:V(0.03,y-0.2,a*0.46,L/2-0.005,y/2,a*0.24),hex:C.door},
{geo:V(0.03,y-0.2,a*0.46,L/2-0.005,y/2,-a*0.24),hex:C.door,k:0.9},
{geo:V(0.05,y-0.3,0.05,L/2+0.01,y/2,a*0.1),hex:C.rib},
{geo:V(0.05,y-0.3,0.05,L/2+0.01,y/2,-a*0.1),hex:C.rib},
{geo:V(L,0.12,a+0.02,0,0.06,0),hex:C.rib},
{geo:V(L,0.08,a+0.02,0,y-0.04,0),hex:C.rib,k:1.2},
];
for(let i=0;i<10;i++){
const t=-L/2+0.45+i*((L-0.9)/9);
n.push({geo:V(0.12,y-0.24,a+0.03,t,y/2,0),rgb:[h,h,h]});
}
return Q(n,'container');
}


function tT(){
const C=r.smokestack.colors;
const y=r.smokestack.smokeY,a=1.2;
const h=1.1,l=0.8;
const d=(i)=>h+(l-h)*(i-a)/(y-a);
const n=[
{geo:V(2.8,a,2.8,0,a/2,0),hex:C.ladder,k:0.9},
{geo:F(l,h,y-a,10,0,(y+a)/2,0),hex:C.brick},
{geo:F(d(17.2)+0.03,d(16.4)+0.03,0.8,10,0,16.8,0,0,0,0,true),hex:C.band[0]},
{geo:F(d(18.4)+0.03,d(17.6)+0.03,0.8,10,0,18.0,0,0,0,0,true),hex:C.band[1]},
{geo:F(d(19.6)+0.03,d(18.8)+0.03,0.8,10,0,19.2,0,0,0,0,true),hex:C.band[0]},
{geo:F(l+0.12,l+0.12,0.5,10,0,y-0.25,0),hex:C.cap},
];
const i=d(a)+0.12,x=d(y)+0.12;
const o=Math.atan2(i-x,y-a);
for(let s=-1;s<=1;s+=2)n.push({geo:V(0.05,y-a,0.05,(i+x)/2,(y+a)/2,s*0.2,0,0,o),hex:C.ladder});
for(let i=0;i<6;i++){
const y=a+1.5+i*3.0;
n.push({geo:V(0.04,0.04,0.4,d(y)+0.12,y,0),hex:C.ladder});
}
return Q(n,'smokestack');
}


function tA(){
const C=r.pipe.colors;
const h=6.0;
const n=[
{geo:F(0.22,0.22,h,10,0,1.2,0.18,0,0,Math.PI/2),hex:C.pipe[0]},
{geo:F(0.32,0.32,h,10,0,1.9,-0.12,0,0,Math.PI/2),hex:C.pipe[1]},
{geo:F(0.235,0.235,0.5,10,1.1,1.2,0.18,0,0,Math.PI/2,true),hex:C.rust},
{geo:F(0.335,0.335,0.7,10,-1.6,1.9,-0.12,0,0,Math.PI/2,true),hex:C.rust},
{geo:V(0.06,0.32,0.06,0.6,2.36,-0.12),hex:C.support},
{geo:F(0.22,0.22,0.05,8,0.6,2.52,-0.12),hex:C.valve},
];
for(let s=-1;s<=1;s+=2){
const i=s*2.4;
n.push({geo:V(0.14,2.3,0.14,i,1.15,0.4),hex:C.support});
n.push({geo:V(0.14,2.3,0.14,i,1.15,-0.4),hex:C.support});
n.push({geo:V(0.12,0.1,0.94,i,0.95,0),hex:C.support});
n.push({geo:V(0.12,0.1,0.94,i,1.55,0),hex:C.support});
}
return Q(n,'pipe');
}


function tN(){
const K=r.puddle,C=K.colors;
const a=new v(M('models.puddle'));
return Q([
{geo:D(0.8,0.6,14,0.14,0.01,a),hex:C.rim},
{geo:D(0.6,0.44,14,0.18,0.014,a),rgb:U(C.ooze,K.emissive)},
],'puddle');
}


function tR(){
const K=r.burningWreck,C=K.colors;
const W=U(C.ember,K.emissive);
const l=0.3;
const n=[
{geo:V(1.8,0.5,4.2,0,l+0.25,0),hex:C.char},
{geo:V(1.72,0.1,1.2,0,l+0.56,-1.45,0.12,0,0.05),hex:C.char,k:1.1},
{geo:V(1.72,0.1,0.85,0,l+0.54,1.64,-0.08),hex:C.char,k:1.1},
{geo:V(1.5,0.42,1.8,0,l+0.76,0.12),hex:C.glass},
{geo:V(1.6,0.08,1.7,0.05,l+0.88,0.15,0.05,0,-0.05),hex:C.char},
{geo:V(1.88,0.16,0.14,0,l+0.1,-2.12),hex:C.rust},
{geo:V(1.88,0.16,0.14,0,l+0.1,2.12),hex:C.rust},
{geo:V(0.012,0.3,1.4,0.905,l+0.28,0.5),hex:C.rust},
{geo:V(0.9,0.012,0.7,-0.25,l+0.62,1.6),hex:C.rust},

{geo:V(0.02,0.07,0.6,0.91,l+0.06,-0.4),rgb:W},
{geo:V(0.02,0.07,0.5,-0.91,l+0.06,0.7),rgb:W},
{geo:V(0.02,0.12,0.4,0.91,l+0.12,1.36),rgb:W},
{geo:V(0.02,0.12,0.4,-0.91,l+0.12,-1.36),rgb:W},
{geo:V(1.0,0.03,0.6,0,l+0.61,-1.5),rgb:W},
{geo:V(0.6,0.03,0.5,0.1,l+0.56,0.3),rgb:W},
];
for(let s=-1;s<=1;s+=2){
for(let e=-1;e<=1;e+=2)n.push({geo:F(0.26,0.26,0.18,8,s*0.82,0.26,e*1.36,0,0,Math.PI/2),hex:C.rust,k:0.7});
n.push({geo:V(0.08,0.44,0.08,s*0.74,l+0.74,-0.8),hex:C.char});
n.push({geo:V(0.08,0.44,0.08,s*0.74,l+0.72,1.0),hex:C.char});
}
return Q(n,'burningWreck');
}


function tI(){
const C=r.dune.colors;
const a=q(C.sand),i=q(C.crest),x=q(C.ash);
const o=(g,y,n)=>{
const s=b(y/1.0,0,1);
let m=Z(a,i,s*s*(3-2*s));
const h=1-b(y/0.3,0,1);
const e=u(Math.floor(g*1.3),0,Math.floor(n*1.3));
if(e>0.45)m=Z(m,x,h*0.85);
return m;
};
const g=new O(1,10,5,0,Math.PI*2,0,Math.PI/2).toNonIndexed();
g.scale(4.0,1.0,2.2);
g.computeVertexNormals();
const e=new O(1,8,3,0,Math.PI*2,0,Math.PI/2).toNonIndexed();
e.scale(2.6,0.42,0.75);
e.translate(0.5,0.56,-0.4);
e.computeVertexNormals();
return Q([{geo:g,fn:o},{geo:e,fn:o}],'dune');
}


function ef(e='rock'){
const C=r[e].colors;
const a=new v(M('models.rock'));
const c=[[0.55,-0.3,0.2],[0.45,0.38,-0.15],[0.36,0.0,-0.55],[0.15,0.62,0.48],[0.13,-0.7,-0.3]];
const t=[];
for(let i=0;i<c.length;i++){
const[s,x,z]=c[i];
const g=new I(s,0);
g.scale(a.range(0.9,1.3),a.range(0.6,0.85),a.range(0.85,1.15));
g.rotateY(a.range(0,Math.PI*2));
g.rotateX(a.range(-0.25,0.25));
g.translate(x,s*0.42,z);
t.push({geo:g,hex:C.rock[i%C.rock.length],k:i<3?1:0.85});
}
if(C.wood){
const e=q(C.wood),n=q(C.wet);
for(let i=0;i<4;i++){
const h=1.1+0.35*u(i,1,0);
t.push({geo:F(0.11,0.13,h,6,-0.9-i*0.3+i*0.95,h/2,0.75,0,0,0.1-0.2*u(i,2,0)),fn:(x,i)=>(i>0.6?e:n)});
}
}
return Q(t,'rock');
}


function tS(){
const C=r.snowbank.colors;
const a=q(C.snow),n=q(C.shade),e=q(C.dirt);
const o=(g,y,z,x,i)=>{
let m=Z(n,a,b((i-0.35)/0.4,0,1));
return y<0.12?Z(m,e,1-y/0.12):m;
};
const c=[[-1.25,1.1,0.9,0.78],[0.15,1.35,0.8,0.8],[1.4,0.95,0.62,0.66]];
const t=[];
for(let i=0;i<c.length;i++){
const[x,a,y,z]=c[i];
const g=new O(1,8,3,0,Math.PI*2,0,Math.PI/2);
g.scale(a,y,z);
g.translate(x,0,(i-1)*0.06);
t.push({geo:g,fn:o});
}
return Q(t,'snowbank');
}


function tO(){
const K=r.frozenCar,k=K.colors,C=t.props;
const W=[h,h,h];
const a=0.33,l=a-0.02;
const o=Z(q(C.glass),q(k.ice),0.35);
const n=[
{geo:V(1.8,0.52,4.2,0,l+0.26,0),rgb:W},
{geo:V(1.74,0.12,1.25,0,l+0.57,-1.42,0.07,0,0.03),rgb:W},
{geo:V(1.74,0.1,0.85,0,l+0.56,1.64,-0.05),rgb:W},
{geo:V(1.56,0.47,1.95,0,l+0.76,0.12),rgb:o},
{geo:V(1.62,0.07,1.8,0,l+1.02,0.14,0.02,0,-0.03),rgb:W},
{geo:V(0.08,0.46,0.08,0.76,l+0.76,-0.82),rgb:W},
{geo:V(0.08,0.46,0.08,-0.76,l+0.76,-0.82),rgb:W},
{geo:V(1.88,0.18,0.16,0,l+0.14,-2.12),hex:C.rust},
{geo:V(1.88,0.18,0.16,0,l+0.14,2.12),hex:C.rust},
{geo:V(0.3,0.1,0.04,0.6,l+0.4,-2.11),hex:C.glass,k:1.6},
{geo:V(0.3,0.1,0.04,-0.6,l+0.4,-2.11),hex:C.glass,k:1.6},
{geo:V(1.82,0.04,0.03,0,l+0.36,0.1),hex:C.tyre},

{geo:V(1.5,0.13,1.66,0,l+1.1,0.14,0.02,0,-0.03),hex:k.snow},
{geo:V(1.6,0.1,1.1,0,l+0.66,-1.4,0.07,0,0.03),hex:k.snow},
{geo:V(1.6,0.09,0.75,0,l+0.645,1.64,-0.05),hex:k.snow},
{geo:V(1.8,0.06,0.14,0,l+0.26,-2.12),hex:k.snow},
{geo:V(1.8,0.06,0.14,0,l+0.26,2.12),hex:k.snow},
];
const c=[[0.8,-0.55,0.2],[0.8,0.35,0.16],[-0.8,-0.2,0.22],[-0.8,0.7,0.14],[0.3,1.04,0.18]];
for(let i=0;i<c.length;i++){
const[x,a,z]=c[i];
const g=new S(0.035,0.004,z,4,1,true);
g.translate(x,l+1.0-z/2,a);
n.push({geo:g,hex:k.ice});
}
for(let e=-1;e<=1;e+=2){
for(let t=-1;t<=1;t+=2){
n.push({geo:F(a,a,0.24,10,e*0.84,a,t*1.36,0,0,Math.PI/2),hex:C.tyre});
n.push({geo:F(a*0.5,a*0.5,0.25,8,e*0.85,a,t*1.36,0,0,Math.PI/2),hex:C.barricade,k:0.6});
}
}
return Q(n,'frozenCar');
}


function tC(){
const C=r.pine.colors;
const t=[{geo:F(0.12,0.2,1.2,7,0,0.6,0,0,0,0,true),hex:C.trunk}];
const n=4,a=1.6;
for(let i=0;i<n;i++){
const h=1.6-i*((1.6-0.6)/(n-1));
const s=1.0+i*1.2;
t.push({geo:F(0,h,a,9,0,s+a/2,0,0,i*0.35,0),hex:C.needles[i%C.needles.length]});
t.push({geo:F(0,h*0.62,a*0.42,9,0,s+a-a*0.21+0.02,0,0,i*0.35+0.17,0,true),hex:C.snow});
}
return Q(t,'pine');
}



function tL(){
const C=r.blossom.colors,s=q(C.crown[0],1.5),o=q(C.crown[1],1.2);
const t=[[0,4.2,0,1.55],[1.2,3.65,0.4,1.1],[-1.2,3.75,0.3,1.1],[0.1,3.4,1.1,1],[0.1,3.55,-1.15,1.1]];
const n=[
{geo:F(0.12,0.2,1.7,6,0,0.85,0,0,0,0,true),hex:C.trunk},
{geo:F(0.06,0.11,1.6,4,0.46,2.3,0.08,0,0,-0.66,true),hex:C.trunk},
{geo:F(0.06,0.11,1.6,4,-0.44,2.25,-0.08,0,0,0.66,true),hex:C.trunk},
];
t.forEach((a,i)=>{
const d=(i,y,n)=>Math.min(...t.map((t)=>(t===a?9:Math.hypot(i-t[0],(y-t[1])/0.9,n-t[2])-t[3])));
const e=new I(a[3],1);
e.attributes.uv.array.fill(0);
const g=mergeVertices(e),p=g.attributes.position,r=g.index.array;
g.rotateY(i*1.3).rotateX(i*0.7).scale(1,0.9,1).translate(a[0],a[1],a[2]);
const W=(i)=>d(p.getX(r[i]),p.getY(r[i]),p.getZ(r[i]))>-0.02;
g.setIndex(Array.from(r).filter((c,i)=>{i-=i%3;return W(i)||W(i+1)||W(i+2);}));
n.push({geo:g,fn:(x,y,z,e,i)=>Z(s,o,b(0.19*y+0.28*i+0.5*Math.min(Math.abs(d(x,y,z)),0.6)-0.7,0,1))});
});
return Q(n,'blossom');
}


function tD(){
const o=r.fence.colors.wood;
return Q([
{geo:V(0.14,1.05,0.14,-0.75,0.5,0,0,0,0.04),hex:o,k:0.9},
{geo:V(0.14,1,0.14,0.75,0.48,0,0,0,-0.03),hex:o,k:0.9},
{geo:V(3.02,0.13,0.06,0,0.45,0.09,0,0,0.012),hex:o},
{geo:V(3.02,0.13,0.06,0,0.82,0.09,0,0,-0.014),hex:o,k:1.08},
],'fence');
}


function tU(){
const C=r.flowers.colors,o=q(C.leaf,1.3),s=q(C.leaf,0.7),e=q(C.heart),t=[];
for(let i=0;i<15;i++){
const n=i%3,l=2.1*n+2.8,a=0.6-0.09*n,y=0.6*a,x=0.35*Math.cos(l),z=0.28*Math.sin(l);
if(i<3)t.push({geo:L(1,8,2,0,0,0,Math.PI/2).scale(a,y,a).translate(x,-0.02,z),fn:(x,i)=>Z(s,o,b(i/y,0,1))});
else{
const s=0.06*i,u=s*Math.cos(0.8*i),v=s*Math.sin(0.8*i),n=q(C.flower[i%5],0.9);
const g=F(0,0.165,0.05,10,0,0.02,0,0,i,0,true),p=g.attributes.position;
for(let i=11;i<22;i+=2)p.setXYZ(i,p.getX(i)*0.7,0,p.getZ(i)*0.7);
let k=0;
t.push({geo:g.rotateX(v*0.75).rotateZ(-u*0.75).translate(x+u*a,Math.sqrt(1-s*s)*y,z+v*a),fn:()=>(k++<11?e:n)});
}
}
return Q(t,'flowers');
}



function tH(){
const C=r.boat.colors,t=[];

const L=(e,t,h,l,n)=>{
const g=F(e,t,h,10,0,l,0,0,0,0,n),p=g.attributes.position;
for(let i=0;i<p.count;i++){
const g=p.getZ(i)*2.7;
p.setZ(i,Math.min(g,1.9));
if(g<0)p.setY(i,p.getY(i)+0.07*g*g);
}
return g;
};
for(let i=0;i<2;i++){
const n=[
{geo:L(0.9,0.5,0.5,0.25),hex:C.keel},
{geo:L(1.05,0.9,0.5,0.75),hex:C.hull[i]},
{geo:L(1.1,1.05,0.16,1.08,true),hex:C.trim},
{geo:L(1.0,1.0,0.04,1.0),hex:C.deck},
{geo:V(1.05,0.9,1.2,0,1.45,0.75),hex:C.trim},
{geo:V(1.09,0.34,1.24,0,1.6,0.75),hex:C.glass},
{geo:V(1.35,0.12,1.55,0,1.96,0.7),hex:C.hull[1-i]},
{geo:F(0.04,0.06,2.4,5,0,2.2,-0.35),hex:C.trim},
{geo:V(0.06,0.06,1.7,0,2.6,-1.05,0.5),hex:C.trim},
{geo:V(0.62,0.34,0.5,0.1,1.2,-1.1,0,0.3),hex:C.crate},
];
for(const g of n)t.push(i?{...g,geo:g.geo.rotateZ(Math.PI)}:g);
}
return Q(t,'boat');
}


function tM(){
const K=r.buoy,C=K.colors;
const g=new O(0.8,10,6);
g.translate(0,0.62,0);
return Q([
{geo:g,hex:C.body},
{geo:F(0.83,0.83,0.26,10,0,0.66,0,0,Math.PI/10,0,true),hex:C.band},
{geo:F(0.1,0.2,0.7,6,0,1.55,0,0,0,0,true),hex:C.band},
{geo:L(0.2,6,4,0,1.96,0),rgb:U(C.lamp,K.emissive)},
],'buoy');
}


function tF(){
const C=r.lighthouse.colors,d=(i)=>1.6-0.07*i,t=[];
for(let i=0;i<6;i++){
const g=new I(1.15+0.2*(i%2),0);
g.scale(1,0.7+0.25*(i%3),1);
g.rotateY(i*1.9);
g.translate(Math.cos(i*1.05)*1.55,0.1,Math.sin(i*1.05)*1.55);
t.push({geo:g,hex:C.rock,k:0.8+0.15*(i%3)});
}
for(let i=0;i<5;i++)t.push({geo:F(d(2.6+i*1.6),d(1+i*1.6),1.6,10,0,1.8+i*1.6,0,0,0,0,true),hex:C.band[i%2]});
t.push({geo:F(1.4,1.2,0.3,10,0,9.05,0),hex:C.cap},{geo:F(0.7,0.7,1.0,8,0,9.7,0),hex:C.glass},{geo:F(0,1.05,0.9,10,0,10.6,0),hex:C.band[0]});
return Q(t,'lighthouse');
}


function tP(e){
e.barrier=tw();
e.cones=tk();
e.billboard=tx();
e.truck=tj();
e.neon=tq();
e.barrel=tz();
e.container=tE();
e.smokestack=tT();
e.pipe=tA();
e.puddle=tN();
e.burningWreck=tR();
e.dune=tI();
e.rock=ef();
e.reef=ef('reef');
e.snowbank=tS();
e.frozenCar=tO();
e.pine=tC();
e.lighthouse=tF();
e.buoy=tM();
e.boat=tH();
e.blossom=tL();
e.fence=tD();
e.flowers=tU();
}






function tG(g){
if(typeof g!=='string')return'';
return g.startsWith('troop.')?g.slice(6):g;
}




const tV=Object.freeze({sniper:{speed:0,phase:0},medic:{speed:1,phase:0.37},flamer:{speed:1,phase:0.71}});

const c={x:0,y:0,z:0};

export class ModelLibrary{
constructor(n){
this.ctx=n;

this.geo={};

this.stats={};
this._uTime=null;

this._look={
uHitFlashMix:{value:ex},
uRimColor:{value:new P(a[0],a[1],a[2])},
uRimPower:{value:eq},
uTopFill:{value:ez},
uMagnet:{value:0},
uArmor:{value:0},
uMagnetGlow:{value:$(t.soldier.magnetGlow!==undefined?t.soldier.magnetGlow:0xC77DFF,eE)},
uArmorGlow:{value:$(t.fx.armor,eT)},
};
this._uniforms=new Map();
this._materials=new Map();
this._depthMaterials=new Map();
this._ownedMaterials=[];
this._ownedGeometries=[];
this._eyeGlow=NaN;
this._initialised=false;
}


init(){
if(this._initialised)return this;
const e=this.ctx?this.ctx.render:null;
const t=e?e.renderer:null;
const r=t&&t.capabilities?t.capabilities:null;
const a=r&&typeof r.maxAttributes==='number'?r.maxAttributes:ep;
if(i>a){
throw new Error('models: this GPU exposes '+a+' vertex attributes; the character material needs '+i);
}
this._uTime=e&&e.uniforms&&e.uniforms.uTime?e.uniforms.uTime:{value:0};
const n=this.geo;
for(let i=0;i<ea.length;i++){
const e=ea[i];
const g=ed[e]?eW(e):eV(eK(e),e);
this._assertCharacterAttributes(g,e,a);
n[e]=g;
}
tb(n);
tP(n);
for(const k in n)this.stats[k]=n[k].userData.tris|0;
this._initialised=true;



const g=e?e.env:null;
if(g&&typeof g.warmDistricts==='function'){
try{g.warmDistricts();}catch(e){warnOnce('models.warmDistricts','env.warmDistricts failed: '+(e&&e.message));}
}
return this;
}



setEyeGlow(g){
if(!Number.isFinite(g))return;
this._eyeGlow=g;
for(const e in X){
const m=this._uniforms.get(e);
if(m)m.uEyeEmissive.value=g;
}
}


_assertCharacterAttributes(g,e,a){
const t=Object.keys(g.attributes);
for(let i=0;i<n.length;i++){
if(!g.attributes[n[i]])throw new Error('models: "'+e+'" lacks attribute '+n[i]);
}
const C=t.length+ee+et;
if(t.length!==n.length||C>a){
throw new Error('models: "'+e+'" uses '+C+' vertex attributes ('+t.join(', ')+' + instanceMatrix + iAnim + iState); budget '+
i+', GPU max '+a);
}
}


limbParamsFor(e){
if(N[e])return C.limb;
if(X[e])return g[e].limb;
if(e==='survivor')return x.look.survivor.limb;
throw new Error('models: no limb params for "'+e+'"');
}


_tagPart(e,i,a,n,r=false){
return tagPart(e,i,a,n,r);
}


_uniformsFor(e){
let m=this._uniforms.get(e);
if(m)return m;
const n=this.limbParamsFor(e),a=!!X[e],C=t.zombie,p={walker:C.shirts,runner:C.hoods,crawler:C.shirts}[e];
const r=this.geo[e];
if(!r)throw new Error('models: character geometry "'+e+'" missing (ModelLibrary.init first)');
m={
uTime:this._uTime,
uFreq:{value:n.uFreq},uLegAmp:{value:n.uLegAmp},uArmAmp:{value:n.uArmAmp},
uArmRest:{value:n.uArmRest},uBobAmp:{value:n.uBobAmp},uRecoil:{value:n.uRecoil||0},
uRecoilTime:{value:ey},
uSinkDepth:{value:r.boundingBox.max.y+ek},
uToppleFrac:{value:N[e]?eg:ev},
uHitFlashInv:{value:1/g.common.hitFlash},
uHitFlashEmissive:{value:a?g.common.hitFlashGlow:ej},
uDeathDark:{value:eb},uDeathDarkMix:{value:ew},
uEyeEmissive:{value:(a&&Number.isFinite(this._eyeGlow))?this._eyeGlow:t.zombie.eyesEmissive},
uJaw:{value:n.uJaw||0},uChomp:{value:new Vector4(...g.common.chomp)},
uViewFill:{value:new Vector2(...(a?g.common.fill:[0,0]))},
uDress:{value:new Float32Array(p?p.concat(C.hairs).flatMap((c,i)=>$(c,1).divide($(i<4?C[e].cloth:C.hair,1)).toArray()):Array(24).fill(1))},
};
for(const e in this._look)m[e]=this._look[e];
this._uniforms.set(e,m);
return m;
}





makeCharacterMaterial(e){
let m=this._materials.get(e);
if(m)return m;
const a=!!N[e];
const n=this._uniformsFor(e);
const g=a?t.material.cloth:t.material.skin;
m=new Y({color:0xffffff,vertexColors:true,roughness:g.roughness,metalness:g.metalness});
m.name='char.'+e;
m.onBeforeCompile=(e)=>{
for(const k in n)e.uniforms[k]=n[k];
e.vertexShader=en(e.vertexShader,a,true);
e.fragmentShader=eU(e.fragmentShader,a);
};
m.customProgramCacheKey=()=>(a?'gr:char-recoil':'gr:char');
m.userData.uniforms=n;
m.userData.classId=e;
this._materials.set(e,m);
return m;
}


makeCharacterDepthMaterial(e){
let m=this._depthMaterials.get(e);
if(m)return m;
const a=!!N[e];
const n=this._uniformsFor(e);
m=new MeshDepthMaterial({depthPacking:RGBADepthPacking});
m.name='charDepth.'+e;
m.onBeforeCompile=(e)=>{
for(const k in n)e.uniforms[k]=n[k];
e.vertexShader=en(e.vertexShader,a,false);
};
m.customProgramCacheKey=()=>(a?'gr:chardepth-recoil':'gr:chardepth');
m.userData.uniforms=n;
this._depthMaterials.set(e,m);
return m;
}






setGearGlow(e,t){
this._look.uMagnet.value=e>0?(e<1?e:1):0;
this._look.uArmor.value=t>0?(t<1?t:1):0;
}


_standard(n,e){
const g=this.ctx&&this.ctx.render?this.ctx.render.materials:null;
if(g&&typeof g.standard==='function'){
try{const m=g.standard(n,e);if(m)return m;}catch(e){}
}
const m=new Y({
color:n,
roughness:e&&e.roughness!==undefined?e.roughness:t.material.cloth.roughness,
metalness:e&&e.metalness!==undefined?e.metalness:0,
vertexColors:!!(e&&e.vertexColors),
});
this._ownedMaterials.push(m);
return m;
}


_glow(n,e){
const m=new Y({color:n,emissive:n,emissiveIntensity:e>0?e:t.props.windowLitEmissive,roughness:t.material.glass.roughness,metalness:0});
this._ownedMaterials.push(m);
return m;
}





_singleCharacterGeometry(e,x,m){
const r=this.geo[e];
const g=new E();
g.setIndex(r.index);
for(const e in r.attributes)g.setAttribute(e,r.attributes[e]);
const n=r.attributes.position.count;
const c=new Float32Array(n*4);
const a=new Float32Array(n*4);
for(let i=0;i<n;i++){
c[i*4]=m;c[i*4+1]=x;c[i*4+2]=y;c[i*4+3]=y;
a[i*4]=0;a[i*4+1]=1;a[i*4+2]=1;a[i*4+3]=1;
}
g.setAttribute('iAnim',new G(c,4));
g.setAttribute('iState',new G(a,4));
g.boundingBox=r.boundingBox.clone();
g.boundingSphere=r.boundingSphere.clone();
g.name=e+'.single';
this._ownedGeometries.push(g);
return g;
}


_troopBody(e){
const r=tV[e];
const m=new A(this._singleCharacterGeometry(e,r.speed,r.phase),this.makeCharacterMaterial(e));
m.name='body';
m.customDepthMaterial=this.makeCharacterDepthMaterial(e);
return m;
}





_ring(n,e){
const a=T.troopExtras;
const r=new B({color:n,transparent:true,opacity:a.ringOpacity,blending:AdditiveBlending,depthWrite:false,toneMapped:false});
r.name='troop.ring';
this._ownedMaterials.push(r);
const m=new A(this.geo.troopRing,r);
m.name='ring';
m.position.y=a.ringY;
if(e!==1)m.scale.set(e,1,e);
m.renderOrder=1;
return m;
}


_marker(e,i,y,n){
const m=new A(this.geo.marker,this._standard(t.soldier.rifle,t.material.metal));
m.name=e;
m.position.set(i,y,n);
m.visible=false;
return m;
}









buildTroopMesh(e){
const i=tG(e);
const g=new Group();
g.name='troop.'+i;
switch(i){
case'sniper':{
const y=l.sniper.crateH+T.troopExtras.palletH;
const e=this._troopBody('sniper');
e.position.y=y;
const m=new A(this.geo.sniperCrate,this._standard(0xffffff,{vertexColors:true,roughness:t.material.cloth.roughness,metalness:0}));
m.name='crate';
const i=new A(this.geo.sniperLens,this._glow(t.troop.sniperLens,T.troopExtras.ledEmissive));
i.name='lens';
i.position.y=y;
eo('sniper',c);
g.add(e,m,i,this._ring(t.troop.sniperLens,T.troopExtras.sniperRing),this._marker('barrel',c.x,c.y+y,c.z));
break;
}
case'medic':{
const e=this._troopBody('medic');
const m=new A(this.geo.medicCross,this._glow(t.troop.medicCross));
m.name='cross';
g.add(e,m,this._ring(t.ui.success,1));
break;
}
case'flamer':{
const e=this._troopBody('flamer');
eo('flamer',c);
g.add(e,this._ring(t.troop.flame,1),this._marker('nozzle',c.x,c.y,c.z));
break;
}
case'drone':{
const d=T.drone;
const a=T.troopExtras;
const n={vertexColors:true,roughness:t.material.metal.roughness,metalness:t.material.metal.metalness};
const e=new A(this.geo.drone,this._standard(0xffffff,n));
e.name='body';
const r=new B({color:t.fx.white,transparent:true,opacity:a.discOpacity,depthWrite:false});
r.name='troop.droneDiscs';
this._ownedMaterials.push(r);
const m=new A(this.geo.droneDiscs,r);
m.name='discs';
m.position.y=0.11;
m.renderOrder=1;
const i=new A(this.geo.droneLed,this._glow(t.troop.droneLed,a.ledEmissive));
i.name='led';
i.position.set(0,d.bodyH*0.62+d.bodyH*0.35+0.025,0.04);
g.add(e,m,i,this._marker('barrel',0,-d.bodyH/2-0.04,-d.bodyD/2-d.gunL+0.08));
break;
}
case'apc':{
const d=T.apc;
const e=new A(this.geo.apc,this._standard(0xffffff,{vertexColors:true,roughness:t.material.car.roughness,metalness:t.material.car.metalness}));
e.name='hull';
const m=new A(this.geo.apcWheels,this._standard(0xffffff,{vertexColors:true,roughness:t.material.rubber.roughness,metalness:t.material.rubber.metalness}));
m.name='wheels';
m.userData.merged=true;
const i=new A(this.geo.apcLight,this._glow(t.troop.apcLight,1.5));
i.name='headlights';
const s=d.wheelR-0.1;
i.position.set(0,s+d.h*0.55,-d.l*0.5-0.02);
g.add(e,m,i,this._marker('barrel',0,s+d.h+d.turretH*0.6,0.2-d.turretW*0.45-d.gunL));
break;
}
default:
throw new Error('models: unknown troop id "'+e+'"');
}
g.traverse((t)=>{if(t.isMesh){t.castShadow=t.visible&&!(t.material&&t.material.transparent);t.receiveShadow=false;}});
return g;
}





buildRescueTruck(){
const T=x.truck,C=x.look.truck,g=new Group();
g.name='escort.truck';
const e=new A(this.geo.escortTruck,this._standard(0xffffff,{vertexColors:true,roughness:t.material.car.roughness,metalness:t.material.car.metalness*0.5}));
e.name='body';
const m=new A(this.geo.escortWheels,this._standard(0xffffff,{vertexColors:true,roughness:t.material.rubber.roughness,metalness:t.material.rubber.metalness}));
m.name='wheels';
const i=new A(H([V(0.32,0.16,0.06,-T.halfW*0.65,0.88,0),V(0.32,0.16,0.06,T.halfW*0.65,0.88,0),
V(1.1,0.1,0.16,0,2.08,T.cabL*0.35)],'escortLights'),this._glow(C.light,1.6));
i.name='lights';
i.position.z=-T.length/2-0.03;
this._ownedGeometries.push(i.geometry);
g.add(e,m,i);
for(let s=-1;s<=1;s+=2){
const e=H([V(0.12,0.1,0.1,s*(T.halfW-0.04),0.88,-T.length/2-0.02),V(0.12,0.1,0.1,s*(T.halfW-0.04),T.bedY+0.1,T.length/2+0.03)],'escortBlink');
this._ownedGeometries.push(e);
const m=new A(e,this._glow(C.blink,2.2));
m.name=s<0?'blinkL':'blinkR';
m.visible=false;
g.add(m);
}
return g;
}





bossGlowMaterial(){
const m=new B({color:0xffffff,vertexColors:true,toneMapped:false}),n=[new P(1,1,1),new P(1,1,1),new P(1,1,1)];
m.name='boss.glow';
m.userData.glowCols=n;
m.onBeforeCompile=(e)=>{
e.uniforms.uGlowCol={value:n};
e.vertexShader=f(e.vertexShader,'common','#include <common>\nattribute float aGlow;\nvarying float vGlow;\nvarying vec3 vFace;');
e.vertexShader=f(e.vertexShader,'begin_vertex','#include <begin_vertex>\n\tvGlow = aGlow;\n\tvFace = transformedNormal;');
e.fragmentShader=f(e.fragmentShader,'common','#include <common>\nuniform vec3 uGlowCol[ 3 ];\nvarying float vGlow;\nvarying vec3 vFace;');
e.fragmentShader=f(e.fragmentShader,'color_fragment',
`#include <color_fragment>
diffuseColor.rgb *= vGlow < 0.5 ? uGlowCol[ 0 ] : ( vGlow < 1.5 ? uGlowCol[ 1 ] : uGlowCol[ 2 ] );
vec3 c = diffuseColor.rgb; float f = abs( normalize( vFace ).z );
diffuseColor.rgb *= ( 0.4 + 0.8 * f ) * mix( c / max( max( c.r, c.g ), max( c.b, 0.001 ) ), vec3( 1.0 ), smoothstep( 0.1, 0.85, f ) );`);
};
m.customProgramCacheKey=()=>'gr:bossglow';
return m;
}


dispose(){
for(const e in this.geo){if(this.geo[e]&&this.geo[e].dispose)this.geo[e].dispose();}
this.geo={};
this.stats={};
for(const m of this._materials.values())m.dispose();
for(const m of this._depthMaterials.values())m.dispose();
this._materials.clear();
this._depthMaterials.clear();
this._uniforms.clear();
for(let i=0;i<this._ownedMaterials.length;i++)this._ownedMaterials[i].dispose();
this._ownedMaterials.length=0;
for(let i=0;i<this._ownedGeometries.length;i++)this._ownedGeometries[i].dispose();
this._ownedGeometries.length=0;
this._initialised=false;
}
}










function m(){}


function _(g,e,m){
const t=g.updateRanges;
if(t.length!==1||t[0]!==e){t.length=0;t.push(e);}
e.start=0;
e.count=m;
g.needsUpdate=true;
}

export class CharacterInstances{









constructor(n,l,x,t){
this.ctx=n;
this.classId=l;
this.capacity=x|0;
this.count=0;

this.onMove=null;
const T=n?n.models:null;
const i=(t&&t.geo)||l;
if(!T||!T.geo||!T.geo[i]){
throw new Error('models: CharacterInstances needs ctx.models.geo.'+i+' (ModelLibrary.init first)');
}
const r=T.geo[i];

const g=new E();
g.setIndex(r.index);
for(const e in r.attributes)g.setAttribute(e,r.attributes[e]);
g.boundingBox=r.boundingBox.clone();
g.boundingSphere=r.boundingSphere.clone();
g.name=i+'.instances';
const d=new InstancedBufferAttribute(new Float32Array(this.capacity*4),4);
const s=new InstancedBufferAttribute(new Float32Array(this.capacity*4),4);
d.setUsage(z);
s.setUsage(z);
const c=d.array,a=s.array;
for(let i=0;i<this.capacity;i++){
c[i*4]=0;c[i*4+1]=1;c[i*4+2]=y;c[i*4+3]=y;
a[i*4]=0;a[i*4+1]=1;a[i*4+2]=1;a[i*4+3]=1;
}
g.setAttribute('iAnim',d);
g.setAttribute('iState',s);
this.geometry=g;
this.attrs={iAnim:d,iState:s};
this._anim=c;
this._state=a;
const e=new InstancedMesh(g,T.makeCharacterMaterial(l),this.capacity);
e.count=0;
e.frustumCulled=false;
e.instanceMatrix.setUsage(z);
e.customDepthMaterial=T.makeCharacterDepthMaterial(l);
e.castShadow=!!(t&&t.castShadow);
e.receiveShadow=!!(t&&t.receiveShadow);
e.name='characters.'+i;
this.mesh=e;
this._matrix=e.instanceMatrix.array;

this._rangeMatrix={start:0,count:0};
this._rangeAnim={start:0,count:0};
this._rangeState={start:0,count:0};
e.instanceMatrix.clearUpdateRanges=m;
d.clearUpdateRanges=m;
s.clearUpdateRanges=m;
}


alloc(){
if(this.count>=this.capacity)return-1;
const m=this.count++;
const s=this._anim,a=this._state,o=m*4;
s[o]=0;s[o+1]=1;s[o+2]=y;s[o+3]=y;
a[o]=0;a[o+1]=1;a[o+2]=1;a[o+3]=1;

const n=this._matrix,t=m*16;
for(let k=0;k<15;k++)n[t+k]=0;
n[t+15]=1;
this.mesh.count=this.count;
return m;
}





free(i){
if(i<0||i>=this.count)return;
const e=this.count-1;
if(i!==e){
const n=this._matrix,a=this._anim,s=this._state;
const t=i*16,r=e*16,o=i*4,m=e*4;
for(let k=0;k<16;k++)n[t+k]=n[r+k];
for(let k=0;k<4;k++){a[o+k]=a[m+k];s[o+k]=s[m+k];}
}
this.count=e;
this.mesh.count=e;
if(i!==e&&this.onMove)this.onMove(e,i);
}


moveTo(i,e){
const g=e.alloc();
if(g<0)return-1;
const n=this._matrix,a=this._anim,s=this._state,m=e._matrix,t=e._anim,r=e._state;
for(let k=0;k<16;k++)m[g*16+k]=n[i*16+k];
for(let k=0;k<4;k++){t[g*4+k]=a[i*4+k];r[g*4+k]=s[i*4+k];}
this.free(i);
return g;
}


clear(){
this.count=0;
this.mesh.count=0;
}






writeMatrix(m,x,y,g,l,z,t,a=0){
const s=this._matrix,o=m*16;
const i=Math.cos(l),d=Math.sin(l);
const M=Math.cos(z),n=Math.sin(z);
const e=Math.cos(a),r=Math.sin(a);

s[o]=i*e*t;
s[o+1]=r*t;
s[o+2]=-d*e*t;
s[o+3]=0;
s[o+4]=(-i*r*M+d*n)*t;
s[o+5]=e*M*t;
s[o+6]=(d*r*M+i*n)*t;
s[o+7]=0;
s[o+8]=(i*r*n+d*M)*t;
s[o+9]=-e*n*t;
s[o+10]=(-d*r*n+i*M)*t;
s[o+11]=0;
s[o+12]=x;
s[o+13]=y;
s[o+14]=g;
s[o+15]=1;
}


setHit(i,e){this._anim[i*4+2]=e;}

setFire(i,e){this._anim[i*4+3]=e;}

setDeath(i,e){this._state[i*4]=e;}

setSpeed(i,e){this._anim[i*4+1]=e;}

setTint(m,r,g,e){const o=m*4;this._state[o+1]=r;this._state[o+2]=g;this._state[o+3]=e;}

setPhase(i,e){this._anim[i*4]=e;}






commit(){
const e=this.count;
if(e===0)return;
_(this.mesh.instanceMatrix,this._rangeMatrix,e*16);
_(this.attrs.iAnim,this._rangeAnim,e*4);
_(this.attrs.iState,this._rangeState,e*4);
}


dispose(){
if(this.mesh.parent)this.mesh.parent.remove(this.mesh);
this.geometry.dispose();
this.mesh.dispose();
this.onMove=null;
}
}
