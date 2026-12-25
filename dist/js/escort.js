/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */







import{
BufferGeometry,BufferAttribute as W,Mesh as T,Group,MeshBasicMaterial,InstancedMesh,DynamicDrawUsage as r,Vector3,
}from'three';
import{clamp as O,warnOnce}from'./util.js';
import{ESCORT as a,LEVELS,STRINGS as o,TROOPS}from'./data.js';
import{CharacterInstances}from'./models.js';




const e=a.truck,D=a.bed,n=a.hud,C=a.props,N=a.look;
const l=e.rearZ,L=e.rearZ-e.length,i=e.rearZ-e.length/2;
const p=a.slots.length;
const d=new Float32Array(p),G=new Float32Array(p);
for(let i=0;i<p;i++){d[i]=a.slots[i][0];G[i]=a.slots[i][1];}
const U=1,M=2,R=3,F=4,B=5;
const z=0,P=1,j=2,S=3;
const I=['idle','run','won','lost'];
const q=D.max,m=4,V=q+m;
const y=n.ribbonRows;
const b=n.ribbonM/(y-1);
const Y=0.06;
const h=1.15;


function H(s){let n=Math.imul(s^0x9E3779B9,0x85EBCA6B);n^=n>>>13;n=Math.imul(n,0xC2B2AE35);n^=n>>>16;return(n>>>0)/4294967296;}

function K(c,x,y,z){s.set(x,y,z);c.worldToScreen(s,f);return f.x;}

function E(n){return n<=0?0:(n>=1?1:n*n*(3-2*n));}




const g={variant:'segments',segments:2,filled:-0,endIcon:'flag',label:''};
const c={on:false,icon:'plate',badge:0,disabled:false,label:''};
const u={text:'',kicker:'',color:0,seconds:-0};
const k={id:'',icon:'',text:'',seconds:-0,x:-0,y:-0,merge:false};
const v={on:false,text:'',red:true};
const t={x:-0,z:-0,survivors:0};
const w={kind:'',x:-0,y:-0,z:-0,n:0};
const A={hold:-0,until:null,priority:false,event:-1};
const s=new Vector3();
const f={x:-0,y:-0};
const x=['escort.truck','escort.climb','escort.plate','escort.checkpoint'];

export class EscortSystem{
constructor(e){

this.ctx=e;this.active=false;this.programsReady=false;this.botView=null;this.keepsRun=true;
this._state=z;this._spec=null;this._group=null;this._built=false;this._prep=null;this._prepRun=null;
this._tx=0.5;this._tx=0;this._t=0.5;this._t=0;this._hudAcc=0.5;this._hudAcc=0;this._v=0.5;this._v=1;

this._fwX=0.5;this._fwEnd=0.5;this._fwTravel=0.5;this._fwPrevX=0.5;this._fwOk=false;this._fwNext=0;
this._lossAt=0.5;this._slide=0.5;this._slide=0;this._side=0;
}


init(){
const c=this.ctx,f=this;
this._occ=new Int32Array(p).fill(-1);
this._grabT=new Float32Array(p);
this._ring=new Int32Array(p).fill(-1);
this._plateHp=new Int8Array(p);
this._figT=new Float32Array(V);
this._figX=new Float32Array(V);this._figZ=new Float32Array(V);this._figK=new Uint8Array(V);
this._ribPos=null;this._ribCol=null;
this._contact={
zMin:L-1.2,zMax:l+1.2,cx:0.5,cz:i,slideS:a.slideS,climbY:a.climbY,climbPitch:a.climbPitch,lastX:0.5,
touches(s,i,n){if(s-f._tx>e.halfW+n||f._tx-s>e.halfW+n||i<L-n||i>l+n)return false;this.lastX=s;return true;},
onContact(e,a,n){return f._onContact(e,a,n,this.lastX);},
slotPos(s,t){t.x=f._tx+d[s];t.z=i+G[s];},
onSwing(s){f._onSwing(s);},
};
this._contact.cx=0;this._contact.lastX=0;
this._placement={place(s,t){if(s!=='apc')return false;t.z=-(a.apcAhead+TROOPS.apc.length*0.5);return true;}};
this.botView={
active:false,state:'',survivors:0,delivered:0,lost:0,plates:0,grab:0.5,
occ:new Int32Array(p),grabT:new Float32Array(p),plateHp:new Int8Array(p),routeAt:(s)=>f._routeX(s),
};
this._reset();
const t=c.events;
if(t){
t.on('ui:action',()=>{this._actionQ++;});
t.on('zombie:die',(o)=>{if(this._state===P&&o)this._onZombieDie(o.id);});
t.on('squad:dead',()=>{if(this._state===P)this._end(S);});
}
return this;
}


_reset(){
this._state=z;this._spec=null;this._t=0;this._tx=0;this._hudAcc=0;
this._survivors=0;this._delivered=0;this._lost=0;this._plates=0;this._presses=0;this._actionQ=0;
this._cpDone=false;this._gauntletOn=false;this._changeI=0;this._hornI=-1;this._blink=0;
this._climbSeen=false;this._laneSeen=false;this._plateSeen=false;this._bruteSeen=false;
this._deliverT=-1;this._deliverN=0;this._popT=0;this._lastBadge=-1;this._lastDisabled=false;
this._fwEnd=-1;this._fwNext=0;this._tally=0;this._lossN=0;this._lossAt=-9;this._slide=0;this._side=0;
this._occ.fill(-1);this._grabT.fill(0);this._plateHp.fill(0);this._figT.fill(-1);
this._removeRings();
}






prepare(){
if(this._prep)return this._prep;
const t=this.ctx.render;
if(!t||!t.scene||!t.renderer){this.programsReady=true;return(this._prep=Promise.resolve());}
this._build();
const c=this._prepRun={dead:false};
return(this._prep=Promise.resolve(t.addWarmable(this._group,c)).then(()=>{if(!c.dead){this.programsReady=true;this._prepRun=null;}}));
}


cancelPrepare(){
if(!this._prepRun)return;
this._prepRun.dead=true;
this._prepRun=null;
this._prep=null;
}


reset(){
if(this.active)this._hudOff();
this.active=false;
this._reset();
if(this._group)this._group.visible=false;
const e=this.ctx.fx;
if(e&&e.label2)e.label2.hide(n.slot);
if(this.botView)this.botView.active=false;
}

dispose(){
this.reset();
const t=this.ctx.render,n=this._group;
if(!n)return;
if(t){t.removeWarmable(n);if(t.scene)t.scene.remove(n);}
if(this._figs)this._figs.dispose();
n.traverse((o)=>{if(o.geometry&&o.geometry.userData&&o.geometry.userData.escortOwned)o.geometry.dispose();if(o.material&&o.material.userData&&o.material.userData.escortOwned)o.material.dispose();});
this._group=null;this._built=false;this._prep=null;this.programsReady=false;
}


begin(l,d){
const t=this.ctx;
const f=d||{};
const r=f.event;
if(!r||!r.spec){warnOnce('escort.noSpec','escort.begin without an escort spec');return;}
this._reset();
const c=this._spec=r.spec;
this._v=Math.max(1,l.roadSpeed);
this._survivors=c.start;

this._plates=c.plates+(f.assistK>0?(f.assistK|0)*a.plates.perStep:0);
this._tx=this._routeX(t.world.distance);
this._contact.cx=this._tx;
this._followOpen(c.side0*e.x,t.world.distance+a.follow.firstS*this._v,t.input?t.input.targetX||0:0);
this.active=true;this._state=P;
if(!this._built&&t.render&&t.render.scene)this._build();
if(this._group)this._group.visible=true;
if(t.zombies&&t.zombies.setContactProvider)t.zombies.setContactProvider(this._contact);
if(t.troops&&t.troops.setPlacement)t.troops.setPlacement(this._placement);
this._seen(x[0]);
this._banner(o.escort.start,'',n.banner,n.bannerS);
this._emitAction(true);
this._hud();
}


fireEvent(){return false;}





step(r){
if(this._state===z)return;
const t=this.ctx,f=this._spec,s=t.world.distance;
this._t+=r;
if(this._deliverT>=0)this._stepDeliver(r);
this._stepFigs(r);
if(this._state!==P)return;

this._tx=this._routeX(s);
this._contact.cx=this._tx;
const x=t.zombies;
const c=t.weapons;
if(c&&c.setTracerClip)c.setTracerClip(this._tx-e.halfW,this._tx+e.halfW,L);
this._stepChanges(s);
this._stepFollow(s);

const w=t.fx,R=t.hard?t.hard.ring:1;
for(let s=0;s<p;s++){
if(this._occ[s]<0)continue;
const e=this._grabT[s]+r*R;
this._grabT[s]=e;
if(this._ring[s]>=0&&w){w.moveDecal(this._ring[s],this._tx+d[s],i+G[s]);w.decalProgress(this._ring[s],e/f.grab);}
if(!this._plateSeen&&this._plates>0&&e>=f.grab*a.lessons.plateAt){
this._plateSeen=true;
this._lesson('escort.plate',null,4,null,true);
}
if(e>=f.grab){this._grab(s);if(this._state!==P)return;}
}

while(this._actionQ>0){this._actionQ--;this._pressPlate();}

if(!this._cpDone&&s>=f.checkpoint)this._checkpoint();
if(!this._gauntletOn&&s>=f.gauntlet){
this._gauntletOn=true;
this._banner(o.escort.gauntlet,o.escort.safeAhead,n.banner,n.bannerS);
}
if(s>=f.safeZone){this._safeZone();return;}
this._hudAcc+=r;
if(this._hudAcc>=1/n.hz){this._hudAcc-=1/n.hz;this._hud();}
this._updateView();
}


_routeX(s){
const n=this._spec;
if(!n)return 0;
let R=n.side0*e.x;
const a=n.changes;
for(let i=0;i<a.length;i++){
const c=a[i];
if(s<=c.at)break;
const n=(s-c.at)/(c.s*this._v);
const t=c.to*e.x;
R=n>=1?t:R+(t-R)*E(n);
}
return R;
}



_stepFollow(s){
const t=this.ctx.input,n=t?t.targetX||0:0,f=this._spec.changes;
if(this._fwEnd>=0){
this._fwTravel+=Math.abs(n-this._fwPrevX);
if(this._fwTravel>=LEVELS.curve.assist.minTravelM&&Math.abs(n-this._fwX)<=a.follow.tolM)this._fwOk=true;
if(s>=this._fwEnd)this._followClose();
}
this._fwPrevX=n;
const c=this._fwNext<f.length?f[this._fwNext]:null;
if(c&&s>=c.at-e.blinkS*this._v){this._fwNext++;this._followClose();this._followOpen(c.to*e.x,c.at+(c.s+a.follow.graceS)*this._v,n);}
}

_followOpen(e,z,n){this._fwX=e;this._fwEnd=z;this._fwTravel=0;this._fwOk=false;this._fwPrevX=n;}

_followClose(){
if(this._fwEnd>=0&&this._fwOk&&this.ctx.level)this.ctx.level.addActivity(1,0);
this._fwEnd=-1;
}


_stepChanges(s){
const a=this._spec.changes,P=e.blinkS*this._v;
while(this._changeI<a.length&&s>a[this._changeI].at+a[this._changeI].s*this._v)this._changeI++;
this._blink=0;
if(this._changeI>=a.length)return;
const c=a[this._changeI];
if(s<c.at-P)return;
this._blink=c.to;
if(this._hornI!==this._changeI){
this._hornI=this._changeI;
t.x=this._tx;t.z=i;t.survivors=this._survivors;
this._emit('escort:horn',t);
if(!this._laneSeen){this._laneSeen=true;this._lesson('escort.lane',null,4);}
}
}








_onContact(e,a,n,i){
if(this._state!==P)return R;
if(!n)return B;
if(a==='brute')return F;
const t=this.ctx.zombies;
const r=i<this._tx?0:1;


for(let k=2;k>=0;k--){
const s=k*2+r;
if(this._occ[s]>=0)continue;
if(this._plateHp[s]>0){this._plateHit(s,1);return M;}
if(!t||!t.attach(e,s))return R;
this._occ[s]=e;this._grabT[s]=0;
this._startRing(s);
if(!this._climbSeen){this._climbSeen=true;this._seen(x[1]);this._lesson('escort.climber',null,4);}
return U;
}
return R;
}


_onSwing(){
if(this._state!==P)return;
const s=this._plateHp[4]>0?4:(this._plateHp[5]>0?5:-1);
if(s>=0){this._plateHit(s,a.plates.bruteCost);return;}
if(!this._spec.brutes)return;
if(!this._bruteSeen){this._bruteSeen=true;this._lesson('escort.brute');}
this._loseSurvivor(this._tx,L);
}


_onZombieDie(e){
for(let s=0;s<p;s++)if(this._occ[s]===e){this._occ[s]=-1;this._grabT[s]=0;this._removeRing(s);return;}
}


_grab(s){
const a=this._occ[s];
this._occ[s]=-1;this._grabT[s]=0;this._removeRing(s);
const t=this.ctx.zombies;
if(t)t.detach(a,'grab');
this._loseSurvivor(this._tx+d[s],i+G[s]);
}


_loseSurvivor(x,i){
if(this._survivors<=0)return;
this._survivors--;
this._lost++;
t.x=x;t.z=i;t.survivors=this._survivors;
this._emit('escort:grab',t);
this._lossN=this._t-this._lossAt<1.5?this._lossN+1:1;
this._lossAt=this._t;
k.merge=true;this._pill('escort.grab',o.escort.minus(this._lossN),x,e.bedY+1.4,i,1.2);k.merge=false;
this._tally++;this._counter();
if(this.ctx.fx)this.ctx.fx.haptic(20);
this._figStart(1,x,i);
this._hud();
if(this._survivors<=0){
const e=this.ctx.level;
this._end(S);
if(e&&e.finish)e.finish(false,'truck');
}
}



_pressPlate(){
if(this._state!==P||this._plates<=0)return;
let s=-1,a=-1;
for(let i=0;i<p;i++)if(this._occ[i]>=0&&this._plateHp[i]<=0&&this._grabT[i]>a){a=this._grabT[i];s=i;}
if(s>=0){
const a=this._occ[s];
this._occ[s]=-1;this._grabT[s]=0;this._removeRing(s);
const t=this.ctx.zombies;
if(t)t.detach(a,'crush');
}else{
const t=this._massSide();
for(let k=2;k>=0&&s<0;k--){
if(this._plateHp[k*2+t]<=0)s=k*2+t;
else if(this._plateHp[k*2+1-t]<=0)s=k*2+1-t;
}
if(s<0)return;
}
this._plates--;
this._presses++;
this._plateHp[s]=this._spec.plateHp;
this._seen(x[2]);
t.x=this._tx+d[s];t.z=i+G[s];t.survivors=this._survivors;
this._emit('escort:plate',t);
this._done('escort.plate');
this._emitAction(true);
}


_massSide(){
const t=this.ctx.zombies;
if(!t||!t.forEachAlive)return 0;
const c=this._tx,f=e.halfW+1.0;
let n=0,R=0;
t.forEachAlive((e,a,s,o)=>{if(o<L&&o>L-40&&s>c-f&&s<c+f){if(s<c)n++;else R++;}});
return R>n?1:0;
}


_plateHit(s,a){
const n=this._plateHp[s]-a;
this._plateHp[s]=n>0?n:0;
if(n>0)return;
const c=this._tx+d[s]+(d[s]<0?-0.2:0.2),r=i+G[s];
t.x=c;t.z=r;t.survivors=this._survivors;
this._emit('escort:break',t);
w.kind='spark';w.x=c;w.y=e.bedY+0.3;w.z=r;w.n=10;
this._emit('fx:burst',w);
this._emitAction(true);
}

_startRing(s){
const t=this.ctx.fx;
if(!t||!t.decal||this._ring[s]>=0)return;
const e=t.decal('ring',this._tx+d[s],i+G[s],1.3,Infinity,N.ring,true);
this._ring[s]=typeof e==='number'&&e>=0?e:-1;
}

_removeRing(s){const t=this.ctx.fx;if(this._ring[s]>=0&&t)t.removeDecal(this._ring[s]);this._ring[s]=-1;}

_removeRings(){if(this._ring)for(let s=0;s<p;s++)this._removeRing(s);}





_checkpoint(){
const c=this._spec;
this._cpDone=true;
const s=this._survivors;
this._survivors+=c.board;
this._tally=0;this._counter();
this._plates+=a.plates.checkpoint;
this._popT=0.45;
t.x=this._tx;t.z=i;t.survivors=this._survivors;
this._emit('escort:checkpoint',t);
this._banner(o.escort.checkpoint,o.escort.roll(s,this._survivors,c.board),n.banner,n.bannerS);
this._pill('escort.plates',o.escort.plus(a.plates.checkpoint),this._tx,e.bedY+2.0,i,1.4);
this._seen(x[3]);
this._lesson('escort.checkpoint',null,3);
this._emitAction(true);
this._hud();
}


_safeZone(){
this._delivered=this._survivors;
this._end(j);
this._deliverT=0;this._deliverN=0;
const e=this.ctx.level;
if(e&&e.finish)e.finish(true,'delivered');
}

_end(e){
if(this._state!==P)return;
this._state=e;
const c=this.ctx.weapons;
if(c&&c.setTracerClip)c.setTracerClip(NaN,NaN,NaN);
this._removeRings();
for(let s=0;s<p;s++)this._occ[s]=-1;
this._blink=0;
this._hudOff();
if(this.botView){this.botView.state=I[e];this.botView.delivered=this._delivered;this.botView.survivors=this._survivors;}
}


_stepDeliver(e){
this._deliverT+=e;
const n=Math.min(this._delivered,Math.floor(this._deliverT/D.tickS));
while(this._deliverN<n){
this._deliverN++;
t.x=this._tx;t.z=i;t.survivors=this._deliverN;
this._emit('escort:delivered',t);
if(this._deliverN<=q)this._figStart(2,this._tx,i);
}
if(this._deliverN>=this._delivered&&this._deliverT>(this._delivered+4)*D.tickS)this._deliverT=-1;
}


end(){
if(this._state===P)this._end(S);
}


metric(){return this._state===j?this._delivered:this._survivors;}


fraction(){const t=this._spec;return t?O(this.ctx.world.distance/t.safeZone,0,1):0;}


stat(t){
const s=this._state===j,f=this._spec?this._spec.L:0;
t.presses=this._presses;
t.total=this._spec?this._spec.T:0;
t.kills=0;
t.kits=0;
t.score=s?a.score.delivered*this._delivered+(this._lost===0?a.score.noLoss:0):0;
t.bonus=s?a.coins.perSurvivorL*f*this._delivered:0;
return t;
}


debugSkip(e){
if(this._state!==P)return false;
const t=this.ctx.world,f=this._spec;
if(e==='run'){if(t.distance>=f.gauntlet-30)return false;t.distance=f.gauntlet-30;return true;}
if(e==='win'){t.distance=f.safeZone;return true;}
return false;
}






_hud(){
const t=this._spec;
if(!t||this._state!==P)return;
const e=this.ctx.world.distance;
const c=t.checkpoint;
g.filled=e<c?O(e/c,0,1):1+O((e-c)/Math.max(1,t.safeZone-c),0,1);
g.label=this._cpDone?o.escort.safeZone:o.escort.checkpoint;
this._emit('hud:progress',g);
this._emitAction(false);
}

_emitAction(s){
let r=false;
for(let s=0;s<p;s++)if(this._plateHp[s]<=0){r=true;break;}
const e=this._plates<=0||!r;
if(!s&&this._lastBadge===this._plates&&this._lastDisabled===e)return;
this._lastBadge=this._plates;this._lastDisabled=e;
c.on=this._state===P;c.icon='plate';c.badge=this._plates;c.disabled=e;
c.label=o.escort.plate;
this._emit('hud:action',c);
}


_hudOff(){
c.on=false;
this._emit('hud:action',c);
this._tally=0;this._counter();
this._lastBadge=-1;
}

_counter(){v.on=this._tally>0;v.text=o.escort.lost(this._tally);this._emit('hud:counter',v);}

_banner(n,x,z,a){
u.text=n;u.kicker=x||'';u.color=z;u.seconds=a;
this._emit('hud:banner',u);
}


_pill(e,n,x,y,z,a){
const c=this.ctx.render;
k.id=e;k.icon='plate';k.text=n;k.seconds=a;k.x=0;k.y=0;
if(c&&c.worldToScreen){s.set(x,y,z);c.worldToScreen(s,f);k.x=f.x;k.y=f.y;}
this._emit('hud:pill',k);
}


_lesson(s,a,n,x,d){
const t=this.ctx.level;
if(!t||!t.showHint)return false;
A.hold=n>0?n:0;A.until=x||null;A.priority=!!d;A.event=-1;
return t.showHint(s,a,A);
}

_done(s){const e=this.ctx.save;if(e&&e.markHint)e.markHint(s);}


_seen(s){this._done('seen:'+s);}

_emit(e,s){const t=this.ctx.events;if(t)t.emit(e,s);}


_updateView(){
const c=this.botView,t=this.ctx,f=this._spec;
if(!t.debug||!t.debug.enabled)return;
c.active=this.active;c.state=I[this._state];
c.survivors=this._survivors;c.delivered=this._delivered;c.lost=this._lost;c.plates=this._plates;c.grab=f.grab;
for(let s=0;s<p;s++){c.occ[s]=this._occ[s];c.grabT[s]=this._grabT[s];c.plateHp[s]=this._plateHp[s];}
}






_figStart(n,z,e){
let s=q,a=-1;
for(let i=q;i<V;i++){if(this._figT[i]<0){s=i;a=-1;break;}if(this._figT[i]>a){a=this._figT[i];s=i;}}
this._figT[s]=0;this._figX[s]=z;this._figZ[s]=e;this._figK[s]=n;
}

_stepFigs(r){
if(this._popT>0)this._popT=Math.max(0,this._popT-r);
for(let i=q;i<V;i++){
if(this._figT[i]<0)continue;
this._figT[i]+=r;
if(this._figT[i]>D.hopS*1.6)this._figT[i]=-1;
}
}





render(V){
if(!this.active||!this._group)return;
const a=this.ctx,f=this._spec,D=a.world;
const v=D.roadSpeed;
const d=D.distance+v*V*(1/60);
const s=this._state===P?this._routeX(d):this._tx;
const p=this._t;

const c=this._truck;
c.position.set(s,0.02*Math.sin(p*9.1),i);
c.rotation.z=0.012*Math.sin(p*5.3);
const Y=this._blink!==0&&(p*3)%1<0.55;
this._blinkL.visible=Y&&this._blink<0;
this._blinkR.visible=Y&&this._blink>0;
this._renderFigs(s,p);
this._renderPlates(s);
this._renderRibbon(d);

const w=i+(d-f.checkpoint),S=L+(d-f.safeZone);
this._cpMesh.visible=w>C.appearZ&&w<20;
if(this._cpMesh.visible)this._cpMesh.position.set((this._routeX(f.checkpoint)<0?1:-1)*(C.cpX+h),0,w);
this._szMesh.visible=S>C.appearZ&&S<20;
if(this._szMesh.visible)this._szMesh.position.set(0,0,S);

const o=a.fx,R=this._state===P;
if(o&&o.label2){
if(R||this._deliverT>=0){
const a=R?this._survivors:Math.max(0,this._delivered-this._deliverN),P=R?p-this._lossAt:9,t=R&&a<0.4*f.T;
o.label2.set(n.slot,a,'',a<=n.lowAt||t||P<0.3?n.low:n.color,P<0.35?n.px*(1.4-P*8/7):n.px,s,n.y,i-1.6,0);
}else o.label2.hide(n.slot);
}


const t=o&&o.label,r=a.render;
if(!R||!t||!t.hasPos||!r||!r.worldToScreen)return;
const q=K(r,t.x,t.y,t.z),m=t.width*0.5/t.mPerPx+6,y=m+2,z=r.size.w-y;
const k=K(r,s-e.halfW-0.3,1,l)-m,u=K(r,s+e.halfW+0.3,1,l)+m;
const b=k-y,T=z-u;
let x=this._side||(t.x>s||(t.x===s&&s<0)?1:-1),j=this._slide;
if(q<k&&b>0)x=-1;else if(q>u&&T>0)x=1;
if(x>0?T<0&&b>T+10:b<0&&T>b+10)x=-x;
this._side=x;
const g=O(x>0?Math.max(q,u):Math.min(q,k),y,z)-q;
j+=(g-j)*Math.min(1,(a.time?a.time.dt:0.017)/0.15);
this._slide=j=O(q+j,y,z)-q;
if(j*j>0.25)t.setWorldPos(t.x+j*t.mPerPx,t.y,t.z);
}


_renderFigs(l,d){
const c=this._figs;
const p=this._state===j?Math.max(0,Math.min(q,this._delivered-this._deliverN)):Math.min(q,this._survivors);
let n=0;
const a=e.bedY;
for(let s=0;s<p;s++){
const t=s<6?0:1,y=s%6;
const x=l+(y-2.5)*D.dx+(t?0.15:0);
const w=i+D.rows[t];
const Y=0.08*Math.sin(d*(2.1+H(s)*1.3)+s);
const e=this._popT>0&&s>=p-this._spec.board?1-this._popT/0.45:1;
c.writeMatrix(n,x,a,w,Math.PI+Y,0,e>0.01?e:0.01);
n++;
}
for(let i=q;i<V;i++){
const s=this._figT[i];
if(s<0)continue;
const t=s/D.hopS;
let x=this._figX[i],y=a,f=this._figZ[i],e=0;
if(this._figK[i]===1){
const n=x<l?-1:1;
x+=n*1.4*Math.min(1,t);
y=a+0.8*Math.sin(Math.PI*Math.min(1,t))-a*Math.min(1,t);
f+=this.ctx.world.roadSpeed*s*0.8;
e=1.2*Math.min(1,t);
}else{
f-=5*s;
y=Math.max(0,a*(1-t));
}
const w=t<1.2?1:Math.max(0.01,1-(t-1.2)*2.5);
c.writeMatrix(n,x,y,f,this._figK[i]===1?Math.PI:0,e,w);
n++;
}
c.mesh.count=n;
c.count=n;
c.mesh.visible=n>0;
c.commit();
}


_renderPlates(a){
const c=this._plateMesh,t=c.instanceMatrix.array;
let n=0;
for(let s=0;s<p;s++){
if(this._plateHp[s]<=0)continue;
const c=n*16;
t[c]=1;t[c+1]=0;t[c+2]=0;t[c+3]=0;
t[c+4]=0;t[c+5]=1;t[c+6]=0;t[c+7]=0;
t[c+8]=0;t[c+9]=0;t[c+10]=1;t[c+11]=0;
t[c+12]=a+(d[s]<0?-1:1)*(e.halfW+Y);t[c+13]=e.bedY+0.3;t[c+14]=i+G[s];t[c+15]=1;
n++;
}
c.count=n;
c.visible=n>0;
if(n>0)c.instanceMatrix.needsUpdate=true;
}



_renderRibbon(d){
const t=this._ribPos,f=this._ribCol,m=n.ribbonW*0.5;
const s=this._state===P;
for(let i=0;i<y;i++){
const r=i*b;
const a=this._routeX(d+r),e=L-r;
const c=i*6;
t[c]=a-m;t[c+1]=0.035;t[c+2]=e;
t[c+3]=a+m;t[c+4]=0.035;t[c+5]=e;
const Y=0.55+0.45*Math.cos((d+r)*1.4);
const x=s?(1-i/y)*(i===0?0:1):0;
const n=0.55*Y*x;
const w=i*8;
f[w+3]=n;f[w+7]=n;
}
this._ribGeo.attributes.position.needsUpdate=true;
this._ribGeo.attributes.color.needsUpdate=true;
}





_build(){
if(this._built)return;
const a=this.ctx,f=a.models,o=a.render;
const c=new Group();
c.name='escort';
c.visible=false;

this._truck=f.buildRescueTruck();
this._blinkL=this._truck.getObjectByName('blinkL');
this._blinkR=this._truck.getObjectByName('blinkR');
this._truck.traverse((o)=>{if(o.isMesh){o.castShadow=o.name==='body';o.receiveShadow=false;}});
c.add(this._truck);

this._figs=new CharacterInstances(a,'survivor',V,{castShadow:false,receiveShadow:false});
for(let i=0;i<V;i++){
const s=this._figs.alloc();
const e=D.palette[i%D.palette.length];
this._figs.setTint(s,((e>>16)&255)/255*1.1,((e>>8)&255)/255*1.1,(e&255)/255*1.1);
this._figs.setPhase(s,i*1.7);
this._figs.setSpeed(s,0.6+0.08*(i%5));
}
this._figs.mesh.count=0;
c.add(this._figs.mesh);
const x=o&&o.materials&&o.materials.standard?o.materials.standard(0xffffff,{vertexColors:true,roughness:0.45,metalness:0.7}):null;
this._plateMesh=new InstancedMesh(f.geo.escortPlate,x,p);
this._plateMesh.instanceMatrix.setUsage(r);
this._plateMesh.frustumCulled=false;
this._plateMesh.count=0;
this._plateMesh.name='escort.plates';
c.add(this._plateMesh);

const s=new BufferGeometry();
this._ribPos=new Float32Array(y*6);
this._ribCol=new Float32Array(y*8);
const e=N.ribbon;
for(let i=0;i<y*2;i++){this._ribCol[i*4]=((e>>16)&255)/255;this._ribCol[i*4+1]=((e>>8)&255)/255;this._ribCol[i*4+2]=(e&255)/255;}
const t=new Uint16Array((y-1)*6);
for(let i=0;i<y-1;i++){const a=i*2,c=i*6;t[c]=a;t[c+1]=a+1;t[c+2]=a+2;t[c+3]=a+1;t[c+4]=a+3;t[c+5]=a+2;}
s.setAttribute('position',new W(this._ribPos,3).setUsage(r));
s.setAttribute('color',new W(this._ribCol,4).setUsage(r));
s.setIndex(new W(t,1));
s.userData.escortOwned=true;
this._ribGeo=s;
const n=new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false});
n.userData.escortOwned=true;
const d=new T(s,n);
d.name='escort.ribbon';
d.frustumCulled=false;
d.renderOrder=1;
c.add(d);

const w=o&&o.materials&&o.materials.standard?o.materials.standard(0xffffff,{vertexColors:true,roughness:0.85,metalness:0}):null;
this._cpMesh=new T(f.geo.escortCheckpoint,w);
this._cpMesh.name='escort.checkpoint';
this._szMesh=new T(f.geo.escortSafe,w);
this._szMesh.name='escort.safe';
this._cpMesh.castShadow=true;this._szMesh.castShadow=true;
c.add(this._cpMesh,this._szMesh);
if(o&&o.scene)o.scene.add(c);
this._group=c;
this._built=true;
}
}
