/* Gate Rush 1.7.2 (c) 2026 mrvk64. All rights reserved. */

























import { Vector3, MathUtils } from 'three';
import { clamp, lerpExp, scratch } from './util.js';
import { TROOPS, FIRE, SQUAD, ZOMBIES, BOSSES, RENDER, PALETTE, WORLD } from './data.js';





const SNIPER = 0, MEDIC = 1, FLAMER = 2, DRONE = 3, APC = 4;
const COUNT = 5;

const KEYS = ['sniper', 'medic', 'flamer', 'drone', 'apc'];

const IDS = [TROOPS.sniper.id, TROOPS.medic.id, TROOPS.flamer.id, TROOPS.drone.id, TROOPS.apc.id];





const SNIPER_HIT_Y = TROOPS.sniper.hitY;
const SNIPER_SHIELD_WEIGHT = TROOPS.sniper.shieldWeight;


const SNIPER_BOSS_CAP = TROOPS.sniper.bossCapFrac > 0 ? TROOPS.sniper.bossCapFrac : 0;
const CRUSH_DAMAGE = TROOPS.apc.crushDamage;
const APC_DESTROYED_REASON = TROOPS.apc.removeReason;


const ANIM = TROOPS.anim;

const TWO_PI = Math.PI * 2;

const FLAME_HALF_RAD = TROOPS.flamer.coneDeg * 0.5 * MathUtils.DEG2RAD;
const FLAME_COS_HALF = Math.cos(FLAME_HALF_RAD);

const Y_AXIS = new Vector3(0, 1, 0);





const P_ADD = { id: '' };
const P_REMOVE = { id: '', reason: '' };


const P_FIRE = { id: '', x: -0, y: -0, z: -0, tx: -0, ty: -0, tz: -0 };
const P_WEAPON_FIRE = { id: '', x: -0, z: -0 };
const P_EXPLOSION = { x: -0, z: -0, radius: -0, kind: 'apc' };


const Q_HIGHEST = { id: -1, x: -0, y: -0, z: -0, hp: -0 };
const Q_NEAREST = { id: -1, x: -0, y: -0, z: -0 };
const Q_RUNNER = { id: -1, x: -0, y: -0, z: -0 };
const Q_FLAME = { id: -1, x: -0, y: -0, z: -0 };
const Q_PROV = { id: -1, x: -0, y: -0, z: -0, hp: -0 };
const PLACE = { x: -0, y: -0, z: -0, yaw: -0 };


const O_FLAME = { vx: -0, vy: -0, vz: -0, spread: -0, size: -0, life: -0, gravity: -0 };
const O_SMOKE = { vx: -0, vy: -0, vz: -0, spread: -0, size: -0, life: -0, gravity: -0 };
const O_SPARK = { vx: -0, vy: -0, vz: -0, spread: -0, size: -0, life: -0, gravity: -0 };


const V_A = new Vector3();
const V_B = new Vector3();
const V_AIM = new Vector3();






const SCAN = {
zombies: null,

flame: false, fx: 0, fz: 0, dx: 0, dz: -1, cosHalf: 1, range2: 0, near2: 0, burnSeconds: 0,
dmg: 0, hz: 1,
near: 0,

crush: false, cx: 0, cz: 0, crushR2: 0, crushY: 0,
crushed: 0,
};





function scanZombie(id, type, x, z, hp) {
if (SCAN.flame) {
const dx = x - SCAN.fx;
const dz = z - SCAN.fz;
const d2 = dx * dx + dz * dz;

if (d2 <= SCAN.near2 && d2 > 0 && (dx * SCAN.dx + dz * SCAN.dz) >= SCAN.cosHalf * Math.sqrt(d2)) {
SCAN.near++;
if (d2 <= SCAN.range2) {
SCAN.zombies.setBurning(id, SCAN.burnSeconds);
if (SCAN.dmg > 0) {

const def = ZOMBIES[type];
let a = hp - (def ? def.baseHp * SCAN.hz * ANIM.flamerHpFloor : 0);
if (a > SCAN.dmg) a = SCAN.dmg;
if (a > 0) SCAN.zombies.damage(id, a, x, def ? def.height * 0.6 : 1, z, 'burn');
}
}
}
}
if (SCAN.crush && type === 'crawler') {
const dx = x - SCAN.cx;
const dz = z - SCAN.cz;
if (dx * dx + dz * dz <= SCAN.crushR2) {
if (SCAN.zombies.damage(id, CRUSH_DAMAGE, x, SCAN.crushY, z, 'crush')) SCAN.crushed++;
}
}
}






function wrapAngle(a) {
a = a % TWO_PI;
if (a > Math.PI) a -= TWO_PI;
else if (a < -Math.PI) a += TWO_PI;
return a;
}


function yawToward(dx, dz) {
return Math.atan2(-dx, -dz);
}


function nameHas(obj, re) {
return typeof obj.name === 'string' && re.test(obj.name);
}

const RE_ROTOR = /rotor|blade|prop/i;
const RE_WHEEL = /wheel|tyre|tire/i;
const RE_CROSS = /cross/i;
const RE_LED = /led|lamp|headlight|light|lens/i;
const RE_MUZZLE = /muzzle|nozzle|barrel/i;
const RE_TANK = /tank/i;
const RE_DISC = /disc/i;
const RE_LEAN = /ring|lens|headlight|disc|^led/i;





export class Troops {

constructor(ctx) {
this.ctx = ctx;

this._t = null;

this._list = [];
this._present = 0;
this._apcPool = 0;
this._apcPoolMax = 1;
this._medicHealed = 0;
this._flameAcc = 0;
this._smokeAcc = 0;
this._droneAcc = 0;
this._flamerActive = false;
this._flameDmg = 0;
this._flameHz = 1;
this._ownedMaterials = [];
this._initialised = false;

this._refsBound = false;
this._squad = null; this._zombies = null; this._weapons = null; this._boss = null; this._level = null; this._fx = null;
this._hasForEach = false; this._hasSlotWorld = false; this._hasAimPoint = false;
this._placement = null;
this._leaned = false;
}



setPlacement(provider) {
this._placement = provider && typeof provider.place === 'function' ? provider : null;
this._lean(this._placement !== null && this._placement.lean === true);
}

_lean(on) {
if (on === this._leaned) return;
this._leaned = on;
for (let i = 0; i < COUNT; i++) {
const st = this._t[i];
if (!st || !st.mesh) continue;
st.mesh.traverse((o) => {
if (!o.isMesh) return;
o.castShadow = !on && !(o.material && o.material.transparent);
if (RE_LEAN.test(o.name)) o.visible = !on;
});
}
}




init() {
if (this._initialised) return this;
const ctx = this.ctx;
const scene = ctx.render && ctx.render.scene ? ctx.render.scene : null;
this._t = new Array(COUNT);
for (let i = 0; i < COUNT; i++) {
const mesh = this._buildMesh(i);
const st = {
index: i,
id: IDS[i],
key: KEYS[i],
mesh,
present: false,

x: 0, y: 0, z: 0, yaw: 0,
tx: 0, ty: 0, tz: 0, tyaw: 0,
vx: 0, vz: 0,
recoil: 0,
flash: 0,
timer: 0,
aimHold: 0,
phase: (i * 1.37) % TWO_PI,
rotorAngle: 0,
wheelAngle: 0,

rotor: null,
cross: null,
muzzle: null,
tank: null,
discs: null,
discBase: 0,
volley: 0,
wheels: [],
wheelQ: [],
glows: [],
glowBase: [],
};
this._findParts(st);
if (mesh) {
const sc = TROOPS[KEYS[i]].scale;
if (sc > 0 && sc !== 1) mesh.scale.setScalar(sc);
mesh.visible = false;
mesh.matrixAutoUpdate = true;
if (scene) scene.add(mesh);
}
this._t[i] = st;
}
this._initialised = true;
return this;
}







_buildMesh(i) {
const models = this.ctx.models;
if (!models || typeof models.buildTroopMesh !== 'function') {
throw new Error('troops: ctx.models.buildTroopMesh is required (boot order §4.1 step 6)');
}
let mesh = null;
let err = null;
try { mesh = models.buildTroopMesh(KEYS[i]); } catch (e) { err = e; }
if (!mesh) {
try { mesh = models.buildTroopMesh(IDS[i]); } catch (e) { err = e; }
}
if (!mesh || !mesh.isObject3D) {
throw new Error('troops: models.buildTroopMesh failed for ' + IDS[i] + (err ? ': ' + (err.message || err) : ''));
}
mesh.name = 'troop.' + KEYS[i];


mesh.traverse((o) => {
if (o.isMesh) {
o.castShadow = !(o.material && o.material.transparent);
o.receiveShadow = false;
o.frustumCulled = true;
}
});
return mesh;
}





_findParts(st) {
const mesh = st.mesh;
if (!mesh) return;
const i = st.index;
mesh.traverse((o) => {
if (!o.isMesh) return;
if (i === DRONE && !st.rotor && nameHas(o, RE_ROTOR)) st.rotor = o;
if (i === APC && nameHas(o, RE_WHEEL) && !o.userData.merged) { st.wheels.push(o); st.wheelQ.push(o.quaternion.clone()); }
if (i === DRONE && !st.discs && nameHas(o, RE_DISC) && o.material && !Array.isArray(o.material)) { st.discs = o; st.discBase = o.material.opacity; }
if (i === MEDIC && !st.cross && nameHas(o, RE_CROSS)) st.cross = o;
if (i === FLAMER && !st.tank && nameHas(o, RE_TANK)) st.tank = o;
if (!st.muzzle && nameHas(o, RE_MUZZLE)) st.muzzle = o;

const isGlow = (i === MEDIC && nameHas(o, RE_CROSS)) ||
((i === DRONE || i === APC || i === SNIPER) && nameHas(o, RE_LED));
if (isGlow && o.material && o.material.emissive !== undefined && !Array.isArray(o.material)) {
const own = o.material.clone();
o.material = own;
this._ownedMaterials.push(own);
st.glows.push(o);
st.glowBase.push(typeof own.emissiveIntensity === 'number' ? own.emissiveIntensity : 1);
}
});

if (i === DRONE && !st.rotor) {
mesh.traverse((o) => { if (!st.rotor && o !== mesh && nameHas(o, RE_ROTOR)) st.rotor = o; });
}
}


reset() {
if (!this._initialised) return;
for (let i = 0; i < COUNT; i++) {
const st = this._t[i];
st.present = false;
st.recoil = 0; st.flash = 0; st.timer = 0; st.aimHold = 0;
st.vx = 0; st.vz = 0;
st.rotorAngle = 0; st.wheelAngle = 0; st.volley = 0;
if (st.mesh) st.mesh.visible = false;
this._restoreGlow(st);
}
this._present = 0;
this._list.length = 0;
this._apcPool = 0;
this._apcPoolMax = 1;
this._medicHealed = 0;
this._flameAcc = 0;
this._smokeAcc = 0;
this._droneAcc = 0;
this._flamerActive = false;
this._placement = null;
this._lean(false);
}


dispose() {
if (!this._initialised) return;
const scene = this.ctx.render && this.ctx.render.scene ? this.ctx.render.scene : null;
for (let i = 0; i < COUNT; i++) {
const st = this._t[i];
if (st.mesh && scene) scene.remove(st.mesh);
st.present = false;
}
for (let i = 0; i < this._ownedMaterials.length; i++) {
try { this._ownedMaterials[i].dispose(); } catch (_) { }
}
this._ownedMaterials.length = 0;
this._list.length = 0;
this._present = 0;
this._initialised = false;
this._refsBound = false;

}








add(id) {
if (!this._initialised) return false;
const i = indexOfId(id);
if (i < 0) return false;
const st = this._t[i];
if (st.present) return false;
st.present = true;
st.recoil = 0; st.flash = 0; st.timer = 0; st.aimHold = 0;
st.vx = 0; st.vz = 0;
this._present++;
this._list.push(id);
if (i === APC) {

const L = this._levelNumber();
this._apcPoolMax = TROOPS.apc.poolBase + TROOPS.apc.poolPerLevel * L;
this._apcPool = this._apcPoolMax;
this._smokeAcc = 0;
} else if (i === DRONE) {
this._droneAcc = 0;
} else if (i === FLAMER) {
this._flameAcc = 0;
this._flamerActive = false;
}

this._computeTarget(st);
st.x = st.tx; st.y = st.ty; st.z = st.tz; st.yaw = st.tyaw;
if (st.mesh) {
st.mesh.visible = true;
st.mesh.position.set(st.x, st.y, st.z);
st.mesh.rotation.set(0, st.yaw, 0);
}
P_ADD.id = id;
this.ctx.events.emit('troop:add', P_ADD);
return true;
}


has(id) {
const i = indexOfId(id);
return i >= 0 && this._initialised && this._t[i].present;
}


remove(id, reason) {
if (!this._initialised) return;
const i = indexOfId(id);
if (i < 0) return;
const st = this._t[i];
if (!st.present) return;
st.present = false;
this._present--;
removeFromList(this._list, id);
if (st.mesh) st.mesh.visible = false;
this._restoreGlow(st);
if (i === APC) this._apcPool = 0;
P_REMOVE.id = id;
P_REMOVE.reason = typeof reason === 'string' ? reason : '';
this.ctx.events.emit('troop:remove', P_REMOVE);
}


get list() { return this._list; }


get apcPool() { return this._present > 0 && this._t[APC].present ? this._apcPool : 0; }





apcIntersects(x, z, r) {
if (!this._initialised) return false;
const st = this._t[APC];
if (!st.present) return false;
const hw = TROOPS.apc.width * 0.5;
const hl = TROOPS.apc.length * 0.5;
const cx = clamp(x, st.x - hw, st.x + hw);
const cz = clamp(z, st.z - hl, st.z + hl);
const dx = x - cx;
const dz = z - cz;
return dx * dx + dz * dz <= r * r;
}






apcAbsorb(kills) {
if (!this._initialised) return 0;
const st = this._t[APC];
if (!st.present || this._apcPool <= 0) return 0;
const n = kills > this._apcPool ? this._apcPool : (kills > 0 ? kills : 0);
if (n <= 0) return 0;
this._apcPool -= n;
st.recoil = ANIM.apcFlinch;
st.flash = ANIM.apcLightMax;
this._emitSparks(st.x, TROOPS.apc.length * 0.25, st.z - TROOPS.apc.length * 0.5, ANIM.apcSparksAtHit, -1);
if (this._apcPool <= 0) this._explodeApc(st);
return n;
}



_explodeApc(st) {
const ctx = this.ctx;
const x = st.x;
const z = st.z;
const dps = ctx.weapons && typeof ctx.weapons.squadDps === 'function' ? ctx.weapons.squadDps() : 0;
const amount = dps * TROOPS.apc.explodeDpsSeconds;
if (ctx.zombies && amount > 0) {
ctx.zombies.damageInCircle(x, z, TROOPS.apc.explodeRadius, amount, 'explosion');
}
P_EXPLOSION.x = x;
P_EXPLOSION.z = z;
P_EXPLOSION.radius = TROOPS.apc.explodeRadius;
P_EXPLOSION.kind = 'apc';
ctx.events.emit('explosion', P_EXPLOSION);
this.remove(TROOPS.apc.id, APC_DESTROYED_REASON);
}


_levelNumber() {
const level = this.ctx.level;
const L = level && typeof level.level === 'number' && level.level > 0 ? level.level : 1;
return Math.floor(L);
}

_restoreGlow(st) {
for (let g = 0; g < st.glows.length; g++) {
const m = st.glows[g].material;
if (m && typeof m.emissiveIntensity === 'number') m.emissiveIntensity = st.glowBase[g];
}
}







step(dt) {
if (!this._initialised || this._present === 0 || !(dt > 0)) return;
this._bindRefs();
const t = this._t;
for (let i = 0; i < COUNT; i++) {
const st = t[i];
if (!st.present) continue;
this._computeTarget(st);
this._moveToward(st, dt);
if (st.recoil !== 0) { st.recoil = lerpExp(st.recoil, 0, ANIM.recoilDecay, dt); if (Math.abs(st.recoil) < 1e-3) st.recoil = 0; }
if (st.flash !== 0) { st.flash = lerpExp(st.flash, 0, ANIM.recoilDecay, dt); if (st.flash < 1e-3) st.flash = 0; }
}
if (t[SNIPER].present) this._stepSniper(t[SNIPER], dt);
if (t[MEDIC].present) this._stepMedic(t[MEDIC], dt);
if (t[FLAMER].present) this._stepFlamer(t[FLAMER], dt);
if (t[DRONE].present) this._stepDrone(t[DRONE], dt);
if (t[APC].present) this._stepApc(t[APC], dt);
this._scan();
}





_bindRefs() {
if (this._refsBound) return;
const ctx = this.ctx;
this._squad = ctx.squad || null;
this._zombies = ctx.zombies || null;
this._weapons = ctx.weapons || null;
this._boss = ctx.boss || null;
this._level = ctx.level || null;
this._fx = ctx.fx || null;
this._hasForEach = !!(this._zombies && typeof this._zombies.forEachAlive === 'function');
this._hasSlotWorld = !!(this._squad && typeof this._squad.slotWorld === 'function');
this._hasAimPoint = !!(this._boss && typeof this._boss.aimPoint === 'function');
this._refsBound = !!(this._squad && this._zombies && this._weapons && this._level);
}


_waveHz() {
const lv = this._level;
if (lv === null) return 1;
const hz = lv.waveHz();
return hz > 0 ? hz : 1;
}


_profileDamage() {
const p = this.ctx.profile;
return p && p.damage > 0 ? p.damage : FIRE.dmgBase;
}


_computeTarget(st) {
const squad = this._squad || this.ctx.squad;
if (!squad) { st.tx = 0; st.ty = 0; st.tz = 0; st.tyaw = 0; return; }
const sx = squad.x;
switch (st.index) {
case SNIPER:

st.tx = sx - (squad.halfWidth + ANIM.sniperSideMargin);
if (st.tx < ANIM.sniperMinX) st.tx = ANIM.sniperMinX;
st.ty = 0; st.tz = squad.centerZ;
if (st.aimHold <= 0) st.tyaw = 0;
break;
case MEDIC: {
if (this._hasSlotWorld) {
squad.slotWorld(0, V_A);
st.tx = V_A.x + ANIM.medicXOffset; st.tz = V_A.z;
} else {
st.tx = sx + ANIM.medicXOffset; st.tz = squad.centerZ;
}
st.ty = 0; st.tyaw = 0;
break;
}
case FLAMER:
st.tx = sx; st.ty = 0; st.tz = ANIM.flamerFrontOffset;
if (st.aimHold <= 0) st.tyaw = 0;
break;
case DRONE:
st.tx = sx + ANIM.droneSideX; st.ty = TROOPS.drone.hover; st.tz = squad.centerZ - ANIM.droneAhead;
if (st.tx > ANIM.droneMaxX) st.tx = ANIM.droneMaxX;
break;
case APC:
st.tx = sx; st.ty = 0; st.tz = -(TROOPS.apc.ahead + TROOPS.apc.length * 0.5); st.tyaw = 0;
break;
default: break;
}
const pl = this._placement;
if (pl !== null) {
PLACE.x = st.tx; PLACE.y = st.ty; PLACE.z = st.tz; PLACE.yaw = st.tyaw;
if (pl.place(st.key, PLACE) === true) {
st.tx = PLACE.x; st.ty = PLACE.y; st.tz = PLACE.z;
if (st.aimHold <= 0) st.tyaw = PLACE.yaw;
}
}
}


_prov(fn) {
const w = this._weapons, n = w !== null && w.targetCount > 0 ? w.targetCount : 0;
for (let i = 0; i < n; i++) { const p = w.targetAt(i); if (p.alive !== 0 && typeof p[fn] === 'function') return p; }
return null;
}


_moveToward(st, dt) {
const rate = st.index === DRONE ? ANIM.droneLagRate : ANIM.followRate;
const dx = st.tx - st.x;
const dz = st.tz - st.z;
let nx, nz;
if (dx * dx + dz * dz > ANIM.snapDist * ANIM.snapDist) {
nx = st.tx; nz = st.tz; st.y = st.ty;
} else {
nx = lerpExp(st.x, st.tx, rate, dt);
nz = lerpExp(st.z, st.tz, rate, dt);
st.y = lerpExp(st.y, st.ty, rate, dt);
}
st.vx = (nx - st.x) / dt;
st.vz = (nz - st.z) / dt;
st.x = nx; st.z = nz;
st.yaw += wrapAngle(st.tyaw - st.yaw) * (1 - Math.exp(-ANIM.yawRate * dt));
}


_muzzleWorld(st, out) {
if (st.muzzle !== null && st.mesh.visible) {
st.muzzle.getWorldPosition(out);
return out;
}
const ox = FIRE.muzzleOffset[0];
const oz = FIRE.muzzleOffset[2];
const c = Math.cos(st.yaw);
const s = Math.sin(st.yaw);
out.set(st.x + ox * c + oz * s, st.y + FIRE.muzzleOffset[1], st.z - ox * s + oz * c);
return out;
}



_stepSniper(st, dt) {
st.timer += dt;
if (st.aimHold > 0) st.aimHold -= dt;
if (st.timer < TROOPS.sniper.every) return;
const ctx = this.ctx;
const zombies = this._zombies;
const dmg = TROOPS.sniper.dmg * this._waveHz() * this._profileDamage();
const bossIn = this._bossInReach();
let tx = 0, tz = 0, ty = SNIPER_HIT_Y, fired = false;
let pv = null;
if (zombies !== null && zombies.highestHp(Q_HIGHEST)) {
tx = Q_HIGHEST.x; tz = Q_HIGHEST.z;
zombies.damage(Q_HIGHEST.id, dmg, Q_HIGHEST.x, SNIPER_HIT_Y, Q_HIGHEST.z, 'bullet');
fired = true;
} else if ((pv = this._prov('highestHp')) !== null && pv.highestHp(Q_PROV, this._reachZ())
&& !(bossIn && this._boss.hp >= Q_PROV.hp)) {

tx = Q_PROV.x; tz = Q_PROV.z;
pv.applyHit(Q_PROV.id, dmg, 1, Q_PROV.x, SNIPER_HIT_Y, Q_PROV.z, 'bullet');
fired = true;
} else if (bossIn) {
if (this._hasAimPoint) this._boss.aimPoint(V_AIM);
else V_AIM.set(ctx.world.bossX, BOSSES.coreY, ctx.world.bossZ);
tx = V_AIM.x; tz = V_AIM.z; ty = BOSSES.coreY;





let bossDmg = dmg * TROOPS.sniper.bossMult;
const cap = SNIPER_BOSS_CAP * (this._boss.capHp > 0 ? this._boss.capHp : this._boss.maxHp);
if (cap > 0 && bossDmg > cap) bossDmg = cap;
this._boss.damage(bossDmg, SNIPER_SHIELD_WEIGHT, V_AIM.x, BOSSES.coreY, V_AIM.z, true);
fired = true;
}
if (!fired) { st.timer = TROOPS.sniper.every; return; }
st.timer = 0;
this._muzzleWorld(st, V_B);
st.tyaw = yawToward(tx - st.x, tz - st.z);
st.aimHold = ANIM.sniperAimHold;
st.recoil = ANIM.sniperKick;
st.flash = 1;
if (this._fx !== null) this._fx.emit('muzzle', V_B.x, V_B.y, V_B.z, ANIM.muzzleParticles);
P_FIRE.id = TROOPS.sniper.id; P_FIRE.x = V_B.x; P_FIRE.y = V_B.y; P_FIRE.z = V_B.z; P_FIRE.tx = tx; P_FIRE.ty = ty; P_FIRE.tz = tz;
ctx.events.emit('troop:fire', P_FIRE);
P_WEAPON_FIRE.id = TROOPS.sniper.id; P_WEAPON_FIRE.x = V_B.x; P_WEAPON_FIRE.z = V_B.z;
ctx.events.emit('weapon:fire', P_WEAPON_FIRE);
}



_stepMedic(st, dt) {
st.timer += dt;
if (st.timer < TROOPS.medic.every) return;
st.timer -= TROOPS.medic.every;
if (this._medicHealed >= TROOPS.medic.capPerLevel) return;
const squad = this._squad;
const level = this._level;
if (squad === null || level === null) return;
const C = squad.count;
if (C <= 0 || C >= level.expectedSquad()) return;
let n = Math.max(TROOPS.medic.min, Math.ceil(TROOPS.medic.pct * C));
const left = TROOPS.medic.capPerLevel - this._medicHealed;
if (n > left) n = left;
if (n <= 0) return;
this._medicHealed += n;
squad.addSoldiers(n, 'medic', st.x, st.z);
st.flash = ANIM.medicHealFlash;
this._emitSparks(st.x, SQUAD.label.y * 0.6, st.z, ANIM.medicHealSparks, 1);
}



_stepFlamer(st, dt) {
const zombies = this._zombies;
if (st.aimHold > 0) st.aimHold -= dt;
st.volley += dt;
if (zombies !== null && zombies.alive > 0) {
const hz = this._waveHz();
const dps = TROOPS.flamer.dps * hz * this._profileDamage();

let aimed = false;
if (zombies.nearest(st.x, st.z, Q_FLAME) && this._flameAimable(st, Q_FLAME, ANIM.flamerAimRange)) {
st.tyaw = clamp(yawToward(Q_FLAME.x - st.x, Q_FLAME.z - st.z), -ANIM.flamerAimMaxYaw, ANIM.flamerAimMaxYaw);
st.aimHold = ANIM.flamerAimHold;
aimed = true;
}


this._flameDmg = dps * dt; this._flameHz = hz;
if (!this._hasForEach) zombies.damageInCone(st.x, st.z, -Math.sin(st.yaw), -Math.cos(st.yaw), FLAME_HALF_RAD, TROOPS.flamer.range, dps * dt, 'burn');

if (st.volley >= ANIM.flamerVolleyEvery) {
let have = false, ranged = false;
if ((zombies.nearestOfType('spitter', st.x, st.z, Q_FLAME) && this._flameAimable(st, Q_FLAME, ANIM.flamerVolleyReach)) ||
(zombies.nearestOfType('brute', st.x, st.z, Q_FLAME) && this._flameAimable(st, Q_FLAME, ANIM.flamerVolleyReach))) {
have = true; ranged = true;
} else if (aimed && zombies.nearest(st.x, st.z, Q_FLAME) && this._flameAimable(st, Q_FLAME, ANIM.flamerAimRange)) {
have = true;
}
if (have) {
st.volley = 0;
const dx = Q_FLAME.x - st.x, dz = Q_FLAME.z - st.z;
const dist = Math.sqrt(dx * dx + dz * dz);
let amount = dps * ANIM.flamerVolleyEvery * ANIM.flamerVolleyShare;
if (!ranged) {
const def = ZOMBIES[zombies.typeOf(Q_FLAME.id)];
const room = zombies.hpOf(Q_FLAME.id) - (def ? def.baseHp * hz * ANIM.flamerHpFloor : 0);
if (amount > room) amount = room;
}
if (amount > 0) zombies.damage(Q_FLAME.id, amount, Q_FLAME.x, 1, Q_FLAME.z, 'burn');
zombies.setBurning(Q_FLAME.id, TROOPS.flamer.burnSeconds);
st.tyaw = clamp(yawToward(dx, dz), -ANIM.flamerAimMaxYaw, ANIM.flamerAimMaxYaw);
st.aimHold = ANIM.flamerAimHold;
this._flameVolleyFx(st, dx / dist, dz / dist, dist);
} else {
st.volley = ANIM.flamerVolleyEvery;
}
}
} else if (this._prov('damageInCone') !== null) {
this._stepFlamerProv(st, dt, this._prov('damageInCone'));
} else {
this._flamerActive = false;
}

const perSec = this._flamerActive ? TROOPS.flamer.emitPerSec : ANIM.flamePilotPerSec;
this._flameAcc += perSec * dt;
if (this._flameAcc < 1) return;
const fx = this._fx;
if (fx === null) { this._flameAcc = 0; return; }
const rng = this.ctx.rngFx;
this._muzzleWorld(st, V_B);
const active = this._flamerActive;
const speed = active ? this._flameRange() / ANIM.flameLife : ANIM.flamePilotReach / ANIM.flameLife;
const dirX = -Math.sin(st.yaw);
const dirZ = -Math.cos(st.yaw);
O_FLAME.life = ANIM.flameLife;
O_FLAME.size = active ? ANIM.flameSize : ANIM.flameSize * 0.5;
O_FLAME.spread = speed * ANIM.flameSpread;
O_FLAME.gravity = 0;
while (this._flameAcc >= 1) {
this._flameAcc -= 1;
const j = rng ? rng.range(-1, 1) : 0;
O_FLAME.vx = dirX * speed + j * speed * ANIM.flameSpread;
O_FLAME.vz = dirZ * speed;
O_FLAME.vy = ANIM.flameRise * (active ? 1 : 0.6);
fx.emit('flame', V_B.x, V_B.y, V_B.z, 1, O_FLAME);
}
}


_stepFlamerProv(st, dt, pv) {
const range = this._flameRange();
this._flamerActive = typeof pv.nearest === 'function' && pv.nearest(st.x, st.z, Q_PROV) && this._flameAimable(st, Q_PROV, range + ANIM.flamerActiveMargin);
if (!this._flamerActive) return;
st.tyaw = clamp(yawToward(Q_PROV.x - st.x, Q_PROV.z - st.z), -ANIM.flamerAimMaxYaw, ANIM.flamerAimMaxYaw);
st.aimHold = ANIM.flamerAimHold;
pv.damageInCone(st.x, st.z, -Math.sin(st.yaw), -Math.cos(st.yaw), FLAME_HALF_RAD, range, TROOPS.flamer.dps * this._waveHz() * this._profileDamage() * dt, 'burn');
}


_reachZ() { const pl = this._placement; return pl !== null && pl.reachZ < 0 ? pl.reachZ : -Infinity; }


_bossInReach() { const w = this.ctx.world; return w.bossActive && this._boss !== null && w.bossZ >= this._reachZ(); }


_flameRange() { const pl = this._placement; return pl !== null && pl.flameRange > 0 ? pl.flameRange : TROOPS.flamer.range; }


_flameAimable(st, q, reach) {
const dx = q.x - st.x, dz = q.z - st.z;
if (dz > -0.5) return false;
const d2 = dx * dx + dz * dz;
if (d2 > reach * reach) return false;
return Math.abs(Math.atan2(-dx, -dz)) <= ANIM.flamerAimMaxYaw + FLAME_HALF_RAD;
}


_flameVolleyFx(st, ux, uz, dist) {
const fx = this._fx;
if (fx === null) return;
const rng = this.ctx.rngFx;
this._muzzleWorld(st, V_B);
const speed = dist / ANIM.flameLife;
O_FLAME.life = ANIM.flameLife;
O_FLAME.size = ANIM.flameSize * 1.2;
O_FLAME.spread = speed * ANIM.flameSpread * 0.5;
O_FLAME.gravity = 0;
for (let k = 0; k < ANIM.flamerVolleyParticles; k++) {
const j = rng ? rng.range(-1, 1) : 0;
const sp = speed * (0.85 + 0.05 * k);
O_FLAME.vx = ux * sp - uz * j * speed * ANIM.flameSpread * 0.4;
O_FLAME.vz = uz * sp + ux * j * speed * ANIM.flameSpread * 0.4;
O_FLAME.vy = ANIM.flameRise;
fx.emit('flame', V_B.x, V_B.y, V_B.z, 1, O_FLAME);
}
}



_stepDrone(st, dt) {
const ctx = this.ctx;
const zombies = this._zombies;
const weapons = this._weapons;
let have = false, tx = 0, tz = 0, pv = null;
if (zombies !== null && zombies.alive > 0) {
if (zombies.nearestOfType('runner', st.x, st.z, Q_RUNNER)) {
tx = Q_RUNNER.x; tz = Q_RUNNER.z; have = true;
} else if (zombies.nearest(st.x, st.z, Q_NEAREST)) {
tx = Q_NEAREST.x; tz = Q_NEAREST.z; have = true;
}
} else if ((pv = this._prov('nearest')) !== null
&& ((typeof pv.nearestOfType === 'function' && pv.nearestOfType('runner', st.x, st.z, Q_PROV)) || pv.nearest(st.x, st.z, Q_PROV))) {
tx = Q_PROV.x; tz = Q_PROV.z; have = true;
}
if (!have && this._bossInReach()) {
if (this._hasAimPoint) this._boss.aimPoint(V_AIM);
else V_AIM.set(ctx.world.bossX, BOSSES.coreY, ctx.world.bossZ);
tx = V_AIM.x; tz = V_AIM.z; have = true;
}
st.tyaw = have ? yawToward(tx - st.x, tz - st.z) : 0;
this._droneAcc += TROOPS.drone.rate * dt;
if (!have || weapons === null) {
if (this._droneAcc > 1) this._droneAcc = 1;
return;
}
while (this._droneAcc >= 1) {
this._droneAcc -= 1;

const denom = this._profileDamage() * weapons.damageMult;
const dps = weapons.squadDps();
if (!(denom > 0) || !(dps > 0)) break;
const w = TROOPS.drone.dpsFraction * dps / denom;
const dx = tx - st.x;
const dz = tz - st.z;
const len = Math.sqrt(dx * dx + dz * dz);
if (len < 1e-3) break;
const my = st.y - ANIM.droneMuzzleDrop;
if (!weapons.spawnBullet(st.x, my, st.z, dx / len, dz / len, FIRE.bullet.speed, FIRE.bullet.life, w, 'drone')) break;
st.recoil = ANIM.droneRecoil;
st.flash = 1;
if (this._fx !== null) this._fx.emit('muzzle', st.x, my, st.z, ANIM.muzzleParticles);
P_FIRE.id = TROOPS.drone.id; P_FIRE.x = st.x; P_FIRE.y = my; P_FIRE.z = st.z; P_FIRE.tx = tx; P_FIRE.ty = FIRE.bullet.y; P_FIRE.tz = tz;
ctx.events.emit('troop:fire', P_FIRE);
}
}



_stepApc(st, dt) {

const frac = this._apcPoolMax > 0 ? this._apcPool / this._apcPoolMax : 0;
if (frac >= ANIM.apcSmokeFrom || this._fx === null) return;
const rate = ANIM.apcSmokeMaxPerSec * (1 - frac / ANIM.apcSmokeFrom);
this._smokeAcc += rate * dt;
if (this._smokeAcc < 1) return;
const rng = this.ctx.rngFx;
O_SMOKE.vx = 0; O_SMOKE.vy = ANIM.apcSmokeRise; O_SMOKE.vz = this.ctx.world.roadSpeed * 0.15;
O_SMOKE.spread = 0.6; O_SMOKE.size = ANIM.apcSmokeSize; O_SMOKE.life = ANIM.apcSmokeLife; O_SMOKE.gravity = 0;
const hw = TROOPS.apc.width * 0.35;
while (this._smokeAcc >= 1) {
this._smokeAcc -= 1;
const jx = rng ? rng.range(-hw, hw) : 0;
this._fx.emit('smoke', st.x + jx, TROOPS.apc.width * 0.6, st.z + TROOPS.apc.length * 0.2, 1, O_SMOKE);
}
}








_scan() {
const zombies = this._zombies;
const f = this._t[FLAMER];
const a = this._t[APC];
SCAN.flame = f.present;
SCAN.crush = a.present;
if (zombies === null || !this._hasForEach || zombies.alive === 0 || (!SCAN.flame && !SCAN.crush)) {

if (SCAN.flame && zombies !== null && zombies.alive > 0) this._flamerActive = false;
return;
}
if (SCAN.flame) {
SCAN.fx = f.x; SCAN.fz = f.z;
SCAN.dx = -Math.sin(f.yaw); SCAN.dz = -Math.cos(f.yaw);
SCAN.cosHalf = FLAME_COS_HALF;
SCAN.range2 = TROOPS.flamer.range * TROOPS.flamer.range;
const reach = TROOPS.flamer.range + ANIM.flamerActiveMargin;
SCAN.near2 = reach * reach;
SCAN.burnSeconds = TROOPS.flamer.burnSeconds;
SCAN.near = 0;
SCAN.dmg = this._flameDmg; SCAN.hz = this._flameHz;
this._flameDmg = 0;
}
if (SCAN.crush) {
SCAN.cx = a.x; SCAN.cz = a.z + TROOPS.apc.crushOffsetZ;
SCAN.crushR2 = TROOPS.apc.crushRadius * TROOPS.apc.crushRadius;
SCAN.crushY = ZOMBIES.crawler.height * 0.5;
SCAN.crushed = 0;
}
SCAN.zombies = zombies;
zombies.forEachAlive(scanZombie);
SCAN.zombies = null;
if (SCAN.flame) this._flamerActive = SCAN.near > 0;
if (SCAN.crush && SCAN.crushed > 0) {
a.recoil = ANIM.apcFlinch * 0.4;
this._emitSparks(a.x, 0.3, a.z + TROOPS.apc.crushOffsetZ, ANIM.apcSparksAtHit, -1);
}
}








render(alpha) {
if (!this._initialised) return;
const ctx = this.ctx;
const time = ctx.time;
const now = time ? time.elapsed : 0;
const fdt = time && time.dt > 0 ? time.dt : 0;
const roadSpeed = ctx.world ? ctx.world.roadSpeed : 0;
const render = ctx.render;
const hasBlob = !!(render && typeof render.blobShadowSlot === 'function');
const slotBase = RENDER.blobShadow.slots.troops;
const t = this._t;
for (let i = 0; i < COUNT; i++) {
const st = t[i];
const mesh = st.mesh;
if (!st.present || !mesh) {
if (hasBlob) render.blobShadowSlot(slotBase + i, 0, 0, 0);
continue;
}

const lean = clamp(-st.vx * ANIM.leanPerMs, -0.25, 0.25);

const kx = st.recoil * Math.sin(st.yaw);
const kz = st.recoil * Math.cos(st.yaw);
let shadowScale = ANIM.shadowScaleGround;
switch (i) {
case SNIPER: {
mesh.position.set(st.x + kx, st.y, st.z + kz);
mesh.rotation.set(-st.recoil * 0.8, st.yaw, lean);
this._writeGlowMult(st, 1, st.flash * 2);
break;
}
case MEDIC: {
mesh.position.set(st.x, st.y, st.z);
mesh.rotation.set(0, st.yaw, lean);

const pulse = 0.5 * (1 + Math.sin(TWO_PI * ANIM.medicCrossHz * now + st.phase));
const mult = ANIM.medicCrossMin + (ANIM.medicCrossMax - ANIM.medicCrossMin) * pulse;
this._writeGlowMult(st, mult, st.flash);
break;
}
case FLAMER: {
const sway = this._flamerActive ? Math.sin(TWO_PI * ANIM.flamerSwayHz * now) * ANIM.flamerSwayAmp : 0;
mesh.position.set(st.x + kx, st.y, st.z + kz);
mesh.rotation.set(0, st.yaw + sway, lean);
break;
}
case DRONE: {
const bob = Math.sin(TWO_PI * ANIM.droneBobHz * now + st.phase) * ANIM.droneBobAmp;
mesh.position.set(st.x, st.y + bob - st.recoil, st.z);

const pitch = clamp(st.vz * ANIM.droneTiltPerMs, -ANIM.droneTiltMax, ANIM.droneTiltMax);
const roll = clamp(-st.vx * ANIM.droneTiltPerMs, -ANIM.droneTiltMax, ANIM.droneTiltMax);
mesh.rotation.set(pitch, st.yaw, roll);
st.rotorAngle += TWO_PI * ANIM.droneRotorRps * fdt;
if (st.rotorAngle > TWO_PI) st.rotorAngle -= TWO_PI;
if (st.rotor !== null) st.rotor.rotation.y = st.rotorAngle;
if (st.discs !== null) st.discs.material.opacity = st.discBase * (1 + ANIM.droneDiscFlicker * Math.sin(st.rotorAngle * 3));

const on = Math.sin(TWO_PI * ANIM.droneLedHz * now) > 0 ? 1 : 0.25;
this._writeGlowMult(st, on, st.flash * 1.5);
shadowScale = ANIM.shadowScaleDrone;
break;
}
case APC: {
const bob = Math.sin(TWO_PI * ANIM.apcBobHz * now + st.phase) * ANIM.apcBobAmp;
mesh.position.set(st.x, st.y + bob, st.z + st.recoil);
const roll = clamp(-st.vx * ANIM.apcRollPerMs, -0.12, 0.12);
mesh.rotation.set(-st.recoil * 0.3, st.yaw, roll);

if (st.wheels.length > 0) {
st.wheelAngle -= (roadSpeed / ANIM.apcWheelRadius) * fdt;
if (st.wheelAngle < -TWO_PI) st.wheelAngle += TWO_PI;
scratch.q.setFromAxisAngle(Y_AXIS, st.wheelAngle);
for (let w = 0; w < st.wheels.length; w++) {
st.wheels[w].quaternion.copy(st.wheelQ[w]).multiply(scratch.q);
}
}

const flick = 0.5 * (1 + Math.sin(TWO_PI * 7.3 * now) * 0.5 + Math.sin(TWO_PI * 11.1 * now + 1.3) * 0.5);
const mult = ANIM.apcLightMin + (ANIM.apcLightMax - ANIM.apcLightMin) * flick;
this._writeGlowMult(st, mult, st.flash);
shadowScale = ANIM.shadowScaleApc;
break;
}
default: break;
}
if (hasBlob) render.blobShadowSlot(slotBase + i, st.x, st.z, shadowScale);
}
}


_writeGlowMult(st, mult, add) {
for (let g = 0; g < st.glows.length; g++) {
const m = st.glows[g].material;
if (m) m.emissiveIntensity = st.glowBase[g] * mult + add;
}
}


_emitSparks(x, y, z, count, dir) {
const fx = this._fx || this.ctx.fx;
if (!fx) return;
O_SPARK.vx = 0;
O_SPARK.vy = dir > 0 ? 2.5 : 1.2;
O_SPARK.vz = dir > 0 ? 0 : -2.0;
O_SPARK.spread = 1.8; O_SPARK.size = 0.12; O_SPARK.life = 0.4; O_SPARK.gravity = -9;
fx.emit('spark', x, y, z, count, O_SPARK);
}
}


function indexOfId(id) {
for (let i = 0; i < COUNT; i++) {
if (IDS[i] === id || KEYS[i] === id) return i;
}
return -1;
}


function removeFromList(arr, id) {
const n = arr.length;
for (let i = 0; i < n; i++) {
if (arr[i] === id) {
for (let j = i; j < n - 1; j++) arr[j] = arr[j + 1];
arr.length = n - 1;
return;
}
}
}
