/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */









import{Vector3}from'three';
import{clamp,warnOnce as m}from'./util.js';
import{CHASE as e,CHASE_GEN as p,CROWD,FIRE,WORLD as y,SCORE,STRINGS,HINTS}from'./data.js';
import{gapState,gapReset,gapStep,gapSprint,gapTrip,gapDrop,designAt,shopFactor,wreckOverlap}from'./chasegen.js';
import{Obstacles}from'./obstacles.js';

const x=()=>STRINGS.chase;
const b=0,f=1,S=2,i=3,r=4;
const c=29;
const j=1/e.hud.hz;
const k=1;
const a={on:false,id:'chase.drop',icon:'planks',badge:0,disabled:false,label:''};
const h={text:'',kicker:'',color:0,seconds:-0,top:false};
const w={id:'',icon:'',text:'',seconds:-0,x:-0,y:-0};
const d={on:false,text:'',value:0};
const o={id:'chase_heart',on:false,gain:-0};
const g={mode:'hold',restart:false,swell:false};
const n={kind:'',x:-0,y:-0,z:-0,n:0};
const l={x:-0,z:-0};
const s={hold:-0,until:null,priority:false,event:-1};
const t=new Vector3();
const v={x:-0,y:-0};
const u=[];

export class ChaseSystem{
constructor(e){
this.ctx=e;this.active=false;this.keepsRun=true;this.programsReady=false;
this._prep=null;this._prepRun=null;
this._st=gapState();
this._obs=new Obstacles(e);
this._spec=null;this._state=b;
this._inp={C:0,ed:1,sf:1,w:1,v:0.5,d:0.5};
this._glassAcc=0.5;
}

init(){
this._reset();
const e=this.ctx.events;
if(e){
e.on('ui:action',(e)=>{if(this.active&&e&&e.id===a.id)this._dropQ++;});
e.on('gate:pass',(p)=>this._onGatePass(p));
e.on('gate:spawn',(p)=>this._onGateSpawn(p));
e.on('squad:dead',()=>this._onSquadDead());
}
return this;
}


_reset(){
this._state=b;this._spec=null;this._dropQ=0;this._presses=0;this._drops=0;this._sprints=0;
this._trips=0;this._kills=0;this._killAcc=0;this._glassAcc=0;this._hudAcc=0;this._loopAcc=0;this._heart=false;this._surgeWarned=0;
this._safeShown=false;this._gateOn=false;this._survivors=0;this._gapAtDoors=0;this._sprintQ=0;this._plankQ=0;
this._lastBadge=-1;this._lastDis=false;this._dangerSeen=false;this._dropHinted=false;this._wreckSeen=false;
this._sprintSeen=false;this._plankSeen=false;this._lastCounter=-1;this._assistK=0;
}




prepare(){
if(this._prep)return this._prep;
const t=this.ctx.render;
const n=t&&t.scene&&t.renderer?this._obs.build():null;
if(!n){this.programsReady=true;return(this._prep=Promise.resolve());}
const e=this._prepRun={dead:false};
return(this._prep=Promise.resolve(t.addWarmable(n,e)).then(()=>{if(!e.dead){this.programsReady=true;this._prepRun=null;}}));
}

cancelPrepare(){
if(!this._prepRun)return;
this._prepRun.dead=true;this._prepRun=null;this._prep=null;
}


reset(){
if(this.active)this._hudOff();
this.active=false;
this._obs.reset();
const e=this.ctx.fx;
if(e&&e.ribbon)e.ribbon(0,0,0,0,0,0);
if(e&&e.label2)e.label2.hide(0);
this._reset();
}

dispose(){this.reset();this._obs.dispose();this._prep=null;this.programsReady=false;}


begin(s,o){
const t=this.ctx,a=o||{};
const v=a.event&&a.event.spec?a.event:(s&&s.events?s.events.find((e)=>e.type==='chase'):null);
if(!v||!v.spec){m('chase.noSpec','chase.begin without a chase spec');return;}
this._reset();
const n=this._spec=v.spec;
this.active=true;this._state=f;
this._assistK=a.assistK>0?a.assistK|0:0;
gapReset(this._st,n,this._assistK*p.assistCharges);
if(!this._obs.build()&&t.render&&t.render.scene)m('chase.obstacles','chase: obstacles not built');
this._obs.show(true);
const w=t.world,r=t.squad;
w.despawnZ=e.despawnZ;
if(r&&r.setFormation)r.setFormation('chase');
if(t.gates&&t.gates.setGlyphScale)t.gates.setGlyphScale(e.glyphScale);
if(t.render&&t.render.setRig)t.render.setRig(e.rig,e.rigS);
const l=t.crowd;
if(l&&l.beginBlock){
const q=t.quality,o=q&&q.software?'sw':(q&&q.tier)||'high';
l.beginBlock({seed:(((a.seed>>>0)||1)+c)>>>0,front:this._backZ()+this._st.g,depth:e.crowd.depth,halfX:e.crowd.halfX,
budget:e.crowd[o]||e.crowd.low});
}
this._banner(x().run,this._assistK>0?x().reinforcements(this._assistK):x().loose,e.hud.banner,1.6);
this._emit('chase:breach',this._cue(0,this._backZ()+6));
g.mode='hold';g.swell=false;this._emit('music:mode',g);
this._emitAction(true);
}


fireEvent(e){
if(!e)return false;
if(e.type==='wreck'){
if(!this.active)return true;
if(this._obs.spawn(e.kind,y.spawnZ)<0)m('chase.wreckPool','chase: the wreck pool is full');
if(!this._wreckSeen){this._wreckSeen=true;this._lesson('chase.wreck',4);}
return true;
}
return e.type==='safezone';
}


_backZ(){const e=this.ctx.squad;return e?e.backZ:2;}



step(o){
if(!this.active)return;
const t=this.ctx,n=this._spec,w=t.world,a=this._st,r=t.squad;
const v=w.roadSpeed,d=w.distance,s=this._backZ();
this._obs.step(v*o,o,w.despawnZ);
if(this._state===f){
const c=r?r.count:0;

for(let e=0,i=this._obs.size;e<i;e++){
if(!this._obs.isLive(e)||this._obs.tested(e)||this._obs.wreckZ(e)<0)continue;
this._obs.markTested(e);
const u=r?wreckOverlap(this._obs.wreckKind(e),r.x,r.halfWidth):0;
if(u>0)this._trip(u,v,c);
}

if(this._sprintQ>0){gapSprint(a,this._sprintQ);this._sprintQ=0;}
if(this._plankQ>0){a.charges=Math.min(p.maxCharges,a.charges+this._plankQ);this._plankQ=0;this._emitAction(false);}

while(this._dropQ>0){
this._dropQ--;
if(gapDrop(a,n)){
this._drops++;this._presses++;
this._obs.dropBarricade(s+e.barricadeZ);
this._emit('chase:drop',this._cue(0,s+e.barricadeZ));
this._burst('wallHit',0,s+e.barricadeZ,10);
this._done('chase.drop');this._done('chase.gap');
}
this._emitAction(true);
}
if(d>=n.startM){
const x=t.profile,w=this._inp;
w.C=c;w.ed=designAt(n.ref,d);w.v=v;w.d=d;
w.sf=shopFactor(x&&x.fireRate>0?(x.fireRate/FIRE.rateBase)*(x.damage>0?x.damage:1):n.pExp,n.pExp,n.profileExp,n.surplusExp);
const q=t.weapons?t.weapons.weapon:null;
w.w=q&&e.rear[q]>0?e.rear[q]:1;
let u=gapStep(a,n,w,o);
const l=t.hard;
if(l&&a.surged)a.surgeAmp*=l.chase;
if(l&&u>0&&l.claw>1){this._glassAcc+=u*l.claw;u=this._glassAcc|0;this._glassAcc-=u;}
if(u>0&&r)r.removeSoldiers(u,'bite',r.x,s);
if(a.splintered){const e=this._obs.splinter();this._burst('breach',0,e,16);}
if(a.surged){g.swell=true;this._emit('music:mode',g);g.swell=false;}

if(a.push>0&&a.barT<=0){
this._killAcc+=a.push*o*e.crowd.killDens;
if(this._killAcc>=1){const e=this._killAcc|0;this._killAcc-=e;this._kills+=e;if(t.crowd&&t.crowd.killNear)t.crowd.killNear(e,r?r.x:0,s);}
}
this._surges(d,v);
this._lessons();
}

if(!this._gateOn&&d>=n.doorsM+y.spawnZ){this._gateOn=true;this._obs.showGatehouse(y.spawnZ+(d-(n.doorsM+y.spawnZ)));}
if(!this._safeShown&&d>=n.doorsM-e.hud.counterFromM){this._safeShown=true;this._banner(x().safeAhead,'',e.hud.safe,1.6);}
if(this._gateOn&&this._obs.gatehouseZ>=s+0.6)this._doors();
}
const l=t.crowd;
if(l&&l.setFront){
if(this._state===S||this._state===i)l.setFront(this._obs.gatehouseZ+0.6,0.45);
else l.setFront(s+a.g,a.barT>0?0.6:1);
}
this._hudAcc+=o;
if(this._hudAcc>=j){this._hudAcc-=j;this._hud();}
}


_trip(o,z,n){
const t=this.ctx,r=t.squad,u=gapTrip(this._st,o,z,n);
this._trips++;
if(u>0&&r)r.removeSoldiers(u,'wreck',r.x,0);
this._pill('chase.trip',x().tripped,r?r.x:0,1.5,0,1.0);
this._emit('chase:trip',this._cue(r?r.x:0,0));
this._burst('breach',r?r.x:0,-0.5,12);
}


_surges(d,n){
const t=this._spec,w=t.surges,o=p.warnS*n;
while(this._surgeWarned<w.length&&d>=w[this._surgeWarned].d-o){
this._surgeWarned++;
const n=this._surgeWarned===w.length;
const t=this.ctx.gates;
h.top=false;
for(let e=0,i=t?t.liveEvents(u,3):0;e<i;e++)if(u[e].z>=-45&&u[e].z<=-4)h.top=true;
this._banner(x().surge,n?x().safeAhead:'',e.zones.danger,1.2);
h.top=false;
this._emit('chase:surge',this._cue(0,this._backZ()+8));
}
}


_doors(){
const t=this.ctx,r=t.squad,a=t.level;
this._state=S;
this._survivors=r?r.count:0;
this._gapAtDoors=this._st.g;
if(r&&r.setInvulnerable)r.setInvulnerable(Infinity);
if(a&&a.stopRoad)a.stopRoad(e.doors.stopS);
this._obs.doorsShut();
this._emit('chase:doors',this._cue(0,this._obs.gatehouseZ));
this._burst('blast',0,this._obs.gatehouseZ+1,24);
if(t.render&&t.render.setRig)t.render.setRig(e.rigEnd,1.0);
const l=t.crowd,q=t.quality;
if(l&&l.setDrawBudget)l.setDrawBudget(CROWD.tiers[q&&q.software?'sw':(q&&q.tier)||'high'].cap);
this._banner(x().escaped,'',e.hud.safe,e.doors.theatreS);
this._hudOff();
if(a&&a.finish)a.finish(true,'escaped');
this._state=i;
}

_onSquadDead(){
if(!this.active||this._state===i||this._state===r)return;
this._state=r;
this._hudOff();
}

_onGatePass(e){
if(!this.active||this._state!==f||!e)return;
if(e.op==='sprint'&&e.value>0){
this._sprintQ+=e.value;this._sprints++;
this._pill('chase.sprint',x().metres(e.value),e.x,2.4,e.z,1.0);
this._emit('chase:sprint',this._cue(e.x,e.z));
this._done('chase.sprint');
}else if(e.op==='wall'&&e.value>0){
this._plankQ+=e.value;
this._pill('chase.plank',x().barricade(e.value),e.x,2.4,e.z,1.0);
this._done('chase.wall');
}
}


_onGateSpawn(e){
if(!this.active||!e||!e.gate)return;
if(e.gate.op==='sprint'&&!this._sprintSeen){this._sprintSeen=true;this._lesson('chase.sprint',4);}
else if(e.gate.op==='wall'&&!this._plankSeen){this._plankSeen=true;this._lesson('chase.wall',4);}
}

_lessons(){
const t=this._st;
if(!this._dangerSeen&&t.g<p.danger){this._dangerSeen=true;this._lesson('chase.gap',3,true);}
if(!this._dropHinted&&t.charges>0&&t.g<4){this._dropHinted=true;this._lesson('chase.drop',3,true);}
}




metric(){return this._state===i?this._survivors:(this.ctx.squad?this.ctx.squad.count:0);}


fraction(){const e=this._spec;return e&&e.doorsM>0?clamp(this.ctx.world.distance/e.doorsM,0,1):0;}


stat(e){
e.kills=this._kills;
e.presses=this._presses;
const t=this._state===i,n=this._spec;
e.score=t?(this._st.everCaught?0:SCORE.chase.clean)+SCORE.chase.perGapM*Math.round(this._gapAtDoors):0;
e.bonus=t&&n?p.coins.escapePerL*n.L:0;
return e;
}


debugSkip(u){
if(!this.active||this._state!==f)return false;
const n=this._spec,w=this.ctx.world;
if(u==='run'){if(w.distance<n.doorsM-160){w.distance=n.doorsM-150;return true;}return false;}
if(u==='doors'){w.distance=Math.max(w.distance,n.doorsM+y.spawnZ);return true;}
if(u==='caught'){this._st.g=0;return true;}
return false;
}


end(){
if(!this.active)return;
if(this._state===f)this._state=r;
this._hudOff();
}



_hud(){
const t=this._st,n=this._spec,w=this.ctx.world;
if(this._state===f){
if(t.charges!==this._lastBadge||(t.cool>0||t.barT>0)!==this._lastDis)this._emitAction(false);
const v=Math.max(0,Math.ceil(n.doorsM+this._backZ()-w.distance));
if(v<=e.hud.counterFromM&&v!==this._lastCounter){
this._lastCounter=v;d.on=true;d.value=v;d.text=x().toSafety(v);
this._emit('hud:counter',d);
}
const l=t.g<e.heartbeatBelow&&w.distance>=n.startM;
this._loopAcc+=j;
if(l!==this._heart||(l&&this._loopAcc>=k)){
this._heart=l;this._loopAcc=0;
o.on=l;o.gain=clamp(1.1-t.g/e.heartbeatBelow,0.4,1);
this._emit('audio:loop',o);
}
}
}

_emitAction(e){
const t=this._st,r=t.charges<=0||t.cool>0||t.barT>0;
if(!e&&t.charges===this._lastBadge&&r===this._lastDis)return;
this._lastBadge=t.charges;this._lastDis=r;
a.on=this._state===f;a.badge=t.charges;a.disabled=r;a.label=x().drop;
this._emit('hud:action',a);
}

_hudOff(){
if(this._heart){this._heart=false;o.on=false;this._emit('audio:loop',o);}
d.on=false;d.text='';this._emit('hud:counter',d);
a.on=false;this._emit('hud:action',a);
this._lastBadge=-1;
}

_banner(x,i,z,n){
h.text=x;h.kicker=i||'';h.color=z;h.seconds=n;
this._emit('hud:banner',h);
}


_pill(c,x,o,i,z,n){
const e=this.ctx.render;
w.id=c;w.icon=c;w.text=x;w.seconds=n;w.x=0;w.y=0;
if(e&&e.worldToScreen){t.set(o,i,z);e.worldToScreen(t,v);w.x=v.x;w.y=v.y;}
this._emit('hud:pill',w);
}

_burst(o,i,z,e){n.kind=o;n.x=i;n.y=0.6;n.z=z;n.n=e;this._emit('fx:burst',n);}
_cue(e,n){l.x=e;l.z=n;return l;}


_lesson(o,z,n){
const e=this.ctx.level;
if(!e||!e.showHint||HINTS[o]===undefined)return false;
s.hold=z>0?z:0;s.until=null;s.priority=!!n;s.event=-1;
return e.showHint(o,null,s);
}


_done(a){const e=this.ctx.save;if(e&&e.markHint)e.markHint(a);}

_emit(o,a){const e=this.ctx.events;if(e)e.emit(o,a);}



render(){
this._obs.render();
if(!this.active)return;
const t=this.ctx,a=t.fx,r=t.squad,w=this._st;
if(!a)return;
const n=this._state===f&&t.world.distance>=this._spec.breachM;
const x=r?r.x:0,s=this._backZ(),d=w.g;
const u=d<=0?3:(d<3?2:(d<=8?1:0));
const c=u>=2?e.zones.danger:(u===1?e.zones.chased:e.zones.safe);
if(a.label2){
if(!n)a.label2.hide(0);
else{
const l=t.time?t.time.elapsed:0,o=u>=2?0.75+0.25*Math.sin(l*18.85):1;

if(u===3)a.label2.set(0,-1,'⚡',e.zones.danger,e.label.px*o,x,e.label.y,s+0.4,e.label.pinFrac);
else a.label2.set(0,Math.round(d),'M',c,e.label.px*o,x,e.label.y,s+d,e.label.pinFrac);
}
}
if(a.ribbon){
const l=e.ribbon,i=r?r.halfWidth+0.3:1.2;
const o=!n?0:(u>=2?l.alphaDanger*(0.7+0.3*Math.sin((t.time?t.time.elapsed:0)*18.85)):l.alpha);
a.ribbon(x,s+0.2,s+Math.max(0.3,d),i,c,o);
}
}
}
