/* Gate Rush 1.7.2 (c) 2026 mrvk64. All rights reserved. */










































import { Rng, clamp, roundDesign, shopComp } from './util.js';
import {
WORLD, GATE_RULES, ZOMBIES, LEAK_MODEL, WAVE_WEIGHTS, WAVE_PATTERNS, WAVE_RULES, LEAK_BANDS,
BOSSES, PICKUP_SCHEDULE, PICKUPS, LEVELS, HINTS, UPGRADES, FIRE, bossIdOf, isFinale, expectedRanksOf, lateRise, bossUnderT, eBossOf, enrageExtra,
LEVEL_TYPES, levelTypeOf, ESCORT_GEN, starNeed, starThreeOf,
} from './data.js';
import { holdSpec, generateHoldScript } from './holdgen.js';
import { escortBuild } from './escortgen.js';
import { chaseSpec, chaseCheck, chaseHarden, generateChaseScript } from './chasegen.js';








function num(v, d) { return Number.isFinite(v) ? v : d; }

const GEN_DATA = GATE_RULES.generation;
const CURVE_DATA = LEVELS.curve;
const GENERATOR_DATA = CURVE_DATA.generator || {};

const TRACE_TOLERANCE = num(CURVE_DATA.traceTolerance, 0.15);

const CAUTIOUS_HITS = num(GEN_DATA.cautiousHits, 0.3);


const DESIGN_HITS = num(GEN_DATA.designHits, 0.75);


const LG = GEN_DATA.lineGuards || {};
const LINE_GUARDS = {
maxTarget: num(LG.maxTarget, 1.3), maxWeight: num(LG.maxWeight, 5),
cautiousTarget: num(LG.cautiousTarget, 0.3), cautiousWeight: num(LG.cautiousWeight, 0.3),
};

let ITEM_A_SCALE = [0.5, 1.3];
for (let i = 0; i < GEN_DATA.patterns.length; i++) {
const p = GEN_DATA.patterns[i];
if (p.id === 'itemPlus' && Array.isArray(p.aScale)) ITEM_A_SCALE = p.aScale;
}

const FI = GEN_DATA.faceItem || {};
const FACE_ITEM = { mult: num(FI.mult, 1.15), add: num(FI.add, 2) };

const INTRO_HP_FRAC = num(WAVE_RULES.introHpFrac, 0.8);

const CAUTIOUS_FLOOR = num(CURVE_DATA.cautiousFloor, 0.2);

const WEAK_LINE_FAIL = num(CURVE_DATA.weakLineFail, 0.02);



const GEN_ATTEMPTS = num(GENERATOR_DATA.attempts, 24);
const GEN_ATTEMPTS_WEAK = Math.max(GEN_ATTEMPTS, num(GENERATOR_DATA.weakAttempts, GEN_ATTEMPTS));
const SPEC_TRIES = num(GENERATOR_DATA.specTries, 8);

const SHRINK_STEPS = num(GENERATOR_DATA.shrinkSteps, 40);
const GB = GENERATOR_DATA.gainBand || {};
function gainTol(b, lo, hi) { return { lo: Math.log(num(b && b[0], lo)), hi: Math.log(num(b && b[1], hi)) }; }
const GAIN_TOL = {
early: gainTol(GB.early, 1.2, 1.45),
mid: gainTol(GB.mid, 1.15, 1.25),
near: gainTol(GB.near, 1.1, 1.1),
last: gainTol(GB.last, 1.05, 1.05),
};
const SURVIVE_MULT = num(GENERATOR_DATA.surviveMult, 2);
const U_STEPS = num(GENERATOR_DATA.uSteps, 20);

const PATTERN_WEIGHTS = {};
for (const id in WAVE_PATTERNS) PATTERN_WEIGHTS[id] = num(WAVE_PATTERNS[id].weight, 0);

const GUARDS = GEN_DATA.guards || { popFraction: 1 / 3, min: 2, max: 6, costShare: 0.5, plusMultChance: 0.4, plusMultFromBand: 1 };

const COIN_LINE_EVERY_GATES = num(CURVE_DATA.coinLineEveryGates, 2);



const INTRO_SEARCH_M = LEVELS.curve.introSearchM;
const INTRO_SHIFT_STEP_M = LEVELS.curve.introShiftStepM;
const INTRO_SHIFT_MAX_M = LEVELS.curve.introShiftMaxM;

const CRATE_HINT_AFTER_M = num(CURVE_DATA.crateHintAfterM, 30);

const PICKUP_CLEAR_M = num(CURVE_DATA.pickupClearM, 15);

const ENDLESS_CRATES_PER_CHUNK = num(LEVELS.endless.crates, 1);
const ENDLESS_COIN_LINES_PER_CHUNK = num(LEVELS.endless.coinLines, 1);

const WAVE_POOL_SHARE = Math.max(1, num(LEVELS.endless.wavePoolShare, 4));



const ENDLESS_WAVES_MAX = Math.max(0, num(LEVELS.endless.waves.maxPerChunk, 0) | 0);
const ENDLESS_WAVE_SPACING_M = Math.max(0, num(LEVELS.endless.waves.minSpacingM, 0));

const BURST_WAVE_PERIOD = num(WAVE_RULES.burstEvery, 3);



const GREEDY_PROFILES = GATE_RULES.generation.greedyProfiles;


function profileAt(rank) {
return { s0: UPGRADES.squad.effect(rank), fire: UPGRADES.fireRate.effect(rank), dmg: UPGRADES.damage.effect(rank) };
}



const FORK_ATTEMPT_BASE = 101;
const FORK_ATTEMPT_STEP = 1013;
const FORK_CHUNK_BASE = 5003;
const FORK_CHUNK_STEP = 7919;
const FORK_OPENER = 30011;


const SECOND_SLOT_MAX_ERR = num(GEN_DATA.secondSlotMaxErr, 0.15);

const NO_STEER_PENALTY = num(GEN_DATA.noSteerPenalty, 2);

const MODE_FAIL_PENALTY = 1000;





const TYPES = ZOMBIES.common.types;
const SPAWN_DIST = -WORLD.spawnZ;

const WAVE_POOL_CAPACITY = (() => { let n = 0; for (let i = 0; i < TYPES.length; i++) n += Math.floor(ZOMBIES[TYPES[i]].pool / WAVE_POOL_SHARE); return n; })();
const GEN = GATE_RULES.generation;
const PATTERNS = GEN.patterns;
const RED_OPS = { '-': true, '/': true };
const TR = GEN.trade;
const LANE_COUNT = { single: 1, pair: 2, triple: 3 };

function patternById(id) {
for (let i = 0; i < PATTERNS.length; i++) if (PATTERNS[i].id === id) return PATTERNS[i];
return null;
}
const P_PLUSPLUS = patternById('plusPlus');
const P_PLUSMULT = patternById('plusMult');
const P_MINUSDIV = patternById('minusDiv');
const P_MULTMINUS = patternById('multMinus');
const P_PLUSMINUS = patternById('plusMinus');
const P_ITEMPLUS = patternById('itemPlus');


function roundBossHp(v) { return Math.round(v / BOSSES.hpRound) * BOSSES.hpRound; }


function roundE(v) { return Math.round(v / LEVELS.curve.eBoss.round) * LEVELS.curve.eBoss.round; }


function lerpRange(range, u) { return range[0] + (range[1] - range[0]) * u; }


function designValue(x) {
return clamp(roundDesign(x), GEN.minValue, GEN.maxValue);
}


function bandFor(L) {
for (let i = 0; i < LEAK_BANDS.length; i++) {
const b = LEAK_BANDS[i];
if (L >= b.L[0] && L <= b.L[1]) return b.band;
}
return LEAK_BANDS[LEAK_BANDS.length - 1].band;
}


function bandIndexFor(L) {
for (let i = 0; i < GEN.bands.length; i++) {
if (L >= GEN.bands[i][0] && L <= GEN.bands[i][1]) return i;
}
return GEN.bands.length - 1;
}


function newestType(L) {
let best = TYPES[0];
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
if (ZOMBIES[t].unlock <= L && ZOMBIES[t].unlock >= ZOMBIES[best].unlock) best = t;
}
return best;
}


function resolveArchetype(id) {
const own = BOSSES.archetypes[id];
if (!own) return null;
if (!own.base) return own;
const base = resolveArchetype(own.base);
const out = {};
for (const k in base) out[k] = base[k];
for (const k in own) if (k !== 'base') out[k] = own[k];
return out;
}


function unionMinionUnits(archetypeId) {
const arch = resolveArchetype(archetypeId);
const units = { walker: BOSSES.minionBurst.count };
if (!arch || !arch.phases) return units;
for (let p = 0; p < arch.phases.length; p++) {
const actions = arch.phases[p].onEnter;
if (!actions) continue;
for (let a = 0; a < actions.length; a++) {
const sp = actions[a].spawn;
if (!sp) continue;
for (const t in sp) units[t] = (units[t] || 0) + sp[t];
}
}
return units;
}







function endlessMinionUnits(archetypeId) {
const mm = LEVELS.endless.miniMinions;
if (!mm || !mm.sharedSolve) return unionMinionUnits(archetypeId);
const rot = BOSSES.endlessRotation;
const units = {};
for (let i = 0; i < rot.length; i++) {
const u = unionMinionUnits(rot[i]);
for (const t in u) if (!(units[t] >= u[t])) units[t] = u[t];
}
return units;
}








export function endlessPoolReserve(out) {
const res = out || {};
const r = LEVELS.endless.poolReserve;
let union = null;
if (!r) {
union = {};
const rot = BOSSES.endlessRotation;
for (let i = 0; i < rot.length; i++) {
const u = unionMinionUnits(rot[i]);
for (const t in u) if (!(union[t] >= u[t])) union[t] = u[t];
}
}
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const v = r ? r[t] : union[t];
res[t] = Math.max(0, Math.min(ZOMBIES[t].pool - 1, Number.isFinite(v) ? Math.floor(v) : 0));
}
return res;
}
const POOL_RESERVE = endlessPoolReserve({});


function unitStats(units, out) {
let n = 0, sumSpeed = 0, sumBite = 0, sumBase = 0;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const c = units[t] | 0;
if (c <= 0) continue;
const z = ZOMBIES[t];
n += c; sumSpeed += c * z.speed; sumBite += c * z.bite; sumBase += c * z.baseHp;
}
out.n = n;
out.sBar = n > 0 ? sumSpeed / n : 0;
out.bites = sumBite;
out.sumBase = sumBase;
return out;
}
const _stats = { n: 0, sBar: 0, bites: 0, sumBase: 0 };


function weightedIndex(rng, weights) {
let total = 0;
for (let i = 0; i < weights.length; i++) if (weights[i] > 0) total += weights[i];
if (total <= 0) return -1;
let r = rng.next() * total;
for (let i = 0; i < weights.length; i++) {
if (weights[i] <= 0) continue;
r -= weights[i];
if (r < 0) return i;
}
for (let i = weights.length - 1; i >= 0; i--) if (weights[i] > 0) return i;
return -1;
}


function waveSharesAt(L) {
const rows = WAVE_WEIGHTS;
let a = rows[0], b = rows[0], t = 0;
if (L >= rows[rows.length - 1].L) { a = b = rows[rows.length - 1]; }
else {
for (let i = 0; i < rows.length - 1; i++) {
if (L >= rows[i].L && L < rows[i + 1].L) {
a = rows[i]; b = rows[i + 1];
t = (L - a.L) / (b.L - a.L);
break;
}
}
}
const shares = new Array(TYPES.length);
let sum = 0;
for (let i = 0; i < TYPES.length; i++) {
const w = a.w[i] + (b.w[i] - a.w[i]) * t;
const ok = ZOMBIES[TYPES[i]].unlock <= L;
shares[i] = ok ? Math.max(0, w) : 0;
sum += shares[i];
}
if (sum <= 0) { shares[0] = 1; sum = 1; }
for (let i = 0; i < TYPES.length; i++) shares[i] /= sum;
return shares;
}









export function curve(L) {
const c = LEVELS.curve;
const Lc = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
const po = c.post, over = po && Lc > po.from ? Lc - po.from : 0;
const len = Math.min(c.len.cap, c.len.base + c.len.per * (Lc - 1));
let v = Math.min(WORLD.speed.cap, WORLD.speed.base + WORLD.speed.perLevel * (Lc - 1));
if (po && Lc > po.speedFrom) v = Math.min(po.speedCap, v + po.speedPer * (Lc - po.speedFrom));
const gates = Math.round(len / c.gatesPer);
const waves = Lc >= c.wavesEqualGatesFrom ? gates : gates - 1;
const pop = over > 0 ? Math.min(po.popCap, Math.round(c.pop.cap + po.popPer * over)) + Math.floor(lateRise(Lc, 'pop')) : Math.min(c.pop.cap, c.pop.base + Lc);
const eStart = Math.min(c.eStart.cap, c.eStart.base + c.eStart.per4 * Math.floor((Lc - 1) / 4));
const s0Assumed = c.s0Assumed(Lc);
const eBoss = Math.min(over > 0 ? po.eBossCap : c.eBoss.cap, roundE(Math.min(c.eBoss.cap, c.eBoss.base * Math.pow(c.eBoss.growth, Math.min(Lc, po ? po.from : Lc) - 1)) + (over > 0 ? po.eBossPer * over : 0))) + roundE(lateRise(Lc, 'eBoss'));
const bossId = bossIdOf(Lc);
const arch = resolveArchetype(bossId);
const milestone = isFinale(Lc);

const mult = Math.max(milestone ? BOSSES.milestoneMult : 1, (arch && arch.hpMult) ? arch.hpMult : 1);
const bossHp = roundBossHp((BOSSES.hpPerE + (over > 0 ? po.hpPerEPer * over : 0)) * eBoss * mult);
const band = bandFor(Lc);
return {
L: Lc, len, v, gates, waves, pop, eStart, s0Assumed, eBoss, bossHp, bossId, milestone,
band, bandMid: (band[0] + band[1]) / 2,
runup: over > 0 ? Math.min(po.runupCap, Math.round(c.runup.cap + po.runupPer * over)) + Math.floor(lateRise(Lc, 'runup')) : Math.min(c.runup.cap, c.runup.base + Lc),
newest: newestType(Lc),
bandIdx: bandIndexFor(Lc),
};
}









export function expectedHits(E, v) {
const h = GATE_RULES.hits;
const perSec = Math.min(h.shootersCap, Math.max(0, E) * LEAK_MODEL.fireRate * h.fraction);
return perSec * (h.windowM / Math.max(0.01, v));
}


function windowTime(v) { return GATE_RULES.hits.windowM / Math.max(0.01, v); }





export function windowIntake(C, v, f) {
const h = GATE_RULES.hits;
const fire = Number.isFinite(f) && f > 0 ? f : h.fireRef;
return Math.min(GATE_RULES.intakePerSec, Math.max(0, C) * fire * h.accuracy) * windowTime(v);
}





export function windowCapacity(v) {
const burst = Number.isFinite(GATE_RULES.intakeWindowS) ? GATE_RULES.intakeWindowS : 0;
return GATE_RULES.intakePerSec * (windowTime(v) + burst);
}


function multStepUnits(M0, n) {
let s = 0;
for (let j = 0; j < n; j++) s += (M0 + j) / M0;
return s;
}






function multStep(M0, E, v) {
const r = GATE_RULES.mult;
const sf = r.stepFraction;
const icap = windowCapacity(v);
const nTop = r.cap - M0;
if (nTop <= 0) return r.stepMin * M0;
const lo = sf.capBlock * icap / multStepUnits(M0, nTop);
const hi = nTop >= 2 ? Math.max(lo, sf.capReach * icap / multStepUnits(M0, nTop - 1)) : lo;


let K = M0 > r.base ? hi : clamp(sf.intake * windowIntake(E, v), lo, hi);

if (r.openReach > 0) K = Math.min(K, r.openReach * windowIntake(E, v));
return Math.max(r.stepMin * M0, Math.ceil(K));
}





function divStep(D, E, v) {
const r = GATE_RULES.div;
const sf = r.stepFraction;
const ladder = r.ladder;
let idx = ladder.indexOf(D);
if (idx < 0) idx = 0;
const rungs = Math.max(0, ladder.length - 1 - idx);
const frac = sf.perD[D] !== undefined ? sf.perD[D] : sf.perD[ladder[ladder.length - 2]];
const icap = windowCapacity(v);
const block = sf.flipBlock * icap / (rungs + r.flipStepMult);
return Math.max(r.stepMin, Math.ceil(Math.max(frac * windowIntake(E, v), block)));
}







export function gateDefaults(op, value, E, v) {
switch (op) {
case '+':
return { cap: Math.max(GATE_RULES.plus.capMin, GATE_RULES.plus.capMult * value), flipCap: 0, step: 0 };
case '-':
return { cap: value, flipCap: value, step: 0 };
case 'x':
return { cap: GATE_RULES.mult.cap, flipCap: 0, step: multStep(value, E, v) };
case '/':
return { cap: GATE_RULES.div.flipTo, flipCap: 0, step: divStep(value, E, v) };
default:
return { cap: 0, flipCap: 0, step: 0 };
}
}





function formationHalfWidth(n) {
const cv = LEAK_MODEL.coverage;
return Math.min(cv.halfWidthCap, Math.sqrt(Math.max(1, n) * cv.slotArea / (Math.PI * cv.aspect)));
}


function overlap(a0, a1, b0, b1) { return Math.max(0, Math.min(a1, b1) - Math.max(a0, b0)); }








function waveCoverage(units, pattern, waveX, laneX, E) {
const cv = LEAK_MODEL.coverage;
const a = formationHalfWidth(E);
const half = WAVE_PATTERNS.line.xRange;
let n = 0, hit = 0;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const c = units[t] | 0;
if (c <= 0) continue;
n += c;
if (cv.homing.indexOf(t) !== -1) { hit += c; continue; }
const h = a + ZOMBIES[t].radius + cv.slack;
const lo = laneX - h, hi = laneX + h;
const cx = Number.isFinite(waveX) ? waveX : 0;
let f;
switch (pattern) {
case 'column': f = Math.abs(cx - laneX) <= h ? 1 : 0; break;
case 'flank': {
const fx = WAVE_PATTERNS.flank.x;
f = ((Math.abs(fx - laneX) <= h ? 1 : 0) + (Math.abs(-fx - laneX) <= h ? 1 : 0)) / 2;
break;
}
case 'pincer': {
const ph = WAVE_PATTERNS.pincer.centreHalfWidth;
f = overlap(lo, hi, cx - ph, cx + ph) / (2 * ph);
break;
}
case 'horde': {
const hw = WAVE_PATTERNS.horde.box[0] / 2;
f = overlap(lo, hi, cx - hw, cx + hw) / (2 * hw);
break;
}
default: {
const lh = Number.isFinite(waveX) ? WAVE_PATTERNS.line.guardHalfWidth : half;
f = overlap(lo, hi, cx - lh, cx + lh) / (2 * lh);
break;
}
}
hit += c * clamp(f, 0, 1);
}
return n > 0 ? Math.max(cv.min, hit / n) : 1;
}







function typeWindow(t, v, exposureM) {
const z = ZOMBIES[t];
const vv = Math.max(0.01, v);
let win = LEAK_MODEL.usable * LEAK_MODEL.reach / (vv + z.speed);
if (Number.isFinite(exposureM) && exposureM >= 0) win = Math.min(win, LEAK_MODEL.usable * exposureM / vv);
if (t === 'crawler' && z.lunge) {
const pre = Math.max(0, -z.hittableZ - z.lunge.dist);
win = Math.min(win, pre / (vv + z.speed) + z.lunge.dist / (vv + z.lunge.speed));
}
const ws = LEAK_MODEL.windowScale;
if (ws && ws[t] > 0) win *= ws[t];
return Math.max(0.05, win);
}





export function waveContext(units, pattern, waveX, laneX, E, exposureM, out) {
const o = out || {};
o.exposureM = Number.isFinite(exposureM) ? exposureM : Infinity;
o.laneX = Number.isFinite(laneX) ? laneX : 0;
o.coverage = waveCoverage(units, pattern, waveX, o.laneX, E);
return o;
}






function waveDps(E, wc, leak) {
const dps = Math.max(1, E) * LEAK_MODEL.fireRate * LEAK_MODEL.damage * LEAK_MODEL.accuracy * leakCalib(leak);

return dps * (wc && Number.isFinite(wc.coverage) ? wc.coverage : 1) * (wc && wc.calib > 0 ? wc.calib : 1);
}







function earlyCalib(progress, leak) {
const r = LEAK_MODEL.earlyRamp;
if (!(r > 0)) return 1;
const full = leakCalib(leak);
const base = LEAK_MODEL.calib > 0 ? LEAK_MODEL.calib : 1;
const start = Math.min(1, base / Math.max(1e-6, full));
return start + (1 - start) * clamp(progress / r, 0, 1);
}







export function levelCalib(L) {
const tab = LEAK_MODEL.calibByLevel;
if (!tab || !tab.length || !Number.isFinite(L)) return 1;
if (L <= tab[0][0]) return tab[0][1];
for (let i = 1; i < tab.length; i++) {
if (L <= tab[i][0]) {
const a = tab[i - 1], b = tab[i];
return a[1] + (b[1] - a[1]) * (L - a[0]) / Math.max(1e-9, b[0] - a[0]);
}
}
return tab[tab.length - 1][1];
}







export function leakCalib(leak) {
const base = LEAK_MODEL.calib > 0 ? LEAK_MODEL.calib : 1;
const tab = LEAK_MODEL.calibByLeak;
if (!tab || !tab.length || !Number.isFinite(leak)) return base;
if (leak <= tab[0][0]) return base * tab[0][1];
for (let i = 1; i < tab.length; i++) {
if (leak <= tab[i][0]) {
const a = tab[i - 1], b = tab[i];
return base * (a[1] + (b[1] - a[1]) * (leak - a[0]) / Math.max(1e-9, b[0] - a[0]));
}
}
return base * tab[tab.length - 1][1];
}






function survivorFactor(leak) {
const q = LEAK_MODEL.leakExp > 0 ? LEAK_MODEL.leakExp : 1;
return Math.pow(clamp(1 - leak, 0.05, 1), q);
}


function leakOfRatio(ratio) {
const q = LEAK_MODEL.leakExp > 0 ? LEAK_MODEL.leakExp : 1;
return clamp(1 - Math.pow(clamp(ratio, 0, 1), 1 / q), 0, 1);
}














export function solveWaveHp(E, v, units, bandMid, out, wc) {
const res = out || {};
if (out) for (let i = 0; i < TYPES.length; i++) out[TYPES[i]] = 0;
const st = unitStats(units, _stats);
if (st.n === 0 || st.sumBase <= 0) return res;
const leak = clamp(bandMid, 0, 0.95);
const dps = waveDps(E, wc, leak);
const exposure = wc ? wc.exposureM : Infinity;
const sumBase = st.sumBase;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
if ((units[t] | 0) <= 0) continue;
const hz = dps * typeWindow(t, v, exposure) / (survivorFactor(leak) * sumBase);
res[t] = Math.max(LEAK_MODEL.minHp, Math.round(ZOMBIES[t].baseHp * hz));
}
return res;
}






function expectedLeak(E, v, units, hp, hpMult, wc, bandMid) {
const st = unitStats(units, _stats);
if (st.n === 0 || st.sumBase <= 0) return 0;
const sumBase = st.sumBase;
const mult = (hpMult && hpMult > 0) ? hpMult : 1;
const dps = waveDps(E, wc, bandMid);
const exposure = wc ? wc.exposureM : Infinity;
let wBite = 0, sBite = 0, wN = 0, sN = 0;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const c = units[t] | 0;
if (c <= 0) continue;
const h = (hp && Number.isFinite(hp[t]) ? hp[t] : ZOMBIES[t].baseHp) * mult;
const lt = h > 0 ? leakOfRatio(dps * typeWindow(t, v, exposure) * ZOMBIES[t].baseHp / (h * sumBase)) : 0;
const b = c * ZOMBIES[t].bite;
wBite += b; sBite += b * lt;
wN += c; sN += c * lt;
}
return wBite > 0 ? sBite / wBite : (wN > 0 ? sN / wN : 0);
}


function waveLeakSlack(E, v, units, hp, hpMult, wc, bandMid) {
if (!hp) return 0;
const a = expectedLeak(E, v, units, hp, hpMult, wc, bandMid);
if (a <= 0 || a >= 1) return 0;
const up = {}, down = {};
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
if (!Number.isFinite(hp[t])) continue;
up[t] = hp[t] + 0.5;
down[t] = Math.max(0.01, hp[t] - 0.5);
}
return Math.max(Math.abs(expectedLeak(E, v, units, up, hpMult, wc, bandMid) - a), Math.abs(a - expectedLeak(E, v, units, down, hpMult, wc, bandMid)));
}











export function laneOutcome(lane, E, hits) {
const h = hits > 0 ? hits : 0;
switch (lane.op) {
case '+':
return E + Math.min(lane.cap, lane.value + h);
case '-': {
const rest = lane.value - h;
if (rest <= 0) return E + Math.min(lane.flipCap, -rest);
return Math.max(1, E - rest);
}
case 'x': {

const M0 = lane.value;
let M = M0, left = h;
if (lane.step > 0) {
while (M < lane.cap) {
const need = Math.max(1, Math.round(lane.step * M / M0));
if (left < need) break;
left -= need;
M++;
}
}
return E * M;
}
case '/': {
const ladder = GATE_RULES.div.ladder;
let idx = ladder.indexOf(lane.value);
if (idx < 0) idx = 0;
let left = h;
const K = lane.step > 0 ? lane.step : Infinity;
while (idx < ladder.length - 1 && left >= K) { left -= K; idx++; }
if (idx === ladder.length - 1) {
if (left >= GATE_RULES.div.flipStepMult * K) return E * lane.cap;
return E;
}
return Math.ceil(E / ladder[idx]);
}
case 'max':
return Math.min(E, lane.cap, lane.value + h);
default:
return E;
}
}


function isRedLane(lane) { return RED_OPS[lane.op] === true; }






function chooseLane(ev, E, hits, bandMid, mode, out) {
const lanes = ev.lanes;
if (_pol && mode === 'reader' && ev.toll) {
const mi = lanes[0].op === 'max' ? 0 : 1, i = typeof _pol === 'function' ? _pol(ev, mi) : _pol === 'face' ? mi : _pol === 'minh' ? 1 - mi : -1;
if (i >= 0) { out.idx = i; out.after = laneOutcome(lanes[i], E, hits); out.guardLoss = 0; return i; }
}
let bestIdx = -1, bestAfter = -Infinity, bestLoss = 0;
let plusIdx = -1, plusAfter = -Infinity, plusLoss = 0;
let faceIdx = -1, faceVal = -Infinity, faceAfter = 0, faceLoss = 0;
for (let i = 0; i < lanes.length; i++) {
const lane = lanes[i];
let loss = 0;
if (ev.guards) {
for (let g = 0; g < ev.guards.length; g++) {
if (ev.guards[g].lane !== i) continue;
const st = unitStats(ev.guards[g].units, _stats);
loss += bandMid * st.bites;
}
}
const Eg = Math.max(1, E - loss);
const after = laneOutcome(lane, Eg, hits);
if (after > bestAfter) { bestAfter = after; bestIdx = i; bestLoss = loss; }
if (lane.op === '+' && after > plusAfter) { plusAfter = after; plusIdx = i; plusLoss = loss; }

const fv = lane.op === 'item' ? E * FACE_ITEM.mult + FACE_ITEM.add : laneOutcome(lane, Eg, 0);
if (fv > faceVal) { faceVal = fv; faceIdx = i; faceAfter = after; faceLoss = loss; }
}
if (mode === 'nosteer' || mode === 'fixL' || mode === 'fixR') {


const i = mode === 'fixL' ? 0 : mode === 'fixR' ? lanes.length - 1 : (lanes.length === 3 ? 1 : 0);
let loss = 0;
if (ev.guards) for (let g = 0; g < ev.guards.length; g++) if (ev.guards[g].lane === i) loss += bandMid * unitStats(ev.guards[g].units, _stats).bites;
out.idx = i; out.after = laneOutcome(lanes[i], Math.max(1, E - loss), hits); out.guardLoss = loss;
} else if (mode === 'cautious' && plusIdx !== -1) {
out.idx = plusIdx; out.after = plusAfter; out.guardLoss = plusLoss;
} else if (mode === 'face') {
out.idx = faceIdx; out.after = faceAfter; out.guardLoss = faceLoss;
} else {
out.idx = bestIdx; out.after = bestAfter; out.guardLoss = bestLoss;
}
return out.idx;
}
const _choice = { idx: 0, after: 0, guardLoss: 0 };
let _pol = null;







function runupShare(ev, v) {
const r = LEVELS.curve.runup;
const bursts = Math.max(1, ev.bursts !== undefined ? ev.bursts | 0 : r.bursts);
const gap = ev.burstGap !== undefined ? ev.burstGap : r.burstGap;
const win = LEAK_MODEL.usable * LEAK_MODEL.reach / (Math.max(0.01, v) + ZOMBIES.walker.speed);
return clamp(win / ((bursts - 1) * gap + win), LEAK_MODEL.runupShareMin > 0 ? LEAK_MODEL.runupShareMin : 1, 1);
}


function waveContactAt(ev, v) {
if (!ev.lag) {
const st = unitStats(ev.units, _stats);
return ev.at + SPAWN_DIST * v / (v + st.sBar);
}

let c = -Infinity;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
if ((ev.units[t] | 0) <= 0 || t === 'spitter') continue;
c = Math.max(c, ev.at + (ev.lag[t] || 0) + SPAWN_DIST * v / (v + ZOMBIES[t].speed));
}
return Number.isFinite(c) ? c : ev.at + SPAWN_DIST * v / (v + ZOMBIES.spitter.speed);
}






function placeWave(ev, contact, v, minAt) {
const units = ev.units;
let sMin = Infinity;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
if ((units[t] | 0) > 0 && t !== 'spitter') sMin = Math.min(sMin, ZOMBIES[t].speed);
}
if (!Number.isFinite(sMin)) sMin = ZOMBIES.spitter.speed;
ev.at = Math.max(Number.isFinite(minAt) ? minAt : 0, Math.round(contact - SPAWN_DIST * v / (v + sMin)));
let lag = null;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
if ((units[t] | 0) <= 0 || t === 'spitter') continue;
const l = Math.round(contact - SPAWN_DIST * v / (v + ZOMBIES[t].speed) - ev.at);
if (l >= WAVE_RULES.stagger.minLagM) { if (!lag) lag = {}; lag[t] = l; }
}
if (lag) ev.lag = lag;
else delete ev.lag;
return ev;
}


function introducedType(introOf, ev, newest) {
for (const w of introOf.values()) if (w === ev) return newest;
return null;
}










function shrinkForSquad(ev, E, v, keep, contact) {
const sm = WAVE_RULES.small;
if (!sm || !ev.units) return;
const u = ev.units;
let changed = false;
if (E < sm.heavyMinE) {
for (const t of ['brute', 'spitter']) {
const n = u[t] | 0;
if (n <= 0 || t === keep) continue;
u.walker = (u.walker | 0) + n * (t === 'brute' ? sm.bruteAsWalkers : 1);
delete u[t];
changed = true;
}
}

const rMax = Math.max(sm.runnerMin | 0, Math.round((sm.runnerPerE > 0 ? sm.runnerPerE : Infinity) * E));
if ((u.runner | 0) > rMax && keep !== 'runner') {
u.walker = (u.walker | 0) + (u.runner - rMax);
if (rMax > 0) u.runner = rMax; else delete u.runner;
changed = true;
}
let n = 0;
for (let i = 0; i < TYPES.length; i++) n += u[TYPES[i]] | 0;
const cap = Math.max(sm.min, Math.round(sm.perE * E));
const kw = E < sm.heavyMinE && (keep === 'brute' || keep === 'spitter') && (u[keep] | 0) > 0 && sm.keepWeight > 1 ? sm.keepWeight : 0;
if (kw > 0) {
const others = n - u[keep];
if (u[keep] > 1 || others + kw > cap) {
const k = others > 0 ? Math.max(0, cap - kw) / others : 0;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const c = u[t] | 0;
if (c <= 0) continue;
const m = t === keep ? 1 : Math.floor(c * k + 0.5);
if (m > 0) u[t] = m; else delete u[t];
}
changed = true;
}
} else if (n > cap) {
const k = cap / n;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const c = u[t] | 0;
if (c <= 0) continue;
const m = Math.max(t === keep ? 1 : 0, Math.floor(c * k + 0.5));
if (m > 0) u[t] = m; else delete u[t];
}
changed = true;
}
if (changed) placeWave(ev, contact, v, ev.at);
}


function guardContactAt(gateAt, units, v) {
const st = unitStats(units, _stats);
return gateAt + (SPAWN_DIST - WORLD.guardOffset) * v / (v + st.sBar);
}





function buildMoments(events, v) {
const list = [];
for (let i = 0; i < events.length; i++) {
const ev = events[i];
if (ev.type === 'gates') list.push({ d: ev.at + SPAWN_DIST, kind: 'gate', ev, idx: i, spec: null });
else if (ev.type === 'wave') list.push({ d: waveContactAt(ev, v), kind: 'wave', ev, idx: i, spec: null });
else if (ev.type === 'runup') list.push({ d: waveContactAt(ev, v), kind: 'runup', ev, idx: i, spec: null });
else if (ev.type === 'boss') list.push({ d: ev.at, kind: 'boss', ev, idx: i, spec: null });
}
list.sort((a, b) => (a.d - b.d) || (a.idx - b.idx));
return list;
}





function pushSample(samples, at, e, force) {
const value = Math.max(1, Math.round(e));
const d = Math.round(at * 10) / 10;
const last = samples[samples.length - 1];
if (d <= last.at) { if (force || value !== last.e) last.e = value; return; }
if (value === last.e && !force) return;
if (value !== last.e && d - last.at > 1) samples.push({ at: Math.round((d - 1) * 10) / 10, e: last.e });
samples.push({ at: d, e: value });
}









function simulate(moments, p, mode, hooks) {
const it = simulateSteps(moments, p, mode, hooks);
for (;;) { const r = it.next(); if (r.done) return r.value; }
}


function* simulateSteps(moments, p, mode, hooks) {
const samples = [{ at: 0, e: Math.max(1, Math.round(p.E0)) }];
const rows = [];
let E = p.E0;
let final = E;
let sawBoss = false;

let lastGateD = -Infinity, laneX = 0;
for (let i = 0; i < moments.length; i++) {
const m = moments[i];


if (p.declared && (m.kind === 'gate' || m.kind === 'wave' || m.kind === 'runup')) E = Math.max(1, declaredBefore(p.declared, m.d));
if (m.kind === 'gate') {
if (hooks && hooks.gate) hooks.gate(m, E);
const ev = m.ev;
const H = expectedHits(E, p.v);

const hits = lineHits(mode, E, p.v, p.fire);
_pol = p.pol || null;
chooseLane(ev, E, hits, p.bandMid, choiceMode(mode), _choice);
_pol = null;
const eBefore = E;
if (_choice.guardLoss > 0 && ev.guards) {

let gAt = m.d;
for (let g = 0; g < ev.guards.length; g++) {
if (ev.guards[g].lane === _choice.idx) { gAt = guardContactAt(ev.at, ev.guards[g].units, p.v); break; }
}
pushSample(samples, Math.min(gAt, m.d - 1), Math.max(1, E - _choice.guardLoss), false);
}
E = Math.max(1, _choice.after);
pushSample(samples, m.d, E, false);
rows.push({ kind: 'gate', at: ev.at, d: m.d, eBefore, eAfter: E, H, hits, lane: _choice.idx, guardLoss: _choice.guardLoss, ev, spec: m.spec });
lastGateD = m.d;
const centres = WORLD.laneCenters[ev.layout] || WORLD.laneCenters.pair;
laneX = centres[clamp(_choice.idx, 0, centres.length - 1)];
} else if (m.kind === 'wave' || m.kind === 'runup') {
const ev = m.ev;

const wc = p.waveModel ? waveContext(ev.units, ev.pattern, ev.x, laneX, E, m.d >= lastGateD ? m.d - lastGateD : Infinity, {}) : null;
if (wc && p.calibL > 0) wc.calib = p.calibL * earlyCalib(m.d / Math.max(1, p.len), p.bandMid);


if (wc && m.kind === 'runup') wc.coverage /= runupShare(ev, p.v);
if (hooks && hooks.wave) hooks.wave(m, E, wc);
const st = unitStats(ev.units, _stats);
let leak;

const Ed = (mode === 'max' || mode === 'nosteer' || mode === 'fixL' || mode === 'fixR') && p.dpsMult > 0 ? E * p.dpsMult : E;
if (ev.hp) leak = expectedLeak(Ed, p.v, ev.units, ev.hp, ev.hpMult, wc, p.bandMid);
else if (ev.hpMult && ev.hpMult > 0) leak = leakOfRatio(survivorFactor(p.bandMid) / ev.hpMult);
else leak = p.bandMid;
const bites = leak * st.bites * (mode === 'reader' ? TR.bite : 1);
const eBefore = E;
E = Math.max(1, E - bites);
pushSample(samples, m.d + 1, E, false);
rows.push({ kind: m.kind, at: ev.at, d: m.d, eBefore, eAfter: E, leak, bites, n: st.n, ev, wc });
} else if (m.kind === 'boss') {
if (!m.ev.mini) { final = E; sawBoss = true; }
rows.push({ kind: 'boss', at: m.ev.at, d: m.d, eBefore: E, eAfter: E, ev: m.ev });
}
if (hooks && hooks.slice) yield i;
}
if (!sawBoss) final = E;
pushSample(samples, p.len, final, true);
return { samples, final, rows };
}







const PAIR_PATS = ['plusPlus', 'plusMult', 'minusDiv', 'multMinus', 'plusMinus'];
const SINGLE_PATS = ['+', 'x', '-'];


function pairEligible(pat, L, E, arrival) {
switch (pat) {
case 'plusPlus':
case 'plusMult':
return true;
case 'minusDiv':
if (runRules !== null && (runRules.noDiv || runRules.noLesser)) return false;
return L >= GEN.rules.lesserEvilFrom && E >= GEN.noRedBelowE
&& !(L <= GEN.rules.noDivLevels && arrival < GEN.rules.noDivBeforeM);
case 'multMinus':
case 'plusMinus':
return E >= GEN.noRedBelowE;
default:
return false;
}
}

function singleEligible(sub, L, E) {
if (sub === '+') return true;
if (L <= GEN.single.plusOnlyThrough) return false;
if (sub === '-') return E >= GEN.noRedBelowE;
return true;
}

function tripleEligible(L, E) {
return L >= GEN.layoutWeights.tripleFromLevel && E >= GEN.noRedBelowE;
}


function ensureEligible(spec, L, E) {
if (spec.pat === 'itemPlus') return spec;
if (spec.kind === 'triple' && !tripleEligible(L, E)) { spec.kind = 'pair'; spec.pat = 'plusPlus'; }
if (spec.kind === 'pair' && !pairEligible(spec.pat, L, E, spec.arrival)) spec.pat = 'plusPlus';
if (spec.kind === 'single' && !singleEligible(spec.pat, L, E)) spec.pat = '+';
if (spec.M === 3 && L < GEN.mult3.fromLevel) spec.M = GATE_RULES.mult.base;
if (spec.D === 3 && L < P_MINUSDIV.divThreeFrom) spec.D = GATE_RULES.div.ladder[1];
return spec;
}





function rollSpec(rng, spec, L, E, bandIdx, item) {
spec.u1 = rng.next();
spec.u2 = rng.next();
spec.u3 = rng.next();
spec.guardRoll = rng.next();
spec.M = (L >= GEN.mult3.fromLevel && rng.chance(GEN.mult3.chance)) ? GATE_RULES.mult.base + 1 : GATE_RULES.mult.base;

const divChoices = L >= P_MINUSDIV.divThreeFrom ? GATE_RULES.div.ladder.slice(0, -1) : GATE_RULES.div.ladder.slice(1, -1);
spec.D = rng.pick(divChoices);
spec.item = item || null;
if (item) { spec.kind = 'pair'; spec.pat = 'itemPlus'; return spec; }
if (spec.idx === 0) {

spec.kind = 'pair';
spec.pat = weightedIndex(rng, [P_PLUSPLUS.w[bandIdx], P_PLUSMULT.w[bandIdx]]) === 1 ? 'plusMult' : 'plusPlus';
return spec;
}

const lwAll = endlessGen ? LEVELS.endless.layoutWeights : GEN.layoutWeights;
const lw = bandIdx === 0 ? lwAll.early : lwAll.mid;
let wPair = lw.pair, wSingle = lw.single, wTriple = lw.triple;
if (!tripleEligible(L, E)) { wPair += wTriple; wTriple = 0; }
const li = weightedIndex(rng, [wPair, wSingle, wTriple]);
if (li === 2) { spec.kind = 'triple'; spec.pat = 'triple'; return spec; }
if (li === 1) {
spec.kind = 'single';
if (L <= GEN.single.plusOnlyThrough) { spec.pat = '+'; return spec; }
const sw = GEN.single.w;
const weights = [sw.plus, sw.mult, singleEligible('-', L, E) ? sw.minus : 0];
spec.pat = SINGLE_PATS[Math.max(0, weightedIndex(rng, weights))];
return spec;
}
spec.kind = 'pair';
const weights = new Array(PAIR_PATS.length);
for (let i = 0; i < PAIR_PATS.length; i++) {
const p = patternById(PAIR_PATS[i]);
weights[i] = pairEligible(PAIR_PATS[i], L, E, spec.arrival) ? p.w[bandIdx] : 0;
}
const pi = weightedIndex(rng, weights);
spec.pat = pi >= 0 ? PAIR_PATS[pi] : 'plusPlus';
return spec;
}

function laneOf(op, value) {
switch (op) {
case '+': return { op: '+', value, cap: 0 };
case '-': return { op: '-', value, flipCap: 0 };
case 'x': return { op: 'x', value, cap: 0, step: 0 };
case '/': return { op: '/', value, cap: 0, step: 0 };
default: return { op: 'item', item: value, cap: 0 };
}
}


function fillCaps(lanes, E, v) {
for (let i = 0; i < lanes.length; i++) {
const lane = lanes[i];
const d = gateDefaults(lane.op, lane.op === 'item' ? 0 : lane.value, E, v);
if (lane.op === '+') lane.cap = d.cap;
else if (lane.op === '-') lane.flipCap = d.flipCap;
else if (lane.op === 'x' || lane.op === '/') { lane.cap = d.cap; lane.step = d.step; }
else lane.cap = 0;
}
return lanes;
}





function guardUnits(pop, delta, bandMid) {
const byPop = Math.min(GUARDS.max, Math.max(GUARDS.min, Math.round(pop * GUARDS.popFraction)));
const byWorth = Math.floor(GUARDS.costShare * Math.max(0, delta) / Math.max(0.05, bandMid));
const n = Math.min(byPop, byWorth);
return n >= GUARDS.min ? { walker: n } : null;
}








export function gapLimit(L) {
const gp = GATE_RULES.generation.gap;
if (!gp || !gp.max || L < gp.fromLevel) return 0;
const t = gp.max;
if (L <= t[0][0]) return t[0][1];
for (let i = 1; i < t.length; i++) if (L <= t[i][0]) { const a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (L - a[0]) / (b[0] - a[0]); }
return t[t.length - 1][1];
}
function gridDown(v) { const g = v < 30 ? 1 : v < 100 ? 5 : 10; return Math.max(1, Math.floor(v / g) * g); }
function gridUp(v) { const g = v < 30 ? 1 : v < 100 ? 5 : 10; return Math.max(1, Math.ceil(v / g) * g); }




function applyGap(lanes, rich, E, v, gap) {
if (endlessGen || !(gap > 0) || lanes.length < 2) return 0;
for (let i = 0; i < lanes.length; i++) if (lanes[i].op === 'item') return 0;
const gp = GATE_RULES.generation.gap;
const tiny = !!(gp && gp.minE > 0 && E < gp.minE);
if (gp && gp.lesserFrom > 0 && (applyGap.L < gp.lesserFrom || (gp.lesserSkip && gp.lesserSkip.indexOf(applyGap.L) !== -1))) { let reds = 0; for (let i = 0; i < lanes.length; i++) if (lanes[i].op === '-' || lanes[i].op === '/') reds++; if (reds === lanes.length) return 0; }
const burst = GATE_RULES.intakePerSec * (Number.isFinite(GATE_RULES.intakeWindowS) ? GATE_RULES.intakeWindowS : 0);
const h = Math.min(windowCapacity(v), windowIntake(E, v) + burst);
const lim = gap * laneOutcome(lanes[rich], E, h);
let n = 0;
for (let i = 0; i < lanes.length; i++) {
if (i === rich) continue;
let l = lanes[i];
if (laneOutcome(l, E, h) <= lim + 0.5) continue;
n++;
if (l.op === 'x') {
let M = l.cap;
while (M > l.value && E * M > lim) M--;
if (E * M <= lim) { l.cap = M; continue; }
const room = Math.floor(lim - E);
l = lanes[i] = { op: '+', value: Math.max(1, gridDown(Math.max(GEN.minValue, room / 2))), cap: 0 };
l.cap = Math.max(l.value, room);
if (laneOutcome(l, E, h) <= lim + 0.5) continue;
}
if (l.op === '+') {
const room = Math.floor(lim - E);
if (room >= GEN.minValue) { l.cap = Math.max(1, room); if (l.value > l.cap) l.value = gridDown(l.cap); if (l.cap < l.value) l.cap = l.value; continue; }
if (tiny) { l.cap = l.value; continue; }
if (runRules !== null && runRules.noTwoRed) {
let reds = 0;
for (let j = 0; j < lanes.length; j++) if (j !== i && isRedLane(lanes[j])) reds++;
if (reds > 0) { l.cap = l.value; continue; }
}
l = lanes[i] = { op: '-', value: GEN.minValue, flipCap: 1 };
}
if (tiny && (l.op === '-' || l.op === '/')) continue;
if (l.op === '-') {
if (lim >= E) { l.flipCap = Math.max(1, Math.min(l.flipCap || l.value, Math.floor(lim - E))); continue; }
l.flipCap = 1;
l.value = Math.min(GEN.maxValue, gridDown(0.85 * E), gridUp(Math.max(l.value, h + (E - lim))));
continue;
}
if (l.op === '/') {
if (lim >= E) { l.step = Math.max(l.step, Math.ceil(h / 2) + 1); continue; }
if (applyGap.L < P_MINUSDIV.divThreeFrom) {

const st = Math.ceil(h) + 1;
if (st <= expectedHits(E, v) / GATE_RULES.hits.fraction && Math.ceil(E / l.value) <= lim + 0.5) { l.step = Math.max(l.step, st); continue; }
l = lanes[i] = { op: '-', value: GEN.minValue, flipCap: 1 };
l.value = Math.min(GEN.maxValue, gridDown(0.85 * E), gridUp(Math.max(l.value, h + (E - lim))));
continue;
}
l.value = GATE_RULES.div.ladder[0];
l.step = Math.max(l.step, Math.ceil(h / 2) + 1);
}
}
return n;
}

function materializeGate(spec, E, L, v, pop, bandIdx, bandMid) {
if (spec.sizeE > 0) E = spec.sizeE;
ensureEligible(spec, L, E);
const H = expectedHits(E, v);
let lanes;
let guardLane = -1;
const M = spec.M, D = spec.D;
if (spec.kind === 'single') {
if (spec.pat === 'x') lanes = [laneOf('x', M)];
else if (spec.pat === '-') {

lanes = [laneOf('-', designValue(Math.min(GEN.single.minusMaxH * H, E * lerpRange(P_MULTMINUS.a, spec.u1))))];
} else lanes = [laneOf('+', designValue(E * GEN.single.aOfE))];
} else if (spec.kind === 'triple') {

const A = designValue(E * lerpRange(P_PLUSPLUS.a, spec.u1));
const B = designValue(E * GEN.triple.bOfE);
lanes = [laneOf('+', A), laneOf('x', M), laneOf('-', B)];
} else {
switch (spec.pat) {
case 'plusMult': {
const A = designValue(E * (M - 1) * lerpRange(P_PLUSMULT.aOfE, spec.u1));
lanes = [laneOf('+', A), laneOf('x', M)];
if (bandIdx >= GUARDS.plusMultFromBand && spec.guardRoll < GUARDS.plusMultChance) guardLane = 1;
break;
}
case 'minusDiv': {
const A = designValue(Math.min(E * (1 - 1 / D) * lerpRange(P_MINUSDIV.aOfE, spec.u1), P_MINUSDIV.aMaxH * H));
lanes = [laneOf('-', A), laneOf('/', D)];
break;
}
case 'multMinus': {
const A = designValue(E * lerpRange(P_MULTMINUS.a, spec.u1));
lanes = [laneOf('x', M), laneOf('-', A)];
break;
}
case 'plusMinus': {
const B = designValue(Math.min(P_PLUSMINUS.bMaxH * H, E * P_PLUSMINUS.bOfE));
const A = Math.max(GEN.minValue, Math.floor(B / 2) + P_PLUSMINUS.aPlus);
lanes = [laneOf('+', A), laneOf('-', B)];
break;
}
case 'itemPlus': {

const A = designValue(E * P_ITEMPLUS.aOfE * lerpRange(ITEM_A_SCALE, spec.u1));
lanes = [laneOf('item', spec.item), laneOf('+', A)];
break;
}
default: {
let A = designValue(E * lerpRange(P_PLUSPLUS.a, spec.u1));
let B = designValue(A * lerpRange(P_PLUSPLUS.bOfA, spec.u2));
if (B >= A) { if (A > GEN.minValue) B = A - 1; else A = B + 1; }
lanes = [laneOf('+', A), laneOf('+', B)];
guardLane = 0;
break;
}
}
}
fillCaps(lanes, E, v);


const probe = { lanes, guards: null };
chooseLane(probe, E, DESIGN_HITS * H, bandMid, 'face', _choice);
const rich = _choice.idx;
applyGap.L = L; applyGap(lanes, rich, E, v, gapLimit(L));

const og = GEN.openerGapShops;
if (spec.idx === 0 && spec.og && og && og.length) {
for (let i = 0; i < og.length; i++) {
const eS = Math.max(E, UPGRADES.squad.effect(og[i] === 'max' ? UPGRADES.squad.ranks : expectedRanksOf(L)[0]));
if (eS > E) applyGap(lanes, rich, eS, v, gapLimit(L));
}
}

let ordered, bestIdx, guardIdx = -1;
const side = (spec.side | 0) % 2;
if (spec.kind === 'pair') {
const other = 1 - rich;
ordered = side === 0 ? [lanes[rich], lanes[other]] : [lanes[other], lanes[rich]];
bestIdx = side === 0 ? 0 : 1;
if (guardLane !== -1) guardIdx = guardLane === rich ? bestIdx : 1 - bestIdx;
} else if (spec.kind === 'triple') {
const plus = lanes[0], mult = lanes[1], minus = lanes[2];
const mid = spec.u3 < 0.5 ? [mult, minus] : [minus, mult];
ordered = side === 0 ? [plus, mid[0], mid[1]] : [mid[1], mid[0], plus];
bestIdx = side === 0 ? 0 : 2;
} else {
ordered = lanes;
bestIdx = 0;
}

const ev = { at: spec.at, type: 'gates', layout: spec.kind, lanes: ordered };
if (guardIdx !== -1) {

const hitsG = GEN.hitsAssumed * H;
const gl = ordered[guardIdx], ol = ordered[1 - guardIdx];
const units = guardUnits(pop, laneOutcome(gl, E, hitsG) - laneOutcome(ol, E, hitsG), bandMid);
if (units) ev.guards = [{ lane: guardIdx, units }];
}
spec.best = bestIdx;
return ev;
}


function eventHasRed(ev) {
for (let i = 0; i < ev.lanes.length; i++) if (isRedLane(ev.lanes[i])) return true;
return false;
}











function composeWaveUnits(w, j, flags) {
const L = w.L, P = w.P, shares = w.shares;
flags.pack = false; flags.swarm = false;
const units = {};
if (j === 0) { units.walker = P; return units; }

const isPack = L >= WAVE_RULES.runnerPackFrom && (j % BURST_WAVE_PERIOD === 1) && shares[1] > 0;
const isSwarm = L >= WAVE_RULES.crawlerSwarmFrom && (j % BURST_WAVE_PERIOD === 2) && shares[2] > 0;
let crawler = 0, brute = 0;
if (shares[2] > 0) {
if (isSwarm) { crawler = Math.min(WAVE_RULES.crawlerSwarm, ZOMBIES.crawler.pool); w.crawlerDebt = 0; }
else {
w.crawlerDebt += P * shares[2];
if (w.crawlerDebt >= ZOMBIES.crawler.pack[0]) {
crawler = Math.min(ZOMBIES.crawler.pack[1], Math.floor(w.crawlerDebt));
w.crawlerDebt -= crawler;
}
}
}
if (shares[3] > 0) {
w.bruteDebt += P * shares[3];
if (L >= WAVE_RULES.brutePairFrom) {
if (w.bruteDebt >= 2) { brute = 2 * Math.floor(w.bruteDebt / 2); w.bruteDebt -= brute; }
} else if (w.bruteDebt >= 1) { brute = Math.floor(w.bruteDebt); w.bruteDebt -= brute; }
brute = Math.min(brute, ZOMBIES.brute.pool);
}
const remaining = Math.max(0, P - crawler - brute);


const sum = shares[0] + shares[1] + shares[4];
let walker = 0, runner = 0, spitter = 0;
if (sum > 0 && remaining > 0) {
const rawW = remaining * shares[0] / sum, rawR = remaining * shares[1] / sum, rawS = remaining * shares[4] / sum;
walker = Math.floor(rawW); runner = Math.floor(rawR); spitter = Math.floor(rawS);
let left = remaining - walker - runner - spitter;
const fracs = [rawW - walker, rawR - runner, rawS - spitter];
while (left > 0) {
let bi = 0;
for (let i = 1; i < 3; i++) if (fracs[i] > fracs[bi]) bi = i;
if (bi === 0) walker++; else if (bi === 1) runner++; else spitter++;
fracs[bi] = -1;
left--;
}
} else walker = remaining;

if (isPack) {
const extra = WAVE_RULES.runnerPack - runner;
if (extra > 0) { runner = WAVE_RULES.runnerPack; walker = Math.max(0, walker - extra); }
flags.pack = true;
}
if (isSwarm) flags.swarm = true;

if (j === w.W - 1) {
const t = w.newest;
const have = t === 'walker' ? walker : t === 'runner' ? runner : t === 'crawler' ? crawler : t === 'brute' ? brute : spitter;
if (have === 0 && WAVE_RULES.newestTypeInLastWave) {
let add = 1;
if (t === 'crawler') add = Math.min(ZOMBIES.crawler.pack[0], Math.max(1, Math.floor(P / 2)));
else if (t === 'brute' && L >= WAVE_RULES.brutePairFrom) add = 2;
if (t === 'runner') runner += add; else if (t === 'crawler') crawler += add; else if (t === 'brute') brute += add; else if (t === 'spitter') spitter += add;
walker = Math.max(0, walker - add);
}
}
if (walker > 0) units.walker = Math.min(walker, ZOMBIES.walker.pool);
if (runner > 0) units.runner = Math.min(runner, ZOMBIES.runner.pool);
if (crawler > 0) units.crawler = Math.min(crawler, ZOMBIES.crawler.pool);
if (brute > 0) units.brute = Math.min(brute, ZOMBIES.brute.pool);
if (spitter > 0) units.spitter = Math.min(spitter, ZOMBIES.spitter.pool);
if (units.walker === undefined && units.runner === undefined && units.crawler === undefined && units.brute === undefined && units.spitter === undefined) units.walker = 1;
return units;
}

const WAVE_PATTERN_NAMES = ['line', 'column', 'horde', 'flank', 'pincer', 'wall'];


function chooseWavePattern(rng, L, units, j, isPack, isSwarm) {
if (j === 0) return ZOMBIES.common.firstWavePattern;
if (isPack) return L >= WAVE_PATTERNS.pincer.minLevel ? 'pincer' : 'flank';
if (isSwarm) return ((units.brute | 0) > 0 && L >= WAVE_PATTERNS.wall.minLevel) ? 'wall' : 'horde';
const weights = [
PATTERN_WEIGHTS.line, PATTERN_WEIGHTS.column, PATTERN_WEIGHTS.horde, PATTERN_WEIGHTS.flank,
(L >= WAVE_PATTERNS.pincer.minLevel && (units.runner | 0) >= 2) ? PATTERN_WEIGHTS.pincer : 0,
(L >= WAVE_PATTERNS.wall.minLevel && (units.brute | 0) >= 1 && (units.crawler | 0) >= 1) ? PATTERN_WEIGHTS.wall : 0,
];
return WAVE_PATTERN_NAMES[Math.max(0, weightedIndex(rng, weights))];
}


function decorateWave(ev, rng) {
switch (ev.pattern) {
case 'horde': ev.spread = WAVE_PATTERNS.horde.box[1]; break;
case 'flank': ev.spread = WAVE_PATTERNS.flank.spread; break;
case 'pincer': ev.spread = WAVE_PATTERNS.pincer.spread; break;
case 'column': ev.x = rng.pick(WORLD.laneCenters.pair); break;
default: break;
}
return ev;
}


function runupUnits(L, n) {
const shares = waveSharesAt(L);
const w = shares[0], r = shares[1];
const runner = (r > 0 && w + r > 0) ? Math.round(n * r / (w + r)) : 0;
const units = { walker: Math.max(0, n - runner) };
if (runner > 0) units.runner = runner;
if (units.walker === 0) delete units.walker;
return units;
}






function openerKey(lanes) {
const parts = [];
for (let i = 0; i < lanes.length; i++) parts.push(lanes[i].op === 'item' ? 'item' : lanes[i].op + lanes[i].value);
return parts.sort().join('|');
}

const _openerMemo = new Map();






function openerDraw(L, seed) {
const cfg = GEN.opener;
if (!cfg || L < 2) return null;
const memoKey = L + '|' + seed;
const hit = _openerMemo.get(memoKey);
if (hit) return { pat: hit.pat, u1: hit.u1, u2: hit.u2, M: hit.M, sizeE: hit.sizeE, key: hit.key };
let prevKey = null;
if (L === 2) {
const l1 = LEVELS.authored[1];
const first = l1 && l1.events ? l1.events.find((e) => e.type === 'gates') : null;
if (first) prevKey = openerKey(first.lanes);
} else {
const prev = openerDraw(L - 1, ((seed >>> 0) - 1) >>> 0);
if (prev) prevKey = prev.key;
}
const c = curve(L);
const sizeE = c.eStart;
const pats = ['plusMult', 'plusPlus', 'itemPlus'];
const weights = [cfg.w.plusMult || 0, cfg.w.plusPlus || 0, cfg.w.itemPlus || 0];
const base = new Rng((seed >>> 0) || 1).fork(FORK_OPENER);
let out = null;
for (let k = 0; k <= (cfg.redraws | 0); k++) {
const r = base.fork(k + 1);
const pat = pats[Math.max(0, weightedIndex(r, weights))];
const o = { pat, u1: r.next(), u2: r.next(), M: GATE_RULES.mult.base, sizeE, key: '' };
const spec = newSpec(0, 0);
spec.og = true;
spec.kind = 'pair'; spec.pat = pat; spec.u1 = o.u1; spec.u2 = o.u2; spec.M = o.M; spec.sizeE = sizeE;
if (pat === 'itemPlus') spec.item = 'coins';
o.key = openerKey(materializeGate(spec, sizeE, L, c.v, c.pop, c.bandIdx, c.bandMid).lanes);
out = o;
if (o.key !== prevKey) break;
}
_openerMemo.set(memoKey, out);
return { pat: out.pat, u1: out.u1, u2: out.u2, M: out.M, sizeE: out.sizeE, key: out.key };
}



function rollPickupItems(rng, L) {
const n = Math.min(PICKUPS.perLevel.cap, PICKUPS.perLevel.base + Math.floor(L / PICKUPS.perLevel.perLevels));
const unlocked = [];
for (let i = 0; i < PICKUP_SCHEDULE.length && i < L; i++) if (PICKUP_SCHEDULE[i]) unlocked.push(PICKUP_SCHEDULE[i]);
const guaranteed = L <= PICKUP_SCHEDULE.length ? PICKUP_SCHEDULE[L - 1] : null;
const items = [];
if (guaranteed) items.push(guaranteed);
const bag = [];
for (let i = 0; i < unlocked.length; i++) if (unlocked[i] !== guaranteed) bag.push(unlocked[i]);
rng.shuffle(bag);
let k = 0;
while (items.length < n) {
if (bag.length === 0) items.push(rng.pick(unlocked));
else { items.push(bag[k % bag.length]); k++; }
}
return items;
}


function clearOfObstacles(a, obstacles, lo, hi) {
let x = a;
for (let tries = 0; tries < 12; tries++) {
let hit = false;
for (let i = 0; i < obstacles.length; i++) {
if (Math.abs(obstacles[i] - x) < PICKUP_CLEAR_M) { hit = true; break; }
}
if (!hit) break;
x += PICKUP_CLEAR_M;
if (x > hi) { x = lo + (x - hi); }
}
return clamp(x, lo, hi);
}





function cloneSpec(s) {
return { idx: s.idx, at: s.at, arrival: s.arrival, kind: s.kind, pat: s.pat, u1: s.u1, u2: s.u2, u3: s.u3,
guardRoll: s.guardRoll, M: s.M, D: s.D, item: s.item, best: s.best, rolled: s.rolled };
}

function assignSpec(dst, src) {
dst.kind = src.kind; dst.pat = src.pat; dst.u1 = src.u1; dst.u2 = src.u2; dst.u3 = src.u3;
dst.guardRoll = src.guardRoll; dst.M = src.M; dst.D = src.D; dst.item = src.item; dst.best = src.best; dst.rolled = src.rolled;
}


function newSpec(idx, at) {
return { idx, at, arrival: at + SPAWN_DIST, kind: 'pair', pat: 'plusPlus', u1: 0.5, u2: 0.5, u3: 0.5, guardRoll: 1,
M: GATE_RULES.mult.base, D: GATE_RULES.div.ladder[1], item: null, best: 0, rolled: false, side: 0 };
}





function assignSide(spec, gx) {
if (spec.kind === 'pair' || spec.kind === 'triple') spec.side = (gx.multi++) % 2;
else spec.side = 0;
return spec.side;
}






function choiceMode(mode) {
if (mode === 'cautious' || mode === 'reader') return mode;
if (mode === 'nosteer' || mode === 'fixL' || mode === 'fixR') return mode;
return mode === 'max' ? 'greedy' : 'face';
}


function lineHits(mode, E, v, fire) {
if (mode === 'max' || mode === 'nosteer' || mode === 'fixL' || mode === 'fixR' || mode === 'reader') {
const burst = GATE_RULES.intakePerSec * (Number.isFinite(GATE_RULES.intakeWindowS) ? GATE_RULES.intakeWindowS : 0);
return Math.min(windowCapacity(v), windowIntake(E, v, fire) + burst);
}
return (mode === 'cautious' || mode === 'weak' ? CAUTIOUS_HITS : DESIGN_HITS) * expectedHits(E, v);
}


function lineAfter(ev, E, v, bandMid, mode) {
chooseLane(ev, E, lineHits(mode, E, v), bandMid, choiceMode(mode), _choice);
return Math.max(1, _choice.after);
}






const _shadow = { active: false, Emax: 1, Ecaut: 1, lnMaxAllow: 0, lnCautReq: 0 };





const _gains = { design: 1, max: 1, caut: 1 };
function gainOf(spec, Eb, g) {
const ev = materializeGate(spec, Eb, g.L, g.v, g.pop, g.bandIdx, g.bandMid);
_gains.design = lineAfter(ev, Eb, g.v, g.bandMid, 'greedy') / Math.max(1, Eb);
if (_shadow.active) {
_gains.max = lineAfter(ev, _shadow.Emax, g.v, g.bandMid, 'max') / Math.max(1, _shadow.Emax);
_gains.caut = lineAfter(ev, _shadow.Ecaut, g.v, g.bandMid, 'weak') / Math.max(1, _shadow.Ecaut);
}
return _gains.design;
}





function gainError(spec, Eb, lnTarget, tol, g) {
const d = Math.log(gainOf(spec, Eb, g)) - lnTarget;
let err = 0;
if (d > tol.hi) err = d - tol.hi;
else if (d < -tol.lo) err = -tol.lo - d;
if (_shadow.active) {
const over = Math.log(_gains.max) - _shadow.lnMaxAllow;
if (over > 0) err += LINE_GUARDS.maxWeight * over;
const under = _shadow.lnCautReq - Math.log(_gains.caut);
if (under > 0) err += LINE_GUARDS.cautiousWeight * under;
}
return err;
}






function tuneDraw(spec, Eb, lnTarget, tol, g) {
const u0 = spec.u1;
const e0 = gainError(spec, Eb, lnTarget, tol, g);
if (e0 <= 0) return 0;
let bestU = u0, bestErr = e0, pickU = -1, pickErr = Infinity, pickDist = Infinity;
for (let k = 0; k <= U_STEPS; k++) {
const u = k / U_STEPS;
spec.u1 = u;
const err = gainError(spec, Eb, lnTarget, tol, g);
if (err < bestErr - 1e-12) { bestErr = err; bestU = u; }
const dist = Math.abs(u - u0);
if (err <= 0 && dist < pickDist) { pickDist = dist; pickU = u; pickErr = err; }
}
if (pickU >= 0) { spec.u1 = pickU; return pickErr; }
spec.u1 = bestU;
return bestErr;
}


function enumerateVariants(spec, Eb, g) {
const L = g.L;
const Ms = L >= GEN.mult3.fromLevel ? [GATE_RULES.mult.base, GATE_RULES.mult.base + 1] : [GATE_RULES.mult.base];
const Ds = L >= P_MINUSDIV.divThreeFrom ? GATE_RULES.div.ladder.slice(0, -1) : GATE_RULES.div.ladder.slice(1, -1);
const list = [];
for (let i = 0; i < PAIR_PATS.length; i++) {
const pat = PAIR_PATS[i];
if (!pairEligible(pat, L, Eb, spec.arrival)) continue;
if (pat === 'plusMult' || pat === 'multMinus') { for (let m = 0; m < Ms.length; m++) list.push({ kind: 'pair', pat, M: Ms[m], D: spec.D }); }
else if (pat === 'minusDiv') { for (let d = 0; d < Ds.length; d++) list.push({ kind: 'pair', pat, M: spec.M, D: Ds[d] }); }
else list.push({ kind: 'pair', pat, M: spec.M, D: spec.D });
}
if (spec.idx > 0) {
for (let i = 0; i < SINGLE_PATS.length; i++) {
const sub = SINGLE_PATS[i];
if (!singleEligible(sub, L, Eb)) continue;
if (sub === 'x') { for (let m = 0; m < Ms.length; m++) list.push({ kind: 'single', pat: sub, M: Ms[m], D: spec.D }); }
else list.push({ kind: 'single', pat: sub, M: spec.M, D: spec.D });
}
if (tripleEligible(L, Eb)) for (let m = 0; m < Ms.length; m++) list.push({ kind: 'triple', pat: 'triple', M: Ms[m], D: spec.D });
}
return list;
}






function isRedOnly(kind, pat) {
return (kind === 'single' && pat === '-') || (kind === 'pair' && pat === 'minusDiv');
}

function violatesPacing(spec, gx) {
if (spec.idx === 0) return !(spec.kind === 'pair' && (spec.pat === 'plusPlus' || spec.pat === 'plusMult'));
if (gx.last && spec.kind === 'single' && spec.pat === '-') return true;
const p1 = gx.prev, p2 = gx.prev2;

if (p1 && isRedOnly(spec.kind, spec.pat) && isRedOnly(p1.kind, p1.pat)) return true;
if (p1 && spec.kind === 'single' && p1.kind === 'single') return true;
if (p1 && spec.kind === 'triple' && p1.kind === 'triple') return true;
if (p1 && p2 && spec.kind === 'pair' && p1.pat === spec.pat && p2.pat === spec.pat) return true;
return false;
}







function selectSpec(rng, spec, Eb, target, gx) {
const g = gx.g;


const lnTarget = Math.log(Math.max(1e-6, target));
const tol = gx.tol;
if (spec.item) {
rollSpec(rng, spec, g.L, Eb, g.bandIdx, spec.item);
spec.rolled = true;
tuneDraw(spec, Eb, lnTarget, tol, g);
return;
}
if (spec.idx === 0 && spec.opener) {
const o = spec.opener;
spec.kind = 'pair'; spec.pat = o.pat; spec.u1 = o.u1; spec.u2 = o.u2; spec.M = o.M; spec.sizeE = o.sizeE;
if (o.pat === 'itemPlus') spec.item = o.item;
spec.rolled = true;
return;
}
if (spec.idx === 0) { rollSpec(rng, spec, g.L, Eb, g.bandIdx, null); spec.rolled = true; return; }
if (spec.feature) {
rollSpec(rng, spec, g.L, Eb, g.bandIdx, null);
if (spec.feature === 'triple') { spec.kind = 'triple'; spec.pat = 'triple'; }

else if (spec.feature === 'mult3') { spec.kind = 'pair'; spec.pat = 'plusMult'; spec.M = GATE_RULES.mult.base + 1; }
else { spec.kind = 'pair'; spec.pat = 'minusDiv'; spec.D = GATE_RULES.div.ladder[0]; }
spec.rolled = true;
tuneDraw(spec, Eb, lnTarget, tol, g);
return;
}
let best = null, bestErr = Infinity;
for (let t = 0; t < SPEC_TRIES; t++) {
rollSpec(rng, spec, g.L, Eb, g.bandIdx, null);
spec.rolled = true;
ensureEligible(spec, g.L, Eb);
if (violatesPacing(spec, gx)) continue;
const err = tuneDraw(spec, Eb, lnTarget, tol, g);
if (err <= 0) return;
if (err < bestErr) { bestErr = err; best = cloneSpec(spec); }
}


if (spec.idx === 1 && best !== null && bestErr < SECOND_SLOT_MAX_ERR) { assignSpec(spec, best); return; }

const variants = enumerateVariants(spec, Eb, g);
const keepU = spec.u1;
for (let i = 0; i < variants.length; i++) {
const vr = variants[i];
spec.kind = vr.kind; spec.pat = vr.pat; spec.M = vr.M; spec.D = vr.D; spec.u1 = keepU;
if (violatesPacing(spec, gx)) continue;
const err = tuneDraw(spec, Eb, lnTarget, tol, g);
if (err < bestErr - 1e-9) { bestErr = err; best = cloneSpec(spec); }
}
if (best !== null) assignSpec(spec, best);
else { spec.kind = 'pair'; spec.pat = 'plusPlus'; }
}


function notePacing(gx, spec) {
gx.prev2 = gx.prev;
gx.prev = { kind: spec.kind, pat: spec.pat };
}


function gainTolerance(gatesLeft) {
if (gatesLeft <= 1) return GAIN_TOL.last;
if (gatesLeft === 2) return GAIN_TOL.near;
if (gatesLeft <= 4) return GAIN_TOL.mid;
return GAIN_TOL.early;
}





function gateTarget(m, E, goal) {
const Eb = Math.max(1, E);
let t = Math.pow(Math.max(1, goal + m.lossAfter) / Eb, 1 / Math.max(1, m.gatesLeft));
if (m.gatesLeft > 2) t = Math.max(t, (Eb + SURVIVE_MULT * m.nextBites) / Eb);
return t;
}





function annotateMoments(moments, bandMid) {
let loss = 0, gates = 0, cycle = 0;
for (let i = moments.length - 1; i >= 0; i--) {
const m = moments[i];
if (m.kind === 'gate' && !(m.spec && m.spec.toll)) { gates++; m.nextBites = cycle; cycle = 0; }
m.gatesLeft = gates;
m.lossAfter = loss;
if ((m.kind === 'wave' || m.kind === 'runup') && m.ev && m.ev.units) {
const b = bandMid * unitStats(m.ev.units, _stats).bites;
loss += b;
cycle += b;
}
}
}



let runRules = null;

let endlessGen = false;





export function fixedLines(events, v, pf) {
const moments = buildMoments(events, v);
const a = simulate(moments, pf, 'nosteer', null).final;
const l = simulate(moments, pf, 'fixL', null).final;
const r = simulate(moments, pf, 'fixR', null).final;
return { C: a, L: l, R: r, max: Math.max(a, l, r) };
}




export function modeLines(script, rk) {
const L = script.id, v = script.roadSpeed, c = script.run ? runCurve(L, script.run) : curve(L), len = script.length;
const pe = profileExpOf(L), pExp = shopOf(expectedRanksOf(L)).p, sh = shopOf(rk), m = buildMoments(script.events, v);
const waveModel = script.line === 'greedy', calibL = waveModel ? levelCalib(L) : 0, E0 = script.expected[0].e;
const pf = { v, bandMid: c.bandMid, E0: Math.max(E0, sh.s0), len, waveModel, calibL, fire: sh.fire, dpsMult: compDps(sh.p, pExp, pe) };
const greedy = simulate(m, { v, bandMid: c.bandMid, E0, len, waveModel, calibL }, 'greedy', null);
return { nosteer: simulate(m, pf, 'nosteer', null), fixL: simulate(m, pf, 'fixL', null), fixR: simulate(m, pf, 'fixR', null),
greedy, max: simulate(m, pf, 'max', null) };
}

export function profileExpOf(L) {
const t = LEAK_MODEL.profileExpByLevel;
if (!t || !t.length) return LEAK_MODEL.profileExp;
if (L <= t[0][0]) return t[0][1];
for (let i = 1; i < t.length; i++) if (L <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (L - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
return t[t.length - 1][1];
}

export function shopOf(rk) {
const fire = UPGRADES.fireRate.effect(rk[1]), dmg = UPGRADES.damage.effect(rk[2]), bd = UPGRADES.bossDamage.effect(rk[4]);
return { s0: UPGRADES.squad.effect(rk[0]), fire, dmg, bd, p: (fire / FIRE.rateBase) * dmg, m: (fire / FIRE.rateBase) * dmg * bd };
}





export function bossOutcome(L, C, E, sh, c) {
if (!(C > 0) || !(E > 0)) return { win: false, ttk: Infinity, R: 0 };
const fx = GEN.fixedLines || {};
const band = BOSSES.ttkBand, sq = BOSSES.squadScale, ss = BOSSES.shopScale;
const r = C / E;
const table = c && c.bossHp > 0 ? c.bossHp : roundBossHp(BOSSES.hpPerE * E);
const mult = table / (BOSSES.hpPerE * E);
let hp = table * clamp(Math.pow(r, sq ? sq.exp : 0.6), 1, sq ? sq.maxMult : 2) * clamp(Math.pow(sh.m, ss ? ss.exp : 0.9), 1, ss ? ss.maxMult : 10);
const acc = band ? band.acc : 0.8;
const uf = band && band.under;

if (uf && bossUnderT(L) > 0 && r < 1) hp = Math.max(hp, E * sh.fire * sh.dmg * sh.bd * acc * bossUnderT(L) * mult * Math.pow(1 / Math.max(uf.minRatio || 0.25, r), (uf.k || 2) - 1) * (uf.effStatic > 1 ? uf.effStatic : 1));
const dps1 = sh.fire * sh.dmg * sh.bd * acc;
if (band && band.weakMin > 0) hp = Math.max(hp, C * dps1 * band.weakMin * Math.pow(sh.m, -band.shopExp));
if (band && r >= band.fromRatio) hp = Math.max(hp, C * dps1 * (isFinale(L) ? band.milestoneMin : band.min) * Math.pow(sh.m, -band.shopExp));
const eff = fx.bossEff > 0 ? fx.bossEff : 1.4;
const vc = BOSSES.valve && BOSSES.valve.campaign;
const extra = c && c.bossId ? enrageExtra(vc, c.bossId, r) : 0;
const tEnr = (vc ? (isFinale(L) && vc.afterMilestone > 0 ? vc.afterMilestone : vc.after) + extra : BOSSES.valve.after) + (fx.bossWalkS >= 0 ? fx.bossWalkS : 1.5);
const dps = C * dps1 * eff;
const chew = Math.max(BOSSES.valve.perSec, Math.round((vc ? vc.perSecFrac : 0) * E));
const ramp = vc && vc.rampPerSec > 0 ? vc.rampPerSec : 0;
const fr = fightR(hp, C, dps1 * TR.effR, tEnr, chew, ramp, bossLossRate(c, E)), R = fr > 0 ? fr : 0;
if (hp <= dps * tEnr) return { win: true, ttk: hp / dps, R };
let left = hp - dps * tEnr, n = C, k = 0;
while (k < 60) {
n -= Math.round(chew * (1 + ramp * k)); k++;
if (n <= 0) return { win: false, ttk: Infinity, R };
left -= n * dps1 * eff;
if (left <= 0) return { win: true, ttk: tEnr + k, R };
}
return { win: false, ttk: Infinity, R };
}
function fightR(hp, C, d1, tEnr, chew, ramp, lr) {
const dps = C * d1;
if (hp <= dps * tEnr) return C - lr * hp / dps;
let left = hp - dps * tEnr, n = C, k = 0;
while (k < 60) {
n -= Math.round(chew * (1 + ramp * k)); k++;
if (n <= 0) break;
left -= n * d1;
if (left <= 0) return n - lr * (tEnr + k);
}
return 0;
}
function bossLossRate(c, E) {
const f = TR.loss, id = c && c.bossId;
return id ? (f[id] !== undefined ? f[id] : f.def) * E : 0;
}

export function lineR(script, pol, rk) {
const L = script.id, c = script.run ? runCurve(L, script.run) : curve(L), ex = expectedRanksOf(L), sh = shopOf(rk || ex), g = script.line === 'greedy';
const p = { v: script.roadSpeed, bandMid: c.bandMid, E0: Math.max(script.expected[0].e, sh.s0), len: script.length, waveModel: g, calibL: g ? levelCalib(L) : 0,
fire: sh.fire, pol };
const r = simulate(buildMoments(script.events, p.v), p, 'reader', null);
return { R: bossOutcome(L, r.final, c.eBoss, sh, c).R, final: r.final, r, need3: starNeed(c.eBoss, 3, L, starThreeOf(L, levelTypeOf(L).key)), eBoss: c.eBoss };
}

function compDps(p, pExp, exp) {
const s = LEAK_MODEL.surplusExp;
return s > 0 && p > pExp && pExp > 0 ? p / shopComp(p, pExp, exp, s) : Math.pow(p, 1 - exp);
}
const _rWinCache = new Map();

export function bossWinRatio(L, sh, c) {
const key = L + '|' + c.eBoss + '|' + sh.fire + '|' + sh.dmg + '|' + sh.bd;
let v = _rWinCache.get(key);
if (v !== undefined) return v;
const E = c.eBoss;
let lo = 0.05, hi = 3;
if (!bossOutcome(L, hi * E, E, sh, c).win) v = hi;
else { for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (bossOutcome(L, mid * E, E, sh, c).win) hi = mid; else lo = mid; } v = hi; }
if (_rWinCache.size > 512) _rWinCache.clear();
_rWinCache.set(key, v);
return v;
}






export function fixedCheck(L, events, v, c, E0, len, waveModel, calibL, run) {
const fx = GEN.fixedLines;
const fo = run && run.fixed ? run.fixed : null;
const ref = fo && run.ref > 0 ? run.ref : c.eBoss;
const shops = fo && fo.shops ? fo.shops : fx.shops;
const out = { shops: [], max: 0, excess: -Infinity, win: false, limitFrac: 0, excessSum: 0, winCount: 0 };
const list = [expectedRanksOf(L)];
if (shops && shops.indexOf('max') !== -1 && L >= (fo && fo.from >= 0 ? fo.from : (fx.maxFrom || 0))) { const e = list[0]; if (e[0] + e[1] + e[2] + e[4] < 40) list.push([10, 10, 10, 10, 10]); }
const pe = profileExpOf(L);
const pExp = shopOf(list[0]).p;
const margin = fx.margin >= 0 ? fx.margin : 0.05;
for (let i = 0; i < list.length; i++) {
const sh = shopOf(list[i]);
const pf = { v, bandMid: c.bandMid, E0: Math.max(E0, sh.s0), len, waveModel, calibL, fire: sh.fire, dpsMult: compDps(sh.p, pExp, pe) };
const fl = fixedLines(events, v, pf);
const rWin = fo ? fo.win : bossWinRatio(L, sh, c);
const lim = fo ? fo.lim : Math.min(fx.cap > 0 ? fx.cap : 9, rWin - margin);
const ex = fl.max / ref - lim;
const win = fl.max >= rWin * ref;
out.shops.push({ ranks: list[i], C: fl.C, L: fl.L, R: fl.R, max: fl.max, rWin, lim, win });
if (fl.max > out.max) out.max = fl.max;
if (ex > out.excess) { out.excess = ex; out.limitFrac = lim; }
const wt = i === 0 ? 1 : (fx.maxWeight >= 0 ? fx.maxWeight : 1);
if (ex > 0) out.excessSum += wt * ex;
if (win) { out.win = true; out.winCount += wt; }
}
return out;
}


const TOLL = GEN.toll;
const _std = [];
function tollPlan(c) { return !c.run && c.L >= TOLL.from && !(c.L > TOLL.to) ? 2 : 0; }
function lerpTable(t, L) {
let i = 0;
while (i < t.length - 1 && L > t[i + 1][0]) i++;
const a = t[i], b = t[Math.min(i + 1, t.length - 1)];
return L <= a[0] || a === b ? a[1] : a[1] + (b[1] - a[1]) * (L - a[0]) / (b[0] - a[0]);
}
function tollLine(tmp, pol, pD) {
const x = pol ? lineR(tmp, pol) : null, r = x ? x.r : simulate(buildMoments(tmp.events, tmp.roadSpeed), pD, 'greedy', null);
const g = r.rows.filter((w) => w.kind === 'gate' && w.ev.toll);
return { a: g[0], b: g[1], fin: r.final, R: x ? x.R : r.final };
}
function* tollSize(events, c, len, rng, pD, seed) {
const v = c.v, E = c.eBoss, L = c.L, TL = TOLL, dl = TL.delta, MX = TL.maxValue;
const tmp = { id: L, roadSpeed: v, length: len, line: 'greedy', expected: [{ at: 0, e: Math.max(1, Math.round(c.eStart)) }], events };
const tolls = events.filter((e) => e.type === 'gates' && e.toll), fromD = tolls[0].at + SPAWN_DIST - 1;
const need3 = starNeed(E, 3, L, starThreeOf(L, levelTypeOf(L).key)), d = lerpTable(TL.d, L), DF = TL.designFloor * E;
for (let n = _std.length; n <= L; n++) _std.push(n > TL.from && levelTypeOf(n - 1).base === 'standard' ? _std[n - 1] + 1 : n ? _std[n - 1] : 0);
const drawn = TL.cycle[(_std[L] + Math.floor(Math.max(0, seed - LEVELS.seedBase - L) / 100)) % TL.cycle.length];
const tau0 = lerpRange(TL.tau, rng.next()), u2 = rng.next();
const order = [drawn].concat(rng.shuffle([0, 1, 2].filter((k) => k !== drawn)));
const mMin = Math.ceil(windowCapacity(v)) + TL.mSlack;
const r0 = tollLine(tmp, 'reader'), f0 = tollLine(tmp, 'face'), d0 = tollLine(tmp, null, pD);
yield;
const lAB = (x) => x.b.eBefore - x.a.eBefore, lB = (x) => x.fin - x.b.eBefore;
const CA = r0.a.eBefore, hA = r0.a.hits, hB = r0.b.hits, lrAB = lAB(r0), lrB = lB(r0);
const DA = d0.a.eBefore, gA = d0.a.hits, gB = d0.b.hits, ldAB = lAB(d0), ldB = lB(d0);
const dPass = (C, N, M, h) => { const cm = Math.max(0, C - N - h), cn = M - h; return cm <= cn ? [C - cm, 1] : [C - cn, 0]; };
let tau, Rt, T, Fa;
const aim = (t) => { tau = t; Rt = t * need3; T = Rt + r0.fin - r0.R; Fa = Math.min((1 - d) * Rt, need3 - 0.02 * E) - TL.faceMargin * need3 + f0.fin - f0.R; };
const plan = (k) => {
const cs = [], K = 12, NBf = Fa - f0.b.hits - lB(f0);
const mh = (tau - 0.97) * need3;
const add = (NA, MA, NB, MB, steer) => {
if (MA < mMin || MB < mMin || MA > MX || MB > MX) return;
const [x1, m1] = dPass(DA, NA, MA, gA), [x2, m2] = dPass(x1 + ldAB, NB, MB, gB);
cs.push({ NA, MA, NB, MB, steer, fd: x2 + ldB, t4: (k === 0 ? 0 : m1) + (k === 1 ? 0 : m2) });
};
if (k === 0) {
if (T - NBf - hB - lrB < 0.8 * dl * T) return null;
const lo = mMin + T - hA - lrAB - hB - lrB, hi = CA - hA - 0.5 * dl * CA;
for (let i = 0; i <= K + 1; i++) {
const NA = i > K ? Math.max(CA, lo) : lo + (hi - lo) * i / K;
if (i <= K && NA > hi) continue;
add(NA, Math.max(mMin, Math.max(0, CA - NA - hA) + hA + Math.max(dl * CA * (1 + 0.5 * u2), mh)), NBf, Math.min(CA, NA + hA) + lrAB + hB + lrB - T, 1);
}
} else if (k === 1) {
const NB = T - hB - lrB, NA = Fa - f0.a.hits - lAB(f0) - lB(f0), hi = Math.min(CA - NA - dl * CA, CA + hA + lrAB - NB - hB - dl * T);
for (let i = 0; i <= K && hi >= mMin; i++) {
const MA = mMin + (hi - mMin) * i / K, CB = CA - MA + hA + lrAB;
add(NA, MA, NB, Math.max(mMin, CB - NB + Math.max(dl * CB * (1 + 0.5 * u2), mh)), 0);
}
} else {
const S = CA + hA + hB + lrAB + lrB - T;
for (let i = 0; i <= K && S >= 2 * mMin; i++) {
const MA = mMin + (S - 2 * mMin) * i / K, CB = CA - MA + hA + lrAB, lo = NBf + 0.02 * E, hi = CA - MA - dl * CA;
if (CB - NBf - (S - MA) < dl * CB) continue;
for (let j = 0; j <= K / 2 && lo <= hi; j++) add(lo + (hi - lo) * j / (K / 2), MA, NBf, S - MA, 1);
}
}
const ok = cs.filter((q) => q.fd >= DF), top = Math.max(...ok.map((q) => q.t4));
let pool = ok.filter((q) => q.t4 === top && q.fd >= DF + 0.015 * E);
if (!pool.length) pool = ok.filter((q) => q.t4 === top);
pool.sort((a, b) => Math.min(b.MA, b.MB) - Math.min(a.MA, a.MB));
return pool.length ? pool[0] : null;
};
const run = (pl, combo) => {
let rd, fc;
for (let it = 0; it < 4; it++) {
for (let j = 0; j < 2; j++) {
const ev = tolls[j], mi = ev.lanes[0].op === 'max' ? 0 : 1, mx = ev.lanes[mi], mn = ev.lanes[1 - mi];
mx.value = clamp(gridDown(j ? pl.NB : pl.NA), 1, MX); mx.cap = mx.value + Math.ceil(windowCapacity(v));
mn.value = mn.flipCap = clamp(gridUp(j ? pl.MB : pl.MA), 1, MX);
}
simulate(buildMoments(events, v), pD, 'greedy', { wave(m, Ex, wc) { if (m.d > fromD && m.ev.hp) m.ev.hp = solveWaveHp(Ex, v, m.ev.units, pD.bandMid, null, wc); } });
rd = tollLine(tmp, 'reader'); fc = tollLine(tmp, 'face');
const err = rd.R - Rt, fe = fc.R - Math.min((1 - d) * rd.R, need3 - 0.02 * E);
const me = combo === 2 ? 0 : tollLine(tmp, 'minh').R - 0.98 * need3;
if (Math.abs(err) < 0.01 * need3 && fe <= 0 && me <= 0) break;
if (me > 0) { if (combo) pl.MB += 1.5 * me; else pl.MA += 1.5 * me; }
if (pl.steer) pl.MB = clamp(pl.MB + err, mMin, MX); else pl.NB -= err;
if (fe > 0) { if (combo === 1) pl.NA -= fe + 0.005 * need3; else pl.NB -= fe + 0.005 * need3; }
}
const de = tollLine(tmp, null, pD).fin;
const t1 = Math.max(0, need3 - rd.R, rd.R - 1.18 * need3), t2 = Math.max(0, fc.R - Math.min((1 - d) * rd.R, need3 - 0.02 * E));
return { combo, pl: Object.assign({}, pl), tau, reader: rd.R, face: fc.R, design: de, score: 6 * (t1 + t2 + Math.max(0, DF - de)) / E };
};
let best = null;
for (let i = 0; i < 3 && !(best && best.score === 0); i++) {
for (const t of [tau0, TL.tau[order[i] === 1 ? 0 : 1], 1.02]) {
aim(t);
const pl = plan(order[i]), r = pl && run(pl, order[i]);
if (r && (!best || r.score < best.score)) best = r;
yield;
if (r && r.score === 0) break;
}
}
if (!best) { aim(tau0); best = run({ NA: MX - mMin, MA: mMin, NB: MX - mMin, MB: mMin, steer: 1 }, drawn); best.score += 3; best.dead = true; }
else { aim(best.tau); run(best.pl, best.combo); }
if (best.combo !== drawn) best.score += 0.5;
return Object.assign(best, { drawn, need3 });
}


function* buildAttemptSteps(L, seed, c, rng) {
let len = c.len, G = c.gates;
const v = c.v, W = c.waves, pop = c.pop, bandMid = c.bandMid, bandIdx = c.bandIdx;
const cc = LEVELS.curve;
const g = { L: c.L, v, pop, bandIdx, bandMid };


const firstArrival = cc.gateStartM;
const lastArrival = len - cc.runup.metres - cc.waveAfterGateM;
const spacing = G > 1 ? (lastArrival - firstArrival) / (G - 1) : 0;
const specs = [];
for (let i = 0; i < G; i++) specs.push(newSpec(i, Math.max(0, Math.round(firstArrival + i * spacing - SPAWN_DIST))));
const nToll = tollPlan(c);
if (nToll) {
for (const gp of [TOLL.extend[0], TOLL.extend[0] + TOLL.extend[1]]) specs.push(newSpec(specs.length, Math.round(lastArrival + gp - SPAWN_DIST)));
len += TOLL.extend[0] + TOLL.extend[1]; G = specs.length;
specs[G - 1].toll = 2; specs[G - 2].toll = 1;
}



const wctx = { L: c.L, P: pop, W, shares: waveSharesAt(c.L), newest: c.newest, crawlerDebt: 0, bruteDebt: 0 };

if (WAVE_RULES.unlockPack && c.L === ZOMBIES.crawler.unlock && wctx.shares[2] > 0) {
wctx.crawlerDebt = Math.max(0, ZOMBIES.crawler.pack[0] - pop * wctx.shares[2]) + 1e-6;
}
const flags = { pack: false, swarm: false };
const waves = [];
const contacts = [];
for (let j = 0; j < W && j < G; j++) {
const gs = specs[j];
const units = composeWaveUnits(wctx, j, flags);
const ev = decorateWave({ at: 0, type: 'wave', pattern: chooseWavePattern(rng, c.L, units, j, flags.pack, flags.swarm), units }, rng);
const contact = gs.arrival + cc.waveAfterGateM;
placeWave(ev, contact, v, gs.at + 1);
waves.push(ev);
contacts.push(contact);
}







const intros = [];
const introOf = new Map();
if (c.newest !== 'walker' && ZOMBIES[c.newest].unlock === c.L && waves.length > 1) {
const t = c.newest;
const sT = ZOMBIES[t].speed;
const armW = -WORLD.gateArmZ;
const introFits = (contactI, skip) => {
for (let i = 0; i < G; i++) {
const a = specs[i].arrival;
if (contactI > a - armW - PICKUP_CLEAR_M / 3 && contactI < a + cc.waveAfterGateM) return false;
}
for (let k = 0; k < waves.length; k++) if (k !== skip && Math.abs(waveContactAt(waves[k], v) - contactI) < PICKUP_CLEAR_M) return false;
return contactI > 0;
};
let placed = false;
for (let j = 1; j < waves.length && !placed; j++) {
const wv = waves[j];
if (j === waves.length - 1 && (wv.units[t] | 0) === 0) {
wv.units[t] = 1;
if ((wv.units.walker | 0) > 1) wv.units.walker -= 1;
placeWave(wv, contacts[j], v, specs[j].at + 1);
}
if ((wv.units[t] | 0) === 0) continue;
const nextArm = j + 1 < G ? specs[j + 1].arrival - armW - PICKUP_CLEAR_M : Infinity;
for (let shift = 0; shift <= INTRO_SHIFT_MAX_M && !placed; shift += INTRO_SHIFT_STEP_M) {
if (shift > 0) {
if (contacts[j] + shift > nextArm) break;
placeWave(wv, contacts[j] + shift, v, specs[j].at + 1);
}
const target = wv.at - LEVELS.curve.introAheadM;
let bestAt = -1, bestD = Infinity;
for (let d = -INTRO_SEARCH_M; d <= INTRO_SEARCH_M; d++) {
const introAt = Math.round(target + d);
if (introAt < 0) continue;
if (!introFits(introAt + SPAWN_DIST * v / (v + sT), j)) continue;
if (Math.abs(d) < bestD) { bestD = Math.abs(d); bestAt = introAt; }
}
if (bestAt >= 0) {
const units = {};
units[t] = 1;
const ev = { at: bestAt, type: 'wave', pattern: ZOMBIES.common.firstWavePattern, units };
if (HINTS[t]) ev.hint = t;
intros.push(ev);
introOf.set(ev, wv);
placed = true;
contacts[j] += shift;
}
}
if (!placed) {
placeWave(wv, contacts[j], v, specs[j].at + 1);
if (j < waves.length - 1) {
wv.units.walker = (wv.units.walker | 0) + (wv.units[t] | 0);
delete wv.units[t];
placeWave(wv, contacts[j], v, specs[j].at + 1);
}
}
}
}


const runupAt = len - cc.runup.metres;
const runupEv = { at: runupAt, type: 'runup', units: runupUnits(c.L, c.runup), bursts: cc.runup.bursts, burstGap: cc.runup.burstGap, pattern: cc.runup.pattern };
const bossEv = { at: len, type: 'boss', id: 'boss.' + c.bossId, archetype: c.bossId, hp: c.bossHp };


const items = rollPickupItems(rng, c.L);

const rr = c.rules || null;
if (rr && rr.crate) items.unshift(rr.crate);


const opener = openerDraw(c.L, seed);
if (opener) {
if (opener.pat === 'itemPlus' && items.length >= 2) { opener.item = items.pop(); }
else if (opener.pat === 'itemPlus') opener.pat = 'plusMult';
specs[0].opener = opener;
specs[0].og = true;
}
const rangeLo = cc.pickupRange[0] * len, rangeHi = Math.min(cc.pickupRange[1] * len, runupAt - PICKUP_CLEAR_M);
const inRange = [];
for (let i = 1; i < G; i++) if (specs[i].arrival >= rangeLo && specs[i].arrival <= rangeHi && !specs[i].toll) inRange.push(i);
let nLane = P_ITEMPLUS.w[bandIdx] > 0 ? Math.round(items.length * PICKUPS.gateShare) : 0;
nLane = Math.min(nLane, inRange.length);
const laneSlots = rng.shuffle(inRange.slice()).slice(0, nLane).sort((a, b) => a - b);
const nCrates = items.length - nLane;
const obstacles = [];
for (let i = 0; i < G; i++) obstacles.push(specs[i].arrival);
for (let j = 0; j < waves.length; j++) obstacles.push(waveContactAt(waves[j], v));
const deliveries = [];
for (let i = 0; i < laneSlots.length; i++) deliveries.push({ kind: 'lane', at: specs[laneSlots[i]].arrival, slot: laneSlots[i] });
for (let k = 0; k < nCrates; k++) {
const a = clearOfObstacles(rangeLo + (k + 1) * (rangeHi - rangeLo) / (nCrates + 1), obstacles, rangeLo, rangeHi);
obstacles.push(a);
deliveries.push({ kind: 'crate', at: a, slot: -1 });
}
deliveries.sort((a, b) => a.at - b.at);



const guaranteed = rr && rr.crate ? rr.crate : (c.L <= PICKUP_SCHEDULE.length ? PICKUP_SCHEDULE[c.L - 1] : null);
if (guaranteed && items[0] === guaranteed) {
let ci = -1;
for (let i = 0; i < deliveries.length; i++) if (deliveries[i].kind === 'crate') { ci = i; break; }
if (ci > 0) { const d = deliveries.splice(ci, 1)[0]; deliveries.unshift(d); }
}
const crates = [];
let guaranteedCrate = null;
let crateHinted = false;
for (let i = 0; i < deliveries.length; i++) {
const d = deliveries[i];
const item = items[i];
if (d.kind === 'lane') specs[d.slot].item = item;
else {
crates.push({ at: Math.max(0, Math.round(d.at - SPAWN_DIST)), type: 'crate', item, x: rng.pick(WORLD.laneCenters.pair) });
if (i === 0 && item === guaranteed) guaranteedCrate = crates[crates.length - 1];

if (!crateHinted) { crates.push({ at: crates[crates.length - 1].at + CRATE_HINT_AFTER_M, type: 'hint', id: 'crate' }); crateHinted = true; }
}
}

if (rr && rr.kitsLane && rr.kitsLaneFrom > 0 && c.L >= rr.kitsLaneFrom) {
if (laneSlots.length > 0) specs[laneSlots[0]].item = rr.kitsLane;
else if (inRange.length > 0) specs[inRange[0]].item = rr.kitsLane;
}


const coins = [];
for (let i = 1; i < G; i += COIN_LINE_EVERY_GATES) {
const arrival = specs[i].arrival + cc.waveAfterGateM + 2 * PICKUP_CLEAR_M;
if (arrival >= runupAt) break;
const at = Math.round(arrival - SPAWN_DIST);
if (at <= 0) continue;
coins.push({ at, type: 'coins', x: rng.pick(WORLD.laneCenters.pair), count: PICKUPS.coinLine.count });
}


const moments = [];
let order = 0;
for (let i = 0; i < G; i++) moments.push({ d: specs[i].arrival, kind: 'gate', ev: null, idx: order++, spec: specs[i] });
for (let j = 0; j < waves.length; j++) moments.push({ d: waveContactAt(waves[j], v), kind: 'wave', ev: waves[j], idx: order++, spec: null });
for (let j = 0; j < intros.length; j++) moments.push({ d: waveContactAt(intros[j], v), kind: 'wave', ev: intros[j], idx: order++, spec: null });
moments.push({ d: waveContactAt(runupEv, v), kind: 'runup', ev: runupEv, idx: order++, spec: null });
moments.push({ d: len, kind: 'boss', ev: bossEv, idx: order++, spec: null });
moments.sort((a, b) => (a.d - b.d) || (a.idx - b.idx));
annotateMoments(moments, bandMid);

const p = { v, bandMid, E0: c.eStart, len, waveModel: true, calibL: levelCalib(c.L) };
const guardWc = { exposureM: Infinity, coverage: 1, laneX: 0, calib: p.calibL };

const gx = { g, tol: GAIN_TOL.early, last: false, prev: null, prev2: null, multi: ((seed >>> 0) + 1) & 1 };


const sh = { Emax: Math.max(c.eStart, profileAt(0).s0), Ecaut: c.eStart };

const nf = GEN.newFeature;
const features = [];
if (nf.mult3 === c.L) features.push('mult3');
if (nf.triple === c.L) features.push('triple');
if (nf.div3 === c.L) features.push('div3');
const hooks = {
gate(m, E) {
const s = m.spec;
if (s.toll) {
const n = TOLL.maxValue, lanes = [{ op: 'max', value: n, cap: 10 * n, step: 1 }, { op: '-', value: n, flipCap: n }];
s.kind = 'pair'; s.pat = 'toll'; s.rolled = true;
s.side = rng.next() < 0.5 ? 1 : 0;
m.ev = { at: s.at, type: 'gates', layout: 'pair', lanes: s.side ? [lanes[1], lanes[0]] : lanes, toll: s.toll };
notePacing(gx, s);
return;
}
const target = gateTarget(m, E, c.eBoss);
gx.tol = gainTolerance(m.gatesLeft);
gx.last = m.gatesLeft === 1;
const fp = features.length > 0 ? features[0] : null;
if (fp && s.idx >= 1 && !s.item) {
const eligible = fp === 'mult3' || E >= GEN.noRedBelowE;
const paced = (!(fp === 'div3' && gx.prev && isRedOnly(gx.prev.kind, gx.prev.pat))
&& !(fp === 'mult3' && gx.prev && gx.prev.kind === 'single')) || m.gatesLeft <= 2;
if (eligible && paced) { s.feature = fp; features.shift(); }
}
const n = Math.max(1, m.gatesLeft);
_shadow.active = true;
_shadow.Emax = sh.Emax;
_shadow.Ecaut = sh.Ecaut;
_shadow.lnMaxAllow = Math.log(Math.max(1, LINE_GUARDS.maxTarget * c.eBoss) / Math.max(1, sh.Emax)) / n;
_shadow.lnCautReq = Math.log(Math.max(1, LINE_GUARDS.cautiousTarget * c.eBoss + m.lossAfter) / Math.max(1, sh.Ecaut)) / n;
runRules = c.rules || null;
try {
selectSpec(rng, s, E, target, gx);
_shadow.active = false;
assignSide(s, gx);
m.ev = materializeGate(s, E, c.L, v, pop, bandIdx, bandMid);
} finally { runRules = null; }
guardWc.calib = p.calibL * earlyCalib(m.d / Math.max(1, len), bandMid);
if (m.ev.guards) for (let i = 0; i < m.ev.guards.length; i++) m.ev.guards[i].hp = solveWaveHp(E, v, m.ev.guards[i].units, bandMid, null, guardWc);
sh.Emax = lineAfter(m.ev, sh.Emax, v, bandMid, 'max');
sh.Ecaut = lineAfter(m.ev, sh.Ecaut, v, bandMid, 'weak');
notePacing(gx, s);
},
wave(m, E, wc) {
const ev = m.ev;

if (ev.type === 'wave' && !introOf.has(ev)) shrinkForSquad(ev, E, v, introducedType(introOf, ev, c.newest), m.d);


const mixed = introOf.get(ev);

if (ev.type === 'wave' && ev.pattern === 'line' && ev.x === undefined && wc && (mixed || (ev.units.crawler | 0) > 1)) {
ev.x = wc.laneX;
wc.coverage = waveCoverage(ev.units, ev.pattern, ev.x, wc.laneX, E);
}
if (mixed) {


const ref = solveWaveHp(E, v, mixed.units, bandMid, null, wc);
const solo = solveWaveHp(E, v, ev.units, 0, null, wc);
const hp = {};
for (const t in ev.units) {
const r = ref[t] !== undefined ? ref[t] : ZOMBIES[t].baseHp;
hp[t] = Math.max(LEAK_MODEL.minHp, Math.min(r, Math.round(INTRO_HP_FRAC * (solo[t] || r))));
}
ev.hp = hp;
} else ev.hp = solveWaveHp(E, v, ev.units, bandMid, null, wc);
const bites = unitStats(m.ev.units, _stats).bites;
sh.Emax = Math.max(1, sh.Emax - expectedLeak(sh.Emax, v, m.ev.units, m.ev.hp, m.ev.hpMult, wc, bandMid) * bites);
sh.Ecaut = Math.max(1, sh.Ecaut - expectedLeak(sh.Ecaut, v, m.ev.units, m.ev.hp, m.ev.hpMult, wc, bandMid) * bites);
},
};
hooks.slice = true;
yield* simulateSteps(moments, p, 'greedy', hooks);
_shadow.active = false;




if (guaranteedCrate) {
const arrive = guaranteedCrate.at + SPAWN_DIST;
let ref = null;
for (let i = 0; i < G; i++) if (specs[i].arrival >= arrive) { ref = specs[i]; break; }
if (ref && ref.arrival - arrive > -WORLD.gateArmZ + PICKUP_CLEAR_M) {
let prev = null;
for (let i = 0; i < G; i++) if (specs[i].arrival < arrive) prev = specs[i];
if (prev) ref = prev;
}
if (!ref) ref = specs[G - 1];
const centres = WORLD.laneCenters[ref.kind] || WORLD.laneCenters.pair;
const lx = centres[clamp(ref.best | 0, 0, centres.length - 1)];
guaranteedCrate.x = lx > 0.5 ? WORLD.laneCenters.pair[1] : lx < -0.5 ? WORLD.laneCenters.pair[0] : 0;
}


const events = [];
let redHinted = false, singleHinted = false;
for (let i = 0; i < moments.length; i++) {
const m = moments[i];
if (m.kind !== 'gate') continue;
const ev = m.ev;
if (eventHasRed(ev)) {
if (ev.layout === 'single' && !singleHinted) { ev.hint = 'single'; singleHinted = true; }
else if (!redHinted) { ev.hint = 'red'; redHinted = true; }
}
events.push(ev);
}



if (waves.length > 0 && cc.biteHintLevels && cc.biteHintLevels.indexOf(c.L) !== -1 && HINTS.bite) waves[0].hintOnLoss = 'bite';
for (let j = 0; j < waves.length; j++) events.push(waves[j]);
for (let j = 0; j < intros.length; j++) events.push(intros[j]);
for (let j = 0; j < crates.length; j++) events.push(crates[j]);
for (let j = 0; j < coins.length; j++) events.push(coins[j]);
events.push(runupEv);
events.push(bossEv);
events.sort((a, b) => a.at - b.at);
const tollInfo = nToll ? yield* tollSize(events, c, len, rng, p, seed) : null;


const trace = simulate(buildMoments(events, v), p, 'greedy', null);
const script = {
id: c.L, name: 'Level ' + L, seed, length: len, roadSpeed: v, eBoss: c.eBoss, line: 'greedy',
expected: trace.samples, events,
};
if (c.run) script.run = c.run;
if (tollInfo) Object.defineProperty(script, 'toll', { value: tollInfo, enumerable: false });
return script;
}





function attemptScore(res, c) {
const fxs = GATE_RULES.generation.fixedLines;
const ratio = res.designFinal > 0 ? res.designFinal / c.eBoss : 1e-6;
let nsx = 0;
if (res.noSteerHigh && fxs) {
const ex = res.fixedExcessSum !== undefined ? res.fixedExcessSum : (res.fixedExcess !== undefined ? res.fixedExcess : res.noSteerFinal / c.eBoss - res.fixedLimit);
nsx = ex * (fxs.penaltyPerExcess || 10) + (res.fixedWinCount !== undefined ? res.fixedWinCount : (res.fixedWin ? 1 : 0)) * (fxs.winPenalty || 0);
}
return res.errors.length * 100 + res.warnings.length * 0.05 + (res.weakLow ? 1 : 0) + (res.noSteerHigh ? NO_STEER_PENALTY + nsx : 0) + Math.abs(Math.log(ratio))
+ (res.weakEx > 0 ? res.weakEx * fxs.penaltyPerExcess : 0) + (res.weakWin ? fxs.winPenalty : 0);
}


function mirrorGates(ev) {
const n = ev.lanes.length;
ev.lanes.reverse();
if (ev.guards) for (let g = 0; g < ev.guards.length; g++) ev.guards[g].lane = n - 1 - ev.guards[g].lane;
}






function* repairSides(script, c, score, passes) {
const gates = [];
for (let i = 0; i < script.events.length; i++) { const e = script.events[i]; if (e && e.type === 'gates' && e.lanes && e.lanes.length >= 2) gates.push(e); }
let best = null;
for (let p = 0; p < passes; p++) {
let improved = false;
for (let i = gates.length - 1; i >= 0; i--) {
const line = script.expected;
mirrorGates(gates[i]);
redeclare(script, c);
yield 0;
const res = yield* validateSteps(script);
const sc = attemptScore(res, c);
if (res.ok && sc < score - 1e-9) { score = sc; best = res; improved = true; } else { mirrorGates(gates[i]); script.expected = line; }
yield 0;
}
if (!improved || (best && !best.fixedWin)) break;
}
return { score, res: best };
}


function redeclare(script, c) {
const v = script.roadSpeed;
script.expected = simulate(buildMoments(script.events, v), { v, bandMid: c.bandMid, E0: c.eStart, len: script.length, waveModel: true, calibL: levelCalib(c.L) }, 'greedy', null).samples;
}






export function generateLevel(L, seed, base) {
const gen = levelGenerator(L, seed, base);
let script = null;
while (script === null) script = gen.step();
return script;
}





export function levelGenerator(L, seed, base) {
const it = levelSteps(L, seed, base);
let done = false, script = null;
return {
get done() { return done; },
step() {
if (done) return script;
const r = it.next();
if (!r.done) return null;
done = true; script = r.value;
return script;
},
};
}







export function* levelSteps(L, seed, base) {
const Ln = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
const seedU = (Number.isFinite(seed) ? seed : LEVELS.seedBase + Ln) >>> 0;
const own = BASE_STEPS[base || levelTypeOf(Ln).base];
if (own) return yield* own(Ln, seedU);
const script = yield* attemptSteps(Ln, seedU, curve(Ln));
return typed(script, 'standard', script.eBoss, 'boss');
}


function* hordeSteps(Ln, seedU) {
const spec = holdSpec(Ln, seedU, { debut: Ln === LEVEL_TYPES.horde.debut });
return typed(generateHoldScript(yield* generateRunSteps(Ln, seedU, spec.run), spec), 'horde', spec.eTarget, 'hold');
}





function* escortSteps(Ln, seedU) {
const c = curve(Ln), opts = { gates: c.gates, fixed: ESCORT_GEN.run.fixed }, rc = runCurve(Ln, opts);
const run = yield* generateRunSteps(Ln, seedU, opts, function* escortCheck(script) {
yield;
return escortBuild(script, Ln, seedU, escortAux(script, Ln, rc)).ok;
});
const script = escortBuild(run, Ln, seedU, escortAux(run, Ln, rc)).script;
return Object.assign(typed(script, 'escort', script.eTarget, 'escort'), { starMetric: 'delivered' });
}



export function escortAux(script, L, c) {
const v = script.roadSpeed, moments = buildMoments(script.events, v);
const p = { v, bandMid: c.bandMid, E0: c.eStart, len: script.length, waveModel: true, calibL: levelCalib(L) };
const picks = [];
for (const r of simulate(moments, p, script.line || 'greedy', null).rows) if (r.kind === 'gate') picks.push({ at: r.at, lane: r.lane });
const ranks = [expectedRanksOf(L), [10, 10, 10, 10, 10]], pExp = shopOf(ranks[0]).p, pe = profileExpOf(L), lines = [];
for (const rk of ranks) {
const sh = shopOf(rk), pf = Object.assign({}, p, { E0: Math.max(c.eStart, sh.s0), fire: sh.fire, dpsMult: compDps(sh.p, pExp, pe) });
for (const mode of ['nosteer', 'fixL', 'fixR']) lines.push({ mode, samples: simulate(moments, pf, mode, null).samples });
}
return { picks, lines };
}



function* chaseSteps(Ln, seedU) {
const spec = chaseSpec(Ln, seedU, { debut: Ln === LEVEL_TYPES.chase.debut });
const check = function* (script) { return yield* chaseCheck(script, spec.chase, modeLines); };
const run = yield* generateRunSteps(Ln, seedU, spec.run, check);
if (run.chase && run.chase.idle.some((r) => !r.ok)) yield* chaseHarden(run, run.chase, modeLines);
return typed(generateChaseScript(run, spec), 'chase', spec.eTarget, 'chase');
}


const BASE_STEPS = Object.freeze({ horde: hordeSteps, chase: chaseSteps, escort: escortSteps });


function typed(script, base, eTarget, finale) {
return Object.assign(script, { base, eTarget, finale, starMetric: 'survivors' });
}









export function* generateRunSteps(L, seed, opts, check) {
const Ln = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
const seedU = (Number.isFinite(seed) ? seed : LEVELS.seedBase + Ln) >>> 0;
return yield* attemptSteps(Ln, seedU, runCurve(Ln, opts), typeof check === 'function' ? check : null);
}


export function generateRun(L, seed, opts) {
const it = generateRunSteps(L, seed, opts);
for (;;) { const r = it.next(); if (r.done) return r.value; }
}





export function runCurve(L, opts) {
const b = curve(L);
const o = opts || {};
const rp = LEVELS.curve.runPhase;
const fd = rp.fixed || {}, fo = o.fixed || {};
const G = Math.max(1, Math.floor(Number(o.gates)) || 1);
const eEnd = o.eEnd > 0 ? o.eEnd : b.eBoss;
const fixed = { lim: fo.lim > 0 ? fo.lim : fd.lim, win: fo.win > 0 ? fo.win : fd.win,
shops: Array.isArray(fo.shops) ? fo.shops.slice() : (GEN.fixedLines.shops || ['expected']).slice(),
from: fo.from >= 0 ? fo.from : fd.from, repairFrom: fo.repairFrom >= 0 ? fo.repairFrom : fd.repairFrom };
const run = { gates: G, eEnd, ref: o.ref > 0 ? o.ref : eEnd, fixed };
for (const k of ['noDiv', 'noTwoRed', 'noLesser']) if (o[k]) run[k] = true;
if (typeof o.crate === 'string') run.crate = o.crate;
if (typeof o.kitsLane === 'string' && o.kitsLaneFrom > 0) { run.kitsLane = o.kitsLane; run.kitsLaneFrom = o.kitsLaneFrom; }
return Object.assign({}, b, {
len: rp.lenBase + rp.lenPerGate * (G - 1), gates: G, waves: b.L >= LEVELS.curve.wavesEqualGatesFrom ? G : G - 1,
eBoss: eEnd, bossHp: roundBossHp(BOSSES.hpPerE * eEnd), runup: rp.runup, run, rules: run,
});
}





function* attemptSteps(Ln, seedU, c, check) {
const base = new Rng(seedU);
const fxs = GATE_RULES.generation.fixedLines;
const repairFrom = c.run ? c.run.fixed.repairFrom : (fxs && fxs.repairFrom) || 0;
let best = null, bestFix = null;
for (let k = 0; ;) {
const it = buildAttemptSteps(Ln, seedU, c, base.fork(FORK_ATTEMPT_BASE + k * FORK_ATTEMPT_STEP));
let r = it.next();
while (!r.done) { yield; r = it.next(); }
const script = r.value;
yield;
const vit = validateSteps(script);
let vr = vit.next();
while (!vr.done) { yield; vr = vit.next(); }
const res = vr.value;

let modeFail = false;
if (check) {
yield;
const cit = check(script);
let cr = cit.next();
while (!cr.done) { yield; cr = cit.next(); }
modeFail = cr.value !== true;
}

const score = attemptScore(res, c) + (modeFail ? MODE_FAIL_PENALTY : 0) + (script.toll ? script.toll.score : 0), dead = !!(script.toll && script.toll.dead);
if (best === null || score < best.score) best = { script, score, ok: res.ok, noSteerHigh: !!res.noSteerHigh, weakLow: !!(res.weakLow || res.weakEx > 0 || res.weakWin) || dead, fixedWin: !!res.fixedWin, modeFail, dead };
if (!res.ok && excessOnly(res) && (bestFix === null || score < bestFix.score)) bestFix = { script, score };
let done = false;
if (res.ok && res.warnings.length === 0 && !best.dead) done = true;
else if (res.ok && !(best.noSteerHigh) && !(best.weakLow) && k >= GEN_ATTEMPTS / 4 - 1) done = true;
else if (fxs && fxs.shops && best.ok && !best.fixedWin && !best.weakLow && k >= (fxs.softStopAt > 0 ? fxs.softStopAt : GEN_ATTEMPTS) - 1) done = true;
k++;

if (k >= ((best.weakLow || best.fixedWin || !best.ok) ? GEN_ATTEMPTS_WEAK : GEN_ATTEMPTS)) done = true;
if (check && best.modeFail) done = k >= GEN_ATTEMPTS_WEAK;
if (!done) { yield; continue; }
if (!check && best.ok && best.fixedWin && fxs && fxs.repairPasses > 0 && Ln >= repairFrom) {

yield;
const rit = repairSides(best.script, c, best.score, fxs.repairPasses);
let rr = rit.next();
while (!rr.done) { yield; rr = rit.next(); }
if (rr.value.res) { best.score = rr.value.score; best.fixedWin = !!rr.value.res.fixedWin; }
} else if (!best.ok && bestFix !== null) {

yield;
if (yield* shrinkGreedy(bestFix.script, c)) return bestFix.script;
}
return best.script;
}
}





function* shrinkGreedy(script, c) {
for (let n = 0; n < SHRINK_STEPS; n++) {
const vit = validateSteps(script);
let vr = vit.next();
while (!vr.done) { yield; vr = vit.next(); }
const res = vr.value;
if (res.ok) return true;
let rows = null, worst = 0;
for (let i = 0; i < res.maxLines.length; i++) {
const ml = res.maxLines[i];
if (ml.ratio - ml.limit > worst) { worst = ml.ratio - ml.limit; rows = ml.rows; }
}
if (rows === null) return false;
let pick = null, gain = 0;
for (let i = 0; i < rows.length; i++) {
const row = rows[i];
if (row.kind !== 'gate') continue;
const lane = row.ev.lanes[row.lane];
if (row.eAfter - row.eBefore > gain && canShrink(lane)) { gain = row.eAfter - row.eBefore; pick = lane; }
}
if (pick === null) return false;
shrinkLane(pick);
redeclare(script, c);
yield;
}
return false;
}

function excessOnly(res) {
let n = 0;
for (let i = 0; i < res.maxLines.length; i++) if (res.maxLines[i].ratio > res.maxLines[i].limit) n++;
return n > 0 && n === res.errors.length;
}

function canShrink(lane) {
if (lane.op === '+') return lane.cap > lane.value || lane.value > GEN.minValue;
if (lane.op === 'x') return lane.cap > lane.value;
if (lane.op === '-') return (lane.flipCap | 0) > 1;
return false;
}

function shrinkLane(lane) {
if (lane.op === '+') {
if (lane.cap > lane.value) lane.cap = Math.max(lane.value, gridDown(lane.cap - 1));
else { lane.value = Math.max(GEN.minValue, gridDown(lane.value - 1)); lane.cap = lane.value; }
} else if (lane.op === 'x') lane.cap = lane.cap - 1;
else if (lane.op === '-') lane.flipCap = Math.max(1, gridDown(lane.flipCap - 1));
}






function endlessGates(D) {
const e = LEVELS.endless;
return D <= e.gatesSwitch ? e.gates[0] : e.gates[1];
}






export function endlessParams(D) {
const e = LEVELS.endless;
const Dn = Math.max(1, Math.floor(Number.isFinite(D) ? D : 1));
const v = Math.min(e.speed.cap, e.speed.base + e.speed.per * Dn);
const E = Math.min(e.e.cap, e.e.base * Math.pow(e.e.growth, Dn));


const gD = e.gateEMaxD > 0 ? Math.min(Dn, e.gateEMaxD) : Dn;
const eGate = Math.min(e.e.cap, e.e.base * Math.pow(e.e.growth, gD));
const gates = endlessGates(Dn);


const wx = e.waves;
const extra = (wx.extraFromD > 0 && Dn >= wx.extraFromD) ? Math.min(wx.extraCap > 0 ? wx.extraCap : Infinity, 1 + Math.floor((Dn - wx.extraFromD) / Math.max(1, wx.extraEveryD | 0))) : 0;
const waves0 = Math.min(wx.cap > 0 ? wx.cap : Infinity, wx.base + wx.per4 * Math.floor(Dn / 4)) + extra;

const popBase = Math.min(e.pop.cap, e.pop.base + e.pop.per * Dn);



const popShare = e.pressure && e.pressure.popShare >= 0 ? e.pressure.popShare : 1;
const pop = Math.max(1, Math.round(popBase * Math.pow(endlessPressure(Dn), popShare)));
const miniBoss = Dn % e.miniBossEvery === 0;

const wavesBase = miniBoss ? Math.max(0, waves0 - num(e.miniBossWaveCut, 0)) : waves0;
const afterMiniBoss = Dn > 1 && (Dn - 1) % e.miniBossEvery === 0;






const need = pop * wavesBase;
let waves = wavesBase;
if (ENDLESS_WAVES_MAX > 0 && wavesBase > 0 && need > WAVE_POOL_CAPACITY * wavesBase) {
const win = endlessWaveWindow(miniBoss, afterMiniBoss, _win);
const bySpacing = ENDLESS_WAVE_SPACING_M > 0 ? Math.floor((win.hi - win.lo) / ENDLESS_WAVE_SPACING_M) : Infinity;
waves = clamp(Math.ceil(need / WAVE_POOL_CAPACITY), wavesBase, Math.max(wavesBase, Math.min(ENDLESS_WAVES_MAX, bySpacing)));
}
const popWave = waves > 0 ? Math.max(1, Math.ceil(need / waves)) : pop;
const Leq = Math.min(LEVELS.count, LEVELS.endlessUnlock + Dn);
const band = bandFor(Math.min(LEVELS.endlessUnlock + Dn, LEVELS.endless.bandMaxLevel || Infinity));
const rot = BOSSES.endlessRotation;
return {
D: Dn, v, e: E, eGate, gates, waves, pop, popBase, miniBoss, afterMiniBoss, Leq, band, bandMid: (band[0] + band[1]) / 2, bandIdx: bandIndexFor(Leq), chunk: e.chunk,

wavesBase, need, popWave,
hpCap: endlessHpCap(E, 1, {}),


gainCap: e.gainCapFrac > 0 ? Math.max(GEN.minValue, Math.round(e.gainCapFrac * eGate / Math.pow(endlessPressure(Dn), e.pressure && e.pressure.gainShare > 0 ? e.pressure.gainShare : 0))) : Infinity,
miniBossArchetype: miniBoss ? rot[(Dn / e.miniBossEvery - 1) % rot.length] : null,
miniBossHp: miniBoss ? roundBossHp(e.miniBossHpPerE * E) : 0,
newest: newestType(Leq),
};
}







function endlessWaveWindow(miniBoss, afterMiniBoss, out) {
const e = LEVELS.endless, cc = LEVELS.curve;
const spanLo = SPAWN_DIST;
const spanHi = miniBoss ? e.chunk - SPAWN_DIST - cc.waveAfterGateM : e.chunk - cc.waveAfterGateM;
const lead = miniBoss ? num(e.miniBossLeadM, 0) : 0;
out.spanLo = spanLo;
out.spanHi = spanHi;
out.lo = spanLo + (afterMiniBoss ? num(e.miniBossTailM, 0) : 0);
out.hi = Math.max(out.lo + 1, spanHi - lead);
out.limit = lead > 0 ? e.chunk - SPAWN_DIST - lead : Infinity;
return out;
}
const _win = { spanLo: 0, spanHi: 0, lo: 0, hi: 0, limit: 0 };





export function endlessPressure(D) {
const p = LEVELS.endless.pressure;
if (!p || !(p.perD > 0)) return 1;
return Math.pow(1 + p.perD, Math.max(0, (Number.isFinite(D) ? D : 1) - (p.fromD | 0)));
}





export function endlessDesignMult(D) {
const e = LEVELS.endless;
const m = e.designMult > 0 ? e.designMult : 1;
const ramp = e.designRampD > 1 ? e.designRampD : 1;
const Dn = Number.isFinite(D) ? D : 1;
return 1 + (m - 1) * clamp((Dn - 1) / Math.max(1e-6, ramp - 1), 0, 1);
}









export function endlessHpCap(E, p, out) {
const res = out || {};
const caps = LEVELS.endless.hpCapSeconds;
const exp = LEVELS.endless.profileExp >= 0 ? LEVELS.endless.profileExp : 0;
const pm = (Number.isFinite(p) && p > 0 && exp > 0) ? Math.pow(p, exp) : 1;
const dps = Math.max(1, Number.isFinite(E) ? E : 1) * FIRE.rateBase * FIRE.dmgBase * FIRE.accuracy * pm;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const s = caps ? caps[t] : undefined;
res[t] = (Number.isFinite(s) && s > 0) ? Math.max(LEAK_MODEL.minHp, Math.round(s * dps)) : Infinity;
}
return res;
}
const _simCap = { walker: Infinity, runner: Infinity, crawler: Infinity, brute: Infinity, spitter: Infinity };


function scaleMinions(hp) {
const k = LEAK_MODEL.minionScale > 0 ? LEAK_MODEL.minionScale : 1;
for (const t in hp) hp[t] = Math.max(LEAK_MODEL.minHp, Math.round(hp[t] * k));
return hp;
}


function endlessGateBase(D) {
let n = 0;
for (let d = 1; d < D; d++) n += endlessGates(d);
return n;
}









export function generateChunk(D, seed, startAt) {
endlessGen = true;
try { return chunkEvents(D, seed, startAt); } finally { endlessGen = false; }
}


function chunkEvents(D, seed, startAt) {
const p = endlessParams(D);
const seedU = (Number.isFinite(seed) ? seed : 1) >>> 0;
const rng = new Rng(seedU).fork(FORK_CHUNK_BASE + p.D * FORK_CHUNK_STEP);
const start = Number.isFinite(startAt) ? startAt : 0;
const end = start + p.chunk;
const cc = LEVELS.curve;
const L = p.Leq, v = p.v;
const warmup = p.D === 1;
const g = { L, v, pop: p.pop, bandIdx: p.bandIdx, bandMid: p.bandMid };
const events = [];



const win = endlessWaveWindow(p.miniBoss, p.afterMiniBoss, _win);
const spanLo = start + win.spanLo;
const spanHi = start + win.spanHi;
const span = Math.max(1, spanHi - spanLo);


const G = p.gates;
const base = endlessGateBase(p.D);
const specs = [];
const arrivals = [];
for (let i = 0; i < G; i++) {
const at = Math.max(start, Math.round(spanLo + (i + 0.5) * span / G - SPAWN_DIST));
specs.push(newSpec(base + i, at));
arrivals.push(at + SPAWN_DIST);
}




const waveLo = start + win.lo;
const waveHi = start + win.hi;
const waveSpan = waveHi - waveLo;
const waveLimit = start + win.limit;


const W = p.waves;

const shares = waveSharesAt(L);
const heavy = 1 + (LEVELS.endless.heavyPerD > 0 ? LEVELS.endless.heavyPerD : 0) * p.D;
if (heavy !== 1) {
shares[3] *= heavy; shares[4] *= heavy;
let sum = 0;
for (let i = 0; i < shares.length; i++) sum += shares[i];
for (let i = 0; i < shares.length; i++) shares[i] /= sum;
}

const wctx = { L, P: p.popWave, W: W + 2, shares, newest: p.newest, crawlerDebt: 0, bruteDebt: 0 };
const flags = { pack: false, swarm: false };
const waves = [];
for (let j = 0; j < W; j++) {
const wj = warmup ? j : j + 1;
const units = composeWaveUnits(wctx, wj, flags);




capWaveToPoolShare(units);
const ev = decorateWave({ at: 0, type: 'wave', pattern: chooseWavePattern(rng, L, units, wj, flags.pack, flags.swarm), units }, rng);
let contact = waveLo + cc.waveAfterGateM + (j + 0.5) * waveSpan / W;
for (let i = 0; i < arrivals.length; i++) {
if (Math.abs(contact - arrivals[i]) < cc.waveAfterGateM) { contact = arrivals[i] + cc.waveAfterGateM; break; }
}
if (contact > waveLimit) contact = waveLimit;
placeWave(ev, contact, v, start);
waves.push(ev);
}



const bag = [];
const sched = LEVELS.endless.pickups || PICKUP_SCHEDULE;
for (let i = 0; i < sched.length && i < L; i++) if (sched[i]) bag.push(sched[i]);
const crateItems = [];
for (let k = 0; k < ENDLESS_CRATES_PER_CHUNK; k++) {
const item = rng.pick(bag);
if (G > 1 && P_ITEMPLUS.w[p.bandIdx] > 0 && rng.chance(PICKUPS.gateShare)) {
let slot = -1;
for (let i = 1 + rng.int(0, G - 2); i < G && slot < 0; i++) if (!specs[i].item) slot = i;
for (let i = 1; i < G && slot < 0; i++) if (!specs[i].item) slot = i;
if (slot > 0) { specs[slot].item = item; continue; }
}
crateItems.push(item);
}


const moments = [];
let order = 0;
for (let i = 0; i < G; i++) moments.push({ d: arrivals[i], kind: 'gate', ev: null, idx: order++, spec: specs[i], E: 0, laneX: 0, gap: 0, n0: 0 });
for (let j = 0; j < W; j++) moments.push({ d: waveContactAt(waves[j], v), kind: 'wave', ev: waves[j], idx: order++, spec: null, E: 0, laneX: 0, gap: 0, n0: unitStats(waves[j].units, _stats).n });
moments.sort((a, b) => (a.d - b.d) || (a.idx - b.idx));
annotateMoments(moments, p.bandMid);
const gx = { g, tol: GAIN_TOL.early, last: false, prev: null, prev2: null, multi: base };
let E = warmup ? curve(L).eStart : p.e;
const Eg = warmup ? E : p.eGate;
let lastGateD = -Infinity, laneX = 0;
for (let k = 0; k < moments.length; k++) {
const m = moments[k];
if (m.kind === 'gate') {
const s = m.spec;
if (warmup) {
const target = gateTarget(m, E, p.e);
gx.tol = gainTolerance(m.gatesLeft);
selectSpec(rng, s, E, target, gx);
} else {
for (let t = 0; t < SPEC_TRIES; t++) {
rollSpec(rng, s, L, Eg, p.bandIdx, s.item);
s.rolled = true;
ensureEligible(s, L, Eg);
if (s.item || !violatesPacing(s, gx)) break;
}
}
assignSide(s, gx);
const ev = materializeGate(s, warmup ? E : Eg, L, v, p.pop, p.bandIdx, p.bandMid);
if (ev.guards) for (let q = 0; q < ev.guards.length; q++) ev.guards[q].hp = solveWaveHp(E, v, ev.guards[q].units, p.bandMid);
m.ev = ev;
notePacing(gx, s);
events.push(ev);
const after = lineAfter(ev, E, v, p.bandMid, 'greedy');
const centres = WORLD.laneCenters[ev.layout] || WORLD.laneCenters.pair;
laneX = centres[clamp(_choice.idx, 0, centres.length - 1)];
lastGateD = m.d;
if (warmup) E = after;
} else {
const gap = m.d >= lastGateD ? m.d - lastGateD : Infinity;
const wc = waveContext(m.ev.units, m.ev.pattern, m.ev.x, laneX, E, gap, {});
m.ev.hp = solveWaveHp(E, v, m.ev.units, p.bandMid, null, wc);
m.E = E; m.laneX = laneX; m.gap = gap;
events.push(m.ev);
if (warmup) E = Math.max(1, E - p.bandMid * unitStats(m.ev.units, _stats).bites);
}
}




if (fitEndlessPools(waves, events, v) > 0) {
for (let k = 0; k < moments.length; k++) {
const m = moments[k];
if (m.kind !== 'wave' || unitStats(m.ev.units, _stats).n === m.n0) continue;
const wc = waveContext(m.ev.units, m.ev.pattern, m.ev.x, m.laneX, m.E, m.gap, {});
m.ev.hp = solveWaveHp(m.E, v, m.ev.units, p.bandMid, null, wc);
}
}


const obstacles = arrivals.slice();
for (let j = 0; j < W; j++) obstacles.push(waveContactAt(waves[j], v));
const lo = start + SPAWN_DIST, hi = spanHi;
for (let k = 0; k < crateItems.length; k++) {
const a = clearOfObstacles(start + (k + 1) * p.chunk / (crateItems.length + 1), obstacles, lo, hi);
obstacles.push(a);
events.push({ at: Math.max(start, Math.round(a - SPAWN_DIST)), type: 'crate', item: crateItems[k], x: rng.pick(WORLD.laneCenters.pair) });
}
for (let k = 0; k < ENDLESS_COIN_LINES_PER_CHUNK; k++) {
const a = clearOfObstacles(start + (k + 1) * p.chunk / (ENDLESS_COIN_LINES_PER_CHUNK + 1) + cc.waveAfterGateM + PICKUP_CLEAR_M, obstacles, lo, hi);
obstacles.push(a);
events.push({ at: Math.max(start, Math.round(a - SPAWN_DIST)), type: 'coins', x: rng.pick(WORLD.laneCenters.pair), count: PICKUPS.coinLine.count });
}


if (p.miniBoss) {
const arch = p.miniBossArchetype;
events.push({
at: Math.max(start, end - SPAWN_DIST), type: 'boss', id: 'boss.' + arch, archetype: arch, hp: p.miniBossHp, mini: true,
minionHp: scaleMinions(solveWaveHp(p.e, v, endlessMinionUnits(arch), p.bandMid)),
});
}

events.sort((a, b) => a.at - b.at);
return events;
}






function capWaveToPoolShare(units) {
let excess = 0;
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
const lim = Math.floor(ZOMBIES[t].pool / WAVE_POOL_SHARE);
const n = units[t] | 0;
if (n > lim) { units[t] = lim; excess += n - lim; }
}
while (excess > 0) {
let best = -1, room = 0;
for (let i = 0; i < TYPES.length; i++) {
const r = Math.floor(ZOMBIES[TYPES[i]].pool / WAVE_POOL_SHARE) - (units[TYPES[i]] | 0);
if (r > room) { room = r; best = i; }
}
if (best < 0) break;
const add = Math.min(room, excess);
units[TYPES[best]] = (units[TYPES[best]] | 0) + add;
excess -= add;
}
return excess;
}













function fitEndlessPools(waves, events, v) {
const W = waves.length;
if (W === 0) return 0;
const a = [], b = [], u = [];
for (let j = 0; j < W; j++) { a.push(waves[j].at); b.push(waveContactAt(waves[j], v)); u.push(waves[j].units); }
for (let i = 0; i < events.length; i++) {
const ev = events[i];
if (ev.type !== 'gates' || !ev.guards) continue;
for (let q = 0; q < ev.guards.length; q++) { a.push(ev.at); b.push(guardContactAt(ev.at, ev.guards[q].units, v)); u.push(ev.guards[q].units); }
}
const n = a.length;
const order = [];
for (let j = 0; j < W; j++) order.push(j);
order.sort((x, y) => (a[x] - a[y]) || (x - y));
let removed = 0;
for (let ti = 0; ti < TYPES.length; ti++) {
const t = TYPES[ti];
const budget = ZOMBIES[t].pool - POOL_RESERVE[t];

for (let round = 0; round < 8; round++) {
let peak = 0, at = 0;
for (let i = 0; i < n; i++) {
let sum = 0;
for (let k = 0; k < n; k++) if (a[k] <= a[i] && b[k] >= a[i]) sum += u[k][t] | 0;
if (sum > peak) { peak = sum; at = a[i]; }
}
if (peak <= budget) break;
let waveSum = 0, guardSum = 0;
for (let k = 0; k < n; k++) {
if (a[k] > at || b[k] < at) continue;
if (k < W) waveSum += u[k][t] | 0; else guardSum += u[k][t] | 0;
}
if (waveSum <= 0) break;
const f = Math.max(0, budget - guardSum) / waveSum;
for (let k = 0; k < W; k++) {
if (a[k] > at || b[k] < at) continue;
const was = u[k][t] | 0;
if (was <= 0) continue;
const now = Math.floor(was * f);
removed += was - now;
if (now > 0) u[k][t] = now; else delete u[k][t];
}
}



for (let oi = 0; oi < W; oi++) {
const j = order[oi];
const nj = u[j][t] | 0;
if (nj <= 0) continue;
let alive = 0;
for (let i = W - 1; i < n; i++) {
const m = i === W - 1 ? a[j] : a[i];
if (m < a[j] || m > b[j]) continue;
let sum = 0;
for (let ok = 0; ok < oi; ok++) { const k = order[ok]; if (a[k] <= m && b[k] >= m) sum += u[k][t] | 0; }
for (let k = W; k < n; k++) if (a[k] <= m && b[k] >= m) sum += u[k][t] | 0;
if (sum > alive) alive = sum;
}
const room = budget - alive;
if (nj > room) {
const now = Math.max(0, room);
removed += nj - now;
if (now > 0) u[j][t] = now; else delete u[j][t];
}
}
}

for (let j = 0; j < W; j++) if (unitStats(u[j], _stats).n === 0) { u[j].walker = 1; removed--; }
return removed;
}





export function eventWorstCase(ev, count, v) {
if (!ev || !ev.lanes) return count;
const hits = windowCapacity(v);
let best = count;
for (let i = 0; i < ev.lanes.length; i++) {
const out = laneOutcome(ev.lanes[i], count, hits);
if (out > best) best = out;
}
return best;
}












export function endlessGateGuard(ev, count, worst, E, v, fire, before, gainCap) {
if (!ev || ev.type !== 'gates' || !Array.isArray(ev.lanes) || Object.isFrozen(ev)) return null;
const e = LEVELS.endless;
const r = e.rubber;



let capped = null;
const gcap = gainCap > 0 ? gainCap : (e.gainCapFrac > 0 ? Math.max(GEN.minValue, Math.round(e.gainCapFrac * E)) : Infinity);
if (Number.isFinite(gcap) && count > 0) {


const speed = Number.isFinite(v) && v > 0 ? v : e.speed.base;
const hits = windowCapacity(speed);
let best = 0;
const gains = _laneGains;
for (let i = 0; i < ev.lanes.length; i++) {
const ln = ev.lanes[i];
gains[i] = ln.op === 'item' ? 0 : Math.max(0, laneOutcome(ln, count, hits) - count);
if (gains[i] > best) best = gains[i];
}
if (best > gcap) {
const k = gcap / best;
capped = [];
for (let i = 0; i < ev.lanes.length; i++) {
const ln = ev.lanes[i];
if (ln.op === '+') {
const value = Math.max(GEN.minValue, Math.round(ln.value * k));
capped.push({ op: '+', value, cap: Math.max(value, Math.round(Math.min(ln.cap, gains[i]) * k)) });
} else if (ln.op === '-') {
capped.push({ op: '-', value: ln.value, flipCap: Math.max(1, Math.round(Math.min(ln.flipCap, gains[i]) * k)) });
} else if (ln.op === 'x' && gains[i] > 0) {

const capX = Math.max(GEN.minValue, Math.round(gains[i] * k));
const value = designValue(Math.max(GEN.minValue, capX / GATE_RULES.plus.capMult));
capped.push({ op: '+', value: Math.min(value, capX), cap: capX });
} else if (ln.op === '/' && ln.cap > 1) {
capped.push({ op: '/', value: ln.value, cap: 1, step: ln.step });
} else capped.push(ln);
}
ev.lanes = capped;
}
}
if (worst > e.keepMult * E) {

const room = Number.isFinite(before) ? r.highMult * E - before : e.plusCapFrac * E;
const capMax = Math.max(GEN.minValue, Math.round(Math.min(e.plusCapFrac * E, room, gcap)));
const lanes = [];
let changed = false;
for (let i = 0; i < ev.lanes.length; i++) {
const ln = ev.lanes[i];
if (ln.op === 'x') {

const value = designValue(Math.max(GEN.minValue, capMax / GATE_RULES.plus.capMult));
lanes.push({ op: '+', value, cap: Math.min(capMax, Math.max(GATE_RULES.plus.capMin, GATE_RULES.plus.capMult * value)) });
changed = true;
} else if (ln.op === '+' && ln.cap > capMax) {
const value = Math.min(ln.value, capMax);
lanes.push({ op: '+', value, cap: Math.max(value, capMax) });
changed = true;
} else if (ln.op === '/' && ln.cap > 1) {

lanes.push({ op: '/', value: ln.value, cap: 1, step: ln.step });
changed = true;
} else if (ln.op === '-' && ln.flipCap > capMax) {

lanes.push({ op: '-', value: ln.value, flipCap: capMax });
changed = true;
} else lanes.push(ln);
}
if (!changed) return capped ? 'cap' : null;
ev.lanes = lanes;
return 'keep';
}
return capped ? 'cap' : null;
}









export function simulateEndless(seed, chunks, rank) {
const e = LEVELS.endless;
const pr = profileAt(rank | 0);
const base = profileAt(0);
const dpsMult = (pr.fire * pr.dmg) / (base.fire * base.dmg);
const pexp = e.profileExp >= 0 ? e.profileExp : LEAK_MODEL.profileExp;
const profMult = pexp > 0 ? Math.pow(dpsMult, pexp) : 1;
const live = e.liveExp >= 0 ? e.liveExp : 1;
const acts = [];
for (let D = 1; D <= chunks; D++) {
const evs = generateChunk(D, seed, (D - 1) * e.chunk);
const p = endlessParams(D);
for (let i = 0; i < evs.length; i++) {
const ev = evs[i];
if (ev.type === 'gates') {
acts.push({ d: ev.at, k: 0, kind: 'gspawn', ev, p });
acts.push({ d: ev.at + SPAWN_DIST, k: 1, kind: 'gpass', ev, p });
} else if (ev.type === 'wave') {
acts.push({ d: ev.at, k: 0, kind: 'wspawn', ev, p });
acts.push({ d: waveContactAt(ev, p.v), k: 1, kind: 'wcontact', ev, p });
}
}
}
for (let D = 2; D <= chunks + 1; D++) acts.push({ d: (D - 1) * e.chunk, k: -1, kind: 'boundary', D });
acts.sort((a, b) => (a.d - b.d) || (a.k - b.k));
let C = Math.max(pr.s0, 1);
const pending = [];
const boundaries = [];
const gateLabels = [];
const guards = { high: 0, keep: 0, cap: 0 };
let diedAt = -1;
const hp = new Map();
for (let i = 0; i < acts.length && diedAt < 0; i++) {
const a = acts[i];
if (a.kind === 'boundary') {
const E = endlessParams(a.D).e;
boundaries.push({ D: a.D, C: Math.round(C), E: Math.round(E), ratio: C / E });
continue;
}
const p = a.p;
if (a.kind === 'gspawn') {
for (let k = pending.length - 1; k >= 0; k--) if (pending[k].at + SPAWN_DIST <= a.d) pending.splice(k, 1);
let worst = C;
for (let k = 0; k < pending.length; k++) worst = eventWorstCase(pending[k], worst, p.v);
const before = worst;
worst = eventWorstCase(a.ev, worst, p.v);
const res = endlessGateGuard(a.ev, C, worst, p.e, p.v, pr.fire, before, p.gainCap);
if (res) guards[res]++;
pending.push(a.ev);
} else if (a.kind === 'gpass') {
const hits = lineHits('max', C, p.v, pr.fire);
let best = -Infinity, label = '';
for (let k = 0; k < a.ev.lanes.length; k++) {
const out = laneOutcome(a.ev.lanes[k], C, hits);
if (out > best) { best = out; label = laneLabel(a.ev.lanes[k]); }
}
gateLabels.push(a.ev.lanes.map(laneLabel).join(' | ') + ' → ' + label);
C = Math.max(1, Math.min(GATE_RULES.generation.maxValue * 100, best));
} else if (a.kind === 'wspawn') {
const leak = Math.max(p.bandMid, Math.min(e.bandMax > 0 ? e.bandMax : p.bandMid, p.bandMid + (e.bandPerD > 0 ? e.bandPerD : 0) * p.D));
const pz = e.pressure;
const kp = endlessPressure(p.D);
const mult = profMult * (C > p.e && live > 0 ? Math.pow(C / p.e, live) : 1) * endlessDesignMult(p.D)
* (survivorFactor(p.bandMid) / survivorFactor(leak)) * (leakCalib(leak) / leakCalib(p.bandMid))
* Math.pow(kp, pz && pz.hpShare >= 0 ? pz.hpShare : 1);
const t = {};

const cap = endlessHpCap(p.e, dpsMult, _simCap);
for (const k in a.ev.hp) t[k] = Math.min(cap[k] !== undefined ? cap[k] : Infinity, Math.max(LEAK_MODEL.minHp, Math.round(a.ev.hp[k] * mult)));


const crowd = (C > p.e && e.crowdMax > 1 ? Math.min(e.crowdMax, Math.sqrt(C / p.e)) : 1);
hp.set(a.ev, { hp: t, leak, crowd });
} else if (a.kind === 'wcontact') {
const st = unitStats(a.ev.units, _stats);
const bites = st.bites;
const rec = hp.get(a.ev);
const leak = expectedLeak(C * dpsMult, p.v, a.ev.units, rec ? rec.hp : a.ev.hp, 1, null, rec ? rec.leak : p.bandMid);
C -= leak * bites * (rec && rec.crowd > 0 ? rec.crowd : 1);
if (C < 1) diedAt = a.d;
}
}
return { boundaries, diedAt, gateLabels, guards };
}





const _laneGains = [0, 0, 0];


export function laneLabel(lane) {
if (!lane || typeof lane !== 'object') return '?';
switch (lane.op) {
case '+': return `+${lane.value} (cap ${lane.cap})`;
case '-': return `−${lane.value} (flip ${lane.flipCap})`;
case 'x': return `x${lane.value} (step ${lane.step}, cap x${lane.cap})`;
case '/': return `÷${lane.value} (step ${lane.step})`;
case 'item': return `item ${lane.item}`;
case 'max': return `MAX ${lane.value} (cap ${lane.cap})`;
default: return `?${lane.op}`;
}
}


function unitsLabel(units) {
const parts = [];
for (let i = 0; i < TYPES.length; i++) {
const t = TYPES[i];
if ((units[t] | 0) > 0) parts.push(`${units[t]} ${t}`);
}
return parts.join(' + ');
}


function declaredBefore(expected, d) {
let e = expected.length ? expected[0].e : 1;
for (let i = 0; i < expected.length; i++) { if (expected[i].at < d - 0.5) e = expected[i].e; else break; }
return e;
}


function interpExpected(expected, at) {
if (expected.length === 0) return 1;
if (at <= expected[0].at) return expected[0].e;
for (let i = 1; i < expected.length; i++) {
const a = expected[i - 1], b = expected[i];
if (at <= b.at) {
if (b.at === a.at) return b.e;
return a.e + (b.e - a.e) * (at - a.at) / (b.at - a.at);
}
}
return expected[expected.length - 1].e;
}

function validateUnits(units, tag, errors, warnings) {
if (!units || typeof units !== 'object') { errors.push(`${tag}: units missing`); return 0; }
let total = 0;
for (const k in units) {
if (TYPES.indexOf(k) === -1) { errors.push(`${tag}: unknown zombie type '${k}'`); continue; }
const n = units[k];
if (!Number.isInteger(n) || n < 0) { errors.push(`${tag}: units.${k} must be a non-negative integer`); continue; }
if (n > ZOMBIES[k].pool) errors.push(`${tag}: units.${k} = ${n} exceeds the ${k} pool (${ZOMBIES[k].pool})`);
total += n;
}
if (total < 1) errors.push(`${tag}: units are empty`);
if (total > ZOMBIES.common.maxLive) errors.push(`${tag}: ${total} zombies exceed maxLive ${ZOMBIES.common.maxLive}`);
return total;
}

function validateHp(hp, units, tag, errors, warnings) {
if (hp === undefined) return;
if (!hp || typeof hp !== 'object') { errors.push(`${tag}: hp must be a record`); return; }
for (const k in units) {
if ((units[k] | 0) > 0 && !(Number.isFinite(hp[k]) && hp[k] >= LEAK_MODEL.minHp)) warnings.push(`${tag}: hp.${k} missing or < ${LEAK_MODEL.minHp}`);
}
}

function validateLane(lane, tag, errors, warnings, authored, mv) {
if (!lane || typeof lane !== 'object') { errors.push(`${tag}: lane is not an object`); return; }
const op = lane.op;
if (op === 'item') {
if (typeof lane.item !== 'string' || PICKUPS.items.indexOf(lane.item) === -1) errors.push(`${tag}: item lane has an unknown item '${lane.item}'`);
return;
}
if (op === 'max') {
if (!(lane.value >= 1 && lane.cap >= lane.value && lane.step >= 1 && lane.value <= mv)) errors.push(`${tag}: MAX lane needs 1 <= value <= cap, value <= ${mv}, step >= 1`);
return;
}
if (op !== '+' && op !== '-' && op !== 'x' && op !== '/') { errors.push(`${tag}: unknown op '${op}'`); return; }
if (!Number.isFinite(lane.value)) { errors.push(`${tag}: ${op} lane has no value`); return; }
if (op === '+' || op === '-') {
if (lane.value < 1) errors.push(`${tag}: ${op}${lane.value} value must be ≥ 1`);
else if (lane.value < GEN.minValue && !authored) warnings.push(`${tag}: ${op}${lane.value} below minValue ${GEN.minValue}`);
if (lane.value > mv) errors.push(`${tag}: ${op}${lane.value} above maxValue ${mv}`);
}
if (op === '+') {
if (!Number.isFinite(lane.cap)) errors.push(`${tag}: +${lane.value} lane has no cap (mandatory, D19)`);
else if (lane.cap < lane.value) errors.push(`${tag}: +${lane.value} cap ${lane.cap} below its value`);
} else if (op === '-') {
if (!Number.isFinite(lane.flipCap)) errors.push(`${tag}: −${lane.value} lane has no flipCap (mandatory, D19)`);
else if (lane.flipCap < 1) errors.push(`${tag}: −${lane.value} flipCap must be ≥ 1`);
} else if (op === 'x') {
if (lane.value < GATE_RULES.mult.base) errors.push(`${tag}: x${lane.value} multiplier below ${GATE_RULES.mult.base}`);
if (!Number.isFinite(lane.cap)) errors.push(`${tag}: x${lane.value} lane has no cap (mandatory, D19)`);
else if (lane.cap < lane.value) errors.push(`${tag}: x${lane.value} cap x${lane.cap} below its base`);
if (!(Number.isFinite(lane.step) && lane.step >= 1)) errors.push(`${tag}: x${lane.value} lane needs step ≥ 1 (mandatory, D19)`);
} else {
const ladder = GATE_RULES.div.ladder;
if (ladder.indexOf(lane.value) === -1 || lane.value === ladder[ladder.length - 1]) errors.push(`${tag}: ÷${lane.value} is not on the ladder ${ladder.join('→')}`);
if (!(Number.isFinite(lane.cap) && lane.cap >= 1)) errors.push(`${tag}: ÷${lane.value} lane has no cap (mandatory, D19)`);
if (!(Number.isFinite(lane.step) && lane.step >= 1)) errors.push(`${tag}: ÷${lane.value} lane needs step ≥ 1 (mandatory, D19)`);
}
}

function validateGatesEvent(ev, tag, errors, warnings, authored) {
const n = LANE_COUNT[ev.layout];
if (n === undefined) { errors.push(`${tag}: unknown layout '${ev.layout}'`); return; }
if (!Array.isArray(ev.lanes)) { errors.push(`${tag}: lanes missing`); return; }
if (ev.lanes.length !== n) errors.push(`${tag}: layout '${ev.layout}' needs ${n} lanes, found ${ev.lanes.length}`);
for (let i = 0; i < ev.lanes.length; i++) {
validateLane(ev.lanes[i], `${tag} lane ${i}`, errors, warnings, authored, ev.toll ? TOLL.maxValue : GEN.maxValue);
const lane = ev.lanes[i];
if (lane && lane.hintOnHit !== undefined && !HINTS[lane.hintOnHit]) errors.push(`${tag} lane ${i}: unknown hintOnHit '${lane.hintOnHit}'`);
if (lane && lane.hintOnPass !== undefined && !(lane.hintOnPass && HINTS[lane.hintOnPass.id])) errors.push(`${tag} lane ${i}: unknown hintOnPass`);
if (lane && lane.hintIfOtherBetter !== undefined && !HINTS[lane.hintIfOtherBetter]) errors.push(`${tag} lane ${i}: unknown hintIfOtherBetter '${lane.hintIfOtherBetter}'`);
}
if (ev.hint !== undefined && !HINTS[ev.hint]) errors.push(`${tag}: unknown hint '${ev.hint}'`);
if (ev.guards !== undefined) {
if (!Array.isArray(ev.guards)) { errors.push(`${tag}: guards must be an array`); return; }
for (let g = 0; g < ev.guards.length; g++) {
const gd = ev.guards[g];
const gtag = `${tag} guard ${g}`;
if (!gd || !Number.isInteger(gd.lane) || gd.lane < 0 || gd.lane >= ev.lanes.length) { errors.push(`${gtag}: lane index out of range`); continue; }
validateUnits(gd.units, gtag, errors, warnings);
validateHp(gd.hp, gd.units || {}, gtag, errors, warnings);
}
}
}

function validateWaveEvent(ev, tag, L, endless, errors, warnings, authored) {
if (!WAVE_PATTERNS[ev.pattern]) errors.push(`${tag}: unknown pattern '${ev.pattern}'`);
else if (!endless && L > 0 && WAVE_PATTERNS[ev.pattern].minLevel !== undefined && L < WAVE_PATTERNS[ev.pattern].minLevel) {
warnings.push(`${tag}: pattern '${ev.pattern}' unlocks at L${WAVE_PATTERNS[ev.pattern].minLevel}`);
}
const total = validateUnits(ev.units, tag, errors, warnings);
validateHp(ev.hp, ev.units || {}, tag, errors, warnings);
if (ev.hpMult !== undefined && !(ev.hpMult > 0)) errors.push(`${tag}: hpMult must be > 0`);
if (ev.hint !== undefined && !HINTS[ev.hint]) errors.push(`${tag}: unknown hint '${ev.hint}'`);
if (ev.hintOnLoss !== undefined && !HINTS[ev.hintOnLoss]) errors.push(`${tag}: unknown hintOnLoss '${ev.hintOnLoss}'`);
if (ev.x !== undefined && !(Math.abs(ev.x) <= WORLD.roadWidth / 2)) errors.push(`${tag}: x off the road`);
if (!endless && !authored && L > 0 && ev.units) {
for (const k in ev.units) if ((ev.units[k] | 0) > 0 && ZOMBIES[k] && ZOMBIES[k].unlock > L) warnings.push(`${tag}: ${k} unlocks at L${ZOMBIES[k].unlock}`);
}
return total;
}






function poolSpans(events, v) {
const spans = [];
for (let i = 0; i < events.length; i++) {
const ev = events[i];
if (!ev || !Number.isFinite(ev.at)) continue;
if ((ev.type === 'wave' || ev.type === 'runup') && ev.units && typeof ev.units === 'object') {
spans.push({ a: ev.at, b: waveContactAt(ev, v), units: ev.units, tag: `${ev.type} @${ev.at}` });
} else if (ev.type === 'gates' && Array.isArray(ev.guards)) {
for (let g = 0; g < ev.guards.length; g++) {
const gd = ev.guards[g];
if (gd && gd.units && typeof gd.units === 'object') spans.push({ a: ev.at, b: guardContactAt(ev.at, gd.units, v), units: gd.units, tag: `guards @${ev.at}` });
}
}
}
return spans;
}





export function endlessPoolPeaks(events, v, out) {
const spans = poolSpans(events, v);
const per = out.per || (out.per = [0, 0, 0, 0, 0]);
for (let k = 0; k < TYPES.length; k++) per[k] = 0;
out.total = 0;
for (let i = 0; i < spans.length; i++) {
let total = 0;
const t = spans[i].a;
for (let k = 0; k < TYPES.length; k++) {
let n = 0;
for (let j = 0; j < spans.length; j++) { const sp = spans[j]; if (sp.a <= t && sp.b >= t) n += sp.units[TYPES[k]] | 0; }
if (n > per[k]) per[k] = n;
total += n;
}
if (total > out.total) out.total = total;
}
return out;
}

function checkPoolOverlap(events, v, errors, warnings) {
const spans = poolSpans(events, v);
for (let i = 0; i < spans.length; i++) {
let total = 0;
const per = [0, 0, 0, 0, 0];
const t = spans[i].a;
for (let j = 0; j < spans.length; j++) {
const sp = spans[j];
if (sp.a > t || sp.b < t) continue;
for (let k = 0; k < TYPES.length; k++) { const n = sp.units[TYPES[k]] | 0; per[k] += n; total += n; }
}
for (let k = 0; k < TYPES.length; k++) {
if (per[k] > ZOMBIES[TYPES[k]].pool) { errors.push(`${spans[i].tag}: ${per[k]} ${TYPES[k]}s alive at once exceed the pool (${ZOMBIES[TYPES[k]].pool})`); return; }
}
if (total > ZOMBIES.common.maxLive) { errors.push(`${spans[i].tag}: ${total} zombies alive at once exceed maxLive ${ZOMBIES.common.maxLive}`); return; }
}
}










export function validateLevel(script) {
const it = validateSteps(script);
for (;;) { const r = it.next(); if (r.done) return r.value; }
}


function* validateSteps(script) {
const errors = [], warnings = [], trace = [];
const out = { ok: false, errors, warnings, trace, cautiousFinal: 0, greedyFinal: 0, designFinal: 0, designMode: 'cautious', declaredFinal: 0, maxLines: [], gates: [], waves: [] };
if (!script || typeof script !== 'object') { errors.push('script is not an object'); return out; }
const endless = script.endless === true;
const L = Number.isFinite(script.id) ? Math.floor(script.id) : 0;
const len = script.length, v = script.roadSpeed, eBoss = script.eBoss;
if (!(len > 0)) errors.push('length must be > 0');
if (!(v > 0)) errors.push('roadSpeed must be > 0');
if (!(eBoss > 0)) errors.push('eBoss must be > 0');
if (!Number.isFinite(script.seed)) warnings.push('seed is missing');
if (typeof script.name !== 'string') warnings.push('name is missing');

const run = !endless && script.run && typeof script.run === 'object' ? script.run : null;
const c = run ? runCurve(Math.max(1, L || 1), run) : curve(Math.max(1, L || 1));

const authored = !endless && script.line !== 'greedy' && !!LEVELS.authored[L];

if (!endless && !authored && !run && L >= 1 && eBossOf(L) !== c.eBoss) errors.push(`eBossOf(${L}) = ${eBossOf(L)} differs from curve(${L}).eBoss = ${c.eBoss}`);


if (!Array.isArray(script.expected) || script.expected.length === 0) errors.push('expected[] is empty');
else {
for (let i = 0; i < script.expected.length; i++) {
const s = script.expected[i];
if (!s || !Number.isFinite(s.at) || !Number.isFinite(s.e)) { errors.push(`expected[${i}] is malformed`); continue; }
if (s.e < 1) errors.push(`expected[${i}].e must be ≥ 1`);
if (i > 0 && script.expected[i - 1] && s.at < script.expected[i - 1].at) errors.push(`expected[${i}] is out of order`);
if (i > 0 && script.expected[i - 1] && s.at === script.expected[i - 1].at) warnings.push(`expected[${i}] duplicates the previous distance`);
}
}
if (!Array.isArray(script.events)) { errors.push('events[] is missing'); return out; }
const events = script.events;


let bossCount = 0, bossAt = -1, runupAt = -1, runupIdx = -1;
const gateArrivals = [];
const waveEvents = [];
for (let i = 0; i < events.length; i++) {
const ev = events[i];
const tag = `event ${i}` + (ev && typeof ev === 'object' ? ` (${ev.type} @${ev.at})` : '');
if (!ev || typeof ev !== 'object') { errors.push(`${tag}: not an object`); continue; }
if (!Number.isFinite(ev.at) || ev.at < 0) errors.push(`${tag}: invalid at`);
if (i > 0 && events[i - 1] && Number.isFinite(events[i - 1].at) && ev.at < events[i - 1].at) errors.push(`${tag}: events are not sorted by at`);
if (!endless && Number.isFinite(ev.at) && len > 0 && ev.at > len) errors.push(`${tag}: at beyond the level length ${len}`);
switch (ev.type) {
case 'gates':
validateGatesEvent(ev, tag, errors, warnings, authored);
gateArrivals.push({ ev, arrival: ev.at + SPAWN_DIST, idx: i });
break;
case 'wave':
validateWaveEvent(ev, tag, L, endless, errors, warnings, authored);
waveEvents.push(ev);
break;
case 'crate':
if (PICKUPS.items.indexOf(ev.item) === -1) errors.push(`${tag}: unknown item '${ev.item}'`);
if (!(Math.abs(ev.x) <= WORLD.roadWidth / 2)) errors.push(`${tag}: x off the road`);
break;
case 'coins':
if (!(Math.abs(ev.x) <= WORLD.roadWidth / 2)) errors.push(`${tag}: x off the road`);
if (ev.count !== undefined && !(Number.isInteger(ev.count) && ev.count >= 1 && ev.count <= PICKUPS.coinPool)) errors.push(`${tag}: count must be 1..${PICKUPS.coinPool}`);
break;
case 'hint':
if (!HINTS[ev.id]) errors.push(`${tag}: unknown hint '${ev.id}'`);
break;
case 'runup': {
const total = validateUnits(ev.units, tag, errors, warnings);
if (ev.units) for (const k in ev.units) if ((ev.units[k] | 0) > 0 && k !== 'walker' && k !== 'runner') warnings.push(`${tag}: run-up hordes are walkers and runners only (${k})`);
const rcap = Math.max(LEVELS.curve.runup.cap, endless ? 0 : c.runup);
if (total > rcap) warnings.push(`${tag}: run-up has ${total} zombies (cap ${rcap})`);
if (ev.bursts !== undefined && !(Number.isInteger(ev.bursts) && ev.bursts >= 1)) errors.push(`${tag}: bursts must be ≥ 1`);
if (ev.burstGap !== undefined && !(ev.burstGap > 0)) errors.push(`${tag}: burstGap must be > 0`);
if (ev.pattern !== undefined && !WAVE_PATTERNS[ev.pattern]) errors.push(`${tag}: unknown pattern '${ev.pattern}'`);
validateHp(ev.hp, ev.units || {}, tag, errors, warnings);
runupAt = ev.at; runupIdx = i;
break;
}
case 'boss':
if (!BOSSES.archetypes[ev.archetype]) errors.push(`${tag}: unknown archetype '${ev.archetype}'`);
if (!(ev.hp > 0)) errors.push(`${tag}: boss hp must be > 0`);
if (typeof ev.id !== 'string') errors.push(`${tag}: boss id must be a string`);
if (ev.minionHp !== undefined && (!ev.minionHp || typeof ev.minionHp !== 'object')) errors.push(`${tag}: minionHp must be a record`);
if (!ev.mini) { bossCount++; bossAt = ev.at; }
break;
default:
errors.push(`${tag}: unknown event type '${ev.type}'`);
}
}


if (!endless && L > 0 && GEN.newFeature) {
const nf = GEN.newFeature;
let mult3 = false, triple = false, div3 = false;
for (let i = 0; i < events.length; i++) {
const ev = events[i];
if (!ev || ev.type !== 'gates' || !Array.isArray(ev.lanes)) continue;
if (ev.layout === 'triple') triple = true;
for (let k = 0; k < ev.lanes.length; k++) {
const lane = ev.lanes[k];
if (lane && lane.op === 'x' && lane.value === GATE_RULES.mult.base + 1) mult3 = true;
if (lane && lane.op === '/' && lane.value === GATE_RULES.div.ladder[0]) div3 = true;
}
}
if (L === nf.mult3 && !mult3) errors.push(`L${L} introduces x${GATE_RULES.mult.base + 1} gates but has no x${GATE_RULES.mult.base + 1} lane`);
if (L === nf.triple && !triple) errors.push(`L${L} introduces triple gates but has no triple event`);
if (L === nf.div3 && !div3) errors.push(`L${L} introduces ÷${GATE_RULES.div.ladder[0]} gates but has no ÷${GATE_RULES.div.ladder[0]} lane`);
}


if (!endless) {
if (bossCount !== 1) errors.push(`expected exactly one boss event, found ${bossCount}`);
else {
if (bossAt !== len) warnings.push(`boss spawns at ${bossAt}, level length is ${len}`);
for (let i = 0; i < events.length; i++) {
const ev = events[i];
if (!ev || !Number.isFinite(ev.at)) continue;
if ((ev.type === 'gates' || ev.type === 'wave' || ev.type === 'crate' || ev.type === 'coins') && ev.at >= bossAt) errors.push(`event ${i} (${ev.type} @${ev.at}) spawns at/after the boss`);
if (ev.type === 'runup' && ev.at >= bossAt) errors.push(`run-up @${ev.at} is not before the boss @${bossAt}`);
}
const bossEv = events.find(e => e && e.type === 'boss' && !e.mini);
if (bossEv && bossEv.archetype !== c.bossId) warnings.push(`boss archetype '${bossEv.archetype}' differs from the rotation ('${c.bossId}')`);
if (bossEv && bossEv.hp !== c.bossHp) warnings.push(`boss hp ${bossEv.hp} differs from the curve (${c.bossHp})`);
}
if (runupIdx === -1) warnings.push('no runup event');
if (eBoss > 0 && c.eBoss !== eBoss) warnings.push(`eBoss ${eBoss} differs from the curve (${c.eBoss})`);
}



if (v > 0) checkPoolOverlap(events, v, errors, warnings);


gateArrivals.sort((a, b) => a.arrival - b.arrival);
const armWindow = -WORLD.gateArmZ;
for (let i = 1; i < gateArrivals.length; i++) {
const gap = gateArrivals[i].arrival - gateArrivals[i - 1].arrival;
if (gap < armWindow) errors.push(`gate events ${gateArrivals[i - 1].idx} and ${gateArrivals[i].idx} arrive ${Math.round(gap)} m apart (< armed window ${armWindow} m)`);
}
if (!endless && v > 0) {

for (let i = 0; i + 1 < gateArrivals.length; i++) {
const a = gateArrivals[i].arrival, b = gateArrivals[i + 1].arrival;
let n = 0;
for (let w = 0; w < waveEvents.length; w++) {
const ev = waveEvents[w];
if (!ev.units) continue;
const st = unitStats(ev.units, _stats);
if (st.n <= 1) continue;
const d = waveContactAt(ev, v);
if (d > a && d <= b) n++;
}
if (n > 1) warnings.push(`${n} waves make contact between gate events ${gateArrivals[i].idx} and ${gateArrivals[i + 1].idx} (GDD §1: one wave per gate)`);
}
if (waveEvents.length > 0) {
const first = waveEvents[0];
let walkersOnly = true;
if (first.units) for (const k in first.units) if (k !== 'walker' && (first.units[k] | 0) > 0) walkersOnly = false;
if (!walkersOnly || first.pattern !== ZOMBIES.common.firstWavePattern) warnings.push(`first wave should be walkers only in a '${ZOMBIES.common.firstWavePattern}'`);
if (WAVE_RULES.newestTypeInLastWave && L >= 2) {
let last = null;
for (let w = waveEvents.length - 1; w >= 0; w--) {
const st = unitStats(waveEvents[w].units || {}, _stats);
if (st.n > 1 && (runupAt < 0 || waveEvents[w].at < runupAt)) { last = waveEvents[w]; break; }
}
if (last && (last.units[c.newest] | 0) === 0) warnings.push(`last wave lacks the level's newest type (${c.newest})`);
}
}
}


if (!endless && errors.length === 0) {
yield 0;
const moments = buildMoments(events, v);
const E0 = script.expected[0].e;
const p = { v, bandMid: c.bandMid, E0, len, waveModel: script.line === 'greedy', calibL: script.line === 'greedy' ? levelCalib(L) : 0 };


const designMode = script.line === 'greedy' ? 'greedy' : 'cautious';
const caut = simulate(moments, authored ? { v, bandMid: c.bandMid, E0, len, waveModel: false, declared: script.expected } : p, designMode === 'greedy' ? 'weak' : 'cautious', null);
yield 1;
const greedy = simulate(moments, p, 'greedy', null);
yield 2;
const design = designMode === 'greedy' ? greedy : caut;
out.designMode = designMode;
out.cautiousFinal = caut.final;
out.cautiousRows = caut.rows;

const declaredFinal = interpExpected(script.expected, bossAt >= 0 ? bossAt : len);
out.declaredFinal = declaredFinal;
const dRatio = declaredFinal / eBoss;
if (dRatio < 1 - TRACE_TOLERANCE || (dRatio > 1 + TRACE_TOLERANCE && designMode === 'cautious')) {
errors.push(`declared E-trace (script.expected) ends at ${Math.round(declaredFinal)} = ${Math.round(dRatio * 100)} % of E_boss ${eBoss} (window ±${Math.round(TRACE_TOLERANCE * 100)} %)`);
}
out.greedyFinal = greedy.final;

const designFinal = authored ? declaredFinal : design.final;
out.designFinal = designFinal;
const ratio = designFinal / eBoss;


if (ratio < 1 - TRACE_TOLERANCE || (ratio > 1 + TRACE_TOLERANCE && designMode === 'cautious')) {
errors.push(`${designMode} (design) E-trace ends at ${Math.round(designFinal)} = ${Math.round(ratio * 100)} % of E_boss ${eBoss} (window ±${Math.round(TRACE_TOLERANCE * 100)} %)`);
} else if (ratio > 1 + TRACE_TOLERANCE) {
warnings.push(`${designMode} (design) E-trace ends at ${Math.round(design.final)} = ${Math.round(ratio * 100)} % of E_boss ${eBoss} (above the ±${Math.round(TRACE_TOLERANCE * 100)} % window; the full-intake line is the ceiling)`);
}


if (designMode !== 'cautious' && caut.final < CAUTIOUS_FLOOR * eBoss) {

const msg = `weak-shooter line (0.3·H) ends at ${Math.round(caut.final)} = ${Math.round(caut.final / eBoss * 100)} % of E_boss ${eBoss} (below ${Math.round(CAUTIOUS_FLOOR * 100)} %)`;
if (caut.final < WEAK_LINE_FAIL * eBoss) errors.push(msg);
else warnings.push(msg);
out.weakLow = true;
}
const tl = tollPlan(c), evf = tl ? TOLL.evFraction : GEN.evFraction;
if (tl) {
const cap = lerpTable(TOLL.weakCap, L);
out.weakEx = caut.final / eBoss - cap;
out.weakWin = bossOutcome(L, caut.final, eBoss, shopOf(expectedRanksOf(L)), c).win;
if (out.weakEx > 0 || out.weakWin) warnings.push(`weak-shooter line (0.3·H) ends at ${Math.round(caut.final / eBoss * 100)} % of E_boss (soft limit ${Math.round(cap * 100)} %${out.weakWin ? ', a model win' : ''})`);
}
if (greedy.final < evf * eBoss) {
errors.push(`Σ EV: the greedy line ends at ${Math.round(greedy.final)} < ${evf}·E_boss (${Math.round(evf * eBoss)})`);
}

out.maxLines = [];
for (let k = 0; k < GREEDY_PROFILES.length; k++) {
const prof = GREEDY_PROFILES[k];
const pr = profileAt(prof.rank);
const base = profileAt(0);
const pm = { v, bandMid: c.bandMid, E0: Math.max(E0, pr.s0), len, waveModel: p.waveModel, calibL: p.calibL, fire: pr.fire, dpsMult: (pr.fire * pr.dmg) / (base.fire * base.dmg) };
const mx = simulate(moments, pm, 'max', null);
yield 3;
out.maxLines.push({ id: prof.id, final: mx.final, ratio: mx.final / eBoss, limit: prof.maxRatio, rows: mx.rows });
if (L >= 2 && mx.final > prof.maxRatio * eBoss) {
errors.push(`full-intake greedy line (${prof.id}) reaches the boss with ${Math.round(mx.final)} = ${Math.round(mx.final / eBoss * 100)} % of E_boss ${eBoss} (limit ${Math.round(prof.maxRatio * 100)} %)`);
}

for (let r = 0; r < mx.rows.length; r++) {
const row = mx.rows[r];
if (row.kind !== 'gate') continue;
const lane = row.ev.lanes[row.lane];
if (lane && lane.op === '/' && row.eAfter > row.eBefore + 0.5) {
errors.push(`gate @${row.ev.at}: the full-intake line (${prof.id}) gains on ÷${lane.value} (step ${lane.step}): ${Math.round(row.eBefore)} → ${Math.round(row.eAfter)}`);
}
}
}


if (!authored && L >= 2 && GEN.noSteerMax > 0) {
const b0 = profileAt(0);
const pfx = { v, bandMid: c.bandMid, E0: Math.max(E0, b0.s0), len, waveModel: p.waveModel, calibL: p.calibL, fire: b0.fire, dpsMult: 1 };
const fxc = GEN.fixedLines && GEN.fixedLines.shops && L >= GEN.fixedLines.fromLevel ? fixedCheck(L, events, v, c, E0, len, p.waveModel, p.calibL, run) : null;
yield 4;
const fl = fxc ? null : (GEN.fixedLines ? fixedLines(events, v, pfx) : null);
const ns = fxc ? { final: fxc.max } : fl ? { final: fl.max } : simulate(moments, pfx, 'nosteer', null);
out.noSteerFinal = ns.final;
out.fixed = fxc || fl;
out.fixedLimit = fxc ? fxc.limitFrac : GEN.noSteerMax;
if (fxc) { out.fixedExcess = fxc.excess; out.fixedWin = fxc.win; out.fixedExcessSum = fxc.excessSum; out.fixedWinCount = fxc.winCount; }
if (fxc ? fxc.excess > 0 : ns.final > GEN.noSteerMax * eBoss) {
out.noSteerHigh = true;
warnings.push(`no-steer line (centre lane, full intake) reaches the boss with ${Math.round(ns.final)} = ${Math.round(ns.final / eBoss * 100)} % of E_boss ${eBoss} (limit ${Math.round((fxc ? fxc.limitFrac : GEN.noSteerMax) * 100)} %${fxc ? ` at shop ${fxc.shops.map((x) => x.ranks.join("")).join("/")}${fxc.win ? ", a fixed line CLEARS the boss in the model" : ""}` : ""}: steering must matter)`);
}
}
let drift = 0, worst = 0;
for (let i = 0; i < design.samples.length; i++) {
const s = design.samples[i];
const ex = interpExpected(script.expected, s.at);
const dev = Math.abs(ex / Math.max(1, s.e) - 1);
if (dev > TRACE_TOLERANCE) { drift++; if (dev > worst) worst = dev; }
}
if (drift > 0 && !authored) warnings.push(`script.expected deviates from the re-simulated ${designMode} line at ${drift} sample(s) (worst ${Math.round(worst * 100)} %)`);



let left = 0, right = 0;
for (let r = 0; r < design.rows.length; r++) {
const row = design.rows[r];
if (row.kind !== 'gate' || !row.ev.lanes || row.ev.lanes.length < 2 || row.ev.toll) continue;
chooseLane({ lanes: row.ev.lanes, guards: null }, row.eBefore, DESIGN_HITS * row.H, c.bandMid, 'face', _choice);

let second = -Infinity, bestFace = -Infinity;
for (let i = 0; i < row.ev.lanes.length; i++) {
const ln = row.ev.lanes[i];
const fv = ln.op === 'item' ? row.eBefore * FACE_ITEM.mult + FACE_ITEM.add : laneOutcome(ln, row.eBefore, 0);
if (i === _choice.idx) bestFace = fv;
else if (fv > second) second = fv;
}
if (bestFace - second < 0.5) continue;
const centres = WORLD.laneCenters[row.ev.layout] || WORLD.laneCenters.pair;
const x = centres[clamp(_choice.idx, 0, centres.length - 1)];
if (x < -0.01) left++;
else if (x > 0.01) right++;
}
out.sides = { left, right };




const guaranteed = !authored && L >= 2 && L <= PICKUP_SCHEDULE.length ? PICKUP_SCHEDULE[L - 1] : null;
if (guaranteed) {
const gateRows = design.rows.filter((r) => r.kind === 'gate');
let collected = false, where = 'not delivered';
for (let i = 0; i < gateRows.length && !collected; i++) {
const ln = gateRows[i].ev.lanes[gateRows[i].lane];
if (ln && ln.op === 'item' && ln.item === guaranteed) collected = true;
else if (gateRows[i].ev.lanes.some((l) => l.op === 'item' && l.item === guaranteed)) where = `item lane @${gateRows[i].ev.at} not taken`;
}
for (let i = 0; i < events.length && !collected; i++) {
const ev = events[i];
if (ev.type !== 'crate' || ev.item !== guaranteed) continue;
const arrive = ev.at + SPAWN_DIST;
let ref = null, prev = null;
for (let k = 0; k < gateRows.length; k++) { if (gateRows[k].d >= arrive) { ref = gateRows[k]; break; } prev = gateRows[k]; }
if (ref && ref.d - arrive > -WORLD.gateArmZ + PICKUP_CLEAR_M && prev) ref = prev;
if (!ref) ref = gateRows[gateRows.length - 1];
if (!ref) break;
const centres = WORLD.laneCenters[ref.ev.layout] || WORLD.laneCenters.pair;
const lx = centres[clamp(ref.lane, 0, centres.length - 1)];
const sameHalf = (lx > 0.5 && ev.x > 0.5) || (lx < -0.5 && ev.x < -0.5) || (Math.abs(lx) <= 0.5 && Math.abs(ev.x) <= 0.5);
if (sameHalf) collected = true;
else where = `crate @${ev.at} at x ${ev.x} vs the design lane x ${lx}`;
}
if (!collected) errors.push(`guaranteed special ${guaranteed} is not collected by the design line (${where})`);
}
const nSides = left + right;
if (nSides >= 2 && (left < 0.4 * nSides - 1 || left > 0.6 * nSides + 1)) {
errors.push(`better option of pairs / triples on the left ${left} of ${nSides} times (GDD §1 alternation: 40–60 % ±1 event)`);
}

let redSeen = false;
for (let r = 0; r < design.rows.length; r++) {
const row = design.rows[r];
const ev = row.ev;
if (row.kind === 'gate') {
const labels = [];
let reds = 0, hasDiv = false, plusLane = null, multLane = null;
for (let i = 0; i < ev.lanes.length; i++) {
const lane = ev.lanes[i];
labels.push(laneLabel(lane));
if (isRedLane(lane)) reds++;
if (lane.op === '/') hasDiv = true;
if (lane.op === '+' && plusLane === null) plusLane = lane;
if (lane.op === 'x' && multLane === null) multLane = lane;
if (isRedLane(lane) && row.eBefore < GEN.noRedBelowE) warnings.push(`gate @${ev.at}: red lane while E = ${Math.round(row.eBefore)} < ${GEN.noRedBelowE}`);
if (lane.op === '-' && lane.value >= row.eBefore && ev.lanes.length > 1) warnings.push(`gate @${ev.at}: −${lane.value} ≥ E ${Math.round(row.eBefore)} would reduce the squad to 1`);

if ((lane.op === 'x' || lane.op === '/') && lane.step > row.H / GATE_RULES.hits.fraction) errors.push(`gate @${ev.at}: ${lane.op}${lane.value} step ${lane.step} exceeds the ${Math.round(row.H / GATE_RULES.hits.fraction)} hits a full squad can land (no step reachable in the window)`);
}
const tag = `gate @${ev.at} (${ev.layout} ${labels.join(' | ')})`;
if (reds >= 2 && L < GEN.rules.twoRedsFrom && !(L >= GEN.rules.lesserEvilFrom && hasDiv)) warnings.push(`${tag}: two red lanes before L${GEN.rules.twoRedsFrom}`);
if (hasDiv && L <= GEN.rules.noDivLevels && row.d < GEN.rules.noDivBeforeM) warnings.push(`${tag}: ÷ gate in the first ${GEN.rules.noDivBeforeM} m of L1–${GEN.rules.noDivLevels}`);
if (plusLane && multLane && ev.layout === 'pair' && !authored) {

const A = plusLane.value;
const half = (Math.abs(A) < 30 ? 1 : Math.abs(A) < 100 ? 5 : 10) / 2;
const Eb = Math.max(1, row.eBefore);
const breakeven = A / (multLane.value - 1);
const near = clamp(Eb * (multLane.value - 1), A - half, A + half) / (multLane.value - 1);
const dev = Math.abs(near / Eb - 1);
if (dev > GEN.rules.breakevenBand) warnings.push(`${tag}: breakeven ${Math.round(breakeven)} is ${Math.round(dev * 100)} % off E ${Math.round(row.eBefore)} (band ±${Math.round(GEN.rules.breakevenBand * 100)} %)`);
}
if (reds > 0 && !redSeen) redSeen = true;
const guardStr = ev.guards ? ` guards[${ev.guards.map(gd => `lane ${gd.lane}: ${unitsLabel(gd.units)}`).join('; ')}]` : '';
trace.push({ at: row.d, e: Math.round(row.eAfter), note: `gate ${ev.layout} ${labels.join(' | ')} → lane ${row.lane} (hits ${Math.round(row.hits)}): ${Math.round(row.eBefore)} → ${Math.round(row.eAfter)}${guardStr}` });
out.gates.push({ at: ev.at, arrival: row.d, layout: ev.layout, lanes: ev.lanes, labels, eBefore: row.eBefore, eAfter: row.eAfter, lane: row.lane, H: row.H, guards: ev.guards || null, hint: ev.hint || null });
} else if (row.kind === 'wave' || row.kind === 'runup') {
const band = c.band;

const slack = waveLeakSlack(row.eBefore, v, ev.units, ev.hp, ev.hpMult, row.wc, c.bandMid);
const inBand = row.leak + slack >= band[0] - 0.005 && row.leak - slack <= band[1] + 0.005;
if (!inBand && row.n > 1) warnings.push(`${row.kind} @${ev.at} (${unitsLabel(ev.units)}): expected leak ${Math.round(row.leak * 1000) / 10} % outside the band ${Math.round(band[0] * 100)}–${Math.round(band[1] * 100)} % at E ${Math.round(row.eBefore)}`);
const hpStr = ev.hp ? ` hp ${TYPES.filter(t => (ev.units[t] | 0) > 0).map(t => `${t} ${ev.hp[t]}`).join(', ')}` : ' hp solved live';
trace.push({ at: row.d, e: Math.round(row.eAfter), note: `${row.kind} ${ev.pattern} ${unitsLabel(ev.units)}${hpStr} leak ${Math.round(row.leak * 1000) / 10} % bites ${Math.round(row.bites * 10) / 10}: ${Math.round(row.eBefore)} → ${Math.round(row.eAfter)}` });
out.waves.push({ kind: row.kind, at: ev.at, contact: row.d, pattern: ev.pattern, units: ev.units, hp: ev.hp || null, eBefore: row.eBefore, eAfter: row.eAfter, leak: row.leak, bites: row.bites, n: row.n, hint: ev.hint || null });
} else if (row.kind === 'boss') {
trace.push({ at: row.d, e: Math.round(row.eAfter), note: `boss ${ev.archetype} hp ${ev.hp}${ev.mini ? ' (mini)' : ''}: E ${Math.round(row.eAfter)} vs E_boss ${eBoss} (${Math.round(row.eAfter / eBoss * 100)} %)` });
}
}
}

out.ok = errors.length === 0;
return out;
}
