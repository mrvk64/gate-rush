/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */












import{BufferAttribute,BufferGeometry as j,Color as x,CylinderGeometry,Euler,Float32BufferAttribute as I,IcosahedronGeometry,Matrix3,Matrix4,Quaternion,SphereGeometry,TorusGeometry,Vector3 as A}from'three';

const w=0,N=1,L=2;
const i=0,a=1,b=2;
const s=0.7;
const t=4;



const E=17,C=18,Q=19,f=20,R=21,u=22,V=24;

const g=new Euler(),S=new Quaternion(),r=new Matrix4(),K=new Matrix3(),T=new A(),X=new A(),q=new A(),m=new A(),k=new A();
const M=(e)=>(e<0?0:e>1?1:e);


function G(T,k,x,y,z){
const v=x-T[k+1],t=y-T[k+2],a=z-T[k+3],i=T[k];
if(i===w){
const o=v*T[k+4]+t*T[k+5]+a*T[k+6],n=v*v+t*t+a*a-o*o,i=n>0?Math.sqrt(n):0;
const r=T[k+10],u=T[k+11],b=o*r-i*u,h=T[k+9];
if(b<0)return Math.sqrt(i*i+o*o)-T[k+7];
if(b>r*h)return Math.sqrt(i*i+(o-h)*(o-h))-T[k+8];
return i*r+o*u-T[k+7];
}
const d=v*T[k+8]+t*T[k+9]+a*T[k+10],u=v*T[k+11]+t*T[k+12]+a*T[k+13],l=v*T[k+14]+t*T[k+15]+a*T[k+16];
if(i===N){
const r=T[k+4],t=T[k+5],s=T[k+6],i=d*r,o=u*t,h=l*s,n=Math.sqrt(i*i+o*o+h*h);
if(n<1e-4)return-T[k+7];
const A=i*r,a=o*t,e=h*s;
return n*(n-1)/Math.sqrt(A*A+a*a+e*e);
}
const r=T[k+7],n=Math.abs(d)-T[k+4]+r,c=Math.abs(u)-T[k+5]+r,s=Math.abs(l)-T[k+6]+r;
const A=n>0?n:0,o=c>0?c:0,h=s>0?s:0,e=Math.max(n,c,s);
return Math.sqrt(A*A+o*o+h*h)+(e<0?e:0)-r;
}


function B(T,L,x,y,z){
const A=L.a,S=L.c;
let d=1e9;
for(let a=0;a<A.length;a++){
const e=G(T,A[a],x,y,z),k=T[A[a]+E],h=k-Math.abs(d-e);
d=d<e?d:e;
if(h>0)d-=h*h/(4*k);
}
for(let a=0;a<S.length;a++){
const e=-G(T,S[a],x,y,z),k=T[S[a]+E],h=k-Math.abs(d-e);
d=d>e?d:e;
if(h>0)d+=h*h/(4*k);
}
return d;
}

function H(o,e,t){
let a=Math.imul(o,374761393)+Math.imul(e,668265263)+Math.imul(t,1274126177);
a=Math.imul(a^(a>>>13),1274126177);
return((a^(a>>>16))>>>0)/4294967296;
}

function U(x,n,o){
const e=Math.floor(x),s=Math.floor(n),r=Math.floor(o);
let w=x-e,u=n-s,v=o-r;
w*=w*(3-2*w);u*=u*(3-2*u);v*=v*(3-2*v);
let a=0;
for(let i=0;i<8;i++)a+=(i&1?w:1-w)*(i&2?u:1-u)*(i&4?v:1-v)*H(e+(i&1),s+((i>>1)&1),r+(i>>2));
return a*2-1;
}






export class Sculpt{
constructor(o){
this.mats=o;this.bones=[];this.id={};this.shapes=[];this.pieces=[];this.glows=[];this.frame=null;
this.cur={bone:'torso',mat:0,k:0.25,g:0};
this._t=new Float64Array(64*V);this._n=0;
}

bone(T,e,x,y,z,o){this.id[T]=this.bones.length;this.bones.push({name:T,parent:e,x,y,z,half:o||null});return this;}
on(o){Object.assign(this.cur,o);return this;}
both(e){e(1,'L');e(-1,'R');return this;}

_add(o,t){
const S=this.cur,q=o||{},n={op:i,g:q.g===undefined?S.g:q.g,v:t};
if(t[0]!==w){const p=q.rot?r.makeRotationFromEuler(g.set(q.rot[0],q.rot[1],q.rot[2])).elements:r.identity().elements;for(let i=0;i<9;i++)t[8+i]=p[(i/3|0)*4+i%3];}
const p=this.frame,e=p?k.setFromMatrixColumn(p,0).length():1;
if(p){
T.set(t[1],t[2],t[3]).applyMatrix4(p).toArray(t,1);
if(t[0]===w){T.set(t[4],t[5],t[6]).transformDirection(p).toArray(t,4);t[8]*=e;t[9]*=e;}else for(let i=0;i<3;i++){t[4+i]*=t[0]===N?1/e:e;T.fromArray(t,8+i*3).transformDirection(p).toArray(t,8+i*3);}
t[7]*=e;
}
t[E]=Math.max(1e-3,(q.k===undefined?S.k:q.k)*e);t[C]=q.sharp||0.045;t[u]=q.rag===undefined?0.12:q.rag;
t[f]=this.id[q.bone||S.bone];t[R]=q.mat===undefined?S.mat:q.mat;
this.shapes.push(n);
return this;
}

cone(s,t,h,a,z,y,x,n,o){
const e=Math.max(1e-4,Math.hypot(a-s,z-t,y-h)),r=Math.max(-0.999,Math.min(0.999,(x-n)/e));
return this._add(o,[w,s,t,h,(a-s)/e,(z-t)/e,(y-h)/e,x,n,e,Math.sqrt(1-r*r),r]);
}

ell(x,y,z,t,h,a,o){return this._add(o,[N,x,y,z,1/t,1/h,1/a,Math.min(t,h,a)]);}

box(x,y,z,t,h,a,r,o){return this._add(o,[L,x,y,z,t,h,a,r]);}

cut(){this.shapes[this.shapes.length-1].op=a;return this;}

paint(){this.shapes[this.shapes.length-1].op=b;return this;}

_place(x,y,z,t,h,n,o){
const r=new Matrix4().compose(T.set(x,y,z),t?S.setFromEuler(g.set(t[0],t[1],t[2])):S.identity(),X.set(h,n,o));
return this.frame?r.premultiply(this.frame):r;
}

at(x,y,z,a,t,h=1){const p=this.frame;this.frame=this._place(x,y,z,a,h,h,h);t(this);this.frame=p;return this;}

piece(g,x,y,z,o){
const S=this.cur,q=o||{};
this.pieces.push({g,m:this._place(x,y,z,q.rot,1,1,1),bone:this.id[q.bone||S.bone],mat:q.mat===undefined?S.mat:q.mat,wear:q.wear===undefined?1:q.wear,root:q.root===undefined?1:q.root});
return this;
}

plate(x,y,z,t,h,n,o){return this.piece(bevelBox(t,h,n,(o&&o.bevel)||Math.min(t,h,n)*0.22),x,y,z,o);}

horn(r,o){return this.piece(tube(r,(o&&o.sides)||5),0,0,0,o);}
cyl(x,y,z,e,t,h,n,o){return this.piece(new CylinderGeometry(e,t,h,n).toNonIndexed(),x,y,z,o);}
ring(x,y,z,a,r,o){return this.piece(new TorusGeometry(a,r,(o&&o.sides)||5,(o&&o.seg)||12),x,y,z,o);}


snap(x,y,z){
const S=this.shapes;
if(this._n<S.length){if(this._t.length<S.length*V){const g=new Float64Array(S.length*2*V);g.set(this._t);this._t=g;}while(this._n<S.length)v(this._t,this._n,S[this._n++]);}
const T=this._t,L={a:[],c:[]},e=0.03;
this.shapes.forEach((o,n)=>{if(o.g===this.cur.g&&o.op!==b)(o.op===i?L.a:L.c).push(n*V);});
let d=1e9;
for(const e of L.a)d=Math.min(d,T[e+Q]=G(T,e,x,y,z));
L.a=L.a.filter((e)=>T[e+Q]<d+2*Math.abs(d)+T[e+E]+0.6);
let a=0,o=1,r=0;
for(let i=0;i<8;i++){
const k=B(T,L,x+e,y-e,z-e),u=B(T,L,x-e,y-e,z+e),m=B(T,L,x-e,y+e,z-e),f=B(T,L,x+e,y+e,z+e),d=(k+u+m+f)/4;
a=k-u-m+f;o=m+f-k-u;r=u+f-k-m;
const p=Math.sqrt(a*a+o*o+r*r)||1;a/=p;o/=p;r/=p;x-=a*d;y-=o*d;z-=r*d;
}
return[x,y,z,a,o,r];
}

spike(x,y,z,a,r,o){
const[k,b,c,n,l,h]=this.snap(x,y,z),p=(o&&o.lean)||[0,0,0],e=(t,e)=>[k+n*a*t+p[0]*a*t*t,b+l*a*t+p[1]*a*t*t,c+h*a*t+p[2]*a*t*t,e];
return this.horn([e(-0.12,r),e(0.45,r*0.68),e(1,0.015)],o);
}

stitch(t,h,a,z,y,x,n,o){
const r=((o&&o.w)||0.2)/2;
for(let i=0;i<n;i++){
const v=(i+0.5)/n,p=this.snap(t+(z-t)*v,h+(y-h)*v,a+(x-a)*v);
q.set(z-t,y-h,x-a).cross(m.set(p[3],p[4],p[5])).normalize();
const e=(k,u)=>[p[0]+q.x*k+p[3]*u,p[1]+q.y*k+p[4]*u,p[2]+q.z*k+p[5]*u,0.028];
this.horn([e(-r,-0.02),e(-r*0.6,0.035),e(r*0.6,0.035),e(r,-0.02)],Object.assign({sides:3,root:0},o));
}
return this;
}

drip(x,y,z,a,r,o){
const P=[],t=this.snap(x,y,z),q=Object.assign({},this.cur,o);
for(let i=0;i<=5;i++){const p=this.snap(x,y,z),k=[1.7,1.15,0.8,0.7,0.85,1.25][i]*r;P.push([p[0]-p[3]*k*0.3,p[1]-p[4]*k*0.3,p[2]-p[5]*k*0.3,k]);x=p[0]+p[3]*0.04;y=p[1]-a/5;z=p[2]+p[5]*0.04;}
const p=P[5];P.push([p[0],p[1]-r*0.9,p[2],r*0.85],[p[0],p[1]-r*1.35,p[2],0.01]);
this.horn(P,Object.assign({root:0,sides:6},o));
this.ell(t[0],t[1]+r,t[2],r*3.4,r*2.2,r*3.4,{mat:q.mat,bone:q.bone,rag:r*2.2,k:0.04});
return this.paint();
}

strap(z,a,r,o){
const S=[],P=[];
for(let a=0;a<z.length-1;a++){const t=z[a],b=z[a+1],e=Math.max(1,Math.round(Math.hypot(b[0]-t[0],b[1]-t[1],b[2]-t[2])/0.24));for(let i=a?1:0;i<=e;i++)S.push(this.snap(t[0]+(b[0]-t[0])*i/e,t[1]+(b[1]-t[1])*i/e,t[2]+(b[2]-t[2])*i/e));}
const A=S.map((p,i)=>{
const t=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)];
X.set(b[0]-t[0],b[1]-t[1],b[2]-t[2]).cross(q.set(p[3],p[4],p[5])).normalize().multiplyScalar(a/2);
return[[1,-0.06],[0.86,r],[-0.86,r],[-1,-0.06]].map(([k,u])=>[p[0]+X.x*k+p[3]*u,p[1]+X.y*k+p[4]*u,p[2]+X.z*k+p[5]*u]);
});
for(let a=0;a<A.length-1;a++)for(let k=0;k<3;k++){const p=A[a][k],d=A[a][k+1],b=A[a+1][k+1],c=A[a+1][k];P.push(...p,...b,...d,...p,...c,...b);}
const g=new j();
g.setAttribute('position',new I(P,3));g.computeVertexNormals();
return this.piece(g,0,0,0,o);
}

boil(x,y,z,k,o){const p=this.snap(x,y,z);return this.glow('sacs',p[0]+p[3]*k*0.25,p[1]+p[4]*k*0.25,p[2]+p[5]*k*0.25,k,k,k,Object.assign({seg:8},o)).ell(p[0]-p[3]*k*0.4,p[1]-p[4]*k*0.4,p[2]-p[5]*k*0.4,k*1.35,k*1.35,k*1.35,Object.assign({k:k*0.8},o));}


rock(x,y,z,a,t,h,n,o){
const g=new IcosahedronGeometry(1,(o&&o.detail)||0),u=g.attributes.position;
for(let i=0;i<u.count;i++){X.fromBufferAttribute(u,i);const r=0.82+0.36*H(Math.round(X.x*50)+n*7,Math.round(X.y*50),Math.round(X.z*50));u.setXYZ(i,X.x*a*r,X.y*t*r,X.z*h*r);}
g.computeVertexNormals();
return this.piece(g,x,y,z,o);
}

fringe(S,h,n,o){
const q=Object.assign({out:0.12,mid:[0,0],r:0.16},o),u=q.closed?S.length:S.length-1;
for(let i=0;i<n;i++){
const A=(i+0.5)/n*u,r=Math.floor(A),v=A-r,t=S[r],b=S[(r+1)%S.length],x=t[0]+(b[0]-t[0])*v,y=t[1]+(b[1]-t[1])*v,z=t[2]+(b[2]-t[2])*v;
const a=Math.hypot(x-q.mid[0],z-q.mid[1])||1,c=(x-q.mid[0])/a*q.out,k=(z-q.mid[1])/a*q.out,e=h*(0.6+0.8*H(i,3,n));
this.horn([[x,y,z,q.r],[x+c,y-e*0.5,z+k,q.r*0.7],[x+c*1.2,y-e,z+k*1.2,0.02]],Object.assign({sides:3,root:0},o));
}
return this;
}


glow(g,x,y,z,h,a,r,o){const q=o||{};this.glows.push({kind:g,m:this._place(x,y,z,q.rot,h,a,r),bone:this.id[q.bone||this.cur.bone],g:q.g||null,seg:q.seg||10});return this;}
}


export function bevelBox(t,h,n,o){
const P=[],W=[],y=t/2,z=h/2,x=n/2;
const O=(p,b,r,o)=>{P.push(...p,...b,...r);W.push(o,o,o);};
const A=(p,q,r,s,o)=>{O(p,q,r,o);O(p,r,s,o);};

const v=(p,i)=>[p[0]*(y-(i===0?0:o)),p[1]*(z-(i===1?0:o)),p[2]*(x-(i===2?0:o))];
for(let a=0;a<3;a++)for(const c of[1,-1]){
const o=(a+1)%3,u=(a+2)%3,e=(n,b,e)=>{const t=[0,0,0];t[a]=c;t[o]=n;t[u]=b;return v(t,e);};
if(c>0)A(e(-1,-1,a),e(1,-1,a),e(1,1,a),e(-1,1,a),0);else A(e(-1,-1,a),e(-1,1,a),e(1,1,a),e(1,-1,a),0);
for(const p of[1,-1])if(c*p>0)A(e(p,-1,a),e(p,-1,o),e(p,1,o),e(p,1,a),1);else A(e(p,-1,a),e(p,1,a),e(p,1,o),e(p,-1,o),1);
}
for(let i=0;i<8;i++){const t=[i&1?1:-1,i&2?1:-1,i&4?1:-1];if(t[0]*t[1]*t[2]>0)O(v(t,0),v(t,1),v(t,2),1);else O(v(t,0),v(t,2),v(t,1),1);}
const g=new j();
g.setAttribute('position',new I(P,3));g.setAttribute('aWear',new I(W,1));
g.computeVertexNormals();
return g;
}


export function tube(S,V){
const P=[],W=[],o=[],n=S.length;
k.set(0.3,1,0.2).normalize();
for(let i=0;i<n;i++){
const p=S[i],t=S[Math.max(0,i-1)],b=S[Math.min(n-1,i+1)];
X.set(b[0]-t[0],b[1]-t[1],b[2]-t[2]).normalize();
if(i===0&&Math.abs(X.dot(k))>0.9)k.set(1,0.1,0.3).normalize();
q.crossVectors(k,X).normalize();m.crossVectors(X,q);
for(let k=0;k<V;k++){const a=k/V*Math.PI*2,r=Math.cos(a)*p[3],u=Math.sin(a)*p[3];P.push(p[0]+q.x*r+m.x*u,p[1]+q.y*r+m.y*u,p[2]+q.z*r+m.z*u);W.push(i/(n-1));}
}
for(let i=0;i<n-1;i++)for(let k=0;k<V;k++){const z=i*V,e=(k+1)%V;o.push(z+k,z+e,z+V+e,z+k,z+V+e,z+V+k);}
const z=(n-1)*V,p=S[n-1];
P.push(p[0],p[1],p[2]);W.push(1);
for(let k=0;k<V;k++)o.push(z+k,z+(k+1)%V,n*V);
const g=new j();
g.setAttribute('position',new I(P,3));g.setAttribute('aRoot',new I(W,1));g.setIndex(o);
g.computeVertexNormals();
return g;
}

function v(t,e,o){for(let k=0;k<V;k++)t[e*V+k]=o.v[k]||0;}

function Y(o){
const g=new Float64Array(o.length*V);
o.forEach((o,n)=>v(g,n,o));
return g;
}


function n(T,o){
const g=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
const H=(a,z,e)=>{g[a]=Math.min(g[a],z-e);g[a+3]=Math.max(g[a+3],z+e);};
for(const e of o)for(let i=0;i<3;i++){
const t=T[e+1+i];
if(T[e]===w){H(i,t,T[e+7]);H(i,t+T[e+4+i]*T[e+9],T[e+8]);continue;}
const a=T[e+8+i],b=T[e+11+i],d=T[e+14+i];
H(i,t,T[e]===N?Math.hypot(a/T[e+4],b/T[e+5],d/T[e+6]):Math.abs(a)*T[e+4]+Math.abs(b)*T[e+5]+Math.abs(d)*T[e+6]);
}
return g;
}





function*D(T,q,I,v){
const p=n(T,q.a),m=v*2.01,C=p[0]-m,h=p[1]-m,M=p[2]-m;
const a=Math.ceil((p[3]+m-C)/v/t)+1,V=Math.ceil((p[4]+m-h)/v/t)+1,u=Math.ceil((p[5]+m-M)/v/t)+1;
const o=a*t,L=V*t,F=u*t,r=o,R=o*L,A=q.a,l=v*t*0.5*Math.sqrt(3);
const g=new Float32Array(o*L*F),K=new Array(a*V*u).fill(null),c=new Uint8Array(a*V*u);
let i=0;
yield;
for(let w=0;w<u;w++)for(let k=0;k<V;k++){
for(let n=0;n<a;n++){
if(i>23){i=0;yield;}
i++;
const x=C+(n*t+1.5)*v,y=h+(k*t+1.5)*v,z=M+(w*t+1.5)*v,b=(w*t*L+k*t)*o+n*t,u=(w*V+k)*a+n;
let d=1e9,j=1e9;
for(let a=0;a<A.length;a++){const e=A[a],b=T[e+Q]=G(T,e,x,y,z),k=T[e+E],h=k-Math.abs(d-b);if(b<j)j=b;d=d<b?d:b;if(h>0)d-=h*h/(4*k);}
let e=null;
if(d<l*1.3){
const S=q.c.filter((e)=>G(T,e,x,y,z)<l*1.3+T[e+E]);
if(d>-l*1.3||S.length)e={a:A.filter((e)=>T[e+Q]<Math.min(j+l*1.6,l*1.15)+T[e+E]),c:S,p:null,far:null,cx:x,cy:y,cz:z};
}
if(e===null){for(let c=0;c<t;c++)for(let a=0;a<t;a++)g.fill(d,b+c*R+a*r,b+c*R+a*r+t);continue;}
for(let c=0;c<t;c++)for(let a=0;a<t;a++)for(let i=0;i<t;i++)g[b+c*R+a*r+i]=B(T,e,C+(n*t+i)*v,h+(k*t+a)*v,M+(w*t+c)*v);
K[u]=e;i+=12;
for(let q=0;q<8;q++)if(n>=(q&1)&&k>=((q>>1)&1)&&w>=(q>>2))c[u-(q&1)-((q>>1)&1)*a-(q>>2)*a*V]=1;
}
}
yield;

const P=[],W=[],X=[],j=new Int32Array(o*L*F).fill(-1),k=new Float32Array(8),S=[];
for(let n=0;n<c.length;n++)if(c[n])S.push(n);
yield;
const H=(q,v)=>{
const j=q%a,k=(q/a|0)%V,c=q/(a*V)|0,e=Math.min(j*t+t,o-1),r=Math.min(k*t+t,L-1),n=Math.min(c*t+t,F-1);
for(let i=c*t;i<n;i++)for(let a=k*t;a<r;a++)for(let k=j*t;k<e;k++)v((i*L+a)*o+k,k,a,i);
};
const z=(e,z,t,i)=>{
let a=0;
for(let q=0;q<8;q++)if((k[q]=g[e+(q&1)+((q>>1)&1)*r+(q>>2)*R])<0)a|=1<<q;
if(a===0||a===255)return;
let w=0,l=0,o=0,n=0;
for(let i=0;i<8;i++)for(let q=1;q<8;q<<=1){
const e=i|q;
if(e===i||((a>>i)&1)===((a>>e)&1))continue;
const c=k[i]/(k[i]-k[e]);
w+=(i&1)+(q===1?c:0);l+=((i>>1)&1)+(q===2?c:0);o+=(i>>2)+(q===4?c:0);n++;
}
j[e]=X.length;
P.push(C+(z+w/n)*v,h+(t+l/n)*v,M+(i+o/n)*v);
X.push(null);
};
const O=(p,q,r,s,o)=>{if(p<0||q<0||r<0||s<0)return;if(o)W.push(p,q,r,s);else W.push(p,s,r,q);};
const U=(n,a,b,v)=>{
const o=g[n]<0;
if(b>0&&v>0&&o!==g[n+1]<0)O(j[n-r-R],j[n-R],j[n],j[n-r],o);
if(a>0&&v>0&&o!==g[n+r]<0)O(j[n-1-R],j[n-1],j[n],j[n-R],o);
if(a>0&&b>0&&o!==g[n+R]<0)O(j[n-1-r],j[n-r],j[n],j[n-1],o);
};
for(let n=0;n<S.length;n++){H(S[n],z);if((n&15)===15)yield;}
for(let n=0;n<S.length;n++){H(S[n],U);if((n&31)===31)yield;}

const x=X.length,w=new Float32Array(P),N=new Float32Array(x*3),Y=new Float32Array(x),e=v*0.8/Math.sqrt(3),d=v*0.6,b={a:A,c:q.c,p:q.p,far:I,cx:0,cy:0,cz:0};
yield;
for(let i=0;i<x;i++){
const x=w[i*3],y=w[i*3+1],z=w[i*3+2];
const L=X[i]=K[(((z-M)/v/t|0)*V+((y-h)/v/t|0))*a+((x-C)/v/t|0)]||b;
const p=B(T,L,x,y,z),k=B(T,L,x+e,y-e,z-e),u=B(T,L,x-e,y-e,z+e),m=B(T,L,x-e,y+e,z-e),f=B(T,L,x+e,y+e,z+e);
const A=k-u-m+f,o=m+f-k-u,r=u+f-k-m,n=Math.sqrt(A*A+o*o+r*r)||1,c=(p>d?d:p<-d?-d:p)/n;
w[i*3]=x-A*c;w[i*3+1]=y-o*c;w[i*3+2]=z-r*c;N[i*3]=A/n;N[i*3+1]=o/n;N[i*3+2]=r/n;
Y[i]=(k+u+m+f-4*p)/(e*e)*0.055;
if(L.far===null){
const i=s+l;
L.far={a:I.a.filter((e)=>G(T,e,L.cx,L.cy,L.cz)<i+T[e+E]*0.5),c:I.c.filter((e)=>G(T,e,L.cx,L.cy,L.cz)<i)};
L.p=q.p.filter((e)=>G(T,e,L.cx,L.cy,L.cz)<l+0.6);
}
if((i&31)===31)yield;
}
return{nv:x,P:w,N,K:Y,Q:W,L:X};
}

const e=Object.freeze({ao:1,aoTint:0x2A1A20,edge:0.5,blotch:1,soft:0.16,floorDark:0.35,height:7,eyes:0xFFE14D,sacs:0xC7E84B});





export function*meshSculpt(L,h,z){
const m=Object.assign({},e,z),S=L.shapes,l=L.bones.length,T=Y(S);
const A=(p,e)=>{const o=[];for(let n=0;n<S.length;n++)if(S[n].op===p&&(e===undefined||String(S[n].g)===e))o.push(n*V);return o;};
const I={a:A(i),c:A(a)},j=L.mats.map((q)=>({c:new x(q.c),d:new x(q.c2===undefined?q.c:q.c2),r:q.r===undefined?0.8:q.r,m:q.m||0,g:q.g||0,n:q.n===undefined?0.5:q.n,e:q.edge===undefined?1:q.edge,f:q.f===undefined?0.3:q.f}));
const p=new x(m.aoTint),k=new Float32Array(l),t=new Float32Array(8),P=[],n={};
let w=0,c=0,o=null;
const d=(n)=>{o={nv:n,P:null,N:null,C:new Float32Array(n*3),U:new Float32Array(n*4),J:new Uint16Array(n*4),W:new Float32Array(n*4),I:null};P.push(o);return o;};
const O=(q,d)=>{
const e=M(0.5+(w*1.5+c*0.35)*q.n*m.blotch);
t[0]+=(q.c.r+(q.d.r-q.c.r)*e)*d;t[1]+=(q.c.g+(q.d.g-q.c.g)*e)*d;t[2]+=(q.c.b+(q.d.b-q.c.b)*e)*d;
t[3]+=q.r*d;t[4]+=q.m*d;t[5]+=q.g*d;t[6]+=q.f*d;t[7]+=q.e*d;
};

const v=(L,e,x,y,z,t,h,a)=>{
const r=1-B(T,L,x+t*0.08,y+h*0.08,z+a*0.08)/0.08,b=1-B(T,L,x+t*0.3,y+h*0.3,z+a*0.3)/0.3,c=1-B(T,e,x+t*s,y+h*s,z+a*s)/s;
return Math.max(0,1-((r>0?r:0)+(b>0?b:0)*0.8+(c>0?c:0)*0.75)*0.46*m.ao)*(0.55+0.45*M(y/1.1+0.25));
};

const H=(i,h,a)=>{
const e=Math.min(1,(1-h)*0.95+a)*(1-t[5]),w=o.C,N=o.U;
w[i*3]=t[0]*(1-e+p.r*1.5*e);w[i*3+1]=t[1]*(1-e+p.g*1.5*e);w[i*3+2]=t[2]*(1-e+p.b*1.5*e);
N[i*4]=t[3];N[i*4+1]=t[4];N[i*4+2]=t[5];N[i*4+3]=t[6];
};
for(const e of Object.keys(h)){
const L={a:A(i,e),c:A(a,e),p:A(b,e)};
if(!L.a.length)continue;
const q=yield*D(T,L,I,h[e]);
d(q.nv);o.P=q.P;o.N=q.N;
for(let i=0;i<q.nv;i++){
const x=q.P[i*3],y=q.P[i*3+1],z=q.P[i*3+2],L=q.L[i],A=L.a;
w=U(x*1.1+7,y*1.1,z*1.1)*0.6+U(x*2.9,y*2.9+3,z*2.9)*0.4;c=U(x*7.3,y*7.3,z*7.3+5);
let d=1e9,n=0;
for(let a=0;a<A.length;a++){const e=T[A[a]+Q]=G(T,A[a],x,y,z);if(e<d)d=e;}
t.fill(0);k.fill(0);
for(let a=0;a<A.length;a++){
const e=A[a],b=d-T[e+Q],V=T[e+C];
if(b>-4.6*V){const a=Math.exp(b/V);O(j[T[e+R]],a);n+=a;}
if(b>-3.9*m.soft)k[T[e+f]]+=Math.exp(b/m.soft);
}
for(let q=0;q<8;q++)t[q]/=n;
for(const e of L.p){
const a=M(0.5-(G(T,e,x,y,z)+(w*0.55+c*0.45)*T[e+u])/Math.max(T[e+E],0.02));
if(a>0){for(let k=0;k<8;k++)t[k]*=1-a;O(j[T[e+R]],a);}
}

const r=q.K[i],h=M((r-0.35)*0.9)*t[7]*m.edge*0.6,b=1-m.floorDark*(1-Math.min(1,y/(m.height*0.75))),B=(t[0]+t[1]+t[2])/3*0.9+0.02;
for(let k=0;k<3;k++)t[k]=t[k]*b*(1+h*0.6)+B*h;
H(i,v(L,L.far,x,y,z,q.N[i*3],q.N[i*3+1],q.N[i*3+2]),M(-r*0.8)*0.35);
let a=0,e=-1;
for(let q=1;q<l;q++)if(k[q]>k[a])a=q;
for(let q=0;q<l;q++)if(q!==a&&k[q]>0.06*k[a]&&(e<0||k[q]>k[e]))e=q;
const p=e<0?1:k[a]/(k[a]+k[e]);
o.J[i*4]=a;o.J[i*4+1]=e<0?0:e;o.W[i*4]=p;o.W[i*4+1]=1-p;
if((i&15)===15)yield;
}
const p=q.P,S=q.Q,g=o.I=new Uint16Array(S.length*1.5),B=(i,e)=>(p[i*3]-p[e*3])**2+(p[i*3+1]-p[e*3+1])**2+(p[i*3+2]-p[e*3+2])**2;
for(let n=0,a=0;n<S.length;n+=4){
const e=S[n],b=S[n+1],f=S[n+2],d=S[n+3],i=B(e,f)<=B(b,d);
g[a++]=i?e:b;g[a++]=i?b:f;g[a++]=i?f:d;g[a++]=i?e:b;g[a++]=i?f:d;g[a++]=i?d:e;
if((n&8191)===8188)yield;
}
n[e]=g.length/3;
yield;
}

for(const p of L.pieces){
const g=p.g,u=g.attributes.position,l=g.attributes.normal,r=g.attributes.aWear,m=g.attributes.aRoot,W=j[p.mat],n=u.count;
d(n);o.P=new Float32Array(n*3);o.N=new Float32Array(n*3);o.I=g.index?Uint16Array.from(g.index.array):Uint16Array.from({length:n},(_,i)=>i);
K.getNormalMatrix(p.m);g.computeBoundingSphere();X.copy(g.boundingSphere.center).applyMatrix4(p.m);
const x=X.x,y=X.y,z=X.z,i=g.boundingSphere.radius+s,L={a:I.a.filter((e)=>G(T,e,x,y,z)<i),c:I.c.filter((e)=>G(T,e,x,y,z)<i)};
for(let i=0;i<n;i++){
X.fromBufferAttribute(u,i).applyMatrix4(p.m).toArray(o.P,i*3);q.fromBufferAttribute(l,i).applyMatrix3(K).normalize().toArray(o.N,i*3);
w=U(X.x*1.7,X.y*1.7+9,X.z*1.7);c=U(X.x*6,X.y*6,X.z*6);
t.fill(0);O(W,1);
const e=r?r.getX(i)*p.wear*0.55:0,d=m&&p.root?0.45+0.55*m.getX(i):1;
for(let k=0;k<3;k++)t[k]=(t[k]*(1+e)+0.05*e)*d;
if(d<0.1)t[3]=t[4]=1;
H(i,v(L,L,X.x,X.y,X.z,q.x,q.y,q.z),0);
o.J[i*4]=p.bone;o.W[i*4]=1;
if((i&31)===31)yield;
}
g.dispose();
yield;
}
const g=yield*F(P,{P:['position',3],N:['normal',3],C:['color',3],U:['aSurf',4],J:['skinIndex',4],W:['skinWeight',4]});
yield;
return{geo:g,glow:yield*W(L,m),tris:g.index.count/3,verts:g.attributes.position.count,parts:n};
}


export function*sculptForm(T,o){
const q=yield*T(),k={};
for(const e in q.cells)k[e]=q.cells[e]*(o||1);
return Object.assign({A:q},yield*meshSculpt(q.sc,k,q.look));
}


function*F(o,h){
let w=0,n=0;
for(const c of o){w+=c.nv;n+=c.I.length;}
const g=new j(),u=w>65535?new Uint32Array(n):new Uint16Array(n);
for(const e of Object.keys(h)){
const v=h[e][1],u=new(o[0][e].constructor)(w*v);
let a=0;
for(const p of o){u.set(p[e],a);a+=p[e].length;}
g.setAttribute(h[e][0],new BufferAttribute(u,v));
yield;
}
let i=0,a=0;
for(const c of o){for(let n=0;n<c.I.length;n++){u[a++]=c.I[n]+i;if((n&16383)===16383)yield;}i+=c.nv;}
g.setIndex(new BufferAttribute(u,1));
return g;
}


function*W(T,o){
const P=[],j={eyes:0,sacs:1,core:2},t=[new x(o.eyes),new x(o.sacs),new x(1,1,1)];
for(const p of T.glows){
const g=p.g||new SphereGeometry(1,p.seg,Math.max(5,p.seg*0.7|0)),u=g.attributes.position,l=g.attributes.normal,n=u.count;
const o={nv:n,P:new Float32Array(n*3),N:new Float32Array(n*3),C:new Float32Array(n*3),A:new Float32Array(n).fill(j[p.kind]),J:new Uint16Array(n*4),W:new Float32Array(n*4),I:g.index?g.index.array:Uint16Array.from({length:n},(_,i)=>i)};
K.getNormalMatrix(p.m);
for(let i=0;i<n;i++){q.fromBufferAttribute(u,i).applyMatrix4(p.m).toArray(o.P,i*3);m.fromBufferAttribute(l,i).applyMatrix3(K).normalize().toArray(o.N,i*3);t[j[p.kind]].toArray(o.C,i*3);if(p.kind==='sacs'){const e=0.62+0.46*Math.max(0,m.x*-0.42+m.y*0.71+m.z*0.57);for(let k=0;k<3;k++)o.C[i*3+k]*=e;}o.J[i*4]=p.bone;o.W[i*4]=1;}
g.dispose();
P.push(o);
yield;
}
return yield*F(P,{P:['position',3],N:['normal',3],C:['color',3],A:['aGlow',1],J:['skinIndex',4],W:['skinWeight',4]});
}
