/* Gate Rush 1.7.1 (c) 2026 mrvk64. All rights reserved. */





























import {
Group, Mesh, InstancedMesh, BoxGeometry, SphereGeometry, CylinderGeometry, IcosahedronGeometry,
MeshStandardMaterial, MeshBasicMaterial, Vector3, Quaternion, Matrix4, Color, DynamicDrawUsage,
} from 'three';
import { clamp, lerp, lerpExp, ease, warnOnce } from './util.js';
import { WORLD, ZOMBIES, BOSSES, ECONOMY, RENDER, PALETTE, JUICE, GATE_RULES, HORDE } from './data.js';




const APPROACH_SPEED = BOSSES.approachSpeed;
const HOLD_GAIN = BOSSES.holdGain;
const ARRIVE_M = BOSSES.arriveM;
const ATTACK_RANGE_M = BOSSES.attackRangeM;
const FIRST_ATTACK_DELAY = BOSSES.firstAttackDelay;
const RECOVER_SECONDS = BOSSES.recoverSeconds;
const CHARGE_SPEED = BOSSES.chargeDefaults.speed, CHARGE_DURATION = BOSSES.chargeDefaults.duration;
const CHARGE_STOP_Z = BOSSES.chargeStopZ;
const STOMP_RADIUS = BOSSES.stompRadius;
const SPIT3_SPREAD = BOSSES.spit3SpreadM;
const SPIT_JITTER = BOSSES.spitJitterM;
const RAIN_HALF_X = BOSSES.rainBox.halfX, RAIN_Z_BACK = BOSSES.rainBox.zBack, RAIN_Z_FWD = BOSSES.rainBox.zFwd;
const GLOB_POOL = BOSSES.glob.pool, GLOB_SCALE = BOSSES.glob.scale, GLOB_ARC = BOSSES.glob.arcHeight, GLOB_MOUTH_Y = BOSSES.glob.mouthY;
const MINION_BEHIND_M = BOSSES.minionSpawnBehindM;
const PLATE_FLY_S = BOSSES.plateFly.seconds, PLATE_SPEED = BOSSES.plateFly.speed, PLATE_UP = BOSSES.plateFly.up,
PLATE_SPIN = BOSSES.plateFly.spin, PLATE_GRAVITY = BOSSES.plateFly.gravity, PLATE_SPARKS = BOSSES.plateFly.sparks;
const CAR_ARC = BOSSES.car.arcHeight, CAR_SPIN = BOSSES.car.spin, CAR_LAUNCH_Y = BOSSES.car.launchY, CAR_REST_Y = BOSSES.car.restY;
const ANIM = BOSSES.anim;
const FALL_ANGLE = BOSSES.death.fall.angle, FALL_FRACTION = BOSSES.death.fall.fraction, SINK_M = BOSSES.death.fall.sinkM, SINK_EXTRA_S = BOSSES.death.fall.sinkExtraS;
const HP_EMIT_HZ = JUICE.ui.hudHz;
const BLOB_SCALE = BOSSES.blobShadowScale;
const FLASH_RETRIGGER = ZOMBIES.common.hitFlashRetrigger;
const SHIELD_RATE = GATE_RULES.intakePerSec, SHIELD_BURST = GATE_RULES.intakePerSec * GATE_RULES.intakeWindowS;

const RETREAT_SPEED = BOSSES.retreatSpeed;
const GAIT_REF_MS = BOSSES.gaitRefMs;
const PHASE_ENTRY_COOL = BOSSES.phaseEntryCool;
const TARGET_Z = BOSSES.targetZ;
const INTRO_SPARK_EVERY = BOSSES.introSparkEvery;


const HIT_Y0 = BOSSES.coreY * BOSSES.hitYRange[0], HIT_Y1 = BOSSES.coreY * BOSSES.hitYRange[1];
const HIT_X_SPREAD = 0.3 * BOSSES.radius;
const BOSS_R = BOSSES.radius;

const SAC_GAIN = ANIM.sacGain;
const LIGHT_OFFSET_Z = ANIM.lightOffsetZ;

const HB = HORDE.boss, HF = HORDE.field;
const H_SLAM = 'slam', H_ACID = 'acid', H_CHARGE = 'charge';
const H_REPORT = Object.freeze({ slam: 'slam', acid: 'spit3', charge: 'charge' });


const K_SLAM = 'slam', K_CHARGE = 'charge', K_SPIT3 = 'spit3', K_RAIN = 'rain', K_STOMP = 'stomp',
K_LANE = 'lane', K_CAR = 'car', K_CHEW = 'chew', K_CYCLE = 'cycle';

const REASON_OF = Object.freeze({ slam: 'slam', charge: 'charge', lane: 'charge', stomp: 'stomp', car: 'car', chew: 'chew', spit3: 'spit', rain: 'spit' });


const A_IDLE = 0, A_TELEGRAPH = 1, A_EXECUTE = 2, A_RECOVER = 3;

const U_FREE = 0, U_ALIVE = 1, U_DYING = 2, U_GONE = 3;

const PART_NAMES = ['torso', 'head', 'jaw', 'armL', 'armR', 'legL', 'legR', 'core', 'shield'];
const P_TORSO = 0, P_HEAD = 1, P_JAW = 2, P_ARML = 3, P_ARMR = 4, P_LEGL = 5, P_LEGR = 6, P_CORE = 7, P_SHIELD = 8;
const PART_COUNT = PART_NAMES.length;

const POSE_ARMS = 0, POSE_LEAN = 1, POSE_JAW = 2, POSE_CROUCH = 3, POSE_STOMP = 4, POSE_COUNT = 5;




const P_SPAWN = { id: '', name: '', hp: -0, maxHp: -0, archetype: 'hulk', twins: false, mini: false, hold: false };
const P_STAGGER = { id: '', x: -0, z: -0, twin: 0 };
const P_INTRO = { id: '', name: '', duration: -0 };
const P_FIGHT = { id: '', enrageAt: -0 };
const P_ENRAGE = { id: '', after: -0, extra: -0 };
const P_HP = { hp: -0, maxHp: -0, fraction: 0.5 };
const P_PHASE = { phase: 1, fraction: 0.5 };
const P_ATTACK = { kind: K_SLAM, x: -0, z: -0, radius: -0, delay: -0, lane: -1 };
const P_HIT = { damage: -0, x: -0, y: -0, z: -0, crit: false };
const EV_SHIELD = { hits: 0, needed: 0, up: false, x: -0, z: -0 };
const P_DEAD = { id: '', x: -0, z: -0 };
const P_COIN = { amount: -0, x: -0, y: -0, z: -0, source: 'boss' };
const P_SPIT = { x: -0, z: -0, radius: -0, kills: -0 };

const WAVE = { pattern: 'horde', units: { walker: 0, runner: 0, crawler: 0, brute: 0, spitter: 0 }, spread: 0.5, x: -0, z: -0.5 };
WAVE.spread = 0; WAVE.z = WORLD.spawnZ;


const WARM_MINION_HP = { walker: 1, runner: 1, crawler: 1, brute: 1, spitter: 1 };
const WARM_SPEC = { id: 'boss.warm', archetype: 'hulk', hp: 1000, phases: null, minionHp: WARM_MINION_HP, mini: false };
const WARM_AFTER_RESET_STEPS = 45;
const WARM_POS = new Vector3();
const WARM_COLOR = new Color();
const TYPES = ZOMBIES.common.types;

const _v = new Vector3(), _v2 = new Vector3(), _q = new Quaternion(), _m = new Matrix4(), _s = new Vector3(1, 1, 1);
const _dollyPos = new Vector3(), _dollyLook = new Vector3();
const _rageColor = new Color(PALETTE.boss.rage), _shieldColor = new Color(PALETTE.boss.shield), _coreColor = new Color(PALETTE.boss.core);
const _flashTint = new Color(ANIM.flashTint);

const _sacColor = new Color(PALETTE.zombie.spitter.sacs);







const SHADOW_PARTS = ['skin', 'torso', 'legL', 'legR', 'armL', 'armR', 'head'];

const SEG_B = new Float64Array(4);






function keepUpdateRanges() {}


function theatreNow(time) {
if (!time) return 0;
const th = time.theatre;
return typeof th === 'number' ? th : time.now;
}



function resolveArchetype(key) {
const table = BOSSES.archetypes;
let node = table[key];
if (!node) return null;
const chain = [node];
let rootKey = key;
let guard = 0;
while (node.base && table[node.base] && guard++ < 8) {
rootKey = node.base;
node = table[node.base];
chain.push(node);
}
const out = { key, root: rootKey, name: node.name || key, twins: false, hpSplit: 1, hpMult: 1 };

for (let i = chain.length - 1; i >= 0; i--) {
const src = chain[i];
const ks = Object.keys(src);
for (let k = 0; k < ks.length; k++) {
if (ks[k] === 'base') continue;
out[ks[k]] = src[ks[k]];
}
}
if (!out.name) out.name = key;
return out;
}


function isSacGlow(geo) {
const c = geo && geo.getAttribute ? geo.getAttribute('color') : null;
if (!c || c.count === 0) return false;
for (let i = 0; i < c.count; i++) {
if (Math.abs(c.getX(i) - _sacColor.r) > 0.02 || Math.abs(c.getY(i) - _sacColor.g) > 0.02 || Math.abs(c.getZ(i) - _sacColor.b) > 0.02) return false;
}
return true;
}



function phaseIndexFor(phases, fraction) {
let i = 0;
const last = phases.length - 1;
while (i < last && fraction <= phases[i].until) i++;
return i;
}

export class BossSystem {
constructor(ctx) {
this.ctx = ctx;

this._fx = null; this._squad = null; this._zombies = null; this._troops = null; this._weapons = null;
this._engine = null; this._render = null; this._events = null; this._level = null;

this._spawned = false; this._dead = false; this._inIntro = false; this._mini = false;
this._id = ''; this._name = ''; this._archKey = 'hulk'; this._arch = null; this._phases = null; this._twins = false;
this._L = 1; this._t = 0.5; this._t = 0; this._fightTime = 0.5; this._fightTime = 0; this._fightAt = 0.5; this._fightAt = 0; this._introAt = 0.5; this._introAt = 0;
this._maxHpTotal = 0.5; this._maxHpTotal = 0; this._reportedPhase = 0; this._hordeDone = false; this._burstTimer = 0.5; this._burstTimer = 0;
this._capFrac = 0.5; this._capFrac = 1;
this._valveAfter = 0.5; this._valveAfter = 0; this._enrageExtra = 0.5; this._enrageExtra = 0; this._chewRamp = 0.5; this._chewRamp = 0; this._chewKills = 0; this._chewN = 0;
this._valve = false; this._chewAcc = 0.5; this._chewAcc = 0; this._hpEmitAcc = 0; this._hpDirty = false;
this._mirrorX = 0.5; this._mirrorX = 0; this._mirrorZ = 0.5; this._mirrorZ = 0; this._mirrorUnit = null;
this._minionHp = { walker: 0, runner: 0, crawler: 0, brute: 0, spitter: 0 };
this._shield = { up: false, hits: 0, needed: 0, pool: 0, regenPerSec: 0, unit: null, everUp: false, upAt: 0, tokens: 0 };
this._introSparkT = -0.5; this._introSparkT = -10;
this._platesOffGoverned = false;

this._rigs = {}; this._archetypes = {};

this._rigQueue = []; this._rigQueueAt = 0;
this._units = null; this._unitCount = 0;

this._glob = null; this._globMesh = null; this._globMat = null; this._globGeo = null; this._ownGlobGeo = false;
this._car = null;
this._ownMats = []; this._ownGeos = [];
this._light = null; this._scene = null;
this._disposed = false;


this._warmKeys = null; this._warmAt = 0; this._warmBoot = 0; this._warmCountdown = -1; this._warmingRig = false;

this._hold = null; this._holdArriveAt = -0.5; this._holdArriveAt = -1; this._holdEnraged = false;
}





init() {
const ctx = this.ctx;
this._fx = ctx.fx || null; this._squad = ctx.squad || null; this._zombies = ctx.zombies || null;
this._engine = ctx.engine || null; this._render = ctx.render || null; this._events = ctx.events || null;
this._scene = (this._render && this._render.scene) || null;
this._light = (this._render && this._render.lights && this._render.lights.bossCore) || null;
if (this._light) { this._light.intensity = 0; this._light.distance = ANIM.lightDistance; this._light.decay = ANIM.lightDecay; }


const keys = Object.keys(BOSSES.archetypes);
const rigCount = {};
for (let i = 0; i < keys.length; i++) {
const a = resolveArchetype(keys[i]);
if (!a) continue;
this._archetypes[keys[i]] = a;
const need = a.twins ? 2 : 1;
if (!rigCount[a.root] || rigCount[a.root] < need) rigCount[a.root] = need;
}



const roots = Object.keys(rigCount);
for (let i = 0; i < roots.length; i++) {
const root = roots[i];
this._rigs[root] = [];
for (let k = 0; k < rigCount[root]; k++) this._rigQueue.push(root);
}


this._warmKeys = Object.keys(this._archetypes);
this._warmBoot = this._warmKeys.length;


this._units = [this._newUnit(0), this._newUnit(1)];
this._unitCount = 0;

this._initGlobs();
this._initCar();
return this;
}



get initSteps() { return this._rigQueue.length - this._rigQueueAt + this._warmBoot; }



initStep() {
if (this._rigQueueAt < this._rigQueue.length) {
const root = this._rigQueue[this._rigQueueAt++];
const rec = this._buildRigRecord(root);
if (rec) this._rigs[root].push(rec);
} else if (this._warmBoot > 0) {
const key = this._warmKeys[this._warmKeys.length - this._warmBoot];
this._warmBoot--;
this._warmArchetype(key);
}
return this.initSteps;
}









_warmArchetype(key) {
if (this._spawned || this._disposed || !this._archetypes[key]) return;
const ctx = this.ctx, world = ctx.world, light = this._light;
const sEvents = this._events, sEngine = this._engine, sSquad = this._squad, sWeapons = this._weapons, sRender = this._render;
const sFx = this._fx, sZombies = this._zombies, sTroops = this._troops, sLevel = this._level, sHold = this._hold;
const wActive = world ? world.bossActive : false, wX = world ? world.bossX : 0, wZ = world ? world.bossZ : 0;
let lI = 0;
if (light) { lI = light.intensity; WARM_POS.copy(light.position); WARM_COLOR.copy(light.color); }
this._events = null; this._engine = null; this._squad = null; this._weapons = null; this._render = null;
this._fx = null; this._zombies = null; this._troops = null; this._level = null; this._hold = null;
this._warmingRig = true;
try {
WARM_SPEC.archetype = key;
this.spawn(WARM_SPEC);
const dt = WORLD.step;
this.step(dt);
this.step(dt);
this.render(0.5);
this._beginFight();
this.step(dt);
this.render(0.5);
const u = this._units[0];
this.damage(1, 1, u.x, BOSSES.coreY, u.z, false);
this.aimPoint(_dollyLook);
this.intersectsSquad();
} catch (e) {
warnOnce('boss.warm', 'boss warm-up failed: ' + (e && e.message));
} finally {
this.reset();
this._warmingRig = false;
this._events = sEvents; this._engine = sEngine; this._squad = sSquad; this._weapons = sWeapons; this._render = sRender;
this._fx = sFx; this._zombies = sZombies; this._troops = sTroops; this._level = sLevel; this._hold = sHold;
if (world) { world.bossActive = wActive; world.bossX = wX; world.bossZ = wZ; }
if (light) { light.intensity = lI; light.position.copy(WARM_POS); light.color.copy(WARM_COLOR); }
}
}



reset() {
const ctx = this.ctx;
if (this._inIntro) {

if (this._engine && this._engine.lockInput) this._engine.lockInput(false);
if (this._weapons && this._weapons.pauseTimers) this._weapons.pauseTimers(false);
}
for (let i = 0; i < 2; i++) this._releaseUnit(this._units[i]);
this._unitCount = 0;
this._clearGlobs();
this._hideCar();
if (this._shield.up) this._shield.up = false;
this._shield.hits = 0; this._shield.needed = 0; this._shield.pool = 0; this._shield.regenPerSec = 0; this._shield.unit = null; this._shield.everUp = false;
this._shield.upAt = 0; this._shield.tokens = 0; this._introSparkT = -10;
this._spawned = false; this._dead = false; this._inIntro = false; this._mini = false;
this._t = 0; this._fightTime = 0; this._fightAt = 0; this._introAt = 0;
this._maxHpTotal = 0; this._reportedPhase = 0; this._hordeDone = false; this._burstTimer = 0; this._capFrac = 1;
this._valve = false; this._chewAcc = 0; this._hpEmitAcc = 0; this._hpDirty = false;
this._mirrorX = 0; this._mirrorZ = 0; this._mirrorUnit = null;
this._platesOffGoverned = false;
if (!this._warmingRig) this._hold = null;
this._holdArriveAt = -1; this._holdEnraged = false;
if (this._light) this._light.intensity = 0;
if (ctx.world) { ctx.world.bossActive = false; ctx.world.bossX = 0; ctx.world.bossZ = 0; }


if (!this._warmingRig && this._warmKeys !== null) { this._warmCountdown = WARM_AFTER_RESET_STEPS; this._warmAt = 0; }
}

dispose() {
if (this._disposed) return;
this._disposed = true;
this.reset();
const roots = Object.keys(this._rigs);
for (let i = 0; i < roots.length; i++) {
const list = this._rigs[roots[i]];
for (let k = 0; k < list.length; k++) {
const g = list[k].group;
if (g.parent) g.parent.remove(g);
}
}
if (this._globMesh && this._globMesh.parent) this._globMesh.parent.remove(this._globMesh);
if (this._car && this._car.mesh && this._car.mesh.parent) this._car.mesh.parent.remove(this._car.mesh);
for (let i = 0; i < this._ownMats.length; i++) this._ownMats[i].dispose();
for (let i = 0; i < this._ownGeos.length; i++) this._ownGeos[i].dispose();
this._ownMats.length = 0; this._ownGeos.length = 0;
}





_newUnit(idx) {



const u = {
idx, state: U_FREE, hp: 0.5, maxHp: 0.5, phaseIdx: 0, x: 0.5, z: 0.5, vz: 0.5, homeX: 0.5, zOff: 0.5,
targetZ: 0.5, arrived: false, yaw: 0.5, rig: null, cool: 0.5, pendingAttack: null, cycleIdx: 0,
dmgMult: 0.5, hitT: 0.5, deathAt: 0.5, walkPhase: 0.5, gait: 0.5, chewT: 0.5,
atk: { state: A_IDLE, kind: K_SLAM, params: null, timer: 0.5, dur: 0.5, exec: 0.5, ax: 0.5, az: 0.5, radius: 0.5, laneX: 0.5, lane: -1, decal: -1, speed: 0.5, launched: 0, total: 0 },
pose: new Float32Array(POSE_COUNT), cur: new Float32Array(POSE_COUNT),


hcool: 0.5, hwind: -0.5, hwindLen: 0.5, hwindDmg: 0.5, hkind: H_SLAM, htarget: 0, hstag: 0.5, hcyc: 0, hdecal: -1,
hbroken: false, hchewAcc: 0.5, hchewAt: -0.5, hchewSec: -1, hpose: 0.5,
};
u.hp = 0; u.maxHp = 0; u.x = 0; u.z = BOSSES.approachZ; u.vz = 0; u.homeX = 0; u.zOff = 0;
u.targetZ = BOSSES.holdZ[0]; u.yaw = 0; u.cool = 0; u.dmgMult = 1; u.hitT = -10; u.deathAt = 0;
u.walkPhase = 0; u.gait = 0; u.chewT = -10;
u.hcool = 0; u.hwind = -1; u.hwindLen = 0; u.hwindDmg = 0; u.hstag = 0; u.hchewAcc = 0; u.hchewAt = -1; u.hpose = 0;
const a = u.atk; a.timer = 0; a.dur = 0; a.exec = 0; a.ax = 0; a.az = 0; a.radius = 0; a.laneX = 0; a.speed = 0;
return u;
}



_buildRigRecord(root) {
const models = this.ctx.models;
let group = null;
if (models && typeof models.buildBossRig === 'function') {
try { group = models.buildBossRig(root); } catch (e) { group = null; warnOnce('boss.rig.' + root, 'buildBossRig(' + root + ') failed: ' + (e && e.message)); }
}
if (!group) group = this._buildFallbackRig(root);
group.visible = false;
group.name = 'boss.' + root;
if (this._scene) this._scene.add(group);

const parts = new Array(PART_COUNT);
for (let i = 0; i < PART_COUNT; i++) parts[i] = group.getObjectByName(PART_NAMES[i]) || null;
const plates = [], chains = [];
const bodyMats = [];
const srcMats = [];

const glowMats = [], glowSrc = [], glowSac = [];
let coreMat = null;

let glowCols = null, glowColBase = null;
group.traverse((obj) => {
const nm = obj.name || '';
if (obj !== group && /^plates?\d*$/i.test(nm) && (obj.isMesh || obj.isBone)) plates.push(obj);
else if (obj !== group && /^chains?\d*$/i.test(nm)) chains.push(obj);
if (obj.isMesh) {
obj.castShadow = SHADOW_PARTS.indexOf(nm) >= 0;
obj.receiveShadow = false;
const mat = obj.material;
if (!mat || Array.isArray(mat)) return;
if (mat.userData && mat.userData.glowCols && mat.userData.glowBase) {


glowCols = mat.userData.glowCols;
glowColBase = Float32Array.from(mat.userData.glowBase);
return;
}
if (nm !== 'core' && nm !== 'shield' && mat.isMeshStandardMaterial) {

let idx = srcMats.indexOf(mat);
if (idx < 0) {
const clone = mat.clone();
srcMats.push(mat); bodyMats.push(clone); this._ownMats.push(clone);
idx = srcMats.length - 1;
}
obj.material = bodyMats[idx];
} else if (nm === 'core' && mat.color) {
if (!coreMat) { coreMat = mat.clone(); this._ownMats.push(coreMat); }
obj.material = coreMat;
} else if (nm !== 'shield' && mat.isMeshBasicMaterial && mat.color) {




const sac = (nm !== 'eyes' || isSacGlow(obj.geometry)) ? 1 : 0;
let idx = -1;
for (let k = 0; k < glowSrc.length; k++) if (glowSrc[k] === mat && glowSac[k] === sac) { idx = k; break; }
if (idx < 0) {
const clone = mat.clone();
glowSrc.push(mat); glowMats.push(clone); glowSac.push(sac); this._ownMats.push(clone);
idx = glowSrc.length - 1;
}
obj.material = glowMats[idx];
}
}
});
const glowBase = new Float32Array(glowMats.length * 3);
for (let i = 0; i < glowMats.length; i++) { const c = glowMats[i].color; glowBase[i * 3] = c.r; glowBase[i * 3 + 1] = c.g; glowBase[i * 3 + 2] = c.b; }
const coreBase = coreMat ? coreMat.color.clone() : null;

if (plates.length === 0) {
const pg = group.getObjectByName('plates');
if (pg) for (let i = 0; i < pg.children.length; i++) if (pg.children[i].isMesh) plates.push(pg.children[i]);
}
if (plates.length > BOSSES.plates) plates.length = BOSSES.plates;

const rest = new Float32Array(PART_COUNT * 6);
for (let i = 0; i < PART_COUNT; i++) {
const p = parts[i];
if (!p) continue;
rest[i * 6] = p.position.x; rest[i * 6 + 1] = p.position.y; rest[i * 6 + 2] = p.position.z;
rest[i * 6 + 3] = p.rotation.x; rest[i * 6 + 4] = p.rotation.y; rest[i * 6 + 5] = p.rotation.z;
}
const chainRest = new Float32Array(chains.length * 3);
for (let i = 0; i < chains.length; i++) { chainRest[i * 3] = chains[i].rotation.x; chainRest[i * 3 + 1] = chains[i].rotation.y; chainRest[i * 3 + 2] = chains[i].rotation.z; }

const n = plates.length;
const plateParent = new Array(n);
const platePos = new Array(n), plateQuat = new Array(n), plateScale = new Array(n);
for (let i = 0; i < n; i++) {
plateParent[i] = plates[i].parent;
platePos[i] = plates[i].position.clone(); plateQuat[i] = plates[i].quaternion.clone(); plateScale[i] = plates[i].scale.clone();
}
let shieldMat = null;
const shield = parts[P_SHIELD];
if (shield && shield.isMesh && shield.material && !Array.isArray(shield.material)) {
shieldMat = shield.material.clone(); shield.material = shieldMat; this._ownMats.push(shieldMat);
shieldMat.transparent = true;
shield.visible = false;
}
let coreScale = 1;
if (parts[P_CORE]) coreScale = parts[P_CORE].scale.x || 1;

const nested = !!(parts[P_HEAD] && parts[P_TORSO] && parts[P_HEAD].parent !== group);
return {
root, group, parts, plates, chains, rest, chainRest, plateParent, platePos, plateQuat, plateScale,
plateFly: new Float32Array(n * 7), plateDetached: new Uint8Array(n), platesGone: false,
bodyMats, shieldMat, coreScale, nested, inUse: false,
glowMats, glowBase, glowSac: Uint8Array.from(glowSac), coreMat, coreBase, glowCols, glowColBase,
};
}



_buildFallbackRig(root) {
const H = BOSSES.rigHeight / 7;
const g = new Group();
const bodyMat = new MeshStandardMaterial({ color: PALETTE.boss.skin, roughness: PALETTE.material.skin.roughness, metalness: 0 });
const plateMat = new MeshStandardMaterial({ color: PALETTE.boss.plates, roughness: PALETTE.material.metal.roughness, metalness: PALETTE.material.metal.metalness });
const coreMat = new MeshBasicMaterial({ color: PALETTE.boss.core, toneMapped: false });
coreMat.color.multiplyScalar(PALETTE.boss.coreEmissive);
const shieldMat = new MeshBasicMaterial({ color: PALETTE.boss.shield, transparent: true, opacity: 0.28, depthWrite: false });
this._ownMats.push(bodyMat, plateMat, coreMat, shieldMat);
const geo = (gm) => { this._ownGeos.push(gm); return gm; };
const add = (name, gm, mat, x, y, z) => { const m = new Mesh(gm, mat); m.name = name; m.position.set(x * H, y * H, z * H); g.add(m); return m; };
add('torso', geo(new BoxGeometry(2.6 * H, 2.8 * H, 1.6 * H)), bodyMat, 0, 3.6, 0);
add('head', geo(new SphereGeometry(0.8 * H, 14, 10)), bodyMat, 0, 5.6, 0.2);
add('jaw', geo(new BoxGeometry(1.0 * H, 0.4 * H, 0.9 * H).translate(0, -0.2 * H, 0.45 * H)), bodyMat, 0, 5.2, 0.5);
add('armL', geo(new BoxGeometry(0.7 * H, 2.6 * H, 0.7 * H).translate(0, -1.3 * H, 0)), bodyMat, -1.9, 4.7, 0);
add('armR', geo(new BoxGeometry(0.7 * H, 2.6 * H, 0.7 * H).translate(0, -1.3 * H, 0)), bodyMat, 1.9, 4.7, 0);
add('legL', geo(new BoxGeometry(0.8 * H, 2.3 * H, 0.8 * H).translate(0, -1.15 * H, 0)), bodyMat, -0.7, 2.3, 0);
add('legR', geo(new BoxGeometry(0.8 * H, 2.3 * H, 0.8 * H).translate(0, -1.15 * H, 0)), bodyMat, 0.7, 2.3, 0);
add('core', geo(new SphereGeometry(0.45 * H, 12, 10)), coreMat, 0, BOSSES.coreY / H, 0.85);
const plateGeo = geo(new BoxGeometry(1.2 * H, 1.0 * H, 0.15 * H));
for (let i = 0; i < BOSSES.plates; i++) {
const side = i < 2 ? -1 : 1, up = i % 2;
const p = add('plate' + i, plateGeo, plateMat, side * (up ? 0.7 : 1.4), up ? 4.6 : 3.9, up ? 0.85 : 0.3);
p.rotation.y = side * (up ? 0.15 : 0.5);
}
if (root === 'colossus') {
const chainGeo = geo(new CylinderGeometry(0.08 * H, 0.08 * H, 1.6 * H, 6).translate(0, -0.8 * H, 0));
for (let i = 0; i < 3; i++) add('chain' + i, chainGeo, plateMat, (i - 1) * 1.0, 2.4, 0.7);
const sh = add('shield', geo(new SphereGeometry(2.7 * H, 18, 12)), shieldMat, 0, 3.8, 0);
sh.visible = false;
}
return g;
}

_initGlobs() {
const n = GLOB_POOL;
this._glob = {
count: 0, x0: new Float32Array(n), y0: new Float32Array(n), z0: new Float32Array(n), tx: new Float32Array(n), tz: new Float32Array(n),
t0: new Float32Array(n), T: new Float32Array(n), kills: new Float32Array(n), decal: new Int32Array(n), spin: new Float32Array(n),
};
const models = this.ctx.models;
let geo = models && models.geo && models.geo.glob ? models.geo.glob : null;
if (!geo) { geo = new IcosahedronGeometry(ZOMBIES.common.globRadius, 0); this._ownGeos.push(geo); }
this._globGeo = geo;
const mat = new MeshStandardMaterial({ color: PALETTE.zombie.spitter.sacs, emissive: PALETTE.fx.acid, emissiveIntensity: 0.6, roughness: 0.35, metalness: 0 });
this._globMat = mat; this._ownMats.push(mat);
const mesh = new InstancedMesh(geo, mat, n);
mesh.count = 0; mesh.visible = false; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false;
mesh.instanceMatrix.setUsage(DynamicDrawUsage);

const attr = mesh.instanceMatrix;
attr._grRange = { start: 0, count: 0 };
attr.updateRanges.length = 0;
attr.updateRanges.push(attr._grRange);
attr.clearUpdateRanges = keepUpdateRanges;
mesh.name = 'boss.globs';
this._globMesh = mesh;
if (this._scene) this._scene.add(mesh);
}

_initCar() {
const models = this.ctx.models;
const render = this._render;
let geo = models && models.geo && models.geo.car ? models.geo.car : null;
if (!geo) { geo = new BoxGeometry(1.8, 1.2, 4.0); this._ownGeos.push(geo); }
let mat = null;
if (render && render.materials && typeof render.materials.standard === 'function') {
try { mat = render.materials.standard(PALETTE.props.car[0]); } catch (e) { mat = null; }
}
if (!mat) { mat = new MeshStandardMaterial({ color: PALETTE.props.car[0], roughness: PALETTE.material.car.roughness, metalness: PALETTE.material.car.metalness }); this._ownMats.push(mat); }
const mesh = new Mesh(geo, mat);
mesh.name = 'boss.car'; mesh.visible = false; mesh.castShadow = true; mesh.frustumCulled = false;
if (this._scene) this._scene.add(mesh);
this._car = { mesh, state: 0, x0: 0, y0: 0, z0: 0, tx: 0, tz: 0, t0: 0, T: 1, bandHalf: 0, params: null, unit: null, spin: 0, rx: 0, rz: 0 };
}










spawn(spec) {
const ctx = this.ctx;
if (this._spawned) this.reset();

if (!this._warmingRig) {
this._fx = ctx.fx || null; this._squad = ctx.squad || null; this._zombies = ctx.zombies || null;
this._troops = ctx.troops || null; this._weapons = ctx.weapons || null; this._engine = ctx.engine || null;
this._render = ctx.render || null; this._events = ctx.events || null; this._level = ctx.level || null;
}

const arch = this._archetypes[spec.archetype] || this._archetypes.hulk;
if (!this._archetypes[spec.archetype]) warnOnce('boss.arch.' + spec.archetype, 'unknown boss archetype ' + spec.archetype + ', using hulk');
this._arch = arch; this._archKey = spec.archetype in this._archetypes ? spec.archetype : 'hulk';
this._phases = (spec.phases && spec.phases.length) ? spec.phases : arch.phases;
this._twins = !!arch.twins;
this._mini = !!spec.mini;
this._valveAfter = spec.valveAfter > 0 ? spec.valveAfter : 0;
this._chewKills = spec.chew > 0 ? spec.chew : 0;
this._chewRamp = spec.chewRamp > 0 ? spec.chewRamp : 0; this._chewN = 0;
this._enrageExtra = spec.enrageExtra > 0 ? spec.enrageExtra : 0;
this._id = spec.id || ('boss.' + this._archKey);
this._name = arch.name;
this._L = Math.max(1, ((this._level && this._level.level) | 0));
this._platesOffGoverned = this._hasPlatesOffAction(this._phases);


for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const v = spec.minionHp ? spec.minionHp[t] : undefined;
this._minionHp[t] = (typeof v === 'number' && v > 0) ? v : ZOMBIES[t].baseHp;
}
if (!spec.minionHp) warnOnce('boss.minionHp', 'boss.spawn without minionHp — minions use base HP');

const total = Math.max(1, +spec.hp || 1);

this._capFrac = spec.capHp > 0 ? Math.min(1, spec.capHp / total) : 1;
const unitHp = this._twins ? total * (arch.hpSplit || 0.5) : total;
const n = this._twins ? 2 : 1;
while (this.initSteps > 0) this.initStep();
const rigs = this._rigs[arch.root] || this._rigs.hulk;
const hold = this._hold;
const z0 = (typeof spec.z === 'number') ? spec.z : (hold ? HB.spawnZ : BOSSES.approachZ);
const x0 = (typeof spec.x === 'number') ? spec.x : 0;
this._maxHpTotal = 0;
const twinMaxX = WORLD.roadWidth / 2 - BOSSES.radius * 0.5;
const twinX = hold ? HB.twinX : BOSSES.twinOffsetX, twinZ = hold ? HB.twinBack : BOSSES.twinStaggerZ;
for (let u = 0; u < n; u++) {
const unit = this._units[u];
const rig = rigs[Math.min(u, rigs.length - 1)];
unit.state = U_ALIVE; unit.hp = unitHp; unit.maxHp = unitHp; unit.phaseIdx = 0;
unit.homeX = this._twins ? clamp(x0 + (u === 0 ? -twinX : twinX), -twinMaxX, twinMaxX) : x0;
unit.zOff = (this._twins && u === 1) ? -twinZ : 0;
unit.x = unit.homeX; unit.z = z0 + unit.zOff; unit.vz = 0; unit.arrived = false; unit.yaw = 0;
unit.targetZ = (hold ? hold.holdZ : BOSSES.holdZ[0]) + unit.zOff;
unit.cool = FIRST_ATTACK_DELAY; unit.pendingAttack = null; unit.cycleIdx = 0; unit.dmgMult = 1; unit.hitT = -10; unit.deathAt = 0;
unit.walkPhase = 0; unit.gait = 0;

unit.hcool = HB.firstWindup + (this._twins ? u * HB.twinOffset : 0); unit.hwind = -1; unit.hwindDmg = 0; unit.hstag = 0;
unit.hcyc = 0; unit.hdecal = -1; unit.hbroken = false; unit.hchewAcc = 0; unit.hchewAt = -1; unit.hchewSec = -1; unit.hpose = 0;
unit.pose.fill(0); unit.cur.fill(0);
this._resetAttack(unit);
unit.rig = rig; rig.inUse = true;
this._restoreRig(rig);


if (rig.parts[P_ARML] && rig.parts[P_ARML].isMesh) rig.parts[P_ARML].castShadow = !this._twins;
if (rig.parts[P_ARMR] && rig.parts[P_ARMR].isMesh) rig.parts[P_ARMR].castShadow = !this._twins;
if (rig.parts[P_HEAD] && rig.parts[P_HEAD].isMesh) rig.parts[P_HEAD].castShadow = !this._twins;
rig.group.visible = true;
rig.group.position.set(unit.x, 0, unit.z);
rig.group.rotation.set(0, 0, 0);
this._maxHpTotal += unitHp;
}
this._unitCount = n;
this._spawned = true; this._dead = false; this._t = 0; this._fightTime = 0;
this._reportedPhase = 1; this._hordeDone = false; this._burstTimer = 0; this._valve = false; this._chewAcc = 0;
this._hpEmitAcc = 0; this._hpDirty = false;
this._shield.up = false; this._shield.hits = 0; this._shield.needed = arch.shieldHits || 0; this._shield.pool = 0;
this._shield.regenPerSec = arch.shieldRegenPerSec || 0; this._shield.unit = null; this._shield.everUp = false;
this._shield.upAt = 0; this._shield.tokens = 0; this._introSparkT = -10;
this._mirrorUnit = this._units[0]; this._mirrorX = this._units[0].x; this._mirrorZ = this._units[0].z;
if (ctx.world) { ctx.world.bossActive = true; ctx.world.bossX = this._mirrorX; ctx.world.bossZ = this._mirrorZ; }
if (this._light) { this._light.color.copy(_coreColor); this._light.intensity = ANIM.lightIntensity; }


P_SPAWN.id = this._id; P_SPAWN.name = this._name; P_SPAWN.hp = this._maxHpTotal; P_SPAWN.maxHp = this._maxHpTotal;
P_SPAWN.archetype = this._archKey; P_SPAWN.twins = this._twins; P_SPAWN.mini = this._mini; P_SPAWN.hold = !!hold;
this._emit('boss:spawn', P_SPAWN);


const now = theatreNow(ctx.time);
this._introAt = now;
if (hold) {


this._holdArriveAt = -1; this._holdEnraged = false;
P_INTRO.id = this._id; P_INTRO.name = this._name; P_INTRO.duration = 0;
this._emit('boss:intro', P_INTRO);
this._inIntro = true;
this._fightAt = now;
this._beginFight();
} else if (!this._mini) {
const intro = BOSSES.intro;
this._inIntro = true;
this._fightAt = now + intro.fightAfter * 1000;
if (this._engine) {
if (this._engine.lockInput) this._engine.lockInput(true);
if (this._engine.freezeQuality) this._engine.freezeQuality(intro.dollyOut + intro.hold + intro.back);
}
if (this._squad && this._squad.setInvulnerable) this._squad.setInvulnerable(intro.invuln);
if (this._weapons && this._weapons.pauseTimers) this._weapons.pauseTimers(true);
if (this._render && this._render.dollyTo) {
_dollyPos.set(RENDER.dollyPos[0], RENDER.dollyPos[1], RENDER.dollyPos[2]);
this.aimPoint(_dollyLook);
this._render.dollyTo(_dollyPos, _dollyLook, intro.dollyOut, intro.hold, intro.back);
}

for (let u = 0; u < n; u++) { this._units[u].pose[POSE_JAW] = 1; this._units[u].pose[POSE_ARMS] = 0.6; }
P_INTRO.id = this._id; P_INTRO.name = this._name; P_INTRO.duration = intro.fightAfter;
this._emit('boss:intro', P_INTRO);
} else {


P_INTRO.id = this._id; P_INTRO.name = this._name; P_INTRO.duration = 0;
this._emit('boss:intro', P_INTRO);
this._inIntro = true;
this._fightAt = now;
this._beginFight();
}
}

_beginFight() {
if (!this._inIntro) return;
this._inIntro = false;
this._fightTime = 0;
if (!this._mini) {
if (this._engine && this._engine.lockInput) this._engine.lockInput(false);
if (this._weapons && this._weapons.pauseTimers) this._weapons.pauseTimers(false);
}
for (let u = 0; u < this._unitCount; u++) { this._units[u].pose[POSE_JAW] = 0; this._units[u].pose[POSE_ARMS] = 0; }
P_FIGHT.id = this._id;
const h = this._hold;
P_FIGHT.enrageAt = h ? Math.max(0, h.holdZ - HB.spawnZ) / HB.walk + h.enrageS : (this._valveAfter > 0 ? this._valveAfter : BOSSES.valve.after);
this._emit('boss:fight', P_FIGHT);
}


skipIntro() {
if (!this._spawned || !this._inIntro) return;
this._fightAt = theatreNow(this.ctx.time);
if (this._render && this._render.cancelDolly) this._render.cancelDolly();
this._beginFight();
}

_hasPlatesOffAction(phases) {
for (let i = 0; i < phases.length; i++) {
const acts = phases[i].onEnter;
if (!acts) continue;
for (let k = 0; k < acts.length; k++) if (acts[k].platesOff) return true;
}
return false;
}

_emit(name, payload) {
if (this._events) this._events.emit(name, payload);
}






get active() { return this._spawned && !this._dead; }
get hp() {
let s = 0;
for (let u = 0; u < this._unitCount; u++) if (this._units[u].state === U_ALIVE) s += this._units[u].hp;
return s;
}
get maxHp() { return this._maxHpTotal; }

get capHp() { return this._maxHpTotal * this._capFrac; }

get phase() { return this._spawned ? this._reportedPhase : 0; }
get x() { return this._mirrorX; }
get z() { return this._mirrorZ; }
get inIntro() { return this._inIntro; }


hitTestSegment(x0, z0, x1, z1, radius, out) {
SEG_B[0] = x0; SEG_B[1] = z0; SEG_B[2] = x1; SEG_B[3] = z1;
return this.hitTestSeg(SEG_B, radius, out);
}








hitTestSeg(seg, radius, out) {
if (!this._spawned || this._dead) return false;
const x0 = seg[0], z0 = seg[1], x1 = seg[2], z1 = seg[3];
const R = BOSS_R + radius;
const dx = x1 - x0, dz = z1 - z0;
const len2 = dx * dx + dz * dz;
let bestT = 2, bestX = 0;
for (let u = 0; u < this._unitCount; u++) {
const unit = this._units[u];
if (unit.state !== U_ALIVE) continue;
const ux = unit.x, uz = unit.z;
let t = 0;
if (len2 > 1e-12) {
t = ((ux - x0) * dx + (uz - z0) * dz) / len2;
if (t < 0) t = 0; else if (t > 1) t = 1;
}
const px = x0 + dx * t - ux, pz = z0 + dz * t - uz;
if (px * px + pz * pz <= R * R && t < bestT) { bestT = t; bestX = ux; }
}
if (bestT > 1) return false;
const rf = this.ctx.rngShot;
const ry = rf ? rf.next() : 0.5, rx = rf ? rf.next() : 0.5;
let hx = x0 + dx * bestT + (rx * 2 - 1) * HIT_X_SPREAD;
if (hx < bestX - BOSS_R) hx = bestX - BOSS_R; else if (hx > bestX + BOSS_R) hx = bestX + BOSS_R;
out.x = hx; out.z = z0 + dz * bestT; out.y = HIT_Y0 + (HIT_Y1 - HIT_Y0) * ry; out.t = bestT;
return true;
}


aimPoint(out) {
const unit = this._nearestAlive(this.ctx.world ? this.ctx.world.squadX : 0, 0) || this._mirrorUnit || this._units[0];
out.set(unit.x, BOSSES.coreY, unit.z);
return out;
}

intersectsSquad() {
if (!this._spawned || this._dead || !this._squad || !this._squad.intersectsCircle) return false;
for (let u = 0; u < this._unitCount; u++) {
const unit = this._units[u];
if (unit.state === U_ALIVE && this._squad.intersectsCircle(unit.x, unit.z, BOSSES.radius)) return true;
}
return false;
}

_nearestAlive(x, z) {
let best = null, bestD = Infinity;
for (let u = 0; u < this._unitCount; u++) {
const unit = this._units[u];
if (unit.state !== U_ALIVE) continue;
const dx = unit.x - x, dz = unit.z - z;
const d = dx * dx + dz * dz;
if (d < bestD) { bestD = d; best = unit; }
}
return best;
}










damage(amount, weight, x, y, z, crit = false) {
if (!this._spawned || this._dead) return false;
if (this._inIntro) {


if (this._t - this._introSparkT >= INTRO_SPARK_EVERY) {
this._introSparkT = this._t;
if (this._fx && this._fx.emit) this._fx.emit('spark', x, y, z, 1);
}
return false;
}
const sh = this._shield;
if (sh.up) {
if (weight > 0) {

const w = weight < sh.tokens ? weight : sh.tokens;
if (w > 0) {
sh.tokens -= w;
sh.hits += w;
if (sh.hits > sh.needed) sh.hits = sh.needed;
if (!this._tryDropShield()) this._emitShield();
}
}
return false;
}
const unit = this._nearestAlive(x, z);
if (!unit) return false;
const prof = this.ctx.profile;
const mult = (prof && prof.bossDamage) || 1;
let dmg = amount * mult * unit.dmgMult;
if (!(dmg > 0)) return false;
if (dmg > unit.hp) dmg = unit.hp;
unit.hp -= dmg;
if (unit.hwind >= 0) unit.hwindDmg += dmg;
if (this._t - unit.hitT >= FLASH_RETRIGGER) unit.hitT = this._t;
P_HIT.damage = dmg; P_HIT.x = x; P_HIT.y = y; P_HIT.z = z; P_HIT.crit = !!crit;
this._emit('boss:hit', P_HIT);
this._emitHp();
if (unit.hp <= 0) {
unit.hp = 0;
this._killUnit(unit);
return this._dead;
}
this._checkPhase(unit);
return false;
}

_emitHp() {
const hp = this.hp, max = this._maxHpTotal || 1;
const raw = clamp(hp / max, 0, 1);

const chunk = BOSSES.hpChunk;
let frac = Math.ceil(raw / chunk - 1e-6) * chunk;
if (hp <= 0) frac = 0;
P_HP.hp = hp; P_HP.maxHp = max; P_HP.fraction = clamp(frac, 0, 1);
this._emit('boss:hp', P_HP);
this._hpDirty = false;
}

_emitShield() {
const sh = this._shield;
const unit = sh.unit || this._mirrorUnit || this._units[0];
EV_SHIELD.hits = sh.hits; EV_SHIELD.needed = sh.needed; EV_SHIELD.up = sh.up; EV_SHIELD.x = unit.x; EV_SHIELD.z = unit.z;
this._emit('boss:shield', EV_SHIELD);
}


_raiseShield(unit, fraction) {
const sh = this._shield;
if (!(sh.needed > 0)) sh.needed = BOSSES.archetypes.colossus.shieldHits;
sh.up = true; sh.everUp = true; sh.hits = 0; sh.unit = unit;
sh.upAt = this._t; sh.tokens = 0;
sh.pool = (fraction || this._arch.shieldPct || 0) * this._maxHpTotal;
sh.regenPerSec = (this._arch.shieldRegenPerSec || 0) * this._maxHpTotal;
if (unit.rig && unit.rig.parts[P_SHIELD]) unit.rig.parts[P_SHIELD].visible = true;
if (this._light) this._light.color.copy(_shieldColor);
this._emitShield();
}


_tryDropShield() {
const sh = this._shield;
if (!sh.up || sh.hits < sh.needed) return false;
if (this._t - sh.upAt < sh.needed / SHIELD_RATE - 1e-6) return false;
this._dropShield();
return true;
}

_dropShield() {
const sh = this._shield;
if (!sh.up) return;
sh.up = false; sh.hits = sh.needed;
const unit = sh.unit;
if (unit && unit.rig && unit.rig.parts[P_SHIELD]) unit.rig.parts[P_SHIELD].visible = false;
if (this._light) this._light.color.copy(this._reportedPhase >= 3 ? _rageColor : _coreColor);
if (this._fx && this._fx.emit && unit) this._fx.emit('spark', unit.x, BOSSES.coreY, unit.z, JUICE.bursts.flip);
this._emitShield();
sh.unit = null;
}


_checkPhase(unit) {
const idx = phaseIndexFor(this._phases, unit.maxHp > 0 ? unit.hp / unit.maxHp : 0);
while (unit.phaseIdx < idx) this._enterPhase(unit, unit.phaseIdx + 1);
}

_enterPhase(unit, idx) {
unit.phaseIdx = idx;
const phase = this._phases[idx];
const hold = this._hold !== null;
if (!hold) unit.targetZ = BOSSES.holdZ[Math.min(idx, BOSSES.holdZ.length - 1)] + unit.zOff;
unit.cool = Math.min(unit.cool, PHASE_ENTRY_COOL);
unit.pose[POSE_JAW] = 1;

if (idx === 1 && !this._platesOffGoverned) this._detachPlates(unit);

if (idx >= 2 && !this._hordeDone) {
this._hordeDone = true;
this._spawnMinions(unit, 'walker', BOSSES.lastHorde);
if (this._light && !this._shield.up) this._light.color.copy(_rageColor);
}
const acts = phase.onEnter;
if (acts) {
for (let k = 0; k < acts.length; k++) {
const a = acts[k];
if (a.spawn) this._spawnUnits(unit, a.spawn);
else if (a.attack) { if (!hold) unit.pendingAttack = a; }
else if (typeof a.shield === 'number') this._raiseShield(unit, a.shield);
else if (a.platesOff) { unit.dmgMult = a.damageMult || 1; this._detachPlates(unit); }
}
}
const phaseNo = idx + 1;
if (phaseNo > this._reportedPhase) {
this._reportedPhase = phaseNo;
P_PHASE.phase = phaseNo; P_PHASE.fraction = clamp(unit.hp / (unit.maxHp || 1), 0, 1);
this._emit('boss:phase', P_PHASE);
}
}


_spawnUnits(unit, counts) {
if (this._hold !== null) { for (let i = 0; i < TYPES.length; i++) this._holdBurst(unit, TYPES[i], counts[TYPES[i]] | 0); return; }
if (!this._zombies || !this._zombies.spawnWave) return;
for (let i = 0; i < TYPES.length; i++) WAVE.units[TYPES[i]] = counts[TYPES[i]] | 0;
WAVE.x = unit.x;
WAVE.z = Math.max(WORLD.spawnZ, unit.z - MINION_BEHIND_M);
WAVE.spread = 0;
this._zombies.spawnWave(WAVE, this._minionHp);
}

_spawnMinions(unit, type, count) {
if (this._hold !== null) { this._holdBurst(unit, type, count); return; }
if (!this._zombies || !this._zombies.spawnWave) return;
for (let i = 0; i < TYPES.length; i++) WAVE.units[TYPES[i]] = 0;
WAVE.units[type] = count | 0;
WAVE.x = unit.x;
WAVE.z = Math.max(WORLD.spawnZ, unit.z - MINION_BEHIND_M);
WAVE.spread = 0;
this._zombies.spawnWave(WAVE, this._minionHp);
}


_killUnit(unit) {
if (unit.state !== U_ALIVE) return;
unit.state = U_DYING;
unit.deathAt = theatreNow(this.ctx.time);
unit.vz = 0;
this._cancelAttack(unit);
unit.pose[POSE_JAW] = 1; unit.pose[POSE_ARMS] = 0.3;
if (this._shield.up && this._shield.unit === unit) this._dropShield();
let anyAlive = false;
for (let u = 0; u < this._unitCount; u++) if (this._units[u].state === U_ALIVE) anyAlive = true;
if (!anyAlive) this._die(unit);
else if (this._mirrorUnit === unit) this._mirrorUnit = this._nearestAlive(unit.x, unit.z);
}



_die(unit) {
this._dead = true;
this._inIntro = false;
if (this._shield.up) this._dropShield();
this._clearGlobs();
if (this.ctx.world) this.ctx.world.bossActive = false;
if (this._fx && this._fx.slowmo) this._fx.slowmo(BOSSES.death.slowmo, BOSSES.death.slowmoTime);
if (this._fx && this._fx.addTrauma) this._fx.addTrauma(JUICE.trauma.bossDeath);
P_DEAD.id = this._id; P_DEAD.x = unit.x; P_DEAD.z = unit.z;
this._emit('boss:dead', P_DEAD);
P_COIN.amount = ECONOMY.bossCoins(this._L); P_COIN.x = unit.x; P_COIN.y = BOSSES.coreY; P_COIN.z = unit.z; P_COIN.source = 'boss';
this._emit('coin:pickup', P_COIN);
this._emitHp();
}





_restoreRig(rig) {
const parts = rig.parts, rest = rig.rest;
for (let i = 0; i < PART_COUNT; i++) {
const p = parts[i];
if (!p) continue;
p.position.set(rest[i * 6], rest[i * 6 + 1], rest[i * 6 + 2]);
p.rotation.set(rest[i * 6 + 3], rest[i * 6 + 4], rest[i * 6 + 5]);
}
for (let i = 0; i < rig.chains.length; i++) rig.chains[i].rotation.set(rig.chainRest[i * 3], rig.chainRest[i * 3 + 1], rig.chainRest[i * 3 + 2]);
if (parts[P_CORE]) parts[P_CORE].scale.setScalar(rig.coreScale);
if (parts[P_SHIELD]) { parts[P_SHIELD].visible = false; parts[P_SHIELD].scale.setScalar(1); }
for (let i = 0; i < rig.plates.length; i++) {
const plate = rig.plates[i];
if (rig.plateDetached[i]) {
rig.plateParent[i].attach(plate);
rig.plateDetached[i] = 0;
}
plate.position.copy(rig.platePos[i]); plate.quaternion.copy(rig.plateQuat[i]); plate.scale.copy(rig.plateScale[i]);
plate.visible = true;
}
rig.platesGone = false;
for (let i = 0; i < rig.bodyMats.length; i++) { rig.bodyMats[i].emissive.setRGB(0, 0, 0); rig.bodyMats[i].emissiveIntensity = 1; }
for (let i = 0; i < rig.glowMats.length; i++) rig.glowMats[i].color.setRGB(rig.glowBase[i * 3], rig.glowBase[i * 3 + 1], rig.glowBase[i * 3 + 2]);
if (rig.coreMat && rig.coreBase) rig.coreMat.color.copy(rig.coreBase);
if (rig.glowCols !== null) {
const gc = rig.glowCols, cb = rig.glowColBase;
for (let i = 0; i < gc.length; i++) gc[i].set(cb[i * 3], cb[i * 3 + 1], cb[i * 3 + 2]);
}
rig.group.position.y = 0;
rig.group.rotation.set(0, 0, 0);
}

_releaseUnit(unit) {
if (unit.state === U_FREE) return;
this._cancelAttack(unit);
const rig = unit.rig;
if (rig) { this._restoreRig(rig); rig.group.visible = false; rig.inUse = false; }
unit.rig = null; unit.state = U_FREE; unit.hp = 0; unit.maxHp = 0; unit.pendingAttack = null;
}


_detachPlates(unit) {
const rig = unit.rig;
if (!rig || rig.platesGone || !this._scene) return;
rig.platesGone = true;
const n = rig.plates.length;
const rngFx = this.ctx.rngFx;
for (let i = 0; i < n; i++) {
const plate = rig.plates[i];
if (rig.plateDetached[i] || !plate.visible) continue;
plate.getWorldPosition(_v);
this._scene.attach(plate);
rig.plateDetached[i] = 1;
let dx = _v.x - unit.x, dz = _v.z - unit.z;
const d = Math.sqrt(dx * dx + dz * dz) || 1;
dx /= d; dz /= d;
const j = rngFx ? rngFx.range(0.8, 1.2) : 1;
const f = rig.plateFly, o = i * 7;
f[o] = 0;
f[o + 1] = dx * PLATE_SPEED * j; f[o + 2] = PLATE_UP * j; f[o + 3] = dz * PLATE_SPEED * j + (this.ctx.world ? this.ctx.world.roadSpeed : 0);
f[o + 4] = (rngFx ? rngFx.range(-1, 1) : 1) * PLATE_SPIN; f[o + 5] = (rngFx ? rngFx.range(-1, 1) : 0.5) * PLATE_SPIN; f[o + 6] = 0;
if (this._fx && this._fx.emit) this._fx.emit('spark', _v.x, _v.y, _v.z, PLATE_SPARKS);
}
}





step(dt) {
const ctx = this.ctx;
const world = ctx.world;
if (!this._spawned) {
if (world) world.bossActive = false;

if (this._warmCountdown >= 0) {
if (this._warmCountdown > 0) this._warmCountdown--;
else if (this._warmAt < this._warmKeys.length) this._warmArchetype(this._warmKeys[this._warmAt++]);
else this._warmCountdown = -1;
}
return;
}
this._t += dt;
if (this._hold !== null) { this._holdStep(dt); return; }
if (this._inIntro && theatreNow(ctx.time) >= this._fightAt) this._beginFight();
const fighting = !this._inIntro && !this._dead;
const roadSpeed = world ? world.roadSpeed : 0;

if (fighting) {
this._fightTime += dt;
if (!this._valve && this._fightTime >= (this._valveAfter > 0 ? this._valveAfter : BOSSES.valve.after)) {
this._valve = true;
if (this._valveAfter > 0) {
P_ENRAGE.id = this._id; P_ENRAGE.after = this._valveAfter; P_ENRAGE.extra = this._enrageExtra;
this._emit('boss:enrage', P_ENRAGE);
}
}

if (this._reportedPhase <= 1) {
this._burstTimer += dt;
if (this._burstTimer >= BOSSES.minionBurst.every) {
this._burstTimer -= BOSSES.minionBurst.every;
this._spawnMinions(this._mirrorUnit || this._units[0], 'walker', BOSSES.minionBurst.count);
}
}

const sh = this._shield;
if (sh.up) {
sh.tokens += SHIELD_RATE * dt;
if (sh.tokens > SHIELD_BURST) sh.tokens = SHIELD_BURST;
this._tryDropShield();
}
if (sh.up && sh.pool > 0 && sh.unit && sh.unit.state === U_ALIVE) {
let heal = sh.regenPerSec * dt;
if (heal > sh.pool) heal = sh.pool;
const room = sh.unit.maxHp - sh.unit.hp;
if (heal > room) heal = room;
if (heal > 0) { sh.unit.hp += heal; sh.pool -= heal; this._hpDirty = true; }
}
}

for (let u = 0; u < this._unitCount; u++) {
const unit = this._units[u];
if (unit.state === U_ALIVE) {
this._moveUnit(unit, dt, roadSpeed);
if (fighting) this._attackStep(unit, dt);
} else if (unit.state === U_DYING) {
unit.z += roadSpeed * dt;
}
}
if (fighting && this._valve) this._valveStep(dt);
this._globStep(dt);
this._carStep(dt, roadSpeed);

if (this._hpDirty) {
this._hpEmitAcc += dt;
if (this._hpEmitAcc >= 1 / HP_EMIT_HZ) { this._hpEmitAcc = 0; this._emitHp(); }
}


const near = this._nearestAlive(world ? world.squadX : 0, 0);
if (near) { this._mirrorUnit = near; this._mirrorX = near.x; this._mirrorZ = near.z; }
if (world) { world.bossActive = this._spawned && !this._dead; world.bossX = this._mirrorX; world.bossZ = this._mirrorZ; }
}




_moveUnit(unit, dt, roadSpeed) {
const atk = unit.atk;
const target = this._valve ? BOSSES.valve.z : unit.targetZ;
let vz;
if (atk.state === A_EXECUTE && (atk.kind === K_CHARGE || atk.kind === K_LANE)) {
vz = atk.speed;
if (unit.z + vz * dt > CHARGE_STOP_Z) vz = Math.max(0, (CHARGE_STOP_Z - unit.z) / dt);
unit.x = lerpExp(unit.x, atk.laneX, ANIM.chargeXRate, dt);
} else {
vz = clamp((target - unit.z) * HOLD_GAIN, -RETREAT_SPEED, roadSpeed + APPROACH_SPEED);
unit.x = lerpExp(unit.x, unit.homeX, ANIM.homeXRate, dt);
}
unit.z += vz * dt;
unit.vz = vz;
unit.arrived = Math.abs(target - unit.z) <= ARRIVE_M;


const rel = Math.abs(vz - roadSpeed);
unit.gait = lerpExp(unit.gait, clamp(rel / GAIT_REF_MS, 0, 1.5), ANIM.gaitRate, dt);
unit.walkPhase += Math.min(rel, GAIT_REF_MS * 1.5) * ANIM.walkHzPerMs * Math.PI * 2 * dt;

const squad = this._squad;
const sx = squad ? squad.x : (this.ctx.world ? this.ctx.world.squadX : 0);
const sz = squad ? squad.centerZ : 0;
const yawT = Math.atan2(sx - unit.x, sz - unit.z);
unit.yaw = lerpExp(unit.yaw, yawT, ANIM.yawRate, dt);
}




_attackStep(unit, dt) {
const atk = unit.atk;
if (!this._valve) unit.cool -= dt;
switch (atk.state) {
case A_IDLE: {
if (this._valve) return;
if (unit.pendingAttack) {
const a = unit.pendingAttack;
unit.pendingAttack = null;
this._startAttack(unit, a.attack, a);
return;
}
if (unit.cool <= 0 && unit.z >= -ATTACK_RANGE_M) {
const phase = this._phases[unit.phaseIdx];
let kind = phase.attack, params = phase;
if (kind === K_CYCLE) {
const cyc = this._arch.cycle;
if (cyc && cyc.length) {
kind = cyc[unit.cycleIdx % cyc.length];
unit.cycleIdx++;
params = this._arch[kind] || phase;
} else kind = K_SLAM;
}
unit.cool = phase.interval || BOSSES.archetypes.hulk.phases[0].interval;
this._startAttack(unit, kind, params);
}
break;
}
case A_TELEGRAPH: {
atk.timer += dt;
if (atk.decal >= 0 && this._fx && this._fx.decalProgress) this._fx.decalProgress(atk.decal, clamp(atk.timer / atk.dur, 0, 1));
if (atk.timer >= atk.dur) this._telegraphDone(unit);
break;
}
case A_EXECUTE: {
atk.timer += dt;
if (atk.kind === K_CHARGE || atk.kind === K_LANE) {
if (atk.timer >= atk.exec) this._resolveCharge(unit);
} else if (atk.kind === K_RAIN) {

while (atk.launched < atk.total && atk.timer >= atk.launched * atk.exec / atk.total) {
this._launchRainGlob(unit, atk.params);
atk.launched++;
}
if (atk.launched >= atk.total) { atk.state = A_RECOVER; atk.timer = 0; unit.pose[POSE_JAW] = 0; }
}
break;
}
case A_RECOVER: {
atk.timer += dt;
if (atk.timer >= RECOVER_SECONDS) {
atk.state = A_IDLE; atk.timer = 0;
unit.pose[POSE_ARMS] = 0; unit.pose[POSE_LEAN] = 0; unit.pose[POSE_CROUCH] = 0; unit.pose[POSE_STOMP] = 0; unit.pose[POSE_JAW] = 0;
}
break;
}
default: break;
}
}


_startAttack(unit, kind, params) {
const atk = unit.atk;
const squad = this._squad, world = this.ctx.world;
const cx = squad ? squad.x : (world ? world.squadX : 0);


const cz = TARGET_Z;
atk.kind = kind; atk.params = params; atk.timer = 0; atk.launched = 0; atk.lane = -1; atk.decal = -1; atk.exec = 0; atk.total = 0;
const hulkSlam = BOSSES.archetypes.hulk.phases[0];
switch (kind) {
case K_SLAM: {
atk.ax = cx; atk.az = cz;
atk.radius = params.radius || hulkSlam.radius;
atk.dur = params.telegraph || hulkSlam.telegraph;
atk.decal = this._decal('ring', atk.ax, atk.az, atk.radius * 2, atk.dur, PALETTE.boss.rage, true);
unit.pose[POSE_ARMS] = 1; unit.pose[POSE_CROUCH] = 0;
atk.state = A_TELEGRAPH;
this._emitAttack(kind, atk.ax, atk.az, atk.radius, atk.dur, -1);
break;
}
case K_STOMP: {
atk.ax = unit.x; atk.az = unit.z; atk.radius = STOMP_RADIUS;
atk.dur = params.telegraph || BOSSES.archetypes.juggernaut.phases[0].telegraph;
atk.decal = this._decal('ring', atk.ax, atk.az, atk.radius * 2, atk.dur, PALETTE.boss.rage);
unit.pose[POSE_STOMP] = 1;
atk.state = A_TELEGRAPH;
this._emitAttack(kind, atk.ax, atk.az, atk.radius, atk.dur, -1);
break;
}
case K_CHARGE:
case K_LANE: {
const width = params.width || BOSSES.archetypes.hulk.phases[1].onEnter[0].width;
const half = width / 2;
if (kind === K_LANE) {
const pair = WORLD.laneCenters.pair;
atk.laneX = cx < 0 ? pair[0] : pair[1];
} else {
atk.laneX = clamp(cx, -(WORLD.roadWidth / 2 - half), WORLD.roadWidth / 2 - half);
}
atk.lane = atk.laneX < 0 ? 0 : 1;
atk.radius = half;
atk.speed = params.speed || CHARGE_SPEED;
atk.exec = params.duration || CHARGE_DURATION;
atk.dur = params.telegraph || BOSSES.archetypes.hulk.phases[1].onEnter[0].telegraph;
atk.ax = atk.laneX; atk.az = (unit.z + cz) / 2;
atk.decal = this._decal('lane', atk.laneX, atk.az, width, atk.dur + atk.exec, PALETTE.boss.rage, true);
unit.pose[POSE_LEAN] = 1; unit.pose[POSE_CROUCH] = 1;
atk.state = A_TELEGRAPH;
this._emitAttack(kind, atk.laneX, unit.z, half, atk.dur, atk.lane);
break;
}
case K_CAR: {
const band = params.band || BOSSES.archetypes.juggernaut.phases[1].onEnter[0].band;
atk.ax = cx; atk.az = cz; atk.radius = band / 2;
atk.dur = params.telegraph || BOSSES.archetypes.juggernaut.phases[1].onEnter[0].telegraph;
atk.decal = this._decal('xband', atk.ax, atk.az, band, atk.dur, PALETTE.boss.rage, true);
this._throwCar(unit, atk.ax, atk.az, atk.dur);
unit.pose[POSE_ARMS] = 1;
atk.state = A_TELEGRAPH;
this._emitAttack(kind, atk.ax, atk.az, atk.radius, atk.dur, -1);
break;
}
case K_SPIT3: {
const kills = this._spitKills(params);
const preview = params.preview || ZOMBIES.spitter.spit.preview;
const rng = this.ctx.rng;
const dz = cz - unit.z, dx = cx - unit.x;
const T = Math.max(preview, Math.sqrt(dx * dx + dz * dz) / ZOMBIES.spitter.spit.speed);
for (let i = -1; i <= 1; i++) {
const jx = rng ? rng.range(-SPIT_JITTER, SPIT_JITTER) : 0, jz = rng ? rng.range(-SPIT_JITTER, SPIT_JITTER) : 0;
this._launchGlob(unit, clamp(cx + i * SPIT3_SPREAD + jx, -WORLD.roadWidth / 2, WORLD.roadWidth / 2), cz + jz, kills, T);
}
atk.ax = cx; atk.az = cz; atk.radius = ZOMBIES.spitter.spit.splash; atk.dur = T;
unit.pose[POSE_JAW] = 1;
atk.state = A_RECOVER;
this._emitAttack(kind, cx, cz, atk.radius, T, -1);
break;
}
case K_RAIN: {
atk.total = params.splashes || BOSSES.archetypes.spitterQueen.phases[1].onEnter[0].splashes;
atk.exec = params.duration || BOSSES.archetypes.spitterQueen.phases[1].onEnter[0].duration;
atk.ax = cx; atk.az = cz; atk.radius = RAIN_HALF_X; atk.dur = atk.exec;
unit.pose[POSE_JAW] = 1; unit.pose[POSE_ARMS] = 0.7;
atk.state = A_EXECUTE;
this._emitAttack(kind, cx, cz, RAIN_HALF_X, atk.exec, -1);
break;
}
default: {
warnOnce('boss.attack.' + kind, 'unknown boss attack kind ' + kind);
atk.state = A_IDLE;
break;
}
}
}

_emitAttack(kind, x, z, radius, delay, lane) {
P_ATTACK.kind = kind; P_ATTACK.x = x; P_ATTACK.z = z; P_ATTACK.radius = radius; P_ATTACK.delay = delay; P_ATTACK.lane = lane;
this._emit('boss:attack', P_ATTACK);
}


_telegraphDone(unit) {
const atk = unit.atk;
const squad = this._squad;
const cx = squad ? squad.x : (this.ctx.world ? this.ctx.world.squadX : 0);
switch (atk.kind) {
case K_SLAM: {
this._removeDecal(atk);
if (Math.abs(cx - atk.ax) <= atk.radius) {
this._applyKills(unit, this._killsFor(atk.params), K_SLAM, atk.ax, atk.az, atk.radius);
}
this._impactJuice(atk.ax, atk.az, JUICE.bursts.splat);
unit.pose[POSE_ARMS] = 0; unit.pose[POSE_CROUCH] = 1;
atk.state = A_RECOVER; atk.timer = 0;
break;
}
case K_STOMP: {
this._removeDecal(atk);

this._applyKills(unit, this._killsFor(atk.params), K_STOMP, unit.x, unit.z, atk.radius);
this._impactJuice(unit.x, unit.z, JUICE.bursts.rocket);
unit.pose[POSE_STOMP] = 0; unit.pose[POSE_CROUCH] = 1;
atk.state = A_RECOVER; atk.timer = 0;
break;
}
case K_CHARGE:
case K_LANE: {
atk.state = A_EXECUTE; atk.timer = 0;
unit.pose[POSE_LEAN] = 1; unit.pose[POSE_CROUCH] = 0; unit.pose[POSE_JAW] = 1;
break;
}
case K_CAR: {
this._removeDecal(atk);
this._landCar();
if (Math.abs(cx - atk.ax) <= atk.radius) {
this._applyKills(unit, this._killsFor(atk.params), K_CAR, atk.ax, atk.az, atk.radius);
}
this._impactJuice(atk.ax, atk.az, JUICE.bursts.rocket);
unit.pose[POSE_ARMS] = 0;
atk.state = A_RECOVER; atk.timer = 0;
break;
}
default: { atk.state = A_RECOVER; atk.timer = 0; break; }
}
}

_resolveCharge(unit) {
const atk = unit.atk;
const squad = this._squad;
const cx = squad ? squad.x : (this.ctx.world ? this.ctx.world.squadX : 0);
this._removeDecal(atk);
if (Math.abs(cx - atk.laneX) <= atk.radius) {
this._applyKills(unit, this._killsFor(atk.params), atk.kind, atk.laneX, unit.z, atk.radius);
}
this._impactJuice(unit.x, unit.z, JUICE.bursts.splat);
unit.pose[POSE_LEAN] = 0; unit.pose[POSE_JAW] = 0; unit.pose[POSE_CROUCH] = 0;
unit.arrived = false;
atk.state = A_RECOVER; atk.timer = 0;
}



_killsFor(params) {
const C = this._squad ? this._squad.count : (this.ctx.world ? this.ctx.world.squadCount : 0);
const pct = params.killsPct || (!this._mini && params.campaignKillsPct) || 0;
let k = pct ? Math.max(params.min | 0, Math.round(pct * C)) : (params.kills | 0);
k += Math.floor(this._L * (params.killsPerLevel || 0));
return k;
}


_spitKills(params) {
const base = (params.kills != null) ? params.kills : ZOMBIES.spitter.spit.kills;
const from = (params.kills2FromLevel != null) ? params.kills2FromLevel : ZOMBIES.spitter.spit.kills2FromLevel;
const k = this._L >= from ? base + 1 : base;
const pct = this._mini ? 0 : params.campaignKillsPct;
if (!(pct > 0)) return k;
const C = this._squad ? this._squad.count : 0;
return Math.max(k, Math.round(pct * C));
}



_applyKills(unit, n, kind, x, z, radius) {
if (!(n > 0)) return 0;
const hd = this.ctx.hard;
if (hd && kind !== K_STOMP && kind !== K_CHEW) n = Math.round(n * hd.kill);
let remaining = n;
const troops = this._troops;
if (troops && troops.apcAbsorb) {
const hits = (!troops.apcIntersects || troops.apcIntersects(x, z, radius)) ? troops.apcAbsorb(n) | 0 : 0;
remaining -= hits;
}
const squad = this._squad;
if (remaining > 0 && squad && squad.removeSoldiers && !squad.invulnerable) {
squad.removeSoldiers(remaining, REASON_OF[kind] || 'slam', x, z);
return remaining;
}
return 0;
}

_impactJuice(x, z, dust) {
const fx = this._fx;
if (!fx) return;
if (fx.addTrauma) fx.addTrauma(JUICE.trauma.bossSlam);
if (fx.emit) fx.emit('dust', x, 0.1, z, dust);
}






_decal(kind, x, z, size, seconds, color, onTop) {
const fx = this._fx;
if (!fx || !fx.decal) return -1;
const id = fx.decal(kind, x, z, size, seconds, color, onTop === true);
return (typeof id === 'number') ? id : -1;
}

_removeDecal(atk) {
if (atk.decal >= 0 && this._fx && this._fx.removeDecal) this._fx.removeDecal(atk.decal);
atk.decal = -1;
}

_resetAttack(unit) {
const atk = unit.atk;
atk.state = A_IDLE; atk.timer = 0; atk.dur = 0; atk.exec = 0; atk.decal = -1; atk.launched = 0; atk.total = 0; atk.params = null; atk.lane = -1;
}

_cancelAttack(unit) {
const atk = unit.atk;
this._removeDecal(atk);
if (unit.hdecal >= 0 && this._fx && this._fx.removeDecal) this._fx.removeDecal(unit.hdecal);
unit.hdecal = -1; unit.hwind = -1;
if (this._car && this._car.state === 1 && this._car.unit === unit) this._hideCar();
this._resetAttack(unit);
unit.pose[POSE_ARMS] = 0; unit.pose[POSE_LEAN] = 0; unit.pose[POSE_STOMP] = 0; unit.pose[POSE_CROUCH] = 0;
}



_valveStep(dt) {
const unit = this._mirrorUnit && this._mirrorUnit.state === U_ALIVE ? this._mirrorUnit : this._nearestAlive(0, 0);
if (!unit) return;
if (unit.z < BOSSES.valve.z - ARRIVE_M * 0.5) return;
this._chewAcc += dt;
if (this._chewAcc >= 1) {
this._chewAcc -= 1;
this._chew(unit);
}
}

_chew(unit) {
unit.chewT = this._t;
this._emitAttack(K_CHEW, unit.x, unit.z, 0, 0, -1);
const ramp = this._chewKills > 0 ? 1 + (this._chewRamp || 0) * (this._chewN++ | 0) : 1;
this._applyKills(unit, this._chewKills > 0 ? Math.round(this._chewKills * ramp) : BOSSES.valve.perSec, K_CHEW, unit.x, unit.z, BOSSES.radius);
if (this._fx && this._fx.vignette) this._fx.vignette(PALETTE.flash.red, JUICE.flashes.chewVignette);
}



_launchGlob(unit, tx, tz, kills, T) {
const g = this._glob;
if (g.count >= GLOB_POOL) {
const dbg = this.ctx.debug;
if (dbg && dbg.enabled && dbg.dropped) dbg.dropped['boss.globs'] = (dbg.dropped['boss.globs'] | 0) + 1;
return;
}
const i = g.count++;

const rig = unit.rig;
const mouth = rig ? (rig.parts[P_JAW] || rig.parts[P_HEAD]) : null;
if (mouth) {
mouth.getWorldPosition(_v);
g.x0[i] = _v.x; g.y0[i] = _v.y; g.z0[i] = _v.z;
} else {
g.x0[i] = unit.x; g.y0[i] = GLOB_MOUTH_Y; g.z0[i] = unit.z;
}
g.tx[i] = tx; g.tz[i] = tz; g.t0[i] = this._t; g.T[i] = T; g.kills[i] = kills;
g.spin[i] = this.ctx.rngFx ? this.ctx.rngFx.range(-6, 6) : 3;
g.decal[i] = this._decal('arc', tx, tz, ZOMBIES.spitter.spit.splash * 2, T, PALETTE.fx.acid, true);
}

_launchRainGlob(unit, params) {
const rng = this.ctx.rng;
const tx = rng ? rng.range(-RAIN_HALF_X, RAIN_HALF_X) : 0;
const tz = TARGET_Z + (rng ? rng.range(RAIN_Z_BACK, RAIN_Z_FWD) : 0);
const dx = tx - unit.x, dz = tz - unit.z;
const preview = ZOMBIES.spitter.spit.preview;
const T = Math.max(preview, Math.sqrt(dx * dx + dz * dz) / ZOMBIES.spitter.spit.speed);
this._launchGlob(unit, tx, tz, this._spitKills(params), T);
}

_globStep(dt) {
const g = this._glob;
const fx = this._fx;
for (let i = 0; i < g.count; i++) {
const s = (this._t - g.t0[i]) / g.T[i];
if (s >= 1) {
this._globImpact(i);
this._globFree(i);
i--;
} else if (g.decal[i] >= 0 && fx && fx.decalProgress) {
fx.decalProgress(g.decal[i], s);
}
}
}




_globImpact(i) {
const g = this._glob;
const x = g.tx[i], z = g.tz[i];
const splash = ZOMBIES.spitter.spit.splash;
const squad = this._squad;
let applied = 0;
if (squad) {
const world = this.ctx.world;
const hw = (typeof squad.halfWidth === 'number') ? squad.halfWidth : (world ? world.squadHalfWidth : 0);
if (Math.abs(squad.x - x) <= hw + splash * 0.5) {
applied = this._applyKills(this._mirrorUnit || this._units[0], g.kills[i], K_SPIT3, x, z, splash);
}
}
P_SPIT.x = x; P_SPIT.z = z; P_SPIT.radius = splash; P_SPIT.kills = applied;
this._emit('spit:impact', P_SPIT);
}

_globFree(i) {
const g = this._glob;
if (g.decal[i] >= 0 && this._fx && this._fx.removeDecal) this._fx.removeDecal(g.decal[i]);
const last = g.count - 1;
if (i !== last) {
g.x0[i] = g.x0[last]; g.y0[i] = g.y0[last]; g.z0[i] = g.z0[last]; g.tx[i] = g.tx[last]; g.tz[i] = g.tz[last];
g.t0[i] = g.t0[last]; g.T[i] = g.T[last]; g.kills[i] = g.kills[last]; g.decal[i] = g.decal[last]; g.spin[i] = g.spin[last];
}
g.count = last;
if (this._globMesh) this._globMesh.count = last;
}

_clearGlobs() {
const g = this._glob;
if (!g) return;
for (let i = 0; i < g.count; i++) if (g.decal[i] >= 0 && this._fx && this._fx.removeDecal) this._fx.removeDecal(g.decal[i]);
g.count = 0;
if (this._globMesh) { this._globMesh.count = 0; this._globMesh.visible = false; }
}



_throwCar(unit, tx, tz, T) {
const car = this._car;
if (!car) return;
car.state = 1; car.unit = unit;
car.x0 = unit.x; car.y0 = CAR_LAUNCH_Y; car.z0 = unit.z; car.tx = tx; car.tz = tz; car.t0 = this._t; car.T = T;
car.spin = this.ctx.rngFx ? this.ctx.rngFx.range(0.6, 1.0) * CAR_SPIN : CAR_SPIN;
car.rx = 0; car.rz = 0;
car.mesh.visible = true;
car.mesh.position.set(car.x0, car.y0, car.z0);
}

_landCar() {
const car = this._car;
if (!car || car.state !== 1) return;
car.state = 2;
car.mesh.position.set(car.tx, CAR_REST_Y, car.tz);
car.rx = 0; car.rz = (this.ctx.rngFx ? this.ctx.rngFx.range(-0.3, 0.3) : 0.2);
}

_carStep(dt, roadSpeed) {
const car = this._car;
if (!car || car.state === 0) return;
if (car.state === 1) {
car.rx += car.spin * dt;
} else {
car.mesh.position.z += roadSpeed * dt;
const w = this.ctx.world;
if (car.mesh.position.z > (w && w.despawnZ > 0 ? w.despawnZ : WORLD.despawnZ)) this._hideCar();
}
}

_hideCar() {
const car = this._car;
if (!car) return;
car.state = 0; car.unit = null;
car.mesh.visible = false;
}

















setHoldMode(o) { this._hold = o || null; }


get holdMode() { return this._hold !== null; }


get shieldUp() { return this._shield.up; }


get holdEnraged() { return this._holdEnraged; }


holdWindup(u) { const unit = this._units[u]; return unit && unit.state === U_ALIVE && unit.hwind >= 0 ? unit.hwind : -1; }


unitAlive(u) { return u < this._unitCount && this._units[u].state === U_ALIVE; }
unitX(u) { return this._units[u].x; }
unitZ(u) { return this._units[u].z; }
unitHp(u) { return this._units[u].hp; }


_holdStep(dt) {
const world = this.ctx.world, h = this._hold;
if (!this._dead) {
this._fightTime += dt;
const sh = this._shield;
if (sh.up) {
sh.tokens += SHIELD_RATE * dt;
if (sh.tokens > SHIELD_BURST) sh.tokens = SHIELD_BURST;
this._tryDropShield();
}
if (sh.up && sh.pool > 0 && sh.unit && sh.unit.state === U_ALIVE) {
let heal = sh.regenPerSec * dt;
if (heal > sh.pool) heal = sh.pool;
const room = sh.unit.maxHp - sh.unit.hp;
if (heal > room) heal = room;
if (heal > 0) { sh.unit.hp += heal; sh.pool -= heal; this._hpDirty = true; }
}
for (let u = 0; u < this._unitCount; u++) if (this._units[u].state === U_ALIVE) this._holdUnit(this._units[u], dt, h);
if (this._holdArriveAt >= 0 && !this._holdEnraged && this._t - this._holdArriveAt >= h.enrageS) this._holdEnrage(h);
}
this._globStep(dt);
if (this._hpDirty) {
this._hpEmitAcc += dt;
if (this._hpEmitAcc >= 1 / HP_EMIT_HZ) { this._hpEmitAcc = 0; this._emitHp(); }
}
const near = this._nearestAlive(0, 0);
if (near) { this._mirrorUnit = near; this._mirrorX = near.x; this._mirrorZ = near.z; }
if (world) { world.bossActive = this._spawned && !this._dead; world.bossX = this._mirrorX; world.bossZ = this._mirrorZ; }
}


_holdUnit(unit, dt, h) {
const z0 = unit.z;
if (this._holdEnraged) {
const stopZ = HF.wallZ - HB.enrageStop;
if (unit.z < stopZ) unit.z = Math.min(stopZ, unit.z + HB.enrageWalk * dt);
else if (h.breakSection(this._holdSection(unit.x), dt) === true) this._holdChew(unit, dt, h);
else { unit.pose[POSE_ARMS] = 1; unit.pose[POSE_CROUCH] = 0.5; }
} else if (unit.z < unit.targetZ) {
unit.z = Math.min(unit.targetZ, unit.z + HB.walk * dt);
} else {
if (this._holdArriveAt < 0) this._holdArriveAt = this._t;
if (unit.hstag > 0) unit.hstag -= dt;
else if (unit.hwind < 0) {
unit.hcool -= dt;
if (unit.hcool <= 0 && h.attacks) this._holdWindup(unit, h);
} else {
unit.hwind -= dt;
if (unit.hdecal >= 0 && this._fx && this._fx.decalProgress) this._fx.decalProgress(unit.hdecal, clamp(1 - unit.hwind / unit.hwindLen, 0, 1));
const need = (this._archKey === 'juggernaut' ? HB.staggerJug : HB.stagger) * unit.maxHp;
if (unit.hwindDmg >= need) this._holdStagger(unit, h);
else if (unit.hwind < 0) this._holdAttack(unit, h);
}
}
if (unit.hpose > 0 && (unit.hpose -= dt) <= 0) {
unit.pose[POSE_ARMS] = 0; unit.pose[POSE_LEAN] = 0; unit.pose[POSE_CROUCH] = 0; unit.pose[POSE_JAW] = 0;
}

const vz = (unit.z - z0) / dt;
unit.vz = vz;
unit.gait = lerpExp(unit.gait, clamp(Math.abs(vz) / GAIT_REF_MS, 0, 1.5), ANIM.gaitRate, dt);
unit.walkPhase += Math.min(Math.abs(vz), GAIT_REF_MS * 1.5) * ANIM.walkHzPerMs * Math.PI * 2 * dt;
unit.yaw = lerpExp(unit.yaw, Math.atan2(-unit.x, HF.frontZ - unit.z), ANIM.yawRate, dt);
if (h.pushCrowd) h.pushCrowd(unit.x, unit.z, HB.push);
}


_holdSection(x) {
const s = Math.floor((x + HF.wallHalf) / HF.segW);
return s < 0 ? 0 : (s >= HF.sections ? HF.sections - 1 : s);
}


_holdWindup(unit, h) {
const cyc = HB.archetypes[this._archKey] || HB.archetypes.hulk;
const kind = cyc.attacks[unit.hcyc++ % cyc.attacks.length];
const sec = h.pickSection(kind, unit.x) | 0;
unit.hkind = kind; unit.htarget = sec; unit.hwind = unit.hwindLen = HB.windup[kind]; unit.hwindDmg = 0;

const two = kind === H_CHARGE, sec2 = sec < HF.sections - 1 ? sec + 1 : sec - 1;
const cx = -HF.wallHalf + HF.segW * ((two ? (sec + sec2) * 0.5 : sec) + 0.5), size = HF.segW * (two ? 2.1 : 1.1);
if (unit.hdecal >= 0 && this._fx && this._fx.removeDecal) this._fx.removeDecal(unit.hdecal);
unit.hdecal = this._decal('ring', cx, HF.wallZ - HF.depth * 0.5, size, unit.hwind, kind === H_ACID ? PALETTE.fx.acid : PALETTE.boss.rage, true);
if (kind === H_SLAM) { unit.pose[POSE_ARMS] = 1; unit.pose[POSE_CROUCH] = 0; }
else if (kind === H_CHARGE) { unit.pose[POSE_LEAN] = 1; unit.pose[POSE_CROUCH] = 1; }
else {
unit.pose[POSE_JAW] = 1; unit.pose[POSE_ARMS] = 0.5;
for (let g = 0; g < HB.acidGlobs; g++) this._launchGlob(unit, cx + (g - 1) * HF.segW * 0.3, HF.wallZ + 0.6, 0, unit.hwind);
}
unit.hpose = 0;
this._emitAttack(H_REPORT[kind], cx, HF.wallZ, size * 0.5, unit.hwind, sec);
if (h.onWindup) h.onWindup(kind, sec, unit.hwind);
}


_holdStagger(unit, h) {
const cyc = HB.archetypes[this._archKey] || HB.archetypes.hulk;
if (unit.hkind === H_ACID) this._clearGlobs();
unit.hwind = -1; unit.hstag = HB.staggerS; unit.hcool = cyc.interval[Math.min(unit.phaseIdx, cyc.interval.length - 1)];
if (unit.hdecal >= 0 && this._fx && this._fx.removeDecal) this._fx.removeDecal(unit.hdecal);
unit.hdecal = -1;
unit.pose[POSE_ARMS] = 0; unit.pose[POSE_LEAN] = -0.6; unit.pose[POSE_CROUCH] = 0; unit.pose[POSE_JAW] = 1; unit.hpose = HB.staggerS;
unit.hitT = this._t;
if (this._fx) {
if (this._fx.emit) this._fx.emit('spark', unit.x, BOSSES.coreY, unit.z, JUICE.bursts.flip);
if (this._fx.addTrauma) this._fx.addTrauma(JUICE.trauma.bossSlam * 0.5);
}
P_STAGGER.id = this._id; P_STAGGER.x = unit.x; P_STAGGER.z = unit.z; P_STAGGER.twin = unit.idx;
this._emit('boss:stagger', P_STAGGER);
if (h.onStagger) h.onStagger(unit.x, unit.z);
}


_holdAttack(unit, h) {
const cyc = HB.archetypes[this._archKey] || HB.archetypes.hulk;
const kind = unit.hkind, sec = unit.htarget;
unit.hcool = cyc.interval[Math.min(unit.phaseIdx, cyc.interval.length - 1)];
if (unit.hdecal >= 0 && this._fx && this._fx.removeDecal) this._fx.removeDecal(unit.hdecal);
unit.hdecal = -1;
const cx = -HF.wallHalf + HF.segW * (sec + 0.5);
h.segmentAttack(kind, sec, unit.x, unit.z);
this._impactJuice(cx, HF.wallZ, kind === H_ACID ? JUICE.bursts.splat : JUICE.bursts.rocket);
if (kind === H_SLAM) { unit.pose[POSE_ARMS] = 0; unit.pose[POSE_CROUCH] = 1; }
else if (kind === H_CHARGE) { unit.pose[POSE_LEAN] = 0.4; unit.pose[POSE_CROUCH] = 0; unit.pose[POSE_JAW] = 1; }
else unit.pose[POSE_JAW] = 0.3;
unit.hpose = RECOVER_SECONDS;
}


_holdEnrage(h) {
this._holdEnraged = true;
for (let u = 0; u < this._unitCount; u++) {
const unit = this._units[u];
if (unit.state !== U_ALIVE) continue;
if (unit.hdecal >= 0 && this._fx && this._fx.removeDecal) this._fx.removeDecal(unit.hdecal);
unit.hdecal = -1; unit.hwind = -1; unit.hstag = 0;
unit.pose[POSE_LEAN] = 1; unit.pose[POSE_JAW] = 1; unit.pose[POSE_ARMS] = 0; unit.hpose = 0;
}
if (this._light && !this._shield.up) this._light.color.copy(_rageColor);
P_ENRAGE.id = this._id; P_ENRAGE.after = h.enrageS; P_ENRAGE.extra = 0;
this._emit('boss:enrage', P_ENRAGE);
}


_holdChew(unit, dt, h) {
if (unit.hchewAt < 0) { unit.hchewAt = this._t; unit.hchewSec = -1; }
const n = Math.floor(this._t - unit.hchewAt);
unit.hchewAcc += dt * h.chew * (1 + n);
if (n !== unit.hchewSec) {
unit.hchewSec = n; unit.chewT = this._t;
this._emitAttack(K_CHEW, unit.x, unit.z, 0, 0, -1);
if (this._fx && this._fx.vignette) this._fx.vignette(PALETTE.flash.red, JUICE.flashes.chewVignette);
}
if (unit.hchewAcc >= 1) {
const k = Math.floor(unit.hchewAcc);
unit.hchewAcc -= k;
this._applyKills(unit, k, K_CHEW, unit.x, unit.z, BOSSES.radius);
}
}


_holdBurst(unit, type, count) {
const h = this._hold;
if (!(count > 0) || !h.spawnBurst) return;
const brute = type === 'brute';
if (brute && h.debut) return;
h.spawnBurst(type, count * (brute ? HB.bruteMinionScale : HB.minionScale), unit.x, unit.z - HB.minionBack);
}





render(alpha) {
if (!this._spawned) return;
const ctx = this.ctx;
const time = ctx.time;
const now = theatreNow(time);
const dt = time ? time.dt : 0;
const render = this._render;
const uT = (render && render.uniforms && render.uniforms.uTime) ? render.uniforms.uTime.value : this._t;

let anyVisible = false;
let lightUnit = null, lightFade = 0;
for (let u = 0; u < this._unitCount; u++) {
const unit = this._units[u];
if (unit.state === U_FREE || unit.state === U_GONE) continue;
const fade = this._renderUnit(unit, alpha, now, dt, uT);
if (unit.state !== U_GONE) anyVisible = true;

if (unit.state === U_ALIVE) {
if (!lightUnit || lightUnit.state !== U_ALIVE || unit === this._mirrorUnit) { lightUnit = unit; lightFade = 1; }
} else if (!lightUnit || (lightUnit.state !== U_ALIVE && fade > lightFade)) { lightUnit = unit; lightFade = fade; }
}
this._renderLight(lightUnit, lightFade, uT);
this._renderGlobs(alpha);
this._renderCar();

if (this._dead && !anyVisible) {

for (let u = 0; u < this._unitCount; u++) this._releaseUnit(this._units[u]);
this._unitCount = 0;
this._spawned = false;
if (this._light) this._light.intensity = 0;
}
}


_renderUnit(unit, alpha, now, dt, uT) {
const rig = unit.rig;
if (!rig) return 0;
const g = rig.group, parts = rig.parts, rest = rig.rest;
let zr = unit.z;
if (unit.state === U_ALIVE) zr += unit.vz * alpha * WORLD.step;
g.position.x = unit.x; g.position.z = zr; g.rotation.y = unit.yaw;


let collapse = 0;
if (unit.state === U_DYING) {
const total = BOSSES.death.collapse * 1000;
const p = (now - unit.deathAt) / total;
const fallP = clamp(p / FALL_FRACTION, 0, 1);
g.rotation.x = ease.outCubic(fallP) * FALL_ANGLE;
const sinkSpan = (1 - FALL_FRACTION) + SINK_EXTRA_S / BOSSES.death.collapse;
const sinkP = clamp((p - FALL_FRACTION) / sinkSpan, 0, 1);
g.position.y = -SINK_M * ease.inOutCubic(sinkP);
if (sinkP >= 1) { unit.state = U_GONE; g.visible = false; return 0; }
collapse = clamp(p, 0, 1);
}


const cur = unit.cur, pose = unit.pose;
const k = 1 - Math.exp(-ANIM.poseRate * dt);
const chewJaw = clamp(1 - (this._t - unit.chewT) / ANIM.chewJawSeconds, 0, 1);
for (let c = 0; c < POSE_COUNT; c++) {
const target = (c === POSE_JAW) ? Math.max(pose[c], chewJaw) : pose[c];
cur[c] += (target - cur[c]) * k;
}
const presence = 1 - collapse;
const gait = unit.gait * presence;
const swing = Math.sin(unit.walkPhase) * gait;
const bob = Math.abs(Math.sin(unit.walkPhase)) * ANIM.bobAmp * gait;
const crouch = cur[POSE_CROUCH] * ANIM.crouch;

let p;
if ((p = parts[P_LEGL])) p.rotation.x = rest[P_LEGL * 6 + 3] + swing * ANIM.legAmp;
if ((p = parts[P_LEGR])) p.rotation.x = rest[P_LEGR * 6 + 3] - swing * ANIM.legAmp - cur[POSE_STOMP] * ANIM.stompLift;
const raise = cur[POSE_ARMS] * ANIM.armRaise;
if ((p = parts[P_ARML])) {
p.rotation.x = rest[P_ARML * 6 + 3] - swing * ANIM.armAmp - raise;
if (!rig.nested) p.position.y = rest[P_ARML * 6 + 1] + bob - crouch;
}
if ((p = parts[P_ARMR])) {
p.rotation.x = rest[P_ARMR * 6 + 3] + swing * ANIM.armAmp - raise;
if (!rig.nested) p.position.y = rest[P_ARMR * 6 + 1] + bob - crouch;
}
if ((p = parts[P_TORSO])) {
p.position.y = rest[P_TORSO * 6 + 1] + bob - crouch;
p.rotation.x = rest[P_TORSO * 6 + 3] + cur[POSE_LEAN] * ANIM.lean;
p.rotation.z = rest[P_TORSO * 6 + 5] + Math.sin(uT * 0.7) * ANIM.idleSway * presence;
}
if ((p = parts[P_HEAD])) {
p.rotation.x = rest[P_HEAD * 6 + 3] - cur[POSE_JAW] * ANIM.headBack;
if (!rig.nested) p.position.y = rest[P_HEAD * 6 + 1] + bob - crouch;
}
if ((p = parts[P_JAW])) {
p.rotation.x = rest[P_JAW * 6 + 3] + cur[POSE_JAW] * ANIM.jawOpen;
if (!rig.nested && (!parts[P_HEAD] || p.parent !== parts[P_HEAD])) p.position.y = rest[P_JAW * 6 + 1] + bob - crouch;
}
const rage = unit.phaseIdx >= 2 ? 1 : 0;
const pulseHz = ANIM.corePulseHz * (1 + rage);
const pulse = 0.5 + 0.5 * Math.sin(uT * Math.PI * 2 * pulseHz);
if ((p = parts[P_CORE])) {
p.scale.setScalar(rig.coreScale * (1 + ANIM.coreScale * (pulse * 2 - 1)) * (0.4 + 0.6 * presence));
if (!rig.nested) p.position.y = rest[P_CORE * 6 + 1] + bob - crouch;
}
for (let i = 0; i < rig.chains.length; i++) {
const c = rig.chains[i];
const ph = uT * ANIM.chainHz * Math.PI * 2 + i * 1.7;
c.rotation.z = rig.chainRest[i * 3 + 2] + Math.sin(ph) * ANIM.chainAmp * (0.6 + gait);
c.rotation.x = rig.chainRest[i * 3] + Math.cos(ph * 0.8) * ANIM.chainAmp * 0.5;
}
const sh = this._shield;
if ((p = parts[P_SHIELD]) && p.visible) {
const sp = Math.sin(uT * Math.PI * 2 * ANIM.shieldPulseHz);
p.scale.setScalar(1 + 0.04 * sp);
if (rig.shieldMat) {
const gaugeT = sh.needed > 0 ? clamp(sh.hits / sh.needed, 0, 1) : 0;
rig.shieldMat.opacity = ANIM.shieldOpacity + ANIM.shieldOpacityPulse * sp + 0.25 * gaugeT * Math.max(0, 1 - (this._t - unit.hitT) / ZOMBIES.common.hitFlash);
}
}


for (let i = 0; i < rig.plates.length; i++) {
if (!rig.plateDetached[i]) continue;
const plate = rig.plates[i];
if (!plate.visible) continue;
const f = rig.plateFly, o = i * 7;
f[o] += dt;
if (f[o] >= PLATE_FLY_S) { plate.visible = false; plate.scale.setScalar(0); continue; }
f[o + 2] -= PLATE_GRAVITY * dt;
plate.position.x += f[o + 1] * dt; plate.position.y += f[o + 2] * dt; plate.position.z += f[o + 3] * dt;
plate.rotation.x += f[o + 4] * dt; plate.rotation.z += f[o + 5] * dt;
if (plate.position.y < 0.05) { plate.position.y = 0.05; f[o + 2] = 0; f[o + 1] *= 0.6; f[o + 3] *= 0.6; f[o + 4] *= 0.3; f[o + 5] *= 0.3; }
}



const flash = clamp(1 - (this._t - unit.hitT) / ZOMBIES.common.hitFlash, 0, 1) * ANIM.flashEmissive;
const rageI = rage * ANIM.rageEmissive * (0.7 + 0.3 * pulse);
const er = _rageColor.r * rageI + _flashTint.r * flash, eg = _rageColor.g * rageI + _flashTint.g * flash, eb = _rageColor.b * rageI + _flashTint.b * flash;
for (let i = 0; i < rig.bodyMats.length; i++) {
const m = rig.bodyMats[i];
m.emissive.setRGB(er, eg, eb);
m.emissiveIntensity = presence;
}

const rageMix = rage * (0.75 + 0.25 * pulse);
const gb = rig.glowBase;

const sacK = ANIM.sacPulseMin + (ANIM.sacPulseMax - ANIM.sacPulseMin) * (0.5 + 0.5 * Math.sin(uT * Math.PI * 2 * ANIM.sacPulseHz + unit.idx * 1.3));
for (let i = 0; i < rig.glowMats.length; i++) {
const o = i * 3;
const gk = Math.max(gb[o], gb[o + 1], gb[o + 2]) * (1 + 0.5 * pulse);
const k = rig.glowSac && rig.glowSac[i] ? sacK * SAC_GAIN : 1;
rig.glowMats[i].color.setRGB(lerp(gb[o], _rageColor.r * gk, rageMix) * k, lerp(gb[o + 1], _rageColor.g * gk, rageMix) * k, lerp(gb[o + 2], _rageColor.b * gk, rageMix) * k);
}
if (rig.coreMat && rig.coreBase) {
const cb = rig.coreBase;
const ck = PALETTE.boss.coreEmissive * (0.8 + 0.4 * pulse);
rig.coreMat.color.setRGB(lerp(cb.r, _rageColor.r * ck, rageMix), lerp(cb.g, _rageColor.g * ck, rageMix), lerp(cb.b, _rageColor.b * ck, rageMix));
}

const gc = rig.glowCols;
if (gc !== null) {
const cb = rig.glowColBase;
for (let gi = 0; gi < 2; gi++) {
const o = gi * 3;
const gk = Math.max(cb[o], cb[o + 1], cb[o + 2]) * (1 + 0.5 * pulse);
const k = gi === 1 ? sacK * SAC_GAIN : 1;
gc[gi].set(lerp(cb[o], _rageColor.r * gk, rageMix) * k, lerp(cb[o + 1], _rageColor.g * gk, rageMix) * k, lerp(cb[o + 2], _rageColor.b * gk, rageMix) * k);
}
const ck = PALETTE.boss.coreEmissive * (0.8 + 0.4 * pulse);
gc[2].set(lerp(cb[6], _rageColor.r * ck, rageMix), lerp(cb[7], _rageColor.g * ck, rageMix), lerp(cb[8], _rageColor.b * ck, rageMix));
}
if (this._render && this._render.blobShadowSlot) {
this._render.blobShadowSlot(RENDER.blobShadow.slots.boss + unit.idx, unit.x, zr, BLOB_SCALE * presence);
}
return presence;
}

_renderLight(unit, fade, uT) {
const light = this._light;
if (!light) return;
if (!unit || !unit.rig) { light.intensity = 0; return; }
const core = unit.rig.parts[P_CORE];
if (core) core.getWorldPosition(_v); else _v.set(unit.x, BOSSES.coreY, unit.z);




_v.x += Math.sin(unit.yaw) * LIGHT_OFFSET_Z;
_v.z += Math.cos(unit.yaw) * LIGHT_OFFSET_Z;
light.position.copy(_v);
const rage = unit.phaseIdx >= 2 ? 1 : 0;
const pulse = 0.5 + 0.5 * Math.sin(uT * Math.PI * 2 * ANIM.corePulseHz * (1 + rage));
light.intensity = ANIM.lightIntensity * (0.8 + 0.2 * pulse) * (this._shield.up ? 1.3 : 1) * fade;
}

_renderGlobs(alpha) {
const mesh = this._globMesh, g = this._glob;
if (!mesh) return;
const n = g.count;
const dtA = (this.ctx.time ? this.ctx.time.step : WORLD.step) * alpha;
_s.setScalar(GLOB_SCALE);
for (let i = 0; i < n; i++) {
const s = clamp((this._t + dtA - g.t0[i]) / g.T[i], 0, 1);
const x = lerp(g.x0[i], g.tx[i], s), z = lerp(g.z0[i], g.tz[i], s);
const y = lerp(g.y0[i], 0.2, s) + GLOB_ARC * 4 * s * (1 - s);
const a = g.spin[i] * (this._t - g.t0[i]);
_v2.set(0.3, 1, 0.2).normalize();
_q.setFromAxisAngle(_v2, a);
_v.set(x, y, z);
_m.compose(_v, _q, _s);
mesh.setMatrixAt(i, _m);
}
mesh.count = n;
mesh.visible = n > 0;
if (n > 0) {
const attr = mesh.instanceMatrix;
const r = attr._grRange;
r.start = 0; r.count = n * 16;
attr.needsUpdate = true;
}
}

_renderCar() {
const car = this._car;
if (!car || car.state === 0) return;
const m = car.mesh;
if (car.state === 1) {
const s = clamp((this._t - car.t0) / car.T, 0, 1);
m.position.x = lerp(car.x0, car.tx, s);
m.position.z = lerp(car.z0, car.tz, s);
m.position.y = lerp(car.y0, CAR_REST_Y, s) + CAR_ARC * 4 * s * (1 - s);
m.rotation.x = car.rx; m.rotation.z = car.rx * 0.3;
} else {
m.rotation.x = 0; m.rotation.z = car.rz;
}
}
}
