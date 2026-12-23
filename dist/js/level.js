/* Gate Rush 1.7.2 (c) 2026 mrvk64. All rights reserved. */



















import { Rng, clamp, lerpExp, warnOnce, roundDesign, shopComp } from './util.js';
import {
WORLD, SQUAD, ZOMBIES, LEAK_MODEL, LEAK_BANDS, BOSSES, LEVELS, ECONOMY, SCORE,
QUALITY_TIERS, RENDER, JUICE, HINTS, GATE_RULES, PICKUPS, WAVE_PATTERNS, STRINGS, FIRE,
DISTRICT_RULES, districtForLevel, districtForChunk, bossIdOf, isFinale, bossUnderT, enrageExtra, expectedRanksOf,
starNeed,
CODEX,
LEVEL_TYPES, HORDE_GEN, levelTypeOf, starThreeOf,
HARD, hardPay, hardHp,
} from './data.js';
import { generateLevel, levelGenerator, generateChunk, solveWaveHp, gateDefaults, endlessGateGuard, eventWorstCase, leakCalib, endlessPressure, endlessParams, endlessDesignMult, endlessHpCap, endlessPoolReserve, profileExpOf, shopOf } from './levelgen.js';






const RNG_FX_OFFSET = 7;

const RNG_SHOT_OFFSET = 13;

const SLOT_MASK = 0xFFF;

const GATE_SLOTS = 16;
const EVENT_SLOTS = 16;

const ENDLESS_SEED_MASK = 0xFFFF;


const RUNUP_SPREAD = WAVE_PATTERNS.horde.box[1];

const RUNUP_FOG_LERP_S = 1;


const GAMEOVER_RESULTS_MS = RENDER.gameOver.seconds * 1000;



const IDLE_PLUS_VALUE = 17;
const IDLE_NEVER_STEP = 9999;

const PENDING_PARTS = 16;

const PENDING_GATES = 8;

const COIN_BUCKETS = ['kills', 'gates', 'piles', 'boss', 'bonus'];


const LOST_BLOCKED_SOURCES = ['gate', 'max', 'crate', 'pile', 'duplicate', 'refund'];



const SCRIPT_CACHE_MAX = LEVELS.count + 10;

const PREFETCH_IDLE_TIMEOUT_MS = 1000;
const PREFETCH_FALLBACK_MS = 50;



const PREFETCH_MIN_LEFT_MS = 6;
const PREFETCH_SLICE_MS = 8;



const START_SLICE_MS = 8;


const MODE_OF = Object.freeze({ horde: 'hold', chase: 'chase', escort: 'escort' });

const PREP_OF = Object.freeze({ horde: ['crowd', 'hold'], chase: ['crowd', 'chase'], escort: ['escort'] });

const PREP_ALL = Object.freeze(['crowd', 'hold', 'chase', 'escort']);

const MODE_ASSIST_STEPS = 3;

const REQ_PREP_TRIES = 3;

const STANDARD_TYPE = levelTypeOf(1);

const DEBUG_SKIP_M = 20;

const SLICE_HEADROOM_MS = 1.5;

const SLICE_JOB_SHARE = 0.3;



const BOSS_WARM_LEAD_M = 45;


function freezeScript(o) {
if (o === null || typeof o !== 'object' || Object.isFrozen(o)) return o;
Object.freeze(o);
const keys = Object.keys(o);
for (let i = 0; i < keys.length; i++) freezeScript(o[keys[i]]);
return o;
}


function perfNow() {
return (typeof performance !== 'undefined' && performance && typeof performance.now === 'function') ? performance.now() : Date.now();
}



function endlessEquivalentLevel(difficulty) { return LEVELS.endlessUnlock + difficulty; }


function nearestLane(ev, x) {
const lanes = ev.lanes;
let best = 0, bestD = Infinity;
for (let l = 0; l < lanes.length; l++) {
const d = lanes[l] ? Math.abs(lanes[l].x - x) : Infinity;
if (d < bestD) { bestD = d; best = l; }
}
return best;
}






const P_START = { level: 0, seed: 0, endless: false, script: null, district: '', typeKey: '', base: '', night: false, finale: '', eTarget: 0, stat: null, cause: '', firstMeet: false, retypeReward: false, assistK: 0 };

const P_DISTRICT = { id: '', name: '', index: 0, label: '', accent: 0, seconds: -0, reason: '', banner: false, first: false, step: 0, steps: 0, modeKey: '', modeName: '', modeColor: 0 };
const P_PROGRESS = { distance: -0, length: -0, fraction: -0 };
const P_RUNUP = { secondsToBoss: -0 };
const P_COMPLETE = { level: 0, stars: 0, survivors: 0, eBoss: 0, coins: 0, breakdown: null, typeKey: '', base: '', night: false, finale: '', eTarget: 0, metric: 0, stat: null, cause: '', firstMeet: false, retypeReward: false, assistK: 0, hard: null };
const P_FAILED = { level: 0, fraction: -0, coinsKept: -0, typeKey: '', base: '', night: false, finale: '', eTarget: 0, stat: null, cause: '', firstMeet: false, retypeReward: false, assistK: 0, counted: false, idle: false, hard: null };


const P_BEGIN = { threat: 1.5, assistK: 0, firstMeet: false, seed: 0, runDecisions: 0, event: null };
const STAT = { holdActions: 0, holdSurgeWindows: 0, eased: [false, false, false], staggers: 0, lineHeld: false, kits: 0, kills: 0, total: 0, surgesCleared: 0,
presses: 0, score: 0, bonus: 0 };
const P_CHUNK = { index: 0, difficulty: -0 };
const P_END = { distance: -0, score: 0, best: 0, coins: 0, chunks: 0, newBest: false };



const P_HINT = { id: '', text: '', hold: -0, until: null, priority: false, event: -1 };
const P_RELEASE = { key: null };
const P_CODEX = { id: '' };
const HOLD = { hold: -0, until: null, priority: false, event: -1 };
const P_COINS = { total: -0, runTotal: -0, delta: -0, source: '' };
const P_BONUS = { amount: -0, x: -0, y: -0, z: -0, source: 'bonus' };
const P_HISTO = { key: '', value: 0 };

const GUARD_OPTS = { guardEventId: 0, guardLane: 0, lunge: false };


const IDLE_GATE_EVENT = {
layout: 'pair',
lanes: [
{ op: '+', value: IDLE_PLUS_VALUE, cap: Math.max(GATE_RULES.plus.capMin, GATE_RULES.plus.capMult * IDLE_PLUS_VALUE) },
{ op: 'x', value: GATE_RULES.mult.base, cap: GATE_RULES.mult.cap, step: IDLE_NEVER_STEP },
],
decorative: true,
};


const RESET_ORDER = ['fx', 'weapons', 'zombies', 'crowd', 'hold', 'chase', 'escort', 'boss', 'gates', 'pickups', 'troops', 'squad'];

const TYPES = ZOMBIES.common.types;

const HOLD_TYPES = { gates: true, wave: true, crate: true, coins: true };



const LESSON_OF = Object.freeze({ slam: 'dodge.slam', charge: 'dodge.charge', lane: 'dodge.charge', car: 'dodge.car',
spit3: 'dodge.acid', rain: 'dodge.acid', stomp: 'boss.stomp' });

const PHASE_HINT = Object.freeze({
hulk: [null, null, 'boss.hulk.2', 'boss.hulk.3'], spitterQueen: [null, null, 'boss.spitterQueen.2', 'boss.spitterQueen.3'],
juggernaut: [null, null, 'boss.juggernaut.2', 'boss.juggernaut.3'], colossus: [null, null, 'boss.colossus.2', 'boss.colossus.3'],
});

const SEEN_KEY = (() => {
const o = {};
for (let s = 0; s < CODEX.sections.length; s++) for (const id of CODEX.sections[s].ids) o[id] = 'seen:' + id;
return Object.freeze(o);
})();
const CARD_OK = Object.freeze(CODEX.cards.reduce((o, id) => { o[id] = true; return o; }, {}));

const GATE_CODEX = Object.freeze({ '+': 'gate.plus', '-': 'gate.minus', x: 'gate.mult', '/': 'gate.div', item: 'gate.item', max: 'gate.toll' });
const ZOMBIE_CODEX = TYPES.map((t) => 'zombie.' + t);
const RELEASE_CRATE = 'crate';

const GATE_LESSONS = Object.freeze({ red: true, single: true });






function bandMidFor(level) {
for (let i = 0; i < LEAK_BANDS.length; i++) {
const b = LEAK_BANDS[i];
if (level >= b.L[0] && level <= b.L[1]) return (b.band[0] + b.band[1]) / 2;
}
const last = LEAK_BANDS[LEAK_BANDS.length - 1];
return (last.band[0] + last.band[1]) / 2;
}


function meanOwnSpeed(units) {
let n = 0, sum = 0;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const c = units[t] | 0;
if (c > 0) { n += c; sum += c * ZOMBIES[t].speed; }
}
return n > 0 ? sum / n : 0;
}


function unitCount(units) {
let n = 0;
for (let i = 0; i < TYPES.length; i++) n += units[TYPES[i]] | 0;
return n;
}


function hzOf(hpByType, units) {
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
if ((units[t] | 0) > 0 && hpByType[t] > 0) return hpByType[t] / ZOMBIES[t].baseHp;
}
return 1;
}


function scaleHp(hp, mult) {
if (mult === 1) return hp;
const out = {};
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
if (hp[t] !== undefined) out[t] = Math.max(LEAK_MODEL.minHp, Math.round(hp[t] * mult));
}
return out;
}


function endlessE(difficulty) {
const e = LEVELS.endless.e;
return Math.min(e.cap, e.base * Math.pow(e.growth, difficulty));
}





function endlessBand(difficulty, bandMid) {
const e = LEVELS.endless;
const per = e.bandPerD > 0 ? e.bandPerD : 0;
const cap = e.bandMax > 0 ? e.bandMax : bandMid;
return Math.max(bandMid, Math.min(cap, bandMid + per * difficulty));
}


function endlessSpeed(difficulty) {
const s = LEVELS.endless.speed;
return Math.min(s.cap, s.base + s.per * difficulty);
}


function archetypePhases(name) {
let a = BOSSES.archetypes[name];
let depth = 0;
while (a && !a.phases && a.base && depth < 8) { a = BOSSES.archetypes[a.base]; depth++; }
return a && a.phases ? a.phases : null;
}


function unionMinionUnits(phases) {
const union = {};
if (phases) {
for (let p = 0; p < phases.length; p++) {
const acts = phases[p].onEnter;
if (!acts) continue;
for (let a = 0; a < acts.length; a++) {
const spawn = acts[a].spawn;
if (!spawn) continue;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const n = spawn[t] | 0;
if (n > 0) union[t] = (union[t] | 0) + n;
}
}
}
}
union.walker = (union.walker | 0) + BOSSES.minionBurst.count;
return union;
}





function pressurePhases(phases, k) {
if (!phases) return phases;
const scale = (a) => {
const o = {};
for (const key in a) o[key] = a[key];
if (a.kills > 0) o.kills = Math.max(1, Math.round(a.kills * k));
if (a.killsPct > 0) o.killsPct = a.killsPct * k;
if (a.min > 0) o.min = Math.max(1, Math.round(a.min * k));
return o;
};
const out = [];
for (let p = 0; p < phases.length; p++) {
const ph = scale(phases[p]);
if (phases[p].onEnter) {
ph.onEnter = [];
for (let a = 0; a < phases[p].onEnter.length; a++) ph.onEnter.push(phases[p].onEnter[a].attack ? scale(phases[p].onEnter[a]) : phases[p].onEnter[a]);
}
out.push(ph);
}
return out;
}


function roundBossHp(hp) { return Math.round(hp / BOSSES.hpRound) * BOSSES.hpRound; }


function newRunStats(level, seed, endless, script, replay) {



const r = {
level, seed, endless, phase: 'run',
distance: 0.5, length: script.length, roadSpeedBase: script.roadSpeed, elapsed: 0.5,
coins: 0.5, breakdown: { kills: 0.5, gates: 0.5, piles: 0.5, boss: 0.5, bonus: 0.5 },
kills: 0, killsByType: { walker: 0, runner: 0, crawler: 0, brute: 0, spitter: 0 },
gatesPassed: 0, gatesMaxed: 0, gatesFlipped: 0, peakSquad: 0, soldiersLost: 0,
lostToRed: 0, bossStartTime: -0.5, bossSeconds: 0.5, survivors: 0, stars: 0, score: 0.5, replay, waveHz: 0.5, chunks: 1,
hitsPerGate: [], finalVsBase: [], lostPerWave: [], hintsShown: [],

killCoins: 0.5,
miniBossKills: 0,
streakMult: 0.5,
streakSeconds: 0.5,
countAtBoss: 0,
bossHpScale: 0.5,
assist: 0,
assistK: 0,
kits: 0,
rubberEvents: 0,
redCapped: 0,
bossTtkBand: 0,
eBoss: script.eBoss,
newBest: false,
};
r.distance = 0; r.elapsed = 0; r.coins = 0;
const b = r.breakdown; b.kills = 0; b.gates = 0; b.piles = 0; b.boss = 0; b.bonus = 0;
r.bossStartTime = -1; r.bossSeconds = 0; r.score = 0; r.waveHz = 1;
r.killCoins = 0; r.streakMult = 1; r.streakSeconds = 0; r.bossHpScale = 1;
return r;
}


function newEndlessScript(seed) {
return {
id: 0, name: STRINGS.hud.endless, seed,
length: LEVELS.endless.chunk,
roadSpeed: endlessSpeed(1), eBoss: endlessE(1),
expected: [], events: [],
};
}





export class LevelRunner {
constructor(ctx) {
this.ctx = ctx;


this._level = 0;
this._seed = 0;
this._endless = false;
this._script = null;
this._phase = 'idle';
this._finished = false;
this._finishing = false;


this._committed = false;
this._committing = false;
this._resultData = null;




this._theatreMs = 0.5; this._theatreMs = 0;

this._scriptCache = new Map();
this._prefetchQueue = [];
this._prefetchPending = false;
this._lastGenMs = 0.5; this._lastGenMs = 0;
this._genWarmPending = false;


this._reqOn = false;
this._reqKey = '';
this._reqLevel = 0;
this._reqSeed = 0;
this._reqState = '';
this._reqTries = 0;
this._reqHandle = 0;
this._reqRaf = false;
this._reqTick = () => this._runRequest();

this._bossWarmAt = -0.5; this._bossWarmAt = -1;
this._bossWarmEv = null;

this._failStreak = new Map();

this._assistStreak = new Map();
this._assistSoldiers = 0;

this._hardSet = 0;
this._hardPay = 1.5;
this._hardNew = false;
ctx.hard = { on: false, mask: 0, fuseS: 0 };
for (const k in HARD.bit) ctx.hard[k] = 1.5;

this._type = STANDARD_TYPE;
this._applyHard(0);
this._mode = null;
this._modeOn = false;
this._cause = '';
this._firstMeet = false;
this._retype = false;
this._assistK = 0;
this._reqType = STANDARD_TYPE;
this._reqParts = null;

this.activity = { decisions: 0, eventsReached: 0 };

this._fires = 0;
this._actM0 = 0.5; this._actM0 = 0;
this._pExp = 0.5; this._pExp = 1; this._pExpLevel = -1;
this._actEv = -1;
this._actTravel = 0.5; this._actTravel = 0;
this._actPrevX = 0.5; this._actPrevX = 0;
this._actLane = -1;
this._actMoved = false;
this._actDone = false;


this._cursor = 0;
this._roadTarget = 0.5; this._roadTarget = WORLD.idleRoadSpeed;
this._progressAcc = 0.5; this._progressAcc = 0;
this._finishAt = 0.5; this._finishAt = 0;
this._bossAt = 0;
this._bossReached = false;
this._bandMid = bandMidFor(1);
this._pendingEvent = null;


this._runupActive = false;
this._runupBursts = 0;
this._runupIndex = 0;
this._runupTimer = 0;
this._runupGap = 0;
this._runupUnits = null;
this._runupWave = null;
this._runupHp = null;


this._waveHz = 0.5; this._waveHz = 1;
this._lossHint = null;
this._waveCount = 0;
this._lossesThisWave = 0;




this._spawningEv = null;
this._spawnTaught = false;


this._lesserEv = -1;



this._crateHintUp = false;
this._gateEv = new Float64Array(GATE_SLOTS).fill(-1);
this._bossArch = '';
this._zSeenRun = new Uint8Array(TYPES.length);
this._runCards = [];


this._difficulty = 1;
this._chunkEnd = 0;
this._aheadGates = new Array(PENDING_GATES).fill(null);
this._aheadCount = 0;




this._holdOn = false;
this._holdShiftM = 0.5; this._holdShiftM = 0;
this._hpCap = endlessHpCap(1, 1, {});
this._poolReserve = endlessPoolReserve({});



this._district = districtForLevel(1);
this._lastRunKey = 0;
this._lastGatesAt = -0.5; this._lastGatesAt = -1e9;


this._idleDist = 0.5; this._idleDist = 0;
this._idleNextGate = 0;


this._partAt = new Float64Array(PENDING_PARTS);
this._partWave = new Array(PENDING_PARTS).fill(null);
this._partHp = new Array(PENDING_PARTS).fill(null);
this._partCount = 0;


this._coinRaw = new Float64Array(COIN_BUCKETS.length);
this._coinPaid = new Float64Array(COIN_BUCKETS.length);


this._roadTweenT = -0.5; this._roadTweenT = -1;
this._roadTweenDur = 0.5; this._roadTweenDur = 1;
this._roadTweenFrom = 0.5; this._roadTweenFrom = 0;
this._roadTweenTo = 0.5; this._roadTweenTo = 0;


this._deathDistance = -1;

this._lastDistance = -0.5; this._lastDistance = -1;


this._evIds = new Int32Array(EVENT_SLOTS).fill(-1);
this._evScript = new Array(EVENT_SLOTS).fill(null);
this._gateIds = new Int32Array(GATE_SLOTS).fill(-1);
this._gateLane = new Array(GATE_SLOTS).fill(null);
this._gateHits = new Float64Array(GATE_SLOTS);

this._offs = [];
}






init() {
const ev = this.ctx.events;
const offs = this._offs;
offs.push(ev.on('coin:pickup', (p) => this._onCoinPickup(p)));
offs.push(ev.on('zombie:die', (p) => this._onZombieDie(p)));
offs.push(ev.on('gate:event', (p) => this._onGateEvent(p)));
offs.push(ev.on('gate:spawn', (p) => this._onGateSpawn(p)));
offs.push(ev.on('gate:hit', (p) => this._onGateHit(p)));
offs.push(ev.on('gate:max', (p) => this._onGateMax(p)));
offs.push(ev.on('gate:flip', (p) => this._onGateFlip(p)));
offs.push(ev.on('gate:pass', (p) => this._onGatePass(p)));
offs.push(ev.on('gate:miss', (p) => this._onGateMiss(p)));
offs.push(ev.on('gate:commit', () => this._onGateCommit()));
offs.push(ev.on('crowd:kills', (p) => this._onCrowdKills(p)));
offs.push(ev.on('item:grant', (p) => this._onItemGrant(p)));
offs.push(ev.on('boss:fight', (p) => this._onBossFight(p)));
offs.push(ev.on('boss:attack', (p) => this._onBossAttack(p)));
offs.push(ev.on('item:pickup', (p) => this._onItemPickup(p)));
offs.push(ev.on('weapon:stored', () => this._onWeaponStored()));



offs.push(ev.on('weapon:start', (p) => this._onWeaponStart(p)));
offs.push(ev.on('crate:open', () => { this._crateHintUp = false; this._release(RELEASE_CRATE); }));



offs.push(ev.on('weapon:end', (p) => { if (p && typeof p.id === 'string') this._release(p.id); }));
offs.push(ev.on('boss:phase', (p) => this._onBossPhase(p)));
offs.push(ev.on('zombie:telegraph', (p) => this._onZombieTelegraph(p)));
offs.push(ev.on('zombie:spawn', (p) => this._onZombieSpawn(p)));
offs.push(ev.on('gate:step', (p) => this._onGateStep(p)));
offs.push(ev.on('armor:change', (p) => { if (p && p.plates > 0) this._codexSeen('hud.shield', false); }));
offs.push(ev.on('gear:start', (p) => { if (p && Number.isFinite(p.duration)) this._codexSeen('hud.pills', false); }));
offs.push(ev.on('boss:dead', (p) => this._onBossDead(p)));
offs.push(ev.on('squad:loss', (p) => this._onSquadLoss(p)));
offs.push(ev.on('squad:dead', (p) => this._onSquadDead(p)));
offs.push(ev.on('squad:count', (p) => this._onSquadCount(p)));
offs.push(ev.on('state:change', (p) => this._onStateChange(p)));

if (!this.ctx.run) {
this.ctx.run = newRunStats(0, 0, false, { length: 0, roadSpeed: WORLD.idleRoadSpeed, eBoss: 0 }, false);
this.ctx.run.phase = 'idle';
}
this._phase = 'idle';
this._genWarmPending = true;
return this;
}


get initSteps() { return this._genWarmPending ? 1 : 0; }








initStep() {
if (!this._genWarmPending) return 0;
this._genWarmPending = false;
let L = 2;
while (LEVELS.authored[L] && L < LEVELS.count) L++;
try {
levelGenerator(L, LEVELS.seedBase + L).step();
} catch (err) {
warnOnce('level.warmup', 'level generator warm-up failed: ' + (err && err.message ? err.message : err));
}
return 0;
}


reset() {
this._setPhase('idle');
this._finished = false;
this._cursor = 0;
this._progressAcc = 0;
this._finishAt = 0;
this._bossReached = false;
this._pendingEvent = null;
this._runupActive = false;
this._runupIndex = 0;
this._runupTimer = 0;
this._lossHint = null;
this._waveCount = 0;
this._lossesThisWave = 0;
this._idleDist = 0;
this._idleNextGate = 0;
this._clearGateTables();
this._clearRunState();
}


_clearRunState() {
for (let i = 0; i < PENDING_GATES; i++) this._aheadGates[i] = null;
this._aheadCount = 0;
for (let i = 0; i < PENDING_PARTS; i++) { this._partWave[i] = null; this._partHp[i] = null; }
this._partCount = 0;
this._coinRaw.fill(0);
this._coinPaid.fill(0);
this._roadTweenT = -1;
this._deathDistance = -1;
this._lastDistance = -1;
this._holdOn = false;
this._holdShiftM = 0;
}





_onDistanceJump() {
const ctx = this.ctx;
if (ctx.zombies) ctx.zombies.killAll('cleanup');
if (ctx.gates && typeof ctx.gates.reset === 'function') ctx.gates.reset();
if (ctx.pickups && typeof ctx.pickups.reset === 'function') ctx.pickups.reset();
this._clearGateTables();
for (let i = 0; i < PENDING_PARTS; i++) { this._partWave[i] = null; this._partHp[i] = null; }
this._partCount = 0;
}


dispose() {
this._cancelRequest();
for (let i = 0; i < this._offs.length; i++) {
const off = this._offs[i];
if (typeof off === 'function') off();
}
this._offs.length = 0;
}





get level() { return this._level; }

get district() { return this._district; }
get endless() { return this._endless; }

get type() { return this._type; }
get firstMeet() { return this._firstMeet; }
get script() { return this._script; }
get phase() { return this._phase; }
get run() { return this.ctx.run; }





expectedSquad(z = 0) {
return this._expectedAt(this.ctx.world.distance - z);
}





waveHz() { return this._waveHz; }







showHint(id, arg, opts) {
if (!id) return false;
const entry = HINTS[id];
if (entry === undefined) { warnOnce('level.hint.' + id, 'unknown hint id ' + id); return false; }


if (!opts && this._spawningEv && this._spawningEv.hint === id) return false;
const save = this.ctx.save;
if (save && save.hintDone(id)) return false;
const run = this.ctx.run;
if (run && run.hintsShown) {
if (run.hintsShown.indexOf(id) !== -1) return false;
run.hintsShown.push(id);
}
P_HINT.id = id;
P_HINT.text = typeof entry === 'function' ? entry(arg) : entry;
P_HINT.hold = opts && opts.hold > 0 ? opts.hold : 0;
P_HINT.until = opts && opts.until !== undefined ? opts.until : null;
P_HINT.priority = !!(opts && opts.priority);
P_HINT.event = opts && opts.event >= 0 ? opts.event : -1;
this.ctx.events.emit('hint:show', P_HINT);
if (this._spawningEv) this._spawnTaught = true;
return true;
}



_release(key) {
if (key === null || key === undefined) return;
P_RELEASE.key = key;
this.ctx.events.emit('hint:release', P_RELEASE);
}



_gateHold(eventId) {
const v = Math.max(1, this.ctx.world.roadSpeed);
HOLD.hold = -WORLD.spawnZ / v;
HOLD.until = eventId >= 0 ? eventId : null;
HOLD.priority = false;
HOLD.event = eventId >= 0 ? eventId : -1;
return HOLD;
}







_codexSeen(id, card) {
const key = SEEN_KEY[id];
const save = this.ctx.save;
if (!key || !save || save.hintDone(key)) return false;
save.markHint(key);
if (!card || !CARD_OK[id] || this._phase === 'idle') return false;
this._runCards.push(id);
P_CODEX.id = id;
this.ctx.events.emit('codex:new', P_CODEX);
return true;
}









start(level, seed) {
this._cancelRequest();
this._dropPrewarm();
this._commitPending();
level = Math.max(1, Math.floor(Number(level) || 1));
const type = this._typeOf(level);
const authored = type.base === 'standard' ? LEVELS.authored[level] : null;
const runSeed = this._seedOf(level, seed);
if (!this._partsReady(type)) warnOnce('level.unprepared', 'level started before level.prepareFor');
const script = authored || this._generatedScript(level, runSeed, type.base);
this._level = level;
this._type = type;
this._endless = false;
this._difficulty = 1;
this._bandMid = bandMidFor(level);
this._beginRun(script, runSeed);
this._applyAssist();
}









requestStart(level, seed) {
const L = Math.max(1, Math.floor(Number(level) || 1));
const s = this._seedOf(L, seed);
const type = this._typeOf(L);
this._cancelRequest();
const key = L + '|' + s + '|' + type.base;
const scripted = this._hasScript(L, key, type);
if (scripted && this._partsReady(type)) { this.start(L, s); return true; }
if (!scripted) this._jobFor(key, L, s, type.base, true);
return this._request(L, s, type, key);
}


requestEndless(seed) {
this._cancelRequest();
if (this._partsReady(STANDARD_TYPE)) { this.startEndless(seed); return true; }
return this._request(0, seed, STANDARD_TYPE, '');
}


_request(L, seed, type, key) {
this._reqOn = true;
this._reqKey = key;
this._reqLevel = L;
this._reqSeed = seed;
this._reqType = type;
this._reqTries = 0;
this._reqState = this.ctx.state ? this.ctx.state.current : '';
const parts = [];
this._reqParts = this._partsReady(type, parts) ? null : Promise.all(parts);
this._scheduleRequest();
return false;
}


_startRequested() {
this._reqOn = false;
if (this._reqLevel > 0) this.start(this._reqLevel, this._reqSeed); else this.startEndless(this._reqSeed);
}


_dropPrewarm() { const u = this.ctx.ui; if (u && u.runReady === false) u.dropPrewarm(); }


_typeOf(L) {
const cfg = this.ctx.config;
return levelTypeOf(L, cfg && cfg.debug && typeof cfg.type === 'string' ? cfg.type : null);
}


_seedOf(L, seed) {
return (seed !== undefined && seed !== null && Number.isFinite(seed)) ? (seed >>> 0) : this._defaultSeed(L);
}


_hasScript(L, key, type) {
return (type.base === 'standard' && !!LEVELS.authored[L]) || this._scriptCache.has(key);
}


_jobFor(key, L, s, base, front) {
let job = null;
for (let i = 0; i < this._prefetchQueue.length; i++) {
if (this._prefetchQueue[i].key === key) { job = this._prefetchQueue[i]; if (front) this._prefetchQueue.splice(i, 1); break; }
}
if (!job) { job = { key, level: L, seed: s, base, gen: null, max: 0, done: false }; if (!front) this._prefetchQueue.push(job); }
if (front) this._prefetchQueue.unshift(job);
return job;
}


_stepJob(job, tag) {
try {
if (!job.gen) job.gen = levelGenerator(job.level, job.seed, job.base);
const ts = perfNow();
const raw = job.gen.step();
const dt = perfNow() - ts;
if (!(job.max >= dt)) job.max = dt;
if (raw !== null) { job.done = true; this._cacheScript(job.key, freezeScript(raw)); }
return Math.max(dt, SLICE_JOB_SHARE * job.max);
} catch (err) {
job.done = true;
warnOnce('level.' + tag, 'level ' + tag + ' failed: ' + (err && err.message ? err.message : err));
return 0;
}
}


ready(level, seed) {
const L = Math.max(1, Math.floor(Number(level) || 1));
const type = this._typeOf(L);
return this._hasScript(L, L + '|' + this._seedOf(L, seed) + '|' + type.base, type) && this._partsReady(type);
}


prepareFor(level, seed) {
const L = Math.max(1, Math.floor(Number(level) || 1));
const s = this._seedOf(L, seed);
const type = this._typeOf(L);
const key = L + '|' + s + '|' + type.base;
const parts = [];
if (!this._hasScript(L, key, type)) {
const job = this._jobFor(key, L, s, type.base, true);
parts.push(new Promise((resolve) => this._genSlices(job, resolve)));
}
this._partsReady(type, parts);
const done = () => this.ready(L, s);
return Promise.all(parts).then(done, done);
}


_genSlices(job, resolve) {
const timer = typeof setTimeout === 'function';
const tick = () => {
const t0 = perfNow();
let stepMs = 0;
while (!job.done && !this._scriptCache.has(job.key)) {
stepMs = this._stepJob(job, 'prepare');
if (timer && perfNow() - t0 + stepMs + SLICE_HEADROOM_MS >= START_SLICE_MS) break;
}
if (!job.done && !this._scriptCache.has(job.key)) { setTimeout(tick, 0); return; }
const i = this._prefetchQueue.indexOf(job);
if (i >= 0) this._prefetchQueue.splice(i, 1);
resolve();
};
tick();
}



_partsReady(type, parts) {
const ctx = this.ctx, r = ctx.render, u = ctx.ui;
let ok = true;
if (u && u.runReady === false) { ok = false; if (parts) parts.push(u.prepareRun()); }
if (r && typeof r.programsReady === 'function') {
const v = typeof r.variantForLevel === 'function' ? r.variantForLevel(type.night) : type.night;
if (!r.programsReady(v)) { ok = false; if (parts && typeof r.preparePrograms === 'function') parts.push(r.preparePrograms(v)); }
}
const sys = PREP_OF[type.base];
if (sys) for (let i = 0; i < sys.length; i++) {
const m = ctx[sys[i]];
if (m && !m.programsReady) { ok = false; if (parts && typeof m.prepare === 'function') parts.push(m.prepare()); }
}
return ok;
}




get starting() { return this._reqOn; }



requestRestart() {
if (this._endless) return this.requestEndless(this._seed);
return this.requestStart(this._level, this._fails(this._level) ? undefined : this._seed);
}








_scheduleRequest(hidden) {
const g = typeof globalThis !== 'undefined' ? globalThis : null;
const raf = !!(g && typeof g.requestAnimationFrame === 'function');
const timer = !!(g && typeof g.setTimeout === 'function');
if (raf && (hidden || !timer)) { this._reqRaf = true; this._reqHandle = g.requestAnimationFrame(this._reqTick); }
else if (timer) { this._reqRaf = false; this._reqHandle = g.setTimeout(this._reqTick, 0); }
else this._startRequested();
}

_cancelRequest() {
if (!this._reqOn) return;
this._reqOn = false;
const g = typeof globalThis !== 'undefined' ? globalThis : null;
if (this._reqHandle && g) {
try {
if (this._reqRaf && typeof g.cancelAnimationFrame === 'function') g.cancelAnimationFrame(this._reqHandle);
else if (!this._reqRaf && typeof g.clearTimeout === 'function') g.clearTimeout(this._reqHandle);
} catch (_) { }
}
this._reqHandle = 0;
}



_runRequest() {
this._reqHandle = 0;
if (!this._reqOn) return;
const st = this.ctx.state;
if (st && st.current !== this._reqState) { this._reqOn = false; return; }
let hidden = false;
try { hidden = typeof document !== 'undefined' && !!document && document.visibilityState === 'hidden'; } catch (_) { hidden = false; }
if (hidden && typeof globalThis !== 'undefined' && typeof globalThis.requestAnimationFrame === 'function') { this._scheduleRequest(true); return; }
const key = this._reqKey;
const t0 = perfNow();
let ready = this._reqLevel === 0 || this._hasScript(this._reqLevel, key, this._reqType);
let stepMs = 0;
while (!ready) {
const job = this._prefetchQueue.length > 0 ? this._prefetchQueue[0] : null;
if (!job || job.key !== key) { ready = true; break; }
stepMs = this._stepJob(job, 'request');
if (job.done) { this._prefetchQueue.shift(); ready = true; }
if (!ready && perfNow() - t0 + stepMs + SLICE_HEADROOM_MS >= START_SLICE_MS) break;
}
if (!ready) { this._scheduleRequest(); return; }
if (this._reqParts) {
const p = this._reqParts, again = () => { if (this._reqOn && this._reqKey === key) this._scheduleRequest(); };
this._reqParts = null;
p.then(again, again);
return;
}

const parts = [];
if (this._reqTries < REQ_PREP_TRIES && !this._partsReady(this._reqType, parts)) {
this._reqTries++;
this._reqParts = Promise.all(parts);
this._scheduleRequest();
return;
}
this._startRequested();
}










_defaultSeed(level) {
const authored = LEVELS.authored[level];
if (authored) return authored.seed;
const step = LEVELS.curve.retrySeedStep | 0;
return LEVELS.seedBase + level + step * this._fails(level);
}


_fails(level) { return this._failStreak.get(this._hardSet ? level + 1e4 : level) | 0; }


setHard(mask) { this._hardSet = (mask | 0) & ((1 << HARD.mods.length) - 1); }


_applyHard(mask) {
const h = this.ctx.hard, base = this._type.base;
if (HARD.noBoss.indexOf(base) >= 0) mask &= 7;
h.on = mask > 0; h.mask = mask;
for (const k in HARD.bit) h[k] = mask & HARD.bit[k] ? HARD[k] : 1;
if (h.hp > 1) h.hp = base === 'chase' ? 1 : hardHp(this._level, base);
h.fuseS = mask & 8 ? HARD.fuseS : 0;
this._hardPay = hardPay(mask);
}





_generatedScript(level, seed, base) {
const key = level + '|' + seed + '|' + base;
const hit = this._scriptCache.get(key);
if (hit) { this._noteGen(0, true); return hit; }
const t0 = perfNow();

let gen = null;
for (let i = 0; i < this._prefetchQueue.length; i++) {
if (this._prefetchQueue[i].key === key && this._prefetchQueue[i].gen) { gen = this._prefetchQueue[i].gen; this._prefetchQueue.splice(i, 1); break; }
}
let raw = null;
if (gen) { while (raw === null) raw = gen.step(); } else raw = generateLevel(level, seed, base);
const script = freezeScript(raw);
this._noteGen(perfNow() - t0, false);
this._cacheScript(key, script);
return script;
}

_cacheScript(key, script) {
if (this._scriptCache.size >= SCRIPT_CACHE_MAX) {
const first = this._scriptCache.keys().next().value;
this._scriptCache.delete(first);
}
this._scriptCache.set(key, script);
}


_noteGen(ms, hit) {
this._lastGenMs = ms;
const dbg = this.ctx.debug;
if (!dbg) return;
dbg.levelGenMs = Math.round(ms * 10) / 10;
dbg.levelGenHits = (dbg.levelGenHits | 0) + (hit ? 1 : 0);
dbg.levelGenMisses = (dbg.levelGenMisses | 0) + (hit ? 0 : 1);
}





prefetch(level, seed) {
const L = Math.max(1, Math.floor(Number(level) || 0));
if (!L) return;
const type = this._typeOf(L);
const s = this._seedOf(L, seed);
const key = L + '|' + s + '|' + type.base;
if (this._hasScript(L, key, type)) return;
this._jobFor(key, L, s, type.base, false);
this._schedulePrefetch();
}

_schedulePrefetch() {
if (this._prefetchPending || this._prefetchQueue.length === 0) return;
this._prefetchPending = true;
const run = (deadline) => { this._prefetchPending = false; this._runPrefetch(deadline); };
const g = typeof globalThis !== 'undefined' ? globalThis : null;
if (g && typeof g.requestIdleCallback === 'function') g.requestIdleCallback(run, { timeout: PREFETCH_IDLE_TIMEOUT_MS });
else if (g && typeof g.setTimeout === 'function') g.setTimeout(run, PREFETCH_FALLBACK_MS);
else this._prefetchPending = false;
}



_runPrefetch(deadline) {
const st = this.ctx.state;
if (st && (st.is('playing') || st.is('paused'))) { this._prefetchQueue.length = 0; return; }
const t0 = perfNow();
const hasDeadline = !!(deadline && typeof deadline.timeRemaining === 'function');
let first = true, stepMs = 0;
while (this._prefetchQueue.length > 0) {
const job = this._prefetchQueue[0];
if (this._scriptCache.has(job.key)) { this._prefetchQueue.shift(); continue; }
if (!first && (hasDeadline ? deadline.timeRemaining() < Math.max(PREFETCH_MIN_LEFT_MS, stepMs + SLICE_HEADROOM_MS) : perfNow() - t0 + stepMs + SLICE_HEADROOM_MS >= PREFETCH_SLICE_MS)) break;
first = false;
stepMs = this._stepJob(job, 'prefetch');
if (job.done) this._prefetchQueue.shift();
}
this._schedulePrefetch();
}


_onStateChange(p) {
if (!p) return;
if (this._reqOn && p.to !== this._reqState) this._cancelRequest();
const save = this.ctx.save;
const highest = save && save.data ? Math.max(1, save.data.highestUnlocked | 0) : 1;
switch (p.to) {
case 'complete':
if (!this._endless && this._level > 0) this.prefetch(this._level + 1);
break;
case 'gameover':
if (!this._endless && this._level > 0) this.prefetch(this._level, this._defaultSeed(this._level));
break;
case 'title':
case 'levels':
this.prefetch(highest);
if (!this._endless && this._level > 0) this.prefetch(this._level);


if (p.to === 'levels') for (let L = highest - 1, n = 0; L >= 2 && n < LEVELS.count; L--, n++) this.prefetch(L);
break;
default:
break;
}
}


startEndless(seed) {
this._cancelRequest();
this._dropPrewarm();
this._commitPending();
const cfg = this.ctx.config;
let runSeed;
if (seed !== undefined && seed !== null && Number.isFinite(seed)) runSeed = seed >>> 0;
else if (cfg && cfg.seed !== undefined && cfg.seed !== null && Number.isFinite(cfg.seed)) runSeed = cfg.seed >>> 0;
else runSeed = Date.now() & ENDLESS_SEED_MASK;
const script = newEndlessScript(runSeed);
const first = generateChunk(1, runSeed, 0);
for (let i = 0; i < first.length; i++) script.events.push(first[i]);
this._type = STANDARD_TYPE;
this._level = endlessEquivalentLevel(1);
this._endless = true;
this._difficulty = 1;
this._chunkEnd = LEVELS.endless.chunk;
this._bandMid = bandMidFor(Math.min(this._level, LEVELS.endless.bandMaxLevel || Infinity));
this._beginRun(script, runSeed);
}





restart() {
if (this._endless) this.startEndless(this._seed);
else this.start(this._level, this._fails(this._level) ? undefined : this._seed);
}


quitToTitle() {
const ctx = this.ctx;
this._cancelRequest();
this._commitPending();

const save = ctx.save;
this._district = districtForLevel(save && save.data ? Math.max(1, save.data.highestUnlocked | 0) : 1);
this._undoRuntimeState(WORLD.idleRoadSpeed);
this._applyHard(0);
this._applyDistrict(0, false);
if (ctx.zombies) ctx.zombies.killAll('cleanup');
this._resetSystems();
this._mode = null;
this._modeOn = false;
this._setPhase('idle');
this._finished = false;
this._committed = false;
this._resultData = null;
this._cursor = 0;
this._finishAt = 0;
this._runupActive = false;
this._lossHint = null;
this._pendingEvent = null;
this._clearGateTables();
this._clearRunState();
this._idleDist = 0;
this._idleNextGate = 0;
this._roadTarget = WORLD.idleRoadSpeed;
ctx.state.set('title');
if (ctx.render) ctx.render.idleCamera(true);
if (ctx.audio) ctx.audio.setMusic('menu');
this._emitDistrict(0, 'title', false);
}







_applyDistrict(seconds, night) {
const render = this.ctx.render;
if (render && typeof render.setDistrict === 'function') render.setDistrict(this._district, seconds);
if (render && typeof render.setNight === 'function') render.setNight(!!night, seconds);
}




_emitDistrict(seconds, reason, banner, first) {
const d = this._district;
if (!d) return;
const per = DISTRICT_RULES.levelsPerDistrict > 0 ? DISTRICT_RULES.levelsPerDistrict : 5;
P_DISTRICT.id = d.id;
P_DISTRICT.name = d.name;
P_DISTRICT.index = d.index;
P_DISTRICT.label = d.label;
P_DISTRICT.accent = d.accent;
P_DISTRICT.seconds = seconds;
P_DISTRICT.reason = reason;
P_DISTRICT.banner = !!banner;
P_DISTRICT.first = !!first;
P_DISTRICT.step = this._endless || reason === 'title' ? 0 : ((Math.max(1, this._level) - 1) % per) + 1;
P_DISTRICT.steps = per;
const key = reason === 'title' ? '' : this._type.key;
P_DISTRICT.modeKey = key;
P_DISTRICT.modeName = key && STRINGS.modes && typeof STRINGS.modes[key] === 'string' ? STRINGS.modes[key] : '';
P_DISTRICT.modeColor = key ? LEVEL_TYPES[key].color : 0;
this.ctx.events.emit('district:change', P_DISTRICT);
}


_districtFogNear(runup) {
const f = this._district ? this._district.fog : null;
if (runup) return f && f.runupNear > 0 ? f.runupNear : WORLD.fog.runupNear;
return f && f.near > 0 ? f.near : WORLD.fog.near;
}


_districtFogFar() {
const f = this._district ? this._district.fog : null;
return this._fogFar() * (f && f.farScale > 0 ? f.farScale : 1);
}








_stepDistrictRotation() {
const target = districtForChunk(this._difficulty);
if (!target || target === this._district) return;
const w = this.ctx.world;
const R = DISTRICT_RULES;
const per = R.endlessChunksPerDistrict > 0 ? R.endlessChunksPerDistrict : 1;
const boundaryM = Math.floor((this._difficulty - 1) / per) * per * LEVELS.endless.chunk;
const forced = w.distance - boundaryM >= R.fadeDeferMaxM;
if (!forced) {
if (w.bossActive) return;
if (w.distance - this._lastGatesAt < -WORLD.spawnZ + R.fadeGateClearZ) return;
const evs = this._script.events;
for (let i = this._cursor; i < evs.length; i++) {
const ev = evs[i];
if (ev.type !== 'gates') continue;
if (ev.at - w.distance < R.fadeNextGateFrac * R.fadeSeconds * w.roadSpeed) return;
break;
}
}
this._district = target;
this._applyDistrict(R.fadeSeconds, false);
this._emitDistrict(R.fadeSeconds, 'rotate', true, true);
}









_undoRuntimeState(roadSpeed) {
const ctx = this.ctx;
const engine = ctx.engine;
if (engine) {
if (ctx.state && ctx.state.is('paused')) engine.resume();
engine.setTimeScale(1, 0);
engine.lockInput(false);
engine.resetLevelClock();
engine.resetSteering();
}
const w = ctx.world;
w.roadSpeedBase = roadSpeed;
w.roadSpeed = roadSpeed;
w.distance = 0;
w.squadX = 0;
w.squadHalfWidth = 0;
w.squadDepth = 0;
w.squadCount = 0;
w.invulnerable = false;
w.bossActive = false;
w.bossZ = 0;
w.bossX = 0;
w.despawnZ = WORLD.despawnZ;
const render = ctx.render;
if (render) {
render.cancelDolly();
render.setBloomStrength();
render.setDesaturate(0);
render.gameOverCamera(false);
render.idleCamera(false);
if (render.env) render.env.setFog(this._districtFogNear(false), this._districtFogFar(), 0);
}
if (ctx.audio) ctx.audio.duck(0, 0);
if (ctx.weapons) ctx.weapons.pauseTimers(false);
}


_resetSystems() {
const ctx = this.ctx;
for (let i = 0; i < RESET_ORDER.length; i++) {
const sys = ctx[RESET_ORDER[i]];
if (sys && typeof sys.reset === 'function') sys.reset();
}
}

_fogFar() {
const q = this.ctx.quality;
return q && q.params ? q.params.fogFar : WORLD.fog.far;
}

_propDensity() {
const q = this.ctx.quality;
return q && q.params ? q.params.propDensity : QUALITY_TIERS.high.propDensity;
}


_beginRun(script, seed) {
const ctx = this.ctx;
this._script = script;
this._seed = seed;
this.activity.decisions = 0; this.activity.eventsReached = 0;
this._fires = 0; this._actM0 = ctx.input ? ctx.input.activityM : 0;
this._actEv = -1; this._actTravel = 0; this._actLane = -1; this._actMoved = false; this._actDone = false;




this._district = this._endless ? districtForChunk(1) : districtForLevel(this._level);
const runKey = this._endless ? -1 : this._level;
const per = DISTRICT_RULES.levelsPerDistrict > 0 ? DISTRICT_RULES.levelsPerDistrict : 5;
const firstOfDistrict = runKey !== this._lastRunKey && (this._endless || (this._level - 1) % per === 0);
this._lastRunKey = runKey;
this._spawningEv = null;
this._gateEv.fill(-1);
this._lesserEv = -1;
this._crateHintUp = false;
this._bossArch = '';
this._zSeenRun.fill(0);
this._runCards.length = 0;
this._lastGatesAt = -1e9;
this._undoRuntimeState(script.roadSpeed);
const type = this._type;
this._applyDistrict(0, type.night);


const own = PREP_OF[type.base];
for (let i = 0; i < PREP_ALL.length; i++) {
if (own && own.indexOf(PREP_ALL[i]) >= 0) continue;
const m = ctx[PREP_ALL[i]];
if (m && typeof m.cancelPrepare === 'function') m.cancelPrepare();
}

ctx.rng = new Rng(seed);
ctx.rngFx = ctx.rng.fork(RNG_FX_OFFSET);
ctx.rngShot = ctx.rng.fork(RNG_SHOT_OFFSET);



const modeName = this._endless ? null : MODE_OF[type.base];
this._mode = modeName && ctx[modeName] ? ctx[modeName] : null;
this._modeOn = false;
this._cause = '';
const save = ctx.save;
const rec = (!this._endless && save && save.data && save.data.levels) ? save.data.levels[this._level] : null;
this._applyHard(this._endless ? 0 : this._hardSet);
const hard = ctx.hard, hr = hard.on && save ? save.hardOf(this._level) : null;
this._hardNew = hard.on && (!hr || save.markOf(hard.mask) > save.markOf(hr.m));
const rp = !!rec && save.isReplay(this._level, type.key), replay = rp && !this._hardNew;
this._retype = !!rec && rec.clears > 0 && !rp;
const met = this._endless || !save ? null : save.meetType(type.key);
this._firstMeet = !!met && met.clears === 0 && met.metAtFrontier >= LEVEL_TYPES[type.key].debut + LEVEL_TYPES.meetAfter;
this._assistK = hard.on ? 0 : this._assistSteps();
ctx.run = newRunStats(this._level, seed, this._endless, script, replay);
ctx.run.assistK = this._assistK;

if (ctx.render && ctx.render.env) ctx.render.env.setLevel(seed, this._propDensity());
this._resetSystems();


this._cursor = 0;
this._finished = false;
this._committed = false;
this._resultData = null;
this._progressAcc = 0;
this._finishAt = 0;
this._bossReached = false;
this._pendingEvent = null;
this._roadTarget = script.roadSpeed;
this._runupActive = false;
this._runupIndex = 0;
this._runupTimer = 0;
this._runupUnits = null;
this._runupWave = null;
this._runupHp = null;
this._waveHz = 1;
this._lossHint = null;
this._waveCount = 0;
this._lossesThisWave = 0;
this._clearGateTables();
this._clearRunState();
this._bossAt = this._findBossAt(script);


this._bossWarmEv = null;
this._bossWarmAt = -1;
if (!this._endless) this._armBossWarm(script.events, 0);
this._setPhase('run');

if (ctx.engine) ctx.engine.freezeQuality(QUALITY_TIERS.scaler.freezeLevelStart);
ctx.state.set('playing');

P_START.level = this._level;
P_START.seed = seed;
P_START.endless = this._endless;
P_START.script = script;
P_START.district = this._district.id;
this._typeData(P_START, null);
ctx.events.emit('level:start', P_START);
this._emitDistrict(0, 'start', true, firstOfDistrict);

this._codexSeen('ctl.steer', false); this._codexSeen('ctl.pause', false); this._codexSeen('ctl.mute', false);
if (!this._endless) this._codexSeen('hud.progress', false);
}


_findBossAt(script) {
const evs = script.events, fin = script.finale || 'boss';
for (let i = 0; i < evs.length; i++) if (evs[i].type === fin) return evs[i].at;
return script.length;
}

_clearGateTables() {
this._evIds.fill(-1);
this._evScript.fill(null);
this._gateIds.fill(-1);
this._gateLane.fill(null);
this._gateHits.fill(0);
this._gateEv.fill(-1);
}

_setPhase(p) {
this._phase = p;
const run = this.ctx.run;
if (run) run.phase = p;
}






_expectedAt(d) {
if (this._endless) {



const difficulty = Math.max(1, Math.floor((d - this._holdShiftM) / LEVELS.endless.chunk) + 1);
return endlessE(difficulty);
}
const script = this._script;
if (!script) return 1;
const pts = script.expected;
const n = pts ? pts.length : 0;
if (n === 0) return script.eBoss || 1;
if (d <= pts[0].at) return pts[0].e;
const last = pts[n - 1];
if (d >= last.at) return last.e;
for (let i = 1; i < n; i++) {
const b = pts[i];
if (d <= b.at) {
const a = pts[i - 1];
const span = b.at - a.at;
if (span <= 0) return b.e;
return a.e + (b.e - a.e) * ((d - a.at) / span);
}
}
return last.e;
}


_baseSpeed() { return this.ctx.world.roadSpeedBase; }





step(dt) {
const ctx = this.ctx;
const w = ctx.world;
const run = ctx.run;
const script = this._script;
if (!script) return;
this._trackActivity();



if (this._roadTweenT >= 0) {
this._roadTweenT += dt;
const dur = this._roadTweenDur;
const u = this._roadTweenT >= dur ? 1 : this._roadTweenT / dur;
w.roadSpeed = this._roadTweenFrom + (this._roadTweenTo - this._roadTweenFrom) * u;
if (u >= 1) this._roadTweenT = -1;
} else {
w.roadSpeed = lerpExp(w.roadSpeed, this._roadTarget, LEVELS.curve.roadLerpRate, dt);
}
w.distance += w.roadSpeed * dt;
run.distance = w.distance;
run.elapsed += dt;

const ts = ctx.time && ctx.time.scale > 0 ? ctx.time.scale : 1;
this._theatreMs += (dt / ts) * 1000;

const live = this._phase !== 'won' && this._phase !== 'lost';
if (live && this._lastDistance >= 0 && w.distance - this._lastDistance > LEVELS.curve.staleEventSkipM) this._onDistanceJump();
this._lastDistance = w.distance;

if (live) {

if (this._endless) this._stepEndless(dt);




const evs = script.events;
const stale = LEVELS.curve.staleEventSkipM;
while (this._cursor < evs.length && evs[this._cursor].at <= w.distance) {
const ev = evs[this._cursor];



if (this._holdOn && HOLD_TYPES[ev.type] === true) break;
this._cursor++;
if (w.distance - ev.at > stale && ev.type !== 'runup' && ev.type !== 'boss' && ev.type !== script.finale) continue;
this._fireEvent(ev);
}


if (this._partCount > 0) this._stepParts(w.distance, stale);


if (this._runupActive) this._stepRunup(dt);



if (this._crateHintUp) {
const pk = ctx.pickups;
if (!pk || !pk.hasClosedCrateAhead()) { this._crateHintUp = false; this._release(RELEASE_CRATE); }
}


if (this._bossWarmAt >= 0 && w.distance >= this._bossWarmAt) this._warmBossPath();
}


this._progressAcc += dt;
if (this._progressAcc >= 1 / JUICE.ui.hudHz) {
this._progressAcc -= 1 / JUICE.ui.hudHz;
this._emitProgress();
}


if (!this._finished && this._finishAt > 0 && this._theatreNow() >= this._finishAt) {
this._finishAt = 0;
this.finish(this._phase === 'won');
}
}





_theatreNow() {
const t = this.ctx.time;
return (t && Number.isFinite(t.theatre)) ? t.theatre : this._theatreMs;
}

_emitProgress() {
const w = this.ctx.world;
const script = this._script;


const d = (this._phase === 'lost' && this._deathDistance >= 0) ? Math.round(this._deathDistance) : w.distance;
if (this._endless) {

const chunk = LEVELS.endless.chunk;
const start = (this._difficulty - 1) * chunk;
P_PROGRESS.distance = d;
P_PROGRESS.length = this._difficulty * chunk;
P_PROGRESS.fraction = clamp((d - start) / chunk, 0, 1);
} else {
P_PROGRESS.distance = d;
P_PROGRESS.length = script.length;
P_PROGRESS.fraction = script.length > 0 ? clamp(d / script.length, 0, 1) : 0;
}
this.ctx.events.emit('level:progress', P_PROGRESS);
}


_stepEndless(dt) {
const ctx = this.ctx;
const w = ctx.world;
const run = ctx.run;
const chunk = LEVELS.endless.chunk;


const d = Math.floor(w.distance / chunk) + 1;
if (d !== this._difficulty) {
this._difficulty = d;
this._level = endlessEquivalentLevel(d);
run.level = this._level;
this._bandMid = bandMidFor(Math.min(this._level, LEVELS.endless.bandMaxLevel || Infinity));
w.roadSpeedBase = endlessSpeed(d);
run.roadSpeedBase = w.roadSpeedBase;
this._script.roadSpeed = w.roadSpeedBase;
this._script.eBoss = endlessE(d);
run.eBoss = this._script.eBoss;
if (this._phase === 'run') this._roadTarget = w.roadSpeedBase;
}


if (w.distance >= this._chunkEnd - LEVELS.endless.bufferM) this._appendChunk();


this._stepDistrictRotation();


const sc = SCORE.endless;
run.streakSeconds += dt;
while (run.streakSeconds >= sc.streakSeconds) {
run.streakSeconds -= sc.streakSeconds;
run.streakMult *= sc.streakMult;
}

run.score += w.roadSpeed * dt * sc.metre * run.streakMult * this._scorePressure();
}


_scorePressure() {
return SCORE.endless.pressure ? endlessPressure(this._difficulty) : 1;
}


_appendChunk() {
const ctx = this.ctx;
const run = ctx.run;
const nextD = Math.floor(this._chunkEnd / LEVELS.endless.chunk) + 1;

const events = generateChunk(nextD, this._seed, this._chunkEnd + this._holdShiftM);
this._applyRubberBand(events, nextD);
const list = this._script.events;
for (let i = 0; i < events.length; i++) list.push(events[i]);
if (this._bossWarmAt < 0) this._armBossWarm(events, 0);
this._chunkEnd += LEVELS.endless.chunk;
this._script.length = this._chunkEnd;
run.length = this._chunkEnd;
run.chunks++;
P_CHUNK.index = nextD - 1;
P_CHUNK.difficulty = nextD;
ctx.events.emit('endless:chunk', P_CHUNK);
}








_applyRubberBand(events, difficulty) {
const squad = this.ctx.squad;
if (!squad) return;
const rb = LEVELS.endless.rubber;
if (!(squad.count < rb.low)) return;
let ev = null;
for (let i = 0; i < events.length; i++) {
if (events[i].type === 'gates') { ev = events[i]; break; }
}
if (!ev || Object.isFrozen(ev)) return;
const e = endlessE(difficulty);
const v = endlessSpeed(difficulty);
const value = Math.max(rb.lowBase, Math.round(rb.lowFrac * e));
const d = gateDefaults('+', value, e, v);
ev.layout = 'pair';
ev.lanes = [{ op: '+', value, cap: d.cap }, { op: '+', value, cap: d.cap }];
ev.guards = undefined;
}










_releaseHold() {
if (!this._holdOn) return;
this._holdOn = false;
const hold = LEVELS.endless.miniBossHold;
const release = hold && hold.releaseM >= 0 ? hold.releaseM : 0;
const evs = this._script ? this._script.events : null;
const i0 = this._cursor;
if (!evs || i0 >= evs.length || Object.isFrozen(evs[i0])) return;
const shift = this.ctx.world.distance + release - evs[i0].at;
if (!(shift > 0)) return;
for (let i = i0; i < evs.length; i++) evs[i].at += shift;
this._holdShiftM += shift;

if (this._bossWarmEv && this._bossWarmAt >= 0) this._bossWarmAt = Math.max(0, this._bossWarmEv.at - BOSS_WARM_LEAD_M);
const dbg = this.ctx.debug;
if (dbg) dbg.holdShiftM = Math.round(this._holdShiftM);
}


_stepParts(distance, stale) {
const zombies = this.ctx.zombies;
let i = 0;
while (i < this._partCount) {
if (this._partAt[i] > distance) { i++; continue; }
if (zombies && distance - this._partAt[i] <= stale) zombies.spawnWave(this._partWave[i], this._partHp[i]);
const last = this._partCount - 1;
this._partAt[i] = this._partAt[last];
this._partWave[i] = this._partWave[last];
this._partHp[i] = this._partHp[last];
this._partWave[last] = null;
this._partHp[last] = null;
this._partCount = last;
}
}


_stepRunup(dt) {
this._runupTimer -= dt;
while (this._runupActive && this._runupTimer <= 0) {
this._spawnRunupBurst(this._runupIndex);
this._runupIndex++;
this._runupTimer += this._runupGap;
if (this._runupIndex >= this._runupBursts) this._runupActive = false;
}
}


_spawnRunupBurst(i) {
const zombies = this.ctx.zombies;
const wave = this._runupWave;
const units = this._runupUnits;
const b = this._runupBursts;
if (!zombies || !wave || !units) return;
let total = 0;
for (let k = 0; k < TYPES.length; k++) {
const t = TYPES[k];
const n = units[t] | 0;
if (wave.units[t] === undefined) continue;
const cnt = Math.floor((n * (i + 1)) / b) - Math.floor((n * i) / b);
wave.units[t] = cnt;
total += cnt;
}
if (total > 0) zombies.spawnWave(wave, this._runupHp);
}






idleStep(dt) {
const ctx = this.ctx;
const w = ctx.world;
w.roadSpeed = WORLD.idleRoadSpeed;
w.roadSpeedBase = WORLD.idleRoadSpeed;
this._idleDist += w.roadSpeed * dt;
w.distance = this._idleDist;
if (this._idleDist >= this._idleNextGate) {
this._idleNextGate += WORLD.idleGateEveryM;
if (ctx.gates) ctx.gates.spawnEvent(IDLE_GATE_EVENT);
}
if (ctx.squad) ctx.squad.step(dt);
if (ctx.gates) ctx.gates.step(dt);
}





_fireEvent(ev) {
switch (ev.type) {
case 'gates': this._fireGates(ev); break;
case 'wave': this._fireWave(ev); break;
case 'crate': this._fireCrate(ev); break;
case 'coins': this._fireCoins(ev); break;
case 'hint': this._fireHint(ev); break;
case 'runup': this._fireRunup(ev); break;
case 'boss': this._fireBoss(ev); break;
default:

if (this._mode && ev.type === this._script.finale) this._beginMode(ev);
else if (!(this._mode && this._mode.fireEvent(ev))) warnOnce('level.event.' + ev.type, 'unknown script event type ' + ev.type);
break;
}
}




_beginMode(ev) {
this._modeOn = true;
if (this._mode.keepsRun !== true) {
this._bossReached = true;
this._runupActive = false;
this._setPhase(MODE_OF[this._type.base]);
}
P_BEGIN.threat = this.ctx.hard.surge;
P_BEGIN.assistK = this._assistK; P_BEGIN.firstMeet = this._firstMeet; P_BEGIN.seed = this._seed;
P_BEGIN.runDecisions = this.activity.decisions; P_BEGIN.event = ev;
this._mode.begin(this._script, P_BEGIN);
P_BEGIN.event = null;
}


stopRoad(seconds, atDistance) {
const w = this.ctx.world;
const s = atDistance > w.distance && w.roadSpeed > 0 ? 2 * (atDistance - w.distance) / w.roadSpeed : seconds;
this._roadTarget = 0;
this._roadTween(0, s);
}

resumeRoad(seconds) {
this._roadTarget = this.ctx.world.roadSpeedBase;
this._roadTween(this._roadTarget, seconds);
}


_roadTween(to, seconds) {
this._roadTweenFrom = this.ctx.world.roadSpeed;
this._roadTweenTo = to;
this._roadTweenDur = seconds > 0 ? seconds : 1e-6;
this._roadTweenT = 0;
}


debugSkip(kind) {
const k = kind || 'run';
const w = this.ctx.world;
if (k === 'run' && this._script && !this._endless && (this._phase === 'run' || this._phase === 'runup') && this._bossAt - DEBUG_SKIP_M > w.distance) {
w.distance = this._bossAt - DEBUG_SKIP_M;
return true;
}
return !!(this._mode && this._modeOn && this._mode.debugSkip(k));
}







_fireHint(ev) {
if (ev.id !== 'crate') { this.showHint(ev.id); return; }
const pk = this.ctx.pickups;
if (pk && !pk.hasClosedCrateAhead()) return;
HOLD.hold = JUICE.ui.crateHintHoldSeconds > 0 ? JUICE.ui.crateHintHoldSeconds : 0;
HOLD.until = RELEASE_CRATE;
HOLD.priority = false;
HOLD.event = -1;
if (this.showHint(ev.id, undefined, HOLD)) this._crateHintUp = true;
}








_guardEndlessGate(ev) {
const ctx = this.ctx;
const squad = ctx.squad;
if (!squad || Object.isFrozen(ev)) return;
const w = ctx.world;

const difficulty = Math.max(1, Math.floor((ev.at - this._holdShiftM) / LEVELS.endless.chunk) + 1);
const E = endlessE(difficulty);
const v = endlessSpeed(difficulty);

const arrive = -WORLD.spawnZ;
let k = 0;
for (let i = 0; i < this._aheadCount; i++) {
const g = this._aheadGates[i];
if (g && g.at + arrive >= w.distance) this._aheadGates[k++] = g;
}
for (let i = k; i < this._aheadCount; i++) this._aheadGates[i] = null;
this._aheadCount = k;
const c = squad.count;
let worst = c;
for (let i = 0; i < this._aheadCount; i++) worst = eventWorstCase(this._aheadGates[i], worst, v);
const before = worst;
worst = eventWorstCase(ev, worst, v);
const fire = ctx.profile && ctx.profile.fireRate > 0 ? ctx.profile.fireRate : LEAK_MODEL.fireRate;
const res = endlessGateGuard(ev, c, worst, E, v, fire, before, endlessParams(difficulty).gainCap);
if (res) this.ctx.run.rubberEvents = (this.ctx.run.rubberEvents | 0) + 1;
if (this._aheadCount < PENDING_GATES) this._aheadGates[this._aheadCount++] = ev;
}










_capRedLanes(ev) {
const cap = LEVELS.curve.redCap;
const squad = this.ctx.squad;
if (!cap || !squad || LEVELS.authored[this._level] || !ev.lanes) return ev;
const frac = ev.layout === 'single' ? cap.single : cap.multi;
if (!(frac > 0)) return ev;
if (cap.scope === 'single' && ev.layout !== 'single') return ev;
const lim = Math.max(GATE_RULES.generation.minValue, roundDesign(frac * squad.count));
let lanes = null;
for (let i = 0; i < ev.lanes.length; i++) {
const l = ev.lanes[i];
if (l.op !== '-' || !(l.value > lim)) continue;
if (!lanes) lanes = ev.lanes.slice();
const flip0 = l.flipCap > 0 ? l.flipCap : l.value;
lanes[i] = Object.assign({}, l, { value: lim, flipCap: cap.keepFlipCap ? flip0 : Math.min(flip0, lim) });
}
if (!lanes) return ev;
this.ctx.run.redCapped++;
return Object.assign({}, ev, { lanes });
}


_fireGates(ev) {
const ctx = this.ctx;
if (this._bossReached && !this._endless) return;
const gates = ctx.gates;
if (!gates) return;
this._lastGatesAt = ev.at;
if (this._endless) this._guardEndlessGate(ev);
else ev = this._capRedLanes(ev);
this._pendingEvent = ev;
this._spawningEv = ev;
this._spawnTaught = false;
const eid = gates.spawnEvent(ev);
this._spawningEv = null;
this._pendingEvent = null;
const hasId = eid !== undefined && eid !== null && eid >= 0;
if (hasId) this._bindEvent(eid, ev);





const id = hasId ? eid : -1;
let taught = this._spawnTaught;
if (ev.hint) taught = this.showHint(ev.hint, undefined, GATE_LESSONS[ev.hint] ? this._gateHold(id) : undefined) || taught;
if (!taught && this._lesserEvil(ev) && this.showHint('lesser', undefined, this._gateHold(id))) this._lesserEv = id;


if (this._hasItemLane(ev)) this._specialsHint();
if (ev.layout === 'single') this._codexSeen('gate.single', false);
if (ev.guards && ev.guards.length > 0) this._codexSeen('gate.guards', false);

const guards = ev.guards;
if (!guards || guards.length === 0 || !ctx.zombies) return;
const w = ctx.world;
const v = this._baseSpeed();
const centres = WORLD.laneCenters[ev.layout] || WORLD.laneCenters.pair;
const laneW = WORLD.laneWidth[ev.layout] || WORLD.laneWidth.pair;
const guardZ = WORLD.spawnZ + WORLD.guardOffset;
const low = this._lowSideMult(this._expectedAt(w.distance));
for (let g = 0; g < guards.length; g++) {
const guard = guards[g];
const units = guard.units;
if (!units) continue;
if (this._endless) this._clampEndlessUnits(units);
const laneIdx = clamp(guard.lane | 0, 0, centres.length - 1);
const laneX = centres[laneIdx];
const sBar = meanOwnSpeed(units);
const contactAt = w.distance + ((-WORLD.spawnZ - WORLD.guardOffset) * v) / (v + sBar);


const eContact = this._expectedAt(contactAt);
let hp = scaleHp(guard.hp || solveWaveHp(eContact, v, units, this._bandMid), this._liveHpMult(guard.hp ? eContact : 0) * low * ctx.hard.hp);
if (this._endless) hp = this._capEndlessHp(hp, units, eContact);
GUARD_OPTS.guardEventId = hasId ? eid : -1;
GUARD_OPTS.guardLane = laneIdx;
GUARD_OPTS.lunge = false;
const n = unitCount(units);
let placed = 0;
for (let k = 0; k < TYPES.length; k++) {
const t = TYPES[k];
const cnt = units[t] | 0;
for (let u = 0; u < cnt; u++) {

const span = Math.max(0, laneW - 2 * ZOMBIES[t].radius);
const x = n > 1 ? laneX - span / 2 + (span * (placed + 0.5)) / n : laneX;
const z = guardZ + ctx.rng.range(-WORLD.guardOffset * 0.1, WORLD.guardOffset * 0.1);
const unitHp = hp[t] !== undefined ? hp[t] : ZOMBIES[t].baseHp;
ctx.zombies.spawn(t, x, z, unitHp, GUARD_OPTS);
placed++;
}
}
}
}


_fireWave(ev) {
const ctx = this.ctx;
const zombies = ctx.zombies;
const units = ev.units;
if (!zombies || !units) return;
if (this._endless) this._crowdEndlessWave(units);
if (this._endless) this._clampEndlessUnits(units);
const v = this._baseSpeed();
const sBar = meanOwnSpeed(units);
const contactAt = ctx.world.distance + (-WORLD.spawnZ * v) / (v + sBar);





const eContact = this._expectedAt(contactAt);
const base = ev.hp ? ev.hp : solveWaveHp(eContact, v, units, this._bandMid);
let hp = scaleHp(base, (ev.hpMult || 1) * this._liveHpMult(ev.hp ? eContact : 0) * this._lowSideMult(this._expectedAt(ctx.world.distance)) * ctx.hard.hp);
if (this._endless) hp = this._capEndlessHp(hp, units, eContact);
if (ev.lag) this._spawnStaggered(ev, hp);
else zombies.spawnWave(ev, hp);
this._noteWaveSpawned(hzOf(hp, units));
if (ev.hint) this.showHint(ev.hint);


if (ev.hintOnLoss) this._lossHint = ev.hintOnLoss;
}








_crowdEndlessWave(units) {
const squad = this.ctx.squad;
const e = endlessE(this._difficulty);
const c = squad ? squad.count : 0;
const max = LEVELS.endless.crowdMax > 1 ? LEVELS.endless.crowdMax : 1;
const k = c > e && max > 1 ? Math.min(max, Math.sqrt(c / e)) : 1;
if (Object.isFrozen(units) || !(k > 1)) return;
const share = LEVELS.endless.wavePoolShare > 0 ? LEVELS.endless.wavePoolShare : 4;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const n = units[t] | 0;
if (n <= 0) continue;
units[t] = Math.max(n, Math.min(Math.floor(ZOMBIES[t].pool / share), Math.round(n * k)));
}
}










_clampEndlessUnits(units) {
const zombies = this.ctx.zombies;
if (!zombies || Object.isFrozen(units)) return;
let trimmed = 0;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const n = units[t] | 0;
if (n <= 0) continue;
const room = ZOMBIES[t].pool - zombies.aliveOfType(t) - this._poolReserve[t];
if (n > room) {
const keep = room > 0 ? room : 0;
trimmed += n - keep;
units[t] = keep;
}
}
if (trimmed > 0) {
const dbg = this.ctx.debug;
if (dbg && dbg.dropped) dbg.dropped['level.waveClamp'] = (dbg.dropped['level.waveClamp'] | 0) + trimmed;
}
}










_capEndlessHp(hp, units, E) {
const prof = this.ctx.profile;
const p = prof && prof.fireRate > 0 ? (prof.fireRate / FIRE.rateBase) * prof.damage : 1;
const cap = endlessHpCap(E, p, this._hpCap);
let binds = false;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
if ((units[t] | 0) > 0 && hp[t] > cap[t]) { binds = true; break; }
}
if (!binds) return hp;
const out = {};
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
if (hp[t] !== undefined) out[t] = Math.min(hp[t], cap[t]);
}
return out;
}






_spawnStaggered(ev, hp) {
const zombies = this.ctx.zombies;
const units = ev.units;
const lag = ev.lag;
let now = null;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const n = units[t] | 0;
if (n <= 0) continue;
const l = lag[t] > 0 ? lag[t] : 0;
if (l <= 0 || this._partCount >= PENDING_PARTS) {
if (!now) now = {};
now[t] = n;
continue;
}
const part = { pattern: ev.pattern, units: {}, spread: ev.spread, x: ev.x };
part.units[t] = n;
const k = this._partCount++;
this._partAt[k] = ev.at + l;
this._partWave[k] = part;
this._partHp[k] = hp;
}
if (now) zombies.spawnWave({ pattern: ev.pattern, units: now, spread: ev.spread, x: ev.x }, hp);
}


_noteWaveSpawned(hz) {
const run = this.ctx.run;
this._waveHz = hz;
run.waveHz = hz;
if (this._waveCount > 0) {
run.lostPerWave.push(this._lossesThisWave);
this._histogram('lostPerWave', this._lossesThisWave);
}
this._lossesThisWave = 0;
this._waveCount++;
}

_fireCrate(ev) {
if (this._bossReached && !this._endless) return;
const pickups = this.ctx.pickups;
if (pickups) pickups.spawnCrate(ev.item, ev.x);
this._codexSeen('pickup.crate', false);
this._specialsHint();
}

_fireCoins(ev) {
if (this._bossReached && !this._endless) return;
const pickups = this.ctx.pickups;
if (pickups) pickups.spawnCoinLine(ev.x, ev.count !== undefined ? ev.count : PICKUPS.coinLine.count);
this._codexSeen('pickup.coins', false);
}


_lesserEvil(ev) {
const lanes = ev.lanes;
if (!lanes || lanes.length < 2) return false;
for (let i = 0; i < lanes.length; i++) { const op = lanes[i] ? lanes[i].op : ''; if (op !== '-' && op !== '/') return false; }
return true;
}

_hasItemLane(ev) {
const lanes = ev.lanes;
if (!lanes) return false;
for (let i = 0; i < lanes.length; i++) if (lanes[i] && lanes[i].op === 'item') return true;
return false;
}




_specialsHint() {
if (this._endless || LEVELS.authored[this._level]) return;
this.showHint('specials');
}


_fireRunup(ev) {
const ctx = this.ctx;
const units = ev.units;
if (this._phase === 'run') this._setPhase('runup');
if (ctx.render && ctx.render.env) ctx.render.env.setFog(this._districtFogNear(true), this._districtFogFar(), RUNUP_FOG_LERP_S);
const v = this._baseSpeed();
P_RUNUP.secondsToBoss = Math.max(0, (this._bossAt - ctx.world.distance) / Math.max(v, 1e-6));
ctx.events.emit('level:runup', P_RUNUP);
if (!units || !ctx.zombies) return;

const defaults = LEVELS.curve.runup;
const sBar = meanOwnSpeed(units);
const contactAt = ctx.world.distance + (-WORLD.spawnZ * v) / (v + sBar);
const hp = scaleHp(ev.hp || solveWaveHp(this._expectedAt(contactAt), v, units, this._bandMid),
(ev.hpMult || 1) * this._liveHpMult(ev.hp ? this._expectedAt(contactAt) : 0) * this._lowSideMult(this._expectedAt(ctx.world.distance)) * ctx.hard.hp);

const burstUnits = {};
for (let k = 0; k < TYPES.length; k++) {
const t = TYPES[k];
if ((units[t] | 0) > 0) burstUnits[t] = 0;
}
this._runupUnits = units;
this._runupHp = hp;
this._runupWave = { pattern: ev.pattern || defaults.pattern, units: burstUnits, spread: RUNUP_SPREAD };
this._runupBursts = Math.max(1, ev.bursts !== undefined ? ev.bursts | 0 : defaults.bursts);
this._runupGap = ev.burstGap !== undefined ? ev.burstGap : defaults.burstGap;
this._runupIndex = 0;
this._runupTimer = 0;
this._runupActive = true;
this._noteWaveSpawned(hzOf(hp, units));
this._lossHint = ev.hintOnLoss || this._lossHint;
}


_fireBoss(ev) {
const ctx = this.ctx;
if (this._bossWarmEv === ev) { this._bossWarmAt = -1; this._bossWarmEv = null; }
const boss = ctx.boss;
const w = ctx.world;
const run = ctx.run;
const mini = this._endless || !!ev.mini;
if (!mini) {
this._setPhase('bossIntro');
this._roadTarget = w.roadSpeedBase * WORLD.bossRoadFactor;
this._roadTweenFrom = w.roadSpeed;
this._roadTweenTo = this._roadTarget;
this._roadTweenDur = BOSSES.intro.roadLerp > 0 ? BOSSES.intro.roadLerp : 1e-6;
this._roadTweenT = 0;
this._bossReached = true;
} else if (this._phase === 'run' || this._phase === 'runup') {
this._setPhase('boss');
}
if (!boss) return;
const archetype = ev.archetype || bossIdOf(this._level);
const phases = ev.phases || archetypePhases(archetype);
const eBoss = this._endless ? endlessE(this._difficulty) : this._script.eBoss;
const union = unionMinionUnits(phases);



const minionHp = scaleHp(ev.minionHp || solveWaveHp(eBoss, w.roadSpeedBase, union, this._bandMid),
(this._endless ? this._miniMinionMult() : this._liveHpMult(eBoss) * this._lowSideMult(eBoss)) * (ev.minionHp ? 1 : (LEAK_MODEL.minionScale > 0 ? LEAK_MODEL.minionScale : 1)));
let hp = ev.hp;
if (!(hp > 0)) hp = roundBossHp((this._endless ? LEVELS.endless.miniBossHpPerE : BOSSES.hpPerE) * eBoss);




const hpScale = this._bossHpScale(eBoss);
const sq = BOSSES.squadScale;
hp = (sq && sq.minMult > 0 && sq.minMult < 1 && !this._endless) ? roundBossHp(hp * hpScale) : Math.max(hp, roundBossHp(hp * hpScale));
const tableHp = ev.hp > 0 ? ev.hp : roundBossHp(BOSSES.hpPerE * eBoss);
hp = this._bossUnderFloor(hp, tableHp, mini, eBoss);
const floored = this._bossTtkBand(hp, mini, eBoss);
run.bossTtkBand = floored > hp ? 1 : 0;
hp = floored;
run.bossHpScale = hpScale;
this._histogram('bossHpScale', hpScale);


let bossPhases = ev.phases;
if (this._endless) {
const en = LEVELS.endless;
const k = endlessPressure(this._difficulty);
const kHp = Math.pow(k, en.miniBossHpShare >= 0 ? en.miniBossHpShare : 1);
const kKills = Math.pow(k, en.miniBossKillsShare >= 0 ? en.miniBossKillsShare : 1);
if (kHp > 1) hp = roundBossHp(hp * kHp);
if (kKills > 1) bossPhases = pressurePhases(ev.phases || phases, kKills);
}

this._bossArch = archetype;
this._codexSeen('boss.' + archetype, false);
this._codexSeen('hud.bossbar', false);

const spec = { id: ev.id || ('boss.' + archetype), archetype, hp, phases: bossPhases, minionHp, mini };
const vc = BOSSES.valve && BOSSES.valve.campaign;
if (vc && !mini) {
const ms = isFinale(this._level);
spec.enrageExtra = enrageExtra(vc, archetype, (this.ctx.squad ? this.ctx.squad.count : 0) / (eBoss * (this._script.toll ? BOSSES.tollRef : 1)));
spec.valveAfter = (ms && vc.afterMilestone > 0 ? vc.afterMilestone : vc.after) + spec.enrageExtra - ctx.hard.fuseS;
spec.chew = Math.max(BOSSES.valve.perSec, Math.round((vc.perSecFrac || 0) * eBoss));
spec.chewRamp = vc.rampPerSec > 0 ? vc.rampPerSec : 0;
}


const cr = (ctx.squad ? ctx.squad.count : 0) / eBoss;
if (!mini) spec.capHp = Math.max(1, tableHp * this._bossHpScale(eBoss, Math.max(1, cr)) * Math.min(1, cr));
if (ev.x !== undefined) spec.x = ev.x;
if (ev.z !== undefined) spec.z = ev.z;
boss.spawn(spec);

if (mini && this._endless && LEVELS.endless.miniBossHold && LEVELS.endless.miniBossHold.releaseM >= 0) this._holdOn = true;
const squad = ctx.squad;
run.countAtBoss = squad ? squad.count : 0;
this._histogram('countAtBoss', run.countAtBoss);
}


_armBossWarm(events, from) {
for (let i = from; i < events.length; i++) {
const ev = events[i];
if (ev.type !== 'boss') continue;
this._bossWarmEv = ev;
this._bossWarmAt = Math.max(0, ev.at - BOSS_WARM_LEAD_M);
return;
}
}








_warmBossPath() {
const ev = this._bossWarmEv;
this._bossWarmAt = -1;
this._bossWarmEv = null;
if (!ev || !this.ctx.boss) return;
try {
const w = this.ctx.world;
const archetype = ev.archetype || bossIdOf(this._level);
const phases = ev.phases || archetypePhases(archetype);
const eBoss = this._endless ? endlessE(this._difficulty) : this._script.eBoss;
const union = unionMinionUnits(phases);
scaleHp(ev.minionHp || solveWaveHp(eBoss, w.roadSpeedBase, union, this._bandMid), this._endless ? this._miniMinionMult() : this._liveHpMult(eBoss) * this._lowSideMult(eBoss));
const hp = ev.hp > 0 ? ev.hp : roundBossHp(BOSSES.hpPerE * eBoss);
this._bossTtkBand(this._bossUnderFloor(roundBossHp(hp * this._bossHpScale(eBoss)), hp, this._endless || !!ev.mini, eBoss), this._endless || !!ev.mini, eBoss);
if (this._endless) pressurePhases(phases, 2);
} catch (err) {
warnOnce('level.bossWarm', 'boss warm-up failed: ' + (err && err.message ? err.message : err));
}
}












_bossHpScale(E, atRatio) {
const ctx = this.ctx;
const sq = BOSSES.squadScale, sh = BOSSES.shopScale;
let scale = 1;
const ratio = atRatio > 0 ? atRatio : Math.max(0, ctx.squad ? ctx.squad.count : 0) / Math.max(1, E);
if (sq) scale *= clamp(Math.pow(ratio, sq.exp), (sq.minMult > 0 && !this._endless) ? sq.minMult : 1, sq.maxMult);
if (sh) {
const pr = ctx.profile;
const m = pr ? (pr.fireRate / FIRE.rateBase) * pr.damage * pr.bossDamage : 1;



scale *= clamp(Math.pow(m > 0 ? m : 1, sh.exp * (sh.fade === false && !this._endless ? 1 : Math.min(1, ratio))), 1, sh.maxMult);
}
return scale;
}


_bossUnderFloor(hp, tableHp, mini, eBoss) {
const band = BOSSES.ttkBand;
const uf = band && band.under;
if (!uf || !(bossUnderT(this._level) > 0) || mini || this._endless) return hp;
const pr = this.ctx.profile;
const c = this.ctx.squad ? this.ctx.squad.count : 0;
const eR = eBoss * (this._script.toll ? BOSSES.tollRef : 1);
if (!pr || !(c > 0) || !(eBoss > 0) || c >= eR) return hp;
const r = Math.max(uf.minRatio > 0 ? uf.minRatio : 0.25, c / eR);
const mult = tableHp > 0 ? tableHp / (BOSSES.hpPerE * eBoss) : 1;
const dpsE = eR * pr.fireRate * pr.damage * pr.bossDamage * band.acc;

const eff = uf.effStatic > 1 && !this._runCounted() ? uf.effStatic : 1;
const floor = roundBossHp(dpsE * bossUnderT(this._level) * mult * Math.pow(1 / r, (uf.k > 0 ? uf.k : 2) - 1) * eff);
return floor > hp ? floor : hp;
}
















_bossTtkBand(hp, mini, eBoss) {
const band = BOSSES.ttkBand;
if (!band || mini || this._endless) return hp;
const ctx = this.ctx;
const pr = ctx.profile;
const c = ctx.squad ? ctx.squad.count : 0;
if (!pr || !(c > 0)) return hp;
const m = (pr.fireRate / FIRE.rateBase) * pr.damage * pr.bossDamage;
const shop = Math.pow(m > 0 ? m : 1, -band.shopExp);
const dps = c * pr.fireRate * pr.damage * pr.bossDamage * band.acc;






let base = hp;
if (band.weakMin > 0) {
const weak = roundBossHp(dps * band.weakMin * shop);
if (weak > base) base = weak;
}
if (c < band.fromRatio * eBoss) return base;
const tMin = (isFinale(this._level) ? band.milestoneMin : band.min) * shop;
const floor = roundBossHp(dps * tMin);
if (!(floor > base)) return base;
const fade = band.fadeWidth > 0 ? (c / eBoss - band.fromRatio) / band.fadeWidth : 1;
return fade >= 1 ? floor : roundBossHp(base + (floor - base) * fade);
}








_miniMinionMult() {
const mm = LEVELS.endless.miniMinions;
if (!mm) return this._liveHpMult(endlessE(this._difficulty));
let mult = mm.hpMult > 0 ? mm.hpMult : 1;
if (mm.pressureShare > 0) mult *= Math.pow(endlessPressure(this._difficulty), mm.pressureShare);
const prof = this.ctx.profile;
if (prof && mm.profileExp > 0) {
const p = (prof.fireRate / FIRE.rateBase) * prof.damage;
if (p > 0) mult *= Math.pow(p, mm.profileExp);
}
return mult;
}








_liveHpMult(eSolved) {
const ctx = this.ctx;
const en = LEVELS.endless;
let mult = 1;


let exp = this._endless && en.profileExp >= 0 ? en.profileExp : LEAK_MODEL.profileExp;
if (!this._endless) exp = profileExpOf(this._level);
const prof = ctx.profile;
if (prof && exp > 0) {
const p = (prof.fireRate / FIRE.rateBase) * prof.damage;

if (p > 0 && this._endless) mult *= Math.pow(p, exp);
else if (p > 0) {
if (this._pExpLevel !== this._level) { this._pExpLevel = this._level; this._pExp = shopOf(expectedRanksOf(this._level)).p; }
mult *= shopComp(p, this._pExp, exp, LEAK_MODEL.surplusExp);
}
}
if (this._endless) {
const eD = eSolved > 0 ? eSolved : endlessE(this._difficulty);
const c = ctx.squad ? ctx.squad.count : 0;

const live = en.liveExp >= 0 ? en.liveExp : 1;
if (c > eD && live > 0) mult *= Math.pow(c / eD, live);
mult *= endlessDesignMult(this._difficulty);
const leak = endlessBand(this._difficulty, this._bandMid);

const q = LEAK_MODEL.leakExp > 0 ? LEAK_MODEL.leakExp : 1;
mult *= Math.pow((1 - this._bandMid) / Math.max(0.05, 1 - leak), q) * leakCalib(leak) / leakCalib(this._bandMid);

const pz = en.pressure;
mult *= Math.pow(endlessPressure(this._difficulty), pz && pz.hpShare >= 0 ? pz.hpShare : 1);
}
return mult;
}








_lowSideMult(E) {
const ls = LEAK_MODEL.lowSide;
if (!ls || this._endless || LEVELS.authored[this._level] || !(E > 0)) return 1;
const c = this.ctx.squad ? this.ctx.squad.count : 0;
if (!(c < E)) return 1;
return Math.pow(Math.max(ls.floor, c / E), ls.exp);
}





_bindEvent(eid, ev) {
const slot = eid & SLOT_MASK;
if (slot >= EVENT_SLOTS) return;
this._evIds[slot] = eid;
this._evScript[slot] = ev;
}


_scriptEventFor(eid) {
const slot = eid & SLOT_MASK;
if (slot < EVENT_SLOTS && this._evIds[slot] === eid) return this._evScript[slot];
return this._pendingEvent;
}


_gateSlot(gate) {
if (!gate) return -1;
const slot = gate.id & SLOT_MASK;
if (slot >= GATE_SLOTS || this._gateIds[slot] !== gate.id) return -1;
return slot;
}


_closeGate(slot) {
const hits = this._gateHits[slot];
const run = this.ctx.run;
run.hitsPerGate.push(hits);
this._histogram('hitsPerGate', hits);
this._gateIds[slot] = -1;
this._gateLane[slot] = null;
this._gateHits[slot] = 0;
this._gateEv[slot] = -1;
}






_onGateEvent(p) {
if (this._phase === 'idle') return;
const ev = this._pendingEvent;
if (ev) this._bindEvent(p.eventId, ev);
}

_onGateSpawn(p) {
if (this._phase === 'idle') return;
const gate = p.gate;
if (!gate) return;
const slot = gate.id & SLOT_MASK;
if (slot >= GATE_SLOTS) return;
const ev = this._scriptEventFor(p.eventId);
const lanes = ev ? ev.lanes : null;
this._gateIds[slot] = gate.id;
this._gateLane[slot] = (lanes && p.laneIndex >= 0 && p.laneIndex < lanes.length) ? lanes[p.laneIndex] : null;
this._gateHits[slot] = 0;
this._gateEv[slot] = p.eventId >= 0 ? p.eventId : -1;




if (gate.op === '/') {
const lane = this._gateLane[slot];
if (!lane || !(lane.cap <= 1)) this.showHint('div', gate.base, this._gateHold(p.eventId));
}
if (gate.op === 'max') this.showHint('toll', undefined, this._gateHold(p.eventId));


const cid = GATE_CODEX[gate.op];
if (cid) this._codexSeen(cid, false);
if (gate.op === 'item' && gate.item) this._codexSeen(gate.item, true);
}


_onGateStep(p) {
if (this._phase === 'idle' || !p || !p.gate) return;
if (p.gate.op === '/' && p.mult === 1) {
this._codexSeen('gate.zero', true);
this._lesserResolved(p.gate);
}
}





_lesserResolved(gate) {
if (this._lesserEv < 0) return;
const slot = this._gateSlot(gate);
if (slot < 0 || this._gateEv[slot] !== this._lesserEv) return;
this._release(this._lesserEv);
this._lesserEv = -1;
}


_onGateHit(p) {
const slot = this._gateSlot(p.gate);
if (slot < 0) return;
this._gateHits[slot] += p.weight > 0 ? p.weight : 1;
const lane = this._gateLane[slot];
if (lane && lane.hintOnHit) this.showHint(lane.hintOnHit);
}

_onGateMax() {
if (this._phase === 'idle') return;
this.ctx.run.gatesMaxed++;
this._codexSeen('gate.max', true);
}

_onGateFlip(p) {
if (this._phase === 'idle') return;
this.ctx.run.gatesFlipped++;
if (p && p.gate && p.gate.op === '-') this._lesserResolved(p.gate);
}


_onGatePass(p) {
if (this._phase === 'idle') return;
if (this._phase === 'lost' || this._phase === 'won') return;
const run = this.ctx.run;
run.gatesPassed++;

if ((p.op === '-' || p.op === '/') && p.after < p.before && !(p.other && p.other.op === 'max')) run.lostToRed += p.before - p.after;
const gate = p.gate;
if (gate) {

const base = Math.abs(gate.base);
let ratio = 1;
if (base > 0) ratio = (gate.op === 'x' || gate.op === '/') ? Math.abs(gate.mult) / base : Math.abs(gate.value) / base;
run.finalVsBase.push(ratio);
this._histogram('finalVsBase', ratio);
}
const slot = this._gateSlot(gate);
if (slot >= 0) {
this._release(this._gateEv[slot] >= 0 ? this._gateEv[slot] : null);
if (this._gateEv[slot] === this._lesserEv) this._lesserEv = -1;
const lane = this._gateLane[slot];
if (lane) {
const onPass = lane.hintOnPass;

if (onPass && onPass.id && p.after >= (onPass.ifCountAtLeast !== undefined ? onPass.ifCountAtLeast : 0)) this.showHint(onPass.id, gate ? gate.mult : undefined);
if (lane.hintIfOtherBetter && p.other && p.other.wouldBe > p.after) this.showHint(lane.hintIfOtherBetter);
}
this._closeGate(slot);
}
if (this._endless) run.score += SCORE.endless.gate * run.streakMult * this._scorePressure();
}

_onGateMiss(p) {
const slot = this._gateSlot(p.gate);
if (slot < 0) return;
if (this._phase !== 'idle') this._release(this._gateEv[slot] >= 0 ? this._gateEv[slot] : null);
if (this._gateEv[slot] === this._lesserEv) this._lesserEv = -1;
this._closeGate(slot);
}


_onZombieDie(p) {
if (this._phase === 'idle') return;
if (p.cause === 'cleanup' || p.cause === 'bite') return;
const run = this.ctx.run;
run.kills++;
if (run.killsByType[p.type] !== undefined) run.killsByType[p.type]++;
if (this._endless) run.score += SCORE.endless.kill * run.streakMult * this._scorePressure();
}


_onCoinPickup(p) {
if (this._phase === 'idle' || this._finished) return;
if (this._committed && !this._committing) return;

if (this._phase === 'lost' && LOST_BLOCKED_SOURCES.indexOf(p.source) !== -1) return;
if (p.source === 'kill') this.ctx.run.killCoins += p.amount;
this._addCoins(p.amount, p.source);
}


_onCrowdKills(p) {
if (this._phase === 'idle' || this._finished || !p) return;
if (this._committed && !this._committing) return;
const run = this.ctx.run;
run.kills += p.n | 0;
if (p.coins > 0) { run.killCoins += p.coins; this._addCoins(p.coins, 'kill'); }
}


_onItemGrant(p) {
if (this._phase === 'idle' || !p) return;
const e = PICKUPS.eventItems[p.id];
if (e && e.kits > 0) this.ctx.run.kits += e.kits;
}








_addCoins(n, source) {
const ctx = this.ctx;
const run = ctx.run;
let mult = 1;
const cms = ECONOMY.coinMultSources;
for (let i = 0; i < cms.length; i++) {
if (cms[i] === source) { mult *= ctx.profile ? ctx.profile.coinMult : 1; break; }
}
if (this._endless) mult *= ECONOMY.endlessPayout;
else if (run.replay) mult *= ECONOMY.replayPayout;
mult *= this._hardPay;

if (!this._endless && source === 'kill' && (this._phase === 'boss' || this._phase === 'bossIntro') && ECONOMY.bossFightKillMult >= 0) mult *= ECONOMY.bossFightKillMult;
const raw = n * mult;
if (!(raw > 0)) return;
const key = ECONOMY.breakdownOf[source];
let b = COIN_BUCKETS.indexOf(key !== undefined && run.breakdown[key] !== undefined ? key : 'bonus');
if (b < 0) b = COIN_BUCKETS.length - 1;
this._coinRaw[b] += raw;
const whole = Math.floor(this._coinRaw[b] + 1e-9);
const delta = whole - this._coinPaid[b];
if (delta <= 0) return;
this._coinPaid[b] = whole;
this._creditCoins(b, delta, source);
}


_creditCoins(b, delta, source) {
const ctx = this.ctx;
const run = ctx.run;
run.coins += delta;
run.breakdown[COIN_BUCKETS[b]] += delta;
const save = ctx.save;
P_COINS.total = (save && save.data ? save.data.coins : 0) + run.coins;
P_COINS.runTotal = run.coins;
P_COINS.delta = delta;
P_COINS.source = source;
ctx.events.emit('coins:change', P_COINS);
}


_settleCoins() {
let raw = 0, paid = 0;
for (let i = 0; i < COIN_BUCKETS.length; i++) { raw += this._coinRaw[i]; paid += this._coinPaid[i]; }
let residual = Math.round(raw) - paid;
while (residual > 0) {
let bi = -1, best = 0;
for (let i = 0; i < COIN_BUCKETS.length; i++) {
const rem = this._coinRaw[i] - this._coinPaid[i];
if (rem > best + 1e-9) { best = rem; bi = i; }
}
if (bi < 0) break;
this._coinPaid[bi] += 1;
this._creditCoins(bi, 1, COIN_BUCKETS[bi] === 'bonus' ? 'bonus' : 'settle');
residual--;
}
}

_onBossFight() {
if (this._phase === 'idle' || this._finished) return;
const run = this.ctx.run;
if (this._phase === 'bossIntro' || this._phase === 'run' || this._phase === 'runup') this._setPhase('boss');
run.bossStartTime = run.elapsed;



if (this._endless || this._modeOn) return;
this.showHint('boss');
if (this._storedCount() > 0) this.showHint('bossFire');
}


_storedCount() {
const w = this.ctx.weapons;
let stored = 0;
try { stored = w ? w.storedCount | 0 : 0; } catch (_) { stored = 0; }
return stored;
}










_onBossAttack(p) {
if (this._phase === 'idle' || this._finished || !p || this._modeOn) return;
if (p.kind === 'chew') { this._codexSeen('boss.valve', false); return; }
this._attackLesson(LESSON_OF[p.kind], p.delay);
}


_onZombieTelegraph(p) {
if (this._phase === 'idle' || this._finished || !p || p.kind !== 'spit') return;
this._attackLesson('dodge.acid', p.duration);
}


_attackLesson(id, delay) {
if (!id) return;
const ctx = this.ctx;
const save = ctx.save, run = ctx.run, fx = ctx.fx;
const d = delay > 0 ? delay : 0;
const S = JUICE.slowmo.bossTutorial;
const fresh = !!(save && !save.hintDone(id) && run && run.hintsShown && run.hintsShown.indexOf(id) === -1);
const slow = fresh && !!S && S[0] > 0 && S[0] < 1 && d > 0 && !!fx && typeof fx.slowmo === 'function';
const theatre = slow ? d / S[0] + S[1] : d;
HOLD.hold = theatre + (JUICE.ui.hintHoldPadSeconds > 0 ? JUICE.ui.hintHoldPadSeconds : 0);
HOLD.until = null;
HOLD.priority = true;
HOLD.event = -1;

if (this.showHint(id, this._storedCount(), HOLD) && slow) fx.slowmo(S[0], d / S[0] + S[1]);
}


_onBossPhase(p) {
if (this._phase === 'idle' || this._finished || !p) return;
let a = this._bossArch;
const arch = BOSSES.archetypes[a];
if (arch && arch.base) a = arch.base;
const table = PHASE_HINT[a];
const id = table ? table[p.phase | 0] : null;
if (id && HINTS[id] !== undefined) this.showHint(id);
}


_onZombieSpawn(p) {
if (this._phase === 'idle' || !p) return;
const k = TYPES.indexOf(p.type);
if (k < 0 || this._zSeenRun[k]) return;
this._zSeenRun[k] = 1;
this._codexSeen(ZOMBIE_CODEX[k], false);
}








_onItemPickup(p) {
if (this._phase === 'idle' || !p) return;
this._crateHintUp = false;
this._release(RELEASE_CRATE);
if (p.duplicate) { this._codexSeen('pickup.duplicate', false); return; }
const id = p.item;
if (typeof id !== 'string') return;
this._codexSeen(id, true);
if (id.indexOf('weapon.') === 0 || HINTS[id] === undefined) return;
if (this._runCards.indexOf(id) !== -1) {
const save = this.ctx.save, eng = this.ctx.engine;

if (save && typeof save.markHint === 'function' && !(eng && typeof eng.inputIdleS === 'function' && eng.inputIdleS() > JUICE.ui.hintIdleS)) save.markHint(id);
return;
}
this.showHint(id);
}






_onWeaponStored() {
if (this._phase === 'idle') return;
this.showHint('fire');
this._codexSeen('ctl.fire', false);
this._codexSeen('hud.fire', false);
}


_onWeaponStart(p) {
if (this._phase === 'idle' || !p || typeof p.id !== 'string') return;
this._fires++;
this._codexSeen('hud.pills', false);
if (HINTS[p.id] === undefined) return;

HOLD.hold = 0;
HOLD.until = p.id;
HOLD.priority = false;
HOLD.event = -1;
this.showHint(p.id, undefined, HOLD);
}






_onBossDead() {
if (this._phase === 'idle' || this._finished) return;
const ctx = this.ctx;
const run = ctx.run;
if (run.bossStartTime >= 0) {
run.bossSeconds = run.elapsed - run.bossStartTime;
this._histogram('bossTtk', run.bossSeconds);
}
if (this._endless) {
run.miniBossKills++;
run.score += SCORE.endless.miniBoss * run.streakMult * this._scorePressure();
if (this._phase === 'boss') this._setPhase('run');
this._roadTarget = ctx.world.roadSpeedBase;
this._releaseHold();
return;
}
if (this._phase === 'won' || this._phase === 'lost') return;
this._setPhase('won');
if (!this._cause) this._cause = 'boss';
const squad = ctx.squad;
run.survivors = squad ? squad.count : 0;
if (squad) squad.setInvulnerable(Infinity);
if (ctx.zombies) ctx.zombies.killAll('cleanup');
this._finishAt = this._theatreNow() + BOSSES.death.resultsAfterMs;
}


_onSquadLoss(p) {
if (this._phase === 'idle') return;
const run = this.ctx.run;
run.soldiersLost++;
this._lossesThisWave++;
if (this._endless) { run.streakMult = 1; run.streakSeconds = 0; }
if (p.cause === 'bite' && this._lossHint) {
const id = this._lossHint;
this._lossHint = null;
this.showHint(id);
}
}


_onSquadDead() {
if (this._phase === 'idle' || this._finished) return;
if (this._phase === 'won' || this._phase === 'lost') return;
const ctx = this.ctx;
this._setPhase('lost');
if (!this._cause) this._cause = 'squad';
this._deathDistance = ctx.world.distance;
if (ctx.fx) ctx.fx.slowmo(JUICE.slowmo.squadDead[0], JUICE.slowmo.squadDead[1]);
this._finishAt = this._theatreNow() + GAMEOVER_RESULTS_MS;
}

_onSquadCount(p) {
if (this._phase === 'idle') return;
const run = this.ctx.run;
if (p.count > run.peakSquad) run.peakSquad = p.count;
}


_histogram(key, value) {
const dbg = this.ctx.debug;
if (!dbg || !dbg.enabled) return;
P_HISTO.key = key;
P_HISTO.value = value;
this.ctx.events.emit('debug:histogram', P_HISTO);
}












finish(won, cause) {
if (this._finished || this._finishing) return;
if (cause) this._cause = cause;
if (this._phase !== 'won' && this._phase !== 'lost' && this._phase !== 'idle') {
if (won) this._onBossDead(); else this._onSquadDead();
return;
}
this._finishing = true;
this._finishAt = 0;
this._runupActive = false;
this._lossHint = null;
this._partCount = 0;
this._commit(won);
if (this._endless) this._presentEndless();
else if (won) this._presentWon();
else this._presentLost();
this._finished = true;
this._finishing = false;
}


_commitPending() {
if (this._committed || this._finished) return;
if (this._phase !== 'won' && this._phase !== 'lost') return;
this._commit(this._phase === 'won');
}


_commit(won) {
if (this._committed) return;
const run = this.ctx.run;

if (this._waveCount > 0) {
run.lostPerWave.push(this._lossesThisWave);
this._histogram('lostPerWave', this._lossesThisWave);
this._lossesThisWave = 0;
this._waveCount = 0;
}
this._committing = true;
try {
if (this._endless) this._commitEndless();
else if (won) this._commitWon();
else this._commitLost();
} finally {
this._committing = false;
this._committed = true;
if (this._modeOn) this._mode.end();
}
}


_modeStat() {
const s = STAT;
s.holdActions = 0; s.holdSurgeWindows = 0; s.staggers = 0; s.lineHeld = false; s.kits = 0; s.kills = 0; s.total = 0; s.surgesCleared = 0;
s.presses = 0; s.score = 0; s.bonus = 0;
s.eased.fill(false);
this._mode.stat(s);
return s;
}


_modeScore(s, won) {
return s ? (won && s.lineHeld ? SCORE.hold.lineHeld : 0) + SCORE.hold.stagger * (s.staggers | 0) + Math.round(s.score > 0 ? s.score : 0) : 0;
}


_typeData(d, stat) {
const t = this._type, s = this._script;
d.typeKey = t.key; d.base = t.base; d.night = t.night; d.finale = s.finale || 'boss'; d.eTarget = s.eTarget > 0 ? s.eTarget : s.eBoss;
d.stat = stat ? Object.assign({}, stat, { eased: stat.eased.slice() }) : null;
d.cause = this._cause; d.firstMeet = this._firstMeet; d.retypeReward = this._retype; d.assistK = this._assistK;
return d;
}

_statsPartial(payout) {
const run = this.ctx.run;
return { runs: 1, kills: run.kills, gatesPassed: run.gatesPassed, coinsEarned: payout, playSeconds: run.elapsed };
}


_emitBonus(amount, source) {
const squad = this.ctx.squad;
P_BONUS.source = source || 'bonus';
P_BONUS.amount = amount;
P_BONUS.x = squad ? squad.x : 0;
P_BONUS.y = SQUAD.label.y;
P_BONUS.z = 0;
this.ctx.events.emit('coin:pickup', P_BONUS);
}

_commitWon() {
const ctx = this.ctx;
const run = ctx.run;
const save = ctx.save;
const level = this._level;
const eBoss = this._script.eBoss;
const type = this._type;

const eTarget = this._script.eTarget > 0 ? this._script.eTarget : eBoss;
const survivors = run.survivors;
const stat = this._modeOn ? this._modeStat() : null;
const metric = this._modeOn ? Math.round(this._mode.metric()) : survivors;


let stars = 1;
if (metric >= starNeed(eTarget, 2, level)) stars = 2;
if (metric >= starNeed(eTarget, 3, level, starThreeOf(level, type.key))) stars = 3;
run.stars = stars;



const surplus = Math.max(0, survivors - (ECONOMY.survivorFrom > 0 ? ECONOMY.survivorFrom : 0) * eTarget);
const starRaw = ECONOMY.levelBonus(level) * (1 + ECONOMY.starBonus[stars]) * LEVEL_TYPES[type.key].bonusMult;
const survRaw = surplus * (ECONOMY.survivorCoins > 0 ? ECONOMY.survivorCoins : 0);
this._emitBonus(Math.round(starRaw + survRaw));

const modeRaw = stat ? (stat.lineHeld ? HORDE_GEN.coins.lineHeldPerL * level : 0) + (stat.bonus > 0 ? stat.bonus : 0) : 0;
if (modeRaw > 0) this._emitBonus(Math.round(modeRaw));
if (stat && stat.kits > 0) this._emitBonus(Math.round(stat.kits * HORDE_GEN.coins.kitRefund), 'refund');
this._settleCoins();

run.score = SCORE.kill * run.killCoins + SCORE.peak * run.peakSquad + SCORE.survivor * survivors
+ SCORE.flipped * run.gatesFlipped + (run.lostToRed === 0 ? SCORE.noRedLoss : 0) + this._modeScore(stat, true);
const payout = run.coins;
if (save) {
save.addCoins(payout);
save.recordLevel(level, { stars, survivors, score: run.score, coins: payout, typeKey: type.key, metric });
save.recordModeRun(type.key, run.kills);
save.setLastIncome(payout);
save.addStats(this._statsPartial(payout));
}
const hd = ctx.hard;
const newMark = hd.on && !!save && save.recordHard(level, stars, hd.mask, metric);
this._failStreak.delete(hd.on ? level + 1e4 : level);
if (!hd.on) this._assistStreak.delete(level);
const b = run.breakdown;




const pay = (run.replay ? ECONOMY.replayPayout : 1) * this._hardPay;
const bonusStars = clamp(Math.round(starRaw * pay), 0, b.bonus);
const bonusMode = clamp(Math.round(modeRaw * pay), 0, b.bonus - bonusStars);

this._resultData = this._typeData({
level, stars, coins: payout, survivors, eBoss, score: run.score, endless: false, metric,
breakdown: { kills: b.kills, gates: b.gates, piles: b.piles, boss: b.boss, bonus: b.bonus, bonusStars, bonusSurvivors: b.bonus - bonusStars - bonusMode, bonusMode },
hard: hd.on ? { mask: hd.mask, pct: Math.round(this._hardPay * 100 - 100), newMark } : null,
}, stat);
}

_presentWon() {
const d = this._resultData;
if (!d) return;
this._codexSeen('hud.stars', false);
this.ctx.state.set('complete', d);
Object.assign(P_COMPLETE, d);
this.ctx.events.emit('level:complete', P_COMPLETE);
}







_commitLost() {
const ctx = this.ctx;
const run = ctx.run;
const save = ctx.save;
const script = this._script;
const level = this._level;
const type = this._type;
this._settleCoins();
const dist = this._deathDistance >= 0 ? this._deathDistance : ctx.world.distance;
const runFrac = script.length > 0 ? clamp(dist / script.length, 0, 1) : 0;


const share = LEVEL_TYPES[type.key].runShare > 0 ? LEVEL_TYPES[type.key].runShare : 1;
const fraction = !this._mode || this._mode.keepsRun === true ? runFrac
: (this._modeOn ? share + (1 - share) * clamp(this._mode.fraction(), 0, 1) : share * runFrac);
const stat = this._modeOn ? this._modeStat() : null;
const idle = !this._runTouched();
const consolation = idle ? 0 : Math.round(ECONOMY.levelBonus(level) * ECONOMY.failBonusFrac * fraction * LEVEL_TYPES[type.key].bonusMult);
if (consolation > 0) {
this._emitBonus(consolation);
this._settleCoins();
}
const payout = idle ? 0 : Math.floor(run.coins * ECONOMY.gameOverKeep + 1e-9);
run.score = SCORE.kill * run.killCoins + SCORE.peak * run.peakSquad + SCORE.flipped * run.gatesFlipped
+ (run.lostToRed === 0 ? SCORE.noRedLoss : 0) + this._modeScore(stat, false);
if (save) {
save.addCoins(payout);
save.recordModeRun(type.key, run.kills);
save.addStats(this._statsPartial(payout));
}


const counted = this._runCounted();
const hard = ctx.hard.on, fk = hard ? level + 1e4 : level;
this._failStreak.set(fk, (this._failStreak.get(fk) | 0) + 1);
if (counted && !hard) this._assistStreak.set(level, (this._assistStreak.get(level) | 0) + 1);
this._resultData = this._typeData({ level, fraction, coinsKept: payout, idle, endless: false, counted, hard }, stat);
}


_runTouched() {
const a = this.activity, input = this.ctx.input, as = LEVELS.curve.assist;
if (a.decisions > 0 || this._fires > 0) return true;
if (input && input.activityM - this._actM0 >= (as && as.minTravelM > 0 ? as.minTravelM : 1)) return true;
const s = this._modeOn ? this._modeStat() : null;
return !!s && (s.holdActions > 0 || s.presses > 0);
}

_presentLost() {
const d = this._resultData;
if (!d) return;
this.ctx.state.set('gameover', d);
Object.assign(P_FAILED, d);
this.ctx.events.emit('level:failed', P_FAILED);
}

_commitEndless() {
const ctx = this.ctx;
const run = ctx.run;
const save = ctx.save;
this._settleCoins();

const distance = Math.round(this._deathDistance >= 0 ? this._deathDistance : ctx.world.distance);
const score = Math.round(run.score);
run.score = score;
const payout = run.coins;
const prevBest = (save && save.data && save.data.endless) ? save.data.endless.bestScore | 0 : 0;
const newBest = score > prevBest;
const best = Math.max(prevBest, score);
run.newBest = newBest;
if (save) {
save.addCoins(payout);
save.recordEndless({ distance, score });
save.addStats(this._statsPartial(payout));
}
this._resultData = { endless: true, distance, score, best, coins: payout, chunks: run.chunks, newBest };
}

_presentEndless() {
const d = this._resultData;
if (!d) return;
this.ctx.state.set('complete', d);
P_END.distance = d.distance;
P_END.score = d.score;
P_END.best = d.best;
P_END.coins = d.coins;
P_END.chunks = d.chunks;
P_END.newBest = d.newBest;
this.ctx.events.emit('endless:end', P_END);
}





_trackActivity() {
const ctx = this.ctx;
const gates = ctx.gates, inp = ctx.input;
if (!gates || !inp) return;
const tx = inp.targetX || 0;
const ev = gates.activeEvent;
if (!ev) { this._actEv = -1; this._actPrevX = tx; return; }
if (ev.id !== this._actEv) {
this._actEv = ev.id; this._actTravel = 0; this._actMoved = false; this._actDone = false;
this._actLane = nearestLane(ev, tx); this._actPrevX = tx;
return;
}
if (this._actDone || this._actMoved) { this._actPrevX = tx; return; }
this._actTravel += Math.abs(tx - this._actPrevX);
this._actPrevX = tx;
const as = LEVELS.curve.assist;
if (this._actTravel >= (as && as.minTravelM > 0 ? as.minTravelM : 2) || nearestLane(ev, tx) !== this._actLane) this._actMoved = true;
}


_onGateCommit() {
if (this._actDone || this._actEv < 0) return;
this._actDone = true;
this.activity.eventsReached++;
if (this._actMoved) this.activity.decisions++;
}


addActivity(decisions, events) {
if (decisions > 0) this.activity.decisions += decisions;
if (events > 0) this.activity.eventsReached += events;
}



_runCounted() {
const as = LEVELS.curve.assist;
if (!as) return true;
const a = this.activity;
if (a.decisions >= Math.max(as.minDecisions | 0, Math.ceil((as.minShare > 0 ? as.minShare : 0) * a.eventsReached - 1e-9))) return true;
const s = this._modeOn ? this._modeStat() : null;
return !!s && s.holdActions >= Math.max(1, as.holdActions | 0) && s.holdSurgeWindows >= Math.max(1, as.holdSurges | 0);
}



_assistSteps() {
if (this._endless) return 0;
const c = LEVELS.curve;
const fails = this._assistStreak.get(this._level) | 0;
if (!(c.assistAfterFails > 0) || fails < c.assistAfterFails) return 0;
const kind = LEVEL_TYPES[this._type.key].assist;
const cap = kind === 'kits' ? HORDE_GEN.assist.maxSteps : (kind === 'soldiers' ? c.assistMaxSteps : MODE_ASSIST_STEPS);
return Math.min(cap > 0 ? cap : 1, fails - c.assistAfterFails + 1);
}







_applyAssist() {
this._assistSoldiers = 0;
const c = LEVELS.curve;


const steps = this._assistK;
if (!(steps > 0) || LEVEL_TYPES[this._type.key].assist !== 'soldiers') return;
const n = Math.ceil(c.assistStartFrac * this._script.eBoss * steps);
const squad = this.ctx.squad;
if (!squad || !(n > 0)) return;
squad.addSoldiers(n, 'assist');
this._assistSoldiers = n;
this.ctx.run.assist = n;


if (typeof c.assistHint === 'function') {
P_HINT.id = 'assist';
P_HINT.text = c.assistHint(n);
P_HINT.hold = 0; P_HINT.until = null; P_HINT.priority = false; P_HINT.event = -1;
this.ctx.events.emit('hint:show', P_HINT);
}
}
}
