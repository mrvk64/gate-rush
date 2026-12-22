/* Gate Rush 1.7.1 (c) 2026 mrvk64. All rights reserved. */







import { Rng, warnOnce, storage } from './util.js';
import { STRINGS, WORLD } from './data.js';
import { EventBus, Engine } from './engine.js';
import { SaveStore } from './save.js';
import { UI } from './ui.js';
import { RenderSystem } from './render.js';
import { ModelLibrary } from './models.js';
import { AudioSystem } from './audio.js';
import { Fx } from './fx.js';
import { Squad } from './squad.js';
import { Zombies } from './zombies.js';
import { CrowdSystem } from './crowd.js';
import { BossSystem } from './boss.js';
import { Gates } from './gates.js';
import { Pickups } from './pickups.js';
import { Weapons } from './weapons.js';
import { Troops } from './troops.js';
import { HoldSystem } from './hold.js';
import { ChaseSystem } from './chase.js';
import { EscortSystem } from './escort.js';
import { LevelRunner } from './level.js';

const VERSION = '1.7.1';
const RNG_BOOT_SEED = 1;
const RNG_FX_FORK = 7;
const MAX_LEVEL_PARAM = 999;







const PROGRESS = Object.freeze({
uiReady: 0.04, renderFrom: 0.05, renderTo: 0.30, models: 0.39, audio: 0.43, engine: 0.44, systemsTo: 0.63,
warmFrom: 0.63, warmTo: 0.90, prewarmTo: 0.98, done: 1,
});


const STEP = Object.freeze({ page: 0, textures: 1, models: 2, audio: 3, systems: 4, shaders: 5, ui: 6 });
const YIELD_FALLBACK_MS = 100;
const WARMUP_TIMEOUT_MS = 8000;
const WARMUP_TICK_MS = 100;
const WARMUP_CREEP = 0.15;
const WARMUP_CREEP_AHEAD = 0.25;


const PREWARM_TIMEOUT_MS = 5000;



const SYSTEMS_SLICE_MS = 16;

const SYSTEMS_ALONE_MS = 100;





const SYSTEMS = Object.freeze([
['fx', Fx, 136], ['squad', Squad, 28], ['zombies', Zombies, 9], ['crowd', CrowdSystem, 10], ['boss', BossSystem, 266],
['gates', Gates, 33], ['pickups', Pickups, 16], ['weapons', Weapons, 8], ['troops', Troops, 13], ['hold', HoldSystem, 10],
['chase', ChaseSystem, 4], ['escort', EscortSystem, 4],
['level', LevelRunner, 76],
]);


let ctx = null;
let fatalShown = false;





function errorMessage(err) {
if (err === null || err === undefined) return STRINGS.errors.fatal;
if (typeof err === 'string') return err;
if (typeof err.message === 'string' && err.message.length > 0) return err.message;
if (err.reason) return errorMessage(err.reason);
try { return String(err); } catch (_) { return STRINGS.errors.fatal; }
}





export function showFatal(err) {
const msg = errorMessage(err);
warnOnce('fatal:' + msg, 'fatal: ' + msg + (err && err.stack ? '\n' + err.stack : ''));
let shown = false;
if (ctx && ctx.ui && typeof ctx.ui.showError === 'function') {
try { ctx.ui.showError(msg, true); shown = true; } catch (_) { shown = false; }
}
if (!shown) {
try {
const box = document.getElementById('error-box');
const text = document.getElementById('error-text');
if (text) text.textContent = msg;
if (box) box.hidden = false;
const btn = document.getElementById('btn-reload');
if (btn && !btn.dataset.wired) {
btn.dataset.wired = '1';
btn.addEventListener('click', () => { try { location.reload(); } catch (_) { } });
}
} catch (_) { }
}
if (!fatalShown && ctx && ctx.events) {
fatalShown = true;
try { ctx.events.emit('error', { message: msg, fatal: true }); } catch (_) { }
}
fatalShown = true;
}

function installErrorHooks() {
if (typeof window === 'undefined') return;
window.onerror = function onError(message, source, lineno, colno, error) {
showFatal(error || message);
return false;
};
window.onunhandledrejection = function onRejection(e) {
showFatal(e && e.reason !== undefined ? e.reason : e);
};
}







export function parseParams(search) {
const cfg = { debug: false, level: null, seed: null, quality: null, nomusic: false, endless: false, reset: false, isArtifact: false, type: null };
let params = null;
try { params = new URLSearchParams(search || ''); } catch (_) { return cfg; }
const flag = (key) => {
const v = params.get(key);
return v !== null && v !== '0' && v.toLowerCase() !== 'false' && v.toLowerCase() !== 'no';
};
cfg.debug = flag('debug');
cfg.nomusic = flag('nomusic');
cfg.endless = flag('endless');
cfg.reset = flag('reset');
const level = parseInt(params.get('level') || '', 10);
cfg.level = Number.isFinite(level) && level >= 1 && level <= MAX_LEVEL_PARAM ? level : null;
const seed = parseInt(params.get('seed') || '', 10);
cfg.seed = Number.isFinite(seed) ? (seed >>> 0) : null;
const q = (params.get('quality') || '').toLowerCase();
if (q === 'low' || q === 'med' || q === 'high') cfg.quality = q;
else if (q === 'medium' || q === 'mid') cfg.quality = 'med';
const type = params.get('type');
if (type) cfg.type = type;
return cfg;
}





function progress(t) {
if (ctx && ctx.ui && typeof ctx.ui.setBootProgress === 'function') {
try { ctx.ui.setBootProgress(t); } catch (_) { }
}
}


function caption(step) {
if (ctx && ctx.ui && typeof ctx.ui.setBootCaption === 'function') {
try { ctx.ui.setBootCaption(step); } catch (_) { }
}
}

function nowMs() {
try { if (typeof performance !== 'undefined' && typeof performance.now === 'function') return performance.now(); } catch (_) { }
return Date.now();
}






function dropResetParam() {
try {
if (typeof location === 'undefined' || typeof history === 'undefined' || typeof history.replaceState !== 'function') return;
const url = new URL(location.href);
if (!url.searchParams.has('reset')) return;
url.searchParams.delete('reset');
history.replaceState(history.state, '', url.pathname + url.search + url.hash);
} catch (_) { }
}


function capped(p, ms, onTimeout) {
let timer = 0;
return Promise.race([
Promise.resolve(p).catch((err) => { warnOnce('boot.capped', 'boot step failed: ' + errorMessage(err)); }),
new Promise((resolve) => { timer = setTimeout(() => { if (onTimeout) onTimeout(); resolve(); }, ms); }),
]).finally(() => { if (timer) clearTimeout(timer); });
}





function yieldFrame() {
return new Promise((resolve) => {
let done = false;
const finish = () => { if (!done) { done = true; resolve(); } };
try {
if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { setTimeout(finish, 0); });
} catch (_) { }
setTimeout(finish, YIELD_FALLBACK_MS);
});
}









async function warmRender(render) {
const span = PROGRESS.warmTo - PROGRESS.warmFrom;
let f = PROGRESS.warmFrom;
let reported = -1;
progress(f);
if (!render) return;
const onProgress = (t) => {
const u = Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0;
const v = PROGRESS.warmFrom + span * u;
if (v > reported) reported = v;
if (v > f) { f = v; progress(f); }
};
let p = null;
try {
if (typeof render.warmup === 'function') {
p = render.warmup(onProgress);
} else if (render.renderer && typeof render.renderer.compileAsync === 'function' && render.scene && render.camera) {
p = Promise.resolve(render.renderer.compileAsync(render.scene, render.camera)).then(async () => {
onProgress(0.6);
await yieldFrame();
if (typeof render.draw === 'function') render.draw();
onProgress(1);
});
}
} catch (err) {
warnOnce('boot.warmup', 'render warm-up failed: ' + errorMessage(err));
p = null;
}
if (p && typeof p.then === 'function') {
let tick = 0;
try {
tick = setInterval(() => {
const ceil = reported < 0 ? PROGRESS.warmTo : Math.min(PROGRESS.warmTo, reported + span * WARMUP_CREEP_AHEAD);
if (ceil > f) { f += (ceil - f) * WARMUP_CREEP; progress(f); }
}, WARMUP_TICK_MS);
await capped(p, WARMUP_TIMEOUT_MS, () => {
warnOnce('boot.warmupTimeout', 'render warm-up still running after ' + WARMUP_TIMEOUT_MS + ' ms; continuing boot');
});
} finally {
if (tick) clearInterval(tick);
}
}
progress(PROGRESS.warmTo);
}





async function prewarmUi(ui, all) {
const span = PROGRESS.prewarmTo - PROGRESS.warmTo;
await capped(ui.prewarm(all, (t) => progress(PROGRESS.warmTo + span * t)), PREWARM_TIMEOUT_MS, null);
}


function newWorld() {



const w = {
roadSpeed: 0.5, roadSpeedBase: 0.5, distance: 0.5,
squadX: 0.5, squadHalfWidth: 0.5, squadDepth: 0.5, squadCount: 0, invulnerable: false,
bossActive: false, bossZ: 0.5, bossX: 0.5, despawnZ: 0.5,
};
w.roadSpeed = WORLD.idleRoadSpeed; w.roadSpeedBase = WORLD.idleRoadSpeed; w.distance = 0;
w.squadX = 0; w.squadHalfWidth = 0; w.squadDepth = 0; w.bossZ = 0; w.bossX = 0; w.despawnZ = WORLD.despawnZ;
return w;
}

export async function boot() {

const app = document.getElementById('app');
const canvas = document.getElementById('gl-canvas');
if (!app || !canvas) throw new Error(STRINGS.errors.loadError + ': #app / #gl-canvas missing');



ctx = {
version: VERSION,
config: parseParams(typeof location !== 'undefined' ? location.search : ''),
app, canvas,
rng: null, rngFx: null, rngShot: null, world: null, run: null, quality: null, events: null, save: null, profile: null,
ui: null, render: null, models: null, audio: null, engine: null,
time: null, state: null, input: null, debug: null,
fx: null, squad: null, zombies: null, crowd: null, boss: null, gates: null, pickups: null, weapons: null, troops: null, hold: null,
chase: null, escort: null,
level: null,
};
ctx.config.isArtifact = app.dataset.shell === 'artifact';
ctx.rng = new Rng(RNG_BOOT_SEED);
ctx.rngFx = ctx.rng.fork(RNG_FX_FORK);
ctx.world = newWorld();
ctx.run = null;
ctx.quality = null;
if (typeof window !== 'undefined') window.__game = ctx;


ctx.events = new EventBus();
ctx.events.on('error', (p) => { if (p && p.fatal && !fatalShown) showFatal(p.message); });


ctx.save = new SaveStore(ctx);
ctx.save.load();
if (ctx.config.reset) {
ctx.save.reset();
dropResetParam();
}
ctx.profile = ctx.save.profile();
if (storage.volatile) warnOnce('save.volatile', STRINGS.volatileSave);


ctx.ui = new UI(ctx);
ctx.ui.init();
progress(PROGRESS.uiReady);
caption(STEP.textures);
await yieldFrame();


ctx.render = new RenderSystem(ctx);
const ui = ctx.ui;
const realSetBootProgress = typeof ui.setBootProgress === 'function' ? ui.setBootProgress : null;
if (realSetBootProgress) {
ui.setBootProgress = function scaledBootProgress(t) {
const f = Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0;
realSetBootProgress.call(ui, PROGRESS.renderFrom + (PROGRESS.renderTo - PROGRESS.renderFrom) * f);
};
}
try {
await ctx.render.init();
} finally {
if (realSetBootProgress) ui.setBootProgress = realSetBootProgress;
}
progress(PROGRESS.renderTo);
caption(STEP.models);
await yieldFrame();


ctx.models = new ModelLibrary(ctx);
ctx.models.init();
progress(PROGRESS.models);
caption(STEP.audio);
await yieldFrame();




ctx.audio = new AudioSystem(ctx);
ctx.audio.init();
progress(PROGRESS.audio);
caption(STEP.systems);
await yieldFrame();


ctx.engine = new Engine(ctx);
ctx.engine.init();
progress(PROGRESS.engine);
await yieldFrame();




let weightSum = 0;
for (let i = 0; i < SYSTEMS.length; i++) weightSum += SYSTEMS[i][2];
let weightDone = 0;
let sliceStart = nowMs();
for (let i = 0; i < SYSTEMS.length; i++) {
if (i > 0 && (nowMs() - sliceStart >= SYSTEMS_SLICE_MS || SYSTEMS[i][2] >= SYSTEMS_ALONE_MS)) {
await yieldFrame();
sliceStart = nowMs();
}
const name = SYSTEMS[i][0];
const Ctor = SYSTEMS[i][1];
const sys = new Ctor(ctx).init();
ctx[name] = sys;



const steps = sys && sys.initSteps > 0 ? sys.initSteps : 0;
for (let k = 0; k < steps && sys.initSteps > 0; k++) {
await yieldFrame();
sliceStart = nowMs();
sys.initStep();
progress(PROGRESS.engine + (PROGRESS.systemsTo - PROGRESS.engine) * ((weightDone + SYSTEMS[i][2] * (k + 1) / steps) / weightSum));
}
weightDone += SYSTEMS[i][2];
progress(PROGRESS.engine + (PROGRESS.systemsTo - PROGRESS.engine) * (weightDone / weightSum));
}
caption(STEP.shaders);
await yieldFrame();






const all = ctx.config.endless || ctx.config.level !== null || ctx.quality.software;
const behind = all || ctx.save.fresh;
if (behind && !all) ctx.ui.prewarm();
await warmRender(ctx.render);
caption(STEP.ui);
await yieldFrame();
if (behind) await prewarmUi(ctx.ui, all);



if (typeof window !== 'undefined') window.__game = ctx;
if (ctx.config.endless) ctx.level.startEndless(ctx.config.seed === null ? undefined : ctx.config.seed);
else if (ctx.config.level !== null) {

const seed = ctx.config.seed === null ? undefined : ctx.config.seed;
await ctx.level.prepareFor(ctx.config.level, seed);
ctx.level.start(ctx.config.level, seed);
} else ctx.level.quitToTitle();
progress(PROGRESS.done);
await yieldFrame();


ctx.ui.hideBoot();


ctx.engine.start();




if (typeof ctx.engine.armBackGuard === 'function') {
try { ctx.engine.armBackGuard(); } catch (err) { warnOnce('boot.backGuard', 'back guard failed: ' + errorMessage(err)); }
}
return ctx;
}





installErrorHooks();
boot().catch((err) => {
showFatal(err);
});
