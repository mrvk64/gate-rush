/* Gate Rush 1.7.2 (c) 2026 mrvk64. All rights reserved. */


























































import { MUSIC, AUDIO_CUES, JUICE, WEAPONS, GEAR, TROOPS, FIRE } from './data.js';
import { clamp, warnOnce, mulberry32 } from './util.js';







const LADDER_MAX_STEPS = 12;

const BOSS_INTRO_ROAR_PITCH = AUDIO_CUES.roar.bossIntroPitch;
const BOSS_DEATH_ROAR_PITCH = AUDIO_CUES.roar.bossDeathPitch;
const BOSS_DEATH_ROAR_STRETCH = AUDIO_CUES.roar.bossDeathStretch;
const BOSS_ROAR_VOLUME = AUDIO_CUES.roar.bossVolume;
const FANFARE_AFTER_ROAR_MS = AUDIO_CUES.fanfare.afterRoarMs;
const BOSS_STOMP_PITCH = AUDIO_CUES.thud.bossStompPitch;
const BOSS_HIT_PITCH = AUDIO_CUES.thip.bossPitch;

const ATTEN_REF_M = MUSIC.pan.attenRefM;
const ATTEN_MAX_RATIO = MUSIC.pan.attenMaxRatio;


const QUEUE_CAPACITY = MUSIC.queue.capacity;
const STARTS_PER_UPDATE = MUSIC.queue.startsPerUpdate;
const LIVE_CAPACITY = MUSIC.queue.liveCapacity;


const SAME_FRAME_MAX = MUSIC.queue.maxPerFrame;
const DUP_OFFSET_MIN_MS = MUSIC.queue.dupOffsetMs[0];
const DUP_OFFSET_SPAN_MS = MUSIC.queue.dupOffsetMs[1] - MUSIC.queue.dupOffsetMs[0];
const DUP_JITTER = MUSIC.queue.dupJitter;

const KEY_SLOTS = 16;


const GATE_SLOT_MASK = 0xFFF;


const PASS_NEUTRAL_DB = -6;


const CHORUS_SPREAD_MS = 18;



const PAN_LAW_COMP = Math.SQRT2;

const VISIBILITY_RESUME_MS = MUSIC.visibilityResumeMs;


const SCHEDULER_CATCH_UP_S = MUSIC.scheduler.catchUpS;
const SCHEDULER_MAX_STEPS = MUSIC.scheduler.maxStepsPerTick;

const MUSIC_START_S = MUSIC.startDelayS;

const PARAM_SMOOTH_S = MUSIC.paramSmoothS;

const DUCK_ATTACK_S = MUSIC.duck.attackS;
const DUCK_RELEASE_S = MUSIC.duck.releaseS;

const BEAT_STEPS = MUSIC.modeSwitch.beatSteps;
const CROSSFADE_S = MUSIC.modeSwitch.crossfadeMs / 1000;




const MQ_R4 = MUSIC.queue;
const MW_R4 = MUSIC.warm || {};


const DEFER_MIN_S = (MQ_R4.deferMinMs > 0 ? MQ_R4.deferMinMs : 200) / 1000;
const DEFER_LEAD_S = (MQ_R4.deferLeadMs > 0 ? MQ_R4.deferLeadMs : 150) / 1000;
const DEFER_CAPACITY = MQ_R4.deferCapacity > 0 ? MQ_R4.deferCapacity : 8;

const SHAPER_POOL_MAX = MQ_R4.shaperPool > 0 ? MQ_R4.shaperPool : 8;


const MP_R5 = MUSIC.prerender || {};
const PRE_PITCH_TOL = MP_R5.pitchTol > 0 ? MP_R5.pitchTol : 0.1;
const PRE_TAIL_S = (MP_R5.tailMs > 0 ? MP_R5.tailMs : 30) / 1000;


const REWARD_LIFT_MAX = Math.pow(10, ((MUSIC.rewardLift && MUSIC.rewardLift.maxDb > 0) ? MUSIC.rewardLift.maxDb : 0) / 20);


const WARM_IDLE_MIN_MS = MW_R4.idleMinMs > 0 ? MW_R4.idleMinMs : 2;
const WARM_TIMEOUT_MS = MW_R4.timeoutMs > 0 ? MW_R4.timeoutMs : 200;
const WARM_TIMER_MS = MW_R4.timerMs > 0 ? MW_R4.timerMs : 16;

const OSC_TYPES = ['sine', 'square', 'sawtooth', 'triangle'];
const WARM_IDLE_OPTS = { timeout: WARM_TIMEOUT_MS };

const VOICE_CUE = 0, VOICE_MUSIC = 1, VOICE_DRONE = 2;

const ENV_FLOOR = 0.001;

const MIN_HZ = 1;
const LOOP_MAX = 4;

const BRASS = MUSIC.instruments.brass;
const BRASS_SWELL = BRASS ? Object.freeze({ ...BRASS, attackMs: BRASS.swellMs }) : null;

const DEFAULT_ATTACK_MS = 2;

const START_LATENCY_S = 0.005;

const RELEASE_MARGIN_S = 0.05;


const NOISE_SEED = 0x5EED0A0D;


const DEGREE_SEMITONES = { 1: 0, 5: 7, 8: 12 };


const STEPS_PER_BAR = MUSIC.stepsPerBar;
const LOOP_STEPS = MUSIC.bars * STEPS_PER_BAR;
const STEP_S = 60 / MUSIC.bpm / (STEPS_PER_BAR / 4);
const FADE_S = MUSIC.fadeMs / 1000;


const TICK_PERIOD_S = AUDIO_CUES.ticktock.repeatMs / 1000;
const TICK_WINDOW_S = JUICE.powerup.pillBlinkLast;
const CHIP_ID = GEAR.chip.id;
const BOOSTER_ID = GEAR.booster.id;


const MENU_STATES = { title: true, shop: true, levels: true };


const UNLOCKED_PAYLOAD = {};




const OPTS = { volume: 0.5, pitch: 0.5, pos: null, detune: 0.5, count: 0, value: 0.5, key: 0, keyed: false, delayMs: 0.5, stretch: 0.5 };
const POS = { x: -0, z: -0 };

function resetOpts() {
OPTS.volume = 1; OPTS.pitch = 1; OPTS.pos = null; OPTS.detune = 0;
OPTS.count = 0; OPTS.value = 0; OPTS.key = 0; OPTS.keyed = false; OPTS.delayMs = 0; OPTS.stretch = 1;
return OPTS;
}

resetOpts();

function withPos(x, z) {
POS.x = x; POS.z = z;
OPTS.pos = POS;
return OPTS;
}

function noop() { }






function dbToGain(db) { return Math.pow(10, db / 20); }


function midiHz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }





function faderGain(v) {
return clamp((v | 0) / 100, 0, 1);
}







function rewardFaderGain(sound, music, musicOn) {
const s = faderGain(sound);
const m = musicOn ? faderGain(music) : 0;
if (!(m > s) || s <= 0) return s;
const lifted = s * REWARD_LIFT_MAX;
return lifted < m ? lifted : m;
}


function hostNowMs() {
try {
if (typeof performance !== 'undefined' && typeof performance.now === 'function') return performance.now();
} catch (_) { }
return Date.now();
}


function num(v, fallback) { return typeof v === 'number' && v === v ? v : fallback; }


const PASS_NEUTRAL = 0, PASS_UP = 1, PASS_DOWN = -1, PASS_ITEM = 2;




function passKind(op, value, flipped, cut) {
if (op === 'item') return PASS_ITEM;
if (op === 'max') return cut ? PASS_DOWN : PASS_NEUTRAL;
if (op === '+') return value > 0 ? PASS_UP : PASS_NEUTRAL;
if (op === '-') return value > 0 ? PASS_DOWN : PASS_NEUTRAL;
if (op === 'x') return value > 1 ? PASS_UP : value < 1 ? PASS_DOWN : PASS_NEUTRAL;
if (op === '/') {
if (flipped) return value > 1 ? PASS_UP : PASS_NEUTRAL;
return value > 1 ? PASS_DOWN : PASS_NEUTRAL;
}
return PASS_NEUTRAL;
}







function renderNoiseBuffers(ac) {
const sr = ac.sampleRate;
const n = Math.max(1, Math.floor(sr * MUSIC.noise.seconds));
const white = ac.createBuffer(1, n, sr);
const brown = ac.createBuffer(1, n, sr);
const band = ac.createBuffer(1, n, sr);
const w = white.getChannelData(0);
const b = brown.getChannelData(0);
const p = band.getChannelData(0);
const rnd = mulberry32(NOISE_SEED);


for (let i = 0; i < n; i++) w[i] = rnd() * 2 - 1;


let acc = 0;
let peak = 0;
for (let i = 0; i < n; i++) {
acc = (acc + 0.02 * w[i]) / 1.02;
b[i] = acc;
const a = Math.abs(acc);
if (a > peak) peak = a;
}
const bScale = peak > 0 ? 0.9 / peak : 1;
for (let i = 0; i < n; i++) b[i] *= bScale;


const f0 = MUSIC.noise.band.f;
const q = MUSIC.noise.band.q;
const w0 = 2 * Math.PI * f0 / sr;
const alpha = Math.sin(w0) / (2 * q);
const b0 = alpha, b1 = 0, b2 = -alpha;
const a0 = 1 + alpha, a1 = -2 * Math.cos(w0), a2 = 1 - alpha;
const nb0 = b0 / a0, nb1 = b1 / a0, nb2 = b2 / a0, na1 = a1 / a0, na2 = a2 / a0;
let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
peak = 0;
for (let i = 0; i < n; i++) {
const x0 = w[i];
const y0 = nb0 * x0 + nb1 * x1 + nb2 * x2 - na1 * y1 - na2 * y2;
x2 = x1; x1 = x0; y2 = y1; y1 = y0;
p[i] = y0;
const a = Math.abs(y0);
if (a > peak) peak = a;
}
const pScale = peak > 0 ? 0.9 / peak : 1;
for (let i = 0; i < n; i++) p[i] *= pScale;


for (let i = 0; i < n; i++) w[i] *= 0.9;

return { noise: white, brown, band };
}






function makeShaperCurve(drive) {
const n = 1024;
const curve = new Float32Array(n);
const k = 1 + drive * 40;
const norm = Math.tanh(k);
for (let i = 0; i < n; i++) {
const x = (i / (n - 1)) * 2 - 1;
curve[i] = drive <= 0 ? x : Math.tanh(k * x) / norm;
}
return curve;
}


function offlineContextCtor() {
try {
if (typeof window !== 'undefined') return window.OfflineAudioContext || window.webkitOfflineAudioContext || null;
} catch (_) { }
return null;
}






function makePrePlan(cue) {
const pr = cue.prerender;
if (!pr || !cue.layers || cue.layers.length === 0) return null;
const at = Array.isArray(pr.at) && pr.at.length > 0 ? pr.at : [[1, 1]];
const A = at.length;
const nMax = cue.voices ? Math.max(1, cue.voices.max | 0) : 1;
const variants = Math.max(1, pr.variants | 0);
let noisy = false;
for (let i = 0; i < cue.layers.length; i++) {
const s = cue.layers[i].src;
if (s === 'noise' || s === 'brown' || s === 'band') noisy = true;
}
const plan = {
atN: A, nMax, variants, noisy,
pitch: new Float64Array(A), stretch: new Float64Array(A), lead: new Float64Array(A), span: new Float64Array(A),
varN: new Uint8Array(nMax),
channels: cue.voices && cue.voices.spread > 0 && nMax > 1 ? 2 : 1,
bufs: new Array(A * nMax * variants),
};
for (let i = 0; i < plan.bufs.length; i++) plan.bufs[i] = null;
for (let n = 1; n <= nMax; n++) plan.varN[n - 1] = (n > 1 || noisy || cue.rateJitter) ? variants : 1;
for (let k = 0; k < A; k++) {
const p = at[k][0] > 0 ? at[k][0] : 1, st = at[k][1] > 0 ? at[k][1] : 1;
let lead = Infinity, end = 0;
for (let i = 0; i < cue.layers.length; i++) {
const L = cue.layers[i];
const d = (L.delayMs || 0) * st / 1000;
if (d < lead) lead = d;
const e = d + Math.max(0.005, (L.ms * st) / 1000) + 0.02;
if (e > end) end = e;
}
plan.pitch[k] = p; plan.stretch[k] = st; plan.lead[k] = lead;
plan.span[k] = end - lead + (nMax > 1 ? CHORUS_SPREAD_MS / 1000 : 0) + PRE_TAIL_S;
}
return plan;
}


function makeCueState(name) {
const s = {
name,
recipe: AUDIO_CUES[name],
lastLimitMs: -1e9,
lastPlayMs: -1e9,
ladderStep: 0,
frameMs: -0.5,
frameCount: 0,
pendingEntry: null,
liveGain: null,
liveGainBase: 0.5,
liveStack: 0,
pre: null,
};
s.frameMs = -1; s.liveGainBase = 0;
return s;
}


function makeQueueEntry() {

const e = { name: '', st: null, volume: 0.5, pitch: 0.5, hasPos: false, x: 0.5, z: 0.5, detune: 0.5, count: 0, value: 0.5,
delayMs: 0.5, stretch: 0.5, stack: 0, at: 0.5 };
e.volume = 1; e.pitch = 1; e.x = 0; e.z = 0; e.detune = 0; e.value = 0; e.delayMs = 0; e.stretch = 1; e.at = 0;
return e;
}


function copyEntry(dst, src) {
dst.name = src.name; dst.st = src.st; dst.volume = src.volume; dst.pitch = src.pitch; dst.hasPos = src.hasPos;
dst.x = src.x; dst.z = src.z; dst.detune = src.detune; dst.count = src.count; dst.value = src.value;
dst.delayMs = src.delayMs; dst.stretch = src.stretch; dst.stack = src.stack; dst.at = src.at;
}


function makeVoice(maxNodes, maxSrcs) {
const nodes = new Array(maxNodes);
for (let i = 0; i < maxNodes; i++) nodes[i] = null;
const srcs = new Array(maxSrcs);
for (let i = 0; i < maxSrcs; i++) srcs[i] = null;
return {
active: false,
endTime: 0,
startTime: 0,
kind: VOICE_CUE,
fixedRate: false,
env: null,
nodeCount: 0, nodes,
nodeDrive: new Float64Array(maxNodes),
srcCount: 0, srcs,
srcBuf: new Uint8Array(maxSrcs),
srcBase: new Float32Array(maxSrcs),
srcStart: new Float64Array(maxSrcs),
cueGain: null,
cueState: null,
};
}



function makeClipCurve(linear, ceiling) {
const n = 4097;
const curve = new Float32Array(n);
const span = Math.max(1e-3, ceiling - linear);
for (let i = 0; i < n; i++) {
const x = (i / (n - 1)) * 2 - 1;
const a = Math.abs(x);
const y = a <= linear ? a : linear + span * Math.tanh((a - linear) / span);
curve[i] = x < 0 ? -y : y;
}
return curve;
}


function measureCues() {
let maxSrcs = 1;
let maxNodes = 6;
for (const name in AUDIO_CUES) {
const cue = AUDIO_CUES[name];
const voices = cue.voices ? cue.voices.max : 1;
const s = cue.layers.length * voices;
if (s > maxSrcs) maxSrcs = s;

const nodes = s * 4 + (voices > 1 ? voices : 0) + 2;
if (nodes > maxNodes) maxNodes = nodes;
}
return { maxSrcs, maxNodes };
}


function holdParam(param, now) {
if (typeof param.cancelAndHoldAtTime === 'function') {
try { param.cancelAndHoldAtTime(now); return; } catch (_) { }
}
const v = param.value;
param.cancelScheduledValues(now);
param.setValueAtTime(v, now);
}


function glideParam(param, value, now, tc) {
holdParam(param, now);
param.setTargetAtTime(value, now, tc);
}





export class AudioSystem {

constructor(ctx) {
this._ctx = ctx;


this._ac = null;
this._failed = false;
this._disposed = false;
this._master = null;
this._comp = null;
this._limiter = null;
this._clip = null;
this._sfxBus = null;
this._gunBus = null;
this._gunDuck = null;
this._rewardBus = null;
this._bedDuck = null;
this._musicBus = null;
this._duckHold = null;
this._duckTr = null;
this._musicFade = null;
this._buffers = null;
this._silent = null;
this._curves = null;
this._shaperPools = null;
this._hasPanner = false;


this._warmSink = null;
this._warmNames = null;
this._warmIdx = 0;
this._warmLeft = 0;
this._warming = false;
this._warmHandle = 0;
this._warmIdle = false;
this._warmEntry = null;
this._onWarm = null;


this._preJobs = null;
this._preReady = 0;
this._padBufs = null;
this._rendering = false;
this._renderDest = null;
this._layerShiftS = 0;


this._deferred = null;
this._deferCount = 0;


this._needsGesture = false;
this._unlockedEmitted = false;
this._hiddenSuspend = false;
this._visTimer = 0;
this._interval = 0;
this._visListening = false;


this._muted = false;
this._sound = 100;
this._music = 70;


this._holdDb = 0.5; this._holdDb = 0;
this._timeScale = 0.5; this._timeScale = 1;
this._rate = 0.5; this._rate = 1;
this._rateCents = 0.5; this._rateCents = 0;
this._nomusic = false;


this._cueStates = null;
this._queue = null;
this._qHead = 0;
this._qCount = 0;
this._voices = null;
this._voiceCursor = 0;
this._gunLastMs = -1e9;
this._rewardLastMs = -1e9;
this._keyIds = null;
this._keyMs = null;
this._keyUsed = null;
this._gateHits = null;
this._stings = null;
this._tickSlot = -1;
this._rand = null;


this._wantMode = 'none';
this._activeMode = 'none';
this._musicOn = false;
this._fadingOut = false;
this._stopAt = 0;
this._step = 0;
this._nextT = 0;
this._restartReq = false;
this._pendingStopT = 0.5; this._pendingStopT = 0;
this._duckStuck = false;
this._droneVoice = null;

this._loops = [];
for (let i = 0; i < LOOP_MAX; i++) this._loops.push({ id: '', gain: 1, every: 0, next: 0 });
this._swellNext = false;
this._droneGain = null;
this._droneOsc = null;
this._droneLfo = null;
this._droneLfoGain = null;


this._unsubs = null;
this._onAcState = null;
this._onResumeOk = null;
this._onVisibility = null;
this._onVisibleCheck = null;
this._onSchedulerTick = null;
}



init() {
const ctx = this._ctx;


const save = ctx.save;
let settings = null;
try { settings = save ? (save.settings || (save.data && save.data.settings) || null) : null; } catch (_) { settings = null; }
if (settings) {
this._sound = clamp(num(settings.sound, 100), 0, 100);
this._music = clamp(num(settings.music, 70), 0, 100);
}
this._nomusic = !!(ctx.config && ctx.config.nomusic);


this._cueStates = {};
for (const name in AUDIO_CUES) this._cueStates[name] = makeCueState(name);
this._preJobs = [];
for (const name in AUDIO_CUES) {
const st = this._cueStates[name];
const plan = makePrePlan(st.recipe);
if (plan === null) continue;
st.pre = plan;
const vc = st.recipe.voices;
for (let a = 0; a < plan.atN; a++) {
for (let n = 1; n <= plan.nMax; n++) {
for (let k = 0; k < plan.varN[n - 1]; k++) {
this._preJobs.push({ st, pad: null, bars: null, a, n, count: vc ? n * vc.perN : 0, slot: (a * plan.nMax + n - 1) * plan.variants + k,
span: plan.span[a], lead: plan.lead[a], channels: plan.channels });
}
}
}
}

const padInst = MUSIC.instruments.pad;
if (padInst && padInst.prerender) {
const chords = MUSIC.chords;
this._padBufs = new Array(chords.length);
const seen = {};
for (let b = 0; b < chords.length; b++) {
this._padBufs[b] = null;
const key = chords[b].join(',');
if (seen[key] !== undefined) { seen[key].bars.push(b); continue; }
const job = { st: null, pad: chords[b], bars: [b], a: 0, n: 1, count: 0, slot: 0,
span: STEPS_PER_BAR * STEP_S + (padInst.releaseMs || DEFAULT_ATTACK_MS) / 1000 + PRE_TAIL_S, lead: 0, channels: 1 };
seen[key] = job;
this._preJobs.push(job);
}
}


this._queue = new Array(QUEUE_CAPACITY);
for (let i = 0; i < QUEUE_CAPACITY; i++) this._queue[i] = makeQueueEntry();
this._deferred = new Array(DEFER_CAPACITY);
for (let i = 0; i < DEFER_CAPACITY; i++) this._deferred[i] = makeQueueEntry();
this._warmEntry = makeQueueEntry();
this._warmNames = Object.keys(AUDIO_CUES);
const m = measureCues();
this._voices = new Array(LIVE_CAPACITY);
for (let i = 0; i < LIVE_CAPACITY; i++) this._voices[i] = makeVoice(m.maxNodes, m.maxSrcs);


this._keyIds = new Float64Array(KEY_SLOTS);
this._keyMs = new Float64Array(KEY_SLOTS);
this._keyUsed = new Uint8Array(KEY_SLOTS);

this._gateHits = new Float32Array(GATE_SLOT_MASK + 1);


this._stings = {};
for (const k in WEAPONS) {
const w = WEAPONS[k];
if (w && w.id && w.sting && AUDIO_CUES[w.sting]) this._stings[w.id] = w.sting;
}


this._rand = mulberry32(NOISE_SEED ^ 0x2545F491);


this._onAcState = () => this._acStateChanged();
this._onResumeOk = () => this._checkRunning();
this._onVisibility = () => this._visibilityChanged();
this._onVisibleCheck = () => this._visibleCheck();
this._onSchedulerTick = () => this._schedulerTick();
this._onWarm = (deadline) => this._warmTick(deadline);

this._subscribe();


this._createContext(false);
return this;
}



reset() {
this._clearQueue();
this._resetRunState();
}



_resetRunState() {
this._stopLoops();
if (this._keyUsed) this._keyUsed.fill(0);
if (this._gateHits) this._gateHits.fill(0);
this._tickSlot = -1;
this._gunLastMs = -1e9;
this._rewardLastMs = -1e9;
const states = this._cueStates;
if (states) {
for (const name in states) {
const st = states[name];
st.lastLimitMs = -1e9; st.lastPlayMs = -1e9; st.ladderStep = 0;
st.frameMs = -1; st.frameCount = 0;
st.liveGain = null; st.liveGainBase = 0; st.liveStack = 0;
}
}
}



dispose() {
this._disposed = true;
const unsubs = this._unsubs;
if (unsubs) {
for (let i = 0; i < unsubs.length; i++) { try { unsubs[i](); } catch (_) { } }
unsubs.length = 0;
}
if (this._interval) { try { clearInterval(this._interval); } catch (_) { } this._interval = 0; }
if (this._visTimer) { try { clearTimeout(this._visTimer); } catch (_) { } this._visTimer = 0; }
this._cancelWarm();
if (this._visListening) {
try { document.removeEventListener('visibilitychange', this._onVisibility, false); } catch (_) { }
this._visListening = false;
}
const ac = this._ac;
if (ac) {
try {
if (typeof ac.removeEventListener === 'function') ac.removeEventListener('statechange', this._onAcState);
else ac.onstatechange = null;
} catch (_) { }
this._stopDroneNow();
if (this._voices) for (let i = 0; i < this._voices.length; i++) if (this._voices[i].active) this._releaseVoice(this._voices[i]);
try { const p = ac.close(); if (p && typeof p.catch === 'function') p.catch(noop); } catch (_) { }
}
this._clearQueue();
this._ac = null;
this._musicOn = false;
this._fadingOut = false;
}






get unlocked() { return this._ac !== null && this._ac.state === 'running'; }



get needsGesture() { return this._needsGesture; }


get musicMode() { return this._wantMode; }





unlock() {
if (this._disposed) return;
if (this._ac === null) {
if (this._failed) return;
this._createContext(true);
if (this._ac === null) return;
}
const ac = this._ac;
if (ac.state === 'closed') return;
if (ac.state !== 'running') this._primeSilent();
try {
const p = ac.resume();
if (p && typeof p.then === 'function') p.then(this._onResumeOk, noop);
} catch (_) { }
this._checkRunning();
}



_createContext(inGesture) {
let AC = null;
try {
if (typeof window !== 'undefined') AC = window.AudioContext || window.webkitAudioContext || null;
} catch (_) { AC = null; }
if (!AC) {
this._failed = true;
warnOnce('audio.noContext', 'WebAudio is unavailable; the game runs silent.');
return;
}
let ac = null;
try { ac = new AC({ latencyHint: 'interactive' }); } catch (_) {
try { ac = new AC(); } catch (__) { ac = null; }
}
if (!ac) {
if (inGesture) {
this._failed = true;
warnOnce('audio.noContext', 'AudioContext could not be created; the game runs silent.');
}
return;
}
try {
this._buildGraph(ac);
} catch (e) {
if (inGesture) {
this._failed = true;
warnOnce('audio.graph', 'Audio graph setup failed: ' + (e && e.message ? e.message : e));
}
try { const p = ac.close(); if (p && typeof p.catch === 'function') p.catch(noop); } catch (_) { }
return;
}
this._ac = ac;

try {
if (typeof ac.addEventListener === 'function') ac.addEventListener('statechange', this._onAcState);
else ac.onstatechange = this._onAcState;
} catch (_) { }

try {
if (typeof document !== 'undefined' && document && typeof document.addEventListener === 'function') {
document.addEventListener('visibilitychange', this._onVisibility, false);
this._visListening = true;
}
} catch (_) { this._visListening = false; }



this._warmIdx = 0;
this._warmLeft = OSC_TYPES.length + this._warmNames.length + this._preJobs.length;
this._scheduleWarm();


}


_buildGraph(ac) {
const now = ac.currentTime;

const master = ac.createGain();
master.gain.setValueAtTime(this._muted ? 0 : 1, now);
master.connect(ac.destination);


const L = MUSIC.limiter;
const clip = ac.createWaveShaper();
clip.curve = makeClipCurve(L.clip.linear, L.clip.ceiling);
clip.oversample = 'none';
clip.connect(master);
const lim = ac.createDynamicsCompressor();
lim.threshold.setValueAtTime(L.threshold, now);
lim.knee.setValueAtTime(L.knee, now);
lim.ratio.setValueAtTime(L.ratio, now);
lim.attack.setValueAtTime(L.attack, now);
lim.release.setValueAtTime(L.release, now);
lim.connect(clip);



const reward = ac.createGain();
reward.gain.setValueAtTime(dbToGain(MUSIC.buses.reward) * rewardFaderGain(this._sound, this._music, !this._nomusic), now);
reward.connect(lim);



const bedDuck = ac.createGain();
bedDuck.gain.setValueAtTime(1, now);
bedDuck.connect(lim);


const C = MUSIC.compressor;
const comp = ac.createDynamicsCompressor();
comp.threshold.setValueAtTime(C.threshold, now);
comp.knee.setValueAtTime(C.knee, now);
comp.ratio.setValueAtTime(C.ratio, now);
comp.attack.setValueAtTime(C.attack, now);
comp.release.setValueAtTime(C.release, now);
comp.connect(bedDuck);

const sfx = ac.createGain();
sfx.gain.setValueAtTime(dbToGain(MUSIC.buses.sfx) * faderGain(this._sound), now);
sfx.connect(comp);

const gunDuck = ac.createGain();
gunDuck.gain.setValueAtTime(1, now);
gunDuck.connect(comp);
const gun = ac.createGain();
gun.gain.setValueAtTime(dbToGain(MUSIC.buses.gun) * faderGain(this._sound), now);
gun.connect(gunDuck);

const fade = ac.createGain();
fade.gain.setValueAtTime(0, now);
fade.connect(comp);
const duckTr = ac.createGain();
duckTr.gain.setValueAtTime(1, now);
duckTr.connect(fade);
const duckHold = ac.createGain();
duckHold.gain.setValueAtTime(dbToGain(this._holdDb), now);
duckHold.connect(duckTr);
const music = ac.createGain();
music.gain.setValueAtTime(dbToGain(MUSIC.buses.music) * faderGain(this._music), now);
music.connect(duckHold);

this._buffers = renderNoiseBuffers(ac);
this._silent = ac.createBuffer(1, 1, ac.sampleRate);


this._curves = new Map();
this._shaperPools = new Map();
for (const name in AUDIO_CUES) {
const layers = AUDIO_CUES[name].layers;
for (let i = 0; i < layers.length; i++) {
const d = layers[i].shaper;
if (typeof d === 'number' && d > 0 && !this._curves.has(d)) {
this._curves.set(d, makeShaperCurve(d));
const nodes = new Array(SHAPER_POOL_MAX);
for (let k = 0; k < SHAPER_POOL_MAX; k++) nodes[k] = null;
this._shaperPools.set(d, { n: 0, nodes });
}
}
}


this._warmSink = ac.createGain();

this._hasPanner = typeof ac.createStereoPanner === 'function';

this._master = master;
this._comp = comp;
this._limiter = lim;
this._clip = clip;
this._sfxBus = sfx;
this._gunBus = gun;
this._gunDuck = gunDuck;
this._rewardBus = reward;
this._bedDuck = bedDuck;
this._musicBus = music;
this._duckHold = duckHold;
this._duckTr = duckTr;
this._musicFade = fade;
}


_primeSilent() {
const ac = this._ac;
if (!ac || !this._silent) return;
try {
const s = ac.createBufferSource();
s.buffer = this._silent;
s.connect(ac.destination);
s.start(0);
} catch (_) { }
}






_scheduleWarm() {
if (this._warmHandle || this._warmLeft <= 0 || this._disposed) return;
try {
if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
this._warmHandle = window.requestIdleCallback(this._onWarm, WARM_IDLE_OPTS);
this._warmIdle = true;
return;
}
} catch (_) { }
try {
this._warmHandle = setTimeout(this._onWarm, WARM_TIMER_MS);
this._warmIdle = false;
} catch (_) {
this._warmHandle = 0;
this._warmLeft = 0;
}
}

_cancelWarm() {
const h = this._warmHandle;
this._warmHandle = 0;
this._warmLeft = 0;
if (!h) return;
try {
if (this._warmIdle) window.cancelIdleCallback(h);
else clearTimeout(h);
} catch (_) { }
}


_warmTick(deadline) {
this._warmHandle = 0;
if (this._disposed || this._ac === null) return;
let n = 0;
while (this._warmLeft > 0) {
if (n > 0 && !(deadline && typeof deadline.timeRemaining === 'function' && deadline.timeRemaining() > WARM_IDLE_MIN_MS)) break;
this._warmItem();
n++;
}
if (this._warmLeft > 0) this._scheduleWarm();
}




_warmItem() {
const ac = this._ac;
const i = this._warmIdx++;
this._warmLeft--;
if (ac === null) return;
const nt = OSC_TYPES.length;
if (i < nt) {
try { const o = ac.createOscillator(); o.type = OSC_TYPES[i]; } catch (_) { }
return;
}
const nc = nt + this._warmNames.length;
if (i >= nc) { this._renderJob(this._preJobs[i - nc]); return; }
const st = this._cueStates[this._warmNames[i - nt]];
if (st === undefined) return;
const vc = st.recipe.voices;
const e = this._warmEntry;
e.name = st.name; e.st = st; e.volume = 1; e.pitch = 1; e.hasPos = true; e.x = 0; e.z = 0; e.detune = 0;
e.count = vc ? vc.max * vc.perN : 0; e.value = 0; e.delayMs = 0; e.stretch = 1; e.stack = 0; e.at = 0;
this._warming = true;
let v = null;
try { v = this._startCue(e, st, ac.currentTime + START_LATENCY_S); } catch (_) { v = null; }
this._warming = false;
e.st = null;
if (v !== null) this._releaseVoice(v);
}








_renderJob(job) {
const live = this._ac;
const OAC = offlineContextCtor();
if (live === null || OAC === null || job === undefined || this._disposed) return;
const sr = live.sampleRate;
let off = null;
try { off = new OAC(job.channels, Math.max(1, Math.ceil(job.span * sr)), sr); } catch (_) { off = null; }
if (off === null) return;
const saveMusic = this._musicBus, saveRate = this._rate, saveCents = this._rateCents;
let built = false;
this._ac = off; this._rate = 1; this._rateCents = 0;
this._rendering = true; this._renderDest = off.destination; this._layerShiftS = job.lead;
try {
if (job.pad !== null) {
const pad = MUSIC.instruments.pad;
const nv = pad.voices || 1;
this._musicBus = off.destination;
for (let c = 0; c < job.pad.length; c++) {
const f = midiHz(job.pad[c]);
for (let k = 0; k < nv; k++) {
const det = nv > 1 ? pad.detuneCents * ((2 * k) / (nv - 1) - 1) : 0;
const v = this._musicNote(pad, f, 0, STEPS_PER_BAR * STEP_S, 1, 1 / nv, det);
if (v !== null) { built = true; this._forgetVoice(v); }
}
}
} else {
const st = job.st;
const e = this._warmEntry;
e.name = st.name; e.st = st; e.volume = 1; e.pitch = st.pre.pitch[job.a]; e.hasPos = false; e.x = 0; e.z = 0; e.detune = 0;
e.count = job.count; e.value = 0; e.delayMs = 0; e.stretch = st.pre.stretch[job.a]; e.stack = 0; e.at = 0;
const v = this._startCue(e, st, 0);
e.st = null;
if (v !== null) { built = true; this._forgetVoice(v); }
}
} catch (_) {
built = false;
} finally {
this._ac = live; this._musicBus = saveMusic; this._rate = saveRate; this._rateCents = saveCents;
this._rendering = false; this._renderDest = null; this._layerShiftS = 0;
}
if (!built) return;
const done = (buf) => {
if (this._disposed || !buf) return;
if (job.pad !== null) {
if (this._padBufs[job.bars[0]] !== null) return;
for (let i = 0; i < job.bars.length; i++) this._padBufs[job.bars[i]] = buf;
} else if (job.st.pre.bufs[job.slot] === null) {
job.st.pre.bufs[job.slot] = buf;
} else return;
this._preReady++;
};
try {
off.oncomplete = (ev) => done(ev ? ev.renderedBuffer : null);
const p = off.startRendering();
if (p && typeof p.then === 'function') p.then(done, noop);
} catch (_) { }
}


_forgetVoice(v) {
for (let i = 0; i < v.nodeCount; i++) { v.nodes[i] = null; v.nodeDrive[i] = 0; }
for (let i = 0; i < v.srcCount; i++) v.srcs[i] = null;
v.nodeCount = 0; v.srcCount = 0; v.cueGain = null; v.cueState = null; v.env = null; v.fixedRate = false; v.active = false;
}


_checkRunning() {
const ac = this._ac;
if (!ac || ac.state !== 'running') return;
this._needsGesture = false;
if (!this._interval && !this._disposed) {
try { this._interval = setInterval(this._onSchedulerTick, MUSIC.schedulerMs); } catch (_) { this._interval = 0; }
}
if (!this._unlockedEmitted) {
this._unlockedEmitted = true;
const events = this._ctx.events;
if (events) events.emit('audio:unlocked', UNLOCKED_PAYLOAD);
this._schedulerTick();
}
}

_acStateChanged() {
const ac = this._ac;
if (!ac) return;
const s = ac.state;
if (s === 'running') {
this._checkRunning();
} else if (s === 'suspended' || s === 'interrupted') {
if (this._hiddenSuspend) return;
if (this._unlockedEmitted) {
this._unlockedEmitted = false;
this._needsGesture = true;
}
this._clearQueue();
}
}

_visibilityChanged() {
const ac = this._ac;
if (!ac) return;
let hidden = false;
try { hidden = document.visibilityState === 'hidden'; } catch (_) { hidden = false; }
if (hidden) {
if (this._visTimer) { try { clearTimeout(this._visTimer); } catch (_) { } this._visTimer = 0; }
if (ac.state === 'running') {
this._hiddenSuspend = true;
try { const p = ac.suspend(); if (p && typeof p.catch === 'function') p.catch(noop); } catch (_) { }
}
this._clearQueue();
return;
}
if (!this._hiddenSuspend) return;
try {
const p = ac.resume();
if (p && typeof p.then === 'function') p.then(this._onResumeOk, noop);
} catch (_) { }
if (this._visTimer) { try { clearTimeout(this._visTimer); } catch (_) { } }
try { this._visTimer = setTimeout(this._onVisibleCheck, VISIBILITY_RESUME_MS); } catch (_) { this._visTimer = 0; this._visibleCheck(); }
}


_visibleCheck() {
this._visTimer = 0;
this._hiddenSuspend = false;
const ac = this._ac;
if (!ac) return;
if (ac.state === 'running') {
this._checkRunning();
} else if (ac.state !== 'closed') {
this._unlockedEmitted = false;
this._needsGesture = true;
}
}










play(name, opts) {
const ac = this._ac;
if (ac === null || ac.state !== 'running' || this._muted) return;
const states = this._cueStates;
const st = states ? states[name] : undefined;
if (st === undefined) {
warnOnce('audio.cue.' + name, 'unknown audio cue ' + name);
return;
}
const cue = st.recipe;
if (this._sound <= 0) return;


let volume = 1, pitch = 1, detune = 0, count = 0, value = 0, delayMs = 0, stretch = 1;
let hasPos = false, px = 0, pz = 0, keyed = false, key = 0;
if (opts) {
volume = num(opts.volume, 1);
pitch = num(opts.pitch, 1);
detune = num(opts.detune, 0);
count = num(opts.count, 0);
value = num(opts.value, 0);
delayMs = num(opts.delayMs, 0);
stretch = num(opts.stretch, 1);
const pos = opts.pos;
if (pos) { hasPos = true; px = num(pos.x, 0); pz = num(pos.z, 0); }
if (opts.keyed === true) { keyed = true; key = num(opts.key, 0); }
}
if (volume <= 0 || pitch <= 0) return;
if (stretch <= 0) stretch = 1;

const nowMs = this._nowMs();


const coalesce = cue.coalesceMs;
if (coalesce) {
if (keyed) {
if (!this._admitKey(key, nowMs, coalesce)) return;
} else if (nowMs - st.lastPlayMs < coalesce) {
if (cue.stackDb) this._stack(st, cue.stackDb);
return;
}
}


if (cue.maxPerSec && nowMs - st.lastLimitMs < 1000 / cue.maxPerSec) return;

const gun = cue.bus === 'gun';
if (gun && nowMs - this._gunLastMs < 1000 / MUSIC.gunVoices) return;



if (!coalesce && !cue.maxPerSec) {
if (st.frameMs === nowMs) {
if (st.frameCount >= SAME_FRAME_MAX) return;
st.frameCount++;
delayMs += DUP_OFFSET_MIN_MS * (st.frameCount - 1) + this._rnd() * DUP_OFFSET_SPAN_MS;
pitch *= 1 + DUP_JITTER * (this._rnd() * 2 - 1);
} else {
st.frameMs = nowMs;
st.frameCount = 1;
}
}


if (this._qCount >= QUEUE_CAPACITY) { this._dropped(); return; }


if (cue.maxPerSec) st.lastLimitMs = nowMs;
if (gun) this._gunLastMs = nowMs;
if (cue.ladder) {
if (nowMs - st.lastPlayMs <= cue.ladder.windowMs) {
st.ladderStep = st.ladderStep < LADDER_MAX_STEPS ? st.ladderStep + 1 : LADDER_MAX_STEPS;
} else {
st.ladderStep = 0;
}
if (st.ladderStep > 0) pitch *= Math.pow(2, st.ladderStep * cue.ladder.semitones / 12);
}
st.lastPlayMs = nowMs;

const e = this._queue[(this._qHead + this._qCount) % QUEUE_CAPACITY];
this._qCount++;
e.name = name;
e.st = st;
e.volume = volume;
e.pitch = pitch;
e.hasPos = hasPos;
e.x = px;
e.z = pz;
e.detune = detune;
e.count = count;
e.value = value;
e.delayMs = delayMs > 0 ? delayMs : 0;
e.stretch = stretch;
e.stack = 0;
if (cue.stackDb) {
st.pendingEntry = e;
st.liveStack = 0;
}
}


_stack(st, stackDb) {
const maxStack = stackDb.per > 0 ? Math.floor(stackDb.cap / stackDb.per) : 0;
const pending = st.pendingEntry;
if (pending !== null) {
if (pending.stack < maxStack) pending.stack++;
return;
}
const g = st.liveGain;
const ac = this._ac;
if (g === null || ac === null || st.liveStack >= maxStack) return;
st.liveStack++;
try {
glideParam(g.gain, st.liveGainBase * dbToGain(Math.min(stackDb.cap, st.liveStack * stackDb.per)), ac.currentTime, PARAM_SMOOTH_S * 0.25);
} catch (_) { }
}


_admitKey(key, nowMs, windowMs) {
const ids = this._keyIds, ms = this._keyMs, used = this._keyUsed;
let oldest = 0;
let oldestMs = Infinity;
for (let i = 0; i < KEY_SLOTS; i++) {
if (used[i] === 1 && ids[i] === key) {
if (nowMs - ms[i] < windowMs) return false;
ms[i] = nowMs;
return true;
}
const t = used[i] === 1 ? ms[i] : -Infinity;
if (t < oldestMs) { oldestMs = t; oldest = i; }
}
used[oldest] = 1;
ids[oldest] = key;
ms[oldest] = nowMs;
return true;
}

_nowMs() {
const t = this._ctx.time;
return t && typeof t.now === 'number' ? t.now : hostNowMs();
}

_rnd() {
if (this._warming || this._rendering) return this._rand();
const r = this._ctx.rngFx;
return r && typeof r.next === 'function' ? r.next() : this._rand();
}

_dropped() {
const d = this._ctx.debug;
if (d && d.dropped) d.dropped.audio = (d.dropped.audio | 0) + 1;
}

_clearQueue() {
const q = this._queue;
if (q) {
for (let i = 0; i < this._qCount; i++) {
const e = q[(this._qHead + i) % QUEUE_CAPACITY];
if (e.st !== null && e.st.pendingEntry === e) e.st.pendingEntry = null;
e.st = null;
}
}
this._qHead = 0;
this._qCount = 0;
const d = this._deferred;
if (d) {
for (let i = 0; i < this._deferCount; i++) {
const e = d[i];
if (e.st !== null && e.st.pendingEntry === e) e.st.pendingEntry = null;
e.st = null;
}
}
this._deferCount = 0;
}








update(unscaledDt) {
const ac = this._ac;
if (ac === null || unscaledDt < 0) return;
if (ac.state !== 'running') {
if (this._qCount > 0) this._clearQueue();
return;
}

if (!this._unlockedEmitted && !this._hiddenSuspend) this._checkRunning();
const now = ac.currentTime;
const t0 = now + START_LATENCY_S;
let started = 0;
const q = this._queue;
while (this._qCount > 0 && started < STARTS_PER_UPDATE) {
const e = q[this._qHead];
this._qHead = (this._qHead + 1) % QUEUE_CAPACITY;
this._qCount--;
const st = e.st;
e.st = null;
if (st === null) continue;
const delayS = e.delayMs / 1000;


if (delayS >= DEFER_MIN_S && this._deferCount < DEFER_CAPACITY) {
const d = this._deferred[this._deferCount++];
copyEntry(d, e);
d.st = st;
d.at = t0 + delayS;
if (st.pendingEntry === e) st.pendingEntry = d;
continue;
}
if (st.pendingEntry === e) st.pendingEntry = null;
this._startCue(e, st, t0 + delayS);
started++;
}
if (this._deferCount > 0) this._startDeferred(now, t0);
this._pollTicktock();
this._sweepVoices(now);
const st = this._ctx.state, live = !!st && st.is('playing'), ms = this._nowMs();
for (let i = 0; i < LOOP_MAX; i++) {
const L = this._loops[i];
if (L.id === '') continue;
if (!live) { L.next = 0; continue; }
if (ms < L.next) continue;
L.next = ms + L.every;
resetOpts().volume = L.gain;
this.play(L.id, OPTS);
}
}


_onLoop(p) {
const id = p && typeof p.id === 'string' ? p.id : '';
const st = this._cueStates ? this._cueStates[id] : undefined;
if (st === undefined) { warnOnce('audio.loop.' + id, 'audio:loop: unknown cue ' + id); return; }
let L = null;
for (let i = 0; i < LOOP_MAX; i++) { const r = this._loops[i]; if (r.id === id || (L === null && r.id === '')) L = r; }
if (L === null) return;
if (p.on === false) { if (L.id === id) L.id = ''; return; }
if (L.id !== id) {
const c = st.recipe;
let ms = 0;
for (let i = 0; i < c.layers.length; i++) ms = Math.max(ms, (c.layers[i].delayMs || 0) + c.layers[i].ms);
L.id = id; L.every = c.repeatMs > 0 ? c.repeatMs : ms; L.next = 0;
}
L.gain = p.gain >= 0 ? p.gain : 1;
}

_stopLoops() {
for (let i = 0; i < LOOP_MAX; i++) this._loops[i].id = '';
}


loopActive(id) {
for (let i = 0; i < LOOP_MAX; i++) if (this._loops[i].id === id) return true;
return false;
}


_startDeferred(now, t0) {
const d = this._deferred;
let i = 0;
while (i < this._deferCount) {
const e = d[i];
if (e.at - now > DEFER_LEAD_S) { i++; continue; }
const st = e.st;

const last = --this._deferCount;
if (st !== null) {
if (st.pendingEntry === e) st.pendingEntry = null;
this._startCue(e, st, e.at > t0 ? e.at : t0);
}
e.st = null;
if (i !== last) {
const m = d[last];
copyEntry(e, m);
if (m.st !== null && m.st.pendingEntry === m) m.st.pendingEntry = e;
m.st = null;
}
}
}



_pollTicktock() {
const ctx = this._ctx;
const state = ctx.state;
const w = ctx.weapons;
if (!state || !w || !state.is('playing')) { this._tickSlot = -1; return; }
let left = Infinity;
const wt = w.weaponTimeLeft;
if (wt > 0 && wt < left) left = wt;
const gear = w.gear;
if (gear) {
const c = gear[CHIP_ID];
if (c > 0 && c < left) left = c;
const b = gear[BOOSTER_ID];
if (b > 0 && b < left) left = b;
}
if (left > 0 && left <= TICK_WINDOW_S) {
const slot = Math.ceil(left / TICK_PERIOD_S);
if (slot !== this._tickSlot) {
this._tickSlot = slot;
this.play('ticktock', resetOpts());
}
} else {
this._tickSlot = -1;
}
}






_startCue(e, st, t0) {
const ac = this._ac;
const cue = st.recipe;
const v = this._allocVoice();
if (v === null) { this._dropped(); return null; }


let gain = e.volume;
const cdb = cue.countDb;
if (cdb && e.count > 0 && cdb.per > 0) gain *= dbToGain(Math.min(cdb.cap, Math.floor(e.count / cdb.per) * cdb.db));
const sdb = cue.stackDb;
if (sdb && e.stack > 0) gain *= dbToGain(Math.min(sdb.cap, e.stack * sdb.per));
let pan = 0;
if (e.hasPos) {
pan = clamp(e.x * MUSIC.pan.perX, -MUSIC.pan.maxPan, MUSIC.pan.maxPan);

if (cue.noAtten !== true) gain *= dbToGain(MUSIC.pan.attenDbAt40m * Math.min(ATTEN_MAX_RATIO, Math.abs(e.z) / ATTEN_REF_M));
}
const warm = this._warming;

let cueGain = null;
try {
cueGain = ac.createGain();
cueGain.gain.setValueAtTime(gain, t0);
v.nodes[v.nodeCount++] = cueGain;
const bus = this._rendering ? this._renderDest : warm ? this._warmSink : cue.bus === 'gun' ? this._gunBus : cue.bus === 'reward' ? this._rewardBus : this._sfxBus;


if (e.hasPos && this._hasPanner) {
const p = ac.createStereoPanner();
p.pan.setValueAtTime(pan, t0);
v.nodes[v.nodeCount++] = p;
cueGain.connect(p);
p.connect(bus);
} else {
cueGain.connect(bus);
}
} catch (_) {
this._releaseVoice(v);
return null;
}
v.cueGain = cueGain;
v.cueState = st;
v.kind = VOICE_CUE;
v.startTime = t0;

const fixed = cue.noTimeScale === true;
v.fixedRate = fixed;




let end = -1;
if (st.pre !== null && !warm && !this._rendering && (fixed || this._rate === 1)) end = this._startPre(v, st, e, t0, cueGain);
if (end < 0) end = this._startLayers(v, cue, e, t0, cueGain, fixed);
v.endTime = end;


if (sdb && !warm && !this._rendering) {
st.liveGain = cueGain;
st.liveGainBase = gain;
st.liveStack = 0;
}
return v;
}


_startLayers(v, cue, e, t0, cueGain, fixed) {
const ac = this._ac;

let pitch = e.pitch;
if (cue.rateJitter) pitch *= 1 + cue.rateJitter * (this._rnd() * 2 - 1);


let fRule = 0;
const pr = cue.pitchRule;
if (pr) fRule = clamp(pr.base + pr.perUnit * e.value, pr.min, pr.max);


let n = 1;
const vc = cue.voices;
if (vc) n = Math.min(vc.max, Math.max(1, Math.ceil(e.count / vc.perN)));


const spread = n > 1 && this._hasPanner && typeof vc.spread === 'number' ? vc.spread : 0;


const vGain = n > 1 ? (spread > 0 ? PAN_LAW_COMP : 1) / Math.pow(n, typeof vc.gainExp === 'number' ? vc.gainExp : 0.35) : 1;

let end = t0;
const layers = cue.layers;
const stretch = e.stretch;
for (let k = 0; k < n; k++) {
let mul = 1;
let dt = 0;
let dest = cueGain;
if (n > 1) {
mul = 1 + vc.detune * ((2 * k) / (n - 1) - 1) + vc.detune * 0.25 * (this._rnd() * 2 - 1);
if (k > 0) dt = this._rnd() * CHORUS_SPREAD_MS / 1000;
if (spread > 0) {


const slot = (k & 1) === 0 ? k >> 1 : n - 1 - (k >> 1);
try {
const vp = ac.createStereoPanner();
vp.pan.setValueAtTime(spread * ((2 * slot) / (n - 1) - 1), t0);
vp.connect(cueGain);
v.nodes[v.nodeCount++] = vp;
dest = vp;
} catch (_) { dest = cueGain; }
}
}
for (let i = 0; i < layers.length; i++) {
const L = layers[i];

const lt = t0 + dt + Math.max(0, (L.delayMs ? L.delayMs * stretch / 1000 : 0) - this._layerShiftS);
const le = this._startLayer(v, L, lt, pitch * mul, fRule, e.detune, vGain, stretch, dest, fixed);
if (le > end) end = le;
}
}
return end;
}






_startPre(v, st, e, t0, dest) {
const P = st.pre;
let a = -1, ratio = 1;
for (let k = 0; k < P.atN; k++) {
if (Math.abs(e.stretch - P.stretch[k]) > 1e-6) continue;
const r = e.pitch / P.pitch[k];
if (r >= 1 - PRE_PITCH_TOL && r <= 1 + PRE_PITCH_TOL) { a = k; ratio = r; break; }
}
if (a < 0) return -1;
if (e.detune !== 0) ratio *= Math.pow(2, e.detune / 1200);
let n = 1;
const vc = st.recipe.voices;
if (vc) n = Math.min(vc.max, Math.max(1, Math.ceil(e.count / vc.perN)));
if (n > P.nMax) n = P.nMax;
const nv = P.varN[n - 1];
const variant = nv > 1 ? Math.min(nv - 1, (this._rnd() * nv) | 0) : 0;
const buf = P.bufs[(a * P.nMax + n - 1) * P.variants + variant];
if (buf === null) return -1;
const start = t0 + P.lead[a];
const rate = v.fixedRate ? 1 : this._rate;
let s = null;
try {
s = this._ac.createBufferSource();
s.buffer = buf;
s.playbackRate.setValueAtTime(ratio * rate, start);
s.connect(dest);
s.start(start);
} catch (_) {
if (s !== null) { try { s.disconnect(); } catch (__) { } }
return -1;
}
v.nodes[v.nodeCount++] = s;
if (v.srcCount < v.srcs.length) {
v.srcs[v.srcCount] = s; v.srcBuf[v.srcCount] = 1; v.srcBase[v.srcCount] = ratio; v.srcStart[v.srcCount] = start; v.srcCount++;
}
return start + buf.duration / (ratio * rate) + 0.02;
}





_startLayer(v, L, t, pitch, fRule, detuneCents, vGain, stretch, dest, fixed) {
const ac = this._ac;
const dur = Math.max(0.005, (L.ms * stretch) / 1000);
const rate = fixed ? 1 : this._rate;
const rateCents = fixed ? 0 : this._rateCents;
const isBuf = L.src === 'noise' || L.src === 'brown' || L.src === 'band';
let src = null;
try {
if (isBuf) {
const buf = this._buffers[L.src];
const s = ac.createBufferSource();
src = s;
s.buffer = buf;
s.loop = true;
const base = pitch * Math.pow(2, ((L.detune || 0) + detuneCents) / 1200);
s.playbackRate.setValueAtTime(base * rate, t);
v.nodes[v.nodeCount++] = s;
if (v.srcCount < v.srcs.length) {
v.srcs[v.srcCount] = s; v.srcBuf[v.srcCount] = 1; v.srcBase[v.srcCount] = base; v.srcStart[v.srcCount] = t; v.srcCount++;
}
this._chain(v, L, t, dur, s, dest, vGain);
const offset = this._rnd() * buf.duration * 0.9;
if (!this._warming) {
s.start(t, offset);
s.stop(t + dur + 0.01);
}
} else {
const o = ac.createOscillator();
src = o;
o.type = L.src;
const f0 = fRule > 0 ? fRule : L.f;
o.frequency.setValueAtTime(Math.max(MIN_HZ, f0 * pitch), t);
if (L.fEnd) {
const fe = fRule > 0 ? L.fEnd * (fRule / L.f) : L.fEnd;
const rampS = L.fMs ? (L.fMs * stretch) / 1000 : dur;
o.frequency.exponentialRampToValueAtTime(Math.max(MIN_HZ, fe * pitch), t + rampS);
}
const base = (L.detune || 0) + detuneCents;
o.detune.setValueAtTime(base + rateCents, t);
v.nodes[v.nodeCount++] = o;
if (v.srcCount < v.srcs.length) {
v.srcs[v.srcCount] = o; v.srcBuf[v.srcCount] = 0; v.srcBase[v.srcCount] = base; v.srcStart[v.srcCount] = t; v.srcCount++;
}
this._chain(v, L, t, dur, o, dest, vGain);
if (!this._warming) {
o.start(t);
o.stop(t + dur + 0.01);
}
}
} catch (_) {
if (src) { try { src.disconnect(); } catch (__) { } }
return t;
}
return t + dur + 0.02;
}


_chain(v, L, t, dur, src, dest, vGain) {
const ac = this._ac;
let node = src;
if (L.shaper && this._curves) {
const rendering = this._rendering;
const ws = rendering ? this._newShaper(L.shaper) : this._takeShaper(L.shaper);
if (ws !== null) {
if (!rendering) v.nodeDrive[v.nodeCount] = L.shaper;
v.nodes[v.nodeCount++] = ws;
node.connect(ws);
node = ws;
}
}
const F = L.filter;
if (F) {
const bq = ac.createBiquadFilter();
bq.type = F.type;
bq.frequency.setValueAtTime(F.f, t);
if (F.fEnd) bq.frequency.exponentialRampToValueAtTime(Math.max(MIN_HZ, F.fEnd), t + dur);
bq.Q.setValueAtTime(F.q !== undefined ? F.q : 1, t);
v.nodes[v.nodeCount++] = bq;
node.connect(bq);
node = bq;
}

const env = ac.createGain();
v.nodes[v.nodeCount++] = env;
const peak = (L.gain !== undefined ? L.gain : 1) * vGain;
const stretch = dur / Math.max(0.005, L.ms / 1000);
const atkMs = L.attack !== undefined ? L.attack : DEFAULT_ATTACK_MS;
const attack = Math.min(dur * 0.9, Math.max(0.0005, (atkMs * stretch) / 1000));
const decMs = L.decay !== undefined ? L.decay : atkMs;
const decayAt = Math.min(dur * 0.95, Math.max(attack, (decMs * stretch) / 1000));
const g = env.gain;
g.setValueAtTime(0, t);
g.linearRampToValueAtTime(peak, t + attack);
if (decayAt > attack) g.setValueAtTime(peak, t + decayAt);
g.exponentialRampToValueAtTime(Math.max(peak * ENV_FLOOR, 1e-6), t + dur);
g.setValueAtTime(0, t + dur + 0.005);
node.connect(env);
env.connect(dest);
}





_allocVoice() {
const voices = this._voices;
const n = voices.length;
for (let pass = 0; pass < 2; pass++) {
for (let i = 0; i < n; i++) {
const idx = (this._voiceCursor + i) % n;
const v = voices[idx];
if (!v.active) {
this._voiceCursor = (idx + 1) % n;
v.active = true;
v.endTime = Infinity;
v.startTime = 0;
v.kind = VOICE_CUE;
v.fixedRate = false;
v.env = null;
v.nodeCount = 0;
v.srcCount = 0;
v.cueGain = null;
v.cueState = null;
return v;
}
}

if (pass === 0 && this._ac) this._sweepVoices(this._ac.currentTime);
}
return null;
}

_sweepVoices(now) {
const voices = this._voices;
if (!voices) return;
for (let i = 0; i < voices.length; i++) {
const v = voices[i];
if (v.active && v.endTime + RELEASE_MARGIN_S < now) this._releaseVoice(v);
}
}



_takeShaper(d) {
const pool = this._shaperPools ? this._shaperPools.get(d) : undefined;
if (pool !== undefined && pool.n > 0) {
const ws = pool.nodes[--pool.n];
pool.nodes[pool.n] = null;
return ws;
}
return this._newShaper(d);
}


_newShaper(d) {
const curve = this._curves.get(d);
if (!curve) return null;
const ws = this._ac.createWaveShaper();
ws.curve = curve;
ws.oversample = '2x';
return ws;
}


_giveShaper(d, ws) {
const pool = this._shaperPools ? this._shaperPools.get(d) : undefined;
if (pool !== undefined && pool.n < SHAPER_POOL_MAX) pool.nodes[pool.n++] = ws;
}



_releaseVoice(v) {
const nodes = v.nodes;
const drive = v.nodeDrive;
for (let i = 0; i < v.nodeCount; i++) {
const node = nodes[i];
if (node !== null) {
try { node.disconnect(); } catch (_) { }
if (drive[i] > 0) this._giveShaper(drive[i], node);
}
drive[i] = 0;
nodes[i] = null;
}
const srcs = v.srcs;
for (let i = 0; i < v.srcCount; i++) srcs[i] = null;
const st = v.cueState;
if (st !== null && st.liveGain === v.cueGain) st.liveGain = null;
v.nodeCount = 0;
v.srcCount = 0;
v.cueGain = null;
v.cueState = null;
v.env = null;
v.fixedRate = false;
v.active = false;
}







setMusic(mode) {
this._requestMusic(mode, false);
}



_requestMusic(mode, restart) {
if (MUSIC.modes[mode] === undefined) {
warnOnce('audio.music.' + mode, 'unknown music mode ' + mode);
return;
}
this._pendingStopT = 0;
if (mode !== 'none') this._releaseStuckDuck();
this._wantMode = mode;
if (restart && mode !== 'none') this._restartReq = true;
this._schedulerTick();
}


_releaseStuckDuck() {
if (!this._duckStuck) return;
this._duckStuck = false;
const ac = this._ac;
if (!ac || !this._duckTr) return;
try { glideParam(this._duckTr.gain, 1, ac.currentTime, PARAM_SMOOTH_S); } catch (_) { }
}


_dipGain(node, db, seconds) {
const ac = this._ac;
if (!ac || !node || ac.state !== 'running') return;
try {
const now = ac.currentTime;
const p = node.gain;
holdParam(p, now);
p.setTargetAtTime(dbToGain(db), now, DUCK_ATTACK_S);
p.setTargetAtTime(1, now + seconds, DUCK_RELEASE_S);
} catch (_) { }
}


_duckGun() {
const d = MUSIC.duck.gunOnReward;
this._dipGain(this._gunDuck, d[0], d[1]);
}



_duckBed() {
const d = MUSIC.duck.bedOnReward;
this._dipGain(this._bedDuck, d[0], d[1]);
}



_duckBossDeath() {
const d = MUSIC.duck.bossDead;
const ac = this._ac;
if (!ac || !this._duckTr || ac.state !== 'running') return;
try {
const now = ac.currentTime;
const p = this._duckTr.gain;
holdParam(p, now);
p.setTargetAtTime(dbToGain(d[0]), now, DUCK_ATTACK_S);
this._duckStuck = true;
this._pendingStopT = now + d[1];
} catch (_) { }
}



duck(db, seconds) {
const d = num(db, 0);
const s = num(seconds, 0);
const ac = this._ac;
if (s <= 0) {
this._holdDb = d;
if (d === 0) { this._duckStuck = false; this._pendingStopT = 0; }
if (!ac || !this._duckHold) return;
try {
const now = ac.currentTime;
glideParam(this._duckHold.gain, dbToGain(d), now, PARAM_SMOOTH_S);
if (d === 0) glideParam(this._duckTr.gain, 1, now, PARAM_SMOOTH_S);
} catch (_) { }
return;
}
this._duckStuck = false;
this._dipGain(this._duckTr, d, s);
}


setVolumes(v) {
if (!v) return;
this._applyVolumes(v.sound, v.music);
}

_applyVolumes(sound, music) {
if (typeof sound === 'number' && sound === sound) this._sound = clamp(sound, 0, 100);
if (typeof music === 'number' && music === music) this._music = clamp(music, 0, 100);
const ac = this._ac;
if (!ac || !this._sfxBus) return;
try {
const now = ac.currentTime;
const s = faderGain(this._sound);
glideParam(this._sfxBus.gain, dbToGain(MUSIC.buses.sfx) * s, now, PARAM_SMOOTH_S);
glideParam(this._gunBus.gain, dbToGain(MUSIC.buses.gun) * s, now, PARAM_SMOOTH_S);
glideParam(this._rewardBus.gain, dbToGain(MUSIC.buses.reward) * rewardFaderGain(this._sound, this._music, !this._nomusic), now, PARAM_SMOOTH_S);
glideParam(this._musicBus.gain, dbToGain(MUSIC.buses.music) * faderGain(this._music), now, PARAM_SMOOTH_S);
} catch (_) { }
if (this._sound <= 0) this._clearQueue();
this._schedulerTick();
}


setMuted(m) {
this._muted = !!m;
if (this._muted) this._clearQueue();
const ac = this._ac;
if (!ac || !this._master) return;
try { glideParam(this._master.gain, this._muted ? 0 : 1, ac.currentTime, PARAM_SMOOTH_S); } catch (_) { }
}







setTimeScale(s) {
const scale = clamp(num(s, 1), 0, 1);
this._timeScale = scale;
const r = scale >= 1 ? 1 : MUSIC.rate.base + MUSIC.rate.perScale * scale;
this._rate = r;
this._rateCents = r === 1 ? 0 : 1200 * Math.log2(r);
const ac = this._ac;
const voices = this._voices;
if (!ac || !voices) return;
const now = ac.currentTime;
const cents = this._rateCents;
for (let i = 0; i < voices.length; i++) {
const v = voices[i];
if (!v.active || v.fixedRate) continue;
for (let k = 0; k < v.srcCount; k++) {
const node = v.srcs[k];
if (node === null) continue;
try {
const buf = v.srcBuf[k] === 1;
const p = buf ? node.playbackRate : node.detune;
const value = buf ? v.srcBase[k] * r : v.srcBase[k] + cents;
const start = v.srcStart[k];
if (start > now) {
p.cancelScheduledValues(start);
p.setValueAtTime(value, start);
} else {
glideParam(p, value, now, PARAM_SMOOTH_S);
}
} catch (_) { }
}
}
}





_effectiveMode() {
if (this._nomusic || this._music <= 0) return 'none';
return this._wantMode;
}

_schedulerTick() {
const ac = this._ac;
if (ac === null || ac.state !== 'running' || this._musicFade === null) return;
const now = ac.currentTime;

if (this._pendingStopT > 0 && now >= this._pendingStopT) {
this._pendingStopT = 0;
this._wantMode = 'none';
}
const want = this._effectiveMode();

if (!this._musicOn) {
if (want === 'none') return;

this._musicOn = true;
this._fadingOut = false;
this._restartReq = false;
this._releaseStuckDuck();
this._releaseOldMusic();
this._activeMode = want;
this._step = 0;
this._nextT = now + MUSIC_START_S;
try {
const p = this._musicFade.gain;
holdParam(p, now);
p.setValueAtTime(0, now);
p.linearRampToValueAtTime(1, now + FADE_S);
} catch (_) { }
this._applyDrone(this._nextT);
} else if (want === 'none') {
if (!this._fadingOut) {
this._fadingOut = true;
this._stopAt = now + FADE_S;
try {
const p = this._musicFade.gain;
holdParam(p, now);
p.linearRampToValueAtTime(0, this._stopAt);
} catch (_) { }
}
} else if (this._fadingOut) {

this._fadingOut = false;
try {
const p = this._musicFade.gain;
holdParam(p, now);
p.linearRampToValueAtTime(1, now + FADE_S);
} catch (_) { }
}

if (this._fadingOut && now >= this._stopAt) {
this._musicOn = false;
this._fadingOut = false;
this._restartReq = false;
this._stopDrone(now);
return;
}


if (this._restartReq) {
this._restartReq = false;
if (!this._fadingOut && want !== 'none') this._restartLoop(now, want);
}


if (this._nextT < now - SCHEDULER_CATCH_UP_S) this._nextT = now + START_LATENCY_S;

const horizon = now + MUSIC.lookaheadMs / 1000;
let guard = 0;
while (this._nextT < horizon && guard < SCHEDULER_MAX_STEPS) {
if (this._step % BEAT_STEPS === 0 && want !== 'none' && want !== this._activeMode) {
this._activeMode = want;
this._applyDrone(this._nextT);
}
this._scheduleStep(this._step, this._nextT);
this._nextT += STEP_S / this._rate;
this._step = (this._step + 1) % LOOP_STEPS;
guard++;
}
this._sweepVoices(now);
}



_restartLoop(now, want) {
const voices = this._voices;
const fadeEnd = now + CROSSFADE_S;
for (let i = 0; i < voices.length; i++) {
const v = voices[i];
if (!v.active || v.kind !== VOICE_MUSIC) continue;
if (v.startTime > now + START_LATENCY_S) { this._releaseVoice(v); continue; }
const env = v.env;
if (env === null || v.endTime <= fadeEnd) continue;
try {
holdParam(env.gain, now);
env.gain.linearRampToValueAtTime(0, fadeEnd);
} catch (_) { }
v.endTime = fadeEnd;
}
this._activeMode = want;
this._step = 0;
this._nextT = now + MUSIC_START_S;
this._applyDrone(this._nextT);
}




_releaseOldMusic() {
const voices = this._voices;
if (!voices) return;
for (let i = 0; i < voices.length; i++) {
const v = voices[i];
if (v.active && (v.kind === VOICE_MUSIC || (v.kind === VOICE_DRONE && v !== this._droneVoice))) this._releaseVoice(v);
}
}


_scheduleStep(step, t) {
if (this._muted) return;
const mode = MUSIC.modes[this._activeMode];
if (!mode) return;
const bar = (step / STEPS_PER_BAR) | 0;
const s = step % STEPS_PER_BAR;
const stepDur = STEP_S / this._rate;
const P = MUSIC.patterns;
const I = MUSIC.instruments;

if (mode.drums) {
const set = mode.drums;
const bm = P.barMap[set];
const variant = bm ? bm[bar] | 0 : 0;
const kick = P.kick[set], snare = P.snare[set], hat = P.hat[set];
if (kick) {
const vel = kick[Math.min(variant, kick.length - 1)][s];
if (vel > 0) {
this._musicNote(I.kick, I.kick.f, t, 0, vel, 1, 0);
if (I.kick.click) this._musicNote(I.kick.click, 0, t, 0, vel, 1, 0);
}
}
if (snare) {
const vel = snare[Math.min(variant, snare.length - 1)][s];
if (vel > 0) {
this._musicNote(I.snare, 0, t, 0, vel, 1, 0);
if (I.snare.tone) this._musicNote(I.snare.tone, I.snare.tone.f, t, 0, vel, 1, 0);
}
}
if (hat) {
const vel = hat[Math.min(variant, hat.length - 1)][s];
if (vel > 0) this._musicNote(I.hat, 0, t, 0, vel, 1, 0);
}
}

if (mode.bass) {
const steps = P.bass.steps;
const pat = steps[Math.min(P.bass.barMap[bar] | 0, steps.length - 1)];
const deg = pat[s];
if (deg > 0) {
const semis = DEGREE_SEMITONES[deg] || 0;
const note = MUSIC.bassRoots[bar] + semis + (mode.bassOctave || 0);
this._musicNote(I.bass, midiHz(note), t, (I.bass.gateSteps || 1) * stepDur, 1, 1, 0);
}
}

if (mode.lead) {
const lead = P.lead;
const g = (bar / 2) | 0;
const phrase = lead.steps[Math.min(lead.groupMap[g % lead.groupMap.length] | 0, lead.steps.length - 1)];
const note = phrase[(bar % 2) * STEPS_PER_BAR + s];
if (note > 0) this._musicNote(I.lead, midiHz(note), t, lead.gateSteps * stepDur, 1, 1, 0);
}


if (mode.brass && s === 0 && BRASS) {
const swell = this._swellNext;
this._swellNext = false;
const inst = swell ? BRASS_SWELL : BRASS;
const root = MUSIC.chords[bar][0] + BRASS.octave;
const nv = BRASS.voices || 1;
const gm = mode.brass * (swell ? BRASS.swell : 1) / nv;
for (let c = 0; c < 2; c++) {
const fq = midiHz(c === 0 ? root : root + 7);
for (let k = 0; k < nv; k++) this._musicNote(inst, fq, t, STEPS_PER_BAR * stepDur, 1, gm, nv > 1 ? BRASS.detuneCents * ((2 * k) / (nv - 1) - 1) : 0);
}
}



if (mode.pad && s === 0 && !(this._padBufs !== null && this._padChord(this._padBufs[bar], t, mode.pad))) {
const chord = MUSIC.chords[bar];
const pad = I.pad;
const nv = pad.voices || 1;
const gm = mode.pad / nv;
for (let c = 0; c < chord.length; c++) {
const f = midiHz(chord[c]);
for (let k = 0; k < nv; k++) {
const det = nv > 1 ? pad.detuneCents * ((2 * k) / (nv - 1) - 1) : 0;
this._musicNote(pad, f, t, STEPS_PER_BAR * stepDur, 1, gm, det);
}
}
}
}





_musicNote(inst, freq, t, holdS, vel, gainMul, detuneCents) {
const ac = this._ac;
const v = this._allocVoice();
if (v === null) { this._dropped(); return null; }
v.kind = VOICE_MUSIC;
v.startTime = t;
try {
const isBuf = inst.src === 'noise' || inst.src === 'brown' || inst.src === 'band';
let src;
if (isBuf) {
const s = ac.createBufferSource();
const buf = this._buffers[inst.src];
s.buffer = buf;
s.loop = true;
s.playbackRate.setValueAtTime(this._rate, t);
v.srcs[v.srcCount] = s; v.srcBuf[v.srcCount] = 1; v.srcBase[v.srcCount] = 1; v.srcStart[v.srcCount] = t; v.srcCount++;
src = s;
} else {
const o = ac.createOscillator();
o.type = inst.src;
if (inst.fStart) {
o.frequency.setValueAtTime(inst.fStart, t);
o.frequency.exponentialRampToValueAtTime(Math.max(MIN_HZ, freq), t + (inst.pitchMs || 1) / 1000);
} else {
o.frequency.setValueAtTime(Math.max(MIN_HZ, freq), t);
}
o.detune.setValueAtTime(detuneCents + this._rateCents, t);
v.srcs[v.srcCount] = o; v.srcBuf[v.srcCount] = 0; v.srcBase[v.srcCount] = detuneCents; v.srcStart[v.srcCount] = t; v.srcCount++;
src = o;
}
v.nodes[v.nodeCount++] = src;
let node = src;
const F = inst.filter;
if (F) {
const bq = ac.createBiquadFilter();
bq.type = F.type;
bq.frequency.setValueAtTime(F.f, t);
bq.Q.setValueAtTime(F.q !== undefined ? F.q : 1, t);
node.connect(bq);
node = bq;
v.nodes[v.nodeCount++] = bq;
}
const env = ac.createGain();
const g = env.gain;
const peak = (inst.gain !== undefined ? inst.gain : 1) * vel * gainMul;
let end;
if (inst.ms) {
const dur = inst.ms / 1000;
const atk = Math.min(dur * 0.5, (inst.attack !== undefined ? inst.attack : DEFAULT_ATTACK_MS) / 1000);
g.setValueAtTime(0, t);
g.linearRampToValueAtTime(peak, t + atk);
g.exponentialRampToValueAtTime(Math.max(peak * ENV_FLOOR, 1e-6), t + dur);
g.setValueAtTime(0, t + dur + 0.005);
end = t + dur;
} else {
const atk = Math.max(0.001, (inst.attackMs || DEFAULT_ATTACK_MS) / 1000);
const rel = Math.max(0.005, (inst.releaseMs || DEFAULT_ATTACK_MS) / 1000);
const hold = Math.max(holdS, atk);
g.setValueAtTime(0, t);
g.linearRampToValueAtTime(peak, t + atk);
g.setValueAtTime(peak, t + hold);
g.exponentialRampToValueAtTime(Math.max(peak * ENV_FLOOR, 1e-6), t + hold + rel);
g.setValueAtTime(0, t + hold + rel + 0.005);
end = t + hold + rel;
}
node.connect(env);
env.connect(this._musicBus);
v.nodes[v.nodeCount++] = env;
v.env = env;
if (isBuf) src.start(t, this._rnd() * src.buffer.duration * 0.9);
else src.start(t);
src.stop(end + 0.01);
v.endTime = end + 0.02;
} catch (_) {
this._releaseVoice(v);
return null;
}
return v;
}






_padChord(buf, t, gain) {
if (buf === null || buf === undefined) return false;
const ac = this._ac;
const v = this._allocVoice();
if (v === null) { this._dropped(); return true; }
v.kind = VOICE_MUSIC;
v.startTime = t;
try {
const s = ac.createBufferSource();
s.buffer = buf;
s.playbackRate.setValueAtTime(this._rate, t);
v.nodes[v.nodeCount++] = s;
v.srcs[v.srcCount] = s; v.srcBuf[v.srcCount] = 1; v.srcBase[v.srcCount] = 1; v.srcStart[v.srcCount] = t; v.srcCount++;
const env = ac.createGain();
env.gain.setValueAtTime(gain, t);
v.nodes[v.nodeCount++] = env;
s.connect(env);
env.connect(this._musicBus);
v.env = env;
s.start(t);
v.endTime = t + buf.duration / this._rate + 0.02;
} catch (_) {
this._releaseVoice(v);
return false;
}
return true;
}


_applyDrone(t) {
const mode = MUSIC.modes[this._activeMode];
const want = !!(mode && mode.drone);
if (want && this._droneVoice === null) this._startDrone(t);
else if (!want && this._droneVoice !== null) this._stopDrone(t);
}


_startDrone(t) {
const ac = this._ac;
const inst = MUSIC.instruments.drone;
const v = this._allocVoice();
if (v === null) { this._dropped(); return; }
v.kind = VOICE_DRONE;
v.startTime = t;
try {
const o = ac.createOscillator();
o.type = inst.src;
o.frequency.setValueAtTime(midiHz(inst.note), t);
o.detune.setValueAtTime(this._rateCents, t);
v.srcs[v.srcCount] = o; v.srcBuf[v.srcCount] = 0; v.srcBase[v.srcCount] = 0; v.srcStart[v.srcCount] = t; v.srcCount++;
v.nodes[v.nodeCount++] = o;
let node = o;
if (inst.filter) {
const bq = ac.createBiquadFilter();
bq.type = inst.filter.type;
bq.frequency.setValueAtTime(inst.filter.f, t);
bq.Q.setValueAtTime(inst.filter.q !== undefined ? inst.filter.q : 1, t);
node.connect(bq);
node = bq;
v.nodes[v.nodeCount++] = bq;
}
const g = ac.createGain();
g.gain.setValueAtTime(0, t);
g.gain.linearRampToValueAtTime(inst.gain, t + FADE_S);
node.connect(g);
g.connect(this._musicBus);
v.nodes[v.nodeCount++] = g;
let lfo = null;
let lg = null;
if (inst.lfo) {
lfo = ac.createOscillator();
lfo.type = 'sine';
lfo.frequency.setValueAtTime(inst.lfo.f, t);
lg = ac.createGain();
lg.gain.setValueAtTime(inst.gain * inst.lfo.depth, t);
lfo.connect(lg);
lg.connect(g.gain);
v.nodes[v.nodeCount++] = lfo;
v.nodes[v.nodeCount++] = lg;
lfo.start(t);
}
o.start(t);
v.endTime = Infinity;
this._droneVoice = v;
this._droneGain = g;
this._droneOsc = o;
this._droneLfo = lfo;
this._droneLfoGain = lg;
} catch (_) {
this._releaseVoice(v);
}
}

_stopDrone(t) {
const v = this._droneVoice;
if (v === null) return;
const ac = this._ac;
const at = ac ? Math.max(t, ac.currentTime) : t;
try {
const p = this._droneGain.gain;
holdParam(p, at);
p.linearRampToValueAtTime(0, at + FADE_S);


if (this._droneLfoGain) {
const q = this._droneLfoGain.gain;
holdParam(q, at);
q.linearRampToValueAtTime(0, at + FADE_S);
}
this._droneOsc.stop(at + FADE_S + 0.02);
if (this._droneLfo) this._droneLfo.stop(at + FADE_S + 0.02);
} catch (_) { }
v.endTime = at + FADE_S + 0.05;
this._droneVoice = null;
this._droneGain = null;
this._droneOsc = null;
this._droneLfo = null;
this._droneLfoGain = null;
}

_stopDroneNow() {
const v = this._droneVoice;
if (v === null) return;
try { this._droneOsc.stop(); } catch (_) { }
try { if (this._droneLfo) this._droneLfo.stop(); } catch (_) { }
this._releaseVoice(v);
this._droneVoice = null;
this._droneGain = null;
this._droneOsc = null;
this._droneLfo = null;
this._droneLfoGain = null;
}







_onGateFlip(p) {
resetOpts().volume = this._rewardVolume();
const g = p ? p.gate : null;
this.play('flip', g ? withPos(g.x, g.z) : OPTS);
this._duckGun();
this._duckBed();
}


_onWeaponStart(p) {
const sting = p ? this._stings[p.id] : undefined;
if (!sting) return;
resetOpts().volume = this._rewardVolume();
this.play(sting, OPTS);
this._duckGun();
this._duckBed();
}




_rewardVolume() {
const nowMs = this._nowMs();
const d = MUSIC.duck.rewardStack;
if (!d) return 1;
const stacked = nowMs - this._rewardLastMs < d[1] * 1000;
this._rewardLastMs = nowMs;
return stacked ? dbToGain(d[0]) : 1;
}

_subscribe() {
const events = this._ctx.events;
this._unsubs = [];
if (!events) return;
const unsubs = this._unsubs;
const on = (name, fn) => {
const off = events.on(name, fn);
unsubs.push(typeof off === 'function' ? off : () => events.off(name, fn));
};




on('shot', (p) => {
const o = resetOpts();
const sq = this._ctx.squad;
const c = sq ? num(sq.count, 0) : 0;
o.count = c > 0 ? Math.min(c, FIRE.shooters) : num(p.count, 0);
this.play('shot', withPos(p.x, p.z));
});

on('zombie:hit', (p) => {
if (p.killed) return;
resetOpts();
this.play('thip', withPos(p.x, p.z));
});
on('boss:hit', (p) => {
const o = resetOpts();
o.pitch = BOSS_HIT_PITCH;
this.play('thip', withPos(p.x, p.z));
});

on('zombie:die', (p) => {
if (p.cause === 'cleanup') return;
resetOpts();
this.play('crunch', withPos(p.x, p.z));
});

on('squad:loss', (p) => {
resetOpts();
this.play('ugh', withPos(p.x, p.z));
});

on('squad:count', (p) => {
if (p.reason !== 'medic' || !(p.delta > 0)) return;
this.play('heal', resetOpts());
});

on('zombie:telegraph', (p) => {
if (p.kind === 'ring') { resetOpts(); this.play('roar', withPos(p.x, p.z)); }
else if (p.kind === 'screech') { resetOpts(); this.play('screech', withPos(p.x, p.z)); }
});
on('zombie:bite', (p) => {
if (p.type !== 'brute') return;
resetOpts();
this.play('thud', withPos(p.x, p.z));
});

on('spit:impact', (p) => {
resetOpts();
this.play('splat', withPos(p.x, p.z));
});






on('gate:spawn', (p) => {
const g = p.gate;
if (g) this._gateHits[g.id & GATE_SLOT_MASK] = 0;
});
on('gate:hit', (p) => {
const g = p.gate;
if (!g) return;
const o = resetOpts();
o.keyed = true;
o.key = g.id;
const op = g.op;
if (op === '+' || op === '-') {
o.value = p.value - (op === '-' ? -g.base : g.base);
} else {
const slot = g.id & GATE_SLOT_MASK;
const acc = this._gateHits[slot] + num(p.weight, 0);
this._gateHits[slot] = acc;
o.value = acc;
}
this.play('tick', withPos(p.x, p.z));
});
on('gate:max', (p) => { resetOpts(); const g = p.gate; this.play('max', g ? withPos(g.x, g.z) : OPTS); });
on('gate:flip', (p) => { this._onGateFlip(p); });
on('gate:step', (p) => { resetOpts(); const g = p.gate; this.play('whomp', g ? withPos(g.x, g.z) : OPTS); });



on('gate:pass', (p) => {
const g = p.gate;
if (g) this._gateHits[g.id & GATE_SLOT_MASK] = 0;
const kind = passKind(p.op, num(p.value, 0), !!(g && g.flipped), p.after < p.before);
if (kind === PASS_ITEM) {
resetOpts();
this.play('jingle', OPTS);
} else if (kind === PASS_UP) {
const vol = this._rewardVolume();
resetOpts().volume = vol;
this.play('pass_up', OPTS);
const o = resetOpts();
const gain = p.after - p.before;
o.count = gain > 0 ? gain : 0;
o.volume = vol;
this.play('hup', OPTS);
this._duckBed();
} else if (kind === PASS_DOWN) {
resetOpts();
this.play('pass_down', OPTS);
} else {
const o = resetOpts();
o.volume = dbToGain(PASS_NEUTRAL_DB);
this.play('pass_down', OPTS);
}
this.duck(MUSIC.duck.gate[0], MUSIC.duck.gate[1]);
this._duckGun();
});


on('crate:open', (p) => {
resetOpts();
this.play('pop', withPos(p.x, p.z));
resetOpts();
this.play('jingle', withPos(p.x, p.z));
});
on('coin:pickup', () => {
this.play('coin', resetOpts());
});
on('weapon:start', (p) => { this._onWeaponStart(p); });
on('weapon:fire', (p) => {
const id = p.id;
let cue = null;
if (id === WEAPONS.rocket.id) cue = 'rocket';
else if (id === WEAPONS.railgun.id) cue = 'rail';
else if (id === TROOPS.sniper.id) cue = 'crack';
if (cue === null) return;
resetOpts();
this.play(cue, withPos(p.x, p.z));
});
on('explosion', (p) => {
if (p.kind === 'rocket') return;
resetOpts();
this.play('explosion', withPos(p.x, p.z));
});


on('boss:intro', () => {
const o = resetOpts();
o.pitch = BOSS_INTRO_ROAR_PITCH;
o.volume = BOSS_ROAR_VOLUME;
this.play('roar', o);
});
on('boss:attack', (p) => {
const kind = p.kind;


if (kind === 'slam' || kind === 'stomp' || kind === 'charge' || kind === 'lane' || kind === 'car') {
resetOpts();
this.play('warn', withPos(p.x, p.z));
}
if (kind !== 'slam' && kind !== 'stomp') return;
const o = resetOpts();
o.delayMs = Math.max(0, num(p.delay, 0)) * 1000;
o.pitch = BOSS_STOMP_PITCH;
this.play('thud', withPos(p.x, p.z));
});
on('boss:phase', () => {
this.play('crash', resetOpts());
});
on('boss:dead', () => {
const o = resetOpts();
o.pitch = BOSS_DEATH_ROAR_PITCH;
o.stretch = BOSS_DEATH_ROAR_STRETCH;
o.volume = BOSS_ROAR_VOLUME;
this.play('roar', o);
const f = resetOpts();
f.delayMs = FANFARE_AFTER_ROAR_MS;
this.play('fanfare', f);
this._duckBossDeath();
});


on('level:complete', () => {
this.play('chime3', resetOpts());
this.setMusic('none');
this._stopLoops();
});
on('level:failed', () => {
this.play('drone_down', resetOpts());
this.setMusic('none');
this._stopLoops();
});
on('endless:end', () => {
this.play('drone_down', resetOpts());
this.setMusic('none');
});
on('ui:button', () => { this.play('ui_tap', resetOpts()); });
on('shop:buy', () => { this.play('ui_buy', resetOpts()); });




on('level:start', () => {
this._resetRunState();
this._requestMusic('level', true);
});
on('level:runup', () => { this.setMusic('runup'); });
on('boss:fight', () => { this._requestMusic('boss', true); });

on('music:mode', (p) => {
if (!p) return;
if (p.swell === true) this._swellNext = true;
if (typeof p.mode === 'string') this._requestMusic(p.mode, p.restart === true);
});
on('state:change', (p) => {
if (MENU_STATES[p.to] === true) this._requestMusic('menu', this._wantMode !== 'menu');
});


on('audio:loop', (p) => { this._onLoop(p); });
for (const name of Object.keys(AUDIO_CUES)) {
const evs = AUDIO_CUES[name].on;
if (!evs) continue;
const list = typeof evs === 'string' ? [evs] : evs;
for (let i = 0; i < list.length; i++) {
on(list[i], (p) => { resetOpts(); this.play(name, p && typeof p.x === 'number' ? withPos(p.x, typeof p.z === 'number' ? p.z : 0) : OPTS); });
}
}


on('settings:change', (p) => {
if (p.key !== 'sound' && p.key !== 'music') return;
const val = typeof p.value === 'number' ? p.value : Number(p.value);
if (p.key === 'sound') this._applyVolumes(num(val, this._sound), undefined);
else this._applyVolumes(undefined, num(val, this._music));
});
}
}
