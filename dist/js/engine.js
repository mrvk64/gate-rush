/* Gate Rush 1.7.2 (c) 2026 mrvk64. All rights reserved. */














import { clamp, lerpExp, isIOS, warnOnce } from './util.js';
import { WORLD, SQUAD, QUALITY_TIERS, MUSIC, JUICE, STRINGS } from './data.js';





const STEP = WORLD.step;
const MAX_SUBSTEPS = WORLD.maxSubSteps;
const DT_CLAMP = WORLD.dtClamp;


const DT_CLAMP_MAX = WORLD.dtClampMax;
const DT_FOLLOW = WORLD.dtFollow;
const DT_EMA_RATE = WORLD.dtEmaRate;
const DT_EMA_CAP_MS = WORLD.dtEmaCapMs;
const TIME_SCALE_MIN = WORLD.timeScaleMin;
const STEER_RANGE = WORLD.steerRange;
const STEER = SQUAD.steer;


const KB_LEAD = STEER.maxSpeed / STEER.smoothRate;
const SCALER = QUALITY_TIERS.scaler;
const RS = QUALITY_TIERS.renderScale;
const FILL = QUALITY_TIERS.squadFill;
const TIER_ORDER = QUALITY_TIERS.order;
const PAUSE_FRAME_MS = 1000 / QUALITY_TIERS.pauseFps;


const PAUSE_REDRAW_MAX_MS = 2 * PAUSE_FRAME_MS;


const MENU_STATES = Object.freeze({ complete: true, gameover: true, shop: true, levels: true });
const MENU_LITE_MS = QUALITY_TIERS.menuLiteFrameMs;
const MENU_SETTLE_MS = QUALITY_TIERS.menuSettleMs;
const MENU_SETTLE_MAX_FRAME_MS = QUALITY_TIERS.menuSettleMaxFrameMs;
const SW_AUTO_ONCE = 'quality.swAuto';
const RESTORE_GIVEUP_MS = QUALITY_TIERS.restoreGiveUpMs;
const DIAG = QUALITY_TIERS.diag;
const BUDGET = QUALITY_TIERS.budget;
const DEBUG_HZ = JUICE.ui.debugHz;
const REF_WIDTH_PX = JUICE.ui.refBox[0];
const REF_HEIGHT_PX = JUICE.ui.refBox[1];

const RESIZE_DEBOUNCE_MS = JUICE.ui.resizeDebounceMs;
const HITCH_IGNORE_MS = SCALER.hitchIgnoreMs;
const TARGET_MIN_MS = SCALER.targetMinMs;
const HISTOGRAM_CAP = 240;
const EVENT_DEPTH_MAX = 8;
const RESTORE_WARMUP_TIMEOUT_MS = 8000;


const STEER_UI_SELECTOR = 'button, input, .seg, .card, [data-ui]';

const PREVENT_KEY_CODES = Object.freeze(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyP', 'Escape']);


const FORM_CONTROL_SELECTOR = 'input, select, textarea, button, [contenteditable]';


const TEXT_ENTRY_SELECTOR = 'input:not([type]), input[type="text"], input[type="search"], input[type="number"], input[type="email"], input[type="password"], input[type="tel"], input[type="url"], textarea, select, [contenteditable]:not([contenteditable="false"])';

const GAMEPAD_START_BUTTON = 9;
const GAMEPAD_X_BUTTON = 2;
const AIM = SQUAD.aim;
const TAP_SLOTS = 4;




const BACK_GUARD_STATE = Object.freeze({ gateRush: 'back-guard' });
const BACK_GUARD_RESYNC_MS = 1000;





const BACK_GUARD_FORWARD_MS = 600;

const BACK_HOME_BTN = Object.freeze({ complete: 'btn-complete-home', gameover: 'btn-home', endless: 'btn-endless-home' });

const VALID_STATES = Object.freeze(['boot', 'title', 'levels', 'shop', 'playing', 'paused', 'complete', 'gameover']);


const _statePayload = { from: 'boot', to: 'boot', data: null };
const _resizePayload = { w: 0, h: 0, dpr: 1, portrait: true };
const _qualityPayload = { tier: 'med', params: null, reason: 'init' };
const _scalePayload = { scale: 0.5, reason: 'init', meanInt: 0.5 };
const _emptyPayload = {};
const _errorPayload = { message: '', fatal: false };

function nowMs() {
if (typeof performance !== 'undefined' && performance !== null && typeof performance.now === 'function') return performance.now();
return Date.now();
}

function isBackGuardState(s) {
return s !== null && typeof s === 'object' && s.gateRush === BACK_GUARD_STATE.gateRush;
}

function tierIndex(tier) {
const i = TIER_ORDER.indexOf(tier);
return i < 0 ? 0 : i;
}


function rungIndex(s) {
const L = RS.ladder;
let k = 0;
for (let j = 1; j < L.length; j++) if (Math.abs(L[j] - s) < Math.abs(L[k] - s)) k = j;
return k;
}


function nodeTag(el) {
if (!el || typeof el !== 'object') return '?';
let s = typeof el.tagName === 'string' ? el.tagName.toLowerCase() : String(el.nodeName || 'window');
try {
if (el.id) s += '#' + el.id;
const c = typeof el.getAttribute === 'function' ? el.getAttribute('class') : null;
if (c) s += '.' + c.trim().split(/\s+/).slice(0, 2).join('.');
} catch (_) { }
return s;
}











export class EventBus {
constructor() {

this._lists = new Map();
this.debug = false;

this.onListenerError = null;
this._reported = new Set();
}


on(name, fn) {
if (typeof fn !== 'function') return () => {};
let entry = this._lists.get(name);
if (entry === undefined) {
entry = { fns: [], depth: 0 };
this._lists.set(name, entry);
}
if (entry.depth > 0) {

entry.fns = entry.fns.slice();
}
entry.fns.push(fn);
return () => this.off(name, fn);
}


once(name, fn) {
if (typeof fn !== 'function') return () => {};
const bus = this;
const wrapper = function onceWrapper(payload) {
bus.off(name, wrapper);
fn(payload);
};
return this.on(name, wrapper);
}


off(name, fn) {
const entry = this._lists.get(name);
if (entry === undefined) return;
const i = entry.fns.indexOf(fn);
if (i < 0) return;
if (entry.depth > 0) {

const copy = entry.fns.slice();
copy.splice(i, 1);
entry.fns = copy;
} else {
entry.fns.splice(i, 1);
}
}






emit(name, payload) {
const entry = this._lists.get(name);
if (entry === undefined) return;
const fns = entry.fns;
const n = fns.length;
if (n === 0) return;
if (entry.depth >= EVENT_DEPTH_MAX) {
if (this.debug) throw new Error('EventBus: re-entrant emit depth exceeded for "' + name + '"');
warnOnce('events.depth.' + name, 'EventBus: re-entrant emit depth exceeded for "' + name + '" (dropped)');
return;
}
entry.depth++;
for (let i = 0; i < n; i++) {
try {
fns[i](payload);
} catch (err) {
this._listenerError(name, err);
}
}
entry.depth--;
}


count(name) {
const entry = this._lists.get(name);
return entry === undefined ? 0 : entry.fns.length;
}


clear() {
this._lists.clear();
this._reported.clear();
}

_listenerError(name, err) {
const msg = (err && err.message) ? err.message : String(err);
warnOnce('events.listener.' + name + ':' + msg, 'listener error in "' + name + '": ' + msg);
if (this._reported.has(name)) return;
this._reported.add(name);
if (typeof this.onListenerError === 'function') {
try { this.onListenerError(name, err); } catch (_) { }
}
}
}





function matchRule(gpuString) {
const rules = QUALITY_TIERS.heuristics;
for (let i = 0; i < rules.length; i++) {
const rule = rules[i];
if (rule.re.test(gpuString)) return rule;
}
return null;
}











export function detectTier(gpuString, deviceMemoryGB, configQuality) {
if (typeof configQuality === 'string' && TIER_ORDER.indexOf(configQuality) !== -1) return configQuality;
let tier;
if (typeof gpuString !== 'string' || gpuString.length === 0) {
tier = QUALITY_TIERS.fallbackTier;
} else {
const rule = matchRule(gpuString);
tier = rule !== null ? rule.tier : QUALITY_TIERS.unknownGpuTier;
}
if (typeof deviceMemoryGB === 'number' && Number.isFinite(deviceMemoryGB) && deviceMemoryGB > 0 && deviceMemoryGB <= QUALITY_TIERS.lowMemoryGB) {
tier = TIER_ORDER[0];
}
return tier;
}









export function maxAutoTierFor(gpuString, tier) {
let max = tier;
if (typeof gpuString === 'string' && gpuString.length > 0) {
const rule = matchRule(gpuString);
max = rule !== null ? (rule.maxAuto || rule.tier) : QUALITY_TIERS.unknownMaxAuto;
}
if (TIER_ORDER.indexOf(max) === -1) max = tier;
return tierIndex(max) >= tierIndex(tier) ? max : tier;
}








export function isSoftwareGpu(gpuString) {
if (typeof gpuString !== 'string' || gpuString.length === 0) return false;
const rule = matchRule(gpuString);
return !!(rule && rule.software);
}










export class StateMachine {
constructor(ctx) {
this._ctx = ctx;
this._current = 'boot';
this._prev = 'boot';
this._data = null;
}

get current() { return this._current; }
get prev() { return this._prev; }
get data() { return this._data; }


is(name) { return this._current === name; }





set(name, data) {
if (VALID_STATES.indexOf(name) === -1) {
warnOnce('state.unknown.' + name, 'StateMachine: unknown state "' + name + '"');
}
const from = this._current;
if (name !== from) this._prev = from;
this._current = name;
this._data = data === undefined ? null : data;
_statePayload.from = from;
_statePayload.to = name;
_statePayload.data = this._data;
const events = this._ctx && this._ctx.events;
if (events) events.emit('state:change', _statePayload);
_statePayload.data = null;
}
}











export class Engine {
constructor(ctx) {
this._ctx = ctx;


this._running = false;
this._raf = 0;


this._lastNow = -0.5; this._lastNow = -1;
this._lastInterval = 0.5; this._lastInterval = 0;
this._acc = 0.5; this._acc = 0;


this._ivEma = 0.5; this._ivEma = 0;
this._drewFrame = false;
this._pauseEma = 0.5; this._pauseEma = 0;
this._beginMs = 0.5; this._beginMs = 0;
this._frameFailed = false;
this._contextLost = false;
this._gfxWarming = false;
this._restoreGen = 0;
this._hideOverlayAfterDraw = false;
this._restoreTimer = 0;
this._lastPausedDraw = 0;

this._giveUpTimer = 0;
this._onGiveUp = () => this._giveUp();



this._menuSince = 0.5; this._menuSince = -1;
this._menuLite = false;
this._menuSettle = 0.5; this._menuSettle = MENU_SETTLE_MS;
this._menuDrawDue = false;


this._pointerId = -1;
this._lastX = 0;
this._gestureAbs = 0;


this._kbDir = 0;
this._kbLastDir = 0;
this._kbTap = 0;
this._gamepadOk = false;
this._gamepadSeen = false;
this._gpStartDown = false;
this._gpXDown = false;
this._muted = false;


this._aiming = false;
this._aim = { range: AIM.range, k: AIM.k / STEER.k, follow: AIM.follow, maxSpeed: AIM.maxSpeed, keySpeed: AIM.keySpeed, dragTop: AIM.dragTop };
this._tapId = new Int32Array(TAP_SLOTS).fill(-1);
this._tap = new Float64Array(TAP_SLOTS * 4);
this._actX = 0.5; this._actX = 0;

this.scalerGuard = { exemptMs: 0.5, dropOk: true };
this.scalerGuard.exemptMs = 0;


this._sensitivity = 1;


this._guardOk = false;
this._guardOn = false;
this._guardDropping = false;
this._guardTimer = 0;
this._guardForwarding = false;
this._guardFwdTimer = 0;
this._screen = 'boot';



this._hasFocus = false;
this._polledFocus = false;
this._userInput = false;
this._visible = true;
this._visibleSince = 0.5; this._visibleSince = 0;


this._dprQuery = null;


this._diagT = new Float64Array(DIAG.entries);
this._diagTxt = new Array(DIAG.entries).fill('');
this._diagHead = 0;
this._diagN = 0;
this._diagWatch = 0;
this._diagScreenTimer = 0;
this._diagStall = false;
this._diagFn = null;


this._onFrame = (now) => this._frameSafe(now);
this._onPointerDown = (e) => this._pointerDown(e);
this._onPointerMove = (e) => this._pointerMove(e);
this._onPointerUp = (e) => this._pointerUp(e);


this._onLostCapture = (e) => { if (e && e.pointerId === this._pointerId) this._releasePointer(); };
this._onContextMenu = (e) => { try { e.preventDefault(); } catch (_) { } };
this._onKeyDown = (e) => this._keyDown(e);
this._onKeyUp = (e) => this._keyUp(e);
this._onBlur = () => this._blur();
this._onFocus = () => this._focus();
this._onVisibility = () => this._visibilityChange();
this._onDprChange = () => this._dprChange();

this._onDiagPointer = (e) => this._diagPointer(e);
this._onDiagError = (e) => this._diag(e && e.message
? 'error ' + e.message + (e.filename ? ' @ ' + String(e.filename).replace(/^.*\//, '') + ':' + (e.lineno | 0) : '')
: 'load error on ' + nodeTag(e ? e.target : null));
this._onDiagRejection = (e) => { const r = e ? e.reason : null; this._diag('rejection ' + (r && r.message ? r.message : String(r))); };
this._onDiagWatch = () => { this._diagWatchdog(); this._pollFocus(); };
this._onDiagScreen = () => { this._diagScreenTimer = 0; this._diag('screens ' + this._visibleScreens() + ' (state ' + this._ctx.state.current + ')'); };
this._onDiagState = (p) => this._diagState(p);
this._onDiagBusError = (p) => { if (p) this._diag((p.fatal ? 'fatal ' : 'error ') + String(p.message)); };
this._onGamepadConnected = () => { this._gamepadSeen = true; };
this._onResizeAny = () => this._scheduleResize();
this._onResizeTrailing = () => { this._resizeTimer = 0; this._doResize(); this.measureRefresh(); };
this._onProbe = (t) => this._probeFrame(t);
this._onContextLost = (e) => this._contextLostHandler(e);
this._onContextRestored = () => this._contextRestoredHandler();
this._onUnlockGesture = () => this._unlockGesture();
this._onSettingsChange = (p) => this._settingsChange(p);
this._onAudioUnlocked = () => this._removeUnlockListeners();
this._onDebugHistogram = (p) => this._histogram(p);
this._onPopState = (e) => this._popState(e);
this._onUiScreen = (p) => this._uiScreen(p);
this._onGuardResync = () => this._guardResync();
this._onGuardForwardTimeout = () => this._guardForwardTimeout();
this._unsubs = [];
this._unlockArmed = false;
this._resizeTimer = 0;
this._resizeObserver = null;
this._orientationTarget = null;


this._refreshSamples = new Float64Array(SCALER.refreshSamples);
this._refreshCount = 0;


this._probeOn = false;
this._probeRaf = 0;
this._probeLast = -1;
this._probeDeadline = 0;
this._probeDrawMark = -1;
this._probeDrewPrev = true;
this._draws = 0;
this._winInt = new Float64Array(SCALER.window);
this._winJs = new Float64Array(SCALER.window);
this._winIdx = 0;
this._winCount = 0;
this._sumInt = 0;
this._sumJs = 0;
this._slowSince = -1;
this._fastSince = -1;
this._lastChangeAt = -Infinity;
this._fpsSmooth = 0.5; this._fpsSmooth = 0;
this._autoDrops = new Uint8Array(TIER_ORDER.length);

this._rsChangedAt = -Infinity;
this._rsFastSince = -1;
this._rsDrops = new Uint8Array(RS.ladder.length);

this._fillRung = 0;
this._fillChangedAt = -Infinity;
this._fillFastSince = -1;
this._fillSlowSince = -1;
this._fillDrops = new Uint8Array(FILL.ladder.length);
this._fillBefore = 0.5; this._fillBefore = 0;
this._fillOff = false;



this.lastInputMs = -Infinity;


this._debugAccum = 0.5; this._debugAccum = 0;
}






init() {
const ctx = this._ctx;
const t0 = nowMs();





const time = {
now: 0.5, unscaledDt: 0.5, dt: 0.5, step: STEP, alpha: 0.5, scale: 0.5,
elapsed: 0.5, levelTime: 0.5, frame: 0, slowmoLeft: 0.5,


theatre: 0.5,
refreshMs: SCALER.refreshSnap[SCALER.refreshSnap.length - 1],
};
time.now = t0; time.unscaledDt = 0; time.dt = 0; time.alpha = 0; time.scale = 1;
time.elapsed = 0; time.levelTime = 0; time.slowmoLeft = 0; time.theatre = t0;
ctx.time = time;
ctx.state = new StateMachine(ctx);


const input = { steerDx: 0.5, targetX: 0.5, pointerDown: false, keyLeft: false, keyRight: false, gamepadX: 0.5, hasSteered: false, locked: false,
aimTargetX: 0.5, aimX: 0.5, aiming: false, activityM: 0.5, action: { seq: 0, name: '', arg: 0 }, tap: { seq: 0, x: 0.5, y: 0.5, t: 0.5 } };
input.steerDx = 0; input.targetX = 0; input.gamepadX = 0;
input.aimTargetX = 0; input.aimX = 0; input.activityM = 0; input.tap.x = 0; input.tap.y = 0; input.tap.t = 0;
ctx.input = input;
const debugOn = !!(ctx.config && ctx.config.debug);




ctx.debug = {
enabled: debugOn, calls: 0, jsMs: 0.5, dropped: {},
histograms: { hitsPerGate: [], finalVsBase: [], lostPerWave: [], bossTtk: [], countAtBoss: [] },
shotsPerSec: -1, laserBeams: 0, levelGenMs: 0.5, levelGenHits: 0, levelGenMisses: 0,
};
ctx.debug.jsMs = 0;
ctx.debug.levelGenMs = 0;

if (ctx.events) {
ctx.events.debug = debugOn;
ctx.events.onListenerError = (name, err) => this._reportListenerError(name, err);
}

this._adoptQuality();
this._sensitivity = this._readSensitivity();
this._installListeners();
this._subscribe();
this._installDiag();
this._emitQuality('init');
this._doResize();
this.measureRefresh();
return this;
}


start() {
if (this._running) return;
if (typeof requestAnimationFrame !== 'function') {
warnOnce('engine.noRaf', 'requestAnimationFrame is not available; the game loop cannot start');
return;
}
this._running = true;
this._lastNow = -1;
this._raf = requestAnimationFrame(this._onFrame);
}


stop() {
this._running = false;
if (this._raf && typeof cancelAnimationFrame === 'function') {
try { cancelAnimationFrame(this._raf); } catch (_) { }
}
this._raf = 0;
this._stopProbe();
}


dispose() {
this.stop();
const ctx = this._ctx;
const app = ctx.app;
this._removeUnlockListeners();
if (app) {
try {
app.removeEventListener('pointerdown', this._onPointerDown);
app.removeEventListener('pointermove', this._onPointerMove);
app.removeEventListener('pointerup', this._onPointerUp);
app.removeEventListener('pointercancel', this._onPointerUp);
app.removeEventListener('lostpointercapture', this._onLostCapture);
app.removeEventListener('contextmenu', this._onContextMenu);
} catch (_) { }
}
if (typeof window !== 'undefined') {
try {
window.removeEventListener('keydown', this._onKeyDown);
window.removeEventListener('keyup', this._onKeyUp);
window.removeEventListener('blur', this._onBlur);
window.removeEventListener('focus', this._onFocus);
window.removeEventListener('gamepadconnected', this._onGamepadConnected);
window.removeEventListener('resize', this._onResizeAny);
window.removeEventListener('orientationchange', this._onResizeAny);
window.removeEventListener('popstate', this._onPopState);
window.removeEventListener('pointerdown', this._onDiagPointer, true);
window.removeEventListener('error', this._onDiagError, true);
window.removeEventListener('unhandledrejection', this._onDiagRejection);
if (this._diagFn !== null && window.__gateRushDiag === this._diagFn) delete window.__gateRushDiag;
} catch (_) { }
}
this._diagFn = null;
this._unwatchDpr();
if (this._diagWatch) { try { clearInterval(this._diagWatch); } catch (_) { } this._diagWatch = 0; }
if (this._diagScreenTimer) { try { clearTimeout(this._diagScreenTimer); } catch (_) { } this._diagScreenTimer = 0; }
this._clearGiveUp();
if (this._guardTimer) {
try { clearTimeout(this._guardTimer); } catch (_) { }
this._guardTimer = 0;
}
if (this._guardFwdTimer) {
try { clearTimeout(this._guardFwdTimer); } catch (_) { }
this._guardFwdTimer = 0;
}
this._guardForwarding = false;
this._guardOk = false;
if (typeof document !== 'undefined') {
try { document.removeEventListener('visibilitychange', this._onVisibility); } catch (_) { }
}
if (this._orientationTarget) {
try { this._orientationTarget.removeEventListener('change', this._onResizeAny); } catch (_) { }
this._orientationTarget = null;
}
if (this._resizeObserver) {
try { this._resizeObserver.disconnect(); } catch (_) { }
this._resizeObserver = null;
}
if (ctx.canvas) {
try {
ctx.canvas.removeEventListener('webglcontextlost', this._onContextLost);
ctx.canvas.removeEventListener('webglcontextrestored', this._onContextRestored);
} catch (_) { }
}
if (this._resizeTimer) {
try { clearTimeout(this._resizeTimer); } catch (_) { }
this._resizeTimer = 0;
}
this._clearRestoreTimer();
for (let i = 0; i < this._unsubs.length; i++) this._unsubs[i]();
this._unsubs.length = 0;
if (ctx.events) ctx.events.onListenerError = null;
}





_adoptQuality() {
const ctx = this._ctx;
const cfgQuality = ctx.config ? ctx.config.quality : null;
if (!ctx.quality) {

const tier = detectTier(null, null, cfgQuality);

ctx.quality = { tier, initialTier: tier, maxAutoTier: maxAutoTierFor(null, tier), auto: cfgQuality == null, params: QUALITY_TIERS[tier], dpr: 0.5, frozenUntil: 0,
renderScale: 0.5, software: false, squadFill: FILL.ladder[0] };
ctx.quality.dpr = 1;
ctx.quality.renderScale = 1;
warnOnce('engine.qualityStub', 'ctx.quality was missing at Engine.init(); created a fallback (render stubbed?)');
}
const q = ctx.quality;
if (TIER_ORDER.indexOf(q.tier) === -1) q.tier = QUALITY_TIERS.fallbackTier;
if (!q.params) q.params = QUALITY_TIERS[q.tier];
if (TIER_ORDER.indexOf(q.maxAutoTier) === -1) q.maxAutoTier = q.tier;
if (typeof q.frozenUntil !== 'number') q.frozenUntil = 0;
if (!(q.renderScale > 0)) q.renderScale = 1;
if (typeof q.software !== 'boolean') q.software = false;

let saved = this._savedQuality();
if (cfgQuality == null && q.software) saved = this._softwareAutoOnce(saved);
if (cfgQuality == null && saved !== null && saved !== 'auto') {
q.auto = false;
if (saved !== q.tier) { q.tier = saved; q.params = QUALITY_TIERS[saved]; }
} else if (cfgQuality != null) {
q.auto = false;
}


if (!q.auto) q.renderScale = 1;
this._applyFill();
}







_softwareAutoOnce(saved) {
const save = this._ctx.save;
if (!save || typeof save.hintDone !== 'function' || typeof save.markHint !== 'function') return saved;
try {
if (save.hintDone(SW_AUTO_ONCE)) return saved;
save.markHint(SW_AUTO_ONCE);
if (saved !== 'low' || typeof save.setSetting !== 'function') return saved;
save.setSetting('quality', 'auto');
} catch (_) { return saved; }
this._diag('quality: the saved Low is Auto now (software GL, once)');
return 'auto';
}

_savedQuality() {
const save = this._ctx.save;
if (!save) return null;
try {
const s = save.settings;
if (!s) return null;
const v = s.quality;
if (v === 'auto' || TIER_ORDER.indexOf(v) !== -1) return v;
} catch (_) { }
return null;
}

_readSensitivity() {
const save = this._ctx.save;
if (!save) return 1;
try {
const s = save.settings;
const v = s ? parseFloat(s.sensitivity) : NaN;
return Number.isFinite(v) && v > 0 ? v : 1;
} catch (_) {
return 1;
}
}

_settingsChange(p) {
if (!p) return;
if (p.key === 'quality') {
this.setQuality(p.value);
} else if (p.key === 'sensitivity') {
const v = parseFloat(p.value);
this._sensitivity = Number.isFinite(v) && v > 0 ? v : 1;
}
}

_subscribe() {
const events = this._ctx.events;
if (!events) return;
this._unsubs.push(events.on('settings:change', this._onSettingsChange));
this._unsubs.push(events.on('audio:unlocked', this._onAudioUnlocked));
if (this._ctx.debug.enabled) this._unsubs.push(events.on('debug:histogram', this._onDebugHistogram));
this._unsubs.push(events.on('state:change', this._onDiagState));
this._unsubs.push(events.on('error', this._onDiagBusError));
}

_histogram(p) {
if (!p || typeof p.key !== 'string') return;
const h = this._ctx.debug.histograms;
let arr = h[p.key];
if (!arr) { arr = []; h[p.key] = arr; }
if (arr.length >= HISTOGRAM_CAP) arr.shift();
arr.push(+p.value);
}

_reportListenerError(name, err) {
const ctx = this._ctx;
if (!ctx.debug || !ctx.debug.enabled) return;
const ui = ctx.ui;
if (ui && typeof ui.showError === 'function') {
const msg = STRINGS.errors.listener(name) + ': ' + ((err && err.message) ? err.message : String(err));
try { ui.showError(msg, false); } catch (_) { }
}
}





_installListeners() {
const ctx = this._ctx;
const app = ctx.app;
const hasWin = typeof window !== 'undefined' && window !== null;
const hasDoc = typeof document !== 'undefined' && document !== null;

if (app) {
app.addEventListener('pointerdown', this._onPointerDown);
app.addEventListener('pointermove', this._onPointerMove);
app.addEventListener('pointerup', this._onPointerUp);
app.addEventListener('pointercancel', this._onPointerUp);
app.addEventListener('lostpointercapture', this._onLostCapture);
app.addEventListener('contextmenu', this._onContextMenu);
}
if (hasWin) {


window.addEventListener('keydown', this._onKeyDown);
window.addEventListener('keyup', this._onKeyUp);
window.addEventListener('blur', this._onBlur);
window.addEventListener('focus', this._onFocus);
try { window.addEventListener('gamepadconnected', this._onGamepadConnected); } catch (_) { }
}
if (hasDoc) {
document.addEventListener('visibilitychange', this._onVisibility);


try { this._hasFocus = typeof document.hasFocus === 'function' ? document.hasFocus() === true : false; } catch (_) { this._hasFocus = false; }
this._polledFocus = this._hasFocus;
try { this._visible = document.visibilityState !== 'hidden'; } catch (_) { this._visible = true; }
}


try {
if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
navigator.getGamepads();
this._gamepadOk = true;
}
} catch (_) {
this._gamepadOk = false;
}


let observed = false;
if (app && hasWin && typeof window.ResizeObserver === 'function') {
try {
this._resizeObserver = new window.ResizeObserver(this._onResizeAny);
this._resizeObserver.observe(app);
observed = true;
} catch (_) {
this._resizeObserver = null;
}
}
if (hasWin) {
if (!observed) window.addEventListener('resize', this._onResizeAny);
let orientationDone = false;
try {
if (typeof screen !== 'undefined' && screen && screen.orientation && typeof screen.orientation.addEventListener === 'function') {
screen.orientation.addEventListener('change', this._onResizeAny);
this._orientationTarget = screen.orientation;
orientationDone = true;
}
} catch (_) { }
if (!orientationDone) window.addEventListener('orientationchange', this._onResizeAny);
this._watchDpr();
}


if (ctx.canvas) {
ctx.canvas.addEventListener('webglcontextlost', this._onContextLost, false);
ctx.canvas.addEventListener('webglcontextrestored', this._onContextRestored, false);
}

this._armUnlockListeners();
}

_armUnlockListeners() {
if (this._unlockArmed) return;
const app = this._ctx.app;
if (!app) return;
const opts = { capture: true, passive: true };
app.addEventListener('pointerdown', this._onUnlockGesture, opts);
app.addEventListener('pointerup', this._onUnlockGesture, opts);
app.addEventListener('touchend', this._onUnlockGesture, opts);
app.addEventListener('click', this._onUnlockGesture, opts);
app.addEventListener('keydown', this._onUnlockGesture, opts);
if (typeof window !== 'undefined') window.addEventListener('keydown', this._onUnlockGesture, opts);
this._unlockArmed = true;
}

_removeUnlockListeners() {
if (!this._unlockArmed) return;
const app = this._ctx.app;
const opts = { capture: true };
if (app) {
app.removeEventListener('pointerdown', this._onUnlockGesture, opts);
app.removeEventListener('pointerup', this._onUnlockGesture, opts);
app.removeEventListener('touchend', this._onUnlockGesture, opts);
app.removeEventListener('click', this._onUnlockGesture, opts);
app.removeEventListener('keydown', this._onUnlockGesture, opts);
}
if (typeof window !== 'undefined') window.removeEventListener('keydown', this._onUnlockGesture, opts);
this._unlockArmed = false;
}

_unlockGesture() {
const audio = this._ctx.audio;
if (!audio || typeof audio.unlock !== 'function') return;
try { audio.unlock(); } catch (_) { }
}





_pointerDown(e) {
const ctx = this._ctx;
const target = e.target;
if (target && typeof target.closest === 'function') {
let hit = null;
try { hit = target.closest(STEER_UI_SELECTOR); } catch (_) { hit = null; }
if (hit !== null) return;
}
if (isIOS && e.clientX < STEER.iosEdgePx) return;


if (!ctx.state.is('playing')) return;
this._tapDown(e);
if (this._pointerId !== -1) return;
const rs = ctx.render && ctx.render.size;
if (this._aiming && rs && e.clientY < this._aim.dragTop * rs.h) return;
this._pointerId = e.pointerId;
this._lastX = e.clientX;
this._gestureAbs = 0;
ctx.input.pointerDown = true;
const app = ctx.app;
if (app) {
try { app.setPointerCapture(e.pointerId); } catch (_) { }
try { app.focus({ preventScroll: true }); } catch (_) { try { app.focus(); } catch (__) { } }
}
}

_pointerMove(e) {
this._tapMove(e);
if (e.pointerId !== this._pointerId) return;
if (e.isTrusted) this.lastInputMs = nowMs();
let list = null;
if (typeof e.getCoalescedEvents === 'function') {
try { list = e.getCoalescedEvents(); } catch (_) { list = null; }
if (list !== null && list.length === 0) list = null;
}
if (list === null) {
this._acceptDelta(e.clientX);
} else {
for (let i = 0; i < list.length; i++) this._acceptDelta(list[i].clientX);
}
}

_acceptDelta(clientX) {
const input = this._ctx.input;
const dx = clientX - this._lastX;
this._lastX = clientX;
if (dx === 0) return;
this._gestureAbs += dx < 0 ? -dx : dx;
if (this._gestureAbs <= STEER.deadZonePx) return;
input.steerDx += dx;
if (!input.locked && this._ctx.state.is('playing')) input.hasSteered = true;
}

_pointerUp(e) {
this._tapUp(e);
if (e.pointerId !== this._pointerId) return;
this._releasePointer();
}



_tapDown(e) {
const ids = this._tapId, t = this._tap;
let k = -1;
for (let i = TAP_SLOTS - 1; i >= 0; i--) { if (ids[i] === e.pointerId) ids[i] = -1; if (ids[i] === -1) k = i; }
if (k < 0) return;
ids[k] = e.pointerId; t[k * 4] = e.clientX; t[k * 4 + 1] = e.clientY; t[k * 4 + 2] = nowMs(); t[k * 4 + 3] = 0;
}


_tapMove(e) {
const i = this._tapId.indexOf(e.pointerId), t = this._tap;
if (i < 0) return -1;
const dx = e.clientX - t[i * 4], dy = e.clientY - t[i * 4 + 1];
if (dx * dx + dy * dy > t[i * 4 + 3]) t[i * 4 + 3] = dx * dx + dy * dy;
return i;
}

_tapUp(e) {
const i = this._tapMove(e), t = this._tap, now = nowMs();
if (i < 0) return;
this._tapId[i] = -1;
if (e.type === 'pointercancel' || !this._ctx.state.is('playing') || t[i * 4 + 3] >= STEER.tapMaxPx * STEER.tapMaxPx || now - t[i * 4 + 2] >= STEER.tapMaxMs) return;
const tap = this._ctx.input.tap;
tap.seq++; tap.x = e.clientX; tap.y = e.clientY; tap.t = now;
}


_action(name, arg) {
if (!this._ctx.state.is('playing')) return;
const a = this._ctx.input.action;
a.seq++; a.name = name; a.arg = arg;
}

_releasePointer() {
if (this._pointerId !== -1) {
const app = this._ctx.app;
if (app && typeof app.releasePointerCapture === 'function') {
try { if (app.hasPointerCapture && app.hasPointerCapture(this._pointerId)) app.releasePointerCapture(this._pointerId); } catch (_) { }
}
}
this._pointerId = -1;
this._ctx.input.pointerDown = false;
}





_keyDown(e) {
const ctx = this._ctx;
const code = e.code || '';
const state = ctx.state;
const inGame = state.is('playing') || state.is('paused');
const target = e.target;
let onControl = false;
let onTextEntry = false;
if (target && typeof target.closest === 'function') {
try { onControl = target.closest(FORM_CONTROL_SELECTOR) !== null; } catch (_) { onControl = false; }
if (onControl) {
try { onTextEntry = target.closest(TEXT_ENTRY_SELECTOR) !== null; } catch (_) { onTextEntry = false; }
}
}
const command = code === 'KeyP' || code === 'Escape';
if (e.isTrusted) { this._userInput = true; this.lastInputMs = nowMs(); }
if (inGame && (command ? !onTextEntry : !onControl) && PREVENT_KEY_CODES.indexOf(code) !== -1) {
try { e.preventDefault(); } catch (_) { }
}
switch (code) {



case 'KeyA': case 'ArrowLeft':
if (!onControl) {
ctx.input.keyLeft = true;
if (!e.repeat) { this._kbLastDir = -1; this._kbTap |= 1; }
}
break;
case 'KeyD': case 'ArrowRight':
if (!onControl) {
ctx.input.keyRight = true;
if (!e.repeat) { this._kbLastDir = 1; this._kbTap |= 2; }
}
break;
case 'KeyP': case 'Escape':
if (!e.repeat && !onTextEntry) this._togglePause();
break;
case 'KeyM':
if (!e.repeat && !onTextEntry) this._toggleMute();
break;
case 'Digit1': case 'Digit2': case 'Digit3': case 'Digit4':
if (!onControl && !e.repeat) this._action(e.shiftKey ? 'repair' : 'snap', code.charCodeAt(5) - 49);
break;
case 'KeyR':
if (!onControl && !e.repeat) this._action('repair', -1);
break;
default:
break;
}
}

_keyUp(e) {
const code = e.code || '';
if (code === 'KeyA' || code === 'ArrowLeft') this._ctx.input.keyLeft = false;
else if (code === 'KeyD' || code === 'ArrowRight') this._ctx.input.keyRight = false;
}

_togglePause() {
const state = this._ctx.state;
if (state.is('playing')) this.pause();
else if (state.is('paused')) this.resume();
}

_toggleMute() {
const audio = this._ctx.audio;
if (!audio || typeof audio.setMuted !== 'function') return;
this._muted = !this._muted;
try { audio.setMuted(this._muted); } catch (_) { }
}

_pollGamepad() {
if (!this._gamepadOk || !this._gamepadSeen) return;
const input = this._ctx.input;
try {
const pads = navigator.getGamepads();
if (!pads) return;
let found = false;
for (let i = 0; i < pads.length; i++) {
const pad = pads[i];
if (!pad || !pad.connected) continue;
const axes = pad.axes;
let x = axes && axes.length > 0 ? axes[0] : 0;
const dz = STEER.gamepadDeadZone;
const ax = x < 0 ? -x : x;
x = ax < dz ? 0 : (x < 0 ? -1 : 1) * (ax - dz) / (1 - dz);
input.gamepadX = clamp(x, -1, 1);
const buttons = pad.buttons;
const startDown = !!(buttons && buttons.length > GAMEPAD_START_BUTTON && buttons[GAMEPAD_START_BUTTON] && buttons[GAMEPAD_START_BUTTON].pressed);

let anyDown = startDown;
if (buttons) for (let b = 0; b < buttons.length && !anyDown; b++) if (buttons[b] && buttons[b].pressed) anyDown = true;
if (x !== 0 || anyDown) this.lastInputMs = nowMs();
if (x !== 0 || startDown) this._userInput = true;
if (startDown && !this._gpStartDown) this._togglePause();
this._gpStartDown = startDown;
const xDown = !!(buttons && buttons.length > GAMEPAD_X_BUTTON && buttons[GAMEPAD_X_BUTTON] && buttons[GAMEPAD_X_BUTTON].pressed);
if (xDown && !this._gpXDown) this._action('repair', -1);
this._gpXDown = xDown;
found = true;
break;
}
if (!found) { input.gamepadX = 0; this._gpStartDown = false; this._gpXDown = false; }
} catch (_) {
this._gamepadOk = false;
input.gamepadX = 0;
}
}

_clearTransientInput() {
const input = this._ctx.input;
input.keyLeft = false;
input.keyRight = false;
input.gamepadX = 0;
input.steerDx = 0;
this._tapId.fill(-1);
this._kbRelease();
this._releasePointer();
}






_kbRelease() {
if (this._kbDir !== 0 && !this._aiming) {
const w = this._ctx.world;
if (w) this._ctx.input.targetX = w.squadX;
}
this._kbDir = 0;
this._kbTap = 0;
}











_blur() {
this._focusLost('blur');
}

_focus() {
this._hasFocus = true;
this._diag('focus (state ' + this._ctx.state.current + ')');
}


_focusLost(how) {
this._clearTransientInput();
const st = this._ctx.state;
const pausing = this._running && this._hasFocus && this._userInput && !!st && st.is('playing');
this._diag(how + ' (state ' + (st ? st.current : '?') + (pausing ? ', pausing' : '') + ')');
this._hasFocus = false;
if (pausing) this.pause();
}







_pollFocus() {
if (typeof document === 'undefined' || document === null || typeof document.hasFocus !== 'function') return;
let f = false;
try { f = document.hasFocus() === true; } catch (_) { return; }
const was = this._polledFocus;
this._polledFocus = f;
if (was && !f && this._hasFocus) this._focusLost('focus lost (poll)');
else if (!was && f && !this._hasFocus) { this._hasFocus = true; this._diag('focus (poll, state ' + this._ctx.state.current + ')'); }
}

_visibilityChange() {
let hidden = false;
try { hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden'; } catch (_) { hidden = false; }
this._visible = !hidden;
this._diag(hidden ? 'hidden (state ' + this._ctx.state.current + ')' : 'visible (state ' + this._ctx.state.current + ')');
if (hidden) {
this._clearTransientInput();
if (this._ctx.state.is('playing')) this.pause();
this._clearGiveUp();
} else {
this._visibleSince = nowMs();
this._resetScalerWindow();
this.requestRedraw();
this.measureRefresh();
if (this._contextLost) this._armGiveUp();
}
}


_watchDpr() {
this._unwatchDpr();
try {
if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
const dpr = window.devicePixelRatio > 0 ? window.devicePixelRatio : 1;
const mq = window.matchMedia('(resolution: ' + dpr + 'dppx)');
if (!mq) return;
if (typeof mq.addEventListener === 'function') mq.addEventListener('change', this._onDprChange);
else if (typeof mq.addListener === 'function') mq.addListener(this._onDprChange);
else return;
this._dprQuery = mq;
} catch (_) { this._dprQuery = null; }
}

_unwatchDpr() {
const mq = this._dprQuery;
this._dprQuery = null;
if (!mq) return;
try {
if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', this._onDprChange);
else if (typeof mq.removeListener === 'function') mq.removeListener(this._onDprChange);
} catch (_) { }
}


_dprChange() {
this._watchDpr();
this._scheduleResize();
}
















armBackGuard() {
if (this._guardOk) return;
const ctx = this._ctx;
if (ctx.config && ctx.config.isArtifact) return;
try {
if (typeof window === 'undefined' || window === null || typeof history === 'undefined' || history === null) return;
if (typeof history.pushState !== 'function' || typeof history.back !== 'function') return;
if (window.top !== window.self) return;
this._guardOn = isBackGuardState(history.state);
window.addEventListener('popstate', this._onPopState);
} catch (_) {
return;
}
this._guardOk = true;
const st = ctx.state;
if (st) this._screen = st.is('playing') ? null : (st.is('paused') ? 'pause' : st.current);
if (ctx.events) this._unsubs.push(ctx.events.on('ui:screen', this._onUiScreen));
this._syncGuard();
}


_wantsGuard() {
if (this._screen === 'settings' || this._screen === 'guide') return true;
const st = this._ctx.state;
return !!st && !st.is('title') && !st.is('boot');
}

_syncGuard() {
if (!this._guardOk || this._guardDropping || this._guardForwarding) return;
const want = this._wantsGuard();
if (want && !this._guardOn) this._pushGuard();
else if (!want && this._guardOn) this._dropGuard();
}

_pushGuard() {
try {
history.pushState(BACK_GUARD_STATE, '');
this._guardOn = true;
} catch (err) {

warnOnce('engine.backGuard', 'back guard: pushState failed: ' + ((err && err.message) ? err.message : String(err)));
}
}


_dropGuard() {
this._guardOn = false;
try {
if (!isBackGuardState(history.state)) return;
this._guardDropping = true;
history.back();
} catch (_) {
this._guardDropping = false;
return;
}
if (this._guardTimer) clearTimeout(this._guardTimer);
this._guardTimer = setTimeout(this._onGuardResync, BACK_GUARD_RESYNC_MS);
}


_guardResync() {
this._guardTimer = 0;
if (!this._guardDropping) return;
this._guardDropping = false;
try { this._guardOn = isBackGuardState(history.state); } catch (_) { this._guardOn = false; }
this._syncGuard();
}







_rearmGuard() {
try {
history.forward();
} catch (_) {
this._guardForwarding = false;
this._syncGuard();
return;
}
if (this._guardFwdTimer) clearTimeout(this._guardFwdTimer);
this._guardFwdTimer = setTimeout(this._onGuardForwardTimeout, BACK_GUARD_FORWARD_MS);
}


_guardForwardTimeout() {
this._guardFwdTimer = 0;
if (!this._guardForwarding) return;
this._guardForwarding = false;
try { this._guardOn = isBackGuardState(history.state); } catch (_) { this._guardOn = false; }
this._syncGuard();
}

_uiScreen(p) {
this._screen = p ? p.id : null;
this._syncGuard();
}

_popState(e) {
let onGuard = false;
try { onGuard = isBackGuardState(e && e.state !== undefined ? e.state : history.state); } catch (_) { onGuard = false; }
if (this._guardDropping) {

this._guardDropping = false;
if (this._guardTimer) { clearTimeout(this._guardTimer); this._guardTimer = 0; }
this._guardOn = onGuard;
this._syncGuard();
return;
}
if (this._guardForwarding) {

this._guardForwarding = false;
if (this._guardFwdTimer) { clearTimeout(this._guardFwdTimer); this._guardFwdTimer = 0; }
this._guardOn = onGuard;
this._syncGuard();
return;
}
if (onGuard) {
this._guardOn = true;
this._syncGuard();
return;
}



this._guardOn = false;
this._guardForwarding = true;
try { this._backAction(); } catch (err) { warnOnce('engine.backAction', 'back guard: back action failed: ' + ((err && err.message) ? err.message : String(err))); }
if (this._wantsGuard()) this._rearmGuard();
else { this._guardForwarding = false; this._syncGuard(); }
}







_backAction() {
const ctx = this._ctx;
const st = ctx.state;
if (!st) return;
if (this._screen === 'settings' && this._clickIn('scr-settings', '[data-back]')) return;
if (this._screen === 'guide' && this._clickIn('scr-guide', '[data-back]')) return;
if (st.is('playing')) { this.pause(); return; }
if (st.is('paused')) return;
if (st.is('levels')) { this._clickIn('scr-levels', '[data-back]'); return; }
if (st.is('shop')) { this._clickIn('scr-shop', '[data-back]'); return; }
if (st.is('complete') || st.is('gameover')) {
let id = BACK_HOME_BTN[this._screen];
if (id === undefined) id = st.is('gameover') ? BACK_HOME_BTN.gameover : BACK_HOME_BTN.complete;
if (!this._clickId(id) && ctx.level && typeof ctx.level.quitToTitle === 'function') ctx.level.quitToTitle();
}
}


_clickIn(screenId, selector) {
try {
const scr = document.getElementById(screenId);
const btn = scr ? scr.querySelector(selector) : null;
if (!btn || typeof btn.click !== 'function') return false;
btn.click();
return true;
} catch (_) {
return false;
}
}

_clickId(id) {
try {
const btn = document.getElementById(id);
if (!btn || typeof btn.click !== 'function') return false;
btn.click();
return true;
} catch (_) {
return false;
}
}








_scheduleResize() {
const leading = this._resizeTimer === 0;
if (!leading) {
try { clearTimeout(this._resizeTimer); } catch (_) { }
}
this._resizeTimer = setTimeout(this._onResizeTrailing, RESIZE_DEBOUNCE_MS);
if (leading || this._orientationMismatch()) this._doResize();
}


_orientationMismatch() {
const ctx = this._ctx;
const size = ctx.render && ctx.render.size;
const app = ctx.app;
if (!size || !app || !(size.w > 0) || !(size.h > 0)) return false;
const w = app.clientWidth, h = app.clientHeight;
if (!(w > 0) || !(h > 0)) return false;
const portraitNow = (w / h) < WORLD.camera.portraitBelow;
const portraitApplied = (size.w / size.h) < WORLD.camera.portraitBelow;
return portraitNow !== portraitApplied;
}








_doResize() {
const ctx = this._ctx;
const render = ctx.render;
let drewNow = false;
let blank = true;
if (render && typeof render.resize === 'function') {
try { render.resize(); } catch (err) { this._reportError('render.resize', err); }
if (typeof render._sizeDirty === 'boolean') blank = render._sizeDirty;
if (blank && this._running && !this._contextLost && !this._gfxWarming && typeof render.draw === 'function') {
try {
render.draw();
this._draws++;
drewNow = true;
if (this._hideOverlayAfterDraw) this._hideRestoreOverlay();
} catch (err) { this._reportError('render.draw', err); }
}
}
let w = 0, h = 0, dpr = 1;
if (render && render.size) {
w = render.size.w; h = render.size.h; dpr = render.size.dpr;
} else if (ctx.app) {
w = ctx.app.clientWidth; h = ctx.app.clientHeight;
}
if (!(w > 0)) w = REF_WIDTH_PX;
if (!(h > 0)) h = JUICE.ui.refBox[1];
_resizePayload.w = w;
_resizePayload.h = h;
_resizePayload.dpr = dpr > 0 ? dpr : 1;
_resizePayload.portrait = (render && render.size && typeof render.size.portrait === 'boolean') ? render.size.portrait : (w / h) < WORLD.camera.portraitBelow;

if (blank && !drewNow) this.requestRedraw();
if (ctx.events) ctx.events.emit('resize', _resizePayload);
}

_contextLostHandler(e) {
try { e.preventDefault(); } catch (_) { }
this._contextLost = true;
this._restoreGen++;
this._gfxWarming = false;
this._hideOverlayAfterDraw = false;
this._clearRestoreTimer();
const ctx = this._ctx;
this._diag('context lost (state ' + ctx.state.current + ')');
if (ctx.ui && typeof ctx.ui.showOverlay === 'function') {
try { ctx.ui.showOverlay(STRINGS.reloadingGfx); } catch (_) { }
}
if (ctx.state.is('playing')) this.pause();
this._armGiveUp();
}


_armGiveUp() {
this._clearGiveUp();
if (!this._contextLost || !this._visible || typeof setTimeout !== 'function') return;
try { this._giveUpTimer = setTimeout(this._onGiveUp, RESTORE_GIVEUP_MS); } catch (_) { this._giveUpTimer = 0; }
}

_clearGiveUp() {
if (this._giveUpTimer) {
try { clearTimeout(this._giveUpTimer); } catch (_) { }
this._giveUpTimer = 0;
}
}






_giveUp() {
this._giveUpTimer = 0;
if (!this._contextLost) return;
this._diag('context not restored after ' + RESTORE_GIVEUP_MS + ' ms: showing RELOAD');
const ui = this._ctx.ui;
if (ui && typeof ui.showError === 'function') {
try { ui.showError(STRINGS.errors.gpuGone, true); } catch (_) { }
}
}







_contextRestoredHandler() {
const ctx = this._ctx;
this._contextLost = false;
this._clearGiveUp();
this._diag('context restored (state ' + ctx.state.current + ')');
const gen = ++this._restoreGen;
this._hideOverlayAfterDraw = false;
this._clearRestoreTimer();
const render = ctx.render;
if (render && typeof render.rebuild === 'function') {
try { render.rebuild(); } catch (err) { this._reportError('render.rebuild', err); }
}
let p = null;
if (render && typeof render.warmup === 'function') {
try { p = render.warmup(); } catch (err) { warnOnce('engine.restoreWarmup', 'render.warmup after context restore failed: ' + ((err && err.message) ? err.message : String(err))); p = null; }
}
if (p && typeof p.then === 'function') {
this._gfxWarming = true;
const done = () => this._restoreWarmDone(gen);
try {
p.then(done, (err) => {
warnOnce('engine.restoreWarmup', 'render.warmup after context restore failed: ' + ((err && err.message) ? err.message : String(err)));
done();
});
} catch (_) { done(); }
if (this._gfxWarming && typeof setTimeout === 'function') this._restoreTimer = setTimeout(done, RESTORE_WARMUP_TIMEOUT_MS);
} else {
this._hideOverlayAfterDraw = true;
}
this.requestRedraw();
}


_restoreWarmDone(gen) {
if (gen !== this._restoreGen || this._contextLost || !this._gfxWarming) return;
this._clearRestoreTimer();
this._gfxWarming = false;
this._hideOverlayAfterDraw = true;
this.requestRedraw();
}

_clearRestoreTimer() {
if (this._restoreTimer) {
try { clearTimeout(this._restoreTimer); } catch (_) { }
this._restoreTimer = 0;
}
}

_hideRestoreOverlay() {
this._hideOverlayAfterDraw = false;
const ui = this._ctx.ui;
if (ui && typeof ui.hideOverlay === 'function') {
try { ui.hideOverlay(); } catch (_) { }
}
}

_reportError(where, err) {
const msg = where + ': ' + ((err && err.message) ? err.message : String(err));
warnOnce('engine.error.' + where, msg);
const ui = this._ctx.ui;
if (ui && typeof ui.showError === 'function') {
try { ui.showError(msg, false); } catch (_) { }
}
if (this._ctx.events) {
_errorPayload.message = msg;
_errorPayload.fatal = false;
this._ctx.events.emit('error', _errorPayload);
}
}





_frameSafe(now) {
if (!this._running) return;
this._raf = requestAnimationFrame(this._onFrame);
try {
this.frame(now);
} catch (err) {

if (!this._frameFailed) {
this._frameFailed = true;
const msg = (err && err.message) ? err.message : String(err);
warnOnce('engine.frameError', 'frame error: ' + msg + (err && err.stack ? '\n' + err.stack : ''));
this._diag('frame error, loop stopped: ' + msg);
const ctx = this._ctx;
if (ctx.events) {
_errorPayload.message = msg;
_errorPayload.fatal = true;
try { ctx.events.emit('error', _errorPayload); } catch (_) { }
}
if (ctx.ui && typeof ctx.ui.showError === 'function') {
try { ctx.ui.showError(msg, true); } catch (_) { }
}
}
this.stop();
}
}


frame(now) {
const ctx = this._ctx;
const time = ctx.time;
const state = ctx.state;


this.beginFrame(now);


if (state.is('playing')) {
this._acc += time.dt;
let n = 0;
while (this._acc >= STEP && n < MAX_SUBSTEPS && state.is('playing')) {
this._stepAll(STEP);
this._acc -= STEP;
n++;
}
if (n === MAX_SUBSTEPS) this._acc = 0;
time.alpha = this._acc / STEP;


if (n > 0) this._kbTap = 0;
} else if (state.is('title')) {
const level = ctx.level;
this._acc += time.dt;
let n = 0;
while (this._acc >= STEP && n < MAX_SUBSTEPS) {
if (level && typeof level.idleStep === 'function') level.idleStep(STEP);
this._acc -= STEP;
n++;
}
if (n === MAX_SUBSTEPS) this._acc = 0;
time.alpha = this._acc / STEP;
} else {
this._acc = 0;
time.alpha = 0;
}

const paused = state.is('paused');






const menu = !paused && MENU_STATES[state.current] === true;
if (!menu) {
this._menuSince = -1;
this._menuLite = false;
this._menuDrawDue = false;
} else if (this._menuSince < 0) {
this._menuSince = now;
const q = ctx.quality;
this._menuLite = !!(q && q.software) || this._ivEma > MENU_LITE_MS;
this._menuSettle = this._ivEma > MENU_SETTLE_MAX_FRAME_MS ? 0 : MENU_SETTLE_MS;
if (this._menuLite) this._diag('lite menu (' + state.current + ', sustained ' + this._ivEma.toFixed(1) + ' ms' + (q && q.software ? ', software' : '') + (this._menuSettle > 0 ? '' : ', no settle') + ')');
}
const live = !paused && (!this._menuLite || now - this._menuSince < this._menuSettle);


const fx = ctx.fx;
if (fx) fx.update(paused ? 0 : time.dt, time.unscaledDt);

if (live || this._menuDrawDue) {

const alpha = time.alpha;
const squad = ctx.squad; if (squad) squad.render(alpha);
const zombies = ctx.zombies; if (zombies) zombies.render(alpha);
const crowd = ctx.crowd; if (crowd) crowd.render(alpha);
const boss = ctx.boss; if (boss) boss.render(alpha);
const gates = ctx.gates; if (gates) gates.render(alpha);
const pickups = ctx.pickups; if (pickups) pickups.render(alpha);
const weapons = ctx.weapons; if (weapons) weapons.render(alpha);
const troops = ctx.troops; if (troops) troops.render(alpha);
const hold = ctx.hold; if (hold) hold.render(alpha);
const escort = ctx.escort; if (escort) escort.render(alpha);
const chase = ctx.chase; if (chase) chase.render(alpha);

const render = ctx.render;
if (render) render.update(time.dt);
}


const ui = ctx.ui;
if (ui) ui.update(time.unscaledDt);


const audio = ctx.audio;
if (audio) audio.update(time.unscaledDt);


const render = ctx.render;
let drew = false;
if (render && !this._contextLost && !this._gfxWarming) {
if (live) {
render.draw();
drew = true;
} else if (paused) {


const q = ctx.quality;
const highTier = !!(q && q.params && q.params.blur) && !(q && q.software) && this._pauseEma <= PAUSE_REDRAW_MAX_MS;
if ((highTier && now - this._lastPausedDraw >= PAUSE_FRAME_MS) || render.dirty) {
render.draw();
drew = true;
this._lastPausedDraw = now;
}
} else if (render.dirty) {


if (this._menuDrawDue) {
render.draw();
drew = true;
this._menuDrawDue = false;
} else {
this._menuDrawDue = true;
}
}
if (drew) {
this._draws++;
if (this._hideOverlayAfterDraw) this._hideRestoreOverlay();
}
}
this._drewFrame = drew;


this.endFrame();
}

_stepAll(dt) {
const ctx = this._ctx;

const input = ctx.input;
if (this._aiming) {
const a = this._aim, x = input.aimX, m = a.maxSpeed * dt;
const d = lerpExp(x, input.aimTargetX, a.follow, dt) - x;
input.aimX = x + (d > m ? m : (d < -m ? -m : d));
}
const ax = this._aiming ? input.aimTargetX : input.targetX;
const ad = ax - this._actX;
if (ad !== 0) { input.activityM += ad < 0 ? -ad : ad; this._actX = ax; }
const level = ctx.level; if (level) level.step(dt);
const squad = ctx.squad; if (squad) squad.step(dt);
const troops = ctx.troops; if (troops) troops.step(dt);
const weapons = ctx.weapons; if (weapons) weapons.step(dt);
const zombies = ctx.zombies; if (zombies) zombies.step(dt);
const crowd = ctx.crowd; if (crowd) crowd.step(dt);
const boss = ctx.boss; if (boss) boss.step(dt);
const gates = ctx.gates; if (gates) gates.step(dt);
const pickups = ctx.pickups; if (pickups) pickups.step(dt);
const hold = ctx.hold; if (hold) hold.step(dt);
const escort = ctx.escort; if (escort) escort.step(dt);
const chase = ctx.chase; if (chase) chase.step(dt);
}






beginFrame(now) {
const ctx = this._ctx;
const time = ctx.time;
const input = ctx.input;

this._beginMs = nowMs();
const render = ctx.render;
if (render && render.renderer && render.renderer.info && typeof render.renderer.info.reset === 'function') {
render.renderer.info.reset();
}

const rawInterval = this._lastNow < 0 ? 0 : now - this._lastNow;
this._lastInterval = rawInterval;
time.now = now;


const ema = this._ivEma;
let clampS = ema * DT_FOLLOW * 0.001;
if (clampS < DT_CLAMP) clampS = DT_CLAMP; else if (clampS > DT_CLAMP_MAX) clampS = DT_CLAMP_MAX;
const unscaled = rawInterval > 0 ? Math.min(clampS, rawInterval / 1000) : 0;
time.unscaledDt = unscaled;


if (this._drewFrame && rawInterval > 0 && rawInterval < DT_EMA_CAP_MS) {
this._ivEma = ema > 0 ? ema + (rawInterval - ema) * DT_EMA_RATE : rawInterval;
}

if (rawInterval > DIAG.gapMs && this._visible && this._visibleSince < this._lastNow) {
this._diag('frame gap ' + Math.round(rawInterval) + ' ms (state ' + ctx.state.current + ')');
}
this._diagStall = false;



const holdTheatre = ctx.state.is('paused') || this._contextLost;
if (!holdTheatre) time.theatre += unscaled * 1000;


if (time.slowmoLeft > 0 && !holdTheatre) {
time.slowmoLeft -= unscaled;
if (time.slowmoLeft <= 0) {
time.slowmoLeft = 0;
this.setTimeScale(1, 0);
}
}

time.dt = unscaled * time.scale;
time.elapsed += time.dt;

const playing = ctx.state.is('playing');
if (playing) time.levelTime += time.dt;

this._pollGamepad();

if (playing && !input.locked) {






const L = input.keyLeft || (this._kbTap & 1) !== 0;
const R = input.keyRight || (this._kbTap & 2) !== 0;
const dir = L && R ? this._kbLastDir : (R ? 1 : (L ? -1 : 0));
if (this._aiming) {

const a = this._aim, av = dir * a.keySpeed + input.gamepadX * STEER.gamepadSpeed;
input.aimTargetX = clamp(input.aimTargetX + input.steerDx * this.getSteerK() * a.k + av * unscaled, -a.range, a.range);
this._kbDir = dir;
} else {
let tx = input.targetX;
if (dir !== this._kbDir) {
const sx = ctx.world ? ctx.world.squadX : tx;
if (dir > 0) { if (tx < sx + KB_LEAD) tx = sx + KB_LEAD; }
else if (dir < 0) { if (tx > sx - KB_LEAD) tx = sx - KB_LEAD; }
else tx = sx;
this._kbDir = dir;
}
if (dir !== 0 || input.gamepadX !== 0) input.hasSteered = true;
const vel = dir * STEER.keyboardSpeed + input.gamepadX * STEER.gamepadSpeed;
input.targetX = clamp(tx + input.steerDx * this.getSteerK() + vel * unscaled, -STEER_RANGE, STEER_RANGE);
}
} else {
this._kbRelease();
}
input.steerDx = 0;
}


endFrame() {
const ctx = this._ctx;
const time = ctx.time;
const jsMs = nowMs() - this._beginMs;
ctx.debug.jsMs = jsMs;

const render = ctx.render;
const info = render && render.renderer ? render.renderer.info : null;
ctx.debug.calls = info && info.render ? info.render.calls : 0;

this._sampleScaler(time.now, this._lastInterval, jsMs);

if (ctx.debug.enabled) {
this._debugAccum += time.unscaledDt;
if (this._debugAccum >= 1 / DEBUG_HZ) {
this._debugAccum = 0;
this._writeDebugText(info);
}
}


const audio = ctx.audio;
if (audio && !this._unlockArmed && audio.needsGesture === true) this._armUnlockListeners();

time.frame++;
this._lastNow = time.now;
}





_resetScalerWindow() {
this._winIdx = 0;
this._winCount = 0;
this._sumInt = 0;
this._sumJs = 0;
this._slowSince = -1;
this._fastSince = -1;
this._fillFastSince = -1;
this._fillSlowSince = -1;
}











measureRefresh() {
if (typeof requestAnimationFrame !== 'function') return;
this._probeDeadline = nowMs() + SCALER.refreshProbeMs;
if (this._probeOn) return;
this._probeOn = true;
this._refreshCount = 0;
this._probeLast = -1;
this._probeDrawMark = -1;
this._probeDrewPrev = true;
try { this._probeRaf = requestAnimationFrame(this._onProbe); } catch (_) { this._probeOn = false; }
}

_stopProbe() {
if (this._probeRaf && typeof cancelAnimationFrame === 'function') {
try { cancelAnimationFrame(this._probeRaf); } catch (_) { }
}
this._probeRaf = 0;
this._probeOn = false;
}


_drawMark() {
const render = this._ctx.render;
const r = render ? render.renderer : null;
if (r && r.info && r.info.render && typeof r.info.render.frame === 'number') return r.info.render.frame + this._draws;
return this._draws;
}

_probeFrame(t) {
this._probeRaf = 0;
if (!this._probeOn) return;
const mark = this._drawMark();
const drew = mark !== this._probeDrawMark;
this._probeDrawMark = mark;
if (this._probeLast >= 0 && !drew && !this._probeDrewPrev && !this._contextLost) {
const iv = t - this._probeLast;
if (iv > 0 && iv < HITCH_IGNORE_MS && this._refreshCount < SCALER.refreshSamples) this._refreshSamples[this._refreshCount++] = iv;
}
this._probeDrewPrev = drew;
this._probeLast = t;
if (this._refreshCount >= SCALER.refreshSamples || nowMs() >= this._probeDeadline) {
this._probeOn = false;
if (this._refreshCount >= SCALER.refreshMinSamples) this._finishRefresh();
return;
}
try { this._probeRaf = requestAnimationFrame(this._onProbe); } catch (_) { this._probeOn = false; }
}

_finishRefresh() {

const n = this._refreshCount;
if (n <= 0) return;
const arr = this._refreshSamples.subarray(0, n);
arr.sort();
const median = n % 2 === 1 ? arr[(n - 1) >> 1] : 0.5 * (arr[(n >> 1) - 1] + arr[n >> 1]);
const snaps = SCALER.refreshSnap;
let best = snaps[snaps.length - 1];
let bestDiff = Infinity;
for (let i = 0; i < snaps.length; i++) {
const d = Math.abs(snaps[i] - median);
if (d < bestDiff) { bestDiff = d; best = snaps[i]; }
}
this._ctx.time.refreshMs = best;
}


get frameTargetMs() {
const rf = this._ctx.time ? this._ctx.time.refreshMs : TARGET_MIN_MS;
return rf > TARGET_MIN_MS ? rf : TARGET_MIN_MS;
}

_sampleScaler(now, intervalMs, jsMs) {
const ctx = this._ctx;


let hitchMs = SCALER.hitchFactor * this._ivEma;
if (hitchMs > SCALER.hitchMaxMs) hitchMs = SCALER.hitchMaxMs;
if (hitchMs < HITCH_IGNORE_MS) hitchMs = HITCH_IGNORE_MS;
const validInterval = intervalMs > 0 && intervalMs < hitchMs;
if (validInterval) {
this._fpsSmooth = this._fpsSmooth === 0 ? intervalMs : this._fpsSmooth + (intervalMs - this._fpsSmooth) * 0.1;
}

const q = ctx.quality;
if (!ctx.state.is('playing') || !q) { this._resetScalerWindow(); return; }
if (!q.auto || ctx.time.theatre < q.frozenUntil) { this._resetScalerWindow(); return; }
if (!validInterval) return;

const W = SCALER.window;
const i = this._winIdx;
if (this._winCount === W) {
this._sumInt -= this._winInt[i];
this._sumJs -= this._winJs[i];
} else {
this._winCount++;
}
const js = jsMs - this.scalerGuard.exemptMs;
this._winInt[i] = intervalMs;
this._winJs[i] = js;
this._sumInt += intervalMs;
this._sumJs += js;
this._winIdx = i + 1 === W ? 0 : i + 1;


let need = Math.ceil(SCALER.windowSec * 1000 * this._winCount / this._sumInt);
if (need < SCALER.windowMin) need = SCALER.windowMin;
if (need > W) need = W;
while (this._winCount > need) {
let o = this._winIdx - this._winCount;
if (o < 0) o += W;
this._sumInt -= this._winInt[o];
this._sumJs -= this._winJs[o];
this._winCount--;
}
if (this._winCount < need) return;

const meanInt = this._sumInt / this._winCount;
const meanJs = this._sumJs / this._winCount;
const rf = this.frameTargetMs;
const idx = tierIndex(q.tier);

if (meanInt > SCALER.dropFactor * rf) {
if (this._slowSince < 0) this._slowSince = now;
} else {
this._slowSince = -1;
}
const raiseOk = meanInt <= SCALER.raiseFactor * rf && meanJs < SCALER.raiseJsMs && idx < tierIndex(q.maxAutoTier);
if (raiseOk) {
if (this._fastSince < 0) this._fastSince = now;
} else {
this._fastSince = -1;
}




if (idx === 0 && q.software && this._sampleRenderScale(now, meanInt, rf)) return;
if (q.renderScale < 1) return;
if (idx === 0 && !q.software) this._sampleSquadFill(now, meanInt, rf);

const slow = this._slowSince >= 0 && now - this._slowSince >= SCALER.dropAfter * 1000 && idx > 0 && this.scalerGuard.dropOk;

const hyst = slow && meanInt > SCALER.emergencyFactor * rf ? SCALER.emergencyHysteresis : SCALER.hysteresis;
if (now - this._lastChangeAt < hyst * 1000) return;
if (slow) {
if (this._autoDrops[idx] < 255) this._autoDrops[idx]++;
this._applyTier(TIER_ORDER[idx - 1], 'auto');
this._fillBefore = meanInt; this._fillChangedAt = now;
} else if (this._fastSince >= 0 && idx < TIER_ORDER.length - 1
&& now - this._fastSince >= SCALER.raiseAfter * 1000 * Math.pow(SCALER.raiseBackoff, this._autoDrops[idx + 1])) {
this._applyTier(TIER_ORDER[idx + 1], 'auto');
}
}
















_sampleRenderScale(now, meanInt, rf) {
const q = this._ctx.quality;
const L = RS.ladder;
const cur = q.renderScale > 0 ? q.renderScale : 1;
const k = rungIndex(cur);
if (now - this._rsChangedAt < RS.hysteresis * 1000) return false;
if (this._slowSince >= 0 && now - this._slowSince >= RS.dropAfter * 1000 && k < L.length - 1 && this.scalerGuard.dropOk) {
if (this._rsDrops[k] < 255) this._rsDrops[k]++;
this._setRenderScale(L[k + 1], 'auto', meanInt);
return true;
}
if (k > 0) {
const nx = L[k - 1];
const r = nx / cur;
const fits = meanInt * r * r <= RS.raiseMargin * SCALER.dropFactor * rf || meanInt <= SCALER.raiseFactor * rf;
if (fits) { if (this._rsFastSince < 0) this._rsFastSince = now; } else this._rsFastSince = -1;
if (this._rsFastSince >= 0 && now - this._rsFastSince >= RS.raiseAfter * 1000 * Math.pow(SCALER.raiseBackoff, this._rsDrops[k - 1])) {
this._setRenderScale(nx, 'auto', meanInt);
return true;
}
} else {
this._rsFastSince = -1;
}
return false;
}



_setRenderScale(s, reason, meanInt) {
const ctx = this._ctx;
const q = ctx.quality;
if (!q || !(s > 0)) return;
this._rsChangedAt = ctx.time ? ctx.time.now : 0;
this._rsFastSince = -1;
this._resetScalerWindow();
if (q.renderScale === s) return;
q.renderScale = s;
const render = ctx.render;
if (render && typeof render.setRenderScale === 'function') {
try { render.setRenderScale(s); } catch (err) { this._reportError('render.setRenderScale', err); }
} else {
this.requestRedraw();
}
this._diag('render scale ' + s + ' (' + reason + (meanInt > 0 ? ', mean ' + meanInt.toFixed(1) + ' ms' : '') + ')');
_scalePayload.scale = s;
_scalePayload.reason = reason;
_scalePayload.meanInt = meanInt > 0 ? meanInt : 0;
if (ctx.events) ctx.events.emit('quality:scale', _scalePayload);
}









_sampleSquadFill(now, meanInt, rf) {
const k = this._fillRung, before = this._fillBefore, since = now - this._fillChangedAt, squad = this._ctx.squad;
if (meanInt > SCALER.raiseFactor * rf) this._fillFastSince = -1;
else if (this._fillFastSince < 0) this._fillFastSince = now;
if (this._slowSince < 0 || !squad || squad.drawn < FILL.ladder[k]) this._fillSlowSince = -1;
else if (this._fillSlowSince < 0) this._fillSlowSince = now;
if (since < (before > 0 ? FILL.judgeAfter : FILL.hysteresis) * 1000) return;
let to = k;
if (before > 0) {
this._fillBefore = 0;
if (meanInt <= (1 - FILL.minGain) * before) return;
to = 0;
this._fillOff = true;
this._diag('squad fill off until the tier changes (auto, mean ' + before.toFixed(1) + ' → ' + meanInt.toFixed(1) + ' ms)');
} else if (!this._fillOff && k < FILL.ladder.length - 1 && this._fillSlowSince >= 0
&& now - this._fillSlowSince >= FILL.dropAfter * 1000 && this.scalerGuard.dropOk) {
to = k + 1;
this._fillBefore = meanInt;
if (this._fillDrops[k] < 255) this._fillDrops[k]++;
} else if (k > 0 && this._fillFastSince >= 0
&& now - this._fillFastSince >= FILL.raiseAfter * 1000 * Math.pow(SCALER.raiseBackoff, this._fillDrops[k - 1])) to = k - 1;
if (to === k) return;
this._fillRung = to;
this._fillChangedAt = now;
this._fillFastSince = -1;
this._applyFill();
this._diag('squad fill ' + FILL.ladder[to] + ' (auto, mean ' + meanInt.toFixed(1) + ' ms)');
}


_applyFill() {
const q = this._ctx.quality;
q.squadFill = q.software ? 0 : FILL.ladder[q.auto && q.tier === TIER_ORDER[0] ? this._fillRung : 0];
}

_applyTier(tier, reason) {
const q = this._ctx.quality;
if (TIER_ORDER.indexOf(tier) === -1) return;
q.tier = tier;
q.params = QUALITY_TIERS[tier];
this._fillBefore = 0; this._fillOff = false;
this._applyFill();
this._lastChangeAt = this._ctx.time.now;
this._resetScalerWindow();
this._emitQuality(reason);
this.requestRedraw();
}

_emitQuality(reason) {
const ctx = this._ctx;
const q = ctx.quality;
_qualityPayload.tier = q.tier;
_qualityPayload.params = q.params;
_qualityPayload.reason = reason;
this._diag('quality ' + q.tier + ' (' + reason + (q.auto ? ', auto' : ', manual') + ')');
if (ctx.events) ctx.events.emit('quality:change', _qualityPayload);
}





_writeDebugText(info) {
const ctx = this._ctx;
const ui = ctx.ui;
if (!ui || typeof ui.setDebugText !== 'function') return;
const time = ctx.time;
const q = ctx.quality;
const render = ctx.render;
const fps = this._fpsSmooth > 0 ? 1000 / this._fpsSmooth : 0;
const meanJs = this._winCount > 0 ? this._sumJs / this._winCount : ctx.debug.jsMs;
const calls = info && info.render ? info.render.calls : 0;
const tris = info && info.render ? info.render.triangles : 0;



const stats = this._drewFrame && render && render.callStats ? render.callStats : null;
const mainCalls = stats ? stats.main : calls;
const shadowCalls = stats ? stats.shadow : 0;
const postCalls = stats ? stats.post : 0;

const redCalls = stats ? mainCalls > BUDGET.mainCalls : calls > BUDGET.mainCalls + BUDGET.shadowCalls + BUDGET.postCalls;
const redJs = meanJs > BUDGET.jsMs;

let text = 'fps ' + fps.toFixed(1) + ' | refresh ' + time.refreshMs.toFixed(2) + ' ms (target ' + this.frameTargetMs.toFixed(2) + ') | js ' + meanJs.toFixed(2) + ' ms' + (redJs ? ' !!' : '') + '\n';
text += 'calls ' + calls + (stats ? ' (main ' + mainCalls + ' / shadow ' + shadowCalls + ' / post ' + postCalls + ')' : (this._drewFrame ? '' : ' (no draw)')) + (redCalls ? ' !!' : '') + ' | tris ' + tris
+ (stats && typeof stats.materials === 'number' ? ' | mats ' + stats.materials : '') + '\n';


const susMs = this._ivEma;
let clampMs = susMs * DT_FOLLOW;
if (clampMs < DT_CLAMP * 1000) clampMs = DT_CLAMP * 1000; else if (clampMs > DT_CLAMP_MAX * 1000) clampMs = DT_CLAMP_MAX * 1000;
text += 'tier ' + (q ? q.tier + (q.software ? ' sw' : '') : '?') + (q ? ' (max ' + q.maxAutoTier + (q.auto ? ', auto' : ', manual') + ')' : '')
+ ' | dpr ' + (render && render.size && typeof render.size.dpr === 'number' ? render.size.dpr.toFixed(2) : (q ? String(q.dpr) : '?'))
+ ' | rscale ' + (q && q.renderScale > 0 ? q.renderScale.toFixed(2) : '1.00')
+ ' | scale ' + time.scale.toFixed(2) + ' | state ' + ctx.state.current + (this._menuLite ? ' lite' : '') + ' | frame ' + time.frame + '\n';
text += 'sustained ' + susMs.toFixed(1) + ' ms | dt clamp ' + clampMs.toFixed(0) + ' ms\n';

const squad = ctx.squad, zombies = ctx.zombies, weapons = ctx.weapons, fx = ctx.fx;
text += 'squad ' + (squad ? squad.count + '/' + squad.drawn : '-')
+ ' | zombies ' + (zombies ? zombies.alive : '-')
+ ' | bullets ' + (weapons ? weapons.liveBullets : '-')

+ ' | shots/s ' + (ctx.debug.shotsPerSec >= 0 ? ctx.debug.shotsPerSec : '-') + (ctx.debug.laserBeams > 0 ? ' | beams ' + ctx.debug.laserBeams : '')
+ ' | particles ' + (fx && typeof fx.particleCount === 'number' ? fx.particleCount : '-')
+ ' | x ' + (ctx.world && typeof ctx.world.squadX === 'number' ? ctx.world.squadX.toFixed(2) : '-') + ' target ' + ctx.input.targetX.toFixed(2) + '\n';

const dropped = ctx.debug.dropped;
let droppedText = '';
for (const k in dropped) {
if (Object.prototype.hasOwnProperty.call(dropped, k) && dropped[k] > 0) droppedText += (droppedText ? ', ' : '') + k + ' ' + dropped[k];
}
if (droppedText) text += 'dropped: ' + droppedText + '\n';

const hist = ctx.debug.histograms;
for (const key in hist) {
if (!Object.prototype.hasOwnProperty.call(hist, key)) continue;
const arr = hist[key];
if (!arr || arr.length === 0) continue;
const last = arr[arr.length - 1];
let sum = 0;
for (let i = 0; i < arr.length; i++) sum += arr[i];
text += key + ' n=' + arr.length + ' mean ' + (sum / arr.length).toFixed(1) + ' last ' + (Number.isInteger(last) ? String(last) : last.toFixed(2)) + '\n';
}


const nd = this._diagN < DIAG.overlayLines ? this._diagN : DIAG.overlayLines;
for (let j = nd; j >= 1; j--) text += 'diag ' + this._diagLine(j) + '\n';

try {
ui.setDebugText(text);
const panel = ui.debugPanel;
if (panel && panel.classList) panel.classList.toggle('red', redCalls || redJs);
} catch (_) { }
}






_installDiag() {
if (typeof window === 'undefined' || window === null) return;
try {
window.addEventListener('pointerdown', this._onDiagPointer, true);
window.addEventListener('error', this._onDiagError, true);
window.addEventListener('unhandledrejection', this._onDiagRejection);
} catch (_) { }
try { if (typeof setInterval === 'function') this._diagWatch = setInterval(this._onDiagWatch, DIAG.watchdogMs); } catch (_) { this._diagWatch = 0; }
const fn = () => this.diagText(true);
try { window.__gateRushDiag = fn; this._diagFn = fn; } catch (_) { this._diagFn = null; }
const q = this._ctx.quality;
this._diag('engine init (tier ' + (q ? q.tier + (q.software ? ' sw' : '') + (q.auto ? ' auto' : ' manual') : '?')
+ ', focus ' + (this._hasFocus ? 'yes' : 'no') + ', visible ' + (this._visible ? 'yes' : 'no') + ')');
}


_diag(text) {
const i = this._diagHead;
this._diagT[i] = nowMs();
this._diagTxt[i] = text;
this._diagHead = i + 1 === DIAG.entries ? 0 : i + 1;
if (this._diagN < DIAG.entries) this._diagN++;
}


_diagLine(back) {
let i = this._diagHead - back;
if (i < 0) i += DIAG.entries;
return (this._diagT[i] / 1000).toFixed(2).padStart(8) + ' s  ' + this._diagTxt[i];
}


_diagPointer(e) {
if (!e) return;
if (e.isTrusted) { this._userInput = true; this.lastInputMs = nowMs(); }
const st = this._ctx.state;
this._diag('down ' + nodeTag(e.target) + ' ' + (e.pointerType || '') + ' (state ' + (st ? st.current : '?') + ')');
}


_diagState(p) {
if (!p) return;
this._diag('state ' + p.from + ' → ' + p.to);
if (p.to === 'title') this._userInput = false;
if (typeof setTimeout !== 'function') return;
if (this._diagScreenTimer) { try { clearTimeout(this._diagScreenTimer); } catch (_) { } }
try { this._diagScreenTimer = setTimeout(this._onDiagScreen, DIAG.screenDelayMs); } catch (_) { this._diagScreenTimer = 0; }
}


_diagWatchdog() {
if (this._diagStall || !this._visible || this._beginMs <= 0) return;
const gap = nowMs() - this._beginMs;
if (gap <= DIAG.stallMs) return;
this._diagStall = true;
this._diag('no frame for ' + Math.round(gap) + ' ms while visible (state ' + this._ctx.state.current + ', loop '
+ (this._running ? 'running' : 'stopped') + ', screens ' + this._visibleScreens() + ')');
}


_visibleScreens() {
try {
if (typeof document === 'undefined') return '?';
const list = document.querySelectorAll('#ui .screen:not([hidden])');
let s = '';
for (let i = 0; i < list.length; i++) s += (i ? ',' : '') + (list[i].id || '?');
return s || 'none';
} catch (_) { return '?'; }
}









diagText(log) {
const ctx = this._ctx;
const q = ctx.quality;
const r = ctx.render;
let canvas = '?';
try { const c = ctx.canvas; if (c) canvas = c.width + 'x' + c.height + ' (css ' + c.clientWidth + 'x' + c.clientHeight + ')'; } catch (_) { }
let focus = '?';
try { focus = typeof document !== 'undefined' && typeof document.hasFocus === 'function' ? (document.hasFocus() ? 'yes' : 'no') : '?'; } catch (_) { }
const lines = [];
lines.push('Gate Rush diagnostics — v' + ctx.version + ' · page time ' + (nowMs() / 1000).toFixed(2) + ' s');
lines.push('state ' + ctx.state.current + ' · screens ' + this._visibleScreens() + ' · visible ' + (this._visible ? 'yes' : 'no') + ' · focus ' + focus
+ ' · loop ' + (this._running ? 'running' : 'stopped') + (this._frameFailed ? ' (frame error)' : '')
+ ' · context ' + (this._contextLost ? 'LOST' : (this._gfxWarming ? 'warming' : 'ok')) + ' · frames ' + (ctx.time ? ctx.time.frame : 0) + ' · draws ' + this._draws);
lines.push('quality ' + (q ? q.tier + (q.software ? ' (software GL)' : '') + ' · ' + (q.auto ? 'auto' : 'manual') + ' · max ' + q.maxAutoTier + ' · detected ' + q.initialTier
+ ' · render scale ' + q.renderScale + ' · dpr ' + (r && r.size ? r.size.dpr.toFixed(3) : String(q.dpr)) : '?')
+ ' · canvas ' + canvas + ' · sustained frame ' + this._ivEma.toFixed(1) + ' ms' + (this._menuLite ? ' · lite menu' : ''));
lines.push('gpu ' + (r && r.gpu ? r.gpu : 'unknown'));
lines.push('--- last ' + this._diagN + ' events (seconds since page load) ---');
for (let j = this._diagN; j >= 1; j--) lines.push(this._diagLine(j));
const text = lines.join('\n');
if (log && typeof console !== 'undefined' && typeof console.info === 'function') console.info(text);
return text;
}









setTimeScale(scale, seconds) {
const time = this._ctx.time;
const s = clamp(Number.isFinite(scale) ? scale : 1, TIME_SCALE_MIN, 1);
time.scale = s;
time.slowmoLeft = s < 1 && Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
const audio = this._ctx.audio;
if (audio && typeof audio.setTimeScale === 'function') {
try { audio.setTimeScale(s); } catch (_) { }
}
}



pause(data) {
const ctx = this._ctx;
if (!ctx.state.is('playing')) return;
this._clearTransientInput();
this._pauseEma = this._ivEma;
this._diag('pause');
ctx.state.set('paused', data);
const audio = ctx.audio;
if (audio && typeof audio.duck === 'function') {
try { audio.duck(MUSIC.duck.pause, 0); } catch (_) { }
}
this._lastPausedDraw = 0;
this.requestRedraw();
this.measureRefresh();
if (ctx.events) ctx.events.emit('pause', data != null ? data : _emptyPayload);
}


resume() {
const ctx = this._ctx;
if (!ctx.state.is('paused')) return;
if (this._contextLost || this._gfxWarming) return;
this._clearTransientInput();
this._diag('resume');
ctx.state.set('playing');
const audio = ctx.audio;
if (audio && typeof audio.duck === 'function') {
try { audio.duck(0, 0); } catch (_) { }
}
this._resetScalerWindow();
this.requestRedraw();
if (ctx.events) ctx.events.emit('resume', _emptyPayload);
}


requestRedraw() {
const render = this._ctx.render;
if (render) render.dirty = true;
}


resetLevelClock() {
this._ctx.time.levelTime = 0;
}







inputIdleS() {
return (nowMs() - this.lastInputMs) / 1000;
}







setQuality(tier) {
const q = this._ctx.quality;
if (!q) return;
if (tier === 'auto') {
if (q.auto) return;
q.auto = true;
this._autoDrops.fill(0);
this._rsDrops.fill(0);
this._fillDrops.fill(0);
this._fillRung = 0;
this._fillBefore = 0; this._fillOff = false;
this._applyFill();
this._diag('quality auto (from ' + q.tier + ', detected ' + q.initialTier + ')');
if (tierIndex(q.tier) > tierIndex(q.initialTier)) this._applyTier(q.initialTier, 'auto');
this._setRenderScale(q.software ? RS.softwareStart : 1, 'auto', 0);
this._resetScalerWindow();
return;
}
if (TIER_ORDER.indexOf(tier) === -1) {
warnOnce('engine.badTier.' + tier, 'setQuality: unknown tier "' + tier + '"');
return;
}
q.auto = false;
this._setRenderScale(1, 'manual', 0);
this._applyFill();
if (tier === q.tier) return;
this._applyTier(tier, 'manual');
}


freezeQuality(seconds) {
const q = this._ctx.quality;
if (!q || !Number.isFinite(seconds)) return;
const until = this._ctx.time.theatre + seconds * 1000;
if (until > q.frozenUntil) q.frozenUntil = until;
this._resetScalerWindow();
}


lockInput(locked) {
this._ctx.input.locked = !!locked;
if (locked) this._kbRelease();
}



resetSteering() {
const input = this._ctx.input;
input.targetX = 0;
input.steerDx = 0;
this._kbDir = 0;
this._kbTap = 0;
this._aiming = input.aiming = false;
input.aimTargetX = input.aimX = this._actX = 0;
this.scalerGuard.exemptMs = 0; this.scalerGuard.dropOk = true;
}






setInputMode(mode, opts) {
const input = this._ctx.input;
const aim = mode === 'aim';
if (mode !== 'steer' && !aim) { warnOnce('engine.inputMode.' + mode, 'setInputMode: unknown mode ' + mode); return; }
this._kbRelease();
input.steerDx = 0;
this._aiming = input.aiming = aim;
if (aim) {
const o = opts || AIM, a = this._aim;
a.range = o.range > 0 ? o.range : AIM.range; a.k = (o.k > 0 ? o.k : AIM.k) / STEER.k; a.follow = o.follow > 0 ? o.follow : AIM.follow;
a.maxSpeed = o.maxSpeed > 0 ? o.maxSpeed : AIM.maxSpeed; a.keySpeed = o.keySpeed > 0 ? o.keySpeed : AIM.keySpeed;
a.dragTop = o.dragTop >= 0 ? o.dragTop : AIM.dragTop;
input.aimTargetX = input.aimX = clamp(Number.isFinite(o.x) ? o.x : input.aimTargetX, -a.range, a.range);
}
this._actX = aim ? input.aimTargetX : input.targetX;
}


get inputMode() { return this._aiming ? 'aim' : 'steer'; }






get sustainedFrameMs() { return this._ivEma; }






getSteerK() {
const ctx = this._ctx;
let w = 0, h = 0;
const render = ctx.render;
if (render && render.size && render.size.w > 0 && render.size.h > 0) { w = render.size.w; h = render.size.h; }
else if (ctx.app && ctx.app.clientWidth > 0 && ctx.app.clientHeight > 0) { w = ctx.app.clientWidth; h = ctx.app.clientHeight; }
else { w = REF_WIDTH_PX; h = REF_HEIGHT_PX; }
if (w / h >= WORLD.camera.portraitBelow) {
const lw = STEER.landscapeWidthFactor * h;
if (lw > 0 && lw < w) w = lw;
}
return STEER.k / (STEER.kFraction * w) * this._sensitivity;
}


get contextLost() { return this._contextLost; }


get running() { return this._running; }
}
