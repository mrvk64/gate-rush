/* Gate Rush 1.7.2 (c) 2026 mrvk64. All rights reserved. */




























































'use strict';

const VERSION = 'v14';
const APP_CACHE = 'gaterush-' + VERSION;
const CDN_CACHE = 'gaterush-cdn-' + VERSION;
const CACHE_PREFIX = 'gaterush-';


const PRECACHE = [
'./',
'./index.html',
'./css/game.css',
'./manifest.webmanifest',
'./icons/icon-192.png',
'./icons/icon-512.png',
'./icons/icon-maskable-192.png',
'./icons/icon-maskable-512.png',
'./icons/apple-touch-icon.png',
'./icons/favicon-32.png',
'./js/main.js',
'./js/engine.js',
'./js/util.js',
'./js/data.js',
'./js/levelgen.js',
'./js/level.js',
'./js/render.js',
'./js/materials.js',
'./js/environment.js',
'./js/fxmaterials.js',
'./js/models.js',
'./js/squad.js',
'./js/troops.js',
'./js/zombies.js',
'./js/boss.js',
'./js/gates.js',
'./js/pickups.js',
'./js/weapons.js',
'./js/fx.js',
'./js/audio.js',
'./js/ui.js',
'./js/save.js',
'./js/crowd.js',
'./js/hold.js',
'./js/holdgen.js',
'./js/escort.js',
'./js/escortgen.js',
'./js/chase.js', './js/chasegen.js', './js/obstacles.js',
'./js/night.js',
];




const THREE_ROOT = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
const CDN_PRECACHE = [
THREE_ROOT + 'build/three.module.min.js',
THREE_ROOT + 'examples/jsm/postprocessing/EffectComposer.js',
THREE_ROOT + 'examples/jsm/postprocessing/RenderPass.js',
THREE_ROOT + 'examples/jsm/postprocessing/UnrealBloomPass.js',
THREE_ROOT + 'examples/jsm/postprocessing/OutputPass.js',
THREE_ROOT + 'examples/jsm/postprocessing/ShaderPass.js',
THREE_ROOT + 'examples/jsm/postprocessing/MaskPass.js',
THREE_ROOT + 'examples/jsm/postprocessing/Pass.js',
THREE_ROOT + 'examples/jsm/shaders/CopyShader.js',
THREE_ROOT + 'examples/jsm/shaders/LuminosityHighPassShader.js',
THREE_ROOT + 'examples/jsm/shaders/OutputShader.js',
THREE_ROOT + 'examples/jsm/utils/BufferGeometryUtils.js',
'https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;800&display=swap',
];

const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

const SWR_HOSTS = ['cdn.jsdelivr.net'].concat(FONT_HOSTS);

const isLibrary = (url) => url.indexOf(THREE_ROOT) === 0;

const usesCdn = (url) => CDN_PRECACHE.indexOf(url) !== -1 || FONT_HOSTS.indexOf(new URL(url).hostname) !== -1;


const PRECACHE_URLS = new Set();
for (let i = 0; i < PRECACHE.length; i++) {
try { PRECACHE_URLS.add(new URL(PRECACHE[i], self.location.href).href); } catch (_) { }
}

const SHELL = ['./index.html', './'];
const MATCH_OPTS = { ignoreVary: true };
const NAV_MATCH_OPTS = { ignoreSearch: true, ignoreVary: true };






function addOne(cache, url, init) {
let request;
try { request = new Request(url, init); } catch (_) { return Promise.resolve(false); }
return fetch(request)
.then((response) => {

if (!response || (!response.ok && response.type !== 'opaque')) return false;
return cache.put(url, response).then(() => true);
})
.catch(() => false);
}






async function storeCdn(cdn) {
const have = new Set();
const keys = await caches.keys();
for (let k = 0; k < keys.length; k++) {
if (keys[k] === CDN_CACHE || keys[k].indexOf(CACHE_PREFIX + 'cdn-') !== 0) continue;
try {
const old = await caches.open(keys[k]);
const reqs = await old.keys();
for (let i = 0; i < reqs.length; i++) {
const url = reqs[i].url;
if (have.has(url) || !usesCdn(url)) continue;
const hit = await old.match(reqs[i]);
if (hit && (hit.ok || !isLibrary(url))) { await cdn.put(reqs[i], hit); have.add(url); }
}
} catch (_) { }
}
const missing = CDN_PRECACHE.filter((url) => !have.has(url));
const stored = await Promise.all(missing.map((url) => addOne(cdn, url, { mode: 'cors', credentials: 'omit' })));
return missing.filter((url, i) => !stored[i] && isLibrary(url));
}

async function storeBuild() {
const app = await caches.open(APP_CACHE);
const stored = await Promise.all(PRECACHE.map((url) => addOne(app, url, { cache: 'no-cache' })));
let failed = PRECACHE.filter((url, i) => !stored[i]);
if (!failed.length) failed = await storeCdn(await caches.open(CDN_CACHE));
if (failed.length) throw new Error('gate-rush sw: precache incomplete (' + failed.join(', ') + ')');
}

self.addEventListener('install', (event) => {


event.waitUntil(storeBuild().catch(async (err) => {
try { await Promise.all([caches.delete(APP_CACHE), caches.delete(CDN_CACHE)]); } catch (_) { }
throw err;
}));

});






const APP_VERSION_RE = /\bconst\s+VERSION\s*=\s*['"]([^'"]+)['"]/;
let appVersion = null;

async function buildInfo() {
if (appVersion === null) {
try {
const hit = await (await caches.open(APP_CACHE)).match(new URL('./js/main.js', self.location.href).href, MATCH_OPTS);
const m = hit ? APP_VERSION_RE.exec(await hit.text()) : null;
if (m) appVersion = m[1];
} catch (_) { }
}
return { type: 'BUILD', version: VERSION, app: appVersion };
}




self.addEventListener('message', (event) => {
const data = event && event.data;
if (!data) return;
if (data.type === 'SKIP_WAITING') {
try { event.waitUntil(self.skipWaiting()); } catch (_) { }
return;
}
if (data.type === 'GET_BUILD') {
const port = event.ports && event.ports[0];
if (!port) return;
const reply = buildInfo().then((info) => { try { port.postMessage(info); } catch (_) { } });
try { event.waitUntil(reply); } catch (_) { }
}
});





self.addEventListener('activate', (event) => {
event.waitUntil((async () => {
try {
const keys = await caches.keys();
await Promise.all(keys.map((key) => {
if (key.indexOf(CACHE_PREFIX) === 0 && key !== APP_CACHE && key !== CDN_CACHE) return caches.delete(key);
return Promise.resolve(false);
}));
} catch (_) { }
try { if (self.registration && self.registration.navigationPreload) await self.registration.navigationPreload.disable(); } catch (_) { }
try { await self.clients.claim(); } catch (_) { }
})());
});





async function cachedShell(cache) {
for (let i = 0; i < SHELL.length; i++) {
const hit = await cache.match(SHELL[i], MATCH_OPTS);
if (hit) return hit;
}
return undefined;
}


async function fromBuild(request) {
let cached;
try { cached = await (await caches.open(APP_CACHE)).match(request, MATCH_OPTS); } catch (_) { cached = undefined; }
return cached || fetch(request);
}


async function shellNavigation(request) {
let cached;
try {
const cache = await caches.open(APP_CACHE);
cached = (await cache.match(request, NAV_MATCH_OPTS)) || (await cachedShell(cache));
} catch (_) { cached = undefined; }
return cached || fetch(request);
}


async function networkWithFallback(event, request) {
const isNavigation = request.mode === 'navigate';
try {
const response = await fetch(request);
if (!isNavigation && response && response.ok && response.type === 'basic') {
const copy = response.clone();
event.waitUntil(caches.open(APP_CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined));
}
return response;
} catch (err) {
let cached;
try {
const cache = await caches.open(APP_CACHE);
cached = await cache.match(request, isNavigation ? NAV_MATCH_OPTS : MATCH_OPTS);
if (!cached && isNavigation) cached = await cachedShell(cache);
} catch (_) { cached = undefined; }
if (cached) return cached;
throw err;
}
}


async function staleWhileRevalidate(event, request) {
const cache = await caches.open(CDN_CACHE);
const cached = await cache.match(request);
const network = fetch(request)
.then((response) => {
if (response && (response.ok || response.type === 'opaque')) {
const copy = response.clone();
return cache.put(request, copy).catch(() => undefined).then(() => response);
}
return response;
});
if (cached) {
event.waitUntil(network.catch(() => undefined));
return cached;
}
return network;
}

self.addEventListener('fetch', (event) => {
const request = event.request;
if (!request || request.method !== 'GET') return;
let url;
try { url = new URL(request.url); } catch (_) { return; }
if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

if (url.origin === self.location.origin) {
const precached = PRECACHE_URLS.has(url.origin + url.pathname);
if (request.mode === 'navigate') {
event.respondWith(precached ? shellNavigation(request) : networkWithFallback(event, request));
} else if (precached && !url.search) {
event.respondWith(fromBuild(request));
} else {
event.respondWith(networkWithFallback(event, request));
}
return;
}
if (SWR_HOSTS.indexOf(url.hostname) !== -1) {
event.respondWith(staleWhileRevalidate(event, request));
}

});
// build 576fd8ec334c8861eedcbf44137f307ae0faba544fc4b56aedaa03e2b356dc0f
