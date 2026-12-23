/* Gate Rush 1.7.2 (c) 2026 mrvk64. All rights reserved. */












import { UPGRADES, LEVEL_TYPES, HARD } from './data.js';
import { storage, warnOnce, clamp } from './util.js';






const SAVE_KEY = 'gaterush.v1';

const SAVE_VERSION = 2;

const FLUSH_DEBOUNCE_MS = 250;

const MAX_LEVEL_KEY = 9999;


const PROFILE_FIELD = Object.freeze({ squad: 'startSquad', fireRate: 'fireRate', damage: 'damage', coinMult: 'coinMult', bossDamage: 'bossDamage' });

const UPGRADE_IDS = Object.freeze(Object.keys(UPGRADES));


const TYPE_KEYS = Object.freeze(Object.keys(LEVEL_TYPES).filter((k) => LEVEL_TYPES[k] && typeof LEVEL_TYPES[k].base === 'string'));

const MODE_FIELDS = Object.freeze(['runs', 'clears', 'kills', 'bestKills', 'metAtFrontier']);
const BESTS = Object.freeze(['bestSurvivors', 'bestScore', 'bestCoins', 'metric']);
const newMode = () => MODE_FIELDS.reduce((m, f) => { m[f] = 0; return m; }, {});

const HARD_ALL = (1 << HARD.mods.length) - 1;
const markOf = (m) => { let n = 0; for (let b = m & HARD_ALL; b; b >>= 1) n += b & 1; return n; };
const rankH = (h) => (h ? markOf(h.m) * 4e6 + h.s * 1e6 + Math.min(h.b, 1e6 - 1) : -1);
const fixH = (h) => { h.s = clamp(uint(h.s, 0), 0, 3); h.m = uint(h.m, 0); h.b = uint(h.b, 0); };


const QUALITY_VALUES = Object.freeze(['auto', 'low', 'med', 'high']);


const FLUSH_EVENTS = Object.freeze(['level:complete', 'level:failed', 'endless:end', 'shop:buy', 'settings:change', 'hint:show']);


const P_CHANGE = { reason: '' };






export function defaultSave(now) {
const t = Number.isFinite(now) ? now : 0;
const upgrades = {};
for (let i = 0; i < UPGRADE_IDS.length; i++) upgrades[UPGRADE_IDS[i]] = 0;
const modes = {};
for (let i = 0; i < TYPE_KEYS.length; i++) modes[TYPE_KEYS[i]] = newMode();
return {
v: SAVE_VERSION,
createdAt: t,
updatedAt: t,
coins: 0,
upgrades,
highestUnlocked: 1,
levels: {},
modes,
endless: { bestDistance: 0, bestScore: 0, runs: 0 },
hints: {},


settings: { sound: 100, music: 70, haptics: true, quality: 'auto', reducedMotion: null, hcGates: false, largeText: false, sensitivity: 1,
nightBright: false, leftHanded: false, hardMods: HARD_ALL },
stats: { runs: 0, kills: 0, gatesPassed: 0, coinsEarned: 0, playSeconds: 0 },
lastRunIncome: 0,
};
}

function isPlainObject(v) {
return v !== null && typeof v === 'object' && !Array.isArray(v);
}


function num(v, fallback, min) {
const n = typeof v === 'number' ? v : (typeof v === 'string' ? parseFloat(v) : NaN);
if (!Number.isFinite(n)) return fallback;
return min !== undefined && n < min ? min : n;
}


function uint(v, fallback) {
const n = num(v, NaN, 0);
return Number.isFinite(n) ? Math.floor(n) : fallback;
}






function fillDefaults(target, defaults) {
const keys = Object.keys(defaults);
for (let i = 0; i < keys.length; i++) {
const k = keys[i];
const d = defaults[k];
const t = target[k];
if (isPlainObject(d)) {
if (!isPlainObject(t)) target[k] = cloneDefault(d);
else fillDefaults(t, d);
} else if (t === undefined) {
target[k] = d;
}
}
return target;
}

function cloneDefault(d) {
if (!isPlainObject(d)) return d;
const out = {};
const keys = Object.keys(d);
for (let i = 0; i < keys.length; i++) out[keys[i]] = cloneDefault(d[keys[i]]);
return out;
}





const MIGRATIONS = [
function v0toV1(data, defaults) {
fillDefaults(data, defaults);
},

function v1toV2(data, defaults) {
fillDefaults(data, defaults);
let clears = 0;
const keys = Object.keys(data.levels);
for (let i = 0; i < keys.length; i++) {
const rec = data.levels[keys[i]];
if (!isPlainObject(rec)) continue;
if (typeof rec.t !== 'string') rec.t = 'standard';
if (!Number.isFinite(rec.metric)) rec.metric = uint(rec.bestSurvivors, 0);
clears += uint(rec.clears, 0);
}
const m = data.modes.standard;
if (isPlainObject(m) && !(m.metAtFrontier > 0)) { m.clears = clears; m.runs = Math.max(uint(m.runs, 0), clears); m.metAtFrontier = 1; }
},
];





export function migrate(input, now) {
const defaults = defaultSave(now);
const data = isPlainObject(input) ? input : {};
let v = uint(data.v, 0);
while (v < SAVE_VERSION) {
const step = MIGRATIONS[v];
if (typeof step === 'function') step(data, defaults);
v++;
data.v = v;
}

fillDefaults(data, defaults);
sanitize(data, defaults, now);
return data;
}


function sanitize(d, defaults, now) {
d.v = Math.max(SAVE_VERSION, uint(d.v, SAVE_VERSION));
d.createdAt = num(d.createdAt, defaults.createdAt, 0);
d.updatedAt = num(d.updatedAt, defaults.updatedAt, 0);
if (d.createdAt === 0 && Number.isFinite(now)) d.createdAt = now;
d.coins = Math.round(num(d.coins, 0, 0));
d.lastRunIncome = Math.round(num(d.lastRunIncome, 0, 0));


const up = isPlainObject(d.upgrades) ? d.upgrades : (d.upgrades = {});
for (let i = 0; i < UPGRADE_IDS.length; i++) {
const id = UPGRADE_IDS[i];
up[id] = clamp(uint(up[id], 0), 0, UPGRADES[id].ranks);
}


if (!isPlainObject(d.levels)) d.levels = {};
const levelKeys = Object.keys(d.levels);
let cleared = 0;
for (let i = 0; i < levelKeys.length; i++) {
const key = levelKeys[i];
const n = uint(key, 0);
const rec = d.levels[key];
if (n < 1 || n > MAX_LEVEL_KEY || !isPlainObject(rec)) { delete d.levels[key]; continue; }
rec.stars = clamp(uint(rec.stars, 0), 0, 3);
rec.bestSurvivors = uint(rec.bestSurvivors, 0);
rec.bestScore = uint(rec.bestScore, 0);
rec.bestCoins = uint(rec.bestCoins, 0);
rec.clears = uint(rec.clears, 0);

if (typeof rec.t !== 'string' || !rec.t) rec.t = 'standard';
rec.metric = uint(rec.metric, rec.bestSurvivors);
if (rec.prev !== undefined && !isPlainObject(rec.prev)) delete rec.prev;
else if (rec.prev) {
if (typeof rec.prev.t !== 'string' || !rec.prev.t) rec.prev.t = 'standard';
for (let b = 0; b < BESTS.length; b++) rec.prev[BESTS[b]] = uint(rec.prev[BESTS[b]], 0);
}
if (rec.h !== undefined) { if (isPlainObject(rec.h)) fixH(rec.h); else delete rec.h; }
if ((rec.stars >= 1 || rec.clears >= 1) && n > cleared) cleared = n;
}


if (!isPlainObject(d.modes)) d.modes = cloneDefault(defaults.modes);
for (let i = 0; i < TYPE_KEYS.length; i++) {
const m = isPlainObject(d.modes[TYPE_KEYS[i]]) ? d.modes[TYPE_KEYS[i]] : (d.modes[TYPE_KEYS[i]] = {});
for (let f = 0; f < MODE_FIELDS.length; f++) m[MODE_FIELDS[f]] = uint(m[MODE_FIELDS[f]], 0);
}




d.highestUnlocked = clamp(uint(d.highestUnlocked, 1), 1, Math.min(MAX_LEVEL_KEY, cleared + 1));


if (!isPlainObject(d.endless)) d.endless = cloneDefault(defaults.endless);
d.endless.bestDistance = uint(d.endless.bestDistance, 0);
d.endless.bestScore = uint(d.endless.bestScore, 0);
d.endless.runs = uint(d.endless.runs, 0);


if (!isPlainObject(d.hints)) d.hints = {};
const hintKeys = Object.keys(d.hints);
for (let i = 0; i < hintKeys.length; i++) {
if (d.hints[hintKeys[i]]) d.hints[hintKeys[i]] = true;
else delete d.hints[hintKeys[i]];
}


if (!isPlainObject(d.settings)) d.settings = cloneDefault(defaults.settings);
const s = d.settings;
s.sound = clamp(Math.round(num(s.sound, defaults.settings.sound)), 0, 100);
s.music = clamp(Math.round(num(s.music, defaults.settings.music)), 0, 100);
s.haptics = s.haptics === undefined ? defaults.settings.haptics : !!s.haptics;
s.quality = QUALITY_VALUES.indexOf(s.quality) === -1 ? defaults.settings.quality : s.quality;
s.reducedMotion = (s.reducedMotion === null || s.reducedMotion === undefined) ? null : !!s.reducedMotion;
s.hcGates = !!s.hcGates;
s.largeText = !!s.largeText;
s.nightBright = !!s.nightBright;
s.leftHanded = !!s.leftHanded;
s.hardMods = coerceSetting('hardMods', s.hardMods, defaults.settings);
const sens = num(s.sensitivity, defaults.settings.sensitivity);
s.sensitivity = sens > 0 ? sens : defaults.settings.sensitivity;


if (!isPlainObject(d.stats)) d.stats = cloneDefault(defaults.stats);
const statKeys = Object.keys(defaults.stats);
for (let i = 0; i < statKeys.length; i++) {
const k = statKeys[i];
d.stats[k] = num(d.stats[k], 0, 0);
}
}


function coerceSetting(key, value, defaults) {
switch (key) {
case 'sound':
case 'music':
return clamp(Math.round(num(value, defaults[key])), 0, 100);
case 'haptics':
case 'hcGates':
case 'largeText':
case 'nightBright':
case 'leftHanded':
return !!value;
case 'reducedMotion':
return (value === null || value === undefined) ? null : !!value;
case 'quality': {
const q = String(value).toLowerCase();
return QUALITY_VALUES.indexOf(q) === -1 ? defaults.quality : q;
}
case 'hardMods': return (uint(value, 0) & HARD_ALL) || defaults.hardMods;
case 'sensitivity': {
const v = num(value, defaults.sensitivity);
return v > 0 ? v : defaults.sensitivity;
}
default:
return value;
}
}

function nowMs() {
try { return Date.now(); } catch (_) { return 0; }
}


const CORRUPT_KEY = SAVE_KEY + '.corrupt';


const SETTINGS_DEFAULTS = Object.freeze(defaultSave(0).settings);


function setTimer(fn, ms) {
try {
if (typeof setTimeout === 'function') return setTimeout(fn, ms);
} catch (_) { }
return null;
}

function clearTimer(id) {
if (id === null) return;
try { if (typeof clearTimeout === 'function') clearTimeout(id); } catch (_) { }
}





export class SaveStore {
constructor(ctx) {
this.ctx = ctx;
this._data = defaultSave(nowMs());
this._loaded = false;
this._fresh = false;
this._dirty = false;
this._timer = null;
this._volatile = !!storage.volatile;
this._unsubs = [];
this._domBound = false;
this._onTimer = () => { this._timer = null; this._write(); };
this._onFlushEvent = () => { this.flush(); };
this._onVisibility = () => {
let hidden = false;
try { hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden'; } catch (_) { hidden = false; }
if (hidden) this.flushNow();
};
this._onPageHide = () => { this.flushNow(); };
}


init() {
this._bind();
return this;
}






load() {
const now = nowMs();
let raw = null;
try { raw = storage.get(SAVE_KEY); } catch (_) { raw = null; }
let parsed = null;
let fresh = false;
if (raw === null || raw === undefined || raw === '') {
fresh = true;
} else {
try {
parsed = JSON.parse(raw);
} catch (_) {
parsed = null;
warnOnce('save.corrupt', 'Save data was unreadable; starting a fresh profile (backup kept under ' + CORRUPT_KEY + ')');
try { storage.set(CORRUPT_KEY, raw); } catch (_) { }
}
if (!isPlainObject(parsed)) fresh = true;
}
let data;
try {
data = fresh ? defaultSave(now) : migrate(parsed, now);
} catch (_) {
data = defaultSave(now);
fresh = true;
}
this._data = data;
this._loaded = true;
this._fresh = fresh;
this._volatile = this._volatile || !!storage.volatile;
this._bind();
this._syncProfile();

let same = false;
if (!fresh) {
try { same = raw === JSON.stringify(data); } catch (_) { same = false; }
}
if (!same) this.flush();
this._changed('load');
}


flush() {
this._dirty = true;
if (this._timer !== null) return;
this._timer = setTimer(this._onTimer, FLUSH_DEBOUNCE_MS);
if (this._timer === null) this._write();
}


flushNow() {
clearTimer(this._timer);
this._timer = null;
if (this._dirty) this._write();
}


get data() { return this._data; }


get settings() { return this._data.settings; }


get volatile() { return this._volatile || !!storage.volatile; }


get loaded() { return this._loaded; }


get fresh() { return this._fresh; }






profile() {
const up = this._data.upgrades || {};
const ranks = {};
const out = { startSquad: 0, fireRate: 0, damage: 0, coinMult: 0, bossDamage: 0, ranks };
for (let i = 0; i < UPGRADE_IDS.length; i++) {
const id = UPGRADE_IDS[i];
const u = UPGRADES[id];
const r = clamp(uint(up[id], 0), 0, u.ranks);
ranks[id] = r;
out[PROFILE_FIELD[id]] = u.effect(r);
}
return out;
}






addCoins(n) {
const v = Math.round(num(n, 0));
if (v <= 0) return;
this._data.coins = Math.max(0, uint(this._data.coins, 0) + v);
this._commit('coins');
}


spend(n) {
const v = Math.round(num(n, NaN));
if (!Number.isFinite(v) || v < 0) return false;
const have = uint(this._data.coins, 0);
if (have < v) return false;
if (v === 0) return true;
this._data.coins = have - v;
this._commit('coins');
return true;
}


setUpgrade(id, rank) {
const u = UPGRADES[id];
if (!u || PROFILE_FIELD[id] === undefined) {
warnOnce('save.upgrade.' + id, 'SaveStore.setUpgrade: unknown upgrade id "' + id + '"');
return;
}
const r = clamp(uint(rank, 0), 0, u.ranks);
this._data.upgrades[id] = r;
this._syncProfile();
this._commit('upgrade');
}





recordLevel(level, r) {
const n = uint(level, 0);
if (n < 1 || n > MAX_LEVEL_KEY) return;
const res = isPlainObject(r) ? r : {};
const stars = clamp(uint(res.stars, 0), 0, 3);
const tk = typeof res.typeKey === 'string' && res.typeKey ? res.typeKey : 'standard';
const levels = this._data.levels;
const key = String(n);
let rec = levels[key];
if (!isPlainObject(rec)) {
rec = { stars: 0, bestSurvivors: 0, bestScore: 0, bestCoins: 0, clears: 0, t: tk, metric: 0 };
levels[key] = rec;
}
if (stars >= 1 && rec.t !== tk) {
rec.prev = { t: rec.t };
for (let b = 0; b < BESTS.length; b++) { rec.prev[BESTS[b]] = uint(rec[BESTS[b]], 0); rec[BESTS[b]] = 0; }
if (rec.h) { rec.prev.h = rec.h; delete rec.h; }
rec.t = tk;
}
rec.stars = Math.max(uint(rec.stars, 0), stars);
if (rec.t === tk) {
rec.bestSurvivors = Math.max(uint(rec.bestSurvivors, 0), uint(res.survivors, 0));
rec.bestScore = Math.max(uint(rec.bestScore, 0), uint(res.score, 0));
rec.bestCoins = Math.max(uint(rec.bestCoins, 0), uint(res.coins, 0));
rec.metric = Math.max(uint(rec.metric, 0), uint(res.metric !== undefined ? res.metric : res.survivors, 0));
}
if (stars >= 1) {
rec.clears = uint(rec.clears, 0) + 1;
const next = Math.min(MAX_LEVEL_KEY, n + 1);
if (next > this._data.highestUnlocked) this._data.highestUnlocked = next;
const m = this._modeOf(tk);
if (m) m.clears = uint(m.clears, 0) + 1;
}
this._commit('level');
}



isReplay(level, typeKey, skip) {
const n = uint(level, 0);
const rec = this._data.levels[String(n)];
if (!isPlainObject(rec) || !(uint(rec.clears, 0) > 0)) return false;
return rec.t === (typeKey || 'standard') || (Array.isArray(skip) ? skip : LEVEL_TYPES.retypeRewardSkip).indexOf(n) !== -1;
}


hardOpen(n) {
const d = this._data, r = d.levels[n], u = d.levels[HARD.unlock];
return !!u && u.stars > 0 && n >= HARD.from && n <= d.highestUnlocked && (n === d.highestUnlocked || (!!r && r.stars > 0));
}

hardOf(n) { const r = this._data.levels[n]; return r && isPlainObject(r.h) ? r.h : null; }

markOf(m) { return markOf(m); }


recordHard(n, stars, m, b) {
const h = this.hardOf(n), nh = { s: clamp(uint(stars, 0), 0, 3), m: uint(m, 0), b: uint(b, 0) };
if (rankH(nh) > rankH(h)) this._data.levels[n].h = nh;
this._commit('level');
return !h || markOf(m) > markOf(h.m);
}


meetType(typeKey) {
const m = this._modeOf(typeKey);
if (m && !(m.metAtFrontier > 0)) {
m.metAtFrontier = Math.max(1, uint(this._data.highestUnlocked, 1));
this._commit('mode');
}
return m;
}


recordModeRun(typeKey, kills) {
const m = this._modeOf(typeKey);
if (!m) return;
const k = uint(kills, 0);
m.runs = uint(m.runs, 0) + 1;
m.kills = uint(m.kills, 0) + k;
m.bestKills = Math.max(uint(m.bestKills, 0), k);
this._commit('mode');
}


recordEndless(r) {
const res = isPlainObject(r) ? r : {};
const e = this._data.endless;
e.bestDistance = Math.max(uint(e.bestDistance, 0), Math.round(num(res.distance, 0, 0)));
e.bestScore = Math.max(uint(e.bestScore, 0), Math.round(num(res.score, 0, 0)));
e.runs = uint(e.runs, 0) + 1;
this._commit('endless');
}


addStats(partial) {
if (!isPlainObject(partial)) return;
const stats = this._data.stats;
let changed = false;
const keys = Object.keys(stats);
for (let i = 0; i < keys.length; i++) {
const k = keys[i];
const v = num(partial[k], NaN);
if (!Number.isFinite(v) || v <= 0) continue;
stats[k] = num(stats[k], 0, 0) + v;
changed = true;
}
if (changed) this._commit('stats');
}


markHint(id) {
if (typeof id !== 'string' || id === '') return;
if (this._data.hints[id] === true) return;
this._data.hints[id] = true;
this._commit('hint');
}


hintDone(id) {
return typeof id === 'string' && this._data.hints[id] === true;
}


setSetting(key, value) {
if (!Object.prototype.hasOwnProperty.call(SETTINGS_DEFAULTS, key)) {
warnOnce('save.setting.' + key, 'SaveStore.setSetting: unknown setting "' + key + '"');
return;
}
const s = this._data.settings;
const v = coerceSetting(key, value, SETTINGS_DEFAULTS);
if (s[key] === v) return;
s[key] = v;
this._commit('settings');
}


setLastIncome(n) {
const v = Math.max(0, Math.round(num(n, 0)));
if (v === this._data.lastRunIncome) return;
this._data.lastRunIncome = v;
this._commit('income');
}


reset() {
clearTimer(this._timer);
this._timer = null;
this._data = defaultSave(nowMs());
this._syncProfile();
this._dirty = true;
this._write();
this._changed('reset');
}


dispose() {
this.flushNow();
for (let i = 0; i < this._unsubs.length; i++) {
try { this._unsubs[i](); } catch (_) { }
}
this._unsubs.length = 0;
if (this._domBound) {
try {
if (typeof document !== 'undefined') {
document.removeEventListener('visibilitychange', this._onVisibility);
document.removeEventListener('freeze', this._onPageHide);
}
} catch (_) { }
try {
if (typeof window !== 'undefined') window.removeEventListener('pagehide', this._onPageHide);
} catch (_) { }
this._domBound = false;
}
}






_bind() {
const events = this.ctx && this.ctx.events;
if (this._unsubs.length === 0 && events && typeof events.on === 'function') {
for (let i = 0; i < FLUSH_EVENTS.length; i++) {
const off = events.on(FLUSH_EVENTS[i], this._onFlushEvent);
if (typeof off === 'function') this._unsubs.push(off);
}
}
if (this._domBound) return;
let bound = false;
try {
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
document.addEventListener('visibilitychange', this._onVisibility);
document.addEventListener('freeze', this._onPageHide);
bound = true;
}
} catch (_) { }
try {
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
window.addEventListener('pagehide', this._onPageHide);
bound = true;
}
} catch (_) { }
this._domBound = bound;
}

_syncProfile() {
if (this.ctx) this.ctx.profile = this.profile();
}


_modeOf(typeKey) {
if (TYPE_KEYS.indexOf(typeKey) === -1) return null;
const modes = isPlainObject(this._data.modes) ? this._data.modes : (this._data.modes = {});
if (!isPlainObject(modes[typeKey])) modes[typeKey] = newMode();
return modes[typeKey];
}


_commit(reason) {
this.flush();
this._changed(reason);
}

_changed(reason) {
const events = this.ctx && this.ctx.events;
if (!events || typeof events.emit !== 'function') return;
P_CHANGE.reason = reason;
events.emit('save:change', P_CHANGE);
}


_write() {
this._dirty = false;
const d = this._data;
d.updatedAt = nowMs();
let json = null;
try {
json = JSON.stringify(d);
} catch (_) {
json = null;
}
if (json === null) {
warnOnce('save.serialise', 'SaveStore: the save could not be serialised; keeping it in memory');
this._volatile = true;
return;
}
let ok = false;
try { ok = storage.set(SAVE_KEY, json); } catch (_) { ok = false; }
if (!ok) this._volatile = true;
}
}
