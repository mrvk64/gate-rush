/* Gate Rush 1.9.0 (c) 2026 mrvk64. All rights reserved. */








import{Vector3}from'three';
import{clamp as i,lerp as o,smoothstep as r,warnOnce}from'./util.js';
import{DISTRICTS as b,NIGHT_DISTRICTS,STRINGS}from'./data.js';


function v(F,t){
const P={...F};
for(const i in t){const e=t[i];P[i]=e&&typeof e==='object'&&!Array.isArray(e)?v(F[i],e):e;}
return P;
}

const f=NIGHT_DISTRICTS[5],d=b[6];

const F={
sky:{zenith:0x02040A,upper:0x04070F,horizon:0x060914,glow:0x070A15,disc:{boost:0,haloWide:0,haloTight:0,azimuthDeg:3,elevationDeg:-5},horizonWarm:0,
cloud:{opacity:0},stars:{density:0.012,gain:0.8},skyline:{lit:0}},
fog:{color:0x04060C,near:20},sun:{intensity:0,offset:[6,9,-38],titleAzimuthDeg:0},hemi:{sky:0x1A2440,ground:0x05060A,intensity:0.06,title:0.06},
exposure:1,bloom:{strength:0.5},weather:{opacity:0},men:[0,0,0,0,0.5],
};
const a=[0.9974,0.9981];
const m={roughness:0.7,puddles:0.42,puddleRoughness:0.4};








export const FILMS=[{
hint:'scene.morning',after:60,to:6,place:5,seconds:5.8,lead:0.8,
out:[0.05,0.7],black:[0.55,0.85,1.05,1.35],cut:0.95,road:4,lines:[1.35,2.45,4.3],text:STRINGS.scene.morning,
open:f,
openTitle:v(f,{hemi:{sky:0x4A5C8C,ground:0x1A1C28,intensity:0.7,title:0.7},sun:{intensity:0.9},road:{puddles:0}}),
light:[
[0.95,v(f,{...F,sun:{intensity:0},road:{puddles:0}})],
[0.95,v(d,{...F,road:m})],
[1.6,v(d,{
sky:{zenith:0x0A1438,upper:0x1B2E66,horizon:0x6A5098,glow:0xE07888,stops:[0.6,0.24,0.07,0],disc:{boost:0,haloWide:0.05,haloTight:0.1,color:0xE87890,azimuthDeg:3,elevationDeg:-3,edge:a},
horizonWarm:0.6,cloud:{opacity:0.16},stars:{density:0.012,gain:0.5}},
fog:{color:0x3A2C58,near:30},road:m,sun:{color:0xFF8A70,intensity:0.2,offset:[3,8,-39]},hemi:{sky:0x5060A0,ground:0x2A2438,intensity:0.35,title:0.35},
weather:{opacity:0.4,gain:0.3},men:[0.16,0.08,0.12,0,0.5]})],
[2.4,v(d,{
sky:{zenith:0x2A3C88,upper:0x8060A4,horizon:0xF07C78,glow:0xFF9448,stops:[0.6,0.22,0.06,0],disc:{boost:0.9,haloWide:0.1,haloTight:0.2,color:0xFF9850,azimuthDeg:3,elevationDeg:0.8,edge:a},
horizonWarm:0.6,cloud:{opacity:0.5}},
fog:{color:0xA86488,near:34},road:m,sun:{color:0xFF9060,intensity:1,offset:[3,8,-39]},hemi:{sky:0xA080C8,ground:0x5A4058,intensity:0.9,title:0.9},
weather:{opacity:0.85,gain:0.6},men:[0.62,0.26,0.14,0.02,0.5]})],
[3.5,v(d,{
sky:{zenith:0x3A6CC8,upper:0x8CA0E4,horizon:0xFFA070,glow:0xFFAC48,stops:[0.6,0.2,0.05,0],disc:{boost:1,haloWide:0.1,haloTight:0.2,color:0xFFB060,azimuthDeg:3,elevationDeg:4.6,edge:a},
horizonWarm:0.6,cloud:{opacity:0.45}},
fog:{color:0xE09A98,near:44},road:m,sun:{color:0xFFBE80,intensity:2.2,offset:[3,9,-38]},hemi:{sky:0xD8B8E0,ground:0x907868,intensity:1.7,title:1.7},
men:[0.6,0.38,0.2,0.06,0.6]})],
[4.5,v(d,{
sky:{zenith:0x2470D8,upper:0x5A9CF0,horizon:0xFFD8B8,glow:0xFFD498,stops:[0.55,0.18,0.045,0],disc:{boost:0.8,haloWide:0.08,haloTight:0.15,color:0xFFC870,azimuthDeg:4,elevationDeg:6.2,edge:a},
horizonWarm:0.45,cloud:{opacity:0.25}},
fog:{color:0xDE9CA6,near:56},road:{roughness:0.82,puddles:0.12,puddleRoughness:0.75},sun:{color:0xFFDCB0,intensity:2.9,offset:[3.5,10,-30]},hemi:{sky:0xD4D0EC,ground:0xA09880,intensity:1.95,title:1.95},men:[0.4,0.3,0.2,0.1,0.75]})],
[5.1,v(d,{
sky:{zenith:0x1C6AD4,upper:0x4692F4,horizon:0xE4BEF0,glow:0xFFD0DC,disc:{boost:0.9,haloWide:0.08,haloTight:0.15,color:0xFFE8C0,azimuthDeg:7,elevationDeg:16,edge:a},horizonWarm:0.35,cloud:{opacity:0.25}},
fog:{color:0xDA98A9,near:60},sun:{color:0xFFE6C4,offset:[3.5,10.5,-22]},hemi:{sky:0xD4DAF0,ground:0xA2A084,intensity:2,title:2},men:[0.34,0.27,0.19,0.1,0.85]})],
[5.7,d],
],
cam:{in:[0,1.05],rise:[1.4,4.4],back:[4.1,5.7],portrait:[[0,1.9,3.6,0,4.6,6.4],[0,4.4,5.6,0,1.6,7.4]],landscape:[[0,1.9,3.2,0,3.6,6.4],[0,4.6,6,0,2.2,8.6]]},
}];

const s={shot:()=>false};
const c=-40,W=0.4;
const P={title:false,lines:null},k={n:0},e={title:false};

export class Scenes{
constructor(t){
this.ctx=t;
this.film=null;
this.title=false;
this._t0=0.5;this._from=0.5;this._u=0.5;
this._cut=false;this._lines=0;
this._stops=null;this._i=0;
this._pos=new Vector3();this._look=new Vector3();
this._own=new Float64Array(5);
}

init(){return this;}

get on(){return this.film!==null;}


next(F,t){
const e=this.ctx.save;
for(let i=0;i<FILMS.length;i++)if((t?F>FILMS[i].after:F===FILMS[i].after)&&!e.hintDone(FILMS[i].hint))return FILMS[i];
return null;
}


play(F,e){
try{this._start(F,e);}catch(e){this._fail(F,e);}
return this.on;
}

_fail(F,e){
warnOnce('scenes','no film: '+(e&&e.message));
this.ctx.save.markHint(F.hint);
this.cancel();
}

_start(F,t){
const e=this.ctx,R=e.render;
this._from=t?-F.lead:0;
this._t0=e.time.theatre;
this._cut=false;this._lines=0;this._i=0;
const f=e.models._look,W=f.uRimColor.value,b=this._own;
b[0]=W.x;b[1]=W.y;b[2]=W.z;b[3]=f.uTopFill.value;b[4]=1;
this.film=F;this.title=t;
const L=this._stops=[],d=(F,e)=>L.push({t:F,light:R.filmLight(e),men:e.men||b});
d(F.out[0],t?F.openTitle:F.open);
for(let i=0;i<F.light.length;i++)d(F.light[i][0],F.light[i][1]);
if(t){R.idleCamera(true,true);e.squad.stand();}
else{const f=e.weapons;if(f.weapon)f.reset();f.setPolicy(s);}
R.filming=true;
P.title=t;P.lines=F.text;
e.events.emit('scene:start',P);
}


get _t(){return this._from+(this.ctx.time.theatre-this._t0)/1000;}


update(){
const F=this.film;
if(!F)return;
const e=this._t;
if(this.title&&e>=F.seconds){this.end();return;}
try{this._frame(F,e);}catch(e){warnOnce('scenes','the film stopped: '+(e&&e.message));this.end();}
}

_frame(F,t){
const e=this.ctx,R=e.render,W=R.night;
if(W.on)W.dim((t-F.out[0])/(F.out[1]-F.out[0]));
if(!this._cut&&t>=F.cut)this._change(F);
const L=this._stops;
while(this._i<L.length-2&&t>=L[this._i+1].t)this._i++;
const a=L[this._i],d=L[this._i+1],l=i((t-a.t)/Math.max(1e-3,d.t-a.t),0,1),b=F.black;
R.mixDistrict(a.light,d.light,l);
this._men(a.men,d.men,l);

const f=F.cam;
this._u=r(f.rise[0],f.rise[1],t);
const P=t<f.in[1]?r(f.in[0],f.in[1],t):1-r(f.back[0],f.back[1],t);
this._pos.set(this._at(f,0),this._at(f,1),i(e.world.squadDepth,this._at(f,5),14)+this._at(f,2));
this._look.set(this._at(f,3),this._at(f,4),c);
R.shot(this._pos,this._look,P,t<b[2]?i((t-b[0])/(b[1]-b[0]),0,1):i((b[3]-t)/(b[3]-b[2]),0,1),0);
if(this._lines<F.lines.length&&t>=F.lines[this._lines]){k.n=this._lines++;e.events.emit('scene:line',k);}
}


_at(f,i){const P=f.portrait,W=f.landscape;return o(o(P[0][i],P[1][i],this._u),o(W[0][i],W[1][i],this._u),this.ctx.render.wide);}


_men(b,P,t){
const e=this.ctx.models._look;
e.uRimColor.value.set(o(b[0],P[0],t),o(b[1],P[1],t),o(b[2],P[2],t));
e.uTopFill.value=o(b[3],P[3],t);
this.ctx.render.shade=o(b[4],P[4],t);
}


_change(F){
const e=this.ctx;
this._cut=true;
e.render.night.rest();
if(!this.title){e.fx.reset();e.boss.reset();}
e.render.setDistrict(b[F.to],0);
e.input.targetX=0;
e.events.emit('scene:dawn',k);
}


skip(){
if(!this.film||this.ctx.state.is('paused')||this._t-this._from<W)return false;
if(this.title)this.end();else this.ctx.level.finish(true);
return true;
}


end(){
const F=this.film,e=this.ctx;
if(!F)return;
if(!this._cut)this._change(F);
e.render.setDistrict(b[F.to],0);
e.save.markHint(F.hint);
this.cancel();
if(this.title)e.level.arrive(b[F.to]);
}


cancel(){
if(!this.film)return;
this.film=null;this._stops=null;
this._men(this._own,this._own,0);
this.ctx.render.filming=false;
this.ctx.render.cancelDolly();
e.title=this.title;
this.ctx.events.emit('scene:end',e);
}
}
