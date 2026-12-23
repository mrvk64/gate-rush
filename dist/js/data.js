/* Gate Rush 1.7.2 (c) 2026 mrvk64. All rights reserved. */





























function deepFreeze(root) {
if (root === null || typeof root !== 'object') return root;
if (root instanceof RegExp) return root;
if (Object.isFrozen(root)) return root;
const keys = Object.getOwnPropertyNames(root);
for (let i = 0; i < keys.length; i++) {
const v = root[keys[i]];
if (v !== null && typeof v === 'object') deepFreeze(v);
}
return Object.freeze(root);
}


function round10(v) { return Math.round(v / 10) * 10; }


function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }


const N = {
C3: 48, E3: 52, G3: 55, A2: 45, F2: 41, C2: 36, G2: 43, A1: 33,
F3: 53, A3: 57, B3: 59, C4: 60, CS4: 61, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71,
C5: 72, CS5: 73, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, B5: 83, C6: 84, D6: 86, E6: 88, G6: 91,
};



export const WORLD = deepFreeze({
step: 1 / 60,


maxSubSteps: 12,
dtClamp: 0.05,




dtClampMax: 0.2,
dtFollow: 1.25,
dtEmaRate: 0.1,
dtEmaCapMs: 1000,
timeScaleMin: 0.25,
roadWidth: 8,
laneCenters: { single: [0], pair: [-2, 2], triple: [-2.7, 0, 2.7] },
laneWidth: { single: 8, pair: 4, triple: 2.6 },
spawnZ: -70,
despawnZ: 14,
guardOffset: 12,
gateArmZ: -36,
gateStopZ: -1.5,
gateCommitZ: -4,
laneDecalZ: -10,
steerRange: 2.1,
idleRoadSpeed: 6,
idleGateEveryM: 60,
speed: { base: 8.0, perLevel: 0.2, cap: 12.0 },
bossRoadFactor: 0.35,
fog: { near: 40, far: 100, farLow: 90, runupNear: 32,
runupLerpSeconds: 1 },
idleGate: { plusValue: 17, neverStep: 9999 },



idleGateSink: { z0Pad: 0.5, rate: 2 },
gravity: -9.8,
camera: {
portrait: { pos: [0.4, 9.5, 11], look: [0.6, 1, -14] },
landscape: { pos: [0.4, 10.5, 13], look: [0.6, 1, -16] },
hFovDeg: { portrait: 27.05, landscape: 68.6 },
fovClamp: { portrait: [45, 75], landscape: [42, 55] },
portraitBelow: 0.9,
near: 0.5, far: 160,
followRate: 5,
lookRate: 7,
presetTween: 0.3,



countDolly: { ref: 40, z: 0.53, y: 0.165, maxS: 11, seconds: 0.5 },


title: { pos: [0, 5.0, 11], look: [0, 0, -8] },



titleLandscape: { pos: [4, 5.0, 11], look: [4, 0, -8] },
},
roadSegments: 6, segmentLength: 30,
segmentRecycleZ: 20,
});



export const SQUAD = deepFreeze({
slotSpacing: 0.34,
rowPitch: 0.294,
rowOffset: 0.17,
halfWidthCap: 1.8,
ellipseZ: 1.6,
slotCapacity: 300,
recordCapacity: 400,
slotLerpRate: 8,
reflowDelay: 0.2,
spawnAnim: { time: 0.3, overshoot: 1.15, stagger: 0.04, maxVisible: 40,
riseFraction: 0.6 },
death: { topple: 0.55, sink: 0.3, free: 1.4 },
dissolvePer100ms: 12,
dissolveWithin: 0.5,
dissolveAnim: { time: 0.3 },
tintJitter: 0.06,
yawJitter: 0.06,
steer: {
k: 8.0, kFraction: 0.62,
deadZonePx: 2,
smoothRate: 14,
maxSpeed: 12,




keyboardSpeed: 12,
gamepadSpeed: 9,
gamepadDeadZone: 0.15,
leanDeg: 6,
iosEdgePx: 12,
laneLockHalfWidth: 0.3,
sensitivities: [0.75, 1, 1.3],


landscapeWidthFactor: 0.7,
tapMaxPx: 10, tapMaxMs: 300,
},

limb: { uFreq: 2.2, uLegAmp: 0.55, uArmAmp: 0.3, uArmRest: 1.2, uBobAmp: 0.03, uRecoil: 0.06 },
invulnOnPass: 0.6,
countCap: 9999,
label: { y: 2.6, yPerSqrt: 0.08, z: 0.8, px: 72, outlinePx: 3 },



formations: { wall: { cols: 21, spacing: 0.34, rowPitch: 0.34, frontZ: -2.3, stepY: 0.45, stepBackZ: -1.0, easeS: 1.5, label: [0, 0.4, 0] } },


aim: { range: 3.4, k: 6.8, follow: 18, maxSpeed: 14, keySpeed: 12, dragTop: 0.35 },
});



export const FIRE = deepFreeze({
rateBase: 2.0, ratePerRank: 0.10,
dmgBase: 1.0, dmgPerRank: 0.15,
shooters: 40,
weightDiv: 40,
spawnRateCap: 200,
bullet: { speed: 35, life: 1.2, spreadDeg: 2, radius: 0.12, y: 0.95, pool: 256 },
accuracy: 0.8,
bossAimRange: 40,
bossAimYieldM: 6,

bossAimYieldCol: 0.9,
muzzleOffset: [0.16, 0.95, -0.35],
muzzleFlash: { size: 0.35, ms: 33, frames: 2, pool: 64,
gain: 2.4,
sizeJitter: 0.18 },
tracerLength: 0.9,
});



export const GATE_RULES = deepFreeze({
panel: {
w: 3.6, wTriple: 2.4, h: 2.4,
bottom: 1.0,
depth: 0.4,
opacity: 0.38, opacityHC: 0.6,
opacityZero: 0.30,
hitIgnoresY: true,
hitFlash: 0.12,
hitInset: 0.2,
},
frame: { postW: 0.12, postH: 3.2, barW: 3.8,


chevron: { rows: [1.3, 1.95, 2.6], len: 0.46, angle: 0.6 },
farEmissive: 0.35,
armedEmissive: 1.0 },
glyph: {
h3: 1.7, h4: 1.35,
icon: 0.95,
opMultDiv: 1.05,
badgeLift: 0.5,
pill: 1.5, pillLift: 0.9,
pop: 0.28, popTime: 0.12,
fit: 0.9,


labelYieldS: 0.1, labelYieldMargin: 1.1,
},

glow: { gainBloom: 0.35, gainLow: 0.9, farFrac: 0.5, scale: 1.6, pulseHz: 0.9, pulseAmp: 0.15 },
pool: 12,
eventPool: 8,
glyphPool: 60,
intakeWindowS: 0.25,






fx: { sparksPerHit: 3, emissiveFlash: 1.0, flashRetrigger: 0.15, hitFlashCap: 0.45, flashAttenHits: 4, flipFlashPeak: 1.5,
maxBadge: { scaleFrom: 2, time: 0.2 }, stepPunchTime: 0.25, stepGlyphPop: 1.5,


attnGain: 0.8, attnRadPerS: 12 },




reach: { rateTauS: 0.4, minRate: 0.5 },
intakePerSec: 40,
plus: { capMult: 4, capMin: 12, maxCoins: 5, coinPerHit: 1 },
minus: { flipFlash: 0.25, recolor: 0.4 },






mult: { base: 2, base3FromLevel: 11, stepMin: 12, stepFraction: { intake: 0.9, capReach: 1.02, capBlock: 1.1 }, cap: 5, punch: 1.35,


openReach: 0.9 },


div: { stepMin: 8, stepFraction: { perD: { 2: 0.45, 3: 0.3 }, flipBlock: 1.1 }, ladder: [3, 2, 1], flipTo: 2, flipStepMult: 2 },


hits: { fraction: 0.5, shootersCap: 40, windowM: 34.5, fireRef: 2.0, accuracy: 1.0 },
coins: { pass: 3, max: 5 },
colors: {
plus: { tint: 0x2E9BFF, frame: 0x1A6FD6 },
mult: { tint: 0x3BE57A, frame: 0x1FA85A },
minus: { tint: 0xFF3B4E, frame: 0xB81E2E },
div: { tint: 0xE0346E, frame: 0xA1204B },
zero: { tint: 0xB8B8B8, frame: 0x8A8A8A },
item: { tint: 0xC77DFF, frame: 0x8E3FD6 },
sprint: { tint: 0x1FD6C4, frame: 0x129E90 },
wall: { tint: 0xD9973A, frame: 0xA0661F },
max: 0xFFD166,
toll: 0x334155,
},
generation: {
layoutWeights: { early: { pair: 85, single: 15, triple: 0 }, mid: { pair: 72, single: 8, triple: 20 }, tripleFromLevel: 8 },
patterns: [
{ id: 'plusPlus', w: [30, 20, 15], a: [0.25, 0.6], bOfA: [0.5, 0.8] },
{ id: 'plusMult', w: [30, 25, 25], aOfE: [0.7, 1.3] },
{ id: 'minusDiv', w: [15, 20, 20], aOfE: [0.7, 1.3], aMaxH: 1.3, divThreeFrom: 11 },
{ id: 'multMinus', w: [15, 15, 15], a: [0.3, 0.5], flipMaxH: 0.8 },
{ id: 'plusMinus', w: [10, 10, 10], bMaxH: 0.8, bOfE: 0.3, aPlus: 4 },
{ id: 'itemPlus', w: [0, 10, 15], aOfE: 0.35, aScale: [0.5, 1.3] },
],
single: { plusOnlyThrough: 2, aOfE: 0.2, w: { plus: 50, mult: 30, minus: 20 }, minusMaxH: 0.9 },
triple: { bOfE: 0.4 },
mult3: { fromLevel: 11, chance: 0.25 },


newFeature: { mult3: 11, triple: 8, div3: 11 },
rules: { noDivBeforeM: 150, noDivLevels: 3, twoRedsFrom: 4, lesserEvilFrom: 3, guardAheadM: 12, maxedHitsFrac: 0.6, breakevenBand: 0.3 },
bands: [[1, 3], [4, 9], [10, 99]],
rounding: [[30, 1], [100, 5], [Infinity, 10]],
minValue: 3, maxValue: 999,
noRedBelowE: 8,
evFraction: 0.9,
hitsAssumed: 0.6,
cautiousHits: 0.3,


guards: { popFraction: 1 / 3, min: 2, max: 6, costShare: 0.5, plusMultChance: 0.4, plusMultFromBand: 1 },



greedyProfiles: [{ id: 'base', rank: 0, maxRatio: 1.6 }, { id: 'rank3', rank: 3, maxRatio: 2.2 }],



opener: { w: { plusMult: 50, plusPlus: 30, itemPlus: 20 }, redraws: 12 },



noSteerMax: 0.85,


gap: { fromLevel: 3, minE: 12, lesserFrom: 3, lesserSkip: [5], max: [[3, 0.6], [9, 0.62], [20, 0.64], [60, 0.64]] },

openerGapShops: ['expected', 'max'],



fixedLines: { fromLevel: 3, penaltyPerExcess: 10,
shops: ['expected', 'max'], maxFrom: 6, margin: 0.05, cap: 0.65, bossEff: 1.4, bossWalkS: 1.5, winPenalty: 5, softStopAt: 8,
maxWeight: 0.5, repairFrom: 6, repairPasses: 2 },


designHits: 0.75,


lineGuards: { maxTarget: 1.3, maxWeight: 5, cautiousTarget: 0.3, cautiousWeight: 0.3 },
faceItem: { mult: 1.15, add: 2 },

toll: { from: 16, extend: [70, 60], tau: [1.04, 1.13], d: [[16, 0.08], [20, 0.1], [30, 0.12]], faceMargin: 0.03, delta: 0.1, cycle: [0, 1, 2, 1, 0], designFloor: 0.855, evFraction: 0.85, mSlack: 6, maxValue: 9999, weakCap: [[16, 0.5], [60, 0.5], [120, 0.65], [250, 0.7]] },

trade: { bite: 1.7, effR: 0.8, loss: { def: 0.0012, spitterQueen: 0.00397, juggernaut: 0.00868, colossus: 0.000865, colossusPrime: 0.000865, hulkTwins: 0.00392 } },
secondSlotMaxErr: 0.15,
noSteerPenalty: 2,
},
});










export const ZOMBIES = deepFreeze({
walker: { baseHp: 3, speed: 1.0, bite: 1, coins: 1, height: 1.6, radius: 0.45, hpBar: 'afterHit', unlock: 1, pool: 120, slotBase: 0,
drift: { amp: 0.4, freq: 1.1 },
limb: { uFreq: 1.1, uLegAmp: 0.45, uArmAmp: 0.25, uArmRest: 1.1, uBobAmp: 0.04, uRecoil: 0 }, shadow: true },
runner: { baseHp: 2, speed: 4.5, bite: 1, coins: 2, height: 1.5, radius: 0.40, hpBar: 'afterHit', unlock: 2, pool: 60, slotBase: 120,
zigzag: { amp: 1.5, period: 1.2, retarget: 0.5,
lateralRate: 4.0 },
screechLean: 0.22, leanRate: 6.0,
screechZ: -20,
limb: { uFreq: 3.2, uLegAmp: 0.85, uArmAmp: 0.7, uArmRest: 0.45, uBobAmp: 0.06, uRecoil: 0 }, shadow: true },
crawler: { baseHp: 2, speed: 2.0, bite: 1, coins: 1, height: 0.7, radius: 0.35, hpBar: 'never', unlock: 3, pool: 40, slotBase: 180,
lunge: { dist: 3, speed: 6,
lateral: 2.0, animSpeed: 1.6 },
dustEvery: 0.12,
hittableZ: -8,
pack: [6, 10],
limb: { uFreq: 2.6, uLegAmp: 0.6, uArmAmp: 0.6, uArmRest: 1.45, uBobAmp: 0.05, uRecoil: 0 }, shadow: false },
brute: { baseHp: 30, speed: 0.8, bite: 3, coins: 15, height: 2.8, radius: 0.90, hpBar: 'always', unlock: 6, pool: 16, slotBase: 220,
charge: { dist: 8, speed: 3.5,
lateral: 1.5, animSpeed: 1.5 },


swing: { cooldown: 1.0, telegraph: 0.8, ringZ: -12,


killsFrac: 0.06 },
staggerEvery: 0.25, stagger: { freeze: 0.3, pitch: 0.18 },
contactHoming: 3.5,
maxContactZ: -0.3,
contactHomingZ: 4.0,
maxSwings: 6,
backoffM: 2.0,
limb: { uFreq: 0.8, uLegAmp: 0.35, uArmAmp: 0.35, uArmRest: 0.6, uBobAmp: 0.08, uRecoil: 0 }, shadow: true },
spitter: { baseHp: 6, speed: 0.6, bite: 0, coins: 6, height: 1.7, radius: 0.50, hpBar: 'always', unlock: 5, pool: 24, slotBase: 236,
hold: { z: -18, max: 6 },
spit: { every: 2.5, speed: 12, splash: 1.2, kills: 1, kills2FromLevel: 10, preview: 0.6,
kills2: 2,
arcHeight: 3.0,
mouthY: 0.8,
firstDelay: [0.6, 1.4],
leadSmoothing: 10 },
limb: { uFreq: 0.9, uLegAmp: 0.35, uArmAmp: 0.15, uArmRest: 1.3, uBobAmp: 0.03, uRecoil: 0 }, shadow: true },
common: {
types: ['walker', 'runner', 'crawler', 'brute', 'spitter'],
death: { topple: 0.55, sink: 0.3, free: 1.4 },
hitFlash: 0.06,
hitFlashRetrigger: 0.2,
maxLive: 260,
firstWavePattern: 'line',
binSize: 2, binRange: [-80, 20],
globPool: 32, globRadius: 0.25,
hpBarPool: 260,
hpBar: { w: 0.9, h: 0.1, above: 0.25, lowPulse: 0.25 },
coinYFraction: 0.6,
hitYFraction: 0.5,
yawRate: 8.0,
globSpin: 6.0, globTumbleRatio: 0.7,
globEmissive: 0.8, globRoughness: 0.35,
tintJitter: 0.08,
bloodParticles: 8,
},
});










export const LEAK_MODEL = deepFreeze({
usable: 0.8, reach: 40, fireRate: 2.0, damage: 1.0, accuracy: 0.8, minHp: 1,




lowSide: { exp: 0.5, floor: 0.6 },
coverage: { slotArea: 0.1, aspect: 1.6, halfWidthCap: 1.8, slack: 0.5, min: 0.75, homing: ['runner', 'crawler', 'spitter'] },



windowScale: { walker: 1.5, runner: 0.6, crawler: 0.33, brute: 0.35, spitter: 1.0 },


calib: 2.0,


leakExp: 3,


calibByLeak: [[0.125, 1.0], [0.185, 1.25], [0.25, 1.8], [0.30, 2.2]],


runupShareMin: 0.6,


minionScale: 0.15,


profileExp: 0.5,
profileExpByLevel: [[30, 0.5], [60, 0.53], [260, 0.56]],


surplusExp: 1.0,




calibByLevel: [[2, 0.33], [3, 0.5], [4, 0.7], [5, 1.1], [6, 0.95], [7, 1.1], [8, 1.45], [9, 1.8], [10, 0.8], [11, 0.9], [12, 1.0],
[13, 1.2], [14, 1.16], [15, 1.25], [16, 1.25], [17, 1.28], [18, 1.44], [19, 1.57], [20, 1.29], [21, 1.28], [22, 1.32], [23, 1.43],
[24, 1.31], [25, 1.32], [26, 1.27], [27, 1.42], [28, 1.47], [29, 1.43], [30, 1.53], [60, 1.75], [260, 1.85]],


earlyRamp: 0.4,
});


export const WAVE_WEIGHTS = deepFreeze([
{ L: 1, w: [100, 0, 0, 0, 0] },
{ L: 2, w: [80, 20, 0, 0, 0] },
{ L: 3, w: [65, 20, 15, 0, 0] },
{ L: 5, w: [50, 22, 13, 8, 7] },
{ L: 8, w: [42, 25, 12, 11, 10] },
{ L: 12, w: [36, 26, 12, 14, 12] },
{ L: 20, w: [30, 28, 12, 16, 14] },
{ L: 30, w: [26, 28, 12, 18, 16] },
{ L: 45, w: [22, 28, 12, 19, 19] },
{ L: 60, w: [19, 28, 12, 20, 21] },
]);







export const WAVE_PATTERNS = deepFreeze({
line: { xRange: 3.5, spread: 0, weight: 20, guardHalfWidth: 1.5 },
column: { gap: 2, weight: 15 },
horde: { box: [7, 8], weight: 30 },
flank: { x: 3.2, spread: 4, weight: 15, jitter: 0.35 },
pincer: { minLevel: 4, spread: 6, weight: 10, centreHalfWidth: 1.5 },
wall: { minLevel: 8, carpetGap: 6, weight: 10 },
});


export const WAVE_RULES = deepFreeze({
brutePairFrom: 9,
runnerPackFrom: 11, runnerPack: 8,
crawlerSwarmFrom: 16, crawlerSwarm: 12,
newestTypeInLastWave: true,
burstEvery: 3,


stagger: { minLagM: 3 },

unlockPack: true,





small: { perE: 0.3, min: 4, heavyMinE: 25, bruteAsWalkers: 2, runnerPerE: 0.25, runnerMin: 2, keepWeight: 4 },

introHpFrac: 0.8,
});


export const LEAK_BANDS = deepFreeze([
{ L: [1, 3], band: [0.10, 0.15] },
{ L: [4, 9], band: [0.15, 0.22] },
{ L: [10, 19], band: [0.22, 0.28] },
{ L: [20, 30], band: [0.28, 0.32] },
{ L: [31, 45], band: [0.28, 0.32] },
{ L: [46, 60], band: [0.28, 0.32] },
{ L: [61, 120], band: [0.29, 0.33] },
{ L: [121, 180], band: [0.30, 0.34] },
{ L: [181, 9999], band: [0.31, 0.35] },
]);











export const BOSSES = deepFreeze({
hpPerE: 24,









squadScale: { exp: 0.6, maxMult: 2.0, minMult: 1.0 },
shopScale: { exp: 0.9, maxMult: 10.0, fade: false },











ttkBand: { acc: 0.8, min: 12, milestoneMin: 16, shopExp: 0.1, fromRatio: 0.9, fadeWidth: 0.1, weakMin: 11,




under: { fromLevel: 3, t: 11.5, tAt: { 3: 9.5, 5: 10.5 }, k: 3, minRatio: 0.3, tFrom: 60, tPer: 0.005, tCap: 12.5, effStatic: 1.0 } },
tollRef: 0.9,
milestoneMult: 1.25,
milestones: [5, 10, 15, 20, 25, 30],
hpRound: 50,
rotation: ['hulk', 'hulk', 'hulk', 'hulk', 'spitterQueen', 'hulk', 'hulk', 'spitterQueen', 'hulk', 'juggernaut',
'spitterQueen', 'hulk', 'juggernaut', 'spitterQueen', 'colossus', 'hulkTwins', 'juggernaut', 'spitterQueen', 'juggernaut', 'colossusPrime',
'hulk', 'spitterQueen', 'juggernaut', 'colossus', 'hulkTwins', 'spitterQueen', 'juggernaut', 'colossus', 'hulkTwins', 'colossusPrime'],
approachZ: -45,
holdZ: [-12, -10, -8],
twinOffsetX: 3.0,
twinStaggerZ: 1.5,
coreY: 4.5,
radius: 1.6,
hitYRange: [0.45, 0.95],
rigHeight: 7,
phaseThresholds: [0.6, 0.25],
hpChunk: 0.05,
plates: 4,








approachSpeed: 8.0, holdGain: 2.5, arriveM: 3.0, firstAttackDelay: 0.8, recoverSeconds: 0.6, attackRangeM: 30,
retreatSpeed: 3.0,
gaitRefMs: 3.0,
phaseEntryCool: 1.0,
targetZ: -1.0,
introSparkEvery: 0.1,
chargeDefaults: { speed: 6, duration: 1.0 }, chargeStopZ: -5.0, stompRadius: 4.5,
spit3SpreadM: 1.8, spitJitterM: 0.3, rainBox: { halfX: 3.5, zBack: -1.5, zFwd: 0.5 }, minionSpawnBehindM: 6,
glob: { pool: 12, scale: 1.1, arcHeight: 3.5, mouthY: 5.0 },
plateFly: { seconds: 1.3, speed: 5.5, up: 4.0, spin: 6.0, gravity: 9.8, sparks: 10 },
car: { arcHeight: 6.0, spin: 4.0, launchY: 5.5, restY: 0.45 },
blobShadowScale: 4.0,




anim: {
walkHzPerMs: 0.45, legAmp: 0.45, armAmp: 0.3, armRaise: 2.2, bobAmp: 0.12, jawOpen: 0.7, lean: 0.35, crouch: 0.6,
corePulseHz: 1.4, coreScale: 0.12, chainAmp: 0.18, chainHz: 1.3, poseRate: 9, rageEmissive: 0.02, flashEmissive: 0.25,
flashTint: 0x9ED68E,
lightIntensity: 20, lightDistance: 22, lightDecay: 2, idleSway: 0.03,
lightOffsetZ: -1.0,

chargeXRate: 10, homeXRate: 3, gaitRate: 6, yawRate: 4,
headBack: 0.25, stompLift: 1.0, chewJawSeconds: 0.5, shieldPulseHz: 0.9, shieldOpacity: 0.26, shieldOpacityPulse: 0.08,
sacPulseHz: 1.1, sacPulseMin: 0.55, sacPulseMax: 1.1,
sacGain: 0.5,
},



valve: { after: 45, z: -3, perSec: 3, campaign: { after: 20, afterMilestone: 26, perSecFrac: 0.05, rampPerSec: 1.0,
extraByArchetype: { colossus: 6, colossusPrime: 6, hulkTwins: 8 }, extraFrom: 0.8, extraFull: 0.95 } },
intro: { dollyOut: 1.0, hold: 0.6, back: 0.8, roar: 0.8, nameCard: 1.5, invuln: 2.6, fightAfter: 2.4, roadLerp: 1.0 },
minionBurst: { every: 4, count: 6 },
lastHorde: 10,
death: { slowmo: 0.25, slowmoTime: 1.2, flash: 0.15, collapse: 1.8, coinsVisual: 60, confetti: 200, resultsAfterMs: 3000,


fall: { angle: 1.35, fraction: 0.65, sinkM: 3.0, sinkExtraS: 0.6 } },
endlessRotation: ['hulk', 'juggernaut', 'spitterQueen'],
archetypes: {
hulk: {
name: 'HULK', baseModel: 'brute', scale: 3.2,



phases: [
{ until: 0.6, attack: 'slam', interval: 5, kills: 3, campaignKillsPct: 0.05, min: 3, killsPerLevel: 0.5, radius: 1.8, telegraph: 0.8 },
{ until: 0.25, onEnter: [{ attack: 'charge', killsPct: 0.08, min: 3, width: 2.5, telegraph: 1.2, speed: 6, duration: 1.0 }, { spawn: { runner: 6 } }],
attack: 'slam', interval: 5, kills: 3, killsPerLevel: 0.5, radius: 1.8, telegraph: 0.8 },
{ until: 0, onEnter: [{ spawn: { brute: 2 } }], attack: 'slam', interval: 3, kills: 3, killsPerLevel: 0.5, radius: 1.8, telegraph: 0.8 },
],
},
spitterQueen: {
name: 'SPITTER QUEEN', baseModel: 'spitter', scale: 2.6,
phases: [
{ until: 0.6, attack: 'spit3', interval: 2.5, kills: 1, kills2FromLevel: 10, campaignKillsPct: 0.02, preview: 1.0 },
{ until: 0.25, onEnter: [{ attack: 'rain', splashes: 8, duration: 3 }], attack: 'spit3', interval: 2.5, kills: 1, kills2FromLevel: 10, campaignKillsPct: 0.02, preview: 1.0 },
{ until: 0, onEnter: [{ spawn: { crawler: 10 } }], attack: 'spit3', interval: 1.6, kills: 1, kills2FromLevel: 10, campaignKillsPct: 0.02, preview: 1.0 },
],
},
juggernaut: {
name: 'JUGGERNAUT', baseModel: 'walker', scale: 4.5,
phases: [
{ until: 0.6, attack: 'stomp', interval: 3.5, killsPct: 0.04, min: 3, telegraph: 0.6 },
{ until: 0.25, onEnter: [{ attack: 'car', killsPct: 0.12, min: 4, band: 3, telegraph: 1.2 }],
attack: 'lane', interval: 4, width: 2.5, telegraph: 1.2, killsPct: 0.08, min: 3 },
{ until: 0, onEnter: [{ platesOff: true, damageMult: 1.5 }], attack: 'stomp', interval: 2.2, killsPct: 0.04, min: 3, telegraph: 0.6 },
],
},
colossus: {
name: 'COLOSSUS', baseModel: 'colossus', scale: 1.0,




shieldHits: 120, shieldPct: 0.15, shieldRegenPerSec: 0.02,
cycle: ['slam', 'spit3', 'charge'],
slam: { radius: 1.8, killsPct: 0.05, min: 3, killsPerLevel: 0.5, telegraph: 0.8 },
spit3: { kills: 1, kills2FromLevel: 10, preview: 1.0 },
charge: { killsPct: 0.08, min: 3, width: 2.5, telegraph: 1.2, speed: 6, duration: 1.0 },
phases: [
{ until: 0.6, attack: 'cycle', interval: 4.5 },
{ until: 0.25, onEnter: [{ shield: 0.15 }], attack: 'cycle', interval: 4.5 },
{ until: 0, attack: 'cycle', interval: 3 },
],
},
hulkTwins: { base: 'hulk', name: 'HULK TWINS', twins: true, hpSplit: 0.55 },
colossusPrime: { base: 'colossus', name: 'COLOSSUS PRIME', hpMult: 1.25, shieldHits: 160 },
},
});







export const WEAPONS = deepFreeze({
shotgun: { id: 'weapon.shotgun', unlock: 1, duration: 10, rateMult: 0.6, pellets: 5, fanDeg: 10, range: 14, dmgMult: 0.5, gateHits: 1,
tracer: [3.0, 2.0, 1.0], color: 0xFF9A3C, sting: 'sting_shotgun',
flashScale: 1.7 },
minigun: { id: 'weapon.minigun', unlock: 3, duration: 10, rateMult: 3, spreadDeg: 5, dmgMult: 0.6, gateHits: 1, spinUp: 0.4,
tracer: [3.4, 2.6, 0.35], shake: 0.03, color: 0xFFE84A, sting: 'sting_minigun',
tracerScale: 0.6,
flashScale: 0.8, spinFrom: 1 },
rocket: { id: 'weapon.rocket', unlock: 10, duration: 8, every: 0.6, speed: 22, splash: 2.5, dpsSeconds: 1.0, rifleKeep: 0.5, gateHits: 8,
trauma: 0.3, fovKick: 4, maxRange: 30, pool: 8, color: 0xFF6A2A, sting: 'sting_rocket',



flashScale: 2.4, launchY: 1.7, radius: 0.2, gateReach: { x: 1.8, z: 1.0 },




smokeEvery: 0.03, smoke: { size: 0.8, life: 1.2, spread: 0.35, rise: 0.6, colorIdx: 8 },
tailM: 0.33, flame: { len: 1.2, radius: 0.16, hdr: [3.0, 1.4, 0.35] }, meshScale: 1.6, spin: 9 },
railgun: { id: 'weapon.railgun', unlock: 11, duration: 6, every: 1.2, halfWidth: 0.4, dpsSeconds: 3.0, rifleKeep: 0.5, gateHits: 10, flash: 0.08,
tracer: [2.0, 3.6, 4.0], color: 0x9FDCFF, sting: 'sting_rail',



flashScale: 2.4, boltSeconds: 0.22, segments: 24, jitterM: 0.3, rejitterS: 0.035, coreRadius: 0.09, arcThickness: 0.05,
arcGain: 1.0, flashAlpha: 0.55, sparks: 8 },
laser: { id: 'weapon.laser', unlock: 14, duration: 8, perBeam: 5, minBeams: 2, maxBeams: 8, halfWidth: 0.25, dpsMult: 2.0, gateHitsPerSec: 10,
tracer: [0.5, 2.6, 3.2], color: 0x4AF0FF, sting: 'sting_laser',





coreRadius: 0.045, glowRadius: 0.12, glowGain: { bloom: 0.1, low: 0.25 }, flicker: 0.22, aimSlabs: 3, sparkEvery: 0.07, sparks: 2,
light: { intensity: 2.5, distance: 10, y: 1.4, z: -1.5 } },
});



export const GEAR = deepFreeze({
armor: { id: 'gear.armor', unlock: 2, platesCap: 50, costBrute: 3, costSpit: 1, absorbs: ['bite', 'spit'], duration: Infinity, color: 0x2E9BFF },
magnet: { id: 'gear.magnet', unlock: 16, radius: 5.0, baseRadius: 1.2, duration: Infinity, color: 0xC77DFF },
chip: { id: 'gear.chip', unlock: 20, duration: 20, rateBonus: 0.4, tracerTint: [1.5, 3.6, 4.0], color: 0x4AF0FF },
booster: { id: 'gear.booster', unlock: 17, duration: 20, dmgBonus: 0.5, numberColor: 0xFFB02E, color: 0xFFB02E,
tracerScale: 1.7 },
});





export const TROOPS = deepFreeze({
sniper: { id: 'troop.sniper', unlock: 5, every: 1.5, dmg: 40, bossMult: 0.5, slot: 'rear', crateH: 0.25,
hitY: 1.0, shieldWeight: 1, scale: 1.05,
bossCapFrac: 0.05 },
medic: { id: 'troop.medic', unlock: 6, every: 4, pct: 0.02, min: 1, capPerLevel: 60, slot: 'centre', scale: 1.4 },
flamer: { id: 'troop.flamer', unlock: 8, coneDeg: 25, range: 13, dps: 6, burnBonus: 0.2, burnSeconds: 2, slot: 'front', emitPerSec: 30, scale: 1.4 },
drone: { id: 'troop.drone', unlock: 15, rate: 4, dpsFraction: 0.05, hover: 5.2, slot: 'above', scale: 1.4,
tracerDropM: 8 },
apc: { id: 'troop.apc', unlock: 21, poolBase: 20, poolPerLevel: 2, width: 2.4, length: 3.4, ahead: 3.5, explodeRadius: 3, explodeDpsSeconds: 2, slot: 'ahead',
crushRadius: 1.4, crushOffsetZ: -1.7,
crushDamage: 9999, removeReason: 'destroyed', scale: 1.0 },






anim: {
followRate: 10, yawRate: 9, snapDist: 6, leanPerMs: 0.035, recoilDecay: 9,
sniperKick: 0.18, sniperAimHold: 0.9,
droneBobAmp: 0.18, droneBobHz: 0.55, droneRotorRps: 7, droneTiltPerMs: 0.06, droneTiltMax: 0.35, droneRecoil: 0.08, droneLedHz: 2.0,
droneLagRate: 5, droneMuzzleDrop: 0.3,
droneAhead: 2.5,
droneMaxX: WORLD.steerRange + 0.7,
droneSideX: 1.2,

medicXOffset: SQUAD.slotSpacing * 0.5, medicCrossHz: 1.0, medicCrossMin: 0.6, medicCrossMax: 1.6, medicHealFlash: 3.0, medicHealSparks: 6,
flamerFrontOffset: -SQUAD.rowPitch, flamerActiveMargin: 3, flamePilotPerSec: 4, flameLife: 0.45, flameSize: 0.55, flameSpread: 0.22,
flameRise: 1.5, flamerSwayAmp: 0.06, flamerSwayHz: 2.4,




flamerAimRange: 15, flamerAimMaxYaw: 0.6, flamerAimHold: 0.6,
flamerVolleyEvery: 1.0, flamerVolleyReach: 19, flamerVolleyHalfDeg: 5, flamerVolleyShare: 0.5, flamerVolleyParticles: 6,
flamerHpFloor: 0.25,
flamePilotReach: 1.0,
sniperSideMargin: 0.8,
sniperMinX: -(WORLD.steerRange + 1.0),
droneDiscFlicker: 0.25,
apcWheelRadius: 0.45, apcBobAmp: 0.02, apcBobHz: 1.7, apcRollPerMs: 0.02, apcFlinch: 0.25, apcSmokeFrom: 0.6, apcSmokeMaxPerSec: 10,
apcSparksAtHit: 3, apcSmokeRise: 1.6, apcSmokeLife: 1.1, apcSmokeSize: 0.7, apcLightMin: 1.2, apcLightMax: 2.2,
muzzleParticles: 2, shadowScaleGround: 1.3, shadowScaleApc: 3.2, shadowScaleDrone: 0.9,
},
});



export const PICKUP_SCHEDULE = deepFreeze(['weapon.shotgun', 'gear.armor', 'weapon.minigun', null, 'troop.sniper', 'troop.medic', null,
'troop.flamer', null, 'weapon.rocket', 'weapon.railgun', null, null, 'weapon.laser', 'troop.drone', 'gear.magnet', 'gear.booster', null, null,
'gear.chip', 'troop.apc']);



export const PICKUPS = deepFreeze({
crate: { hitsToOpen: 5, size: 0.8, openOnContact: true, pool: 8,



bodyFrac: 0.7, lidOverhang: 1.04, seamWidth: 0.045, yawJitter: 0.15, lidPopSeconds: 0.35, lidAngle: 1.9, lidLift: 0.25,
hitFlash: 0.08, hitPunch: 0.08, seamEmissive: 1.6, seamPulseHz: 1.2, seamHitGain: 1.5, vanishDelay: 0.45, vanishTime: 0.25,


hitFlashGain: 0.35, hitFlashRetrigger: 0.15 },
coinLine: { count: 8, gap: 1.2, value: 1,
everyGates: 2 },


coin: { radius: 0.22, thickness: 0.06, y: 0.55, bobAmp: 0.06, bobHz: 1.4, spinHz: 0.8, targetY: 0.9, segments: 14 },
coinPool: 64,
crateCoins: 10,
collectRadius: 1.5,
coinCollect: 0.8,
magnetPull: 12,
iconRise: 1.5,
gateShare: 0.5,
perLevel: { base: 2, perLevels: 4, cap: 5 },
duplicateCoins: 25, replaceRefund: 25,



weaponSlots: 2,
items: ['weapon.shotgun', 'weapon.minigun', 'weapon.rocket', 'weapon.railgun', 'weapon.laser',
'gear.armor', 'gear.magnet', 'gear.chip', 'gear.booster',
'troop.sniper', 'troop.medic', 'troop.flamer', 'troop.drone', 'troop.apc', 'coins',
'item.kit', 'item.kit2'],

eventItems: { 'item.kit': { kind: 'event', kits: 1 }, 'item.kit2': { kind: 'event', kits: 2 } },
});













export const UPGRADES = deepFreeze({
squad: { name: 'Start squad', desc: 'More soldiers at the start line', base: 150, ranks: 10, effect: n => 5 + 2 * n, fmt: v => `${v} soldiers`, fmtDelta: (a, b) => `${a} → ${b} soldiers` },
fireRate: { name: 'Fire rate', desc: 'Every soldier shoots faster', base: 200, ranks: 10, effect: n => 2.0 * (1 + 0.1 * n), fmt: v => `${v.toFixed(1)}/s` },
damage: { name: 'Damage', desc: 'Every bullet hits harder', base: 200, ranks: 10, effect: n => 1 + 0.15 * n, fmt: v => `×${v.toFixed(2)}` },
coinMult: { name: 'Coin multiplier', desc: 'More coins from kills and bosses', base: 120, ranks: 10, effect: n => 1 + 0.10 * n, fmt: v => `×${v.toFixed(1)}` },
bossDamage: { name: 'Boss damage', desc: 'Every shot at a boss hits harder', base: 180, ranks: 10, effect: n => 1 + 0.15 * n, fmt: v => `×${v.toFixed(2)}` },
});


export const upgradeCost = (id, n) => round10(UPGRADES[id].base * Math.pow(ECONOMY.upgradeGrowth, n - 1));



export const ECONOMY = deepFreeze({
kill: { walker: 1, runner: 2, crawler: 1, brute: 15, spitter: 6 },


upgradeGrowth: 1.35,
bossCoins: L => 15 + 5 * L,
gatePass: 3, gateMax: 5,
levelBonus: L => 20 + 10 * L,
starBonus: [0, -0.5, 0, 1.0],
failBonusFrac: 1.0,
survivorCoins: 1.4, survivorFrom: 0.6,
bossFightKillMult: 0.25,
replayPayout: 0.6, endlessPayout: 0.6,
gameOverKeep: 0.5,
duplicate: 25,
coinMultSources: ['kill', 'boss'],



breakdownOf: { kill: 'kills', gate: 'gates', max: 'gates', pile: 'piles', crate: 'piles', boss: 'boss', duplicate: 'piles', refund: 'piles', bonus: 'bonus' },
});



export const STARS = deepFreeze({ two: 0.5, three: 0.95, threeByLevel: [[5, 0.8], [9, 0.9]] });

export function starThree(L) {
const t = STARS.threeByLevel;
if (t && Number.isFinite(L)) for (let i = 0; i < t.length; i++) if (L <= t[i][0]) return t[i][1];
return STARS.three;
}










export function starNeed(eBoss, k, L, threeFrac) {
if (!(k > 1) || !(eBoss > 0)) return 0;
return Math.ceil((k >= 3 ? (threeFrac > 0 ? threeFrac : starThree(L)) : STARS.two) * eBoss - 1e-9);
}



export const SCORE = deepFreeze({
kill: 10, peak: 15, survivor: 20, flipped: 200, noRedLoss: 500,
endless: { metre: 1, kill: 10, gate: 25, miniBoss: 500, streakSeconds: 60, streakMult: 2,
pressure: true },

hold: { lineHeld: 500, stagger: 100 },

chase: { clean: 500, perGapM: 20 },
});















const LEVEL_1 = {
id: 1, name: 'The Ad', seed: 1001, length: 400, roadSpeed: 8, eBoss: 140,

expected: [{ at: 0, e: 5 }, { at: 70, e: 25 }, { at: 136, e: 44 }, { at: 160, e: 42 }, { at: 240, e: 66 }, { at: 262, e: 64 }, { at: 336, e: 139 }, { at: 362, e: 133 }, { at: 400, e: 133 }],
events: [
{ at: 0, type: 'hint', id: 'steer' },
{ at: 0, type: 'gates', layout: 'pair', lanes: [
{ op: '+', value: 5, cap: 20, hintOnHit: 'shoot', hintOnPass: { ifCountAtLeast: 15, id: 'more' } },
{ op: '+', value: 2, cap: 6, hintOnHit: 'shoot', hintOnPass: { ifCountAtLeast: 15, id: 'more' } },
] },
{ at: 28, type: 'wave', pattern: 'line', units: { walker: 6 }, hp: { walker: 27 }, hintOnLoss: 'bite' },
{ at: 66, type: 'gates', layout: 'pair', lanes: [
{ op: 'x', value: 2, cap: 5, step: 80, hintOnPass: { id: 'x2' } },
{ op: '+', value: 10, cap: 40, hintIfOtherBetter: 'tryx2' },
] },
{ at: 90, type: 'crate', item: 'weapon.shotgun', x: 2.0 },
{ at: 110, type: 'wave', pattern: 'horde', units: { walker: 10, runner: 2 }, hp: { walker: 34, runner: 23 }, hpMult: 1.5, spread: 8 },
{ at: 133, type: 'hint', id: 'crate' },
{ at: 170, type: 'gates', layout: 'pair', hint: 'red', lanes: [
{ op: '-', value: 15, flipCap: 15 },
{ op: '+', value: 6, cap: 24 },
] },
{ at: 200, type: 'wave', pattern: 'line', units: { walker: 8 }, hp: { walker: 40 }, hpMult: 2 },
{ at: 266, type: 'gates', layout: 'pair', lanes: [
{ op: 'x', value: 2, cap: 5, step: 86 },
{ op: '+', value: 25, cap: 75 },
] },
{ at: 300, type: 'runup', units: { walker: 18, runner: 4 }, hp: { walker: 45, runner: 30 }, hpMult: 1.5, bursts: 4, burstGap: 2, pattern: 'horde' },
{ at: 400, type: 'boss', id: 'boss.hulk', archetype: 'hulk', hp: 2800 },
],
};

export const LEVELS = deepFreeze({
count: 30,
endlessUnlock: 10,
authored: { 1: LEVEL_1 },
seedBase: 1000,
curve: {
len: { base: 400, per: 50, cap: 1400 },
gatesPer: 100,
wavesEqualGatesFrom: 10,
pop: { base: 4, cap: 24 },
eStart: { base: 5, per4: 1, cap: 10 },
s0Assumed: L => 5 + 2 * Math.floor(Math.min(L, 20) / 2),
eBoss: { base: 140, growth: 1.08, cap: 600, round: 5 },
bossHpRound: 50,
runup: { base: 15, cap: 30, metres: 60, bursts: 4, burstGap: 2, pattern: 'horde',
spread: WAVE_PATTERNS.horde.box[1] },
gateStartM: 60,
waveAfterGateM: 20,
pickupRange: [0.35, 0.85],
roadLerpRate: 3,

expectedShop: [[0,0,0,0,0], [1,0,0,0,0], [1,0,1,0,0], [2,0,1,1,0], [2,0,1,1,0], [2,1,1,1,0], [3,1,1,1,0], [3,2,2,1,0], [3,2,2,2,2],
[4,2,2,3,2], [4,2,3,3,2], [5,3,3,3,2], [5,3,4,3,2], [5,4,4,3,3], [5,4,5,3,4], [6,5,5,3,4], [6,5,5,6,4], [6,5,5,6,5],
[6,5,5,7,6], [7,6,6,7,6], [7,6,6,8,6], [7,7,6,8,7], [8,7,7,8,7], [8,7,7,9,8], [8,8,8,9,8], [9,8,8,9,8], [9,8,8,10,8],
[9,8,8,10,9], [9,9,8,10,9], [10,9,9,10,9]],
post: { from: 30, eBossPer: 10, eBossCap: 900, speedFrom: 999, speedPer: 0, speedCap: 12, popPer: 0.15, popCap: 28, runupPer: 0.5, runupCap: 45, hpPerEPer: 0, cycleFrom: 21, cycleLen: 10,

late: { from: 60, eBossPer: 5, eBossCap: 1300, popPer: 0.05, popCap: 32, runupPer: 0.1, runupCap: 50 } },
introAheadM: 60,
staleEventSkipM: 40,



introSearchM: 20, introShiftStepM: 5, introShiftMaxM: 25,


assistAfterFails: 2, assistStartFrac: 0.08,



assist: { perEvent: true, minTravelM: 1, minDecisions: 3, minShare: 0.32, holdActions: 3, holdSurges: 2, windowS: 3 },

runPhase: { lenBase: 140, lenPerGate: 100, runup: 5,
fixed: { lim: 0.8, win: 0.84, from: 4, repairFrom: 4 } },



assistMaxSteps: 4, assistHint: n => `REINFORCEMENTS: +${n} SOLDIERS`, retrySeedStep: 100,





redCap: { multi: 0.75, single: 0.5, keepFlipCap: true, scope: 'single' },
traceTolerance: 0.15,



cautiousFloor: 0.2, weakLineFail: 0.02, crateHintAfterM: 30, coinLineEveryGates: 2,


biteHintLevels: [2, 3],
introMinAfterGateM: 25,
pickupClearM: 15,



generator: {
attempts: 24, specTries: 8,
gainBand: { early: [1.2, 1.45], mid: [1.15, 1.25], near: [1.1, 1.1], last: [1.05, 1.05] },
surviveMult: 2, uSteps: 20,
weakAttempts: 32,
shrinkSteps: 40,
},
},
endless: {
chunk: 300,
bandMaxLevel: 45,
speed: { base: 9, per: 0.15, cap: 12 },
e: { base: 150, growth: 1.06, cap: 600 },
gates: [3, 2], gatesSwitch: 4,
waves: { base: 2, per4: 1, cap: 3, extraFromD: 12, extraEveryD: 8, extraCap: 2,
maxPerChunk: 6, minSpacingM: 30 },
pop: { base: 8, per: 4, cap: 32 },
heavyPerD: 0,
miniBossEvery: 5, miniBossHpPerE: 30,



rubber: { low: 10, lowBase: 8, lowFrac: 0.3, highMult: 2 },
crates: 1, coinLines: 1,
layoutWeights: { early: { pair: 75, single: 25, triple: 0 }, mid: { pair: 70, single: 15, triple: 15 } },

pickups: ['weapon.shotgun', 'gear.armor', 'weapon.minigun', 'gear.magnet', 'troop.sniper', 'troop.medic', 'gear.chip',
'troop.flamer', 'weapon.rocket', 'troop.drone', 'gear.booster', 'troop.apc', 'weapon.railgun', 'weapon.laser'],
wavePoolShare: 4,






poolReserve: { walker: 6, runner: 6, crawler: 10, brute: 2, spitter: 2 },
bufferM: 70,


bandPerD: 0, bandMax: 0.45,


crowdMax: 1,


keepMult: 2, plusCapFrac: 0.5,





pressure: { fromD: 4, perD: 0.07, hpShare: 1, popShare: 1, gainShare: 1 },




designMult: 9, designRampD: 3, liveExp: 0, profileExp: 0,



gateEMaxD: 4, gainCapFrac: 0.35,
miniMinions: { hpMult: 1, pressureShare: 0, profileExp: 0.5 }, miniBossLeadM: 100, miniBossTailM: 100, miniBossWaveCut: 1, miniBossHpShare: 0, miniBossKillsShare: 1,












hpCapSeconds: { walker: 0.5, runner: 0.4, crawler: 0.35, brute: 3.0, spitter: 1.2 },





miniBossHold: { releaseM: 60 },
},
});


export function bossCycleLevel(L) {
const p = LEVELS.curve.post;
const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
if (!p || n <= p.from) return n;
return p.cycleFrom + ((n - p.cycleFrom) % p.cycleLen);
}


export function isFinale(L) { const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1)); return n % 5 === 0; }
export function bossIdOf(L) {
const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
const p = LEVELS.curve.post;
if (!p || n <= p.from) return BOSSES.rotation[Math.min(n, BOSSES.rotation.length) - 1];
if (n % 5 === 0) return BOSSES.rotation[5 * (((n / 5) - 1) % 6 + 1) - 1];
return BOSSES.rotation[bossCycleLevel(n) - 1];
}

export function expectedRanksOf(L) {
const t = LEVELS.curve.expectedShop;
const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
if (!t || n > t.length) return [10, 10, 10, 10, 10];
return t[n - 1];
}





export function eBossOf(L) {
const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
const a = LEVELS.authored[n];
if (a && a.eBoss > 0) return a.eBoss;
const c = LEVELS.curve, e = c.eBoss;
const e0 = Math.min(e.cap, Math.round(e.base * Math.pow(e.growth, Math.min(n, c.post ? c.post.from : n) - 1) / e.round) * e.round);
if (!(c.post && n > c.post.from)) return e0;
return Math.min(c.post.eBossCap, e0 + c.post.eBossPer * (n - c.post.from)) + lateRise(n, 'eBoss');
}

export function enrageExtra(vc, archetype, r) {
const ex = vc && vc.extraByArchetype ? (vc.extraByArchetype[archetype] || 0) : 0;
if (!(ex > 0)) return 0;
const a = vc.extraFrom >= 0 ? vc.extraFrom : 0.8, b = vc.extraFull > a ? vc.extraFull : 1;
return ex * Math.min(1, Math.max(0, (r - a) / (b - a)));
}

export function bossUnderT(L) {
const uf = BOSSES.ttkBand && BOSSES.ttkBand.under;
if (!uf || !(uf.t > 0) || L < (uf.fromLevel | 0)) return 0;
if (uf.tAt && uf.tAt[L] > 0) return uf.tAt[L];
if (!(uf.tPer > 0) || !(L > uf.tFrom)) return uf.t;
return Math.min(uf.tCap > uf.t ? uf.tCap : uf.t, uf.t + uf.tPer * (L - uf.tFrom));
}

export function lateRise(L, key) {
const p = LEVELS.curve.post, lt = p && p.late;
if (!lt || !(L > lt.from)) return 0;
const per = lt[key + 'Per'], cap = lt[key + 'Cap'], cap0 = p[key + 'Cap'];
if (!(per > 0) || !(cap > cap0)) return 0;
return Math.min(cap - cap0, per * (L - lt.from));
}






export const QUALITY_TIERS = deepFreeze({
order: ['low', 'med', 'high'],
pixelCap: 1.0e6,
high: { dpr: 2.0, shadowMap: 2048, shadows: true, shadowType: 'pcf', bloom: 'half', msaa: 4, msaaIOS: 2, vmax: 200, drawn: 300, particles: 1024, tracers: 256, propDensity: 1.0, dust: 300, smoke: true, fogFar: 100, hpBars: 'all', blur: true, shadowCasters: 400, anisotropy: 8 },
med: { dpr: 1.5, shadowMap: 1024, shadows: true, shadowType: 'pcf', bloom: 'quarter', msaa: 0, msaaIOS: 0, vmax: 120, drawn: 300, particles: 512, tracers: 128, propDensity: 0.7, dust: 150, smoke: true, fogFar: 100, hpBars: 'all', blur: false, shadowCasters: 150, anisotropy: 4,
bloomMips: 3 },
low: { dpr: 1.0, shadowMap: 0, shadows: false, shadowType: 'none', bloom: 'off', msaa: 0, msaaIOS: 0, vmax: 60, drawn: 300, particles: 256, tracers: 64, propDensity: 0.4, dust: 0, smoke: false, fogFar: 90, hpBars: 'damaged', blur: false, shadowCasters: 0, anisotropy: 1 },


heuristics: [




{ re: /SwiftShader|llvmpipe|softpipe|lavapipe|Software Rasterizer|Basic Render Driver|Mesa OffScreen|OSMesa/i, tier: 'low', maxAuto: 'low', software: true },
{ re: /Apple (A1[4-9]|A2|M[1-9])/i, tier: 'high' },
{ re: /Apple GPU/i, tier: 'med', maxAuto: 'high' },
{ re: /Adreno \(TM\) 7|Mali-G7|Mali-G8|Immortalis/i, tier: 'high' },
{ re: /NVIDIA|Radeon|GeForce|Arc\(TM\)|Apple M/i, tier: 'high' },
{ re: /Intel.*(Iris|UHD|HD Graphics)/i, tier: 'med', maxAuto: 'high' },
{ re: /Adreno \(TM\) 6|Mali-G5/i, tier: 'med' },
],
fallbackTier: 'med',
unknownGpuTier: 'low',
unknownMaxAuto: 'med',
lowMemoryGB: 3,
scaler: { window: 60, dropFactor: 1.4, dropAfter: 3, raiseFactor: 1.05, raiseJsMs: 7.5, raiseAfter: 10, hysteresis: 15, freezeLevelStart: 2, refreshSamples: 90, refreshSnap: [8.33, 11.1, 16.67],
hitchIgnoreMs: 250,


targetMinMs: 16.67,


refreshMinSamples: 60, refreshProbeMs: 5000,


raiseBackoff: 2,





windowSec: 1, windowMin: 8, hitchFactor: 3, hitchMaxMs: 1000, emergencyFactor: 3, emergencyHysteresis: 4 },











renderScale: { ladder: [1, 0.85, 0.7, 0.6, 0.5], softwareStart: 0.7, dropAfter: 2, raiseAfter: 5, hysteresis: 3, raiseMargin: 0.85, minBackingPx: 300 },







squadFill: { ladder: [300, 160, 60], dropAfter: 3, raiseAfter: 6, hysteresis: 4, judgeAfter: 2, minGain: 0.1 },
pauseFps: 30,






menuLiteFrameMs: 40, menuSettleMs: 1000, menuSettleMaxFrameMs: 250,


restoreGiveUpMs: 12000,



diag: { entries: 64, gapMs: 1000, watchdogMs: 1000, stallMs: 2000, screenDelayMs: 300, overlayLines: 4 },
budget: { jsMs: 7.5, mainCalls: 50, shadowCalls: 20, postCalls: 14 },
});





export const RENDER = deepFreeze({
sun: { color: 0xFFD2A0, intensity: 3.0, offset: [8, 12, -14], frustum: { l: -14, r: 14, t: 40, b: -12, near: 1, far: 60 }, bias: -0.0005, normalBias: 0.02, shadowRadiusPcf: 1 },
hemi: { sky: 0x7FB0E0, ground: 0x5A4634, intensity: 0.9 },
exposure: 1.05,
bloom: { strength: 0.6, radius: 0.4, threshold: 0.85, deathPeak: 1.6, deathTime: 1.5,
deathRise: 0.3 },
pointLights: { distance: 16, decay: 1.5 },
grade: { shadowTint: 0x1E6C7A, shadowMix: 0.08, shadowLuma: 0.3, highlightTint: 0xFFB070, highlightMix: 0.10, highlightLuma: 0.7, saturation: 1.12, vignette: { strength: 0.35, a: 0.5, b: 1.4 } },
fogColor: 0xD8744A, skyFogMix: 0.15,
idleCameraDrop: 0.15,



title: { hemi: 1.8, sunAzimuthDeg: 175 },




rigs: {
hold: { portrait: { pos: [0, 10.8, 10.3], look: [0, 0, -11], wallZ: -3.5, wallFrac: 0.715 },
landscape: { pos: [0, 9.7, 15.9], look: [0, 0, -12], hFovDeg: 50, fovClamp: [30, 50] },
fog: { near: 58, far: 100 }, tween: 1.5 },


chase: { portrait: { pos: [0, 16, 28], look: [0, 0, -14], wallZ: 0, wallFrac: 0.5, follow: [0.3, 0.5] },
landscape: { pos: [0, 14, 26], look: [0, 0, -4], hFovDeg: 50, fovClamp: [30, 50], follow: [0.3, 0.5] },
fog: { near: 48, far: 118 }, tween: 1.2 },

chaseEnd: { portrait: { pos: [0, 20, 38], look: [0, 0, -6], wallZ: 12, wallFrac: 0.6, follow: [0.3, 0.5] },
landscape: { pos: [0, 18, 36], look: [0, 0, 4], hFovDeg: 50, fovClamp: [30, 50], follow: [0.3, 0.5] }, fog: { near: 48, far: 118 }, tween: 1.0 },
},
gateFrameEmissive: 1.6, lowTierEmissiveBoost: 0.3,
letterboxPct: 8,
dollyPos: [0, 7, 7],
gameOver: { dropM: 1.0, orbitDeg: 10, seconds: 1.2 },
blobShadow: { radius: 0.35, opacity: 0.35, capacity: 567, slots: { squad: 0, zombies: 300, troops: 560, boss: 565 },
y: 0.012 },
road: { textureM: [8, 15], repeat: [1, 2] },
env: {
skyRadius: 150, skySegments: [24, 12], groundSize: [200, 400], roadSegmentDivisions: 6,
curbs: 12,
props: { barricade: 48, sandbags: 32, car: 24, building: 32, tree: 40, rubble: 48, lamppost: 24, smoke: 12 },
propSeedMult: 1000,
dust: { count: 300, box: [12, 6, 40], speed: 0.4, size: 0.06 },



layout: {
curb: { w: 0.3, h: 0.19, block: 2.0, gap: 0.05, shade: 0.8 },
lamp: { x: 4.75, pitch: 15, offset: 1.0, present: 0.55, broken: 0.16, dark: 0.12, tilt: [0.1, 0.28], scale: [0.95, 1.08] },
barricade: { x: [4.95, 6.3], chain: 1.95, maxChain: 3, diagonal: 0.25, toppled: 0.12, beaconOn: 0.55, jitter: 0.35 },
sandbags: { x: [5.4, 7.6], scale: [0.85, 1.2] },
car: { x: [6.7, 9.8], cross: 0.2, flipped: 0.12, onSide: 0.08, burnt: 0.22, yawJitter: 0.9, dark: [0.72, 1.0] },
building: { front: [10.5, 13.5], storeys: [2, 5], width: [0.85, 1.3], depth: [0.8, 1.2], present: 0.45, slotJitter: 3,
farX: [24, 36], farStoreys: [5, 9], farWidth: [1.2, 1.8], farPresent: 0.2, tint: 0.08 },
tree: { x: [8.5, 15], scale: [0.8, 1.45], lean: 0.18 },
rubble: { x: [5.0, 13.5], scale: [0.6, 1.5], squash: [0.6, 1.15] },
smoke: { x: [9, 24], w: [5.5, 9.5], h: [16, 28], chance: 0.4 },
densityFloor: 0.6, densitySpread: 0.7,
tintJitter: 0.1,
},



ground: { grass: 0x6B6440, shoulder: [5.0, 7.2], ditchX: 7.6, periodM: 512, y: -0.03, pastRecycleM: 40 },



sky: { haloWide: 0.18, haloTight: 0.45, discBoost: 3.0, horizonWarm: 0.45, awayDarken: 0.86, cirrus: 0.4, cirrusDrift: [0.006, 0.002],
skylineMix: 0.3, skylineDark: 0.9, skylineCols: 42, skylineLit: 0.7 },


smokeColumn: { rise: 0.03, riseVar: 0.02, wind: [-0.04, 0.012], alpha: 0.9, ember: 2.6, emberFlicker: 7.0, glowBounce: 0.12 },


lights: { lampEmissive: 2.4, beaconEmissive: 2.2, blinkRate: 4.2, blinkDuty: [-0.2, 0.4] },
facadeTileM: 6,
darkBuildingFraction: 0.25,
buildingBounce: 0.45,
titleSeed: 1,



manhole: { max: 2, chance: 0.42, x: [1.0, 2.6], r: 0.4, lift: 0.012 },
},
textures: {
road: [512, 1024], digitAtlas: [1024, 256], glow: [128, 128], smoke: [256, 256], windows: [256, 256], particle: [64, 64], muzzle: [128, 64], dust: [32, 32], icons: [512, 128],


font: 'Lilita One', fontWaitMs: 500,
},
atlas: {
cell: [102, 128], glyphPx: 100, strokePx: 18, padPx: 8, insetPx: 2, anisotropy: 4,
rows: [['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], ['+', '−', '×', '÷', 'M', 'A', 'X', '.', '★', '⚡']],
advance: { digit: 0.62, '+': 0.55, '−': 0.5, '×': 0.6, '÷': 0.6, M: 0.7, A: 0.62, X: 0.62, '.': 0.3, '★': 0.7, '⚡': 0.6 },
fallbackFont: 'system-ui, sans-serif',
},
icons: {
order: ['shotgun', 'minigun', 'rocket', 'rail', 'laser', 'armor', 'chip', 'booster', 'magnet', 'sniper', 'medic', 'flame', 'drone', 'apc', 'coins', 'star'],
row2: ['kit', 'kit2', 'airstrike', 'flare', 'supply', 'planks', 'plate', 'sprint'],
ofItem: { 'item.kit': 'kit', 'item.kit2': 'kit2', 'weapon.shotgun': 'shotgun',
'weapon.minigun': 'minigun', 'weapon.rocket': 'rocket', 'weapon.railgun': 'rail', 'weapon.laser': 'laser',
'gear.armor': 'armor', 'gear.chip': 'chip', 'gear.booster': 'booster', 'gear.magnet': 'magnet',
'troop.sniper': 'sniper', 'troop.medic': 'medic', 'troop.flamer': 'flame', 'troop.drone': 'drone', 'troop.apc': 'apc', coins: 'coins' },
},
});






























export const PALETTE = deepFreeze({
sky: {
zenith: 0x182544, upper: 0x5B3A6E, horizon: 0xFF7A2F, glow: 0xFFC46B, sun: 0xFFF1C2,
stops: { zenith: 1.0, upper: 0.45, horizon: 0.12, glow: 0.0 },
sunAzimuthDeg: 35, sunElevationDeg: 9,
fogMix: 0.15,
},
fog: 0xD8744A,
ground: 0x5A4634,
shadowTint: 0x1E6C7A,
road: {
asphalt: 0x3B3B44, asphaltNoise: 0.06,
crack: 0x24242B, patch: 0x45454E,
dash: 0xE6CF72, dashM: 3, dashGapM: 3, dashWorn: 0.35,
edge: 0xD6D6CC, curb: 0x7A7570, shoulder: 0x6B5A48,
tyre: 0x2A2A30, tyreOpacity: 0.3,
},
props: {
barricade: 0x9A9A94, barricadeRed: 0xD43B2E, barricadeWhite: 0xF2F2EA,
car: [0x7A2E2A, 0x2E5A7A, 0x6E6E6E, 0xA8893A], rust: 0x6B3A1E, glass: 0x1C2430, tyre: 0x1E1E1E,
sandbag: [0xA08A5C, 0x7E6B45],
building: 0x6B6058, window: 0x1C2430, windowLit: 0xFFB36B, windowLitFraction: 0.15, windowLitEmissive: 1.6,
tree: 0x4A3A2E,
smoke: [0x5A5A5A, 0x2A2A2A],
dust: 0xFFD9A8, dustOpacity: 0.18,
coin: 0xFFD23F, coinEmissive: 0xFFB02E, coinEmissiveIntensity: 0.4,
},
soldier: { uniform: 0x718046, webbing: 0x4A5230, helmet: 0x7C8C4A, skin: 0xE3B48E, rifle: 0x262626, boots: 0x3A2E22, backpack: 0x4E5633,
accent: 0xD9B25A,
magnetGlow: 0xC77DFF },
troop: {
sniperCoat: 0x35475A, sniperLens: 0x7FE8FF,
flamerSuit: 0x7A4A2A, flamerTank: 0xE07A2A, flame: 0xFFB347,
medic: 0xF0F0EA, medicCross: 0xD83A3A,
drone: 0x8A94A0, droneLed: 0x39E58C,
apc: 0x4F5A3A, apcLight: 0xFFF1C2,
},
zombie: {
walker: { skin: 0x7FA36B, cloth: 0x4A4A52, eyes: 0xFFE14D },
runner: { skin: 0xA9B46E, cloth: 0x6B3F3F, eyes: 0xFFE14D },
crawler: { skin: 0x6E8F5F, cloth: 0x3A3A40, eyes: 0xFFE14D },
brute: { skin: 0x5F7A52, cloth: 0x3A3A40, muscle: 0x9C3C3C, eyes: 0xFF7A1F },
spitter: { skin: 0x8CA86B, cloth: 0x4A4A52, sacs: 0xC7E84B, eyes: 0xC7E84B },
eyesEmissive: 1.5,
burning: 0xFF8A2A,
},
boss: {
skin: 0x4F6B47, plates: 0x2F2F33, core: 0xFF4A1F, coreEmissive: 3, eyes: 0xFFE14D, eyesEmissive: 1.5,
muscle: 0x6B3A2E,
rage: 0xFF3B4E,
shield: 0x7FE8FF,
},
blood: 0x6E1A1A,
crate: { body: 0x7E6B45, lid: 0x4E5633, seam: 0xFFB02E },
gate: GATE_RULES.colors,
glyph: { fill: 0xFFFFFF, outline: 0x0B0F1A, emissive: 0.82 },
tracer: {
rifle: [2.6, 1.7, 0.6], shotgun: [3.0, 2.0, 1.0], minigun: [3.4, 2.6, 0.35], laser: [0.5, 2.6, 3.2], railgun: [2.0, 3.6, 4.0], sniper: [3.6, 1.2, 1.2],

drone: [2.0, 3.6, 2.4],
chipTint: [1.5, 3.6, 4.0],
},
fx: {
spark: 0xFFF1B0,
muzzle: 0xFFE38A,
gold: 0xFFD166,
blue: 0x2E9BFF,
acid: 0x9BE84B,
armor: 0x2E9BFF,
flame: 0xFFB347,
smoke: 0x5A5A5A,
dust: 0xC9B79A,
white: 0xFFFFFF,
laser: 0x4AF0FF, rail: 0x9FDCFF, rocket: 0xFF9A3C,
splash: 0x9BE84B,
confetti: [0xFFB02E, 0x2E9BFF, 0x3BE57A, 0xFF3B4E, 0xC77DFF, 0xFFD23F],



hazard: 0xFF3311,
brute: 0xFF6A14,
},
ui: {
bgPanel: 0x0F1626, bgPanelAlpha: 0.88,
primary: 0xFFB02E, primaryText: 0x1A1200, primaryBorder: 0xB5741A,
secondary: 0x2E9BFF, secondaryText: 0x06111F,
danger: 0xFF3B4E, success: 0x3BE57A,
text: 0xF4F1EA, textMuted: 0x9AA3B5,
coin: 0xFFD23F,
bossBar: 0xFF3B4E, bossTrack: 0x2A0F14, bossBarPhase2: 0xFFB02E, bossBarPhase3: 0xFF3B4E, bossBarShield: 0x6E7A8A,
focus: 0x2E9BFF,
logoGradient: [0xFFB02E, 0xFF7A2F],
levelLocked: 0x2A3142, levelCurrent: 0xFFB02E,
pauseDim: 0x080C16, pauseDimAlpha: 0.72,
progressFill: 0x3BE57A,
hintText: 0xF4F1EA,
themeColor: 0x0F1626,
},
flash: {
gain: 0x5CFF8A, loss: 0xFF4040,
white: 0xFFFFFF,
red: 0xFF3B4E,
weaponEdge: 0xFFB02E,
},
material: {
cloth: { roughness: 0.85, metalness: 0.0 },
skin: { roughness: 0.8, metalness: 0.0 },
car: { roughness: 0.55, metalness: 0.4 },
asphalt: { roughness: 0.92, metalness: 0.0 },
coin: { roughness: 0.25, metalness: 0.9 },
metal: { roughness: 0.5, metalness: 0.6 },
glass: { roughness: 0.2, metalness: 0.1 },
rubber: { roughness: 0.95, metalness: 0.0 },
},
});


























const DISTRICT_SLOTS = ['barricade', 'sandbags', 'car', 'building', 'tree', 'rubble', 'lamppost', 'smoke'];















export const DISTRICT_PROPS = deepFreeze({

barricade: { slot: 'barricade', builtin: true, per: 8, placer: 'chain' },
sandbags: { slot: 'sandbags', builtin: true, per: 5, placer: 'scatter' },
car: { slot: 'car', builtin: true, per: 4, placer: 'cars' },
building: { slot: 'building', builtin: true, per: 5, placer: 'buildings' },
tree: { slot: 'tree', builtin: true, per: 6, placer: 'scatter' },
rubble: { slot: 'rubble', builtin: true, per: 8, placer: 'scatter' },
lamppost: { slot: 'lamppost', builtin: true, per: 4, placer: 'lamps' },
smoke: { slot: 'smoke', builtin: true, per: 2, placer: 'smoke' },

barrier: { slot: 'barricade', per: 6, tris: 220, placer: 'chain', half: [1.5, 0.3],
layout: { x: [4.9, 5.5], chain: 3.05, maxChain: 4, yaw: 'along', jitter: 0.1, diagonal: 0, toppled: 0.05, emitOn: 0 },
colors: { concrete: 0xA4A39C, stripe: 0xE8E4D8, stain: 0x6E6A62, reflector: 0xFFB02E }, emissive: 1.4 },
cones: { slot: 'sandbags', per: 5, tris: 300, placer: 'scatter', half: [0.8, 0.8],
layout: { x: [5.4, 6.8], yaw: 'random', scale: [0.9, 1.15] },
colors: { cone: 0xF06A2A, band: 0xF2F2EA, base: 0x2A2A30, drum: 0xE8662A } },
billboard: { slot: 'tree', per: 1, tris: 190, placer: 'scatter', half: [3.4, 0.6],
layout: { x: [10, 14], yaw: 'face', jitter: 0.35, scale: [0.9, 1.1], chance: 0.6 },
colors: { post: 0x5A5A5E, frame: 0x3A3A3E, panel: [0xC8B48A, 0x8AA4B4, 0xB4786A], faded: 0xD8D2C4 } },
truck: { slot: 'rubble', per: 1, tris: 420, placer: 'cars', half: [1.25, 4.4], poseY: [3.2, 1.25],
layout: { x: [8.2, 11.0], cross: 0.15, flipped: 0.05, onSide: 0.35, yawJitter: 0.5, burnt: 0, dark: [0.75, 1.0], chance: 0.7 },
colors: { paint: [0xD8D4CC, 0x9AA6B0, 0xB04A3A, 0xC8C2B4], chassis: 0x2A2A2E, glass: 0x1C2430, tyre: 0x1E1E1E, rust: 0x6B3A1E } },

neon: { slot: 'barricade', per: 3, tris: 160, placer: 'chain', half: [0.6, 0.1],
layout: { x: [8.8, 10.2], chain: 1.0, maxChain: 1, yaw: 'face', jitter: 0.4, diagonal: 0, toppled: 0, emitOn: 0.92 },
colors: { box: 0x26262E, pole: 0x3A3A40, tubes: [0xFF4FD8, 0x46F2FF, 0xFFB347] }, emissive: 2.6 },

barrel: { slot: 'barricade', per: 6, tris: 380, placer: 'chain', half: [0.9, 0.9],
layout: { x: [5.4, 7.4], chain: 1.4, maxChain: 2, yaw: 'random', jitter: 0, diagonal: 0, toppled: 0, emitOn: 0.7 },
colors: { drum: [0xC8A020, 0x2E5A8A, 0x8A3A2A], band: 0x2A2A2A, hazard: 0xE8C020, ooze: 0xA8FF3A }, emissive: 2.2 },
container: { slot: 'sandbags', per: 2, tris: 140, placer: 'scatter', half: [3.03, 1.22],
layout: { x: [8.0, 12.5], yaw: 'along', jitter: 0.25, scale: [1, 1] },
colors: { paint: [0x8A4A2A, 0x2E6A6A, 0x707070, 0xA88A3A], rib: 0x2A2A2E, door: 0x4A4A4E } },
smokestack: { slot: 'tree', per: 1, tris: 260, placer: 'scatter', half: [1.4, 1.4], smokeY: 20.5, castShadow: false,
layout: { x: [15, 26], yaw: 'random', scale: [0.85, 1.25], chance: 0.75 },
colors: { brick: 0x6A3A2A, band: [0xE8E4D8, 0xB83A2E], cap: 0x2A2624, ladder: 0x4A4A4E } },
pipe: { slot: 'rubble', per: 3, tris: 300, placer: 'chain', half: [3.0, 0.5],
layout: { x: [6.4, 7.6], chain: 6.0, maxChain: 3, yaw: 'along', jitter: 0.04, diagonal: 0, toppled: 0, emitOn: 0 },
colors: { pipe: [0x8A8A70, 0xB0A040], support: 0x4A4A4E, rust: 0x6B3A1E, valve: 0xB83A2E } },
puddle: { slot: 'lamppost', per: 4, tris: 60, placer: 'scatter', half: [0.8, 0.6], castShadow: false,
layout: { x: [5.6, 8.0], yaw: 'random', scale: [0.8, 1.3], emitOn: 1 },
colors: { rim: 0x3A3C24, ooze: 0xA8FF3A }, emissive: 1.8 },

burningWreck: { slot: 'barricade', per: 2, tris: 420, placer: 'cars', half: [0.9, 2.1], poseY: [1.3, 0.9], smokeY: 0.4,
layout: { x: [6.6, 9.6], cross: 0.2, flipped: 0.15, onSide: 0.1, yawJitter: 0.9, burnt: 0, dark: [1, 1], emitOn: 1 },
colors: { char: 0x2A2422, rust: 0x5A2E1A, glass: 0x141414, ember: 0xFF6A1A }, emissive: 2.8 },
dune: { slot: 'sandbags', per: 3, tris: 120, placer: 'scatter', half: [4.0, 2.2],
layout: { x: [8.5, 15], yaw: 'along', jitter: 0.6, scale: [0.8, 1.6], squash: [0.7, 1.2] },
colors: { sand: 0x8A6A44, crest: 0xA88458, ash: 0x4A403A } },
rock: { slot: 'rubble', per: 6, tris: 140, placer: 'scatter', half: [1.0, 1.0],
layout: { x: [6.0, 14], bias: 'shoulder', yaw: 'random', scale: [0.6, 1.6], squash: [0.6, 1.1] },
colors: { rock: [0x6A5E54, 0x7A6E62, 0x54504C] } },

snowbank: { slot: 'sandbags', per: 4, tris: 100, placer: 'scatter', half: [2.25, 0.8],
layout: { x: [5.9, 7.4], yaw: 'along', jitter: 0.15, scale: [0.9, 1.4] },
colors: { snow: 0xE4ECF4, shade: 0xB8C6D4, dirt: 0x6E7884 } },
frozenCar: { slot: 'car', per: 4, tris: 560, placer: 'cars', half: [0.9, 2.1], poseY: [1.52, 0.9],
layout: { x: [6.7, 9.8], cross: 0.15, flipped: 0.05, onSide: 0.04, yawJitter: 0.9, burnt: 0, dark: [0.72, 1.0], frost: 0.6 },
colors: { snow: 0xF0F4F8, ice: 0xB8D0E0, frost: 0xE4ECF4 } },
pine: { slot: 'tree', per: 10, tris: 200, placer: 'scatter', half: [1.6, 1.6],
layout: { x: [7.8, 16], yaw: 'random', lean: 0.05, scale: [0.8, 1.5] },
colors: { trunk: 0x4A3A2E, needles: [0x2E4A3A, 0x3A5444], snow: 0xEEF4F8 } },
});


export const DISTRICT_RULES = deepFreeze({
slots: DISTRICT_SLOTS,
levelsPerDistrict: 5,
endlessChunksPerDistrict: 3,
fadeSeconds: 4,
fadeGateClearZ: -26,
fadeDeferMaxM: 150,
fadeNextGateFrac: 0.8,
swapDip: [0.45, 0.55],
hiddenBeyondZ: -100,
edgeClearX: 4.5,




puddleReflect: 0.3,





puddleReflectFloor: 0.3,
puddleFloorFadeM: [18, 35],
poolPuddleGlint: 0.12,


banner: { seconds: 1.6, newSeconds: 2.8, inSeconds: 0.22, outSeconds: 0.3, risePx: 6 },
});

const SKY_ENV = RENDER.env.sky;
const DIST_SUNSET = {
id: 'sunset', index: 1, name: 'SUNSET BOULEVARD', label: 'DISTRICT 1 · SUNSET BOULEVARD', levels: [1, 5], accent: PALETTE.ui.primary,
sky: {
zenith: PALETTE.sky.zenith, upper: PALETTE.sky.upper, horizon: PALETTE.sky.horizon, glow: PALETTE.sky.glow,
stops: [PALETTE.sky.stops.zenith, PALETTE.sky.stops.upper, PALETTE.sky.stops.horizon, PALETTE.sky.stops.glow], fogMix: PALETTE.sky.fogMix,
disc: { color: PALETTE.sky.sun, azimuthDeg: PALETTE.sky.sunAzimuthDeg, elevationDeg: PALETTE.sky.sunElevationDeg,
edge: [0.9995, 0.9998],
boost: SKY_ENV.discBoost, haloWide: SKY_ENV.haloWide, haloTight: SKY_ENV.haloTight, mottle: 0 },
horizonWarm: SKY_ENV.horizonWarm, awayDarken: SKY_ENV.awayDarken,
cloud: { opacity: SKY_ENV.cirrus, cover: 0, drift: SKY_ENV.cirrusDrift },
stars: { density: 0, gain: 0 },
skyline: { mix: SKY_ENV.skylineMix, dark: SKY_ENV.skylineDark, cols: SKY_ENV.skylineCols, lit: SKY_ENV.skylineLit,
litDensity: 0.035, litColor: PALETTE.props.windowLit },
},
fog: { color: RENDER.fogColor, near: WORLD.fog.near, farScale: 1, runupNear: WORLD.fog.runupNear },
sun: { color: RENDER.sun.color, intensity: RENDER.sun.intensity, offset: RENDER.sun.offset, titleAzimuthDeg: RENDER.title.sunAzimuthDeg },
hemi: { sky: RENDER.hemi.sky, ground: RENDER.hemi.ground, intensity: RENDER.hemi.intensity, title: RENDER.title.hemi },
exposure: RENDER.exposure,
bloom: { strength: RENDER.bloom.strength, radius: RENDER.bloom.radius, threshold: RENDER.bloom.threshold },
grade: RENDER.grade,
road: { asphalt: PALETTE.road.asphalt, dash: PALETTE.road.dash, edge: PALETTE.road.edge, curb: PALETTE.road.curb,
roughness: PALETTE.material.asphalt.roughness, puddles: 0, puddleRoughness: 0.18, pools: null },
ground: { ground: PALETTE.ground, shoulder: PALETTE.road.shoulder, grass: RENDER.env.ground.grass },
building: { color: PALETTE.props.building, roofSnow: 0, snowColor: 0xEEF4F8, litFraction: PALETTE.props.windowLitFraction,
windowColor: PALETTE.props.windowLit, windowEmissive: PALETTE.props.windowLitEmissive, darkFraction: RENDER.env.darkBuildingFraction,
bounce: RENDER.env.buildingBounce },
props: {
barricade: { kind: 'barricade', weight: 1 }, sandbags: { kind: 'sandbags', weight: 1 }, car: { kind: 'car', weight: 1 },
building: { kind: 'building', weight: 1 }, tree: { kind: 'tree', weight: 1 }, rubble: { kind: 'rubble', weight: 1 },
lamppost: { kind: 'lamppost', weight: 1 }, smoke: { kind: 'smoke', weight: 1 },
},
lamps: { layout: 'mixed', lit: 'mixed', gain: 1 },
beacon: { gain: 1, blinkRate: RENDER.env.lights.blinkRate, blinkDuty: RENDER.env.lights.blinkDuty },
smoke: { bottom: PALETTE.props.smoke[0], top: PALETTE.props.smoke[1], emberColor: PALETTE.fx.flame, ember: RENDER.env.smokeColumn.ember,
alpha: RENDER.env.smokeColumn.alpha, glowBounce: RENDER.env.smokeColumn.glowBounce, chance: RENDER.env.layout.smoke.chance,
anchor: null, w: RENDER.env.layout.smoke.w, h: RENDER.env.layout.smoke.h },
weather: { kind: 'dust', color: PALETTE.props.dust, gain: 1, opacity: PALETTE.props.dustOpacity, blend: 'add', density: 1,
size: RENDER.env.dust.size, drift: RENDER.env.dust.speed, fall: 0, sway: 1, streak: 0, slant: 0, flicker: 1, box: RENDER.env.dust.box },
zombie: { eyesEmissive: PALETTE.zombie.eyesEmissive },
};

export const DISTRICTS = deepFreeze([
DIST_SUNSET,
{
id: 'overcast', index: 2, name: 'OVERCAST HIGHWAY', label: 'DISTRICT 2 · OVERCAST HIGHWAY', levels: [6, 10], accent: 0x9FB8CC,
sky: {
zenith: 0x3C4A58, upper: 0x6A7A8A, horizon: 0x93A2AE, glow: 0x8C9A9E, stops: [1.0, 0.5, 0.14, 0.0], fogMix: 0.17,
disc: { color: 0xF2F5F8, azimuthDeg: 20, elevationDeg: 26, edge: [0.9985, 0.9995], boost: 0.35, haloWide: 0.3, haloTight: 0.12, mottle: 0 },
horizonWarm: 0.08, awayDarken: 0.94, cloud: { opacity: 0.85, cover: 0.3, drift: [0.012, 0.004] }, stars: { density: 0, gain: 0 },
skyline: { mix: 0.5, dark: 0.85, cols: 30, lit: 0, litDensity: 0, litColor: 0xFFE0B0 },
},
fog: { color: 0x56625E, near: 38, farScale: 0.95, runupNear: 31 },
sun: { color: 0xE6ECF2, intensity: 1.5, offset: [4, 16, -10], titleAzimuthDeg: 175 },
hemi: { sky: 0xA9B8C6, ground: 0x3E4246, intensity: 1.5, title: 2.6 },
exposure: 1.1,
bloom: { strength: 0.5, radius: 0.4, threshold: RENDER.bloom.threshold },
grade: { shadowTint: 0x24485A, shadowMix: 0.06, shadowLuma: 0.3, highlightTint: 0xE4ECF4, highlightMix: 0.05, highlightLuma: 0.7, saturation: 1.12, vignette: { strength: 0.32, a: 0.5, b: 1.4 } },

road: { asphalt: 0x32322F, dash: 0xD9C66C, edge: 0xC8CCCC, curb: 0x6C6E70, roughness: 0.55, puddles: 0.2, puddleRoughness: 0.32, pools: null },
ground: { ground: 0x43483F, shoulder: 0x50544E, grass: 0x4E5A3E },
building: { color: 0x6A6C6E, roofSnow: 0, snowColor: 0xEEF4F8, litFraction: 0.04, windowColor: 0xFFE0B0, windowEmissive: 1.2, darkFraction: 0.4, bounce: 0.35 },
props: {
barricade: { kind: 'barrier', weight: 1 }, sandbags: { kind: 'cones', weight: 0.8 },
car: { kind: 'car', weight: 1, layout: { burnt: 0.15 } },
building: { kind: 'building', weight: 0.15, layout: { far: 0.58 } },
tree: { kind: 'billboard', weight: 1 }, rubble: { kind: 'truck', weight: 1 },
lamppost: { kind: 'lamppost', weight: 1 }, smoke: { kind: 'smoke', weight: 1 },
},
lamps: { layout: 'all', lit: 'none', gain: 1 },
beacon: { gain: 1, blinkRate: 0, blinkDuty: [-3, -2] },
smoke: { bottom: 0x6A6E72, top: 0x3A3E42, emberColor: PALETTE.fx.flame, ember: 1.2, alpha: 0.75, glowBounce: 0.05, chance: 0.2, anchor: null, w: [5.5, 9.5], h: [16, 28] },

weather: { kind: 'rain', color: 0xC8D4E0, gain: 1, opacity: 0.22, blend: 'add', density: 1, size: 0.22, drift: 0.6, fall: -9, sway: 0.05, streak: 0.06, slant: 0.2, flicker: 0.2, box: [12, 6, 28] },
zombie: { eyesEmissive: 1.5 },
},
{
id: 'night', index: 3, name: 'NIGHT CITY', label: 'DISTRICT 3 · NIGHT CITY', levels: [11, 15], accent: 0xFF4FD8,
sky: {
zenith: 0x03050E, upper: 0x0A1230, horizon: 0x1A2450, glow: 0x2E3460, stops: [1.0, 0.4, 0.1, 0.0], fogMix: 0.15,

disc: { color: 0xDCE6FF, azimuthDeg: 3, elevationDeg: 11, edge: [0.9993, 0.99965], boost: 1.4, haloWide: 0.1, haloTight: 0.22, mottle: 0.35 },
horizonWarm: 0.15, awayDarken: 0.8, cloud: { opacity: 0.15, cover: 0, drift: [0.004, 0.001] }, stars: { density: 0.012, gain: 0.7 },
skyline: { mix: 0.12, dark: 0.55, cols: 52, lit: 1.6, litDensity: 0.12, litColor: 0xFFC27A },
},
fog: { color: 0x1F2237, near: 40, farScale: 1.04, runupNear: 32 },
sun: { color: 0xB4C2E8, intensity: 2.4, offset: [-7, 14, -12], titleAzimuthDeg: 175 },
hemi: { sky: 0x6A6A78, ground: 0x24242A, intensity: 1.9, title: 3.0 },
exposure: 1.2,
bloom: { strength: 0.7, radius: 0.45, threshold: RENDER.bloom.threshold },
grade: { shadowTint: 0x14286A, shadowMix: 0.1, shadowLuma: 0.3, highlightTint: 0xFFB070, highlightMix: 0.12, highlightLuma: 0.7, saturation: 1.15, vignette: { strength: 0.42, a: 0.5, b: 1.4 } },
road: { asphalt: 0x363432, dash: 0xD9C46A, edge: 0xC8C8C0, curb: 0x5E5C5A, roughness: 0.6, puddles: 0.25, puddleRoughness: 0.32,
pools: { color: PALETTE.props.windowLit, intensity: 2.4, radius: [2.6, 3.8] } },
ground: { ground: 0x24221E, shoulder: 0x302C26, grass: 0x2A2C22 },
building: { color: 0x4E5060, roofSnow: 0, snowColor: 0xEEF4F8, litFraction: 0.5, windowColor: PALETTE.props.windowLit, windowEmissive: 2.0, darkFraction: 0.1, bounce: 0.35 },
props: {
barricade: { kind: 'neon', weight: 1 }, sandbags: { kind: 'sandbags', weight: 0.6 }, car: { kind: 'car', weight: 1 },
building: { kind: 'building', weight: 1.15, layout: { far: 1.17 } },
tree: { kind: 'tree', weight: 0.4 }, rubble: { kind: 'rubble', weight: 0.8 },
lamppost: { kind: 'lamppost', weight: 1 }, smoke: { kind: 'smoke', weight: 1 },
},
lamps: { layout: 'all', lit: 'all', gain: 1.35 },
beacon: { gain: 1, blinkRate: 1.9, blinkDuty: [-0.98, -0.9] },
smoke: { bottom: 0x2A2C34, top: 0x15161C, emberColor: PALETTE.fx.flame, ember: 3.0, alpha: 0.85, glowBounce: 0.04, chance: 0.25, anchor: null, w: [5.5, 9.5], h: [16, 28] },

weather: { kind: 'ash', color: 0xB8B4B0, gain: 0.35, opacity: 0.45, blend: 'normal', density: 0.6, size: 0.055, drift: 0.25, fall: -0.45, sway: 0.7, streak: 0, slant: 0, flicker: 0.3, box: [12, 6, 40] },
zombie: { eyesEmissive: 2.6 },
},
{
id: 'toxic', index: 4, name: 'TOXIC INDUSTRIAL', label: 'DISTRICT 4 · TOXIC INDUSTRIAL', levels: [16, 20], accent: 0xB8E83A,
sky: {
zenith: 0x1E2614, upper: 0x4A5428, horizon: 0xA8AC48, glow: 0xC8C878, stops: [1.0, 0.45, 0.12, 0.0], fogMix: 0.18,
disc: { color: 0xF4F0B0, azimuthDeg: 30, elevationDeg: 10, edge: [0.9992, 0.9997], boost: 1.0, haloWide: 0.3, haloTight: 0.25, mottle: 0 },
horizonWarm: 0.35, awayDarken: 0.78, cloud: { opacity: 0.3, cover: 0.1, drift: [0.008, 0.003] }, stars: { density: 0, gain: 0 },
skyline: { mix: 0.55, dark: 0.75, cols: 36, lit: 0.4, litDensity: 0.02, litColor: 0xC8F0A0 },
},
fog: { color: 0x6E6A2E, near: 38, farScale: 0.95, runupNear: 31 },
sun: { color: 0xF4E8A0, intensity: 2.4, offset: [7, 12, -14], titleAzimuthDeg: 175 },
hemi: { sky: 0xA8A490, ground: 0x3C3A2C, intensity: 1.35, title: 2.7 },
exposure: 1.1,
bloom: { strength: 0.7, radius: 0.45, threshold: RENDER.bloom.threshold },
grade: { shadowTint: 0x1C4628, shadowMix: 0.1, shadowLuma: 0.3, highlightTint: 0xE6F07C, highlightMix: 0.08, highlightLuma: 0.7, saturation: 1.12, vignette: { strength: 0.4, a: 0.5, b: 1.4 } },
road: { asphalt: 0x2E3036, dash: 0xD8C860, edge: 0xC8CCB0, curb: 0x6A6A5E, roughness: 0.85, puddles: 0.12, puddleRoughness: 0.32, pools: null },
ground: { ground: 0x45422C, shoulder: 0x524E34, grass: 0x6A6834 },
building: { color: 0x5C5E52, roofSnow: 0, snowColor: 0xEEF4F8, litFraction: 0.08, windowColor: 0xD4F0B8, windowEmissive: 1.4, darkFraction: 0.35, bounce: 0.4 },
props: {
barricade: { kind: 'barrel', weight: 1 }, sandbags: { kind: 'container', weight: 1 },
car: { kind: 'car', weight: 0.6, layout: { burnt: 0.4 } },
building: { kind: 'building', weight: 0.6, layout: { storeys: [2, 4], farStoreys: [4, 7] } },
tree: { kind: 'smokestack', weight: 1 }, rubble: { kind: 'pipe', weight: 1 },
lamppost: { kind: 'puddle', weight: 1 }, smoke: { kind: 'smoke', weight: 1 },
},
lamps: { layout: 'mixed', lit: 'none', gain: 1 },
beacon: { gain: 1, blinkRate: 1.4, blinkDuty: [-1.6, 1.0] },
smoke: { bottom: 0x6E7058, top: 0x3A3C2C, emberColor: 0xC8FF5A, ember: 1.5, alpha: 0.8, glowBounce: 0.1, chance: 1, anchor: 'tree', w: [4, 6], h: [12, 20] },

weather: { kind: 'spores', color: 0xCFCBA0, gain: 1, opacity: 0.32, blend: 'add', density: 0.7, size: 0.05, drift: 0.2, fall: -0.12, sway: 0.9, streak: 0, slant: 0, flicker: 0.6, box: [12, 6, 40] },
zombie: { eyesEmissive: 1.8 },
},
{
id: 'ash', index: 5, name: 'ASH WASTELAND', label: 'DISTRICT 5 · ASH WASTELAND', levels: [21, 25], accent: 0xFF5A2A,
sky: {
zenith: 0x140606, upper: 0x3A0E0C, horizon: 0xA8281E, glow: 0xD85A2A, stops: [1.0, 0.45, 0.12, 0.0], fogMix: 0.16,
disc: { color: 0xFF9A70, azimuthDeg: 6, elevationDeg: 3, edge: [0.9993, 0.99975], boost: 1.2, haloWide: 0.22, haloTight: 0.3, mottle: 0 },
horizonWarm: 0.55, awayDarken: 0.7, cloud: { opacity: 0.35, cover: 0.05, drift: [0.01, 0.003] }, stars: { density: 0, gain: 0 },
skyline: { mix: 0.25, dark: 0.8, cols: 34, lit: 0.6, litDensity: 0.02, litColor: 0xFF6A2A },
},
fog: { color: 0x4A403C, near: 38, farScale: 0.95, runupNear: 31 },
sun: { color: 0xFFC0A0, intensity: 2.4, offset: [6.5, 10.5, -21], titleAzimuthDeg: 175 },
hemi: { sky: 0x8A8E90, ground: 0x2E2420, intensity: 1.6, title: 3.0 },
exposure: 1.1,
bloom: { strength: 0.65, radius: 0.5, threshold: RENDER.bloom.threshold },
grade: { shadowTint: 0x3A1410, shadowMix: 0.12, shadowLuma: 0.3, highlightTint: 0xFF9050, highlightMix: 0.12, highlightLuma: 0.7, saturation: 1.12, vignette: { strength: 0.45, a: 0.5, b: 1.4 } },
road: { asphalt: 0x2E3032, dash: 0xCDAE62, edge: 0xBFB3A0, curb: 0x6E6660, roughness: 0.95, puddles: 0, puddleRoughness: 0.18, pools: null },
ground: { ground: 0x5A524C, shoulder: 0x6A5A48, grass: 0x2A2624 },
building: { color: 0x3C3430, roofSnow: 0, snowColor: 0xEEF4F8, litFraction: 0.05, windowColor: 0xFF7A2A, windowEmissive: 2.2, darkFraction: 0.5, bounce: 0.4 },
props: {
barricade: { kind: 'burningWreck', weight: 1 }, sandbags: { kind: 'dune', weight: 1 },
car: { kind: 'car', weight: 0.7, layout: { burnt: 1 } },
building: { kind: 'building', weight: 0.35, layout: { storeys: [1, 3], far: 0.25 } },
tree: { kind: 'tree', weight: 0.7, tint: [0.22, 0.2, 0.19] }, rubble: { kind: 'rock', weight: 1 },
lamppost: { kind: 'lamppost', weight: 1, layout: { broken: 0.5 } }, smoke: { kind: 'smoke', weight: 1 },
},
lamps: { layout: 'mixed', lit: 'none', gain: 1 },
beacon: { gain: 1, blinkRate: 9, blinkDuty: [-1.4, 0.8] },
smoke: { bottom: 0x2E2622, top: 0x121010, emberColor: 0xFF8A2A, ember: 3.4, alpha: 0.95, glowBounce: 0.15, chance: 0.85, anchor: 'barricade', w: [3.5, 5.5], h: [10, 18] },
weather: { kind: 'embers', color: 0xFF8A3A, gain: 2.8, opacity: 0.9, blend: 'add', density: 0.75, size: 0.045, drift: 0.35, fall: 0.7, sway: 0.5, streak: 0, slant: 0, flicker: 1, box: [12, 6, 40] },
zombie: { eyesEmissive: 2.0 },
},
{
id: 'frozen', index: 6, name: 'FROZEN OUTSKIRTS', label: 'DISTRICT 6 · FROZEN OUTSKIRTS', levels: [26, 30], accent: 0xBFE6FF,
sky: {
zenith: 0x5C7EA4, upper: 0x9CB6D0, horizon: 0xD4E2EE, glow: 0xE8F0F6, stops: [1.0, 0.45, 0.12, 0.0], fogMix: 0.16,
disc: { color: 0xFFFFFF, azimuthDeg: 30, elevationDeg: 8, edge: [0.9993, 0.9997], boost: 1.6, haloWide: 0.25, haloTight: 0.45, mottle: 0 },
horizonWarm: 0.08, awayDarken: 0.92, cloud: { opacity: 0.35, cover: 0.1, drift: [0.006, 0.002] }, stars: { density: 0, gain: 0 },
skyline: { mix: 0.6, dark: 0.7, cols: 28, lit: 0.25, litDensity: 0.015, litColor: 0xFFD8A0 },
},
fog: { color: 0x909A98, near: 38, farScale: 0.95, runupNear: 31 },
sun: { color: 0xEEF4FF, intensity: 2.0, offset: [8, 10, -14], titleAzimuthDeg: 175 },
hemi: { sky: 0xC4D6EA, ground: 0x8A949E, intensity: 1.1, title: 2.2 },
exposure: 0.95,
bloom: { strength: 0.55, radius: 0.4, threshold: RENDER.bloom.threshold },
grade: { shadowTint: 0x24486E, shadowMix: 0.08, shadowLuma: 0.3, highlightTint: 0xEEF6FF, highlightMix: 0.06, highlightLuma: 0.7, saturation: 1.18, vignette: { strength: 0.3, a: 0.5, b: 1.4 } },


road: { asphalt: 0x3E3C40, dash: 0xE0D07A, edge: 0xD6D6CC, curb: 0x8A9098, roughness: 0.8, puddles: 0.15, puddleRoughness: 0.32, pools: null },
ground: { ground: 0xC0CCD8, shoulder: 0x6E7884, grass: 0xE4ECF4 },
building: { color: 0x6E727A, roofSnow: 1, snowColor: 0xEEF4F8, litFraction: 0.1, windowColor: 0xFFD08A, windowEmissive: 1.6, darkFraction: 0.3, bounce: 0.3 },
props: {
barricade: { kind: 'barricade', weight: 0.6 }, sandbags: { kind: 'snowbank', weight: 1 }, car: { kind: 'frozenCar', weight: 1 },
building: { kind: 'building', weight: 0.3, layout: { storeys: [1, 3], far: 0.25 } },
tree: { kind: 'pine', weight: 1 }, rubble: { kind: 'rock', weight: 0.8, tint: [1.25, 1.3, 1.4] },
lamppost: { kind: 'lamppost', weight: 1 }, smoke: { kind: 'smoke', weight: 1 },
},
lamps: { layout: 'mixed', lit: 'none', gain: 1 },
beacon: { gain: 1, blinkRate: RENDER.env.lights.blinkRate, blinkDuty: RENDER.env.lights.blinkDuty },
smoke: { bottom: 0x8A9098, top: 0x5A6068, emberColor: PALETTE.fx.flame, ember: 0.6, alpha: 0.7, glowBounce: 0.05, chance: 0.15, anchor: null, w: [5.5, 9.5], h: [16, 28] },

weather: { kind: 'snow', color: 0xF4F8FF, gain: 0.5, opacity: 0.85, blend: 'normal', density: 1, size: 0.075, drift: 0.15, fall: -1.1, sway: 0.8, streak: 0, slant: 0, flicker: 0.15, box: [12, 6, 34] },
zombie: { eyesEmissive: 1.6 },
},
]);



export function districtForLevel(L) {
const n = Number.isFinite(L) && L >= 1 ? Math.floor(L) : 1;
return DISTRICTS[Math.floor((n - 1) / DISTRICT_RULES.levelsPerDistrict) % DISTRICTS.length];
}



export function districtForChunk(D) {
const n = Number.isFinite(D) && D >= 1 ? Math.floor(D) : 1;
return DISTRICTS[Math.floor((n - 1) / DISTRICT_RULES.endlessChunksPerDistrict) % DISTRICTS.length];
}














export const MUSIC = deepFreeze({
bpm: 120, bars: 8, stepsPerBar: 16,
lookaheadMs: 100, schedulerMs: 25,







buses: { sfx: -12, gun: -16, music: -15.94, reward: -7 },




rewardLift: { maxDb: 6 },
gunVoices: 12,
compressor: { threshold: -18, knee: 6, ratio: 6, attack: 0.003, release: 0.12 },



limiter: { threshold: -1, knee: 0, ratio: 20, attack: 0.001, release: 0.05, clip: { linear: 0.8, ceiling: 0.985 } },







duck: { gate: [-6, 0.8], bossDead: [-10, 2.0], gunOnReward: [-9, 0.45], bedOnReward: [-4, 0.35], rewardStack: [-5, 0.45], pause: -12,
attackS: 0.03, releaseS: 0.18 },
rate: { base: 0.6, perScale: 0.4 },
pan: { perX: 0.15, maxPan: 0.6, attenDbAt40m: -6,
attenRefM: 40, attenMaxRatio: 2 },







queue: { capacity: 64, startsPerUpdate: 24, liveCapacity: 192, maxPerFrame: 2, dupOffsetMs: [5, 15], dupJitter: 0.05,
deferMinMs: 200, deferLeadMs: 150, deferCapacity: 8, shaperPool: 8 },



warm: { idleMinMs: 2, timeoutMs: 200, timerMs: 16 },



prerender: { pitchTol: 0.1, tailMs: 30 },
visibilityResumeMs: 500,
scheduler: { catchUpS: 0.25, maxStepsPerTick: 32 },
startDelayS: 0.06,


modeSwitch: { beatSteps: 4, crossfadeMs: 120 },
paramSmoothS: 0.02,
coinLadderMs: 500,
noise: { seconds: 1, band: { f: 1200, q: 0.7 } },
fadeMs: 400,
key: 'A minor',
chords: [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62], [57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]],
bassRoots: [45, 41, 48, 43, 45, 41, 48, 43],
patterns: {
kick: {
full: [[1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0], [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0]],
half: [[1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]],
},
snare: {
full: [[0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0.4]],
half: [[0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]],
},
hat: {
full: [[0.9, 0.3, 0.6, 0.3, 0.9, 0.3, 0.6, 0.3, 0.9, 0.3, 0.6, 0.3, 0.9, 0.3, 0.6, 0.5]],
half: [[0.8, 0, 0.4, 0, 0.8, 0, 0.4, 0, 0.8, 0, 0.4, 0, 0.8, 0, 0.4, 0]],
},
barMap: { full: [0, 0, 0, 1, 0, 0, 0, 1], half: [0, 0, 0, 0, 0, 0, 0, 0] },
bass: {
steps: [[1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 8, 0, 0, 5, 0], [1, 0, 1, 0, 1, 0, 1, 0, 8, 0, 5, 0, 1, 0, 8, 5]],
barMap: [0, 0, 0, 1, 0, 0, 0, 1],
},
lead: {
steps: [
[76, 0, 0, 72, 0, 0, 74, 0, 0, 0, 69, 0, 0, 0, 0, 0, 74, 0, 0, 72, 0, 0, 69, 0, 0, 0, 67, 0, 0, 0, 0, 0],
[79, 0, 0, 76, 0, 0, 74, 0, 0, 0, 72, 0, 0, 0, 0, 0, 76, 0, 0, 74, 0, 0, 72, 0, 0, 0, 69, 0, 0, 0, 0, 0],
],
groupMap: [0, 0, 1, 1],
gateSteps: 3,
},
},
instruments: {
kick: { src: 'sine', f: 50, fStart: 150, pitchMs: 30, ms: 120, gain: 0.9,
click: { src: 'noise', ms: 2, filter: { type: 'highpass', f: 2000 }, gain: 0.2 } },
snare: { src: 'noise', ms: 100, filter: { type: 'bandpass', f: 1800, q: 0.8 }, gain: 0.5, tone: { src: 'triangle', f: 190, ms: 60, gain: 0.3 } },
hat: { src: 'noise', ms: 30, filter: { type: 'highpass', f: 6500 }, gain: 0.25 },
bass: { src: 'square', filter: { type: 'lowpass', f: 480, q: 1 }, gain: 0.3, attackMs: 3, releaseMs: 40, gateSteps: 1 },
lead: { src: 'triangle', filter: { type: 'lowpass', f: 2400 }, gain: 0.28, attackMs: 8, releaseMs: 120 },



pad: { src: 'triangle', voices: 2, detuneCents: 6, filter: { type: 'lowpass', f: 1200 }, gain: 0.22, attackMs: 350, releaseMs: 500, prerender: true },
drone: { src: 'sawtooth', note: 33, filter: { type: 'lowpass', f: 220 }, gain: 0.25, lfo: { f: 0.25, depth: 0.1 } },

brass: { src: 'sawtooth', voices: 2, detuneCents: 8, octave: -12, filter: { type: 'lowpass', f: 650, q: 0.9 }, gain: 0.2,
attackMs: 180, releaseMs: 450, swell: 1.8, swellMs: 1200 },
},
modes: {
none: {},
menu: { pad: 1.0 },
level: { drums: 'full', bass: true, lead: true, pad: 0.6 },
runup: { drums: 'full' },
boss: { drums: 'half', bass: true, bassOctave: -12, lead: true, drone: true },
hold: { drums: 'full', bass: true, bassOctave: -12, brass: 1, pad: 0.35 },
},
});




export const JUICE = deepFreeze({
trauma: { gatePass: 0.15, brute: 0.35, rocket: 0.3, bossSlam: 0.35, bossPhase: 0.25, bossDeath: 0.8, bossIntro: 0.3 },
shake: { x: 0.35, y: 0.25, rollDeg: 2, decay: 1.2, clamp: 0.3 },
slowmo: { bossDeath: [0.25, 1.2], nearMiss: [0.85, 0.1], squadDead: [0.25, 0.6],



bossTutorial: [0.35, 0.25],


lesson: [0.45, 1.2] },
nearMissRadius: 1.5,


caps: { floaters: 24, floaterQuads: 120, damageNumbers: 32, numberQuads: 160, labelQuads: 6, badgeQuads: 3, shards: 96,
decals: 24,

coinFlights: 48, iconFlights: 4,
voicedShotsPerSec: 12, tickCoalesceMs: 40, particlesPerMesh: 512,
bossNumbers: 6 },
bursts: { hitSpark: 4, gateSpark: 3, blood: 8, bloodSmall: 6, max: 12, flip: 16, rocket: 30, splat: 10, bossDeath: 200, coinFountain: 60 },
shatter: { shards: 24, seconds: 0.4 },


floater: { rise: 1.2, life: 0.7, size: 0.6, mergeMs: 300, lossScale: 1.2, lossScaleBig: 1.5, lossBigFrom: 3 },
damageNumber: { mergeSeconds: 0.12,






bossScale: 1.2, bossSide: 0.3, bossRise: 0.25, bossSlots: 3, bossRows: 2 },
gateBurst: { risePx: 40, life: 0.7 },
coinFlight: { seconds: 0.4, punch: 1.2 },
gameOverDesat: 0.8,
label: { tweenMax: 0.6, tweenPer: 0.08, tickMs: 20, punchUp: 1.4, punchDown: 0.8, flashUp: 0.2, flashDown: 0.3, multShow: 0.3, spring: 0.25,
gain: 0.82,
plateAlpha: 0.45, platePad: 0.15 },

haptics: { max: 20, flip: 30, step: 25, passUp: 40, passDown: [30, 30, 30], loss: 25, brute: 50, crate: 20, powerup: 30, bossIntro: 80, bossPhase: 60,
bossDeath: [60, 40, 120], star: 20, gameover: 100, rocket: 30, rail: 60, spit: 15, complete: 20 },



flashes: { bossPhase: 0.1, bossDeath: 0.15, rail: 0.08, redFlip: 0.25, reducedDimMs: 150, negVignette: 0.2, chewVignette: 0.25,
biteVignette: 0.22, biteVignetteGap: 0.35, biteVignetteAlpha: 0.35, biteVignetteAlphaPer: 0.1 },



telegraph: { bruteReachM: 1.7, bruteInnerM: 0.55, bruteArcHalfDeg: 68 },
powerup: { edgeGlow: 0.3, pillBlinkHz: 2, pillBlinkLast: 2 },
fovKick: { rocket: 4, seconds: 0.25 },

kinds: {
burst: { kill: { kind: 'blood', n: 3, speed: 0.8 }, climb: { kind: 'dust', n: 6, speed: 1 }, wallHit: { kind: 'dust', n: 4, speed: 0.7 },
breach: { kind: 'dust', n: 14, speed: 1.4 }, repair: { kind: 'gold', n: 12, speed: 0.9 }, blast: { kind: 'spark', n: 30, speed: 2.2, color: 'rocket' } },
decal: { ring: 'ring', arc: 'arc', arrow: 'lane' },
},

crowdKills: { flushHz: 10, perKill: 3, cap: 24, coinEvery: 0.5 },
ui: {
screenFadeMs: 160, hudHz: 10, debugHz: 4,
resizeDebounceMs: 120,
coinTweenMs: 300, countUpPerSec: 30, purchaseFlashMs: 300,
bossBarInMs: 400, bossBarOutMs: 1500,



hintSeconds: 3.0, hintHandPx: 64, hintTextPx: 22,
hintPerWordSeconds: 0.3, hintBaseSeconds: 1.0, hintMaxSeconds: 5.5,



hintBottomPx: 28, hintMaxWidthPct: 86, hintAlpha: 0.86,
hintQueueMax: 3,


hintMinSeconds: 2.5,
hintQueueMaxAgeS: 10,


hintMarkSeconds: 1.5,




hintIdleS: 20,



hintHoldMaxSeconds: 12, hintCutSeconds: 0.15,
hintHoldPadSeconds: 0.6,
crateHintHoldSeconds: 6,


newCardSeconds: 3.5, newCardQueueMax: 2,
bossPhaseLabelSeconds: 1.5,
confirmMinS: 0.6,
starStagger: 0.25, starScaleFrom: 3,
confirmResetSeconds: 3, errorAutoHideSeconds: 6,
logoBobSeconds: 2, logoOutlinePx: 4,
pauseBlurPx: 6,
thumbZonePx: 180, refBox: [390, 844], uiScaleClamp: [0.85, 1.25], largeTextScale: 1.15,
progressTickPx: 6,
skullPulseHz: 1,


pendingScreenFallbackMs: 250,



staleClickMaxMs: 2000,



hudArmMs: 1000,


realDtMax: 0.25,


fireEmptyMs: 900,
},
});















export const LEVEL_TYPES = deepFreeze({
standard: { base: 'standard', night: false, debut: 1, color: PALETTE.ui.primary, badge: '', bonusMult: 1, enabled: true, assist: 'soldiers' },
horde: { base: 'horde', night: false, debut: 4, color: 0xFF7A2F, badge: 'planks', bonusMult: 1.25, enabled: true, assist: 'kits', starThree: 0.9, runShare: 0.4 },
night: { base: 'standard', night: true, debut: 7, color: 0x6E5CF0, badge: 'crescent', bonusMult: 1.1, enabled: true, assist: 'soldiers' },

chase: { base: 'chase', night: false, debut: 12, color: 0x2FB8FF, badge: 'chevrons', bonusMult: 1.15, enabled: true, assist: 'charges', starThree: 0.85 },
escort: { base: 'escort', night: false, debut: 18, color: 0x3FD07A, badge: 'truck', bonusMult: 1.15, enabled: true, assist: 'plates', starThree: 0.9 },
nightHorde: { base: 'horde', night: true, debut: 47, color: 0xFF7A2F, badge: 'planks', bonusMult: 1.3, enabled: false, assist: 'kits', starThree: 0.9, runShare: 0.4 },
nightChase: { base: 'chase', night: true, debut: 53, color: 0x2FB8FF, badge: 'chevrons', bonusMult: 1.2, enabled: false, assist: 'charges', starThree: 0.85, offKey: 'night' },
nightEscort: { base: 'escort', night: true, debut: 58, color: 0x3FD07A, badge: 'truck', bonusMult: 1.2, enabled: false, assist: 'plates', starThree: 0.9, offKey: 'night' },
combos: false, meetAfter: 5, retypeRewardSkip: [],
});



export const LEVEL_ROTATION = deepFreeze({
cycle1: [['S', 'S', 'S', 'H', 'S'], ['S', 'N', 'S', 'H', 'S'], ['S', 'C', 'H', 'N', 'S'], ['S', 'N', 'E', 'H', 'S'], ['S', 'C', 'H', 'E', 'S'], ['S', 'C', 'E', 'H', 'S']],
cycle2: [['S', 'H', 'C', 'E', 'S'], ['S', 'C', 'N', 'H', 'S'], ['S', 'E', 'H', 'C', 'N'], ['S', 'NH', 'E', 'C', 'S'], ['S', 'H', 'NC', 'E', 'S'], ['S', 'C', 'NE', 'H', 'N']],
nightSlot: 3, nightFinales: [3, 6],
codes: { S: 'standard', H: 'horde', C: 'chase', E: 'escort' },
});
const COMBO_OF = { horde: 'nightHorde', chase: 'nightChase', escort: 'nightEscort' };
const TYPE_MEMO = new Map();

function rotationCode(n) {
const R = LEVEL_ROTATION, per = R.cycle1[0].length, nd = R.cycle1.length;
const slot = (n - 1) % per, d = Math.floor((n - 1) / per) % nd, k = Math.floor((n - 1) / (per * nd)) + 1;
if (k <= 2) return (k === 1 ? R.cycle1 : R.cycle2)[d][slot];
if (slot === 0) return 'S';
if (slot === per - 1) return R.nightFinales.indexOf(d + 1) !== -1 ? 'N' : 'S';
const pat = R.cycle2[(d + k - 2) % nd];
let night = false;
for (let i = 1; i < per - 1; i++) if (pat[i].charAt(0) === 'N') night = true;
return !night && slot === R.nightSlot - 1 ? (pat[slot] === 'S' ? 'N' : 'N' + pat[slot]) : pat[slot];
}

function typeOn(key, on) { return on && on[key] !== undefined ? !!on[key] : !!LEVEL_TYPES[key].enabled; }

function keyOfCode(code, on) {
const night = code.charAt(0) === 'N';
let base = LEVEL_ROTATION.codes[(night ? code.slice(1) : code) || 'S'];
if (base !== 'standard' && !typeOn(base, on)) base = 'standard';
if (!night || !typeOn('night', on)) return base;
if (base === 'standard') return 'night';
const combo = LEVEL_TYPES[COMBO_OF[base]];
return (on && on.combos !== undefined ? on.combos : LEVEL_TYPES.combos) && typeOn(COMBO_OF[base], on) ? COMBO_OF[base] : combo.offKey || base;
}




export function levelTypeOf(L, override, on) {
const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
const ov = typeof override === 'string' && LEVEL_TYPES[override] && LEVEL_TYPES[override].base ? override : '';
const memo = !ov && !on;
if (memo && TYPE_MEMO.has(n)) return TYPE_MEMO.get(n);
const code = rotationCode(n), key = ov || keyOfCode(code, on), t = LEVEL_TYPES[key], per = LEVEL_ROTATION.cycle1[0].length;
const out = Object.freeze({ key, base: t.base, night: t.night, slot: (n - 1) % per + 1, cycle: Math.floor((n - 1) / (per * LEVEL_ROTATION.cycle1.length)) + 1, finale: (n - 1) % per === per - 1, code });
if (memo) TYPE_MEMO.set(n, out);
return out;
}

export function eTargetOf(L, override, on) {
const e = eBossOf(L);
const base = levelTypeOf(L, override, on).base;
if (base === 'horde') return Math.round(HORDE_GEN.eHoldShare * e / 5) * 5;

if (base === 'chase' && CHASE.eTargetFrac > 0) return Math.round(CHASE.eTargetFrac * e / 5) * 5;
if (base === 'escort' && typeof ESCORT.survivorsOf === 'function') return ESCORT.survivorsOf(L);
return e;
}

export function starThreeOf(L, key) {
const t = LEVEL_TYPES[key], a = t && t.base === 'chase' ? CHASE_GEN.starThreeAt : null;
let f = t && t.starThree > 0 ? t.starThree : starThree(L);
for (let i = 0; a && i < a.length && a[i][0] <= L; i++) f = a[i][1];
return f;
}

export function nextLevelOfType(key, fromL, on) {
const a = Math.max(1, Math.floor(Number.isFinite(fromL) ? fromL : 1));
for (let L = a; L < a + 60; L++) if (levelTypeOf(L, null, on).key === key) return L;
return 0;
}






const TT_NB = String.fromCharCode(0xA0);
const TT_DASH = TT_NB + '—';
const ttPct = (f) => Math.round(f * 100);

const KEEP_WORD = ECONOMY.gameOverKeep === 0.5 ? 'Half' : `${ttPct(ECONOMY.gameOverKeep)} %`;
export const TYPES_TEXT = deepFreeze({
hints: {

'boss.enrage': (stored) => (stored > 0 ? `ENRAGED! IT EATS MORE SOLDIERS EVERY SECOND${TT_DASH} FIRE YOUR STORED WEAPON`
: `ENRAGED! IT EATS MORE SOLDIERS EVERY SECOND${TT_DASH} A BIGGER SQUAD KILLS IT IN TIME`),
},
strings: {

modes: { standard: 'RUN', horde: 'HORDE', night: 'NIGHT', chase: 'CHASE', escort: 'ESCORT', nightHorde: 'NIGHT HORDE',
nightChase: 'NIGHT CHASE', nightEscort: 'NIGHT ESCORT' },
types: {
blackout: 'BLACKOUT',
aria: { retype: 'new way to play', play: (name) => `Play · ${name}`, next: (name) => `Next · ${name}` },

brief: {
goal: (n) => `★★★ at ${n} survivors`,
horde: { tagline: 'RUN, THEN HOLD THE LINE',
rows: [`RUN THE GATES${TT_DASH} GROW YOUR SQUAD`, `DRAG TO SWEEP YOUR FIRE${TT_DASH} HOLD STILL TO FOCUS`, 'TAP REPAIR TO PATCH THE WALL'] },
night: { tagline: 'THEY COME OUT OF THE DARK',
rows: [`WATCH FOR GLOWING EYES${TT_DASH} RED = RUNNER`, 'MORE SOLDIERS = LONGER FLASHLIGHTS', 'CRATES LAUNCH FLARES AT NIGHT'] },

chase: { tagline: 'OUTRUN THE HORDE TO THE SAFE ZONE',
rows: [`MORE SOLDIERS${TT_DASH} THE REAR GUARD HOLDS THEM BACK`, `» GATES SPRINT AHEAD${TT_DASH} DODGE THE WRECKS`, `PLANK GATES GIVE BARRICADES${TT_DASH} TAP DROP`] },
escort: { tagline: 'GET THE SURVIVORS HOME',
rows: [`STAY BEHIND THE TRUCK${TT_DASH} SHOOT CLIMBERS OFF`, `LEAVE IT FOR A GATE${TT_DASH} THEY CLIMB ON`, 'TAP PLATE TO ARMOR A SIDE'] },
},

results: {
horde: { title: 'LINE HELD', kills: (n) => `${n} ZOMBIES DOWN`, score: (s) => `SCORE ${s}`, lineHeld: 'Line held',
overrun: 'LINE OVERRUN', lost: 'SQUAD LOST', surge: (k, n) => `SURGE ${k}/${n}`,
of: (x, y) => `${x} OF ${y} ZOMBIES`, down: (x) => `${x} ZOMBIES DOWN`, kept: (n) => `${KEEP_WORD} kept +${n}`, idle: 'No input: 0 coins',
tip: 'MOVE YOUR FIRE AND REPAIR THE WALL' },
night: { title: 'NIGHT CLEARED', bonus: 'Night bonus' },

chase: { title: 'ESCAPED', kills: (n) => `${n} ZOMBIES DOWN`, score: (s) => `SCORE ${s}`, bonusMode: 'Escaped', bonus: 'Chase bonus',
causes: { squad: 'CAUGHT' }, tip: `GROW YOUR SQUAD${TT_DASH} THE BACK ROWS HOLD THEM OFF` },

escort: { title: 'SURVIVORS DELIVERED', bonus: 'Escort bonus', bonusMode: 'Delivered', score: (s) => `SCORE ${s}`,
causes: { truck: 'TRUCK OVERRUN' }, tip: 'STAY BEHIND THE TRUCK TO SHOOT THE CLIMBERS' },
steer: 'STEER TO PICK YOUR GATES',
},
enrage: { tag: 'ENRAGED', aria: (s) => `Enrage in ${s} s`, ariaTag: 'Boss enraged' },

action: (label, n) => (n >= 0 ? `${label} · ${n}` : label),
nightBright: { normal: 'Normal', bright: 'Bright' },
},
},
codex: {
sections: [{ id: 'types', ids: ['type.horde', 'type.night', 'type.chase', 'type.escort'] }],
titles: { types: 'LEVEL TYPES' },

entries: {
'type.horde': { name: 'HORDE', line: `Run the gates, then hold a barricade against thousands: drag to sweep your fire, hold still to focus it, tap REPAIR to patch the wall. ★★★ at ${ttPct(LEVEL_TYPES.horde.starThree)}${TT_NB}% of the level's target squad; +${ttPct(LEVEL_TYPES.horde.bonusMult - 1)}${TT_NB}% level bonus.` },
'type.chase': { name: 'CHASE', line: `Outrun the horde to the safe zone: soldiers at the back hold it off, » gates sprint ahead, plank gates give barricades for DROP, wrecks trip you. ★★★ at ${ttPct(LEVEL_TYPES.chase.starThree)}${TT_NB}% of the level's target squad; +${ttPct(LEVEL_TYPES.chase.bonusMult - 1)}${TT_NB}% level bonus.` },
'type.escort': { name: 'ESCORT', line: `Guard a rescue truck to the safe zone: stay in its half of the road to shoot climbers off, follow the green line, tap PLATE to armor a side. ★★★ at ${ttPct(LEVEL_TYPES.escort.starThree)}${TT_NB}% of the survivors; +${ttPct(LEVEL_TYPES.escort.bonusMult - 1)}${TT_NB}% level bonus.` },
'type.night': { name: 'NIGHT', line: `They come out of the dark: watch the glowing eyes (red = runner). More soldiers light the road farther, crates launch flares; NIGHT CITY is a BLACKOUT. +${ttPct(LEVEL_TYPES.night.bonusMult - 1)}${TT_NB}% level bonus.` },
},
},
});







export const HORDE_GEN = deepFreeze({
eHoldShare: 0.75,



rho: [[4, 0.7], [5, 0.57], [30, 0.73], [31, 0.85], [60, 1.0], [120, 1.13]],
surplusExp: 1.0,
baseHp: { walker: 2, runner: 1.5, crawler: 1.5, brute: 24, spitter: 8 },


surges: {
count: 3, firstAt: 2, gap: 20, jitter: 3, antiRhythm: 1.2, window: [3.0, 5.5], shares: [1.20, 1.25, 1.30], trickle: 0.12,
ns: [[4, 1820], [5, 2420], [30, 2400], [60, 2700]],

double: { from: 19, chance: 0.4, lateFrom: 35, lateChance: 0.6, split: 0.55, lag: [4.0, 6.5] },
},


patterns: {
bag: [[4, ['center', 'flankL', 'flankR']], [9, ['pincer', 'sweepLR', 'sweepRL']], [13, ['split', 'crawlerCarpet']],
[19, ['brutePush', 'spitterBattery']], [23, ['runnerRush']]],
opener: ['flankL', 'flankR', 'pincer', 'runnerRush'], second: ['flankL', 'flankR', 'pincer'], flank: 0.8,
},


variants: { from: 20, list: ['standard', 'stampede', 'siege', 'swarm', 'pincer'], stampedeRunners: 0.12, siege: 1.5, swarm: 1.25 },
mix: [[4, [0.75, 0.15, 0.10]], [9, [0.70, 0.18, 0.12]], [20, [0.66, 0.21, 0.13]]],

counts: {
brutes: { from: 13, per: 0.8, cap: 50 },
spitters: { from: 9, early: 6, lateFrom: 13, at13: 12, per: 0.25, cap: 18 },
spitKills: [[1, 1], [20, 2]],
},


live: { exp: 0.75, expAbove: 0.75, hpExpAbove: 0.25, floor: 0.4, cap: 2 },


firstMeet: { threat: 0.85, surge1NeedsDecisions: 3, laterNeedsAction: true },
assist: { kitsPerStep: 1, capPerStep: 1, maxSteps: 4 },
climb: { ref: 330, lo: 1, hi: 2 },


supply: { at: [0.35, 0.70], x: [2.0, 3.0], count: [[1, 0], [9, 1], [13, 2]], airstrikeFrom: 32, airstrikeKits: 3 },



boss: {
hpFrac: 0.38, hpPerE: 24, spawnAfter: 2,
factor: { hulk: 1.0, spitterQueen: 1.0, juggernaut: 1.2, colossus: 0.95, colossusPrime: 0.95, hulkTwins: 1.0 },
ratioExp: 0.6, ratioExpAbove: 1.0, ratioMin: 0.6, ratioMax: 2, mExp: 0.9, mMax: 10,
},


debut: { level: 4, enrageS: 30 },



coins: {
scale: [[4, 0.2], [300, 0.2]], lateRef: 300,
n1: { base: 67, per: 80, to: 13, perLate: 47, toLate: 60, mult: 1.5, round: 50 },
lineHeldPerL: 10, kitRefund: 10,
},



run: {
gates: [[4, 4], [9, 5], [23, 6]],
fixed: { lim: 0.80, win: 0.84, shops: ['expected', 'max'], from: 4, repairFrom: 4 },
debut: { noDiv: true, noTwoRed: true, noLesser: true },
crate: 'item.kit', kitsLane: 'item.kit2', kitsLaneFrom: 13,
},
});





export const CROWD = deepFreeze({

slots: 3072, feedCap: 2048, reserve: 256, queueCap: 16384,
grid: { x0: -12, x1: 12, z0: -80, z1: 2 },



field: { wallZ: -3.9, wallHalf: 4, throatZ: -7, funnelZ: -25, streetHalf: 11, feedZ: [-70, -46], feedDens: 3, feedX: 10.7,
feedTries: 6, feedPerTick: 96, reachZ: -2.57, spitZ: -19.6, rangeZ: -44.3, climbSpeed: 3, fleeK: 1.2, fleeZ: -76 },
radius: 0.27,


steer: { street: 0.06, funnel: 0.45, wall: 0.9, max: 1.8, diffuse: 0.3, accel: 6, densCap: 3.4, relief: 0.5 },
sep: { max: 10, k: 0.65, zMin: -76 },



speedJitter: 0.05,
units: {
walker: { speed: 5, hitR: 0.3, height: 1.6, gait: [1.6, 2.4], leg: 0.5, arm: 0.28, armRest: 1.1, bob: 0.05, scale: [1, 1, 1] },
runner: { speed: 7, hitR: 0.28, height: 1.5, gait: [2.6, 3.2], leg: 0.8, arm: 0.65, armRest: 0.45, bob: 0.06, scale: [0.9, 0.94, 0.9] },
crawler: { speed: 3.5, hitR: 0.3, height: 0.7, gait: [2.2, 2.8], leg: 0.35, arm: 0.6, armRest: 0.2, bob: 0.03, scale: [1, 1, 1],
pitch: 1.2, lift: 0.42, hitZ: -14, lunge: [3, 6] },
brute: { speed: 3, hitR: 0.6, height: 2.8, gait: [1, 1.3], leg: 0.35, arm: 0.35, armRest: 0.6, bob: 0.08, scale: [2, 1.75, 1.6] },
spitter: { speed: 2.4, hitR: 0.32, height: 1.7, gait: [1, 1.4], leg: 0.35, arm: 0.15, armRest: 1.3, bob: 0.03, scale: [1.06, 1.06, 1.06] },
},


tiers: {
high: { cap: 2048, lod0: 400, lod0Z: -30, lod1Z: -58, shadows: 150, carpetRows: 40, gore: 256, floor: 1024 },
med: { cap: 1400, lod0: 260, lod0Z: -24, lod1Z: -50, shadows: 0, carpetRows: 40, gore: 192, floor: 700 },
low: { cap: 800, lod0: 160, lod0Z: -16, lod1Z: -40, shadows: 0, carpetRows: 40, gore: 96, floor: 400 },
sw: { cap: 500, lod0: 40, lod0Z: -8, lod1Z: -34, shadows: 0, carpetRows: 24, gore: 32, floor: 500 },
},
dyingReserve: 0.1,
xfade: 48,
near40: -43.9,


governor: { refS: 10, up: 1.3, upS: 2, down: 0.85, raise: 1.1, raiseS: 6, step: 0.1, dropOkS: 3, ema: 0.1, hitchMs: 250 },


render: { K: [32, 64, 128], deathS: 0.65, flash: 0.22, flashCool: 0.25, fill: [0.3, 0.25], bodyMax: 0.9, sac: 0.6 },

eye: { color: 0xFFE14D, hdr: 1.5, nearZ: -11, bandZ: -13, farZ: -24, band: 0.56, far: 0.5, carpet: 0.45 },

palette: {
skin: [0x7FA36B, 0xA9B46E, 0x6E8F5F, 0x8CA86B], shirt: [0x4A4A52, 0x6B3F3F, 0x3F4F6B, 0x5E5640], pants: [0x2E2E36, 0x3A3A40, 0x34404A, 0x40382E],
runner: [0xA9B46E, 0x6B3F3F], brute: [0x5F7B52, 0x9C3B3B], spitter: [0x8CA86B, 0xC7E84A],
},


carpet: { front: -46, back: -100, half: 11, speed: 2.4, nearest: -10, ease: 6, density: [600, 1500, 0.35], fade: 1.5 },
gore: { color: 0x4A0A08, size: [0.7, 1.6], maxZ: -60 },
tracers: { cap: 192, color: 0xFFD27A, hdr: 3, speed: 95, len: 1.4, y: 1.15 },
killsHz: 30,
});









export const HORDE = deepFreeze({



field: { wallZ: -3.9, wallHalf: 4, segW: 2, sections: 4, frontZ: -2.3, brute: 0.4, gapZ: -5.5, rangeZ: -44.3, throatZ: -7,
height: 1.1, depth: 0.8, stepY: 0.45, stepZ: [-3.5, -1.0], stepX: 3.6 },



stop: { stopS: 2.5, appearZ: -130, bannerS: 2.2, freezeS: 3, softwareScale: 0.85 },




fire: { laneHalf: 1.25, laneShare: 0.8, focusT: 0.8, focusFrom: 0.5, focusSteps: [0.34, 0.67, 1],
pierce: 4, rateCap: 90, beta: 0.5, betaWind: 0.75, betaOut: 0.2, bossR: 1.77, bossY: 2.4, spitBeta: 0.5,
twinR: 1.25,
twinLane: 0.8,
tracerY: 1.0, pileY: 1.3 },





wall: { segHp: 100, slots: 5, clawDelay: 0.5, bruteClawDelay: 1.0, claw: [3, 3, 2.25, 12, 0], pile: 10, pileZone: 7,
climbEvery: 0.8, climbMin: 0.8, climbLift: 0.4, breachRate: 2, breachWiden: 0.6, breachMax: 8, breachBank: 2, passZ: 0.05, passSpeed: 14,
overrunS: 3, damaged: 0.67, critical: 0.34, slotReach: 1, lurch: 4 },


kits: { repairWp: 60, repairTime: 0.8, rebuildWp: 50, rebuildClearS: 0.5, cool: 1.5, start: 2, cap: 6, bubbleBelow: 0.5 },


supply: { openS: 1.0, life: 6, dropY: 9, fallS: 0.9 },


airstrike: { bombs: 5, z0: -8, z1: -40, seconds: 1.5, splash: 3, dpsS: 10, warnS: 0.8 },


spit: { holdZ: -18, step: 0.8, spread: 1.6, colX: 3.4, side: 1.2, every: 2.5, first: [0.6, 0.8], telegraph: 0.6 },

bruteSwing: { every: 1, first: 0.6, frac: 0.06, min: 1, max: 3 },
runner: { retargetZ: -23.9, weakBelow: 0.66 },




weapons: { add: 1, shotgun: 2.2, minigun: 2.4, laser: 1.25, railgun: 1.25, rocketReach: 30, rocketSplash: 3, rocketZ: -6.5 },


troops: { flameReach: 4, flamer: [0, -2.0], sniper: [-3.3, -1.4], medic: [3.3, -1.4], droneY: 5.2, droneZ: -6, apcZ: -0.4 },







boss: {
spawnZ: -62, walk: 2.4, holdZ: -12, twinX: 2.2, twinBack: 1.5, push: 1.8, firstWindup: 2, twinOffset: 2.5,
enrageS: 20, stagger: 0.04, staggerJug: 0.06, staggerS: 1.0, enrageWalk: 6, enrageStop: 0.6, enrageBreak: 150, chewPerE: 0.05, chewMin: 3,
minionScale: 10, bruteMinionScale: 3, minionBack: 6, minionX: 2.5, sniperShot: 0.0075,
windup: { slam: 1.2, acid: 1.0, charge: 1.6 }, wp: { slam: 45, acid: 45, charge: 60 }, slamKills: { frac: 0.05, min: 3 },
acidGlobs: 3, acidX: 3,
archetypes: {
hulk: { attacks: ['slam'], interval: [5, 5, 3] },
spitterQueen: { attacks: ['acid'], interval: [3, 3, 2] },
juggernaut: { attacks: ['charge'], interval: [4.5, 4.5, 3] },
colossus: { attacks: ['slam', 'acid', 'charge'], interval: [4.5, 4.5, 3] },
colossusPrime: { attacks: ['slam', 'acid', 'charge'], interval: [4.5, 4.5, 3] },
hulkTwins: { attacks: ['slam'], interval: [5, 5, 3] },
},
},
actions: { laneM: 2 },


lessons: { sweepM: 2, bruteNear: 20, repairBelow: 0.5 },

hud: { hz: 10, bubbleY: 1.9, banner: 0xFF7A2F, danger: 0xFF3B3B, good: 0x5FE07A },

look: {
sunset: { plank: 0x8A6440, post: 0x5C4128, sheet: 0x9C9488, bag: 0xB59A6A, accent: 0xFF9F43, debris: 0x6E5A44 },
overcast: { plank: 0x7C7468, post: 0x4E4A44, sheet: 0x8E979E, bag: 0x9E9580, accent: 0xE8E2C8, debris: 0x5E5C58 },
night: { plank: 0x5A4A5E, post: 0x2E2A36, sheet: 0x46506A, bag: 0x6E6658, accent: 0xFF4FD8, debris: 0x3A3644 },
toxic: { plank: 0x6A5A3A, post: 0x3A3A30, sheet: 0x7E7A50, bag: 0x8A8460, accent: 0xE8D23A, debris: 0x4A4838 },
ash: { plank: 0x4A3A30, post: 0x2A221E, sheet: 0x7A4A36, bag: 0x7A6E62, accent: 0xFF5A2A, debris: 0x3A322E },
frozen: { plank: 0x8C8A84, post: 0x5E6268, sheet: 0xAEC2D0, bag: 0xC8C4BA, accent: 0xBFE6FF, debris: 0x7E848C },
},

marks: { barY: 1.35, barW: 1.6, barH: 0.16, laneY: 0.03, laneLen: 38, crateRingY: 0.9, ok: 0x5FE07A, warn: 0xFFC23A, bad: 0xFF3B3B, lane: 0xFFE08A, crate: 0x5FD0FF },
});




const HOLD_NB = String.fromCharCode(0xA0), HOLD_DASH = HOLD_NB + '—';
const HOLD_SUPPLY_L = nextLevelOfType('horde', HORDE_GEN.supply.count.find((r) => r[1] > 0)[0], { horde: true }) || LEVEL_TYPES.horde.debut;
const HOLD_AIR_L = nextLevelOfType('horde', HORDE_GEN.supply.airstrikeFrom, { horde: true }) || HORDE_GEN.supply.airstrikeFrom;
export const HORDE_TEXT = deepFreeze({
hints: {
'hold.sweep': 'DRAG TO SWEEP YOUR FIRE',
'hold.focus': `HOLD STILL TO FOCUS${HOLD_DASH} FULL FIRE AFTER ${HORDE.fire.focusT}${HOLD_NB}s`,
'hold.flank': (side) => `THEY'RE HITTING THE ${side < 0 ? 'LEFT' : 'RIGHT'}${HOLD_DASH} SWEEP THERE`,
'hold.repair': 'TAP REPAIR TO PATCH IT',
'hold.stagger': `HIT HIM WHILE HE WINDS UP${HOLD_DASH} STAGGER HIM!`,
'hold.brute': `BRUTES SMASH THE WALL${HOLD_DASH} FOCUS FIRE ON THEM`,
'hold.climb': `A BIG PILE CLIMBS THE WALL${HOLD_DASH} THIN IT OUT`,
'hold.breach': `BREACH!${HOLD_DASH} CLEAR THE GAP, THEN REPAIR`,
'hold.supply': 'KEEP YOUR LANE ON THE CRATE TO OPEN IT',
'hold.airstrike': 'AIRSTRIKE DOWN YOUR LANE!',
'hold.weapons': 'WEAPONS FIRE DOWN YOUR LANE',
},
strings: {
hold: {
start: 'HOLD THE LINE',
variants: { standard: '', stampede: 'STAMPEDE', siege: 'SIEGE', swarm: 'SWARM', pincer: 'PINCER' },
double: 'DOUBLE SURGE',
surge: (i, n) => `SURGE ${i}/${n}`,
next: (s) => `NEXT SURGE ${s}`,
boss: 'BOSS',
left: (n) => `${n.toLocaleString('en-US')} LEFT`,
collapsing: (s) => `LINE COLLAPSING ${s}…`,
reinforcements: (k) => `REINFORCEMENTS: +${k} REPAIR KIT${k === 1 ? '' : 'S'}${HOLD_DASH} TAP REPAIR`,
breach: 'BREACH!',
stagger: 'STAGGER!',
repair: 'REPAIR',
clearGap: 'CLEAR THE GAP',
noKits: 'NO KITS',
repairing: 'REPAIRING',
kit: (n) => `+${n} KIT${n === 1 ? '' : 'S'}`,
airstrike: 'AIRSTRIKE',

cards: { hulk: 'SMASHES THE WALL', spitterQueen: 'ACID OVER THE WALL', juggernaut: 'CHARGES TWO SECTIONS', colossus: 'BREAK HIS SHIELD',
colossusPrime: 'BREAK HIS SHIELD', hulkTwins: 'TWO AT ONCE' },
},
},
codex: {
sections: [{ id: 'hold', ids: ['hold.barricade', 'hold.lane', 'hold.focus', 'hold.climb', 'hold.breach', 'hold.overrun', 'hold.surges', 'hold.supply'] }],
titles: { hold: 'THE HOLD' },
unlock: { 'hold.barricade': LEVEL_TYPES.horde.debut, 'hold.lane': LEVEL_TYPES.horde.debut, 'hold.focus': LEVEL_TYPES.horde.debut,
'hold.climb': LEVEL_TYPES.horde.debut, 'hold.breach': LEVEL_TYPES.horde.debut, 'hold.overrun': LEVEL_TYPES.horde.debut,
'hold.surges': LEVEL_TYPES.horde.debut, 'hold.supply': HOLD_SUPPLY_L },
entries: {
'hold.barricade': { name: 'BARRICADE', line: `${HORDE.field.sections} sections of ${HORDE.wall.segHp} HP. Up to ${HORDE.wall.slots} zombies claw each one; tap a section's bubble or REPAIR to patch it (+${HORDE.kits.repairWp} per kit).` },
'hold.lane': { name: 'FIRE LANE', line: `Drag to sweep it along the wall: ${Math.round(HORDE.fire.laneShare * 100)} % of your fire goes down it, the rest covers the other sections.` },
'hold.focus': { name: 'FOCUS FIRE', line: `Shooters in the lane start at ${Math.round(HORDE.fire.focusFrom * 100)} % and reach full fire after ${HORDE.fire.focusT} s of holding still.` },
'hold.climb': { name: 'CLIMBERS', line: `When more than ${HORDE.wall.pile + HORDE.wall.slots} zombies pile at a section, one climbs over and bites. Thin the pile.` },
'hold.breach': { name: 'BREACH', line: `A broken section lets ${HORDE.wall.breachRate} zombies a second through (more the longer it stays open). Clear the gap, then a kit rebuilds it to ${HORDE.kits.rebuildWp}.` },
'hold.overrun': { name: 'LINE OVERRUN', line: `All ${HORDE.field.sections} sections down for ${HORDE.wall.overrunS} s and the hold is lost. Any rebuild resets the countdown.` },
'hold.surges': { name: 'SURGE BAR', line: `Three surges, then the boss. The counter shows how many zombies are left; the boss's death ends the hold.` },
'hold.supply': { name: 'SUPPLY DROP', line: `A crate lands beside the wall: keep your lane on it for ${HORDE.supply.openS} s to open it (+1 kit). From level ${HOLD_AIR_L} the second one, opened with ${HORDE_GEN.supply.airstrikeKits}+ kits, calls an AIRSTRIKE down your lane.` },
},
},
});




export const HORDE_AUDIO = deepFreeze({

hold_surge: { on: 'horde:surge', noAtten: true,
layers: [{ src: 'sawtooth', f: hz(N.C3), ms: 420, attack: 40, decay: 300, filter: { type: 'lowpass', f: 900 }, gain: 0.32 },
{ src: 'sawtooth', f: hz(N.F3), ms: 520, delayMs: 300, attack: 40, decay: 380, filter: { type: 'lowpass', f: 1000 }, gain: 0.32 }] },

hold_breach: { on: 'horde:breach', coalesceMs: 80,
layers: [{ src: 'noise', ms: 320, attack: 2, decay: 220, filter: { type: 'bandpass', f: 2600, fEnd: 500, q: 1.1 }, gain: 0.7 },
{ src: 'sine', f: 120, fEnd: 50, ms: 220, shaper: 0.4, gain: 0.5 }] },

hold_repair: { on: 'horde:repair', coalesceMs: 60,
layers: [{ src: 'band', ms: 50, attack: 1, decay: 20, filter: { type: 'lowpass', f: 2400 }, gain: 0.8 },
{ src: 'band', ms: 50, delayMs: 150, attack: 1, decay: 20, filter: { type: 'lowpass', f: 2400 }, gain: 0.7 },
{ src: 'band', ms: 50, delayMs: 300, attack: 1, decay: 20, filter: { type: 'lowpass', f: 2400 }, gain: 0.6 },
{ src: 'triangle', f: 660, ms: 90, delayMs: 320, gain: 0.25 }] },

hold_kits: { on: 'horde:kits', bus: 'reward', noTimeScale: true,
layers: [{ src: 'triangle', f: hz(N.E5), ms: 90, attack: 4, gain: 0.45 }, { src: 'triangle', f: hz(N.B5), ms: 140, delayMs: 90, attack: 4, gain: 0.45 }] },

hold_supply: { on: 'horde:supply', bus: 'reward', noTimeScale: true,
layers: [{ src: 'noise', ms: 80, attack: 1, filter: { type: 'lowpass', f: 1500 }, gain: 0.5 },
{ src: 'sine', f: hz(N.A5), ms: 220, delayMs: 60, attack: 5, decay: 160, gain: 0.35 }] },

hold_airstrike: { on: 'horde:airstrike', noAtten: true,
layers: [{ src: 'sine', f: 1400, fEnd: 500, ms: 800, attack: 30, decay: 600, gain: 0.25 },
{ src: 'brown', ms: 700, delayMs: 700, attack: 4, decay: 500, filter: { type: 'lowpass', f: 600 }, shaper: 0.5, gain: 0.9 }] },

hold_stagger: { on: 'horde:stagger', noAtten: true,
layers: [{ src: 'square', f: 220, fEnd: 180, ms: 160, attack: 1, decay: 120, filter: { type: 'bandpass', f: 1200, q: 2 }, gain: 0.4 },
{ src: 'band', ms: 70, attack: 1, gain: 0.6 }] },

hold_alarm: { on: 'horde:collapse', noAtten: true,
layers: [{ src: 'square', f: 880, ms: 140, attack: 2, decay: 60, filter: { type: 'lowpass', f: 2400 }, gain: 0.3 },
{ src: 'square', f: 660, ms: 140, delayMs: 160, attack: 2, decay: 60, filter: { type: 'lowpass', f: 2400 }, gain: 0.3 }] },

hold_roar: { repeatMs: 1600,
layers: [{ src: 'brown', ms: 1700, attack: 300, decay: 1200, filter: { type: 'bandpass', f: 380, q: 0.6 }, gain: 0.5 },
{ src: 'sawtooth', f: 62, fEnd: 55, ms: 1700, attack: 400, decay: 1100, filter: { type: 'lowpass', f: 260 }, gain: 0.18 }] },
});














export const NIGHT = deepFreeze({
variant: { high: 1, med: 2, low: 3, software: 3 },
vision: { base: 14, perSqrt: 1.6, min: 16, max: 30, capFrom: 30, capPerLevel: 0.13, capFloor: 26, firstMeet: 0.85,
outerBase: 12, outerGain: 8, innerGap: 12, innerMin: 4 },
bright: { band: 1.35, inner: 4 },
flare: { bonus: 10, seconds: 8, late: [40, 6], ahead: 28, glow: 12, color: 0xFF4A2A, intensity: 8, decay: 0.9, sparkS: 0.12, sparks: 3 },
light: { y: 1.25, z: -0.35, pitchDeg: 7, color: 0xE8F0FF, intensity: 11.6, countRef: 60, decay: 0.35, wrap: 0.5, spec: 1,
cookie: 0.3, spacing: 5, tanAlpha: 0.18, shadow: 0.85, widthK: 0.92, minHalfWidth: 0.25 },
muzzle: { color: 0xFFB060, intensity: 4, range: 7, decay: 1.6, y: 1, z: -0.6, kick: 0.12, perShot: 0.02, shotCap: 20, envCap: 1.4,
fade: 9, flicker: 0.28, flickerHz: 24 },
gates: { rows: [0, 2, 1, 0], y: 1, ahead: 1.4, half: 4.2, range: 7.5, decay: 1.4, intensity: 1.6, maxZ: -48 },
beams: { high: 10, med: 6, low: 3, software: 2, len: 15, radius: 2.1, gain: 0.09, color: 0xDDE8FF },
eyes: {
minDotCss: 2, minDotPx: 2, widthK: 1.25, minGapCss: 1.5, minGapPx: 2, pull: 0.35, fade: [1, 1.8], spawnFadeM: 4,
shapes: { walker: [0.06, 0.044, 0.055], runner: [0.06, 0.044, 0.055], crawler: [0.068, 0.046, 0.057], brute: [0.099, 0.055, 0.088],
spitter: [0.06, 0.04, 0.06] },
colors: { walker: 0xFFD23A, runner: 0xFF3A2A, crawler: 0xFFD23A, brute: 0xFF7A1F, spitter: 0x9BFF3A },
intensity: 3.2, gainCanvas: 0.3125, gainBloom: 0.6, gainBloomLate: 0.45, late: [30, 61], farBloom: 1, att: [24, 66],
lumFloor: 0.25, kMin: 0.35, cap: 512, trueFade: [22, 32],
},
lowExposure: 0.15,
blackout: { districts: ['night'], seconds: 2, flickerHz: 14 },
sounds: { groanM: 30, groanS: 0.8, screechM: 30, roarM: 18, bed: 0.55 },
eyesLessonM: 45, prefetchMs: 1500,

district: {
tint: 0x1A2A55, tintMix: 0.6, skyK: 0.14, horizonK: 0.2, fogK: 0.12,
moon: { color: 0xA8BCE8, intensity: 0.14, offset: [0.6, 6.5, 14] }, hemi: { sky: 0x2C3A5C, ground: 0x0E0E12, intensity: 0.16 },
exposure: 1.3, bloom: { strength: 0.6, radius: 0.45 },
grade: { shadowTint: 0x10204A, shadowMix: 0.12, highlightTint: 0xFFD8A0, saturation: 1.12, vignette: 0.5 },
disc: { color: 0xDCE6FF, boost: 1.2, haloWide: 0.08, haloTight: 0.2, mottle: 0.35, edge: [0.9993, 0.99965], azimuthDeg: -8, elevationDeg: 11 },
horizonWarm: 0.05, cloudK: 0.3, stars: { density: 0.012, gain: 0.8 }, skylineLit: 0.6, skylineDensity: 0.03,
puddles: 0.25, litFraction: 0.05, windowK: 0.8, beaconK: 0.45, weatherK: 0.45, eyes: 3.2,
},
});

const nLin = (v) => (v < 0.04045 ? v * 0.0773993808 : Math.pow(v * 0.9478672986 + 0.0521327014, 2.4));
const nSrgb = (v) => (v < 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 0.41666) - 0.055);
function nightHex(hex, k) {
const N = NIGHT.district;
let out = 0;
for (let s = 16; s >= 0; s -= 8) {
let c = nLin(((hex >> s) & 255) / 255);
c += (nLin(((N.tint >> s) & 255) / 255) - c) * N.tintMix;
out = out * 256 + Math.round(Math.min(1, Math.max(0, nSrgb(c * k))) * 255);
}
return out;
}

function nightDistrict(d) {
const N = NIGHT.district, S = d.sky, G = N.grade;
return {
...d, nightOf: d.id,
sky: { ...S, zenith: nightHex(S.zenith, N.skyK), upper: nightHex(S.upper, N.skyK), horizon: nightHex(S.horizon, N.horizonK),
glow: nightHex(S.glow, N.horizonK), disc: { ...S.disc, ...N.disc }, horizonWarm: N.horizonWarm,
cloud: { ...S.cloud, opacity: S.cloud.opacity * N.cloudK }, stars: N.stars,
skyline: { ...S.skyline, lit: Math.min(S.skyline.lit, N.skylineLit), litDensity: Math.min(S.skyline.litDensity, N.skylineDensity) } },
fog: { ...d.fog, color: nightHex(d.fog.color, N.fogK) },
sun: { ...N.moon, titleAzimuthDeg: d.sun.titleAzimuthDeg },
hemi: { ...d.hemi, ...N.hemi },
exposure: N.exposure,
bloom: { ...d.bloom, ...N.bloom },
grade: { ...d.grade, shadowTint: G.shadowTint, shadowMix: G.shadowMix, highlightTint: G.highlightTint,
saturation: Math.max(G.saturation, d.grade.saturation), vignette: { ...d.grade.vignette, strength: G.vignette } },
road: { ...d.road, puddles: Math.max(d.road.puddles, N.puddles), pools: null },
building: { ...d.building, litFraction: N.litFraction, windowEmissive: d.building.windowEmissive * N.windowK },
lamps: { ...d.lamps, lit: 'none' },
beacon: { ...d.beacon, gain: d.beacon.gain * N.beaconK },
weather: { ...d.weather, gain: d.weather.gain * N.weatherK },
zombie: { eyesEmissive: N.eyes },
};
}
export const NIGHT_DISTRICTS = deepFreeze(DISTRICTS.map(nightDistrict));

const nV = NIGHT.vision, nF = NIGHT.flare, nDebut = LEVEL_TYPES.night.debut;
export const NIGHT_TEXT = deepFreeze({
hints: {
'night.eyes': 'EYES IN THE DARK — RED EYES = RUNNER',
'night.flare': `FLARE — LIGHTS THE ROAD FOR ${nF.seconds} S`,
'night.flareLate': `FLARE — LIGHTS THE ROAD FOR ${nF.late[1]} S`,
},
codex: {
sections: [{ id: 'night', ids: ['night.light', 'night.eyes', 'night.flare'] }],
titles: { night: 'NIGHT' },
unlock: { 'night.light': nDebut, 'night.eyes': nDebut, 'night.flare': nDebut },
entries: {
'night.light': { name: 'FLASHLIGHTS', line: `Only your flashlights light the road: ${nV.min} m with a few soldiers, up to ${nV.max} m with `
+ `${Math.ceil(((nV.max - nV.base) / nV.perSqrt) ** 2)} or more. The level is the same as by day.` },
'night.eyes': { name: 'EYES', line: 'Eyes glow far beyond your light: yellow walkers and crawlers, red runners, orange brutes, green spitters.' },
'night.flare': { name: 'FLARE', line: `At night a crate also fires a flare: +${nF.bonus} m of light for ${nF.seconds} s (${nF.late[1]} s from level ${nF.late[0]}).` },
},
},
});
export const NIGHT_AUDIO = deepFreeze({
nightClick: { on: 'night:click', layers: [{ src: 'square', f: 2400, fEnd: 1400, ms: 18, attack: 1, filter: { type: 'highpass', f: 900 }, gain: 0.22 },
{ src: 'noise', ms: 24, attack: 1, filter: { type: 'bandpass', f: 3200, q: 1.4 }, gain: 0.18 }] },
nightBed: { repeatMs: 3000, layers: [{ src: 'brown', ms: 6000, attack: 1500, decay: 2600, filter: { type: 'lowpass', f: 320 }, gain: 0.3 },
{ src: 'sine', f: 55, ms: 6000, attack: 1500, decay: 2600, gain: 0.05 }] },
nightGroan: { on: 'night:groan', maxPerSec: 2, rateJitter: 0.12,
layers: [{ src: 'sawtooth', f: 95, fEnd: 70, ms: 700, attack: 120, decay: 300, filter: { type: 'lowpass', f: 420 }, gain: 0.32 },
{ src: 'brown', ms: 600, attack: 100, decay: 250, filter: { type: 'bandpass', f: 380, q: 0.8 }, gain: 0.2 }] },
nightScreech: { on: 'night:screech', coalesceMs: 40,
layers: [{ src: 'sawtooth', f: 1300, fEnd: 850, ms: 300, filter: { type: 'bandpass', f: 1150, q: 1.5 }, gain: 0.42 }] },
nightRoar: { on: 'night:roar', coalesceMs: 40,
layers: [{ src: 'sawtooth', f: 66, ms: 650, attack: 30, decay: 320, shaper: 0.6, gain: 0.26 },
{ src: 'noise', ms: 650, attack: 30, decay: 320, filter: { type: 'bandpass', f: 850, q: 0.6 }, shaper: 0.6, gain: 0.3 }] },
nightFlare: { on: 'night:flare', layers: [{ src: 'noise', ms: 900, attack: 20, decay: 200, filter: { type: 'bandpass', f: 2600, q: 0.9, fEnd: 1400 }, gain: 0.3 },
{ src: 'sine', f: 520, fEnd: 180, ms: 160, gain: 0.25 }] },
});







export const CHASE_GEN = deepFreeze({


lenFrac: 0.85, runFrac: 0.8, eEndK: 1.1, eFrac: 1.12,
fixed: { lim: 0.6, win: 0.8 },
breachM: 110, quietM: 50, doorsClearM: 60,

g0: 14, gMax: 16, gRest: 4, kRb: 0.35, danger: 2.5,
c0: [[12, 1.12], [30, 1.25], [60, 1.5], [120, 1.8]],
amp: [[12, 1.5], [30, 1.65], [60, 1.9], [120, 2.2]],
ampS: 2.5, warnS: 1.2, surgeFirstS: 10,
surgeGap: [[12, 16], [22, 15], [33, 14], [44, 13], [57, 12]], surgeJitter: [[12, 3], [57, 2]],
double: { from: 27, chance: 0.4, lateFrom: 44, lateChance: 0.6, lagS: 3.5, amp: 0.6 },
lastSurgeM: 180,



pd: [[12, 1.5], [27, 1.55], [44, 1.65], [57, 1.7]], pushExp: [0.6, 0.25], countComp: 0.5,

claw: [1, 0.015], bite: [4, 0.1], biteL: 72, biteCap: 3,
dropM: [[12, 8], [30, 7], [60, 6]],
dropCooldownS: 1.0, maxCharges: 3, assistCharges: 1,
sprint: { base: 3, baseLate: 4, lateFrom: 60, maxMult: 2, deliverS: 1.5 },
wall: { value: 1, max: 2 },
lanes: [[12, [2, 1]], [22, [3, 2]], [44, [3, 3]]],
wrecks: [[12, 1], [22, 1], [33, 1], [44, 1.5]], rubbleFrom: 33,
stumble: { k: 1.0, s: 1.0, crush: 0.1 },


idle: { before: 0.8, dropAt: 3, weaponS: 8, repairs: 6 },
starThreeAt: [[57, 0.8], [62, 0.73]],
coins: { escapePerL: 16 },
});
export const CHASE = deepFreeze({
eTargetFrac: CHASE_GEN.eFrac,
rig: 'chase', rigS: 1.2, rigEnd: 'chaseEnd', glyphScale: 1.25, despawnZ: 22,

crowd: { high: 700, med: 450, low: 250, sw: 200, depth: 30, halfX: 7, killDens: 3 },
rearRows: { high: 24, med: 16, low: 10 },
rearDepth: 0.62,
rear: { 'weapon.shotgun': 1.5, 'weapon.minigun': 2.0, 'weapon.rocket': 2.2, 'weapon.laser': 2.4, 'weapon.railgun': 2.6 },
zones: { safe: 0x3BE57A, chased: 0xFFB020, danger: 0xFF3B4E },
label: { px: 34, y: 0.4, pinFrac: 0.86 },
ribbon: { alpha: 0.25, alphaDanger: 0.45, y: 0.03, chevronM: 1.6, crawl: 1.2 },
barricadeZ: 1.2,
doors: { stopS: 2.0, theatreS: 2.2 },
hud: { hz: 10, counterFromM: 200, banner: 0xFF7A2F, safe: 0x3BE57A },
heartbeatBelow: 3,
});


export const OBSTACLES = deepFreeze({
kinds: {
carL: { spans: [[-4.2, 0.4]] }, carR: { spans: [[-0.4, 4.2]] }, rubble: { spans: [[-1.0, 1.0]] },
narrows: { spans: [[-4.4, -1.5], [1.5, 4.4]] },
},
pool: 8, barricades: 2,
});
const CH_DASH = String.fromCharCode(0xA0) + '—';
const CH_DEBUT = LEVEL_TYPES.chase.debut;
export const CHASE_TEXT = deepFreeze({
hints: {
'chase.gap': `THEY'RE CLOSE! TAKE A » GATE OR TAP DROP`,
'chase.sprint': `» GATE: SPRINT AHEAD${CH_DASH} SHOOT IT FOR MORE METRES`,
'chase.wall': 'PLANK GATE: A BARRICADE FOR DROP',
'chase.drop': 'TAP DROP!',
'chase.wreck': `STEER AROUND WRECKS${CH_DASH} THEY TRIP YOU`,
},
strings: {
chase: {
run: 'RUN!', loose: 'THE HORDE IS LOOSE', surge: 'SURGE!', caught: 'CAUGHT!', safeAhead: 'SAFE ZONE AHEAD', escaped: 'ESCAPED!',
toSafety: (m) => `${m} M TO SAFETY`, drop: 'DROP', tripped: 'TRIPPED!', metres: (m) => `+${m} M`,
barricade: (n) => `+${n} BARRICADE${n === 1 ? '' : 'S'}`,
reinforcements: (k) => `REINFORCEMENTS: +${k} BARRICADE${k === 1 ? '' : 'S'}${CH_DASH} TAP DROP`,
},
},
codex: {
sections: [{ id: 'chase', ids: ['chase.gap', 'chase.sprint', 'chase.wall', 'chase.drop', 'chase.wreck'] }],
titles: { chase: 'THE CHASE' },
unlock: { 'chase.gap': CH_DEBUT, 'chase.sprint': CH_DEBUT, 'chase.wall': CH_DEBUT, 'chase.drop': CH_DEBUT, 'chase.wreck': CH_DEBUT },
entries: {
'chase.gap': { name: 'THE GAP', line: `Metres from your back row to the horde. Your back rows fire back: more soldiers hold it off. Under ${CHASE_GEN.danger} m it claws, at 0 it bites.` },
'chase.sprint': { name: '» SPRINT GATE', line: `Sprint ${CHASE_GEN.sprint.base} m ahead (${CHASE_GEN.sprint.baseLate} from level ${CHASE_GEN.sprint.lateFrom}); shoot it for up to ${CHASE_GEN.sprint.maxMult}×. No soldiers.` },
'chase.wall': { name: 'PLANK GATE', line: `+${CHASE_GEN.wall.value} barricade for DROP (shot: +${CHASE_GEN.wall.max}); carry ${CHASE_GEN.maxCharges}.` },
'chase.drop': { name: 'DROP', line: 'Slams a barricade behind you: the horde piles on it as the road carries it off. It frees a caught squad.' },
'chase.wreck': { name: 'WRECKS', line: 'Steer around cars, rubble and barriers: a hit trips the squad (the horde closes in) and crushes some soldiers.' },
},
},
});

export const CHASE_AUDIO = deepFreeze({
chase_breach: { on: 'chase:breach', noAtten: true,
layers: [{ src: 'brown', ms: 900, attack: 4, decay: 700, filter: { type: 'lowpass', f: 700 }, shaper: 0.5, gain: 0.9 },
{ src: 'sawtooth', f: 70, fEnd: 52, ms: 1100, attack: 60, decay: 800, filter: { type: 'lowpass', f: 420 }, shaper: 0.5, gain: 0.3 }] },
chase_surge: { on: 'chase:surge', noAtten: true,
layers: [{ src: 'sawtooth', f: hz(N.C3), ms: 380, attack: 30, decay: 260, filter: { type: 'lowpass', f: 900 }, gain: 0.3 },
{ src: 'noise', ms: 700, attack: 60, decay: 450, filter: { type: 'bandpass', f: 600, q: 0.7 }, shaper: 0.5, gain: 0.35 }] },
chase_sprint: { on: 'chase:sprint', bus: 'reward', noTimeScale: true,
layers: [{ src: 'noise', ms: 520, attack: 60, decay: 380, filter: { type: 'bandpass', f: 700, fEnd: 2600, q: 1.2 }, gain: 0.5 },
{ src: 'triangle', f: hz(N.E5), fEnd: hz(N.B5), ms: 240, attack: 6, gain: 0.25 }] },
chase_drop: { on: 'chase:drop', noAtten: true,
layers: [{ src: 'brown', ms: 260, attack: 2, decay: 200, filter: { type: 'lowpass', f: 900 }, shaper: 0.4, gain: 0.8 },
{ src: 'band', ms: 70, attack: 1, gain: 0.6 }] },
chase_trip: { on: 'chase:trip', coalesceMs: 120,
layers: [{ src: 'noise', ms: 220, attack: 1, decay: 160, filter: { type: 'bandpass', f: 1400, q: 0.9 }, shaper: 0.5, gain: 0.6 },
{ src: 'sine', f: 140, fEnd: 60, ms: 200, shaper: 0.4, gain: 0.45 }] },
chase_doors: { on: 'chase:doors', noAtten: true,
layers: [{ src: 'square', f: 110, fEnd: 70, ms: 420, attack: 2, decay: 380, filter: { type: 'lowpass', f: 700 }, shaper: 0.4, gain: 0.45 },
{ src: 'brown', ms: 700, attack: 2, decay: 600, filter: { type: 'lowpass', f: 500 }, shaper: 0.5, gain: 0.9 }] },
chase_heart: { repeatMs: 720,
layers: [{ src: 'sine', f: 62, fEnd: 48, ms: 120, attack: 4, decay: 100, gain: 0.55 },
{ src: 'sine', f: 58, fEnd: 44, ms: 110, delayMs: 200, attack: 4, decay: 90, gain: 0.4 }] },
});






const escortStep = (t, L) => { let r = t[0]; for (let i = 1; i < t.length && t[i][0] <= L; i++) r = t[i]; return r; };
export const ESCORT = deepFreeze({


truck: { x: 1.6, rearZ: -7, length: 5, halfW: 1.0, changeS: 2.2, zigS: 1.4, blinkS: 1.5, bedY: 1.0, cabL: 1.6 },


slots: [[-1.2, 2.0], [1.2, 2.0], [-1.25, 0], [1.25, 0], [-1.25, -2.0], [1.25, -2.0]],
slideS: 0.4, climbY: 0.55, climbPitch: 0.55,


follow: { tolM: 1.0, graceS: 1.0, firstS: 5 },

grab: [[18, 2.6], [24, 2.4], [34, 2.1], [48, 1.8], [60, 1.6], [120, 1.3], [150, 1.2]],


plates: { start: 1, debutStart: 2, checkpoint: 1, perStep: 1, hp: [[18, 4], [30, 3], [50, 2]], bruteCost: 2 },


brute: { from: 28 },

survivors: [[18, 8, 6], [30, 10, 6], [45, 10, 8], [60, 12, 8], [120, 14, 10]],
survivorsOf: (L) => { const r = escortStep(ESCORT_SURV, L); return r[1] + r[2]; },

coins: { perSurvivorL: 0.5 },
score: { delivered: 150, noLoss: 500 },
apcAhead: 2.4,

bed: { rows: [0.75, 1.65], dx: 0.3, max: 12, hopS: 0.9, tickS: 0.12, palette: [0xFFD23A, 0xFF8A2A, 0x3AD8FF, 0xFF6FB0, 0xF4F4F0, 0xA6F23A] },
props: { appearZ: -75, cpX: 3.4 },


hud: { slot: 0, px: 46, y: 3.1, color: 0x6CFF9A, low: 0xFF5A4A, lowAt: 3, ribbonM: 50, ribbonW: 1.6, ribbonRows: 26,
banner: 0x3FD07A, bannerS: 2.2, hz: 10 },
lessons: { plateAt: 0.5 },

look: {
truck: { body: 0xEDEDE8, stripe: 0x3FD07A, chassis: 0x2E3238, glass: 0x1C2430, bed: 0x4A4E54, bumper: 0x6E737A, tail: 0x9A1E1E,
light: 0xFFF2C8, blink: 0xFFB020 },
plate: { sheet: 0x8E969E, rivet: 0x50565E },
props: { bag: 0xB59A6A, bag2: 0x9E8558, pole: 0x9A9EA4, flag: 0x3FD07A, lamp: 0xFFF0C0, wall: 0x6E6A60 },
survivor: { legs: 0x3A4E78, shoes: 0x2A2A2A, shirt: 0xF4F4F0, skin: 0xE0B48C, hair: 0x3A2A1E,
limb: { uFreq: 2.6, uLegAmp: 0.12, uArmAmp: 0.7, uArmRest: 0.5, uBobAmp: 0.05, uRecoil: 0 } },
ribbon: 0x5CFF8A, ring: 0xFF3B3B,
},
});
const ESCORT_SURV = ESCORT.survivors;
export const ESCORT_GEN = deepFreeze({



climberShare: [[18, 0.35], [24, 0.38], [34, 0.42], [48, 0.47], [60, 0.5], [120, 0.55]],
climberHpE: 0.3, gauntletShare: 0.6, climberMin: 2,
splitShare: [[18, 0.3], [24, 0.38], [34, 0.45], [48, 0.52], [60, 0.55], [120, 0.6]],
laneChanges: [[18, 2], [24, 3], [34, 4], [48, 5], [60, 6], [120, 8]],
zigFrom: 48,
bruteEvery: 3,


gauntlet: [[18, 120, 6], [24, 130, 6], [34, 150, 7], [48, 170, 8], [60, 180, 9], [120, 200, 10]],
gauntletMult: 1.5, gauntletCap: 60, tailS: 4,
run: { fixed: { lim: 99, win: 99 } },



check: { margin: 1.3, uncoveredMin: 0.45, slack: 0.5, lines: [0, -2.1, 2.1], shareStep: 0.08, shareMax: 0.75, passes: 8 },


route: { candidates: 160, gapM: 10, waveM: 6, armedM: 6, aligned: 2 },
checkpoint: { lo: 0.4, hi: 0.6 },
});




const ESC_NB = String.fromCharCode(0xA0), ESC_DASH = ESC_NB + '—';
export const ESCORT_TEXT = deepFreeze({
hints: {
'escort.climber': 'SHOOT THE CLIMBERS BEFORE THEY GRAB SOMEONE',
'escort.lane': 'THE GREEN LINE SHOWS WHERE THE TRUCK GOES',
'escort.plate': 'TAP PLATE TO KNOCK IT OFF AND ARMOR THAT SIDE',
'escort.checkpoint': `CHECKPOINT${ESC_DASH} MORE SURVIVORS AND A PLATE`,
'escort.brute': `BRUTES RIP SURVIVORS OFF${ESC_DASH} PLATE THE FRONT`,
},
strings: {
escort: {
checkpoint: 'CHECKPOINT', safeZone: 'SAFE ZONE', gauntlet: 'GAUNTLET!', safeAhead: 'SAFE ZONE AHEAD', start: 'GET THEM HOME',
plate: 'PLATE', plus: (n) => `+${n} PLATE${n === 1 ? '' : 'S'}`, minus: (n) => `−${n}`, lost: (n) => `LOST ${n}`,
roll: (a, b, n) => `${a} → ${b} (+${n})`, delivered: (d, t) => `Delivered${ESC_NB}${d} of${ESC_NB}${t}${ESC_DASH} lost${ESC_NB}${t - d}`,
},
},
codex: {
sections: [{ id: 'escort', ids: ['escort.truck', 'escort.climb', 'escort.plate', 'escort.checkpoint'] }],
titles: { escort: 'THE ESCORT' },
unlock: { 'escort.truck': LEVEL_TYPES.escort.debut, 'escort.climb': LEVEL_TYPES.escort.debut, 'escort.plate': LEVEL_TYPES.escort.debut,
'escort.checkpoint': LEVEL_TYPES.escort.debut },
entries: {
'escort.truck': { name: 'RESCUE TRUCK', line: 'It drives its own route in one half of the road; the green line shows where it goes next. Stay in its half to guard it.' },
'escort.climb': { name: 'CLIMBERS', line: 'A zombie that reaches the truck climbs on. When its red ring fills it drags a survivor off: shoot it first.' },
'escort.plate': { name: 'PLATES', line: `Tap PLATE to knock off the climber nearest a grab and bolt a steel sheet on its slot (${ESCORT.plates.hp[0][1]} hits, fewer on later levels).` },
'escort.checkpoint': { name: 'CHECKPOINT', line: 'Halfway, more survivors climb aboard and you get a plate. Then comes the gauntlet, and the safe zone.' },
},
},
});




export const HARD = deepFreeze({
unlock: 30, from: 10, base: 0.15,
mods: ['GLASS', 'TIGHT', 'THICK', 'FUSE'], pay: [0.3, 0.25, 0.3, 0.2],
kill: 1.6, claw: 1.5, ring: 1.25, fill: 3, step: 1.15, hp: 1.25, hpRamp: { at: 45, perL: -0.01, min: 1.1, max: 1.4 }, surge: 1.15, chase: 1.2, fuseS: 3,
bit: { kill: 1, claw: 1, ring: 1, fill: 2, step: 2, hp: 4, surge: 4, chase: 4 },
noBoss: ['chase', 'escort'],
});
export function hardHp(L, base) { const r = HARD.hpRamp; return base === 'chase' ? HARD.chase : base === 'escort' ? r.min : Math.min(r.max, Math.max(r.min, HARD.hp + r.perL * (L - r.at))); }
export function hardPay(m) { let p = m ? 1 + HARD.base : 1; for (let i = 0; i < HARD.pay.length; i++) if (m & (1 << i)) p += HARD.pay[i]; return p; }



export const HARD_TEXT = deepFreeze({
strings: {
hard: {
pay: (k, x) => `${k}${ESC_NB}· PAY${ESC_NB}×${x.toFixed(2)}`, newMark: `${ESC_NB}· NEW${ESC_NB}MARK`, chip: (p) => `HARD +${p}%`, thick: (p) => `Zombies ${p} % tougher`, glass: (b) => b === 'chase' ? `Claws bite ${HARD.claw}× harder` : b === 'escort' ? `Grabs fill ${HARD.ring}× faster` : `Hazards hit ${HARD.kill}× harder`,
shop: `Rank 10 is the standard from L${HARD.unlock}. HARD levels leave a mark and pay more.`,
tight: `+ gates fill to ${HARD.fill}× (not ${GATE_RULES.plus.capMult}×)`, fuse: `Boss enrages ${HARD.fuseS} s sooner`, view: (n, k) => `HARD ${n} · IRON ${k}`,
},
},
});





export const ESCORT_AUDIO = deepFreeze({
escortHorn: { on: 'escort:horn', noAtten: true,
layers: [{ src: 'square', f: hz(N.A4), ms: 220, attack: 8, decay: 90, filter: { type: 'lowpass', f: 1800 }, gain: 0.24 },
{ src: 'square', f: hz(N.F4), ms: 260, delayMs: 240, attack: 8, decay: 120, filter: { type: 'lowpass', f: 1800 }, gain: 0.24 }] },
escortGrab: { on: 'escort:grab', coalesceMs: 60,
layers: [{ src: 'sawtooth', f: 1900, fEnd: 1250, ms: 340, attack: 6, decay: 200, filter: { type: 'bandpass', f: 1700, q: 1.6 }, gain: 0.4 },
{ src: 'triangle', f: 880, fEnd: 520, ms: 300, delayMs: 30, gain: 0.18 }] },
escortPlate: { on: 'escort:plate', coalesceMs: 50,
layers: [{ src: 'square', f: 330, fEnd: 270, ms: 140, attack: 1, decay: 100, filter: { type: 'bandpass', f: 1500, q: 2 }, gain: 0.36 },
{ src: 'sine', f: 90, fEnd: 70, ms: 200, gain: 0.3 }, { src: 'band', ms: 50, attack: 1, gain: 0.5 }] },
escortBreak: { on: 'escort:break', coalesceMs: 60,
layers: [{ src: 'noise', ms: 180, attack: 1, decay: 120, filter: { type: 'bandpass', f: 3200, fEnd: 1200, q: 1.2 }, gain: 0.45 },
{ src: 'square', f: 220, fEnd: 120, ms: 160, filter: { type: 'lowpass', f: 1200 }, gain: 0.2 }] },
escortCheckpoint: { on: 'escort:checkpoint', bus: 'reward', noTimeScale: true,
layers: [{ src: 'triangle', f: hz(N.C5), ms: 120, attack: 4, gain: 0.45 }, { src: 'triangle', f: hz(N.E5), ms: 120, delayMs: 110, attack: 4, gain: 0.45 },
{ src: 'triangle', f: hz(N.G5), ms: 220, delayMs: 220, attack: 4, decay: 160, gain: 0.45 }] },
escortTick: { on: 'escort:delivered', bus: 'reward', noTimeScale: true, ladder: { semitones: 1, windowMs: 400 },
layers: [{ src: 'triangle', f: hz(N.E5), ms: 80, attack: 3, gain: 0.35 }] },
});




export const TEXT_REGIONS = Object.freeze({ TYPES_TEXT, HORDE_TEXT, NIGHT_TEXT, CHASE_TEXT, ESCORT_TEXT, HARD_TEXT });
export const AUDIO_REGIONS = Object.freeze({ HORDE_AUDIO, NIGHT_AUDIO, CHASE_AUDIO, ESCORT_AUDIO });
const textParts = (k, c) => Object.values(TEXT_REGIONS).map((t) => (c ? t[k] && t[k][c] : t[k]) || []);
const textOf = (k, c) => Object.assign({}, ...textParts(k, c));
const textList = (k, c) => [].concat(...textParts(k, c));
















































export const AUDIO_CUES = deepFreeze({
...Object.assign({}, ...Object.values(AUDIO_REGIONS)),

shot: { bus: 'gun', maxPerSec: JUICE.caps.voicedShotsPerSec, rateJitter: 0.08, countDb: { per: 8, db: 1, cap: 12 },
layers: [{ src: 'band', ms: 40, attack: 1, gain: 0.8 },
{ src: 'sine', f: 180, fEnd: 60, ms: 60, gain: 0.6 }] },
thip: { maxPerSec: 20, bossPitch: 0.7, layers: [{ src: 'noise', ms: 20, filter: { type: 'bandpass', f: 2000, q: 1.2 }, gain: 0.5 }] },
crunch: { coalesceMs: 50, stackDb: { per: 3, cap: 9 },
layers: [{ src: 'brown', ms: 80, attack: 1, filter: { type: 'lowpass', f: 800 }, gain: 1.0 }] },

ugh: { coalesceMs: 40, stackDb: { per: 2, cap: 6 }, layers: [{ src: 'sawtooth', f: 180, fEnd: 120, ms: 90, gain: 0.5 }] },
splat: { layers: [{ src: 'noise', ms: 100, filter: { type: 'lowpass', f: 2000, fEnd: 300 }, gain: 0.7 }] },
screech: { coalesceMs: 40, stackDb: { per: 2, cap: 6 },
layers: [{ src: 'sawtooth', f: 1400, fEnd: 900, ms: 250, filter: { type: 'bandpass', f: 1200, q: 1.5 }, gain: 0.5 }] },








roar: { coalesceMs: 40, stackDb: { per: 2, cap: 6 }, bossIntroPitch: 0.6, bossDeathPitch: 0.4, bossDeathStretch: 2.5, bossVolume: 0.4,
prerender: { variants: 2, at: [[1, 1], [0.6, 1]] },
layers: [{ src: 'sawtooth', f: 70, ms: 600, attack: 20, decay: 300, shaper: 0.6, gain: 0.3 },
{ src: 'noise', ms: 600, attack: 20, decay: 300, filter: { type: 'bandpass', f: 900, q: 0.6 }, shaper: 0.6, gain: 0.36 },
{ src: 'sawtooth', f: 140, ms: 600, attack: 20, decay: 300, filter: { type: 'bandpass', f: 800, q: 0.7 }, shaper: 0.6, gain: 0.42 }] },



thud: { coalesceMs: 40, stackDb: { per: 2, cap: 6 }, bossStompPitch: 0.6,
layers: [{ src: 'sine', f: 60, ms: 150, shaper: 0.3, gain: 0.5 }, { src: 'band', ms: 90, attack: 1, decay: 25, filter: { type: 'lowpass', f: 1800 }, gain: 1.0 }] },



warn: { coalesceMs: 40, stackDb: { per: 2, cap: 4 },
layers: [{ src: 'triangle', f: 660, fEnd: 990, ms: 120, gain: 0.5 }, { src: 'triangle', f: 990, ms: 120, delayMs: 140, gain: 0.5 }] },

tick: { coalesceMs: JUICE.caps.tickCoalesceMs, pitchRule: { base: 620, perUnit: 6, min: 620, max: 2200 },
layers: [{ src: 'sine', f: 620, ms: 40, attack: 2, decay: 5, gain: 0.5 }] },
max: { layers: [{ src: 'triangle', f: 880, ms: 80, gain: 0.6 }, { src: 'triangle', f: 1320, ms: 120, delayMs: 80, gain: 0.6 }] },





flip: { bus: 'reward', noAtten: true,
layers: [{ src: 'noise', ms: 150, attack: 10, decay: 110, filter: { type: 'bandpass', f: 300, fEnd: 3000, q: 0.8 }, gain: 0.57 },
{ src: 'triangle', f: 330, fEnd: 1320, ms: 150, attack: 10, decay: 110, gain: 1.0 }] },


whomp: { layers: [{ src: 'sine', f: 90, fEnd: 90 * 0.85, ms: 250, gain: 0.35 }, { src: 'sine', f: 45, fEnd: 45 * 0.85, ms: 300, gain: 0.25 },
{ src: 'sawtooth', f: 180, fEnd: 180 * 0.85, ms: 250, filter: { type: 'bandpass', f: 600, q: 0.7 }, gain: 0.8 },
{ src: 'band', ms: 60, attack: 1, decay: 10, gain: 0.5 }] },




pass_up: { bus: 'reward', noTimeScale: true, prerender: { variants: 1 },
layers: [{ src: 'square', f: hz(N.C5), ms: 60, delayMs: 15, attack: 6, decay: 30, filter: { type: 'lowpass', f: 1800 }, gain: 0.8 },
{ src: 'square', f: hz(N.E5), ms: 60, delayMs: 75, attack: 6, decay: 30, filter: { type: 'lowpass', f: 1800 }, gain: 0.8 },
{ src: 'square', f: hz(N.G5), ms: 60, delayMs: 135, attack: 6, decay: 30, filter: { type: 'lowpass', f: 1800 }, gain: 0.8 },
{ src: 'square', f: hz(N.C6), ms: 60, delayMs: 195, attack: 6, decay: 30, filter: { type: 'lowpass', f: 1800 }, gain: 0.8 }] },
pass_down: { layers: [{ src: 'square', f: hz(N.G4), ms: 120, filter: { type: 'lowpass', f: 1500 }, gain: 0.45 },
{ src: 'square', f: hz(N.CS4), ms: 120, delayMs: 120, filter: { type: 'lowpass', f: 1500 }, gain: 0.45 }] },





hup: { bus: 'reward', coalesceMs: 40, stackDb: { per: 2, cap: 6 }, voices: { max: 8, perN: 4, detune: 0.04, gainExp: 0.2, spread: 0.7 },
prerender: { variants: 2 },
layers: [{ src: 'sawtooth', f: 220, ms: 70, attack: 10, decay: 40, delayMs: 255, filter: { type: 'bandpass', f: 700, q: 1.0 }, gain: 0.7 }] },

pop: { coalesceMs: 40, stackDb: { per: 2, cap: 6 }, layers: [{ src: 'sine', f: 600, fEnd: 900, ms: 60, gain: 0.6 }] },
jingle: { layers: [{ src: 'triangle', f: hz(N.E5), ms: 90, gain: 0.5 }, { src: 'triangle', f: hz(N.G5), ms: 90, delayMs: 90, gain: 0.5 },
{ src: 'triangle', f: hz(N.B5), ms: 90, delayMs: 180, gain: 0.5 }] },







sting_shotgun: { bus: 'reward',
layers: [{ src: 'band', ms: 120, attack: 2, decay: 60, filter: { type: 'lowpass', f: 2500 }, gain: 0.43 },
{ src: 'sine', f: 140, fEnd: 60, ms: 120, decay: 60, gain: 0.39 },
{ src: 'square', f: 320, fEnd: 140, ms: 90, attack: 2, decay: 40, filter: { type: 'lowpass', f: 1500 }, gain: 0.39 }] },


sting_minigun: { bus: 'reward',
layers: [{ src: 'band', ms: 40, attack: 3, decay: 25, gain: 0.47 }, { src: 'sine', f: 180, fEnd: 60, ms: 60, decay: 30, gain: 0.26 },
{ src: 'band', ms: 40, delayMs: 50, attack: 3, decay: 25, gain: 0.47 }, { src: 'sine', f: 180, fEnd: 60, ms: 60, delayMs: 50, decay: 30, gain: 0.26 },
{ src: 'band', ms: 40, delayMs: 100, attack: 3, decay: 25, gain: 0.47 }, { src: 'sine', f: 180, fEnd: 60, ms: 60, delayMs: 100, decay: 30, gain: 0.26 },
{ src: 'band', ms: 40, delayMs: 150, attack: 3, decay: 25, gain: 0.47 }, { src: 'sine', f: 180, fEnd: 60, ms: 60, delayMs: 150, decay: 30, gain: 0.26 },
{ src: 'square', f: 220, fEnd: 660, ms: 210, attack: 15, decay: 180, filter: { type: 'lowpass', f: 1400 }, gain: 0.52 }] },

sting_rocket: { bus: 'reward',
layers: [{ src: 'sine', f: 300, fEnd: 60, ms: 400, decay: 150, gain: 0.53 },
{ src: 'band', ms: 400, decay: 100, filter: { type: 'lowpass', f: 1500, fEnd: 300 }, gain: 0.38 },
{ src: 'sawtooth', f: 600, fEnd: 240, ms: 300, decay: 120, filter: { type: 'lowpass', f: 1500 }, gain: 0.44 }] },


sting_rail: { bus: 'reward',
layers: [{ src: 'noise', ms: 300, attack: 2, decay: 60, filter: { type: 'bandpass', f: 8000, fEnd: 200, q: 1.2 }, gain: 0.52 },
{ src: 'triangle', f: 1760, fEnd: 220, ms: 300, attack: 2, decay: 80, gain: 0.83 }] },

sting_laser: { bus: 'reward',
layers: [{ src: 'sine', f: 1200, ms: 400, attack: 10, decay: 250, gain: 0.37 }, { src: 'sine', f: 1207, ms: 400, attack: 10, decay: 250, gain: 0.37 }] },
ticktock: { repeatMs: 500, layers: [{ src: 'sine', f: 1000, ms: 30, gain: 0.4 }] },
rocket: { layers: [{ src: 'noise', ms: 350, attack: 5, filter: { type: 'lowpass', f: 2500, fEnd: 150 }, gain: 0.9 },
{ src: 'sine', f: 140, fEnd: 40, ms: 350, gain: 0.8 }] },
rail: { layers: [{ src: 'noise', ms: 80, attack: 1, filter: { type: 'bandpass', f: 4000, fEnd: 400, q: 1.5 }, gain: 1.0 },
{ src: 'sine', f: 160, fEnd: 40, ms: 260, gain: 0.45 },
{ src: 'sawtooth', f: 480, fEnd: 200, ms: 200, filter: { type: 'lowpass', f: 1500 }, gain: 0.4 }] },
crack: { layers: [{ src: 'noise', ms: 30, filter: { type: 'bandpass', f: 3000, q: 2 }, gain: 0.9 }, { src: 'sine', f: 900, fEnd: 300, ms: 80, gain: 0.6 }] },
explosion: { layers: [{ src: 'brown', ms: 500, attack: 5, filter: { type: 'lowpass', f: 1200, fEnd: 120 }, gain: 0.6 }, { src: 'sine', f: 90, fEnd: 30, ms: 450, gain: 0.4 },
{ src: 'band', ms: 350, attack: 3, decay: 40, filter: { type: 'lowpass', f: 1800, fEnd: 400 }, gain: 1.0 }] },

crash: { layers: [{ src: 'noise', ms: 300, filter: { type: 'highpass', f: 1500 }, gain: 0.7 },
{ src: 'sine', f: 523, ms: 400, attack: 1, gain: 0.5 }, { src: 'sine', f: 711, ms: 400, attack: 1, gain: 0.5 }, { src: 'sine', f: 947, ms: 400, attack: 1, gain: 0.5 }] },


fanfare: { noTimeScale: true, afterRoarMs: 900, prerender: { variants: 1 },
layers: [{ src: 'triangle', f: hz(N.C5), ms: 110, gain: 0.5 }, { src: 'triangle', f: hz(N.E5), ms: 110, delayMs: 110, gain: 0.5 },
{ src: 'triangle', f: hz(N.G5), ms: 110, delayMs: 220, gain: 0.5 }, { src: 'triangle', f: hz(N.C6), ms: 110, delayMs: 330, gain: 0.5 },
{ src: 'triangle', f: hz(N.E6), ms: 110, delayMs: 440, gain: 0.5 }, { src: 'triangle', f: hz(N.G6), ms: 220, delayMs: 550, gain: 0.5 },
{ src: 'sawtooth', f: hz(N.C3), ms: 110, filter: { type: 'lowpass', f: 800 }, gain: 0.35 },
{ src: 'sawtooth', f: hz(N.E3), ms: 110, delayMs: 110, filter: { type: 'lowpass', f: 800 }, gain: 0.35 },
{ src: 'sawtooth', f: hz(N.G3), ms: 110, delayMs: 220, filter: { type: 'lowpass', f: 800 }, gain: 0.35 },
{ src: 'sawtooth', f: hz(N.C4), ms: 110, delayMs: 330, filter: { type: 'lowpass', f: 800 }, gain: 0.35 },
{ src: 'sawtooth', f: hz(N.E4), ms: 110, delayMs: 440, filter: { type: 'lowpass', f: 800 }, gain: 0.35 },
{ src: 'sawtooth', f: hz(N.G4), ms: 220, delayMs: 550, filter: { type: 'lowpass', f: 800 }, gain: 0.35 }] },

chime3: { noTimeScale: true, layers: [{ src: 'triangle', f: 880, ms: 150, gain: 0.5 }, { src: 'triangle', f: 1109, ms: 150, delayMs: 150, gain: 0.5 }, { src: 'triangle', f: 1319, ms: 150, delayMs: 300, gain: 0.5 }] },


drone_down: { layers: [{ src: 'sawtooth', f: 110, fEnd: 55, ms: 1200, attack: 10, decay: 600, filter: { type: 'lowpass', f: 1200 }, gain: 0.45 },
{ src: 'square', f: 220, fEnd: 110, ms: 1200, attack: 10, decay: 600, filter: { type: 'bandpass', f: 800, q: 0.7 }, gain: 0.5 }] },
coin: { ladder: { semitones: 1, windowMs: MUSIC.coinLadderMs }, layers: [{ src: 'sine', f: 1760, ms: 80, gain: 0.45 }, { src: 'sine', f: 2637, ms: 50, gain: 0.3 }] },


heal: { maxPerSec: 2, layers: [{ src: 'sine', f: hz(N.E5), ms: 90, attack: 6, gain: 0.32 }, { src: 'sine', f: hz(N.B5), ms: 120, delayMs: 70, attack: 6, gain: 0.26 }] },
ui_tap: { noTimeScale: true, layers: [{ src: 'sine', f: 880, ms: 40, gain: 0.4 }] },
ui_buy: { noTimeScale: true, layers: [{ src: 'triangle', f: hz(N.C5), ms: 100, gain: 0.5 }, { src: 'triangle', f: hz(N.E5), ms: 100, delayMs: 100, gain: 0.5 }] },
ui_star: { noTimeScale: true, layers: [{ src: 'triangle', f: 1319, ms: 120, gain: 0.5 }] },
});






const pctOf = (f) => Math.round(f * 100);
const numTxt = (v) => String(Math.round(v * 100) / 100);
const BOSS_ARCH = BOSSES.archetypes;
const P2_PCT = pctOf(BOSSES.phaseThresholds[0]);
const P3_PCT = pctOf(BOSSES.phaseThresholds[1]);

function phaseAction(arch, i, key) {
const ph = BOSS_ARCH[arch] && BOSS_ARCH[arch].phases ? BOSS_ARCH[arch].phases[i] : null;
const acts = ph && ph.onEnter ? ph.onEnter : null;
if (!acts) return null;
for (let k = 0; k < acts.length; k++) if (acts[k][key] !== undefined) return acts[k];
return null;
}

const phaseInterval = (arch, i) => BOSS_ARCH[arch].phases[i].interval;
const NB = String.fromCharCode(0xA0);


const DASH = NB + '—';
export const HINTS = deepFreeze({
...textOf('hints'),
steer: 'DRAG TO STEER',
steerDesktop: 'DRAG OR ← → TO STEER',
shoot: 'SHOOT THE GATE!',
more: 'MORE SOLDIERS!',


bite: `EACH ZOMBIE THAT TOUCHES YOU KILLS ${ZOMBIES.walker.bite === 1 ? 'A SOLDIER' : ZOMBIES.walker.bite + ' SOLDIERS'}`,
x2: n => `×${n > 1 ? n : 2} MULTIPLIES YOUR SQUAD`,
tryx2: 'TRY THE ×2 NEXT TIME',
crate: 'GRAB THE CRATE',

red: `RED TAKES SOLDIERS${DASH} SHOOT IT TO TURN IT BLUE`,





div: (d) => {
const ladder = GATE_RULES.div.ladder;
let from = ladder.indexOf(d > 1 ? d : 2);
if (from < 0) from = 0;
const rungs = [];
for (let i = from; i < ladder.length; i++) rungs.push((ladder[i] > 1 ? '÷' : '×') + ladder[i]);
return `SHOOT${NB}÷${NB}TO${NB}CANCEL${NB}IT: ${rungs.join(NB + '→' + NB)}${NB}(NO${NB}LOSS)`;
},


boss: `YOUR SQUAD SHOOTS THE BOSS${DASH} DODGE ITS ATTACKS`,
bossFire: 'FIRE YOUR STORED WEAPON AT THE BOSS!',



'dodge.slam': 'RED RING = SLAM! STEER OUT OF IT',
'dodge.charge': 'RED STRIPE = CHARGE! STEER OUT OF IT',
'dodge.car': 'RED BAND = FLYING CAR! STEER OUT OF IT',
'dodge.acid': 'GREEN CIRCLES = ACID! STEER AWAY FROM THEM',



'boss.stomp': (stored) => (stored > 0 ? `STOMPS HIT EVERYONE${DASH} FIRE A STORED WEAPON AT HIM` : `STOMPS HIT EVERYONE${DASH} THEY CANNOT BE DODGED`),

'boss.hulk.2': `PHASE 2: HE CHARGES${DASH} WATCH THE RED STRIPE`,
'boss.hulk.3': `PHASE 3: HE SLAMS EVERY ${numTxt(phaseInterval('hulk', 2))} SECONDS`,
'boss.spitterQueen.2': `PHASE 2: ACID RAIN${DASH} KEEP MOVING`,
'boss.spitterQueen.3': (() => {
const sp = phaseAction('spitterQueen', 2, 'spawn');
const n = sp && sp.spawn ? sp.spawn.crawler | 0 : 0;
return n > 0 ? `PHASE 3: ${n} CRAWLERS${DASH} SHE SPITS FASTER` : 'PHASE 3: SHE SPITS FASTER';
})(),
'boss.juggernaut.2': 'PHASE 2: LANE CHARGES AND A THROWN CAR',
'boss.juggernaut.3': (() => {
const a = phaseAction('juggernaut', 2, 'platesOff');
return `ARMOR OFF! HE TAKES ${numTxt(a && a.damageMult > 0 ? a.damageMult : 1)}× DAMAGE`;
})(),


'boss.colossus.2': `SHIELD UP! YOUR SQUAD'S FIRE BREAKS IT${DASH} A STORED WEAPON HELPS`,
'boss.colossus.3': `PHASE 3: AN ATTACK EVERY ${numTxt(phaseInterval('colossus', 2))} SECONDS`,

spitter: `SPITTERS LOB ACID${DASH} GREEN CIRCLES MARK WHERE IT LANDS`,
single: `NO WAY AROUND${DASH} SHOOT IT DOWN`,

brute: `BRUTES KEEP SWINGING${DASH} FOCUS FIRE`,


runner: `RUNNERS ARE FAST AND CHASE YOU${DASH} SHOOT THEM FIRST`,
crawler: `CRAWLERS STAY LOW${DASH} THEY LUNGE THE LAST ${numTxt(ZOMBIES.crawler.lunge.dist)}${NB}M`,



lesser: `BOTH LANES HURT${DASH} TAKE THE SMALLER LOSS, OR SHOOT ONE TO CANCEL IT`,
toll: `BOSS TOLL${DASH} MAX CUTS YOUR SQUAD DOWN TO IT. PAY THE ONE THAT COSTS LESS`,



specials: 'A GOLD DIAMOND ON THE BAR = A SPECIAL IS COMING',


'weapon.shotgun': 'SHOTGUN! WIDE SPREAD, SHORT RANGE',
'weapon.minigun': 'MINIGUN! TRIPLE FIRE RATE',
'weapon.rocket': 'ROCKETS! THEY BLAST WHOLE GROUPS',
'weapon.railgun': 'RAILGUN! EACH BOLT PIERCES THE ROAD',
'weapon.laser': 'LASERS! BEAMS PIERCE EVERY ZOMBIE',
'gear.armor': 'ARMOR! EACH PLATE STOPS A BITE',
'gear.magnet': 'MAGNET! COINS FLY TO YOU',
'gear.chip': 'FIRE-RATE CHIP! SHOOT FASTER',
'gear.booster': 'DAMAGE BOOST! BULLETS HIT HARDER',
'troop.sniper': 'A SNIPER JOINS YOUR SQUAD!',

'troop.medic': `A MEDIC JOINS${DASH} +${pctOf(TROOPS.medic.pct)}${NB}% SOLDIERS EVERY ${numTxt(TROOPS.medic.every)}${NB}S WHILE YOU ARE LOW`,
'troop.flamer': 'A FLAMETHROWER JOINS YOUR SQUAD!',
'troop.drone': 'A DRONE TURRET JOINS YOUR SQUAD!',

'item.kit': `+${PICKUPS.eventItems['item.kit'].kits} REPAIR KIT FOR THE HOLD`,
'item.kit2': `+${PICKUPS.eventItems['item.kit2'].kits} REPAIR KITS FOR THE HOLD`,
'troop.apc': 'AN APC JOINS\u00A0— IT SOAKS UP BITES',



fire: 'TAP FIRE TO USE IT',


fireDesktop: 'CLICK FIRE OR PRESS SPACE TO USE IT',
});














const CODEX_ITEMS = Object.freeze({
weapons: ['weapon.shotgun', 'weapon.minigun', 'weapon.rocket', 'weapon.railgun', 'weapon.laser'],
gear: ['gear.armor', 'gear.magnet', 'gear.chip', 'gear.booster'],
troops: ['troop.sniper', 'troop.medic', 'troop.flamer', 'troop.drone', 'troop.apc'],
});
const CODEX_BOSSES = ['hulk', 'spitterQueen', 'juggernaut', 'colossus', 'hulkTwins', 'colossusPrime'];

function itemOf(id) {
const dot = id.indexOf('.');
const cat = id.slice(0, dot), key = id.slice(dot + 1);
return cat === 'weapon' ? WEAPONS[key] : cat === 'gear' ? GEAR[key] : cat === 'troop' ? TROOPS[key] : null;
}
const codexUnlock = {};
for (const k in CODEX_ITEMS) for (const id of CODEX_ITEMS[k]) codexUnlock[id] = itemOf(id).unlock;
for (const t of ZOMBIES.common.types) codexUnlock['zombie.' + t] = ZOMBIES[t].unlock;
for (const a of CODEX_BOSSES) { const i = BOSSES.rotation.indexOf(a); if (i >= 0) codexUnlock['boss.' + a] = i + 1; }

codexUnlock['item.kit'] = LEVEL_TYPES.horde.debut;
codexUnlock['item.kit2'] = nextLevelOfType('horde', HORDE_GEN.run.kitsLaneFrom, { horde: true });
codexUnlock['gate.toll'] = 16;
codexUnlock['mode.hard'] = HARD.unlock;
const codexLegacy = {
'ctl.steer': ['steer'], 'ctl.fire': ['fire'], 'gate.plus': ['shoot', 'more'], 'gate.minus': ['red'], 'gate.mult': ['x2', 'tryx2'],
'gate.div': ['div'], 'gate.single': ['single'], 'pickup.crate': ['crate'], 'zombie.walker': ['bite'], 'zombie.brute': ['brute'],
'zombie.spitter': ['spitter'], 'boss.hulk': ['boss'],
};
for (const k in CODEX_ITEMS) for (const id of CODEX_ITEMS[k]) codexLegacy[id] = [id];
export const CODEX = deepFreeze({
sections: [
{ id: 'controls', ids: ['ctl.steer', 'ctl.fire', 'ctl.pause', 'ctl.mute'] },
{ id: 'gates', ids: ['gate.plus', 'gate.max', 'gate.minus', 'gate.mult', 'gate.div', 'gate.zero', 'gate.item', 'gate.single', 'gate.guards', 'gate.toll'] },
{ id: 'pickups', ids: ['pickup.crate', 'pickup.coins', 'coins', 'pickup.duplicate', 'item.kit', 'item.kit2'] },
{ id: 'weapons', ids: CODEX_ITEMS.weapons.slice() },
{ id: 'gear', ids: CODEX_ITEMS.gear.slice() },
{ id: 'troops', ids: CODEX_ITEMS.troops.slice() },
{ id: 'zombies', ids: ZOMBIES.common.types.map((t) => 'zombie.' + t) },
{ id: 'bosses', ids: CODEX_BOSSES.map((a) => 'boss.' + a).concat(['boss.valve', 'mode.hard']) },
{ id: 'hud', ids: ['hud.progress', 'hud.bossbar', 'hud.stars', 'hud.fire', 'hud.shield', 'hud.pills'] },
...textList('codex', 'sections'),
],
unlock: { ...textOf('codex', 'unlock'), ...codexUnlock },
legacy: { ...textOf('codex', 'legacy'), ...codexLegacy },
cards: CODEX_ITEMS.weapons.concat(CODEX_ITEMS.gear, CODEX_ITEMS.troops, ['coins', 'gate.max', 'gate.zero', 'item.kit', 'item.kit2'], textList('codex', 'cards')),
});



const ATTACK_WORD = { slam: 'SLAM', spit3: 'ACID', rain: 'ACID RAIN', charge: 'CHARGE', lane: 'CHARGE', stomp: 'STOMP', car: 'CAR' };
const BOSS_TAGLINES = {
hulk: 'DODGE HIS SLAM · HE CHARGES LATER',
spitterQueen: 'ACID FROM ABOVE · STEER OUT OF THE CIRCLES',
juggernaut: 'ARMORED · STOMPS HIT EVERYONE',
colossus: (() => {
const words = (BOSS_ARCH.colossus.cycle || []).map((k) => ATTACK_WORD[k] || k.toUpperCase()).join(' · ');
return phaseAction('colossus', 1, 'shield') ? `${words}${DASH} A SHIELD AT ${P2_PCT}${NB}%` : words;
})(),
hulkTwins: 'TWO HULKS · ONE HP BAR',
colossusPrime: (BOSS_ARCH.colossusPrime.shieldHits || 0) > (BOSS_ARCH.colossus.shieldHits || 0)
? 'A STRONGER COLOSSUS · A TOUGHER SHIELD' : 'A STRONGER COLOSSUS',
};



const W = WEAPONS, G = GEAR, T = TROOPS, Z = ZOMBIES, GR = GATE_RULES;
const hulk0 = BOSS_ARCH.hulk.phases[0];
const slamOf = (s) => `a red ring (${numTxt(s.radius)} m) fills for ${numTxt(s.telegraph)} s — steer out of it`;
const killsTxt = (a) => (a.killsPct > 0 ? `${pctOf(a.killsPct)} % of your squad (at least ${a.min | 0})` : `${a.kills | 0}`);
const bruteSwing = Z.brute.swing;
const bruteKills = bruteSwing.killsFrac > 0
? `${pctOf(bruteSwing.killsFrac)} % of your squad (1–${Z.brute.bite})`
: `${Z.brute.bite} soldiers`;
const spitKills = `${Z.spitter.spit.kills} soldier${Z.spitter.spit.kills === 1 ? '' : 's'} (${Z.spitter.spit.kills2} from level ${Z.spitter.spit.kills2FromLevel})`;
const ladderTxt = GR.div.ladder.map((d) => (d > 1 ? '÷' : '×') + d).join(' → ');
const CODEX_STRINGS = {
title: 'FIELD GUIDE',
kicker: 'NEW',
lockedName: '???',
locked: (L) => `MEET IT ON LEVEL ${L}`,
sections: { ...textOf('codex', 'titles'), controls: 'CONTROLS', gates: 'GATES', pickups: 'PICKUPS', weapons: 'WEAPONS', gear: 'GEAR', troops: 'TROOPS',
zombies: 'ZOMBIES', bosses: 'BOSSES', hud: 'ON SCREEN' },
notes: {
weapons: `Stored in the FIRE button (${PICKUPS.weaponSlots} at most) — start one when you want.`,
troops: 'They join for the rest of the level, one of each.',
zombies: 'A zombie that touches your squad kills soldiers and dies (a brute keeps swinging). Zombies that walk past you do nothing.',
bosses: `Every level ends with a boss; your squad shoots it by itself. Skull levels (every 5th: ${BOSSES.milestones.join(', ')} …) are district finales: +${pctOf(BOSSES.milestoneMult - 1)} % boss HP.`,
},
entries: {
...textOf('codex', 'entries'),

'ctl.steer': { name: 'STEER', line: 'Drag anywhere, A / D or ← / →, or a gamepad stick. The squad slides to where you steer.' },
'ctl.fire': { name: 'FIRE', line: `The FIRE button, Space or gamepad A starts a stored weapon (${PICKUPS.weaponSlots} can wait).` },
'ctl.pause': { name: 'PAUSE', line: 'P, Esc, the pause button, gamepad Start or the phone\'s Back.' },


'ctl.mute': { name: 'SOUND', line: 'M mutes everything. Volumes are in Settings.',
nameFs: 'SOUND · SCREEN', lineFs: 'M mutes everything; F toggles fullscreen. Volumes are in Settings.' },

'gate.plus': { name: '+N GATE', line: `Adds N soldiers. Each hit adds 1, up to MAX: ${GR.plus.capMult}× its start (${HARD.fill}× on HARD TIGHT; at least ${GR.plus.capMin}).` },
'gate.max': { name: 'MAX', card: 'EXTRA HITS PAY COINS',
line: `A gate at MAX pays ${GR.plus.coinPerHit} coin per extra hit (up to ${GR.plus.maxCoins}) and ${GR.coins.max} coins to pass instead of ${GR.coins.pass}.` },


'gate.minus': { name: '−N GATE', line: 'Takes N soldiers (never your last one). Each hit takes 1 off; at 0 it flips blue and keeps climbing as a + gate. A pulsing blue ring means it will flip in time.' },
'gate.mult': { name: '×N GATE', line: `Multiplies your squad. Hits fill its ring; a full ring adds 1, up to ×${GR.mult.cap}. Starts at ×${GR.mult.base} (×${GR.mult.base + 1} too from level ${GR.mult.base3FromLevel}).` },
'gate.div': { name: '÷N GATE', line: `Divides your squad, rounded up. Shoot it to cancel it: ${ladderTxt} (no change). ÷3 from level ${GR.generation.patterns.find((p) => p.id === 'minusDiv').divThreeFrom}.` },
'gate.zero': { name: '×1', card: 'NO CHANGE, NOTHING LOST', line: 'No change, nothing lost — the top of a shot ÷ gate. Take it over a red one.' },
'gate.item': { name: 'PURPLE GATE', line: 'Gives the special it shows. It cannot be shot: take it, or the gate beside it.' },
'gate.single': { name: 'SINGLE GATE', line: 'Spans the whole road: no way around it. Shoot a red one down before you reach it.' },
'gate.guards': { name: 'GUARDS', line: `${GR.generation.guards.min}–${GR.generation.guards.max} zombies stand ${WORLD.guardOffset} m in front of the richer gate.` },
'gate.toll': { name: 'BOSS TOLL', line: 'MAX: a squad above it drops to it; below it, it is free. Compare your count minus MAX with the red number.' },

'pickup.crate': { name: 'CRATE', line: `Opens after ${PICKUPS.crate.hitsToOpen} hits or a touch and gives its special.` },
'pickup.coins': { name: 'COIN LINE', line: `${PICKUPS.coinLine.count} coins in a row. A magnet pulls them in from ${numTxt(G.magnet.radius)} m.` },
coins: { name: 'COIN CRATE', card: `${PICKUPS.crateCoins} COINS`, line: `A crate with ${PICKUPS.crateCoins} coins inside.` },
'pickup.duplicate': { name: 'DUPLICATES', line: `A second troop or magnet, a weapon when ${PICKUPS.weaponSlots} are stored, and every weapon still stored when the boss dies pay ${PICKUPS.duplicateCoins} coins.` },

'item.kit': { name: 'REPAIR KIT', card: `+${PICKUPS.eventItems['item.kit'].kits} KIT FOR THE HOLD`,
line: `A crate on a Horde level's run: +${PICKUPS.eventItems['item.kit'].kits} repair kit at the barricade.` },
'item.kit2': { name: 'KITS ×2', card: `+${PICKUPS.eventItems['item.kit2'].kits} KITS FOR THE HOLD`,
line: `A purple lane on a Horde level's run: +${PICKUPS.eventItems['item.kit2'].kits} repair kits at the barricade.` },

'weapon.shotgun': { name: 'SHOTGUN', card: `${W.shotgun.duration}${NB}S WIDE BLAST, PUMPS GATES`,
line: `${W.shotgun.duration} s. ${W.shotgun.pellets} pellets in a ±${W.shotgun.fanDeg}° fan to ${W.shotgun.range} m; every pellet is a gate hit.` },
'weapon.minigun': { name: 'MINIGUN', card: `${W.minigun.duration}${NB}S, ${numTxt(W.minigun.rateMult)}× FIRE RATE`,
line: `${W.minigun.duration} s. ${numTxt(W.minigun.rateMult)}× fire rate in a tight ±${W.minigun.spreadDeg}° stream after a short spin-up.` },
'weapon.rocket': { name: 'ROCKETS', card: `${W.rocket.duration}${NB}S, BLASTS WHOLE GROUPS`,
line: `${W.rocket.duration} s. A rocket every ${numTxt(W.rocket.every)} s; its ${numTxt(W.rocket.splash)} m blast hits a whole group, and a gate ${W.rocket.gateHits} times.` },
'weapon.railgun': { name: 'RAILGUN', card: `${W.railgun.duration}${NB}S, BOLTS PIERCE THE ROAD`,
line: `${W.railgun.duration} s. A bolt every ${numTxt(W.railgun.every)} s down the whole road pierces every zombie in its ${numTxt(2 * W.railgun.halfWidth)} m path.` },
'weapon.laser': { name: 'LASER', card: `${W.laser.duration}${NB}S, BEAMS PIERCE EVERY ZOMBIE`,
line: `${W.laser.duration} s. One beam per ${W.laser.perBeam} shooters (${W.laser.minBeams}–${W.laser.maxBeams}); each pierces every zombie in its line.` },

'gear.armor': { name: 'ARMOR', card: 'EACH PLATE STOPS A BITE',
line: `Plates = your squad, up to ${G.armor.platesCap} (the blue counter). A plate stops a bite or a spit; a brute swing takes one per soldier it would kill (up to ${G.armor.costBrute}). Boss attacks go through.` },
'gear.magnet': { name: 'MAGNET', card: 'COINS FLY TO YOU ALL LEVEL',
line: `Coins fly to you from ${numTxt(G.magnet.radius)} m instead of ${numTxt(G.magnet.baseRadius)} m for the rest of the level.` },
'gear.chip': { name: 'FIRE-RATE CHIP', card: `+${pctOf(G.chip.rateBonus)}${NB}% FIRE RATE FOR ${G.chip.duration}${NB}S`,
line: `+${pctOf(G.chip.rateBonus)} % fire rate for ${G.chip.duration} s (cyan tracers).` },
'gear.booster': { name: 'DAMAGE BOOST', card: `+${pctOf(G.booster.dmgBonus)}${NB}% DAMAGE FOR ${G.booster.duration}${NB}S`,
line: `+${pctOf(G.booster.dmgBonus)} % damage for ${G.booster.duration} s (orange numbers; gate hits stay the same).` },

'troop.sniper': { name: 'SNIPER', card: 'SHOOTS THE TOUGHEST ZOMBIE',
line: `Rides a crate on your left flank: every ${numTxt(T.sniper.every)} s a ${T.sniper.dmg}× shot at the toughest zombie in sight. Bosses take half.` },
'troop.medic': { name: 'MEDIC', card: `+${pctOf(T.medic.pct)}${NB}% SOLDIERS EVERY ${numTxt(T.medic.every)}${NB}S (UP TO +${T.medic.capPerLevel})`,
line: `Every ${numTxt(T.medic.every)} s, +${pctOf(T.medic.pct)} % soldiers (at least ${T.medic.min}) while your squad is below the level's par; up to +${T.medic.capPerLevel} per level.` },
'troop.flamer': { name: 'FLAMETHROWER', card: 'BURNS ZOMBIES AHEAD (NEVER YOU)',
line: `Burns a ${T.flamer.coneDeg}° cone ${T.flamer.range} m ahead; burning zombies take +${pctOf(T.flamer.burnBonus)} % bullet damage. The fire never hurts your squad.` },
'troop.drone': { name: 'DRONE', card: 'AN EXTRA GUN ABOVE YOUR SQUAD',
line: `${T.drone.rate} shots a second from above, runners first. It never shoots gates.` },
'troop.apc': { name: 'APC', card: 'SOAKS BITES, CRUSHES CRAWLERS',
line: `Drives ${numTxt(T.apc.ahead)} m ahead and soaks ${T.apc.poolBase} + ${T.apc.poolPerLevel}×level bites; it crushes the crawlers it touches and explodes when used up.` },

'zombie.walker': { name: 'WALKER', line: `Walks straight down the road. A touch kills ${Z.walker.bite} soldier; a walker that misses your squad does nothing.` },

'zombie.runner': { name: 'RUNNER', line: `${numTxt(Z.runner.speed)} m/s (a walker: ${numTxt(Z.walker.speed)} m/s), zig-zags and re-aims at you; screeches at ${-Z.runner.screechZ} m. Shoot runners first.` },
'zombie.crawler': { name: 'CRAWLER', line: `Packs of ${Z.crawler.pack[0]}–${Z.crawler.pack[1]}; under your bullets until ${-Z.crawler.hittableZ} m, then lunges the last ${numTxt(Z.crawler.lunge.dist)} m.` },
'zombie.brute': { name: 'BRUTE', line: `${numTxt(Z.brute.baseHp / Z.walker.baseHp)}× a walker's HP. A mark on the road warns of his swing; a swing every ${numTxt(bruteSwing.cooldown)} s kills ${bruteKills}. Focus fire.` },
'zombie.spitter': { name: 'SPITTER', line: `Stops ${-Z.spitter.hold.z} m out and spits every ${numTxt(Z.spitter.spit.every)} s. A green circle marks where it lands — steer out. Kills ${spitKills}.` },

'boss.hulk': { name: BOSS_ARCH.hulk.name, line: `Slam: ${slamOf(hulk0)}. At ${P2_PCT} % HP he charges down a red stripe; at ${P3_PCT} % he slams every ${numTxt(phaseInterval('hulk', 2))} s.` },
'boss.spitterQueen': { name: BOSS_ARCH.spitterQueen.name,
line: `Spits 3 acid globs every ${numTxt(phaseInterval('spitterQueen', 0))} s — green circles show where. At ${P2_PCT} %: acid rain. At ${P3_PCT} %: crawlers and faster spit.` },
'boss.juggernaut': { name: BOSS_ARCH.juggernaut.name,
line: `Armored. Stomps every ${numTxt(phaseInterval('juggernaut', 0))} s, killing ${killsTxt(BOSS_ARCH.juggernaut.phases[0])} — no dodging it: a stored weapon fired at him ends the fight sooner. At ${P2_PCT} %: lane charges and a thrown car. At ${P3_PCT} %: armor off.` },
'boss.colossus': { name: BOSS_ARCH.colossus.name,
line: `${(BOSS_ARCH.colossus.cycle || []).map((k) => (ATTACK_WORD[k] || k).toLowerCase()).join(' → ').replace(/^./, (c) => c.toUpperCase())}, one every ${numTxt(phaseInterval('colossus', 0))} s. At ${P2_PCT} % a shield goes up — ${BOSS_ARCH.colossus.shieldHits} hits break it. At ${P3_PCT} %: an attack every ${numTxt(phaseInterval('colossus', 2))} s.` },
'boss.hulkTwins': { name: BOSS_ARCH.hulkTwins.name, line: `Two Hulks at ${pctOf(BOSS_ARCH.hulkTwins.hpSplit)} % HP each, one HP bar; the fight ends when both fall.` },
'boss.colossusPrime': { name: BOSS_ARCH.colossusPrime.name, line: `A Colossus whose shield takes ${BOSS_ARCH.colossusPrime.shieldHits} hits.` },
'boss.valve': { name: 'ENRAGE', line: `The clock beside the boss bar counts down: after ${BOSSES.valve.campaign.after} s of fight (${BOSSES.valve.campaign.afterMilestone} s on a finale; slow bosses may wait a bit longer) the boss walks in and eats more soldiers every second. Endless: ${BOSSES.valve.after} s, ${BOSSES.valve.perSec} a second.` },
'mode.hard': { name: 'HARD', line: `Opens after level ${HARD.unlock}: play a level from ${HARD.from} with up to ${HARD.mods.length} modifiers for more coins and a skull mark; all of them and ★★★ earn a gold IRON skull.` },

'hud.progress': { name: 'ROAD BAR', line: 'The road to the boss (the skull). Each gold diamond is a special ahead — a crate or a purple gate.' },
'hud.bossbar': { name: 'BOSS BAR', line: `Ticks at ${P2_PCT} % and ${P3_PCT} % mark new phases: the bar turns orange, then pulses red in phase 3.` },
'hud.stars': { name: 'STARS', line: `★ beat the boss · ★★ ${pctOf(STARS.two)} % of the level's target squad survive · ★★★ ${pctOf(starThree(1))}–${pctOf(STARS.three)} % (it rises to L10). The results name the numbers.` },
'hud.fire': { name: 'FIRE BUTTON', line: 'Shows the next stored weapon (×2 = two stored); its ring drains while one fires.' },
'hud.shield': { name: 'BLUE COUNTER', line: 'Armor plates left, beside your squad count.' },
'hud.pills': { name: 'TIMERS', line: `The running weapon and boosts; they blink in their last ${JUICE.powerup.pillBlinkLast} s.` },
},
};







const LEVEL_NAME = n => `LEVEL ${n}`;
export const STRINGS = deepFreeze({
...textOf('strings'),

noWebGL2: 'This browser cannot run 3D graphics (WebGL 2). Try Chrome or Safari.',
noImportMap: 'This browser cannot load the game (no import maps).',
volatileSave: "Progress won't be saved in this browser",
reloadingGfx: 'Reloading graphics…',

game: 'GATE RUSH',
boot: { logo: 'GATE RUSH', text: 'Building the apocalypse…',


steps: ['Building the apocalypse…', 'Painting the road…', 'Raising the dead…', 'Tuning the sirens…', 'Rallying the squad…', 'Warming up the guns…', 'Polishing the medals…'] },
title: { play: 'PLAY', shop: 'SHOP', levels: 'LEVELS', endless: 'ENDLESS',


caption: (level, stars, need3) => LEVEL_NAME(level)
+ (stars > 0 ? ` · Best ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` : '')
+ (stars < 3 && need3 > 0 ? (stars > 0 ? ` · ★★★ at ${need3}` : ` · ★★★ at ${need3} survivors`) : ''),
version: v => `v${v}` },
hud: { level: LEVEL_NAME, endless: 'ENDLESS', shield: n => `${n}`, infinity: '∞', seconds: s => `${s}s` },
pause: { title: 'PAUSED', resume: 'RESUME', restart: 'RESTART', settings: 'SETTINGS', quit: 'QUIT',



controlsKeys: fs => '← → / A D STEER · SPACE FIRE · ESC / P PAUSE · M MUTE' + (fs ? ' · F FULLSCREEN' : ''),
controlsTouch: 'DRAG TO STEER · TAP FIRE TO USE A STORED WEAPON',

controlsKeysHold: fs => '← → / A D SWEEP · R REPAIR · SPACE FIRE · ESC / P PAUSE · M MUTE' + (fs ? ' · F FULLSCREEN' : ''),
controlsTouchHold: 'DRAG TO SWEEP YOUR FIRE · TAP REPAIR TO PATCH THE WALL · TAP FIRE TO USE A STORED WEAPON' },
settings: { title: 'SETTINGS', sound: 'Sound', music: 'Music', haptics: 'Haptics', quality: 'Quality',
qualityOptions: { auto: 'Auto', low: 'Low', med: 'Med', high: 'High' },
reducedMotion: 'Reduced motion', hcGates: 'High-contrast gates', largeText: 'Large text',
sensitivity: 'Drag sensitivity', sensitivityOptions: { '0.75': '0.75', '1': '1', '1.3': '1.3' },


fullscreen: 'Fullscreen',



qualityNote: 'Auto adapts to your device and is fastest on a slow one. High looks best; switching can pause a few seconds.',
resetSave: 'RESET SAVE', confirmReset: 'TAP AGAIN TO CONFIRM', back: 'BACK' },

shop: { title: 'SHOP', buy: 'BUY', max: 'MAX', back: 'BACK',
available: 'upgrade available',
delta: (name, from, to) => `${name} ${from} → ${to}`,

estimate: runs => (runs <= 1 ? '~1 run away' : `~${runs} runs away`),


note: inc => `1 run = your last level's pay (+${inc})`,
maxed: 'Fully upgraded',

then: cost => `then ${cost}`,
rank: (n, max) => `${n}/${max}` },


levels: { title: 'LEVELS', endless: 'ENDLESS', locked: 'Locked', finale: 'District finale', back: 'BACK', tile: n => `${n}`,
legend: 'DISTRICT FINALE · TOUGHER BOSS' },





complete: { title: n => `${LEVEL_NAME(n)} CLEAR`, coins: n => `Earned +${n}`,
breakdown: { kills: 'Kills', gates: 'Gates', piles: 'Pickups', boss: 'Boss', bonus: 'Bonus', survivors: 'Survivors' },
breakdownLine: (label, n) => `${label} +${n}`,
goal: (k, n) => `${'★'.repeat(k)} at ${n}`,
best: n => `Best ${n}`, survivors: n => `${n} ${n === 1 ? 'survivor' : 'survivors'}`,
newBest: 'NEW BEST!',
next: 'NEXT', replay: 'REPLAY', shop: 'SHOP' },


gameover: { title: 'SQUAD LOST', level: LEVEL_NAME, info: (pct, kept) => `Reached ${pct} % · ${KEEP_WORD} kept +${kept}`,
idle: (pct) => `Reached ${pct} % · No input: 0 coins`,
retry: 'RETRY', shop: 'SHOP', home: 'HOME',
retryNote: 'New road each retry' },
endless: { title: 'RUN OVER', distance: m => `Distance ${m} m`, score: s => `Score ${s}`, best: b => `Best ${b}`, coins: c => `Earned +${c}`,
newBest: 'NEW BEST!', retry: 'RETRY', home: 'HOME' },





boss: { label: 'BOSS', finale: 'DISTRICT FINALE', phase: n => `PHASE ${n}`, squad: n => `${n} ${n === 1 ? 'SOLDIER' : 'SOLDIERS'}`,
tagline: BOSS_TAGLINES },



district: { kicker: n => `NEW DISTRICT ${n}`, endless: 'ENDLESS RUN', tag: (name, k, n) => `${name} · ${k}/${n}`, finale: name => `${name} · FINALE` },

codex: CODEX_STRINGS,
errors: { loadError: 'Load error', fatal: 'Something broke. Reload to continue.', generic: 'Something went wrong',
listener: name => `Listener error in ${name}`, reload: 'RELOAD', contextLost: 'Reloading graphics…',

gpuGone: 'Graphics stopped working. Your coins and levels are saved — reload to continue.' },
update: { ready: 'Update — tap to reload', aria: 'Update ready. Reload to update the game' },
aria: { pause: 'Pause', settings: 'Settings', fullscreen: 'Fullscreen', back: 'Back', close: 'Close', star: 'Star', coins: 'Coins', home: 'Home', level: n => `Level ${n}`,
guide: 'Field guide', guideNew: 'Field guide, new entries', finale: 'District finale' },



fire: { label: 'FIRE', badge: n => `×${n}`, aria: name => `Fire ${name}`, ariaBusy: name => `${name} firing`,
empty: 'EMPTY', ariaEmpty: 'No weapon stored', key: 'SPACE' },
common: { back: 'BACK', ok: 'OK', coins: 'coins', star: '★', starEmpty: '☆', separator: ' · ', plus: n => `+${n}`, minus: n => `−${n}`, times: n => `x${n}` },
});
