/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */


















































import{
Mesh as eh,InstancedMesh as em,Points,BufferGeometry,Float32BufferAttribute as H,InstancedBufferAttribute,
PlaneGeometry as et,SphereGeometry,BoxGeometry,CylinderGeometry,CircleGeometry,RingGeometry,
MeshStandardMaterial as W,ShaderMaterial as ef,UniformsLib,UniformsUtils,
Color as y,Vector2 as h,Vector3 as C,Vector4 as I,Matrix4,Quaternion,Euler,Fog,
BackSide,AdditiveBlending,NormalBlending,DynamicDrawUsage as ep,
}from'three';
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
import{clamp as eg,lerp as P,ease,smoothstep}from'./util.js';
import{WORLD as S,RENDER as F,PALETTE as n,QUALITY_TIERS as ea,DISTRICTS as K,DISTRICT_PROPS as G,DISTRICT_RULES as a,NIGHT,NIGHT_DISTRICTS}from'./data.js';




const en=Math.PI/180;
const Z=Math.PI/2;
const E=Math.PI*2;
const L=F.env;
const d=S.roadSegments;
const r=S.segmentLength;
const ej=d*r;
const ev=S.segmentRecycleZ;
const eq=ev-ej;
const ez=S.roadWidth/2;
const ey=F.road.textureM;








const B=Object.freeze({
curb:{w:0.3,h:0.19,block:2.0,gap:0.05,shade:0.8},
lamp:{x:4.75,pitch:15,offset:1.0,present:0.55,broken:0.16,dark:0.12,tilt:[0.1,0.28],scale:[0.95,1.08]},
barricade:{x:[4.95,6.3],chain:1.95,maxChain:3,diagonal:0.25,toppled:0.12,beaconOn:0.55,jitter:0.35},
sandbags:{x:[5.4,7.6],scale:[0.85,1.2]},
car:{x:[6.7,9.8],cross:0.2,flipped:0.12,onSide:0.08,burnt:0.22,yawJitter:0.9,dark:[0.72,1.0]},
building:{front:[10.5,13.5],storeys:[2,5],width:[0.85,1.3],depth:[0.8,1.2],present:0.45,slotJitter:3,
farX:[24,36],farStoreys:[5,9],farWidth:[1.2,1.8],farPresent:0.2,tint:0.08},
tree:{x:[8.5,15],scale:[0.8,1.45],lean:0.18},
rubble:{x:[5.0,13.5],scale:[0.6,1.5],squash:[0.6,1.15]},
smoke:{x:[9,24],w:[5.5,9.5],h:[16,28],chance:0.4},
densityFloor:0.6,
densitySpread:0.7,
tintJitter:0.1,
});

const f=Object.freeze({
grass:0x6B6440,
shoulder:[5.0,7.2],
ditchX:7.6,
gutterX:ez+B.curb.w,
periodM:512,
y:-0.03,
centerZ:ev+40-L.groundSize[1]/2,
});

const D=Object.freeze({
haloWide:0.18,haloTight:0.45,discBoost:3.0,
horizonWarm:0.45,awayDarken:0.86,
cirrus:0.4,cirrusDrift:[0.006,0.002],
skylineMix:0.3,skylineDark:0.9,skylineCols:42,skylineLit:0.7,
});

const V=Object.freeze({
rise:0.03,riseVar:0.02,wind:[-0.04,0.012],alpha:0.9,ember:2.6,emberFlicker:7.0,glowBounce:0.12,
});

const T=Object.freeze({
lampEmissive:2.4,
beaconEmissive:2.2,
blinkRate:4.2,blinkDuty:[-0.2,0.4],
});

const eV=6;

const eY=0.25;

const eB=0.45;

const eE=1;



const c=L.manhole;

const eW=1024;

const eK=S.step;




const v=new C();
const eT=new C();
const eA=new Quaternion();
const eN=new Euler(0,0,0,'YXZ');
const eR=new Matrix4();
const o=new y();
const O=new y();
const eI=new h();



let t=0;
function eb(e){t=e>>>0;}
function q(){
t=(t+0x6D2B79F5)|0;
let x=Math.imul(t^(t>>>15),1|t);
x=(x+Math.imul(x^(x>>>7),61|x))^x;
return((x^(x>>>14))>>>0)/4294967296;
}
function X(a,n){return a+(n-a)*q();}
function Y(k){return k[0]+(k[1]-k[0])*q();}
function J(){return q()<0.5?-1:1;}


function eS(e){
const n=e&&e.render;
return(n&&n.uniforms&&n.uniforms.uTime)?n.uniforms.uTime:{value:0};
}


function w(k){return new y(k);}





function U(m,s,v,x,y,z,e=0,t=0,a=0){
const g=new BoxGeometry(m,s,v);
if(e!==0)g.rotateX(e);
if(t!==0)g.rotateY(t);
if(a!==0)g.rotateZ(a);
g.translate(x,y,z);
return g;
}

function M(m,i,s,v,x,y,z,e=0,t=0,a=0){
const g=new CylinderGeometry(m,i,s,v,1,false);
if(e!==0)g.rotateX(e);
if(t!==0)g.rotateY(t);
if(a!==0)g.rotateZ(a);
g.translate(x,y,z);
return g;
}


function er(m,i,s,v,x,y,z,a,t){
const g=new CylinderGeometry(m,i,s,v,1,false);
g.translate(0,s/2,0);
g.rotateZ(a);
g.rotateY(t);
g.translate(x,y,z);
return g;
}


function eX(t,n,i,v,r,a,e){

e.set(n-Math.sin(r)*Math.cos(a)*t,i+Math.cos(r)*t,v+Math.sin(r)*Math.sin(a)*t);
return e;
}


function Q(e,r,g,t){
const n=e.attributes.position.count;
const a=new Float32Array(n*3);
for(let i=0;i<n;i++){a[i*3]=r;a[i*3+1]=g;a[i*3+2]=t;}
e.setAttribute('color',new H(a,3));
return e;
}


function j(t,a,d=1){
o.setHex(a);
return Q(t,o.r*d,o.g*d,o.b*d);
}


function A(e,z,l){
const n=e.attributes.position.count;
const k=e.attributes.normal.array;
const a=new Float32Array(n*3);
for(let i=0;i<n;i++){
const g=Math.abs(k[i*3+1])>0.5?l:z;
a[i*3]=g;a[i*3+1]=g;a[i*3+2]=g;
}
e.setAttribute('color',new H(a,3));
return e;
}


function g(k,l){
const T=Object.keys(k[0].attributes).sort().join(',');
for(let i=1;i<k.length;i++){
const t=Object.keys(k[i].attributes).sort().join(',');
if(t!==T)throw new Error('environment: attribute mismatch in "'+l+'" part '+i+' ('+t+' vs '+T+')');
}
const e=mergeGeometries(k,false);
if(!e)throw new Error('environment: mergeGeometries failed for "'+l+'"');
for(let i=0;i<k.length;i++)k[i].dispose();
e.computeBoundingSphere();
return e;
}









function eJ(){
const P=n.props;
const t=1.9;
const r=[
j(U(t,0.25,0.62,0,0.125,0),P.barricade,0.92),
j(U(t,0.33,0.44,0,0.415,0),P.barricade),
j(U(t,0.28,0.28,0,0.72,0),P.barricade,1.04),
j(U(t+0.01,0.26,0.3,0,0.72,0),P.barricadeWhite),
j(U(t+0.02,0.04,0.3,0,0.88,0),P.barricade,0.85),
];
const s=7;
for(let i=0;i<s;i++){
const e=-t/2+(i+0.5)*(t/s);
const Z=(i<s/2?1:-1)*0.55;
r.push(j(U(0.13,0.25,0.012,e,0.72,0.156,0,0,Z),P.barricadeRed));
r.push(j(U(0.13,0.25,0.012,e,0.72,-0.156,0,0,-Z),P.barricadeRed));
}

r.push(j(U(0.13,0.09,0.13,t*0.38,0.945,0),P.tyre));
O.setHex(n.ui.primary);
const d=T.beaconEmissive;
r.push(Q(U(0.1,0.1,0.1,t*0.38,1.04,0),1+O.r*d,1+O.g*d,1+O.b*d));
return g(r,'barricade');
}


function eQ(){
const e=n.props.sandbag;
const r=[];
const k=[6,5,4];
const c=1.3,l=1.75;
let t=0;
for(let s=0;s<k.length;s++){
const n=k[s];
const d=c-s*0.06;
for(let i=0;i<n;i++){
const L=n===1?0:(i/(n-1)-0.5);
const a=L*l*(n/k[0]);
const x=Math.sin(a)*d,v=-Math.cos(a)*d+c;
const w=((t*37)%7-3)*0.02;
const g=U(0.52,0.19,0.32,0,0,0,w,0,-w*0.7);
g.rotateY(-a);
g.translate(x,0.095+s*0.175,v);
r.push(j(g,e[t%2],0.94+(t%3)*0.04));
t++;
}
}
return g(r,'sandbags');
}


function eZ(){
const P=n.props;
const a=0.95;
const t=0.33,l=t-0.02;
const r=[
Q(U(1.8,0.52,4.2,0,l+0.26,0),a,a,a),
Q(U(1.74,0.12,1.25,0,l+0.57,-1.42,0.07,0,0.03),a,a,a),
Q(U(1.74,0.1,0.85,0,l+0.56,1.64,-0.05),a,a,a),
j(U(1.56,0.47,1.95,0,l+0.76,0.12),P.glass),
Q(U(1.62,0.07,1.8,0,l+1.02,0.14,0.02,0,-0.03),a,a,a),
Q(U(0.08,0.46,0.08,0.76,l+0.76,-0.82),a,a,a),
Q(U(0.08,0.46,0.08,-0.76,l+0.76,-0.82),a,a,a),
j(U(1.88,0.18,0.16,0,l+0.14,-2.12),P.rust),
j(U(1.88,0.18,0.16,0,l+0.14,2.12),P.rust),
j(U(0.3,0.1,0.04,0.6,l+0.4,-2.11),P.glass,1.6),
j(U(0.3,0.1,0.04,-0.6,l+0.4,-2.11),P.glass,1.6),
j(U(0.012,0.3,1.2,0.905,l+0.24,0.6),P.rust),
j(U(0.012,0.22,0.8,-0.905,l+0.3,-0.9),P.rust),
j(U(0.9,0.012,0.7,-0.3,l+1.06,0.4),P.rust,0.9),
j(U(1.82,0.04,0.03,0,l+0.36,0.1),P.tyre),
];
for(let a=-1;a<=1;a+=2){
for(let i=-1;i<=1;i+=2){
const u=(a>0&&i>0)?0.07:0;
r.push(j(M(t,t,0.24,10,a*0.84,t-u,i*1.36,0,0,Z),P.tyre));
r.push(j(M(t*0.5,t*0.5,0.25,8,a*0.85,t-u,i*1.36,0,0,Z),P.barricade,0.6));
}
}
return g(r,'car');
}


function e$(){
const P=n.props;
const t=0.62,a=0.82;
const r=[
A(U(3.75,9,6,-1.125,4.5,0),1,t),
A(U(2.25,6,6,1.875,3,0),1,t),
A(U(0.5,1.9,0.5,2.75,6.95,2.75),1,t),
A(U(0.42,1.1,0.42,2.75,6.55,-1.1),1,t),
A(U(1.3,1.25,0.26,1.45,6.62,2.87),1,t),
j(U(2.5,0.2,0.7,1.95,6.0,3.2,0.06,0,-0.05),P.building,a),
j(U(2.2,0.16,0.5,1.7,3.0,3.1,0,0,0.04),P.building,a),

j(U(3.85,0.32,0.22,-1.125,9.16,2.92),P.building,a),
j(U(3.85,0.32,0.22,-1.125,9.16,-2.92),P.building,a),
j(U(0.22,0.32,5.6,-2.92,9.16,0),P.building,a),

j(U(1.0,0.6,0.8,-2.0,9.3,-1.5),P.barricade,0.55),
j(M(0.5,0.5,1.0,8,-0.6,9.6,1.2),P.rust),
j(U(0.06,2.2,0.06,-2.4,10.1,1.8,0,0,0.1),P.tyre),

j(U(3.6,0.12,0.9,-1.125,3.0,3.4,-0.12),P.rust,0.85),
];
return g(r,'building');
}


function e_(){
const e=n.props.tree;
const r=[j(M(0.11,0.21,3.2,7,0,1.6,0),e),j(M(0.22,0.3,0.3,7,0,0.15,0),e,0.85)];
const v=new C();
const s=5;
for(let i=0;i<s;i++){
const o=i*(E/s)+(i%2)*0.4;
const a=0.45+(i%3)*0.16;
const w=1.9+i*0.27;
const t=1.5-i*0.12;
r.push(j(er(0.035,0.085,t,5,0,w,0,a,o),e,0.95-i*0.03));
eX(t*0.6,0,w,0,a,o,v);
r.push(j(er(0.015,0.04,t*0.55,4,v.x,v.y,v.z,a+0.5,o+0.7),e,0.82));
r.push(j(er(0.012,0.03,t*0.45,4,v.x,v.y,v.z,a-0.35,o-0.6),e,0.82));
}
r.push(j(er(0.03,0.08,1.1,5,0,3.15,0,0.12,1.0),e,0.9));
return g(r,'tree');
}


function te(){
const P=n.props;
const r=[];
eb(0x52554242);
const s=9;
for(let i=0;i<s;i++){
const b=X(0.3,0.95),o=X(0.18,0.55),v=X(0.3,0.9);
const t=X(0,1.15),a=q()*E;
const s=Math.cos(a)*t,e=Math.sin(a)*t;
const d=(i%4===0)?n.road.asphalt:((i%4===1)?P.barricade:P.building);
r.push(j(U(b,o,v,s,o*0.38+(t<0.5?0.2:0),e,X(-0.35,0.35),q()*Math.PI,X(-0.35,0.35)),d,X(0.85,1.05)));
}
for(let i=0;i<3;i++){
r.push(j(U(0.035,0.035,X(0.9,1.5),X(-0.5,0.5),0.35,X(-0.5,0.5),X(-0.6,0.6),q()*Math.PI,X(-0.5,0.5)),P.rust));
}
return g(r,'rubble');
}


function tt(){
const e=n.road.curb;
const r=[
j(M(0.055,0.085,5.0,7,0,2.5,0),e,0.9),
j(M(0.15,0.19,0.42,7,0,0.21,0),e,0.75),
j(U(1.2,0.07,0.07,-0.55,4.96,0,0,0,-0.06),e,0.9),
j(U(0.56,0.15,0.3,-1.12,4.9,0,0,0,-0.06),n.props.tyre),
j(U(0.3,0.42,0.03,0.0,3.4,0.07),n.props.barricadeWhite,0.7),
];
O.setHex(n.props.windowLit);
const d=T.lampEmissive;
r.push(Q(U(0.46,0.035,0.24,-1.12,4.81,0,0,0,-0.06),1+O.r*d,1+O.g*d,1+O.b*d));
return g(r,'lamppost');
}


function ta(){
const L=B.curb;
const c=[];
const s=Math.round(r/L.block);
for(let i=0;i<s;i++){
const t=-r/2+(i+0.5)*L.block;
c.push(j(U(L.w,L.h,L.block-L.gap,0,L.h/2+f.y,t),n.road.curb,(i%2)?L.shade:1));
c.push(j(U(L.w+0.04,0.03,L.block-L.gap,0,L.h+f.y+0.01,t),n.road.curb,(i%2)?L.shade*1.08:1.1));
}
return g(c,'curb');
}


function tn(){
const P=n.road;
const t=c.r,i=c.lift;
const U=(g,e)=>{g.rotateX(-Z);g.translate(0,i+e,0);return g;};
const r=[
j(U(new CircleGeometry(t*1.12,20),0),P.patch,0.9),
j(U(new CircleGeometry(t,20),0.002),P.crack,1.0),
j(U(new RingGeometry(t*0.88,t,20,1),0.003),P.patch,1.25),
j(U(new RingGeometry(t*0.5,t*0.58,20,1),0.003),P.patch,1.1),
];
for(let i=-1;i<=1;i++){
const g=new et(t*1.3,t*0.07);
g.translate(0,i*t*0.26,0);
r.push(j(U(g,0.004),P.patch,1.05));
}
return g(r,'manhole');
}


function tr(){
const g=new et(1,1,1,4);
g.translate(0,0.5,0);
return g;
}


function ti(k,t){
const g=new et(S.roadWidth,r,1,L.roadSegmentDivisions);
g.rotateX(-Z);
const m=g.attributes.uv;
const a=r/ey[1];
const d=S.roadWidth/ey[0];

const e=t?t.repeat:null,A=t?t.offset:null;
const n=e&&e.x!==0?e.x:1,M=e&&e.y!==0?e.y:1;
const v=A?A.x:0,l=A?A.y:0;
for(let i=0;i<m.count;i++){
const e=m.getX(i)*d,o=m.getY(i)*a+k*a;
m.setXY(i,(e-v)/n,(o-l)/M);
}
m.needsUpdate=true;
g.computeBoundingSphere();
return g;
}









const s=`
float grHash( vec2 p ) {
vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );
p3 += dot( p3, p3.yzx + 33.33 );
return fract( ( p3.x + p3.y ) * p3.z );
}
float grNoise( vec2 p ) {
vec2 i = floor( p ); vec2 f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
return mix( mix( grHash( i ), grHash( i + vec2( 1.0, 0.0 ) ), f.x ),
mix( grHash( i + vec2( 0.0, 1.0 ) ), grHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
`;

const ts=`
varying vec3 vDir;
void main() {
vDir = position;
gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`;






const to=`
uniform vec3 uZenith; uniform vec3 uUpper; uniform vec3 uHorizon; uniform vec3 uGlow; uniform vec3 uSun; uniform vec3 uFog;
uniform vec3 uLit;
uniform vec4 uStops;
uniform float uFogMix;
uniform vec3 uSunDir;
uniform vec4 uSunK;
uniform vec4 uCloud;
uniform float uCols;
uniform float uTime;
uniform vec2 uSkyK;
uniform vec3 uDisc;
uniform float uCloudCover;
uniform vec2 uCloudOff;
uniform vec2 uStars;
uniform float uSkyLitTh;
uniform float uSkyDip;
varying vec3 vDir;
${s}




vec3 grOut( vec3 c ) {
#ifdef TONE_MAPPING
c = toneMapping( c );
#endif
return linearToOutputTexel( vec4( c, 1.0 ) ).rgb;
}
void main() {
vec3 d = normalize( vDir );
float y = d.y;
vec3 col;
if ( y >= uStops.y )      col = mix( uUpper, uZenith, smoothstep( uStops.y, uStops.x, y ) );
else if ( y >= uStops.z ) col = mix( uHorizon, uUpper, smoothstep( uStops.z, uStops.y, y ) );
else                      col = mix( uGlow, uHorizon, smoothstep( uStops.w, uStops.z, y ) );


vec2 hd = d.xz / max( length( d.xz ), 1e-4 );
float azc = dot( hd, normalize( uSunDir.xz ) ) * 0.5 + 0.5;
float low = 1.0 - smoothstep( 0.0, 0.3, y );
col = mix( col, uGlow, pow( clamp( azc, 0.0, 1.0 ), 4.0 ) * low * uSunK.w );
col *= mix( uCloud.w, 1.0, azc );


float s = max( dot( d, uSunDir ), 0.0 );
float disc = smoothstep( uDisc.x, uDisc.y, s ) * uSunK.z;
if ( uDisc.z > 0.0 ) disc *= 1.0 - uDisc.z * grNoise( ( d - uSunDir ).xy * 600.0 );
col += uSun * ( pow( s, 8.0 ) * uSunK.x + pow( s, 64.0 ) * uSunK.y + disc );


float c = 0.0;
float band = smoothstep( 0.03, 0.12, y ) * ( 1.0 - smoothstep( 0.5, 0.85, y ) );
if ( band > 0.0 ) {
vec2 cp = d.xz / ( y + 0.05 ) * 0.9 + uCloud.yz * uTime + uCloudOff;
float n = grNoise( cp * vec2( 1.3, 4.0 ) ) * 0.55 + grNoise( cp * vec2( 2.7, 9.0 ) + 3.1 ) * 0.3 + grNoise( cp * vec2( 6.0, 17.0 ) + 7.7 ) * 0.15;
c = smoothstep( 0.52 - uCloudCover, 0.8 - uCloudCover, n ) * band;
vec3 cc = mix( uHorizon, uSun, 0.35 + 0.5 * azc ) * mix( 1.0, 0.65, smoothstep( 0.1, 0.6, y ) );
col = mix( col, cc, c * uCloud.x );
}


if ( uStars.y > 0.0 ) {
vec3 sp = d * 160.0;
vec3 sc = floor( sp );
float h = grHash( sc.xy + sc.z * 17.3 );
float h2 = fract( h * 91.7 );
float star = step( 1.0 - uStars.x, h ) * ( 1.0 - smoothstep( 0.06, 0.38, length( fract( sp ) - 0.5 ) ) );
star *= 0.6 + 0.4 * sin( uTime * ( 1.5 + 3.0 * h2 ) + 40.0 * h2 );
col += uStars.y * star * smoothstep( 0.03, 0.15, y ) * ( 1.0 - c * uCloud.x );
}


float f = 1.0 - smoothstep( 0.0, uFogMix, y );
vec3 fogO = linearToOutputTexel( vec4( uFog, 1.0 ) ).rgb;
vec3 outc = mix( grOut( col ), fogO, f * f * 0.92 );

float a = atan( d.x, -d.z );
float aa = max( fwidth( y ) * 1.5, 1e-5 );
if ( uCols > 0.0 ) {

float cx = a * uCols;
float ci = floor( cx );
float hv = grHash( vec2( ci, 3.7 ) );
float h = hv < 0.32 ? 0.0 : 0.010 + pow( grHash( vec2( ci, 9.1 ) ), 2.0 ) * 0.045 + step( 0.94, hv ) * 0.03;
h -= step( 0.5, fract( cx ) ) * step( 0.7, grHash( vec2( ci, 5.3 ) ) ) * 0.008;
float sk = ( 1.0 - smoothstep( h - aa, h + aa, y ) ) * step( 0.0005, h );
vec2 wc = vec2( floor( cx * 5.0 ), floor( y * 260.0 ) );
vec2 wf = vec2( fract( cx * 5.0 ), fract( y * 260.0 ) );
float lit = step( uSkyLitTh, grHash( wc + 0.37 ) ) * step( 0.004, y ) * step( y, h - 0.004 )
* step( 0.25, wf.x ) * step( wf.x, 0.75 ) * step( 0.3, wf.y ) * step( wf.y, 0.8 );
vec3 skc = mix( fogO, grOut( uUpper ) * uSkyK.y, uSkyK.x ) + grOut( uLit ) * lit;
outc = mix( outc, skc, sk * ( 0.65 + 0.35 * smoothstep( 0.0, 0.03, y ) ) * uSkyDip );
} else if ( uCols < 0.0 ) {

for ( float k = 0.0; k < 3.0; k ++ ) {
float h = ( 0.07 - 0.02 * k ) * ( 0.8 + 0.28 * sin( a * ( 8.0 + 3.0 * k ) + 2.1 * k + 0.6 ) + 0.1 * sin( a * ( 21.0 + 8.0 * k ) + k ) )
* mix( 0.5, 1.0, smoothstep( 0.0, 0.3, abs( a ) ) );
vec3 hc = linearToOutputTexel( vec4( uFog * mix( vec3( 1.0 ), uLit, 0.55 + 0.2 * k ), 1.0 ) ).rgb;
outc = mix( outc, mix( fogO, hc, smoothstep( -0.01, h, y ) ), ( 1.0 - smoothstep( h - aa, h + aa, y ) ) * uSkyDip );
}
}

outc = mix( outc, fogO, 1.0 - smoothstep( -0.03, 0.0, y ) );
gl_FragColor = vec4( outc, 1.0 );
}
`;




const tc=`
varying vec3 vGrWorld;
`;
const tl=`
vGrWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
`;
const td=`
varying vec3 vGrWorld;
uniform float uGrScroll; uniform float uTime;
uniform float uGrWave;
uniform vec3 uGrGround; uniform vec3 uGrShoulder; uniform vec3 uGrGrass;
uniform vec4 uGrBands;
uniform vec3 uGrPool;
uniform vec4 uGrPoolK;
uniform float uGrLampPhase;
uniform vec2 uGrLampRow;
${s}
float grNoiseP( vec2 p, float per ) {
vec2 i = floor( p ); vec2 f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
float y0 = mod( i.y, per ), y1 = mod( i.y + 1.0, per );
return mix( mix( grHash( vec2( i.x, y0 ) ), grHash( vec2( i.x + 1.0, y0 ) ), f.x ),
mix( grHash( vec2( i.x, y1 ) ), grHash( vec2( i.x + 1.0, y1 ) ), f.x ), f.y );
}
`;
const tu=`
{
vec2 gp = vec2( vGrWorld.x, vGrWorld.z - uGrScroll );
float ax = abs( gp.x );
float n1 = grNoiseP( gp * 0.125, ${(f.periodM/8).toFixed(1)} );
float n2 = grNoiseP( gp * 0.5 + vec2( 31.0, 0.0 ), ${(f.periodM/2).toFixed(1)} );
vec2 sc = floor( gp * 4.0 ); sc.y = mod( sc.y, ${(f.periodM*4).toFixed(1)} );
float n3 = grHash( sc );
vec3 c = uGrGround * mix( 0.78, 1.14, n1 );
float sh = 1.0 - smoothstep( uGrBands.x, uGrBands.y, ax + ( n2 - 0.5 ) * 1.2 );
c = mix( c, uGrShoulder * mix( 0.9, 1.08, n2 ), sh );
float gr = smoothstep( 0.58, 0.78, n1 * 0.55 + n2 * 0.45 ) * smoothstep( uGrBands.y, uGrBands.y + 2.5, ax );
c = mix( c, uGrGrass * mix( 0.8, 1.15, n2 ), gr * 0.75 );
if ( uGrWave > 0.0 ) {
float vd = length( vViewPosition ), fine = 1.0 - smoothstep( 24.0, 62.0, vd );
float n4 = grNoiseP( vec2( gp.x * 0.55 + n2 * 1.6, gp.y + uTime * 0.22 ), ${f.periodM.toFixed(1)} );

float dp = min( ( ax - uGrBands.x + 0.4 ) * 0.2 + ( n2 - 0.5 ) * 0.22, ( 0.66 - n1 * 0.8 - n2 * 0.2 ) * 5.0 + 2.5 * ( 1.0 - smoothstep( 6.2, 9.0, ax ) ) );
float aa = fwidth( dp ) + 0.004, e = dp - 0.05 - 0.05 * sin( uTime * 0.8 + n1 * 9.0 );
vec3 sand = uGrGrass * ( 0.95 + 0.1 * n3 * fine ) * mix( 0.58, 1.0, smoothstep( 0.02, 0.14, -dp ) );
vec3 sea = mix( vec3( 0.07, 0.56, 0.53 ), uGrGround, smoothstep( 0.0, 1.5, dp ) );
float rp = smoothstep( 0.8, 1.0, 1.0 - abs( 2.0 * n4 - 1.0 ) );
sea *= 1.0 + 0.3 * rp * fine;
c = mix( sand, sea, smoothstep( -aa, 0.08 + aa, e ) );
float wv = fract( dp * 1.7 + uTime * 0.09 + n1 * 0.7 );
float foam = smoothstep( 0.0, aa, e ) * ( 1.0 - smoothstep( 0.05, 0.05 + aa, e ) )
+ 0.55 * fine * smoothstep( 0.0, 0.03 + 1.7 * aa, wv ) * ( 1.0 - smoothstep( 0.05, 0.28, wv ) ) * smoothstep( 0.1, 0.3, dp ) * ( 1.0 - smoothstep( 0.3, 1.1, dp ) );
c = mix( c, vec3( 0.85, 0.92, 0.9 ), min( foam, 1.0 ) );

float rx = ax - uGrBands.x + 0.95, rw = step( 0.0, rx ), by = gp.y * 0.625 + 0.5 * rw + 0.25 * sign( gp.x );
float bh = grHash( vec2( mod( floor( by ), ${(f.periodM*0.625).toFixed(1)} ), 5.0 + sign( gp.x ) + 9.0 * rw ) ), jd = 0.5 - abs( fract( by ) - 0.5 );
float jt = 1.0 - 0.5 * fine * ( 1.0 - smoothstep( 0.02, 0.05, min( jd, 0.6 * abs( rx ) ) ) );
rx -= 0.95 + 0.4 * bh - 2.0 * max( 0.0, 0.12 - jd );
c = mix( c, uGrShoulder * mix( 1.0, 0.6, rw ) * ( 0.85 + 0.35 * bh + ( bh - 0.5 ) * ( fract( by ) - 0.5 ) ) * jt * ( 1.0 - 0.5 * rw * smoothstep( -0.3, -0.15, rx ) ),
1.0 - smoothstep( 0.0, 0.05 + 5.0 * aa, rx ) );


float gs = exp2( floor( log2( vd * 0.05 ) ) );
vec2 gc = gs * vec2( 0.9, 0.9 * gs + 0.9 ), gq = gp / gc, gf = ( fract( gq ) - 0.5 ) * gc;
float gh = grHash( floor( gq ) ), tw = abs( fract( gh * 31.0 + uTime * ( 0.2 + 0.2 * gh ) ) - 0.5 );
gf = sqrt( abs( ( viewMatrix * vec4( gf.x, 0.0, gf.y, 0.0 ) ).xy ) * ( 30.0 / vd ) * ( 1.0 + 0.012 * vd ) );
c += 4.0 * step( mix( 0.82, 0.4, smoothstep( 12.0, 36.0, vd - ax ) ), gh ) * ( 1.0 - smoothstep( 0.2, 0.8 - 4.0 * min( tw, 0.14 ), gf.x + gf.y ) ) * step( tw, 0.14 ) * smoothstep( 0.03, 0.12, dp )
* step( uGrBands.x + 0.5, abs( floor( gq.x ) + 0.5 ) * gc.x );
} else {
c *= 1.0 - 0.22 * ( 1.0 - smoothstep( 0.15, 0.7, abs( ax - uGrBands.z ) ) );
c *= mix( 0.62, 1.0, smoothstep( uGrBands.w, uGrBands.w + 0.7, ax ) );
c *= 0.93 + 0.07 * n3 + 0.1 * n3 * sh;
}
diffuseColor.rgb = c;
}
`;
const th=`
if ( uGrPool.r + uGrPool.g + uGrPool.b > 0.0 ) {
float grHp = 0.5 * uGrPoolK.w;
float grZl = ( mod( vGrWorld.z - uGrLampPhase + grHp, uGrPoolK.w ) - grHp ) / uGrPoolK.y;
float grZr = ( mod( vGrWorld.z - uGrLampPhase, uGrPoolK.w ) - grHp ) / uGrPoolK.y;
float grXl = ( vGrWorld.x + uGrPoolK.z ) / uGrPoolK.x;
float grXr = ( vGrWorld.x - uGrPoolK.z ) / uGrPoolK.x;
float grMl = max( 0.0, 1.0 - grXl * grXl - grZl * grZl );
float grMr = max( 0.0, 1.0 - grXr * grXr - grZr * grZr );
totalEmissiveRadiance += uGrPool * diffuseColor.rgb * ( grMl * grMl * grMl * uGrLampRow.x + grMr * grMr * grMr * uGrLampRow.y ) * step( uGrBands.w, abs( vGrWorld.x ) );
}
`;









const tm=`
varying vec2 vGrLocal;
attribute float aGrSeg;
uniform float uGrSegZ[ ${d} ];
`;
const tf=`
vGrLocal = position.xz;
transformed.z += uGrSegZ[ int( aGrSeg + 0.5 ) ];
`;
const tp=`
varying vec2 vGrLocal;
uniform vec3 uGrAsphaltMul; uniform vec3 uGrDashMul; uniform vec3 uGrEdgeMul;
uniform vec2 uGrPuddles;
uniform vec3 uGrPool;
uniform vec4 uGrPoolK;
uniform vec2 uGrPoolZ;
uniform vec2 uGrLampRow;
uniform vec3 uGrWet;
float grPud = 0.0;
${s}
`;



const ei=r/ey[1]*12;
const tg=`
#ifdef USE_MAP
{
float grL = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
float grPaint = smoothstep( 0.08, 0.30, grL );
float grDash = 1.0 - step( 0.1, abs( vMapUv.x - 0.5 ) );
vec3 grPaintMul = uGrEdgeMul + ( uGrDashMul - uGrEdgeMul ) * grDash;
diffuseColor.rgb *= uGrAsphaltMul + ( grPaintMul - uGrAsphaltMul ) * grPaint;
vec2 grP = vMapUv * vec2( 6.0, 12.0 );
float grN = grNoise( grP );
float grR = 1.0 - ( vGrLocal.y + ${(r/2).toFixed(1)} ) * ${(ei/r).toFixed(3)};
if ( grR > 0.0 ) grN = mix( grN, grNoise( vec2( grP.x, grP.y + ( grP.y < ${(1.5*ei).toFixed(1)} ? ${(ei*(d-2)).toFixed(1)} : ${(-2*ei).toFixed(1)} ) ) ), min( grR, 1.0 ) * smoothstep( 0.25, 0.35, uGrPuddles.x ) );
grPud = smoothstep( 1.0 - uGrPuddles.x, 1.08 - uGrPuddles.x, grN );
diffuseColor.rgb *= 1.0 - 0.25 * grPud;
}
#endif
`;







const tv=Number.isFinite(a.puddleReflectFloor)?eg(a.puddleReflectFloor,0,1):0.3;
const eO=Array.isArray(a.puddleFloorFadeM)&&a.puddleFloorFadeM[1]>a.puddleFloorFadeM[0]
?a.puddleFloorFadeM:[18,35];
const ty=Number.isFinite(a.poolPuddleGlint)&&a.poolPuddleGlint>=0?a.poolPuddleGlint:0.12;



const tb=`
roughnessFactor = roughnessFactor + ( uGrPuddles.y - roughnessFactor ) * smoothstep( 0.7, 1.0, grPud );
`;


const tw=`
float grWetF = 0.02 + 0.98 * pow( 1.0 - clamp( dot( normalize( vViewPosition ), normal ), 0.0, 1.0 ), 5.0 );
grWetF = max( grWetF, ${tv.toFixed(3)} * ( 1.0 - smoothstep( ${eO[0].toFixed(1)}, ${eO[1].toFixed(1)}, length( vViewPosition ) ) ) );
totalEmissiveRadiance += uGrWet * ( grPud * grWetF );
if ( uGrPool.r + uGrPool.g + uGrPool.b > 0.0 ) {
float grHp = 0.5 * uGrPoolK.w;
float grZl = ( mod( vGrLocal.y - uGrPoolZ.x + grHp, uGrPoolK.w ) - grHp ) / uGrPoolK.y;
float grZr = ( mod( vGrLocal.y - uGrPoolZ.y + grHp, uGrPoolK.w ) - grHp ) / uGrPoolK.y;
float grXl = ( vGrLocal.x + uGrPoolK.z ) / uGrPoolK.x;
float grXr = ( vGrLocal.x - uGrPoolK.z ) / uGrPoolK.x;
float grMl = max( 0.0, 1.0 - grXl * grXl - grZl * grZl );
float grMr = max( 0.0, 1.0 - grXr * grXr - grZr * grZr );
totalEmissiveRadiance += uGrPool * ( diffuseColor.rgb + ${ty.toFixed(3)} * grPud ) * ( grMl * grMl * grMl * uGrLampRow.x + grMr * grMr * grMr * uGrLampRow.y );
}
`;



const tk=`
reflectedLight.directSpecular *= 1.0 - 0.9 * smoothstep( 0.45, 0.7, grPud ) * ( 1.0 - smoothstep( 0.92, 1.0, grPud ) );
`;




const tx=`
varying float vGrWall;
varying float vGrSeed;
varying float vGrRoof;
uniform vec2 uGrRoofUv;
uniform float uGrTileInv;
uniform float uGrDark;
float grH1( float x ) { return fract( sin( x * 91.3458 ) * 47453.5453 ); }
`;
const tj=`
{
#ifdef USE_INSTANCING
vec3 grS = vec3( length( instanceMatrix[ 0 ].xyz ), length( instanceMatrix[ 1 ].xyz ), length( instanceMatrix[ 2 ].xyz ) );
float grSeed = fract( instanceMatrix[ 3 ].x * 0.731 ) * 17.0 + grS.x * 3.17 + grS.y * 1.37;
#else
vec3 grS = vec3( 1.0 ); float grSeed = 0.0;
#endif
vec3 grP = position * grS;
vec2 grUv = abs( normal.x ) > 0.5 ? vec2( grP.z, grP.y ) : vec2( grP.x, grP.y );
grUv = grUv * uGrTileInv + vec2( floor( grH1( grSeed ) * 4.0 ) * 0.25, floor( grH1( grSeed + 7.1 ) * 2.0 ) * 0.5 );
if ( abs( normal.y ) > 0.5 ) grUv = uGrRoofUv;
#ifdef USE_MAP
vMapUv = grUv;
#endif
#ifdef USE_EMISSIVEMAP
vEmissiveMapUv = grUv;
#endif
#ifdef USE_COLOR
vGrWall = step( 0.95, color.r ) * step( uGrDark, grH1( grSeed + 3.3 ) );
#else
vGrWall = step( uGrDark, grH1( grSeed + 3.3 ) );
#endif
vGrSeed = grSeed;
vGrRoof = step( 0.5, abs( normal.y ) );
}
`;
const tq=`
varying float vGrWall;
varying float vGrSeed;
varying float vGrRoof;
uniform vec3 uGrBounce;
uniform vec2 uGrWin;
uniform vec3 uGrWinTex;
uniform vec4 uGrSnow;
${s}
`;
const tz=`
diffuseColor.rgb = diffuseColor.rgb + ( uGrSnow.rgb - diffuseColor.rgb ) * ( uGrSnow.a * vGrRoof );
`;
const tE=`
totalEmissiveRadiance *= vGrWall;
#ifdef USE_EMISSIVEMAP
if ( uGrWin.x > 0.0 || uGrWin.y > 0.0 ) {
vec2 grCell = floor( vEmissiveMapUv * vec2( 4.0, 2.0 ) );
if ( grHash( grCell + vec2( vGrSeed * 7.31, 1.7 ) ) < uGrWin.y ) totalEmissiveRadiance = vec3( 0.0 );
if ( grHash( grCell * 1.37 + vec2( 11.0, vGrSeed * 3.17 ) ) < uGrWin.x ) {
vec2 grF = fract( vEmissiveMapUv * vec2( 4.0, 2.0 ) );
float grM = step( 0.2, grF.x ) * step( grF.x, 0.8 ) * step( 0.30, grF.y ) * step( grF.y, 0.77 );
float grG = mix( 0.55, 1.0, clamp( ( grF.y - 0.30 ) / 0.47, 0.0, 1.0 ) );
totalEmissiveRadiance += emissive * uGrWinTex * ( grM * grG * vGrWall );
}
}
#endif
totalEmissiveRadiance += diffuseColor.rgb * uGrBounce;
`;




const eC=`
attribute float iEmit;
varying vec3 vGrEmit;
varying vec4 vGrEx;
uniform float uTime;
uniform vec3 uGrBlink;
uniform float uGrEmitGain;
`;
const eL=`
#ifdef USE_COLOR
vGrEmit = max( color.rgb - 1.0, vec3( 0.0 ) ) * iEmit * uGrEmitGain;
vGrEx = vec4( max( color.rgb - 1.0, vec3( 0.0 ) ), 1.0 - iEmit );
#else
vGrEmit = vec3( 0.0 );
vGrEx = vec4( 0.0 );
#endif
#if defined( GR_BLINK ) && defined( USE_INSTANCING )
vGrEmit *= smoothstep( uGrBlink.y, uGrBlink.z, sin( uTime * uGrBlink.x + instanceMatrix[ 3 ].x * 2.31 ) );
#endif
`;





const tT=`
#ifdef USE_INSTANCING
transformed *= instanceMatrix[ 3 ].x < 0.0 ? uGrLampRow.x : uGrLampRow.y;
#endif
`;
const es=[1.8,2.8];
const eD=`
varying vec3 vGrEmit;
varying vec4 vGrEx;
uniform float uGrUnlit;
`;
const eU=`
diffuseColor.rgb = min( diffuseColor.rgb, vec3( 1.0 ) );
if ( uGrUnlit > 0.0 ) {
float grM = max( max( vGrEx.r, vGrEx.g ), vGrEx.b );
if ( grM > 0.0 ) diffuseColor.rgb = mix( diffuseColor.rgb, vGrEx.rgb * ( 0.5 / grM ), uGrUnlit * vGrEx.a );
}
`;
const eH=`
totalEmissiveRadiance += vGrEmit;
`;



const tA=`
#include <common>
#include <fog_pars_vertex>
uniform vec2 uWind;
varying vec2 vUv;
varying float vSeed;
void main() {
#ifdef USE_INSTANCING
vec3 base = ( modelMatrix * vec4( instanceMatrix[ 3 ].xyz, 1.0 ) ).xyz;
float w = length( instanceMatrix[ 0 ].xyz );
float h = length( instanceMatrix[ 1 ].xyz );
vSeed = fract( instanceMatrix[ 3 ].x * 0.137 + w * 0.71 + h * 0.031 );
#else
vec3 base = ( modelMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
float w = 1.0; float h = 1.0; vSeed = 0.0;
#endif
vec3 right = vec3( viewMatrix[ 0 ][ 0 ], 0.0, viewMatrix[ 2 ][ 0 ] );
right /= max( length( right ), 1e-4 );
float yy = position.y;
vec3 wp = base + right * position.x * w * mix( 0.55, 1.5, yy ) + vec3( 0.0, yy * h, 0.0 );
wp.xz += uWind * yy * yy * h;
vUv = vec2( position.x + 0.5, yy );
vec4 mvPosition = viewMatrix * vec4( wp, 1.0 );
gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}
`;
const tN=`
#include <common>
#include <fog_pars_fragment>
uniform vec3 uColBottom; uniform vec3 uColTop; uniform vec3 uEmber; uniform vec3 uGlow;
uniform vec4 uSmokeK;
uniform float uGlowBounce;
uniform float uTime;
varying vec2 vUv;
varying float vSeed;
${s}


float grSmokeN( vec2 p ) { return grNoise( p * 6.0 ) * 0.62 + grNoise( p * 13.0 + 5.3 ) * 0.38; }
void main() {


float y = clamp( vUv.y, 0.0, 1.0 );
float t = uTime * ( uSmokeK.x + uSmokeK.y * vSeed );

float wob = ( grSmokeN( vec2( vSeed * 5.0, y * 0.6 - t * 0.5 ) ) - 0.5 ) * 0.3 * ( 0.15 + y );
float halfW = mix( 0.14, 0.48, pow( y, 0.6 ) );
float dx = ( vUv.x - 0.5 - wob ) / halfW;

float n1 = grSmokeN( vec2( vUv.x * 0.8 + vSeed * 3.1, y * 1.4 - t * 2.0 ) );
float n2 = grSmokeN( vec2( vUv.x * 1.7 + vSeed * 7.3, y * 3.0 - t * 3.3 ) );
float n = n1 * 0.6 + n2 * 0.4;
float prof = 1.0 - smoothstep( 0.45, 1.0, abs( dx ) );
float dens = prof * mix( 0.5, 1.0, smoothstep( 0.2, 0.75, n ) );
dens *= smoothstep( 0.0, 0.35, prof * ( 0.55 + 0.8 * n ) );
dens *= smoothstep( 0.0, 0.04, y ) * ( 1.0 - smoothstep( 0.55, 1.0, y + ( 0.5 - n ) * 0.25 ) );
vec3 col = mix( uColBottom, uColTop, smoothstep( 0.0, 0.7, y ) ) * ( 0.75 + 0.5 * n );
col += uGlow * uGlowBounce * smoothstep( 0.2, 1.0, y ) * ( 0.5 + 0.5 * dx );
float ember = ( 1.0 - smoothstep( 0.0, 0.05, y ) ) * ( 1.0 - smoothstep( 0.1, 0.7, abs( dx ) ) )
* ( 0.55 + 0.45 * sin( uTime * uSmokeK.w + vSeed * 20.0 + n * 6.0 ) );
col = mix( col, uEmber, clamp( ember, 0.0, 1.0 ) );
gl_FragColor = vec4( col, clamp( dens * uSmokeK.z + ember * 0.6, 0.0, 1.0 ) );
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}
`;





const tR=`
attribute float aPhase;
uniform vec3 uBox; uniform vec3 uCenter; uniform float uScroll; uniform float uTime; uniform float uSpeed;
uniform float uSize; uniform float uPx;
uniform float uFall; uniform float uSway; uniform float uFlicker;
varying float vA; varying vec3 vTurn;
void main() {
float turn = aPhase * 40.0 + uTime * ( 0.8 + aPhase );
vTurn = vec3( cos( turn ), sin( turn ), 0.35 + 0.65 * abs( cos( turn * 1.3 ) ) );
vec3 drift = vec3( uTime * uSpeed + sin( uTime * 0.37 + aPhase * 6.283 ) * 0.6 * uSway,
uFall * uTime + sin( uTime * 0.53 + aPhase * 12.566 ) * 0.35 * uSway,
uScroll + cos( uTime * 0.29 + aPhase * 6.283 ) * 0.6 * uSway );
vec3 lo = uCenter - 0.5 * uBox;
vec3 p = lo + mod( position * uBox + drift - lo, uBox );
vec4 mv = viewMatrix * vec4( p, 1.0 );
gl_Position = projectionMatrix * mv;
float dist = max( -mv.z, 0.1 );
gl_PointSize = max( 1.0, uSize * uPx * ( 0.6 + 0.8 * fract( aPhase * 7.13 ) ) / dist );
vec3 q = abs( p - uCenter ) / ( 0.5 * uBox );
float edge = 1.0 - smoothstep( 0.7, 1.0, max( q.x, max( q.y, q.z ) ) );
vA = edge * mix( 1.0, 0.55 + 0.45 * sin( uTime * ( 1.5 + aPhase ) + aPhase * 40.0 ), uFlicker ) * smoothstep( 1.5, 4.0, dist );
}
`;
const tI=`
uniform vec3 uColor; uniform float uOpacity;
uniform float uStreak; uniform float uSlant;
varying float vA; varying vec3 vTurn;
void main() {
vec2 p = gl_PointCoord - 0.5;
float a;
if ( uStreak > 0.0 ) {
float cs = cos( uSlant ), sn = sin( uSlant );
vec2 q = vec2( cs * p.x - sn * p.y, sn * p.x + cs * p.y );
a = ( 1.0 - smoothstep( 0.0, uStreak, abs( q.x ) ) ) * ( 1.0 - smoothstep( 0.3, 0.5, abs( q.y ) ) );
} else if ( uStreak < 0.0 ) {
vec2 q = vec2( vTurn.x * p.x - vTurn.y * p.y, vTurn.y * p.x + vTurn.x * p.y );
a = 1.0 - smoothstep( 0.34, 0.46, length( vec2( q.x * ( 1.5 + 1.4 * q.y ) / vTurn.z, q.y ) ) );
} else {
a = 1.0 - smoothstep( 0.1, 0.5, length( p ) );
}
gl_FragColor = vec4( uColor, a * vA * uOpacity );
#include <tonemapping_fragment>
#include <colorspace_fragment>
}
`;







const _=a.slots;
const b=_.length;
const tS=_.indexOf('barricade'),tO=_.indexOf('sandbags'),tC=_.indexOf('car');
const eM=_.indexOf('building'),eo=_.indexOf('tree'),tL=_.indexOf('rubble');
const N=_.indexOf('lamppost'),z=_.indexOf('smoke');

const eF=[N,tS,tO,tC,eM,eo,tL];

const eP=Object.freeze({
barricade:B.barricade,sandbags:B.sandbags,car:B.car,building:B.building,
tree:B.tree,rubble:B.rubble,lamppost:B.lamp,smoke:B.smoke,
});

const ec=_.map((t)=>{
let s=0;
for(const a in G)if(G[a].slot===t)s=Math.max(s,G[a].per);
return Math.max(L.props[t]|0,d*s);
});
const tD=a.edgeClearX;
const u=a.swapDip;
const tU=a.hiddenBeyondZ;
const tH=d;

const tM=1.12;
const l=B.lamp.pitch;
const tF=B.lamp.x-tM;


const tP=ew(B.lamp.offset-r/2,l);
const tG=ew(B.lamp.offset+l/2-r/2,l);
const e=16;
const el=n.props.windowLitFraction;


const ed=Number.isFinite(a.puddleReflect)&&a.puddleReflect>=0?a.puddleReflect:0.3;

function ew(B,t){const a=B%t;return a<0?a+t:a;}
const eu=[1,1,1];

function tV(p){eu[0]=p.r;eu[1]=p.g;eu[2]=p.b;return eu;}


const m={};
let x=0;
for(const[N,t]of[
['zenith',3],['upper',3],['horizon',3],['glow',3],['disc',3],['fog',3],['lit',3],
['stops',4],['fogMix',1],['sunDir',3],['sunK',4],['cloud',4],['skyK',2],['discK',3],['cover',1],['stars',2],['litTh',1],
['gGround',3],['gShoulder',3],['gGrass',3],['gBand',2],['gRough',1],['gWave',1],['pool',3],['poolR',2],
['asphalt',3],['dash',3],['edge',3],['curb',3],['puddles',2],['rough',1],
['bColor',3],['bWin',3],['bWinE',1],['bDark',1],['bBounce',1],['bWinAD',2],['snow',4],
['lampGain',1],['beaconGain',1],['blinkDuty',2],['unlit',1],
['smBottom',3],['smTop',3],['smEmber',3],['smGlowBounce',1],['smAlpha',1],
['farScale',1],
]){m[N]=x;x+=t;}

const p=new y();
function i(e,o,a,d=1){p.setHex(a);e[o]=p.r*d;e[o+1]=p.g*d;e[o+2]=p.b*d;}
function $(e,o,n,a){
p.setHex(n);const b=p.r,t=p.g,g=p.b;
p.setHex(a);e[o]=b/p.r;e[o+1]=t/p.g;e[o+2]=g/p.b;
}
function eG(a,d=1){p.setHex(a);return[p.r*d,p.g*d,p.b*d];}
const tY=(()=>{
for(let i=0;i<K.length;i++)if(K[i].road.pools)return K[i].road.pools.radius;
return[1,1];
})();


function ek(B){
const v=new Float64Array(x);
const S=B.sky;
i(v,m.zenith,S.zenith);i(v,m.upper,S.upper);i(v,m.horizon,S.horizon);i(v,m.glow,S.glow);
i(v,m.disc,S.disc.color);i(v,m.fog,B.fog.color);i(v,m.lit,S.skyline.litColor,S.skyline.lit);
for(let i=0;i<4;i++)v[m.stops+i]=S.stops[i];
v[m.fogMix]=S.fogMix;
const r=S.disc.azimuthDeg*en,t=S.disc.elevationDeg*en;
const p=new C(Math.sin(r)*Math.cos(t),Math.sin(t),-Math.cos(r)*Math.cos(t)).normalize();
v[m.sunDir]=p.x;v[m.sunDir+1]=p.y;v[m.sunDir+2]=p.z;
v[m.sunK]=S.disc.haloWide;v[m.sunK+1]=S.disc.haloTight;v[m.sunK+2]=S.disc.boost;v[m.sunK+3]=S.horizonWarm;
v[m.cloud]=S.cloud.opacity;v[m.cloud+1]=S.cloud.drift[0];v[m.cloud+2]=S.cloud.drift[1];v[m.cloud+3]=S.awayDarken;
v[m.skyK]=S.skyline.mix;v[m.skyK+1]=S.skyline.dark;
v[m.discK]=S.disc.edge[0];v[m.discK+1]=S.disc.edge[1];v[m.discK+2]=S.disc.mottle;
v[m.cover]=S.cloud.cover;
v[m.stars]=S.stars.density;v[m.stars+1]=S.stars.gain;
v[m.litTh]=1-S.skyline.litDensity;
i(v,m.gGround,B.ground.ground);i(v,m.gShoulder,B.ground.shoulder);i(v,m.gGrass,B.ground.grass);
const e=B.road.pools;
const u=B.ground.band||f.shoulder;
v[m.gBand]=u[0];v[m.gBand+1]=u[1];v[m.gRough]=B.ground.rough||n.material.asphalt.roughness;v[m.gWave]=B.ground.wave||0;
if(e)i(v,m.pool,e.color,e.intensity);
const d=e?e.radius:tY;
v[m.poolR]=d[0];v[m.poolR+1]=d[1];
const P=n.road;
$(v,m.asphalt,B.road.asphalt,P.asphalt);$(v,m.dash,B.road.dash,P.dash);
$(v,m.edge,B.road.edge,P.edge);$(v,m.curb,B.road.curb,P.curb);
v[m.puddles]=B.road.puddles;v[m.puddles+1]=B.road.puddleRoughness;v[m.rough]=B.road.roughness;
const a=B.building;
$(v,m.bColor,a.color,n.props.building);
i(v,m.bWin,a.windowColor);v[m.bWinE]=a.windowEmissive;v[m.bDark]=a.darkFraction;v[m.bBounce]=a.bounce;
v[m.bWinAD]=Math.max(0,(a.litFraction-el)/(1-el));
v[m.bWinAD+1]=Math.max(0,(el-a.litFraction)/el);
i(v,m.snow,a.snowColor);v[m.snow+3]=a.roofSnow;
v[m.lampGain]=B.lamps.gain;v[m.beaconGain]=B.beacon.gain;
v[m.blinkDuty]=B.beacon.blinkDuty[0];v[m.blinkDuty+1]=B.beacon.blinkDuty[1];
v[m.unlit]=B===K[0]?0:1;
const L=B.smoke;
i(v,m.smBottom,L.bottom);i(v,m.smTop,L.top);i(v,m.smEmber,L.emberColor,L.ember);
v[m.smGlowBounce]=L.glowBounce;v[m.smAlpha]=L.alpha;
v[m.farScale]=B.fog.farScale;

const c=[],o=[];
for(let s=0;s<b;s++){
const i=_[s];
const a=B.props[i];
const n=G[a.kind];
const p=!!n.builtin;
const r=p?eP[a.kind]:n.layout;
const L=a.layout?Object.freeze(Object.assign({},r,a.layout)):r;
const t=(!p&&L.frost!==undefined&&n.colors&&n.colors.frost!==undefined)?eG(n.colors.frost):null;
c.push(Object.freeze({kind:a.kind,def:n,builtin:p,weight:a.weight,layout:L,tint:a.tint||null,
far:(a.layout&&a.layout.far!==undefined)?a.layout.far:1,frost:t}));

o.push(Object.freeze({kind:i,def:G[i],builtin:true,weight:a.weight,layout:eP[i],tint:null,far:1,frost:null}));
}
const D=B.weather;
const T=Object.freeze({
kind:D.kind,color:eG(D.color,D.gain),opacity:D.opacity,blending:D.blend==='add'?AdditiveBlending:NormalBlending,
density:D.density,size:D.size,drift:D.drift,fall:D.fall,sway:D.sway,streak:D.streak,slant:D.slant,flicker:D.flicker,box:D.box,
});
const s=L.anchor?_.indexOf(L.anchor):-1;
return Object.freeze({
d:B,v,slots:Object.freeze(c),fallback:Object.freeze(o),weather:T,cols:{hills:-1,none:0}[S.skyline.shape]??S.skyline.cols,
lamps:B.lamps,blinkRate:B.beacon.blinkRate,
smoke:Object.freeze({chance:L.chance,w:L.w,h:L.h,anchor:s}),
});
}
const k=K.map(ek);

const ex=NIGHT_DISTRICTS.map((a,t)=>Object.freeze({...ek(a),base:k[t]}));



function tB(t){
if(t&&typeof t==='object'&&t.nightOf){
for(let i=0;i<ex.length;i++)if(ex[i].d.nightOf===t.nightOf)return ex[i];
return null;
}
if(t&&typeof t==='object'){
for(let i=0;i<k.length;i++)if(k[i].d===t||k[i].d.id===t.id)return k[i];
return null;
}
for(let i=0;i<k.length;i++)if(i===t||k[i].d.id===t)return k[i];
return null;
}










export function makeSkyMaterial(a){
const m=n.sky;
const r=m.sunAzimuthDeg*en,t=m.sunElevationDeg*en;
const i=new C(Math.sin(r)*Math.cos(t),Math.sin(t),-Math.cos(r)*Math.cos(t)).normalize();
const L=F.fogColor;
const o=w(n.props.windowLit).multiplyScalar(D.skylineLit);
const S=K[0].sky;
const g=new ef({
name:'env.sky',
uniforms:{
uZenith:{value:w(m.zenith)},uUpper:{value:w(m.upper)},uHorizon:{value:w(m.horizon)},
uGlow:{value:w(m.glow)},uSun:{value:w(m.sun)},uFog:{value:w(L)},
uSkyK:{value:new h(D.skylineMix,D.skylineDark)},uLit:{value:o},
uStops:{value:new I(m.stops.zenith,m.stops.upper,m.stops.horizon,m.stops.glow)},
uFogMix:{value:m.fogMix!==undefined?m.fogMix:F.skyFogMix},
uSunDir:{value:i},
uSunK:{value:new I(D.haloWide,D.haloTight,D.discBoost,D.horizonWarm)},
uCloud:{value:new I(D.cirrus,D.cirrusDrift[0],D.cirrusDrift[1],D.awayDarken)},
uCols:{value:D.skylineCols},
uTime:eS(a),
uDisc:{value:new C(S.disc.edge[0],S.disc.edge[1],S.disc.mottle)},
uCloudCover:{value:S.cloud.cover},
uCloudOff:{value:new h(0,0)},
uStars:{value:new h(S.stars.density,S.stars.gain)},
uSkyLitTh:{value:1-S.skyline.litDensity},
uSkyDip:{value:1},
},
vertexShader:ts,
fragmentShader:to,
side:BackSide,
depthWrite:false,
fog:false,
});
return g;
}


function R(e,G,i,a,n,s,k){
for(const a in G)e.uniforms[a]=G[a];
if(i)e.vertexShader=e.vertexShader.replace('#include <common>','#include <common>\n'+i);
if(n)e.vertexShader=e.vertexShader.replace(a,a+'\n'+n);
if(s)e.fragmentShader=e.fragmentShader.replace('#include <common>','#include <common>\n'+s);
for(let i=0;i<k.length;i+=2){
e.fragmentShader=e.fragmentShader.replace(k[i],k[i]+'\n'+k[i+1]);
}
}





const ee=new C();

export class Environment{
constructor(a){
this.ctx=a;

this.sky=null;
this.ground=null;
this.segments=[];
this.curbs=null;
this.props=new Map();
this.dust=null;
this.smoke=null;

this._segZ=new Float64Array(d);
this._segG=new Float64Array(d);

this._anchor=0.5;this._anchor=0;
this._dist=0.5;this._dist=0;
this._seed=eE;
this._density=ea.high.propDensity;
this._per=Object.create(null);
this._ring=[];
this._mats=[];
this._ownSky=false;
this._skyMat=null;
this._dustMat=null;
this._dustCap=0;
this._groundU=null;
this._shadowType=null;
this._built=false;
this._params=null;

this._fogActive=false;
this._fogT=0;this._fogDur=0;
this._fogFromN=0;this._fogFromF=0;this._fogToN=0;this._fogToF=0;
this._lastTick=-1;
this._offQuality=null;


this._T=k[0];
this._vCur=new Float64Array(k[0].v);
this._vFrom=new Float64Array(x);
this._fadeOn=false;this._fadeT0=0;this._fadeDur=1;this._fadeK=1;
this._dipSwapped=true;this._halfDone=true;
this._wTheme=k[0].weather;
this._wBox=k[0].weather.box;
this._wOp0=k[0].weather.opacity;
this._dip0=1;
this._litMode=k[0].lamps.lit;
this._boOn=false;this._boT0=0.5;this._boT0=0;this._boDur=0.5;this._boDur=1;
this._blinkRate=k[0].blinkRate;
this._fogFade=false;
this._dfFromN=0;this._dfFromF=0;this._dfToN=0;this._dfToF=0;
this._cloudP=new Float64Array(2);this._cloudDrift=new Float64Array(2);this._cloudT=0;
this._fallbackMs=0;

this._slotMesh=new Array(b).fill(null);
this._slotCast=new Array(b).fill(false);
this._geoKind=_.slice();
this._tSlot=k[0].slots.slice();
this._drain=new Int32Array(b);
this._views=_.map(()=>new Map());
this._kindH=Object.create(null);
this._adopted=false;
this._proxies=[];
this._dry=false;
this._recN=new Int32Array(b);
this._foot=new Float32Array(128);this._footN=0;
this._keep=0;this._footZ=0;this._side=0;
this._recX=new Float64Array(b*e);
this._recZ=new Float64Array(b*e);
this._recSY=new Float64Array(b*e);
this._lampBits=null;
this._treeOut=0;
this._roadU=null;this._roadMat=null;this._bU=null;this._buildingMat=null;this._bBase=new y(1,1,1);
this._hasWindows=false;
this._lampU=null;this._beaconU=null;


this._onSkyRender=(s,k,e)=>{
const m=this.sky;
ee.setFromMatrixPosition(e.matrixWorld);
m.position.copy(ee);
m.updateMatrix();
m.matrixWorld.copy(m.matrix);
};
this._onDustRender=(s,k,e)=>{
const a=this._dustMat.uniforms;
const t=this._wBox;
ee.setFromMatrixPosition(e.matrixWorld);
a.uCenter.value.set(ee.x,t[1]*0.5,ee.z-t[2]*0.5-1);
s.getDrawingBufferSize(eI);
a.uPx.value=0.5*eI.y*e.projectionMatrix.elements[5];
};
}


build(){
if(this._built)return this;
const a=this.ctx;
const B=a.render;
const o=B.scene;
const e=B.textures||null;
const u=(a.quality&&a.quality.params)?a.quality.params:ea.high;
this._params=u;
this._density=u.propDensity;
this._shadowType=u.shadowType;
const t=eS(a);

if(!o.fog)o.fog=new Fog(F.fogColor,S.fog.near,u.fogFar);


const D=B.materials;
this._skyMat=(D&&typeof D.sky==='function')?D.sky():null;
if(!this._skyMat){this._skyMat=makeSkyMaterial(a);this._ownSky=true;}
this.sky=new eh(new SphereGeometry(L.skyRadius,L.skySegments[0],L.skySegments[1]),this._skyMat);
this.sky.name='env.sky';
this.sky.renderOrder=-10;
this.sky.frustumCulled=false;
this.sky.matrixAutoUpdate=false;
this.sky.onBeforeRender=this._onSkyRender;
o.add(this.sky);


const P=n.material;
const v=k[0].v;
this._lampRowU={value:new h(1,1)};
this._lampCastHold=false;
this._groundU={
uGrLampRow:this._lampRowU,
uGrScroll:{value:0},
uGrGround:{value:w(n.ground)},
uGrShoulder:{value:w(n.road.shoulder)},
uGrGrass:{value:w(f.grass)},
uGrBands:{value:new I(f.shoulder[0],f.shoulder[1],f.ditchX,f.gutterX)},
uGrPool:{value:new C(v[m.pool],v[m.pool+1],v[m.pool+2])},
uGrPoolK:{value:new I(v[m.poolR],v[m.poolR+1],tF,l)},
uGrLampPhase:{value:0},uGrWave:{value:0},uTime:t,
};
const s=new W({name:'env.ground',color:0xFFFFFF,roughness:P.asphalt.roughness,metalness:0});
const J=this._groundU;
s.onBeforeCompile=(e)=>{
R(e,J,tc,'#include <worldpos_vertex>',tl,td,
['#include <color_fragment>',tu,'#include <emissivemap_fragment>',th]);
};
s.customProgramCacheKey=()=>'gr:ground';
this._mats.push(s);
const x=new et(L.groundSize[0],L.groundSize[1],1,1);
x.rotateX(-Z);
this.ground=new eh(x,s);
this.ground.name='env.ground';
this.ground.position.set(0,f.y,f.centerZ);
this.ground.receiveShadow=true;
this.ground.matrixAutoUpdate=false;
this.ground.updateMatrix();
o.add(this.ground);


const M=e&&e.road?e.road:null;
const p=new W({
name:'env.road',map:M,color:M?0xFFFFFF:n.road.asphalt,
roughness:P.asphalt.roughness,metalness:P.asphalt.metalness,
});
const X=this._roadU={
uGrAsphaltMul:{value:new C(1,1,1)},uGrDashMul:{value:new C(1,1,1)},uGrEdgeMul:{value:new C(1,1,1)},
uGrPuddles:{value:new h(v[m.puddles],v[m.puddles+1])},
uGrPool:J.uGrPool,uGrPoolK:J.uGrPoolK,
uGrPoolZ:{value:new h(tP,tG)},
uGrWet:{value:w(n.sky.horizon).multiplyScalar(ed)},
uGrSegZ:{value:new Float32Array(d)},
uGrLampRow:this._lampRowU,
};
p.onBeforeCompile=(e)=>{
R(e,X,tm,'#include <begin_vertex>',tf,tp,
['#include <map_fragment>',tg,'#include <roughnessmap_fragment>',tb,'#include <emissivemap_fragment>',tw,
'#include <lights_fragment_end>',tk]);
};
p.customProgramCacheKey=()=>'gr:road';
this._roadMat=p;
this._mats.push(p);



const r=[];
for(let k=0;k<d;k++){
const e=ti(k,M);
e.setAttribute('aGrSeg',new H(new Float32Array(e.attributes.position.count).fill(k),1));
r.push(e);
}
const i=new eh(g(r,'road'),p);
i.name='env.road';
i.receiveShadow=true;
i.matrixAutoUpdate=false;
i.frustumCulled=false;
i.updateMatrix();
this.segments.push(i);
o.add(i);


const A=new W({name:'env.prop',vertexColors:true,roughness:P.asphalt.roughness,metalness:0});
const y=new W({name:'env.car',vertexColors:true,roughness:P.car.roughness,metalness:P.car.metalness});

const E=this._lampU={uTime:t,uGrBlink:{value:new C(T.blinkRate,T.blinkDuty[0],T.blinkDuty[1])},
uGrEmitGain:{value:v[m.lampGain]},uGrUnlit:{value:v[m.unlit]},uGrLampRow:this._lampRowU};
const Q=this._beaconU={uTime:t,uGrBlink:{value:new C(T.blinkRate,T.blinkDuty[0],T.blinkDuty[1])},
uGrEmitGain:{value:v[m.beaconGain]},uGrUnlit:{value:v[m.unlit]}};
const Y=new W({name:'env.lamp',vertexColors:true,roughness:P.metal.roughness,metalness:P.metal.metalness});
Y.onBeforeCompile=(e)=>{
R(e,E,eC,'#include <color_vertex>',eL,eD,
['#include <color_fragment>',eU,'#include <emissivemap_fragment>',eH]);

e.vertexShader=e.vertexShader.replace('#include <common>','#include <common>\nuniform vec2 uGrLampRow;')
.replace('#include <begin_vertex>','#include <begin_vertex>\n'+tT);
};
Y.customProgramCacheKey=()=>'gr:envlamp';
const j=new W({name:'env.barricade',vertexColors:true,roughness:P.asphalt.roughness,metalness:0});
j.defines={GR_BLINK:''};
j.onBeforeCompile=(e)=>{
R(e,Q,eC,'#include <color_vertex>',eL,eD,
['#include <color_fragment>',eU,'#include <emissivemap_fragment>',eH]);
};
j.customProgramCacheKey=()=>'gr:envblink';
const K=e&&e.facade?e.facade:null;
const q=e&&e.windows?e.windows:null;
this._hasWindows=!!q;
const U=new W({
name:'env.building',vertexColors:true,map:K,color:K?0xFFFFFF:n.props.building,
emissiveMap:q,emissive:q?n.props.windowLit:0x000000,
emissiveIntensity:q?n.props.windowLitEmissive:0,
roughness:P.cloth.roughness,metalness:0,
});
this._bBase.copy(U.color);
this._buildingMat=U;
const $=this._bU={
uGrRoofUv:{value:new h(0.02,0.98)},
uGrTileInv:{value:1/eV},
uGrDark:{value:eY},
uGrBounce:{value:w(F.fogColor).multiplyScalar(eB)},
uGrWin:{value:new h(v[m.bWinAD],v[m.bWinAD+1])},
uGrWinTex:{value:w(n.props.windowLit)},
uGrSnow:{value:new I(v[m.snow],v[m.snow+1],v[m.snow+2],v[m.snow+3])},
};
U.onBeforeCompile=(e)=>{
R(e,$,tx,'#include <uv_vertex>',tj,tq,
['#include <color_fragment>',tz,'#include <emissivemap_fragment>',tE]);
};
U.customProgramCacheKey=()=>'gr:building';
this._mats.push(A,y,Y,j,U);


const ee={barricade:j,sandbags:A,car:y,building:U,tree:A,rubble:A,lamppost:Y};
const en={barricade:eJ,sandbags:eQ,car:eZ,building:e$,tree:e_,rubble:te,lamppost:tt};
for(let s=0;s<b;s++){
const a=_[s];
if(s===z)continue;
const e=a==='barricade'||a==='lamppost';
const m=this._ringMesh(a,en[a](),ee[a],ec[s],true,true,e);
this._slotMesh[s]=m;
this._slotCast[s]=m.castShadow;
this._views[s].set(a,m.geometry);
this._per[a]=G[a].per;
m.count=d*this._per[a];
m.geometry.computeBoundingBox();
this._kindH[a]=m.geometry.boundingBox.max.y;
}
this._lampBits=new Uint8Array(ec[N]);

this._ringMesh('manhole',tn(),A,c.max*d,false,true,false);
this._per.manhole=c.max;


const O=new ef({
name:'env.smoke',
uniforms:UniformsUtils.merge([UniformsLib.fog,{
uColBottom:{value:w(n.props.smoke[0])},
uColTop:{value:w(n.props.smoke[1])},
uEmber:{value:w(n.fx.flame).multiplyScalar(V.ember)},
uGlow:{value:w(n.sky.glow)},
uSmokeK:{value:new I(V.rise,V.riseVar,V.alpha,V.emberFlicker)},
uGlowBounce:{value:V.glowBounce},
uWind:{value:new h(V.wind[0],V.wind[1])},
}]),
vertexShader:tA,
fragmentShader:tN,
transparent:true,
depthWrite:false,
blending:NormalBlending,
fog:true,
});
O.uniforms.uTime=t;
this._smokeMat=O;
this.smoke=this._ringMesh('smoke',tr(),O,ec[z],false,false,false,true);
this.smoke.renderOrder=1;
this._slotMesh[z]=this.smoke;
this._per.smoke=G.smoke.per;
this.smoke.count=d*this._per.smoke;


this.curbs=new em(ta(),A,L.curbs);


this._initInstanced(this.curbs,'env.curbs',L.curbs,false,true,true);
this._ring.push(this.curbs);
o.add(this.curbs);


this._buildDust(o,t);


this._built=true;
this._layoutAll();
this.applyQuality(u);
if(this._T!==k[0]){const e=this._T.d;this._T=k[0];this.setDistrict(e,0);}
if(a.events&&typeof a.events.on==='function'){
this._offQuality=a.events.on('quality:change',(t)=>{if(t&&t.params)this.applyQuality(t.params);});
}
return this;
}






get district(){return this._T.d;}


scroll(a){
if(!this._built)return;
if(a>0){
this._dist+=a;
this._anchor+=a;
for(let k=0;k<d;k++){
this._segZ[k]+=a;
let t=d;
while(this._segZ[k]>=ev&&t-- >0){
this._segZ[k]-=ej;
this._segG[k]+=d;
this._placeSegment(k);
this._onRecycle();
}
}
if(this._anchor>eW)this._rebase();
this._sync();
}
this._tick(-1);
}


setLevel(e,a){
this._seed=Number.isFinite(e)?Math.floor(e):eE;
if(Number.isFinite(a))this._density=eg(a,0,1);
if(this._built)this._layoutAll();
}



setFog(t,a,n){
const e=this.ctx.render&&this.ctx.render.scene?this.ctx.render.scene.fog:null;
if(!e)return;
if(t===this._T.d.fog.near)t=this._fogNear();
this._fogFade=false;
if(!(n>0)){
e.near=t;e.far=a;
this._fogActive=false;
return;
}
this._fogFromN=e.near;this._fogFromF=e.far;
this._fogToN=t;this._fogToF=a;
this._fogT=0;this._fogDur=n;
this._fogActive=true;
}







setDistrict(s,n=0){
const T=tB(s);
if(!T)return;
if(!this._built){this._T=T;this._vCur.set(T.v);return;}
this._adopt();
const t=this._fadeOn;
const w=T!==this._T;
const r=w&&(T.base||T)===(this._T.base||this._T);
if(this._boOn)this._endBlackout();
this._T=T;
this._resolveTargets();
this._fogActive=false;
if(!(n>0)){
this._fadeOn=false;this._fadeK=1;
this._dipSwapped=true;this._halfDone=true;
this._vCur.set(T.v);
this._applyVec(false);
this._skyMat.uniforms.uCloudOff.value.set(0,0);
this._skyMat.uniforms.uCols.value=T.cols;
this._skyMat.uniforms.uSkyDip.value=1;
this._applyWeather(T.weather,1);
this._litMode=T.lamps.lit;
this._blinkRate=T.blinkRate;
this._beaconU.uGrBlink.value.x=this._blinkRate;
this._snapFog();
let e=false;
for(let s=0;s<b;s++){
this._drain[s]=0;
if(s!==z&&this._geoKind[s]!==this._tSlot[s].kind){this._swapSlot(s);e=true;}
}
if((w&&!r)||t||e)this._layoutAll();
else if(r)this._relightLamps();
return;
}

this._vFrom.set(this._vCur);
this._fadeT0=this._now();
this._fadeDur=n*1000;
this._fadeOn=true;this._fadeK=0;
this._dipSwapped=false;this._halfDone=false;
this._wOp0=this._dustMat.uniforms.uOpacity.value;
this._dip0=this._skyMat.uniforms.uSkyDip.value;

const e=this.ctx.render.scene.fog;
this._fogFade=!!e;
if(e){this._dfFromN=e.near;this._dfFromF=e.far;this._dfToN=this._fogNear();this._dfToF=this._fogFar();}

const d=this._skyMat.uniforms.uTime.value;
const a=this._skyMat.uniforms.uCloudOff.value;
this._cloudDrift[0]=this._vCur[m.cloud+1];this._cloudDrift[1]=this._vCur[m.cloud+2];
this._cloudP[0]=this._cloudDrift[0]*d+a.x;this._cloudP[1]=this._cloudDrift[1]*d+a.y;
this._cloudT=d;

for(let s=0;s<b;s++){
this._setCount(s);
if(s===z)continue;
this._drain[s]=this._geoKind[s]===this._tSlot[s].kind?0:tH;
}
}




filmLight(a){
const e=ek(a);
if(a.men&&this._params&&this._params.bloom==='off'){e.v[m.sunK+1]*=2.5;e.v[m.sunK+2]*=2.5;}
return e;
}

mix(B,T,a){
const o=B.v,k=T.v,v=this._vCur;
for(let j=0;j<x;j++)v[j]=o[j]+(k[j]-o[j])*a;
this._applyVec(true);
const n=B.weather,D=T.weather,i=this._dustMat.uniforms,e=this.ctx.render.scene.fog;
i.uColor.value.setRGB(P(n.color[0],D.color[0],a),P(n.color[1],D.color[1],a),P(n.color[2],D.color[2],a));
i.uOpacity.value=P(n.opacity,D.opacity,a);
e.near=P(this._fogNear(B),this._fogNear(T),a);e.far=P(this._fogFar(B),this._fogFar(T),a);
}



districtWarmList(g=[]){
this._adopt();
for(let s=0;s<b;s++){
const m=this._slotMesh[s];
if(!m)continue;
this._views[s].forEach((t)=>{if(t!==m.geometry)g.push({mesh:m,geometry:t});});
}
return g;
}









warmDistricts(){
if(!this._built)return;
this._adopt();
if(this._proxies.length>0)return;
const e=this.ctx.render.scene;
for(let s=0;s<b;s++){
const m=this._slotMesh[s];
if(!m||s===z)continue;
this._views[s].forEach((t,a)=>{
if(t===m.geometry)return;
const i=new em(t,m.material,1);
i.instanceMatrix=m.instanceMatrix;
i.instanceColor=m.instanceColor;
i.count=1;
i.name='env.warm.'+_[s]+'.'+a;
i.castShadow=G[a].castShadow===false?false:this._slotCast[s];
i.receiveShadow=m.receiveShadow;
i.customDepthMaterial=m.customDepthMaterial;
i.frustumCulled=false;
i.matrixAutoUpdate=false;
i.visible=false;
e.add(i);
this._proxies.push(i);
});
}
}



update(a){
if(!this._built)return;
this._tick(a);
}



applyQuality(u){
if(!u||!this._built)return;
const t=this._fogNear();
this._params=u;
if(Number.isFinite(u.propDensity))this._density=u.propDensity;
this._applyDustCount();
this.smoke.visible=!!u.smoke;
const e=this.ctx.render&&this.ctx.render.scene?this.ctx.render.scene.fog:null;
if(e&&Number.isFinite(u.fogFar)){
const a=this._fogFar();
if(this._fogFade)this._dfToF=a;
else if(this._fogActive)this._fogToF=a;
else if(e.near===t)this._snapFog();
else e.far=a;
}
if(u.shadowType!==this._shadowType){
this._shadowType=u.shadowType;
this.markAllNeedsUpdate();
}
}


markAllNeedsUpdate(){
for(let i=0;i<this._mats.length;i++)this._mats[i].needsUpdate=true;
}


reset(){
if(this._built)this._layoutAll();
this._fogActive=false;
}


dispose(){
if(this._offQuality){this._offQuality();this._offQuality=null;}
const e=this.ctx.render?this.ctx.render.scene:null;
const P=(m)=>{if(!m)return;if(e)e.remove(m);if(m.geometry)m.geometry.dispose();};

for(let s=0;s<b;s++){
const m=this._slotMesh[s];
if(m&&s!==z){const t=this._views[s].get(_[s]);if(t&&m.geometry!==t)m.geometry=t;}
}
for(let i=0;i<this._proxies.length;i++)if(e)e.remove(this._proxies[i]);
this._proxies.length=0;
P(this.sky);P(this.ground);P(this.curbs);P(this.dust);
for(let i=0;i<this.segments.length;i++)P(this.segments[i]);
this.props.forEach((t)=>P(t));
for(let i=0;i<this._mats.length;i++)this._mats[i].dispose();
if(this._smokeMat)this._smokeMat.dispose();
if(this._dustMat)this._dustMat.dispose();
if(this._ownSky&&this._skyMat)this._skyMat.dispose();
this.sky=null;this.ground=null;this.curbs=null;this.dust=null;this.smoke=null;
this.segments.length=0;this.props.clear();this._ring.length=0;this._mats.length=0;
this._skyMat=null;this._smokeMat=null;this._dustMat=null;
for(let s=0;s<b;s++){this._slotMesh[s]=null;this._views[s].clear();}
this._adopted=false;
this._built=false;
}





_initInstanced(m,t,n,s,i,e){
m.name=t;
m.instanceMatrix.setUsage(ep);
m.instanceMatrix.array.fill(0);
if(e){
m.instanceColor=new InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);
m.instanceColor.setUsage(ep);
}
m.count=n;
m.frustumCulled=false;
m.castShadow=s;
m.receiveShadow=i;
m.matrixAutoUpdate=false;


const a=this.ctx.render?this.ctx.render.materials:null;
if(s&&a&&typeof a.depthFor==='function'){
const n=Array.isArray(m.material)?m.material[0]:m.material;
m.customDepthMaterial=a.depthFor({instanced:true,instanceColor:!!m.instanceColor,map:!!(n&&n.map)});
}
}

_ringMesh(a,i,x,d,s,o,n,t){
if(n){
const e=new InstancedBufferAttribute(new Float32Array(d),1);
e.setUsage(ep);
i.setAttribute('iEmit',e);
}
const e=new em(i,x,d);
this._initInstanced(e,'env.'+a,d,s,a!=='smoke',!t&&(o||n));
this.props.set(a,e);
this._ring.push(e);
this.ctx.render.scene.add(e);
return e;
}

_buildDust(o,t){
const D=L.dust;
const s=Math.max(D.count,ea.high.dust);
this._dustCap=s;
const a=new Float32Array(s*3);
const v=new Float32Array(s);
eb(0x44555354);
for(let i=0;i<s;i++){
a[i*3]=q();a[i*3+1]=q();a[i*3+2]=q();
v[i]=q();
}
const i=new BufferGeometry();
i.setAttribute('position',new H(a,3));
i.setAttribute('aPhase',new H(v,1));
const m=k[0].weather;
this._dustMat=new ef({
name:'env.dust',
uniforms:{
uBox:{value:new C(D.box[0],D.box[1],D.box[2])},
uCenter:{value:new C()},
uScroll:{value:0},
uTime:t,
uSpeed:{value:D.speed},
uSize:{value:D.size},
uPx:{value:1},
uColor:{value:w(n.props.dust)},
uOpacity:{value:n.props.dustOpacity},
uFall:{value:m.fall},uSway:{value:m.sway},uFlicker:{value:m.flicker},
uStreak:{value:m.streak},uSlant:{value:m.slant},
},
vertexShader:tR,
fragmentShader:tI,
transparent:true,
depthWrite:false,
blending:AdditiveBlending,
fog:false,
});
this.dust=new Points(i,this._dustMat);
this.dust.name='env.dust';
this.dust.frustumCulled=false;
this.dust.matrixAutoUpdate=false;
this.dust.renderOrder=2;
this.dust.onBeforeRender=this._onDustRender;
o.add(this.dust);
}


_applyDustCount(){
if(!this.dust||!this._params)return;
const s=Math.max(0,Math.min(this._dustCap,Math.round((this._params.dust|0)*this._wTheme.density)));
this.dust.geometry.setDrawRange(0,s);
this.dust.visible=s>0;
}


_applyWeather(D,n){
const a=this._dustMat.uniforms;
a.uColor.value.setRGB(D.color[0],D.color[1],D.color[2]);
a.uOpacity.value=D.opacity*n;
a.uSpeed.value=D.drift;a.uSize.value=D.size;
a.uFall.value=D.fall;a.uSway.value=D.sway;a.uFlicker.value=D.flicker;
a.uStreak.value=D.streak;a.uSlant.value=D.slant;
a.uBox.value.set(D.box[0],D.box[1],D.box[2]);
this._dustMat.blending=D.blending;
this._wTheme=D;
this._wBox=D.box;
this._applyDustCount();
}


_fogFar(T=this._T){
const a=this._params||ea.high;
return a.fogFar*T.v[m.farScale];
}



_fogNear(T=this._T){
const e=T.d.fog;
return(this._fogFar(T)<95&&e.nearLow)||e.near;
}

_snapFog(){
const e=this.ctx.render.scene.fog;
this._fogFade=false;
this._fogActive=false;
if(!e)return;
e.near=this._fogNear();
e.far=this._fogFar();
}


_now(){
const a=this.ctx.time;
if(a&&Number.isFinite(a.theatre))return a.theatre;
return this._fallbackMs;
}


_tick(a){
const e=this.ctx.time;
if(e){
if(e.frame===this._lastTick)return;
this._lastTick=e.frame;
this._stepFog(e.unscaledDt);
}else if(a>=0){
const n=a>0?a:eK;
this._fallbackMs+=n*1000;
this._stepFog(n);
}
if(this._fadeOn)this._stepDistrict();
if(this._boOn)this._stepBlackout();
this._titleClear();
}




_titleClear(){
if(!this._lampRowU)return;
const a=this.ctx.render;
const n=a&&Number.isFinite(a.titleBlend)?a.titleBlend:0;
let x=1,l=1;
if(n>0&&a.camera){
const t=a.camera.position.x,o=B.lamp.x;
x=1-n*(1-smoothstep(es[0],es[1],Math.abs(-o-t)));
l=1-n*(1-smoothstep(es[0],es[1],Math.abs(o-t)));
}
const m=this._lampRowU.value;
if(m.x!==x||m.y!==l)m.set(x,l);
const s=x<0.999||l<0.999;
if(s!==this._lampCastHold){
this._lampCastHold=s;
const e=this._slotMesh[N];
if(e){
const n=G[this._geoKind[N]];
e.castShadow=s?false:(n&&n.castShadow===false?false:this._slotCast[N]);
}
}

const t=(1-l)*(G[this._geoKind[eo]].titleOut||0),e=t-this._treeOut;
if(e){
const m=this._slotMesh[eo].instanceMatrix,k=m.array;
for(let i=12;i<k.length;i+=16)if(k[i]>0)k[i]+=e;
m.needsUpdate=true;this._treeOut=t;
}
}

_stepFog(t){
if(!this._fogActive)return;
const e=this.ctx.render.scene.fog;
if(!e){this._fogActive=false;return;}
this._fogT+=t/this._fogDur;
const s=this._fogT>=1?1:ease.inOutCubic(this._fogT);
e.near=P(this._fogFromN,this._fogToN,s);
e.far=P(this._fogFromF,this._fogToF,s);
if(this._fogT>=1)this._fogActive=false;
}


_stepDistrict(){
const e=eg((this._now()-this._fadeT0)/this._fadeDur,0,1);
const s=ease.inOutCubic(e);
this._fadeK=s;
const T=this._T,k=T.v,o=this._vFrom,v=this._vCur;
const r=e>=1;
if(r)v.set(k);
else for(let j=0;j<x;j++)v[j]=o[j]+(k[j]-o[j])*s;
this._applyVec(!r);
const a=this._skyMat.uniforms;

const d=a.uTime.value;
const t=d-this._cloudT;
this._cloudP[0]+=this._cloudDrift[0]*t;this._cloudP[1]+=this._cloudDrift[1]*t;
this._cloudDrift[0]=v[m.cloud+1];this._cloudDrift[1]=v[m.cloud+2];
this._cloudT=d;
a.uCloudOff.value.set(this._cloudP[0]-this._cloudDrift[0]*d,this._cloudP[1]-this._cloudDrift[1]*d);

if(!this._dipSwapped&&s>=u[0]){
this._dipSwapped=true;
this._applyWeather(T.weather,0);
a.uCols.value=T.cols;
}
let n;
if(s<u[0])n=1-s/u[0];
else if(s<=u[1])n=0;
else n=(s-u[1])/(1-u[1]);
if(r)n=1;
if(this._dipSwapped){
this._dustMat.uniforms.uOpacity.value=T.weather.opacity*n;
a.uSkyDip.value=n;
}else{
this._dustMat.uniforms.uOpacity.value=this._wOp0*n;
a.uSkyDip.value=this._dip0*n;
}

if(!this._halfDone&&s>=0.5){
this._halfDone=true;
this._litMode=T.lamps.lit;
this._blinkRate=T.blinkRate;
this._beaconU.uGrBlink.value.x=this._blinkRate;
this._relightLamps();
}

if(this._fogFade){
const e=this.ctx.render.scene.fog;
if(e){e.near=P(this._dfFromN,this._dfToN,s);e.far=P(this._dfFromF,this._dfToF,s);}
if(r)this._fogFade=false;
}
if(r)this._fadeOn=false;
}


_applyVec(n){
const v=this._vCur;
const i=this._skyMat.uniforms;
i.uZenith.value.setRGB(v[m.zenith],v[m.zenith+1],v[m.zenith+2]);
i.uUpper.value.setRGB(v[m.upper],v[m.upper+1],v[m.upper+2]);
i.uHorizon.value.setRGB(v[m.horizon],v[m.horizon+1],v[m.horizon+2]);
i.uGlow.value.setRGB(v[m.glow],v[m.glow+1],v[m.glow+2]);
i.uSun.value.setRGB(v[m.disc],v[m.disc+1],v[m.disc+2]);
i.uFog.value.setRGB(v[m.fog],v[m.fog+1],v[m.fog+2]);
i.uLit.value.setRGB(v[m.lit],v[m.lit+1],v[m.lit+2]);
i.uStops.value.set(v[m.stops],v[m.stops+1],v[m.stops+2],v[m.stops+3]);
i.uFogMix.value=v[m.fogMix];
i.uSunDir.value.set(v[m.sunDir],v[m.sunDir+1],v[m.sunDir+2]);
if(n)i.uSunDir.value.normalize();
i.uSunK.value.set(v[m.sunK],v[m.sunK+1],v[m.sunK+2],v[m.sunK+3]);
i.uCloud.value.set(v[m.cloud],v[m.cloud+1],v[m.cloud+2],v[m.cloud+3]);
i.uSkyK.value.set(v[m.skyK],v[m.skyK+1]);
i.uDisc.value.set(v[m.discK],v[m.discK+1],v[m.discK+2]);
i.uCloudCover.value=v[m.cover];
i.uStars.value.set(v[m.stars],v[m.stars+1]);
i.uSkyLitTh.value=v[m.litTh];
const a=this._groundU;
a.uGrGround.value.setRGB(v[m.gGround],v[m.gGround+1],v[m.gGround+2]);
a.uGrShoulder.value.setRGB(v[m.gShoulder],v[m.gShoulder+1],v[m.gShoulder+2]);
a.uGrGrass.value.setRGB(v[m.gGrass],v[m.gGrass+1],v[m.gGrass+2]);
a.uGrPool.value.set(v[m.pool],v[m.pool+1],v[m.pool+2]);
a.uGrBands.value.x=v[m.gBand];a.uGrBands.value.y=v[m.gBand+1];a.uGrWave.value=v[m.gWave];this.ground.material.roughness=v[m.gRough];
a.uGrPoolK.value.x=v[m.poolR];a.uGrPoolK.value.y=v[m.poolR+1];
const x=this._roadU;
x.uGrAsphaltMul.value.set(v[m.asphalt],v[m.asphalt+1],v[m.asphalt+2]);
x.uGrDashMul.value.set(v[m.dash],v[m.dash+1],v[m.dash+2]);
x.uGrEdgeMul.value.set(v[m.edge],v[m.edge+1],v[m.edge+2]);
x.uGrPuddles.value.set(v[m.puddles],v[m.puddles+1]);
x.uGrWet.value.setRGB(v[m.horizon]*ed,v[m.horizon+1]*ed,v[m.horizon+2]*ed);
this._roadMat.roughness=v[m.rough];
const e=this.curbs.instanceColor;
if(e){
const k=e.array;
for(let i=0;i<k.length;i+=3){k[i]=v[m.curb];k[i+1]=v[m.curb+1];k[i+2]=v[m.curb+2];}
e.needsUpdate=true;
}
const s=this._buildingMat,r=this._bU,o=this._bBase;
s.color.setRGB(o.r*v[m.bColor],o.g*v[m.bColor+1],o.b*v[m.bColor+2]);
if(this._hasWindows){
s.emissive.setRGB(v[m.bWin],v[m.bWin+1],v[m.bWin+2]);
s.emissiveIntensity=v[m.bWinE];
}
r.uGrDark.value=v[m.bDark];
const t=v[m.bBounce];
r.uGrBounce.value.setRGB(v[m.fog]*t,v[m.fog+1]*t,v[m.fog+2]*t);
r.uGrWin.value.set(v[m.bWinAD],v[m.bWinAD+1]);
r.uGrSnow.value.set(v[m.snow],v[m.snow+1],v[m.snow+2],v[m.snow+3]);
this._lampU.uGrEmitGain.value=v[m.lampGain];
this._lampU.uGrUnlit.value=v[m.unlit];
this._beaconU.uGrEmitGain.value=v[m.beaconGain];
this._beaconU.uGrUnlit.value=v[m.unlit];
this._beaconU.uGrBlink.value.y=v[m.blinkDuty];this._beaconU.uGrBlink.value.z=v[m.blinkDuty+1];
const c=this._smokeMat.uniforms;
c.uColBottom.value.setRGB(v[m.smBottom],v[m.smBottom+1],v[m.smBottom+2]);
c.uColTop.value.setRGB(v[m.smTop],v[m.smTop+1],v[m.smTop+2]);
c.uEmber.value.setRGB(v[m.smEmber],v[m.smEmber+1],v[m.smEmber+2]);
c.uGlow.value.setRGB(v[m.glow],v[m.glow+1],v[m.glow+2]);
c.uGlowBounce.value=v[m.smGlowBounce];
c.uSmokeK.value.z=v[m.smAlpha];
}



_adopt(){
if(this._adopted||!this._built)return;
const T=this.ctx.models&&this.ctx.models.geo?this.ctx.models.geo:null;
if(!T)return;
for(const a in G){
const L=G[a];
if(L.builtin)continue;
const s=_.indexOf(L.slot);
const m=this._slotMesh[s];
const e=T[a];
if(!m||!e||!e.attributes||!e.index)continue;
const n=e.attributes;
if(!(n.position&&n.normal&&n.uv&&n.color)||n.color.itemSize!==3||n.uv1||n.tangent)continue;
const i=new BufferGeometry();
i.setIndex(e.index);
i.setAttribute('position',n.position);
i.setAttribute('normal',n.normal);
i.setAttribute('uv',n.uv);
i.setAttribute('color',n.color);
const t=this._views[s].get(_[s]);
if(t&&t.attributes.iEmit)i.setAttribute('iEmit',t.attributes.iEmit);
if(!e.boundingBox)e.computeBoundingBox();
i.boundingBox=e.boundingBox;
if(!e.boundingSphere)e.computeBoundingSphere();
i.boundingSphere=e.boundingSphere;
i.name='env.view.'+a;
this._views[s].set(a,i);
this._kindH[a]=e.boundingBox.max.y;
}
this._adopted=true;
this._resolveTargets();
}


_resolveTargets(){
const e=this._T;
for(let s=0;s<b;s++){
const n=e.slots[s];
this._tSlot[s]=(n.builtin||this._views[s].has(n.kind))?n:e.fallback[s];
}
}


_swapSlot(s){
const m=this._slotMesh[s];
const n=this._tSlot[s];
const t=this._views[s].get(n.kind);
if(!m||!t)return;
m.geometry=t;
this._geoKind[s]=n.kind;
const a=n.def.per;
this._per[_[s]]=a;
m.count=Math.min(ec[s],d*a);
m.castShadow=n.def.castShadow===false?false:this._slotCast[s];
m.instanceMatrix.array.fill(0);
m.instanceMatrix.needsUpdate=true;
const e=t.attributes.iEmit;
if(e){e.array.fill(0);e.needsUpdate=true;}
if(s===N){this._lampBits.fill(0);if(this._lampCastHold)m.castShadow=false;}
if(s===eo)this._treeOut=0;
}



_setCount(s){
const n=this._tSlot[s];
this._slotMesh[s].count=n.weight||(s===eM&&n.far)||this._fadeOn?d*this._per[_[s]]:0;
}


_onRecycle(){
let e=false;
for(let s=0;s<b;s++){
if(this._drain[s]>0&&--this._drain[s]===0){this._swapSlot(s);e=true;}
}
if(!e)return;
for(let k=0;k<d;k++)if(this._segZ[k]+r<tU)this._placeSegment(k);
}




_relightLamps(){
if(this._geoKind[N]!=='lamppost')return;
const m=this._slotMesh[N];
const e=m.geometry.attributes.iEmit;
if(!e)return;
const v=this._lampBits,d=this._litMode;
for(let i=0;i<m.count;i++){
const t=v[i];
e.array[i]=(t&1)&&(d==='all'||(d==='mixed'&&(t&2)))?1:0;
}
e.needsUpdate=true;
}



blackout(n){
const T=this._T.base;
if(!this._built||!T||!(n>0))return;
this._boT0=this._now();this._boDur=n*1000;this._boOn=true;
this._litMode=T.lamps.lit;
this._relightLamps();
}

_stepBlackout(){
const e=this._T.base,l=(this._now()-this._boT0)/this._boDur;
if(!e||l>=1){this._endBlackout();return;}
let x=Math.imul(Math.floor(l*this._boDur*NIGHT.blackout.flickerHz/1000)^0x9E3779B9,0x85EBCA6B);
x=((x^(x>>>13))>>>0)/4294967296;
const t=(1-l)*(1-l)*(x<0.25+0.6*l?0.12:1);
const v=e.v;
this._lampU.uGrEmitGain.value=v[m.lampGain]*t;
this._groundU.uGrPool.value.set(v[m.pool]*t,v[m.pool+1]*t,v[m.pool+2]*t);
}

_endBlackout(){
this._boOn=false;
const v=this._vCur;
this._lampU.uGrEmitGain.value=v[m.lampGain];
this._groundU.uGrPool.value.set(v[m.pool],v[m.pool+1],v[m.pool+2]);
this._litMode=this._T.lamps.lit;
this._relightLamps();
}


_layoutAll(){
this._anchor=0;
this._dist=0;
for(let k=0;k<d;k++){
this._segZ[k]=eq+k*r;
this._segG[k]=d-1-k;
}
for(let k=0;k<d;k++)this._placeSegment(k);
for(let s=0;s<b;s++)this._setCount(s);
this._sync();
}


_sync(){
const m=this._roadU.uGrSegZ.value;
for(let k=0;k<d;k++)m[k]=this._segZ[k]+r/2;
for(let i=0;i<this._ring.length;i++){
const m=this._ring[i];
m.position.z=this._anchor;
m.updateMatrix();
}
this._groundU.uGrScroll.value=this._dist%f.periodM;
this._groundU.uGrLampPhase.value=ew(eq+B.lamp.offset+this._dist,l);
this._dustMat.uniforms.uScroll.value=this._dist%this._wBox[2];
}


_rebase(){
const a=this._anchor;
for(let i=0;i<this._ring.length;i++){
const m=this._ring[i];
const e=m.instanceMatrix.array;
const n=e.length/16;
for(let i=0;i<n;i++){
const o=i*16;
if(e[o+15]!==0)e[o+14]+=a;
}
m.instanceMatrix.needsUpdate=true;
}
this._anchor=0;
}

_put(m,t,x,y,z,o,k,s,a,i,n){
v.set(x,y,z);
if(this._keep&&!this._clear(this._keep*a)){this._hide(m,t);return;}
if(this._dry)return;
eN.set(k,o,s,'YXZ');
eA.setFromEuler(eN);
v.z-=this._anchor;
eT.set(a,i,n);
eR.compose(v,eA,eT);
eR.toArray(m.instanceMatrix.array,t*16);
}

_stand(r,g,t){
const e=this._foot,o=this._footN;
e[o]=r;e[o+1]=g;e[o+2]=t;this._footN=o+3;
}



_clear(a){
const t=this._foot,o=this._footN,l=this._footZ;
for(let i=0;i<40;i++){
let e=v.z>l+a&&v.z<l+r-a;
for(let i=0;e&&i<o;i+=3)e=Math.hypot(v.x-t[i],v.z-t[i+1])>a+t[i+2];
if(e){this._stand(v.x,v.z,a);return true;}
const g=J();
v.x=Math.abs(v.x)*(i<20&&this._side||g);v.z=l+q()*r;
}
return false;
}

_hide(m,i){
if(this._dry)return;
m.instanceMatrix.array.fill(0,i*16,i*16+16);
const e=m.geometry.attributes.iEmit;
if(e)e.array[i]=0;
}

_tint(m,i,r,g,t){
if(this._dry)return;
const e=m.instanceColor;
if(!e)return;
e.array[i*3]=r;e.array[i*3+1]=g;e.array[i*3+2]=t;
}


_mulTint(m,i,t){
if(!t||this._dry)return;
const e=m.instanceColor;
if(!e)return;
e.array[i*3]*=t[0];e.array[i*3+1]*=t[1];e.array[i*3+2]*=t[2];
}


_tintJitter(m,i,a,t){
const v=1+(q()*2-1)*a;
const w=(q()-0.5)*a*0.5;
this._tint(m,i,v*(1+w),v,v*(1-w));
if(t)this._mulTint(m,i,t);
}

_emit(m,i,t){
if(this._dry)return;
const e=m.geometry.attributes.iEmit;
if(e)e.array[i]=t;
}


_count(m,l){
const a=Math.round(m*l*this._density*X(B.densityFloor,B.densityFloor+B.densitySpread));
return a<0?0:(a>m?m:a);
}


_gateChance(a,t){
return a.chance*t*Math.min(1,this._density*(B.densityFloor+B.densitySpread/2));
}


_record(s,T,g,t){
const a=this._recN[s];
if(a>=e)return;
const o=s*e+a;
this._recX[o]=T;this._recZ[o]=g;this._recSY[o]=t;
this._recN[s]=a+1;
}


_placeSegment(k){
const n=this._segG[k],l=this._segZ[k],e=this._T.d.wallAt;
eb(this._seed*L.propSeedMult+n);
this._footN=0;

for(let i=0;e&&i<9;i++)for(let a=-1;a<2;a+=2)this._stand(a*(4.4+0.875*i),l+r*n+3-e-2.25*i,1.3);
this._placeCurbs(k,l);
for(let i=0;i<eF.length;i++)this._placeSlot(eF[i],k,l);
this._placeSmoke(k,l);
this._placeManholes(k,l);
for(let i=0;i<this._ring.length;i++){
const m=this._ring[i];
m.instanceMatrix.needsUpdate=true;
if(m.instanceColor)m.instanceColor.needsUpdate=true;
const e=m.geometry.attributes.iEmit;
if(e)e.needsUpdate=true;
}
}




_placeSlot(s,k,l){
const n=this._tSlot[s];
const m=this._slotMesh[s];
const e=this._geoKind[s]!==n.kind;
const a=n.def.per;
this._recN[s]=0;
this._keep=n.layout.keep||0;this._footZ=l;
this._side=n.layout.every?(this._seed+this._segG[k]/n.layout.every[0]&1)*2-1:0;
this._dry=e;
if(n.builtin){
switch(n.kind){
case'lamppost':this._placeLamps(m,k,l,a,n);break;
case'barricade':this._placeBarricades(m,k,l,a,n);break;
case'sandbags':this._placeSandbags(m,k,l,a,n);break;
case'car':this._placeCars(m,k,l,a,n);break;
case'building':this._placeBuildings(m,k,l,a,n);break;
case'tree':this._placeTrees(m,k,l,a,n);break;
case'rubble':this._placeRubble(m,k,l,a,n);break;
default:break;
}
}else{
switch(n.def.placer){
case'chain':this._genChain(m,k,l,a,n,s);break;
case'scatter':this._genScatter(m,k,l,a,n,s);break;
case'cars':this._genCars(m,k,l,a,n,s);break;
default:break;
}
}
this._dry=false;this._keep=0;
if(e){
const a=this._per[_[s]];
for(let i=k*a;i<(k+1)*a;i++)this._hide(m,i);
if(s===N&&this._geoKind[s]==='lamppost')for(let i=k*a;i<(k+1)*a;i++)this._lampBits[i]=0;
}
}

_placeCurbs(k,l){
const m=this.curbs;
const a=ez+B.curb.w/2;
const t=k*2;
if(t+1>=m.count)return;
this._put(m,t,-a,0,l+r/2,0,0,0,1,1,1);
this._put(m,t+1,a,0,l+r/2,0,0,0,1,1,1);
}




_placeLamps(m,k,l,a,n){
const L=n.layout;
const e=this._T.lamps.layout==='all';
const d=this._litMode;
const v=this._lampBits;
const o=(k+1)*a;
let t=k*a;
const s=Math.max(1,Math.floor(a/2));
const w=(L.present+(1-L.present)*this._density)*n.weight;
for(let i=0;i<2;i++){
const x=i===0?-1:1;
for(let i=0;i<s&&t<o;i++){
const z=l+L.offset+i*L.pitch+(x>0?L.pitch/2:0);
if(q()>=w&&!e){this._hide(m,t);if(!this._dry)v[t]=0;t++;continue;}
const p=q()<L.broken&&!e;
const c=!p&&q()>=L.dark;
const o=d==='all'?!p:(d==='mixed'?c:false);
const a=Y(L.scale);
const r=p?-Y(L.tilt):(q()-0.5)*0.03;
this._put(m,t,x*L.x,0,z,x>0?0:Math.PI,(q()-0.5)*0.03,r,a,a,a);
this._emit(m,t,o?1:0);
if(!this._dry)v[t]=(p?0:1)|(c?2:0);
this._tintJitter(m,t,B.tintJitter,n.tint);
t++;
}
}
while(t<o){this._hide(m,t);if(!this._dry)v[t]=0;t++;}
}


_fenceSide(k){return Math.imul(this._seed+this._segG[k],0x9E3779B1)<0?-1:1;}

_placeBarricades(m,k,l,a,n){
const L=n.layout;
const d=(k+1)*a;
let t=k*a;
const x=this._count(a,n.weight);
let f=0;
while(f<x&&t<d){
const s=L.fence,g=s?-this._fenceSide(k):J();
const v=Math.min(1+Math.floor(q()*L.maxChain),x-f);
const e=(r-6)/x;
const z=l+(s?3+(f+v/2)*e+(q()-0.5)*v*(e-L.chain):q()*r);
const P=g*Y(L.x);
const o=Z+(q()-0.5)*L.jitter+(q()<L.diagonal?g*0.7:0);
const S=Math.cos(o),O=-Math.sin(o);
for(let s=0;s<v&&t<d;s++){
const r=(s-(v-1)/2)*L.chain;
let x=P+S*r+(q()-0.5)*0.15;
const c=L.x[0];
if(x*g<c)x=g*c;
const p=q()<L.toppled;
this._put(m,t,x,p?0.31:0,z+O*r,o+(q()-0.5)*0.12,
p?(q()<0.5?-Z:Z):0,p?0:(q()-0.5)*0.04,1,1,1);
this._emit(m,t,(!p&&q()<L.beaconOn)?1:0);
this._tintJitter(m,t,B.tintJitter,n.tint);
t++;f++;
}
}
while(t<d)this._hide(m,t++);
}

_placeSandbags(m,k,l,a,n){
const L=n.layout;
const o=(k+1)*a;
let t=k*a;
const d=this._count(a,n.weight);
for(let c=0;c<d&&t<o;c++){
const o=J();
const a=Y(L.scale);

this._put(m,t,o*Y(L.x),0,l+q()*r,o*Z+(q()-0.5)*1.2,0,0,a,a*X(0.85,1.1),a);
this._tintJitter(m,t,B.tintJitter,n.tint);
t++;
}
while(t<o)this._hide(m,t++);
}

_placeCars(m,k,l,a,B){
const L=B.layout;
const d=(k+1)*a;
let t=k*a;
const x=this._count(a,B.weight);
for(let c=0;c<x&&t<d;c++){
const g=J();
const z=l+(c+0.15+0.7*q())*(r/x);
const d=g*Y(L.x);
const v=q()<L.cross
?Z+(q()-0.5)*0.6
:(q()<0.5?0:Math.PI)+(q()-0.5)*L.yawJitter;
const T=q();
let y=0,k=(q()-0.5)*0.05,I=(q()-0.5)*0.06;
if(T<L.flipped){I=Math.PI;y=1.37;k=0;}
else if(T<L.flipped+L.onSide){I=(q()<0.5?-1:1)*Z;y=0.9;k=0;}
if(L.lean){k+=(q()-0.5)*L.lean;I+=(q()-0.5)*L.lean;}
this._put(m,t,d,y-(L.sink||0),z,v,k,I,1,1,1);
if(q()<L.burnt){
o.setHex(n.props.rust);
const b=X(0.35,0.55);
this._tint(m,t,o.r*b,o.g*b,o.b*b);
}else{
const e=n.props.car;
o.setHex(e[Math.floor(q()*e.length)%e.length]);
const d=Y(L.dark);
this._tint(m,t,o.r*d,o.g*d,o.b*d);
}
this._mulTint(m,t,B.tint);
t++;
}
while(t<d)this._hide(m,t++);
}



_placeBuildings(m,k,l,a,n){
const L=n.layout;
const d=(k+1)*a;
let t=k*a;
const e=this._density;
const S=Math.min(1,n.weight*(L.present+(1-L.present)*e));
for(let i=0;i<2;i++){
const x=i===0?-1:1;
for(let c=0;c<2&&t<d;c++){
if(q()>=S){this._hide(m,t++);continue;}
const a=Math.floor(X(L.storeys[0],L.storeys[1]+1));
const w=Y(L.width),d=Y(L.depth);
const z=l+(c+0.5)*(r/2)+(x>0?r/8:0)+(q()-0.5)*L.slotJitter;
const n=x*(Y(L.front)+3*d);
const o=(x>0?-Z:Z)+(q()<0.5?0:Math.PI)+(q()-0.5)*0.08;
this._put(m,t,n,0,z,o,0,0,w,a/3,d);
this._buildingTint(m,t,L.tint);
t++;
}
}
if(t<d){

if(q()<Math.min(1,n.far*(L.farPresent+(1-L.farPresent)*e*0.5))){
const o=J();
const a=Math.floor(X(L.farStoreys[0],L.farStoreys[1]+1));
const w=Y(L.farWidth),d=Y(L.farWidth);
this._put(m,t,o*Y(L.farX),0,l+q()*r,q()*E,0,0,w,a/3,d);
this._buildingTint(m,t,L.tint);
}else this._hide(m,t);
t++;
}
while(t<d)this._hide(m,t++);
}

_buildingTint(m,i,a){
const v=1+(q()*2-1)*a;
const w=(q()-0.5)*a;
this._tint(m,i,v*(1+w),v*(1+w*0.3),v*(1-w));
}

_placeTrees(m,k,l,a,n){
const L=n.layout;
const o=(k+1)*a;
let t=k*a;
const d=this._count(a,n.weight);
for(let c=0;c<d&&t<o;c++){
const o=J();
const a=Y(L.scale);
this._put(m,t,o*Y(L.x),0,l+q()*r,q()*E,(q()-0.5)*L.lean,(q()-0.5)*L.lean,a,a*X(0.9,1.15),a);
this._tintJitter(m,t,B.tintJitter,n.tint);
t++;
}
while(t<o)this._hide(m,t++);
}

_placeRubble(m,k,l,a,n){
const L=n.layout;
const o=(k+1)*a;
let t=k*a;
const d=this._count(a,n.weight);
for(let c=0;c<d&&t<o;c++){
const g=J();
const x=g*(L.x[0]+(L.x[1]-L.x[0])*q()*q());
const a=Y(L.scale);
this._put(m,t,x,0,l+q()*r,q()*E,0,0,a,a*Y(L.squash),a);
this._tintJitter(m,t,B.tintJitter,n.tint);
t++;
}
while(t<o)this._hide(m,t++);
}




_yawBase(t){
if(t==='face')return 0;
if(t==='random')return q()*E;
return Z;
}


_clearX(B,T,a){
const e=tD+a;
return B*T<e?T*e:B;
}


_across(D,t,a,n){
const e=D.half[0],i=D.half[1];
if(n)return Math.max(e,i)*a;
return(Math.abs(Math.cos(t))*e+Math.abs(Math.sin(t))*i)*a;
}


_genChain(m,k,l,s,a,w){
const L=a.layout,D=a.def;
const d=(k+1)*s;
let t=k*s;
const n=L.chance!==undefined;
let x;
if(n){
const e=this._gateChance(L,a.weight);
x=0;
for(let i=0;i<s;i++)if(q()<e)x++;
}else x=this._count(s,a.weight);
const g=L.yaw||'along';
const c=L.chain!==undefined?L.chain:2,e=L.maxChain||1;
const E=L.jitter||0,N=L.diagonal||0,U=L.toppled||0,M=L.emitOn||0,j=L.lean||0,R=L.sink||0;
const i=this._kindH[a.kind]||Math.max(D.half[0],D.half[1]);
let f=0;
while(f<x&&t<d){

const s=L.fence?x*c:0,n=s?this._fenceSide(k):J();
const v=s?x:Math.min(1+Math.floor(q()*e),x-f);
const T=l+s/2+q()*(r-s);
const P=n*Y(L.x);
let o=this._yawBase(g)+(q()-0.5)*E;
if(q()<N&&g==='along')o+=n*0.7;
const S=Math.cos(o),O=-Math.sin(o);
for(let s=0;s<v&&t<d;s++){
const r=(s-(v-1)/2)*c;
const z=T+O*r;
let x=P+S*r+(q()-0.5)*0.15;
const p=q()<U;
const d=p?(q()<0.5?-Z:Z):0;
let e=this._across(D,o,1,g==='random');
if(p)e=Math.max(e,i);
x=this._clearX(x,n,e);
this._put(m,t,x,(p?D.half[1]:0)-R,z,o,d,j&&(q()-0.5)*j,1,1,1);
const V=q()<M;
this._emit(m,t,V&&!p?1:0);
this._tintJitter(m,t,B.tintJitter,a.tint);
this._record(w,x,z,1);
t++;f++;
}
}
while(t<d)this._hide(m,t++);
}


_genScatter(m,k,l,c,a,w){
const L=a.layout,D=a.def;
const d=(k+1)*c;
let t=k*c;
const A=L.chance!==undefined||!!L.every;
const S=L.every?+(this._segG[k]%L.every[0]===L.every[1]):A?this._gateChance(L,a.weight):0;
const x=A?c:this._count(c,a.weight);
const g=L.yaw||'random';
const E=L.jitter||0,j=L.lean||0,M=L.emitOn||0;
const e=D.colors&&D.colors.paint?D.colors.paint:null;
const s=L.even?(x+1)>>1:0;
for(let c=0;c<x&&t<d;c++){
if(A&&q()>=S){this._hide(m,t++);continue;}
const U=s?(c&1)*2-1:J(),i=this._side||U;
const b=L.bias==='shoulder'?L.x[0]+(L.x[1]-L.x[0])*q()*q():Y(L.x);
const z=l+(s?(c/2+q()*L.even)/s:q())*r;
const v=this._yawBase(g)+(q()-0.5)*E;
const n=L.scale?Y(L.scale):1;
const k=n*(L.squash?Y(L.squash):1);
const d=j?(q()-0.5)*j:0;
const T=j?(q()-0.5)*j:0;
const x=this._clearX(i*b,i,this._across(D,v,n,g==='random'))+(D.titleOut&&i>0?this._treeOut:0);
this._put(m,t,x,0-(L.sink||0),z,v,d,T,n,k,n);
this._emit(m,t,q()<M?1:0);
this._tintJitter(m,t,B.tintJitter,a.tint);
if(e){
o.setHex(e[Math.floor(q()*e.length)%e.length]);
this._mulTint(m,t,tV(o));
}
this._record(w,x,z,k);
t++;
}
while(t<d)this._hide(m,t++);
}


_genCars(m,k,l,c,a,w){
const L=a.layout,D=a.def,e=D.colors||{};
const d=(k+1)*c;
let t=k*c;
const A=L.chance!==undefined;
const S=A?this._gateChance(L,a.weight):0;
const x=A?c:this._count(c,a.weight);
const U=L.cross||0,N=L.flipped||0,R=L.onSide||0,E=L.yawJitter||0;
const b=L.burnt||0,j=L.dark||null,M=L.emitOn||0;
const u=D.poseY||[0,0];
for(let c=0;c<x&&t<d;c++){
if(A&&q()>=S){this._hide(m,t++);continue;}
const g=J();
const z=l+(c+0.15+0.7*q())*(r/x);
const P=g*Y(L.x);
const p=q()<U;
const v=p?Z+(q()-0.5)*0.6:(q()<0.5?0:Math.PI)+(q()-0.5)*E;
const T=q();
let y=0,k=(q()-0.5)*0.05,I=(q()-0.5)*0.06,H=true,F=false;
if(T<N){I=Math.PI;y=u[0];k=0;H=false;}
else if(T<N+R){I=(q()<0.5?-1:1)*Z;y=u[1];k=0;H=false;F=true;}
let s=this._across(D,v,1,false);
if(F)s=Math.max(s,u[1]);
const d=this._clearX(P,g,s);
if(L.lean){k+=(q()-0.5)*L.lean;I+=(q()-0.5)*L.lean;}
this._put(m,t,d,y-(L.sink||0),z,v,k,I,1,1,1);
const i=q()<b;
if(i){
o.setHex(n.props.rust);
const b=X(0.35,0.55);
this._tint(m,t,o.r*b,o.g*b,o.b*b);
}else if(e.paint){
o.setHex(e.paint[Math.floor(q()*e.paint.length)%e.paint.length]);
const d=j?Y(j):1;
this._tint(m,t,o.r*d,o.g*d,o.b*d);
}else if(a.frost){
const e=n.props.car;
o.setHex(e[Math.floor(q()*e.length)%e.length]);
const d=j?Y(j):1;
const b=L.frost,k=a.frost;
this._tint(m,t,o.r*d+(k[0]-o.r*d)*b,o.g*d+(k[1]-o.g*d)*b,o.b*d+(k[2]-o.b*d)*b);
}else{
this._tintJitter(m,t,B.tintJitter,null);
}
this._mulTint(m,t,a.tint);
const V=q()<M;
this._emit(m,t,V&&H?1:0);
this._record(w,d,z,1);
t++;
}
while(t<d)this._hide(m,t++);
}


_placeManholes(k,l){
const m=this.props.get('manhole');
if(!m)return;
const a=this._per.manhole;
const d=(k+1)*a;
for(let t=k*a;t<d;t++){
if(q()>=c.chance){this._hide(m,t);continue;}
const x=J()*Y(c.x);
const z=l+((t-k*a)+0.1+0.8*q())*(r/a);
this._put(m,t,x,0,z,q()*E,0,0,1,1,1);
this._tintJitter(m,t,B.tintJitter);
}
}




_placeSmoke(k,l){
const m=this.smoke;
const a=this._per.smoke;
const L=this._T.smoke;
const d=(k+1)*a;
let t=k*a;
if(L.anchor<0||this._tSlot[L.anchor].builtin){
const e=B.smoke.x;
for(;t<d;t++){
if(q()>=L.chance){this._hide(m,t);continue;}
const o=J();
this._put(m,t,o*Y(e),0,l+q()*r,0,0,0,Y(L.w),Y(L.h),1);
}
return;
}
const s=L.anchor;
const n=this._tSlot[s];
const T=this._geoKind[s]!==n.kind;
const P=n.def.smokeY||0;
const x=this._recN[s];
for(let c=0;c<x&&t<d;c++){
if(q()>=L.chance)continue;
const w=Y(L.w),z=Y(L.h);
const o=s*e+c;
if(T)this._hide(m,t);
else this._put(m,t,this._recX[o],P*this._recSY[o],this._recZ[o],0,0,0,w,z,1);
t++;
}
while(t<d)this._hide(m,t++);
}
}
