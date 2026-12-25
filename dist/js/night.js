/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */
















import{
ShaderChunk,Vector3 as j,Vector4 as e,Matrix4,Color as y,InstancedMesh,ShaderMaterial,CylinderGeometry,Mesh,BufferGeometry,
BufferAttribute,InstancedBufferAttribute,DataTexture,RGBAFormat,FloatType,NearestFilter,AdditiveBlending,DoubleSide,
DynamicDrawUsage,
}from'three';
import{clamp as l,warnOnce}from'./util.js';
import{NIGHT as H,ZOMBIES as B,GATE_RULES,WORLD as E,JUICE}from'./data.js';

const q=20;
export const NIGHT_UNIFORM={value:new Float32Array(q*4)};
const I=NIGHT_UNIFORM.value;

export const VARIANT=Object.freeze({day:0,full:1,lite:2,min:3});


export function variantFor(a,n){
const F=H.variant;
return n?F.software:(F[a]||F.low);
}


const w=`
uniform vec4 grNight[ ${q} ];
float grNightAtt( float d, float range, float decay ) {
float f = 1.0 / max( pow( max( d, 1e-3 ), decay ), 0.01 );
float k = saturate( 1.0 - pow4( d / range ) );
return f * k * k;
}
void grNightLight( vec3 toL, vec3 col, vec3 gn, vec3 gv, PhysicalMaterial m, inout ReflectedLight rl ) {
float nl = dot( gn, toL );
float wrapK = grNight[ 17 ].y;
rl.directDiffuse += col * saturate( ( nl + wrapK ) / ( 1.0 + wrapK ) ) * BRDF_Lambert( m.diffuseColor );
#ifndef GR_NIGHT_LITE
rl.directSpecular += col * ( saturate( nl ) * grNight[ 17 ].z ) * BRDF_GGX( toL, gv, gn, m );
#endif
}
#ifndef GR_NIGHT_MIN
void grNightPoint( int p, vec3 gp, vec3 gn, vec3 gv, PhysicalMaterial m, inout ReflectedLight rl ) {
vec3 d = grNight[ p ].xyz - gp;
float dl = max( length( d ), 1e-3 );
if ( dl < grNight[ p ].w ) grNightLight( d / dl, grNight[ p + 1 ].rgb * grNightAtt( dl, grNight[ p ].w, grNight[ p + 1 ].w ), gn, gv, m, rl );
}
vec3 grRowColour( float t, int b ) {
float x1 = grNight[ b + 1 ].w;
return t < x1 ? mix( grNight[ b ].rgb, grNight[ b + 1 ].rgb, smoothstep( grNight[ b ].w, x1, t ) )
: mix( grNight[ b + 1 ].rgb, grNight[ b + 2 ].rgb, smoothstep( x1, grNight[ b + 2 ].w, t ) );
}
void grNightRow( int c, int b, vec3 gp, vec3 gn, vec3 gv, PhysicalMaterial m, inout ReflectedLight rl ) {
float hl = grNight[ c ].w;
if ( hl <= 0.0 ) return;
float t = clamp( dot( gp - grNight[ c ].xyz, grNight[ 9 ].xyz ), - hl, hl );
vec3 d = grNight[ c ].xyz + grNight[ 9 ].xyz * t - gp;
float dl = max( length( d ), 1e-3 );
if ( dl < grNight[ 9 ].w ) grNightLight( d / dl, grRowColour( t, b ) * grNightAtt( dl, grNight[ 9 ].w, grNight[ 5 ].w ), gn, gv, m, rl );
}
#endif
void grNightApply( vec3 gp, vec3 gn, vec3 gv, PhysicalMaterial m, inout ReflectedLight rl, float sh ) {
if ( grNight[ 0 ].x < 0.5 ) return;
vec3 A = grNight[ 1 ].xyz, AB = grNight[ 2 ].xyz - A, Dir = grNight[ 3 ].xyz;
float abl2 = max( dot( AB, AB ), 1e-4 );
float u = dot( gp - A, AB ) / abl2;
vec3 dQ = gp - ( A + AB * clamp( u, 0.0, 1.0 ) );
float dist = max( length( dQ ), 1e-3 );
vec3 Ld = dQ / dist;
float spot = smoothstep( grNight[ 2 ].w, grNight[ 3 ].w, dot( Ld, Dir ) );
if ( spot > 0.0 && dist < grNight[ 1 ].w ) {
float att = spot * grNightAtt( dist, grNight[ 1 ].w, grNight[ 0 ].y );
#ifndef GR_NIGHT_LITE
float f = max( dot( dQ, Dir ), 0.0 );
float lat = u * sqrt( abl2 ) / max( 0.4, 1.0 + f * grNight[ 5 ].y );
float tt = grNight[ 5 ].x;
att *= ( 1.0 + grNight[ 0 ].z * ( 0.6 * sin( lat * grNight[ 4 ].w + tt * 0.9 + f * 0.15 ) + 0.4 * sin( lat * grNight[ 4 ].w * 1.73 - tt * 1.4 - f * 0.22 ) ) )
* mix( 1.0, sh, grNight[ 0 ].w );
#endif
grNightLight( - Ld, grNight[ 4 ].rgb * att, gn, gv, m, rl );
}
#ifndef GR_NIGHT_MIN
grNightPoint( 6, gp, gn, gv, m, rl );
grNightPoint( 18, gp, gn, gv, m, rl );
grNightRow( 8, 10, gp, gn, gv, m, rl );
#ifndef GR_NIGHT_LITE
grNightRow( 13, 14, gp, gn, gv, m, rl );
#endif
#endif
}
`;

const L=`
#if defined( RE_Direct )
{
float grSh = 1.0;
#if ( NUM_DIR_LIGHTS > 0 ) && defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 ) && ! defined( GR_NIGHT_LITE )
grSh = saturate( dot( directLight.color, vec3( 1.0 ) ) / max( dot( directionalLights[ 0 ].color, vec3( 1.0 ) ), 1e-6 ) );
#endif
grNightApply( geometryPosition, geometryNormal, geometryViewDir, material, reflectedLight, grSh );
}
#endif
`;


const z='totalEmissiveRadiance += diffuseColor.rgb * ( step( 0.4, grTag ) * step( grTag, 0.6 ) ) * uEyeEmissive * grAlive;';
const k=`totalEmissiveRadiance += mix( diffuseColor.rgb, grEyeTint.rgb * ( 1.0 - smoothstep( ${H.eyes.trueFade[0].toFixed(1)}, ${H.eyes.trueFade[1].toFixed(1)}, length( vViewPosition ) ) ),`
+' grEyeTint.a * step( 4.5, vGrPart ) * ( 1.0 - step( 5.5, vGrPart ) ) )'
+' * ( step( 0.4, grTag ) * step( grTag, 0.6 ) ) * uEyeEmissive * grAlive;';
const s='#include <lights_physical_pars_fragment>';
const d='#include <lights_fragment_end>';
const b='gr:gateframe';
const F=B.common.types;
const o={};


export function installNightChunks(){
ShaderChunk.gr_night_pars=w;
ShaderChunk.gr_night_call=L;
}


function M(a,n){
let t=a.fragmentShader;
if(t.indexOf(d)<0||t.indexOf(s)<0){warnOnce('night.splice.'+n.name,'night: no lights chunk in '+n.name);return;}
t=t.replace(s,s+'\n#include <gr_night_pars>').replace(d,'#include <gr_night_call>\n'+d);
if(g(a,n)&&t.indexOf(z)>=0){
t=t.replace(z,k).replace('uniform float uEyeEmissive;','uniform float uEyeEmissive;\nuniform vec4 grEyeTint;');
}
a.fragmentShader=t;
}







function g(a,n){
const k=n.userData.classId,V=H.eyes.colors[k];
a.uniforms.grNight=NIGHT_UNIFORM;
if(V===undefined)return false;
let t=o[k];
if(!t){const a=new y(V);t=o[k]={value:new e(a.r,a.g,a.b,1)};}
a.uniforms.grEyeTint=t;
return true;
}






export function applyVariant(t,n){
if(!t||!t.isMeshStandardMaterial)return false;
let a=t.userData.grNight;
if(!a){
const n=t.customProgramCacheKey();
if(n===b){t.userData.grNight={skip:true};return false;}
a=t.userData.grNight={skip:false,v:0,obc:t.onBeforeCompile,wrap:null,day:null,dayKey:null,nightKey:null};
a.wrap=function e(e,t){a.obc.call(this,e,t);M(e,this);};
a.day=function e(e,t){a.obc.call(this,e,t);g(e,this);};
a.dayKey=function t(){return n;};
a.nightKey=function t(){return n+'|grN';};
t.onBeforeCompile=a.day;t.customProgramCacheKey=a.dayKey;
}
if(a.skip||a.v===n)return false;
const R=t.defines||(t.defines={});
delete R.GR_NIGHT;delete R.GR_NIGHT_LITE;delete R.GR_NIGHT_MIN;
if(n===0){
t.onBeforeCompile=a.day;
t.customProgramCacheKey=a.dayKey;
}else{
t.onBeforeCompile=a.wrap;
t.customProgramCacheKey=a.nightKey;
R.GR_NIGHT='';
if(n>=2)R.GR_NIGHT_LITE='';
if(n===3)R.GR_NIGHT_MIN='';
}
a.v=n;
t.needsUpdate=true;
return true;
}


const i=16;
const P=`
attribute float iBeam;
varying float vT; varying vec3 vNv; varying vec3 vVv; varying float vWy; varying float vI; varying float vFogD;
uniform float uLen;
void main() {
vT = clamp( - position.z / uLen, 0.0, 1.0 );
vec4 wp = modelMatrix * instanceMatrix * vec4( position, 1.0 );
vWy = wp.y;
vec4 mv = viewMatrix * wp;
vNv = normalize( ( viewMatrix * modelMatrix * instanceMatrix * vec4( normal, 0.0 ) ).xyz );
vVv = - mv.xyz; vI = iBeam; vFogD = - mv.z;
gl_Position = projectionMatrix * mv;
}
`;
const C=`
uniform vec3 uColor; uniform float uGain; uniform vec2 uFog;
varying float vT; varying vec3 vNv; varying vec3 vVv; varying float vWy; varying float vI; varying float vFogD;
void main() {
float edge = pow( max( abs( dot( normalize( vNv ), normalize( vVv ) ) ), 1e-4 ), 0.8 );
float a = uGain * vI * edge * pow( max( 1.0 - vT, 0.0 ), 1.6 ) * smoothstep( 0.0, 0.04, vT ) * smoothstep( 0.0, 0.6, vWy );
a = a * ( 1.0 - smoothstep( uFog.x, uFog.y, vFogD ) ) + uGain * vI * 12.0 * ( 1.0 - smoothstep( 0.0, 0.012, vT ) );
gl_FragColor = vec4( uColor * a, 1.0 );
#include <tonemapping_fragment>
#include <colorspace_fragment>
}
`;

const G=`
uniform highp sampler2D uEyeData;
uniform vec4 uShape[ 5 ];
uniform vec3 uCol[ 5 ];
uniform vec4 uGain;
uniform vec4 uFloor;
uniform vec4 uView;
uniform float uKMin;
varying vec2 vPx; varying vec4 vDot; varying vec3 vCol;
void main() {
int c = gl_VertexID & 3;
vec2 corner = vec2( c == 1 || c == 2 ? 1.0 : - 1.0, c > 1 ? 1.0 : - 1.0 );
vec4 P = texelFetch( uEyeData, ivec2( gl_VertexID >> 2, 0 ), 0 );
int cls = int( P.w );
vec4 sh = uShape[ cls ];
vec4 mv = viewMatrix * vec4( P.xyz, 1.0 );
float dist = max( - mv.z, 0.5 );
mv.xyz += normalize( - mv.xyz ) * uView.z;
vec4 clip = projectionMatrix * mv;
float pxPerM = projectionMatrix[ 1 ][ 1 ] * 0.5 * uView.y / dist;
float realH = sh.y * pxPerM;
float hH = 0.5 * max( realH, uFloor.x );
float hW = 0.5 * max( sh.z * pxPerM, uFloor.x * ${H.eyes.widthK.toFixed(3)} );
float hS = max( sh.x * pxPerM, hW + 0.5 * uFloor.y );
float a = fract( P.w ) * 1.001 * ( 1.0 - smoothstep( uFloor.x * uFloor.z, uFloor.x * uFloor.w, realH ) );
float g = mix( uGain.x, min( uGain.x, uGain.y ) * max( uKMin, uView.w / max( sh.w, 1e-3 ) ), smoothstep( uGain.z, uGain.w, dist ) );
vec2 hq = vec2( hS + hW + 1.0, hH + 1.0 );
vPx = corner * hq;
vDot = vec4( hW, hH, hS, a );
vCol = uCol[ cls ] * g;
clip.xy += corner * hq * 2.0 / uView.xy * clip.w;
gl_Position = a > 0.002 ? clip : vec4( 2.0, 2.0, 2.0, 1.0 );
}
`;


export const EYE_FRAG=`
varying vec2 vPx; varying vec4 vDot; varying vec3 vCol;
void main() {
vec2 p = vec2( abs( vPx.x ) - vDot.z, vPx.y );
float r = 0.5 * min( vDot.x, vDot.y );
float a = clamp( 0.5 - ( length( max( abs( p ) - ( vDot.xy - r ), 0.0 ) ) - r ), 0.0, 1.0 ) * vDot.w;
if ( a < 0.004 ) discard;
gl_FragColor = vec4( vCol, 1.0 );
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.rgb *= a;
}
`;


function u(a){
let n=(a|0)^0x9E3779B9;
n=Math.imul(n^(n>>>16),0x85EBCA6B);n=Math.imul(n^(n>>>13),0xC2B2AE35);
return((n^(n>>>16))>>>0)/4294967296;
}
const m=new j(),t=new j(),f=new j(),A=new Matrix4(),N=new Matrix4(),a=new y();
const T={};
for(const t of['plus','mult','minus','div','zero','item']){const a=new y(GATE_RULES.colors[t].tint);T[t]=[a.r,a.g,a.b];}
const x={'+':'plus','-':'minus',x:'mult','/':'div',item:'item'};
const r=[null,null],U=[null,null,null],V=[0,0,0],S=[0,0,0];
const v=64;
const p={on:false,variant:0,blackout:false};
const n={x:-0,z:-0,seconds:-0};
const h={id:'flare',icon:'flare',seconds:-0,color:H.flare.color};
const R={x:-0,z:-0};
const c={id:'nightBed',on:false,gain:-0};
const O={kind:'spark',x:-0,y:-0,z:-0,n:0,color:H.flare.color};

export class NightSystem{
constructor(n){
this.ctx=n;
this.on=false;
this.variant=0;
this.blackout=false;
this.forced=0;
this.flags={eyes:true};
this.debugPairs=0;
this.eyeCount=0;
this.lastReach=0;
this.beams=null;this.eyes=null;
this.shapes=null;
this._attached=false;
this._muzzle=0.5;
this._flareEnd=-1;this._flareD0=0.5;this._flareX=0.5;this._sparkT=0.5;
this._cap=30;this._flareS=8;this._gainNear=1;
this._lessonEyes=false;this._bedPending=false;
this._out=0;this._left=0;
this._groanTick=-1;this._gTick=0;this._gPick=-1;this._gH=0.5;this._gX=0.5;this._gZ=0.5;
this._near=1e9;
this._ann=new Int32Array(v).fill(-1);this._annAt=0;this._idle=0;
this._adt=0.5;this._n=0;
this._eyeData=null;this._eyeU=null;this._beamU=null;this._iBeam=null;
this._pack=(f,a,x,z,r,s,e,o,p)=>this._packEye(f,a,x,z,s,e,o,p);
this._unsubs=[];
const t=n.events;
if(t){
this._unsubs.push(t.on('shot',(R)=>{
const F=H.muzzle;
if(this.on)this._muzzle=Math.min(F.envCap,this._muzzle+F.kick+F.perShot*Math.min(R&&R.count>0?R.count:1,F.shotCap));
}));
this._unsubs.push(t.on('crate:open',(R)=>{if(this.on)this.flare(R.x);}));
this._unsubs.push(t.on('level:start',()=>{this._bedPending=this.on;this._lessonEyes=false;this._flareEnd=-1;}));
this._unsubs.push(t.on('state:change',(R)=>this._menu(R.to)));
}
}


build(){
const E=H.beams,V=H.eyes;
const m=new CylinderGeometry(E.radius,0.035,E.len,14,1,true);
m.rotateX(Math.PI/2);
const h=m.attributes.position,p=m.attributes.normal;
for(let i=0;i<h.count;i++){h.setZ(i,-E.len/2-h.getZ(i));p.setZ(i,-p.getZ(i));}
this._iBeam=new InstancedBufferAttribute(new Float32Array(i),1).setUsage(DynamicDrawUsage);
m.setAttribute('iBeam',this._iBeam);
a.set(E.color);
this._beamU={uLen:{value:E.len},uColor:{value:new j(a.r,a.g,a.b)},uGain:{value:E.gain},uFog:{value:{x:38,y:100,isVector2:true}}};
const v=new ShaderMaterial({uniforms:this._beamU,vertexShader:P,fragmentShader:C,
transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,fog:false});
v.name='night.beams';
const s=this.beams=new InstancedMesh(m,v,i);
s.name='night.beams';
s.instanceMatrix.setUsage(DynamicDrawUsage);
s.frustumCulled=false;s.matrixAutoUpdate=false;s.renderOrder=5;s.count=0;s.visible=false;

const q=V.cap;
const f=new BufferGeometry();
const I=new Uint32Array(q*6);
for(let i=0,t=0;i<q*6;i+=6,t+=4){I[i]=t;I[i+1]=t+1;I[i+2]=t+2;I[i+3]=t;I[i+4]=t+2;I[i+5]=t+3;}
f.setIndex(new BufferAttribute(I,1));
f.setDrawRange(0,0);
const t=this._eyeData=new DataTexture(new Float32Array(q*4),q,1,RGBAFormat,FloatType);
t.minFilter=t.magFilter=NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;
const g=[],u=[];
for(let i=0;i<F.length;i++){g.push(new e());u.push(new j());}
this._eyeU={uEyeData:{value:t},uShape:{value:g},uCol:{value:u},uGain:{value:new e()},
uFloor:{value:new e()},uView:{value:new e()},uKMin:{value:V.kMin}};
const l=new ShaderMaterial({uniforms:this._eyeU,vertexShader:G,fragmentShader:EYE_FRAG,
transparent:true,depthWrite:false,depthTest:true,blending:AdditiveBlending,toneMapped:false,fog:false});
l.name='night.eyes';
const n=this.eyes=new Mesh(f,l);
n.name='night.eyes';
n.frustumCulled=false;n.matrixAutoUpdate=false;n.renderOrder=6;n.visible=false;
}


attach(t){
if(this._attached||!t)return;
if(!this.eyes)this.build();
t.add(this.beams);t.add(this.eyes);
this._attached=true;
}


prime(){
if(!this.eyes)return;
this._eyeUniforms();
const I=this._eyeData.image.data,o=this._shapes();
I[0]=0;I[1]=o[0][3];I[2]=-40;I[3]=0.999;
this._eyeData.needsUpdate=true;
this.eyes.geometry.setDrawRange(0,6);
}

endWarm(){
if(!this.eyes)return;
this.eyes.geometry.setDrawRange(0,this.on?this.eyeCount*6:0);
this.eyes.visible=this.on&&this.flags.eyes&&this.eyeCount>0;
}


setVariant(n){
this.variant=n;
const t=this._seen||(this._seen=new Set());
t.clear();
const R=this.ctx.render;
R.scene.traverse((R)=>{
const h=R.material;
if(!h)return;
if(Array.isArray(h)){for(let i=0;i<h.length;i++)if(h[i]&&!t.has(h[i])){t.add(h[i]);applyVariant(h[i],n);}}
else if(!t.has(h)){t.add(h);applyVariant(h,n);}
});
R.dirty=true;
}



enable(a,z,n){
const R=this.ctx,h=R.squad?R.squad.pools:[];
if(a){
const t=R.level?Math.max(1,R.level.level|0):1,V=H.vision,E=H.eyes;
this._cap=t>V.capFrom?Math.max(V.capFloor,V.max-V.capPerLevel*(t-V.capFrom)):V.max;
this._flareS=t>=H.flare.late[0]?H.flare.late[1]:H.flare.seconds;
this._gainNear=E.intensity*(E.gainBloom+(E.gainBloomLate-E.gainBloom)*l((t-E.late[0])/(E.late[1]-E.late[0]),0,1));
this.attach(R.render.scene);
if(this.variant!==z)this.setVariant(z);
for(let i=0;i<h.length;i++)h[i].mesh.castShadow=false;
this._flareEnd=-1;this._muzzle=0;this._out=0;this._ann.fill(-1);this._lessonEyes=false;this._bedPending=true;
}else{
if(!this.on&&this.variant===0)return;
this._away(h);
if(this.variant!==0)this.setVariant(0);
}
const t=this.on;
this.on=!!a;
this.blackout=!!(a&&n);
I[0]=this.on?1:0;
this.eyeCount=0;
if((t||this.on)&&R.events){
p.on=this.on;p.variant=this.variant;p.blackout=this.blackout;
R.events.emit('night:on',p);
if(this.on)R.events.emit('night:click',p);
}
}

_away(h){
for(let i=0;i<h.length;i++)h[i].mesh.castShadow=true;
if(this.beams){this.beams.visible=false;this.beams.count=0;this.eyes.visible=false;this.eyes.geometry.setDrawRange(0,0);}
this._loop(false);
}


dim(d){this._out=l(d,0,1);}



rest(){
if(!this.on)return;
this._away(this.ctx.squad.pools);
this.on=this.blackout=p.on=p.blackout=false;
I[0]=0;this.eyeCount=0;p.variant=this.variant;
this.ctx.events.emit('night:on',p);
}


flare(a){
const R=this.ctx,F=H.flare;
this._flareEnd=this._levelT()+this._flareS;
this._flareD0=R.world?R.world.distance:0;
this._flareX=l(a,0.5-E.roadWidth/2,E.roadWidth/2-0.5);
this._sparkT=0;
n.x=this._flareX;n.z=-F.ahead;n.seconds=this._flareS;
h.seconds=this._flareS;
if(R.events){R.events.emit('night:flare',n);R.events.emit('hud:pill',h);}
this._lesson(this._flareS===F.seconds?'night.flare':'night.flareLate');
}


update(b){
const R=this.ctx,h=R.render,V=H.vision,E=H.light,F=H.muzzle,S=H.flare;
const v=h.camera;
v.updateMatrixWorld();
const i=v.matrixWorldInverse;
const g=R.world,y=R.squad,M=R.level,C=R.save?R.save.settings:null;
const j=g?g.squadX:0;
const T=y?Math.max(1,y.count|0):1;
const w=Math.max(E.minHalfWidth,(g?g.squadHalfWidth:0)*E.widthK);
const o=R.time?R.time.elapsed:0,z=this._levelT();
const q=!!(C&&C.nightBright);
const s=this.variant===VARIANT.full,A=this.variant===VARIANT.lite;

let n=l(V.base+V.perSqrt*Math.sqrt(T),V.min,this._cap);
if(M&&M.firstMeet)n/=V.firstMeet;
if(z<this._flareEnd)n+=S.bonus;
this.lastReach=n;
const c=V.outerBase+V.outerGain*Math.min(1,Math.sqrt(T)/10);
const x=Math.max(V.innerMin,c-V.innerGap)+(q?H.bright.inner:0);
const r=0.06*Math.sin(o*1.3)+0.03*Math.sin(o*3.1),p=E.pitchDeg*Math.PI/180;
t.set(j-w,E.y,E.z).applyMatrix4(i);
f.set(j+w,E.y,E.z).applyMatrix4(i);
m.set(Math.sin(r)*Math.cos(p),-Math.sin(p),-Math.cos(r)*Math.cos(p)).transformDirection(i);
I[0]=1;I[1]=E.decay;I[2]=E.cookie;I[3]=E.shadow;
I[4]=t.x;I[5]=t.y;I[6]=t.z;I[7]=n;
I[8]=f.x;I[9]=f.y;I[10]=f.z;I[11]=Math.cos(c*Math.PI/180);
I[12]=m.x;I[13]=m.y;I[14]=m.z;I[15]=Math.cos(x*Math.PI/180);
const k=E.intensity*(0.75+0.25*Math.min(1,Math.sqrt(T/E.countRef)))*(q?H.bright.band:1)*(1-this._out);
a.set(E.color);
I[16]=a.r*k;I[17]=a.g*k;I[18]=a.b*k;I[19]=E.spacing;
I[20]=o%1000;I[21]=E.tanAlpha;I[23]=H.gates.decay;
I[69]=E.wrap;I[70]=E.spec;
I[27]=0.001;I[32+3]=0;I[52+3]=0;I[75]=0.001;
if(s||A){

this._muzzle*=Math.exp(-Math.min(0.1,b)*F.fade);
const k=F.intensity*Math.min(1,this._muzzle)*(1-F.flicker+F.flicker*u(Math.floor(o*F.flickerHz)))
*Math.min(1.6,0.6+Math.sqrt(T)/10);
if(k>0.001){
m.set(j,F.y,F.z).applyMatrix4(i);
a.set(F.color);
I[24]=m.x;I[25]=m.y;I[26]=m.z;I[27]=F.range;
I[28]=a.r*k;I[29]=a.g*k;I[30]=a.b*k;
}
I[31]=F.decay;
m.set(1,0,0).transformDirection(i);
I[36]=m.x;I[37]=m.y;I[38]=m.z;I[39]=H.gates.range;
if(R.gates)this._packRows(i);
}
this._flareFrame(i,z,s||A,o);
this._beams(j,o,p);
const d=h.scene.fog;
if(d){this._beamU.uFog.value.x=d.near*0.5;this._beamU.uFog.value.y=d.far*0.6;}
this._packEyes(z);
if(this._bedPending&&R.state&&R.state.is('playing')){this._bedPending=false;this._loop(true);}
}


_packRows(a){
const F=H.gates,t=this.ctx.gates.liveEvents(r,2),n=Math.min(F.rows[this.variant],t);
for(let t=0;t<n;t++){
const R=r[t],z=R.z;
if(z<F.maxZ||z>0)continue;
const k=F.intensity*Math.min(1,(z-F.maxZ)/10)*Math.min(1,-z/2+0.25);
const q=t===0?8:13,p=t===0?10:14;
m.set(0,F.y,z+F.ahead).applyMatrix4(a);
I[q*4]=m.x;I[q*4+1]=m.y;I[q*4+2]=m.z;I[q*4+3]=F.half;
const n=R.lanes.length;
for(let i=0;i<n;i++){
const t=R.lanes[i];
const k=(t.op==='/'&&t.flipped)?'mult':((t.op==='-'&&t.flipped)?'plus':(x[t.op]||'zero'));
U[i]=T[k];V[i]=t.x;
}
let l=U[0],y=U[0],o=U[0],E=-3,h=0,u=3;
if(n===2){o=U[1];for(let i=0;i<3;i++)S[i]=(l[i]+o[i])/2;y=S;E=V[0]-0.6;u=V[1]+0.6;}
else if(n===3){y=U[1];o=U[2];E=V[0];h=V[1];u=V[2];}
const i=p*4;
I[i]=l[0]*k;I[i+1]=l[1]*k;I[i+2]=l[2]*k;I[i+3]=E;
I[i+4]=y[0]*k;I[i+5]=y[1]*k;I[i+6]=y[2]*k;I[i+7]=h;
I[i+8]=o[0]*k;I[i+9]=o[1]*k;I[i+10]=o[2]*k;I[i+11]=u;
}
}


_flareFrame(i,z,b,o){
if(!(z<this._flareEnd))return;
const F=H.flare,R=this.ctx,t=R.world;
const n=-F.ahead+(t?t.distance+t.roadSpeed*(R.time?R.time.alpha:0)*E.step-this._flareD0:0);
const c=Math.min(1,(this._flareEnd-z)/1.5);
if(b){
const k=F.intensity*c*(0.8+0.2*u(Math.floor(o*18)+7));
m.set(this._flareX,0.35,n).applyMatrix4(i);
a.set(F.color);
I[72]=m.x;I[73]=m.y;I[74]=m.z;I[75]=F.glow;
I[76]=a.r*k;I[77]=a.g*k;I[78]=a.b*k;I[79]=F.decay;
}
if(n<4&&z>=this._sparkT&&R.events){
this._sparkT=z+F.sparkS;
O.x=this._flareX;O.y=0.25;O.z=n;O.n=F.sparks;
R.events.emit('fx:burst',O);
}
}


_beams(j,o,b){
const t=this.beams,R=this.ctx.quality,y=this.ctx.squad;
const T=y?Math.min(40,Math.max(1,y.count|0)):1;
const c=Math.min(H.beams[R&&R.software?'software':(R&&R.tier)||'high']|0,T,i),n=Math.ceil(c*(1-this._out));
if(this._out>0&&n<this._left)this.ctx.events.emit('night:click',p);
this._left=t.count=n;
t.visible=n>0;
if(!n)return;
const h=t.instanceMatrix.array,I=this._iBeam.array,E=H.light;
for(let i=0;i<c;i++){
let t=j,z=E.y,n=E.z+0.1;
if(y){
y.shooterPosition(Math.min(Math.floor((i+0.5)*T/c),T-1),m);
t=m.x;n=m.z-0.15;z=Math.max(0.9,m.y+0.25);
}
A.makeRotationY(-(0.09*Math.sin(o*(0.9+0.23*i)+i*1.7)+(t-j)*0.05));
N.makeRotationX(-(b+0.03*Math.sin(o*(1.3+0.17*i)+i)));
A.multiply(N).setPosition(t,z,n).toArray(h,i*16);
I[i]=0.75+0.25*Math.sin(o*7.3+i*2.1)*Math.sin(o*3.1+i);
}
t.instanceMatrix.needsUpdate=true;
this._iBeam.needsUpdate=true;
}



_shapes(){
if(this.shapes)return this.shapes;
const s=this.ctx.models&&this.ctx.models.geo,E=H.eyes,t=[];
for(let i=0;i<F.length;i++){
const k=F[i],R=s?s[k]:null,h=R&&R.getAttribute('aPart'),p=R&&R.getAttribute('position');
let x=1.45,z=-0.12,n=0;
if(h&&p){
let e=0,t=0;
for(let i=0;i<h.count;i++){
const o=h.getX(i),V=Math.floor(o+0.01),z=o-V;
if(V===5&&z>0.4&&z<0.6){n++;e+=p.getY(i);t+=p.getZ(i);}
}
if(n>0){x=e/n;z=t/n;}
}
const o=E.shapes[k];
a.set(E.colors[k]);
t.push([o[0],o[1],o[2],x,z,0.2126*a.r+0.7152*a.g+0.0722*a.b]);
}
if(s)this.shapes=t;
return t;
}


_eyeUniforms(){
const h=this._shapes(),E=H.eyes,t=this._eyeU,R=this.ctx.render;
for(let i=0;i<h.length;i++){
const o=h[i];
t.uShape.value[i].set(o[0],o[1],o[2],o[5]);
a.set(E.colors[F[i]]);
t.uCol.value[i].set(a.r,a.g,a.b);
}
const q=!!(R.composer&&R._composerOn);
t.uGain.value.set(q?this._gainNear:E.intensity*E.gainCanvas,q?E.farBloom:1,E.att[0],E.att[1]);
const o=R.renderer.getContext(),z=o.drawingBufferHeight,s=z/(R.size&&R.size.h>0?R.size.h:z);
t.uFloor.value.set(Math.max(E.minDotCss*s,E.minDotPx),Math.max(E.minGapCss*s,E.minGapPx),E.fade[0],E.fade[1]);
t.uView.value.set(o.drawingBufferWidth,z,E.pull,E.lumFloor);
}


_packEyes(a){
const R=this.ctx,h=R.zombies,t=this.eyes,V=H.eyes.cap,S=H.sounds;
this._shapes();
this._n=0;this._near=1e9;this._gPick=-1;this._gH=-1;
this._adt=(R.time?R.time.alpha:0)*E.step;
const s=this._gTick=Math.floor(a/S.groanS);
if(this.flags.eyes&&h)h.forEachAlive(this._pack);
const T=this._eyeData.image.data;
for(let i=0;i<this.debugPairs&&this._n<V;i++){
const o=this._n*4,k=i%F.length;
T[o]=-4+8*u(i*3+1);T[o+1]=this.shapes?this.shapes[k][3]:1.45;T[o+2]=-30-40*u(i*3+2);T[o+3]=k+0.999;
this._n++;
}
const n=this.eyeCount=this._n;
t.geometry.setDrawRange(0,n*6);
t.visible=n>0;
if(n>0){this._eyeData.needsUpdate=true;this._eyeUniforms();}
if(!this._lessonEyes&&this._near<H.eyesLessonM)this._lessonEyes=this._lesson('night.eyes');
if(s!==this._groanTick){
this._groanTick=s;
if(this._gPick>=0)this._emitAt('night:groan',this._gX,this._gZ);
}
}



_packEye(f,a,x,z,r,w,j,b){
if(this._n>=H.eyes.cap)return;
const k=F.indexOf(a),S=H.sounds;
if(k<0)return;
const R=this.shapes?this.shapes[k]:this._shapes()[k];
const s=this._adt;
const h=x+(w||0)*s,t=z+(j||0)*s,p=b||0;
const c=Math.cos(p),V=Math.sin(p),y=V*R[3]+c*R[4];
const T=this._eyeData.image.data,o=this._n*4;
T[o]=h+Math.sin(r)*y;T[o+1]=c*R[3]-V*R[4];T[o+2]=t+Math.cos(r)*y;
T[o+3]=k+0.999*l((t-E.spawnZ)/H.eyes.spawnFadeM,0,1);
this._n++;
const n=-t;
if(n>0&&n<this._near)this._near=n;
if(n>0&&n<S.groanM){
const n=u(f^Math.imul(this._gTick,7919));
if(n>this._gH){this._gH=n;this._gPick=f;this._gX=h;this._gZ=t;}
}
if((a==='runner'&&n<S.screechM&&t<B.runner.screechZ)||(a==='brute'&&n<S.roarM&&t<B.brute.swing.ringZ)){
for(let i=0;i<v;i++)if(this._ann[i]===f)return;
this._ann[this._annAt]=f;this._annAt=(this._annAt+1)%v;
this._emitAt(a==='runner'?'night:screech':'night:roar',h,t);
}
}


_menu(a){
clearTimeout(this._idle);
const R=this.ctx,t=R.level,h=R.render,V=t?t.level|0:0;
if(!t||!R.save||!(a==='complete'||a==='title'||a==='levels'))return;
const s=a==='complete'?V+1:Math.max(1,R.save.data.highestUnlocked|0),b=a==='complete'?0:V;
if(!t._typeOf(s).night&&!(b>0&&t._typeOf(b).night))return;
const i=()=>{
if(h.filming)this._idle=setTimeout(i,H.prefetchMs);
else if(R.state.is(a))h.preparePrograms(h.variantForLevel(true),null,true);
};
this._idle=setTimeout(i,H.prefetchMs);
}

_emitAt(a,z,n){
const t=this.ctx.events;
if(!t)return;
R.x=z;R.z=n;
t.emit(a,R);
}


_lesson(a){
const R=this.ctx,t=R.engine;
if(!R.level||!R.state||!R.state.is('playing')||!t||t.inputIdleS()>JUICE.ui.hintIdleS)return false;
R.level.showHint(a);
return true;
}

_loop(a){
const t=this.ctx.events;
if(!t)return;
c.on=a;c.gain=H.sounds.bed;
t.emit('audio:loop',c);
}

_levelT(){return this.ctx.time?this.ctx.time.levelTime:0;}

dispose(){
clearTimeout(this._idle);
for(let i=0;i<this._unsubs.length;i++)if(typeof this._unsubs[i]==='function')this._unsubs[i]();
this._unsubs.length=0;
for(const t of[this.beams,this.eyes]){
if(!t)continue;
if(t.parent)t.parent.remove(t);
t.geometry.dispose();t.material.dispose();
}
if(this._eyeData)this._eyeData.dispose();
this.beams=this.eyes=null;this._attached=false;
}
}
