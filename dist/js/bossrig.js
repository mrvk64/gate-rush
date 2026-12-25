/* Gate Rush 1.9.1 (c) 2026 mrvk64. All rights reserved. */














import{
AdditiveBlending,Bone,BufferAttribute as g,BufferGeometry,Color as k,Euler,Group,Matrix4,Mesh,MeshBasicMaterial,MeshStandardMaterial,
Quaternion as a,Skeleton,SkinnedMesh,SphereGeometry,Vector2,Vector3 as E,Vector4,
}from'three';
import{sculptForm}from'./bosskit.js';
import*as j from'./bossforms.js';
import*as N from'./form_queen.js';
import*as e from'./form_jugg.js';
import*as n from'./form_colossus.js';
import*as x from'./form_twins.js';
import*as w from'./form_prime.js';
import{C as b,learn,showOf}from'./bossacts.js';
import{BOSS_LOOK,BOSSES as P,PALETTE as c,ZOMBIES}from'./data.js';
import{clamp as v}from'./util.js';


const h={};
for(const b of[j,N,e,n,x,w])for(const t in b.FORMS){h[t]=b.FORMS[t];learn(t,b.ACTS[t]);}

learn('brute',{enter:{cam:'0 0'}});
const q=['colossus','prime','brute'];
const f=BOSS_LOOK.mood,W=new Float32Array(Object.keys(b).length),l=[1,1,1],J=new a(),o=new E(),r=new Euler(),u=new Matrix4(),s=new a();
const i=(e)=>e.toFixed(2);


function I(P,t,n,a,r,p){
const o=new MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,metalness:1}),e={uHero:P,uRim:t,uMood:{value:n},uShow:{value:a},uHit:{value:r},uAct:{value:p}};
o.name='boss.body';
o.onBeforeCompile=(b)=>{
Object.assign(b.uniforms,e);
b.vertexShader=b.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aSurf;\nvarying vec4 vSurf;\nvarying vec3 vAt;').replace('#include <begin_vertex>','#include <begin_vertex>\n\tvSurf = aSurf;\n\tvAt = position;');
b.fragmentShader=b.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vSurf;\nvarying vec3 vAt;\nuniform vec3 uHero, uRim, uShow;\nuniform vec4 uMood;\nuniform vec2 uHit, uAct;\n'
+'float wild() { vec3 q = vAt * 2.3; return abs( sin( q.x + 1.6 * sin( q.y * 1.3 + q.z ) ) + sin( q.y * 1.2 + 1.5 * sin( q.z * 1.1 + q.x * 1.4 ) ) ); }')

.replace('#include <roughnessmap_fragment>','diffuseColor.rgb = clamp( diffuseColor.rgb, 0.0, 2.0 ); float roughnessFactor = vSurf.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor = saturate( vSurf.y );')
.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n\tnormal = normalize( mix( normal, normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ), vSurf.w - 2.0 * step( 1.5, vSurf.w ) ) );')
.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{
vec3 c = diffuseColor.rgb, own = c * saturate( vSurf.z ); float lit = saturate( 2.0 - vSurf.x );
if ( uAct.x + uAct.y > 0.0 ) {
float w = wild(), s = smoothstep( 0.0, 0.12, uAct.x - vAt.y - 0.1 - 0.25 * w ), d = clamp( 2.5 * uAct.y - 0.19 * vAt.y, 0.0, 1.0 );
c = mix( c, vec3( 0.13 + 0.5 * dot( c, vec3( 0.3, 0.6, 0.1 ) ) ) * ( 0.35 + 0.65 * smoothstep( 0.0, 0.16, w ) ), s ) * ( 1.0 - d );
own *= 1.0 - s; lit *= 1.0 - 0.9 * d; s = max( s, d );
diffuseColor.rgb = c; roughnessFactor = mix( roughnessFactor, 1.0, s ); metalnessFactor *= 1.0 - s;
}
float key = saturate( dot( normal, vec3( - 0.424, 0.707, 0.566 ) ) * 0.6 + 0.4 ), edge = 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), e2 = edge * edge;
float raw = smoothstep( 0.5, 0.8, ( c.r - c.g ) / ( c.r + 0.004 ) ) * smoothstep( 0.2, 0.4, c.b / ( c.r + 0.004 ) );
vec3 e = c * uHero * key * key * 0.55 + uRim * e2 * edge * smoothstep( - 0.25, 0.7, normal.y + 0.25 * abs( normal.x ) ) * 0.55 * ( 0.35 + c ) * lit;
e += own * ( 1.3 + ${i(f.windupGlow)} * uMood.y );
vec2 h = vAt.xy - uHit; e += c * uMood.x * ${i(f.flash)} * exp( - dot( h, h ) * ${i(1/(f.flashR*f.flashR))} );
e += ( c + vec3( 0.03, 0.006, 0.0 ) ) * vec3( 1.0, 0.55, 0.8 ) * raw * ( uMood.y * ${i(f.windupFlesh)} + uMood.z * ${i(f.rageFlesh)} ) + c * vec3( 1.0, 0.35, 0.12 ) * uMood.z * ${i(f.rageSkin)};
if ( uShow.x + uMood.w > 0.0 ) {
float g = max( uShow.x, max( uShow.y, uShow.z ) );
e += uShow * ( 0.05 + 2.4 * smoothstep( 0.05 + 0.22 * g, 0.0, wild() ) ) + vec3( 1.0, 0.42, 0.1 ) * step( 1.5, vSurf.w ) * uMood.w * ( 0.12 + 2.2 * e2 );
}
totalEmissiveRadiance += e;
}`);
};
o.customProgramCacheKey=()=>'gr:bossbody';
return o;
}


export class BossSkin{
constructor(a,z,e){
const o=z||{};
this.slot=a;
this.mood=new Vector4(0,0,0,0);this.show=new E();this.hit=new Vector2();this.act=new Vector2();
this.body=I(o.uBossHero||{value:new k(1,1,1)},o.uBossRim||{value:new k(1,1,1)},this.mood,this.show,this.hit,this.act);
this.glow=e;
this.cols=e.userData.glowCols;
this.shield=new MeshBasicMaterial({color:c.boss.shield,vertexColors:true,transparent:true,opacity:P.anim.shieldOpacity,depthWrite:false,blending:AdditiveBlending,toneMapped:false});
this.shield.name='boss.shield';
}
}





export class SculptRig{
constructor(a,z,e,u,b,p){
this.root=a;this.skin=z;this.by=e;this.anim=p||null;
this.a={raise:0.5,swing:0.5,gait:0.5,t:0.5,jaw:0.5,loose:false};
this.halves=[];
for(const b of u)if(b.half)this.halves.push(e[b.name],e[b.half]);
this.rest=u.map((d)=>e[d.name]);
for(const b of this.rest){b.userData.at=b.position.clone();b.userData.under=b.parent;}
this.trunk=u.filter((b)=>!b.parent).map((d)=>e[d.name]);this.sides=['L','R'].map((d)=>this._side(e,d));
this.hip=e.legL.position.x;this.stride=BOSS_LOOK.life.stride*(this.sides[0].l1+this.sides[0].l2);
this.core=new k(b.core===undefined?c.boss.core:b.core);
this.hot=this.core.clone().lerp(new k(c.boss.rage),0.5);
this.coreK=b.coreK||c.boss.coreEmissive;
this.boil=b.sacs===undefined?f.boil:l;
this.wind=0.5;this.rage=0.5;this.wind=0;this.rage=0;
this.alive=0.5;this.alive=1;
this.mouthAt=new E();this.gripL=new E();this.gripR=new E();
this.skull=new E();this.skullR=new E(1,1,1);this.top=6;this.tall=7;
this.loose=false;this.side=0;this.lies=0;
this.head=t(e.head,this.skull);this.kept=t(null,new E());
this.plateR=[0,0,0,0];
this.meshes=[];this.cells=1;
}


_side(t,i){
const o=t['leg'+i],b=t['shin'+i],H=t['foot'+i]||null,r=b.position,y=H?H.position.y:0.35-o.position.y-r.y,z=H?H.position.z:0;
return{arm:t['arm'+i],fore:t['fore'+i],hand:t['hand'+i],leg:o,shin:b,foot:H,l1:Math.hypot(r.y,r.z),l2:Math.hypot(y,z),a1:Math.atan2(r.z,-r.y),a2:Math.atan2(z,-y),ty:r.y+y,tz:r.z+z};
}


pose(p,x,z,e){
if(this.loose)this._remains(p);else this._stand(p,x,e);
if(this.anim===null)return;
const t=this.a;
t.raise=v((p[b.armL]+p[b.armR])/4.4,-0.1,1.2);t.swing=v((p[b.footL]-p[b.footR])/(2*this.stride),-1,1);t.gait=z;t.t=e;t.jaw=p[b.jaw]/0.7;t.loose=this.loose;
this.anim(this.by,t,p);
}

_stand(p,x,e){
const t=this.by,k=p[b.shake],n=Math.sin(e*43)*k,a=Math.sin(e*57+1)*k,z=Math.sin(e*71+2)*k,T=t.torso,H=t.head,s=t.chest;
const c=p[b.down],r=p[b.sway],o=p[b.z]-0.35*p[b.lean],d=1+p[b.belly],u=1+p[b.puff];
let f=T.userData.at;
T.position.set(f.x+r,f.y-c,f.z+o);
T.rotation.set(p[b.lean],0,p[b.roll]);
T.scale.setScalar(d);
s.rotation.set(p[b.chest]+0.015*n,p[b.twist]+0.02*a,p[b.crane]);
s.scale.setScalar(u);
f=H.userData.at;
H.position.set(f.x,f.y-p[b.sunk],f.z+p[b.neck]);
H.rotation.set(p[b.nod]+0.05*n,p[b.look]+0.05*a,p[b.tilt]+0.04*z);
H.scale.setScalar(1/(d*u));
t.jaw.rotation.x=p[b.jaw]+0.09*z;
for(let i=0;i<2;i++){
const t=this.sides[i],s=i?-1:1,k=p[b.armL+i],e=k>0?k:0;
t.arm.rotation.set(-k+0.05*(i?a:n),0,s*(p[b.outL+i]+0.04*z));t.arm.scale.setScalar(1/(0.35+0.65*d*u));
t.fore.rotation.set(-p[b.bend]-0.18*e+0.55*(k-x[i])+0.05*(i?n:z),0,s*0.04*e);
t.hand.rotation.x=-p[b.hand]-0.14*e+0.7*(x[i]-x[i+2]);
this._leg(t,p[b.liftL+i]+c,p[b.footL+i]-o,p[b.offL+i],c,r,o);
}
const h=this.halves;
for(let i=0;i<h.length;i+=2)h[i].quaternion.copy(h[i+1].quaternion).slerp(J,0.5);
}


_leg(b,q,n,t,c,r,p){
const d=b.l1,i=b.l2,y=b.ty+q,z=b.tz+n,u=v(Math.hypot(y,z),Math.abs(d-i)+0.05,(d+i)*0.999),f=b.leg.userData.at;
const k=Math.atan2(z,-y),o=k+Math.acos(v((d*d+u*u-i*i)/(2*d*u),-1,1)),e=k-Math.acos(v((i*i+u*u-d*d)/(2*i*u),-1,1));
b.leg.position.set(f.x+r,f.y-c,f.z+p);
b.leg.rotation.set(b.a1-o,0,(t-r)/u);
b.shin.rotation.x=b.a2-e-b.leg.rotation.x;
if(b.foot!==null)b.foot.rotation.x=e-b.a2;
}


keep(p){
const t=this.by[p],H=this.by.torso.parent;
if(!t)return;
let b=t;
while(b!==null&&b.visible)b=b.parent;
if(b!==null){b.userData.under.add(b);S(b);}
for(let b=t;b!==null&&b!==H;b=b.parent)if(b.scale.x===0)b.scale.setScalar(1);
H.attach(t);
if(b!==null&&b!==t)b.scale.setScalar(0);
t.visible=false;
this.kept.b=t;
}





behead(t,p,z,e){
if(this.loose)return;
this.by.torso.parent.attach(this.by.head);
this.loose=true;this.side=t;
s.setFromEuler(r.set(p[b.tip],z,0,'XYZ'));
this._let(this.head,p);if(this.kept.b!==null)this._let(this.kept,p);
if(!e)this.head.held.identity();
}


_let(P,p){
const t=1+0.5*p[b.squash],H=P.b,o=P.from.copy(P.mid).applyQuaternion(H.quaternion).add(H.position);
o.set(o.x*t,o.y*(1-p[b.squash]),o.z*t).applyQuaternion(s);
o.y+=p[b.y]+p[b.hub]*(1-Math.cos(p[b.tip]))-this._under(P,P.held.multiplyQuaternions(s,H.quaternion));o.z-=p[b.hub]*Math.sin(p[b.tip]);
}


_under(P,p){
const q=u.makeRotationFromQuaternion(p).elements,e=this.skullR,o=P.mid,h=P.edge;
if(P===this.head)return Math.hypot(q[1]*e.x,q[5]*e.y,q[9]*e.z);
let k=0;
for(let i=0;i<h.length;i+=3)k=Math.min(k,q[1]*(h[i]-o.x)+q[5]*(h[i+1]-o.y)+q[9]*(h[i+2]-o.z));
return-k;
}


_remains(p){
const H=this.by.head,e=this.kept;
this._alone(this.head,p[b.hk],p[b.hx],p[b.hy],p[b.hz],p[b.htip],p[b.hturn],p[b.hroll]);
this.by.jaw.rotation.x=p[b.jaw];
if(e.b!==null)this._alone(e,1+p[b.ky],p[b.kx],0,p[b.kz],p[b.ktip],p[b.kturn],-p[b.kroll]);
for(const b of this.trunk)if(b!==e.b){b.position.copy(H.position);b.scale.setScalar(0);}
}


_alone(P,t,n,y,z,q,x,e){
const p=P.b.quaternion.setFromEuler(r.set(q,x,this.side>0?e:-e,'YXZ')).multiply(s.identity().slerp(P.held,v(t,0,1))),b=P.from;
o.copy(P.mid).applyQuaternion(p);
P.b.position.set(b.x*t+this.lies*n-o.x,this._under(P,p)+b.y*t+y-o.y,b.z*t+z-o.z);
P.b.scale.setScalar(1);
}


skullAt(e){return this._point(this.by.head,this.skull,e);}

keptAt(e){return this._point(this.kept.b,this.kept.mid,e);}


whole(){
for(const b of this.rest){
if(b.parent!==b.userData.under)b.userData.under.add(b);
S(b);b.visible=true;
}
this.loose=false;this.kept.b=null;
}


mood(P,n,s,u,r,p){
const t=this.alive=1-v(p[b.stone]/this.top,0,1);
s*=t;
const H=this.skin.cols,z=s*(0.75+0.25*u),q=f.rageEyes,e=this.core,c=p[b.glow]*f.burst;
const i=f.eyes*(1+f.windupEyes*n)*Math.max(0,1+p[b.eyes]),d=t*(f.sacs[0]+(f.sacs[1]-f.sacs[0])*r)*(1+f.windupSacs*n+c);
const k=t*this.coreK*f.core*(0.8+0.4*u)*(1+f.windupCore*n+f.rageCore*s)*Math.max(0,1+p[b.core]),o=f.windupWhite*n+f.rageWhite*z;
this.skin.mood.set(P,n,s*(0.7+0.3*u),p[b.heat]);
this.skin.show.set((e.r+0.15)*c,(e.g+0.1)*c,(e.b+0.03)*c);this.skin.act.set(p[b.stone],p[b.dark]);
H[0].set(i*(1+(q[0]-1)*z),i*(1+(q[1]-1)*z),i*(1+(q[2]-1)*z));
H[1].fromArray(this.boil).multiplyScalar(d);
H[2].set((e.r+o)*k,(e.g+o*0.6)*k,(e.b+o*0.35)*k);
}


calm(){this.wind=0;this.rage=0;this.mood(0,0,0,0.5,0.5,W);}


mouth(p){
const H=this.by.jaw;
return this._point(this.by.head,p.copy(this.mouthAt).applyEuler(r.set(H.rotation.x/2,0,0)).add(H.position),p);
}

hands(p){
this._point(this.by.handL,this.gripL,o);this._point(this.by.handR,this.gripR,p);
return p.add(o).multiplyScalar(0.5);
}
_point(b,t,p){b.updateWorldMatrix(true,false);return p.copy(t).applyMatrix4(b.matrixWorld);}

dispose(){for(const b of this.meshes){b.geometry.dispose();if(b.skeleton)b.skeleton.dispose();}}
}


function S(b){b.position.copy(b.userData.at);b.rotation.set(0,0,0);b.scale.setScalar(1);}


const t=(z,e)=>({b:z,mid:e,from:new E(),held:new a(),edge:[]});


function*m(k,r,a,t,p){
const o=new Group(),s=new Group(),H={},u={},d=[];
o.name='boss.'+k;s.name='body';o.add(s);
for(const b of r.sc.bones){
const o=new Bone(),r=b.parent?H[b.parent]:{x:0,y:0,z:0};
o.name=b.name;o.position.set(b.x-r.x,b.y-r.y,b.z-r.z);
(b.parent?u[b.parent]:s).add(o);
H[b.name]=b;u[b.name]=o;d.push(o);
}
o.updateMatrixWorld(true);
yield;
const U=new Skeleton(d),z=new SculptRig(k,p,u,r.sc.bones,r.look||{},r.anim);
for(const[i,r,k]of[['skin',a,p.body],['glow',t,p.glow]]){
const o=new SkinnedMesh(r,k);
o.name=i;o.frustumCulled=false;o.castShadow=i==='skin';o.receiveShadow=false;
s.add(o);o.updateMatrixWorld(true);o.bind(U,o.matrixWorld);
z.meshes.push(o);
}
yield;
const e=yield*O(a,r.sc.bones,H,z);
if(q.indexOf(k)>=0){
const t=H.torso,r=new SphereGeometry(1,32,20),o=new Mesh(r,p.shield),k=f.shield/2,b=r.attributes.normal,W=new Float32Array(b.count*3);
r.scale((e[3]-e[0])*k,(e[4]-e[1])*k,(e[5]-e[2])*k);

for(let i=0;i<b.count;i++){const t=1-Math.max(0,b.getY(i)*0.3+b.getZ(i)*0.954);W.fill(f.bubble[0]+f.bubble[1]*t*t,i*3,i*3+3);}
r.setAttribute('color',new g(W,3));
o.name='shield';o.visible=false;o.frustumCulled=false;o.castShadow=o.receiveShadow=false;
o.position.set((e[0]+e[3])/2-t.x,(e[1]+e[4])/2-t.y,(e[2]+e[5])/2-t.z);
u.torso.add(o);z.meshes.push(o);
}
o.userData.sculpt=z;
return o;
}






function*O(r,d,t,b){
const J=r.attributes.position.array,U=r.attributes.skinIndex.array,s=r.attributes.aSurf.array,N=J.length/3,z=(e)=>d.findIndex((b)=>b.name===e),k=H.slice(),e=H.slice();
const c=z('jaw'),l=z('head'),W=[z('handL'),z('handR')],q=[-1e9,-1e9,0,0],h=[[0,0,0,0],[0,0,0,0]];
const i=(e)=>d.map((d)=>{for(let b=d;b;b=t[b.parent])if(e.test(b.name))return b;return null;}),v=i(/^plate/),w=i(/^prop/),u=i(new RegExp(`^${showOf(b.root,'die').keep}$`)),p=H.slice();
for(let i=0;i<N;i++){
const t=J[i*3],y=J[i*3+1],z=J[i*3+2],P=U[i*4];
if(w[P]===null)A(k,t,y,z);
if(u[P]!==null){const o=u[P],e=[t-o.x,y-o.y,z-o.z];b.kept.edge.push(...e);A(p,...e);}
const o=v[P];
if(o!==null){const k=o.name.slice(5)-1;s[i*4+3]+=2;b.plateR[k]=Math.max(b.plateR[k],Math.hypot(t-o.x,y-o.y,z-o.z));}
if((P===l||P===c)&&s[i*4+2]<0.5)A(e,t,y,z);
if(P===c){if(y>q[0])q[0]=y;if(z>q[1])q[1]=z;q[2]+=t;q[3]++;}
for(let k=0;k<2;k++)if(P===W[k]){const q=h[k];q[0]+=t;q[1]+=y;q[2]+=z;q[3]++;}
if((i&4095)===4095)yield;
}
b.tall=k[4];
b.kept.mid.set((p[0]+p[3])/2,(p[1]+p[4])/2,(p[2]+p[5])/2);
if(q[3]>0){
b.top=e[4];
b.mouthAt.set(q[2]/q[3]-t.jaw.x,q[0]-0.2-t.jaw.y,q[1]-0.35-t.jaw.z);
b.skull.set((e[0]+e[3])/2-t.head.x,(e[1]+e[4])/2-t.head.y,(e[2]+e[5])/2-t.head.z);
b.skullR.set((e[3]-e[0])*0.46,(e[4]-e[1])*0.46,(e[5]-e[2])*0.46);
}
for(let k=0;k<2;k++)if(h[k][3]>0){const o=t[k?'handR':'handL'],q=h[k];(k?b.gripR:b.gripL).set(q[0]/q[3]-o.x,q[1]/q[3]-o.y,q[2]/q[3]-o.z);}
return k;
}
const H=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
function A(q,y,z,e){
if(y<q[0])q[0]=y;if(z<q[1])q[1]=z;if(e<q[2])q[2]=e;
if(y>q[3])q[3]=y;if(z>q[4])q[4]=z;if(e>q[5])q[5]=e;
}


export function*sculptRig(k,z,e){
const p=yield*sculptForm(h[k],z);
const o=yield*m(k,p.A,p.geo,p.glow,e);
o.userData.sculpt.cells=z;
return o;
}


const z=(P,t,n,y,z,r=null)=>({name:P,parent:t,x:n,y,z,half:r});
const d=[z('torso',null,0,2.5,0),z('chest','torso',0,3.5,0),z('head','chest',0,5.35,0.9),z('jaw','head',0,5.4,0.95),z('core','chest',0,4.2,1.2)];
for(const[i,k]of[['L',1],['R',-1]]){
d.push(z('arm'+i,'chest',1.7*k,5.2,0.2),z('delt'+i,'chest',1.7*k,5.2,0.2,'arm'+i),z('fore'+i,'arm'+i,2.1*k,4,-0.2),z('hand'+i,'fore'+i,2.3*k,2.9,-0.45),
z('leg'+i,null,0.7*k,2.2,-0.2),z('shin'+i,'leg'+i,0.75*k,1.15,0),z('foot'+i,'shin'+i,0.8*k,0.35,-0.3));
}

const p=[['chest',3.5,'torso'],['legL',1.15,'shinL',0.35,'footL'],['legR',1.15,'shinR',0.35,'footR'],['armL',4,'foreL',2.9,'handL'],['armR',4,'foreR',2.9,'handR'],['head'],null,['jaw']],y=0.3;





export function*bruteRig(b,e){
const t=P.rigHeight/ZOMBIES.brute.height,r=b.clone().rotateY(Math.PI).scale(t,t,t),o=new BufferGeometry(),f=b.attributes.aPart,N=f.count,s=[],c=[];
const U=new Float32Array(N*4),J=new Uint16Array(N*4),W=new Float32Array(N*4),z=(e)=>d.findIndex((b)=>b.name===e);
for(let i=0;i<N;i++){
const h=p[Math.floor(f.getX(i))],s=r.attributes.position.getY(i);
let k=0;
while(k+2<h.length&&s<h[k+1]-y)k+=2;
const t=k+2<h.length?v((h[k+1]-s)/y*0.5+0.5,0,1):0;
U[i*4]=0.85;
J[i*4]=z(h[k]);J[i*4+1]=z(h[k+2]||h[k]);W[i*4]=1-t;W[i*4+1]=t;
}
for(const b of r.index.array)(f.getX(b)%1===0.5?c:s).push(b);
r.deleteAttribute('aPart').deleteAttribute('aPivot').setAttribute('skinIndex',new g(J,4)).setAttribute('skinWeight',new g(W,4)).setIndex(s);
for(const t in r.attributes)o.setAttribute(t,r.attributes[t]);
o.setAttribute('aGlow',new g(new Float32Array(N),1)).setIndex(c);
r.setAttribute('aSurf',new g(U,4));
return yield*m('brute',{sc:{bones:d}},r,o,e);
}


export function standIn(p){
const o=d.slice();
for(let i=1;i<=P.plates;i++)o.push(z('plate'+i,'torso',0,3,0));
o.push(z('chain1','torso',0,2.5,0),z('chain2','torso',0,2.5,0));
const i=(t,r,e)=>{
const o=new BufferGeometry(),z=(t,z,e)=>o.setAttribute(t,new g(e,z));
z('position',3,new Float32Array([-0.1,4,0,0.1,4,0,0,4.2,0]));z('normal',3,new Float32Array([0,0,1,0,0,1,0,0,1]));z('color',3,new Float32Array(9).fill(0.5));
z(t,r,new Float32Array(3*r).fill(e));z('skinIndex',4,new Uint16Array(12));z('skinWeight',4,new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]));
o.setIndex(new g(new Uint16Array([0,1,2]),1));
return o;
};
const t=m('brute',{sc:{bones:o}},i('aSurf',4,0.5),i('aGlow',1,0),p);
let b;do b=t.next();while(!b.done);
b.value.name='boss.standin'+p.slot;
return b.value;
}
