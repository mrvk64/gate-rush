/* Gate Rush 1.7.1 (c) 2026 mrvk64. All rights reserved. */















































import {
InstancedMesh, InstancedBufferAttribute, Mesh, BoxGeometry, CylinderGeometry, ConeGeometry, PlaneGeometry,
MeshBasicMaterial, MeshStandardMaterial, AdditiveBlending, DynamicDrawUsage, Color,
} from 'three';
import { clamp, warnOnce } from './util.js';
import { WORLD, FIRE, WEAPONS, GEAR, PICKUPS, PALETTE, BOSSES, JUICE, QUALITY_TIERS, GATE_RULES, TROOPS } from './data.js';




const STEP = WORLD.step;
const POOL = FIRE.bullet.pool;
const SHOOTERS = FIRE.shooters;
const TRACER_CAP = QUALITY_TIERS.high.tracers;
const MUZZLE_POOL = FIRE.muzzleFlash.pool;
const MUZZLE_LIFE = FIRE.muzzleFlash.ms / 1000;
const MUZZLE_FRAMES = FIRE.muzzleFlash.frames;
const ROCKET_POOL = WEAPONS.rocket.pool;
const LASER_MAX = WEAPONS.laser.maxBeams;
const GATE_RULES_DEPTH = GATE_RULES.panel.depth;
const DEG = Math.PI / 180;


const BULLET_R = FIRE.bullet.radius;
const RAIL_HW = WEAPONS.railgun.halfWidth;
const LASER_HW = WEAPONS.laser.halfWidth;
const BOSS_AIM_RANGE = FIRE.bossAimRange;
const BOSS_AIM_YIELD_M = FIRE.bossAimYieldM > 0 ? FIRE.bossAimYieldM : 6;
const BOSS_AIM_YIELD_PAD = 1;
const BOSS_AIM_YIELD_BEHIND = 0.5;
const BOSS_AIM_YIELD_QZ = -BOSS_AIM_YIELD_M * 0.5;
const BOSS_AIM_YIELD_COL = FIRE.bossAimYieldCol > 0 ? FIRE.bossAimYieldCol : 0.9;


const BOSS_HIT_Y_RANGE = BOSSES.hitYRange;
const BOSS_TRACER_Y = Math.min(BOSSES.coreY,
BOSSES.coreY * (BOSS_HIT_Y_RANGE && BOSS_HIT_Y_RANGE.length === 2 ? (BOSS_HIT_Y_RANGE[0] + BOSS_HIT_Y_RANGE[1]) * 0.5 : 0.7));
const BOSS_TRACER_Y_MAX = BOSSES.coreY;
const NO_SHOT_WARN_S = 1;




const MUZZLE_GAIN = FIRE.muzzleFlash.gain;
const MUZZLE_SCALE_JITTER = FIRE.muzzleFlash.sizeJitter;
const FLASH_SCALE_SHOTGUN = WEAPONS.shotgun.flashScale;
const FLASH_SCALE_MINIGUN = WEAPONS.minigun.flashScale;
const FLASH_SCALE_HEAVY = WEAPONS.rocket.flashScale;
const MINIGUN_SPIN_FROM = WEAPONS.minigun.spinFrom;
const BOOSTER_TRACER_SCALE = GEAR.booster.tracerScale;
const DRONE_DROP_M = TROOPS.drone.tracerDropM;
const ROCKET_LAUNCH_Y = WEAPONS.rocket.launchY;
const ROCKET_RADIUS = WEAPONS.rocket.radius;
const ROCKET_GATE_REACH_X = WEAPONS.rocket.gateReach.x;
const ROCKET_GATE_REACH_Z = WEAPONS.rocket.gateReach.z;
const ROCKET_SMOKE_EVERY = WEAPONS.rocket.smokeEvery;
const ROCKET_SMOKE_SIZE = WEAPONS.rocket.smoke.size;
const ROCKET_SMOKE_LIFE = WEAPONS.rocket.smoke.life;
const ROCKET_SMOKE_SPREAD = WEAPONS.rocket.smoke.spread;
const ROCKET_SMOKE_RISE = WEAPONS.rocket.smoke.rise;


const ROCKET_SMOKE_COLOR_IDX = WEAPONS.rocket.smoke.colorIdx;
const ROCKET_MESH_SCALE = WEAPONS.rocket.meshScale;
const ROCKET_TAIL = WEAPONS.rocket.tailM * ROCKET_MESH_SCALE;
const ROCKET_FLAME_LEN = WEAPONS.rocket.flame.len;
const ROCKET_FLAME_R = WEAPONS.rocket.flame.radius;
const ROCKET_FLAME_RGB = WEAPONS.rocket.flame.hdr;
const ROCKET_SPIN = WEAPONS.rocket.spin;
const RAIL_SHOW = WEAPONS.railgun.boltSeconds;
const RAIL_SEGMENTS = WEAPONS.railgun.segments;
const RAIL_JITTER = WEAPONS.railgun.jitterM;
const RAIL_REJITTER = WEAPONS.railgun.rejitterS;
const RAIL_CORE_R = WEAPONS.railgun.coreRadius;
const RAIL_ARC_THICK = WEAPONS.railgun.arcThickness;
const RAIL_ARC_GAIN = WEAPONS.railgun.arcGain;
const RAIL_FLASH_ALPHA = WEAPONS.railgun.flashAlpha;
const LASER_CORE_R = WEAPONS.laser.coreRadius;
const LASER_GLOW_R = WEAPONS.laser.glowRadius;
const LASER_GLOW_GAIN_BLOOM = WEAPONS.laser.glowGain.bloom;
const LASER_GLOW_GAIN_LOW = WEAPONS.laser.glowGain.low;
const LASER_FLICKER = WEAPONS.laser.flicker;
const LASER_SLABS = WEAPONS.laser.aimSlabs;
const LASER_SPARK_EVERY = WEAPONS.laser.sparkEvery;
const LASER_LIGHT_INTENSITY = WEAPONS.laser.light.intensity;
const LASER_LIGHT_DISTANCE = WEAPONS.laser.light.distance;
const LASER_LIGHT_Y = WEAPONS.laser.light.y;
const LASER_LIGHT_Z = WEAPONS.laser.light.z;
const MINIGUN_TRACER_SCALE = WEAPONS.minigun.tracerScale;
const TRACER_GLOW_GAIN = 1.3;
const LOW_GLOW_NORM = 0.3;
const TRACER_GLOW_W = 0.22;
const TRACER_GLOW_LEN = 1.25;
const SPARKS_RAIL = WEAPONS.railgun.sparks;
const SPARKS_LASER = WEAPONS.laser.sparks;
const REFUND_Y = 1;



const SLOTS = PICKUPS.weaponSlots > 0 ? PICKUPS.weaponSlots | 0 : 2;
const GATE_ITER_MAX = 4;
const EPS = 1e-6;




const K_RIFLE = 0, K_SHOTGUN = 1, K_MINIGUN = 2, K_DRONE = 3;
const KIND_DMG = new Float32Array([1, WEAPONS.shotgun.dmgMult, WEAPONS.minigun.dmgMult, 1]);
const KIND_GATE = new Float32Array([1, WEAPONS.shotgun.gateHits, WEAPONS.minigun.gateHits, 0]);

const W_NONE = -1, W_SHOTGUN = 0, W_MINIGUN = 1, W_ROCKET = 2, W_RAIL = 3, W_LASER = 4;
const WEAPON_KEYS = ['shotgun', 'minigun', 'rocket', 'railgun', 'laser'];
const WEAPON_IDS = [WEAPONS.shotgun.id, WEAPONS.minigun.id, WEAPONS.rocket.id, WEAPONS.railgun.id, WEAPONS.laser.id];
const SHOT_LABEL = ['rifle', WEAPONS.shotgun.id, WEAPONS.minigun.id];

const ID_ARMOR = GEAR.armor.id, ID_MAGNET = GEAR.magnet.id, ID_CHIP = GEAR.chip.id, ID_BOOSTER = GEAR.booster.id;

const H_NONE = 0, H_ZOMBIE = 1, H_BOSS = 2, H_GATE = 3, H_CRATE = 4, H_PROV = 5;







const D0 = -0;




const OUT_Z = { id: -1, x: -0, y: -0, z: -0, t: -0 };
const OUT_B = { x: -0, y: -0, z: -0, t: -0 };
const OUT_G = { gate: null, x: -0, y: -0, z: -0, t: -0 };
const OUT_C = { id: -1, x: -0, y: -0, z: -0, t: -0 };
const OUT_L = { gate: null, x: -0, y: -0, z: -0, t: -0 };
const OUT_LB = { x: -0, y: -0, z: -0, t: -0 };
const OUT_N = { id: -1, x: D0, y: D0, z: D0 };
const OUT_P = { id: -1, x: D0, y: D0, z: D0, t: D0 };
const OUT_PW = { id: -1, x: D0, y: D0, z: D0 };




const SHOT = { ox: D0, oy: D0, oz: D0, dirX: D0, dirZ: D0, weight: D0, tracerY: D0, spread: D0, bossOnly: false, lane: false };
const FRAME = { x: D0, halfWidth: D0, z0: D0, z1: D0, tx: D0, tz: D0, radius: D0 };
const V_POS = { x: -0, y: -0, z: -0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } };
const V_AIM = { x: -0, y: -0, z: -0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } };
const COL = new Color();
const RGB = new Float32Array(3);





const SEG = new Float64Array(4);
const SEGL = new Float64Array(4);
const SEGT = [0.5, 0.5, 0.5, 0.5, null];

const SP = new Float64Array(10);
const SP_VY = 8;
const SP_BOSS = 9;
const RAD = new Float64Array(1);
const SEGW = new Float64Array(4);
const GW = new Float64Array(1);
const ROCKET_SPLASH = WEAPONS.rocket.splash;

const RT = new Float64Array(2);
const RT_ALPHA = 0, RT_TNOW = 1;


const TR_COL = new Float32Array(4 * 3);
const TR_SCALE = new Float32Array(4);


function boxSeg() {
SEGT[0] = SEG[0]; SEGT[1] = SEG[1]; SEGT[2] = SEG[2]; SEGT[3] = SEG[3];
}


const P_SHOT = { count: 0, x: -0, z: -0, weapon: 'rifle' };
const P_WSTART = { id: '', duration: -0 };
const P_WSTORED = { id: '', slots: 0 };
const P_WEND = { id: '' };
const P_GSTART = { id: '', duration: -0 };
const P_GEND = { id: '' };
const P_FIRE = { id: '', x: -0, z: -0 };
const P_EXPLOSION = { x: -0, z: -0, radius: -0, kind: 'rocket' };
const P_COIN = { amount: -0, x: -0, y: -0, z: -0, source: 'refund' };


const O_SMOKE = { vx: -0, vy: -0, vz: -0, spread: ROCKET_SMOKE_SPREAD, size: ROCKET_SMOKE_SIZE, life: ROCKET_SMOKE_LIFE, gravity: -0, colorIdx: ROCKET_SMOKE_COLOR_IDX };
const O_SPARK = { vx: -0, vy: -0, vz: -0, spread: 3, size: 0.12, life: 0.25, gravity: -6 };


const C_RIFLE = PALETTE.tracer.rifle, C_SHOTGUN = WEAPONS.shotgun.tracer, C_MINIGUN = WEAPONS.minigun.tracer;
const C_DRONE = PALETTE.tracer.drone, C_CHIP = GEAR.chip.tracerTint;
const C_LASER = WEAPONS.laser.tracer, C_RAIL = WEAPONS.railgun.tracer;






function hexLinear(hex, gain) {
COL.setHex(hex);
RGB[0] = COL.r * gain; RGB[1] = COL.g * gain; RGB[2] = COL.b * gain;
return RGB;
}






const MI = new Float64Array(10);
const MI_FX = 0, MI_FY = 1, MI_FZ = 2, MI_ROLL = 3, MI_SX = 4, MI_SY = 5, MI_SZ = 6, MI_PX = 7, MI_PY = 8, MI_PZ = 9;





function writeDirMatrix(a, o) {
const fx = MI[MI_FX], fy = MI[MI_FY], fz = MI[MI_FZ], roll = MI[MI_ROLL];
const sx = MI[MI_SX], sy = MI[MI_SY], sz = MI[MI_SZ], px = MI[MI_PX], py = MI[MI_PY], pz = MI[MI_PZ];
const zx = -fx, zy = -fy, zz = -fz;
let xx = zz, xz = -zx;
let xl = Math.sqrt(xx * xx + xz * xz);
if (xl < EPS) { xx = 1; xz = 0; xl = 1; }
xx /= xl; xz /= xl;
const xy = 0;
let yx = zy * xz - zz * xy;
let yy = zz * xx - zx * xz;
let yz = zx * xy - zy * xx;
let rx = xx, ry = xy, rz = xz;
if (roll !== 0) {
const c = Math.cos(roll), s = Math.sin(roll);
rx = c * xx + s * yx; ry = c * xy + s * yy; rz = c * xz + s * yz;
const ux = c * yx - s * xx, uy = c * yy - s * xy, uz = c * yz - s * xz;
yx = ux; yy = uy; yz = uz;
}
a[o] = rx * sx; a[o + 1] = ry * sx; a[o + 2] = rz * sx; a[o + 3] = 0;
a[o + 4] = yx * sy; a[o + 5] = yy * sy; a[o + 6] = yz * sy; a[o + 7] = 0;
a[o + 8] = zx * sz; a[o + 9] = zy * sz; a[o + 10] = zz * sz; a[o + 11] = 0;
a[o + 12] = px; a[o + 13] = py; a[o + 14] = pz; a[o + 15] = 1;
}






function keepUpdateRanges() {}





function tagRange(attr) {
const r = { start: 0, count: 0 };
attr._grRange = r;
attr.updateRanges.length = 0;
attr.updateRanges.push(r);
attr.clearUpdateRanges = keepUpdateRanges;
return attr;
}





function markUpdate(attr, count) {
const r = attr._grRange;
r.start = 0;
r.count = count;
attr.needsUpdate = true;
}


function commitMesh(mesh, count, withColor) {
mesh.count = count;
mesh.visible = count > 0;
if (count <= 0) return;
markUpdate(mesh.instanceMatrix, count * 16);
if (withColor && mesh.instanceColor) markUpdate(mesh.instanceColor, count * 3);
}


function makeInstanced(geometry, material, capacity, withColor, name) {
const mesh = new InstancedMesh(geometry, material, capacity);
mesh.instanceMatrix.setUsage(DynamicDrawUsage);
tagRange(mesh.instanceMatrix);
if (withColor) {
mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
mesh.instanceColor.setUsage(DynamicDrawUsage);
tagRange(mesh.instanceColor);
}
mesh.frustumCulled = false;
mesh.castShadow = false;
mesh.receiveShadow = false;
mesh.matrixAutoUpdate = false;
mesh.count = 0;
mesh.visible = false;
mesh.name = name;
return mesh;
}







const FLICK = new Float64Array([2463534]);
function flick() {
const s = (FLICK[0] * 16807) % 2147483647;
FLICK[0] = s;
return (s - 1) / 2147483646;
}


function beamGeometry(radialSegments) {
const g = new CylinderGeometry(1, 1, 1, radialSegments, 1, true);
g.rotateX(Math.PI / 2);
g.translate(0, 0, -0.5);
return g;
}




export class Weapons {
constructor(ctx) {
this.ctx = ctx;
this._inited = false;


this._n = 0;
this._bx = null; this._by = null; this._bz = null; this._bpx = null; this._bpz = null;
this._bdx = null; this._bdz = null; this._bvy = null; this._bspd = null; this._blife = null;
this._bw = null; this._bage = null; this._bkind = null;
this._bboss = null;

this._phase = null;



this._cfgS = 0; this._cfgPer = D0; this._cfgPellets = 1; this._cfgKind = K_RIFLE;
this._cfgSpread = D0; this._cfgLife = D0; this._cfgWeight = D0; this._cfgScale = D0;
this._aimOn = false;
this._hx = D0; this._hz = D0;
this._gateReachZ = -Infinity;
this._zombiesAlive = true;
this._aimBad = false;
this._aimYield = false;
this._yieldX = D0;
this._cfgWarned = false;
this._stallWarned = false;

this._zSeg = false; this._bSeg = false; this._gSeg = false; this._pSeg = false;

this._winT = D0; this._winShots = 0; this._noShotT = D0;


this._w = W_NONE;
this._wLeft = D0;
this._paused = false;
this._spin = D0;
this._rocketTimer = D0;
this._railTimer = D0;
this._shakeEst = D0;
this._shotCount = 0;
this._t = D0;



this._stored = new Int8Array(SLOTS).fill(W_NONE);
this._storedN = 0;
this._fireReq = false;


this._gear = {};
this._armorOn = false;
this._magnetOn = false;
this._chipLeft = D0;
this._boosterLeft = D0;


this._rn = 0;
this._rx = null; this._ry = null; this._rz = null; this._rpx = null; this._rpz = null;
this._rdx = null; this._rdz = null; this._rdist = null; this._rsmoke = null; this._rroll = null;
this._rreach = null; this._rrad = null; this._rfly = null;


this._policy = null; this._polFrame = false; this._pierce = 1; this._polAdd = 0; this._addAcc = 0; this._addK = 0; this._addOn = false;
this._prov = []; this._provPrio = []; this._provN = 0; this._hitProv = 0; this._polSpread = D0;
this._laneX = D0; this._laneHW = D0; this._laneZ = D0;


this._mx = null; this._my = null; this._mz = null; this._mBirth = null; this._mScale = null; this._mRoll = null;
this._mHead = 0;


this._railT = Infinity;
this._railOn = false;

this._railX = D0; this._railY = D0; this._railZ0 = D0; this._railZ1 = D0;
this._railJitT = D0;
this._railPts = null;


this._beams = 0;
this._lox = null; this._loy = null; this._loz = null;
this._ldx = null; this._ldy = null; this._ldz = null; this._llen = null;
this._laserSparkT = D0;
this._laserLightOn = false;


this._muzzleRGB = null; this._flameRGB = null; this._laserGlowRGB = null; this._railArcRGB = null;


this.tracers = null; this.tracerGlow = null; this.muzzles = null; this.rockets = null; this.flames = null;
this.beams = null; this.beamGlow = null; this.railCore = null; this.railArcs = null;
this._muzzleFrame = null;
this._tracerLen = FIRE.tracerLength;
this._clipX0 = 0.5; this._clipX0 = NaN; this._clipX1 = NaN; this._clipZ = NaN;
this._ownedGeometries = [];
this._ownedMaterials = [];
this._meshes = [];
}




init() {
if (this._inited) return this;


this._bx = new Float32Array(POOL); this._by = new Float32Array(POOL); this._bz = new Float32Array(POOL);
this._bpx = new Float32Array(POOL); this._bpz = new Float32Array(POOL);
this._bdx = new Float32Array(POOL); this._bdz = new Float32Array(POOL); this._bvy = new Float32Array(POOL);
this._bspd = new Float32Array(POOL); this._blife = new Float32Array(POOL);
this._bw = new Float32Array(POOL); this._bage = new Float32Array(POOL);
this._bkind = new Uint8Array(POOL);
this._bboss = new Uint8Array(POOL);
this._phase = new Float32Array(SHOOTERS);


this._rx = new Float32Array(ROCKET_POOL); this._ry = new Float32Array(ROCKET_POOL); this._rz = new Float32Array(ROCKET_POOL);
this._rpx = new Float32Array(ROCKET_POOL); this._rpz = new Float32Array(ROCKET_POOL);
this._rdx = new Float32Array(ROCKET_POOL); this._rdz = new Float32Array(ROCKET_POOL);
this._rdist = new Float32Array(ROCKET_POOL); this._rsmoke = new Float32Array(ROCKET_POOL); this._rroll = new Float32Array(ROCKET_POOL);
this._rreach = new Float32Array(ROCKET_POOL); this._rrad = new Float32Array(ROCKET_POOL); this._rfly = new Uint8Array(ROCKET_POOL);
this._mx = new Float32Array(MUZZLE_POOL); this._my = new Float32Array(MUZZLE_POOL); this._mz = new Float32Array(MUZZLE_POOL);
this._mBirth = new Float32Array(MUZZLE_POOL).fill(-1e9);
this._mScale = new Float32Array(MUZZLE_POOL); this._mRoll = new Float32Array(MUZZLE_POOL);
this._railPts = new Float32Array((RAIL_SEGMENTS + 1) * 2);
this._lox = new Float32Array(LASER_MAX); this._loy = new Float32Array(LASER_MAX); this._loz = new Float32Array(LASER_MAX);
this._ldx = new Float32Array(LASER_MAX); this._ldy = new Float32Array(LASER_MAX); this._ldz = new Float32Array(LASER_MAX);
this._llen = new Float32Array(LASER_MAX);


this._muzzleRGB = new Float32Array(hexLinear(PALETTE.fx.muzzle, MUZZLE_GAIN));
this._flameRGB = new Float32Array(ROCKET_FLAME_RGB);
this._laserGlowRGB = new Float32Array([C_LASER[0], C_LASER[1], C_LASER[2]]);
this._railArcRGB = new Float32Array([C_RAIL[0] * RAIL_ARC_GAIN, C_RAIL[1] * RAIL_ARC_GAIN, C_RAIL[2] * RAIL_ARC_GAIN]);

this._buildMeshes();
this._inited = true;
this.reset();
return this;
}

_buildMeshes() {
const ctx = this.ctx;
const render = ctx.render || null;
const mats = render && render.materials ? render.materials : null;
const geo = ctx.models && ctx.models.geo ? ctx.models.geo : null;
const scene = render && render.scene ? render.scene : null;


let tracerGeo = geo && geo.tracer ? geo.tracer : null;
if (!tracerGeo) { tracerGeo = new BoxGeometry(0.04, 0.04, FIRE.tracerLength); this._ownedGeometries.push(tracerGeo); }
let tracerMat = mats && typeof mats.tracer === 'function' ? mats.tracer() : null;
if (!tracerMat) tracerMat = this._own(new MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false }));
this.tracers = makeInstanced(tracerGeo, tracerMat, TRACER_CAP, true, 'weapons.tracers');
this._tracerLen = tracerGeo.parameters && tracerGeo.parameters.depth > 0 ? tracerGeo.parameters.depth : FIRE.tracerLength;



this.tracerGlow = null;
const glowTex = render && render.textures && render.textures.glow ? render.textures.glow : null;
if (glowTex) {
const tgGeo = new PlaneGeometry(1, 1);
this._ownedGeometries.push(tgGeo);
const tgMat = this._own(new MeshBasicMaterial({
color: 0xFFFFFF, map: glowTex, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, fog: false,
}));
this.tracerGlow = makeInstanced(tgGeo, tgMat, TRACER_CAP, true, 'weapons.tracerGlow');
this.tracerGlow.renderOrder = 2;
}


const muzzleGeo = geo && geo.muzzle ? geo.muzzle.clone() : new PlaneGeometry(FIRE.muzzleFlash.size, FIRE.muzzleFlash.size);
this._ownedGeometries.push(muzzleGeo);
this._muzzleFrame = new InstancedBufferAttribute(new Float32Array(MUZZLE_POOL), 1);
this._muzzleFrame.setUsage(DynamicDrawUsage);
tagRange(this._muzzleFrame);
muzzleGeo.setAttribute('iFrame', this._muzzleFrame);
const muzzleTex = render && render.textures && render.textures.muzzle ? render.textures.muzzle : null;
const muzzleMat = this._own(new MeshBasicMaterial({
color: 0xFFFFFF, map: muzzleTex, transparent: true, depthWrite: false, blending: AdditiveBlending,
toneMapped: false, fog: false,
}));
if (muzzleTex) {
const frames = MUZZLE_FRAMES > 0 ? MUZZLE_FRAMES : 1;
const inv = (1 / frames).toFixed(6);
muzzleMat.onBeforeCompile = function onBeforeCompile(shader) {
shader.vertexShader = shader.vertexShader
.replace('#include <common>', '#include <common>\nattribute float iFrame;')
.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n\tvMapUv.x = vMapUv.x * ' + inv + ' + iFrame * ' + inv + ';\n#endif');
};
muzzleMat.customProgramCacheKey = function key() { return 'gr:muzzle'; };
}
this.muzzles = makeInstanced(muzzleGeo, muzzleMat, MUZZLE_POOL, true, 'weapons.muzzles');
this.muzzles.renderOrder = 2;


const glowMat = this._own(new MeshBasicMaterial({
color: 0xFFFFFF, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, fog: false,
}));


let rocketGeo = geo && geo.rocket ? geo.rocket : null;
if (!rocketGeo) {
rocketGeo = new CylinderGeometry(0.09, 0.09, 0.75, 8);
rocketGeo.rotateX(Math.PI / 2);
this._ownedGeometries.push(rocketGeo);
}
const vc = !!(rocketGeo.attributes && rocketGeo.attributes.color);
let rocketMat = null;
if (mats && typeof mats.standard === 'function') {
rocketMat = mats.standard(vc ? 0xFFFFFF : PALETTE.props.barricade, {
vertexColors: vc, roughness: PALETTE.material.metal.roughness, metalness: PALETTE.material.metal.metalness,
});
}
if (!rocketMat) {
rocketMat = this._own(new MeshStandardMaterial({
color: vc ? 0xFFFFFF : PALETTE.props.barricade, vertexColors: vc,
roughness: PALETTE.material.metal.roughness, metalness: PALETTE.material.metal.metalness,
}));
}
this.rockets = makeInstanced(rocketGeo, rocketMat, ROCKET_POOL, false, 'weapons.rockets');
const flameGeo = new ConeGeometry(1, 1, 8, 1, true);
flameGeo.rotateX(Math.PI / 2);
flameGeo.translate(0, 0, 0.5);
this._ownedGeometries.push(flameGeo);
this.flames = makeInstanced(flameGeo, glowMat, ROCKET_POOL, true, 'weapons.rocketFlames');
this.flames.renderOrder = 2;


const beamGeo = beamGeometry(10);
this._ownedGeometries.push(beamGeo);
let laserMat = mats && typeof mats.hdrBasic === 'function' ? mats.hdrBasic(C_LASER[0], C_LASER[1], C_LASER[2]) : null;
if (!laserMat) laserMat = this._own(this._hdrMaterial(C_LASER));
this.beams = makeInstanced(beamGeo, laserMat, LASER_MAX, false, 'weapons.lasers');
this.beamGlow = makeInstanced(beamGeo, glowMat, LASER_MAX, true, 'weapons.laserGlow');
this.beamGlow.renderOrder = 2;


let railMat = mats && typeof mats.hdrBasic === 'function' ? mats.hdrBasic(C_RAIL[0], C_RAIL[1], C_RAIL[2]) : null;
if (!railMat) railMat = this._own(this._hdrMaterial(C_RAIL));
this.railCore = new Mesh(beamGeo, railMat);
this.railCore.name = 'weapons.rail';
this.railCore.frustumCulled = false;
this.railCore.matrixAutoUpdate = false;
this.railCore.castShadow = false;
this.railCore.receiveShadow = false;
this.railCore.visible = false;
const arcGeo = new BoxGeometry(1, 1, 1);
arcGeo.translate(0, 0, -0.5);
this._ownedGeometries.push(arcGeo);
this.railArcs = makeInstanced(arcGeo, glowMat, RAIL_SEGMENTS, true, 'weapons.railArcs');
this.railArcs.renderOrder = 2;

this._meshes.push(this.tracers, this.muzzles, this.rockets, this.flames, this.beams, this.beamGlow, this.railCore, this.railArcs);
if (this.tracerGlow !== null) this._meshes.push(this.tracerGlow);
if (scene) for (let i = 0; i < this._meshes.length; i++) scene.add(this._meshes[i]);
}


_hdrMaterial(rgb) {
const m = new MeshBasicMaterial({ toneMapped: false });
m.color.setRGB(rgb[0], rgb[1], rgb[2]);
return m;
}

_own(material) { this._ownedMaterials.push(material); return material; }


reset() {
if (!this._inited) return;
this._clipX0 = NaN; this._clipX1 = NaN; this._clipZ = NaN;

if (this._w !== W_NONE) {
P_WEND.id = WEAPON_IDS[this._w];
this._w = W_NONE;
this._emit('weapon:end', P_WEND);
}
this._wLeft = 0;


this._storedN = 0;
this._stored.fill(W_NONE);
this._fireReq = false;
if (this._armorOn) this._endGear(ID_ARMOR);
if (this._magnetOn) this._endGear(ID_MAGNET);
if (this._chipLeft > 0) this._endGear(ID_CHIP);
if (this._boosterLeft > 0) this._endGear(ID_BOOSTER);
this._armorOn = false; this._magnetOn = false; this._chipLeft = 0; this._boosterLeft = 0;

this._n = 0;
this._rn = 0;
this._paused = false;
this._addAcc = 0; this._addK = 0;
this.setPolicy(null);
this._prov.length = 0; this._provPrio.length = 0; this._provN = 0;
this._spin = 0;
this._rocketTimer = 0;
this._railTimer = 0;
this._shakeEst = 0;
this._shotCount = 0;
this._aimOn = false;
this._aimBad = false;
this._aimYield = false;
this._yieldX = 0;
this._winT = 0; this._winShots = 0; this._noShotT = 0;
this._t = 0;
this._mHead = 0;
this._mBirth.fill(-1e9);
this._railT = Infinity;
this._railOn = false;
this._beams = 0;
this._laserSparkT = 0;
this._setLaserLight(false);


const rng = this.ctx.rngShot;
for (let k = 0; k < SHOOTERS; k++) this._phase[k] = rng ? rng.next() : (k + 0.5) / SHOOTERS;

for (let i = 0; i < this._meshes.length; i++) {
const m = this._meshes[i];
if (m.isInstancedMesh) m.count = 0;
m.visible = false;
}
}

dispose() {
if (!this._inited) return;
this.reset();
const render = this.ctx.render;
const scene = render && render.scene ? render.scene : null;
for (let i = 0; i < this._meshes.length; i++) {
const m = this._meshes[i];
if (scene) scene.remove(m); else if (m.parent) m.parent.remove(m);
if (m.isInstancedMesh) m.dispose();
}
for (let i = 0; i < this._ownedGeometries.length; i++) this._ownedGeometries[i].dispose();
for (let i = 0; i < this._ownedMaterials.length; i++) this._ownedMaterials[i].dispose();
this._meshes.length = 0;
this._ownedGeometries.length = 0;
this._ownedMaterials.length = 0;
this._inited = false;

}





get weapon() { return this._w === W_NONE ? null : WEAPON_IDS[this._w]; }

get weaponTimeLeft() { return this._w === W_NONE ? 0 : (this._wLeft > 0 ? this._wLeft : 0); }

get storedCount() { return this._storedN; }

storedId(i) { return i >= 0 && i < this._storedN ? WEAPON_IDS[this._stored[i]] : null; }

get canFire() { return this._storedN > 0 && this._w === W_NONE; }

get gear() { return this._gear; }

get fireRateMult() { return this._chipLeft > 0 ? 1 + GEAR.chip.rateBonus : 1; }

get damageMult() { return this._boosterLeft > 0 ? 1 + GEAR.booster.dmgBonus : 1; }

get liveBullets() { return this._n; }


squadDps() {
const squad = this.ctx.squad;
const C = squad ? squad.count : 0;
if (!(C > 0)) return 0;
return C * this._profileDamage() * this._profileRate() * this.fireRateMult * this.damageMult * FIRE.accuracy;
}


bulletWeight() {
const squad = this.ctx.squad;
const C = squad ? squad.count : 0;
const base = this._baseWeight();
if (!(C > 0) || this._w === W_LASER) return base;
this._fireConfig(C);
return this._cfgWeight;
}






_baseWeight() {
const squad = this.ctx.squad;
const C = squad ? squad.count : 0;
return C / FIRE.weightDiv > 1 ? C / FIRE.weightDiv : 1;
}








spawnBullet(x, y, z, dirX, dirZ, speed, life, weight, kind) {
if (!this._inited) return false;
let k = K_RIFLE;
if (kind === 'drone') k = K_DRONE;
else if (kind === 'shotgun') k = K_SHOTGUN;
else if (kind === 'minigun') k = K_MINIGUN;
const l = Math.sqrt(dirX * dirX + dirZ * dirZ);
if (!(l > EPS)) { dirX = 0; dirZ = -1; } else { dirX /= l; dirZ /= l; }
SP[0] = x; SP[1] = y; SP[2] = z; SP[3] = dirX; SP[4] = dirZ;
SP[5] = speed > 0 ? speed : FIRE.bullet.speed; SP[6] = life > 0 ? life : FIRE.bullet.life; SP[7] = weight > 0 ? weight : 1;
SP[SP_VY] = 0;
return this._spawn(k);
}





setPolicy(p) {
this._policy = p && typeof p.shot === 'function' ? p : null;
this._polFrame = this._policy !== null && typeof p.weaponFrame === 'function';
this._pierce = this._policy !== null && p.pierce >= 1 ? p.pierce : 1;
this._polAdd = this._policy !== null && p.weaponAdd > 0 ? p.weaponAdd : 0;
}

get policy() { return this._policy; }


addTarget(provider, priority) {
if (!provider || typeof provider.hitTestSeg !== 'function' || typeof provider.applyHit !== 'function') return;
this.removeTarget(provider);
const pr = Number.isFinite(priority) ? priority : 0;
let i = this._provN;
while (i > 0 && this._provPrio[i - 1] > pr) i--;
this._prov.splice(i, 0, provider); this._provPrio.splice(i, 0, pr);
this._provN = this._prov.length;
}

removeTarget(provider) {
const i = this._prov.indexOf(provider);
if (i >= 0) { this._prov.splice(i, 1); this._provPrio.splice(i, 1); this._provN = this._prov.length; }
}

get targetCount() { return this._provN; }
targetAt(i) { return i >= 0 && i < this._provN ? this._prov[i] : null; }


_frame(id) {
if (!this._polFrame) return false;
FRAME.x = 0; FRAME.halfWidth = 0; FRAME.z0 = FIRE.muzzleOffset[2]; FRAME.z1 = WORLD.spawnZ; FRAME.tx = NaN; FRAME.tz = NaN; FRAME.radius = 0;
return this._policy.weaponFrame(id, FRAME) !== false;
}










storeWeapon(id) {
const idx = WEAPON_IDS.indexOf(id);
if (idx < 0) { warnOnce('weapons.unknown.' + id, 'weapons.storeWeapon: unknown weapon id ' + id); return false; }
if (this._storedN >= SLOTS) {
this._emitRefund();
return false;
}
this._stored[this._storedN++] = idx;
P_WSTORED.id = id; P_WSTORED.slots = this._storedN;
this._emit('weapon:stored', P_WSTORED);
return true;
}







requestFire() {
if (!this.canFire) return false;
this._fireReq = true;
return true;
}


_emitRefund() {
const squad = this.ctx.squad;
P_COIN.amount = PICKUPS.replaceRefund; P_COIN.source = 'refund';
P_COIN.x = squad ? squad.x : 0; P_COIN.y = REFUND_Y; P_COIN.z = 0;
this._emit('coin:pickup', P_COIN);
}








_stepStored() {
if (this._fireReq) {
this._fireReq = false;
if (this._storedN > 0 && this._w === W_NONE) {
const idx = this._stored[0];
for (let i = 1; i < this._storedN; i++) this._stored[i - 1] = this._stored[i];
this._storedN--;
this._stored[this._storedN] = W_NONE;
this.startWeapon(WEAPON_IDS[idx]);
}
}
if (this._storedN === 0) return;
const level = this.ctx.level;
const phase = level ? level.phase : null;
if (phase !== 'won' && phase !== 'lost') return;
const n = phase === 'won' ? this._storedN : 0;
this._storedN = 0;
this._stored.fill(W_NONE);
for (let i = 0; i < n; i++) this._emitRefund();
}






startWeapon(id) {
const idx = WEAPON_IDS.indexOf(id);
if (idx < 0) { warnOnce('weapons.unknown.' + id, 'weapons.startWeapon: unknown weapon id ' + id); return; }
if (this._w !== W_NONE) {

this._emitRefund();
P_WEND.id = WEAPON_IDS[this._w];
const wasLaser = this._w === W_LASER;
this._w = W_NONE;
this._emit('weapon:end', P_WEND);
if (wasLaser && idx !== W_LASER) { this._beams = 0; this._setLaserLight(false); }
}
const def = WEAPONS[WEAPON_KEYS[idx]];
this._w = idx;
this._wLeft = def.duration;
this._spin = 0;
this._rocketTimer = 0;
this._railTimer = 0;
this._laserSparkT = 0;
if (idx === W_LASER) this._setLaserLight(true);
P_WSTART.id = id; P_WSTART.duration = def.duration;
this._emit('weapon:start', P_WSTART);
}






startGear(id) {
const ctx = this.ctx;
const squad = ctx.squad;
if (id === ID_ARMOR) {
const C = squad ? squad.count : 0;
if (squad && typeof squad.setArmor === 'function') squad.setArmor(C < GEAR.armor.platesCap ? C : GEAR.armor.platesCap);
this._armorOn = true;
this._gear[ID_ARMOR] = GEAR.armor.duration;
this._emitGearStart(ID_ARMOR, GEAR.armor.duration);
} else if (id === ID_MAGNET) {
if (this._magnetOn) {
P_COIN.amount = PICKUPS.duplicateCoins; P_COIN.source = 'duplicate';
P_COIN.x = squad ? squad.x : 0; P_COIN.y = REFUND_Y; P_COIN.z = 0;
this._emit('coin:pickup', P_COIN);
return;
}
const pickups = ctx.pickups;
if (pickups && typeof pickups.setMagnet === 'function') pickups.setMagnet(GEAR.magnet.radius);
this._magnetOn = true;
this._gear[ID_MAGNET] = GEAR.magnet.duration;
this._emitGearStart(ID_MAGNET, GEAR.magnet.duration);
} else if (id === ID_CHIP) {
this._chipLeft = GEAR.chip.duration;
this._gear[ID_CHIP] = this._chipLeft;
this._emitGearStart(ID_CHIP, GEAR.chip.duration);
} else if (id === ID_BOOSTER) {
this._boosterLeft = GEAR.booster.duration;
this._gear[ID_BOOSTER] = this._boosterLeft;
this._emitGearStart(ID_BOOSTER, GEAR.booster.duration);
} else {
warnOnce('weapons.unknownGear.' + id, 'weapons.startGear: unknown gear id ' + id);
}
}


pauseTimers(on) { this._paused = !!on; }

_emitGearStart(id, duration) {
P_GSTART.id = id; P_GSTART.duration = duration;
this._emit('gear:start', P_GSTART);
}


_endGear(id) {
if (id === ID_ARMOR) this._armorOn = false;
else if (id === ID_MAGNET) {
this._magnetOn = false;
const pickups = this.ctx.pickups;
if (pickups && typeof pickups.setMagnet === 'function') pickups.setMagnet(GEAR.magnet.baseRadius);
} else if (id === ID_CHIP) this._chipLeft = 0;
else if (id === ID_BOOSTER) this._boosterLeft = 0;
delete this._gear[id];
P_GEND.id = id;
this._emit('gear:end', P_GEND);
}

_endWeapon() {
const was = this._w;
if (was === W_NONE) return;
this._w = W_NONE;
this._wLeft = 0;
this._spin = 0;
if (was === W_LASER) { this._beams = 0; this._setLaserLight(false); }
P_WEND.id = WEAPON_IDS[was];
this._emit('weapon:end', P_WEND);
}

_emit(name, payload) {
const ev = this.ctx.events;
if (ev) ev.emit(name, payload);
}

_drop(name) {
const d = this.ctx.debug;
if (d && d.dropped) d.dropped[name] = (d.dropped[name] | 0) + 1;
}


_profileDamage() {
const p = this.ctx.profile;
return p && p.damage > 0 ? p.damage : FIRE.dmgBase;
}


_profileRate() {
const p = this.ctx.profile;
return p && p.fireRate > 0 ? p.fireRate : FIRE.rateBase;
}


_setLaserLight(on) {
const render = this.ctx.render;
const light = render && render.lights ? render.lights.laser : null;
this._laserLightOn = on;
if (!light) return;
if (on) {
if (light.color && typeof light.color.setHex === 'function') light.color.setHex(WEAPONS.laser.color);
light.distance = LASER_LIGHT_DISTANCE;
light.intensity = LASER_LIGHT_INTENSITY;
if (light.visible === false) light.visible = true;
} else {
light.intensity = 0;
}
}




step(dt) {
if (!this._inited) return;
const ctx = this.ctx;
this._t += dt;
this._stepStored();
this._stepTimers(dt);
this._detectQueries();

const squad = ctx.squad || null;
const C = squad !== null ? squad.count : 0;
this._shotCount = 0;
this._aimOn = this._computeAim(squad);

if (C > 0 && squad !== null) {
if (this._w === W_LASER) {
this._stepLaser(dt, C, squad);
if (this._polAdd > 0) this._fireRifles(dt, C, squad);
} else {
this._beams = 0;
this._fireRifles(dt, C, squad);
if (this._w === W_ROCKET) this._stepRocketLauncher(dt, squad);
else if (this._w === W_RAIL) this._stepRailgun(dt, squad);
}
} else {
this._beams = 0;
}

this._updateBroadphase();
this._stepBullets(dt);
this._stepRockets(dt);
this._stepRailVisual(dt);
this._stepShake(dt);
this._stepDiagnostics(dt, C);

if (this._shotCount > 0) {

P_SHOT.count = this._shotCount;
P_SHOT.x = squad !== null ? squad.x : 0;
P_SHOT.z = 0;
P_SHOT.weapon = SHOT_LABEL[this._cfgKind] || 'rifle';
this._emit('shot', P_SHOT);
}
}






_stepDiagnostics(dt, C) {
const dbg = this.ctx.debug;
if (!dbg) return;
const beams = this._w === W_LASER ? this._beams : 0;
this._winT += dt;
this._winShots += this._shotCount;
if (this._winT >= 1) {
dbg.shotsPerSec = Math.round(this._winShots / this._winT);
this._winT = 0;
this._winShots = 0;
}
dbg.laserBeams = beams;
if (!dbg.enabled) return;
const st = this.ctx.state;
const playing = !!st && typeof st.is === 'function' && st.is('playing');
if (!(C > 0) || !playing || this._shotCount > 0 || beams > 0) { this._noShotT = 0; return; }
this._noShotT += dt;
if (this._stallWarned || this._noShotT < NO_SHOT_WARN_S) return;

if (this._cfgS * this._cfgPer * this._cfgScale * this._noShotT < 2) return;
this._stallWarned = true;
warnOnce('weapons.noShots', 'weapons: no shot for ' + this._noShotT.toFixed(2) + ' s with C = ' + C
+ ' (shooters ' + this._cfgS + ', per ' + this._cfgPer + ', scale ' + this._cfgScale + ', weight ' + this._cfgWeight
+ ', weapon ' + (this.weapon || 'rifle') + ', aim ' + this._aimOn + ', bullets ' + this._n + ')');
}


_stepTimers(dt) {
if (!this._paused) {
if (this._w !== W_NONE) {
this._wLeft -= dt;
if (this._wLeft <= 0) this._endWeapon();
}
if (this._chipLeft > 0) {
this._chipLeft -= dt;
if (this._chipLeft <= 0) this._endGear(ID_CHIP);
else this._gear[ID_CHIP] = this._chipLeft;
}
if (this._boosterLeft > 0) {
this._boosterLeft -= dt;
if (this._boosterLeft <= 0) this._endGear(ID_BOOSTER);
else this._gear[ID_BOOSTER] = this._boosterLeft;
}
}
if (this._w === W_MINIGUN) this._spin += dt;
if (this._armorOn) {

const squad = this.ctx.squad;
if (squad && squad.armor <= 0) this._endGear(ID_ARMOR);
}
}


_detectQueries() {
const ctx = this.ctx;
const z = ctx.zombies, b = ctx.boss, g = ctx.gates, p = ctx.pickups;
this._zSeg = !!z && typeof z.hitTestSeg === 'function';
this._bSeg = !!b && typeof b.hitTestSeg === 'function';
this._gSeg = !!g && typeof g.hitTestSeg === 'function';
this._pSeg = !!p && typeof p.hitTestSeg === 'function';
}










_computeAim(squad) {
const ctx = this.ctx;
const world = ctx.world;
const boss = ctx.boss;
this._aimBad = false;
this._aimYield = false;
if (!world || !world.bossActive || !boss || typeof boss.aimPoint !== 'function') return false;
boss.aimPoint(V_AIM);
const ax = V_AIM.x, ay = V_AIM.y, az = V_AIM.z;
if (!(ax - ax === 0 && ay - ay === 0 && az - az === 0)) { this._aimBad = true; return false; }
if (!(az < 0)) return false;
const sx = squad !== null ? squad.x : 0;
const dx = ax - sx;
if (dx * dx + az * az > BOSS_AIM_RANGE * BOSS_AIM_RANGE) return false;
const zombies = ctx.zombies;
if (zombies && typeof zombies.nearest === 'function' && zombies.nearest(sx, BOSS_AIM_YIELD_QZ, OUT_N)
&& OUT_N.z >= -BOSS_AIM_YIELD_M && OUT_N.z <= BOSS_AIM_YIELD_BEHIND) {
const hw = world.squadHalfWidth > 0 ? world.squadHalfWidth : 0;
const lx = OUT_N.x - sx;
const band = hw + BOSS_AIM_YIELD_PAD;
if (lx <= band && lx >= -band) { this._aimYield = true; this._yieldX = OUT_N.x; }
}
return true;
}


_inYieldColumn(x) {
if (!this._aimYield) return false;
const d = x - this._yieldX;
return d <= BOSS_AIM_YIELD_COL && d >= -BOSS_AIM_YIELD_COL;
}





_fireConfig(C) {
const w = this._polAdd > 0 ? W_NONE : this._w;
let rateMult = 1, pellets = 1, kind = K_RIFLE, spread = FIRE.bullet.spreadDeg, life = FIRE.bullet.life;
if (w === W_SHOTGUN) {
rateMult = WEAPONS.shotgun.rateMult;
pellets = WEAPONS.shotgun.pellets;
kind = K_SHOTGUN;
life = WEAPONS.shotgun.range / FIRE.bullet.speed;
} else if (w === W_MINIGUN) {
const spinUp = WEAPONS.minigun.spinUp;
const u = spinUp > 0 ? clamp(this._spin / spinUp, 0, 1) : 1;
rateMult = MINIGUN_SPIN_FROM + (WEAPONS.minigun.rateMult - MINIGUN_SPIN_FROM) * u;
kind = K_MINIGUN;
spread = WEAPONS.minigun.spreadDeg;
} else if (w === W_ROCKET) {
rateMult = WEAPONS.rocket.rifleKeep;
} else if (w === W_RAIL) {
rateMult = WEAPONS.railgun.rifleKeep;
}
const S = C < SHOOTERS ? C : SHOOTERS;
const per = this._profileRate() * this.fireRateMult * rateMult;
const target = S * per * pellets;
const spawn = target < FIRE.spawnRateCap ? target : FIRE.spawnRateCap;
const base = C / FIRE.weightDiv > 1 ? C / FIRE.weightDiv : 1;
this._cfgS = S;
this._cfgPer = per;
this._cfgPellets = pellets;
this._cfgKind = kind;
this._cfgSpread = spread * DEG;
this._cfgLife = life;
this._cfgScale = target > 0 ? spawn / target : 0;
this._cfgWeight = target > 0 ? base * (target / spawn) : base;
}


_cfgValid() {
const p = this._cfgPer, s = this._cfgScale, w = this._cfgWeight;
return p > 0 && p < Infinity && s > 0 && s < Infinity && w > 0 && w < Infinity;
}






_baseRifleConfig(C) {
if (!this._cfgWarned) {
this._cfgWarned = true;
warnOnce('weapons.fireConfig', 'weapons: invalid fire config (per ' + this._cfgPer + ', scale ' + this._cfgScale
+ ', weight ' + this._cfgWeight + ', aim ' + (this._aimBad ? 'non-finite' : 'ok') + ') - firing the base rifle config');
}
const S = C < SHOOTERS ? C : SHOOTERS;
const per = FIRE.rateBase;
const target = S * per;
const spawn = target < FIRE.spawnRateCap ? target : FIRE.spawnRateCap;
const base = C / FIRE.weightDiv > 1 ? C / FIRE.weightDiv : 1;
this._cfgS = S;
this._cfgPer = per;
this._cfgPellets = 1;
this._cfgKind = K_RIFLE;
this._cfgSpread = FIRE.bullet.spreadDeg * DEG;
this._cfgLife = FIRE.bullet.life;
this._cfgScale = target > 0 ? spawn / target : 0;
this._cfgWeight = target > 0 ? base * (target / spawn) : base;
}


_fireRifles(dt, C, squad) {
this._fireConfig(C);
if (this._aimBad || !this._cfgValid()) this._baseRifleConfig(C);
if (this._policy !== null) this._policyConfig(C);
const S = this._cfgS;
const adv = this._cfgPer * this._cfgScale * dt;
if (!(adv > 0)) return;
const phase = this._phase;
for (let k = 0; k < S; k++) {
let ph = phase[k] - adv;
let guard = 0;
while (ph <= 0 && guard < 4) {
ph += 1;
guard++;
this._shoot(k, squad);
}
phase[k] = ph > 0 ? ph : 1;
}
if (this._polAdd > 0 && (this._w === W_SHOTGUN || this._w === W_MINIGUN)) this._fireAdd(dt, squad);
}



_fireAdd(dt, squad) {
const sg = this._w === W_SHOTGUN, kind = sg ? K_SHOTGUN : K_MINIGUN, spinUp = WEAPONS.minigun.spinUp;
const pellets = sg ? WEAPONS.shotgun.pellets : 1, u = sg || !(spinUp > 0) ? 1 : clamp(this._spin / spinUp, 0, 1);
const S = this._cfgS, rate = S * this._cfgPer * this._cfgScale * this._polAdd * u / pellets;
this._cfgKind = kind; this._cfgPellets = pellets; this._cfgWeight /= KIND_DMG[kind];
if (sg) this._cfgLife = WEAPONS.shotgun.range / FIRE.bullet.speed;
this._addOn = true;
for (this._addAcc += rate * dt; this._addAcc >= 1; this._addAcc -= 1) {
this._shoot(this._addK, squad);
this._addK = this._addK + 1 < S ? this._addK + 1 : 0;
}
this._addOn = false;
}



_policyConfig(C) {
const p = this._policy;
const target = this._cfgS * this._cfgPer * this._cfgPellets;
let spawn = typeof p.rate === 'function' ? p.rate(C) : 0;
if (!(spawn > 0)) spawn = target < FIRE.spawnRateCap ? target : FIRE.spawnRateCap;
if (spawn > FIRE.spawnRateCap) spawn = FIRE.spawnRateCap;
const base = C / FIRE.weightDiv > 1 ? C / FIRE.weightDiv : 1;
if (target > 0) { this._cfgScale = spawn / target; this._cfgWeight = base * (target / spawn); }
this._polSpread = 0; this._laneHW = 0;
if (this._w === W_SHOTGUN && this._frame(WEAPONS.shotgun.id) && FRAME.halfWidth > 0) this._polSpread = Math.atan(FRAME.halfWidth / WEAPONS.shotgun.range);
else if (this._w === W_MINIGUN && this._frame(WEAPONS.minigun.id) && FRAME.halfWidth > 0) { this._laneX = FRAME.x; this._laneHW = FRAME.halfWidth; this._laneZ = FRAME.z1; }
}



_shoot(k, squad) {
const rng = this.ctx.rngShot, p = this._policy;
squad.shooterPosition(k, V_POS);
let ox = V_POS.x, oy = V_POS.y, oz = V_POS.z;
const kind = this._cfgKind, life = this._cfgLife, speed = FIRE.bullet.speed;
let w = this._cfgWeight, ax = 0, az = -1, vy = 0, spread = this._cfgSpread, fan = WEAPONS.shotgun.fanDeg * DEG;
let lane = false;
if (p !== null) {
const o = SHOT;
o.ox = ox; o.oy = oy; o.oz = oz; o.dirX = 0; o.dirZ = -1; o.weight = 1;
o.tracerY = typeof p.tracerY === 'number' ? p.tracerY : NaN; o.spread = 0; o.bossOnly = false; o.lane = this._addOn;
if (p.shot(k, o) === false) return;
w *= o.weight;
if (!(w > 0)) return;
ox = o.ox; oy = o.oy; oz = o.oz; ax = o.dirX; az = o.dirZ;
const l = Math.sqrt(ax * ax + az * az);
if (l > EPS) { ax /= l; az /= l; } else { ax = 0; az = -1; }
if (o.tracerY === o.tracerY) vy = (o.tracerY - oy) / life;
spread = o.spread > 0 ? o.spread : 0;
if (this._polSpread > 0 && this._polSpread < fan) fan = this._polSpread;
SP[SP_BOSS] = o.bossOnly === true ? 1 : 0;
lane = this._laneHW > 0 && kind === K_MINIGUN && o.bossOnly !== true;
} else if (this._aimOn && !this._inYieldColumn(ox)) {
const dx = V_AIM.x - ox, dz = V_AIM.z - oz;
const l = Math.sqrt(dx * dx + dz * dz);
if (l > BOSSES.radius) {
ax = dx / l; az = dz / l;

const reach = l - BOSSES.radius;
if (BOSS_TRACER_Y > oy) vy = (BOSS_TRACER_Y - oy) * speed / (reach > 1 ? reach : 1);
}
}
SP[SP_VY] = vy;
const pellets = this._cfgPellets, gap = pellets > 1 ? (2 * fan) / (pellets - 1) : 0;
for (let q = 0; q < pellets; q++) {
let a = rng ? rng.range(-spread, spread) : 0;
if (pellets > 1) a += -fan + q * gap;
const c = Math.cos(a), s = Math.sin(a);
SP[0] = ox; SP[1] = oy; SP[2] = oz; SP[3] = ax * c - az * s; SP[4] = ax * s + az * c; SP[5] = speed; SP[6] = life; SP[7] = w;
if (lane) this._toLane(rng);
this._spawn(kind);
}
SP[SP_BOSS] = 0;
squad.setFireVisual(k);
SP[0] = ox; SP[1] = oy; SP[2] = oz;
if (this._w !== W_LASER) this._flash(kind === K_SHOTGUN ? FLASH_SCALE_SHOTGUN : (kind === K_MINIGUN ? FLASH_SCALE_MINIGUN : 1));
this._shotCount++;
}



_toLane(rng) {
const ox = SP[0], oz = SP[2], dz = SP[4], reach = SP[5] * SP[6];
const d = oz - this._laneZ < reach ? oz - this._laneZ : reach;
if (!(d > 0)) return;
const hw = this._laneHW, lx = this._laneX;
if (!this._addOn && dz < -EPS) { const e = ox + SP[3] * d / -dz - lx; if (e <= hw && e >= -hw) return; }
const ex = lx + (rng ? rng.range(-hw, hw) : 0) - ox, l = Math.sqrt(ex * ex + d * d);
SP[3] = ex / l; SP[4] = -d / l;
}


_spawn(kind) {
if (this._n >= POOL) { this._drop('weapons.bullets'); return false; }
const x = SP[0], y = SP[1], z = SP[2], dx = SP[3], dz = SP[4], speed = SP[5], life = SP[6], weight = SP[7];
const i = this._n++;
this._bx[i] = x; this._by[i] = y; this._bz[i] = z;
this._bpx[i] = x; this._bpz[i] = z;
this._bdx[i] = dx; this._bdz[i] = dz;
this._bspd[i] = speed; this._blife[i] = life;
this._bw[i] = weight; this._bage[i] = 0;
this._bkind[i] = kind;


this._bvy[i] = kind === K_DRONE && y > FIRE.bullet.y ? -(y - FIRE.bullet.y) * speed / DRONE_DROP_M : SP[SP_VY];
this._bboss[i] = SP[SP_BOSS];
return true;
}


_free(i) {
const last = --this._n;
if (i === last) return;
this._bx[i] = this._bx[last]; this._by[i] = this._by[last]; this._bz[i] = this._bz[last];
this._bpx[i] = this._bpx[last]; this._bpz[i] = this._bpz[last];
this._bdx[i] = this._bdx[last]; this._bdz[i] = this._bdz[last]; this._bvy[i] = this._bvy[last];
this._bspd[i] = this._bspd[last]; this._blife[i] = this._blife[last];
this._bw[i] = this._bw[last]; this._bage[i] = this._bage[last];
this._bkind[i] = this._bkind[last];
this._bboss[i] = this._bboss[last];
}


_stepBullets(dt) {
if (this._n === 0) return;
const ctx = this.ctx;
const world = ctx.world;
const road = world ? world.roadSpeed * dt : 0;
const zombies = ctx.zombies || null;
const boss = world && world.bossActive && ctx.boss ? ctx.boss : null;
const gates = ctx.gates || null;
const pickups = ctx.pickups || null;
const yMin = FIRE.bullet.y;
const yMax = BOSS_TRACER_Y_MAX;
const bx = this._bx, by = this._by, bz = this._bz, bdx = this._bdx, bdz = this._bdz, bvy = this._bvy;
const bspd = this._bspd, blife = this._blife, bage = this._bage, bkind = this._bkind, bboss = this._bboss;
const crowdOnly = this._policy !== null && this._policy.crowdOnly === true;
let i = 0;
while (i < this._n) {
const spd = bspd[i];
const px = bx[i], pz = bz[i];
const nx = px + bdx[i] * spd * dt;
const nz = pz + bdz[i] * spd * dt;
this._bpx[i] = px; this._bpz[i] = pz;
bx[i] = nx; bz[i] = nz;


let y = by[i] + bvy[i] * dt;
const lo = y < yMin, hi = y > yMax;
if (lo) y = yMin;
if (hi) y = yMax;
if (lo || hi) bvy[i] = 0;
by[i] = y;
blife[i] -= dt;
bage[i] += dt;
const drone = bkind[i] === K_DRONE;
const bossOnly = bboss[i] === 1;

SEG[0] = px; SEG[1] = pz + road; SEG[2] = nx; SEG[3] = nz;
const hit = bossOnly ? this._sweep(null, boss, null, null, BULLET_R, false)
: this._sweep(zombies, crowdOnly && !drone ? null : boss, drone ? null : gates, drone ? null : pickups, BULLET_R, true);
if (hit !== H_NONE) {
this._applyBulletHit(hit, i, zombies, boss, gates, pickups);
this._free(i);
continue;
}
if (blife[i] <= 0) { this._free(i); continue; }
i++;
}
}









_sweep(zombies, boss, gates, pickups, radius, prov) {

const za = SEG[1], zb = SEG[3];
if (gates !== null && (za < zb ? za : zb) > this._gateReachZ) gates = null;
if (!this._zombiesAlive) zombies = null;
const np = prov ? this._provN : 0;
if (zombies === null && boss === null && gates === null && pickups === null && np === 0) return H_NONE;
let boxed = false;
let best = H_NONE, bestT = 2;
if (zombies !== null) {
let h;
if (this._zSeg) h = zombies.hitTestSeg(SEG, radius, OUT_Z);
else { boxSeg(); boxed = true; h = zombies.hitTestSegment(SEGT[0], SEGT[1], SEGT[2], SEGT[3], radius, OUT_Z); }
if (h) { best = H_ZOMBIE; bestT = OUT_Z.t; this._hx = OUT_Z.x; this._hz = OUT_Z.z; }
}
for (let p = 0; p < np; p++) {
const pv = this._prov[p];
if (pv.alive === 0) continue;
if (pv.hitTestSeg(SEG, radius, OUT_P) && OUT_P.t < bestT) {
best = H_PROV; bestT = OUT_P.t; this._hx = OUT_P.x; this._hz = OUT_P.z; this._hitProv = p;
OUT_PW.id = OUT_P.id; OUT_PW.x = OUT_P.x; OUT_PW.y = OUT_P.y; OUT_PW.z = OUT_P.z;
}
}
if (boss !== null) {
let h;
if (this._bSeg) h = boss.hitTestSeg(SEG, radius, OUT_B);
else { if (!boxed) { boxSeg(); boxed = true; } h = boss.hitTestSegment(SEGT[0], SEGT[1], SEGT[2], SEGT[3], radius, OUT_B); }
if (h && OUT_B.t < bestT) { best = H_BOSS; bestT = OUT_B.t; this._hx = OUT_B.x; this._hz = OUT_B.z; }
}
if (gates !== null) {
let h;
if (this._gSeg) h = gates.hitTestSeg(SEG, OUT_G);
else { if (!boxed) { boxSeg(); boxed = true; } h = gates.hitTestSegment(SEGT[0], SEGT[1], SEGT[2], SEGT[3], OUT_G); }
if (h && OUT_G.t < bestT) { best = H_GATE; bestT = OUT_G.t; this._hx = OUT_G.x; this._hz = OUT_G.z; }
}
if (pickups !== null) {
let h;
if (this._pSeg) h = pickups.hitTestSeg(SEG, OUT_C);
else { if (!boxed) { boxSeg(); boxed = true; } h = pickups.hitTestSegment(SEGT[0], SEGT[1], SEGT[2], SEGT[3], OUT_C); }
if (h && OUT_C.t < bestT) { best = H_CRATE; bestT = OUT_C.t; this._hx = OUT_C.x; this._hz = OUT_C.z; }
}
return best;
}


_bossLine(boss, radius, out) {
if (this._bSeg) return boss.hitTestSeg(SEGL, radius, out);
return boss.hitTestSegment(SEGL[0], SEGL[1], SEGL[2], SEGL[3], radius, out);
}






_updateBroadphase() {
const ctx = this.ctx;
const gates = ctx.gates;
let reach = -Infinity;
if (gates) {
const ev = gates.activeEvent;
if (ev) reach = ev.z + GATE_RULES_DEPTH * 0.5 + 0.05;
}
this._gateReachZ = reach;
const zombies = ctx.zombies;
this._zombiesAlive = !zombies || typeof zombies.alive !== 'number' || zombies.alive > 0;
}


_applyBulletHit(hit, i, zombies, boss, gates, pickups) {
const w = this._bw[i];
const kind = this._bkind[i];
if (hit === H_ZOMBIE) {
zombies.damage(OUT_Z.id, w * this._profileDamage() * this.damageMult * KIND_DMG[kind], OUT_Z.x, OUT_Z.y, OUT_Z.z, 'bullet');
} else if (hit === H_BOSS) {
boss.damage(w * this._profileDamage() * this.damageMult * KIND_DMG[kind], w * KIND_GATE[kind], OUT_B.x, OUT_B.y, OUT_B.z);
} else if (hit === H_GATE) {
const g = OUT_G.gate;
if (g) gates.applyHit(g.id, w * KIND_GATE[kind], OUT_G.x, OUT_G.y, OUT_G.z);
} else if (hit === H_CRATE) {
pickups.hit(OUT_C.id);
} else if (hit === H_PROV) {

this._prov[this._hitProv].applyHit(OUT_PW.id, w * this._profileDamage() * this.damageMult * KIND_DMG[kind], kind === K_DRONE ? 1 : this._pierce,
OUT_PW.x, OUT_PW.y, OUT_PW.z, 'bullet');
}
}


_provCircle(x, z, r, dmg, cause) {
for (let p = 0; p < this._provN; p++) {
const pv = this._prov[p];
if (pv.alive !== 0 && typeof pv.damageInCircle === 'function') pv.damageInCircle(x, z, r, dmg, cause);
}
}

_provLine(x, z0, hw, dmg, cause, zEnd) {
for (let p = 0; p < this._provN; p++) {
const pv = this._prov[p];
if (pv.alive !== 0 && typeof pv.damageInLine === 'function') pv.damageInLine(x, z0, hw, dmg, cause, Infinity, zEnd);
}
}


_flash(scale) {
const x = SP[0], y = SP[1], z = SP[2];
const m = this._mHead;
this._mHead = m + 1 < MUZZLE_POOL ? m + 1 : 0;
const rng = this.ctx.rngFx;
this._mx[m] = x; this._my[m] = y; this._mz[m] = z;
this._mBirth[m] = this._t;
this._mScale[m] = scale * (1 + (rng ? rng.range(-MUZZLE_SCALE_JITTER, MUZZLE_SCALE_JITTER) : 0));
this._mRoll[m] = rng ? rng.range(0, Math.PI * 2) : 0;
}



_stepRocketLauncher(dt, squad) {
this._rocketTimer -= dt;
if (this._rocketTimer > 0) return;
this._rocketTimer += WEAPONS.rocket.every;
if (this._rocketTimer < 0) this._rocketTimer = 0;
this._launchRocket(squad);
}

_launchRocket(squad) {
if (this._rn >= ROCKET_POOL) { this._drop('weapons.rockets'); return; }
const x = squad.x;
const z = squad.centerZ;
let dx = 0, dz = -1;
let reach = WEAPONS.rocket.maxRange, rad = 0, fly = 0;
if (this._frame(WEAPONS.rocket.id)) {


fly = FRAME.tx === FRAME.tx && FRAME.tz === FRAME.tz ? 1 : 0;
const ax = (fly ? FRAME.tx : FRAME.x) - x, az = (fly ? FRAME.tz : FRAME.z1) - z;
const l = Math.sqrt(ax * ax + az * az);
if (l > EPS) { dx = ax / l; dz = az / l; if (l < reach) reach = l; }
rad = FRAME.radius;
} else if (this._aimOn && !this._aimYield) {
const ax = V_AIM.x - x, az = V_AIM.z - z;
const l = Math.sqrt(ax * ax + az * az);
if (l > BOSSES.radius) { dx = ax / l; dz = az / l; }
}
const r = this._rn++;
this._rreach[r] = reach; this._rrad[r] = rad; this._rfly[r] = fly;
this._rx[r] = x; this._ry[r] = ROCKET_LAUNCH_Y; this._rz[r] = z;
this._rpx[r] = x; this._rpz[r] = z;
this._rdx[r] = dx; this._rdz[r] = dz;
this._rdist[r] = 0;
this._rsmoke[r] = 0;
const rng = this.ctx.rngFx;
this._rroll[r] = rng ? rng.range(0, Math.PI * 2) : 0;
SP[0] = x; SP[1] = ROCKET_LAUNCH_Y; SP[2] = z;
this._flash(FLASH_SCALE_HEAVY);
}

_freeRocket(r) {
const last = --this._rn;
if (r === last) return;
this._rx[r] = this._rx[last]; this._ry[r] = this._ry[last]; this._rz[r] = this._rz[last];
this._rpx[r] = this._rpx[last]; this._rpz[r] = this._rpz[last];
this._rdx[r] = this._rdx[last]; this._rdz[r] = this._rdz[last];
this._rdist[r] = this._rdist[last]; this._rsmoke[r] = this._rsmoke[last]; this._rroll[r] = this._rroll[last];
this._rreach[r] = this._rreach[last]; this._rrad[r] = this._rrad[last]; this._rfly[r] = this._rfly[last];
}


_stepRockets(dt) {
if (this._rn === 0) return;
const ctx = this.ctx;
const world = ctx.world;
const roadSpeed = world ? world.roadSpeed : 0;
const road = roadSpeed * dt;
const zombies = ctx.zombies || null;
const boss = world && world.bossActive && ctx.boss ? ctx.boss : null;
const gates = ctx.gates || null;
const pickups = ctx.pickups || null;
const fx = ctx.fx || null;
const canEmit = fx !== null && typeof fx.emit === 'function';
const speed = WEAPONS.rocket.speed;
let r = 0;
while (r < this._rn) {
const px = this._rx[r], pz = this._rz[r];
const nx = px + this._rdx[r] * speed * dt;
const nz = pz + this._rdz[r] * speed * dt;
this._rpx[r] = px; this._rpz[r] = pz;
this._rx[r] = nx; this._rz[r] = nz;
this._rdist[r] += speed * dt;
this._rroll[r] += ROCKET_SPIN * dt;

this._rsmoke[r] -= dt;
if (this._rsmoke[r] <= 0) {
this._rsmoke[r] += ROCKET_SMOKE_EVERY;
if (canEmit) {
O_SMOKE.vx = 0; O_SMOKE.vy = ROCKET_SMOKE_RISE; O_SMOKE.vz = roadSpeed;
fx.emit('smoke', nx - this._rdx[r] * ROCKET_TAIL, this._ry[r], nz - this._rdz[r] * ROCKET_TAIL, 1, O_SMOKE);
}
}
SEG[0] = px; SEG[1] = pz + road; SEG[2] = nx; SEG[3] = nz;
const hit = this._rfly[r] === 1 ? this._sweep(null, boss, null, null, ROCKET_RADIUS, false)
: this._sweep(zombies, boss, gates, pickups, ROCKET_RADIUS, true);
RAD[0] = this._rrad[r];
if (hit !== H_NONE) {
const gateId = hit === H_GATE && OUT_G.gate ? OUT_G.gate.id : -1;
const crateId = hit === H_CRATE ? OUT_C.id : -1;
this._detonate(this._hx, this._hz, gateId, crateId);
this._freeRocket(r);
continue;
}
if (this._rdist[r] >= this._rreach[r]) {
this._detonate(nx, nz, -1, -1);
this._freeRocket(r);
continue;
}
r++;
}
}








_detonate(x, z, directGateId, directCrateId) {
const ctx = this.ctx;
const def = WEAPONS.rocket;
const dmg = this.squadDps() * def.dpsSeconds;
const gateW = def.gateHits * this._baseWeight();
const own = RAD[0] > 0;
const splash = own ? RAD[0] : def.splash;
RAD[0] = 0;
const zombies = ctx.zombies;
if (zombies && dmg > 0) zombies.damageInCircle(x, z, splash, dmg, 'explosion');
if (this._provN > 0 && dmg > 0) this._provCircle(x, z, splash, dmg, 'explosion');
const world = ctx.world;
const boss = ctx.boss;
if (boss && world && world.bossActive) {
SEGL[0] = x; SEGL[1] = z; SEGL[2] = x; SEGL[3] = z;
if (this._bossLine(boss, own ? splash : ROCKET_SPLASH, OUT_LB)) boss.damage(dmg, gateW, x, BOSSES.coreY, z);
}
const gates = ctx.gates;
if (gates) {
if (directGateId >= 0) gates.applyHit(directGateId, gateW, x, FIRE.bullet.y, z);
const ev = gates.activeEvent;
if (ev && ev.lanes) {
const lanes = ev.lanes;
for (let l = 0; l < lanes.length; l++) {
const g = lanes[l];
if (!g || g.id === directGateId || g.op === 'item') continue;
if (g.state !== 'armed' && g.state !== 'locked') continue;
if (!(g.z < WORLD.gateStopZ)) continue;
const ddx = g.x - x, ddz = g.z - z;
if (ddx > ROCKET_GATE_REACH_X || ddx < -ROCKET_GATE_REACH_X || ddz > ROCKET_GATE_REACH_Z || ddz < -ROCKET_GATE_REACH_Z) continue;
gates.applyHit(g.id, gateW, x, FIRE.bullet.y, z);
}
}
}
if (directCrateId >= 0) {
const pickups = ctx.pickups;
if (pickups) for (let h = 0; h < PICKUPS.crate.hitsToOpen; h++) pickups.hit(directCrateId);
}
P_EXPLOSION.x = x; P_EXPLOSION.z = z; P_EXPLOSION.radius = splash; P_EXPLOSION.kind = 'rocket';
this._emit('explosion', P_EXPLOSION);
P_FIRE.id = def.id; P_FIRE.x = x; P_FIRE.z = z;
this._emit('weapon:fire', P_FIRE);
const fx = ctx.fx;
if (fx) {
if (typeof fx.addTrauma === 'function') fx.addTrauma(def.trauma);
if (typeof fx.fovKick === 'function') fx.fovKick(def.fovKick, JUICE.fovKick.seconds);
}
}



_stepRailgun(dt, squad) {
this._railTimer -= dt;
if (this._railTimer > 0) return;
this._railTimer += WEAPONS.railgun.every;
if (this._railTimer < 0) this._railTimer = 0;
this._fireRail(squad);
}







_fireRail(squad) {
const ctx = this.ctx;
const def = WEAPONS.railgun;
const framed = this._frame(def.id);
const x = framed ? FRAME.x : squad.x;
const y = framed ? squad.shooterPosition(0, V_POS).y : FIRE.bullet.y;
const z0 = framed ? FRAME.z0 : FIRE.muzzleOffset[2];
const z1 = framed ? FRAME.z1 : WORLD.spawnZ;
const zs = framed ? z0 : 0;
const dmg = this.squadDps() * def.dpsSeconds;
const gateW = def.gateHits * this._baseWeight();
const zombies = ctx.zombies;
if (zombies && dmg > 0) zombies.damageInLine(x, zs, def.halfWidth, dmg, 'bullet', Infinity, z1);
if (this._provN > 0 && dmg > 0) this._provLine(x, zs, framed && FRAME.halfWidth > 0 ? FRAME.halfWidth : def.halfWidth, dmg, 'bullet', z1);
const world = ctx.world;
const boss = ctx.boss;
SEGL[0] = x; SEGL[1] = zs; SEGL[2] = x; SEGL[3] = z1;
if (boss && world && world.bossActive && this._bossLine(boss, RAIL_HW, OUT_LB)) {
boss.damage(dmg, gateW, OUT_LB.x, BOSSES.coreY, OUT_LB.z);
}
GW[0] = gateW;
this._gatesAlongLine();


this._railT = 0;
this._railOn = true;
this._railX = x; this._railY = y; this._railZ0 = z0; this._railZ1 = z1;
this._railJitT = 0;
this._jitterRail();
SP[0] = x; SP[1] = y; SP[2] = z0;
this._flash(FLASH_SCALE_HEAVY);
squad.setFireVisual(0);
const fx = ctx.fx;
if (fx) {
if (typeof fx.flash === 'function') fx.flash(PALETTE.flash.white, def.flash, RAIL_FLASH_ALPHA);
if (typeof fx.emit === 'function') {
O_SPARK.vx = 0; O_SPARK.vy = 1; O_SPARK.vz = -6;
fx.emit('spark', x, y, z0, SPARKS_RAIL, O_SPARK);
}
}
P_FIRE.id = def.id; P_FIRE.x = x; P_FIRE.z = z0;
this._emit('weapon:fire', P_FIRE);
}


_jitterRail() {
const rng = this.ctx.rngFx;
const pts = this._railPts;
for (let i = 0; i <= RAIL_SEGMENTS; i++) {
const edge = i < RAIL_SEGMENTS - i ? i : RAIL_SEGMENTS - i;
const taper = edge < 3 ? edge / 3 : 1;
pts[i * 2] = rng ? rng.range(-RAIL_JITTER, RAIL_JITTER) * taper : 0;
pts[i * 2 + 1] = rng ? rng.range(-RAIL_JITTER, RAIL_JITTER) * 0.6 * taper : 0;
}
}

_stepRailVisual(dt) {
if (!this._railOn || this._railT >= RAIL_SHOW) return;
this._railT += dt;
this._railJitT += dt;
if (this._railJitT >= RAIL_REJITTER) { this._railJitT = 0; this._jitterRail(); }
}






_gatesAlongLine() {
const gates = this.ctx.gates;
const weight = GW[0];
if (!gates || !(weight > 0)) return;
const x0 = SEGL[0], z0 = SEGL[1], x1 = SEGL[2], z1 = SEGL[3];
const dx = x1 - x0, dz = z1 - z0;
const len = Math.sqrt(dx * dx + dz * dz);
if (!(len > EPS)) return;
const ux = dx / len, uz = dz / len;
const auz = uz < 0 ? -uz : uz;
const hop = (GATE_RULES_DEPTH + 0.02) / (auz > 0.1 ? auz : 0.1);
let sx = x0, sz = z0;
const typed = this._gSeg;
for (let it = 0; it < GATE_ITER_MAX; it++) {
SEGW[0] = sx; SEGW[1] = sz; SEGW[2] = x1; SEGW[3] = z1;
if (!(typed ? gates.hitTestSeg(SEGW, OUT_L) : gates.hitTestSegment(SEGW[0], SEGW[1], SEGW[2], SEGW[3], OUT_L))) break;
const g = OUT_L.gate;
if (g) gates.applyHit(g.id, weight, OUT_L.x, OUT_L.y, OUT_L.z);
sx = OUT_L.x + ux * hop;
sz = OUT_L.z + uz * hop;
if ((sx - x0) * ux + (sz - z0) * uz >= len) break;
}
}









_stepLaser(dt, C, squad) {
const ctx = this.ctx;
const def = WEAPONS.laser;
const S = C < SHOOTERS ? C : SHOOTERS;
let beams = Math.floor(S / def.perBeam);
if (beams < def.minBeams) beams = def.minBeams;
if (beams > def.maxBeams) beams = def.maxBeams;
if (beams > LASER_MAX) beams = LASER_MAX;
this._beams = beams;
const dmg = (def.dpsMult * this.squadDps() / beams) * dt;
const gateW = def.gateHitsPerSec * this._baseWeight() * dt;
const hw = def.halfWidth;
const framed = this._frame(def.id);
const aim = this._aimOn && !framed;
const zombies = ctx.zombies || null;
const world = ctx.world;
const boss = world && world.bossActive && ctx.boss ? ctx.boss : null;
for (let b = 0; b < beams; b++) {
const k = S >= beams ? Math.floor((b + 0.5) * S / beams) : b % S;
squad.shooterPosition(k, V_POS);
let ox = V_POS.x, oz = V_POS.z;
const oy = V_POS.y;
if (framed) { ox = FRAME.x + FRAME.halfWidth * (2 * (b + 0.5) / beams - 1); oz = FRAME.z0; }
const zFar = framed ? FRAME.z1 : WORLD.spawnZ;
let ex = ox, ez = zFar, dx = 0, dy = 0, dz = -1, len = oz - zFar;
let aimed = false;
if (aim && !this._inYieldColumn(ox)) {
const ax = V_AIM.x - ox, ay = BOSSES.coreY - oy, az = V_AIM.z - oz;
const l = Math.sqrt(ax * ax + ay * ay + az * az);
if (l > BOSSES.radius) {
ex = V_AIM.x; ez = V_AIM.z;
dx = ax / l; dy = ay / l; dz = az / l; len = l;
aimed = true;
}
}
this._lox[b] = ox; this._loy[b] = oy; this._loz[b] = oz;
this._ldx[b] = dx; this._ldy[b] = dy; this._ldz[b] = dz; this._llen[b] = len;

if (zombies !== null && dmg > 0) {
const lateral = ex - ox;
if (!aimed || (lateral < hw && lateral > -hw)) {
zombies.damageInLine(ox, oz, hw, dmg, 'bullet', Infinity, aimed ? ez : zFar);
} else {
for (let s = 0; s < LASER_SLABS; s++) {
const za = oz + (ez - oz) * (s / LASER_SLABS);
const zb = oz + (ez - oz) * ((s + 1) / LASER_SLABS);
const xa = ox + lateral * (s / LASER_SLABS);
const xb = ox + lateral * ((s + 1) / LASER_SLABS);
const half = (xb > xa ? xb - xa : xa - xb) * 0.5;
zombies.damageInLine((xa + xb) * 0.5, za, hw + half, dmg, 'bullet', Infinity, zb);
}
}
}
if (this._provN > 0 && dmg > 0) this._provLine(ox, oz, hw, dmg, 'bullet', ez);
SEGL[0] = ox; SEGL[1] = oz; SEGL[2] = ex; SEGL[3] = ez;
if (boss !== null && this._bossLine(boss, LASER_HW, OUT_LB)) {
boss.damage(dmg, gateW, OUT_LB.x, BOSSES.coreY, OUT_LB.z);
}
GW[0] = gateW;
this._gatesAlongLine();
}


const fx = ctx.fx;
this._laserSparkT -= dt;
if (aim && this._laserSparkT <= 0) {
this._laserSparkT = LASER_SPARK_EVERY;
if (fx && typeof fx.emit === 'function') {
O_SPARK.vx = 0; O_SPARK.vy = 2; O_SPARK.vz = 3;
fx.emit('spark', V_AIM.x, BOSSES.coreY, V_AIM.z, SPARKS_LASER * beams, O_SPARK);
}
}
const render = ctx.render;
const light = render && render.lights ? render.lights.laser : null;
if (light && light.position) light.position.set(squad.x, LASER_LIGHT_Y, LASER_LIGHT_Z);
}


_stepShake(dt) {
this._shakeEst -= JUICE.shake.decay * dt;
if (this._shakeEst < 0) this._shakeEst = 0;
if (this._w !== W_MINIGUN || this._shotCount === 0) return;
const fx = this.ctx.fx;
if (!fx || typeof fx.addTrauma !== 'function') return;
const spinUp = WEAPONS.minigun.spinUp;
const u = spinUp > 0 ? clamp(this._spin / spinUp, 0, 1) : 1;
const target = Math.sqrt(WEAPONS.minigun.shake / JUICE.shake.x) * u;
if (this._shakeEst < target) {
fx.addTrauma(target - this._shakeEst);
this._shakeEst = target;
}
}




render(alpha) {
if (!this._inited) return;
const st = this.ctx.state;
if (st && typeof st.is === 'function' && !(st.is('playing') || st.is('paused'))) {

this._hideAll();
return;
}
const a = alpha > 0 ? (alpha < 1 ? alpha : 1) : 0;
RT[RT_ALPHA] = a;
RT[RT_TNOW] = this._t + a * STEP;
this._renderTracers();
this._renderMuzzles();
this._renderRockets();
this._renderLaser();
this._renderRail();
}

_hideAll() {
for (let i = 0; i < this._meshes.length; i++) {
const m = this._meshes[i];
if (!m.visible) continue;
if (m.isInstancedMesh) m.count = 0;
m.visible = false;
}
}








_renderTracers() {
const alpha = RT[RT_ALPHA];
const mesh = this.tracers;
const glow = this.tracerGlow;
const q = this.ctx.quality;
const params = q && q.params ? q.params : null;
let cap = params && params.tracers >= 0 ? params.tracers : TRACER_CAP;
if (cap > TRACER_CAP) cap = TRACER_CAP;
const n = this._n < cap ? this._n : cap;
const low = glow !== null && params !== null && params.bloom === 'off';
if (n === 0) {
if (mesh.visible) commitMesh(mesh, 0, true);
if (glow !== null && glow.visible) commitMesh(glow, 0, true);
return;
}
const m = mesh.instanceMatrix.array;
const col = mesh.instanceColor.array;
const gm = low ? glow.instanceMatrix.array : null;
const gc = low ? glow.instanceColor.array : null;

let cbx = 0, cby = 0, cbz = 1, crx = 1, cry = 0, crz = 0;
if (low) {
const render = this.ctx.render;
const cam = render && render.camera ? render.camera : null;
if (cam !== null && cam.matrixWorld) {
const e = cam.matrixWorld.elements;
crx = e[0]; cry = e[1]; crz = e[2];
cbx = e[8]; cby = e[9]; cbz = e[10];
}
}
const ext = alpha * STEP;
const thick = this._boosterLeft > 0 ? BOOSTER_TRACER_SCALE : 1;
const rifle = this._chipLeft > 0 ? C_CHIP : C_RIFLE;
TR_COL[0] = rifle[0]; TR_COL[1] = rifle[1]; TR_COL[2] = rifle[2];
TR_COL[3] = C_SHOTGUN[0]; TR_COL[4] = C_SHOTGUN[1]; TR_COL[5] = C_SHOTGUN[2];
TR_COL[6] = C_MINIGUN[0]; TR_COL[7] = C_MINIGUN[1]; TR_COL[8] = C_MINIGUN[2];
TR_COL[9] = C_DRONE[0]; TR_COL[10] = C_DRONE[1]; TR_COL[11] = C_DRONE[2];
TR_SCALE[K_RIFLE] = thick; TR_SCALE[K_SHOTGUN] = thick; TR_SCALE[K_MINIGUN] = thick * MINIGUN_TRACER_SCALE; TR_SCALE[K_DRONE] = thick;
const invBase = 1 / this._tracerLen;
const yMin = FIRE.bullet.y;
const yMax = BOSS_TRACER_Y_MAX;
const tracerLen = FIRE.tracerLength;
const glowK = TRACER_GLOW_GAIN * LOW_GLOW_NORM;
const bx = this._bx, by = this._by, bz = this._bz, bdx = this._bdx, bdz = this._bdz, bvy = this._bvy;
const bspd = this._bspd, bage = this._bage, bkind = this._bkind;
const clx0 = this._clipX0, clx1 = this._clipX1, clz = this._clipZ;
for (let i = 0; i < n; i++) {
const spd = bspd[i];
const dx = bdx[i], dz = bdz[i], vy = bvy[i];
const hx = bx[i] + dx * spd * ext;
const hz = bz[i] + dz * spd * ext;
let hy = by[i] + vy * ext;
if (hy < yMin) hy = yMin;
else if (hy > yMax) hy = yMax;
let L = tracerLen;
const travelled = (bage[i] + ext) * spd;
if (travelled < L) L = travelled > 0.05 ? travelled : 0.05;
const fy = spd > 0 ? vy / spd : 0;
let fl = Math.sqrt(dx * dx + fy * fy + dz * dz);
if (!(fl > EPS)) fl = 1;
const ux = dx / fl, uy = fy / fl, uz = dz / fl;
const h = L * 0.5;
const cx = hx - ux * h, cy = hy - uy * h, cz = hz - uz * h;
const k = bkind[i];
const clip = hz > clz && hx > clx0 && hx < clx1;
const s = clip ? 0 : TR_SCALE[k];

const zx = -ux, zy = -uy, zz = -uz;
let xx = zz, xz = -zx;
let xl = Math.sqrt(xx * xx + xz * xz);
if (xl < EPS) { xx = 1; xz = 0; xl = 1; }
xx /= xl; xz /= xl;
const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
const sz = clip ? 0 : L * invBase;
const o = i * 16;
m[o] = xx * s; m[o + 1] = 0; m[o + 2] = xz * s; m[o + 3] = 0;
m[o + 4] = yx * s; m[o + 5] = yy * s; m[o + 6] = yz * s; m[o + 7] = 0;
m[o + 8] = zx * sz; m[o + 9] = zy * sz; m[o + 10] = zz * sz; m[o + 11] = 0;
m[o + 12] = cx; m[o + 13] = cy; m[o + 14] = cz; m[o + 15] = 1;
const kc = k * 3;
const r = TR_COL[kc], g = TR_COL[kc + 1], b = TR_COL[kc + 2];
const o3 = i * 3;
if (!low) {
col[o3] = r; col[o3 + 1] = g; col[o3 + 2] = b;
continue;
}

let mx = r > g ? r : g;
if (b > mx) mx = b;
const inv = mx > 1 ? 1 / mx : 1;
col[o3] = r * inv; col[o3 + 1] = g * inv; col[o3 + 2] = b * inv;

let wx = uy * cbz - uz * cby, wy = uz * cbx - ux * cbz, wz = ux * cby - uy * cbx;
let wl = Math.sqrt(wx * wx + wy * wy + wz * wz);
if (wl < EPS) { wx = crx; wy = cry; wz = crz; wl = 1; }
wx /= wl; wy /= wl; wz /= wl;
const nx = wy * uz - wz * uy, ny = wz * ux - wx * uz, nz = wx * uy - wy * ux;
const gw = TRACER_GLOW_W * s, gl = L * TRACER_GLOW_LEN;
gm[o] = wx * gw; gm[o + 1] = wy * gw; gm[o + 2] = wz * gw; gm[o + 3] = 0;
gm[o + 4] = ux * gl; gm[o + 5] = uy * gl; gm[o + 6] = uz * gl; gm[o + 7] = 0;
gm[o + 8] = nx; gm[o + 9] = ny; gm[o + 10] = nz; gm[o + 11] = 0;
gm[o + 12] = cx; gm[o + 13] = cy; gm[o + 14] = cz; gm[o + 15] = 1;
gc[o3] = r * glowK; gc[o3 + 1] = g * glowK; gc[o3 + 2] = b * glowK;
}
commitMesh(mesh, n, true);
if (low) commitMesh(glow, n, true);
else if (glow !== null && glow.visible) commitMesh(glow, 0, true);
}



setTracerClip(x0, x1, z) { this._clipX0 = x0; this._clipX1 = x1; this._clipZ = z; }


_renderMuzzles() {
const tNow = RT[RT_TNOW];
const mesh = this.muzzles;
const render = this.ctx.render;
const cam = render && render.camera ? render.camera : null;
let rx = 1, ry = 0, rz = 0, ux = 0, uy = 1, uz = 0, fx = 0, fy = 0, fz = 1;
if (cam !== null && cam.matrixWorld) {
const e = cam.matrixWorld.elements;
rx = e[0]; ry = e[1]; rz = e[2];
ux = e[4]; uy = e[5]; uz = e[6];
fx = e[8]; fy = e[9]; fz = e[10];
}
const m = mesh.instanceMatrix.array;
const col = mesh.instanceColor.array;
const frame = this._muzzleFrame.array;
const rgb = this._muzzleRGB;
const frames = MUZZLE_FRAMES > 0 ? MUZZLE_FRAMES : 1;
let c = 0;
for (let i = 0; i < MUZZLE_POOL; i++) {
const age = tNow - this._mBirth[i];
if (age < 0 || age >= MUZZLE_LIFE) continue;
const u = age / MUZZLE_LIFE;
const s = this._mScale[i] * (1 + 0.25 * u);
const fade = 1 - u;
const roll = this._mRoll[i];
const cr = Math.cos(roll), sr = Math.sin(roll);
const o = c * 16;
m[o] = (cr * rx + sr * ux) * s; m[o + 1] = (cr * ry + sr * uy) * s; m[o + 2] = (cr * rz + sr * uz) * s; m[o + 3] = 0;
m[o + 4] = (cr * ux - sr * rx) * s; m[o + 5] = (cr * uy - sr * ry) * s; m[o + 6] = (cr * uz - sr * rz) * s; m[o + 7] = 0;
m[o + 8] = fx * s; m[o + 9] = fy * s; m[o + 10] = fz * s; m[o + 11] = 0;
m[o + 12] = this._mx[i]; m[o + 13] = this._my[i]; m[o + 14] = this._mz[i]; m[o + 15] = 1;
let f = Math.floor(u * frames);
if (f >= frames) f = frames - 1;
frame[c] = f;
const o3 = c * 3;
col[o3] = rgb[0] * fade; col[o3 + 1] = rgb[1] * fade; col[o3 + 2] = rgb[2] * fade;
c++;
}
if (c === 0 && !mesh.visible) return;
commitMesh(mesh, c, true);
if (c > 0) markUpdate(this._muzzleFrame, c);
}


_renderRockets() {
const alpha = RT[RT_ALPHA];
const n = this._rn;
if (n === 0) {
if (this.rockets.visible) commitMesh(this.rockets, 0, false);
if (this.flames.visible) commitMesh(this.flames, 0, true);
return;
}
const rm = this.rockets.instanceMatrix.array;
const fm = this.flames.instanceMatrix.array;
const fc = this.flames.instanceColor.array;
const rgb = this._flameRGB;
const ext = alpha * STEP * WEAPONS.rocket.speed;
for (let r = 0; r < n; r++) {
const dx = this._rdx[r], dz = this._rdz[r];
const px = this._rx[r] + dx * ext, py = this._ry[r], pz = this._rz[r] + dz * ext;
const roll = this._rroll[r] + ROCKET_SPIN * alpha * STEP;
MI[MI_FX] = dx; MI[MI_FY] = 0; MI[MI_FZ] = dz; MI[MI_ROLL] = roll;
MI[MI_SX] = ROCKET_MESH_SCALE; MI[MI_SY] = ROCKET_MESH_SCALE; MI[MI_SZ] = ROCKET_MESH_SCALE;
MI[MI_PX] = px; MI[MI_PY] = py; MI[MI_PZ] = pz;
writeDirMatrix(rm, r * 16);
const fl = 0.75 + 0.5 * flick();
MI[MI_ROLL] = 0;
MI[MI_SX] = ROCKET_FLAME_R * fl; MI[MI_SY] = ROCKET_FLAME_R * fl; MI[MI_SZ] = ROCKET_FLAME_LEN * fl;
MI[MI_PX] = px - dx * ROCKET_TAIL; MI[MI_PZ] = pz - dz * ROCKET_TAIL;
writeDirMatrix(fm, r * 16);
const o = r * 3;
fc[o] = rgb[0] * fl; fc[o + 1] = rgb[1] * fl; fc[o + 2] = rgb[2] * fl;
}
commitMesh(this.rockets, n, false);
commitMesh(this.flames, n, true);
}


_renderLaser() {
const n = this._w === W_LASER ? this._beams : 0;
if (n === 0) {
if (this.beams.visible) commitMesh(this.beams, 0, false);
if (this.beamGlow.visible) commitMesh(this.beamGlow, 0, true);
return;
}
const cm = this.beams.instanceMatrix.array;
const gm = this.beamGlow.instanceMatrix.array;
const gc = this.beamGlow.instanceColor.array;
const rgb = this._laserGlowRGB;
const q = this.ctx.quality;
const gain = q && q.params && q.params.bloom === 'off' ? LASER_GLOW_GAIN_LOW : LASER_GLOW_GAIN_BLOOM;
for (let b = 0; b < n; b++) {
const f1 = 1 + (flick() * 2 - 1) * LASER_FLICKER;
const f2 = 1 + (flick() * 2 - 1) * LASER_FLICKER;
const ox = this._lox[b], oy = this._loy[b], oz = this._loz[b];
const dx = this._ldx[b], dy = this._ldy[b], dz = this._ldz[b], len = this._llen[b];
MI[MI_FX] = dx; MI[MI_FY] = dy; MI[MI_FZ] = dz; MI[MI_ROLL] = 0;
MI[MI_SX] = LASER_CORE_R * f1; MI[MI_SY] = LASER_CORE_R * f1; MI[MI_SZ] = len;
MI[MI_PX] = ox; MI[MI_PY] = oy; MI[MI_PZ] = oz;
writeDirMatrix(cm, b * 16);
MI[MI_SX] = LASER_GLOW_R * f2; MI[MI_SY] = LASER_GLOW_R * f2;
writeDirMatrix(gm, b * 16);
const o = b * 3;
const g = (0.75 + 0.25 * f2) * gain;
gc[o] = rgb[0] * g; gc[o + 1] = rgb[1] * g; gc[o + 2] = rgb[2] * g;
}
commitMesh(this.beams, n, false);
commitMesh(this.beamGlow, n, true);
}


_renderRail() {
const core = this.railCore;
const arcs = this.railArcs;
if (!this._railOn) return;
if (this._railT >= RAIL_SHOW) {
if (core.visible) core.visible = false;
if (arcs.visible) commitMesh(arcs, 0, true);
this._railOn = false;
return;
}
const fade = 1 - this._railT / RAIL_SHOW;
const x = this._railX, y = this._railY, z0 = this._railZ0, z1 = this._railZ1;
const len = z0 - z1;
MI[MI_FX] = 0; MI[MI_FY] = 0; MI[MI_FZ] = -1; MI[MI_ROLL] = 0;
MI[MI_SX] = RAIL_CORE_R * fade; MI[MI_SY] = RAIL_CORE_R * fade; MI[MI_SZ] = len;
MI[MI_PX] = x; MI[MI_PY] = y; MI[MI_PZ] = z0;
writeDirMatrix(core.matrix.elements, 0);
core.matrixWorldNeedsUpdate = true;
core.visible = true;
const am = arcs.instanceMatrix.array;
const ac = arcs.instanceColor.array;
const rgb = this._railArcRGB;
const pts = this._railPts;
const g = fade * fade;
const thick = RAIL_ARC_THICK * (0.5 + 0.5 * fade);
for (let i = 0; i < RAIL_SEGMENTS; i++) {
const ax = x + pts[i * 2], ay = y + pts[i * 2 + 1], az = z0 - len * (i / RAIL_SEGMENTS);
const bx2 = x + pts[i * 2 + 2], by2 = y + pts[i * 2 + 3], bz2 = z0 - len * ((i + 1) / RAIL_SEGMENTS);
const dx = bx2 - ax, dy = by2 - ay, dz = bz2 - az;
const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
MI[MI_FX] = dx / l; MI[MI_FY] = dy / l; MI[MI_FZ] = dz / l; MI[MI_ROLL] = 0;
MI[MI_SX] = thick; MI[MI_SY] = thick; MI[MI_SZ] = l;
MI[MI_PX] = ax; MI[MI_PY] = ay; MI[MI_PZ] = az;
writeDirMatrix(am, i * 16);
const o = i * 3;
ac[o] = rgb[0] * g; ac[o + 1] = rgb[1] * g; ac[o + 2] = rgb[2] * g;
}
commitMesh(arcs, RAIL_SEGMENTS, true);
}
}
